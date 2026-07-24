import { NextRequest, NextResponse } from 'next/server';
import { ifoodService } from '@/lib/ifood.service';
import { getCurrentOrganizationId } from '@/lib/get-current-organization';

export async function GET(request: NextRequest) {
  try {
    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
      const { createClient: createSupabaseClient } = await import('@/lib/supabase/server');
      const supabase = await createSupabaseClient();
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

    const merchants = await ifoodService.getMerchants(organizationId);
    
    return NextResponse.json({
      status: 'success',
      count: merchants.length,
      merchants
    });
  } catch (error: any) {
    console.error('[API] Erro ao listar lojas iFood:', error.message);
    return NextResponse.json({
      status: 'error',
      message: error.message
    }, { status: 500 });
  }
}
