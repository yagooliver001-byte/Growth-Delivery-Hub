'use client'

import { useState } from 'react'
import { AlertCircle, AlertTriangle, CheckCircle2, ChevronRight, X } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { Alert, AlertSeverity } from '@/lib/types'
import { useSettings } from '@/components/settings-provider'

interface AlertsListProps {
  alerts: Alert[]
  isLoading?: boolean
}

export function AlertsList({ alerts, isLoading }: AlertsListProps) {
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null)
  const { t } = useSettings()

  const severityConfig: Record<AlertSeverity, { icon: typeof AlertCircle; color: string; bgColor: string; label: string }> = {
    critical: {
      icon: AlertCircle,
      color: 'text-destructive',
      bgColor: 'bg-destructive/10',
      label: t('component.critico'),
    },
    warning: {
      icon: AlertTriangle,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
      label: t('component.atencao'),
    },
    positive: {
      icon: CheckCircle2,
      color: 'text-success',
      bgColor: 'bg-success/10',
      label: t('component.positivo'),
    },
  }

  if (isLoading) {
    return (
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-lg">{t('component.alertas')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse flex gap-3 p-3 rounded-lg bg-muted">
                <div className="h-5 w-5 rounded-full bg-muted-foreground/20" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 bg-muted-foreground/20 rounded" />
                  <div className="h-3 w-1/2 bg-muted-foreground/20 rounded" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card className="border-border bg-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Alertas Inteligentes</CardTitle>
          <Badge variant="secondary" className="font-normal">
            {alerts.filter(a => !a.isRead).length} {t('component.novos')}
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2">
            {alerts.map((alert) => {
              const config = severityConfig[alert.severity]
              const Icon = config.icon
              
              return (
                <button
                  key={alert.id}
                  onClick={() => setSelectedAlert(alert)}
                  className={cn(
                    'flex items-start gap-3 p-3 rounded-lg text-left transition-colors hover:bg-muted/50',
                    config.bgColor
                  )}
                >
                  <Icon className={cn('h-5 w-5 mt-0.5 shrink-0', config.color)} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {alert.title}
                    </p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {alert.description}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedAlert} onOpenChange={() => setSelectedAlert(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedAlert && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  {(() => {
                    const config = severityConfig[selectedAlert.severity]
                    const Icon = config.icon
                    return (
                      <div className={cn('p-2 rounded-lg', config.bgColor)}>
                        <Icon className={cn('h-5 w-5', config.color)} />
                      </div>
                    )
                  })()}
                  <div>
                    <DialogTitle className="text-lg">{selectedAlert.title}</DialogTitle>
                    <Badge 
                      variant="outline" 
                      className={cn(
                        'mt-1',
                        severityConfig[selectedAlert.severity].color
                      )}
                    >
                      {severityConfig[selectedAlert.severity].label}
                    </Badge>
                  </div>
                </div>
              </DialogHeader>
              
              <div className="flex flex-col gap-4 mt-4">
                <DialogDescription className="text-foreground">
                  {selectedAlert.description}
                </DialogDescription>
                
                {selectedAlert.cause && (
                  <div className="p-3 rounded-lg bg-muted">
                    <p className="text-sm font-medium text-foreground mb-1">{t('component.causa')}</p>
                    <p className="text-sm text-muted-foreground">{selectedAlert.cause}</p>
                  </div>
                )}
                
                {selectedAlert.suggestion && (
                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                    <p className="text-sm font-medium text-primary mb-1">{t('component.sugestao')}</p>
                    <p className="text-sm text-muted-foreground">{selectedAlert.suggestion}</p>
                  </div>
                )}
                
                <div className="flex justify-end gap-2 mt-2">
                  <Button variant="outline" onClick={() => setSelectedAlert(null)}>
                    {t('component.fechar')}
                  </Button>
                  <Button>
                    {t('component.tomarAcao')}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
