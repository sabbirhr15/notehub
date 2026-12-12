# NoteHub

A student note sharing platform. Students upload notes, reviewers approve them, and other students browse, like, save and download them. Active students earn points, spend them on downloads and rewards, and climb a leaderboard. Built as a 3-person course project (SE331, Daffodil International University, Team 6).

**Stack:** React 18 (Vite) + React Router, Node.js + Express, MongoDB Atlas (Mongoose), JWT login, Multer + GridFS for file storage, Google Gemini for AI summaries.

## What it does

- **Notes:** upload PDF, image, DOCX or PPTX notes with a description, subject and course. A reviewer or admin approves or declines each note.
- **Browse:** search and filter approved notes, open a note, like it, save it, download it, and read reviews.
- **Community:** reviewers and admins create subject or class communities. Notes uploaded into a community are visible only inside it.
- **Points:** you earn points when your note is approved, liked or downloaded. Downloads beyond the free limit cost points.
- **Extras:** public profiles with photos, a rewards shop, and a leaderboard (all time, month, week).
- **Roles:** member, reviewer and admin. Admins manage reviewers, feedback and rewards.

## Team

| Member | Name | Features |
|---|---|---|
| Member 1 | Sabbir Hossen Rafi | FR-1, FR-4, FR-7, FR-10, EX-2, EX-3 |
| Member 2 | Shazid Ahmed Bondhon | FR-2, FR-5, FR-8, FR-11, EX-1 |
| Member 3 | Md Sajidur Rahman Sajir | FR-3, FR-6, FR-9, FR-12 |

## Run it locally

Needs Node.js 18+ and a free MongoDB Atlas cluster.

**Server** (open a terminal in `server/`)

    npm install
    copy .env.example .env        (Mac/Linux: cp .env.example .env)

Fill in `.env`: `MONGO_URI` (with `notehub` before the `?`), `JWT_SECRET` (any long random text), and `ADMIN_*` for the first admin. `GEMINI_API_KEY` is optional: without it everything works except the AI summary button (free key from Google AI Studio). Then:

    npm run dev                   # http://localhost:5000
    npm run seed:admin            # once per database, creates the admin account

**Client** (second terminal in `client/`)

    npm install
    npm run dev                   # http://localhost:5173

Health check: http://localhost:5000/api/health

Never commit `.env` (it is in `.gitignore`).

## Project structure

    server/
      features/frXX-name/   one folder per functional requirement (index.js + controller.js)
      features/exX-name/    extra features (profile, rewards, leaderboard)
      models/               User, Note, Interaction, PointTransaction, Review, Feedback,
                            ReviewerRequest, Community, Avatar, Reward, Redemption
      middleware/           auth (JWT), role check, error handler
      services/             shared logic (points, download gate)
      utils/                file checks, response shaping
      config/               database and GridFS
    client/src/
      features/frXX-name/   pages for each requirement
      features/exX-name/    pages for the extra features
      components/           shared UI (navbar, note card, avatar, page header)
      context/              login state
      routes.jsx            every page is registered here once
    docs/walkthroughs/      one explanation file per feature

Each server feature exports `{ basePath, router }` and is loaded automatically by `server/app.js`, so one member's work never needs edits in another member's files.

## Features and owners

| FR | Feature | Owner |
|---|---|---|
| FR-1 | Registration and login | Sabbir Hossen Rafi |
| FR-2 | Note upload | Shazid Ahmed Bondhon |
| FR-3 | Browse, search, filter | Md Sajidur Rahman Sajir |
| FR-4 | Note details, like, save, download | Sabbir Hossen Rafi |
| FR-5 | Note approval queue | Shazid Ahmed Bondhon |
| FR-6 | Reviewer roles and requests | Md Sajidur Rahman Sajir |
| FR-7 | Reviews | Sabbir Hossen Rafi |
| FR-8 | Feedback | Shazid Ahmed Bondhon |
| FR-9 | Points system | Md Sajidur Rahman Sajir |
| FR-10 | Usage limits and point spending | Sabbir Hossen Rafi |
| FR-11 | Communities | Shazid Ahmed Bondhon |
| FR-12 | AI note summary (Gemini) | Md Sajidur Rahman Sajir |
| EX-1 | User profile and photo | Shazid Ahmed Bondhon |
| EX-2 | Rewards shop | Sabbir Hossen Rafi |
| EX-3 | Leaderboard | Sabbir Hossen Rafi |

Modules: Module 1 = FR-1 to FR-4, Module 2 = FR-5 to FR-8, Module 3 = FR-9 to FR-12. The extras were added after the three modules.

## Key rules in the app

**Notes and files**
- Files: PDF, PNG, JPG, WEBP, DOCX, PPTX, max 10 MB. The type is checked by extension and by the file's real content.
- Every note needs an English description (max 500 characters).
- New notes are pending until a reviewer or admin approves them. Pending and declined notes are visible only to the author and staff. A decline needs a written reason.
- Nobody can approve or review their own note. A note can be liked once, and not by its author.
- A note uploaded into a community appears only inside that community.

**Roles**
- To ask for the reviewer role a member needs 20 approved notes and 100 likes. An admin decides.
- Reviews can be written only by reviewers and admins, on approved notes that are not their own, and appear after the note's author approves them.

**Points**

| Event | Points |
|---|---|
| Your note is approved | +20 |
| Your note gets a like | +5 |
| Someone downloads your note (once per person per note) | +10 |
| Your review is approved | +5 |
| A download over the free limit | -10 |

- Free downloads: 5 per day and 30 per month (Bangladesh time). After that a bonus download is used if you have one, otherwise the download costs 10 points. With too few points it is refused.
- Rewards shop: spend points on an extra download pack, a study link, a profile badge (5 levels, Rookie to Maestro, bought in order; the highest shows on your photo), or a gift that an admin hands over by hand (refunded if cancelled).
- Leaderboard: ranks earned points only (spending never lowers your rank). Tabs: all time, month, week (the week starts on Saturday).
- AI summary: PDF and images only, 10 requests per user per day, and the author can edit the summary before saving.

## Documentation

Each feature has a walkthrough in `docs/walkthroughs/` (files, flow, API, how to test it, likely questions): `FR-1-auth.md` to `FR-12-ai-summary.md`, `EX-1-profile.md`, `EX-2-rewards.md`, `EX-3-leaderboard.md` and `UI-layout.md`.

## Team workflow

1. **Fetch** and **Pull** in GitHub Desktop before you start.
2. Work on your own features and push your own files from your own GitHub account.
3. **Commit**, then **Pull** again, then **Push** to `main`.
4. Never commit `.env`, and do not commit `package-lock.json` changes you did not mean to make.

Shared files (models, services, routes, navbar, styles) were split among the three members and pushed in a numbered order, so every step still builds on its own.

## How we built it

We planned the requirements, data model and folder structure ourselves, then used an AI assistant (Claude) to help write and review code module by module. We read through each feature, ran it, and can explain how a request flows from the page to the database. The walkthroughs describe each feature in detail.

Backend flows (auth, upload validation, search, like and save, download limits, points, communities, rewards, leaderboard) were tested against a database before hand-over, and the pages were checked in a browser in light mode, dark mode and on a phone width.
