const fs = require("fs");
const pdfParse = require("pdf-parse");
const Pdf = require("./../models/Pdf");
const { LANG_CODES, translateFullText } = require("./../utils/translateHelper");

const translatePdf = async (req, res) => {
  const targetLangKey = (req.body.targetLanguage || "").toLowerCase();
  const targetLang = LANG_CODES[targetLangKey];

  if (!req.file) {
    return res.status(400).json({ error: "No PDF file uploaded." });
  }
  if (!targetLang) {
    return res.status(400).json({ error: "Invalid or missing target language." });
  }

  const uploadedPath = req.file.path;

  let pdfRecord;
  try {
    pdfRecord = await Pdf.create({
      userId: req.user.id,
      originalFileName: req.file.originalname,
      storedFileName: req.file.filename,   // <-- NEW: so we can re-serve it later
      targetLanguage: targetLangKey,
      status: "processing",
    });

    const fileBuffer = fs.readFileSync(uploadedPath);
    const parsed = await pdfParse(fileBuffer);
    const extractedText = parsed.text.trim();

    if (!extractedText) {
      pdfRecord.status = "failed";
      pdfRecord.errorMessage = "No readable text found (PDF may be scanned images).";
      await pdfRecord.save();
      // NOTE: file NOT deleted anymore, so user can retry it from history
      return res.status(400).json({ error: pdfRecord.errorMessage });
    }

    const translatedText = await translateFullText(extractedText, targetLang);

    pdfRecord.translatedText = translatedText;
    pdfRecord.status = "completed";
    await pdfRecord.save();

    // NOTE: removed fs.unlink(uploadedPath) — we keep the file so it can be reused later

    res.json({
      success: true,
      id: pdfRecord._id,
      translatedText: translatedText,
    });
  } catch (err) {
    console.error(err);
    if (pdfRecord) {
      pdfRecord.status = "failed";
      pdfRecord.errorMessage = err.message;
      await pdfRecord.save();
    }
    res.status(500).json({ error: err.message || "Something went wrong." });
  }
};

const getPdfById = async (req, res) => {
  try {
    const pdfRecord = await Pdf.findById(req.params.id);
    if (!pdfRecord) return res.status(404).json({ error: "Record not found" });
    res.json(pdfRecord);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getAllPdfs = async (req, res) => {
  try {
    const records = await Pdf.find().sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getMyPdfs = async (req, res) => {
  try {
    const records = await Pdf.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { translatePdf, getPdfById, getAllPdfs, getMyPdfs };