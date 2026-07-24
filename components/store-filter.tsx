'use client'

import { useState, useMemo } from 'react'
import { Store as StoreIcon, Search, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { useSettings } from '@/components/settings-provider'
import { cn } from '@/lib/utils'
import type { Store } from '@/lib/types'

interface StoreFilterProps {
  stores: Store[]
  selectedStoreIds: string[]
  onChange: (storeIds: string[]) => void
}

export function StoreFilter({ stores, selectedStoreIds, onChange }: StoreFilterProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const { t } = useSettings()

  const activeStores = useMemo(() => stores.filter(s => s.isActive), [stores])

  const filteredStores = useMemo(() => {
    if (!search.trim()) return activeStores
    const term = search.toLowerCase()
    return activeStores.filter(s => s.name.toLowerCase().includes(term))
  }, [activeStores, search])

  const allSelected = selectedStoreIds.length === activeStores.length

  const handleToggleAll = () => {
    if (allSelected) {
      onChange([])
    } else {
      onChange(activeStores.map(s => s.id))
    }
  }

  const handleToggleStore = (storeId: string) => {
    if (selectedStoreIds.includes(storeId)) {
      onChange(selectedStoreIds.filter(id => id !== storeId))
    } else {
      onChange([...selectedStoreIds, storeId])
      // Se estiver selecionando apenas uma loja (e não tinha nenhuma antes), fecha o popover para agilizar
      if (selectedStoreIds.length === 0) {
        setOpen(false)
      }
    }
  }

  const displayLabel = allSelected
    ? t('store.todasLojas')
    : selectedStoreIds.length === 0
      ? t('store.filtrarLojas')
      : `${selectedStoreIds.length} ${selectedStoreIds.length === 1 ? t('store.loja') : t('store.lojas')}`

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <StoreIcon className="h-4 w-4" />
          <span className="hidden sm:inline">{displayLabel}</span>
          {!allSelected && selectedStoreIds.length > 0 && (
            <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs font-medium">
              {selectedStoreIds.length}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0" align="end">
        {/* Search */}
        <div className="p-3 pb-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('store.buscar')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-9 bg-background border-border text-sm"
            />
          </div>
        </div>

        <Separator />

        {/* All stores toggle */}
        <div
          className="flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-muted/50 transition-colors"
          onClick={handleToggleAll}
        >
          <Checkbox
            checked={allSelected}
            onCheckedChange={handleToggleAll}
            className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
          />
          <span className="text-sm font-medium">{t('store.todasLojas')}</span>
          <Badge variant="outline" className="ml-auto text-xs">
            {activeStores.length}
          </Badge>
        </div>

        <Separator />

        {/* Store list */}
        <ScrollArea className="max-h-60">
          <div className="py-1">
            {filteredStores.map((store) => {
              const isSelected = selectedStoreIds.includes(store.id)
              return (
                <div
                  key={store.id}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors",
                    isSelected ? "bg-primary/5" : "hover:bg-muted/50"
                  )}
                  onClick={() => handleToggleStore(store.id)}
                >
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => handleToggleStore(store.id)}
                    className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="text-sm truncate">{store.name}</span>
                    <span className="text-xs text-muted-foreground capitalize">{store.platform}</span>
                  </div>
                  {isSelected && (
                    <Check className="h-4 w-4 text-primary shrink-0" />
                  )}
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}
