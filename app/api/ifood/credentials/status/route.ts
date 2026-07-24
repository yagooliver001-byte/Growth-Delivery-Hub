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

    const { data: creds, error } = await supabaseAdmin
      .from('ifood_credentials')
      .select('updated_at')
      .eq('organization_id', organizationId)
      .maybeSingle();

    if (error || !creds) {
      return NextResponse.json({ status: 'success', hasCredentials: false });
    }

    return NextResponse.json({ 
      status: 'success', 
      hasCredentials: true,
      updated_at: creds.updated_at
    });
  } catch (error: any) {
    console.error('[API] Erro ao verificar status das credenciais:', error);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
