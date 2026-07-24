import { ifoodService } from './ifood.service';

/**
 * iFood Events & Orders Service
 * 
 * Lida com Event Polling e detalhes de pedidos.
 * Documentação: https://developer.ifood.com.br/
 */

export interface IFoodEvent {
  id: string;
  code: string;
  fullCode: string;
  orderId: string;
  merchantId: string;
  createdAt: string;
  metadata?: any;
}

export class IFoodEventsService {
  private static readonly BASE_URL = 'https://merchant-api.ifood.com.br';

  /**
   * Realiza o polling de eventos (v1.0)
   */
  async pollEvents(organizationId: string, merchantId?: string): Promise<IFoodEvent[]> {
    const { accessToken } = await ifoodService.getAccessToken(organizationId);
    const url = `${IFoodEventsService.BASE_URL}/events/v1.0/events:polling`;
    
    console.log(`[iFood Events] Polling: GET ${url} ${merchantId ? `(Merchant: ${merchantId})` : ''}`);

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    };

    if (merchantId) {
      headers['x-polling-merchants'] = merchantId;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers,
    });

    if (response.status === 204) {
      console.log('[iFood Events] Polling: 204 No Content (sem eventos novos)');
      return [];
    }

    const contentType = response.headers.get('content-type') || '';

    if (!contentType.includes('application/json')) {
      const text = await response.text();
      console.error('[iFood Events] Resposta não é JSON. Texto bruto:', text.substring(0, 500));
      throw new Error(`iFood API retornou erro no polling (não-JSON). Status: ${response.status}`);
    }

    const events = await response.json();
    
    if (!response.ok) {
      console.error('[iFood Events] Erro no polling:', events);
      throw new Error(`Falha no polling de eventos: ${events.message || response.statusText}`);
    }

    console.log(`[iFood Events] Polling: ${events.length} eventos recebidos.`);
    return events;
  }

  /**
   * Busca detalhes de um pedido específico (v1.0)
   */
  async getOrderDetails(organizationId: string, orderId: string): Promise<any> {
    const { accessToken } = await ifoodService.getAccessToken(organizationId);
    const url = `${IFoodEventsService.BASE_URL}/order/v1.0/orders/${orderId}`;
    
    console.log(`[iFood Orders] Buscando pedido: GET ${url}`);

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    const contentType = response.headers.get('content-type') || '';

    if (!contentType.includes('application/json')) {
      const text = await response.text();
      console.error('[iFood Orders] Resposta não é JSON. Texto bruto:', text.substring(0, 500));
      throw new Error(`iFood API retornou erro ao buscar pedido (não-JSON). Status: ${response.status}`);
    }

    const orderData = await response.json();

    if (!response.ok) {
      console.error(`[iFood Orders] Erro ao buscar pedido ${orderId}:`, orderData);
      throw new Error(`Falha ao buscar detalhes do pedido: ${orderData.message || response.statusText}`);
    }

    return orderData;
  }
}

export const ifoodEventsService = new IFoodEventsService();
