// FR-12: AI Note Summary and Auto Tagging  (Owner: Member 3)
const express = require("express");
const multer = require("multer");
const { protect } = require("../../middleware/auth");
const { MAX_FILE_SIZE } = require("../../utils/noteFiles");
const { summarize } = require("./controller");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_FILE_SIZE, files: 1 } });

router.get("/ping", (req, res) => {
  res.json({ feature: "FR-12", name: "AI Note Summary and Auto Tagging", status: "ready" });
});

router.post("/summarize", protect, upload.single("file"), summarize);

module.exports = { basePath: "/api/ai", router };
