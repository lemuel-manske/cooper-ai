import type { VtexMerchant } from './vtex-merchant.js';
import type { VtexSearchRequest, VtexSearchResponse } from './vtex-types.js';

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

    return await this.request(
      `/api/intelligent-search/v1/product-search?${query}`,
    ) as VtexSearchResponse;
  }

  private async request(
    path: string,
    init?: RequestInit,
  ): Promise<unknown> {
    const url = new URL(path, this.merchant.baseUrl);
    const response = await this.transport(url, init);

    if (!response.ok) {
      throw new Error(`VTEX request failed: ${response.status}`);
    }

    return response.json();
  }
}

export { VtexClient };
