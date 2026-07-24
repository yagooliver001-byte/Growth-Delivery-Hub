'use client'

import { useState, useEffect } from 'react'
import { Plus, Target, TrendingUp, Lightbulb, Rocket, CheckCircle2, Clock, FileText } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { strategies } from '@/lib/mock-data'
import type { Strategy } from '@/lib/types'

const impactConfig = {
  high: { label: 'Alto Impacto', color: 'bg-success/10 text-success border-success/20', icon: TrendingUp },
  medium: { label: 'Médio Impacto', color: 'bg-warning/10 text-warning border-warning/20', icon: Target },
  low: { label: 'Baixo Impacto', color: 'bg-muted text-muted-foreground', icon: Lightbulb },
}

const statusConfig = {
  draft: { label: 'Rascunho', color: 'text-muted-foreground', progress: 0 },
  active: { label: 'Em Execução', color: 'text-info', progress: 50 },
  completed: { label: 'Concluída', color: 'text-success', progress: 100 },
}

const strategyTemplates = [
  {
    title: 'Aumento de Ticket Médio',
    objective: 'Aumentar ticket médio em X% nos próximos 30 dias',
    description: 'Implementar estratégias de upsell e cross-sell para aumentar o valor médio dos pedidos.',
    impact: 'high' as const,
  },
  {
    title: 'Redução de Tempo de Entrega',
    objective: 'Reduzir tempo médio de entrega para menos de X minutos',
    description: 'Otimizar processos de preparação e logística de entrega.',
    impact: 'high' as const,
  },
  {
    title: 'Aumento da Taxa de Conversão',
    objective: 'Aumentar conversão do funil em X%',
    description: 'Melhorar a jornada do cliente para reduzir abandonos.',
    impact: 'high' as const,
  },
  {
    title: 'Fidelização de Clientes',
    objective: 'Aumentar taxa de recompra em X%',
    description: 'Criar programa de benefícios para clientes frequentes.',
    impact: 'medium' as const,
  },
]

export default function EstrategiasPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [strategyList, setStrategyList] = useState(strategies)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<typeof strategyTemplates[0] | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  const activeStrategies = strategyList.filter(s => s.status === 'active')
  const completedStrategies = strategyList.filter(s => s.status === 'completed')
  const draftStrategies = strategyList.filter(s => s.status === 'draft')

  const updateStrategyStatus = (id: string, status: Strategy['status']) => {
    setStrategyList(prev => prev.map(s => s.id === id ? { ...s, status } : s))
  }

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Estratégias"
        description="Planeje e execute estratégias para melhorar resultados"
        breadcrumbs={[
          { label: 'Growth Delivery Hub', href: '/dashboard' },
          { label: 'Execução', href: '/execucao' },
          { label: 'Estratégias' },
        ]}
        actions={
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nova Estratégia
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Nova Estratégia</DialogTitle>
                <DialogDescription>
                  Escolha um template ou crie uma estratégia personalizada
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-6 py-4">
                {/* Templates */}
                <div className="flex flex-col gap-2">
                  <Label>Templates Sugeridos</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {strategyTemplates.map((template, index) => {
                      const impact = impactConfig[template.impact]
                      const ImpactIcon = impact.icon
                      
                      return (
                        <button
                          key={index}
                          onClick={() => setSelectedTemplate(template)}
                          className={cn(
                            'flex flex-col items-start gap-2 p-3 rounded-lg border border-border text-left transition-colors',
                            'hover:border-primary hover:bg-primary/5',
                            selectedTemplate === template && 'border-primary bg-primary/5'
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <ImpactIcon className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">{template.title}</span>
                          </div>
                          <Badge variant="outline" className={impact.color}>
                            {impact.label}
                          </Badge>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Form */}
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="title">Título</Label>
                    <Input
                      id="title"
                      placeholder="Nome da estratégia"
                      defaultValue={selectedTemplate?.title || ''}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="objective">Objetivo</Label>
                    <Input
                      id="objective"
                      placeholder="Ex: Aumentar faturamento em 20%"
                      defaultValue={selectedTemplate?.objective || ''}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label>Impacto Esperado</Label>
                      <Select defaultValue={selectedTemplate?.impact || 'medium'}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high">Alto</SelectItem>
                          <SelectItem value="medium">Médio</SelectItem>
                          <SelectItem value="low">Baixo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label>Status Inicial</Label>
                      <Select defaultValue="draft">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Rascunho</SelectItem>
                          <SelectItem value="active">Em Execução</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="description">Descrição</Label>
                    <Textarea
                      id="description"
                      placeholder="Descreva a estratégia em detalhes..."
                      defaultValue={selectedTemplate?.description || ''}
                      rows={4}
                    />
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={() => setIsDialogOpen(false)}>
                  Criar Estratégia
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <main className="flex-1 p-6">
        <div className="flex flex-col gap-6">
          {/* Summary */}
          <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border-border bg-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Rocket className="h-5 w-5 text-info" />
                  <div>
                    <p className="text-sm text-muted-foreground">Em Execução</p>
                    <p className="text-2xl font-semibold">{activeStrategies.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border bg-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                  <div>
                    <p className="text-sm text-muted-foreground">Concluídas</p>
                    <p className="text-2xl font-semibold">{completedStrategies.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border bg-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Rascunhos</p>
                    <p className="text-2xl font-semibold">{draftStrategies.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border bg-card">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Impacto Estimado</p>
                <p className="text-2xl font-semibold text-success">+R$ 45.000</p>
                <p className="text-xs text-muted-foreground">receita adicional</p>
              </CardContent>
            </Card>
          </section>

          {/* Strategies Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {strategyList.map((strategy) => {
              const impact = impactConfig[strategy.impact]
              const status = statusConfig[strategy.status]
              const ImpactIcon = impact.icon

              return (
                <Card key={strategy.id} className="border-border bg-card">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          'p-2 rounded-lg',
                          strategy.impact === 'high' ? 'bg-success/10' : 'bg-muted'
                        )}>
                          <ImpactIcon className={cn(
                            'h-4 w-4',
                            strategy.impact === 'high' ? 'text-success' : 'text-muted-foreground'
                          )} />
                        </div>
                        <div>
                          <CardTitle className="text-base">{strategy.title}</CardTitle>
                          <Badge variant="outline" className={cn('mt-1', impact.color)}>
                            {impact.label}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4">
                    <div>
                      <p className="text-sm font-medium text-foreground mb-1">Objetivo</p>
                      <p className="text-sm text-muted-foreground">{strategy.objective}</p>
                    </div>

                    <p className="text-sm text-muted-foreground">
                      {strategy.description}
                    </p>

                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className={status.color}>{status.label}</span>
                        <span className="text-muted-foreground">{status.progress}%</span>
                      </div>
                      <Progress value={status.progress} className="h-2" />
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      {strategy.status === 'draft' && (
                        <Button
                          size="sm"
                          onClick={() => updateStrategyStatus(strategy.id, 'active')}
                        >
                          Iniciar
                        </Button>
                      )}
                      {strategy.status === 'active' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateStrategyStatus(strategy.id, 'draft')}
                          >
                            Pausar
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => updateStrategyStatus(strategy.id, 'completed')}
                          >
                            Concluir
                          </Button>
                        </>
                      )}
                      {strategy.status === 'completed' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateStrategyStatus(strategy.id, 'active')}
                        >
                          Reabrir
                        </Button>
                      )}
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
