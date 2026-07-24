"use client"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Check, 
  Zap, 
  Crown, 
  Building2,
  CreditCard,
  Calendar,
  Users,
  Store,
  BarChart3,
  Brain,
  Download
} from "lucide-react"

const planos = [
  {
    nome: "Starter",
    preco: 197,
    descricao: "Para pequenos restaurantes",
    features: [
      "Até 2 lojas",
      "Até 3 usuários",
      "Dashboard básico",
      "Relatórios semanais",
      "Suporte por e-mail",
    ],
    popular: false,
  },
  {
    nome: "Professional",
    preco: 497,
    descricao: "Para operações em crescimento",
    features: [
      "Até 10 lojas",
      "Até 10 usuários",
      "Dashboard completo",
      "Análises avançadas",
      "Insights inteligentes",
      "Gestão de cardápio",
      "Suporte prioritário",
    ],
    popular: true,
  },
  {
    nome: "Enterprise",
    preco: 997,
    descricao: "Para grandes operações",
    features: [
      "Lojas ilimitadas",
      "Usuários ilimitados",
      "Todos os recursos",
      "API completa",
      "Integrações customizadas",
      "Gerente de conta dedicado",
      "SLA garantido",
    ],
    popular: false,
  },
]

export default function PlanoPage() {
  const planoAtual = "Professional"
  const proximaCobranca = "15 de Maio, 2026"
  const uso = {
    lojas: { atual: 5, limite: 10 },
    usuarios: { atual: 4, limite: 10 },
    relatorios: { atual: 45, limite: 100 },
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Plano e Assinatura"
        description="Gerencie seu plano e informações de pagamento"
      />

      {/* Current Plan */}
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Crown className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Plano Atual: {planoAtual}</CardTitle>
                <CardDescription>Sua assinatura está ativa</CardDescription>
              </div>
            </div>
            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
              Ativo
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Próxima cobrança</p>
                <p className="font-medium">{proximaCobranca}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Método de pagamento</p>
                <p className="font-medium">**** **** **** 4242</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Zap className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Valor mensal</p>
                <p className="font-medium">R$ 497,00</p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="outline" className="border-border">
                <Download className="h-4 w-4 mr-2" />
                Baixar Faturas
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg">Uso do Plano</CardTitle>
          <CardDescription>Acompanhe o consumo dos recursos</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-muted-foreground" />
                  <span>Lojas</span>
                </div>
                <span className="font-medium">{uso.lojas.atual} / {uso.lojas.limite}</span>
              </div>
              <Progress value={(uso.lojas.atual / uso.lojas.limite) * 100} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>Usuários</span>
                </div>
                <span className="font-medium">{uso.usuarios.atual} / {uso.usuarios.limite}</span>
              </div>
              <Progress value={(uso.usuarios.atual / uso.usuarios.limite) * 100} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  <span>Relatórios gerados</span>
                </div>
                <span className="font-medium">{uso.relatorios.atual} / {uso.relatorios.limite}</span>
              </div>
              <Progress value={(uso.relatorios.atual / uso.relatorios.limite) * 100} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Plans */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Planos Disponíveis</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {planos.map((plano) => (
            <Card 
              key={plano.nome} 
              className={`bg-card border-border relative ${plano.popular ? "border-primary" : ""}`}
            >
              {plano.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground">
                  Mais Popular
                </Badge>
              )}
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-xl">{plano.nome}</CardTitle>
                <CardDescription>{plano.descricao}</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold">R$ {plano.preco}</span>
                  <span className="text-muted-foreground">/mês</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {plano.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className={`w-full mt-6 ${plano.nome === planoAtual ? "bg-muted text-muted-foreground" : "bg-primary hover:bg-primary/90"}`}
                  disabled={plano.nome === planoAtual}
                >
                  {plano.nome === planoAtual ? "Plano Atual" : "Fazer Upgrade"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
