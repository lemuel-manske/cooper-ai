import type { VtexMerchant } from './vtex-merchant.js';

class VtexClient {
  constructor(
    private readonly merchant: VtexMerchant,
    private readonly transport: typeof fetch = fetch,
  ) {}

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
