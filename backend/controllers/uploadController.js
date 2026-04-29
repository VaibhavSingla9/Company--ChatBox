// const xlsx = require("xlsx");
// const { v4: uuidv4 } = require("crypto");
// const PlantData = require("../models/PlantData");
// const UploadSession = require("../models/UploadSession");

// // Helper: generate a simple unique ID without external package
// function generateUploadId() {
//   return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
// }

// // POST /api/upload
// const uploadExcel = async (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ error: "No file uploaded" });
//     }

//     // ── Step 1: Parse Excel from memory buffer ──────────────────
//     const workbook = xlsx.read(req.file.buffer, {
//       type: "buffer",
//       cellFormula: false, // Read calculated VALUES not formulas
//       cellDates: true,
//     });

//     // Use the first sheet
//     const sheetName = workbook.SheetNames[0];
//     const sheet = workbook.Sheets[sheetName];

//     // Convert sheet to array of row objects (header row becomes keys)
//     const rows = xlsx.utils.sheet_to_json(sheet, {
//       defval: null, // null for empty cells
//       raw: false,   // Convert numbers/dates to readable format
//     });

//     if (rows.length === 0) {
//       return res.status(400).json({ error: "Excel sheet is empty or has no data rows" });
//     }

//     // ── Step 2: Get column headers ──────────────────────────────
//     const columns = Object.keys(rows[0]);

//     // ── Step 3: Deactivate previous uploads ────────────────────
//     await UploadSession.updateMany({}, { isActive: false });
//     await PlantData.deleteMany({}); // Remove old data (replace strategy)

//     // ── Step 4: Create new upload session ──────────────────────
//     const uploadId = generateUploadId();
//     const session = await UploadSession.create({
//       uploadId,
//       fileName: req.file.originalname,
//       columns,
//       totalRows: rows.length,
//       isActive: true,
//     });

//     // ── Step 5: Save all rows to MongoDB ───────────────────────
//     const plantDocs = rows.map((row, index) => ({
//       rowIndex: index + 1,
//       data: new Map(Object.entries(row)),
//       uploadId,
//     }));

//     await PlantData.insertMany(plantDocs);

//     res.status(200).json({
//       message: "Excel uploaded and parsed successfully!",
//       fileName: req.file.originalname,
//       totalRows: rows.length,
//       columns,
//       uploadId,
//     });

//   } catch (error) {
//     console.error("Upload error:", error);
//     res.status(500).json({ error: "Failed to process Excel file: " + error.message });
//   }
// };

// // GET /api/upload/info  — returns current sheet info (columns, row count)
// const getUploadInfo = async (req, res) => {
//   try {
//     const session = await UploadSession.findOne({ isActive: true }).sort({ createdAt: -1 });
//     if (!session) {
//       return res.status(404).json({ error: "No Excel file uploaded yet" });
//     }
//     res.json({
//       fileName: session.fileName,
//       columns: session.columns,
//       totalRows: session.totalRows,
//       uploadedAt: session.createdAt,
//     });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

// module.exports = { uploadExcel, getUploadInfo };

// // -------

// new chat controller --2 

// const xlsx = require("xlsx");
// const PlantData = require("../models/PlantData");
// const UploadSession = require("../models/UploadSession");

// // Helper: generate a simple unique ID without external package
// function generateUploadId() {
//   return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
// }

// // POST /api/upload
// const uploadExcel = async (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ error: "No file uploaded" });
//     }

//     // ── Step 1: Parse Excel from memory buffer ──────────────────
//     const workbook = xlsx.read(req.file.buffer, {
//       type: "buffer",
//       cellFormula: false, // Read calculated VALUES not formulas
//       cellDates: true,
//     });

//     // Use the first sheet only
//     const sheetName = workbook.SheetNames[0];
//     const sheet     = workbook.Sheets[sheetName];

//     // ── Step 2: Skip Row 1 (merged title), start from Row 2 (headers) ──
//     // Row 1 = merged title like "Telangana 1.1 - March 2025" → skip
//     // Row 2 = real column names → use as headers  (index = 1)
//     // Row 3+ = actual data
//     const range   = xlsx.utils.decode_range(sheet["!ref"]);
//     range.s.r     = 1; // always start from row index 1 (2nd row)
//     sheet["!ref"] = xlsx.utils.encode_range(range);

//     // ── Step 3: Convert sheet to array of row objects ───────────
//     const rows = xlsx.utils.sheet_to_json(sheet, {
//       defval: null, // null for empty cells
//       raw: false,   // Convert numbers/dates to readable format
//     });

//     if (rows.length === 0) {
//       return res.status(400).json({ error: "Excel sheet is empty or has no data rows" });
//     }

//     // ── Step 4: Get column headers (clean __EMPTY columns) ──────
//     const allColumns = Object.keys(rows[0]);
//     const columns    = allColumns.filter((c) => {
//       const s = String(c).trim();
//       return s && !s.startsWith("__EMPTY") && s !== "undefined" && s !== "null";
//     });

//     // ── Step 5: Clean rows — keep only valid columns ─────────────
//     const cleanRows = rows
//       .map((row) => {
//         const r = {};
//         for (const col of columns) r[col] = row[col];
//         return r;
//       })
//       .filter((row) =>
//         Object.values(row).some((v) => v !== null && v !== undefined && v !== "")
//       );

//     if (cleanRows.length === 0) {
//       return res.status(400).json({ error: "No data rows found after parsing" });
//     }

//     // ── Step 6: Deactivate previous uploads ─────────────────────
//     await UploadSession.updateMany({}, { isActive: false });
//     await PlantData.deleteMany({});

//     // ── Step 7: Create new upload session ───────────────────────
//     const uploadId = generateUploadId();
//     await UploadSession.create({
//       uploadId,
//       fileName:  req.file.originalname,
//       columns,
//       totalRows: cleanRows.length,
//       isActive:  true,
//     });

//     // ── Step 8: Save all rows to MongoDB ────────────────────────
//     const plantDocs = cleanRows.map((row, index) => ({
//       rowIndex: index + 1,
//       data:     { ...row }, // plain object — no Map
//       uploadId,
//     }));

//     await PlantData.insertMany(plantDocs);

//     res.status(200).json({
//       message:   "Excel uploaded and parsed successfully!",
//       fileName:  req.file.originalname,
//       totalRows: cleanRows.length,
//       columns,
//       uploadId,
//     });

//   } catch (error) {
//     console.error("Upload error:", error);
//     res.status(500).json({ error: "Failed to process Excel file: " + error.message });
//   }
// };

// // GET /api/upload/info
// const getUploadInfo = async (req, res) => {
//   try {
//     const session = await UploadSession.findOne({ isActive: true }).sort({ createdAt: -1 });
//     if (!session) {
//       return res.status(404).json({ error: "No Excel file uploaded yet" });
//     }
//     res.json({
//       fileName:   session.fileName,
//       columns:    session.columns,
//       totalRows:  session.totalRows,
//       uploadedAt: session.createdAt,
//     });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

// module.exports = { uploadExcel, getUploadInfo };



//  Upload controller ---3 

const xlsx = require("xlsx");
const PlantData = require("../models/PlantData");
const UploadSession = require("../models/UploadSession");

// Helper: generate a simple unique ID without external package
function generateUploadId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// POST /api/upload
const uploadExcel = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // ── Step 1: Parse Excel from memory buffer ──────────────────
    const workbook = xlsx.read(req.file.buffer, {
      type: "buffer",
      cellFormula: false, // Read calculated VALUES not formulas
      cellDates: true,
    });

    // Use the first sheet only
    const sheetName = workbook.SheetNames[0];
    const sheet     = workbook.Sheets[sheetName];

    // ── Step 2: Skip Row 1 (merged title), start from Row 2 (headers) ──
    // Row 1 = merged title like "Telangana 1.1 - March 2025" → skip
    // Row 2 = real column names → use as headers  (index = 1)
    // Row 3+ = actual data
    const range   = xlsx.utils.decode_range(sheet["!ref"]);
    range.s.r     = 1; // always start from row index 1 (2nd row)
    sheet["!ref"] = xlsx.utils.encode_range(range);

    // ── Step 3: Convert sheet to array of row objects ───────────
    const rows = xlsx.utils.sheet_to_json(sheet, {
      defval: null, // null for empty cells
      raw: false,   // Convert numbers/dates to readable format
    });

    if (rows.length === 0) {
      return res.status(400).json({ error: "Excel sheet is empty or has no data rows" });
    }

    // ── Step 4: Get column headers (clean __EMPTY columns) ──────
    const allColumns = Object.keys(rows[0]);
    const columns    = allColumns.filter((c) => {
      const s = String(c).trim();
      return s && !s.startsWith("__EMPTY") && s !== "undefined" && s !== "null";
    });

    // ── Step 5: Clean rows — keep only valid columns ─────────────
    const cleanRows = rows
      .map((row) => {
        const r = {};
        for (const col of columns) r[col] = row[col];
        return r;
      })
      .filter((row) =>
        Object.values(row).some((v) => v !== null && v !== undefined && v !== "")
      );

    if (cleanRows.length === 0) {
      return res.status(400).json({ error: "No data rows found after parsing" });
    }

    // ── Step 6: Deactivate previous uploads ─────────────────────
    await UploadSession.updateMany({}, { isActive: false });
    await PlantData.deleteMany({});

    // ── Step 7: Create new upload session ───────────────────────
    const uploadId = generateUploadId();
    await UploadSession.create({
      uploadId,
      fileName:  req.file.originalname,
      columns,
      totalRows: cleanRows.length,
      isActive:  true,
    });

    // ── Step 8: Save all rows to MongoDB ────────────────────────
    const plantDocs = cleanRows.map((row, index) => ({
      rowIndex: index + 1,
      data:     { ...row }, // plain object — no Map
      uploadId,
    }));

    await PlantData.insertMany(plantDocs);

    res.status(200).json({
      message:   "Excel uploaded and parsed successfully!",
      fileName:  req.file.originalname,
      totalRows: cleanRows.length,
      columns,
      uploadId,
    });

  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: "Failed to process Excel file: " + error.message });
  }
};

// GET /api/upload/info
const getUploadInfo = async (req, res) => {
  try {
    const session = await UploadSession.findOne({ isActive: true }).sort({ createdAt: -1 });
    if (!session) {
      return res.status(404).json({ error: "No Excel file uploaded yet" });
    }
    res.json({
      fileName:   session.fileName,
      columns:    session.columns,
      totalRows:  session.totalRows,
      uploadedAt: session.createdAt,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { uploadExcel, getUploadInfo };

