export type CatalogItemStatus = 'active' | 'paused'
export type PriorityLevel = 'high' | 'medium' | 'low'
export type StrategicItemType = 'isca' | 'lucro' | 'ancora' | 'upsell' | 'combo'

export interface Client {
  id: string
  name: string
}

export interface Store {
  id: string
  clientId: string
  name: string
  platform: 'ifood' | 'rappi' | 'other'
}

export interface CatalogCategory {
  id: string
  storeId: string
  name: string
}

export interface CatalogComplement {
  id: string
  name: string
  price: number
  type: 'upsell' | 'cross_sell' | 'combo' | 'addon'
}

export interface CatalogPillarScore {
  key:
    | 'name'
    | 'description'
    | 'photo'
    | 'price'
    | 'complements'
    | 'positioning'
    | 'offerClarity'
    | 'ticketPotential'
  label: string
  score: number
  maxScore: number
  problemsCount: number
  suggestionsCount: number
}

export interface CatalogProblem {
  id: string
  pillar: CatalogPillarScore['key']
  title: string
  description: string
}

export interface CatalogSuggestion {
  id: string
  pillar: CatalogPillarScore['key']
  title: string
  action: string
}

export interface CatalogPriorityAction {
  id: string
  priority: PriorityLevel
  category: string
  problem: string
  suggestion: string
  estimatedImpact: string
  resolved: boolean
}

export interface CatalogScore {
  overall: number
  status: 'Ruim' | 'Precisa melhorar' | 'Bom' | 'Excelente'
  summary: string
  pillarScores: CatalogPillarScore[]
}

export interface CatalogItem {
  id: string
  storeId: string
  categoryId: string
  name: string
  description: string
  price: number
  imageUrl?: string
  status: CatalogItemStatus
  complements: CatalogComplement[]
  tags: string[]
  strategicType: StrategicItemType
  displayOrder: number
  score: CatalogScore
  problems: CatalogProblem[]
  suggestions: CatalogSuggestion[]
  priorityActions: CatalogPriorityAction[]
  strengths: string[]
  weaknesses: string[]
  updatedAt: string
}

export interface CatalogHistoryEntry {
  id: string
  itemId: string
  changedAt: string
  changedBy: string
  beforeScore: number
  afterScore: number
  notes: string
}
