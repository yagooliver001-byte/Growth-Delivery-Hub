'use client'

import { useState, useEffect, useMemo } from 'react'
import { Trophy, TrendingUp, TrendingDown, Minus, Star, DollarSign } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { stores } from '@/lib/mock-data'
import { getFilterFactor, scaleDecimal, scaleNumber } from '@/lib/analytics-filters'
import type { PeriodSelection } from '@/components/advanced-period-filter'

const storeRanking = [
  { position: 1, change: 0, name: 'Pizzaria do Bairro', revenue: 52300, orders: 892, rating: 4.8, score: 95 },
  { position: 2, change: 1, name: 'Sabor da Terra - Centro', revenue: 45200, orders: 756, rating: 4.6, score: 88 },
  { position: 3, change: -1, name: 'Burger House', revenue: 38900, orders: 678, rating: 4.5, score: 82 },
  { position: 4, change: 2, name: 'Sabor da Terra - Shopping', revenue: 35100, orders: 612, rating: 4.7, score: 79 },
  { position: 5, change: 0, name: 'Sushi Express', revenue: 28500, orders: 423, rating: 4.4, score: 72 },
]

const productRanking = [
  { position: 1, name: 'Pizza Margherita', store: 'Pizzaria do Bairro', sales: 456, revenue: 20934 },
  { position: 2, name: 'Combo Família', store: 'Sabor da Terra', sales: 312, revenue: 28058 },
  { position: 3, name: 'Hambúrguer Clássico', store: 'Burger House', sales: 534, revenue: 17569 },
  { position: 4, name: 'Temaki Salmão', store: 'Sushi Express', sales: 287, revenue: 12054 },
  { position: 5, name: 'Salada Caesar', store: 'Sabor da Terra', sales: 198, revenue: 5724 },
]

const memberRanking = [
  { position: 1, name: 'Maria Santos', clients: 8, revenue: 125000, retention: 92 },
  { position: 2, name: 'Pedro Oliveira', clients: 6, revenue: 98500, retention: 88 },
  { position: 3, name: 'Ana Costa', clients: 5, revenue: 76200, retention: 85 },
]

const getPositionIcon = (position: number) => {
  if (position === 1) return <Trophy className="h-5 w-5 text-warning" />
  if (position === 2) return <span className="text-muted-foreground font-bold">2</span>
  if (position === 3) return <span className="text-muted-foreground font-bold">3</span>
  return <span className="text-muted-foreground">{position}</span>
}

const getChangeIcon = (change: number) => {
  if (change > 0) return <TrendingUp className="h-4 w-4 text-success" />
  if (change < 0) return <TrendingDown className="h-4 w-4 text-destructive" />
  return <Minus className="h-4 w-4 text-muted-foreground" />
}

export default function RankingPage() {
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

  const selectedStoreNames = useMemo(() => {
    const selected = stores.filter((store) => selectedStoreIds.includes(store.id)).map((store) => store.name)
    return selected
  }, [selectedStoreIds])

  const filteredStoreRanking = useMemo(
    () =>
      storeRanking
        .filter((item) =>
          selectedStoreNames.length === 0
            ? false
            : selectedStoreNames.some((name) => name.includes(item.name) || item.name.includes(name)),
        )
        .map((item, index) => ({
          ...item,
          position: index + 1,
          revenue: scaleNumber(item.revenue, filterFactor),
          orders: scaleNumber(item.orders, filterFactor),
          score: Math.min(100, scaleNumber(item.score, filterFactor)),
        })),
    [selectedStoreNames, filterFactor],
  )

  const filteredProductRanking = useMemo(
    () =>
      productRanking.map((item, index) => ({
        ...item,
        position: index + 1,
        sales: scaleNumber(item.sales, filterFactor),
        revenue: scaleNumber(item.revenue, filterFactor),
      })),
    [filterFactor],
  )

  const filteredMemberRanking = useMemo(
    () =>
      memberRanking.map((item, index) => ({
        ...item,
        position: index + 1,
        revenue: scaleNumber(item.revenue, filterFactor),
        retention: Math.min(100, scaleNumber(item.retention, filterFactor)),
      })),
    [filterFactor],
  )

  return (
    <>
      <PageHeader
        title="Ranking"
        description="Classificação de lojas, produtos e equipe"
        breadcrumbs={[
          { label: 'Growth Delivery Hub', href: '/dashboard' },
          { label: 'Análises', href: '/analises' },
          { label: 'Ranking' },
        ]}
        showPeriodFilter
        onPeriodChange={setPeriodSelection}
        showStoreFilter
        stores={stores}
        selectedStoreIds={selectedStoreIds}
        onStoreChange={setSelectedStoreIds}
      />

      <main className="flex-1 p-6">
        <Tabs defaultValue="stores" className="flex flex-col gap-6">
          <TabsList className="w-fit">
            <TabsTrigger value="stores">Lojas</TabsTrigger>
            <TabsTrigger value="products">Produtos</TabsTrigger>
            <TabsTrigger value="team">Equipe</TabsTrigger>
          </TabsList>

          <TabsContent value="stores" className="mt-0">
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Ranking de Lojas</CardTitle>
                <CardDescription>Classificação por desempenho geral</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead className="text-muted-foreground w-16">#</TableHead>
                      <TableHead className="text-muted-foreground">Loja</TableHead>
                      <TableHead className="text-muted-foreground text-right">Faturamento</TableHead>
                      <TableHead className="text-muted-foreground text-right">Pedidos</TableHead>
                      <TableHead className="text-muted-foreground text-right">Avaliação</TableHead>
                      <TableHead className="text-muted-foreground text-right">Score</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStoreRanking.map((store) => (
                      <TableRow key={store.name} className="border-border">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-6 flex justify-center">
                              {getPositionIcon(store.position)}
                            </div>
                            {getChangeIcon(store.change)}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{store.name}</TableCell>
                        <TableCell className="text-right">
                          {new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL',
                            minimumFractionDigits: 0,
                          }).format(store.revenue)}
                        </TableCell>
                        <TableCell className="text-right">{store.orders}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Star className="h-4 w-4 text-warning fill-warning" />
                            {store.rating}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge
                            variant="outline"
                            className={cn(
                              store.score >= 90 ? 'border-success text-success' :
                              store.score >= 80 ? 'border-primary text-primary' :
                              'border-muted-foreground text-muted-foreground'
                            )}
                          >
                            {store.score}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="products" className="mt-0">
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Ranking de Produtos</CardTitle>
                <CardDescription>Produtos mais vendidos no período</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead className="text-muted-foreground w-16">#</TableHead>
                      <TableHead className="text-muted-foreground">Produto</TableHead>
                      <TableHead className="text-muted-foreground">Loja</TableHead>
                      <TableHead className="text-muted-foreground text-right">Vendas</TableHead>
                      <TableHead className="text-muted-foreground text-right">Receita</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProductRanking.map((product) => (
                      <TableRow key={product.name} className="border-border">
                        <TableCell>
                          <div className="w-6 flex justify-center">
                            {getPositionIcon(product.position)}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell className="text-muted-foreground">{product.store}</TableCell>
                        <TableCell className="text-right">{product.sales}</TableCell>
                        <TableCell className="text-right">
                          {new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL',
                            minimumFractionDigits: 0,
                          }).format(product.revenue)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="team" className="mt-0">
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Ranking da Equipe</CardTitle>
                <CardDescription>Performance dos membros da equipe</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {filteredMemberRanking.map((member) => (
                    <div
                      key={member.name}
                      className={cn(
                        'flex flex-col items-center gap-4 p-6 rounded-lg border border-border',
                        member.position === 1 && 'bg-warning/5 border-warning/30'
                      )}
                    >
                      <div className="relative">
                        <Avatar className="h-16 w-16">
                          <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                            {member.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        {member.position === 1 && (
                          <div className="absolute -top-2 -right-2">
                            <Trophy className="h-6 w-6 text-warning" />
                          </div>
                        )}
                      </div>
                      <div className="text-center">
                        <p className="font-medium text-foreground">{member.name}</p>
                        <p className="text-sm text-muted-foreground">{member.clients} clientes</p>
                      </div>
                      <div className="flex flex-col gap-2 w-full">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Receita</span>
                          <span className="font-medium">
                            {new Intl.NumberFormat('pt-BR', {
                              style: 'currency',
                              currency: 'BRL',
                              minimumFractionDigits: 0,
                            }).format(member.revenue)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Retenção</span>
                          <span className="font-medium text-success">{member.retention}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </>
  )
}
