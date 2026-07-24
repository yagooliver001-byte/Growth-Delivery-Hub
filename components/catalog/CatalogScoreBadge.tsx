'use client'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { getScoreLabel, getScoreTone } from '@/components/catalog/score-utils'

interface CatalogScoreBadgeProps {
  score: number
  showLabel?: boolean
}

export function CatalogScoreBadge({ score, showLabel = true }: CatalogScoreBadgeProps) {
  const tone = getScoreTone(score)
  const classes =
    tone === 'bad'
      ? 'bg-red-500/10 text-red-500 border-red-500/30'
      : tone === 'warning'
      ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
      : tone === 'good'
      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
      : 'bg-green-600/10 text-green-600 border-green-600/30'

  return (
    <Badge variant="outline" className={cn('font-medium', classes)}>
      {score}%
      {showLabel ? ` · ${getScoreLabel(score)}` : ''}
    </Badge>
  )
}
