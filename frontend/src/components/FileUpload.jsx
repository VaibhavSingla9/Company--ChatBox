import React, { useState } from "react";
import { uploadExcel } from "../services/api";

function FileUpload({ onUploadSuccess }) {
  const [file, setFile]       = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError]     = useState("");

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage(""); setError("");
  };

  const handleUpload = async () => {
    if (!file) { setError("Please select an Excel file first."); return; }
    const formData = new FormData();
    formData.append("file", file);
    setLoading(true); setError("");
    try {
      const res = await uploadExcel(formData);
      setMessage(`✅ "${res.data.fileName}" uploaded — ${res.data.totalRows} rows, ${res.data.columns.length} columns loaded.`);
      onUploadSuccess(res.data);
    } catch (err) {
      setError("❌ " + (err.response?.data?.error || "Upload failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-container">
      <div className="upload-icon-wrap">📂</div>
      <div className="upload-text-wrap">
        <h2 className="upload-title">Upload Plant Data</h2>
        <p className="upload-subtitle">
          {file ? `Selected: ${file.name}` : "Upload your Excel sheet to begin querying plant data"}
        </p>
      </div>
      <div className="upload-actions">
        <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileChange}
          className="upload-file-input" id="file-input" />
        <label htmlFor="file-input" className="upload-file-label">
          {file ? "📄 Change File" : "📁 Choose File"}
        </label>
        <button onClick={handleUpload} disabled={loading || !file} className="upload-btn">
          {loading ? "⏳ Uploading..." : "Upload & Parse"}
        </button>
      </div>
      {message && <p className="upload-success">{message}</p>}
      {error   && <p className="upload-error">{error}</p>}
    </div>
  );
}

export default FileUpload;
