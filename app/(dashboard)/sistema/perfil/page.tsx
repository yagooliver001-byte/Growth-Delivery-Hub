"use client"

import { useState, useEffect, useCallback } from "react"
import { useAuth } from "@/lib/auth-context"
import { createClient } from "@/lib/supabase/client"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  User,
  Mail,
  Phone,
  Building2,
  MapPin,
  Camera,
  Save,
  Shield,
  Loader2,
  CheckCircle2,
  XCircle,
} from "lucide-react"

// ─── helpers ───────────────────────────────────────────────────────────────
function getInitials(name: string | null | undefined): string {
  if (!name) return "?"
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

function roleLabel(role: string | null | undefined): string {
  const map: Record<string, string> = {
    super_admin: "Super Admin",
    agency: "Agência",
    admin: "Administrador",
    member: "Membro",
    viewer: "Visualizador",
  }
  return role ? (map[role] ?? role) : "Usuário"
}

// ─── page ───────────────────────────────────────────────────────────────────
export default function PerfilPage() {
  const supabase = createClient()
  const { user, profile: authProfile, currentOrg, refreshProfile } = useAuth()

  // local form state (tracks edits before saving)
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    location: "",
    bio: "",
  })

  const [isFetching, setIsFetching] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [feedbackType, setFeedbackType] = useState<"success" | "error" | null>(null)
  const [feedbackMsg, setFeedbackMsg] = useState("")

  // ── load / upsert profile on mount ─────────────────────────────────────
  const loadProfile = useCallback(async () => {
    if (!user) return
    setIsFetching(true)
    try {
      // Try to read existing profile
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single()

      if (error && error.code === "PGRST116") {
        // No profile row yet — create one
        const newProfile = {
          id: user.id,
          email: user.email ?? null,
          full_name: user.user_metadata?.full_name ?? null,
          phone: null,
          bio: null,
          location: null,
          organization_id: null,
          avatar_url: user.user_metadata?.avatar_url ?? null,
          role: "agency",
          global_role: "user",
        }
        await supabase.from("profiles").insert(newProfile)
        setForm({
          full_name: newProfile.full_name ?? "",
          phone: "",
          location: "",
          bio: "",
        })
      } else if (data) {
        setForm({
          full_name: data.full_name ?? "",
          phone: data.phone ?? "",
          location: data.location ?? "",
          bio: data.bio ?? "",
        })
      }
    } catch (err) {
      console.error("Error loading profile:", err)
    } finally {
      setIsFetching(false)
    }
  }, [user, supabase])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  // ── save ────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!user) return
    setIsSaving(true)
    setFeedbackType(null)

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: form.full_name || null,
        phone: form.phone || null,
        location: form.location || null,
        bio: form.bio || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id)

    if (error) {
      setFeedbackType("error")
      setFeedbackMsg("Erro ao salvar: " + error.message)
    } else {
      setFeedbackType("success")
      setFeedbackMsg("Perfil atualizado com sucesso!")
      await refreshProfile()
    }

    setIsSaving(false)

    // Auto-clear feedback after 4s
    setTimeout(() => setFeedbackType(null), 4000)
  }

  // ── derived display values ───────────────────────────────────────────────
  const displayName = form.full_name || authProfile?.full_name || null
  const displayEmail = user?.email ?? authProfile?.email ?? null
  const displayRole = authProfile?.role ?? authProfile?.global_role ?? null
  const displayOrg = currentOrg?.name ?? null

  // ── render ───────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Perfil"
        description="Gerencie suas informações pessoais"
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ── Profile Card ─────────────────────────────────────────────── */}
        <Card className="bg-card border-border lg:col-span-1">
          <CardContent className="pt-6">
            {isFetching ? (
              <div className="flex flex-col items-center gap-4">
                <Skeleton className="h-24 w-24 rounded-full" />
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-6 w-24 rounded-full" />
                <div className="w-full space-y-3 pt-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center">
                <div className="relative">
                  <Avatar className="h-24 w-24 border-4 border-border">
                    {authProfile?.avatar_url ? (
                      <AvatarImage src={authProfile.avatar_url} alt={displayName ?? ""} />
                    ) : null}
                    <AvatarFallback className="bg-primary/10 text-primary text-2xl font-semibold">
                      {getInitials(displayName)}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    size="icon"
                    title="Alterar foto (em breve)"
                    disabled
                    className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-primary hover:bg-primary/90 disabled:opacity-60"
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                </div>

                <h2 className="mt-4 text-xl font-semibold">
                  {displayName ?? <span className="text-muted-foreground italic">Sem nome</span>}
                </h2>
                <p className="text-sm text-muted-foreground">{displayEmail}</p>

                <Badge variant="outline" className="mt-2 bg-primary/10 text-primary border-primary/20">
                  <Shield className="h-3 w-3 mr-1" />
                  {roleLabel(displayRole)}
                </Badge>

                <div className="mt-6 w-full space-y-3">
                  {displayOrg && (
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <Building2 className="h-4 w-4 shrink-0" />
                      <span>{displayOrg}</span>
                    </div>
                  )}
                  {form.location && (
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 shrink-0" />
                      <span>{form.location}</span>
                    </div>
                  )}
                  {form.phone && (
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <Phone className="h-4 w-4 shrink-0" />
                      <span>{form.phone}</span>
                    </div>
                  )}
                  {!displayOrg && !form.location && !form.phone && (
                    <p className="text-xs text-muted-foreground italic">
                      Complete seu perfil para exibir mais informações.
                    </p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Edit Form ────────────────────────────────────────────────── */}
        <Card className="bg-card border-border lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Informações Pessoais</CardTitle>
            <CardDescription>Atualize suas informações de perfil</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {isFetching ? (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ))}
                </div>
                <Skeleton className="h-24 w-full" />
              </div>
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  {/* Nome */}
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Nome Completo</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="full_name"
                        placeholder="Seu nome completo"
                        value={form.full_name}
                        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                        className="pl-9 bg-background border-border"
                      />
                    </div>
                  </div>

                  {/* E-mail (read-only) */}
                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        value={displayEmail ?? ""}
                        disabled
                        title="O e-mail não pode ser alterado por aqui."
                        className="pl-9 bg-muted/50 border-border cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Telefone */}
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="phone"
                        placeholder="(00) 00000-0000"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="pl-9 bg-background border-border"
                      />
                    </div>
                  </div>

                  {/* Cargo (read-only) */}
                  <div className="space-y-2">
                    <Label htmlFor="role">Cargo</Label>
                    <div className="relative">
                      <Shield className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="role"
                        value={roleLabel(displayRole)}
                        disabled
                        title="O cargo é definido pelo sistema."
                        className="pl-9 bg-muted/50 border-border cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Empresa (read-only) */}
                  <div className="space-y-2">
                    <Label htmlFor="empresa">Empresa / Organização</Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="empresa"
                        value={displayOrg ?? ""}
                        placeholder="Sem organização vinculada"
                        disabled
                        title="A organização é definida pelo sistema."
                        className="pl-9 bg-muted/50 border-border cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Localização */}
                  <div className="space-y-2">
                    <Label htmlFor="location">Localização</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="location"
                        placeholder="Ex: São Paulo, SP"
                        value={form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                        className="pl-9 bg-background border-border"
                      />
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <div className="space-y-2">
                  <Label htmlFor="bio">Biografia</Label>
                  <Textarea
                    id="bio"
                    placeholder="Conte um pouco sobre você..."
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    className="bg-background border-border min-h-[100px]"
                  />
                </div>

                {/* Feedback */}
                {feedbackType && (
                  <div
                    className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm ${
                      feedbackType === "success"
                        ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                        : "bg-red-500/10 text-red-500 border border-red-500/20"
                    }`}
                  >
                    {feedbackType === "success" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0" />
                    )}
                    {feedbackMsg}
                  </div>
                )}

                {/* Save button */}
                <div className="flex justify-end">
                  <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-primary hover:bg-primary/90 min-w-[160px]"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Salvar Alterações
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
