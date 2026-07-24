"use client"

import { useState } from "react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { 
  Crown, 
  Check,
  Plus,
  Edit,
  Users,
  Store,
  BarChart3,
  DollarSign
} from "lucide-react"

interface Plano {
  id: string
  nome: string
  preco: number
  descricao: string
  limiteUsuarios: number
  limiteLojas: number
  features: string[]
  ativo: boolean
  assinantes: number
}

const initialPlanos: Plano[] = [
  {
    id: "1",
    nome: "Starter",
    preco: 197,
    descricao: "Para pequenos restaurantes",
    limiteUsuarios: 3,
    limiteLojas: 2,
    features: ["Dashboard básico", "Relatórios semanais", "Suporte por e-mail"],
    ativo: true,
    assinantes: 25,
  },
  {
    id: "2",
    nome: "Professional",
    preco: 497,
    descricao: "Para operações em crescimento",
    limiteUsuarios: 10,
    limiteLojas: 10,
    features: ["Dashboard completo", "Análises avançadas", "Insights inteligentes", "Gestão de cardápio", "Suporte prioritário"],
    ativo: true,
    assinantes: 42,
  },
  {
    id: "3",
    nome: "Enterprise",
    preco: 997,
    descricao: "Para grandes operações",
    limiteUsuarios: -1,
    limiteLojas: -1,
    features: ["Todos os recursos", "API completa", "Integrações customizadas", "Gerente dedicado", "SLA garantido"],
    ativo: true,
    assinantes: 8,
  },
]

export default function PlanosPage() {
  const [planos, setPlanos] = useState<Plano[]>(initialPlanos)

  const totalMRR = planos.reduce((acc, p) => acc + (p.preco * p.assinantes), 0)
  const totalAssinantes = planos.reduce((acc, p) => acc + p.assinantes, 0)

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Planos"
        description="Configure e gerencie os planos de assinatura"
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Crown className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total de Planos</p>
                <p className="text-2xl font-bold">{planos.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <Users className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Assinantes</p>
                <p className="text-2xl font-bold">{totalAssinantes}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <DollarSign className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">MRR Total</p>
                <p className="text-2xl font-bold">{formatCurrency(totalMRR)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <BarChart3 className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ticket Médio</p>
                <p className="text-2xl font-bold">{formatCurrency(totalMRR / totalAssinantes)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Plans Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        {planos.map((plano) => (
          <Card key={plano.id} className="bg-card border-border relative">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">{plano.nome}</CardTitle>
                <Badge variant="outline" className={plano.ativo ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-muted text-muted-foreground"}>
                  {plano.ativo ? "Ativo" : "Inativo"}
                </Badge>
              </div>
              <CardDescription>{plano.descricao}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center py-4 border-b border-border">
                <span className="text-4xl font-bold">{formatCurrency(plano.preco)}</span>
                <span className="text-muted-foreground">/mês</span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{plano.limiteUsuarios === -1 ? "Ilimitado" : `Até ${plano.limiteUsuarios}`} usuários</span>
                </div>
                <div className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-muted-foreground" />
                  <span>{plano.limiteLojas === -1 ? "Ilimitadas" : `Até ${plano.limiteLojas}`} lojas</span>
                </div>
              </div>

              <ul className="space-y-2">
                {plano.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-border">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-muted-foreground">Assinantes</span>
                  <span className="text-2xl font-bold">{plano.assinantes}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Receita mensal</span>
                  <span className="font-semibold">{formatCurrency(plano.preco * plano.assinantes)}</span>
                </div>
              </div>

              <Button variant="outline" className="w-full border-border">
                <Edit className="h-4 w-4 mr-2" />
                Editar Plano
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-center">
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="h-4 w-4 mr-2" />
          Criar Novo Plano
        </Button>
      </div>
    </div>
  )
}
