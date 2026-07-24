'use client'

import { useState, useEffect, useMemo } from 'react'
import { Clock, XCircle, Star, Truck, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { MetricCard } from '@/components/metric-card'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Bar, BarChart, XAxis, YAxis, Line, LineChart } from 'recharts'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { stores } from '@/lib/mock-data'
import { getFilterFactor, scaleDecimal, scaleNumber } from '@/lib/analytics-filters'
import type { PeriodSelection } from '@/components/advanced-period-filter'

const deliveryTimeData = [
  { hour: '11h', time: 32 },
  { hour: '12h', time: 38 },
  { hour: '13h', time: 45 },
  { hour: '14h', time: 35 },
  { hour: '18h', time: 42 },
  { hour: '19h', time: 52 },
  { hour: '20h', time: 48 },
  { hour: '21h', time: 38 },
]

const cancellationReasons = [
  { reason: 'Tempo de espera longo', count: 45, percentage: 35 },
  { reason: 'Pedido incorreto', count: 28, percentage: 22 },
  { reason: 'Cliente desistiu', count: 25, percentage: 19 },
  { reason: 'Produto indisponível', count: 18, percentage: 14 },
  { reason: 'Outros', count: 13, percentage: 10 },
]

const ratingDistribution = [
  { rating: 5, count: 1245, percentage: 52 },
  { rating: 4, count: 720, percentage: 30 },
  { rating: 3, count: 288, percentage: 12 },
  { rating: 2, count: 96, percentage: 4 },
  { rating: 1, count: 48, percentage: 2 },
]

const chartConfig = {
  time: {
    label: 'Tempo',
    color: 'var(--primary)',
  },
}

export default function OperacaoPage() {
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

  const filteredDeliveryData = useMemo(
    () => deliveryTimeData.map((item) => ({ ...item, time: scaleNumber(item.time, filterFactor) })),
    [filterFactor],
  )

  const filteredRatings = useMemo(
    () =>
      ratingDistribution.map((item) => ({
        ...item,
        count: scaleNumber(item.count, filterFactor),
      })),
    [filterFactor],
  )

  const filteredCancellation = useMemo(
    () =>
      cancellationReasons.map((item) => ({
        ...item,
        count: scaleNumber(item.count, filterFactor),
      })),
    [filterFactor],
  )

  return (
    <>
      <PageHeader
        title="Operação"
        description="Métricas operacionais e indicadores de qualidade"
        breadcrumbs={[
          { label: 'Growth Delivery Hub', href: '/dashboard' },
          { label: 'Análises', href: '/analises' },
          { label: 'Operação' },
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
          {/* Metrics */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Tempo Médio Entrega"
              value={`${Math.max(1, scaleNumber(38, filterFactor))}min`}
              change={5}
              trend="up"
              icon={Clock}
              isLoading={isLoading}
            />
            <MetricCard
              title="Taxa de Cancelamento"
              value={`${scaleDecimal(3.2, filterFactor)}%`}
              change={0.8}
              trend="up"
              icon={XCircle}
              isLoading={isLoading}
            />
            <MetricCard
              title="Avaliação Média"
              value={scaleDecimal(4.6, filterFactor)}
              change={0.1}
              trend="up"
              icon={Star}
              isLoading={isLoading}
            />
            <MetricCard
              title="Pedidos no Prazo"
              value={`${Math.min(100, scaleNumber(87, filterFactor))}%`}
              change={3}
              trend="up"
              icon={Truck}
              isLoading={isLoading}
            />
          </section>

          {/* Charts Row */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Delivery Time Chart */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Tempo de Entrega por Horário</CardTitle>
                <CardDescription>Média de tempo de entrega ao longo do dia</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-64 w-full">
                  <BarChart data={filteredDeliveryData}>
                    <XAxis
                      dataKey="hour"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                      tickFormatter={(value) => `${value}min`}
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent formatter={(value) => `${value} minutos`} />
                      }
                    />
                    <Bar
                      dataKey="time"
                      fill="var(--primary)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>

            {/* Rating Distribution */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Distribuição de Avaliações</CardTitle>
                <CardDescription>Avaliações recebidas no período</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  {filteredRatings.map((item) => (
                    <div key={item.rating} className="flex items-center gap-3">
                      <div className="flex items-center gap-1 w-16">
                        <Star className="h-4 w-4 text-warning fill-warning" />
                        <span className="text-sm font-medium">{item.rating}</span>
                      </div>
                      <Progress value={item.percentage} className="flex-1 h-2" />
                      <span className="text-sm text-muted-foreground w-20 text-right">
                        {item.count} ({item.percentage}%)
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Cancellation Reasons */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Motivos de Cancelamento</CardTitle>
              <CardDescription>Principais razões para cancelamento de pedidos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {filteredCancellation.map((item, index) => (
                  <div
                    key={item.reason}
                    className={cn(
                      'flex flex-col gap-2 p-4 rounded-lg',
                      index === 0 ? 'bg-destructive/10' : 'bg-muted/50'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <AlertTriangle className={cn(
                        'h-4 w-4',
                        index === 0 ? 'text-destructive' : 'text-muted-foreground'
                      )} />
                      <Badge variant="outline">{item.percentage}%</Badge>
                    </div>
                    <span className="text-sm font-medium">{item.reason}</span>
                    <span className="text-2xl font-semibold">{item.count}</span>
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
