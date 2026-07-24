import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getCurrentOrganizationId } from '@/lib/get-current-organization';

export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { merchantId, name, status } = body;

    if (!merchantId || !name) {
      return NextResponse.json({ status: 'error', message: 'Merchant ID e Nome são obrigatórios' }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const { createClient: createSupabaseClient } = await import('@supabase/supabase-js');
    const supabaseAdmin = createSupabaseClient(supabaseUrl, supabaseServiceKey);

    // 1. Salvar em ifood_connected_merchants (Tabela técnica de integração)
    const ifoodUpsert = {
      organization_id: organizationId,
      merchant_id: merchantId,
      name: name,
      status: 'active',
      connected: true,
      last_sync_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { error: ifoodError } = await supabaseAdmin
      .from('ifood_connected_merchants')
      .upsert(ifoodUpsert, { onConflict: 'organization_id,merchant_id' });

    if (ifoodError) {
      console.error('[API] Erro ao salvar em ifood_connected_merchants:', ifoodError);
      throw new Error('Falha técnica ao registrar vínculo iFood.');
    }

    // 2. Salvar em stores (Tabela global do sistema para filtros e abas)
    const storeUpsert = {
      organization_id: organizationId,
      name: name,
      ifood_merchant_id: merchantId,
      status: 'active',
      source: 'ifood',
      updated_at: new Date().toISOString()
    };

    const { data: storeRow, error: storeError } = await supabaseAdmin
      .from('stores')
      .upsert(storeUpsert, { onConflict: 'organization_id,ifood_merchant_id' })
      .select('id')
      .single();

    if (storeError) {
      console.error('[API] Erro ao salvar na tabela stores:', storeError);
      throw new Error('Falha ao salvar a loja no sistema. Verifique o schema da tabela stores.');
    }

    return NextResponse.json({ 
      status: 'success', 
      message: 'Loja conectada com sucesso',
      merchant_id: merchantId,
      store_id: storeRow?.id ?? null
    });
  } catch (error: any) {
    console.error('[API] Erro interno:', error);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
