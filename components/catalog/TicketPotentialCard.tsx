'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { CatalogItem } from '@/lib/catalog/types'

interface TicketPotentialCardProps {
  item: CatalogItem
}

export function TicketPotentialCard({ item }: TicketPotentialCardProps) {
  const hasUpsell = item.complements.some((c) => c.type === 'upsell')
  const hasCrossSell = item.complements.some((c) => c.type === 'cross_sell')
  const hasCombo = item.complements.some((c) => c.type === 'combo')
  const ticketPillar = item.score.pillarScores.find((pillar) => pillar.key === 'ticketPotential')
  const score = ticketPillar?.score ?? 0

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base">Potencial de ticket médio</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p className="text-2xl font-semibold">{score}/10</p>
        <p className="text-muted-foreground">Avalia se o item impulsiona valor por pedido.</p>
        <ul className="space-y-1 text-muted-foreground">
          <li>Upsell: {hasUpsell ? 'Sim' : 'Não'}</li>
          <li>Cross-sell: {hasCrossSell ? 'Sim' : 'Não'}</li>
          <li>Combo: {hasCombo ? 'Sim' : 'Não'}</li>
        </ul>
      </CardContent>
    </Card>
  )
}
