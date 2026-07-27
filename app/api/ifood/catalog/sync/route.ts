import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getCurrentOrganizationId } from '@/lib/get-current-organization';

export async function POST(request: NextRequest) {
  try {
    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json({ status: 'error', message: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { merchantId, catalog } = body;

    if (!merchantId || !catalog) {
      return NextResponse.json({ status: 'error', message: 'Dados incompletos' }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    console.log(`[iFood Sync] Processando catálogo para merchant ${merchantId} (Org: ${organizationId})`);

    // 1. Processar categorias
    for (const category of catalog) {
      const { data: catData, error: catError } = await supabaseAdmin
        .from('catalog_categories')
        .upsert({
          organization_id: organizationId,
          external_id: category.id,
          name: category.name,
          status: category.status,
          sequence: category.sequence,
          updated_at: new Date().toISOString()
        }, { onConflict: 'organization_id, external_id' })
        .select('id')
        .single();

      if (catError) {
        console.error('[iFood Sync] Erro ao salvar categoria:', catError);
        continue;
      }

      // 2. Processar itens desta categoria
      if (category.items && Array.isArray(category.items)) {
        const itemsToUpsert = category.items.map((item: any) => ({
          organization_id: organizationId,
          category_id: catData.id,
          external_id: item.id,
          product_id: item.productId ?? null,
          name: item.name,
          description: item.description,
          price: item.price?.value || 0,
          image_url: item.imagePath,
          status: item.status,
          external_category_id: category.id,
          merchant_id: merchantId,
          updated_at: new Date().toISOString()
        }));

        const { error: itemsError } = await supabaseAdmin
          .from('catalog_items')
          .upsert(itemsToUpsert, { onConflict: 'organization_id, external_id' });

        if (itemsError) {
          console.error('[iFood Sync] Erro ao salvar itens:', itemsError);
        }
      }
    }

    // 3. Atualizar timestamp de sincronização na tabela de lojas
    await supabaseAdmin
      .from('stores')
      .update({ updated_at: new Date().toISOString() })
      .eq('organization_id', organizationId)
      .eq('ifood_merchant_id', merchantId);

    return NextResponse.json({
      status: 'success',
      message: 'Catálogo sincronizado com sucesso',
      processedCategories: catalog.length
    });
  } catch (error: any) {
    console.error('[API] Erro interno na sincronização:', {
      message: error?.message,
      code: error?.code,
      details: error?.details,
      hint: error?.hint,
      cause: error?.cause,
      stack: error?.stack,
    });
    return NextResponse.json({
      status: 'error',
      message: error.message,
      _debug: {
        code: error?.code,
        details: error?.details,
        hint: error?.hint,
      }
    }, { status: 500 });
  }
}
