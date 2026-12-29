import type { components, paths } from './generated/intelligent-search.js';

type VtexProduct = components['schemas']['Product'];

type VtexSku = NonNullable<VtexProduct['items']>[number];

type VtexSeller = NonNullable<VtexSku['sellers']>[number];

type VtexOffer = NonNullable<VtexSeller['commertialOffer']>;

type VtexSearchRequest = NonNullable<
  paths['/product-search/{facets}']['get']['parameters']['query']
>;

type VtexSearchResponse = components['schemas']['ProductSearch'];

export type {
  VtexOffer,
  VtexProduct,
  VtexSearchRequest,
  VtexSearchResponse,
  VtexSeller,
  VtexSku,
}
