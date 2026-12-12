# FR-9: Points Earning and History (Member 3)

**Files:** `server/features/fr09-points/{index,controller}.js`, `client/src/features/fr09-points/{PointsPage.jsx,points.css}`, `client/src/components/Navbar.jsx` (Usage link).

**Flow:** `/points` calls `GET /api/points?page=`. The server returns the balance (stored on the user), totals, the rules and the history from `PointTransaction`, 10 per page. A user only sees their own points.

**Where points come from:** `services/points.js` `changePoints` is the only function that changes a balance. Note approved +20 (FR-5), review approved +5 (FR-7), like +5 and first download by each user +10 (FR-4 controller), download after the free limit -10 (FR-10).

Likes and downloads made before this module did not give points.

**Try it:** upload a note, approve it from another account, like it from a third, then open Points.


**New ledger reasons:** `reward_redeemed` and `reward_refund` (Rewards shop, EX-2). The leaderboard (EX-3) counts only earned reasons: note approved, like received, download received, review approved.
