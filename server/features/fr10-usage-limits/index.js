// FR-10: Usage Limits and Point Spending  (Owner: Member 1)
const express = require("express");
const { protect } = require("../../middleware/auth");
const { getUsage } = require("./controller");

const router = express.Router();

router.get("/ping", (req, res) => {
  res.json({ feature: "FR-10", name: "Usage Limits and Point Spending", status: "ready" });
});

router.get("/", protect, getUsage);

module.exports = { basePath: "/api/usage", router };
