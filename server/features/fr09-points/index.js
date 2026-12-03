// FR-9: Points Earning and History  (Owner: Member 3)
const express = require("express");
const { protect } = require("../../middleware/auth");
const { getMyPoints } = require("./controller");

const router = express.Router();

router.get("/ping", (req, res) => {
  res.json({ feature: "FR-9", name: "Points Earning and History", status: "ready" });
});

router.get("/", protect, getMyPoints);

module.exports = { basePath: "/api/points", router };
