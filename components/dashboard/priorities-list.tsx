'use client'

import { AlertCircle, TrendingUp, ArrowRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { Priority, PriorityLevel } from '@/lib/types'
import { useSettings } from '@/components/settings-provider'

interface PrioritiesListProps {
  priorities: Priority[]
  isLoading?: boolean
}

export function PrioritiesList({ priorities, isLoading }: PrioritiesListProps) {
  const { t } = useSettings()

  const priorityConfig: Record<PriorityLevel, { color: string; bgColor: string; label: string }> = {
    high: {
      color: 'text-destructive',
      bgColor: 'bg-destructive',
      label: t('component.alta'),
    },
    medium: {
      color: 'text-warning',
      bgColor: 'bg-warning',
      label: t('component.media'),
    },
    low: {
      color: 'text-success',
      bgColor: 'bg-success',
      label: t('component.baixa'),
    },
  }
  if (isLoading) {
    return (
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-lg">{t('component.prioridadesSemana')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse flex gap-3 p-4 rounded-lg border border-border">
                <div className="h-2 w-2 rounded-full bg-muted-foreground/20 mt-2" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 bg-muted-foreground/20 rounded" />
                  <div className="h-3 w-1/2 bg-muted-foreground/20 rounded" />
                </div>
                <div className="h-8 w-24 bg-muted-foreground/20 rounded" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Prioridades da Semana</CardTitle>
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          {t('component.verTodas')}
          <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3">
          {priorities.map((priority) => {
            const config = priorityConfig[priority.level]
            const Icon = priority.type === 'problem' ? AlertCircle : TrendingUp
            
            return (
              <div
                key={priority.id}
                className="flex items-start gap-3 p-4 rounded-lg border border-border hover:border-border/80 transition-colors"
              >
                <div className={cn('h-2 w-2 rounded-full mt-2 shrink-0', config.bgColor)} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className={cn(
                      'h-4 w-4 shrink-0',
                      priority.type === 'problem' ? 'text-destructive' : 'text-success'
                    )} />
                    <span className="text-sm font-medium text-foreground truncate">
                      {priority.title}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {priority.description}
                  </p>
                </div>
                {priority.action && (
                  <Button size="sm" variant="secondary" className="shrink-0">
                    {priority.action}
                  </Button>
                )}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
