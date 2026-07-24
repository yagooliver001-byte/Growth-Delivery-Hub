"use client"

import { useState, useEffect } from "react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
  Building2, 
  Users, 
  CheckCircle2,
  XCircle,
  Eye,
  Edit,
  Trash2
} from "lucide-react"
import { TableSkeleton } from "@/components/loading-skeleton"

interface Cliente {
  id: string
  nome: string
  cnpj: string
  status: "ativo" | "desativado"
  responsavel: string
  lojas: number
  faturamentoMensal: number
  ultimoAcesso: string
}

const mockClientes: Cliente[] = [
  { id: "1", nome: "Pizzaria Bella Napoli", cnpj: "12.345.678/0001-90", status: "ativo", responsavel: "João Silva", lojas: 3, faturamentoMensal: 125000, ultimoAcesso: "Há 2 horas" },
  { id: "2", nome: "Burger House", cnpj: "23.456.789/0001-01", status: "desativado", responsavel: "Maria Santos", lojas: 1, faturamentoMensal: 45000, ultimoAcesso: "Há 3 dias" },
  { id: "3", nome: "Sushi Express", cnpj: "34.567.890/0001-12", status: "ativo", responsavel: "João Silva", lojas: 2, faturamentoMensal: 89000, ultimoAcesso: "Há 1 hora" },
  { id: "4", nome: "Açaí da Terra", cnpj: "45.678.901/0001-23", status: "desativado", responsavel: "Pedro Oliveira", lojas: 1, faturamentoMensal: 32000, ultimoAcesso: "Hoje" },
  { id: "5", nome: "Churrascaria Gaúcha", cnpj: "56.789.012/0001-34", status: "ativo", responsavel: "Maria Santos", lojas: 2, faturamentoMensal: 156000, ultimoAcesso: "Há 5 horas" },
  { id: "6", nome: "Padaria Central", cnpj: "67.890.123/0001-45", status: "desativado", responsavel: "Ana Costa", lojas: 1, faturamentoMensal: 28000, ultimoAcesso: "Há 5 dias" },
  { id: "7", nome: "Cantina Italiana", cnpj: "78.901.234/0001-56", status: "ativo", responsavel: "Pedro Oliveira", lojas: 1, faturamentoMensal: 67000, ultimoAcesso: "Ontem" },
  { id: "8", nome: "Hot Dog Premium", cnpj: "89.012.345/0001-67", status: "ativo", responsavel: "João Silva", lojas: 1, faturamentoMensal: 18000, ultimoAcesso: "Hoje" },
]

const statusConfig = {
  ativo: { label: "Ativo", color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", icon: CheckCircle2 },
  desativado: { label: "Desativado", color: "bg-red-500/10 text-red-500 border-red-500/20", icon: XCircle },
}

export default function ClientesPage() {
  const STORAGE_KEY = "gdh-clients"
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [isClientDialogOpen, setIsClientDialogOpen] = useState(false)
  const [editingClientId, setEditingClientId] = useState<string | null>(null)
  const [clientForm, setClientForm] = useState({
    nome: "",
    cnpj: "",
    responsavel: "",
    lojas: "1",
    status: "ativo" as Cliente["status"],
  })
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as Cliente[]
          setClientes(parsed)
        } catch {
          setClientes(mockClientes)
        }
      } else {
        setClientes(mockClientes)
      }
      setLoading(false)
      setIsHydrated(true)
    }, 1000)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!isHydrated) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clientes))
  }, [clientes, isHydrated])

  const filteredClientes = clientes.filter(cliente =>
    cliente.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.responsavel.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const stats = {
    total: clientes.length,
    ativos: clientes.filter(c => c.status === "ativo").length,
    desativados: clientes.filter(c => c.status === "desativado").length,
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)
  }

  const resetClientForm = () => {
    setClientForm({
      nome: "",
      cnpj: "",
      responsavel: "",
      lojas: "1",
      status: "ativo",
    })
    setEditingClientId(null)
  }

  const openCreateClientDialog = () => {
    resetClientForm()
    setIsClientDialogOpen(true)
  }

  const openEditClientDialog = (cliente: Cliente) => {
    setClientForm({
      nome: cliente.nome,
      cnpj: cliente.cnpj,
      responsavel: cliente.responsavel,
      lojas: String(cliente.lojas),
      status: cliente.status,
    })
    setEditingClientId(cliente.id)
    setIsClientDialogOpen(true)
  }

  const handleSaveClient = () => {
    const nome = clientForm.nome.trim()
    const cnpj = clientForm.cnpj.trim()
    const responsavel = clientForm.responsavel.trim()
    const lojas = Number(clientForm.lojas)

    if (!nome || !cnpj || !responsavel || !Number.isFinite(lojas) || lojas < 1) return

    if (editingClientId) {
      setClientes((current) =>
        current.map((cliente) =>
          cliente.id === editingClientId
            ? {
                ...cliente,
                nome,
                cnpj,
                responsavel,
                lojas,
                status: clientForm.status,
              }
            : cliente,
        ),
      )
    } else {
      setClientes((current) => [
        {
          id: crypto.randomUUID(),
          nome,
          cnpj,
          responsavel,
          lojas,
          status: clientForm.status,
          faturamentoMensal: 0,
          ultimoAcesso: "Agora",
        },
        ...current,
      ])
    }

    setIsClientDialogOpen(false)
    resetClientForm()
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Clientes"
        description="Gerencie sua carteira de clientes"
      />

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total de Clientes</p>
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
                <p className="text-sm text-muted-foreground">Ativos</p>
                <p className="text-2xl font-bold">{stats.ativos}</p>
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
                <p className="text-sm text-muted-foreground">Desativados</p>
                <p className="text-2xl font-bold">{stats.desativados}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Clientes Table */}
      <Card className="bg-card border-border">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold">Lista de Clientes</CardTitle>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar cliente..."
                className="pl-9 w-64 bg-background"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button className="bg-primary hover:bg-primary/90" onClick={openCreateClientDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Cliente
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
                  <TableHead>Cliente</TableHead>
                  <TableHead>CNPJ</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Responsável</TableHead>
                  <TableHead className="text-center">Lojas</TableHead>
                  <TableHead className="text-right">Faturamento</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClientes.map((cliente) => {
                  const StatusIcon = statusConfig[cliente.status].icon
                  return (
                    <TableRow key={cliente.id} className="border-border">
                      <TableCell>
                        <div>
                          <p className="font-medium">{cliente.nome}</p>
                          <p className="text-xs text-muted-foreground">{cliente.ultimoAcesso}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{cliente.cnpj}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusConfig[cliente.status].color}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {statusConfig[cliente.status].label}
                        </Badge>
                      </TableCell>
                      <TableCell>{cliente.responsavel}</TableCell>
                      <TableCell className="text-center">{cliente.lojas}</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(cliente.faturamentoMensal)}</TableCell>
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
                            <DropdownMenuItem className="cursor-pointer" onClick={() => openEditClientDialog(cliente)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer text-red-500 focus:text-red-500">
                              <Trash2 className="h-4 w-4 mr-2" />
                              Excluir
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

      <Dialog
        open={isClientDialogOpen}
        onOpenChange={(open) => {
          setIsClientDialogOpen(open)
          if (!open) resetClientForm()
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingClientId ? "Editar cliente" : "Novo cliente"}</DialogTitle>
            <DialogDescription>
              {editingClientId
                ? "Atualize os dados do cliente selecionado."
                : "Preencha os dados para cadastrar um novo cliente."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <Input
              placeholder="Nome do cliente"
              value={clientForm.nome}
              onChange={(e) => setClientForm((current) => ({ ...current, nome: e.target.value }))}
            />
            <Input
              placeholder="CNPJ"
              value={clientForm.cnpj}
              onChange={(e) => setClientForm((current) => ({ ...current, cnpj: e.target.value }))}
            />
            <Input
              placeholder="Responsável"
              value={clientForm.responsavel}
              onChange={(e) => setClientForm((current) => ({ ...current, responsavel: e.target.value }))}
            />
            <Input
              type="number"
              min={1}
              placeholder="Quantidade de lojas"
              value={clientForm.lojas}
              onChange={(e) => setClientForm((current) => ({ ...current, lojas: e.target.value }))}
            />

            <div className="flex gap-2">
              <Button
                type="button"
                variant={clientForm.status === "ativo" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setClientForm((current) => ({ ...current, status: "ativo" }))}
              >
                Ativo
              </Button>
              <Button
                type="button"
                variant={clientForm.status === "desativado" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setClientForm((current) => ({ ...current, status: "desativado" }))}
              >
                Desativado
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsClientDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleSaveClient}
              disabled={!clientForm.nome.trim() || !clientForm.cnpj.trim() || !clientForm.responsavel.trim()}
            >
              {editingClientId ? "Salvar alterações" : "Cadastrar cliente"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
