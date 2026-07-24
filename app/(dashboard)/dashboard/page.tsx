'use client'

import { useState, useEffect } from 'react'
import { DollarSign, ShoppingBag, TrendingUp, Store, RefreshCcw } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { MetricCard } from '@/components/metric-card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import { AlertsList } from '@/components/dashboard/alerts-list'
import { PrioritiesList } from '@/components/dashboard/priorities-list'
import { RevenueChart } from '@/components/dashboard/revenue-chart'
import { FunnelChart } from '@/components/dashboard/funnel-chart'
import { IFoodOrdersRealtime } from '@/components/dashboard/IFoodOrdersRealtime'
import { dashboardMetrics, alerts, priorities, revenueChartData, funnelData } from '@/lib/mock-data'
import { useSettings } from '@/components/settings-provider'
import { useRealStores } from '@/lib/hooks/use-real-stores'
import type { PeriodSelection } from '@/components/advanced-period-filter'

export default function DashboardPage() {
  const { stores: realStores, selectedStoreIds, setSelectedStoreIds, isLoading: isStoresLoading } = useRealStores()
  const [isLoading, setIsLoading] = useState(true)
  const [metrics, setMetrics] = useState<any>(null)
  const [periodSelection, setPeriodSelection] = useState<PeriodSelection>({ type: 'week', periodA: '' })
  const { t } = useSettings()
  const { toast } = useToast()

  useEffect(() => {
    const fetchMetrics = async () => {
      setIsLoading(true)
      try {
        const storeParams = selectedStoreIds.length > 0 ? `?storeIds=${selectedStoreIds.join(',')}` : ''
        const res = await fetch(`/api/dashboard/metrics${storeParams}`)
        const data = await res.json()
        if (data.status === 'success') {
          setMetrics(data.metrics)
        }
      } catch (err) {
        console.error('Erro ao buscar métricas:', err)
      } finally {
        setIsLoading(false)
      }
    }

    if (!isStoresLoading) {
      fetchMetrics()
    }
  }, [selectedStoreIds, isStoresLoading])

  const handlePeriodChange = (selection: PeriodSelection) => {
    setPeriodSelection(selection)
  }

  const handleStoreChange = (storeIds: string[]) => {
    setSelectedStoreIds(storeIds)
  }

  const handleSyncIFood = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/ifood/orders/vincular-pedidos', { method: 'POST' })
      const data = await res.json()
      if (data.status === 'success') {
        // Recarregar métricas após sincronizar
        const storeParams = selectedStoreIds.length > 0 ? `?storeIds=${selectedStoreIds.join(',')}` : ''
        const metricsRes = await fetch(`/api/dashboard/metrics${storeParams}`)
        const metricsData = await metricsRes.json()
        setMetrics(metricsData.metrics)
        
        toast({
          title: 'Sincronização concluída',
          description: 'Os dados do iFood foram atualizados com sucesso.',
        })
      }
    } catch (err) {
      console.error('Erro ao sincronizar iFood:', err)
    } finally {
      setIsLoading(false)
    }
  }

  // Fallback para métricas iniciais
  const displayMetrics = metrics || dashboardMetrics

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title={t('dashboard.title')}
        description={t('dashboard.description')}
        breadcrumbs={[
          { label: 'Growth Delivery Hub', href: '/dashboard' },
          { label: t('dashboard.title') },
        ]}
        showPeriodFilter
        onPeriodChange={handlePeriodChange}
        showStoreFilter
        stores={realStores}
        selectedStoreIds={selectedStoreIds}
        onStoreChange={handleStoreChange}
        actions={
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleSyncIFood}
            disabled={isLoading}
            className="gap-2 border-red-200 text-red-600 hover:bg-red-50"
          >
            <RefreshCcw className={cn("h-4 w-4", isLoading && "animate-spin")} />
            Sincronizar iFood
          </Button>
        }
      />

      <main className="flex-1 p-6">
        <div className="flex flex-col gap-6">
          {/* Metrics Grid */}
          <section>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                title={t('dashboard.faturamentoTotal')}
                value={displayMetrics.revenue.value}
                change={displayMetrics.revenue.change}
                trend={displayMetrics.revenue.trend}
                icon={DollarSign}
                format="currency"
                isLoading={isLoading}
              />
              <MetricCard
                title={t('dashboard.pedidos')}
                value={displayMetrics.orders.value}
                change={displayMetrics.orders.change}
                trend={displayMetrics.orders.trend}
                icon={ShoppingBag}
                format="number"
                isLoading={isLoading}
              />
              <MetricCard
                title={t('dashboard.ticketMedio')}
                value={displayMetrics.avgTicket.value}
                change={displayMetrics.avgTicket.change}
                trend={displayMetrics.avgTicket.trend}
                icon={TrendingUp}
                format="currency"
                isLoading={isLoading}
              />
              <MetricCard
                title={t('dashboard.lojasAtivas')}
                value={displayMetrics.activeStores.value}
                change={displayMetrics.activeStores.change}
                trend={displayMetrics.activeStores.trend}
                icon={Store}
                format="number"
                isLoading={isLoading}
              />
            </div>
          </section>
          
          {/* Resto das seções (Gráficos, etc) continuam aqui... */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PrioritiesList priorities={priorities} isLoading={isLoading} />
            <AlertsList alerts={alerts} isLoading={isLoading} />
          </section>

          <section>
            <IFoodOrdersRealtime />
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RevenueChart data={revenueChartData} isLoading={isLoading} />
            <FunnelChart data={funnelData} isLoading={isLoading} />
          </section>
        </div>
      </main>
    </div>
  )
}
