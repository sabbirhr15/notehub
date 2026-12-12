// Extra feature: Rewards Shop (Owner: Member 1). Extends FR-10: points can be spent on rewards.
const express = require("express");
const { protect } = require("../../middleware/auth");
const requireRole = require("../../middleware/requireRole");
const c = require("./controller");

const router = express.Router();

router.get("/ping", (req, res) => {
  res.json({ feature: "EX-2", name: "Rewards Shop", status: "ready" });
});

// Fixed paths first, so "mine" and "admin" are not read as a reward id.
router.get("/mine", protect, c.myRewards);
router.get("/admin/all", protect, requireRole("admin"), c.adminList);
router.post("/admin", protect, requireRole("admin"), c.adminCreate);
router.put("/admin/:id", protect, requireRole("admin"), c.adminUpdate);
router.get("/admin/redemptions", protect, requireRole("admin"), c.adminRedemptions);
router.patch("/admin/redemptions/:id", protect, requireRole("admin"), c.adminDecide);

router.get("/", protect, c.listRewards);
router.post("/:id/redeem", protect, c.redeem);

module.exports = { basePath: "/api/rewards", router };
