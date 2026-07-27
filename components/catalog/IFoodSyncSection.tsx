'use client'

import { useState, useEffect } from 'react'
import { RefreshCcw, Store, AlertCircle, CheckCircle2, Loader2, ScrollText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'

export function IFoodSyncSection() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [merchants, setMerchants] = useState<any[]>([])
  const [selectedMerchantId, setSelectedMerchantId] = useState('')
  const [logs, setLogs] = useState<{ type: 'info' | 'error' | 'success', message: string, timestamp: string }[]>([])
  const [testStatus, setTestStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const addLog = (type: 'info' | 'error' | 'success', message: string) => {
    setLogs(prev => [{ type, message, timestamp: new Date().toLocaleTimeString() }, ...prev])
  }

  const parseJsonResponse = async (response: Response) => {
    const contentType = response.headers.get('content-type') ?? ''
    if (!contentType.includes('application/json')) {
      const raw = await response.text()
      const short = raw.slice(0, 120).replace(/\s+/g, ' ').trim()
      throw new Error(`Resposta inválida do servidor (${response.status}): ${short}`)
    }

    return response.json()
  }

  const testConnection = async () => {
    setTestStatus('loading')
    addLog('info', 'Iniciando teste de conexão iFood...')
    try {
      const response = await fetch('/api/ifood/test-connection')
      const data = await parseJsonResponse(response)

      if (data.status === 'success') {
        setTestStatus('success')
        addLog('success', 'Conexão validada com sucesso!')
        loadMerchants()
      } else {
        setTestStatus('error')
        addLog('error', `Erro na conexão: ${data.message}`)
      }
    } catch (error) {
      setTestStatus('error')
      addLog('error', 'Falha ao contatar API de teste.')
    }
  }

  const loadMerchants = async () => {
    addLog('info', 'Buscando lojas vinculadas...')
    try {
      const response = await fetch('/api/ifood/merchants')
      const data = await parseJsonResponse(response)

      if (data.status === 'success') {
        setMerchants(data.merchants)
        addLog('success', `${data.merchants.length} lojas encontradas.`)
        if (data.merchants.length > 0) {
          setSelectedMerchantId(data.merchants[0].id)
        }
      } else {
        addLog('error', `Erro ao carregar lojas: ${data.message}`)
      }
    } catch (error) {
      addLog('error', 'Falha ao buscar lojas iFood.')
    }
  }

  const syncCatalog = async () => {
    setLoading(true)
    addLog('info', `Buscando cardápio na API do iFood...`)
    try {
      // 1. Buscar o catálogo atual na API do iFood
      const fetchResponse = await fetch(`/api/ifood/catalog?merchantId=${selectedMerchantId}`)
      const fetchData = await parseJsonResponse(fetchResponse)

      if (fetchData.status !== 'success') {
        addLog('error', `Erro ao buscar cardápio: ${fetchData.message}`)
        return
      }

      addLog('success', `Cardápio encontrado. Salvando no sistema...`)

      // 2. Salvar o catálogo recebido no Supabase
      const syncResponse = await fetch('/api/ifood/catalog/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchantId: selectedMerchantId,
          catalog: fetchData.catalog,
        }),
      })
      const syncData = await parseJsonResponse(syncResponse)

      if (syncData.status === 'success') {
        addLog('success', `Sincronização concluída! ${syncData.processedCategories ?? 0} categorias processadas.`)
        toast({
          title: 'Cardápio Sincronizado',
          description: `Categorias e itens atualizados com sucesso.`,
        })
      } else {
        addLog('error', `Erro ao salvar cardápio: ${syncData.message}`)
      }
    } catch (error) {
      const errorDetail = error instanceof Error
        ? `${error.message}${error.cause ? ` | Cause: ${JSON.stringify(error.cause)}` : ''}`
        : String(error);
      console.error('[iFood Sync] Erro técnico completo:', error);
      addLog('error', `Falha na comunicação: ${errorDetail}`)
    } finally {
      setLoading(false)
    }
  }
  const handleConnectStore = async () => {
    const merchant = merchants.find(m => m.id === selectedMerchantId)
    if (!merchant) return

    setLoading(true)
    addLog('info', `Vinculando loja ${merchant.name || merchant.corporateName} ao sistema...`)

    try {
      const res = await fetch('/api/ifood/connect-merchant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchantId: merchant.id,
          name: merchant.name || merchant.corporateName,
          status: 'active'
        })
      })
      const data = await parseJsonResponse(res)

      if (data.status === 'success') {
        addLog('success', 'Loja vinculada e disponível nos filtros globais!')
        toast({ title: 'Sucesso', description: 'Loja vinculada com sucesso!' })
        if (data.store_id && typeof window !== 'undefined') {
          window.localStorage.setItem('gdh:selectedStoreIds', JSON.stringify([data.store_id]))
          window.dispatchEvent(new CustomEvent('gdh:preferred-store', { detail: { storeId: data.store_id } }))
          addLog('success', 'Loja definida como filtro ativo global.')
        }
      } else {
        addLog('error', `Erro ao vincular: ${data.message}`)
      }
    } catch (err) {
      addLog('error', 'Falha ao processar vínculo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="border-red-100 bg-red-50/30">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg flex items-center gap-2">
              <Store className="h-5 w-5 text-red-600" />
              Integração iFood Developer
            </CardTitle>
            <CardDescription>
              Valide sua conexão e sincronize o cardápio da loja de teste.
            </CardDescription>
          </div>
          <Badge variant={testStatus === 'success' ? 'default' : 'outline'} className={testStatus === 'success' ? 'bg-green-100 text-green-700 hover:bg-green-100 border-green-200' : ''}>
            {testStatus === 'success' ? 'Conectado' : testStatus === 'error' ? 'Erro' : 'Não validado'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={testConnection}
                disabled={testStatus === 'loading'}
              >
                {testStatus === 'loading' ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCcw className="h-4 w-4 mr-2" />}
                Testar Conexão
              </Button>

              {testStatus === 'success' && selectedMerchantId && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleConnectStore}
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Vincular Loja ao Sistema
                </Button>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500">Selecione a Loja iFood</label>
              <div className="flex gap-2">
                <div className="flex-1 min-w-0">
                  <Select value={selectedMerchantId} onValueChange={setSelectedMerchantId} disabled={merchants.length === 0}>
                    <SelectTrigger className="bg-white w-full">
                      <SelectValue placeholder="Nenhuma loja carregada" />
                    </SelectTrigger>
                    <SelectContent>
                      {merchants.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.name || m.corporateName} ({m.id})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  onClick={syncCatalog}
                  disabled={loading || !selectedMerchantId}
                  className="bg-red-600 hover:bg-red-700 text-white shrink-0"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCcw className="h-4 w-4 mr-2" />}
                  Sincronizar
                </Button>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-gray-900 p-4 font-mono text-xs text-gray-300 h-[180px] flex flex-col">
            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-800 text-gray-500">
              <ScrollText className="h-3 w-3" />
              Logs da Integração
            </div>
            <div className="overflow-y-auto flex-1 space-y-1 scrollbar-thin scrollbar-thumb-gray-800">
              {logs.length === 0 ? (
                <div className="text-gray-600 italic">Aguardando ações...</div>
              ) : (
                logs.map((log, i) => (
                  <div key={i} className="flex gap-2">
                    <span className="text-gray-600 text-[10px] whitespace-nowrap">[{log.timestamp}]</span>
                    <span className={
                      log.type === 'error' ? 'text-red-400' :
                        log.type === 'success' ? 'text-green-400' : 'text-blue-300'
                    }>
                      {log.message}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
