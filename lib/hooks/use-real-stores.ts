import { useState, useEffect } from 'react'

const STORE_SELECTION_KEY = 'gdh:selectedStoreIds'

export function useRealStores() {
  const [stores, setStores] = useState<any[]>([])
  const [selectedStoreIds, setSelectedStoreIds] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStores = async () => {
      setIsLoading(true)
      try {
        const res = await fetch('/api/stores')
        const data = await res.json()
        if (data.status === 'success') {
          const mappedStores = data.stores.map((s: any) => ({
            ...s,
            isActive: s.status === 'active',
            platform: s.source || 'manual'
          }))
          const activeStoreIds = mappedStores.filter((s: any) => s.isActive).map((s: any) => s.id)
          const savedSelectionRaw = typeof window !== 'undefined' ? window.localStorage.getItem(STORE_SELECTION_KEY) : null
          let nextSelection: string[] = activeStoreIds

          if (savedSelectionRaw) {
            try {
              const savedSelection = JSON.parse(savedSelectionRaw)
              if (Array.isArray(savedSelection)) {
                const validSaved = savedSelection.filter((id: string) => activeStoreIds.includes(id))
                if (validSaved.length > 0) {
                  nextSelection = validSaved
                }
              }
            } catch {
              // Ignore invalid local storage and fallback to all active stores
            }
          }

          setStores(mappedStores)
          setSelectedStoreIds(nextSelection)
        }
      } catch (err) {
        console.error('Erro ao buscar lojas reais:', err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchStores()
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(STORE_SELECTION_KEY, JSON.stringify(selectedStoreIds))
  }, [selectedStoreIds])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const onPreferredStore = (event: Event) => {
      const customEvent = event as CustomEvent<{ storeId?: string }>
      const preferredStoreId = customEvent.detail?.storeId
      if (!preferredStoreId) return

      setSelectedStoreIds([preferredStoreId])
      window.localStorage.setItem(STORE_SELECTION_KEY, JSON.stringify([preferredStoreId]))
    }

    window.addEventListener('gdh:preferred-store', onPreferredStore as EventListener)
    return () => window.removeEventListener('gdh:preferred-store', onPreferredStore as EventListener)
  }, [])

  return {
    stores,
    selectedStoreIds,
    setSelectedStoreIds,
    isLoading
  }
}
