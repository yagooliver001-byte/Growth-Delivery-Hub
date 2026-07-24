// User roles
export type UserRole = 'super_admin' | 'admin' | 'member'

// User type
export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  role: UserRole
  organizationId?: string
}

// Organization type
export interface Organization {
  id: string
  name: string
  slug: string
  logo?: string
  plan: 'starter' | 'professional' | 'enterprise'
  features: string[]
  createdAt: Date
  isActive: boolean
}

// Store type
export interface Store {
  id: string
  name: string
  organizationId: string
  platform: 'ifood' | 'rappi' | 'uber_eats' | 'aiqfome' | 'other'
  isActive: boolean
  metrics?: StoreMetrics
  ifoodMerchantId?: string
  source?: string
}

// Store metrics
export interface StoreMetrics {
  revenue: number
  orders: number
  avgTicket: number
  conversion: number
}

// Alert types
export type AlertSeverity = 'critical' | 'warning' | 'positive'

export interface Alert {
  id: string
  title: string
  description: string
  severity: AlertSeverity
  cause?: string
  suggestion?: string
  storeId?: string
  createdAt: Date
  isRead: boolean
}

// Priority types
export type PriorityLevel = 'high' | 'medium' | 'low'

export interface Priority {
  id: string
  title: string
  description: string
  level: PriorityLevel
  type: 'problem' | 'opportunity'
  action?: string
  storeId?: string
}

// Product types
export type ProductClassification = 'isca' | 'lucro' | 'ancora'

export interface Product {
  id: string
  name: string
  category: string
  price: number
  status: 'active' | 'inactive'
  score: number
  classification?: ProductClassification
  storeId: string
}

// Task types
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled'
export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low'

export interface Task {
  id: string
  title: string
  description?: string
  clientId: string
  clientName: string
  priority: TaskPriority
  status: TaskStatus
  assigneeId?: string
  assigneeName?: string
  dueDate?: Date
  createdAt: Date
}

// Strategy types
export interface Strategy {
  id: string
  title: string
  objective: string
  impact: 'high' | 'medium' | 'low'
  description: string
  status: 'draft' | 'active' | 'completed'
}

// Client types
export type ClientStatus = 'active' | 'risk' | 'new' | 'churned'

export interface Client {
  id: string
  name: string
  email: string
  phone?: string
  status: ClientStatus
  responsibleId?: string
  responsibleName?: string
  storeCount: number
  revenue: number
  organizationId: string
  createdAt: Date
}

// Team member types
export interface TeamMember {
  id: string
  name: string
  email: string
  avatar?: string
  role: UserRole
  clientCount: number
  organizationId: string
}

// Insight types
export interface Insight {
  id: string
  title: string
  description: string
  type: 'conversion' | 'revenue' | 'operation' | 'marketing'
  impact: 'high' | 'medium' | 'low'
  suggestion: string
  data?: Record<string, unknown>
}

// Competitor types
export interface Competitor {
  id: string
  name: string
  niche: string
  avgTicket: number
  priceRange: 'low' | 'medium' | 'high'
  rating: number
}

// Period filter type
export type PeriodFilter = '7d' | '15d' | '30d' | 'custom'

// Chart data types
export interface ChartDataPoint {
  date: string
  value: number
  label?: string
}

export interface FunnelStep {
  name: string
  value: number
  percentage: number
}
