# UI Layout: full-width two-column pages (Member 1)

**Files:** `client/src/styles/global.css` plus the page files of every feature.

**Idea:** pages use the whole window. Main content sits on the left, a side panel on the right (about 60/40). Below 1000px width everything stacks into one column.

**CSS classes (global.css):**
- `.container` max-width is now 1360px. `.page-wide` removes the page's own max-width.
- `.split` two columns 3fr / 2fr. `.split-even` two equal columns. `.split-filters` is a 270px sidebar plus results (Browse).
- `.split-side` makes the right panel sticky with its own scroll.
- Only CSS variables for colors, so dark mode works.

**Pages:** Upload (form | My uploads), Usage (meters | recent downloads), Points (stats and rules | history), Note details (note | reviews), Feedback (form | previous), Communities (list | create form), Browse (filters | results), long lists (queue, reviews, reviewers, admin feedback) use 2 columns on wide screens.

**Test it:** open each page at wide, laptop (1100px) and phone width; no horizontal scrollbar.
