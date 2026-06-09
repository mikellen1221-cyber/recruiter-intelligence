import { createClient } from '@supabase/supabase-js'
import ws from 'ws'

const supabase = createClient(
  'https://doqfpntekgxuzidfifai.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRvcWZwbnRla2d4dXppZGZpZmFpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5NTIxOTMsImV4cCI6MjA5NjUyODE5M30.x53UstwvgEO4oQ1RZOoshW63CNnGA8TP0uVdZ0m-qfs',
  { realtime: { transport: ws } }
)

async function run() {
  // 1. Create Work Packet
  const { data: wp, error: wpError } = await supabase
    .from('work_packets')
    .insert({
      client_name: 'Ford Motor Company',
      work_packet_name: 'Digital & Technology Transformation',
      description: 'Building Ford\'s next-generation software and data engineering team to support connected vehicle and mobility initiatives.',
    })
    .select()
    .single()

  if (wpError || !wp) {
    console.error('Failed to create work packet:', wpError?.message)
    process.exit(1)
  }
  console.log('✓ Work packet created:', wp.id)

  // 2. Create Positions
  const { data: positions, error: posError } = await supabase
    .from('positions')
    .insert([
      { work_packet_id: wp.id, title: 'Senior Software Engineer' },
      { work_packet_id: wp.id, title: 'Cloud Architect' },
      { work_packet_id: wp.id, title: 'Data Scientist' },
      { work_packet_id: wp.id, title: 'Product Manager – Connected Vehicles' },
    ])
    .select()

  if (posError || !positions) {
    console.error('Failed to create positions:', posError?.message)
    process.exit(1)
  }
  console.log(`✓ ${positions.length} positions created`)

  const seniorSWE = positions.find(p => p.title === 'Senior Software Engineer')
  const cloudArch = positions.find(p => p.title === 'Cloud Architect')
  const pm = positions.find(p => p.title === 'Product Manager – Connected Vehicles')

  // 3. Create Notes
  const notes = [
    {
      work_packet_id: wp.id,
      position_id: seniorSWE?.id || null,
      title: 'Ford HM strongly prefers embedded systems and C++ backgrounds for Senior SWE role',
      note_body: 'In today\'s intake call with David R. (VP Engineering, Ford Connected Vehicles), he was very specific about the candidate profile. He emphasized that candidates must have hands-on embedded systems experience — ideally in automotive or aerospace — and strong C++ fundamentals. Candidates from pure web or cloud backgrounds are not a fit even if their seniority level is right. He mentioned the team has passed on several strong resumes recently because of this gap. This significantly narrows the addressable pool and requires a targeted sourcing shift toward automotive OEM alumni.',
      signal_type: 'Hiring Manager Feedback',
      source_type: 'Hiring Manager Call',
      impact_level: 'High',
      confidence_level: 'High',
      action_required: true,
      suggested_action: 'Rewrite sourcing strategy to target embedded systems engineers from automotive and aerospace. Deprioritize web-first profiles.',
      related_company: 'Ford Motor Company',
      related_skill: 'C++, Embedded Systems, AUTOSAR',
      candidate_segment: 'Embedded software engineers from automotive OEMs',
      tags: ['embedded systems', 'C++', 'requirement clarity', 'automotive', 'sourcing pivot'],
      date_captured: '2026-06-06',
      created_by: 'Michael Allen',
    },
    {
      work_packet_id: wp.id,
      position_id: cloudArch?.id || null,
      title: 'Strong talent cluster identified among cloud engineers leaving legacy automotive OEMs',
      note_body: 'During sourcing research this week, a clear talent cluster emerged: senior cloud engineers who spent 4-8 years at traditional automotive OEMs (GM, Stellantis, Magna) and are now actively seeking roles at companies with more aggressive cloud-native adoption. These candidates have the automotive domain knowledge Ford needs but are frustrated by slow digital transformation at their current employers. Several reached out organically after seeing the Ford Cloud Architect role posted. Average total comp expectations are in the $175K-$200K range. Pipeline potential is strong — estimated 40-60 qualified candidates in the metro area.',
      signal_type: 'Talent Cluster',
      source_type: 'Sourcing Research',
      impact_level: 'High',
      confidence_level: 'High',
      action_required: true,
      suggested_action: 'Build a targeted outreach sequence for cloud engineers at GM, Stellantis, and Magna with 4+ years tenure. Move quickly — this window is competitive.',
      related_company: 'GM, Stellantis, Magna',
      related_skill: 'AWS, Azure, Kubernetes, Terraform',
      candidate_segment: 'Cloud engineers transitioning out of legacy automotive OEMs',
      tags: ['talent cluster', 'cloud architecture', 'automotive OEM', 'opportunity', 'outreach'],
      date_captured: '2026-06-07',
      created_by: 'Michael Allen',
    },
    {
      work_packet_id: wp.id,
      position_id: pm?.id || null,
      title: 'Ford PM compensation benchmarks running 20% below market — impacting offer acceptance',
      note_body: 'After screening six Product Manager candidates for the Connected Vehicles PM role, a consistent pattern is emerging around compensation. Ford\'s approved band tops out at $155K base, but qualified PM candidates with connected vehicle or IoT product experience are consistently expecting $175K-$190K base plus equity. Two candidates who were strong mutual fits declined to continue after learning the comp range. A third said they would consider it only if there was meaningful equity or a sign-on bonus. Ford\'s current total comp structure — which lacks equity for non-executive roles — is a significant competitive disadvantage against tech companies recruiting the same profile.',
      signal_type: 'Compensation Insight',
      source_type: 'Candidate Interview',
      impact_level: 'High',
      confidence_level: 'High',
      action_required: true,
      suggested_action: 'Present compensation gap analysis to Ford HR contact. Recommend either raising the band to $175K or introducing a sign-on bonus to close the gap.',
      related_company: null,
      related_skill: 'Product Management, Connected Vehicles, IoT',
      candidate_segment: 'Senior PMs with connected vehicle or IoT product experience',
      tags: ['compensation', 'offer decline', 'connected vehicles', 'market rate', 'risk'],
      date_captured: '2026-06-08',
      created_by: 'Michael Allen',
    },
  ]

  const { error: notesError } = await supabase.from('notes').insert(notes)

  if (notesError) {
    console.error('Failed to create notes:', notesError.message)
    process.exit(1)
  }
  console.log(`✓ ${notes.length} notes created under Michael Allen`)
  console.log('\nAll done! Ford Motor Company work packet is live.')
}

run()
