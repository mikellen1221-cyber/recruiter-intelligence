export type SignalType =
  | 'Hiring Manager Feedback'
  | 'Requirement Change'
  | 'Market Signal'
  | 'Candidate Feedback'
  | 'Compensation Insight'
  | 'Talent Cluster'
  | 'Risk'
  | 'Opportunity'
  | 'Scheduling Change'
  | 'Other';

export type SourceType =
  | 'Hiring Manager Call'
  | 'Candidate Interview'
  | 'Sourcing Research'
  | 'Market Research'
  | 'Internal Recruiter Observation'
  | 'Client Meeting'
  | 'Team Discussion'
  | 'Other';

export type ImpactLevel = 'Low' | 'Medium' | 'High';
export type ConfidenceLevel = 'Low' | 'Medium' | 'High';

export interface WorkPacket {
  id: string;
  client_name: string;
  work_packet_name: string;
  description: string | null;
  created_at: string;
}

export interface Position {
  id: string;
  work_packet_id: string;
  title: string;
  status: string;
  created_at: string;
}

export interface Note {
  id: string;
  work_packet_id: string | null;
  position_id: string | null;
  title: string;
  note_body: string;
  signal_type: SignalType;
  source_type: SourceType;
  impact_level: ImpactLevel;
  confidence_level: ConfidenceLevel;
  action_required: boolean;
  suggested_action: string | null;
  related_company: string | null;
  related_skill: string | null;
  candidate_segment: string | null;
  tags: string[];
  date_captured: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  work_packets?: WorkPacket;
  positions?: Position;
}

export interface NoteFilters {
  search: string;
  work_packet_id: string;
  position_id: string;
  signal_type: string;
  impact_level: string;
  confidence_level: string;
  tag: string;
  action_required: string;
  created_by: string;
  sort: 'newest' | 'oldest' | 'impact' | 'confidence';
}

export const SIGNAL_TYPES: SignalType[] = [
  'Hiring Manager Feedback',
  'Requirement Change',
  'Market Signal',
  'Candidate Feedback',
  'Compensation Insight',
  'Talent Cluster',
  'Risk',
  'Opportunity',
  'Scheduling Change',
  'Other',
];

export const SOURCE_TYPES: SourceType[] = [
  'Hiring Manager Call',
  'Candidate Interview',
  'Sourcing Research',
  'Market Research',
  'Internal Recruiter Observation',
  'Client Meeting',
  'Team Discussion',
  'Other',
];

export const IMPACT_LEVELS: ImpactLevel[] = ['Low', 'Medium', 'High'];
export const CONFIDENCE_LEVELS: ConfidenceLevel[] = ['Low', 'Medium', 'High'];
