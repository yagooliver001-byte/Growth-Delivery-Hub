'use client'

import { AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { CatalogProblem } from '@/lib/catalog/types'

interface ProblemsListProps {
  problems: CatalogProblem[]
}

export function ProblemsList({ problems }: ProblemsListProps) {
  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base">Problemas detectados</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {problems.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum problema crítico identificado.</p>
        ) : (
          problems.map((problem) => (
            <div key={problem.id} className="rounded-md border border-red-500/20 bg-red-500/5 p-3">
              <p className="flex items-center gap-2 text-sm font-medium text-red-600">
                <AlertTriangle className="h-4 w-4" />
                {problem.title}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{problem.description}</p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
