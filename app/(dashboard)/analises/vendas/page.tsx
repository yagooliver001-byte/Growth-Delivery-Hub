'use client'

import { useState, useEffect, useMemo } from 'react'
import { DollarSign, TrendingUp, ShoppingCart, Percent } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { MetricCard } from '@/components/metric-card'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Bar, BarChart, XAxis, YAxis, Line, LineChart, ComposedChart, Area } from 'recharts'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { stores } from '@/lib/mock-data'
import { getFilterFactor, scaleDecimal, scaleNumber } from '@/lib/analytics-filters'
import type { PeriodSelection } from '@/components/advanced-period-filter'

const salesByDay = [
  { day: 'Seg', current: 32500, previous: 28900 },
  { day: 'Ter', current: 28900, previous: 31200 },
  { day: 'Qua', current: 35200, previous: 33100 },
  { day: 'Qui', current: 42100, previous: 38500 },
  { day: 'Sex', current: 48700, previous: 45200 },
  { day: 'Sáb', current: 52300, previous: 48900 },
  { day: 'Dom', current: 47750, previous: 44100 },
]

const topProducts = [
  { name: 'Pizza Margherita', sales: 342, revenue: 15700, growth: 12.5 },
  { name: 'Combo Família', sales: 256, revenue: 23000, growth: 18.2 },
  { name: 'Hambúrguer Clássico', sales: 428, revenue: 14080, growth: -3.4 },
  { name: 'Refrigerante 2L', sales: 892, revenue: 11510, growth: 5.8 },
  { name: 'Salada Caesar', sales: 156, revenue: 4508, growth: 22.1 },
]

const chartConfig = {
  current: {
    label: 'Período Atual',
    color: 'var(--primary)',
  },
  previous: {
    label: 'Período Anterior',
    color: 'var(--muted-foreground)',
  },
}

export default function VendasPage() {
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

  const filteredSalesByDay = useMemo(
    () =>
      salesByDay.map((item) => ({
        ...item,
        current: scaleNumber(item.current, filterFactor),
        previous: scaleNumber(item.previous, filterFactor),
      })),
    [filterFactor],
  )

  const filteredTopProducts = useMemo(
    () =>
      topProducts.map((product) => ({
        ...product,
        sales: scaleNumber(product.sales, filterFactor),
        revenue: scaleNumber(product.revenue, filterFactor),
        growth: scaleDecimal(product.growth, filterFactor),
      })),
    [filterFactor],
  )

  return (
    <>
      <PageHeader
        title="Vendas"
        description="Análise detalhada de vendas e faturamento"
        breadcrumbs={[
          { label: 'Growth Delivery Hub', href: '/dashboard' },
          { label: 'Análises', href: '/analises' },
          { label: 'Vendas' },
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
              title="Faturamento Total"
              value={scaleNumber(287450, filterFactor)}
              change={12.5}
              trend="up"
              icon={DollarSign}
              format="currency"
              isLoading={isLoading}
            />
            <MetricCard
              title="Ticket Médio"
              value={scaleDecimal(59.6, filterFactor)}
              change={2.1}
              trend="down"
              icon={TrendingUp}
              format="currency"
              isLoading={isLoading}
            />
            <MetricCard
              title="Total de Pedidos"
              value={scaleNumber(4823, filterFactor)}
              change={8.2}
              trend="up"
              icon={ShoppingCart}
              format="number"
              isLoading={isLoading}
            />
            <MetricCard
              title="Margem Média"
              value={scaleDecimal(32.5, filterFactor)}
              change={1.8}
              trend="up"
              icon={Percent}
              format="percentage"
              isLoading={isLoading}
            />
          </section>

          {/* Chart */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Comparativo de Vendas</CardTitle>
              <CardDescription>Vendas do período atual vs período anterior</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-72 w-full">
                <ComposedChart data={filteredSalesByDay}>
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
                  <Bar
                    dataKey="previous"
                    fill="var(--muted)"
                    radius={[4, 4, 0, 0]}
                    name="Anterior"
                  />
                  <Bar
                    dataKey="current"
                    fill="var(--primary)"
                    radius={[4, 4, 0, 0]}
                    name="Atual"
                  />
                </ComposedChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Top Products Table */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Produtos Mais Vendidos</CardTitle>
              <CardDescription>Ranking de produtos por receita no período</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead className="text-muted-foreground">Produto</TableHead>
                    <TableHead className="text-muted-foreground text-right">Vendas</TableHead>
                    <TableHead className="text-muted-foreground text-right">Receita</TableHead>
                    <TableHead className="text-muted-foreground text-right">Crescimento</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTopProducts.map((product, index) => (
                    <TableRow key={product.name} className="border-border">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <span className="text-muted-foreground text-sm">{index + 1}</span>
                          {product.name}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{product.sales}</TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        }).format(product.revenue)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge
                          variant={product.growth >= 0 ? 'default' : 'destructive'}
                          className={product.growth >= 0 ? 'bg-success/10 text-success hover:bg-success/20' : ''}
                        >
                          {product.growth >= 0 ? '+' : ''}{product.growth}%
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
