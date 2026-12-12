# EX-3: Leaderboard (extra feature, Member 1)

**Files:** `server/features/ex3-leaderboard/`, `client/src/features/ex3-leaderboard/`.

**What it does:** `/leaderboard` ranks users by the points they EARNED (approved notes, likes received, downloads received, approved reviews). Spending points never lowers the rank, and manual admin changes are ignored. Three tabs: all time, this month, this week. The week starts on Saturday and all dates use Bangladesh time (UTC+6). Same points share the same rank. The page also shows your own rank.

**API:** `GET /api/leaderboard?period=all|month|week` (login needed). One database `aggregate` sums the positive earned point entries per user, then the top 20 are shown with their name, photo, badges, note and like counts.

**Test it:** open all three tabs, buy a reward and check that your rank does not drop.
