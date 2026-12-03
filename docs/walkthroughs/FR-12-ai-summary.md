# FR-12: AI Note Summary and Auto Tagging (Member 3)

**Files:** `server/features/fr12-ai-summary/{index,controller}.js`, `client/src/features/fr12-ai-summary/{AiSummaryPanel.jsx,ai.css}`, `server/.env.example`.

**Setup:** create a free key in Google AI Studio and put `GEMINI_API_KEY=...` in `server/.env` (never commit it). `GEMINI_MODEL` is optional. Restart the server.

**Flow:** on the upload form the author picks a PDF or image and presses the AI button. `POST /api/ai/summarize` checks the file, sends it to Gemini and returns a summary and tags. The author edits them; FR-2 saves them with the note. DOCX and PPTX summaries are written by hand. 10 AI requests per user per day.

**Note:** the file is sent to Google, so do not use AI for private files. Automated tests used a fake Gemini reply; try it once with a real key.
