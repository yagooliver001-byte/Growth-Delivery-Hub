"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Building2, ArrowRight, Loader2, LogOut } from "lucide-react"

export default function SelecionarOrganizacaoPage() {
  const { memberships, switchOrganization, isLoading, logout } = useAuth()
  const router = useRouter()

  const handleSelect = async (orgId: string) => {
    await switchOrganization(orgId)
    router.push("/dashboard")
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-border bg-card">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Boas-vindas!</CardTitle>
          <CardDescription>
            Você está vinculado a mais de uma empresa. Por favor, selecione qual deseja acessar agora:
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {memberships.map((m) => (
            <Button
              key={m.organization_id}
              variant="outline"
              className="h-auto py-4 justify-between group hover:border-primary/50 hover:bg-primary/5 transition-all"
              onClick={() => handleSelect(m.organization_id)}
            >
              <div className="flex items-center gap-3 text-left">
                <div className="p-2 rounded-lg bg-muted group-hover:bg-primary/10 transition-colors">
                  <Building2 className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                </div>
                <div>
                  <p className="font-semibold">{m.organization.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{m.role}</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </Button>
          ))}

          <div className="mt-4 pt-4 border-t border-border">
            <Button 
              variant="ghost" 
              className="w-full text-muted-foreground"
              onClick={logout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sair da conta
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
