# EX-2: Rewards Shop (extra feature, Member 1, extends FR-10)

**Files:** `server/features/ex2-rewards/`, `server/models/Reward.js`, `server/models/Redemption.js`, `server/services/downloadGate.js` (bonus downloads), `client/src/features/ex2-rewards/`.

**What it does:** users spend points on rewards. Pages: `/rewards` (shop), `/my-rewards` (what I bought), `/admin/rewards` (admin: add, edit, hide rewards, handle gift requests).

**Reward types:**
- `download_pack`: adds bonus downloads. The download gate uses them after the free daily/monthly downloads and before points are charged.
- `link`: the link is hidden until it is bought (once per user).
- `badge`: a title shown on the profile and the leaderboard (once per user).
- `gift`: the user gives a phone number or email, the request is `pending`, the admin gives the gift by hand and marks it `delivered`, or `cancelled` (points and stock are returned).

**How a purchase works:** 1) take one from the stock if it is limited, 2) take the points with `changePoints()` (refused if the balance is too low, the stock is put back), 3) give the reward and save a `Redemption`. If step 3 fails the points are refunded. Only one purchase per user runs at a time, so a double click cannot buy a badge twice. Ledger reasons: `reward_redeemed`, `reward_refund`.

**API (`/api/rewards`):** `GET /`, `POST /:id/redeem`, `GET /mine`, and for admins `GET /admin/all`, `POST /admin`, `PUT /admin/:id`, `GET /admin/redemptions`, `PATCH /admin/redemptions/:id`.

**Test it:** as admin add a reward, as a user with enough points redeem it, check `/my-rewards`, then in `/admin/rewards` open "Gift requests".
