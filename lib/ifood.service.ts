/**
 * iFood Developer API Service
 * 
 * Este serviço lida com a comunicação direta com a API do iFood.
 * Baseado na documentação oficial: https://developer.ifood.com.br/
 */

export interface IFoodTokenResponse {
  accessToken: string;
  type: string;
  expiresIn: number;
}

export interface IFoodMerchant {
  id: string;
  name: string;
  corporateName: string;
}

export class IFoodService {
  private static readonly AUTH_URL = 'https://merchant-api.ifood.com.br/authentication/v1.0/oauth/token';
  private static readonly BASE_URL = 'https://merchant-api.ifood.com.br';

  private normalizeCatalogList(payload: any): any[] {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.catalogs)) return payload.catalogs;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.items)) return payload.items;
    return [];
  }

  /**
   * Obtém as credenciais ativas do banco ou do fallback local
   */
  private async getCredentials(organizationId: string) {
    const { createClient } = await import('@/lib/supabase/server');
    const supabase = await createClient();

    const { data: creds } = await supabase
      .from('ifood_credentials')
      .select('client_id, client_secret')
      .eq('organization_id', organizationId)
      .single();

    if (creds?.client_id && creds?.client_secret) {
      return { clientId: creds.client_id, clientSecret: creds.client_secret };
    }

    // Fallback de desenvolvimento
    if (process.env.NODE_ENV === 'development') {
      const fallbackId = process.env.IFOOD_CLIENT_ID;
      const fallbackSecret = process.env.IFOOD_CLIENT_SECRET;

      if (fallbackId && fallbackSecret) {
        console.warn(`[iFood] Usando credenciais do .env.local para organização ${organizationId} (Fallback dev)`);
        return { clientId: fallbackId, clientSecret: fallbackSecret };
      }
    }

    throw new Error('Credenciais da API do iFood não configuradas para esta organização.');
  }

  /**
   * Obtém o token de acesso usando Client Credentials
   */
  async getAccessToken(organizationId: string): Promise<IFoodTokenResponse> {
    const { clientId, clientSecret } = await this.getCredentials(organizationId);

    const params = new URLSearchParams();
    params.append('grantType', 'client_credentials');
    params.append('clientId', clientId);
    params.append('clientSecret', clientSecret);

    console.log(`[iFood] Solicitando token para Org: ${organizationId}`);

    const response = await fetch(IFoodService.AUTH_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const contentType = response.headers.get('content-type') || '';

    if (!contentType.includes('application/json')) {
      const text = await response.text();
      console.error('[iFood] Resposta não é JSON na autenticação. Status:', response.status);
      throw new Error(`iFood API retornou erro (não-JSON) na autenticação. Status: ${response.status}`);
    }

    const data = await response.json();

    if (!response.ok) {
      console.error('[iFood] Erro na autenticação:', data);
      throw new Error(`Falha na autenticação iFood: ${data.message || response.statusText}`);
    }

    return data;
  }

  /**
   * Lista as lojas (merchants) vinculadas à conta
   */
  async getMerchants(organizationId: string): Promise<IFoodMerchant[]> {
    const { accessToken } = await this.getAccessToken(organizationId);

    const url = `${IFoodService.BASE_URL}/merchant/v1.0/merchants`;
    console.log(`[iFood] Listando lojas: GET ${url}`);

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const contentType = response.headers.get('content-type') || '';

    if (!contentType.includes('application/json')) {
      const text = await response.text();
      console.error('[iFood] Resposta não é JSON (Merchants). URL:', url);
      throw new Error(`iFood API retornou erro ao listar lojas. Status: ${response.status}`);
    }

    const data = await response.json();

    if (!response.ok) {
      console.error('[iFood] Erro ao listar merchants:', data);
      throw new Error(`Falha ao listar merchants: ${data.message || response.statusText}`);
    }

    return data;
  }

  /**
   * Lista catálogos disponíveis para um merchant (Catalog API v2)
   */
  async getCatalogs(organizationId: string, merchantId: string): Promise<any[]> {
    const { accessToken } = await this.getAccessToken(organizationId);
    const url = `${IFoodService.BASE_URL}/catalog/v2.0/merchants/${merchantId}/catalogs`;

    console.log(`[iFood Catalog] Listando catálogos: GET ${url}`);

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw new Error(`iFood API retornou erro ao listar catálogos v2. Status: ${response.status}`);
    }

    const data = await response.json();
    if (!response.ok) throw new Error(`Falha ao listar catálogos v2: ${data.message || response.statusText}`);

    const catalogs = this.normalizeCatalogList(data);
    if (!catalogs.length) {
      throw new Error('A API retornou a resposta de catálogos, mas sem catálogos válidos para essa loja.');
    }

    return catalogs;
  }

  /**
   * Busca categorias e itens de um catálogo específico (Catalog API v2)
   */
  async getCatalogCategories(organizationId: string, merchantId: string, catalogId: string): Promise<any> {
    const { accessToken } = await this.getAccessToken(organizationId);
    const basePath = `${IFoodService.BASE_URL}/catalog/v2.0/merchants/${merchantId}/catalogs/${catalogId}/categories`;
    const urls = [`${basePath}?includeItems=true`, `${basePath}?include_items=true`];

    let lastError: Error | null = null;
    let lastData: any = null;

    for (const url of urls) {
      console.log(`[iFood Catalog] Listando categorias: GET ${url}`);
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!response.headers.get('content-type')?.includes('application/json')) {
        lastError = new Error(`iFood API retornou erro ao buscar categorias v2. Status: ${response.status}`);
        continue;
      }

      const data = await response.json();
      if (!response.ok) {
        const message = data?.message || response.statusText;
        lastError = new Error(`Falha ao buscar categorias v2: ${message}`);
        continue;
      }

      lastData = data;

      // Verifica se pelo menos uma categoria trouxe itens de verdade
      const categoriesArray = Array.isArray(data) ? data : (data?.categories ?? []);
      const hasItems = categoriesArray.some((cat: any) => Array.isArray(cat?.items) && cat.items.length > 0);

      if (hasItems) {
        console.log(`[iFood Catalog] Itens encontrados usando: ${url}`);
        return data;
      }

      console.log(`[iFood Catalog] Resposta veio sem itens usando ${url}, tentando próxima variante...`);
    }

    // Se nenhuma variante trouxe itens, devolve a última resposta válida mesmo assim (categorias sem itens)
    if (lastData) return lastData;

    throw lastError ?? new Error('Falha ao buscar categorias v2.');
  }

  /**
   * Fluxo completo para buscar o catálogo real (Catalog API v2)
   */
  async getFullCatalog(organizationId: string, merchantId: string): Promise<any> {
    const catalogs = await this.getCatalogs(organizationId, merchantId);

    if (!catalogs || catalogs.length === 0) {
      throw new Error('Nenhum catálogo real encontrado para esta loja teste.');
    }

    const preferredCatalog =
      catalogs.find((catalog) => Array.isArray(catalog?.context) && catalog.context.includes('DEFAULT')) ??
      catalogs[0];
    const catalogId = preferredCatalog?.catalogId ?? preferredCatalog?.id;
    if (!catalogId) {
      throw new Error('Catálogo retornado pela API não possui id válido.');
    }

    console.log(`[iFood Catalog] Usando catalogId ${catalogId} para merchant ${merchantId}`);
    return this.getCatalogCategories(organizationId, merchantId, catalogId);
  }

  /**
   * Mantendo compatibilidade com código existente
   */
  async getCatalog(organizationId: string, merchantId: string): Promise<any> {
    return this.getFullCatalog(organizationId, merchantId);
  }

  /**
   * Atualiza o preço de um item (PATCH /items/price)
   * Requer o productId do item (não o itemId).
   */
  async updateItemPrice(organizationId: string, merchantId: string, productId: string, price: number): Promise<any> {
    const { accessToken } = await this.getAccessToken(organizationId);
    const url = `${IFoodService.BASE_URL}/catalog/v2.0/merchants/${merchantId}/items/price`;

    console.log(`[iFood Catalog] Atualizando preço: PATCH ${url} (productId: ${productId}, price: ${price})`);

    const response = await fetch(url, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prices: [{ productId, price }],
      }),
    });

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error(`iFood API retornou erro ao atualizar preço. Status: ${response.status}`);
    }

    const data = await response.json();
    if (!response.ok) {
      throw new Error(`Falha ao atualizar preço: ${data.message || response.statusText}`);
    }

    return data;
  }

  /**
   * Atualiza o status (pausar/ativar) de um item (PATCH /items/status)
   */
  async updateItemStatus(organizationId: string, merchantId: string, itemId: string, status: 'AVAILABLE' | 'UNAVAILABLE'): Promise<any> {
    const { accessToken } = await this.getAccessToken(organizationId);
    const url = `${IFoodService.BASE_URL}/catalog/v2.0/merchants/${merchantId}/items/status`;

    console.log(`[iFood Catalog] Atualizando status: PATCH ${url} (itemId: ${itemId}, status: ${status})`);

    const response = await fetch(url, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ itemId, status }),
    });

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      // Alguns endpoints PATCH retornam 204 sem corpo em caso de sucesso
      if (response.ok) return { status: 'success' };
      throw new Error(`iFood API retornou erro ao atualizar status. Status: ${response.status}`);
    }

    const data = await response.json();
    if (!response.ok) {
      throw new Error(`Falha ao atualizar status: ${data.message || response.statusText}`);
    }

    return data;
  }

  /**
   * Reenvia o item completo (PUT /items) - necessário para editar nome, descrição, categoria.
   * Requer productId salvo previamente (vindo da sincronização do catálogo).
   */
  async updateItemFull(
    organizationId: string,
    merchantId: string,
    params: {
      itemId: string;
      productId: string;
      categoryId: string;
      status: 'AVAILABLE' | 'UNAVAILABLE';
      price: number;
      name: string;
      description?: string;
    }
  ): Promise<any> {
    const { accessToken } = await this.getAccessToken(organizationId);
    const url = `${IFoodService.BASE_URL}/catalog/v2.0/merchants/${merchantId}/items`;

    console.log(`[iFood Catalog] Reenviando item completo: PUT ${url} (itemId: ${params.itemId})`);

    const payload = {
      item: {
        id: params.itemId,
        type: 'DEFAULT',
        categoryId: params.categoryId,
        status: params.status,
        price: { value: params.price },
        productId: params.productId,
      },
      products: [
        {
          id: params.productId,
          name: params.name,
          description: params.description || '',
        },
      ],
      optionGroups: [],
      options: [],
    };

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (response.ok) return { status: 'success' };
      throw new Error(`iFood API retornou erro ao atualizar item. Status: ${response.status}`);
    }

    const data = await response.json();
    if (!response.ok) {
      throw new Error(`Falha ao atualizar item: ${data.message || response.statusText}`);
    }

    return data;
  }
}

export const ifoodService = new IFoodService();