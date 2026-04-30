import axios from "axios";

// -------------
const BACKEND_URL = "https://company-chatbox-backend.onrender.com";
const API = axios.create({
  // baseURL: "/api", // Proxied to http://localhost:5000/api
  baseURL: `${BACKEND_URL}/api`,
});

// Upload Excel file
export const uploadExcel = (formData) =>
  API.post("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// Get info about currently uploaded sheet
export const getUploadInfo = () => API.get("/upload/info");

// Send chat message
export const sendMessage = (message) =>
  API.post("/chat", { message });