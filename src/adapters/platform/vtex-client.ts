import type { VtexMerchant } from './vtex-merchant.js';
import type {
  VtexAddCartItemsRequest,
  VtexOrderForm,
  VtexSearchRequest,
  VtexSearchResponse,
  VtexUpdateCartItemsRequest,
} from './vtex-types.js';

class VtexClient {
  constructor(
    private readonly merchant: VtexMerchant,
    private readonly transport: typeof fetch = globalThis.fetch.bind(globalThis),
  ) {}

  async search(params: VtexSearchRequest): Promise<VtexSearchResponse> {
    const query = new URLSearchParams();

    const options = {
      locale: this.merchant.locale,
      sc: this.merchant.salesChannel,
      regionId: this.merchant.regionId,
      ...params,
    };

    for (const [key, value] of Object.entries(options)) {
      if (value != null) {
        query.set(key, String(value));
      }
    }

    return (await this.request(
      `/api/intelligent-search/v1/product-search?${query}`,
    )) as VtexSearchResponse;
  }

  async getCart(): Promise<VtexOrderForm> {
    return (await this.request('/api/checkout/pub/orderForm', {
      credentials: 'same-origin',
      cache: 'no-store',
    })) as VtexOrderForm;
  }

  async addCartItems(orderFormId: string, input: VtexAddCartItemsRequest): Promise<VtexOrderForm> {
    return this.postOrderForm(
      `/api/checkout/pub/orderForm/${encodeURIComponent(orderFormId)}/items`,
      input,
    );
  }

  async updateCartItems(
    orderFormId: string,
    input: VtexUpdateCartItemsRequest,
  ): Promise<VtexOrderForm> {
    return this.postOrderForm(
      `/api/checkout/pub/orderForm/${encodeURIComponent(orderFormId)}/items/update`,
      input,
    );
  }

  async clearCart(orderFormId: string): Promise<VtexOrderForm> {
    return this.postOrderForm(
      `/api/checkout/pub/orderForm/${encodeURIComponent(orderFormId)}/items/removeAll`,
      {},
    );
  }

  private async postOrderForm(path: string, body: object): Promise<VtexOrderForm> {
    return (await this.request(path, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })) as VtexOrderForm;
  }

  private async request(path: string, init?: RequestInit): Promise<unknown> {
    const url = new URL(path, this.merchant.baseUrl);
    const response = await this.transport(url, init);

    if (!response.ok) {
      throw new Error(`VTEX request failed: ${response.status}`);
    }

    return response.json();
  }
}

export { VtexClient };
