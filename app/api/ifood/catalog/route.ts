import { NextRequest, NextResponse } from 'next/server';
import { ifoodService } from '@/lib/ifood.service';
import { getCurrentOrganizationId } from '@/lib/get-current-organization';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const merchantId = searchParams.get('merchantId');

  if (!merchantId) {
    return NextResponse.json({
      status: 'error',
      message: 'merchantId é obrigatório'
    }, { status: 400 });
  }

  try {
    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json({
        status: 'error',
        message: 'Organização não encontrada'
      }, { status: 400 });
    }

    const catalog = await ifoodService.getFullCatalog(organizationId, merchantId);

    return NextResponse.json({
      status: 'success',
      merchantId,
      catalog
    });
  } catch (error: any) {
    console.error(`[API] Erro ao buscar catálogo iFood para ${merchantId}:`, error.message);
    return NextResponse.json({
      status: 'error',
      message: error.message,
      tip: 'Verifique se a loja tem um catálogo ativo e se o merchantId está correto.'
    }, { status: 500 });
  }
}
