import type {
  Alert,
  Priority,
  Product,
  Task,
  Strategy,
  Client,
  TeamMember,
  Insight,
  Competitor,
  Store,
  ChartDataPoint,
  FunnelStep,
  Organization,
} from './types'

// Dashboard metrics
export const dashboardMetrics = {
  revenue: {
    value: 287450,
    change: 12.5,
    trend: 'up' as const,
  },
  orders: {
    value: 4823,
    change: 8.2,
    trend: 'up' as const,
  },
  avgTicket: {
    value: 59.6,
    change: -2.1,
    trend: 'down' as const,
  },
  activeStores: {
    value: 24,
    change: 4,
    trend: 'up' as const,
  },
}

// Revenue chart data
export const revenueChartData: ChartDataPoint[] = [
  { date: '01/04', value: 32500, label: 'Seg' },
  { date: '02/04', value: 28900, label: 'Ter' },
  { date: '03/04', value: 35200, label: 'Qua' },
  { date: '04/04', value: 42100, label: 'Qui' },
  { date: '05/04', value: 48700, label: 'Sex' },
  { date: '06/04', value: 52300, label: 'Sab' },
  { date: '07/04', value: 47750, label: 'Dom' },
]

// Funnel data
export const funnelData: FunnelStep[] = [
  { name: 'Visualizações', value: 15420, percentage: 100 },
  { name: 'Cliques no cardápio', value: 8234, percentage: 53.4 },
  { name: 'Adições ao carrinho', value: 4128, percentage: 26.8 },
  { name: 'Checkout iniciado', value: 2890, percentage: 18.7 },
  { name: 'Pedidos concluídos', value: 2312, percentage: 15.0 },
]

// Alerts
export const alerts: Alert[] = [
  {
    id: '1',
    title: 'Queda de 23% nas conversões',
    description: 'Restaurante Sabor da Terra apresentou queda significativa nas conversões nos últimos 3 dias.',
    severity: 'critical',
    cause: 'Tempo de entrega aumentou de 35min para 55min devido a problemas logísticos.',
    suggestion: 'Revisar rotas de entrega e considerar adicionar mais entregadores no horário de pico.',
    storeId: 'store-1',
    createdAt: new Date('2024-04-15T10:30:00'),
    isRead: false,
  },
  {
    id: '2',
    title: 'Ticket médio abaixo da meta',
    description: 'O ticket médio está 15% abaixo da meta estabelecida para este mês.',
    severity: 'warning',
    cause: 'Promoções agressivas em itens de baixo valor.',
    suggestion: 'Criar combos com itens de maior margem e implementar upsell no checkout.',
    storeId: 'store-2',
    createdAt: new Date('2024-04-15T09:00:00'),
    isRead: false,
  },
  {
    id: '3',
    title: 'Crescimento de 45% em pedidos',
    description: 'Pizzaria do Bairro superou a meta de pedidos com crescimento expressivo.',
    severity: 'positive',
    cause: 'Campanha de marketing bem-sucedida e novo cardápio.',
    suggestion: 'Manter estratégia atual e considerar expansão do horário de funcionamento.',
    storeId: 'store-3',
    createdAt: new Date('2024-04-14T18:00:00'),
    isRead: true,
  },
]

// Priorities
export const priorities: Priority[] = [
  {
    id: '1',
    title: 'Corrigir tempo de entrega',
    description: '3 lojas com tempo acima de 50min',
    level: 'high',
    type: 'problem',
    action: 'Revisar logística',
    storeId: 'store-1',
  },
  {
    id: '2',
    title: 'Oportunidade de upsell',
    description: '68% dos pedidos não incluem bebida',
    level: 'medium',
    type: 'opportunity',
    action: 'Criar combos',
    storeId: 'store-2',
  },
  {
    id: '3',
    title: 'Cardápio desatualizado',
    description: '12 produtos sem foto de qualidade',
    level: 'low',
    type: 'problem',
    action: 'Atualizar fotos',
    storeId: 'store-3',
  },
]

// Products
export const products: Product[] = [
  { id: '1', name: 'Pizza Margherita', category: 'Pizzas', price: 45.90, status: 'active', score: 92, classification: 'lucro', storeId: 'store-1' },
  { id: '2', name: 'Hambúrguer Clássico', category: 'Lanches', price: 32.90, status: 'active', score: 88, classification: 'isca', storeId: 'store-1' },
  { id: '3', name: 'Combo Família', category: 'Combos', price: 89.90, status: 'active', score: 95, classification: 'ancora', storeId: 'store-1' },
  { id: '4', name: 'Salada Caesar', category: 'Saladas', price: 28.90, status: 'active', score: 72, classification: 'lucro', storeId: 'store-1' },
  { id: '5', name: 'Refrigerante 2L', category: 'Bebidas', price: 12.90, status: 'active', score: 85, classification: 'isca', storeId: 'store-1' },
  { id: '6', name: 'Sobremesa Especial', category: 'Sobremesas', price: 19.90, status: 'inactive', score: 65, classification: 'lucro', storeId: 'store-1' },
]

// Tasks
export const tasks: Task[] = [
  {
    id: '1',
    title: 'Atualizar cardápio de verão',
    description: 'Adicionar novos itens sazonais ao cardápio.',
    clientId: 'client-1',
    clientName: 'Restaurante Sabor da Terra',
    priority: 'high',
    status: 'in_progress',
    assigneeId: 'member-1',
    assigneeName: 'Maria Santos',
    dueDate: new Date('2024-04-20'),
    createdAt: new Date('2024-04-10'),
  },
  {
    id: '2',
    title: 'Configurar promoção de fim de semana',
    clientId: 'client-2',
    clientName: 'Pizzaria do Bairro',
    priority: 'medium',
    status: 'pending',
    assigneeId: 'member-2',
    assigneeName: 'Pedro Oliveira',
    dueDate: new Date('2024-04-18'),
    createdAt: new Date('2024-04-12'),
  },
  {
    id: '3',
    title: 'Revisar fotos dos produtos',
    clientId: 'client-3',
    clientName: 'Burger House',
    priority: 'low',
    status: 'completed',
    assigneeId: 'member-1',
    assigneeName: 'Maria Santos',
    createdAt: new Date('2024-04-08'),
  },
]

// Strategies
export const strategies: Strategy[] = [
  {
    id: '1',
    title: 'Aumento de Ticket Médio',
    objective: 'Aumentar ticket médio em 20% nos próximos 30 dias',
    impact: 'high',
    description: 'Implementar combos estratégicos e sugestões de upsell durante o checkout.',
    status: 'active',
  },
  {
    id: '2',
    title: 'Redução de Tempo de Entrega',
    objective: 'Reduzir tempo médio de entrega para menos de 40 minutos',
    impact: 'high',
    description: 'Otimizar rotas e aumentar equipe de entregadores nos horários de pico.',
    status: 'active',
  },
  {
    id: '3',
    title: 'Fidelização de Clientes',
    objective: 'Aumentar taxa de recompra em 15%',
    impact: 'medium',
    description: 'Criar programa de pontos e benefícios exclusivos para clientes frequentes.',
    status: 'draft',
  },
]

// Clients
export const clients: Client[] = [
  {
    id: 'client-1',
    name: 'Restaurante Sabor da Terra',
    email: 'contato@sabordaterra.com',
    phone: '(11) 99999-1111',
    status: 'active',
    responsibleId: 'member-1',
    responsibleName: 'Maria Santos',
    storeCount: 3,
    revenue: 45000,
    organizationId: 'org-1',
    createdAt: new Date('2024-01-15'),
  },
  {
    id: 'client-2',
    name: 'Pizzaria do Bairro',
    email: 'admin@pizzariabairro.com',
    phone: '(11) 99999-2222',
    status: 'active',
    responsibleId: 'member-2',
    responsibleName: 'Pedro Oliveira',
    storeCount: 2,
    revenue: 38000,
    organizationId: 'org-1',
    createdAt: new Date('2024-02-01'),
  },
  {
    id: 'client-3',
    name: 'Burger House',
    email: 'manager@burgerhouse.com',
    phone: '(11) 99999-3333',
    status: 'risk',
    responsibleId: 'member-1',
    responsibleName: 'Maria Santos',
    storeCount: 1,
    revenue: 12000,
    organizationId: 'org-1',
    createdAt: new Date('2024-03-10'),
  },
  {
    id: 'client-4',
    name: 'Sushi Express',
    email: 'contato@sushiexpress.com',
    status: 'new',
    storeCount: 1,
    revenue: 0,
    organizationId: 'org-1',
    createdAt: new Date('2024-04-10'),
  },
]

// Team members
export const teamMembers: TeamMember[] = [
  {
    id: 'member-1',
    name: 'Maria Santos',
    email: 'maria@growthdelivery.com',
    role: 'admin',
    clientCount: 8,
    organizationId: 'org-1',
  },
  {
    id: 'member-2',
    name: 'Pedro Oliveira',
    email: 'pedro@growthdelivery.com',
    role: 'member',
    clientCount: 6,
    organizationId: 'org-1',
  },
  {
    id: 'member-3',
    name: 'Ana Costa',
    email: 'ana@growthdelivery.com',
    role: 'member',
    clientCount: 5,
    organizationId: 'org-1',
  },
]

// Stores
export const stores: Store[] = [
  {
    id: 'store-1',
    name: 'Sabor da Terra - Centro',
    organizationId: 'org-1',
    platform: 'ifood',
    isActive: true,
    metrics: { revenue: 18500, orders: 312, avgTicket: 59.3, conversion: 15.2 },
  },
  {
    id: 'store-2',
    name: 'Sabor da Terra - Shopping',
    organizationId: 'org-1',
    platform: 'ifood',
    isActive: true,
    metrics: { revenue: 15200, orders: 245, avgTicket: 62.0, conversion: 14.8 },
  },
  {
    id: 'store-3',
    name: 'Pizzaria do Bairro - Unidade 1',
    organizationId: 'org-1',
    platform: 'rappi',
    isActive: true,
    metrics: { revenue: 22300, orders: 398, avgTicket: 56.0, conversion: 16.5 },
  },
  {
    id: 'store-4',
    name: 'Pizzaria do Bairro - Unidade 2',
    organizationId: 'org-1',
    platform: 'ifood',
    isActive: true,
    metrics: { revenue: 19800, orders: 341, avgTicket: 58.1, conversion: 14.2 },
  },
  {
    id: 'store-5',
    name: 'Burger House - Centro',
    organizationId: 'org-1',
    platform: 'ifood',
    isActive: true,
    metrics: { revenue: 12000, orders: 198, avgTicket: 60.6, conversion: 13.1 },
  },
  {
    id: 'store-6',
    name: 'Burger House - Shopping Norte',
    organizationId: 'org-1',
    platform: 'rappi',
    isActive: true,
    metrics: { revenue: 14500, orders: 230, avgTicket: 63.0, conversion: 15.0 },
  },
  {
    id: 'store-7',
    name: 'Sushi Express - Vila Madalena',
    organizationId: 'org-1',
    platform: 'ifood',
    isActive: true,
    metrics: { revenue: 28700, orders: 312, avgTicket: 92.0, conversion: 18.3 },
  },
  {
    id: 'store-8',
    name: 'Sushi Express - Moema',
    organizationId: 'org-1',
    platform: 'ifood',
    isActive: true,
    metrics: { revenue: 31200, orders: 345, avgTicket: 90.4, conversion: 17.9 },
  },
  {
    id: 'store-9',
    name: 'Açaí Mania - Pinheiros',
    organizationId: 'org-1',
    platform: 'rappi',
    isActive: true,
    metrics: { revenue: 9800, orders: 420, avgTicket: 23.3, conversion: 22.1 },
  },
  {
    id: 'store-10',
    name: 'Açaí Mania - Itaim',
    organizationId: 'org-1',
    platform: 'ifood',
    isActive: false,
    metrics: { revenue: 0, orders: 0, avgTicket: 0, conversion: 0 },
  },
]

// Insights
export const insights: Insight[] = [
  {
    id: '1',
    title: 'Queda na conversão da sacola',
    description: 'A taxa de conversão do carrinho caiu 12% na última semana.',
    type: 'conversion',
    impact: 'high',
    suggestion: 'Revisar tempo de entrega estimado e adicionar frete grátis para pedidos acima de R$50.',
  },
  {
    id: '2',
    title: 'Oportunidade de aumento de ticket',
    description: '72% dos pedidos não incluem sobremesa.',
    type: 'revenue',
    impact: 'medium',
    suggestion: 'Criar popup de sugestão de sobremesa antes do checkout com desconto de 10%.',
  },
  {
    id: '3',
    title: 'Horário de pico subutilizado',
    description: 'Terça-feira entre 19h-21h tem 40% menos pedidos que outros dias.',
    type: 'operation',
    impact: 'medium',
    suggestion: 'Criar promoção específica para terça-feira à noite.',
  },
]

// Competitors
export const competitors: Competitor[] = [
  { id: '1', name: 'Restaurante Concorrente A', niche: 'Comida Brasileira', avgTicket: 52.0, priceRange: 'medium', rating: 4.5 },
  { id: '2', name: 'Fast Food B', niche: 'Fast Food', avgTicket: 35.0, priceRange: 'low', rating: 4.2 },
  { id: '3', name: 'Restaurante Premium C', niche: 'Comida Brasileira', avgTicket: 85.0, priceRange: 'high', rating: 4.8 },
  { id: '4', name: 'Pizzaria D', niche: 'Pizzas', avgTicket: 48.0, priceRange: 'medium', rating: 4.3 },
]

// Organizations (for super admin)
export const organizations: Organization[] = [
  {
    id: 'org-1',
    name: 'Agência Growth',
    slug: 'agencia-growth',
    plan: 'professional',
    features: ['analytics', 'intelligence', 'execution', 'management'],
    createdAt: new Date('2024-01-01'),
    isActive: true,
  },
  {
    id: 'org-2',
    name: 'Delivery Masters',
    slug: 'delivery-masters',
    plan: 'enterprise',
    features: ['analytics', 'intelligence', 'execution', 'management', 'api'],
    createdAt: new Date('2023-06-15'),
    isActive: true,
  },
  {
    id: 'org-3',
    name: 'Food Solutions',
    slug: 'food-solutions',
    plan: 'starter',
    features: ['analytics', 'execution'],
    createdAt: new Date('2024-03-01'),
    isActive: false,
  },
]

// Analytics data
export const analyticsData = {
  vendas: {
    total: 287450,
    change: 12.5,
    byDay: revenueChartData,
    byCategory: [
      { name: 'Pizzas', value: 98500 },
      { name: 'Lanches', value: 72300 },
      { name: 'Bebidas', value: 45200 },
      { name: 'Sobremesas', value: 38450 },
      { name: 'Outros', value: 33000 },
    ],
  },
  operacao: {
    tempoMedioEntrega: 38,
    tempoMedioChange: -5,
    taxaCancelamento: 3.2,
    cancelamentoChange: -0.8,
    avaliacaoMedia: 4.6,
    avaliacaoChange: 0.1,
  },
  clientes: {
    novos: 342,
    novosChange: 15,
    recorrentes: 1245,
    recorrentesChange: 8,
    churn: 45,
    churnChange: -12,
  },
  marketing: {
    impressoes: 125000,
    impressoesChange: 22,
    cliques: 8500,
    cliquesChange: 18,
    ctr: 6.8,
    ctrChange: -0.3,
  },
}
