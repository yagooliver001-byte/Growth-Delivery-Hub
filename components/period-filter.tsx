'use client'

import { useState } from 'react'
import { Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useSettings } from '@/components/settings-provider'

interface PeriodFilterProps {
  onChange: (period: string) => void
  defaultValue?: string
}

export function PeriodFilter({ onChange, defaultValue = '7d' }: PeriodFilterProps) {
  const [selected, setSelected] = useState(defaultValue)
  const { t } = useSettings()

  const periods = [
    { value: '7d', label: t('period.ultimos7dias') },
    { value: '15d', label: t('period.ultimaQuinzena') },
    { value: '30d', label: t('period.ultimoMes') },
    { value: 'custom', label: t('period.personalizado') },
  ]

  const handleSelect = (value: string) => {
    setSelected(value)
    onChange(value)
  }

  const selectedLabel = periods.find(p => p.value === selected)?.label || t('period.selecionarPeriodo')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Calendar className="h-4 w-4" />
          <span className="hidden sm:inline">{selectedLabel}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {periods.map((period) => (
          <DropdownMenuItem
            key={period.value}
            onClick={() => handleSelect(period.value)}
            className={selected === period.value ? 'bg-accent' : ''}
          >
            {period.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
