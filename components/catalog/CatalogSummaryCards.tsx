'use client'

import { Card, CardContent } from '@/components/ui/card'

interface CatalogSummaryCardsProps {
  averageScore: number
  needsAttention: number
  suggestions: number
  paused: number
  total: number
}

export function CatalogSummaryCards({ averageScore, needsAttention, suggestions, paused, total }: CatalogSummaryCardsProps) {
  const cards = [
    { label: 'Score médio do cardápio', value: `${averageScore}%` },
    { label: 'Itens que precisam atenção', value: needsAttention },
    { label: 'Sugestões de melhoria', value: suggestions },
    { label: 'Itens pausados', value: paused },
    { label: 'Total de itens', value: total },
  ]

  return (
    <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
      {cards.map((card) => (
        <Card key={card.label} className="border-border bg-card">
          <CardContent className="p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{card.label}</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">{card.value}</p>
          </CardContent>
        </Card>
      ))}
    </section>
  )
}
