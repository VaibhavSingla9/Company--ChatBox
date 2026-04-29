const express = require("express");
const router = express.Router();
const { handleChat } = require("../controllers/chatController");

// POST /api/chat — send a message and get a reply
router.post("/", handleChat);

module.exports = router;