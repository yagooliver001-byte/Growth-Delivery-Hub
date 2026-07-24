import type {
  Client,
  Store,
  CatalogCategory,
  CatalogItem,
  CatalogHistoryEntry,
  CatalogComplement,
  StrategicItemType,
  CatalogItemStatus,
} from '@/lib/catalog/types'
import { computeCatalogInsights } from '@/lib/catalog/scoring'

function buildComplements(list: Array<{ name: string; price: number; type: CatalogComplement['type'] }>): CatalogComplement[] {
  return list.map((item, index) => ({
    id: `comp-${index + 1}-${item.name.toLowerCase().replace(/\s+/g, '-')}`,
    ...item,
  }))
}

function buildItem(params: {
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
}): CatalogItem {
  const insights = computeCatalogInsights(params)
  return {
    ...params,
    ...insights,
    updatedAt: new Date().toISOString(),
  }
}

export const mockClients: Client[] = [
  { id: 'client-1', name: 'Pizzaria Bella Napoli' },
  { id: 'client-2', name: 'Burger House Brasil' },
]

export const mockStores: Store[] = [
  { id: 'store-1', clientId: 'client-1', name: 'Bella Napoli - Centro', platform: 'ifood' },
  { id: 'store-2', clientId: 'client-1', name: 'Bella Napoli - Shopping', platform: 'ifood' },
  { id: 'store-3', clientId: 'client-2', name: 'Burger House - Paulista', platform: 'ifood' },
]

export const mockCategories: CatalogCategory[] = [
  { id: 'cat-1', storeId: 'store-1', name: 'Pizzas Especiais' },
  { id: 'cat-2', storeId: 'store-1', name: 'Entradas' },
  { id: 'cat-3', storeId: 'store-1', name: 'Bebidas' },
  { id: 'cat-4', storeId: 'store-2', name: 'Pizzas Premium' },
  { id: 'cat-5', storeId: 'store-3', name: 'Hambúrgueres' },
]

export const mockCatalogItems: CatalogItem[] = [
  buildItem({
    id: 'item-1',
    storeId: 'store-1',
    categoryId: 'cat-1',
    name: 'Pizza Burrata Trufada 8 Fatias',
    description: 'Massa artesanal de longa fermentação com molho italiano, burrata cremosa e toque de trufas.',
    price: 89.9,
    imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
    status: 'active',
    complements: buildComplements([
      { name: 'Borda de Catupiry', price: 12, type: 'upsell' },
      { name: 'Combo Pizza + Refrigerante 2L', price: 22, type: 'combo' },
    ]),
    tags: ['mais-vendido', 'premium'],
    strategicType: 'lucro',
    displayOrder: 1,
  }),
  buildItem({
    id: 'item-2',
    storeId: 'store-1',
    categoryId: 'cat-2',
    name: 'Bruschetta',
    description: 'Pão italiano com tomate.',
    price: 19.9,
    status: 'active',
    complements: buildComplements([{ name: 'Adicional de burrata', price: 9, type: 'addon' }]),
    tags: ['entrada'],
    strategicType: 'isca',
    displayOrder: 2,
  }),
  buildItem({
    id: 'item-3',
    storeId: 'store-1',
    categoryId: 'cat-3',
    name: 'Refrigerante Lata',
    description: 'Escolha o sabor.',
    price: 7.5,
    status: 'paused',
    complements: [],
    tags: [],
    strategicType: 'upsell',
    displayOrder: 3,
  }),
  buildItem({
    id: 'item-4',
    storeId: 'store-2',
    categoryId: 'cat-4',
    name: 'Pizza Parma Premium',
    description: 'Pizza com presunto de Parma, parmesão e rúcula fresca.',
    price: 94.9,
    imageUrl: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=600&q=80',
    status: 'active',
    complements: buildComplements([{ name: 'Vinho Casa 375ml', price: 39.9, type: 'cross_sell' }]),
    tags: ['premium', 'chef'],
    strategicType: 'ancora',
    displayOrder: 1,
  }),
  buildItem({
    id: 'item-5',
    storeId: 'store-3',
    categoryId: 'cat-5',
    name: 'Burger Smash Duplo',
    description:
      'Dois blends de carne de 90g, cheddar, cebola caramelizada e molho especial no pão brioche.',
    price: 39.9,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    status: 'active',
    complements: buildComplements([
      { name: 'Batata G + molho', price: 14, type: 'upsell' },
      { name: 'Combo Smash + Refri', price: 16, type: 'combo' },
    ]),
    tags: ['mais-vendido', 'smash'],
    strategicType: 'combo',
    displayOrder: 1,
  }),
]

export const mockCatalogHistory: CatalogHistoryEntry[] = [
  {
    id: 'hist-1',
    itemId: 'item-1',
    changedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    changedBy: 'Ana Costa',
    beforeScore: 76,
    afterScore: 86,
    notes: 'Atualização de descrição e inclusão de combo.',
  },
]
