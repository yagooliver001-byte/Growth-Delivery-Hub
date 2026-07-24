'use client'

import { useState, useEffect, useMemo } from 'react'
import { Eye, MousePointer, ShoppingCart, CreditCard, CheckCircle2, ArrowDown } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { MetricCard } from '@/components/metric-card'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { funnelData, stores } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import { getFilterFactor, scaleDecimal, scaleNumber } from '@/lib/analytics-filters'
import type { PeriodSelection } from '@/components/advanced-period-filter'

const funnelIcons = [Eye, MousePointer, ShoppingCart, CreditCard, CheckCircle2]

const dropOffData = [
  { from: 'Visualizações', to: 'Cliques', rate: 46.6, suggestion: 'Melhorar fotos e descrições dos produtos' },
  { from: 'Cliques', to: 'Carrinho', rate: 49.9, suggestion: 'Adicionar avaliações e informações de tempo de entrega' },
  { from: 'Carrinho', to: 'Checkout', rate: 30.0, suggestion: 'Implementar frete grátis acima de R$50' },
  { from: 'Checkout', to: 'Pedido', rate: 20.0, suggestion: 'Simplificar processo de pagamento' },
]

export default function FunilPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [periodSelection, setPeriodSelection] = useState<PeriodSelection>({ type: 'week', periodA: '' })
  const [selectedStoreIds, setSelectedStoreIds] = useState<string[]>(stores.filter(s => s.isActive).map(s => s.id))

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  const filterFactor = useMemo(
    () => getFilterFactor(stores, selectedStoreIds, periodSelection),
    [selectedStoreIds, periodSelection],
  )

  const filteredFunnelData = useMemo(
    () =>
      funnelData.map((step) => ({
        ...step,
        value: scaleNumber(step.value, filterFactor),
      })),
    [filterFactor],
  )

  const filteredDropOff = useMemo(
    () =>
      dropOffData.map((item) => ({
        ...item,
        rate: scaleDecimal(item.rate, filterFactor),
      })),
    [filterFactor],
  )

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('pt-BR').format(num)
  }

  return (
    <>
      <PageHeader
        title="Funil de Conversão"
        description="Análise do funil de vendas e taxas de conversão"
        breadcrumbs={[
          { label: 'Growth Delivery Hub', href: '/dashboard' },
          { label: 'Análises', href: '/analises' },
          { label: 'Funil' },
        ]}
        showPeriodFilter
        onPeriodChange={setPeriodSelection}
        showStoreFilter
        stores={stores}
        selectedStoreIds={selectedStoreIds}
        onStoreChange={setSelectedStoreIds}
      />

      <main className="flex-1 p-6">
        <div className="flex flex-col gap-6">
          {/* Main Funnel Visualization */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Funil de Conversão</CardTitle>
              <CardDescription>Jornada do cliente desde a visualização até a compra</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-2">
                {filteredFunnelData.map((step, index) => {
                  const Icon = funnelIcons[index]
                  const widthPercentage = step.percentage
                  const isLast = index === filteredFunnelData.length - 1
                  
                  return (
                    <div key={step.name} className="w-full">
                      <div
                        className={cn(
                          'mx-auto flex items-center justify-between px-6 py-4 rounded-lg transition-all',
                          isLast ? 'bg-primary text-primary-foreground' : 'bg-muted'
                        )}
                        style={{ width: `${Math.min(Math.max(widthPercentage + 20, 40), 100)}%` }}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={cn('h-5 w-5', isLast ? 'text-primary-foreground' : 'text-muted-foreground')} />
                          <span className={cn('font-medium', isLast ? 'text-primary-foreground' : 'text-foreground')}>
                            {step.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={cn('text-lg font-semibold', isLast ? 'text-primary-foreground' : 'text-foreground')}>
                            {formatNumber(step.value)}
                          </span>
                          <span className={cn(
                            'text-sm font-medium px-2 py-1 rounded',
                            isLast ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-background text-muted-foreground'
                          )}>
                            {step.percentage.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      {index < filteredFunnelData.length - 1 && (
                        <div className="flex justify-center py-1">
                          <ArrowDown className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Conversion Rates */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Taxa de Cliques"
              value={scaleDecimal(53.4, filterFactor)}
              change={2.1}
              trend="up"
              icon={MousePointer}
              format="percentage"
              isLoading={isLoading}
            />
            <MetricCard
              title="Taxa de Carrinho"
              value={scaleDecimal(26.8, filterFactor)}
              change={1.5}
              trend="up"
              icon={ShoppingCart}
              format="percentage"
              isLoading={isLoading}
            />
            <MetricCard
              title="Taxa de Checkout"
              value={scaleDecimal(18.7, filterFactor)}
              change={0.8}
              trend="down"
              icon={CreditCard}
              format="percentage"
              isLoading={isLoading}
            />
            <MetricCard
              title="Taxa de Conversão"
              value={scaleDecimal(15.0, filterFactor)}
              change={1.2}
              trend="up"
              icon={CheckCircle2}
              format="percentage"
              isLoading={isLoading}
            />
          </section>

          {/* Drop-off Analysis */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Análise de Abandono</CardTitle>
              <CardDescription>Pontos de perda no funil e sugestões de melhoria</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredDropOff.map((item) => (
                  <div
                    key={`${item.from}-${item.to}`}
                    className="flex flex-col gap-3 p-4 rounded-lg border border-border"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {item.from} → {item.to}
                      </span>
                      <span className={cn(
                        'text-lg font-semibold',
                        item.rate > 40 ? 'text-destructive' : item.rate > 25 ? 'text-warning' : 'text-success'
                      )}>
                        -{item.rate.toFixed(1)}%
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium text-primary">Sugestão: </span>
                        {item.suggestion}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  )
}
