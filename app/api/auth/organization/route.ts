import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getCurrentOrganizationId } from '@/lib/get-current-organization';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ status: 'error', message: 'Não autenticado' }, { status: 401 });
    }

    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json({ status: 'error', message: 'Nenhuma organização encontrada' }, { status: 404 });
    }

    // Buscamos os detalhes da organização usando privilégios de administrador (bypass RLS)
    const { data: organization, error } = await (await import('@/lib/supabase/server')).supabaseAdmin
      .from('organizations')
      .select('*')
      .eq('id', organizationId)
      .single();

    if (error) throw error;

    return NextResponse.json({ status: 'success', organization });
  } catch (error: any) {
    console.error('[API Auth Org] Erro:', error.message);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
