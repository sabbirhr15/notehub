// Extra feature: Leaderboard (Owner: Member 1)
const express = require("express");
const { protect } = require("../../middleware/auth");
const { getLeaderboard } = require("./controller");

const router = express.Router();

router.get("/ping", (req, res) => {
  res.json({ feature: "EX-3", name: "Leaderboard", status: "ready" });
});

router.get("/", protect, getLeaderboard);

module.exports = { basePath: "/api/leaderboard", router };
