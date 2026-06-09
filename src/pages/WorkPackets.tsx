import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Briefcase, TrendingUp, AlertTriangle, Zap, RefreshCw, Plus, X, Trash2, Search } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { WorkPacket, Position, Note } from '../types'
import Badge from '../components/Badge'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'

interface WorkPacketWithData extends WorkPacket {
  positions: Position[]
  notes: Note[]
}

interface NewPositionRow {
  id: string
  title: string
}

const blankForm = { client_name: '', work_packet_name: '', description: '' }

export default function WorkPackets() {
  const navigate = useNavigate()
  const [data, setData] = useState<WorkPacketWithData[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(blankForm)
  const [positionRows, setPositionRows] = useState<NewPositionRow[]>([{ id: crypto.randomUUID(), title: '' }])
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [errors, setErrors] = useState<{ client_name?: string; work_packet_name?: string }>({})

  // Filters
  const [search, setSearch] = useState('')
  const [filterClient, setFilterClient] = useState('')
  const [filterUser, setFilterUser] = useState('')

  async function load() {
    const [wpRes, posRes, notesRes] = await Promise.all([
      supabase.from('work_packets').select('*').order('client_name'),
      supabase.from('positions').select('*').order('title'),
      supabase.from('notes').select('*, work_packets(*), positions(*)'),
    ])
    const packets = wpRes.data || []
    const positions = posRes.data || []
    const notes = (notesRes.data || []) as Note[]
    setData(packets.map((wp) => ({
      ...wp,
      positions: positions.filter((p) => p.work_packet_id === wp.id),
      notes: notes.filter((n) => n.work_packet_id === wp.id),
    })))
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  // Unique client names and users
  const allClients = useMemo(() => [...new Set(data.map((d) => d.client_name))].sort(), [data])

  const allUsers = useMemo(() => {
    const set = new Set<string>()
    data.forEach((wp) => wp.notes.forEach((n) => { if (n.created_by) set.add(n.created_by) }))
    return Array.from(set).sort()
  }, [data])

  // Filtered work packets
  const filtered = useMemo(() => {
    let result = [...data]
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (wp) =>
          wp.work_packet_name.toLowerCase().includes(q) ||
          wp.client_name.toLowerCase().includes(q) ||
          wp.description?.toLowerCase().includes(q) ||
          wp.positions.some((p) => p.title.toLowerCase().includes(q))
      )
    }
    if (filterClient) result = result.filter((wp) => wp.client_name === filterClient)
    if (filterUser) result = result.filter((wp) => wp.notes.some((n) => n.created_by === filterUser))
    return result
  }, [data, search, filterClient, filterUser])

  const hasFilter = search || filterClient || filterUser
  function clearFilters() { setSearch(''); setFilterClient(''); setFilterUser('') }

  function addPositionRow() {
    setPositionRows((r) => [...r, { id: crypto.randomUUID(), title: '' }])
  }
  function removePositionRow(id: string) {
    setPositionRows((r) => r.filter((row) => row.id !== id))
  }
  function updatePositionRow(id: string, title: string) {
    setPositionRows((r) => r.map((row) => row.id === id ? { ...row, title } : row))
  }

  function validate() {
    const e: typeof errors = {}
    if (!form.client_name.trim()) e.client_name = 'Client name is required'
    if (!form.work_packet_name.trim()) e.work_packet_name = 'Work packet name is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSave() {
    if (!validate()) return
    setSaving(true)
    setSaveError(null)

    const { data: wp, error } = await supabase
      .from('work_packets')
      .insert({
        client_name: form.client_name.trim(),
        work_packet_name: form.work_packet_name.trim(),
        description: form.description.trim() || null,
      })
      .select()
      .single()

    if (error || !wp) {
      setSaveError(error?.message || 'Failed to create work packet. Check your Supabase connection.')
      setSaving(false)
      return
    }

    const validPositions = positionRows.filter((r) => r.title.trim())
    if (validPositions.length > 0) {
      await supabase.from('positions').insert(
        validPositions.map((r) => ({ work_packet_id: wp.id, title: r.title.trim() }))
      )
    }
    setShowForm(false)
    setForm(blankForm)
    setPositionRows([{ id: crypto.randomUUID(), title: '' }])
    setErrors({})
    setSaveError(null)
    setSaving(false)
    await load()
  }

  function cancelForm() {
    setShowForm(false)
    setForm(blankForm)
    setPositionRows([{ id: crypto.randomUUID(), title: '' }])
    setErrors({})
  }

  if (loading) return <LoadingSpinner text="Loading work packets..." />

  return (
    <div className="p-8">
      <PageHeader
        title="Work Packets"
        action={
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={15} />
            New Work Packet
          </button>
        }
      />

      {/* Create form */}
      {showForm && (
        <div className="card p-6 mb-6 border-brand-100">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-semibold text-gray-900">New Work Packet</h2>
            <button onClick={cancelForm} className="text-gray-400 hover:text-gray-600"><X size={16} /></button>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="label-base">Client Name <span className="text-red-500">*</span></label>
              <input type="text" className="input-base" placeholder="e.g., Acme Corp"
                value={form.client_name} onChange={(e) => setForm((f) => ({ ...f, client_name: e.target.value }))} />
              {errors.client_name && <p className="mt-1 text-xs text-red-500">{errors.client_name}</p>}
            </div>
            <div>
              <label className="label-base">Work Packet Name <span className="text-red-500">*</span></label>
              <input type="text" className="input-base" placeholder="e.g., Technology Transformation"
                value={form.work_packet_name} onChange={(e) => setForm((f) => ({ ...f, work_packet_name: e.target.value }))} />
              {errors.work_packet_name && <p className="mt-1 text-xs text-red-500">{errors.work_packet_name}</p>}
            </div>
          </div>

          <div className="mb-5">
            <label className="label-base">Description</label>
            <input type="text" className="input-base" placeholder="Brief context about this engagement"
              value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </div>

          <div className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <label className="label-base mb-0">Positions</label>
              <button type="button" onClick={addPositionRow} className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
                <Plus size={12} /> Add position
              </button>
            </div>
            <div className="space-y-2">
              {positionRows.map((row) => (
                <div key={row.id} className="flex items-center gap-2">
                  <input type="text" className="input-base flex-1" placeholder="e.g., Senior Software Engineer"
                    value={row.title} onChange={(e) => updatePositionRow(row.id, e.target.value)} />
                  {positionRows.length > 1 && (
                    <button type="button" onClick={() => removePositionRow(row.id)} className="text-gray-300 hover:text-red-400 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {saveError && (
            <div className="rounded-lg bg-red-50 border border-red-100 px-4 py-3 mb-4">
              <p className="text-xs text-red-700 font-medium">Error: {saveError}</p>
            </div>
          )}

          <div className="flex items-center gap-3">
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Creating...' : 'Create Work Packet'}
            </button>
            <button className="btn-secondary" onClick={cancelForm}>Cancel</button>
          </div>
        </div>
      )}

      {/* Search & filters */}
      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            className="input-base pl-9"
            placeholder="Search work packets, clients, positions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select className="select-base w-48" value={filterClient} onChange={(e) => setFilterClient(e.target.value)}>
          <option value="">All clients</option>
          {allClients.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <select className="select-base w-44" value={filterUser} onChange={(e) => setFilterUser(e.target.value)}>
          <option value="">All team members</option>
          {allUsers.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>

        {hasFilter && (
          <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors">
            <X size={14} /> Clear
          </button>
        )}

        {hasFilter && (
          <span className="text-xs text-gray-400">{filtered.length} of {data.length} packets</span>
        )}
      </div>

      {/* List */}
      {data.length === 0 && !showForm ? (
        <EmptyState
          icon={Briefcase}
          title="No work packets yet"
          description="Create your first work packet to start organizing recruiting intelligence by client engagement."
          action={
            <button className="btn-primary" onClick={() => setShowForm(true)}>
              <Plus size={15} />
              New Work Packet
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No work packets match"
          description="Try adjusting your search or filters."
          action={<button className="btn-secondary" onClick={clearFilters}>Clear filters</button>}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((wp) => {
            const highImpact = wp.notes.filter((n) => n.impact_level === 'High')
            const risks = wp.notes.filter((n) => n.signal_type === 'Risk')
            const opportunities = wp.notes.filter((n) => n.signal_type === 'Opportunity')
            const reqChanges = wp.notes.filter((n) => n.signal_type === 'Requirement Change')
            const recentNotes = wp.notes.slice(0, 3)
            const allTags = wp.notes.reduce<string[]>((acc, n) => {
              n.tags?.forEach((t) => { if (!acc.includes(t)) acc.push(t) })
              return acc
            }, [])
            const contributors = [...new Set(wp.notes.map((n) => n.created_by).filter(Boolean))] as string[]

            return (
              <div key={wp.id} className="card-hover p-6" onClick={() => navigate(`/work-packets/${wp.id}`)}>
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50">
                        <Briefcase size={15} className="text-brand-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 font-medium">{wp.client_name}</p>
                        <h3 className="text-base font-semibold text-gray-900 leading-tight">{wp.work_packet_name}</h3>
                      </div>
                    </div>
                    {wp.description && <p className="text-sm text-gray-500 mt-2 max-w-lg">{wp.description}</p>}
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-semibold text-gray-900 tabular-nums">{wp.notes.length}</p>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wide">Notes</p>
                  </div>
                </div>

                {/* Positions */}
                {wp.positions.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {wp.positions.map((p) => (
                      <span key={p.id} className="inline-flex items-center rounded-lg bg-gray-50 border border-gray-200 px-2.5 py-1 text-xs text-gray-600">
                        {p.title}
                      </span>
                    ))}
                  </div>
                )}

                {/* Signal counts */}
                <div className="flex items-center gap-5 mb-4">
                  {risks.length > 0 && (
                    <div className="flex items-center gap-1.5 text-xs text-red-600">
                      <AlertTriangle size={13} />
                      <span className="font-medium">{risks.length} Risk{risks.length !== 1 ? 's' : ''}</span>
                    </div>
                  )}
                  {opportunities.length > 0 && (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-600">
                      <Zap size={13} />
                      <span className="font-medium">{opportunities.length} Opportunit{opportunities.length !== 1 ? 'ies' : 'y'}</span>
                    </div>
                  )}
                  {reqChanges.length > 0 && (
                    <div className="flex items-center gap-1.5 text-xs text-orange-600">
                      <RefreshCw size={13} />
                      <span className="font-medium">{reqChanges.length} Req. Change{reqChanges.length !== 1 ? 's' : ''}</span>
                    </div>
                  )}
                  {highImpact.length > 0 && (
                    <div className="flex items-center gap-1.5 text-xs text-brand-600">
                      <TrendingUp size={13} />
                      <span className="font-medium">{highImpact.length} High Impact</span>
                    </div>
                  )}
                  {/* Contributors */}
                  {contributors.length > 0 && (
                    <div className="ml-auto flex items-center gap-1.5 text-xs text-gray-400">
                      <span>{contributors.join(', ')}</span>
                    </div>
                  )}
                </div>

                {recentNotes.length > 0 && (
                  <div className="border-t border-gray-50 pt-4">
                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2.5">Recent Signals</p>
                    <div className="space-y-2">
                      {recentNotes.map((n) => (
                        <div key={n.id} className="flex items-start gap-2">
                          <Badge variant="signal" value={n.signal_type}>{n.signal_type}</Badge>
                          <p className="text-xs text-gray-600 line-clamp-1 flex-1">{n.title}</p>
                          {n.created_by && <span className="text-[10px] text-gray-400 flex-shrink-0">{n.created_by}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {allTags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-4">
                    {allTags.slice(0, 6).map((t) => <Badge key={t} variant="tag">{t}</Badge>)}
                    {allTags.length > 6 && <span className="text-xs text-gray-400 self-center">+{allTags.length - 6}</span>}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
