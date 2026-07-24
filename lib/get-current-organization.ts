import { createClient } from '@/lib/supabase/server';
import { NextRequest } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

export async function getCurrentOrganizationId(request?: NextRequest): Promise<string | null> {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error('[Helper] Usuário não autenticado no auth.getUser()');
      return null;
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('[Helper] SUPABASE_SERVICE_ROLE_KEY não configurada');
      return null;
    }

    // Cliente com permissões totais para garantir busca e criação
    const supabaseAdmin = createSupabaseClient(supabaseUrl, supabaseServiceKey);

    // 1. Tentar ler do cookie se houver request (Cache rápido)
    if (request) {
      const savedOrgId = request.cookies.get('gdh_current_org')?.value;
      if (savedOrgId) {
        // Validar se o ID no cookie é real e o usuário tem acesso
        const { data: validOrg } = await supabaseAdmin
          .from('organization_users')
          .select('organization_id')
          .eq('user_id', user.id)
          .eq('organization_id', savedOrgId)
          .eq('status', 'active')
          .maybeSingle();
        
        if (validOrg) return savedOrgId;
      }
    }

    // 2. Buscar em organization_users pelo user_id logado
    const { data: orgUsers, error: orgUsersError } = await supabaseAdmin
      .from('organization_users')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('status', 'active');
      
    if (orgUsers && orgUsers.length > 0) {
      return orgUsers[0].organization_id;
    }

    // 3. Buscar em organizations onde o usuário é owner via organization_users
    // (A busca direta em organizations.owner_id foi removida pois o schema pode não conter esta coluna e já usamos organization_users)
    const { data: ownedOrgs } = await supabaseAdmin
      .from('organization_users')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('role', 'owner')
      .eq('status', 'active');
      
    if (ownedOrgs && ownedOrgs.length > 0) {
      return ownedOrgs[0].organization_id;
    }

    // Debug info for logs before auto-creation fails or proceeds
    console.log('[Helper] Organização não encontrada. Iniciando criação automática para:', {
      user_id: user.id,
      email: user.email,
      org_users_found: orgUsers?.length || 0,
      owned_orgs_found: ownedOrgs?.length || 0
    });

    // 4. Fallback: Criar organização automaticamente
    let newOrgId = null;
    try {
      const newOrgData = {
        name: "Growth Delivery Hub",
        slug: "growth-delivery-hub", 
        status: "active"
      };

      let { data: newOrg, error: createError } = await supabaseAdmin
        .from('organizations')
        .insert(newOrgData)
        .select('id')
        .single();

      if (createError && createError.code === '23505') {
        const uniqueSlug = `growth-delivery-hub-${user.id.substring(0, 5)}`;
        const { data: retryOrg, error: retryError } = await supabaseAdmin
          .from('organizations')
          .insert({ ...newOrgData, slug: uniqueSlug })
          .select('id')
          .single();
        
        newOrg = retryOrg;
        createError = retryError;
      }

      if (newOrg) {
        newOrgId = newOrg.id;
        // 5. Vincular usuário à nova organização como owner
        await supabaseAdmin
          .from('organization_users')
          .insert({
            organization_id: newOrg.id,
            user_id: user.id,
            role: 'owner',
            status: 'active'
          });
        
        console.log('[Helper] Organização criada e vinculada com sucesso:', newOrgId);
      }
    } catch (e) {
      console.error('[Helper] Erro ao criar organização fallback:', e);
    }

    return newOrgId;

  } catch (err) {
    console.error('[Helper] Erro inesperado no getCurrentOrganizationId:', err);
    return null;
  }
}

