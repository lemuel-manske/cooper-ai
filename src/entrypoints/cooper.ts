import { VtexClient } from '../adapters/platform/vtex-client.js';
import { VtexConnector } from '../adapters/platform/vtex-connector.js';
import { InMemPreferenceStore } from '../adapters/persistence/in-mem-preference-store.js';
import { WebMcpTransport } from '../adapters/transport/webmcp-transport.js';

import { SearchTool } from '../application/search-tool.js';

import { M as cooper } from '../merchants/cooper.js';

async function main(): Promise<void> {
  const preferences = new InMemPreferenceStore();

  const client = new VtexClient(cooper);

  const connector = new VtexConnector(
    cooper,
    client,
    preferences
  );

  const transport = new WebMcpTransport();
  await transport.register(new SearchTool(connector));

  console.info('[cooper] Tools registered');
}

main().catch(console.error);
