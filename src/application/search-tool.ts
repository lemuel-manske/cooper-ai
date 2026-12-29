import { z } from "zod";

import type { Connector, SearchInput, SearchResult } from '../domain/conn.js';

import type { Tool } from './tool.js';


export class SearchTool implements Tool<SearchInput, SearchResult> {
  readonly name = "search";
  readonly description = "Search products available at the merchant.";

  readonly inputSchema = z.union([
    z.object({
      query: z.string().min(1),
      tags: z.array(z.string()).optional(),
      limit: z.number().int().positive().optional(),
      cursor: z.string().optional()
    }),
    z.object({
      sku: z.string().min(1),
      limit: z.number().int().positive().optional(),
      cursor: z.string().optional()
    })
  ]);

  constructor(
    private readonly connector: Connector
  ) {}

  execute(input: SearchInput): Promise<SearchResult> {
    return this.connector.search(input);
  }
}
