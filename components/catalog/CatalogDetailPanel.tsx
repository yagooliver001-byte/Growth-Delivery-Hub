'use client'

import { CalendarClock } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { ScoreOverviewCard } from '@/components/catalog/ScoreOverviewCard'
import { PillarAnalysisCard } from '@/components/catalog/PillarAnalysisCard'
import { ProblemsList } from '@/components/catalog/ProblemsList'
import { SuggestionsList } from '@/components/catalog/SuggestionsList'
import { PriorityActionsList } from '@/components/catalog/PriorityActionsList'
import { TicketPotentialCard } from '@/components/catalog/TicketPotentialCard'
import type { CatalogCategory, CatalogHistoryEntry, CatalogItem, Store } from '@/lib/catalog/types'

interface CatalogDetailPanelProps {
  open: boolean
  item: CatalogItem | null
  store?: Store
  category?: CatalogCategory
  history: CatalogHistoryEntry[]
  onOpenChange: (open: boolean) => void
  onResolveAction: (itemId: string, actionId: string) => void
}

export function CatalogDetailPanel({
  open,
  item,
  store,
  category,
  history,
  onOpenChange,
  onResolveAction,
}: CatalogDetailPanelProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-3xl">
        {!item ? null : (
          <>
            <SheetHeader>
              <SheetTitle>Análise do item</SheetTitle>
              <SheetDescription>Diagnóstico completo com problemas, sugestões e ações por impacto.</SheetDescription>
            </SheetHeader>

            <div className="space-y-4 px-4 pb-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="relative h-56 overflow-hidden rounded-lg border border-border bg-muted">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Item sem foto</div>
                  )}
                </div>
                <div className="space-y-2 rounded-lg border border-border p-4">
                  <p className="text-lg font-semibold">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Badge variant="outline">{category?.name ?? 'Sem categoria'}</Badge>
                    <Badge variant="outline">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.price)}
                    </Badge>
                    <Badge variant="outline">{item.status === 'active' ? 'Ativo' : 'Pausado'}</Badge>
                    <Badge variant="outline">{store?.name ?? 'Loja não informada'}</Badge>
                  </div>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <CalendarClock className="h-3 w-3" />
                    Última atualização: {new Date(item.updatedAt).toLocaleString('pt-BR')}
                  </p>
                </div>
              </div>

              <ScoreOverviewCard score={item.score} />
              <PillarAnalysisCard pillars={item.score.pillarScores} />

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <ProblemsList problems={item.problems} />
                <SuggestionsList suggestions={item.suggestions} />
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <PriorityActionsList actions={item.priorityActions} onResolve={(actionId) => onResolveAction(item.id, actionId)} />
                <TicketPotentialCard item={item} />
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded-lg border border-border p-4">
                  <p className="text-sm font-semibold">Pontos fortes</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                    {item.strengths.length === 0 ? <li>Sem pontos fortes mapeados.</li> : item.strengths.map((entry) => <li key={entry}>{entry}</li>)}
                  </ul>
                </div>
                <div className="rounded-lg border border-border p-4">
                  <p className="text-sm font-semibold">Pontos a melhorar</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                    {item.weaknesses.length === 0 ? <li>Sem alertas críticos no momento.</li> : item.weaknesses.map((entry) => <li key={entry}>{entry}</li>)}
                  </ul>
                </div>
              </div>

              <div className="rounded-lg border border-border p-4">
                <p className="text-sm font-semibold">Histórico de alterações</p>
                <div className="mt-2 space-y-2">
                  {history.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Sem alterações registradas.</p>
                  ) : (
                    history.map((entry) => (
                      <div key={entry.id} className="rounded-md border border-border p-2 text-xs">
                        <p>{entry.notes}</p>
                        <p className="text-muted-foreground">
                          {entry.changedBy} · {new Date(entry.changedAt).toLocaleString('pt-BR')} · {entry.beforeScore} → {entry.afterScore}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
