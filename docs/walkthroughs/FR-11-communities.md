# FR-11: Communities (Member 2)

**Files:** `server/models/Community.js`, `server/features/fr11-communities/{index,controller}.js`, `client/src/features/fr11-communities/*`, `server/features/fr02-note-upload/controller.js` and `client/src/features/fr02-note-upload/UploadPage.jsx` (community choice).

**Rules:** reviewers and admins create communities (subject or class, unique name). Any logged-in user joins or leaves. A note can be uploaded only to a community the uploader has joined. Only approved notes are shown there. A note uploaded to a community appears only inside that community, never in the main Browse feed. Any logged-in user can view a community's notes; joining is needed only to upload. Saved, My uploads, the approval queue and direct note links still work.

**API:** `GET/POST /api/communities`, `GET /api/communities/:id`, `POST /api/communities/:id/join` and `/leave`.

**Try it:** create a community as a reviewer, join as a member, upload a note into it, approve it, open the community.
