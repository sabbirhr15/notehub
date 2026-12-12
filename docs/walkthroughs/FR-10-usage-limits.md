# FR-10: Usage Limits and Point Spending (Member 1)

**Files:** `server/services/downloadGate.js`, `server/models/Interaction.js` (`counted`), `server/features/fr10-usage-limits/{index,controller}.js`, `server/features/fr04-note-details/controller.js`, `client/src/features/fr10-usage-limits/{UsagePage.jsx,usage.css}`, `client/src/features/fr04-note-details/NoteDetailsPage.jsx`.

**Rules:** 5 free downloads per day and 30 per month (Bangladesh time). After that each costs 10 points. Without enough points the download is refused. Own notes and unapproved notes (reviewer checking) are free and not counted.

**Flow:** the download route finds the file, then calls `authorizeDownload`. It counts today's and this month's downloads, charges points if needed and records the download, one request at a time per user. When the file is sent, the author gets +10 the first time that user downloads that note. `/usage` calls `GET /api/usage`. The details page asks for confirmation before spending points.

**Limits of this design:** the one-at-a-time queue works for a single server. A download that breaks halfway is still counted.

**Try it:** download 5 notes made by someone else, then a 6th with 0 points (refused) and with 10 or more points (confirm, then charged).


**Bonus downloads (Rewards shop):** if the free limit is over and the user has bonus downloads, one is used instead of charging points (`Interaction.usedBonus`). The Usage page shows the bonus count and a "Bonus" badge in recent downloads. See EX-2.
