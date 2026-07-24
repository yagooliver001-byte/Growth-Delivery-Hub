'use client'

import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { computeCatalogInsights } from '@/lib/catalog/scoring'
import type { CatalogCategory, CatalogItem, CatalogItemStatus, StrategicItemType } from '@/lib/catalog/types'

interface ItemEditFormProps {
  item: CatalogItem
  categories: CatalogCategory[]
  mode?: 'edit' | 'create'
  onCancel: () => void
  onSave: (payload: Partial<CatalogItem>) => Promise<void>
}

export function ItemEditForm({ item, categories, mode = 'edit', onCancel, onSave }: ItemEditFormProps) {
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: item.name,
    description: item.description,
    price: String(item.price),
    categoryId: item.categoryId,
    imageUrl: item.imageUrl ?? '',
    status: item.status as CatalogItemStatus,
    displayOrder: String(item.displayOrder),
    tags: (item.tags ?? []).join(', '),
    strategicType: (item.strategicType as StrategicItemType) ?? 'isca',
    complementsText: (item.complements ?? []).map((comp) => `${comp.name}|${comp.price}|${comp.type}`).join('\n'),
  })

  const previewScore = useMemo(() => {
    const complements = form.complementsText
      .split('\n')
      .map((line, index) => {
        const [name, price, type] = line.split('|')
        if (!name || !price || !type) return null
        return {
          id: `comp-preview-${index}`,
          name: name.trim(),
          price: Number(price.trim()),
          type: type.trim() as CatalogItem['complements'][number]['type'],
        }
      })
      .filter(Boolean) as CatalogItem['complements']

    return computeCatalogInsights({
      name: form.name,
      description: form.description,
      price: Number(form.price),
      imageUrl: form.imageUrl,
      complements,
      strategicType: form.strategicType,
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    }).score
  }, [form])

  const handleSubmit = async () => {
    setSaving(true)
    const complements = form.complementsText
      .split('\n')
      .map((line, index) => {
        const [name, price, type] = line.split('|')
        if (!name || !price || !type) return null
        return {
          id: item.complements?.[index]?.id ?? `comp-${crypto.randomUUID()}`,
          name: name.trim(),
          price: Number(price.trim()),
          type: type.trim() as CatalogItem['complements'][number]['type'],
        }
      })
      .filter(Boolean) as CatalogItem['complements']

    await onSave({
      name: form.name,
      description: form.description,
      price: Number(form.price),
      categoryId: form.categoryId,
      imageUrl: form.imageUrl || undefined,
      status: form.status,
      displayOrder: Number(form.displayOrder),
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      strategicType: form.strategicType,
      complements,
    })
    setSaving(false)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label>Nome</Label>
          <Input value={form.name} onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label>Descrição</Label>
          <Textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))}
          />
        </div>
        <div className="space-y-2">
          <Label>Preço</Label>
          <Input type="number" value={form.price} onChange={(e) => setForm((current) => ({ ...current, price: e.target.value }))} />
        </div>
        <div className="space-y-2">
          <Label>Categoria</Label>
          <Select value={form.categoryId} onValueChange={(value) => setForm((current) => ({ ...current, categoryId: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Status</Label>
          <Select value={form.status} onValueChange={(value: CatalogItemStatus) => setForm((current) => ({ ...current, status: value }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Ativo</SelectItem>
              <SelectItem value="paused">Pausado</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Tipo estratégico</Label>
          <Select value={form.strategicType} onValueChange={(value: StrategicItemType) => setForm((current) => ({ ...current, strategicType: value }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="isca">Isca</SelectItem>
              <SelectItem value="lucro">Lucro</SelectItem>
              <SelectItem value="ancora">Âncora</SelectItem>
              <SelectItem value="upsell">Upsell</SelectItem>
              <SelectItem value="combo">Combo</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Ordem de exibição</Label>
          <Input type="number" value={form.displayOrder} onChange={(e) => setForm((current) => ({ ...current, displayOrder: e.target.value }))} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label>URL da foto</Label>
          <Input value={form.imageUrl} onChange={(e) => setForm((current) => ({ ...current, imageUrl: e.target.value }))} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label>Tags estratégicas (separadas por vírgula)</Label>
          <Input value={form.tags} onChange={(e) => setForm((current) => ({ ...current, tags: e.target.value }))} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label>Complementos (um por linha: nome|preço|tipo)</Label>
          <Textarea
            rows={4}
            value={form.complementsText}
            onChange={(e) => setForm((current) => ({ ...current, complementsText: e.target.value }))}
          />
        </div>
      </div>

      <div className="rounded-lg border border-border bg-muted/30 p-3">
        <p className="text-sm font-medium">Antes e depois do score</p>
        <div className="mt-2 flex items-center gap-2 text-sm">
          <Badge variant="outline">Antes: {item.score.overall}%</Badge>
          <Badge variant="outline">Depois: {previewScore.overall}%</Badge>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{previewScore.summary}</p>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button onClick={handleSubmit} disabled={saving}>
          {mode === 'create' ? 'Criar item' : 'Salvar alterações'}
        </Button>
      </div>
    </div>
  )
}