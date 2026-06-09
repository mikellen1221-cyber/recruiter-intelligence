import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { format } from 'date-fns'
import {
  ArrowLeft, Edit2, AlertCircle, Building2,
  Wrench, Users, Calendar, CheckSquare, MessageSquare, UserCircle
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Note } from '../types'
import Badge from '../components/Badge'
import LoadingSpinner from '../components/LoadingSpinner'
import NoteCard from '../components/NoteCard'

export default function NoteDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [note, setNote] = useState<Note | null>(null)
  const [related, setRelated] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      if (!id) return
      const { data } = await supabase
        .from('notes')
        .select('*, work_packets(*), positions(*)')
        .eq('id', id)
        .single()

      if (data) {
        setNote(data as Note)
        // Load related notes (same work packet, different id)
        const { data: relatedData } = await supabase
          .from('notes')
          .select('*, work_packets(*), positions(*)')
          .eq('work_packet_id', data.work_packet_id)
          .neq('id', id)
          .limit(3)
        if (relatedData) setRelated(relatedData as Note[])
      }
      setLoading(false)
    }
    load()
  }, [id])

if (loading) return <LoadingSpinner text="Loading note..." />

  if (!note) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">Note not found.</p>
        <Link to="/notes" className="mt-4 inline-block text-sm text-brand-600 hover:text-brand-700">
          Back to Notes Library
        </Link>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-3xl">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
      >
        <ArrowLeft size={15} />
        Back
      </button>

      {/* Note header */}
      <div className="card p-6 mb-5">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h1 className="text-xl font-semibold text-gray-900 leading-snug flex-1">{note.title}</h1>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Link to={`/notes/${note.id}/edit`} className="btn-secondary py-2">
              <Edit2 size={14} />
              Edit
            </Link>
          </div>
        </div>

        {/* Badges row */}
        <div className="flex flex-wrap gap-2 mb-5">
          <Badge variant="signal" value={note.signal_type} size="md">{note.signal_type}</Badge>
          <Badge variant="impact" value={note.impact_level} size="md">{note.impact_level} Impact</Badge>
          <Badge variant="confidence" value={note.confidence_level} size="md">{note.confidence_level} Confidence</Badge>
          {note.action_required && (
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-100 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
              <AlertCircle size={11} />
              Action Required
            </span>
          )}
        </div>

        {/* Note body */}
        <div className="bg-gray-50 rounded-lg p-4 mb-5">
          <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{note.note_body}</p>
        </div>

        {/* Suggested action */}
        {note.suggested_action && (
          <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-100 rounded-lg p-4 mb-5">
            <CheckSquare size={15} className="text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-amber-800 mb-0.5">Suggested Action</p>
              <p className="text-sm text-amber-700">{note.suggested_action}</p>
            </div>
          </div>
        )}

        {/* Tags */}
        {note.tags && note.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {note.tags.map((tag) => (
              <Badge key={tag} variant="tag" size="md">{tag}</Badge>
            ))}
          </div>
        )}
      </div>

      {/* Metadata */}
      <div className="card p-6 mb-5">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Metadata</h2>
        <div className="grid grid-cols-2 gap-x-8 gap-y-3">
          {note.created_by && <MetaRow icon={UserCircle} label="Added By" value={note.created_by} />}
          <MetaRow icon={MessageSquare} label="Source" value={note.source_type} />
          <MetaRow
            icon={Calendar}
            label="Date Captured"
            value={format(new Date(note.date_captured), 'MMMM d, yyyy')}
          />
          {note.work_packets && (
            <MetaRow
              icon={Building2}
              label="Work Packet"
              value={`${note.work_packets.client_name} — ${note.work_packets.work_packet_name}`}
              href={`/work-packets/${note.work_packet_id}`}
            />
          )}
          {note.positions && (
            <MetaRow icon={Users} label="Position" value={note.positions.title} />
          )}
          {note.related_company && (
            <MetaRow icon={Building2} label="Related Company" value={note.related_company} />
          )}
          {note.related_skill && (
            <MetaRow icon={Wrench} label="Related Skill" value={note.related_skill} />
          )}
          {note.candidate_segment && (
            <MetaRow icon={Users} label="Candidate Segment" value={note.candidate_segment} />
          )}
          <MetaRow
            icon={Calendar}
            label="Created"
            value={format(new Date(note.created_at), 'MMM d, yyyy h:mm a')}
          />
        </div>
      </div>

      {/* Related notes */}
      {related.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Related Notes from Same Work Packet</h2>
          <div className="grid grid-cols-1 gap-3">
            {related.map((n) => <NoteCard key={n.id} note={n} />)}
          </div>
        </div>
      )}
    </div>
  )
}

function MetaRow({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ElementType
  label: string
  value: string
  href?: string
}) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
      <div>
        <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">{label}</p>
        {href ? (
          <Link to={href} className="text-sm text-brand-600 hover:text-brand-700 font-medium">
            {value}
          </Link>
        ) : (
          <p className="text-sm text-gray-800">{value}</p>
        )}
      </div>
    </div>
  )
}
