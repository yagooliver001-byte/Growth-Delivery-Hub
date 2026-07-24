import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getCurrentOrganizationId } from '@/lib/get-current-organization';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ status: 'error', message: 'Não autorizado' }, { status: 401 });
    }

    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
       const { data: { user: debugUser } } = await supabase.auth.getUser();
       return NextResponse.json({ 
         status: 'error', 
         message: 'Nenhuma organização ativa encontrada',
         debug: {
           user_id: debugUser?.id,
           email: debugUser?.email
         }
       }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const { createClient: createSupabaseClient } = await import('@supabase/supabase-js');
    const supabaseAdmin = createSupabaseClient(supabaseUrl, supabaseServiceKey);

    // Fetch connected merchants directly using service role to ensure all are listed
    const { data: merchants, error } = await supabaseAdmin
      .from('ifood_connected_merchants')
      .select('*')
      .eq('organization_id', organizationId)
      .eq('connected', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[API] Erro ao buscar lojas conectadas do banco:', error);
      throw new Error('Falha ao buscar lojas conectadas.');
    }

    // Fetch corresponding stores to get store_id
    const { data: stores } = await supabaseAdmin
      .from('stores')
      .select('id, ifood_merchant_id')
      .eq('organization_id', organizationId)
      .eq('source', 'ifood');

    const merchantsWithStoreId = (merchants || []).map(merchant => {
      const store = stores?.find(s => s.ifood_merchant_id === merchant.merchant_id);
      return {
        ...merchant,
        store_id: store?.id
      };
    });

    return NextResponse.json({
      status: 'success',
      merchants: merchantsWithStoreId
    });
  } catch (error: any) {
    console.error('[API] Erro ao buscar lojas conectadas:', error);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
