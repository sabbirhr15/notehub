// FR-10: Usage Limits and Point Spending  (Owner: Member 1)
// The counting and charging happen in services/downloadGate.js. This only reports the numbers.
const Interaction = require("../../models/Interaction");
const { LIMITS, usageOf } = require("../../services/downloadGate");
const { POINT_RULES } = require("../../services/points");

function box(used, limit) {
  return { used, limit, remaining: Math.max(0, limit - used) };
}

// GET /api/usage  (the logged-in user's own limits and recent downloads)
async function getUsage(req, res, next) {
  try {
    const [used, rows] = await Promise.all([
      usageOf(req.user._id),
      Interaction.find({ user: req.user._id, type: "download" })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate("note", "title"),
    ]);

    res.json({
      day: box(used.day, LIMITS.DAY),
      month: box(used.month, LIMITS.MONTH),
      cost: POINT_RULES.DOWNLOAD_COST,
      balance: req.user.pointsBalance,
      nextIsFree: used.nextIsFree,
      bonus: req.user.bonusDownloads || 0,
      recent: rows
        .filter((row) => row.note)
        .map((row) => ({
          id: String(row._id),
          noteId: String(row.note._id),
          title: row.note.title,
          charged: row.pointsCharged,
          counted: !!row.counted,
          usedBonus: !!row.usedBonus,
          createdAt: row.createdAt,
        })),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getUsage };
