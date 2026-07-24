'use client'

import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ItemEditForm } from '@/components/catalog/ItemEditForm'
import { ScoreOverviewCard } from '@/components/catalog/ScoreOverviewCard'
import { PillarAnalysisCard } from '@/components/catalog/PillarAnalysisCard'
import { PriorityActionsList } from '@/components/catalog/PriorityActionsList'
import { AnalysisSummarySection } from '@/components/catalog/AnalysisSummarySection'
import type { CatalogCategory, CatalogHistoryEntry, CatalogItem, Store } from '@/lib/catalog/types'

interface CatalogItemDetailViewProps {
  item: CatalogItem
  categories: CatalogCategory[]
  store?: Store
  category?: CatalogCategory
  history: CatalogHistoryEntry[]
  onBack: () => void
  onSave: (payload: Partial<CatalogItem>) => Promise<void>
  onResolveAction: (itemId: string, actionId: string) => void
  onReanalyze: () => void
}

export function CatalogItemDetailView({
  item,
  categories,
  store,
  category,
  history,
  onBack,
  onSave,
  onResolveAction,
  onReanalyze,
}: CatalogItemDetailViewProps) {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onBack}
          className="gap-2 text-gray-500 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao cardápio
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-8">
        {/* Lado Esquerdo: Edição do Item */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 bg-gray-50/30">
              <h3 className="text-lg font-bold text-gray-800">Detalhes do Item</h3>
              <p className="text-sm text-gray-500">Edite as informações básicas do item abaixo</p>
            </div>
            
            <div className="p-6">
              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-gray-100 mb-6 border border-gray-200 group">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-gray-400 font-medium">Sem foto</div>
                )}
                <div className="absolute bottom-3 right-3">
                  <Button size="sm" variant="secondary" className="bg-white/90 backdrop-blur shadow-sm h-8">
                    Alterar imagem
                  </Button>
                </div>
              </div>

              <ItemEditForm 
                item={item} 
                categories={categories} 
                onCancel={onBack} 
                onSave={onSave}
                mode="edit"
              />
            </div>
          </div>
        </div>

        {/* Lado Direito: Análise Cardáp.IA */}
        <div className="space-y-8">
          <ScoreOverviewCard 
            score={item.score} 
            onReanalyze={onReanalyze}
            problemsCount={item.problems.length}
            suggestionsCount={item.suggestions.length}
          />

          <PillarAnalysisCard pillars={item.score.pillarScores} />

          <PriorityActionsList 
            actions={item.priorityActions} 
            onResolve={(actionId) => onResolveAction(item.id, actionId)} 
          />

          <AnalysisSummarySection 
            strengths={item.strengths} 
            weaknesses={item.weaknesses} 
          />
        </div>
      </div>
    </div>
  )
}
