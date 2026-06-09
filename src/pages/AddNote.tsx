import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CheckCircle, X, Plus, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { WorkPacket, Position, ImpactLevel, ConfidenceLevel } from '../types'
import { SIGNAL_TYPES, SOURCE_TYPES, IMPACT_LEVELS, CONFIDENCE_LEVELS } from '../types'
import PageHeader from '../components/PageHeader'
import LoadingSpinner from '../components/LoadingSpinner'
import { useUser } from '../context/UserContext'

interface FormData {
  work_packet_id: string
  position_id: string
  signal_type: string
  custom_signal_type: string
  source_type: string
  custom_source_type: string
  title: string
  note_body: string
  impact_level: ImpactLevel
  confidence_level: ConfidenceLevel
  action_required: boolean
  suggested_action: string
  related_company: string
  related_skill: string
  candidate_segment: string
  tags: string[]
  date_captured: string
}

const defaultForm: FormData = {
  work_packet_id: '',
  position_id: '',
  signal_type: 'Market Signal',
  custom_signal_type: '',
  source_type: 'Internal Recruiter Observation',
  custom_source_type: '',
  title: '',
  note_body: '',
  impact_level: 'Medium',
  confidence_level: 'Medium',
  action_required: false,
  suggested_action: '',
  related_company: '',
  related_skill: '',
  candidate_segment: '',
  tags: [],
  date_captured: new Date().toISOString().split('T')[0],
}

export default function AddNote() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)
  const { userName } = useUser()

  const [form, setForm] = useState<FormData>(defaultForm)
  const [workPackets, setWorkPackets] = useState<WorkPacket[]>([])
  const [positions, setPositions] = useState<Position[]>([])
  const [tagInput, setTagInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(isEdit)
  const [errors, setErrors] = useState<Partial<Record<keyof FormData | 'custom_signal' | 'custom_source', string>>>({})
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    supabase.from('work_packets').select('*').order('client_name').then(({ data }) => {
      if (data) setWorkPackets(data)
    })
  }, [])

  useEffect(() => {
    if (form.work_packet_id) {
      supabase
        .from('positions')
        .select('*')
        .eq('work_packet_id', form.work_packet_id)
        .order('title')
        .then(({ data }) => {
          if (data) setPositions(data)
        })
    } else {
      setPositions([])
    }
  }, [form.work_packet_id])

  useEffect(() => {
    if (!isEdit || !id) return
    supabase
      .from('notes')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        if (data) {
          // Detect if stored signal_type is a predefined option or custom
          const isKnownSignal = SIGNAL_TYPES.includes(data.signal_type as any)
          const isKnownSource = SOURCE_TYPES.includes(data.source_type as any)
          setForm({
            work_packet_id: data.work_packet_id || '',
            position_id: data.position_id || '',
            signal_type: isKnownSignal ? data.signal_type : 'Other',
            custom_signal_type: isKnownSignal ? '' : data.signal_type,
            source_type: isKnownSource ? data.source_type : 'Other',
            custom_source_type: isKnownSource ? '' : data.source_type,
            title: data.title,
            note_body: data.note_body,
            impact_level: data.impact_level,
            confidence_level: data.confidence_level,
            action_required: data.action_required,
            suggested_action: data.suggested_action || '',
            related_company: data.related_company || '',
            related_skill: data.related_skill || '',
            candidate_segment: data.candidate_segment || '',
            tags: data.tags || [],
            date_captured: data.date_captured,
          })
        }
        setLoading(false)
      })
  }, [id, isEdit])

  function set<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function addTag(valueOverride?: string) {
    const t = (valueOverride ?? tagInput).trim()
    if (!t) return
    setForm((f) => {
      if (f.tags.includes(t)) return f
      return { ...f, tags: [...f.tags, t] }
    })
    setTagInput('')
  }

  function removeTag(tag: string) {
    setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }))
  }

  function validate(): boolean {
    const e: typeof errors = {}
    if (!form.title.trim()) e.title = 'Title is required'
    if (!form.note_body.trim()) e.note_body = 'Note content is required'
    if (!form.work_packet_id) e.work_packet_id = 'Work Packet is required'
    if (form.signal_type === 'Other' && !form.custom_signal_type.trim()) e.custom_signal = 'Please describe the signal type'
    if (form.source_type === 'Other' && !form.custom_source_type.trim()) e.custom_source = 'Please describe the source'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  // Resolve the actual stored value: if "Other" is selected, use the custom text
  function resolvedSignalType() {
    return form.signal_type === 'Other' ? form.custom_signal_type.trim() || 'Other' : form.signal_type
  }

  function resolvedSourceType() {
    return form.source_type === 'Other' ? form.custom_source_type.trim() || 'Other' : form.source_type
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)

    const payload = {
      work_packet_id: form.work_packet_id || null,
      position_id: form.position_id || null,
      title: form.title.trim(),
      note_body: form.note_body.trim(),
      signal_type: resolvedSignalType(),
      source_type: resolvedSourceType(),
      impact_level: form.impact_level,
      confidence_level: form.confidence_level,
      action_required: form.action_required,
      suggested_action: form.suggested_action.trim() || null,
      related_company: form.related_company.trim() || null,
      related_skill: form.related_skill.trim() || null,
      candidate_segment: form.candidate_segment.trim() || null,
      tags: form.tags,
      date_captured: form.date_captured,
      created_by: userName || null,
    }

    if (isEdit && id) {
      await supabase.from('notes').update(payload).eq('id', id)
      navigate(`/notes/${id}`)
    } else {
      const { data } = await supabase.from('notes').insert(payload).select().single()
      setSaved(true)
      setTimeout(() => {
        setSaved(false)
        setForm(defaultForm)
        if (data) navigate(`/notes/${data.id}`)
      }, 1200)
    }
    setSaving(false)
  }

  async function handleDelete() {
    if (!id) return
    setDeleting(true)
    await supabase.from('notes').delete().eq('id', id)
    navigate('/notes')
  }

  if (loading) return <LoadingSpinner text="Loading note..." />

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
          <CheckCircle size={32} className="text-emerald-600" />
        </div>
        <p className="text-lg font-semibold text-gray-900">Note saved</p>
        <p className="text-sm text-gray-500">Redirecting...</p>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-3xl">
      <PageHeader
        title={isEdit ? 'Edit Note' : 'Add Note'}
        subtitle={isEdit ? 'Update this intelligence note' : 'Capture a new recruiting intelligence signal'}
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core fields */}
        <div className="card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Note Details</h2>
            {userName && (
              <span className="text-xs text-gray-400">
                Adding as <span className="font-medium text-gray-600">{userName}</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-base">Work Packet <span className="text-red-500">*</span></label>
              <select
                className="select-base"
                value={form.work_packet_id}
                onChange={(e) => { set('work_packet_id', e.target.value); set('position_id', '') }}
              >
                <option value="">Select work packet...</option>
                {workPackets.map((wp) => (
                  <option key={wp.id} value={wp.id}>{wp.client_name} — {wp.work_packet_name}</option>
                ))}
              </select>
              {errors.work_packet_id && <p className="mt-1 text-xs text-red-500">{errors.work_packet_id}</p>}
              {workPackets.length === 0 && (
                <p className="mt-1 text-xs text-amber-600">
                  No work packets yet.{' '}
                  <a href="/work-packets" className="underline">Create one first.</a>
                </p>
              )}
            </div>

            <div>
              <label className="label-base">Position</label>
              <select
                className="select-base"
                value={form.position_id}
                onChange={(e) => set('position_id', e.target.value)}
                disabled={!form.work_packet_id}
              >
                <option value="">Select position...</option>
                {positions.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label-base">Note Title <span className="text-red-500">*</span></label>
            <input
              type="text"
              className="input-base"
              placeholder="e.g., Hiring manager now requires dbt experience for Data Engineer role"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
            />
            {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
          </div>

          <div>
            <label className="label-base">Full Note <span className="text-red-500">*</span></label>
            <textarea
              className="input-base resize-none"
              rows={5}
              placeholder="Capture the full detail of what you observed, heard, or researched..."
              value={form.note_body}
              onChange={(e) => set('note_body', e.target.value)}
            />
            {errors.note_body && <p className="mt-1 text-xs text-red-500">{errors.note_body}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Signal Type */}
            <div>
              <label className="label-base">Signal Type</label>
              <select
                className="select-base"
                value={form.signal_type}
                onChange={(e) => set('signal_type', e.target.value)}
              >
                {SIGNAL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              {form.signal_type === 'Other' && (
                <div className="mt-2">
                  <input
                    type="text"
                    className="input-base"
                    placeholder="Describe the signal type..."
                    value={form.custom_signal_type}
                    onChange={(e) => set('custom_signal_type', e.target.value)}
                    autoFocus
                  />
                  {errors.custom_signal && <p className="mt-1 text-xs text-red-500">{errors.custom_signal}</p>}
                </div>
              )}
            </div>

            {/* Source Type */}
            <div>
              <label className="label-base">Source Type</label>
              <select
                className="select-base"
                value={form.source_type}
                onChange={(e) => set('source_type', e.target.value)}
              >
                {SOURCE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              {form.source_type === 'Other' && (
                <div className="mt-2">
                  <input
                    type="text"
                    className="input-base"
                    placeholder="Describe the source..."
                    value={form.custom_source_type}
                    onChange={(e) => set('custom_source_type', e.target.value)}
                    autoFocus
                  />
                  {errors.custom_source && <p className="mt-1 text-xs text-red-500">{errors.custom_source}</p>}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label-base">Impact Level</label>
              <select className="select-base" value={form.impact_level} onChange={(e) => set('impact_level', e.target.value as ImpactLevel)}>
                {IMPACT_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label-base">Confidence Level</label>
              <select className="select-base" value={form.confidence_level} onChange={(e) => set('confidence_level', e.target.value as ConfidenceLevel)}>
                {CONFIDENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label-base">Date Captured</label>
              <input
                type="date"
                className="input-base"
                value={form.date_captured}
                onChange={(e) => set('date_captured', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Action */}
        <div className="card p-6 space-y-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Action & Follow-up</h2>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="action_required"
              className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
              checked={form.action_required}
              onChange={(e) => set('action_required', e.target.checked)}
            />
            <label htmlFor="action_required" className="text-sm text-gray-700 font-medium">Action Required</label>
          </div>
          {form.action_required && (
            <div>
              <label className="label-base">Suggested Action</label>
              <input
                type="text"
                className="input-base"
                placeholder="e.g., Update job description to include dbt and Snowflake"
                value={form.suggested_action}
                onChange={(e) => set('suggested_action', e.target.value)}
              />
            </div>
          )}
        </div>

        {/* Context */}
        <div className="card p-6 space-y-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Context & Metadata</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-base">Related Company</label>
              <input type="text" className="input-base" placeholder="e.g., ApexCloud" value={form.related_company} onChange={(e) => set('related_company', e.target.value)} />
            </div>
            <div>
              <label className="label-base">Related Skill</label>
              <input type="text" className="input-base" placeholder="e.g., dbt, Snowflake, Kubernetes" value={form.related_skill} onChange={(e) => set('related_skill', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label-base">Candidate Segment</label>
            <input type="text" className="input-base" placeholder="e.g., Former fintech operations analysts" value={form.candidate_segment} onChange={(e) => set('candidate_segment', e.target.value)} />
          </div>
          <div>
            <label className="label-base">Tags</label>
            <div className="flex gap-2">
              <input
                type="text"
                className="input-base flex-1"
                placeholder="Type a tag and press Enter or click +"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') { e.preventDefault(); addTag() }
                }}
              />
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault() // prevent input blur before value is read
                  addTag()
                }}
                className="btn-secondary px-3"
              >
                <Plus size={16} />
              </button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {form.tags.map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1 rounded-md bg-brand-50 border border-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)}><X size={11} className="text-brand-400 hover:text-brand-700" /></button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button type="submit" className="btn-primary" disabled={saving || deleting}>
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Save Note'}
            </button>
            <button type="button" className="btn-secondary" disabled={saving || deleting} onClick={() => navigate(isEdit && id ? `/notes/${id}` : '/notes')}>
              Cancel
            </button>
          </div>

          {isEdit && (
            !confirmDelete ? (
              <button
                type="button"
                className="btn-secondary text-red-600 border-red-100 hover:bg-red-50"
                onClick={() => setConfirmDelete(true)}
                disabled={saving}
              >
                <Trash2 size={14} />
                Delete Note
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-red-600 font-medium">Delete this note?</span>
                <button type="button" className="btn-danger py-2" onClick={handleDelete} disabled={deleting}>
                  {deleting ? 'Deleting...' : 'Yes, delete'}
                </button>
                <button type="button" className="btn-secondary py-2" onClick={() => setConfirmDelete(false)}>Cancel</button>
              </div>
            )
          )}
        </div>
      </form>
    </div>
  )
}
