# Steward (formerly Quest Deck)

A task manager and second brain for every compartment of life: Areas (Work, Ministry, LOGIA, SMI, Fitnext, Freelance, Finance, Personal, Ideas), projects with timelines, a daily coach, and notes organised by PARA.

- `src/`: the source. `node web/build.mjs` assembles `app.html` (single file, also a claude.ai artifact) and the GitHub Pages site at the repo root (`index.html`, `cloud.js`, manifest, icons).
- `src/money/`: the Money tab, copied unchanged from Quest Deck v1 and injected as is by the build.
- `legacy/quest-deck-v1-app.html`: the previous version, kept for reference and rollback.
- Same database as v1 (`qd_docs`: projects, tasks, meta) plus `notes`. Run `supabase/migrations/20261214_notes_collection.sql` once.
- `supabase/functions/calendar`: the iCalendar feed your phone calendar subscribes to (unchanged).
