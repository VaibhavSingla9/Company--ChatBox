const mongoose = require("mongoose");

// Tracks metadata about each Excel file upload
const UploadSessionSchema = new mongoose.Schema(
  {
    uploadId: {
      type: String,
      required: true,
      unique: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    // All column headers from the Excel sheet
    columns: {
      type: [String],
      default: [],
    },
    totalRows: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true, // Only the latest upload is "active"
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("UploadSession", UploadSessionSchema);