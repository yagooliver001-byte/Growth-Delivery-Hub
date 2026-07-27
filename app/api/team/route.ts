import { NextRequest, NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { getCurrentOrganizationId } from '@/lib/get-current-organization';
import { createClient } from '@/lib/supabase/server';

function getSupabaseAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createSupabaseClient(supabaseUrl, supabaseServiceKey);
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ status: 'error', message: 'Não autorizado' }, { status: 401 });
    }

    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json({ status: 'success', team: [] });
    }

    const supabaseAdmin = getSupabaseAdmin();

    // Buscar os membros da organização (com perfil)
    const { data: users, error } = await supabaseAdmin
      .from('organization_users')
      .select(`
        user_id, 
        role, 
        profiles (
          id, 
          full_name, 
          email, 
          avatar_url
        )
      `)
      .eq('organization_id', organizationId);

    if (error) {
      console.error('[API Team] Erro ao buscar equipe:', error);
      throw new Error('Falha ao buscar equipe.');
    }

    // Como profiles é FK única (espera-se), extraímos os dados
    const team = users?.map(u => {
      // profiles can be array if it's considered one-to-many, but usually one-to-one
      const profile = Array.isArray(u.profiles) ? u.profiles[0] : u.profiles;
      return {
        id: u.user_id,
        role: u.role,
        name: profile?.full_name || profile?.email || 'Usuário Sem Nome',
        email: profile?.email,
        avatar_url: profile?.avatar_url
      }
    }) || [];

    return NextResponse.json({ status: 'success', team });
  } catch (error: any) {
    console.error('[API Team] Erro:', error);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
