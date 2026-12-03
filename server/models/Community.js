const mongoose = require("mongoose");

// A subject-based or class-based group of notes (FR-11).
const communitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    nameKey: { type: String, required: true, unique: true }, // lowercase name, so names cannot repeat
    type: { type: String, enum: ["subject", "class"], required: true },
    description: { type: String, trim: true, maxlength: 300, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Community", communitySchema);
