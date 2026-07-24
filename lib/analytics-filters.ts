import type { PeriodSelection } from '@/components/advanced-period-filter'
import type { Store } from '@/lib/types'

const PERIOD_MULTIPLIER: Record<PeriodSelection['type'], number> = {
  week: 1,
  fortnight: 1.6,
  month: 2.2,
}

export function getFilterFactor(
  stores: Store[],
  selectedStoreIds: string[],
  periodSelection: PeriodSelection,
) {
  const activeStores = stores.filter((store) => store.isActive)
  if (activeStores.length === 0 || selectedStoreIds.length === 0) {
    return 0
  }

  const storeFactor = selectedStoreIds.length / activeStores.length
  const periodFactor = periodSelection.periodA ? PERIOD_MULTIPLIER[periodSelection.type] : 1

  return storeFactor * periodFactor
}

export function scaleNumber(value: number, factor: number, minimum = 0) {
  return Math.max(minimum, Math.round(value * factor))
}

export function scaleDecimal(value: number, factor: number, digits = 1) {
  if (factor === 0) return 0
  return Number((value * factor).toFixed(digits))
}
