"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Loader2 } from "lucide-react"

export function DashboardGuard({ children }: { children: React.ReactNode }) {
  const { user, currentOrg, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return

    if (!user) {
      router.push("/login")
      return
    }

    if (currentOrg) {
      if (currentOrg.status !== 'active' && currentOrg.status !== 'trial') {
        router.push("/acesso-pendente")
      }
    }
  }, [user, currentOrg, isLoading, router])

  if (isLoading || (currentOrg && currentOrg.status !== 'active' && currentOrg.status !== 'trial')) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse font-medium">
            Verificando acessos...
          </p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
