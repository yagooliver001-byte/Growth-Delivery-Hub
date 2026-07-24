"use client"

import { useState } from "react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Flag, 
  Search,
  BarChart3,
  Brain,
  Zap,
  Users,
  Store,
  Settings,
  Plus,
  Sparkles
} from "lucide-react"

interface FeatureFlag {
  id: string
  nome: string
  descricao: string
  chave: string
  icon: React.ElementType
  ativo: boolean
  planos: ("starter" | "professional" | "enterprise")[]
  organizacoesAtivas: number
}

const initialFeatures: FeatureFlag[] = [
  { id: "1", nome: "Dashboard Avançado", descricao: "Métricas e KPIs avançados no dashboard", chave: "dashboard_advanced", icon: BarChart3, ativo: true, planos: ["professional", "enterprise"], organizacoesAtivas: 12 },
  { id: "2", nome: "Insights Inteligentes", descricao: "Sugestões automáticas baseadas em IA", chave: "ai_insights", icon: Brain, ativo: true, planos: ["professional", "enterprise"], organizacoesAtivas: 10 },
  { id: "3", nome: "Análise de Concorrência", descricao: "Compare com concorrentes do nicho", chave: "competitor_analysis", icon: Users, ativo: true, planos: ["enterprise"], organizacoesAtivas: 3 },
  { id: "4", nome: "API Completa", descricao: "Acesso total à API do sistema", chave: "full_api_access", icon: Zap, ativo: true, planos: ["enterprise"], organizacoesAtivas: 3 },
  { id: "5", nome: "Multi-lojas", descricao: "Gerenciar múltiplas lojas", chave: "multi_stores", icon: Store, ativo: true, planos: ["starter", "professional", "enterprise"], organizacoesAtivas: 15 },
  { id: "6", nome: "Relatórios Personalizados", descricao: "Criar relatórios customizados", chave: "custom_reports", icon: Settings, ativo: false, planos: ["enterprise"], organizacoesAtivas: 0 },
  { id: "7", nome: "Beta: IA Generativa", descricao: "Geração de textos para cardápio", chave: "beta_generative_ai", icon: Sparkles, ativo: false, planos: [], organizacoesAtivas: 0 },
]

const planoLabels = {
  starter: "Starter",
  professional: "Professional",
  enterprise: "Enterprise",
}

export default function FeaturesPage() {
  const [features, setFeatures] = useState<FeatureFlag[]>(initialFeatures)
  const [searchTerm, setSearchTerm] = useState("")

  const toggleFeature = (id: string) => {
    setFeatures(features.map(f => 
      f.id === id ? { ...f, ativo: !f.ativo } : f
    ))
  }

  const filteredFeatures = features.filter(f =>
    f.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.chave.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Feature Flags"
        description="Controle de funcionalidades por plano e organização"
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Flag className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total de Features</p>
                <p className="text-2xl font-bold">{features.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <Zap className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ativas</p>
                <p className="text-2xl font-bold">{features.filter(f => f.ativo).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Sparkles className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Em Beta</p>
                <p className="text-2xl font-bold">{features.filter(f => f.chave.includes("beta")).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar feature..."
            className="pl-9 w-64 bg-card border-border"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="h-4 w-4 mr-2" />
          Nova Feature
        </Button>
      </div>

      {/* Features Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredFeatures.map((feature) => {
          const Icon = feature.icon
          return (
            <Card key={feature.id} className="bg-card border-border">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className={`p-2 rounded-lg ${feature.ativo ? "bg-primary/10" : "bg-muted"}`}>
                      <Icon className={`h-5 w-5 ${feature.ativo ? "text-primary" : "text-muted-foreground"}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{feature.nome}</h3>
                        {feature.chave.includes("beta") && (
                          <Badge variant="outline" className="bg-purple-500/10 text-purple-500 border-purple-500/20 text-xs">
                            Beta
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{feature.descricao}</p>
                      <code className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded mt-2 inline-block">
                        {feature.chave}
                      </code>
                    </div>
                  </div>
                  <Switch 
                    checked={feature.ativo}
                    onCheckedChange={() => toggleFeature(feature.id)}
                  />
                </div>

                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">Disponível em:</p>
                      <div className="flex gap-1">
                        {feature.planos.length > 0 ? (
                          feature.planos.map(plano => (
                            <Badge key={plano} variant="outline" className="text-xs">
                              {planoLabels[plano]}
                            </Badge>
                          ))
                        ) : (
                          <Badge variant="outline" className="text-xs text-muted-foreground">
                            Nenhum plano
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">{feature.organizacoesAtivas}</p>
                      <p className="text-xs text-muted-foreground">organizações usando</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
