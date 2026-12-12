// Extra feature: Leaderboard (Owner: Member 1)
// Ranks users by the points they EARNED (spending points never lowers the rank).
// Tabs: all time, this month, this week (the week starts on Saturday). Bangladesh time.
const PointTransaction = require("../../models/PointTransaction");
const User = require("../../models/User");
const Note = require("../../models/Note");

const EARNED_REASONS = ["note_approved", "like_received", "download_received", "review_approved"];
const DHAKA_OFFSET = 6 * 60 * 60 * 1000; // UTC+6, no daylight saving
const TOP = 20;

// The moment (as a real UTC date) when this week or this month started in Bangladesh.
function periodStart(period, now = new Date()) {
  const local = new Date(now.getTime() + DHAKA_OFFSET);
  const y = local.getUTCFullYear();
  const m = local.getUTCMonth();
  const d = local.getUTCDate();
  if (period === "month") return new Date(Date.UTC(y, m, 1) - DHAKA_OFFSET);
  if (period === "week") {
    const sinceSaturday = (local.getUTCDay() + 1) % 7; // Saturday = 0, Friday = 6
    return new Date(Date.UTC(y, m, d - sinceSaturday) - DHAKA_OFFSET);
  }
  return null;
}

// GET /api/leaderboard?period=all|month|week
async function getLeaderboard(req, res, next) {
  try {
    const period = ["month", "week"].includes(req.query.period) ? req.query.period : "all";
    const since = periodStart(period);

    const match = { amount: { $gt: 0 }, reason: { $in: EARNED_REASONS } };
    if (since) match.createdAt = { $gte: since };

    const totals = await PointTransaction.aggregate([
      { $match: match },
      { $group: { _id: "$user", points: { $sum: "$amount" } } },
      { $sort: { points: -1, _id: 1 } },
    ]);

    // Equal points share a rank.
    let lastPoints = null;
    let lastRank = 0;
    const ranked = totals.map((row, index) => {
      if (row.points !== lastPoints) {
        lastRank = index + 1;
        lastPoints = row.points;
      }
      return { userId: String(row._id), points: row.points, rank: lastRank };
    });

    const top = ranked.slice(0, TOP);
    const mine = ranked.find((row) => row.userId === String(req.user._id)) || null;

    const ids = top.map((row) => row.userId);
    const [users, notes] = await Promise.all([
      User.find({ _id: { $in: ids } }).select("name role avatarVersion badges badgeLevel"),
      // Same rule as the profile page: approved notes that are not inside a community.
      Note.find({ author: { $in: ids }, status: "approved", community: null }).select("author likesCount"),
    ]);
    const byId = new Map(users.map((user) => [String(user._id), user]));
    const noteCount = new Map();
    const likeCount = new Map();
    notes.forEach((note) => {
      const key = String(note.author);
      noteCount.set(key, (noteCount.get(key) || 0) + 1);
      likeCount.set(key, (likeCount.get(key) || 0) + (note.likesCount || 0));
    });

    res.json({
      period,
      since,
      entries: top
        .filter((row) => byId.has(row.userId))
        .map((row) => {
          const user = byId.get(row.userId);
          return {
            rank: row.rank,
            id: row.userId,
            name: user.name,
            role: user.role,
            avatarVersion: user.avatarVersion || 0,
            badges: user.badges || [],
            badgeLevel: user.badgeLevel || 0,
            points: row.points,
            notes: noteCount.get(row.userId) || 0,
            likes: likeCount.get(row.userId) || 0,
            isMe: row.userId === String(req.user._id),
          };
        }),
      me: mine ? { rank: mine.rank, points: mine.points } : null,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getLeaderboard, periodStart };
