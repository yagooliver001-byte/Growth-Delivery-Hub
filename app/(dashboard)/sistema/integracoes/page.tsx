"use client"

import { useState, useEffect } from "react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { 
  Link2, 
  CheckCircle2, 
  XCircle,
  ExternalLink,
  Settings,
  RefreshCw
} from "lucide-react"
import Link from "next/link"
import { useToast } from "@/components/ui/use-toast"

interface Integration {
  id: string
  nome: string
  descricao: string
  icon: string
  status: "conectado" | "desconectado" | "erro"
  ultimaSincronizacao?: string
  categoria: "delivery" | "pagamento" | "marketing" | "comunicacao"
  configurePath?: string
}

const categorias = {
  delivery: "Plataformas de Delivery",
  pagamento: "Pagamentos",
  marketing: "Marketing",
  comunicacao: "Comunicação",
}

const statusConfig = {
  conectado: { label: "Conectado", color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", icon: CheckCircle2 },
  desconectado: { label: "Desconectado", color: "bg-muted text-muted-foreground", icon: XCircle },
  erro: { label: "Erro", color: "bg-red-500/10 text-red-500 border-red-500/20", icon: XCircle },
}

export default function IntegracoesPage() {
  const { toast } = useToast()
  const [sincronizando, setSincronizando] = useState<string | null>(null)
  
  // Dynamic Integrations State
  const [integracoes, setIntegracoes] = useState<Integration[]>([
    { id: "1", nome: "iFood", descricao: "Integração com a maior plataforma de delivery do Brasil", icon: "🍔", status: "desconectado", categoria: "delivery", configurePath: "/sistema/integracoes/ifood" },
    { id: "2", nome: "Rappi", descricao: "Conecte suas lojas no Rappi", icon: "🛵", status: "desconectado", categoria: "delivery" },
    { id: "3", nome: "99Food", descricao: "Integração com 99Food", icon: "🚗", status: "desconectado", categoria: "delivery" },
    { id: "4", nome: "Uber Eats", descricao: "Conecte com Uber Eats", icon: "🥡", status: "desconectado", categoria: "delivery" },
    { id: "5", nome: "Stripe", descricao: "Processamento de pagamentos", icon: "💳", status: "desconectado", categoria: "pagamento" },
    { id: "6", nome: "PagSeguro", descricao: "Pagamentos com PagSeguro", icon: "💰", status: "desconectado", categoria: "pagamento" },
    { id: "7", nome: "Google Analytics", descricao: "Análise de dados e métricas", icon: "📊", status: "desconectado", categoria: "marketing" },
    { id: "8", nome: "Meta Ads", descricao: "Facebook e Instagram Ads", icon: "📱", status: "desconectado", categoria: "marketing" },
    { id: "9", nome: "WhatsApp Business", descricao: "Comunicação com clientes", icon: "💬", status: "desconectado", categoria: "comunicacao" },
    { id: "10", nome: "Slack", descricao: "Notificações e alertas", icon: "📨", status: "desconectado", categoria: "comunicacao" },
  ])

  useEffect(() => {
    checkIfoodStatus()
  }, [])

  const checkIfoodStatus = async () => {
    try {
      const res = await fetch('/api/ifood/connected-merchants')
      const data = await res.json()
      
      if (data.status === 'success' && data.merchants && data.merchants.length > 0) {
        // Find latest sync
        const latestSync = data.merchants[0].last_sync_at 
          ? new Date(data.merchants[0].last_sync_at).toLocaleTimeString() 
          : 'Recentemente'

        setIntegracoes(prev => prev.map(i => 
          i.id === "1" ? { ...i, status: "conectado", ultimaSincronizacao: latestSync } : i
        ))
      } else {
        setIntegracoes(prev => prev.map(i => 
          i.id === "1" ? { ...i, status: "desconectado" } : i
        ))
      }
    } catch (err) {
      console.error('Erro ao buscar status do iFood:', err)
      setIntegracoes(prev => prev.map(i => 
        i.id === "1" ? { ...i, status: "erro" } : i
      ))
    }
  }

  const handleSincronizar = async (id: string) => {
    if (id !== "1") return; // Only iFood is real for now

    setSincronizando(id)
    try {
      const res = await fetch('/api/ifood/sync-merchants', { method: 'POST' })
      const data = await res.json()

      if (data.status === 'success') {
        toast({ title: 'Sucesso', description: 'Lojas sincronizadas com sucesso!' })
        checkIfoodStatus()
      } else {
        toast({ title: 'Erro na Sincronização', description: data.message, variant: 'destructive' })
      }
    } catch (err) {
      console.error(err)
      toast({ title: 'Erro', description: 'Falha técnica ao sincronizar.', variant: 'destructive' })
    } finally {
      setSincronizando(null)
    }
  }

  const integracoesPorCategoria = Object.entries(categorias).map(([key, label]) => ({
    categoria: key,
    label,
    items: integracoes.filter(i => i.categoria === key),
  }))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Integrações"
        description="Conecte o Growth Delivery Hub com suas ferramentas favoritas"
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Conectadas</p>
                <p className="text-2xl font-bold">{integracoes.filter(i => i.status === "conectado").length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <XCircle className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Desconectadas</p>
                <p className="text-2xl font-bold">{integracoes.filter(i => i.status === "desconectado").length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/10">
                <XCircle className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Com Erro</p>
                <p className="text-2xl font-bold">{integracoes.filter(i => i.status === "erro").length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Integrations by Category */}
      {integracoesPorCategoria.map(({ categoria, label, items }) => (
        <div key={categoria}>
          <h2 className="text-lg font-semibold mb-4">{label}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((integracao) => {
              const StatusIcon = statusConfig[integracao.status].icon
              return (
                <Card key={integracao.id} className="bg-card border-border">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-3xl">{integracao.icon}</div>
                        <div>
                          <h3 className="font-semibold">{integracao.nome}</h3>
                          <p className="text-sm text-muted-foreground">{integracao.descricao}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className={statusConfig[integracao.status].color}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {statusConfig[integracao.status].label}
                      </Badge>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      {integracao.status === "conectado" ? (
                        <>
                          <p className="text-xs text-muted-foreground">
                            Última sincronização: {integracao.ultimaSincronizacao}
                          </p>
                          <div className="flex items-center gap-2">
                            {integracao.id === "1" && (
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleSincronizar(integracao.id)}
                                disabled={sincronizando === integracao.id}
                              >
                                <RefreshCw className={`h-4 w-4 mr-1 ${sincronizando === integracao.id ? "animate-spin" : ""}`} />
                                Sincronizar
                              </Button>
                            )}
                            {integracao.configurePath ? (
                              <Link href={integracao.configurePath}>
                                <Button variant="ghost" size="sm">
                                  <Settings className="h-4 w-4 mr-1" />
                                  Configurar
                                </Button>
                              </Link>
                            ) : (
                              <Button variant="ghost" size="sm">
                                <Settings className="h-4 w-4 mr-1" />
                                Configurar
                              </Button>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          <div />
                          {integracao.configurePath ? (
                            <Link href={integracao.configurePath}>
                              <Button className="bg-primary hover:bg-primary/90" size="sm">
                                <Link2 className="h-4 w-4 mr-1" />
                                Conectar
                              </Button>
                            </Link>
                          ) : (
                            <Button className="bg-primary hover:bg-primary/90" size="sm">
                              <Link2 className="h-4 w-4 mr-1" />
                              Conectar
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
