"use client"

import { useState, useEffect } from "react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
  Users, 
  Building2,
  Mail,
  Phone,
  Edit,
  Trash2,
  Shield,
  User,
  Briefcase,
  Power
} from "lucide-react"
import { CardSkeleton } from "@/components/loading-skeleton"

interface Membro {
  id: string
  nome: string
  email: string
  telefone: string
  cargo: "admin" | "membro"
  funcao: string
  empresaStatus: "ativo" | "desativado"
  clientes: number
  status: "online" | "offline"
  ultimoAcesso: string
}

const mockMembros: Membro[] = [
  { id: "1", nome: "João Silva", email: "joao@growthdelivery.com", telefone: "(11) 99999-1234", cargo: "admin", funcao: "Gestor de Contas", empresaStatus: "ativo", clientes: 12, status: "online", ultimoAcesso: "Agora" },
  { id: "2", nome: "Maria Santos", email: "maria@growthdelivery.com", telefone: "(11) 99999-5678", cargo: "membro", funcao: "Analista de Performance", empresaStatus: "ativo", clientes: 8, status: "online", ultimoAcesso: "Há 5 min" },
  { id: "3", nome: "Pedro Oliveira", email: "pedro@growthdelivery.com", telefone: "(11) 99999-9012", cargo: "membro", funcao: "Especialista em Operação", empresaStatus: "ativo", clientes: 6, status: "offline", ultimoAcesso: "Há 2 horas" },
  { id: "4", nome: "Ana Costa", email: "ana@growthdelivery.com", telefone: "(11) 99999-3456", cargo: "membro", funcao: "Coordenadora de Marketing", empresaStatus: "desativado", clientes: 5, status: "online", ultimoAcesso: "Há 15 min" },
  { id: "5", nome: "Carlos Lima", email: "carlos@growthdelivery.com", telefone: "(11) 99999-7890", cargo: "membro", funcao: "Analista de CRM", empresaStatus: "ativo", clientes: 4, status: "offline", ultimoAcesso: "Ontem" },
]

export default function EquipePage() {
  const STORAGE_KEY = "gdh-team-members"
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [membros, setMembros] = useState<Membro[]>([])
  const [isMemberDialogOpen, setIsMemberDialogOpen] = useState(false)
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    funcao: "",
    cargo: "membro" as Membro["cargo"],
    empresaStatus: "ativo" as Membro["empresaStatus"],
  })
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as Membro[]
          setMembros(parsed)
        } catch {
          setMembros(mockMembros)
        }
      } else {
        setMembros(mockMembros)
      }
      setLoading(false)
      setIsHydrated(true)
    }, 1000)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!isHydrated) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(membros))
  }, [membros, isHydrated])

  const filteredMembros = membros.filter(membro =>
    membro.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    membro.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const stats = {
    total: membros.length,
    online: membros.filter(m => m.status === "online").length,
    admins: membros.filter(m => m.cargo === "admin").length,
    totalClientes: membros.reduce((acc, m) => acc + m.clientes, 0),
  }

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase()
  }

  const resetForm = () => {
    setFormData({
      nome: "",
      email: "",
      telefone: "",
      funcao: "",
      cargo: "membro",
      empresaStatus: "ativo",
    })
    setEditingMemberId(null)
  }

  const openCreateDialog = () => {
    resetForm()
    setIsMemberDialogOpen(true)
  }

  const openEditDialog = (membro: Membro) => {
    setFormData({
      nome: membro.nome,
      email: membro.email,
      telefone: membro.telefone,
      funcao: membro.funcao,
      cargo: membro.cargo,
      empresaStatus: membro.empresaStatus,
    })
    setEditingMemberId(membro.id)
    setIsMemberDialogOpen(true)
  }

  const handleSaveMember = () => {
    const nome = formData.nome.trim()
    const email = formData.email.trim()
    const telefone = formData.telefone.trim()
    const funcao = formData.funcao.trim()

    if (!nome || !email || !telefone || !funcao) return

    if (editingMemberId) {
      setMembros((current) =>
        current.map((membro) =>
          membro.id === editingMemberId
            ? {
                ...membro,
                nome,
                email,
                telefone,
                funcao,
                cargo: formData.cargo,
                empresaStatus: formData.empresaStatus,
              }
            : membro,
        ),
      )
    } else {
      const novoMembro: Membro = {
        id: crypto.randomUUID(),
        nome,
        email,
        telefone,
        funcao,
        cargo: formData.cargo,
        empresaStatus: formData.empresaStatus,
        clientes: 0,
        status: "offline",
        ultimoAcesso: "Nunca",
      }
      setMembros((current) => [novoMembro, ...current])
    }

    setIsMemberDialogOpen(false)
    resetForm()
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Equipe"
        description="Gerencie os membros da sua equipe"
      />

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total de Membros</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <User className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Online</p>
                <p className="text-2xl font-bold">{stats.online}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Shield className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Administradores</p>
                <p className="text-2xl font-bold">{stats.admins}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Building2 className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Clientes Atribuídos</p>
                <p className="text-2xl font-bold">{stats.totalClientes}</p>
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
            placeholder="Buscar membro..."
            className="pl-9 w-64 bg-card border-border"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button className="bg-primary hover:bg-primary/90" onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Convidar Membro
        </Button>
      </div>

      {/* Team Grid */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredMembros.map((membro) => (
            <Card key={membro.id} className="bg-card border-border">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <Avatar className="h-12 w-12 border-2 border-border">
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {getInitials(membro.nome)}
                        </AvatarFallback>
                      </Avatar>
                      <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-card ${membro.status === "online" ? "bg-emerald-500" : "bg-muted-foreground"}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold">{membro.nome}</h3>
                      <Badge variant="outline" className={membro.cargo === "admin" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : "bg-muted text-muted-foreground"}>
                        {membro.cargo === "admin" ? "Administrador" : "Membro"}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">{membro.funcao}</p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-card border-border">
                      <DropdownMenuItem className="cursor-pointer" onClick={() => openEditDialog(membro)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem className="cursor-pointer text-red-500 focus:text-red-500">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Remover
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Briefcase className="h-4 w-4" />
                    <span>{membro.funcao}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span>{membro.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <span>{membro.telefone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Power className="h-4 w-4 text-muted-foreground" />
                    <Badge
                      variant="outline"
                      className={
                        membro.empresaStatus === "ativo"
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                          : "bg-red-500/10 text-red-500 border-red-500/20"
                      }
                    >
                      {membro.empresaStatus === "ativo" ? "Ativo na empresa" : "Desativado na empresa"}
                    </Badge>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold">{membro.clientes}</p>
                    <p className="text-xs text-muted-foreground">Clientes atribuídos</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">{membro.ultimoAcesso}</p>
                    <p className="text-xs text-muted-foreground">Último acesso</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={isMemberDialogOpen}
        onOpenChange={(open) => {
          setIsMemberDialogOpen(open)
          if (!open) resetForm()
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingMemberId ? "Editar Membro" : "Convidar Membro"}</DialogTitle>
            <DialogDescription>
              {editingMemberId
                ? "Atualize os dados do membro da equipe."
                : "Preencha os dados para cadastrar um novo membro na equipe."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <Input
              placeholder="Nome completo"
              value={formData.nome}
              onChange={(e) => setFormData((current) => ({ ...current, nome: e.target.value }))}
            />
            <Input
              type="email"
              placeholder="E-mail"
              value={formData.email}
              onChange={(e) => setFormData((current) => ({ ...current, email: e.target.value }))}
            />
            <Input
              placeholder="Telefone"
              value={formData.telefone}
              onChange={(e) => setFormData((current) => ({ ...current, telefone: e.target.value }))}
            />
            <Input
              placeholder="Função do membro (ex: Analista de Performance)"
              value={formData.funcao}
              onChange={(e) => setFormData((current) => ({ ...current, funcao: e.target.value }))}
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant={formData.cargo === "membro" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setFormData((current) => ({ ...current, cargo: "membro" }))}
              >
                Membro
              </Button>
              <Button
                type="button"
                variant={formData.cargo === "admin" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setFormData((current) => ({ ...current, cargo: "admin" }))}
              >
                Administrador
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={formData.empresaStatus === "ativo" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setFormData((current) => ({ ...current, empresaStatus: "ativo" }))}
              >
                Ativo
              </Button>
              <Button
                type="button"
                variant={formData.empresaStatus === "desativado" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setFormData((current) => ({ ...current, empresaStatus: "desativado" }))}
              >
                Desativado
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsMemberDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleSaveMember}
              disabled={!formData.nome.trim() || !formData.email.trim() || !formData.telefone.trim() || !formData.funcao.trim()}
            >
              {editingMemberId ? "Salvar alterações" : "Cadastrar membro"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
