'use client'

import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { CatalogHeader } from '@/components/catalog/CatalogHeader'
import { ClientStoreFilter } from '@/components/catalog/ClientStoreFilter'
import { CatalogSummaryCards } from '@/components/catalog/CatalogSummaryCards'
import { CatalogTable } from '@/components/catalog/CatalogTable'
import { CatalogItemDetailView } from '@/components/catalog/CatalogItemDetailView'
import { ItemEditForm } from '@/components/catalog/ItemEditForm'
import { IFoodSyncSection } from '@/components/catalog/IFoodSyncSection'
import {
  createCategory,
  createCatalogItem,
  fetchCatalogByStore,
  fetchCatalogCategories,
  fetchCatalogItemDetail,
  fetchCatalogItemHistory,
  fetchClients,
  fetchStoresByClient,
  recalculateItemScore,
  updateCatalogItem,
} from '@/lib/catalog/api'
import type { CatalogCategory, CatalogHistoryEntry, CatalogItem, CatalogItemStatus, Client, Store } from '@/lib/catalog/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'

export default function CardapioPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [stores, setStores] = useState<Store[]>([])
  const [categories, setCategories] = useState<CatalogCategory[]>([])
  const [items, setItems] = useState<CatalogItem[]>([])
  const [selectedClientId, setSelectedClientId] = useState('')
  const [selectedStoreId, setSelectedStoreId] = useState('')
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<'all' | CatalogItemStatus>('all')
  const [selectedDetailItem, setSelectedDetailItem] = useState<CatalogItem | null>(null)
  const [selectedDetailHistory, setSelectedDetailHistory] = useState<CatalogHistoryEntry[]>([])
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null)
  const [creatingItem, setCreatingItem] = useState(false)
  const [creatingCategory, setCreatingCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')

  useEffect(() => {
    const bootstrap = async () => {
      setLoading(true)
      try {
        const data = await fetchClients()
        setClients(data)
        if (data[0]) {
          setSelectedClientId(data[0].id)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Falha ao carregar clientes.')
      } finally {
        setLoading(false)
      }
    }
    void bootstrap()
  }, [])

  useEffect(() => {
    if (!selectedClientId) return
    const loadStores = async () => {
      const clientStores = await fetchStoresByClient(selectedClientId)
      setStores(clientStores)
      setSelectedStoreId(clientStores[0]?.id ?? '')
    }
    void loadStores()
  }, [selectedClientId])

  const loadCatalog = async () => {
    if (!selectedStoreId) return
    setLoading(true)
    setError(null)
    try {
      const [catalogItems, catalogCategories] = await Promise.all([
        fetchCatalogByStore(selectedStoreId),
        fetchCatalogCategories(selectedStoreId),
      ])
      setItems(catalogItems)
      setCategories(catalogCategories)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar cardápio.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadCatalog()
  }, [selectedStoreId])

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchQuery = item.name.toLowerCase().includes(query.toLowerCase())
      const matchCategory = categoryFilter === 'all' || item.categoryId === categoryFilter
      const matchStatus = statusFilter === 'all' || item.status === statusFilter
      return matchQuery && matchCategory && matchStatus
    })
  }, [items, query, categoryFilter, statusFilter])

  const summary = useMemo(() => {
    const total = items.length
    const averageScore = total ? Math.round(items.reduce((acc, item) => acc + item.score.overall, 0) / total) : 0
    const needsAttention = items.filter((item) => item.score.overall < 70).length
    const suggestions = items.reduce((acc, item) => acc + item.suggestions.length, 0)
    const paused = items.filter((item) => item.status === 'paused').length
    return { total, averageScore, needsAttention, suggestions, paused }
  }, [items])

  const openDetail = async (itemId: string) => {
    const detail = await fetchCatalogItemDetail(itemId)
    if (!detail) return
    const history = await fetchCatalogItemHistory(itemId)
    setSelectedDetailItem(detail)
    setSelectedDetailHistory(history)
  }

  const handleResolveAction = async (itemId: string, actionId: string) => {
    const detail = await fetchCatalogItemDetail(itemId)
    if (!detail) return
    await updateCatalogItem(itemId, {
      priorityActions: detail.priorityActions.map((action) =>
        action.id === actionId ? { ...action, resolved: true } : action,
      ),
    })
    const refreshed = await fetchCatalogItemDetail(itemId)
    if (refreshed) {
      setSelectedDetailItem(refreshed)
      setItems((current) => current.map((item) => (item.id === itemId ? refreshed : item)))
    }
  }

  const handleSaveEdit = async (payload: Partial<CatalogItem>) => {
    if (!editingItem) return
    try {
      const updated = await updateCatalogItem(editingItem.id, payload)
      setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)))
      setEditingItem(updated)
      toast({
        title: 'Item atualizado',
        description: `Score: ${editingItem.score.overall}% → ${updated.score.overall}%`,
      })
      await recalculateItemScore(updated.id)
      setEditingItem(null)
    } catch {
      toast({
        title: 'Erro ao salvar',
        description: 'Não foi possível atualizar o item.',
        variant: 'destructive',
      })
    }
  }

  const handleCreateItem = async (payload: Partial<CatalogItem>) => {
    if (!selectedStoreId) return
    const baseName = payload.name?.trim()
    if (!baseName) return
    const fallbackCategory = categories[0]?.id
    if (!payload.categoryId && !fallbackCategory) {
      toast({
        title: 'Crie uma categoria antes',
        description: 'Não há categorias disponíveis para este item.',
        variant: 'destructive',
      })
      return
    }
    const skeletonInput = {
      id: `item-${crypto.randomUUID()}`,
      storeId: selectedStoreId,
      categoryId: payload.categoryId ?? fallbackCategory!,
      name: baseName,
      description: payload.description ?? '',
      price: payload.price ?? 0,
      imageUrl: payload.imageUrl,
      status: payload.status ?? 'active',
      complements: payload.complements ?? [],
      tags: payload.tags ?? [],
      strategicType: payload.strategicType ?? 'isca',
      displayOrder: payload.displayOrder ?? items.length + 1,
    }
    try {
      const created = await createCatalogItem(skeletonInput)
      setItems((current) => [created, ...current])
      toast({
        title: 'Novo item criado',
        description: `${created.name} foi adicionado ao cardápio.`,
      })
      setCreatingItem(false)
    } catch {
      toast({
        title: 'Erro ao criar item',
        description: 'Tente novamente.',
        variant: 'destructive',
      })
    }
  }

  const createDraftItem = (): CatalogItem => ({
    id: 'draft',
    storeId: selectedStoreId,
    categoryId: categories[0]?.id ?? '',
    name: '',
    description: '',
    price: 0,
    status: 'active',
    complements: [],
    tags: [],
    strategicType: 'isca',
    displayOrder: items.length + 1,
    score: {
      overall: 0,
      status: 'Ruim',
      summary: '',
      pillarScores: [],
    },
    problems: [],
    suggestions: [],
    priorityActions: [],
    strengths: [],
    weaknesses: [],
    updatedAt: new Date().toISOString(),
  })

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <PageHeader
        title="Cardápio"
        description="Central inteligente de análise e otimização de cardápio"
        breadcrumbs={[
          { label: 'Growth Delivery Hub', href: '/dashboard' },
          { label: 'Execução', href: '/execucao' },
          { label: 'Cardápio' },
        ]}
      />

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {selectedDetailItem ? (
          <CatalogItemDetailView
            item={selectedDetailItem}
            categories={categories}
            store={stores.find((s) => s.id === selectedDetailItem.storeId)}
            category={categories.find((c) => c.id === selectedDetailItem.categoryId)}
            history={selectedDetailHistory}
            onBack={() => {
              setSelectedDetailItem(null)
              setSelectedDetailHistory([])
            }}
            onSave={handleSaveEdit}
            onResolveAction={handleResolveAction}
            onReanalyze={async () => {
              if (!selectedDetailItem) return
              setLoading(true)
              try {
                await recalculateItemScore(selectedDetailItem.id)
                await openDetail(selectedDetailItem.id)
                toast({ title: 'Reanálise concluída', description: 'O score do item foi atualizado com sucesso.' })
              } finally {
                setLoading(false)
              }
            }}
          />
        ) : (
          <div className="flex flex-col gap-8 animate-in fade-in duration-500">
            <CatalogHeader
              title="Otimização inteligente de cardápio"
              description="Diagnóstico operacional com foco em conversão, clareza comercial e aumento de ticket médio."
            />

            <IFoodSyncSection />

            <ClientStoreFilter
              clients={clients}
              stores={stores}
              categories={categories}
              selectedClientId={selectedClientId}
              selectedStoreId={selectedStoreId}
              query={query}
              categoryFilter={categoryFilter}
              statusFilter={statusFilter}
              loading={loading}
              onClientChange={setSelectedClientId}
              onStoreChange={setSelectedStoreId}
              onQueryChange={setQuery}
              onCategoryFilterChange={setCategoryFilter}
              onStatusFilterChange={setStatusFilter}
              onRefresh={() => void loadCatalog()}
              onCreateCategory={() => setCreatingCategory(true)}
              onCreateItem={() => setCreatingItem(true)}
            />

            {!selectedStoreId ? (
              <Card className="border border-dashed bg-white">
                <CardContent className="p-12 text-center text-sm text-gray-400">
                  Selecione cliente e loja para carregar o cardápio.
                </CardContent>
              </Card>
            ) : error ? (
              <Card className="border border-red-500/20 bg-red-50">
                <CardContent className="flex items-center gap-3 p-6 text-sm text-red-600">
                  <AlertTriangle className="h-4 w-4" />
                  {error}
                </CardContent>
              </Card>
            ) : (
              <>
                <CatalogSummaryCards
                  averageScore={summary.averageScore}
                  needsAttention={summary.needsAttention}
                  suggestions={summary.suggestions}
                  paused={summary.paused}
                  total={summary.total}
                />

                <CatalogTable
                  items={filteredItems}
                  categories={categories}
                  loading={loading}
                  onViewAnalysis={(itemId) => void openDetail(itemId)}
                  onEdit={(itemId) => {
                    const target = items.find((item) => item.id === itemId) ?? null
                    setEditingItem(target)
                  }}
                />
              </>
            )}
          </div>
        )}
      </main>

      {/* Keep Dialogs for Create operations */}
      <Dialog open={!!editingItem} onOpenChange={() => setEditingItem(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar item do cardápio</DialogTitle>
          </DialogHeader>
          {editingItem ? <ItemEditForm item={editingItem} categories={categories} onCancel={() => setEditingItem(null)} onSave={handleSaveEdit} /> : null}
        </DialogContent>
      </Dialog>

      <Dialog open={creatingItem} onOpenChange={setCreatingItem}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Novo item</DialogTitle>
          </DialogHeader>
          <ItemEditForm
            mode="create"
            item={createDraftItem()}
            categories={categories}
            onCancel={() => setCreatingItem(false)}
            onSave={handleCreateItem}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={creatingCategory} onOpenChange={setCreatingCategory}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova categoria</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Input
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Ex: Pizzas Premium"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCreatingCategory(false)}>
                Cancelar
              </Button>
              <Button
                onClick={async () => {
                  if (!selectedStoreId || !newCategoryName.trim()) return
                  const created = await createCategory(selectedStoreId, newCategoryName.trim())
                  setCategories((current) => [...current, created])
                  setNewCategoryName('')
                  setCreatingCategory(false)
                  toast({ title: 'Categoria criada', description: `${created.name} adicionada com sucesso.` })
                }}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Criar categoria'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
