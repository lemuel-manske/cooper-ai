import type {
  components as CheckoutComponents,
  paths as CheckoutPaths,
} from './generated/checkout.js';
import type { components, paths } from './generated/intelligent-search.js';

type VtexProduct = components['schemas']['Product'];

type VtexSku = NonNullable<VtexProduct['items']>[number];

type VtexSeller = NonNullable<VtexSku['sellers']>[number];

type VtexOffer = NonNullable<VtexSeller['commertialOffer']>;

type VtexSearchRequest = NonNullable<
  paths['/product-search/{facets}']['get']['parameters']['query']
>;

type VtexSearchResponse = components['schemas']['ProductSearch'];

type VtexOrderForm = CheckoutComponents['schemas']['orderForm'];
type VtexCartItem = NonNullable<VtexOrderForm['items']>[number];
type VtexAddCartItemsRequest = NonNullable<
  CheckoutPaths['/api/checkout/pub/orderForm/{orderFormId}/items']['post']['requestBody']
>['content']['application/json'];
type VtexUpdateCartItemsRequest = NonNullable<
  CheckoutPaths['/api/checkout/pub/orderForm/{orderFormId}/items/update']['post']['requestBody']
>['content']['application/json'];

export type {
  VtexAddCartItemsRequest,
  VtexCartItem,
  VtexOffer,
  VtexOrderForm,
  VtexProduct,
  VtexSearchRequest,
  VtexSearchResponse,
  VtexSeller,
  VtexSku,
  VtexUpdateCartItemsRequest,
};
