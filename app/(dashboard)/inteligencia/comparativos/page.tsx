'use client'

import { useState, useEffect } from 'react'
import { ArrowUpRight, ArrowDownRight, Minus, Calendar, TrendingUp, TrendingDown } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Bar, BarChart, XAxis, YAxis } from 'recharts'
import { cn } from '@/lib/utils'

const weekComparison = {
  current: { label: 'Semana Atual', start: '08/04', end: '14/04' },
  previous: { label: 'Semana Anterior', start: '01/04', end: '07/04' },
  metrics: [
    { name: 'Faturamento', current: 287450, previous: 255511, format: 'currency' },
    { name: 'Pedidos', current: 4823, previous: 4457, format: 'number' },
    { name: 'Ticket Médio', current: 59.6, previous: 57.3, format: 'currency' },
    { name: 'Conversão', current: 15.0, previous: 13.8, format: 'percentage' },
    { name: 'Avaliação', current: 4.6, previous: 4.5, format: 'number' },
    { name: 'Tempo Entrega', current: 38, previous: 42, format: 'minutes', inverse: true },
  ],
}

const fortnightComparison = {
  current: { label: 'Quinzena Atual', start: '01/04', end: '14/04' },
  previous: { label: 'Quinzena Anterior', start: '16/03', end: '31/03' },
  metrics: [
    { name: 'Faturamento', current: 542900, previous: 498200, format: 'currency' },
    { name: 'Pedidos', current: 9281, previous: 8756, format: 'number' },
    { name: 'Ticket Médio', current: 58.5, previous: 56.9, format: 'currency' },
    { name: 'Conversão', current: 14.8, previous: 14.2, format: 'percentage' },
    { name: 'Avaliação', current: 4.6, previous: 4.4, format: 'number' },
    { name: 'Tempo Entrega', current: 39, previous: 43, format: 'minutes', inverse: true },
  ],
}

const monthComparison = {
  current: { label: 'Abril 2024', start: '01/04', end: '30/04' },
  previous: { label: 'Março 2024', start: '01/03', end: '31/03' },
  metrics: [
    { name: 'Faturamento', current: 1089500, previous: 985200, format: 'currency' },
    { name: 'Pedidos', current: 18562, previous: 17234, format: 'number' },
    { name: 'Ticket Médio', current: 58.7, previous: 57.2, format: 'currency' },
    { name: 'Conversão', current: 15.2, previous: 14.5, format: 'percentage' },
    { name: 'Avaliação', current: 4.6, previous: 4.5, format: 'number' },
    { name: 'Tempo Entrega', current: 37, previous: 41, format: 'minutes', inverse: true },
  ],
}

const dayByDayData = [
  { day: 'Seg', current: 32500, previous: 28900 },
  { day: 'Ter', current: 28900, previous: 31200 },
  { day: 'Qua', current: 35200, previous: 33100 },
  { day: 'Qui', current: 42100, previous: 38500 },
  { day: 'Sex', current: 48700, previous: 45200 },
  { day: 'Sáb', current: 52300, previous: 48900 },
  { day: 'Dom', current: 47750, previous: 44100 },
]

const chartConfig = {
  current: { label: 'Atual', color: 'var(--primary)' },
  previous: { label: 'Anterior', color: 'var(--muted)' },
}

function formatValue(value: number, format: string) {
  switch (format) {
    case 'currency':
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value)
    case 'percentage':
      return `${value.toFixed(1)}%`
    case 'minutes':
      return `${value}min`
    default:
      return new Intl.NumberFormat('pt-BR').format(value)
  }
}

function ComparisonCard({ data }: { data: typeof weekComparison }) {
  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{data.current.label}</CardTitle>
            <CardDescription>{data.current.start} - {data.current.end}</CardDescription>
          </div>
          <div className="text-right text-sm text-muted-foreground">
            <p>vs {data.previous.label}</p>
            <p>{data.previous.start} - {data.previous.end}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.metrics.map((metric) => {
            const diff = ((metric.current - metric.previous) / metric.previous) * 100
            const isPositive = metric.inverse ? diff < 0 : diff > 0
            const isNeutral = Math.abs(diff) < 0.5

            return (
              <div
                key={metric.name}
                className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50"
              >
                <span className="text-sm text-muted-foreground">{metric.name}</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-semibold">
                    {formatValue(metric.current, metric.format)}
                  </span>
                  <div className={cn(
                    'flex items-center gap-1 text-sm font-medium',
                    isNeutral ? 'text-muted-foreground' :
                    isPositive ? 'text-success' : 'text-destructive'
                  )}>
                    {isNeutral ? (
                      <Minus className="h-4 w-4" />
                    ) : isPositive ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <ArrowDownRight className="h-4 w-4" />
                    )}
                    {Math.abs(diff).toFixed(1)}%
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">
                  Anterior: {formatValue(metric.previous, metric.format)}
                </span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

export default function ComparativosPage() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Comparativos"
        description="Comparação de métricas entre períodos equivalentes"
        breadcrumbs={[
          { label: 'Growth Delivery Hub', href: '/dashboard' },
          { label: 'Inteligência', href: '/inteligencia' },
          { label: 'Comparativos' },
        ]}
      />

      <main className="flex-1 p-6">
        <Tabs defaultValue="week" className="flex flex-col gap-6">
          <TabsList className="w-fit">
            <TabsTrigger value="week">Semana vs Semana</TabsTrigger>
            <TabsTrigger value="fortnight">Quinzena vs Quinzena</TabsTrigger>
            <TabsTrigger value="month">Mês vs Mês</TabsTrigger>
          </TabsList>

          <TabsContent value="week" className="mt-0 flex flex-col gap-6">
            <ComparisonCard data={weekComparison} />
            
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Faturamento Dia a Dia</CardTitle>
                <CardDescription>Comparativo diário entre as semanas</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-72 w-full">
                  <BarChart data={dayByDayData}>
                    <XAxis
                      dataKey="day"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                      tickFormatter={(value) => `R$${(value / 1000).toFixed(0)}k`}
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value) =>
                            new Intl.NumberFormat('pt-BR', {
                              style: 'currency',
                              currency: 'BRL',
                            }).format(Number(value))
                          }
                        />
                      }
                    />
                    <Bar dataKey="previous" fill="var(--muted)" radius={[4, 4, 0, 0]} name="Anterior" />
                    <Bar dataKey="current" fill="var(--primary)" radius={[4, 4, 0, 0]} name="Atual" />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="fortnight" className="mt-0">
            <ComparisonCard data={fortnightComparison} />
          </TabsContent>

          <TabsContent value="month" className="mt-0">
            <ComparisonCard data={monthComparison} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
