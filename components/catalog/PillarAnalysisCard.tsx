'use client'

import { AlertCircle, Lightbulb, ChevronDown } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import type { CatalogPillarScore } from '@/lib/catalog/types'

interface PillarAnalysisCardProps {
  pillars: CatalogPillarScore[]
}

export function PillarAnalysisCard({ pillars }: PillarAnalysisCardProps) {
  return (
    <Card className="border-none shadow-md bg-white overflow-hidden">
      <CardHeader className="border-b border-gray-100 p-6">
        <CardTitle className="text-xl font-bold text-gray-800">Análise por Pilar</CardTitle>
        <p className="text-sm text-gray-500">Detalhamento dos 5 pilares da metodologia Cardáp.IA Score</p>
      </CardHeader>
      <CardContent className="p-0">
        <Accordion type="single" collapsible className="w-full">
          {pillars.map((pillar) => {
            const percent = Math.round((pillar.score / pillar.maxScore) * 100)
            
            return (
              <AccordionItem key={pillar.key} value={pillar.key} className="border-b border-gray-100 last:border-0">
                <AccordionTrigger className="px-6 py-5 hover:bg-gray-50/50 hover:no-underline group">
                  <div className="flex flex-1 items-center gap-6 text-left">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600 transition-colors group-hover:bg-purple-100">
                      {/* Icon mapping could be added here based on pillar.key */}
                      <span className="text-lg font-bold uppercase">{pillar.label[0]}</span>
                    </div>
                    
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-700">
                          {pillar.label} <span className="text-xs font-normal text-gray-400 ml-1">({pillar.weight}%)</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="h-6 gap-1 border-orange-100 bg-orange-50 text-orange-600 font-medium">
                            <AlertCircle className="h-3 w-3" /> {pillar.problemsCount}
                          </Badge>
                          <Badge variant="outline" className="h-6 gap-1 border-blue-100 bg-blue-50 text-blue-600 font-medium">
                            <Lightbulb className="h-3 w-3" /> {pillar.suggestionsCount}
                          </Badge>
                          <span className="text-sm font-bold text-gray-400 ml-2">{percent}</span>
                        </div>
                      </div>
                      <Progress value={percent} className="h-2 bg-gray-100" />
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-2">
                  <div className="space-y-4 pl-14">
                    {/* Problemas Detectados */}
                    {pillar.problemsCount > 0 && (
                      <div className="rounded-xl bg-orange-50/50 p-4 border border-orange-100/50">
                        <div className="flex items-center gap-2 text-orange-800 font-bold text-sm mb-3 uppercase tracking-wider">
                          <AlertCircle className="h-4 w-4" /> Problemas Detectados
                        </div>
                        <ul className="space-y-3">
                          {/* Here we would ideally have detailed problems per pillar */}
                          {/* For now, generic mapping or placeholders based on the main item problems */}
                          <li className="text-sm text-orange-700 leading-relaxed font-medium">
                            Problemas identificados neste pilar reduzem a clareza e o impacto comercial do item.
                          </li>
                        </ul>
                      </div>
                    )}

                    {/* Sugestões de Melhoria */}
                    {pillar.suggestionsCount > 0 && (
                      <div className="rounded-xl bg-blue-50/50 p-4 border border-blue-100/50">
                        <div className="flex items-center gap-2 text-blue-800 font-bold text-sm mb-3 uppercase tracking-wider">
                          <Lightbulb className="h-4 w-4" /> Sugestões de Melhoria
                        </div>
                        <div className="text-sm text-blue-700 leading-relaxed">
                          Ajustes recomendados para aumentar a conversão e o ticket médio neste pilar específico.
                        </div>
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )
          })}
        </Accordion>
      </CardContent>
    </Card>
  )
}
