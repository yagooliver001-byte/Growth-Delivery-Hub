'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  BarChart3,
  Brain,
  Zap,
  Users,
  Settings,
  ChevronDown,
  Store,
  TrendingUp,
  Target,
  Lightbulb,
  UtensilsCrossed,
  ListTodo,
  Rocket,
  UserCircle,
  Building2,
  CreditCard,
  Plug,
  Shield,
} from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useAuth } from '@/lib/auth-context'
import { useSettings } from '@/components/settings-provider'

interface NavSubItem {
  i18nKey: string
  href: string
}

interface NavItem {
  i18nKey: string
  icon: typeof LayoutDashboard
  href: string
  items?: NavSubItem[]
}

const mainNavigation: NavItem[] = [
  {
    i18nKey: 'nav.dashboard',
    icon: LayoutDashboard,
    href: '/dashboard',
  },
  {
    i18nKey: 'nav.analises',
    icon: BarChart3,
    href: '/analises',
    items: [
      { i18nKey: 'nav.visaoGeral', href: '/analises' },
      { i18nKey: 'nav.vendas', href: '/analises/vendas' },
      { i18nKey: 'nav.operacao', href: '/analises/operacao' },
      { i18nKey: 'nav.funil', href: '/analises/funil' },
      { i18nKey: 'nav.clientes', href: '/analises/clientes' },
      { i18nKey: 'nav.marketing', href: '/analises/marketing' },
      { i18nKey: 'nav.ranking', href: '/analises/ranking' },
    ],
  },
  {
    i18nKey: 'nav.inteligencia',
    icon: Brain,
    href: '/inteligencia',
    items: [
      { i18nKey: 'nav.comparativos', href: '/inteligencia/comparativos' },
      { i18nKey: 'nav.concorrencia', href: '/inteligencia/concorrencia' },
      { i18nKey: 'nav.insights', href: '/inteligencia/insights' },
    ],
  },
  {
    i18nKey: 'nav.execucao',
    icon: Zap,
    href: '/execucao',
    items: [
      { i18nKey: 'nav.cardapio', href: '/execucao/cardapio' },
      { i18nKey: 'nav.melhorias', href: '/execucao/melhorias' },
      { i18nKey: 'nav.estrategias', href: '/execucao/estrategias' },
    ],
  },
  {
    i18nKey: 'nav.gestao',
    icon: Users,
    href: '/gestao',
    items: [
      { i18nKey: 'nav.clientes', href: '/gestao/clientes' },
      { i18nKey: 'nav.equipe', href: '/gestao/equipe' },
      { i18nKey: 'nav.lojas', href: '/gestao/lojas' },
    ],
  },
  {
    i18nKey: 'nav.sistema',
    icon: Settings,
    href: '/sistema',
    items: [
      { i18nKey: 'nav.configuracoes', href: '/sistema/configuracoes' },
      { i18nKey: 'nav.perfil', href: '/sistema/perfil' },
      { i18nKey: 'nav.plano', href: '/sistema/plano' },
      { i18nKey: 'nav.integracoes', href: '/sistema/integracoes' },
    ],
  },
]

const superAdminNavigation: NavItem[] = [
  {
    i18nKey: 'nav.superAdmin',
    icon: Shield,
    href: '/admin',
    items: [
      { i18nKey: 'nav.organizacoes', href: '/admin/organizacoes' },
      { i18nKey: 'nav.planos', href: '/admin/planos' },
      { i18nKey: 'nav.features', href: '/admin/features' },
    ],
  },
]

const subIconMap: Record<string, typeof LayoutDashboard> = {
  'nav.visaoGeral': TrendingUp,
  'nav.vendas': BarChart3,
  'nav.operacao': Store,
  'nav.funil': Target,
  'nav.clientes': Users,
  'nav.marketing': Rocket,
  'nav.ranking': TrendingUp,
  'nav.comparativos': BarChart3,
  'nav.concorrencia': Target,
  'nav.insights': Lightbulb,
  'nav.cardapio': UtensilsCrossed,
  'nav.melhorias': ListTodo,
  'nav.estrategias': Rocket,
  'nav.equipe': Users,
  'nav.lojas': Store,
  'nav.configuracoes': Settings,
  'nav.perfil': UserCircle,
  'nav.plano': CreditCard,
  'nav.integracoes': Plug,
  'nav.organizacoes': Building2,
  'nav.planos': CreditCard,
  'nav.features': Zap,
}

export function AppSidebar() {
  const pathname = usePathname()
  const { profile, currentOrg, logout, isSuperAdmin, user } = useAuth()
  const { t } = useSettings()

  const navigation = isSuperAdmin 
    ? [...mainNavigation, ...superAdminNavigation]
    : mainNavigation

  const isActiveRoute = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard' || pathname === '/'
    }
    return pathname.startsWith(href)
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border px-4 py-4">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-sidebar-foreground">
              Growth Delivery
            </span>
            <span className="text-xs text-muted-foreground">Hub</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {t('nav.menuPrincipal')}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => {
                const isActive = isActiveRoute(item.href)
                
                if (item.items) {
                  return (
                    <Collapsible
                      key={item.i18nKey}
                      defaultOpen={isActive}
                      className="group/collapsible"
                    >
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton
                            isActive={isActive}
                            className="w-full justify-between"
                          >
                            <span className="flex items-center gap-3">
                              <item.icon className="h-4 w-4" />
                              <span>{t(item.i18nKey)}</span>
                            </span>
                            <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub>
                            {item.items.map((subItem) => {
                              const SubIcon = subIconMap[subItem.i18nKey]
                              const isSubActive = pathname === subItem.href
                              return (
                                <SidebarMenuSubItem key={subItem.href}>
                                  <SidebarMenuSubButton
                                    asChild
                                    isActive={isSubActive}
                                  >
                                    <Link href={subItem.href}>
                                      {SubIcon && <SubIcon className="h-3.5 w-3.5" />}
                                      <span>{t(subItem.i18nKey)}</span>
                                    </Link>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              )
                            })}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  )
                }

                return (
                  <SidebarMenuItem key={item.i18nKey}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link href={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span>{t(item.i18nKey)}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex w-full items-center gap-3 rounded-lg p-2 hover:bg-sidebar-accent transition-colors">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {profile?.full_name ? getInitials(profile.full_name) : 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-1 flex-col items-start text-left">
                <span className="text-sm font-medium text-sidebar-foreground">
                  {profile?.full_name || user?.email || t('nav.usuario')}
                </span>
                <span className="text-xs text-muted-foreground">
                  {currentOrg?.name || t('nav.organizacao')}
                </span>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem asChild>
              <Link href="/sistema/perfil">
                <UserCircle className="mr-2 h-4 w-4" />
                {t('nav.meuPerfil')}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/sistema/configuracoes">
                <Settings className="mr-2 h-4 w-4" />
                {t('nav.configuracoes')}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-destructive">
              {t('nav.sair')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  )
}

