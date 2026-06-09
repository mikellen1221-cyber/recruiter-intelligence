-- Migration 002: Add created_by field to notes
ALTER TABLE notes ADD COLUMN IF NOT EXISTS created_by TEXT;
