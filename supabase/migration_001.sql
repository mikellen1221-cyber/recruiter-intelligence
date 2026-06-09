-- Migration 001: Allow free-text signal_type and source_type
-- Run this in Supabase SQL Editor before deploying the updated app

ALTER TABLE notes DROP CONSTRAINT IF EXISTS notes_signal_type_check;
ALTER TABLE notes DROP CONSTRAINT IF EXISTS notes_source_type_check;
