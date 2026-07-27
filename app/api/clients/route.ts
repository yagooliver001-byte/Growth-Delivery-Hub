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
      return NextResponse.json({ status: 'success', clients: [] });
    }

    const supabaseAdmin = getSupabaseAdmin();

    const { data: clients, error } = await supabaseAdmin
      .from('clients')
      .select('*, responsible:profiles!clients_responsible_id_fkey(full_name, email)')
      .eq('organization_id', organizationId)
      .order('name', { ascending: true });

    if (error) {
      console.error('[API Clients] Erro ao buscar clientes:', error);
      throw new Error('Falha ao buscar clientes.');
    }

    return NextResponse.json({ status: 'success', clients: clients || [] });
  } catch (error: any) {
    console.error('[API Clients] Erro:', error);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ status: 'error', message: 'Não autorizado' }, { status: 401 });
    }

    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json({ status: 'error', message: 'Organização não encontrada' }, { status: 400 });
    }

    const body = await request.json();
    const { name, email, phone, status, responsible_id, store_count, revenue } = body;

    if (!name?.trim()) {
      return NextResponse.json({ status: 'error', message: 'Nome é obrigatório' }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();

    const { data: client, error } = await supabaseAdmin
      .from('clients')
      .insert({
        organization_id: organizationId,
        name: name.trim(),
        email: email?.trim() || null,
        phone: phone?.trim() || null,
        status: status || 'active',
        responsible_id: responsible_id || null,
        store_count: store_count ? parseInt(store_count, 10) : 0,
        revenue: revenue ? parseFloat(revenue) : 0,
      })
      .select()
      .single();

    if (error) {
      console.error('[API Clients] Erro ao criar cliente:', error);
      throw new Error('Falha ao criar cliente.');
    }

    return NextResponse.json({ status: 'success', client });
  } catch (error: any) {
    console.error('[API Clients] Erro:', error);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ status: 'error', message: 'Não autorizado' }, { status: 401 });
    }

    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json({ status: 'error', message: 'Organização não encontrada' }, { status: 400 });
    }

    const body = await request.json();
    const { id, name, email, phone, status, responsible_id, store_count, revenue } = body;

    if (!id) {
      return NextResponse.json({ status: 'error', message: 'ID é obrigatório' }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();

    const { data: client, error } = await supabaseAdmin
      .from('clients')
      .update({
        name: name?.trim(),
        email: email?.trim() || null,
        phone: phone?.trim() || null,
        status: status || 'active',
        responsible_id: responsible_id || null,
        store_count: store_count !== undefined ? parseInt(store_count, 10) : undefined,
        revenue: revenue !== undefined ? parseFloat(revenue) : undefined,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('organization_id', organizationId)
      .select()
      .single();

    if (error) {
      console.error('[API Clients] Erro ao atualizar cliente:', error);
      throw new Error('Falha ao atualizar cliente.');
    }

    return NextResponse.json({ status: 'success', client });
  } catch (error: any) {
    console.error('[API Clients] Erro:', error);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ status: 'error', message: 'Não autorizado' }, { status: 401 });
    }

    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json({ status: 'error', message: 'Organização não encontrada' }, { status: 400 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ status: 'error', message: 'ID é obrigatório' }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();

    const { error } = await supabaseAdmin
      .from('clients')
      .delete()
      .eq('id', id)
      .eq('organization_id', organizationId);

    if (error) {
      console.error('[API Clients] Erro ao excluir cliente:', error);
      throw new Error('Falha ao excluir cliente.');
    }

    return NextResponse.json({ status: 'success' });
  } catch (error: any) {
    console.error('[API Clients] Erro:', error);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
