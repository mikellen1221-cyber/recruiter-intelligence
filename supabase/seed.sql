-- Vereda Labs Recruiter Intelligence Tool
-- Seed Data

-- Work Packets
INSERT INTO work_packets (id, client_name, work_packet_name, description) VALUES
  ('a1b2c3d4-0001-0000-0000-000000000001', 'Acme Corp', 'Technology Transformation', 'Modernizing Acme''s engineering org with cloud-native, product-led talent.'),
  ('a1b2c3d4-0002-0000-0000-000000000002', 'Acme Corp', 'Data & Analytics', 'Building Acme''s data platform team to support self-serve analytics.'),
  ('a1b2c3d4-0003-0000-0000-000000000003', 'Pinnacle Health', 'Digital Operations', 'Filling critical digital and security roles for Pinnacle''s IT modernization initiative.');

-- Positions
INSERT INTO positions (id, work_packet_id, title, status) VALUES
  ('b1b2c3d4-0001-0000-0000-000000000001', 'a1b2c3d4-0001-0000-0000-000000000001', 'Senior Software Engineer', 'active'),
  ('b1b2c3d4-0002-0000-0000-000000000001', 'a1b2c3d4-0001-0000-0000-000000000001', 'Cloud Infrastructure Lead', 'active'),
  ('b1b2c3d4-0003-0000-0000-000000000001', 'a1b2c3d4-0001-0000-0000-000000000001', 'Product Manager', 'active'),
  ('b1b2c3d4-0004-0000-0000-000000000002', 'a1b2c3d4-0002-0000-0000-000000000002', 'Data Engineer', 'active'),
  ('b1b2c3d4-0005-0000-0000-000000000002', 'a1b2c3d4-0002-0000-0000-000000000002', 'Analytics Manager', 'active'),
  ('b1b2c3d4-0006-0000-0000-000000000003', 'a1b2c3d4-0003-0000-0000-000000000003', 'Security Analyst', 'active'),
  ('b1b2c3d4-0007-0000-0000-000000000003', 'a1b2c3d4-0003-0000-0000-000000000003', 'IT Project Manager', 'active'),
  ('b1b2c3d4-0008-0000-0000-000000000003', 'a1b2c3d4-0003-0000-0000-000000000003', 'Business Systems Analyst', 'active');

-- Notes
INSERT INTO notes (work_packet_id, position_id, title, note_body, signal_type, source_type, impact_level, confidence_level, action_required, suggested_action, related_company, related_skill, candidate_segment, tags, date_captured) VALUES

-- Acme Data & Analytics — Data Engineer requirement change
('a1b2c3d4-0002-0000-0000-000000000002', 'b1b2c3d4-0004-0000-0000-000000000002',
 'Hiring manager now requires dbt and Snowflake for Data Engineer role',
 'On today''s check-in call, Marcus (HM) confirmed that the Data Engineer spec has been updated. Candidates must now have hands-on dbt and Snowflake experience — not just "familiarity." This rules out several candidates already in process who only have Spark/Hadoop backgrounds. He mentioned this was driven by the architecture decision made last week to go all-in on the modern data stack.',
 'Requirement Change', 'Hiring Manager Call', 'High', 'High',
 true, 'Update JD and sourcing criteria immediately. Resurface pipeline with dbt/Snowflake filter.',
 NULL, 'dbt, Snowflake', 'Data engineers with modern stack experience',
 ARRAY['dbt', 'Snowflake', 'modern data stack', 'requirement update'], '2026-06-01'),

-- Acme Tech — Cloud infrastructure candidate signal
('a1b2c3d4-0001-0000-0000-000000000001', 'b1b2c3d4-0002-0000-0000-000000000001',
 'ApexCloud candidates reporting uncertainty following leadership change',
 'Three separate candidates sourced from ApexCloud have mentioned unprompted that morale is low following the departure of their CTO and VP of Engineering last month. One candidate said "a lot of good people are quietly looking." This is a significant talent availability window. ApexCloud infrastructure engineers are typically strong fits for the Cloud Infrastructure Lead role.',
 'Market Signal', 'Candidate Interview', 'High', 'High',
 true, 'Increase outreach velocity to ApexCloud infrastructure team immediately. Window may close in 30-60 days.',
 'ApexCloud', 'Kubernetes, Terraform', 'Infrastructure engineers at post-layoff companies',
 ARRAY['talent availability', 'leadership change', 'ApexCloud', 'cloud infrastructure'], '2026-05-28'),

-- Pinnacle Health — Security analyst remote preference
('a1b2c3d4-0003-0000-0000-000000000003', 'b1b2c3d4-0006-0000-0000-000000000003',
 'Security Analyst candidates in healthcare want hybrid flexibility',
 'Spoke with five Security Analyst candidates over the past two weeks. All five raised remote or hybrid flexibility before compensation. Two declined to proceed when they learned the role was 4 days on-site. Pinnacle''s current requirement of full on-site significantly limits the addressable candidate pool. Healthcare security talent skews heavily toward remote-preferred.',
 'Candidate Feedback', 'Candidate Interview', 'High', 'High',
 true, 'Escalate to Pinnacle client: recommend shifting to hybrid 2-3 days to broaden the pipeline.',
 'Pinnacle Health', 'Security, SIEM', 'Healthcare cybersecurity professionals',
 ARRAY['remote work', 'hybrid', 'candidate preference', 'healthcare security'], '2026-05-30'),

-- Acme Data — Analytics Manager talent cluster discovery
('a1b2c3d4-0002-0000-0000-000000000002', 'b1b2c3d4-0005-0000-0000-000000000002',
 'Strong Analytics Manager talent cluster found among former fintech operations analysts',
 'Sourcing research revealed a strong cluster of Analytics Manager candidates with BI leadership experience among former operations analysts from fintech companies (Stripe, Brex, Ramp). These candidates have direct experience building self-serve analytics from scratch and managing stakeholder relationships at scale — a near-perfect match for what Acme is building. Average tenure is 3-4 years, many are now at 2+ years in current role.',
 'Talent Cluster', 'Sourcing Research', 'High', 'High',
 false, NULL,
 'Stripe, Brex, Ramp', 'SQL, Looker, dbt', 'Former fintech operations analysts',
 ARRAY['talent cluster', 'fintech', 'analytics leadership', 'sourcing'], '2026-05-25'),

-- Acme Tech — PM compensation signal
('a1b2c3d4-0001-0000-0000-000000000001', 'b1b2c3d4-0003-0000-0000-000000000001',
 'Product Manager candidates with AI workflow experience expect $200K+ total comp',
 'After screening eight PM candidates this week, a clear pattern emerged: any candidate with genuine AI product experience (building LLM workflows, managing AI roadmaps) has a reservation price of $190K-$220K total comp. Candidates without AI experience are more available in the $150K-$170K range. Acme''s current budget is $165K. If they want AI-native PMs, the comp band needs to be revised.',
 'Compensation Insight', 'Candidate Interview', 'High', 'Medium',
 true, 'Present comp market data to Acme HM. Recommend flex to $180K base for AI-experienced PMs.',
 NULL, 'Product Management, AI, LLM', 'Senior PMs with AI product experience',
 ARRAY['compensation', 'AI', 'product management', 'market rate'], '2026-06-02'),

-- Pinnacle Health — IT PM opportunity
('a1b2c3d4-0003-0000-0000-000000000003', 'b1b2c3d4-0007-0000-0000-000000000003',
 'IT PM talent available from recent Epic Systems restructuring',
 'Sources indicate that Epic Systems completed a quiet round of layoffs in their implementation consulting division last month, affecting roughly 80 PMs and project leads. Several have healthcare IT PM backgrounds that map closely to Pinnacle''s requirements. These candidates are active on LinkedIn and moving quickly.',
 'Opportunity', 'Market Research', 'High', 'Medium',
 true, 'Prioritize sourcing from Epic alumni. Target implementation PMs with 4+ years experience.',
 'Epic Systems', 'Project Management, Healthcare IT, EHR', 'Healthcare IT project managers',
 ARRAY['layoff', 'Epic Systems', 'healthcare IT', 'opportunity', 'IT project management'], '2026-06-03'),

-- Acme Tech — SSE positive signal
('a1b2c3d4-0001-0000-0000-000000000001', 'b1b2c3d4-0001-0000-0000-000000000001',
 'Acme HM very positive about candidate pipeline quality for Senior Software Engineer',
 'Weekly check-in with Priya (HM, Acme Tech) was very encouraging. She reviewed six profiles sent this week and flagged four as "strong yes for interview." She noted the candidates had better system design depth than what she saw in previous searches. She specifically called out candidates from Series B/C startups with distributed systems experience as especially relevant.',
 'Hiring Manager Feedback', 'Hiring Manager Call', 'Medium', 'High',
 false, NULL,
 NULL, 'Distributed systems, Go, Kubernetes', 'Engineers from mid-stage startups',
 ARRAY['positive feedback', 'pipeline quality', 'software engineering', 'distributed systems'], '2026-06-04'),

-- Pinnacle — BSA scheduling challenge
('a1b2c3d4-0003-0000-0000-000000000003', 'b1b2c3d4-0008-0000-0000-000000000003',
 'Pinnacle interview scheduling delays causing top BSA candidate to consider other offers',
 'Sarah K. (top-ranked BSA candidate) has communicated through her contact that she has two other offers pending and needs a decision from Pinnacle within 7 business days. Pinnacle''s interview panel has had repeated scheduling conflicts over the past 3 weeks. If the panel cannot complete interviews by June 13, we will likely lose her.',
 'Risk', 'Internal Recruiter Observation', 'High', 'High',
 true, 'Contact Pinnacle hiring team today. Request emergency panel scheduling by June 10.',
 NULL, 'Business Analysis, ERP', 'Senior BSA candidates',
 ARRAY['scheduling risk', 'candidate loss risk', 'urgency', 'BSA'], '2026-06-05'),

-- Acme Data — market signal on data talent
('a1b2c3d4-0002-0000-0000-000000000002', NULL,
 'Data engineering talent pool tightening in Q2 due to AI infrastructure hiring surge',
 'Market research and multiple conversations with candidates this week confirm that senior data engineering talent is in extremely high demand. AI companies (OpenAI, Anthropic, Cohere, etc.) are pulling heavily from the same pool Acme targets. Time-to-hire for data engineers with Snowflake/dbt experience has reportedly increased from 45 to 75+ days at comparable companies. This is a pipeline risk for Acme''s Data & Analytics search.',
 'Market Signal', 'Market Research', 'High', 'Medium',
 true, 'Accelerate Acme Data pipeline now. Expand sourcing to Tier 2 cities and remote-first candidates.',
 NULL, 'dbt, Snowflake, Spark', 'Senior data engineers',
 ARRAY['market tightening', 'AI hiring surge', 'data engineering', 'pipeline risk'], '2026-06-01'),

-- Acme Tech — remote work preference
('a1b2c3d4-0001-0000-0000-000000000001', 'b1b2c3d4-0001-0000-0000-000000000001',
 'Strong SSE candidates prefer remote-first or async-friendly teams',
 'Of the twelve senior software engineers screened this month, nine expressed a clear preference for remote or remote-first environments. Acme''s 3-day in-office requirement is acceptable to most, but two top candidates have declined to proceed citing the commute distance. Worth flagging this to Acme as a soft risk for long-term pipeline depth.',
 'Candidate Feedback', 'Candidate Interview', 'Medium', 'High',
 false, NULL,
 NULL, 'Remote work', 'Senior software engineers',
 ARRAY['remote work', 'candidate preference', 'location', 'software engineering'], '2026-05-27'),

-- Pinnacle — BSA opportunity from SAP layoff
('a1b2c3d4-0003-0000-0000-000000000003', 'b1b2c3d4-0008-0000-0000-000000000003',
 'SAP restructuring releasing strong BSA candidates into market',
 'SAP''s recent restructuring in their North American consulting practice has released a number of Business Systems Analysts with ERP implementation experience. Several have reached out organically. Their background with large healthcare system implementations makes them strong fits for Pinnacle''s BSA role, assuming the salary expectations align.',
 'Opportunity', 'Sourcing Research', 'Medium', 'Medium',
 true, 'Screen SAP alumni BSAs for Pinnacle BSA role. Confirm ERP/healthcare experience before advancing.',
 'SAP', 'ERP, Business Analysis, SAP S/4HANA', 'SAP consulting alumni',
 ARRAY['SAP', 'layoff', 'opportunity', 'ERP', 'business analysis'], '2026-05-26'),

-- Acme Tech — Cloud lead requirement change
('a1b2c3d4-0001-0000-0000-000000000001', 'b1b2c3d4-0002-0000-0000-000000000001',
 'Cloud Infrastructure Lead now requires FinOps experience — new budget ownership',
 'During an alignment call, Acme''s CTO mentioned that the Cloud Infrastructure Lead role has expanded in scope. The new hire will own cloud cost management and be expected to drive FinOps practices. This is a significant requirement addition that was not in the original spec. Only two of our current pipeline candidates have explicit FinOps experience.',
 'Requirement Change', 'Client Meeting', 'High', 'High',
 true, 'Update JD. Resurface FinOps-experienced candidates. Review current pipeline against new criteria.',
 NULL, 'FinOps, AWS Cost Explorer, Kubernetes', 'Cloud engineers with cost management experience',
 ARRAY['FinOps', 'requirement change', 'cloud infrastructure', 'scope expansion'], '2026-06-04');
