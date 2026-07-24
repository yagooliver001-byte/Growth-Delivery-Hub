"use client"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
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
  Users, 
  Store,
  Crown,
  Eye,
  Edit,
  Trash2,
  Power,
  CheckCircle2,
  XCircle,
  Clock,
  Settings,
  Mail,
  Phone,
  Lock,
  Loader2
} from "lucide-react"
import { TableSkeleton } from "@/components/loading-skeleton"
import { PasswordInput } from "@/components/ui/password-input"
import { slugify } from "@/lib/slugify"
import { toast } from "sonner"
import { createOrganizationWithOwner, updateOrganization, deleteOrganization } from "./admin-actions"
import { useRouter } from "next/navigation"

interface Organization {
  id: string
  name: string
  slug: string
  status: "active" | "inactive" | "trial"
  plan_id: string | null
  max_stores: number
  created_at: string
  // Virtual fields
  user_count?: number
  store_count?: number
  features?: string[]
}

const availableFeatures = [
  { id: "advanced_dashboard", label: "Dashboard Avançado", description: "Métricas e KPIs avançados" },
  { id: "ai_insights", label: "Insights Inteligentes", description: "Sugestões automáticas baseadas em IA" },
  { id: "competitor_analysis", label: "Análise de Concorrência", description: "Compare com concorrentes" },
  { id: "multi_stores", label: "Multi-lojas", description: "Gerenciar múltiplas lojas" },
  { id: "custom_reports", label: "Relatórios Personalizados", description: "Gerador de relatórios" },
]

const statusConfig = {
  active: { label: "Ativo", color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", icon: CheckCircle2 },
  inactive: { label: "Inativo", color: "bg-red-500/10 text-red-500 border-red-500/20", icon: XCircle },
  trial: { label: "Trial", color: "bg-purple-500/10 text-purple-500 border-purple-500/20", icon: Clock },
}

export default function OrganizacoesPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [organizations, setOrganizations] = useState<Organization[]>([])

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null)
  const [activeTab, setActiveTab] = useState("empresa")
  const router = useRouter()
  
  // Create Form State
  const [newOrg, setNewOrg] = useState({
    name: "",
    slug: "",
    status: "trial" as const,
    plan: "starter",
    max_stores: 1,
    ownerName: "",
    ownerEmail: "",
    ownerPhone: "",
    ownerPassword: "",
    features: ["multi_stores"]
  })

  const fetchOrganizations = useCallback(async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('organizations')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setOrganizations(data || [])
    } catch (error: any) {
      toast.error("Erro ao carregar organizações: " + error.message)
    } finally {
      setLoading(false)
    }
  }, [supabase])

  useEffect(() => {
    fetchOrganizations()
  }, [fetchOrganizations])

  const handleCreate = async () => {
    setIsSubmitting(true)
    try {
      const result = await createOrganizationWithOwner(newOrg)
      if (!result.success) {
        window.alert("Erro ao criar: " + result.error)
        return
      }

      window.alert("Organização e Responsável criados com sucesso!")
      setIsCreateModalOpen(false)
      fetchOrganizations()
      
      // Reset form
      setNewOrg({
        name: "", slug: "", status: "trial", plan: "starter",
        max_stores: 1,
        ownerName: "", ownerEmail: "", ownerPhone: "", ownerPassword: "",
        features: ["multi_stores"]
      })
      setActiveTab("empresa")
    } catch (error: any) {
      window.alert("Erro inesperado: " + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleUpdate = async () => {
    if (!selectedOrg) return
    setIsSubmitting(true)
    try {
      const result = await updateOrganization(selectedOrg.id, newOrg)
      if (!result.success) {
        window.alert("Erro ao atualizar: " + result.error)
        return
      }

      window.alert("Organização atualizada com sucesso!")
      setIsEditModalOpen(false)
      fetchOrganizations()
    } catch (error: any) {
      window.alert("Erro inesperado: " + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedOrg) return
    setIsSubmitting(true)
    try {
      const result = await deleteOrganization(selectedOrg.id)
      if (!result.success) {
        window.alert("Erro ao excluir: " + result.error)
        return
      }

      window.alert("Organização excluída com sucesso!")
      setIsDeleteModalOpen(false)
      fetchOrganizations()
    } catch (error: any) {
      window.alert("Erro inesperado: " + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const openEditModal = (org: Organization) => {
    setSelectedOrg(org)
    setNewOrg({
      name: org.name,
      slug: org.slug,
      status: org.status as any,
      plan: "starter", // Fallback ou buscar do DB
      max_stores: org.max_stores,
      ownerName: "", // Não editável por aqui inicialmente
      ownerEmail: "",
      ownerPhone: "",
      ownerPassword: "",
      features: [] // Fallback ou buscar do DB
    })
    setIsEditModalOpen(true)
  }

  const openDetailsModal = (org: Organization) => {
    setSelectedOrg(org)
    setIsDetailsModalOpen(true)
  }

  const openDeleteModal = (org: Organization) => {
    setSelectedOrg(org)
    setIsDeleteModalOpen(true)
  }

  const toggleFeature = (featureId: string) => {
    setNewOrg(prev => ({
      ...prev,
      features: prev.features.includes(featureId)
        ? prev.features.filter(f => f !== featureId)
        : [...prev.features, featureId]
    }))
  }

  const handleNameChange = (name: string) => {
    setNewOrg(prev => ({
      ...prev,
      name,
      slug: slugify(name)
    }))
  }

  const filteredOrgs = organizations.filter(org =>
    org.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const stats = {
    total: organizations.length,
    ativos: organizations.filter(o => o.status === "active").length,
    trials: organizations.filter(o => o.status === "trial").length,
    totalStores: organizations.reduce((acc, o) => acc + (o.max_stores || 0), 0),
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Gestão de Organizações"
        description="Painel administrativo para controle global de tenants e acessos."
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Total" value={stats.total} icon={Building2} />
        <StatCard title="Ativas" value={stats.ativos} icon={CheckCircle2} color="text-emerald-500" />
        <StatCard title="Em Teste" value={stats.trials} icon={Clock} color="text-purple-500" />
        <StatCard title="Capacidade Lojas" value={stats.totalStores} icon={Store} color="text-blue-500" />
      </div>

      {/* Table */}
      <Card className="bg-card border-border">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold">Empresas Cadastradas</CardTitle>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar..."
                className="pl-9 w-64 bg-background"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button className="bg-primary hover:bg-primary/90" onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nova Organização
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <TableSkeleton rows={5} columns={6} />
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead>Organização</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Lojas (Capacidade)</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrgs.map((org) => {
                  const config = statusConfig[org.status]
                  const StatusIcon = config.icon
                  return (
                    <TableRow key={org.id} className="border-border">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <span className="font-medium">{org.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{org.slug}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={config.color}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {config.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-xs font-medium">{org.max_stores} lojas</span>
                          <Progress value={Math.min((1 / org.max_stores) * 100, 100)} className="h-1 w-16" />
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {new Date(org.created_at).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-card border-border">
                            <DropdownMenuItem className="cursor-pointer" onClick={() => openDetailsModal(org)}>
                              <Eye className="h-4 w-4 mr-2" /> Ver detalhes
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer" onClick={() => openEditModal(org)}>
                              <Edit className="h-4 w-4 mr-2" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="cursor-pointer"
                              onClick={() => router.push(`/gestao/equipe`)} // Direciona para equipe por enquanto
                            >
                              <Settings className="h-4 w-4 mr-2" /> Gerenciar Acessos
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer text-red-500" onClick={() => openDeleteModal(org)}>
                              <Trash2 className="h-4 w-4 mr-2" /> Excluir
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

      {/* CREATE MODAL WIZARD */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-3xl bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" />
              Configurar Nova Organização
            </DialogTitle>
            <DialogDescription>
              Siga os passos abaixo para cadastrar a empresa e o responsável principal.
            </DialogDescription>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
            <TabsList className="grid w-full grid-cols-3 bg-muted/50">
              <TabsTrigger value="empresa" className="data-[state=active]:bg-background">
                1. Organização
              </TabsTrigger>
              <TabsTrigger value="dono" className="data-[state=active]:bg-background">
                2. Responsável
              </TabsTrigger>
              <TabsTrigger value="features" className="data-[state=active]:bg-background">
                3. Funcionalidades
              </TabsTrigger>
            </TabsList>

            {/* STEP 1: EMPRESA */}
            <TabsContent value="empresa" className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nome da Organização</Label>
                  <Input 
                    placeholder="Ex: Agência Oliver"
                    value={newOrg.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Slug (Endereço)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-mono">/</span>
                    <Input 
                      className="pl-6 font-mono text-xs bg-muted/30"
                      value={newOrg.slug}
                      onChange={(e) => setNewOrg({...newOrg, slug: e.target.value})}
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Plano de Acesso</Label>
                  <Select 
                    value={newOrg.plan} 
                    onValueChange={(v) => {
                      const maxStores = v === 'starter' ? 1 : v === 'professional' ? 10 : 50;
                      setNewOrg({...newOrg, plan: v, max_stores: maxStores})
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="starter">Starter</SelectItem>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="enterprise">Enterprise / Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Limite de Lojas</Label>
                  <Input 
                    type="number"
                    min={1}
                    value={newOrg.max_stores}
                    onChange={(e) => setNewOrg({...newOrg, max_stores: parseInt(e.target.value) || 1})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Status Inicial</Label>
                  <Select value={newOrg.status} onValueChange={(v: any) => setNewOrg({...newOrg, status: v})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Ativo</SelectItem>
                      <SelectItem value="trial">Trial (Período de Teste)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end pt-4">
                <Button onClick={() => setActiveTab("dono")}>
                  Próximo: Responsável
                </Button>
              </div>
            </TabsContent>

            {/* STEP 2: DONO */}
            <TabsContent value="dono" className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Users className="h-3 w-3" /> Nome do Responsável
                  </Label>
                  <Input 
                    id="owner-full-name"
                    name="org_owner_full_name"
                    placeholder="Nome completo"
                    autoComplete="new-password"
                    value={newOrg.ownerName}
                    onChange={(e) => setNewOrg({...newOrg, ownerName: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Mail className="h-3 w-3" /> E-mail de Login
                  </Label>
                  <Input 
                    id="owner-email-login"
                    name="org_owner_email_login"
                    type="email"
                    placeholder="ex@empresa.com"
                    autoComplete="new-password"
                    value={newOrg.ownerEmail}
                    onChange={(e) => setNewOrg({...newOrg, ownerEmail: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Phone className="h-3 w-3" /> Telefone
                  </Label>
                  <Input 
                    id="owner-phone-number"
                    name="org_owner_phone_number"
                    type="tel"
                    placeholder="(00) 00000-0000"
                    autoComplete="none"
                    value={newOrg.ownerPhone}
                    onChange={(e) => setNewOrg({...newOrg, ownerPhone: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Lock className="h-3 w-3" /> Senha Inicial
                  </Label>
                  <PasswordInput 
                    id="owner-initial-password"
                    name="org_owner_initial_password"
                    autoComplete="new-password"
                    value={newOrg.ownerPassword}
                    onChange={(e) => setNewOrg({...newOrg, ownerPassword: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex justify-between pt-4">
                <Button variant="ghost" onClick={() => setActiveTab("empresa")}>Voltar</Button>
                <Button onClick={() => setActiveTab("features")}>
                  Próximo: Funcionalidades
                </Button>
              </div>
            </TabsContent>

            {/* STEP 3: FEATURES */}
            <TabsContent value="features" className="space-y-4 py-4">
              <div className="grid grid-cols-1 gap-3">
                {availableFeatures.map((feature) => (
                  <div key={feature.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/10">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{feature.label}</p>
                      <p className="text-xs text-muted-foreground">{feature.description}</p>
                    </div>
                    <Switch 
                      checked={newOrg.features.includes(feature.id)}
                      onCheckedChange={() => toggleFeature(feature.id)}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between pt-4">
                <Button variant="ghost" onClick={() => setActiveTab("dono")}>Voltar</Button>
                <Button 
                  onClick={handleCreate} 
                  className="bg-primary hover:bg-primary/90 min-w-[140px]"
                  disabled={isSubmitting || !newOrg.name || !newOrg.ownerEmail}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Criando...
                    </>
                  ) : (
                    "Finalizar Cadastro"
                  )}
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* EDIT MODAL */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-2xl bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Edit className="h-5 w-5 text-primary" />
              Editar Organização
            </DialogTitle>
            <DialogDescription>
              Atualize as informações básicas da empresa.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome da Organização</Label>
                <Input 
                  placeholder="Ex: Agência Oliver"
                  value={newOrg.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Slug (Endereço)</Label>
                <Input 
                  className="font-mono text-xs bg-muted/30"
                  value={newOrg.slug}
                  onChange={(e) => setNewOrg({...newOrg, slug: e.target.value})}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Limite de Lojas</Label>
                <Input 
                  type="number"
                  min={1}
                  value={newOrg.max_stores}
                  onChange={(e) => setNewOrg({...newOrg, max_stores: parseInt(e.target.value) || 1})}
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={newOrg.status} onValueChange={(v: any) => setNewOrg({...newOrg, status: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Ativo</SelectItem>
                    <SelectItem value="trial">Trial</SelectItem>
                    <SelectItem value="inactive">Inativo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsEditModalOpen(false)}>Cancelar</Button>
            <Button onClick={handleUpdate} disabled={isSubmitting}>
              {isSubmitting ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DELETE MODAL */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2 text-red-500">
              <Trash2 className="h-5 w-5" />
              Excluir Organização
            </DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir <strong>{selectedOrg?.name}</strong>? Esta ação não pode ser desfeita e todos os dados associados serão perdidos.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isSubmitting}>
              {isSubmitting ? "Excluindo..." : "Confirmar Exclusão"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DETAILS MODAL */}
      <Dialog open={isDetailsModalOpen} onOpenChange={setIsDetailsModalOpen}>
        <DialogContent className="max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              Detalhes da Organização
            </DialogTitle>
          </DialogHeader>

          {selectedOrg && (
            <div className="space-y-6 py-4">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 border border-border">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="text-lg font-bold">{selectedOrg.name}</h4>
                  <p className="text-sm text-muted-foreground">ID: {selectedOrg.id}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-medium">Slug</p>
                  <p className="font-mono text-sm">/{selectedOrg.slug}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-medium">Status</p>
                  <Badge variant="outline" className={statusConfig[selectedOrg.status].color}>
                    {statusConfig[selectedOrg.status].label}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-medium">Capacidade</p>
                  <p className="text-sm font-medium">{selectedOrg.max_stores} lojas</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-medium">Criado em</p>
                  <p className="text-sm">{new Date(selectedOrg.created_at).toLocaleDateString('pt-BR')}</p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailsModalOpen(false)}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function StatCard({ title, value, icon: Icon, color = "text-primary" }: any) {
  return (
    <Card className="bg-card border-border">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${color.replace('text-', 'bg-')}/10`}>
            <Icon className={`h-5 w-5 ${color}`} />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{title}</p>
            <p className="text-xl font-bold">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

