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
    const { clientId, clientSecret } = body;

    if (!clientId || !clientSecret) {
      return NextResponse.json({ status: 'error', message: 'Client ID e Client Secret são obrigatórios' }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('[API] Falta variável de ambiente SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY');
      return NextResponse.json({ status: 'error', message: 'Erro de configuração do servidor' }, { status: 500 });
    }

    const { createClient: createSupabaseClient } = await import('@supabase/supabase-js');
    const supabaseAdmin = createSupabaseClient(supabaseUrl, supabaseServiceKey);

    const upsertData = {
      organization_id: organizationId,
      client_id: clientId,
      client_secret: clientSecret,
      updated_at: new Date().toISOString()
    };

    console.log("[iFood] Credenciais recebidas para processamento:", { 
      organization_id: organizationId, 
      client_id: clientId,
      has_secret: !!clientSecret 
    });

    const { data, error: dbError } = await supabaseAdmin
      .from('ifood_credentials')
      .upsert(upsertData, { onConflict: 'organization_id' })
      .select('id')
      .single();

    if (dbError) {
      console.error('[iFood] Erro REAL do Supabase ao salvar credenciais:', dbError);
      return NextResponse.json({ 
        status: 'error', 
        message: 'Erro no banco de dados ao salvar as credenciais', 
        details: dbError 
      }, { status: 500 });
    }

    console.log("[iFood] Resultado do upsert: SUCESSO", { credential_id: data?.id });

    return NextResponse.json({ 
      status: 'success', 
      inserted: true,
      organization_id: organizationId,
      credential_id: data?.id
    });
  } catch (error: any) {
    console.error('[API] Erro interno:', error);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
