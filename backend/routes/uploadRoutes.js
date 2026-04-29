const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const { uploadExcel, getUploadInfo } = require("../controllers/uploadController");

// POST /api/upload — upload and parse Excel file
router.post("/", upload.single("file"), uploadExcel);

// GET /api/upload/info — get current sheet info
router.get("/info", getUploadInfo);

// DELETE /api/upload/reset — clears ALL data from MongoDB (use if schema mismatch)
router.delete("/reset", async (req, res) => {
  const PlantData     = require("../models/PlantData");
  const UploadSession = require("../models/UploadSession");
  await PlantData.deleteMany({});
  await UploadSession.deleteMany({});
  res.json({ message: "All data cleared. Please upload your Excel file again." });
});

module.exports = router;