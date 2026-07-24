import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { getCurrentOrganizationId } from '@/lib/get-current-organization';
import { ifoodService } from '@/lib/ifood.service';

export async function POST(request: NextRequest) {
    try {
        const organizationId = await getCurrentOrganizationId(request);

        if (!organizationId) {
            return NextResponse.json({ status: 'error', message: 'Não autorizado' }, { status: 401 });
        }

        const body = await request.json();
        const { itemId, name, description, price, status, categoryId } = body;

        if (!itemId) {
            return NextResponse.json({ status: 'error', message: 'itemId é obrigatório' }, { status: 400 });
        }

        // 1. Buscar o item atual no banco para pegar external_id, merchant_id, product_id
        const { data: currentItem, error: fetchError } = await supabaseAdmin
            .from('catalog_items')
            .select('*, catalog_categories(external_id)')
            .eq('id', itemId)
            .eq('organization_id', organizationId)
            .single();

        if (fetchError || !currentItem) {
            return NextResponse.json({ status: 'error', message: 'Item não encontrado' }, { status: 404 });
        }

        if (!currentItem.product_id) {
            return NextResponse.json({
                status: 'error',
                message: 'Este item não tem product_id salvo. Clique em "Sincronizar" no cardápio antes de editar.'
            }, { status: 400 });
        }

        // 2. Descobrir o external_id da categoria (se o usuário trocou de categoria)
        let externalCategoryId = currentItem.external_category_id;
        let newCategoryDbId = currentItem.category_id;

        if (categoryId && categoryId !== currentItem.category_id) {
            const { data: newCategory } = await supabaseAdmin
                .from('catalog_categories')
                .select('external_id')
                .eq('id', categoryId)
                .eq('organization_id', organizationId)
                .single();

            if (newCategory) {
                externalCategoryId = newCategory.external_id;
                newCategoryDbId = categoryId;
            }
        }

        // 3. Mapear status do sistema ('active'/'paused') para o formato do iFood
        const ifoodStatus = status === 'paused' ? 'UNAVAILABLE' : 'AVAILABLE';

        // 4. Enviar a atualização completa para o iFood (PUT /items)
        await ifoodService.updateItemFull(organizationId, currentItem.merchant_id, {
            itemId: currentItem.external_id,
            productId: currentItem.product_id,
            categoryId: externalCategoryId,
            status: ifoodStatus,
            price: Number(price),
            name,
            description,
        });

        // 5. Atualizar o banco local com os novos valores
        const { data: updatedItem, error: updateError } = await supabaseAdmin
            .from('catalog_items')
            .update({
                name,
                description,
                price: Number(price),
                status: ifoodStatus,
                category_id: newCategoryDbId,
                updated_at: new Date().toISOString(),
            })
            .eq('id', itemId)
            .eq('organization_id', organizationId)
            .select('*, catalog_categories(name)')
            .single();

        if (updateError) {
            console.error('[Catalog Update] Erro ao salvar localmente após atualizar no iFood:', updateError);
            return NextResponse.json({
                status: 'error',
                message: 'Item atualizado no iFood, mas houve erro ao salvar localmente. Sincronize novamente.'
            }, { status: 500 });
        }

        return NextResponse.json({ status: 'success', item: updatedItem });
    } catch (error: any) {
        console.error('[Catalog Update] Erro:', error);
        return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
    }
}