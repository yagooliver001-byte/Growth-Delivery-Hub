'use client'

import { useState, useEffect } from 'react'
import { Lightbulb, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2, ArrowRight, Sparkles, Target, DollarSign, ShoppingCart } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { insights } from '@/lib/mock-data'

const allInsights = [
  {
    id: '1',
    title: 'Queda na conversão da sacola',
    description: 'A taxa de conversão do carrinho caiu 12% na última semana, representando uma perda potencial de R$ 8.500.',
    type: 'conversion',
    impact: 'high',
    suggestion: 'Revisar tempo de entrega estimado e adicionar frete grátis para pedidos acima de R$50.',
    metrics: { before: '18.2%', after: '16.0%', potential: 'R$ 8.500/semana' },
    icon: ShoppingCart,
  },
  {
    id: '2',
    title: 'Oportunidade de aumento de ticket',
    description: '72% dos pedidos não incluem sobremesa. Há uma oportunidade clara de upsell.',
    type: 'revenue',
    impact: 'high',
    suggestion: 'Criar popup de sugestão de sobremesa antes do checkout com desconto de 10%.',
    metrics: { current: '28%', target: '45%', potential: 'R$ 12.000/mês' },
    icon: DollarSign,
  },
  {
    id: '3',
    title: 'Horário de pico subutilizado',
    description: 'Terça-feira entre 19h-21h tem 40% menos pedidos que outros dias da semana.',
    type: 'operation',
    impact: 'medium',
    suggestion: 'Criar promoção específica para terça-feira à noite (ex: combo com 15% de desconto).',
    metrics: { current: '245 pedidos', benchmark: '408 pedidos', potential: 'R$ 9.700/mês' },
    icon: Target,
  },
  {
    id: '4',
    title: 'Produtos com baixo desempenho',
    description: '8 produtos têm menos de 10 vendas nos últimos 30 dias e ocupam espaço no cardápio.',
    type: 'operation',
    impact: 'low',
    suggestion: 'Considerar remover ou reformular estes produtos para simplificar o cardápio.',
    metrics: { products: '8', totalSales: '52', avgPrice: 'R$ 24,50' },
    icon: AlertTriangle,
  },
  {
    id: '5',
    title: 'Clientes em risco de churn',
    description: '156 clientes não fizeram pedidos nos últimos 45 dias, mas eram ativos anteriormente.',
    type: 'marketing',
    impact: 'high',
    suggestion: 'Enviar cupom de reativação de 20% para estes clientes via push notification.',
    metrics: { atRisk: '156', ltv: 'R$ 245', potential: 'R$ 38.220' },
    icon: TrendingDown,
  },
  {
    id: '6',
    title: 'Combo mais vendido sem divulgação',
    description: 'O Combo Família tem a maior margem e conversão, mas não está em destaque no cardápio.',
    type: 'revenue',
    impact: 'medium',
    suggestion: 'Mover o Combo Família para o topo do cardápio e criar banner destacado.',
    metrics: { margin: '42%', conversion: '28%', potential: 'R$ 6.800/mês' },
    icon: TrendingUp,
  },
]

const impactConfig = {
  high: { label: 'Alto Impacto', color: 'bg-destructive/10 text-destructive border-destructive/20' },
  medium: { label: 'Médio Impacto', color: 'bg-warning/10 text-warning border-warning/20' },
  low: { label: 'Baixo Impacto', color: 'bg-muted text-muted-foreground border-muted' },
}

const typeConfig = {
  conversion: { label: 'Conversão', color: 'text-primary' },
  revenue: { label: 'Receita', color: 'text-success' },
  operation: { label: 'Operação', color: 'text-info' },
  marketing: { label: 'Marketing', color: 'text-warning' },
}

export default function InsightsPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  const filteredInsights = filter === 'all' 
    ? allInsights 
    : allInsights.filter(i => i.type === filter)

  const highImpactCount = allInsights.filter(i => i.impact === 'high').length

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Insights Inteligentes"
        description="Sugestões automáticas baseadas em análise de dados"
        breadcrumbs={[
          { label: 'Growth Delivery Hub', href: '/dashboard' },
          { label: 'Inteligência', href: '/inteligencia' },
          { label: 'Insights' },
        ]}
      />

      <main className="flex-1 p-6">
        <div className="flex flex-col gap-6">
          {/* Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border-border bg-card col-span-1 md:col-span-2">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-primary/10">
                    <Sparkles className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Insights Disponíveis</p>
                    <p className="text-3xl font-semibold">{allInsights.length}</p>
                    <p className="text-sm text-destructive font-medium">
                      {highImpactCount} de alto impacto
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardContent className="p-6">
                <p className="text-sm text-muted-foreground">Potencial Total</p>
                <p className="text-2xl font-semibold mt-1">R$ 85.020</p>
                <p className="text-xs text-muted-foreground">receita adicional/mês</p>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardContent className="p-6">
                <p className="text-sm text-muted-foreground">Ações Sugeridas</p>
                <p className="text-2xl font-semibold mt-1">12</p>
                <p className="text-xs text-muted-foreground">para implementar</p>
              </CardContent>
            </Card>
          </div>

          {/* Filter Tabs */}
          <Tabs value={filter} onValueChange={setFilter} className="w-full">
            <TabsList>
              <TabsTrigger value="all">Todos ({allInsights.length})</TabsTrigger>
              <TabsTrigger value="conversion">Conversão</TabsTrigger>
              <TabsTrigger value="revenue">Receita</TabsTrigger>
              <TabsTrigger value="operation">Operação</TabsTrigger>
              <TabsTrigger value="marketing">Marketing</TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Insights Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredInsights.map((insight) => {
              const Icon = insight.icon
              const impact = impactConfig[insight.impact as keyof typeof impactConfig]
              const type = typeConfig[insight.type as keyof typeof typeConfig]

              return (
                <Card key={insight.id} className="border-border bg-card">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          'p-2 rounded-lg',
                          insight.impact === 'high' ? 'bg-destructive/10' : 'bg-muted'
                        )}>
                          <Icon className={cn(
                            'h-5 w-5',
                            insight.impact === 'high' ? 'text-destructive' : 'text-muted-foreground'
                          )} />
                        </div>
                        <div>
                          <CardTitle className="text-base">{insight.title}</CardTitle>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className={impact.color}>
                              {impact.label}
                            </Badge>
                            <span className={cn('text-xs font-medium', type.color)}>
                              {type.label}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4">
                    <p className="text-sm text-muted-foreground">
                      {insight.description}
                    </p>

                    {/* Metrics */}
                    <div className="flex flex-wrap gap-3">
                      {Object.entries(insight.metrics).map(([key, value]) => (
                        <div key={key} className="px-3 py-1.5 rounded-md bg-muted">
                          <span className="text-xs text-muted-foreground capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}:
                          </span>{' '}
                          <span className="text-sm font-medium">{value}</span>
                        </div>
                      ))}
                    </div>

                    {/* Suggestion */}
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                      <div className="flex items-start gap-2">
                        <Lightbulb className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <p className="text-sm text-muted-foreground">
                          <span className="font-medium text-primary">Sugestão: </span>
                          {insight.suggestion}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <Button variant="ghost" size="sm" className="text-muted-foreground">
                        Ignorar
                      </Button>
                      <Button size="sm">
                        Implementar
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
