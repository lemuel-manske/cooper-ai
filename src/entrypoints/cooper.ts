import { VtexClient } from '../adapters/platform/vtex-client.js';
import { VtexConnector } from '../adapters/platform/vtex-connector.js';
import { WebMcpTransport } from '../adapters/transport/webmcp-transport.js';

import { SearchTool } from '../application/search-tool.js';

import { M as cooper } from '../merchants/cooper.js';

async function main(): Promise<void> {
  const client = new VtexClient(cooper);

  const connector = new VtexConnector(cooper, client);

  const transport = new WebMcpTransport();
  await transport.register(new SearchTool(connector));

  console.info('[cooper] Tools registered');
}

main().catch(console.error);
