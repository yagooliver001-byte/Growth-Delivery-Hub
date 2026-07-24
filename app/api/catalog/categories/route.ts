import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { getCurrentOrganizationId } from '@/lib/get-current-organization';

export async function GET(request: NextRequest) {
  try {
    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json({ status: 'error', message: 'Não autorizado' }, { status: 401 });
    }

    const { data: categories, error } = await supabaseAdmin
      .from('catalog_categories')
      .select('*')
      .eq('organization_id', organizationId)
      .order('sequence', { ascending: true });

    if (error) throw error;

    return NextResponse.json({ status: 'success', categories: categories || [] });
  } catch (error: any) {
    console.error('[API Catalog Categories] Server Error:', error.message);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
