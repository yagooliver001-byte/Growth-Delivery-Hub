import { NextRequest, NextResponse } from 'next/server';
import { ifoodService } from '@/lib/ifood.service';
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

    // Fetch merchants from iFood
    const merchants = await ifoodService.getMerchants(organizationId);

    if (!merchants || merchants.length === 0) {
      return NextResponse.json({ 
        status: 'success', 
        message: 'Nenhuma loja retornada pela API do iFood.', 
        syncCount: 0 
      });
    }

    // Prepare data for upsert
    const upsertData = merchants.map(m => ({
      organization_id: organizationId,
      merchant_id: m.id,
      name: m.name || m.corporateName,
      status: 'AVAILABLE', // Assuming available by default
      connected: true,
      last_sync_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));

    // Save to database
    const { error: dbError } = await supabase
      .from('ifood_connected_merchants')
      .upsert(upsertData, { 
        onConflict: 'organization_id, merchant_id'
      });

    if (dbError) {
      console.error('[API] Erro ao salvar lojas no banco:', dbError);
      throw new Error('Falha ao salvar as lojas sincronizadas.');
    }

    return NextResponse.json({
      status: 'success',
      syncCount: merchants.length,
      merchants: upsertData
    });
  } catch (error: any) {
    console.error('[API] Erro ao sincronizar lojas:', error);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}

// Suporte temporário para testes no navegador
export async function GET(request: NextRequest) {
  return POST(request);
}
