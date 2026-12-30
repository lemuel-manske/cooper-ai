import type { Connector, SearchResult, SearchInput } from '../../domain/index.js';

import type { VtexClient } from './vtex-client.js';
import type { VtexMerchant } from './vtex-merchant.js';
import { mapSearchRequest, mapSearchResponse } from './vtex-mapper.js';

class VtexConnector implements Connector<VtexMerchant> {
  constructor(
    readonly merchant: VtexMerchant,
    private readonly client: VtexClient,
  ) {}

  async search(input: SearchInput): Promise<SearchResult> {
    const params = mapSearchRequest(input);

    return this.client.search(params).then(mapSearchResponse);
  }
}

export { VtexConnector };
