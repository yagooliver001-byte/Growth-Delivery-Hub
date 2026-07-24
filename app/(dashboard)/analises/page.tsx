'use client'

import { useState, useEffect, useMemo } from 'react'
import { DollarSign, ShoppingBag, TrendingUp, Users, Clock, Star } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { MetricCard } from '@/components/metric-card'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Bar, BarChart, XAxis, YAxis, Line, LineChart, ResponsiveContainer, Cell, Pie, PieChart } from 'recharts'
import { analyticsData, revenueChartData } from '@/lib/mock-data'
import { getFilterFactor, scaleDecimal, scaleNumber } from '@/lib/analytics-filters'
import { useSettings } from '@/components/settings-provider'
import { useRealStores } from '@/lib/hooks/use-real-stores'
import type { PeriodSelection } from '@/components/advanced-period-filter'

const chartConfig = {
  value: {
    label: 'Valor',
    color: 'var(--primary)',
  },
}

const categoryColors = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
]

export default function AnalisesPage() {
  const { stores: realStores, selectedStoreIds, setSelectedStoreIds, isLoading: isStoresLoading } = useRealStores()
  const [isLoading, setIsLoading] = useState(true)
  const [periodSelection, setPeriodSelection] = useState<PeriodSelection>({ type: 'week', periodA: '' })
  const { t } = useSettings()

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  const filterFactor = useMemo(
    () => getFilterFactor(realStores, selectedStoreIds, periodSelection),
    [realStores, selectedStoreIds, periodSelection],
  )

  const filteredRevenueData = useMemo(
    () => revenueChartData.map((item) => ({ ...item, value: scaleNumber(item.value, filterFactor) })),
    [filterFactor],
  )

  const filteredByCategory = useMemo(
    () =>
      analyticsData.vendas.byCategory.map((item) => ({
        ...item,
        value: scaleNumber(item.value, filterFactor),
      })),
    [filterFactor],
  )

  return (
    <>
      <PageHeader
        title={t('analises.title')}
        description={t('analises.description')}
        breadcrumbs={[
          { label: 'Growth Delivery Hub', href: '/dashboard' },
          { label: t('analises.title') },
        ]}
        showPeriodFilter
        onPeriodChange={setPeriodSelection}
        showStoreFilter
        stores={realStores}
        selectedStoreIds={selectedStoreIds}
        onStoreChange={setSelectedStoreIds}
      />

      <main className="flex-1 p-6">
        <div className="flex flex-col gap-6">
          {/* Overview Metrics */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <MetricCard
              title={t('analises.faturamento')}
              value={scaleNumber(analyticsData.vendas.total, filterFactor)}
              change={analyticsData.vendas.change}
              trend="up"
              icon={DollarSign}
              format="currency"
              isLoading={isLoading}
            />
            <MetricCard
              title={t('analises.novosClientes')}
              value={scaleNumber(analyticsData.clientes.novos, filterFactor)}
              change={analyticsData.clientes.novosChange}
              trend="up"
              icon={Users}
              format="number"
              isLoading={isLoading}
            />
            <MetricCard
              title={t('analises.recorrentes')}
              value={scaleNumber(analyticsData.clientes.recorrentes, filterFactor)}
              change={analyticsData.clientes.recorrentesChange}
              trend="up"
              icon={TrendingUp}
              format="number"
              isLoading={isLoading}
            />
            <MetricCard
              title={t('analises.tempoEntrega')}
              value={`${Math.max(1, scaleNumber(analyticsData.operacao.tempoMedioEntrega, filterFactor))}min`}
              change={Math.abs(analyticsData.operacao.tempoMedioChange)}
              trend="up"
              icon={Clock}
              isLoading={isLoading}
            />
            <MetricCard
              title={t('analises.avaliacao')}
              value={scaleDecimal(analyticsData.operacao.avaliacaoMedia, filterFactor)}
              change={analyticsData.operacao.avaliacaoChange}
              trend="up"
              icon={Star}
              isLoading={isLoading}
            />
            <MetricCard
              title={t('analises.impressoes')}
              value={scaleNumber(analyticsData.marketing.impressoes, filterFactor)}
              change={analyticsData.marketing.impressoesChange}
              trend="up"
              icon={ShoppingBag}
              format="number"
              isLoading={isLoading}
            />
          </section>

          {/* Charts Row */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Trend */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">{t('analises.tendenciaFaturamento')}</CardTitle>
                <CardDescription>{t('analises.evolucaoDiaria')}</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-64 w-full">
                  <LineChart data={filteredRevenueData}>
                    <XAxis
                      dataKey="date"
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
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="var(--primary)"
                      strokeWidth={2}
                      dot={{ fill: 'var(--primary)', r: 4 }}
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>

            {/* Category Distribution */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">{t('analises.vendasPorCategoria')}</CardTitle>
                <CardDescription>{t('analises.distribuicaoFaturamento')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-8">
                  <ChartContainer config={chartConfig} className="h-64 w-48">
                    <PieChart>
                      <Pie
                        data={filteredByCategory}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                      >
                        {filteredByCategory.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={categoryColors[index % categoryColors.length]} />
                        ))}
                      </Pie>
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
                    </PieChart>
                  </ChartContainer>
                  <div className="flex flex-col gap-2 flex-1">
                    {filteredByCategory.map((category, index) => (
                      <div key={category.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: categoryColors[index % categoryColors.length] }}
                          />
                          <span className="text-sm text-muted-foreground">{category.name}</span>
                        </div>
                        <span className="text-sm font-medium">
                          {new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL',
                            minimumFractionDigits: 0,
                          }).format(category.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Comparison Section */}
          <section>
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">{t('analises.comparativoPeriodo')}</CardTitle>
                <CardDescription>{t('analises.desempenhoComparado')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">{t('analises.faturamento')}</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-semibold">+12.5%</span>
                      <span className="text-sm text-success">{t('analises.vsAnterior')}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      R$ 287.450 vs R$ 255.511
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">{t('dashboard.pedidos')}</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-semibold">+8.2%</span>
                      <span className="text-sm text-success">{t('analises.vsAnterior')}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      4.823 vs 4.457
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">{t('dashboard.ticketMedio')}</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-semibold">-2.1%</span>
                      <span className="text-sm text-destructive">{t('analises.vsAnterior')}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      R$ 59,60 vs R$ 60,88
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">{t('analises.conversao')}</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-semibold">+1.2%</span>
                      <span className="text-sm text-success">{t('analises.vsAnterior')}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      15.0% vs 13.8%
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>
    </>
  )
}
