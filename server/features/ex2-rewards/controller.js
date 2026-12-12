// Extra feature: Rewards Shop (Owner: Member 1)
// Points are spent only through changePoints(), so the balance can never go below zero.
const mongoose = require("mongoose");
const Reward = require("../../models/Reward");
const Redemption = require("../../models/Redemption");
const User = require("../../models/User");
const { changePoints } = require("../../services/points");

const TYPES = ["download_pack", "link", "gift", "badge"];

// One redeem at a time per user, so a double click cannot buy the same badge twice.
const busy = new Set();

function badId(res) {
  return res.status(404).json({ message: "Reward not found" });
}

function publicReward(reward, owned = false) {
  return {
    id: String(reward._id),
    title: reward.title,
    description: reward.description,
    type: reward.type,
    cost: reward.cost,
    downloads: reward.downloads,
    badgeTitle: reward.badgeTitle,
    stockLeft: reward.stock === -1 ? null : reward.stock,
    soldOut: reward.stock !== -1 && reward.stock <= 0,
    owned,
  };
}

// The link of a link reward stays hidden until it is bought.
function publicRedemption(row) {
  return {
    id: String(row._id),
    title: row.title,
    type: row.type,
    cost: row.cost,
    status: row.status,
    contact: row.contact,
    link: row.type === "link" && row.status === "completed" ? row.link : "",
    downloads: row.downloads,
    badgeTitle: row.badgeTitle,
    createdAt: row.createdAt,
  };
}

// GET /api/rewards  (active rewards, with what the user already owns)
async function listRewards(req, res, next) {
  try {
    const [rewards, bought] = await Promise.all([
      Reward.find({ active: true }).sort({ cost: 1, _id: 1 }),
      Redemption.find({ user: req.user._id, type: "link", status: "completed" }).select("reward"),
    ]);
    const ownedLinks = new Set(bought.map((row) => String(row.reward)));
    const badges = new Set(req.user.badges || []);

    res.json({
      balance: req.user.pointsBalance,
      bonusDownloads: req.user.bonusDownloads || 0,
      rewards: rewards.map((reward) =>
        publicReward(
          reward,
          reward.type === "badge" ? badges.has(reward.badgeTitle) : reward.type === "link" && ownedLinks.has(String(reward._id))
        )
      ),
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/rewards/:id/redeem  { contact }  (contact is needed for gifts)
async function redeem(req, res, next) {
  const userId = String(req.user._id);
  if (busy.has(userId)) return res.status(429).json({ message: "Please wait, your last request is still running" });
  busy.add(userId);

  let reservedStock = false;
  let charged = 0;
  let reward = null;
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return badId(res);
    reward = await Reward.findById(req.params.id);
    if (!reward || !reward.active) return badId(res);

    if (reward.type === "badge" && (req.user.badges || []).includes(reward.badgeTitle)) {
      return res.status(409).json({ message: "You already have this badge" });
    }
    if (reward.type === "link") {
      const had = await Redemption.exists({ user: req.user._id, reward: reward._id, status: "completed" });
      if (had) return res.status(409).json({ message: "You already bought this link. Open My rewards to see it." });
    }

    let contact = "";
    if (reward.type === "gift") {
      contact = String(req.body.contact || "").trim();
      if (contact.length < 5 || contact.length > 100) {
        return res.status(400).json({ message: "Please enter a phone number or email (5 to 100 characters) so we can give you the gift" });
      }
    }

    // 1. take one from the stock (if the stock is limited)
    if (reward.stock !== -1) {
      const taken = await Reward.findOneAndUpdate({ _id: reward._id, stock: { $gt: 0 } }, { $inc: { stock: -1 } });
      if (!taken) return res.status(409).json({ message: "Sorry, this reward is sold out" });
      reservedStock = true;
    }

    // 2. take the points. This is refused if the balance is too low.
    const balance = await changePoints(req.user._id, -reward.cost, "reward_redeemed");
    if (balance === null) {
      if (reservedStock) await Reward.updateOne({ _id: reward._id }, { $inc: { stock: 1 } });
      return res.status(403).json({ message: `You need ${reward.cost} points for this reward and you do not have enough.` });
    }
    charged = reward.cost;

    // 3. give the reward
    if (reward.type === "download_pack") {
      await User.updateOne({ _id: req.user._id }, { $inc: { bonusDownloads: reward.downloads } });
    } else if (reward.type === "badge") {
      await User.updateOne({ _id: req.user._id }, { $addToSet: { badges: reward.badgeTitle } });
    }
    const row = await Redemption.create({
      user: req.user._id,
      reward: reward._id,
      title: reward.title,
      type: reward.type,
      cost: reward.cost,
      status: reward.type === "gift" ? "pending" : "completed",
      contact,
      link: reward.type === "link" ? reward.link : "",
      downloads: reward.type === "download_pack" ? reward.downloads : 0,
      badgeTitle: reward.type === "badge" ? reward.badgeTitle : "",
    });

    res.status(201).json({ redemption: publicRedemption(row), balance });
  } catch (err) {
    // Something failed after the points were taken: give them back.
    if (charged && reward) {
      await changePoints(req.user._id, charged, "reward_refund").catch(() => {});
      if (reservedStock) await Reward.updateOne({ _id: reward._id }, { $inc: { stock: 1 } }).catch(() => {});
    }
    next(err);
  } finally {
    busy.delete(userId);
  }
}

// GET /api/rewards/mine
async function myRewards(req, res, next) {
  try {
    const rows = await Redemption.find({ user: req.user._id }).sort({ createdAt: -1, _id: -1 }).limit(50);
    res.json({
      balance: req.user.pointsBalance,
      bonusDownloads: req.user.bonusDownloads || 0,
      badges: req.user.badges || [],
      redemptions: rows.map(publicRedemption),
    });
  } catch (err) {
    next(err);
  }
}

// ---------- Admin ----------

// Checks the admin's form and returns the clean fields, or an error message.
function readRewardBody(body, existing) {
  const type = existing ? existing.type : String(body.type || "");
  if (!TYPES.includes(type)) return { error: "Choose a reward type" };

  const title = String(body.title || "").trim();
  if (title.length < 2 || title.length > 80) return { error: "Title must be between 2 and 80 characters" };
  const description = String(body.description || "").trim();
  if (description.length > 300) return { error: "Description can be at most 300 characters" };

  const cost = Number(body.cost);
  if (!Number.isInteger(cost) || cost < 1 || cost > 100000) return { error: "Cost must be a whole number from 1 to 100000" };

  const rawStock = body.stock === "" || body.stock === undefined || body.stock === null ? -1 : Number(body.stock);
  if (!Number.isInteger(rawStock) || rawStock < -1 || rawStock > 100000) {
    return { error: "Stock must be a whole number, or empty for unlimited" };
  }

  const fields = { type, title, description, cost, stock: rawStock, active: body.active === undefined ? true : !!body.active };

  if (type === "download_pack") {
    const downloads = Number(body.downloads);
    if (!Number.isInteger(downloads) || downloads < 1 || downloads > 100) return { error: "Downloads must be a whole number from 1 to 100" };
    fields.downloads = downloads;
  }
  if (type === "link") {
    const link = String(body.link || "").trim();
    if (!/^https?:\/\/\S+$/i.test(link) || link.length > 500) return { error: "Enter a link that starts with http:// or https://" };
    fields.link = link;
  }
  if (type === "badge") {
    const badgeTitle = String(body.badgeTitle || "").trim();
    if (badgeTitle.length < 2 || badgeTitle.length > 30) return { error: "Badge title must be between 2 and 30 characters" };
    fields.badgeTitle = badgeTitle;
  }
  return { fields };
}

function adminReward(reward) {
  return { ...publicReward(reward), link: reward.link, stock: reward.stock, active: reward.active };
}

// GET /api/rewards/admin/all
async function adminList(req, res, next) {
  try {
    const rewards = await Reward.find().sort({ createdAt: -1, _id: -1 });
    res.json({ rewards: rewards.map(adminReward) });
  } catch (err) {
    next(err);
  }
}

// POST /api/rewards/admin
async function adminCreate(req, res, next) {
  try {
    const { fields, error } = readRewardBody(req.body);
    if (error) return res.status(400).json({ message: error });
    const reward = await Reward.create(fields);
    res.status(201).json({ reward: adminReward(reward) });
  } catch (err) {
    next(err);
  }
}

// PUT /api/rewards/admin/:id  (the type cannot be changed)
async function adminUpdate(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return badId(res);
    const reward = await Reward.findById(req.params.id);
    if (!reward) return badId(res);
    const { fields, error } = readRewardBody(req.body, reward);
    if (error) return res.status(400).json({ message: error });
    reward.set(fields);
    await reward.save();
    res.json({ reward: adminReward(reward) });
  } catch (err) {
    next(err);
  }
}

// GET /api/rewards/admin/redemptions?status=pending
async function adminRedemptions(req, res, next) {
  try {
    const filter = {};
    if (["completed", "pending", "delivered", "cancelled"].includes(req.query.status)) filter.status = req.query.status;
    if (req.query.type === "gift") filter.type = "gift";
    const rows = await Redemption.find(filter).sort({ createdAt: -1, _id: -1 }).limit(100).populate("user", "name email");
    res.json({
      redemptions: rows.map((row) => ({
        ...publicRedemption(row),
        link: undefined,
        user: row.user ? { id: String(row.user._id), name: row.user.name, email: row.user.email } : null,
      })),
    });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/rewards/admin/redemptions/:id  { status: "delivered" | "cancelled" }  (gifts only)
async function adminDecide(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Redemption not found" });
    const status = String(req.body.status || "");
    if (!["delivered", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Status must be delivered or cancelled" });
    }

    // Only a pending gift can be decided, and only once (the update below checks it again).
    const row = await Redemption.findOneAndUpdate(
      { _id: req.params.id, type: "gift", status: "pending" },
      { $set: { status } },
      { new: true }
    );
    if (!row) return res.status(409).json({ message: "This request is not a pending gift" });

    if (status === "cancelled") {
      await changePoints(row.user, row.cost, "reward_refund");
      await Reward.updateOne({ _id: row.reward, stock: { $gte: 0 } }, { $inc: { stock: 1 } });
    }
    res.json({ redemption: publicRedemption(row) });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listRewards,
  redeem,
  myRewards,
  adminList,
  adminCreate,
  adminUpdate,
  adminRedemptions,
  adminDecide,
};
