// FR-11: Communities  (Owner: Member 2)
// Reviewers and admins create communities. Any logged-in user can join or leave.
// A note is placed in a community when it is uploaded (FR-2).
const Community = require("../../models/Community");
const Note = require("../../models/Note");
const { toListItem } = require("../../utils/noteView");

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

function toCommunity(community, userId, noteCount = 0) {
  return {
    id: String(community._id),
    name: community.name,
    type: community.type,
    description: community.description,
    memberCount: community.members.length,
    noteCount,
    joined: community.members.some((m) => String(m) === String(userId)),
  };
}

function notFound(res) {
  return res.status(404).json({ message: "Community not found" });
}

const countNotes = (communityId) => Note.countDocuments({ community: communityId, status: "approved" });

// GET /api/communities
async function list(req, res, next) {
  try {
    const rows = await Community.find().sort({ nameKey: 1 });
    const counts = await Promise.all(rows.map((c) => countNotes(c._id)));
    res.json({ communities: rows.map((c, i) => toCommunity(c, req.user._id, counts[i])) });
  } catch (err) {
    next(err);
  }
}

// POST /api/communities  (reviewer, admin)  body: { name, type, description }
async function create(req, res, next) {
  try {
    const name = String(req.body.name || "").trim().replace(/\s+/g, " ");
    const type = String(req.body.type || "");
    const description = String(req.body.description || "").trim();

    if (name.length < 3 || name.length > 60) {
      return res.status(400).json({ message: "Name must be 3 to 60 characters" });
    }
    if (type !== "subject" && type !== "class") {
      return res.status(400).json({ message: "Choose subject or class" });
    }
    if (description.length > 300) {
      return res.status(400).json({ message: "Description must be 300 characters or fewer" });
    }

    let community;
    try {
      community = await Community.create({
        name,
        nameKey: name.toLowerCase(),
        type,
        description,
        createdBy: req.user._id,
        members: [req.user._id], // the creator joins automatically
      });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ message: "A community with this name already exists" });
      }
      throw err;
    }
    res.status(201).json({ community: toCommunity(community, req.user._id) });
  } catch (err) {
    next(err);
  }
}

// GET /api/communities/:id  (the community and its approved notes)
async function getOne(req, res, next) {
  try {
    const community = OBJECT_ID.test(req.params.id) ? await Community.findById(req.params.id) : null;
    if (!community) return notFound(res);

    const notes = await Note.find({ community: community._id, status: "approved" })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("author", "name avatarVersion badgeLevel");

    res.json({
      community: toCommunity(community, req.user._id, await countNotes(community._id)),
      notes: notes.map(toListItem),
    });
  } catch (err) {
    next(err);
  }
}

async function changeMembership(req, res, next, update) {
  try {
    if (!OBJECT_ID.test(req.params.id)) return notFound(res);
    const community = await Community.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!community) return notFound(res);
    res.json({ community: toCommunity(community, req.user._id, await countNotes(community._id)) });
  } catch (err) {
    next(err);
  }
}

// $addToSet never adds the same member twice.
const join = (req, res, next) => changeMembership(req, res, next, { $addToSet: { members: req.user._id } });
const leave = (req, res, next) => changeMembership(req, res, next, { $pull: { members: req.user._id } });

module.exports = { list, create, getOne, join, leave };
