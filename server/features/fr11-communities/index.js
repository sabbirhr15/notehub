// FR-11: Communities  (Owner: Member 2)
const express = require("express");
const { protect } = require("../../middleware/auth");
const requireRole = require("../../middleware/requireRole");
const { list, create, getOne, join, leave } = require("./controller");

const router = express.Router();

router.get("/ping", (req, res) => {
  res.json({ feature: "FR-11", name: "Communities", status: "ready" });
});

router.get("/", protect, list);
router.post("/", protect, requireRole("reviewer", "admin"), create);
router.get("/:id", protect, getOne);
router.post("/:id/join", protect, join);
router.post("/:id/leave", protect, leave);

module.exports = { basePath: "/api/communities", router };
