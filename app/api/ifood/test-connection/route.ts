import { NextRequest, NextResponse } from 'next/server';
import { ifoodService } from '@/lib/ifood.service';
import { getCurrentOrganizationId } from '@/lib/get-current-organization';

export async function GET(request: NextRequest) {
  try {
    const organizationId = await getCurrentOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json({ status: 'error', message: 'Nenhuma organização ativa encontrada' }, { status: 400 });
    }

    console.log(`[API] Testando conexão iFood para Org: ${organizationId}...`);
    const token = await ifoodService.getAccessToken(organizationId);
    
    return NextResponse.json({
      status: 'success',
      message: 'Conexão com iFood realizada com sucesso',
      tokenType: token.type,
      expiresIn: token.expiresIn,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('[API] Erro no teste de conexão iFood:', error.message);
    return NextResponse.json({
      status: 'error',
      message: error.message,
    }, { status: 500 });
  }
}
