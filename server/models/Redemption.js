const mongoose = require("mongoose");

// One purchase from the Rewards Shop. The reward details are copied, so later edits to the
// reward do not change what the user already bought.
const redemptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reward: { type: mongoose.Schema.Types.ObjectId, ref: "Reward", required: true },
    title: { type: String, required: true },
    type: { type: String, enum: ["download_pack", "link", "gift", "badge"], required: true },
    cost: { type: Number, required: true },
    // Gifts start as "pending". The admin marks them "delivered" or "cancelled" (points returned).
    status: { type: String, enum: ["completed", "pending", "delivered", "cancelled"], default: "completed" },
    contact: { type: String, trim: true, maxlength: 100, default: "" }, // for gifts
    link: { type: String, default: "" }, // for links
    downloads: { type: Number, default: 0 }, // for download packs
    badgeTitle: { type: String, default: "" }, // for badges
    badgeLevel: { type: Number, default: 0 }, // for badges
  },
  { timestamps: true }
);

redemptionSchema.index({ user: 1, createdAt: -1 });
redemptionSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Redemption", redemptionSchema);
