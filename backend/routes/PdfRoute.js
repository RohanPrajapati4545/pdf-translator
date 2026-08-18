const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");
const authMiddleware = require("../middleware/authMiddleware"); // <-- NEW
const { translatePdf, getPdfById, getAllPdfs, getMyPdfs } = require("../controllers/PdfController");

// POST /api/pdf/translate  -> upload PDF + translate (login required)
router.post("/translate", authMiddleware, upload.single("pdfFile"), translatePdf);

// GET /api/pdf/mine  -> get logged-in user's own translation history  // <-- NEW
router.get("/mine", authMiddleware, getMyPdfs);

// GET /api/pdf  -> get all past translation records
router.get("/", getAllPdfs);

// GET /api/pdf/:id  -> get single record by id (check status)
router.get("/:id", getPdfById);

module.exports = router;