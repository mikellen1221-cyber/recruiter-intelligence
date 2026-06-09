-- Vereda Labs Recruiter Intelligence Tool
-- Schema

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Work Packets
CREATE TABLE IF NOT EXISTS work_packets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_name TEXT NOT NULL,
  work_packet_name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Positions
CREATE TABLE IF NOT EXISTS positions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  work_packet_id UUID REFERENCES work_packets(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'on_hold', 'filled', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notes
CREATE TABLE IF NOT EXISTS notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  work_packet_id UUID REFERENCES work_packets(id) ON DELETE SET NULL,
  position_id UUID REFERENCES positions(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  note_body TEXT NOT NULL,
  signal_type TEXT NOT NULL CHECK (signal_type IN (
    'Hiring Manager Feedback',
    'Requirement Change',
    'Market Signal',
    'Candidate Feedback',
    'Compensation Insight',
    'Talent Cluster',
    'Risk',
    'Opportunity',
    'Scheduling Change',
    'Other'
  )),
  source_type TEXT NOT NULL CHECK (source_type IN (
    'Hiring Manager Call',
    'Candidate Interview',
    'Sourcing Research',
    'Market Research',
    'Internal Recruiter Observation',
    'Client Meeting',
    'Team Discussion',
    'Other'
  )),
  impact_level TEXT NOT NULL DEFAULT 'Medium' CHECK (impact_level IN ('Low', 'Medium', 'High')),
  confidence_level TEXT NOT NULL DEFAULT 'Medium' CHECK (confidence_level IN ('Low', 'Medium', 'High')),
  action_required BOOLEAN DEFAULT false,
  suggested_action TEXT,
  related_company TEXT,
  related_skill TEXT,
  candidate_segment TEXT,
  tags TEXT[] DEFAULT '{}',
  date_captured DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_notes_updated_at
  BEFORE UPDATE ON notes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_notes_work_packet_id ON notes(work_packet_id);
CREATE INDEX IF NOT EXISTS idx_notes_position_id ON notes(position_id);
CREATE INDEX IF NOT EXISTS idx_notes_signal_type ON notes(signal_type);
CREATE INDEX IF NOT EXISTS idx_notes_impact_level ON notes(impact_level);
CREATE INDEX IF NOT EXISTS idx_notes_confidence_level ON notes(confidence_level);
CREATE INDEX IF NOT EXISTS idx_notes_action_required ON notes(action_required);
CREATE INDEX IF NOT EXISTS idx_notes_date_captured ON notes(date_captured DESC);
CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_positions_work_packet_id ON positions(work_packet_id);

-- Row Level Security (disabled for now — add auth later if needed)
ALTER TABLE work_packets DISABLE ROW LEVEL SECURITY;
ALTER TABLE positions DISABLE ROW LEVEL SECURITY;
ALTER TABLE notes DISABLE ROW LEVEL SECURITY;
