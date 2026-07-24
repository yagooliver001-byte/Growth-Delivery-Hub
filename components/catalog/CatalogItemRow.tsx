'use client'

import { AlertTriangle, Pencil, ScanSearch } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { TableCell, TableRow } from '@/components/ui/table'
import { CatalogScoreBadge } from '@/components/catalog/CatalogScoreBadge'
import type { CatalogCategory, CatalogItem } from '@/lib/catalog/types'

interface CatalogItemRowProps {
  item: CatalogItem
  category?: CatalogCategory
  onViewAnalysis: (itemId: string) => void
  onEdit: (itemId: string) => void
}

export function CatalogItemRow({ item, category, onViewAnalysis, onEdit }: CatalogItemRowProps) {
  return (
    <TableRow className="border-border">
      <TableCell>
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 overflow-hidden rounded-md border border-border bg-muted">
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">Sem foto</div>
            )}
          </div>
          <div>
            <p className="font-medium text-foreground">{item.name}</p>
            <p className="text-xs text-muted-foreground">{category?.name ?? 'Sem categoria'}</p>
          </div>
        </div>
      </TableCell>
      <TableCell>{category?.name ?? 'Sem categoria'}</TableCell>
      <TableCell className="text-right">
        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.price)}
      </TableCell>
      <TableCell className="text-center">
        <Badge variant="outline" className={item.status === 'active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' : 'bg-muted text-muted-foreground'}>
          {item.status === 'active' ? 'Ativo' : 'Pausado'}
        </Badge>
      </TableCell>
      <TableCell className="text-center">
        <CatalogScoreBadge score={item.score.overall} showLabel={false} />
      </TableCell>
      <TableCell className="text-center">
        {item.problems.length > 0 ? (
          <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/30">
            <AlertTriangle className="mr-1 h-3 w-3" />
            Atenção
          </Badge>
        ) : (
          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/30">
            Ok
          </Badge>
        )}
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => onViewAnalysis(item.id)}>
            <ScanSearch className="mr-1 h-4 w-4" />
            Ver análise
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onEdit(item.id)}>
            <Pencil className="mr-1 h-4 w-4" />
            Editar
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}
