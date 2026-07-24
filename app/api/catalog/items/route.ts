import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { getCurrentOrganizationId } from '@/lib/get-current-organization';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const storeId = searchParams.get('storeId');

    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json({ status: 'error', message: 'Não autorizado' }, { status: 401 });
    }

    let query = supabaseAdmin
      .from('catalog_items')
      .select('*, catalog_categories(name)')
      .eq('organization_id', organizationId);

    let debugInfo: any = { organizationId, storeId };

    if (storeId) {
      const { data: storeRow, error: storeError } = await supabaseAdmin
        .from('stores')
        .select('ifood_merchant_id')
        .eq('id', storeId)
        .eq('organization_id', organizationId)
        .maybeSingle();

      debugInfo.storeRow = storeRow;
      debugInfo.storeError = storeError;

      const merchantId = storeRow?.ifood_merchant_id ?? storeId;
      debugInfo.merchantIdUsado = merchantId;

      query = query.eq('merchant_id', merchantId);
    }

    const { data: items, error } = await query;

    if (error) throw error;

    return NextResponse.json({ status: 'success', items: items || [], _debug: debugInfo });
  } catch (error: any) {
    console.error('[API Catalog Items] Server Error:', error.message);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}