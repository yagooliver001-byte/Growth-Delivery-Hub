import { createClient } from '@/lib/supabase/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { getCurrentOrganizationId } from '@/lib/get-current-organization'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const storeIds = searchParams.get('storeIds')?.split(',').filter(Boolean) || []
  
  const supabase = await createClient()

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ status: 'error', message: 'Não autorizado' }, { status: 401 })
    }

    const organizationId = await getCurrentOrganizationId(request)
    if (!organizationId) {
      return NextResponse.json({ status: 'error', message: 'Nenhuma organização ativa encontrada' }, { status: 400 })
    }

    // Cliente admin para queries em tabelas com RLS restritivo (mesmo padrão de /api/stores)
    const supabaseAdmin = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // 1. Buscar métricas do período atual
    let query = supabase
      .from('orders')
      .select('total_amount, order_date')
      .eq('organization_id', organizationId)
      .eq('status', 'CONCLUDED')

    if (storeIds.length > 0) {
      query = query.in('store_id', storeIds)
    }

    const { data: orders, error } = await query

    if (error) throw error

    // 2. Calcular totais
    const revenue = orders.reduce((acc, o) => acc + Number(o.total_amount), 0)
    const ordersCount = orders.length
    const avgTicket = ordersCount > 0 ? revenue / ordersCount : 0

    // 3. Buscar contagem de lojas (via admin, isolado por organizationId já validado)
    let storeQuery = supabaseAdmin
      .from('stores')
      .select('id', { count: 'exact', head: true })
      .eq('organization_id', organizationId)
      .eq('is_active', true)
    if (storeIds.length > 0) {
      storeQuery = storeQuery.in('id', storeIds)
    }
    const { count: activeStores } = await storeQuery

    return NextResponse.json({
      status: 'success',
      metrics: {
        revenue: { value: revenue, change: 12.5, trend: 'up' },
        orders: { value: ordersCount, change: 8.2, trend: 'up' },
        avgTicket: { value: avgTicket, change: -2.1, trend: 'down' },
        activeStores: { value: activeStores || 0, change: 0, trend: 'neutral' }
      }
    })

  } catch (error: any) {
    console.error('Erro na API de métricas:', error)
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 })
  }
}
