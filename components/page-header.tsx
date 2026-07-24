'use client'

import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { AdvancedPeriodFilter, type PeriodSelection } from '@/components/advanced-period-filter'
import { StoreFilter } from '@/components/store-filter'
import type { Store } from '@/lib/types'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface PageHeaderProps {
  title: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
  showPeriodFilter?: boolean
  onPeriodChange?: (selection: PeriodSelection) => void
  showStoreFilter?: boolean
  stores?: Store[]
  selectedStoreIds?: string[]
  onStoreChange?: (storeIds: string[]) => void
  actions?: React.ReactNode
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  showPeriodFilter = false,
  onPeriodChange,
  showStoreFilter = false,
  stores = [],
  selectedStoreIds = [],
  onStoreChange,
  actions,
}: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex flex-col gap-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 py-4">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="-ml-2" />
        <Separator orientation="vertical" className="h-6" />
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumb>
            <BreadcrumbList>
              {breadcrumbs.flatMap((item, index) => {
                const isLast = index === breadcrumbs.length - 1

                const nodes = [
                  <BreadcrumbItem key={`item-${index}`}>
                    {isLast ? (
                      <BreadcrumbPage>{item.label}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink href={item.href || '#'}>{item.label}</BreadcrumbLink>
                    )}
                  </BreadcrumbItem>,
                ]

                if (!isLast) {
                  nodes.push(<BreadcrumbSeparator key={`separator-${index}`} />)
                }

                return nodes
              })}
            </BreadcrumbList>
          </Breadcrumb>
        )}
      </div>
      
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {showStoreFilter && onStoreChange && (
            <StoreFilter
              stores={stores}
              selectedStoreIds={selectedStoreIds}
              onChange={onStoreChange}
            />
          )}
          {showPeriodFilter && onPeriodChange && (
            <AdvancedPeriodFilter onChange={onPeriodChange} />
          )}
          {actions}
        </div>
      </div>
    </header>
  )
}
