// Extra feature: User Profile (Owner: Member 1)
// A public profile for every user (name, photo, role, badges, stats, approved notes),
// and the owner can change their name, photo and password.
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../../models/User");
const Avatar = require("../../models/Avatar");
const Note = require("../../models/Note");
const Review = require("../../models/Review");
const { toListItem } = require("../../utils/noteView");

const PAGE_SIZE = 9;

// Same password rule as registration (FR-1): a letter, a number and a special character.
const HAS_LETTER = /[A-Za-z]/;
const HAS_NUMBER = /[0-9]/;
const HAS_SPECIAL = /[^A-Za-z0-9\s]/;

function me(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    pointsBalance: user.pointsBalance,
    avatarVersion: user.avatarVersion || 0,
    badgeLevel: user.badgeLevel || 0,
  };
}

// The first bytes of a JPEG, PNG or WEBP file. A renamed file cannot pass as a photo.
function imageTypeOf(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 4).toString("hex") === "89504e47") return "image/png";
  if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return "image/webp";
  return null;
}

// GET /api/users/:id  (anyone can view a profile)
async function getProfile(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: "User not found" });
    const user = await User.findById(id).select("-passwordHash");
    if (!user) return res.status(404).json({ message: "User not found" });

    // Notes inside a community are only shown in that community, so they are left out here.
    const filter = { author: user._id, status: "approved", community: null };
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    const [totals, rows, reviewsWritten] = await Promise.all([
      Note.find(filter).select("likesCount downloadsCount"),
      Note.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .populate("author", "name avatarVersion badgeLevel"),
      user.role === "member" ? Promise.resolve(0) : Review.countDocuments({ reviewer: user._id, status: "approved" }),
    ]);

    const isMe = !!req.user && String(req.user._id) === String(user._id);
    res.json({
      id: String(user._id),
      name: user.name,
      role: user.role,
      avatarVersion: user.avatarVersion || 0,
      badgeLevel: user.badgeLevel || 0,
      badges: user.badges || [],
      joinedAt: user.createdAt,
      isMe,
      // Private details, only for the owner
      email: isMe ? user.email : undefined,
      stats: {
        notes: totals.length,
        likes: totals.reduce((sum, n) => sum + (n.likesCount || 0), 0),
        downloads: totals.reduce((sum, n) => sum + (n.downloadsCount || 0), 0),
        reviews: reviewsWritten,
      },
      page,
      pages: Math.max(1, Math.ceil(totals.length / PAGE_SIZE)),
      notes: rows.map(toListItem),
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/users/:id/avatar  (the photo itself)
async function getAvatar(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).end();
    const photo = await Avatar.findOne({ user: req.params.id });
    if (!photo) return res.status(404).end();
    res.set({
      "Content-Type": photo.contentType,
      // The page asks for ?v=<avatarVersion>, so a new photo gets a new address.
      "Cache-Control": "public, max-age=86400",
    });
    res.send(photo.data);
  } catch (err) {
    next(err);
  }
}

// PUT /api/users/me  { name }
async function updateName(req, res, next) {
  try {
    const name = String(req.body.name || "").trim();
    if (name.length < 2 || name.length > 60) {
      return res.status(400).json({ message: "Name must be between 2 and 60 characters" });
    }
    req.user.name = name;
    await req.user.save();
    res.json({ user: me(req.user) });
  } catch (err) {
    next(err);
  }
}

// PUT /api/users/me/avatar  (multipart, field "avatar")
async function setAvatar(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: "Please choose a photo" });
    const type = imageTypeOf(req.file.buffer);
    if (!type) return res.status(400).json({ message: "The photo must be a JPG, PNG or WEBP image" });

    const version = Date.now();
    await Avatar.updateOne(
      { user: req.user._id },
      { $set: { data: req.file.buffer, contentType: type } },
      { upsert: true }
    );
    await User.updateOne({ _id: req.user._id }, { $set: { avatarVersion: version } });
    req.user.avatarVersion = version;
    res.json({ user: me(req.user) });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/users/me/avatar
async function removeAvatar(req, res, next) {
  try {
    await Avatar.deleteOne({ user: req.user._id });
    await User.updateOne({ _id: req.user._id }, { $set: { avatarVersion: 0 } });
    req.user.avatarVersion = 0;
    res.json({ user: me(req.user) });
  } catch (err) {
    next(err);
  }
}

// PUT /api/users/me/password  { currentPassword, newPassword }
async function changePassword(req, res, next) {
  try {
    const currentPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");

    const user = await User.findById(req.user._id); // this copy has the password hash
    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) return res.status(400).json({ message: "Your current password is not correct" });

    if (newPassword.length < 6 || newPassword.length > 72) {
      return res.status(400).json({ message: "Password must be between 6 and 72 characters" });
    }
    if (!HAS_LETTER.test(newPassword) || !HAS_NUMBER.test(newPassword) || !HAS_SPECIAL.test(newPassword)) {
      return res
        .status(400)
        .json({ message: "Password must contain at least one letter, one number and one special character" });
    }
    if (newPassword === currentPassword) {
      return res.status(400).json({ message: "The new password must be different from the current one" });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: "Password changed" });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, getAvatar, updateName, setAvatar, removeAvatar, changePassword };
