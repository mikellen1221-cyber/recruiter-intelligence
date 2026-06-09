import clsx from 'clsx'
import type { SignalType, ImpactLevel, ConfidenceLevel } from '../types'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'impact' | 'confidence' | 'signal' | 'tag'
  value?: string
  size?: 'sm' | 'md'
}

const impactColors: Record<ImpactLevel, string> = {
  High: 'bg-red-50 text-red-700 border-red-100',
  Medium: 'bg-amber-50 text-amber-700 border-amber-100',
  Low: 'bg-green-50 text-green-700 border-green-100',
}

const confidenceColors: Record<ConfidenceLevel, string> = {
  High: 'bg-blue-50 text-blue-700 border-blue-100',
  Medium: 'bg-purple-50 text-purple-700 border-purple-100',
  Low: 'bg-gray-50 text-gray-600 border-gray-200',
}

const signalColors: Partial<Record<SignalType, string>> = {
  'Risk': 'bg-red-50 text-red-700 border-red-100',
  'Opportunity': 'bg-emerald-50 text-emerald-700 border-emerald-100',
  'Requirement Change': 'bg-orange-50 text-orange-700 border-orange-100',
  'Market Signal': 'bg-blue-50 text-blue-700 border-blue-100',
  'Candidate Feedback': 'bg-purple-50 text-purple-700 border-purple-100',
  'Hiring Manager Feedback': 'bg-indigo-50 text-indigo-700 border-indigo-100',
  'Compensation Insight': 'bg-amber-50 text-amber-700 border-amber-100',
  'Talent Cluster': 'bg-teal-50 text-teal-700 border-teal-100',
  'Scheduling Change': 'bg-pink-50 text-pink-700 border-pink-100',
  'Other': 'bg-gray-50 text-gray-600 border-gray-200',
}

export default function Badge({ children, variant = 'default', value, size = 'sm' }: BadgeProps) {
  let colorClass = 'bg-gray-100 text-gray-600 border-gray-200'

  if (variant === 'impact' && value) {
    colorClass = impactColors[value as ImpactLevel] ?? colorClass
  } else if (variant === 'confidence' && value) {
    colorClass = confidenceColors[value as ConfidenceLevel] ?? colorClass
  } else if (variant === 'signal' && value) {
    colorClass = signalColors[value as SignalType] ?? 'bg-gray-50 text-gray-600 border-gray-200'
  } else if (variant === 'tag') {
    colorClass = 'bg-brand-50 text-brand-700 border-brand-100'
  }

  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-md border font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs',
        colorClass
      )}
    >
      {children}
    </span>
  )
}
