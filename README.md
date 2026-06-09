# Vereda Labs — Recruiter Intelligence Tool

A recruiter intelligence tool that captures day-to-day recruiting signals and turns them into searchable, reusable organizational knowledge.

Built as a polished internal productivity app for recruiting teams managing multiple client work packets and candidate searches simultaneously.

---

## What It Does

Recruiters use this tool to log structured notes about what they observe during sourcing, candidate interviews, hiring manager calls, and market research. The tool organizes those notes into searchable intelligence and surfaces patterns across searches — risks, opportunities, compensation trends, talent clusters, and more.

**Core capabilities:**
- Fast, structured note ingestion (under 60 seconds)
- Full-text search and multi-dimensional filtering
- Work Packet intelligence briefs
- Dashboard with signal distribution, impact/confidence breakdowns, and action items
- Insights page with rule-based pattern analysis

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS |
| Database | Supabase (PostgreSQL) |
| Routing | React Router v6 |
| Icons | Lucide React |
| Dates | date-fns |
| Deployment | Vercel |

---

## Running Locally

### Prerequisites

- Node.js 18+
- A Supabase project (free tier is sufficient)

### Steps

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd recruiter-intelligence

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env

# 4. Fill in your Supabase credentials in .env
# VITE_SUPABASE_URL=https://your-project.supabase.co
# VITE_SUPABASE_ANON_KEY=your-anon-key

# 5. Run the dev server
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## Configuring Supabase

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com), create a new project, and wait for it to initialize.

### 2. Run the schema

In the Supabase dashboard, go to **SQL Editor** and run the contents of `supabase/schema.sql`. This creates the three tables (`work_packets`, `positions`, `notes`), indexes, and the `updated_at` trigger.

### 3. Load seed data

Still in the SQL Editor, run the contents of `supabase/seed.sql`. This loads three Work Packets, eight Positions, and twelve realistic sample notes so the app is useful immediately.

### 4. Get your credentials

In your Supabase project, go to **Project Settings → API**. Copy:
- **Project URL** → `VITE_SUPABASE_URL`
- **anon public** key → `VITE_SUPABASE_ANON_KEY`

---

## Deploying to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/recruiter-intelligence.git
git push -u origin main
```

### 2. Create Vercel project

Go to [vercel.com](https://vercel.com), click **Add New Project**, and import your GitHub repository. Vercel will auto-detect Vite.

### 3. Add environment variables

In your Vercel project settings, go to **Environment Variables** and add:

| Key | Value |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon key |

### 4. Deploy

Click **Deploy**. Vercel will build and publish the app. You'll get a public URL at `your-project.vercel.app`.

---

## Database Schema

### `work_packets`

| Column | Type | Description |
|---|---|---|
| `id` | UUID | Primary key |
| `client_name` | TEXT | Name of the client company |
| `work_packet_name` | TEXT | Name of the engagement/search |
| `description` | TEXT | Optional context |
| `created_at` | TIMESTAMPTZ | Auto-set on insert |

### `positions`

| Column | Type | Description |
|---|---|---|
| `id` | UUID | Primary key |
| `work_packet_id` | UUID | Foreign key → work_packets |
| `title` | TEXT | Position title |
| `status` | TEXT | active / on_hold / filled / cancelled |
| `created_at` | TIMESTAMPTZ | Auto-set on insert |

### `notes`

| Column | Type | Description |
|---|---|---|
| `id` | UUID | Primary key |
| `work_packet_id` | UUID | Foreign key → work_packets |
| `position_id` | UUID | Foreign key → positions (nullable) |
| `title` | TEXT | Short note title |
| `note_body` | TEXT | Full note content |
| `signal_type` | TEXT | Enum: Risk, Opportunity, Market Signal, etc. |
| `source_type` | TEXT | Enum: Hiring Manager Call, Candidate Interview, etc. |
| `impact_level` | TEXT | Low / Medium / High |
| `confidence_level` | TEXT | Low / Medium / High |
| `action_required` | BOOLEAN | Whether follow-up is needed |
| `suggested_action` | TEXT | Optional suggested follow-up |
| `related_company` | TEXT | Company mentioned in the note |
| `related_skill` | TEXT | Skill or technology mentioned |
| `candidate_segment` | TEXT | Description of the candidate pool |
| `tags` | TEXT[] | Array of freeform tags |
| `date_captured` | DATE | When the signal was observed |
| `created_at` | TIMESTAMPTZ | Auto-set on insert |
| `updated_at` | TIMESTAMPTZ | Auto-updated on change |

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | Yes | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Yes | Supabase anon (public) key |

Never commit `.env` to version control. The `.env.example` file is safe to commit.

---

## Pages

| Route | Page | Description |
|---|---|---|
| `/` | Dashboard | Summary metrics, signal distribution, recent high-impact notes |
| `/notes/new` | Add Note | Structured note ingestion form |
| `/notes` | Notes Library | Searchable, filterable notes grid |
| `/notes/:id` | Note Detail | Full note view with edit/delete |
| `/notes/:id/edit` | Edit Note | Pre-populated edit form |
| `/work-packets` | Work Packets | All engagements with summary signals |
| `/work-packets/:id` | Work Packet Detail | Intelligence brief for one engagement |
| `/insights` | Insights | Cross-search pattern analysis |

---

## Assumptions

- No authentication is included. Add Supabase Auth + Row Level Security before sharing externally.
- Work Packets and Positions can be created, edited, and deleted directly in the UI. The seed script (`supabase/seed.sql`) is optional — it loads sample data but is not required.
- The Insights page uses rule-based analysis — no AI/ML integration required.
- The app assumes a laptop/desktop audience. It is responsive to tablet but not optimized for mobile.

---

## Future Improvements

- **Authentication**: Supabase Auth with team-level access control and RLS
- **Work Packet management UI**: Create/edit/archive work packets and positions from within the app
- **AI-assisted note triage**: Use an LLM to auto-classify signal type and suggest tags
- **Notifications**: Alert recruiters when action items go stale
- **Note export**: Export notes and briefings to PDF or Notion
- **Collaboration**: Comments and @mentions on notes
- **Advanced search**: Full-text search index using Supabase's built-in FTS
- **Audit trail**: Track who added/edited notes (requires auth)
