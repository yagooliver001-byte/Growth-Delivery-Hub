'use client'

import { useState, useEffect } from 'react'
import { ShoppingBag, RefreshCcw, Loader2, Clock, MapPin, ChevronRight, AlertCircle, Info, Store } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import Link from 'next/link'

export function IFoodOrdersRealtime() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [events, setEvents] = useState<any[]>([])
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null)
  const [viewingOrder, setViewingOrder] = useState(false)
  const [orderLoading, setOrderLoading] = useState(false)
  const [hasConfiguredMerchants, setHasConfiguredMerchants] = useState<boolean | null>(null)

  useEffect(() => {
    checkMerchants()
  }, [])

  const checkMerchants = async () => {
    try {
      const res = await fetch('/api/ifood/connected-merchants')
      const data = await res.json()
      if (data.status === 'success' && data.merchants && data.merchants.length > 0) {
        setHasConfiguredMerchants(true)
      } else {
        setHasConfiguredMerchants(false)
      }
    } catch (err) {
      console.error('Erro ao verificar lojas', err)
      setHasConfiguredMerchants(false)
    }
  }

  const fetchEvents = async () => {
    if (!hasConfiguredMerchants) return;
    
    setLoading(true)
    try {
      const response = await fetch('/api/ifood/events/polling')
      const data = await response.json()
      
      if (data.status === 'success') {
        setEvents(data.events || [])
        if (data.events?.length === 0) {
          toast({
            title: 'Sem novos eventos',
            description: 'Não há pedidos ou eventos pendentes no momento.',
          })
        }
      } else {
        toast({
          title: 'Erro no Polling',
          description: data.message || 'Falha ao buscar eventos do iFood.',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Erro de Conexão',
        description: 'Não foi possível conectar à API de eventos.',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchOrderDetails = async (orderId: string) => {
    setOrderLoading(true)
    setViewingOrder(true)
    try {
      const response = await fetch(`/api/ifood/orders/${orderId}`)
      const data = await response.json()
      
      if (data.status === 'success') {
        setSelectedOrder(data.order)
      } else {
        toast({
          title: 'Erro ao buscar pedido',
          description: data.message || 'Não foi possível carregar os detalhes do pedido.',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Erro de Conexão',
        description: 'Falha ao buscar detalhes do pedido.',
        variant: 'destructive'
      })
    } finally {
      setOrderLoading(false)
    }
  }

  return (
    <>
      <Card className="border-red-100 bg-white/50 backdrop-blur-sm">
        <CardHeader className="pb-3 border-b border-red-50">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-red-600" />
                Pedidos em Tempo Real (iFood)
              </CardTitle>
              <CardDescription>
                Acompanhe o status e eventos dos pedidos da sua loja.
              </CardDescription>
            </div>
            {hasConfiguredMerchants === true && (
              <Button 
                size="sm" 
                onClick={fetchEvents} 
                disabled={loading}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCcw className="h-4 w-4 mr-2" />}
                Buscar Pedidos
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[300px]">
            {hasConfiguredMerchants === null ? (
              <div className="flex flex-col items-center justify-center h-full py-12 text-gray-400">
                <Loader2 className="h-8 w-8 animate-spin mb-3 text-red-300" />
                <p className="text-sm">Verificando integração...</p>
              </div>
            ) : hasConfiguredMerchants === false ? (
              <div className="flex flex-col items-center justify-center h-full py-12 px-4 text-center">
                <div className="bg-red-50 p-4 rounded-full mb-4">
                  <Store className="h-8 w-8 text-red-500" />
                </div>
                <p className="text-sm font-medium text-gray-900 mb-1">Integração pendente</p>
                <p className="text-xs text-gray-500 mb-6 max-w-[250px]">
                  Vincule sua conta iFood para receber pedidos em tempo real no dashboard.
                </p>
                <Link href="/sistema/integracoes/ifood">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-md">
                    Configurar Integração iFood
                  </Button>
                </Link>
              </div>
            ) : events.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-12 text-gray-400">
                <Clock className="h-10 w-10 mb-3 opacity-20" />
                <p className="text-sm">Nenhum evento recente encontrado.</p>
                <p className="text-xs">Clique em "Buscar Pedidos" para atualizar.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {events.map((event) => (
                  <div 
                    key={event.id} 
                    className="p-4 hover:bg-gray-50/50 transition-colors cursor-pointer flex items-center justify-between group"
                    onClick={() => fetchOrderDetails(event.orderId)}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-gray-700">#{event.orderId.substring(0, 8)}</span>
                        <Badge variant="outline" className="text-[10px] uppercase bg-white">
                          {event.fullCode}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(event.createdAt).toLocaleTimeString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          Loja: {event.merchantId.substring(0, 8)}...
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-red-500 transition-colors" />
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      <Dialog open={viewingOrder} onOpenChange={setViewingOrder}>
        <DialogContent className="max-w-2xl bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-red-600" />
              Detalhes do Pedido
            </DialogTitle>
            <DialogDescription>
              Informações completas do pedido vindo da API do iFood.
            </DialogDescription>
          </DialogHeader>

          {orderLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-10 w-10 animate-spin text-red-600 mb-4" />
              <p className="text-sm text-gray-500">Buscando dados do iFood...</p>
            </div>
          ) : selectedOrder ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-gray-50 p-4 border border-gray-100">
                  <p className="text-xs text-gray-500 mb-1">ID do Pedido</p>
                  <p className="font-mono text-sm font-bold">{selectedOrder.id}</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-4 border border-gray-100">
                  <p className="text-xs text-gray-500 mb-1">Status Atual</p>
                  <Badge variant="default" className="bg-green-600">
                    {selectedOrder.displayId} - {selectedOrder.orderType}
                  </Badge>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <Info className="h-4 w-4 text-blue-500" />
                  JSON Completo (Debug)
                </h4>
                <div className="rounded-lg bg-gray-900 p-4 overflow-hidden">
                  <ScrollArea className="h-[200px]">
                    <pre className="text-xs text-gray-300 font-mono">
                      {JSON.stringify(selectedOrder, null, 2)}
                    </pre>
                  </ScrollArea>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-red-500">
              <AlertCircle className="h-10 w-10 mb-3" />
              <p className="text-sm">Erro ao carregar detalhes.</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
