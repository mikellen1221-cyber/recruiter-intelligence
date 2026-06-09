import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  ArrowLeft, AlertTriangle, Zap, RefreshCw, TrendingUp, FilePlus,
  MessageSquare, DollarSign, Map, Edit2, X, Plus, Trash2, Check,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { WorkPacket, Position, Note } from '../types'
import Badge from '../components/Badge'
import NoteCard from '../components/NoteCard'
import LoadingSpinner from '../components/LoadingSpinner'

interface SectionProps {
  title: string
  icon: React.ElementType
  iconColor: string
  notes: Note[]
  emptyText: string
  navigate: (path: string) => void
}

function SignalSection({ title, icon: Icon, iconColor, notes, emptyText, navigate }: SectionProps) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-3">
        <Icon size={14} className={iconColor} />
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        {notes.length > 0 && <span className="ml-auto text-xs font-medium text-gray-400">{notes.length}</span>}
      </div>
      {notes.length === 0 ? (
        <p className="text-xs text-gray-400">{emptyText}</p>
      ) : (
        <div className="space-y-3">
          {notes.slice(0, 4).map((n) => (
            <div key={n.id} className="cursor-pointer group" onClick={() => navigate(`/notes/${n.id}`)}>
              <p className="text-xs font-medium text-gray-800 group-hover:text-brand-600 transition-colors line-clamp-2">{n.title}</p>
              {n.suggested_action && (
                <p className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">{n.suggested_action}</p>
              )}
            </div>
          ))}
          {notes.length > 4 && <p className="text-xs text-gray-400">+{notes.length - 4} more</p>}
        </div>
      )}
    </div>
  )
}

interface PositionEditRow {
  id: string
  title: string
  isNew: boolean
  deleted: boolean
}

export default function WorkPacketDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [wp, setWp] = useState<WorkPacket | null>(null)
  const [positions, setPositions] = useState<Position[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)

  // Edit state
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({ client_name: '', work_packet_name: '', description: '' })
  const [editPositions, setEditPositions] = useState<PositionEditRow[]>([])
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function load() {
    if (!id) return
    const [wpRes, posRes, notesRes] = await Promise.all([
      supabase.from('work_packets').select('*').eq('id', id).single(),
      supabase.from('positions').select('*').eq('work_packet_id', id).order('title'),
      supabase.from('notes').select('*, work_packets(*), positions(*)').eq('work_packet_id', id).order('created_at', { ascending: false }),
    ])
    if (wpRes.data) setWp(wpRes.data)
    if (posRes.data) setPositions(posRes.data)
    if (notesRes.data) setNotes(notesRes.data as Note[])
    setLoading(false)
  }

  useEffect(() => { load() }, [id])

  function startEditing() {
    if (!wp) return
    setEditForm({
      client_name: wp.client_name,
      work_packet_name: wp.work_packet_name,
      description: wp.description || '',
    })
    setEditPositions(positions.map((p) => ({ id: p.id, title: p.title, isNew: false, deleted: false })))
    setSaveError(null)
    setEditing(true)
  }

  function cancelEditing() {
    setEditing(false)
    setSaveError(null)
    setConfirmDelete(false)
  }

  async function handleDeleteWorkPacket() {
    if (!id) return
    setDeleting(true)
    await supabase.from('notes').update({ work_packet_id: null, position_id: null }).eq('work_packet_id', id)
    await supabase.from('positions').delete().eq('work_packet_id', id)
    await supabase.from('work_packets').delete().eq('id', id)
    navigate('/work-packets')
  }

  function addEditPosition() {
    setEditPositions((r) => [...r, { id: crypto.randomUUID(), title: '', isNew: true, deleted: false }])
  }

  function updateEditPosition(rowId: string, title: string) {
    setEditPositions((r) => r.map((row) => row.id === rowId ? { ...row, title } : row))
  }

  function toggleDeletePosition(rowId: string) {
    setEditPositions((r) => r.map((row) => row.id === rowId ? { ...row, deleted: !row.deleted } : row))
  }

  async function handleSave() {
    if (!id || !wp) return
    if (!editForm.client_name.trim() || !editForm.work_packet_name.trim()) {
      setSaveError('Client name and work packet name are required.')
      return
    }
    setSaving(true)
    setSaveError(null)

    // Update work packet
    const { error: wpError } = await supabase
      .from('work_packets')
      .update({
        client_name: editForm.client_name.trim(),
        work_packet_name: editForm.work_packet_name.trim(),
        description: editForm.description.trim() || null,
      })
      .eq('id', id)

    if (wpError) {
      setSaveError(wpError.message)
      setSaving(false)
      return
    }

    // Handle positions
    const toDelete = editPositions.filter((r) => !r.isNew && r.deleted).map((r) => r.id)
    const toInsert = editPositions.filter((r) => r.isNew && !r.deleted && r.title.trim())
    const toUpdate = editPositions.filter((r) => !r.isNew && !r.deleted)

    if (toDelete.length > 0) {
      await supabase.from('positions').delete().in('id', toDelete)
    }
    if (toInsert.length > 0) {
      await supabase.from('positions').insert(
        toInsert.map((r) => ({ work_packet_id: id, title: r.title.trim() }))
      )
    }
    for (const row of toUpdate) {
      await supabase.from('positions').update({ title: row.title.trim() }).eq('id', row.id)
    }

    setSaving(false)
    setEditing(false)
    await load()
  }

  if (loading) return <LoadingSpinner text="Loading work packet..." />
  if (!wp) return (
    <div className="p-8 text-center">
      <p className="text-gray-500">Work packet not found.</p>
      <Link to="/work-packets" className="mt-4 inline-block text-sm text-brand-600">Back to Work Packets</Link>
    </div>
  )

  const risks = notes.filter((n) => n.signal_type === 'Risk')
  const opportunities = notes.filter((n) => n.signal_type === 'Opportunity')
  const reqChanges = notes.filter((n) => n.signal_type === 'Requirement Change')
  const marketSignals = notes.filter((n) => n.signal_type === 'Market Signal')
  const candidateFeedback = notes.filter((n) => n.signal_type === 'Candidate Feedback')
  const compensationInsights = notes.filter((n) => n.signal_type === 'Compensation Insight')
  const talentClusters = notes.filter((n) => n.signal_type === 'Talent Cluster')
  const actionItems = notes.filter((n) => n.action_required)
  const recentNotes = notes.slice(0, 4)
  const allTags = notes.reduce<string[]>((acc, n) => {
    n.tags?.forEach((t) => { if (!acc.includes(t)) acc.push(t) })
    return acc
  }, [])
  const suggestedActions = notes.filter((n) => n.action_required && n.suggested_action)
    .map((n) => ({ note: n, action: n.suggested_action! }))

  return (
    <div className="p-8">
      <button
        onClick={() => navigate('/work-packets')}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
      >
        <ArrowLeft size={15} />
        Work Packets
      </button>

      {/* Header card — view or edit mode */}
      <div className="card p-6 mb-6">
        {editing ? (
          /* ── Edit mode ── */
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-sm font-semibold text-gray-900">Edit Work Packet</h2>
              <button onClick={cancelEditing} className="text-gray-400 hover:text-gray-600">
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-base">Client Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  className="input-base"
                  value={editForm.client_name}
                  onChange={(e) => setEditForm((f) => ({ ...f, client_name: e.target.value }))}
                />
              </div>
              <div>
                <label className="label-base">Work Packet Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  className="input-base"
                  value={editForm.work_packet_name}
                  onChange={(e) => setEditForm((f) => ({ ...f, work_packet_name: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label className="label-base">Description</label>
              <input
                type="text"
                className="input-base"
                placeholder="Brief context about this engagement"
                value={editForm.description}
                onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>

            {/* Positions editor */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="label-base mb-0">Positions</label>
                <button type="button" onClick={addEditPosition} className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
                  <Plus size={12} /> Add position
                </button>
              </div>
              <div className="space-y-2">
                {editPositions.map((row) => (
                  <div key={row.id} className={`flex items-center gap-2 ${row.deleted ? 'opacity-40' : ''}`}>
                    <input
                      type="text"
                      className={`input-base flex-1 ${row.deleted ? 'line-through' : ''}`}
                      value={row.title}
                      disabled={row.deleted}
                      onChange={(e) => updateEditPosition(row.id, e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => toggleDeletePosition(row.id)}
                      className={`transition-colors ${row.deleted ? 'text-emerald-500 hover:text-emerald-600' : 'text-gray-300 hover:text-red-400'}`}
                      title={row.deleted ? 'Restore' : 'Remove'}
                    >
                      {row.deleted ? <Check size={14} /> : <Trash2 size={14} />}
                    </button>
                  </div>
                ))}
                {editPositions.filter((r) => !r.deleted).length === 0 && (
                  <p className="text-xs text-gray-400 italic">No positions. Add one above.</p>
                )}
              </div>
            </div>

            {saveError && (
              <div className="rounded-lg bg-red-50 border border-red-100 px-4 py-3">
                <p className="text-xs text-red-700 font-medium">Error: {saveError}</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-3">
                <button className="btn-primary" onClick={handleSave} disabled={saving || deleting}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button className="btn-secondary" onClick={cancelEditing} disabled={saving || deleting}>Cancel</button>
              </div>

              {/* Delete work packet */}
              {!confirmDelete ? (
                <button
                  className="btn-secondary text-red-600 border-red-100 hover:bg-red-50"
                  onClick={() => setConfirmDelete(true)}
                  disabled={saving}
                >
                  <Trash2 size={14} />
                  Delete Work Packet
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-red-600 font-medium">Delete this work packet?</span>
                  <button
                    className="btn-danger py-2"
                    onClick={handleDeleteWorkPacket}
                    disabled={deleting}
                  >
                    {deleting ? 'Deleting...' : 'Yes, delete'}
                  </button>
                  <button className="btn-secondary py-2" onClick={() => setConfirmDelete(false)}>Cancel</button>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ── View mode ── */
          <>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-400 mb-1">{wp.client_name}</p>
                <h1 className="text-2xl font-semibold text-gray-900 tracking-tight mb-1">{wp.work_packet_name}</h1>
                {wp.description && <p className="text-sm text-gray-500 max-w-xl">{wp.description}</p>}
              </div>
              <div className="flex items-center gap-2">
                <button className="btn-secondary py-2" onClick={startEditing}>
                  <Edit2 size={14} />
                  Edit
                </button>
                <button className="btn-primary" onClick={() => navigate(`/notes/new`)}>
                  <FilePlus size={15} />
                  Add Note
                </button>
              </div>
            </div>

            {/* Stats row */}
            <div className="flex items-center gap-6 mt-5 pt-5 border-t border-gray-100">
              <Stat label="Total Notes" value={notes.length} />
              <Stat label="Action Items" value={actionItems.length} color="text-amber-600" />
              <Stat label="Risks" value={risks.length} color="text-red-600" />
              <Stat label="Opportunities" value={opportunities.length} color="text-emerald-600" />
              <Stat label="Req. Changes" value={reqChanges.length} color="text-orange-600" />
            </div>

            {/* Positions */}
            {positions.length > 0 && (
              <div className="mt-5">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Positions</p>
                <div className="flex flex-wrap gap-2">
                  {positions.map((p) => (
                    <span key={p.id} className="inline-flex items-center rounded-lg bg-gray-50 border border-gray-200 px-2.5 py-1 text-xs text-gray-700 font-medium">
                      {p.title}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Top tags */}
            {allTags.length > 0 && (
              <div className="mt-4">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Top Tags</p>
                <div className="flex flex-wrap gap-1.5">
                  {allTags.slice(0, 8).map((t) => <Badge key={t} variant="tag">{t}</Badge>)}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Suggested actions */}
      {!editing && suggestedActions.length > 0 && (
        <div className="card p-5 mb-6 border-amber-100 bg-amber-50">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={14} className="text-amber-600" />
            <h2 className="text-sm font-semibold text-amber-800">Recruiter Action Items</h2>
            <span className="ml-auto text-xs font-medium text-amber-600">{suggestedActions.length}</span>
          </div>
          <div className="space-y-2.5">
            {suggestedActions.map(({ note, action }) => (
              <div key={note.id} className="flex items-start gap-2">
                <div className="mt-0.5 h-1.5 w-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                <div>
                  <p className="text-xs font-medium text-amber-800 cursor-pointer hover:text-amber-900" onClick={() => navigate(`/notes/${note.id}`)}>
                    {action}
                  </p>
                  <p className="text-[10px] text-amber-600 mt-0.5">{note.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Signal sections */}
      {!editing && (
        <>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <SignalSection title="Risks" icon={AlertTriangle} iconColor="text-red-500" notes={risks} emptyText="No risks captured yet" navigate={navigate} />
            <SignalSection title="Opportunities" icon={Zap} iconColor="text-emerald-500" notes={opportunities} emptyText="No opportunities captured yet" navigate={navigate} />
            <SignalSection title="Requirement Changes" icon={RefreshCw} iconColor="text-orange-500" notes={reqChanges} emptyText="No requirement changes" navigate={navigate} />
            <SignalSection title="Market Signals" icon={TrendingUp} iconColor="text-blue-500" notes={marketSignals} emptyText="No market signals captured" navigate={navigate} />
            <SignalSection title="Candidate Feedback" icon={MessageSquare} iconColor="text-purple-500" notes={candidateFeedback} emptyText="No candidate feedback yet" navigate={navigate} />
            <SignalSection title="Compensation Insights" icon={DollarSign} iconColor="text-amber-500" notes={compensationInsights} emptyText="No compensation insights" navigate={navigate} />
            {talentClusters.length > 0 && (
              <SignalSection title="Talent Clusters" icon={Map} iconColor="text-teal-500" notes={talentClusters} emptyText="" navigate={navigate} />
            )}
          </div>

          {recentNotes.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-gray-900">Recent Notes</h2>
                <Link to={`/notes?work_packet=${id}`} className="text-xs text-brand-600 hover:text-brand-700 font-medium">
                  View all {notes.length}
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {recentNotes.map((n) => <NoteCard key={n.id} note={n} />)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function Stat({ label, value, color = 'text-gray-900' }: { label: string; value: number; color?: string }) {
  return (
    <div>
      <p className={`text-xl font-semibold tabular-nums ${color}`}>{value}</p>
      <p className="text-[10px] text-gray-400 uppercase tracking-wide">{label}</p>
    </div>
  )
}
