"use client"

import { useState, useEffect } from "react"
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
  Plus, 
  MoreHorizontal, 
  Store, 
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  Edit,
  Trash2,
  Link2
} from "lucide-react"
import { TableSkeleton } from "@/components/loading-skeleton"

interface Loja {
  id: string
  nome: string
  cliente: string
  endereco: string
  plataforma: string
  status: "ativa" | "inativa" | "pendente"
  faturamento: number
  pedidos: number
  ultimaSincronizacao: string
}

const mockLojas: Loja[] = [
  { id: "1", nome: "Pizzaria Bella Napoli - Centro", cliente: "Pizzaria Bella Napoli", endereco: "Rua das Flores, 123 - Centro", plataforma: "iFood", status: "ativa", faturamento: 45000, pedidos: 890, ultimaSincronizacao: "Há 5 min" },
  { id: "2", nome: "Pizzaria Bella Napoli - Zona Sul", cliente: "Pizzaria Bella Napoli", endereco: "Av. Paulista, 456 - Zona Sul", plataforma: "iFood", status: "ativa", faturamento: 52000, pedidos: 1020, ultimaSincronizacao: "Há 3 min" },
  { id: "3", nome: "Pizzaria Bella Napoli - Zona Norte", cliente: "Pizzaria Bella Napoli", endereco: "Rua Norte, 789 - Zona Norte", plataforma: "Rappi", status: "ativa", faturamento: 28000, pedidos: 540, ultimaSincronizacao: "Há 10 min" },
  { id: "4", nome: "Burger House - Matriz", cliente: "Burger House", endereco: "Av. Brasil, 1000 - Centro", plataforma: "iFood", status: "inativa", faturamento: 0, pedidos: 0, ultimaSincronizacao: "Há 3 dias" },
  { id: "5", nome: "Sushi Express - Shopping", cliente: "Sushi Express", endereco: "Shopping Center, Loja 45", plataforma: "iFood", status: "ativa", faturamento: 67000, pedidos: 1340, ultimaSincronizacao: "Há 2 min" },
  { id: "6", nome: "Sushi Express - Delivery", cliente: "Sushi Express", endereco: "Rua Japão, 200 - Liberdade", plataforma: "99Food", status: "pendente", faturamento: 0, pedidos: 0, ultimaSincronizacao: "Nunca" },
  { id: "7", nome: "Açaí da Terra", cliente: "Açaí da Terra", endereco: "Rua Amazônia, 50 - Centro", plataforma: "iFood", status: "ativa", faturamento: 32000, pedidos: 780, ultimaSincronizacao: "Há 8 min" },
  { id: "8", nome: "Churrascaria Gaúcha - Matriz", cliente: "Churrascaria Gaúcha", endereco: "Av. Rio Grande, 500", plataforma: "iFood", status: "ativa", faturamento: 89000, pedidos: 620, ultimaSincronizacao: "Há 1 min" },
  { id: "9", nome: "Churrascaria Gaúcha - Filial", cliente: "Churrascaria Gaúcha", endereco: "Rua Sul, 300 - Zona Sul", plataforma: "iFood", status: "ativa", faturamento: 67000, pedidos: 480, ultimaSincronizacao: "Há 4 min" },
]

const statusConfig = {
  ativa: { label: "Ativa", color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", icon: CheckCircle2 },
  inativa: { label: "Inativa", color: "bg-red-500/10 text-red-500 border-red-500/20", icon: XCircle },
  pendente: { label: "Pendente", color: "bg-amber-500/10 text-amber-500 border-amber-500/20", icon: Clock },
}

export default function LojasPage() {
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [lojas, setLojas] = useState<Loja[]>([])

  useEffect(() => {
    const timer = setTimeout(() => {
      setLojas(mockLojas)
      setLoading(false)
    }, 1000)
    return () => clearTimeout(timer)
  }, [])

  const filteredLojas = lojas.filter(loja =>
    loja.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loja.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loja.endereco.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const stats = {
    total: lojas.length,
    ativas: lojas.filter(l => l.status === "ativa").length,
    inativas: lojas.filter(l => l.status === "inativa").length,
    pendentes: lojas.filter(l => l.status === "pendente").length,
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Lojas"
        description="Gerencie as lojas vinculadas aos clientes"
      />

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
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
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Clock className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pendentes</p>
                <p className="text-2xl font-bold">{stats.pendentes}</p>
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
            <Button className="bg-primary hover:bg-primary/90">
              <Link2 className="h-4 w-4 mr-2" />
              Vincular Loja
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <TableSkeleton rows={6} columns={7} />
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead>Loja</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Plataforma</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Faturamento</TableHead>
                  <TableHead className="text-right">Pedidos</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLojas.map((loja) => {
                  const StatusIcon = statusConfig[loja.status].icon
                  return (
                    <TableRow key={loja.id} className="border-border">
                      <TableCell>
                        <div>
                          <p className="font-medium">{loja.nome}</p>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            <span>{loja.endereco}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{loja.cliente}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-muted/50">
                          {loja.plataforma}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusConfig[loja.status].color}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {statusConfig[loja.status].label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(loja.faturamento)}</TableCell>
                      <TableCell className="text-right">{loja.pedidos.toLocaleString("pt-BR")}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-card border-border">
                            <DropdownMenuItem className="cursor-pointer">
                              <Eye className="h-4 w-4 mr-2" />
                              Ver detalhes
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer">
                              <Edit className="h-4 w-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer text-red-500 focus:text-red-500">
                              <Trash2 className="h-4 w-4 mr-2" />
                              Desvincular
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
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
