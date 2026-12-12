const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["member", "reviewer", "admin"], default: "member" },
    // Cached balance. The PointTransaction ledger is the source of truth.
    pointsBalance: { type: Number, default: 0, min: 0 },
    // Profile photo: the image itself is in the Avatar collection, so normal user queries stay small.
    // avatarVersion is 0 when there is no photo, otherwise the time it was set (used to refresh caches).
    avatarVersion: { type: Number, default: 0 },
    // Rewards Shop: extra free downloads bought with points, and badge titles the user owns.
    bonusDownloads: { type: Number, default: 0, min: 0 },
    badges: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
