import { supabaseAdmin } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { ifoodEventsService } from '@/lib/ifood.events.service'
import { ifoodService } from '@/lib/ifood.service'

export async function POST(request: Request) {
  try {
    // 1. Buscar as lojas do sistema vinculadas ao iFood
    const { data: stores, error: sError } = await supabaseAdmin
      .from('stores')
      .select('id, organization_id, ifood_merchant_id, name')
      .not('ifood_merchant_id', 'is', null)

    if (sError || !stores || stores.length === 0) {
      return NextResponse.json({ status: 'error', message: 'Nenhuma loja iFood configurada.' }, { status: 400 })
    }

    // Função para processar uma única loja (Pedidos + Cardápio)
    const syncStore = async (store: any) => {
      const results: any = { merchant: store.name, ordersSynced: 0, catalogSynced: false, status: 'success' };
      
      try {
        // --- PARTE 1: PEDIDOS ---
        const events = await ifoodEventsService.pollEvents(store.organization_id, store.ifood_merchant_id!)
        if (events.length > 0) {
          const uniqueOrderIds = Array.from(new Set(events.map(e => e.orderId)))
          
          await Promise.all(uniqueOrderIds.map(async (orderId) => {
            try {
              const orderDetails = await ifoodEventsService.getOrderDetails(store.organization_id, orderId)
              const totalAmount = (orderDetails?.payments?.prepaid || 0) + (orderDetails?.payments?.pending || 0)

              await supabaseAdmin.from('orders').upsert({
                organization_id: store.organization_id,
                store_id: store.id,
                external_id: orderId,
                total_amount: totalAmount,
                order_date: orderDetails.createdAt || new Date().toISOString(),
                status: 'CONCLUDED'
              }, { onConflict: 'external_id' })
              
              results.ordersSynced++
            } catch (err) {
              console.error(`Erro no pedido ${orderId}:`, err)
            }
          }))
        } else {
          results.status = 'no_events';
        }

        // --- PARTE 2: CARDÁPIO (NOVO) ---
        try {
          const catalog = await ifoodService.getFullCatalog(store.organization_id, store.ifood_merchant_id!);
          if (catalog && Array.isArray(catalog)) {
             // Chamamos a lógica de sincronização interna (usando as chaves locais)
             const syncRes = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('localhost') ? 'http://localhost:3000' : 'https://' + request.headers.get('host')}/api/ifood/catalog/sync`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ merchantId: store.ifood_merchant_id, catalog })
             });
             if (syncRes.ok) results.catalogSynced = true;
          }
        } catch (catErr) {
          console.warn(`[Sync] Falha ao sincronizar cardápio para ${store.name}:`, catErr);
        }

        return results;
      } catch (err: any) {
        return { merchant: store.name, error: err.message, status: 'error' }
      }
    }

    // Processar todas as lojas em paralelo (Promise.allSettled)
    const rawResults = await Promise.allSettled(stores.map(store => syncStore(store)))
    const syncResults = rawResults.map(r => r.status === 'fulfilled' ? r.value : { status: 'failed', error: r.reason })

    return NextResponse.json({
      status: 'success',
      message: 'Sincronização completa (Pedidos e Cardápio) concluída.',
      results: syncResults
    })

  } catch (error: any) {
    console.error('Erro na sincronização:', error)
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 })
  }
}
