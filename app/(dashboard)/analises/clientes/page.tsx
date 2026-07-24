'use client'

import { useState, useEffect, useMemo } from 'react'
import { Users, UserPlus, UserMinus, RefreshCw, TrendingUp, DollarSign } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { MetricCard } from '@/components/metric-card'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Bar, BarChart, XAxis, YAxis, Line, LineChart, Pie, PieChart, Cell } from 'recharts'
import { stores } from '@/lib/mock-data'
import type { PeriodSelection } from '@/components/advanced-period-filter'
import { getFilterFactor, scaleDecimal, scaleNumber } from '@/lib/analytics-filters'

const customerGrowth = [
  { month: 'Jan', novos: 245, perdidos: 32 },
  { month: 'Fev', novos: 312, perdidos: 28 },
  { month: 'Mar', novos: 287, perdidos: 45 },
  { month: 'Abr', novos: 342, perdidos: 38 },
]

const customerHealthSegments = [
  { name: 'Bom', value: 1245, color: 'var(--chart-2)' },
  { name: 'Atenção', value: 342, color: 'var(--warning)' },
  { name: 'Alto risco', value: 156, color: 'var(--destructive)' },
]

const orderFrequency = [
  { frequency: '1 pedido', count: 892, percentage: 35 },
  { frequency: '2-3 pedidos', count: 643, percentage: 25 },
  { frequency: '4-6 pedidos', count: 512, percentage: 20 },
  { frequency: '7-10 pedidos', count: 307, percentage: 12 },
  { frequency: '+10 pedidos', count: 204, percentage: 8 },
]

const chartConfig = {
  novos: {
    label: 'Novos',
    color: 'var(--chart-2)',
  },
  perdidos: {
    label: 'Perdidos',
    color: 'var(--destructive)',
  },
}

export default function ClientesPage() {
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

  const filteredGrowth = useMemo(
    () =>
      customerGrowth.map((item) => ({
        ...item,
        novos: scaleNumber(item.novos, filterFactor),
        perdidos: scaleNumber(item.perdidos, filterFactor),
      })),
    [filterFactor],
  )

  const filteredHealthSegments = useMemo(
    () =>
      customerHealthSegments.map((item) => ({
        ...item,
        value: scaleNumber(item.value, filterFactor),
      })),
    [filterFactor],
  )

  const filteredFrequency = useMemo(
    () =>
      orderFrequency.map((item) => ({
        ...item,
        count: scaleNumber(item.count, filterFactor),
      })),
    [filterFactor],
  )

  return (
    <>
      <PageHeader
        title="Clientes"
        description="Análise de comportamento e segmentação de clientes"
        breadcrumbs={[
          { label: 'Growth Delivery Hub', href: '/dashboard' },
          { label: 'Análises', href: '/analises' },
          { label: 'Clientes' },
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
              title="Total de Clientes"
              value={scaleNumber(2558, filterFactor)}
              change={8.5}
              trend="up"
              icon={Users}
              format="number"
              isLoading={isLoading}
            />
            <MetricCard
              title="Novos Clientes"
              value={scaleNumber(342, filterFactor)}
              change={15.2}
              trend="up"
              icon={UserPlus}
              format="number"
              isLoading={isLoading}
            />
            <MetricCard
              title="Taxa de Retenção"
              value={`${Math.min(100, scaleNumber(82, filterFactor))}%`}
              change={3.4}
              trend="up"
              icon={RefreshCw}
              isLoading={isLoading}
            />
            <MetricCard
              title="LTV Médio"
              value={scaleDecimal(245, filterFactor)}
              change={12.1}
              trend="up"
              icon={DollarSign}
              format="currency"
              isLoading={isLoading}
            />
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Customer Growth */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Crescimento de Clientes</CardTitle>
                <CardDescription>Novos clientes vs clientes perdidos</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-64 w-full">
                  <BarChart data={filteredGrowth}>
                    <XAxis
                      dataKey="month"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="novos" fill="var(--chart-2)" radius={[4, 4, 0, 0]} name="Novos" />
                    <Bar dataKey="perdidos" fill="var(--destructive)" radius={[4, 4, 0, 0]} name="Perdidos" />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>

            {/* Customer Segments */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Saúde da Base de Clientes</CardTitle>
                <CardDescription>Status dos clientes: Bom, Atenção e Alto risco</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-8">
                  <ChartContainer config={chartConfig} className="h-64 w-48">
                    <PieChart>
                      <Pie
                        data={filteredHealthSegments}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                      >
                        {filteredHealthSegments.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </PieChart>
                  </ChartContainer>
                  <div className="flex flex-col gap-3 flex-1">
                    {filteredHealthSegments.map((segment) => (
                      <div key={segment.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: segment.color }}
                          />
                          <span className="text-sm text-muted-foreground">{segment.name}</span>
                        </div>
                        <span className="text-sm font-medium">{segment.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Order Frequency */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Frequência de Pedidos</CardTitle>
              <CardDescription>Distribuição de clientes por número de pedidos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                {filteredFrequency.map((item) => (
                  <div key={item.frequency} className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground w-28">{item.frequency}</span>
                    <div className="flex-1 h-8 bg-muted rounded-md overflow-hidden">
                      <div
                        className="h-full bg-primary/60 rounded-md transition-all flex items-center justify-end px-2"
                        style={{ width: `${item.percentage}%` }}
                      >
                        <span className="text-xs font-medium text-primary-foreground">
                          {item.count}
                        </span>
                      </div>
                    </div>
                    <span className="text-sm font-medium w-12 text-right">{item.percentage}%</span>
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
