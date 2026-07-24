import { NextRequest, NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { getCurrentOrganizationId } from '@/lib/get-current-organization';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ status: 'error', message: 'Não autorizado' }, { status: 401 });
    }

    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json({ status: 'success', stores: [] });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const supabaseAdmin = createSupabaseClient(supabaseUrl, supabaseServiceKey);

    const { data: stores, error } = await supabaseAdmin
      .from('stores')
      .select('*')
      .eq('organization_id', organizationId)
      .eq('status', 'active')
      .order('name', { ascending: true });

    if (error) {
      console.error('[API] Erro ao buscar lojas:', error);
      throw new Error('Falha ao buscar lojas no banco de dados.');
    }

    return NextResponse.json({
      status: 'success',
      stores: stores || []
    });
  } catch (error: any) {
    console.error('[API] Erro ao carregar lojas:', error);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
