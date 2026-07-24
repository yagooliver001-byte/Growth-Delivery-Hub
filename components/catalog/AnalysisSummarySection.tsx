'use client'

import { CheckCircle2, AlertCircle } from 'lucide-react'
import type { CatalogItem } from '@/lib/catalog/types'

interface AnalysisSummarySectionProps {
  strengths: string[]
  weaknesses: string[]
}

export function AnalysisSummarySection({ strengths, weaknesses }: AnalysisSummarySectionProps) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {/* Pontos Fortes */}
      <div className="rounded-xl border border-green-100 bg-green-50/50 p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold text-green-800 tracking-tight">Pontos Fortes</h3>
        </div>
        <ul className="space-y-3">
          {strengths.length === 0 ? (
            <li className="text-sm text-green-600/70 italic">Nenhum ponto forte identificado ainda.</li>
          ) : (
            strengths.map((strength, index) => (
              <li key={index} className="flex items-start gap-3 text-sm text-green-700 leading-relaxed">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-400" />
                {strength}
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Pontos a Melhorar */}
      <div className="rounded-xl border border-orange-100 bg-orange-50/50 p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-orange-600">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold text-orange-800 tracking-tight">Pontos a Melhorar</h3>
        </div>
        <ul className="space-y-3">
          {weaknesses.length === 0 ? (
            <li className="text-sm text-orange-600/70 italic">Nenhum alerta crítico no momento.</li>
          ) : (
            weaknesses.map((weakness, index) => (
              <li key={index} className="flex items-start gap-3 text-sm text-orange-700 leading-relaxed">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-400" />
                {weakness}
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}
