import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { format, subDays, startOfDay, parseISO, isAfter } from 'date-fns'
import {
  FileText, AlertCircle, TrendingUp, FilePlus,
  AlertTriangle, Zap, ChevronRight, Briefcase, X,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Note, WorkPacket, Position, ImpactLevel } from '../types'
import Badge from '../components/Badge'
import NoteCard from '../components/NoteCard'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Dashboard() {
  const navigate = useNavigate()
  const [allNotes, setAllNotes] = useState<Note[]>([])
  const [workPackets, setWorkPackets] = useState<WorkPacket[]>([])
  const [allPositions, setAllPositions] = useState<Position[]>([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [filterWp, setFilterWp] = useState('')
  const [filterPos, setFilterPos] = useState('')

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

  // Positions available for selected work packet
  const availablePositions = useMemo(() =>
    filterWp ? allPositions.filter((p) => p.work_packet_id === filterWp) : allPositions,
    [allPositions, filterWp]
  )

  // Filtered notes
  const notes = useMemo(() => {
    let n = allNotes
    if (filterWp) n = n.filter((note) => note.work_packet_id === filterWp)
    if (filterPos) n = n.filter((note) => note.position_id === filterPos)
    return n
  }, [allNotes, filterWp, filterPos])

  const hasFilter = filterWp || filterPos

  function clearFilters() { setFilterWp(''); setFilterPos('') }

  if (loading) return <LoadingSpinner text="Loading dashboard..." />

  const now = new Date()
  const sevenDaysAgo = startOfDay(subDays(now, 7))
  const fourteenDaysAgo = startOfDay(subDays(now, 14))

  const thisWeek = notes.filter((n) => isAfter(parseISO(n.created_at), sevenDaysAgo))
  const lastWeek = notes.filter(
    (n) => isAfter(parseISO(n.created_at), fourteenDaysAgo) && !isAfter(parseISO(n.created_at), sevenDaysAgo)
  )
  const weekDelta = thisWeek.length - lastWeek.length

  const highImpact = notes.filter((n) => n.impact_level === 'High')
  const actionItems = notes.filter((n) => n.action_required)
  const risks = notes.filter((n) => n.signal_type === 'Risk')
  const opportunities = notes.filter((n) => n.signal_type === 'Opportunity')

  // 7-day activity chart
  const dailyCounts = Array.from({ length: 7 }, (_, i) => {
    const day = subDays(now, 6 - i)
    const dayStart = startOfDay(day)
    const dayEnd = startOfDay(subDays(day, -1))
    return {
      label: format(day, 'EEE'),
      count: notes.filter((n) => {
        const d = parseISO(n.created_at)
        return isAfter(d, dayStart) && !isAfter(d, dayEnd)
      }).length,
    }
  })
  const maxDaily = Math.max(...dailyCounts.map((d) => d.count), 1)

  // Notes by work packet
  const wpCounts = allNotes.reduce<Record<string, number>>((acc, n) => {
    if (n.work_packet_id) acc[n.work_packet_id] = (acc[n.work_packet_id] || 0) + 1
    return acc
  }, {})
  const sortedWpCounts = workPackets
    .map((wp) => ({ wp, count: wpCounts[wp.id] || 0 }))
    .sort((a, b) => b.count - a.count)
  const maxWpCount = sortedWpCounts[0]?.count || 1

  // Impact / confidence
  const impactBreakdown: Record<ImpactLevel, number> = {
    High: notes.filter((n) => n.impact_level === 'High').length,
    Medium: notes.filter((n) => n.impact_level === 'Medium').length,
    Low: notes.filter((n) => n.impact_level === 'Low').length,
  }
  const confBreakdown = {
    High: notes.filter((n) => n.confidence_level === 'High').length,
    Medium: notes.filter((n) => n.confidence_level === 'Medium').length,
    Low: notes.filter((n) => n.confidence_level === 'Low').length,
  }
  const maxImpact = Math.max(...Object.values(impactBreakdown), 1)
  const maxConf = Math.max(...Object.values(confBreakdown), 1)

  const recentHighImpact = highImpact.slice(0, 4)

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">{format(now, 'MMMM d, yyyy')} · Operational overview</p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/notes/new')}>
          <FilePlus size={15} />
          Add Note
        </button>
      </div>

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
          className="select-base w-48"
          value={filterPos}
          onChange={(e) => setFilterPos(e.target.value)}
          disabled={availablePositions.length === 0}
        >
          <option value="">All positions</option>
          {availablePositions.map((p) => (
            <option key={p.id} value={p.id}>{p.title}</option>
          ))}
        </select>

        {hasFilter && (
          <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors">
            <X size={14} /> Clear
          </button>
        )}

        {hasFilter && (
          <span className="text-xs text-gray-400">
            Showing {notes.length} of {allNotes.length} notes
          </span>
        )}
      </div>

      {/* ── Row 1: Stat cards ── */}
      <div className="grid grid-cols-5 gap-4 mb-5">
        <StatCard label="Total Notes" value={notes.length} color="text-brand-600" bg="bg-brand-50" icon={FileText} onClick={() => navigate('/notes')} />
        <StatCard
          label="This Week"
          value={thisWeek.length}
          color="text-blue-600"
          bg="bg-blue-50"
          icon={FileText}
          delta={weekDelta !== 0 ? `${weekDelta > 0 ? '+' : ''}${weekDelta} vs last week` : undefined}
          deltaUp={weekDelta >= 0}
        />
        <StatCard label="Action Items" value={actionItems.length} color="text-amber-600" bg="bg-amber-50" icon={AlertCircle} />
        <StatCard label="Risks" value={risks.length} color="text-red-600" bg="bg-red-50" icon={AlertTriangle} onClick={() => navigate('/notes')} />
        <StatCard label="Opportunities" value={opportunities.length} color="text-emerald-600" bg="bg-emerald-50" icon={Zap} onClick={() => navigate('/notes')} />
      </div>

      {/* ── Row 2: Activity + Work packets + Action items ── */}
      <div className="grid grid-cols-3 gap-5 mb-5">

        {/* 7-day activity chart */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-900">Note Activity</h2>
            <span className="text-xs text-gray-400">Last 7 days</span>
          </div>
          <div className="flex items-end justify-between gap-1.5" style={{ height: '80px' }}>
            {dailyCounts.map((d) => (
              <div key={d.label} className="flex flex-col items-center gap-1 flex-1">
                <div className="w-full flex flex-col justify-end" style={{ height: '64px' }}>
                  <div
                    className="w-full rounded-t-sm"
                    style={{
                      height: d.count === 0 ? '3px' : `${Math.max((d.count / maxDaily) * 64, 8)}px`,
                      backgroundColor: d.count === 0 ? '#f3f4f6' : '#6366f1',
                      opacity: d.count === 0 ? 1 : Math.max(0.35, d.count / maxDaily),
                    }}
                  />
                </div>
                <span className="text-[10px] text-gray-400">{d.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-gray-50 flex items-center justify-between">
            <span className="text-xs text-gray-500">{thisWeek.length} notes this week</span>
            {weekDelta !== 0 && (
              <span className={`text-xs font-medium ${weekDelta > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {weekDelta > 0 ? '+' : ''}{weekDelta} vs last week
              </span>
            )}
          </div>
        </div>

        {/* Work packet health */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-900">Work Packet Status</h2>
            <button onClick={() => navigate('/work-packets')} className="text-xs text-brand-600 hover:text-brand-700">View all</button>
          </div>
          <div className="space-y-3">
            {sortedWpCounts.map(({ wp, count }) => {
              const wpRisks = allNotes.filter((n) => n.work_packet_id === wp.id && n.signal_type === 'Risk').length
              const wpActions = allNotes.filter((n) => n.work_packet_id === wp.id && n.action_required).length
              return (
                <div key={wp.id} className="cursor-pointer group" onClick={() => navigate(`/work-packets/${wp.id}`)}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-800 group-hover:text-brand-600 transition-colors truncate">{wp.work_packet_name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-gray-400">{wp.client_name}</span>
                        {wpRisks > 0 && <span className="text-[10px] text-red-500 font-medium">{wpRisks} risk{wpRisks !== 1 ? 's' : ''}</span>}
                        {wpActions > 0 && <span className="text-[10px] text-amber-500 font-medium">{wpActions} action{wpActions !== 1 ? 's' : ''}</span>}
                      </div>
                    </div>
                    <span className="ml-3 text-xs font-semibold text-brand-600 tabular-nums flex-shrink-0">{count}</span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-gray-100">
                    <div className="h-1 rounded-full bg-brand-300" style={{ width: `${(count / maxWpCount) * 100}%` }} />
                  </div>
                </div>
              )
            })}
            {workPackets.length === 0 && <p className="text-xs text-gray-400">No work packets yet</p>}
          </div>
        </div>

        {/* Action items */}
        <div className="card p-5 border-amber-100">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-100">
              <AlertCircle size={13} className="text-amber-600" />
            </div>
            <h2 className="text-sm font-semibold text-gray-900">Pending Actions</h2>
            {actionItems.length > 0 && (
              <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                {actionItems.length}
              </span>
            )}
          </div>
          <div className="space-y-3">
            {actionItems.slice(0, 6).map((note) => (
              <div key={note.id} className="flex items-start gap-2 group cursor-pointer" onClick={() => navigate(`/notes/${note.id}`)}>
                <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-800 group-hover:text-brand-600 transition-colors line-clamp-1">{note.title}</p>
                  {note.suggested_action && (
                    <p className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">{note.suggested_action}</p>
                  )}
                </div>
                <ChevronRight size={12} className="text-gray-300 group-hover:text-brand-400 flex-shrink-0 mt-0.5" />
              </div>
            ))}
            {actionItems.length === 0 && <p className="text-xs text-gray-400">No pending actions — all clear.</p>}
            {actionItems.length > 6 && (
              <button onClick={() => navigate('/notes')} className="text-xs text-brand-600 hover:text-brand-700 font-medium">
                +{actionItems.length - 6} more
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Row 3: Impact + Confidence ── */}
      <div className="grid grid-cols-2 gap-5 mb-5">
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Impact Distribution</h2>
          {notes.length > 0 && (
            <div className="flex rounded-lg overflow-hidden h-3 mb-4 gap-px">
              {(['High', 'Medium', 'Low'] as ImpactLevel[]).map((level) => {
                const pct = (impactBreakdown[level] / notes.length) * 100
                const colors = { High: 'bg-red-400', Medium: 'bg-amber-400', Low: 'bg-emerald-400' }
                return pct > 0 ? <div key={level} className={`${colors[level]}`} style={{ width: `${pct}%` }} title={`${level}: ${impactBreakdown[level]}`} /> : null
              })}
            </div>
          )}
          <div className="space-y-2.5">
            {(['High', 'Medium', 'Low'] as ImpactLevel[]).map((level) => {
              const colors = { High: '#ef4444', Medium: '#f59e0b', Low: '#22c55e' }
              return (
                <div key={level} className="flex items-center gap-3">
                  <Badge variant="impact" value={level}>{level}</Badge>
                  <div className="flex-1 h-1.5 rounded-full bg-gray-100">
                    <div className="h-1.5 rounded-full" style={{ width: `${(impactBreakdown[level] / maxImpact) * 100}%`, backgroundColor: colors[level] }} />
                  </div>
                  <span className="text-xs font-semibold text-gray-900 tabular-nums w-5 text-right">{impactBreakdown[level]}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Confidence Distribution</h2>
          {notes.length > 0 && (
            <div className="flex rounded-lg overflow-hidden h-3 mb-4 gap-px">
              {(['High', 'Medium', 'Low'] as const).map((level) => {
                const pct = (confBreakdown[level] / notes.length) * 100
                const colors = { High: 'bg-blue-400', Medium: 'bg-purple-400', Low: 'bg-gray-300' }
                return pct > 0 ? <div key={level} className={`${colors[level]}`} style={{ width: `${pct}%` }} title={`${level}: ${confBreakdown[level]}`} /> : null
              })}
            </div>
          )}
          <div className="space-y-2.5">
            {(['High', 'Medium', 'Low'] as const).map((level) => {
              const colors = { High: '#3b82f6', Medium: '#a855f7', Low: '#9ca3af' }
              return (
                <div key={level} className="flex items-center gap-3">
                  <Badge variant="confidence" value={level}>{level}</Badge>
                  <div className="flex-1 h-1.5 rounded-full bg-gray-100">
                    <div className="h-1.5 rounded-full" style={{ width: `${(confBreakdown[level] / maxConf) * 100}%`, backgroundColor: colors[level] }} />
                  </div>
                  <span className="text-xs font-semibold text-gray-900 tabular-nums w-5 text-right">{confBreakdown[level]}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── Row 4: Recent high-impact notes ── */}
      {recentHighImpact.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-900">Recent High-Impact Notes</h2>
            <button onClick={() => navigate('/notes')} className="text-xs text-brand-600 hover:text-brand-700 font-medium">View all</button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {recentHighImpact.map((note) => <NoteCard key={note.id} note={note} />)}
          </div>
        </div>
      )}

      {notes.length === 0 && (
        <div className="card p-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 mx-auto mb-4">
            <Briefcase size={24} className="text-brand-400" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 mb-1">
            {hasFilter ? 'No notes match this filter' : 'Start capturing intelligence'}
          </h3>
          <p className="text-sm text-gray-500 max-w-xs mx-auto mb-5">
            {hasFilter ? 'Try a different work packet or position.' : 'Add your first recruiting note to get started.'}
          </p>
          {hasFilter
            ? <button className="btn-secondary mx-auto" onClick={clearFilters}>Clear filters</button>
            : <button className="btn-primary mx-auto" onClick={() => navigate('/notes/new')}><FilePlus size={15} />Add First Note</button>
          }
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, color, bg, icon: Icon, delta, deltaUp, onClick }: {
  label: string; value: number; color: string; bg: string; icon: React.ElementType
  delta?: string; deltaUp?: boolean; onClick?: () => void
}) {
  return (
    <div className={`card p-5 ${onClick ? 'cursor-pointer hover:shadow-card-hover transition-shadow' : ''}`} onClick={onClick}>
      <div className="flex items-start justify-between mb-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${bg}`}>
          <Icon size={16} className={color} />
        </div>
        {delta && (
          <span className={`text-[10px] font-medium ${deltaUp ? 'text-emerald-600' : 'text-gray-400'}`}>{delta}</span>
        )}
      </div>
      <p className="text-3xl font-semibold text-gray-900 tabular-nums">{value}</p>
      <p className="text-xs text-gray-500 mt-1">{label}</p>
    </div>
  )
}
