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

## Badge levels (added later)
Badges are now 5 fixed levels: **1 Rookie, 2 Contributor, 3 Scholar, 4 Mentor, 5 Maestro** (`server/utils/badges.js`).
- **Bought in order.** Level 2 needs level 1, and so on. `User.badgeLevel` holds the highest level owned, and the server only gives level N when the user is exactly at N-1 (a conditional update), so the order cannot be skipped even with two clicks at once. Skipping ahead is refused with "Buy the Rookie badge first" and no points are taken.
- **Where it shows.** The highest badge is a small icon on the corner of the user's photo (the `Avatar` component) and next to names on the note page and reviews. The profile and My rewards pages show all 5 in a row (owned in colour, the rest grey).
- **Icons.** Admin sets a picture per level on **Manage rewards** (the browser shrinks it to 96 px PNG; stored in the `BadgeIcon` collection, served by `GET /api/rewards/badges/:level/icon?v=`). Without a picture the built-in icon is used.
- **Seeding.** The admin button "Add the 5 standard badges to the shop" creates the missing levels (prices 50, 150, 300, 600, 1000, editable). Only one reward per level.
- Old text-only badges (no level) are hidden from the shop. Edit one in Manage rewards and choose a level to bring it back.

API: `GET /api/rewards/badges`, `GET /api/rewards/badges/:level/icon`, admin `POST /api/rewards/admin/badges/seed`, `PUT` and `DELETE /api/rewards/admin/badges/:level/icon`.
