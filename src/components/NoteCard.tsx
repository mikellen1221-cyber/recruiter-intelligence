import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { AlertCircle, Calendar } from 'lucide-react'
import Badge from './Badge'
import type { Note } from '../types'

interface NoteCardProps {
  note: Note
}

export default function NoteCard({ note }: NoteCardProps) {
  const navigate = useNavigate()

  return (
    <div
      className="card-hover p-5 flex flex-col gap-3"
      onClick={() => navigate(`/notes/${note.id}`)}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2 flex-1">
          {note.title}
        </h3>
        {note.action_required && (
          <AlertCircle size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
        )}
      </div>

      {/* Preview */}
      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{note.note_body}</p>

      {/* Badges */}
      <div className="flex flex-wrap gap-1.5">
        <Badge variant="signal" value={note.signal_type}>{note.signal_type}</Badge>
        <Badge variant="impact" value={note.impact_level}>
          {note.impact_level} Impact
        </Badge>
        <Badge variant="confidence" value={note.confidence_level}>
          {note.confidence_level} Confidence
        </Badge>
      </div>

      {/* Tags */}
      {note.tags && note.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {note.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="tag">{tag}</Badge>
          ))}
          {note.tags.length > 3 && (
            <span className="text-xs text-gray-400">+{note.tags.length - 3}</span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-1 border-t border-gray-50">
        <div className="flex items-center gap-3 text-xs text-gray-400">
          {note.work_packets && (
            <span className="truncate max-w-[120px]">{note.work_packets.client_name}</span>
          )}
          {note.positions && (
            <>
              <span>·</span>
              <span className="truncate max-w-[100px]">{note.positions.title}</span>
            </>
          )}
          {note.created_by && (
            <>
              <span>·</span>
              <span className="truncate max-w-[90px] font-medium text-gray-500">{note.created_by}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-400 flex-shrink-0">
          <Calendar size={11} />
          <span>{format(new Date(note.date_captured), 'MMM d, yyyy')}</span>
        </div>
      </div>
    </div>
  )
}
