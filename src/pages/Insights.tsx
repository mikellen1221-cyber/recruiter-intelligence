import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, Wrench, AlertTriangle, Zap, DollarSign, Users, TrendingUp, BarChart3, X, Tag } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Note, WorkPacket, Position } from '../types'
import Badge from '../components/Badge'
import LoadingSpinner from '../components/LoadingSpinner'
import PageHeader from '../components/PageHeader'

export default function Insights() {
  const navigate = useNavigate()
  const [allNotes, setAllNotes] = useState<Note[]>([])
  const [workPackets, setWorkPackets] = useState<WorkPacket[]>([])
  const [allPositions, setAllPositions] = useState<Position[]>([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [filterCompany, setFilterCompany] = useState('')
  const [filterPos, setFilterPos] = useState('')
  const [filterWp, setFilterWp] = useState('')

  useEffect(() => {
    async function load() {
      const [notesRes, wpRes, posRes] = await Promise.all([
        supabase.from('notes').select('*, work_packets(*), positions(*)').order('created_at', { ascending: false }),
        supabase.from('work_packets').select('*').order('client_name'),
        supabase.from('positions').select('*').order('title'),
      ])
      if (notesRes.data) setAllNotes(notesRes.data as Note[])
      if (wpRes.data) setWorkPackets(wpRes.data)
      if (posRes.data) setAllPositions(posRes.data)
      setLoading(false)
    }
    load()
  }, [])

  // Unique companies from notes
  const allCompanies = useMemo(() => {
    const set = new Set<string>()
    allNotes.forEach((n) => { if (n.related_company) set.add(n.related_company) })
    return Array.from(set).sort()
  }, [allNotes])

  // Positions available for selected work packet
  const availablePositions = useMemo(() =>
    filterWp ? allPositions.filter((p) => p.work_packet_id === filterWp) : allPositions,
    [allPositions, filterWp]
  )

  // Filtered notes
  const notes = useMemo(() => {
    let n = allNotes
    if (filterCompany) n = n.filter((note) => note.related_company === filterCompany)
    if (filterPos) n = n.filter((note) => note.position_id === filterPos)
    if (filterWp) n = n.filter((note) => note.work_packet_id === filterWp)
    return n
  }, [allNotes, filterCompany, filterPos, filterWp])

  const hasFilter = filterCompany || filterPos || filterWp

  function clearFilters() { setFilterCompany(''); setFilterPos(''); setFilterWp('') }

  if (loading) return <LoadingSpinner text="Analyzing signals..." />

  // ── Analytics ──

  // Signal type distribution
  const signalCounts = notes.reduce<Record<string, number>>((acc, n) => {
    acc[n.signal_type] = (acc[n.signal_type] || 0) + 1
    return acc
  }, {})
  const topSignals = Object.entries(signalCounts).sort((a, b) => b[1] - a[1])
  const maxSignal = topSignals[0]?.[1] || 1

  // Top companies
  const companyCounts = notes.reduce<Record<string, number>>((acc, n) => {
    if (n.related_company) acc[n.related_company] = (acc[n.related_company] || 0) + 1
    return acc
  }, {})
  const topCompanies = Object.entries(companyCounts).sort((a, b) => b[1] - a[1]).slice(0, 10)
  const maxCompany = topCompanies[0]?.[1] || 1

  // Top skills
  const skillCounts = notes.reduce<Record<string, number>>((acc, n) => {
    if (n.related_skill) {
      // Split comma-separated skills
      n.related_skill.split(',').map((s) => s.trim()).filter(Boolean).forEach((s) => {
        acc[s] = (acc[s] || 0) + 1
      })
    }
    return acc
  }, {})
  const topSkills = Object.entries(skillCounts).sort((a, b) => b[1] - a[1]).slice(0, 10)
  const maxSkill = topSkills[0]?.[1] || 1

  // Candidate segments
  const segmentCounts = notes.reduce<Record<string, number>>((acc, n) => {
    if (n.candidate_segment) acc[n.candidate_segment] = (acc[n.candidate_segment] || 0) + 1
    return acc
  }, {})
  const topSegments = Object.entries(segmentCounts).sort((a, b) => b[1] - a[1]).slice(0, 6)

  // Tags / themes
  const tagCounts = notes.reduce<Record<string, number>>((acc, n) => {
    n.tags?.forEach((t) => { acc[t] = (acc[t] || 0) + 1 })
    return acc
  }, {})
  const topTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 14)

  // Compensation notes
  const compNotes = notes.filter((n) => n.signal_type === 'Compensation Insight')

  // High-confidence market signals
  const highConfMarket = notes.filter((n) => n.confidence_level === 'High' && n.signal_type === 'Market Signal')

  // Talent clusters
  const talentClusters = notes.filter((n) => n.signal_type === 'Talent Cluster')

  // Risks / opportunities for cross-search view
  const risks = notes.filter((n) => n.signal_type === 'Risk')
  const opportunities = notes.filter((n) => n.signal_type === 'Opportunity')

  // Source type breakdown
  const sourceCounts = notes.reduce<Record<string, number>>((acc, n) => {
    acc[n.source_type] = (acc[n.source_type] || 0) + 1
    return acc
  }, {})
  const topSources = Object.entries(sourceCounts).sort((a, b) => b[1] - a[1])
  const maxSource = topSources[0]?.[1] || 1

  return (
    <div className="p-8">
      <PageHeader
        title="Insights"
        subtitle="Cross-search pattern analysis — companies, skills, compensation, and talent"
      />

      {/* Filter bar */}
      <div className="flex items-center gap-3 mb-6">
        <select
          className="select-base w-56"
          value={filterWp}
          onChange={(e) => { setFilterWp(e.target.value); setFilterPos('') }}
        >
          <option value="">All work packets</option>
          {workPackets.map((wp) => (
            <option key={wp.id} value={wp.id}>{wp.client_name} — {wp.work_packet_name}</option>
          ))}
        </select>

        <select
          className="select-base w-44"
          value={filterPos}
          onChange={(e) => setFilterPos(e.target.value)}
          disabled={availablePositions.length === 0}
        >
          <option value="">All positions</option>
          {availablePositions.map((p) => (
            <option key={p.id} value={p.id}>{p.title}</option>
          ))}
        </select>

        <select
          className="select-base w-44"
          value={filterCompany}
          onChange={(e) => setFilterCompany(e.target.value)}
        >
          <option value="">All companies</option>
          {allCompanies.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        {hasFilter && (
          <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors">
            <X size={14} /> Clear
          </button>
        )}

        {hasFilter && (
          <span className="text-xs text-gray-400">
            Analyzing {notes.length} of {allNotes.length} notes
          </span>
        )}
      </div>

      {/* ── Row 1: Signal distribution + Source breakdown ── */}
      <div className="grid grid-cols-2 gap-5 mb-5">
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={14} className="text-brand-600" />
            <h2 className="text-sm font-semibold text-gray-900">Signal Type Distribution</h2>
            <span className="ml-auto text-xs text-gray-400">{notes.length} notes</span>
          </div>
          <div className="space-y-2.5">
            {topSignals.map(([signal, count]) => (
              <div key={signal}>
                <div className="flex items-center justify-between mb-1">
                  <Badge variant="signal" value={signal as any}>{signal}</Badge>
                  <span className="text-xs font-semibold text-gray-900 tabular-nums">{count}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-gray-100">
                  <div className="h-1.5 rounded-full bg-brand-400" style={{ width: `${(count / maxSignal) * 100}%` }} />
                </div>
              </div>
            ))}
            {topSignals.length === 0 && <p className="text-xs text-gray-400">No data for this filter</p>}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={14} className="text-brand-600" />
            <h2 className="text-sm font-semibold text-gray-900">Intelligence Sources</h2>
          </div>
          <div className="space-y-2.5">
            {topSources.map(([source, count]) => (
              <div key={source}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-600 truncate max-w-[200px]">{source}</span>
                  <span className="text-xs font-semibold text-gray-900 tabular-nums ml-2">{count}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-gray-100">
                  <div className="h-1.5 rounded-full bg-indigo-300" style={{ width: `${(count / maxSource) * 100}%` }} />
                </div>
              </div>
            ))}
            {topSources.length === 0 && <p className="text-xs text-gray-400">No data</p>}
          </div>
        </div>
      </div>

      {/* ── Row 2: Companies + Skills ── */}
      <div className="grid grid-cols-2 gap-5 mb-5">
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Building2 size={14} className="text-brand-600" />
            <h2 className="text-sm font-semibold text-gray-900">Most Mentioned Companies</h2>
          </div>
          <div className="space-y-2.5">
            {topCompanies.map(([company, count]) => (
              <div key={company}>
                <div className="flex items-center justify-between mb-1">
                  <button
                    className="text-xs font-medium text-gray-700 hover:text-brand-600 transition-colors text-left truncate max-w-[200px]"
                    onClick={() => setFilterCompany(filterCompany === company ? '' : company)}
                  >
                    {company}
                    {filterCompany === company && <span className="ml-1 text-brand-500">✓</span>}
                  </button>
                  <span className="text-xs font-semibold text-gray-900 tabular-nums ml-2 flex-shrink-0">
                    {count} note{count !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-gray-100">
                  <div className="h-1.5 rounded-full bg-blue-300" style={{ width: `${(count / maxCompany) * 100}%` }} />
                </div>
              </div>
            ))}
            {topCompanies.length === 0 && <p className="text-xs text-gray-400">No company data yet. Add related companies to your notes.</p>}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Wrench size={14} className="text-brand-600" />
            <h2 className="text-sm font-semibold text-gray-900">Most Demanded Skills</h2>
          </div>
          <div className="space-y-2.5">
            {topSkills.map(([skill, count]) => (
              <div key={skill}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-gray-700 truncate max-w-[200px]">{skill}</span>
                  <span className="text-xs font-semibold text-gray-900 tabular-nums ml-2 flex-shrink-0">
                    {count} note{count !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-gray-100">
                  <div className="h-1.5 rounded-full bg-teal-300" style={{ width: `${(count / maxSkill) * 100}%` }} />
                </div>
              </div>
            ))}
            {topSkills.length === 0 && <p className="text-xs text-gray-400">No skill data yet. Add related skills to your notes.</p>}
          </div>
        </div>
      </div>

      {/* ── Row 3: Compensation + Talent clusters ── */}
      <div className="grid grid-cols-2 gap-5 mb-5">
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <DollarSign size={14} className="text-amber-600" />
            <h2 className="text-sm font-semibold text-gray-900">Compensation Intelligence</h2>
            <span className="ml-auto text-xs text-gray-400">{compNotes.length} notes</span>
          </div>
          <div className="space-y-3">
            {compNotes.slice(0, 5).map((n) => (
              <div key={n.id} className="cursor-pointer group" onClick={() => navigate(`/notes/${n.id}`)}>
                <p className="text-xs font-medium text-gray-800 group-hover:text-brand-600 transition-colors line-clamp-2">{n.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="confidence" value={n.confidence_level}>{n.confidence_level} conf.</Badge>
                  {n.positions && <span className="text-[10px] text-gray-400">{n.positions.title}</span>}
                </div>
              </div>
            ))}
            {compNotes.length === 0 && <p className="text-xs text-gray-400">No compensation insights yet.</p>}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users size={14} className="text-teal-600" />
            <h2 className="text-sm font-semibold text-gray-900">Talent Clusters</h2>
            <span className="ml-auto text-xs text-gray-400">{talentClusters.length} clusters</span>
          </div>
          <div className="space-y-3">
            {talentClusters.slice(0, 5).map((n) => (
              <div key={n.id} className="cursor-pointer group" onClick={() => navigate(`/notes/${n.id}`)}>
                <p className="text-xs font-medium text-gray-800 group-hover:text-brand-600 transition-colors line-clamp-2">{n.title}</p>
                {n.candidate_segment && (
                  <p className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">{n.candidate_segment}</p>
                )}
              </div>
            ))}
            {talentClusters.length === 0 && <p className="text-xs text-gray-400">No talent clusters captured yet.</p>}
            {/* Candidate segments */}
            {topSegments.length > 0 && (
              <div className="pt-3 mt-3 border-t border-gray-50">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Candidate Segments</p>
                <div className="space-y-1.5">
                  {topSegments.map(([seg, count]) => (
                    <div key={seg} className="flex items-center justify-between">
                      <span className="text-xs text-gray-600 truncate max-w-[180px]">{seg}</span>
                      <span className="text-[10px] text-gray-400 ml-2 flex-shrink-0">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Row 4: High-confidence market signals + Risks/Opps ── */}
      <div className="grid grid-cols-3 gap-5 mb-5">
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={14} className="text-blue-500" />
            <h2 className="text-sm font-semibold text-gray-900">High-Confidence Market Signals</h2>
          </div>
          <div className="space-y-3">
            {highConfMarket.slice(0, 5).map((n) => (
              <div key={n.id} className="cursor-pointer group" onClick={() => navigate(`/notes/${n.id}`)}>
                <p className="text-xs font-medium text-gray-800 group-hover:text-brand-600 transition-colors line-clamp-2">{n.title}</p>
                {n.work_packets && <p className="text-[10px] text-gray-400 mt-0.5">{n.work_packets.client_name}</p>}
              </div>
            ))}
            {highConfMarket.length === 0 && <p className="text-xs text-gray-400">No high-confidence market signals yet.</p>}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={14} className="text-red-500" />
            <h2 className="text-sm font-semibold text-gray-900">Cross-Search Risks</h2>
            <span className="ml-auto text-xs text-gray-400">{risks.length}</span>
          </div>
          <div className="space-y-3">
            {risks.slice(0, 5).map((n) => (
              <div key={n.id} className="cursor-pointer group" onClick={() => navigate(`/notes/${n.id}`)}>
                <p className="text-xs font-medium text-gray-800 group-hover:text-brand-600 transition-colors line-clamp-2">{n.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant="impact" value={n.impact_level}>{n.impact_level}</Badge>
                  {n.work_packets && <span className="text-[10px] text-gray-400">{n.work_packets.client_name}</span>}
                </div>
              </div>
            ))}
            {risks.length === 0 && <p className="text-xs text-gray-400">No risks flagged.</p>}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Zap size={14} className="text-emerald-500" />
            <h2 className="text-sm font-semibold text-gray-900">Cross-Search Opportunities</h2>
            <span className="ml-auto text-xs text-gray-400">{opportunities.length}</span>
          </div>
          <div className="space-y-3">
            {opportunities.slice(0, 5).map((n) => (
              <div key={n.id} className="cursor-pointer group" onClick={() => navigate(`/notes/${n.id}`)}>
                <p className="text-xs font-medium text-gray-800 group-hover:text-brand-600 transition-colors line-clamp-2">{n.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant="impact" value={n.impact_level}>{n.impact_level}</Badge>
                  {n.work_packets && <span className="text-[10px] text-gray-400">{n.work_packets.client_name}</span>}
                </div>
              </div>
            ))}
            {opportunities.length === 0 && <p className="text-xs text-gray-400">No opportunities captured.</p>}
          </div>
        </div>
      </div>

      {/* ── Row 5: Recurring themes / tags ── */}
      {topTags.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Tag size={14} className="text-brand-600" />
            <h2 className="text-sm font-semibold text-gray-900">Recurring Themes</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {topTags.map(([tag, count]) => (
              <div key={tag} className="flex items-center gap-1.5">
                <Badge variant="tag" size="md">{tag}</Badge>
                <span className="text-[10px] text-gray-400">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
