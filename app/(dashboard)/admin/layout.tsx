"use client"

import { useAuth } from "@/lib/auth-context"
import { redirect } from "next/navigation"
import { Shield } from "lucide-react"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { isSuperAdmin, isLoading } = useAuth()

  // Protect admin routes - only super_admin can access
  // Protect admin routes - only super_admin can access
  if (!isLoading && !isSuperAdmin) {
    redirect('/dashboard')
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2 px-1">
        <div className="p-1.5 rounded-lg bg-amber-500/10">
          <Shield className="h-4 w-4 text-amber-500" />
        </div>
        <span className="text-sm font-medium text-amber-500">Área Super Admin</span>
      </div>
      {children}
    </div>
  )
}
