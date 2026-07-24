import { NextRequest, NextResponse } from 'next/server';
import { ifoodEventsService } from '@/lib/ifood.events.service';
import { getCurrentOrganizationId } from '@/lib/get-current-organization';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const merchantId = searchParams.get('merchantId') || undefined;

  try {
    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json({ status: 'error', message: 'Nenhuma organização ativa encontrada' }, { status: 400 });
    }

    const events = await ifoodEventsService.pollEvents(organizationId, merchantId);
    
    return NextResponse.json({
      status: 'success',
      events
    });
  } catch (error: any) {
    console.error('[API] Erro no polling de eventos iFood:', error.message);
    return NextResponse.json({
      status: 'error',
      message: error.message
    }, { status: 500 });
  }
}
