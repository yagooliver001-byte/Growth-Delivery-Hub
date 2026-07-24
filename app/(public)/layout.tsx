import { PublicHeader } from "@/components/landing-page/PublicHeader"
import { PublicFooter } from "@/components/landing-page/PublicFooter"

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // Tema grafite metálico premium para a área pública
    <div className="min-h-screen bg-[#16181D] text-slate-50 dark">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  )
}
