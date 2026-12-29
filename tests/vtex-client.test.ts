import { test, assert } from 'vitest';

import { VtexClient } from '../src/adapters/platform/vtex-client.js';

const client = new VtexClient({
  id: 'cooper-agua-verde',
  name: 'Cooper Água Verde',
  baseUrl: 'https://www.minhacooper.com.br',
  locale: 'pt-BR',
  salesChannel: '1',
  regionId: 'U1cjbWluaGFjb29wZXJzdXBlcmFndWF2ZXJkZWJsdW1lbmF1',
});

test('search products at Cooper', async () => {
  const result = await client.search({
    query: 'arroz',
    count: 5,
    hideUnavailableItems: true,
  });

  assert.ok(Array.isArray(result.products));
  assert.ok(result.products.length > 0);

  console.dir(result.products[0], { depth: null });
});
