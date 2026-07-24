import { NextRequest, NextResponse } from 'next/server';
import { ifoodEventsService } from '@/lib/ifood.events.service';
import { getCurrentOrganizationId } from '@/lib/get-current-organization';

export async function GET(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  const orderId = params.orderId;

  if (!orderId) {
    return NextResponse.json({
      status: 'error',
      message: 'orderId é obrigatório'
    }, { status: 400 });
  }

  try {
    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json({ status: 'error', message: 'Nenhuma organização ativa encontrada' }, { status: 400 });
    }

    const order = await ifoodEventsService.getOrderDetails(organizationId, orderId);
    
    return NextResponse.json({
      status: 'success',
      order
    });
  } catch (error: any) {
    console.error(`[API] Erro ao buscar pedido iFood ${orderId}:`, error.message);
    return NextResponse.json({
      status: 'error',
      message: error.message
    }, { status: 500 });
  }
}
