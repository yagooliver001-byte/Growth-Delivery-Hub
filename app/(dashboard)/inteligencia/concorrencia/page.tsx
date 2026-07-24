'use client'

import { useState, useEffect } from 'react'
import { Store, DollarSign, Star, TrendingUp, TrendingDown, Eye } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Bar, BarChart, XAxis, YAxis, Pie, PieChart, Cell } from 'recharts'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { competitors } from '@/lib/mock-data'

const priceRangeDistribution = [
  { range: 'Econômico (até R$30)', count: 12, percentage: 24, color: 'var(--chart-2)' },
  { range: 'Médio (R$30-60)', count: 25, percentage: 50, color: 'var(--primary)' },
  { range: 'Premium (acima R$60)', count: 13, percentage: 26, color: 'var(--chart-4)' },
]

const nicheData = [
  { niche: 'Pizzarias', competitors: 15, avgTicket: 52.0, yourTicket: 56.0 },
  { niche: 'Hamburguerias', competitors: 22, avgTicket: 38.5, yourTicket: 42.0 },
  { niche: 'Comida Brasileira', competitors: 18, avgTicket: 48.0, yourTicket: 52.0 },
  { niche: 'Japonesa', competitors: 8, avgTicket: 65.0, yourTicket: 62.0 },
  { niche: 'Saudável', competitors: 6, avgTicket: 42.0, yourTicket: 45.0 },
]

const competitorDetails = [
  {
    name: 'Pizza Express',
    niche: 'Pizzarias',
    avgTicket: 48.0,
    rating: 4.5,
    deliveryTime: 35,
    priceRange: 'medium' as const,
    strengths: ['Entrega rápida', 'Preços competitivos'],
    weaknesses: ['Cardápio limitado', 'Poucas promoções'],
  },
  {
    name: 'Burger King Delivery',
    niche: 'Hamburguerias',
    avgTicket: 42.0,
    rating: 4.2,
    deliveryTime: 40,
    priceRange: 'medium' as const,
    strengths: ['Marca conhecida', 'Combos atrativos'],
    weaknesses: ['Tempo de entrega', 'Embalagem'],
  },
  {
    name: 'Restaurante Premium',
    niche: 'Comida Brasileira',
    avgTicket: 85.0,
    rating: 4.8,
    deliveryTime: 45,
    priceRange: 'high' as const,
    strengths: ['Qualidade premium', 'Apresentação'],
    weaknesses: ['Preço elevado', 'Tempo de preparo'],
  },
]

const chartConfig = {
  avgTicket: { label: 'Média do Mercado', color: 'var(--muted)' },
  yourTicket: { label: 'Seu Ticket', color: 'var(--primary)' },
}

export default function ConcorrenciaPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [selectedNiche, setSelectedNiche] = useState('all')

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Concorrência"
        description="Análise do mercado e posicionamento competitivo"
        breadcrumbs={[
          { label: 'Growth Delivery Hub', href: '/dashboard' },
          { label: 'Inteligência', href: '/inteligencia' },
          { label: 'Concorrência' },
        ]}
        actions={
          <Select value={selectedNiche} onValueChange={setSelectedNiche}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filtrar por nicho" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os nichos</SelectItem>
              <SelectItem value="pizzarias">Pizzarias</SelectItem>
              <SelectItem value="hamburguerias">Hamburguerias</SelectItem>
              <SelectItem value="brasileira">Comida Brasileira</SelectItem>
              <SelectItem value="japonesa">Japonesa</SelectItem>
            </SelectContent>
          </Select>
        }
      />

      <main className="flex-1 p-6">
        <div className="flex flex-col gap-6">
          {/* Overview Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-border bg-card">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Concorrentes Mapeados</p>
                    <p className="text-3xl font-semibold mt-1">69</p>
                    <p className="text-xs text-muted-foreground mt-1">em 5 nichos</p>
                  </div>
                  <div className="p-3 rounded-lg bg-primary/10">
                    <Store className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Ticket Médio do Mercado</p>
                    <p className="text-3xl font-semibold mt-1">R$ 49,10</p>
                    <div className="flex items-center gap-1 mt-1">
                      <TrendingUp className="h-4 w-4 text-success" />
                      <span className="text-xs text-success">Você está 20% acima</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-primary/10">
                    <DollarSign className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Avaliação Média</p>
                    <p className="text-3xl font-semibold mt-1">4.3</p>
                    <div className="flex items-center gap-1 mt-1">
                      <TrendingUp className="h-4 w-4 text-success" />
                      <span className="text-xs text-success">Você: 4.6</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-primary/10">
                    <Star className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Price Distribution & Niche Comparison */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Price Range Distribution */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Distribuição por Faixa de Preço</CardTitle>
                <CardDescription>Posicionamento de preço dos concorrentes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-4">
                  {priceRangeDistribution.map((item) => (
                    <div key={item.range} className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{item.range}</span>
                        <span className="font-medium">{item.count} concorrentes</span>
                      </div>
                      <Progress 
                        value={item.percentage} 
                        className="h-3"
                        style={{ '--progress-background': item.color } as React.CSSProperties}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/20">
                  <p className="text-sm">
                    <span className="font-medium text-primary">Seu posicionamento: </span>
                    <span className="text-muted-foreground">Faixa Média-Premium (ticket médio R$ 59,60)</span>
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Ticket by Niche */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Ticket Médio por Nicho</CardTitle>
                <CardDescription>Comparativo do seu ticket vs mercado</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-64 w-full">
                  <BarChart data={nicheData} layout="vertical">
                    <XAxis
                      type="number"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                      tickFormatter={(value) => `R$${value}`}
                    />
                    <YAxis
                      type="category"
                      dataKey="niche"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                      width={100}
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value) => `R$ ${Number(value).toFixed(2)}`}
                        />
                      }
                    />
                    <Bar dataKey="avgTicket" fill="var(--muted)" radius={4} name="Média do Mercado" />
                    <Bar dataKey="yourTicket" fill="var(--primary)" radius={4} name="Seu Ticket" />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </section>

          {/* Competitor Details */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Análise Detalhada de Concorrentes</CardTitle>
              <CardDescription>Pontos fortes e fracos dos principais competidores</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {competitorDetails.map((competitor) => (
                  <div
                    key={competitor.name}
                    className="flex flex-col gap-4 p-4 rounded-lg border border-border"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">{competitor.name}</p>
                        <p className="text-sm text-muted-foreground">{competitor.niche}</p>
                      </div>
                      <Badge variant="outline">
                        {competitor.priceRange === 'low' ? 'Econômico' :
                         competitor.priceRange === 'medium' ? 'Médio' : 'Premium'}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <p className="text-lg font-semibold">R$ {competitor.avgTicket.toFixed(0)}</p>
                        <p className="text-xs text-muted-foreground">Ticket</p>
                      </div>
                      <div>
                        <p className="text-lg font-semibold flex items-center justify-center gap-1">
                          <Star className="h-4 w-4 text-warning fill-warning" />
                          {competitor.rating}
                        </p>
                        <p className="text-xs text-muted-foreground">Avaliação</p>
                      </div>
                      <div>
                        <p className="text-lg font-semibold">{competitor.deliveryTime}min</p>
                        <p className="text-xs text-muted-foreground">Entrega</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="p-2 rounded bg-success/10">
                        <p className="text-xs font-medium text-success mb-1">Pontos Fortes</p>
                        <ul className="text-xs text-muted-foreground">
                          {competitor.strengths.map((s, i) => (
                            <li key={i}>• {s}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-2 rounded bg-destructive/10">
                        <p className="text-xs font-medium text-destructive mb-1">Pontos Fracos</p>
                        <ul className="text-xs text-muted-foreground">
                          {competitor.weaknesses.map((w, i) => (
                            <li key={i}>• {w}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
