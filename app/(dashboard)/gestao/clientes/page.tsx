"use client"

import { useState, useEffect, useCallback } from "react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Search, 
  Plus, 
  MoreHorizontal, 
  Building2, 
  CheckCircle2,
  XCircle,
  Edit,
  Trash2,
  AlertTriangle,
  Inbox
} from "lucide-react"
import { TableSkeleton } from "@/components/loading-skeleton"
import { useToast } from "@/hooks/use-toast"

interface Cliente {
  id: string
  name: string
  email: string | null
  phone: string | null
  status: "active" | "inactive"
  responsible_id: string | null
  store_count: number
  revenue: number
  created_at: string
  updated_at: string
  responsible?: {
    full_name: string | null
    email: string | null
  }
}

interface TeamMember {
  id: string
  role: string
  name: string
  email: string
  avatar_url: string | null
}

const statusConfig = {
  active: { label: "Ativo", color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", icon: CheckCircle2 },
  inactive: { label: "Inativo", color: "bg-red-500/10 text-red-500 border-red-500/20", icon: XCircle },
}

export default function ClientesPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  
  const [isClientDialogOpen, setIsClientDialogOpen] = useState(false)
  const [editingClientId, setEditingClientId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  
  const [clientForm, setClientForm] = useState({
    name: "",
    email: "",
    phone: "",
    status: "active" as Cliente["status"],
    responsible_id: "none",
    store_count: "0",
    revenue: "0",
  })

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [clientesRes, teamRes] = await Promise.all([
        fetch('/api/clients'),
        fetch('/api/team')
      ])
      
      const clientsData = await clientesRes.json()
      const teamData = await teamRes.json()
      
      if (clientsData.status === 'success') {
        setClientes(clientsData.clients)
      } else {
        throw new Error(clientsData.message || 'Falha ao carregar clientes')
      }

      if (teamData.status === 'success') {
        setTeamMembers(teamData.team)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchData()
  }, [fetchData])

  const filteredClientes = clientes.filter(cliente =>
    cliente.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (cliente.email ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  const stats = {
    total: clientes.length,
    ativos: clientes.filter(c => c.status === "active").length,
    inativos: clientes.filter(c => c.status === "inactive").length,
  }

  const resetClientForm = () => {
    setClientForm({
      name: "",
      email: "",
      phone: "",
      status: "active",
      responsible_id: "none",
      store_count: "0",
      revenue: "0",
    })
    setEditingClientId(null)
  }

  const openCreateClientDialog = () => {
    resetClientForm()
    setIsClientDialogOpen(true)
  }

  const openEditClientDialog = (cliente: Cliente) => {
    setClientForm({
      name: cliente.name,
      email: cliente.email ?? "",
      phone: cliente.phone ?? "",
      status: cliente.status,
      responsible_id: cliente.responsible_id ?? "none",
      store_count: cliente.store_count.toString(),
      revenue: cliente.revenue.toString(),
    })
    setEditingClientId(cliente.id)
    setIsClientDialogOpen(true)
  }

  const handleSaveClient = async () => {
    const name = clientForm.name.trim()
    const email = clientForm.email.trim()
    const phone = clientForm.phone.trim()

    if (!name) return

    setSaving(true)
    try {
      const payload = {
        id: editingClientId,
        name,
        email: email || null,
        phone: phone || null,
        status: clientForm.status,
        responsible_id: clientForm.responsible_id === "none" ? null : clientForm.responsible_id,
        store_count: parseInt(clientForm.store_count, 10) || 0,
        revenue: parseFloat(clientForm.revenue) || 0,
      }

      if (editingClientId) {
        const res = await fetch('/api/clients', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        const data = await res.json()
        if (data.status !== 'success') throw new Error(data.message)
        toast({ title: 'Cliente atualizado', description: `${name} foi atualizado com sucesso.` })
      } else {
        const res = await fetch('/api/clients', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        const data = await res.json()
        if (data.status !== 'success') throw new Error(data.message)
        toast({ title: 'Cliente criado', description: `${name} foi cadastrado com sucesso.` })
      }

      setIsClientDialogOpen(false)
      resetClientForm()
      await fetchData()
    } catch (err) {
      toast({
        title: 'Erro ao salvar',
        description: err instanceof Error ? err.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteClient = async (cliente: Cliente) => {
    try {
      const res = await fetch(`/api/clients?id=${cliente.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.status !== 'success') throw new Error(data.message)
      toast({ title: 'Cliente excluído', description: `${cliente.name} foi removido.` })
      await fetchData()
    } catch (err) {
      toast({
        title: 'Erro ao excluir',
        description: err instanceof Error ? err.message : 'Tente novamente.',
        variant: 'destructive',
      })
    }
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
                <p className="text-sm text-muted-foreground">Inativos</p>
                <p className="text-2xl font-bold">{stats.inativos}</p>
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
            <TableSkeleton rows={6} columns={6} />
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertTriangle className="h-10 w-10 text-red-500 mb-3" />
              <p className="text-sm text-red-500 mb-2">{error}</p>
              <Button variant="outline" size="sm" onClick={() => void fetchData()}>
                Tentar novamente
              </Button>
            </div>
          ) : filteredClientes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Inbox className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">
                {searchTerm ? 'Nenhum cliente encontrado para essa busca.' : 'Nenhum cliente cadastrado ainda.'}
              </p>
              {!searchTerm && (
                <Button variant="outline" size="sm" className="mt-3" onClick={openCreateClientDialog}>
                  <Plus className="h-4 w-4 mr-2" />
                  Cadastrar primeiro cliente
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead>Cliente</TableHead>
                  <TableHead>Contato</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Responsável</TableHead>
                  <TableHead>Lojas</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClientes.map((cliente) => {
                  const config = statusConfig[cliente.status] ?? statusConfig.active
                  const StatusIcon = config.icon
                  return (
                    <TableRow key={cliente.id} className="border-border">
                      <TableCell>
                        <p className="font-medium">{cliente.name}</p>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col text-sm">
                          {cliente.email && <span className="text-muted-foreground">{cliente.email}</span>}
                          {cliente.phone && <span className="text-muted-foreground">{cliente.phone}</span>}
                          {!cliente.email && !cliente.phone && <span className="text-muted-foreground">—</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={config.color}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {config.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {cliente.responsible ? (cliente.responsible.full_name || cliente.responsible.email) : '—'}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{cliente.store_count}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-card border-border">
                            <DropdownMenuItem className="cursor-pointer" onClick={() => openEditClientDialog(cliente)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer text-red-500 focus:text-red-500" onClick={() => handleDeleteClient(cliente)}>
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
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingClientId ? "Editar cliente" : "Novo cliente"}</DialogTitle>
            <DialogDescription>
              {editingClientId
                ? "Atualize os dados do cliente selecionado."
                : "Preencha os dados para cadastrar um novo cliente."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome do cliente <span className="text-red-500">*</span></Label>
              <Input
                id="name"
                placeholder="Ex: Pizzaria Bella Napoli"
                value={clientForm.name}
                onChange={(e) => setClientForm((current) => ({ ...current, name: e.target.value }))}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="contato@empresa.com"
                  value={clientForm.email}
                  onChange={(e) => setClientForm((current) => ({ ...current, email: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                <Input
                  id="phone"
                  placeholder="(11) 99999-9999"
                  value={clientForm.phone}
                  onChange={(e) => setClientForm((current) => ({ ...current, phone: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Responsável pela conta</Label>
              <Select 
                value={clientForm.responsible_id} 
                onValueChange={(val) => setClientForm(curr => ({ ...curr, responsible_id: val }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um membro da equipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhum responsável</SelectItem>
                  {teamMembers.map(member => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="store_count">Número de lojas</Label>
                <Input
                  id="store_count"
                  type="number"
                  min="0"
                  value={clientForm.store_count}
                  onChange={(e) => setClientForm((current) => ({ ...current, store_count: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="revenue">Faturamento base (opcional)</Label>
                <Input
                  id="revenue"
                  type="number"
                  min="0"
                  step="0.01"
                  value={clientForm.revenue}
                  onChange={(e) => setClientForm((current) => ({ ...current, revenue: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={clientForm.status === "active" ? "default" : "outline"}
                  className="flex-1"
                  onClick={() => setClientForm((current) => ({ ...current, status: "active" }))}
                >
                  Ativo
                </Button>
                <Button
                  type="button"
                  variant={clientForm.status === "inactive" ? "default" : "outline"}
                  className="flex-1"
                  onClick={() => setClientForm((current) => ({ ...current, status: "inactive" }))}
                >
                  Inativo
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsClientDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleSaveClient}
              disabled={!clientForm.name.trim() || saving}
            >
              {saving ? 'Salvando...' : editingClientId ? "Salvar alterações" : "Cadastrar cliente"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
