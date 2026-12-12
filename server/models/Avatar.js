const mongoose = require("mongoose");

// A user's profile photo (a small image, shrunk in the browser before upload). One per user.
const avatarSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Avatar", avatarSchema);
