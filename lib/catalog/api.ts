import { computeCatalogInsights } from '@/lib/catalog/scoring'
import type {
  CatalogCategory,
  CatalogHistoryEntry,
  CatalogItem,
  Client,
  Store,
} from '@/lib/catalog/types'

export async function fetchClients(): Promise<Client[]> {
  try {
    const res = await fetch('/api/ifood/credentials/status')
    const data = await res.json()

    return [{
      id: 'default-client',
      name: 'Minha Operação',
    }]
  } catch (err) {
    return []
  }
}

export async function fetchStoresByClient(clientId: string): Promise<Store[]> {
  try {
    const res = await fetch('/api/stores')
    const data = await res.json()
    if (data.status === 'success') {
      return data.stores.map((s: any) => ({
        id: s.id,
        name: s.name,
        organizationId: s.organization_id,
        platform: s.source || 'ifood',
        isActive: s.status === 'active',
        metrics: { revenue: 0, orders: 0, avgTicket: 0, conversion: 0 }
      }))
    }
    return []
  } catch (err) {
    console.error('Erro ao buscar lojas reais:', err)
    return []
  }
}

export async function fetchCatalogCategories(storeId: string): Promise<CatalogCategory[]> {
  try {
    const res = await fetch('/api/catalog/categories')
    const data = await res.json()
    if (data.status === 'success') {
      return data.categories.map((c: any) => ({
        id: c.id,
        storeId: storeId,
        name: c.name,
        externalId: c.external_id
      }))
    }
    return []
  } catch (err) {
    console.error('Erro ao buscar categorias:', err)
    return []
  }
}

export async function fetchCatalogByStore(storeId: string): Promise<CatalogItem[]> {
  try {
    const res = await fetch(`/api/catalog/items?storeId=${storeId}`)
    const data = await res.json()
    if (data.status === 'success') {
      return data.items.map((item: any) => {
        const insights = computeCatalogInsights({
          name: item.name,
          description: item.description,
          price: item.price,
          imageUrl: item.image_url,
          complements: [],
          strategicType: 'isca',
          tags: [],
        })

        return {
          id: item.id,
          storeId: item.merchant_id || storeId,
          categoryId: item.category_id,
          name: item.name,
          description: item.description || '',
          price: Number(item.price),
          imageUrl: item.image_url || '',
          status: item.status === 'AVAILABLE' ? 'active' : 'paused',
          displayOrder: 0,
          updatedAt: item.updated_at,
          complements: [],
          tags: [],
          strategicType: 'isca',
          ...insights
        }
      })
    }
    return []
  } catch (err) {
    console.error('Erro ao buscar itens:', err)
    return []
  }
}

export async function fetchCatalogItemDetail(itemId: string): Promise<CatalogItem | null> {
  try {
    const res = await fetch('/api/catalog/items')
    const data = await res.json()
    if (data.status === 'success') {
      const item = data.items.find((i: any) => i.id === itemId)
      if (!item) return null

      const insights = computeCatalogInsights({
        name: item.name,
        description: item.description,
        price: item.price,
        imageUrl: item.image_url,
        complements: [],
        strategicType: 'isca',
        tags: [],
      })

      return {
        id: item.id,
        storeId: item.merchant_id,
        categoryId: item.category_id,
        name: item.name,
        description: item.description || '',
        price: Number(item.price),
        imageUrl: item.image_url || '',
        status: item.status === 'AVAILABLE' ? 'active' : 'paused',
        displayOrder: 0,
        updatedAt: item.updated_at,
        complements: [],
        tags: [],
        strategicType: 'isca',
        ...insights
      }
    }
    return null
  } catch (err) {
    return null
  }
}

export async function createCategory(storeId: string, name: string): Promise<CatalogCategory> {
  throw new Error('A criação de categorias deve ser feita via iFood e sincronizada.')
}

export async function createCatalogItem(newItem: any): Promise<CatalogItem> {
  throw new Error('A criação de itens deve ser feita via iFood e sincronizada.')
}

export async function updateCatalogItem(
  itemId: string,
  payload: Partial<CatalogItem>,
  changedBy = 'Usuário',
): Promise<CatalogItem> {
  const res = await fetch('/api/catalog/items/update', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      itemId,
      name: payload.name,
      description: payload.description,
      price: payload.price,
      status: payload.status,
      categoryId: payload.categoryId,
    }),
  })
  const data = await res.json()

  if (data.status !== 'success') {
    throw new Error(data.message || 'Falha ao atualizar item.')
  }

  // Busca o item atualizado (já com score recalculado) para devolver ao front-end
  const updated = await fetchCatalogItemDetail(itemId)
  if (!updated) throw new Error('Item atualizado, mas não foi possível recarregar os dados.')
  return updated
}

export async function recalculateItemScore(itemId: string): Promise<CatalogItem> {
  const item = await fetchCatalogItemDetail(itemId)
  if (!item) throw new Error('Item não encontrado')
  return item
}

export async function fetchCatalogItemHistory(itemId: string): Promise<CatalogHistoryEntry[]> {
  return []
}
