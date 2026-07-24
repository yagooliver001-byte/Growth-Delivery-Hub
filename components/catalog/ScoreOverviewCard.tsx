'use client'

import { RotateCw, AlertTriangle, Lightbulb } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { CatalogScore } from '@/lib/catalog/types'

interface ScoreOverviewCardProps {
  score: CatalogScore
  onReanalyze?: () => void
  problemsCount?: number
  suggestionsCount?: number
}

export function ScoreOverviewCard({ 
  score, 
  onReanalyze, 
  problemsCount = 0, 
  suggestionsCount = 0 
}: ScoreOverviewCardProps) {
  // Configurações do gráfico circular
  const size = 160
  const strokeWidth = 14
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (score.overall / 100) * circumference

  // Cores baseadas no score
  const getScoreColor = (val: number) => {
    if (val >= 80) return 'text-green-500'
    if (val >= 60) return 'text-orange-500'
    return 'text-red-500'
  }

  const getScoreBg = (val: number) => {
    if (val >= 80) return 'stroke-green-500'
    if (val >= 60) return 'stroke-orange-500'
    return 'stroke-red-500'
  }

  return (
    <Card className="overflow-hidden border-none shadow-md bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-gray-800">Cardáp.IA Score</h2>
            <Badge className={`${getScoreColor(score.overall)} bg-opacity-10 border-none font-bold`}>
              {score.overall} / 100
            </Badge>
          </div>
          <p className="text-sm text-gray-500">Análise completa baseada na metodologia oficial</p>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-2 border-gray-200 text-gray-600 hover:bg-gray-50"
          onClick={onReanalyze}
        >
          <RotateCw className="h-4 w-4" />
          Reanalisar
        </Button>
      </div>

      <CardContent className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-12 items-center">
          {/* Gráfico Circular */}
          <div className="relative flex items-center justify-center">
            <svg width={size} height={size} className="rotate-[-90deg]">
              {/* Background circle */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke="#F3F4F6"
                strokeWidth={strokeWidth}
              />
              {/* Progress circle */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                className={`${getScoreColor(score.overall)} transition-all duration-1000 ease-in-out`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-5xl font-extrabold text-gray-800 tracking-tighter">
                {score.overall}
              </span>
              <span className="text-sm font-medium text-gray-400 uppercase tracking-widest mt-[-4px]">
                / 100
              </span>
            </div>
          </div>

          {/* Status e Resumo */}
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className={`h-4 w-4 rounded-full ${score.overall >= 80 ? 'bg-green-500' : score.overall >= 60 ? 'bg-orange-500' : 'bg-red-500'}`} />
                <h3 className="text-2xl font-bold text-gray-800">{score.status}</h3>
              </div>
              <p className="text-gray-500 text-lg">{score.summary || 'Item com oportunidades significativas.'}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-4">
                <div className="flex items-center gap-2 text-gray-500 mb-1">
                  <span className="text-xs font-semibold uppercase tracking-wider">Problemas</span>
                </div>
                <div className="text-2xl font-bold text-gray-800">{problemsCount}</div>
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-4">
                <div className="flex items-center gap-2 text-gray-500 mb-1">
                  <span className="text-xs font-semibold uppercase tracking-wider">Sugestões</span>
                </div>
                <div className="text-2xl font-bold text-gray-800">{suggestionsCount}</div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
