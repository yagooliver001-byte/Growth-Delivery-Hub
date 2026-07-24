'use client'

import { useState, useMemo } from 'react'
import { Calendar, ArrowLeftRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { useSettings } from '@/components/settings-provider'

export type PeriodType = 'week' | 'fortnight' | 'month'

export interface PeriodSelection {
  type: PeriodType
  periodA: string // e.g. "2026-04-w1", "2026-03-f2", "2026-03"
  periodB?: string // comparison period (optional)
}

interface AdvancedPeriodFilterProps {
  onChange: (selection: PeriodSelection) => void
}

function generatePeriodOptions(type: PeriodType, t: (key: string) => string) {
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() // 0-indexed
  
  const monthKeys = [
    'period.jan', 'period.fev', 'period.mar', 'period.abr',
    'period.mai', 'period.jun', 'period.jul', 'period.ago',
    'period.set', 'period.out', 'period.nov', 'period.dez',
  ]

  const options: { value: string; label: string }[] = []

  // Generate last 6 months of options
  for (let m = 0; m < 6; m++) {
    let month = currentMonth - m
    let year = currentYear
    if (month < 0) {
      month += 12
      year -= 1
    }
    const monthLabel = t(monthKeys[month])
    const yearSuffix = year !== currentYear ? ` ${year}` : ''

    if (type === 'month') {
      options.push({
        value: `${year}-${String(month + 1).padStart(2, '0')}`,
        label: `${monthLabel}${yearSuffix}`,
      })
    } else if (type === 'fortnight') {
      // 2 fortnights per month, newest first
      options.push({
        value: `${year}-${String(month + 1).padStart(2, '0')}-f2`,
        label: `2ª ${t('period.quinz')} ${monthLabel}${yearSuffix}`,
      })
      options.push({
        value: `${year}-${String(month + 1).padStart(2, '0')}-f1`,
        label: `1ª ${t('period.quinz')} ${monthLabel}${yearSuffix}`,
      })
    } else if (type === 'week') {
      // 4 weeks per month, newest first
      for (let w = 4; w >= 1; w--) {
        options.push({
          value: `${year}-${String(month + 1).padStart(2, '0')}-w${w}`,
          label: `${t('period.sem')} ${w} ${monthLabel}${yearSuffix}`,
        })
      }
    }
  }

  return options
}

export function AdvancedPeriodFilter({ onChange }: AdvancedPeriodFilterProps) {
  const [open, setOpen] = useState(false)
  const { t } = useSettings()
  
  const [type, setType] = useState<PeriodType>('week')
  const [periodA, setPeriodA] = useState('')
  const [periodB, setPeriodB] = useState('')
  const [appliedLabel, setAppliedLabel] = useState('')

  const options = useMemo(() => generatePeriodOptions(type, t), [type, t])

  // Set defaults when type changes
  const handleTypeChange = (newType: PeriodType) => {
    setType(newType)
    setPeriodA('')
    setPeriodB('')
  }

  const handleApply = () => {
    if (!periodA) return
    
    const optA = options.find(o => o.value === periodA)
    const optB = periodB ? options.find(o => o.value === periodB) : null

    const label = optB
      ? `${optA?.label} ${t('period.vsLabel')} ${optB?.label}`
      : optA?.label || ''
    
    setAppliedLabel(label)
    onChange({ type, periodA, periodB: periodB || undefined })
    setOpen(false)
  }

  const handleClear = () => {
    setPeriodA('')
    setPeriodB('')
    setAppliedLabel('')
    onChange({ type: 'week', periodA: '' })
    setOpen(false)
  }

  const typeOptions: { value: PeriodType; labelKey: string }[] = [
    { value: 'week', labelKey: 'period.semana' },
    { value: 'fortnight', labelKey: 'period.quinzena' },
    { value: 'month', labelKey: 'period.mes' },
  ]

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Calendar className="h-4 w-4" />
          <span className="hidden sm:inline">
            {appliedLabel || t('period.selecionarPeriodo')}
          </span>
          {appliedLabel && periodB && (
            <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
              <ArrowLeftRight className="h-3 w-3" />
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="p-4 space-y-4">
          {/* Period Type Selector */}
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {t('period.tipo')}
            </Label>
            <div className="flex gap-1">
              {typeOptions.map(({ value, labelKey }) => (
                <Button
                  key={value}
                  size="sm"
                  variant={type === value ? 'default' : 'outline'}
                  className="flex-1 text-xs h-8"
                  onClick={() => handleTypeChange(value)}
                >
                  {t(labelKey)}
                </Button>
              ))}
            </div>
          </div>

          <Separator />

          {/* Period A */}
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {t('period.periodoA')}
            </Label>
            <Select value={periodA} onValueChange={setPeriodA}>
              <SelectTrigger className="bg-background border-border h-9">
                <SelectValue placeholder={t('period.selecionarPeriodo')} />
              </SelectTrigger>
              <SelectContent className="max-h-48">
                {options.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Period B (comparison) */}
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {t('period.periodoB')}
            </Label>
            <Select value={periodB} onValueChange={setPeriodB}>
              <SelectTrigger className="bg-background border-border h-9">
                <SelectValue placeholder={t('period.selecionarPeriodo')} />
              </SelectTrigger>
              <SelectContent className="max-h-48">
                {options
                  .filter(opt => opt.value !== periodA)
                  .map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Separator />

        {/* Actions */}
        <div className="flex items-center justify-between p-3">
          <Button variant="ghost" size="sm" onClick={handleClear} className="text-xs text-muted-foreground">
            {t('period.limpar')}
          </Button>
          <Button size="sm" onClick={handleApply} disabled={!periodA} className="text-xs">
            {t('period.aplicar')}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
