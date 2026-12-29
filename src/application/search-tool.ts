import type { Connector, SearchInput, SearchResult } from '../domain/conn.js';

import type { Tool } from './tool.js';

export class SearchTool implements Tool<SearchInput, SearchResult> {
  readonly name = "search";
  readonly description = "Search products available at the merchant.";

  constructor(
    private readonly connector: Connector
  ) {}

  execute(input: SearchInput): Promise<SearchResult> {
    return this.connector.search(input);
  }
}
