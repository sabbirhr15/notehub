// FR-9: Points Earning and History  (Owner: Member 3)
// The balance is on the user. Every change is a PointTransaction (written by services/points.js).
const PointTransaction = require("../../models/PointTransaction");
const { POINT_RULES } = require("../../services/points");

const PAGE_SIZE = 10;

// GET /api/points?page=1  (the logged-in user's own balance and history)
async function getMyPoints(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const filter = { user: req.user._id };

    const [total, rows, all] = await Promise.all([
      PointTransaction.countDocuments(filter),
      PointTransaction.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .populate("refNote", "title"),
      PointTransaction.find(filter).select("amount"),
    ]);

    let earned = 0;
    let spent = 0;
    all.forEach((row) => {
      if (row.amount > 0) earned += row.amount;
      else spent -= row.amount;
    });

    res.json({
      balance: req.user.pointsBalance,
      earned,
      spent,
      rules: {
        noteApproved: POINT_RULES.NOTE_APPROVED,
        likeReceived: POINT_RULES.LIKE_RECEIVED,
        downloadReceived: POINT_RULES.DOWNLOAD_RECEIVED,
        reviewApproved: POINT_RULES.REVIEW_APPROVED,
        downloadCost: POINT_RULES.DOWNLOAD_COST,
      },
      page,
      pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
      transactions: rows.map((row) => ({
        id: String(row._id),
        amount: row.amount,
        reason: row.reason,
        noteId: row.refNote ? String(row.refNote._id) : null,
        noteTitle: row.refNote ? row.refNote.title : "",
        balanceAfter: row.balanceAfter,
        createdAt: row.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMyPoints };
