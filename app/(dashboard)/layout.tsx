import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/app-sidebar'
import { AuthProvider } from '@/lib/auth-context'
import { DashboardGuard } from '@/components/DashboardGuard'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="min-h-screen">
          <DashboardGuard>
            {children}
          </DashboardGuard>
        </SidebarInset>
      </SidebarProvider>
    </AuthProvider>
  )
}
