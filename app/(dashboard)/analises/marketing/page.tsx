'use client'

import { useState, useEffect, useMemo } from 'react'
import { Eye, MousePointer, Target, TrendingUp, DollarSign, BarChart3 } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { MetricCard } from '@/components/metric-card'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Bar, BarChart, XAxis, YAxis, Line, LineChart, Area, AreaChart } from 'recharts'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { stores } from '@/lib/mock-data'
import { getFilterFactor, scaleDecimal, scaleNumber } from '@/lib/analytics-filters'
import type { PeriodSelection } from '@/components/advanced-period-filter'

const impressionsData = [
  { day: 'Seg', impressions: 18500, clicks: 1250 },
  { day: 'Ter', impressions: 16800, clicks: 1120 },
  { day: 'Qua', impressions: 19200, clicks: 1380 },
  { day: 'Qui', impressions: 21500, clicks: 1520 },
  { day: 'Sex', impressions: 24800, clicks: 1780 },
  { day: 'Sáb', impressions: 22100, clicks: 1650 },
  { day: 'Dom', impressions: 20300, clicks: 1420 },
]

const campaigns = [
  { name: 'Promo Fim de Semana', impressions: 45000, clicks: 3200, conversions: 456, roi: 2.8, status: 'active' },
  { name: 'Combo Família', impressions: 32000, clicks: 2100, conversions: 312, roi: 3.2, status: 'active' },
  { name: 'Frete Grátis', impressions: 28000, clicks: 1800, conversions: 245, roi: 2.1, status: 'paused' },
  { name: 'Novos Produtos', impressions: 18500, clicks: 980, conversions: 128, roi: 1.8, status: 'active' },
]

const chartConfig = {
  impressions: {
    label: 'Impressões',
    color: 'var(--chart-3)',
  },
  clicks: {
    label: 'Cliques',
    color: 'var(--primary)',
  },
}

export default function MarketingPage() {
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

  const filteredImpressions = useMemo(
    () =>
      impressionsData.map((item) => ({
        ...item,
        impressions: scaleNumber(item.impressions, filterFactor),
        clicks: scaleNumber(item.clicks, filterFactor),
      })),
    [filterFactor],
  )

  const filteredCampaigns = useMemo(
    () =>
      campaigns.map((campaign) => ({
        ...campaign,
        impressions: scaleNumber(campaign.impressions, filterFactor),
        clicks: scaleNumber(campaign.clicks, filterFactor),
        conversions: scaleNumber(campaign.conversions, filterFactor),
        roi: scaleDecimal(campaign.roi, filterFactor),
      })),
    [filterFactor],
  )

  return (
    <>
      <PageHeader
        title="Marketing"
        description="Performance de campanhas e métricas de aquisição"
        breadcrumbs={[
          { label: 'Growth Delivery Hub', href: '/dashboard' },
          { label: 'Análises', href: '/analises' },
          { label: 'Marketing' },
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
              title="Impressões"
              value={scaleNumber(125000, filterFactor)}
              change={22}
              trend="up"
              icon={Eye}
              format="number"
              isLoading={isLoading}
            />
            <MetricCard
              title="Cliques"
              value={scaleNumber(8500, filterFactor)}
              change={18}
              trend="up"
              icon={MousePointer}
              format="number"
              isLoading={isLoading}
            />
            <MetricCard
              title="CTR"
              value={scaleDecimal(6.8, filterFactor)}
              change={0.3}
              trend="down"
              icon={Target}
              format="percentage"
              isLoading={isLoading}
            />
            <MetricCard
              title="Custo por Aquisição"
              value={scaleDecimal(12.5, filterFactor, 2)}
              change={8}
              trend="up"
              icon={DollarSign}
              format="currency"
              isLoading={isLoading}
            />
          </section>

          {/* Chart */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Impressões e Cliques</CardTitle>
              <CardDescription>Performance diária de marketing</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-72 w-full">
                <AreaChart data={filteredImpressions}>
                  <defs>
                    <linearGradient id="fillImpressions" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-3)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--chart-3)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="fillClicks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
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
                    tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="impressions"
                    stroke="var(--chart-3)"
                    fill="url(#fillImpressions)"
                    strokeWidth={2}
                    name="Impressões"
                  />
                  <Area
                    type="monotone"
                    dataKey="clicks"
                    stroke="var(--primary)"
                    fill="url(#fillClicks)"
                    strokeWidth={2}
                    name="Cliques"
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Campaigns Table */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Campanhas Ativas</CardTitle>
              <CardDescription>Performance das campanhas de marketing</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead className="text-muted-foreground">Campanha</TableHead>
                    <TableHead className="text-muted-foreground text-right">Impressões</TableHead>
                    <TableHead className="text-muted-foreground text-right">Cliques</TableHead>
                    <TableHead className="text-muted-foreground text-right">Conversões</TableHead>
                    <TableHead className="text-muted-foreground text-right">ROI</TableHead>
                    <TableHead className="text-muted-foreground text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCampaigns.map((campaign) => (
                    <TableRow key={campaign.name} className="border-border">
                      <TableCell className="font-medium">{campaign.name}</TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat('pt-BR').format(campaign.impressions)}
                      </TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat('pt-BR').format(campaign.clicks)}
                      </TableCell>
                      <TableCell className="text-right">{campaign.conversions}</TableCell>
                      <TableCell className="text-right">
                        <span className={campaign.roi >= 2.5 ? 'text-success' : 'text-warning'}>
                          {campaign.roi.toFixed(1)}x
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge
                          variant={campaign.status === 'active' ? 'default' : 'secondary'}
                          className={campaign.status === 'active' ? 'bg-success/10 text-success' : ''}
                        >
                          {campaign.status === 'active' ? 'Ativa' : 'Pausada'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  )
}
