# Recruiter Notes Intelligence Tool — Submission

**Candidate:** Michael Allen  
**Stack:** React 18 + TypeScript · Vite · Tailwind CSS · Supabase (PostgreSQL) · Vercel  
**AI tools used:** Claude (Anthropic) — architecture, code generation, iteration, and debugging throughout the build.

---

## What I Built

A structured note ingestion and retrieval tool for recruiting teams managing multiple client engagements.

Recruiters log observations — hiring manager feedback, market signals, comp gaps, talent clusters, candidate patterns — in a structured form that takes under 60 seconds to fill out. Those notes are organized by Work Packet (client engagement) and searchable across the full team.

The tool has two output layers with a deliberate separation:

- **Dashboard** — operational view. What needs attention today: action items, pending risks, notes added this week, activity over time.
- **Insights** — analytical view. What the data tells us over time: signal distribution, most demanded skills, compensation intelligence, talent clusters, recurring themes, cross-search risks and opportunities.

This split matters because the same recruiter uses these for different jobs. Dashboard = daily standup. Insights = client briefing prep or strategy review.

---

## Key Design Decisions

**Schema:** The schema captures more than just the note body. `signal_type`, `source_type`, `impact_level`, `confidence_level`, `action_required`, and `suggested_action` turn free-text observations into queryable, actionable records. `related_company`, `related_skill`, and `candidate_segment` are separate fields (not buried in the body) so the Insights page can surface patterns programmatically. Tags add freeform flexibility where the structured fields don't fit.

**Work Packet → Position → Note hierarchy:** Mirrors how recruiting work is actually organized. Notes can attach to a Work Packet only, or to a specific position within one, or to neither (standalone market intel). Notes are never deleted when a WP is removed — the intelligence outlives the engagement.

**Multi-user without auth:** Each user sets their name once via a profile popover. Notes are attributed to that name via `created_by`. The Notes Library and Work Packets page both filter by contributor. This is intentionally lightweight — no accounts, no passwords, just attribution. The tradeoff is trust-based: anyone can set any name.

**"Other" for signal/source types:** The dropdown options cover common cases, but recruiting observations don't always fit a box. Selecting "Other" reveals a free-text input, and the value is stored directly in the field. This required dropping Supabase's CHECK constraints on those columns (migration in `supabase/migration_001.sql`).

---

## Handoff Notes

**To pick this up:**

1. Clone the repo, run `npm install`, copy `.env.example` to `.env`, fill in Supabase credentials.
2. In Supabase SQL Editor: run `supabase/schema.sql`, then `supabase/migration_001.sql` (drops CHECK constraints), then `supabase/migration_002.sql` (adds `created_by` column). Optionally run `supabase/seed.sql` to load sample data.
3. `npm run dev` to run locally. Deployed via Vercel with `vercel.json` handling SPA routing.

**Key files:**
- `src/pages/AddNote.tsx` — ingestion form, handles both create and edit modes
- `src/pages/Dashboard.tsx` — operational metrics, no analytics/pattern logic
- `src/pages/Insights.tsx` — all pattern analysis, signal/skill/company breakdowns
- `src/pages/WorkPacketDetail.tsx` — per-engagement intelligence brief
- `src/context/UserContext.tsx` — global user profile, persisted to localStorage
- `supabase/schema.sql` — full schema with indexes and updated_at trigger

**Row Level Security is disabled.** The app uses the anon key with public access. This is fine for an internal demo but must be locked down before any external deployment. Add Supabase Auth + RLS policies scoped to team membership.

---

## Assumptions

- **No authentication.** Name-based attribution is trust-based. Anyone using the app can attribute notes to any name.
- **Single database instance.** All users point at the same Supabase project. There is no tenant isolation.
- **Desktop-first.** Designed for recruiters on laptops. Tablet-readable, not mobile-optimized.
- **Insights are rule-based,** not AI-powered. Pattern detection is done via standard filtering and grouping, not LLMs.
- **The anon key is safe to expose in the frontend** as long as RLS is properly configured. Currently RLS is off — restrict before sharing the deployed URL externally.
