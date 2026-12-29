import type { VtexMerchant } from './vtex-merchant.js';
import type {
  paths,
  components,
} from './generated/intelligent-search.js';

type SearchParams = NonNullable<
  paths['/product-search/{facets}']['get']['parameters']['query']
>;

type SearchResponse = components['schemas']['ProductSearch'];

class VtexClient {
  constructor(
    private readonly merchant: VtexMerchant,
    private readonly transport: typeof fetch = fetch,
  ) {}

  async search(params: SearchParams): Promise<SearchResponse> {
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
    ) as SearchResponse;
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
export type { SearchParams, SearchResponse };
