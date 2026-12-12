// Decides whether a user may download a note right now, records the download and charges points.
// FR-10: 5 downloads per day and 30 per month are free. After that a bonus download (Rewards Shop)
// is used if the user has one, otherwise each download costs 10 points.
// Downloading your own note, or a note that is not approved yet (a reviewer checking it), is free
// and is not counted. Days and months follow Bangladesh time.
//
// authorizeDownload returns { allowed: true, charged, recordId }
//                        or { allowed: false, status: 403, message }
const Interaction = require("../models/Interaction");
const User = require("../models/User");
const { POINT_RULES, changePoints } = require("./points");

const LIMITS = { DAY: 5, MONTH: 30 };
const DHAKA_OFFSET = 6 * 60 * 60 * 1000; // UTC+6, no daylight saving

// The moments (as real UTC dates) when today and this month started in Bangladesh.
function periodStarts(now = new Date()) {
  const local = new Date(now.getTime() + DHAKA_OFFSET);
  const y = local.getUTCFullYear();
  const m = local.getUTCMonth();
  return {
    day: new Date(Date.UTC(y, m, local.getUTCDate()) - DHAKA_OFFSET),
    month: new Date(Date.UTC(y, m, 1) - DHAKA_OFFSET),
  };
}

async function usageOf(userId) {
  const starts = periodStarts();
  const base = { user: userId, type: "download", counted: true };
  const [day, month] = await Promise.all([
    Interaction.countDocuments({ ...base, createdAt: { $gte: starts.day } }),
    Interaction.countDocuments({ ...base, createdAt: { $gte: starts.month } }),
  ]);
  return { day, month, nextIsFree: day < LIMITS.DAY && month < LIMITS.MONTH };
}

// Runs one download decision at a time for each user, so several quick clicks cannot all
// slip in under the limit. (Enough for one server, which is what this project uses.)
const queues = new Map();
function oneAtATime(key, task) {
  const run = (queues.get(key) || Promise.resolve()).then(task);
  const tail = run.catch(() => {});
  queues.set(key, tail);
  tail.then(() => {
    if (queues.get(key) === tail) queues.delete(key);
  });
  return run;
}

function authorizeDownload(user, note) {
  return oneAtATime(String(user._id), async () => {
    const authorId = String(note.author && note.author._id ? note.author._id : note.author);
    const counted = note.status === "approved" && authorId !== String(user._id);

    let charged = 0;
    let usedBonus = false;
    if (counted) {
      const used = await usageOf(user._id);
      if (!used.nextIsFree) {
        // Bonus downloads from the Rewards Shop are used first. Only then are points charged.
        const bonus = await User.findOneAndUpdate(
          { _id: user._id, bonusDownloads: { $gt: 0 } },
          { $inc: { bonusDownloads: -1 } }
        );
        usedBonus = !!bonus;
      }
      if (!used.nextIsFree && !usedBonus) {
        const balance = await changePoints(user._id, -POINT_RULES.DOWNLOAD_COST, "download_charge", note._id);
        if (balance === null) {
          return {
            allowed: false,
            status: 403,
            message: `You have used your free downloads. This one costs ${POINT_RULES.DOWNLOAD_COST} points and you do not have enough.`,
          };
        }
        charged = POINT_RULES.DOWNLOAD_COST;
      }
    }

    const record = await Interaction.create({
      user: user._id,
      note: note._id,
      type: "download",
      pointsCharged: charged,
      counted,
      usedBonus,
    });
    return { allowed: true, charged, recordId: record._id };
  });
}

module.exports = { LIMITS, usageOf, authorizeDownload };
