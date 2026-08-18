const mongoose = require("mongoose");

const pdfSchema = new mongoose.Schema(
  {
    originalFileName: {
      type: String,
      required: true,
    },
    storedFileName: {
  type: String, // multer's saved filename on disk, needed to re-serve the file
},
    userId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  required: true,
},
    targetLanguage: {
      type: String,
      required: true,
    },
    translatedText: {
      type: String,
    },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },
    errorMessage: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Pdf", pdfSchema);