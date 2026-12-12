const mongoose = require("mongoose");

// The picture of a badge level (1 to 5), set by an admin. A small image, shrunk in the browser.
// Levels without a picture use the built-in icon on the client.
const badgeIconSchema = new mongoose.Schema(
  {
    level: { type: Number, required: true, unique: true, min: 1, max: 5 },
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    // Changes at every upload, so the page asks for a new address and never shows the old picture.
    version: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("BadgeIcon", badgeIconSchema);
