"use client"

import { useState, useEffect, useCallback } from "react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { 
  Search, 
  MoreHorizontal, 
  Store, 
  CheckCircle2,
  XCircle,
  Eye,
  Edit,
  AlertTriangle,
  Inbox,
  RefreshCcw
} from "lucide-react"
import { TableSkeleton } from "@/components/loading-skeleton"

interface Loja {
  id: string
  name: string
  ifood_merchant_id: string | null
  status: string
  source: string
  organization_id: string
  updated_at: string
}

const statusConfig: Record<string, { label: string; color: string; icon: typeof CheckCircle2 }> = {
  active: { label: "Ativa", color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", icon: CheckCircle2 },
  inactive: { label: "Inativa", color: "bg-red-500/10 text-red-500 border-red-500/20", icon: XCircle },
}

export default function LojasPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [lojas, setLojas] = useState<Loja[]>([])

  const fetchLojas = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/stores')
      const data = await res.json()
      if (data.status === 'success') {
        setLojas(data.stores)
      } else {
        throw new Error(data.message || 'Falha ao carregar lojas')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar lojas.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchLojas()
  }, [fetchLojas])

  const filteredLojas = lojas.filter(loja =>
    loja.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (loja.ifood_merchant_id ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  const stats = {
    total: lojas.length,
    ativas: lojas.filter(l => l.status === "active").length,
    inativas: lojas.filter(l => l.status !== "active").length,
  }

  const formatDate = (dateStr: string) => {
    try {
      return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(dateStr))
    } catch {
      return '—'
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Lojas"
        description="Gerencie as lojas vinculadas à sua organização"
      />

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Store className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total de Lojas</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ativas</p>
                <p className="text-2xl font-bold">{stats.ativas}</p>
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
                <p className="text-sm text-muted-foreground">Inativas</p>
                <p className="text-2xl font-bold">{stats.inativas}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lojas Table */}
      <Card className="bg-card border-border">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold">Lista de Lojas</CardTitle>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar loja..."
                className="pl-9 w-64 bg-background"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" onClick={() => void fetchLojas()} disabled={loading}>
              <RefreshCcw className="h-4 w-4 mr-2" />
              Atualizar
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertTriangle className="h-10 w-10 text-red-500 mb-3" />
              <p className="text-sm text-red-500 mb-2">{error}</p>
              <Button variant="outline" size="sm" onClick={() => void fetchLojas()}>
                Tentar novamente
              </Button>
            </div>
          ) : filteredLojas.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Inbox className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">
                {searchTerm ? 'Nenhuma loja encontrada para essa busca.' : 'Nenhuma loja cadastrada ainda.'}
              </p>
              {!searchTerm && (
                <p className="text-xs text-muted-foreground mt-1">
                  Conecte uma loja na seção de Integrações para começar.
                </p>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead>Loja</TableHead>
                  <TableHead>Fonte</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Merchant ID</TableHead>
                  <TableHead className="text-right">Atualizado em</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLojas.map((loja) => {
                  const config = statusConfig[loja.status] ?? statusConfig.active
                  const StatusIcon = config.icon
                  return (
                    <TableRow key={loja.id} className="border-border">
                      <TableCell>
                        <p className="font-medium">{loja.name}</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-muted/50 capitalize">
                          {loja.source || 'manual'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={config.color}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {config.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground font-mono text-xs">
                        {loja.ifood_merchant_id ? loja.ifood_merchant_id.slice(0, 12) + '...' : '—'}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground text-sm">
                        {formatDate(loja.updated_at)}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
