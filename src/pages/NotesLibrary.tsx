import { useEffect, useState, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X, FilePlus } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Note, WorkPacket, NoteFilters } from '../types'
import { SIGNAL_TYPES, IMPACT_LEVELS, CONFIDENCE_LEVELS } from '../types'
import NoteCard from '../components/NoteCard'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'

const defaultFilters: NoteFilters = {
  search: '',
  work_packet_id: '',
  position_id: '',
  signal_type: '',
  impact_level: '',
  confidence_level: '',
  tag: '',
  action_required: '',
  created_by: '',
  sort: 'newest',
}

export default function NotesLibrary() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [notes, setNotes] = useState<Note[]>([])
  const [workPackets, setWorkPackets] = useState<WorkPacket[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<NoteFilters>({
    ...defaultFilters,
    work_packet_id: searchParams.get('work_packet') || '',
    signal_type: searchParams.get('signal_type') || '',
  })
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    async function load() {
      const [notesRes, wpRes] = await Promise.all([
        supabase.from('notes').select('*, work_packets(*), positions(*)').order('created_at', { ascending: false }),
        supabase.from('work_packets').select('*').order('client_name'),
      ])
      if (notesRes.data) setNotes(notesRes.data as Note[])
      if (wpRes.data) setWorkPackets(wpRes.data)
      setLoading(false)
    }
    load()
  }, [])

  const allTags = useMemo(() => {
    const set = new Set<string>()
    notes.forEach((n) => n.tags?.forEach((t) => set.add(t)))
    return Array.from(set).sort()
  }, [notes])

  const allUsers = useMemo(() => {
    const set = new Set<string>()
    notes.forEach((n) => { if (n.created_by) set.add(n.created_by) })
    return Array.from(set).sort()
  }, [notes])

  const filtered = useMemo(() => {
    let result = [...notes]

    if (filters.search) {
      const q = filters.search.toLowerCase()
      result = result.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.note_body.toLowerCase().includes(q) ||
          n.related_company?.toLowerCase().includes(q) ||
          n.related_skill?.toLowerCase().includes(q) ||
          n.created_by?.toLowerCase().includes(q) ||
          n.tags?.some((t) => t.toLowerCase().includes(q))
      )
    }

    if (filters.work_packet_id) result = result.filter((n) => n.work_packet_id === filters.work_packet_id)
    if (filters.signal_type) result = result.filter((n) => n.signal_type === filters.signal_type)
    if (filters.impact_level) result = result.filter((n) => n.impact_level === filters.impact_level)
    if (filters.confidence_level) result = result.filter((n) => n.confidence_level === filters.confidence_level)
    if (filters.tag) result = result.filter((n) => n.tags?.includes(filters.tag))
    if (filters.action_required === 'yes') result = result.filter((n) => n.action_required)
    if (filters.action_required === 'no') result = result.filter((n) => !n.action_required)
    if (filters.created_by) result = result.filter((n) => n.created_by === filters.created_by)

    if (filters.sort === 'oldest') result.sort((a, b) => a.created_at.localeCompare(b.created_at))
    else if (filters.sort === 'newest') result.sort((a, b) => b.created_at.localeCompare(a.created_at))
    else if (filters.sort === 'impact') {
      const order = { High: 0, Medium: 1, Low: 2 }
      result.sort((a, b) => order[a.impact_level] - order[b.impact_level])
    } else if (filters.sort === 'confidence') {
      const order = { High: 0, Medium: 1, Low: 2 }
      result.sort((a, b) => order[a.confidence_level] - order[b.confidence_level])
    }

    return result
  }, [notes, filters])

  function setFilter<K extends keyof NoteFilters>(key: K, value: NoteFilters[K]) {
    setFilters((f) => ({ ...f, [key]: value }))
  }

  function clearFilters() { setFilters(defaultFilters) }

  const hasActiveFilters = Object.entries(filters).some(
    ([k, v]) => k !== 'sort' && v !== defaultFilters[k as keyof NoteFilters]
  )

  if (loading) return <LoadingSpinner text="Loading notes..." />

  return (
    <div className="p-8">
      <PageHeader
        title="Notes Library"
        subtitle={`${filtered.length} of ${notes.length} notes`}
        action={
          <button className="btn-primary" onClick={() => navigate('/notes/new')}>
            <FilePlus size={16} />
            Add Note
          </button>
        }
      />

      {/* Search & controls */}
      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-md">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            className="input-base pl-9"
            placeholder="Search notes, companies, skills, tags, names..."
            value={filters.search}
            onChange={(e) => setFilter('search', e.target.value)}
          />
        </div>

        <button className="btn-secondary gap-2" onClick={() => setShowFilters(!showFilters)}>
          <SlidersHorizontal size={15} />
          Filters
          {hasActiveFilters && (
            <span className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">!</span>
          )}
        </button>

        <select
          className="select-base w-44"
          value={filters.sort}
          onChange={(e) => setFilter('sort', e.target.value as NoteFilters['sort'])}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="impact">Highest impact</option>
          <option value="confidence">Highest confidence</option>
        </select>

        {hasActiveFilters && (
          <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700">
            <X size={14} /> Clear filters
          </button>
        )}
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="card p-5 mb-5 grid grid-cols-4 gap-4">
          <div>
            <label className="label-base">Work Packet</label>
            <select className="select-base" value={filters.work_packet_id} onChange={(e) => setFilter('work_packet_id', e.target.value)}>
              <option value="">All work packets</option>
              {workPackets.map((wp) => (
                <option key={wp.id} value={wp.id}>{wp.client_name} — {wp.work_packet_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-base">Signal Type</label>
            <select className="select-base" value={filters.signal_type} onChange={(e) => setFilter('signal_type', e.target.value)}>
              <option value="">All types</option>
              {SIGNAL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label-base">Impact Level</label>
            <select className="select-base" value={filters.impact_level} onChange={(e) => setFilter('impact_level', e.target.value)}>
              <option value="">All levels</option>
              {IMPACT_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="label-base">Confidence Level</label>
            <select className="select-base" value={filters.confidence_level} onChange={(e) => setFilter('confidence_level', e.target.value)}>
              <option value="">All levels</option>
              {CONFIDENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="label-base">Added By</label>
            <select className="select-base" value={filters.created_by} onChange={(e) => setFilter('created_by', e.target.value)}>
              <option value="">All team members</option>
              {allUsers.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div>
            <label className="label-base">Tag</label>
            <select className="select-base" value={filters.tag} onChange={(e) => setFilter('tag', e.target.value)}>
              <option value="">All tags</option>
              {allTags.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label-base">Action Required</label>
            <select className="select-base" value={filters.action_required} onChange={(e) => setFilter('action_required', e.target.value)}>
              <option value="">Any</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>
        </div>
      )}

      {/* Results */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No notes found"
          description={hasActiveFilters ? 'Try adjusting your filters or search terms.' : 'Add your first intelligence note to get started.'}
          action={
            !hasActiveFilters ? (
              <button className="btn-primary" onClick={() => navigate('/notes/new')}>
                <FilePlus size={16} />
                Add First Note
              </button>
            ) : (
              <button className="btn-secondary" onClick={clearFilters}>Clear filters</button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {filtered.map((note) => <NoteCard key={note.id} note={note} />)}
        </div>
      )}
    </div>
  )
}
