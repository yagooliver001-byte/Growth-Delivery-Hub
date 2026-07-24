'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { name: 'Visão Geral', href: '/analises' },
  { name: 'Vendas', href: '/analises/vendas' },
  { name: 'Operação', href: '/analises/operacao' },
  { name: 'Funil', href: '/analises/funil' },
  { name: 'Clientes', href: '/analises/clientes' },
  { name: 'Marketing', href: '/analises/marketing' },
  { name: 'Ranking', href: '/analises/ranking' },
]

export default function AnalisesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <div className="flex flex-col min-h-screen">
      <div className="border-b border-border bg-background">
        <div className="px-6 pt-4">
          <nav className="flex gap-1 overflow-x-auto pb-px">
            {tabs.map((tab) => {
              const isActive = pathname === tab.href || 
                (tab.href !== '/analises' && pathname.startsWith(tab.href))
              
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    'px-4 py-2 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap',
                    'hover:bg-muted',
                    isActive
                      ? 'bg-muted text-foreground border-b-2 border-primary'
                      : 'text-muted-foreground'
                  )}
                >
                  {tab.name}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>
      {children}
    </div>
  )
}
