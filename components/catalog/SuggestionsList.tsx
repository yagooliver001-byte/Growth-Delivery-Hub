'use client'

import { Lightbulb } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { CatalogSuggestion } from '@/lib/catalog/types'

interface SuggestionsListProps {
  suggestions: CatalogSuggestion[]
}

export function SuggestionsList({ suggestions }: SuggestionsListProps) {
  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base">Sugestões de melhoria</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {suggestions.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sem sugestões pendentes para este item.</p>
        ) : (
          suggestions.map((suggestion) => (
            <div key={suggestion.id} className="rounded-md border border-blue-500/20 bg-blue-500/5 p-3">
              <p className="flex items-center gap-2 text-sm font-medium text-blue-600">
                <Lightbulb className="h-4 w-4" />
                {suggestion.title}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{suggestion.action}</p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
