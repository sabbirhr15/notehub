# EX-1: User Profile (extra feature, Member 1)

**Files:** `server/features/ex1-profile/`, `server/models/Avatar.js`, `client/src/features/ex1-profile/`, `client/src/components/Avatar.jsx`, `client/src/utils/image.js`.

**What it does:** every user has a public profile page `/users/:id`: photo, name, role, join date, badges, stats (approved notes, likes, downloads, reviews written by reviewers and admins) and the user's approved notes. Click a name or photo anywhere (navbar, note card, note details, reviews, leaderboard) to open it. The owner can change name, photo and password on the same page.

**API (`/api/users`):** `GET /:id` (public), `GET /:id/avatar`, `PUT /me`, `PUT /me/avatar`, `DELETE /me/avatar`, `PUT /me/password`.

**Photo storage:** the browser shrinks the photo to a 256 x 256 JPEG (about 30 KB) before upload. The server accepts at most 1 MB, checks the first bytes (JPG, PNG or WEBP) and saves it in the separate `Avatar` collection, so normal user queries stay small. `User.avatarVersion` (0 = no photo) is part of the image address, so a new photo replaces the cached old one.

**Rules:** notes inside a community are not listed on the profile (they are only shown in the community). Email is shown only to the owner. Password rules are the same as registration.

**Test it:** open your profile, upload a photo, change the name (the navbar updates), open another user's profile from a note card.
