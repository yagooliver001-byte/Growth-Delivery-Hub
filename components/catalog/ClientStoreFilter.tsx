'use client'

import { RefreshCcw, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { CatalogItemStatus, CatalogCategory, Client, Store } from '@/lib/catalog/types'

interface ClientStoreFilterProps {
  clients: Client[]
  stores: Store[]
  categories: CatalogCategory[]
  selectedClientId: string
  selectedStoreId: string
  query: string
  categoryFilter: string
  statusFilter: 'all' | CatalogItemStatus
  loading?: boolean
  onClientChange: (clientId: string) => void
  onStoreChange: (storeId: string) => void
  onQueryChange: (query: string) => void
  onCategoryFilterChange: (categoryId: string) => void
  onStatusFilterChange: (status: 'all' | CatalogItemStatus) => void
  onRefresh: () => void
  onCreateCategory: () => void
  onCreateItem: () => void
}

export function ClientStoreFilter(props: ClientStoreFilterProps) {
  const {
    clients,
    stores,
    categories,
    selectedClientId,
    selectedStoreId,
    query,
    categoryFilter,
    statusFilter,
    loading,
    onClientChange,
    onStoreChange,
    onQueryChange,
    onCategoryFilterChange,
    onStatusFilterChange,
    onRefresh,
    onCreateCategory,
    onCreateItem,
  } = props

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[180px]">
          <Select value={selectedClientId} onValueChange={onClientChange}>
            <SelectTrigger className="w-full [&>span]:truncate">
              <SelectValue placeholder="Selecione cliente" />
            </SelectTrigger>
            <SelectContent>
              {clients.map((client) => (
                <SelectItem key={client.id} value={client.id}>
                  {client.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1 min-w-[180px]">
          <Select value={selectedStoreId} onValueChange={onStoreChange} disabled={!selectedClientId}>
            <SelectTrigger className="w-full [&>span]:truncate">
              <SelectValue placeholder="Selecione loja" />
            </SelectTrigger>
            <SelectContent>
              {stores.map((store) => (
                <SelectItem key={store.id} value={store.id}>
                  {store.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder="Buscar item..." className="pl-9" />
        </div>

        <div className="flex-1 min-w-[160px]">
          <Select value={categoryFilter} onValueChange={onCategoryFilterChange}>
            <SelectTrigger className="w-full [&>span]:truncate">
              <SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas categorias</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-[0.5] min-w-[120px]">
          <Select value={statusFilter} onValueChange={onStatusFilterChange}>
            <SelectTrigger className="w-full [&>span]:truncate">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="active">Ativo</SelectItem>
              <SelectItem value="paused">Pausado</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto">
          <Button variant="outline" onClick={onRefresh} disabled={loading}>
            <RefreshCcw className="mr-2 h-4 w-4" />
            Atualizar
          </Button>
          <Button variant="outline" onClick={onCreateCategory}>
            <Plus className="mr-2 h-4 w-4" />
            Nova Categoria
          </Button>
          <Button onClick={onCreateItem}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Item
          </Button>
        </div>
      </div>
    </div>
  )
}
