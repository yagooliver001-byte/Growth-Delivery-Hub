'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { CatalogItemRow } from '@/components/catalog/CatalogItemRow'
import type { CatalogCategory, CatalogItem } from '@/lib/catalog/types'

interface CatalogTableProps {
  items: CatalogItem[]
  categories: CatalogCategory[]
  loading?: boolean
  onViewAnalysis: (itemId: string) => void
  onEdit: (itemId: string) => void
}

export function CatalogTable({ items, categories, loading, onViewAnalysis, onEdit }: CatalogTableProps) {
  const categoryMap = new Map(categories.map((category) => [category.id, category]))

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-lg">Itens do cardápio ({items.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Nenhum item encontrado para os filtros selecionados.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-border">
                <TableHead>Item</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead className="text-right">Preço</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">Score</TableHead>
                <TableHead className="text-center">Sinal</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <CatalogItemRow
                  key={item.id}
                  item={item}
                  category={categoryMap.get(item.categoryId)}
                  onViewAnalysis={onViewAnalysis}
                  onEdit={onEdit}
                />
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
