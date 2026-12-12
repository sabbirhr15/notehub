// FR-1: User Registration and Login  (Owner: Member 1)
const bcrypt = require("bcryptjs");
const User = require("../../models/User");
const { signToken } = require("../../middleware/auth");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// A new password needs at least one letter, one number and one special character.
// A special character is anything that is not a letter, a number or a space.
const HAS_LETTER = /[A-Za-z]/;
const HAS_NUMBER = /[0-9]/;
const HAS_SPECIAL = /[^A-Za-z0-9\s]/;

// The user data we send to the browser. Never includes the password hash.
function publicUser(user) {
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

async function register(req, res, next) {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (name.length < 2 || name.length > 60) {
      return res.status(400).json({ message: "Name must be between 2 and 60 characters" });
    }
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }
    if (password.length < 6 || password.length > 72) {
      return res.status(400).json({ message: "Password must be between 6 and 72 characters" });
    }
    if (!HAS_LETTER.test(password) || !HAS_NUMBER.test(password) || !HAS_SPECIAL.test(password)) {
      return res
        .status(400)
        .json({ message: "Password must contain at least one letter, one number and one special character" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash }); // role defaults to "member"

    res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({ message: "Please enter your email and password" });
    }

    const user = await User.findOne({ email });
    const passwordOk = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!passwordOk) {
      // Same message for "no such email" and "wrong password", so emails cannot be guessed.
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({ token: signToken(user._id), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

// Returns the logged-in user. The client uses it to refresh role and points.
function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

module.exports = { register, login, me };
