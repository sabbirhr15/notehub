const mongoose = require("mongoose");

// Rewards Shop: something a user can buy with points.
// download_pack: adds bonusDownloads to the user. link: shows a link after redeeming.
// gift: the admin hands it over by hand. badge: adds a title to the user's profile.
const rewardSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 300, default: "" },
    type: { type: String, enum: ["download_pack", "link", "gift", "badge"], required: true },
    cost: { type: Number, required: true, min: 1, validate: Number.isInteger },
    // -1 means unlimited. Otherwise the number left.
    stock: { type: Number, default: -1, min: -1, validate: Number.isInteger },
    active: { type: Boolean, default: true },
    // Used by the type: how many downloads, which link, which badge title.
    downloads: { type: Number, default: 0, min: 0 },
    link: { type: String, trim: true, maxlength: 500, default: "" },
    badgeTitle: { type: String, trim: true, maxlength: 30, default: "" },
    // Badges only: level 1 to 5 (Rookie to Maestro). 0 = an old badge without a level.
    badgeLevel: { type: Number, default: 0, min: 0, max: 5 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Reward", rewardSchema);
