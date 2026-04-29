const mongoose = require("mongoose");

// Stores each row of the Excel sheet as one document
const PlantDataSchema = new mongoose.Schema(
  {
    // The original row number from Excel (for reference)
    rowIndex: {
      type: Number,
    },
    // All columns from the Excel sheet are stored here dynamically
    // e.g. { "Plant Name": "Plant A", "Output (MW)": 450, "Efficiency (%)": 87.5 }
    // data: {
    //   type: Map,
    //   of: mongoose.Schema.Types.Mixed,
    // }
    data:mongoose.Schema.Types.Mixed,
    // Which upload session this row belongs to
    uploadId: {
      type: String,
      required: true,
    },
    // Timestamp of when this sheet was uploaded
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PlantData", PlantDataSchema);