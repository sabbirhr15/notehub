// Extra feature: User Profile (Owner: Member 1)
const express = require("express");
const multer = require("multer");
const { protect, optionalAuth } = require("../../middleware/auth");
const c = require("./controller");

const router = express.Router();

// Profile photos are kept small: 1 MB at most, and the browser shrinks them before upload.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 1024 * 1024, files: 1 } });

router.get("/ping", (req, res) => {
  res.json({ feature: "EX-1", name: "User Profile", status: "ready" });
});

// "me" routes first, so they are not read as a user id.
router.put("/me", protect, c.updateName);
router.put("/me/password", protect, c.changePassword);
router.put("/me/avatar", protect, upload.single("avatar"), c.setAvatar);
router.delete("/me/avatar", protect, c.removeAvatar);

router.get("/:id/avatar", c.getAvatar);
router.get("/:id", optionalAuth, c.getProfile);

module.exports = { basePath: "/api/users", router };
