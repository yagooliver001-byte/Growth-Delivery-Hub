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
      return NextResponse.json({ status: 'error', message: 'Nenhuma organização ativa encontrada' }, { status: 400 });
    }

    const body = await request.json();
    const { merchantId } = body;

    if (!merchantId) {
      return NextResponse.json({ status: 'error', message: 'ID da loja (merchantId) é obrigatório' }, { status: 400 });
    }

    const { error } = await supabase
      .from('ifood_connected_merchants')
      .delete()
      .match({ organization_id: organizationId, merchant_id: merchantId });

    if (error) {
      console.error('[API] Erro ao desconectar loja:', error.message);
      return NextResponse.json({ status: 'error', message: 'Erro ao remover vínculo da loja' }, { status: 500 });
    }

    return NextResponse.json({ status: 'success', message: 'Loja desconectada com sucesso' });
  } catch (error: any) {
    console.error('[API] Erro inesperado em disconnect-merchant:', error.message);
    return NextResponse.json({ status: 'error', message: 'Falha técnica ao desconectar loja' }, { status: 500 });
  }
}
