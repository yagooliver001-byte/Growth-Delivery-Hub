'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { FunnelStep } from '@/lib/types'
import { useSettings } from '@/components/settings-provider'

interface FunnelChartProps {
  data: FunnelStep[]
  isLoading?: boolean
}

export function FunnelChart({ data, isLoading }: FunnelChartProps) {
  const { t } = useSettings()
  if (isLoading) {
    return (
      <Card className="border-border bg-card">
        <CardHeader>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-60" />
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            {[100, 80, 60, 45, 30].map((width, i) => (
              <Skeleton key={i} className="h-12 rounded" style={{ width: `${width}%` }} />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  const maxValue = data[0]?.value || 1

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-lg">{t('component.funilConversao')}</CardTitle>
        <CardDescription>{t('component.funilDesc')}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3">
          {data.map((step, index) => {
            const widthPercentage = (step.value / maxValue) * 100
            const isFirst = index === 0
            const isLast = index === data.length - 1

            return (
              <div key={step.name} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{step.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">
                      {new Intl.NumberFormat('pt-BR').format(step.value)}
                    </span>
                    <span className={cn(
                      'text-xs font-medium px-1.5 py-0.5 rounded',
                      isFirst ? 'bg-muted text-muted-foreground' :
                        isLast ? 'bg-primary/10 text-primary' :
                          'bg-muted text-muted-foreground'
                    )}>
                      {step.percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="h-8 w-full bg-muted rounded-md overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-md transition-all duration-500',
                      isLast ? 'bg-primary' : 'bg-primary/40'
                    )}
                    style={{ width: `${widthPercentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-4 pt-4 border-t border-border">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t('component.taxaConversaoFinal')}</span>
            <span className="text-lg font-semibold text-primary">
              {data[data.length - 1]?.percentage.toFixed(1)}%
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
