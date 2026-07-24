'use client'

import { CheckCircle2, ChevronRight, Lightbulb } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { CatalogPriorityAction } from '@/lib/catalog/types'

interface PriorityActionsListProps {
  actions: CatalogPriorityAction[]
  onResolve: (actionId: string) => void
}

export function PriorityActionsList({ actions, onResolve }: PriorityActionsListProps) {
  return (
    <Card className="border-none shadow-md bg-white overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between border-b border-gray-100 p-6">
        <div className="space-y-1">
          <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-500" />
            Ações Prioritárias
          </CardTitle>
          <p className="text-sm text-gray-500">Sugestões baseadas por impacto esperado</p>
        </div>
        <Button variant="outline" size="sm" className="text-gray-600 border-gray-200">
          Solucionar Todas
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {actions.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <CheckCircle2 className="mx-auto h-12 w-12 text-green-500/20 mb-4" />
            <p className="font-medium text-lg">Tudo limpo!</p>
            <p className="text-sm">Sem ações prioritárias pendentes para este item.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {actions.map((action, index) => (
              <div key={action.id} className="p-6 hover:bg-gray-50/30 transition-colors group">
                <div className="flex items-start gap-4">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gray-200 text-xs font-bold text-gray-400 mt-1">
                    {index + 1}
                  </div>
                  
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`border-none ${
                          action.priority === 'alta' ? 'bg-red-50 text-red-600' : 
                          action.priority === 'media' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'
                        } font-bold px-2 py-0.5`}>
                          #{index + 1} {action.priority.toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className="bg-gray-100 border-none text-gray-600 font-bold px-2 py-0.5 uppercase tracking-wider">
                          {action.category}
                        </Badge>
                      </div>
                      <span className="text-xs font-medium text-gray-400">70% confiança</span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-lg font-bold text-gray-800">{action.problem}</h4>
                      <p className="text-sm text-gray-500 leading-relaxed">{action.suggestion}</p>
                    </div>

                    <Button
                      size="sm"
                      variant={action.resolved ? 'outline' : 'default'}
                      className={`h-9 gap-2 rounded-lg ${
                        action.resolved 
                          ? 'border-green-100 bg-green-50 text-green-600 hover:bg-green-100' 
                          : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 shadow-sm border'
                      }`}
                      onClick={() => onResolve(action.id)}
                    >
                      <CheckCircle2 className={`h-4 w-4 ${action.resolved ? 'text-green-600' : 'text-gray-400'}`} />
                      {action.resolved ? 'Resolvido' : 'Marcar como resolvido'}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
