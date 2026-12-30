import type {
  components as CheckoutComponents,
  paths as CheckoutPaths,
} from './generated/checkout.js';
import type {
  components as SearchComponents,
  paths as SearchPaths,
} from './generated/intelligent-search.js';

type VtexProduct = SearchComponents['schemas']['Product'];

type VtexSku = NonNullable<VtexProduct['items']>[number];

type VtexSeller = NonNullable<VtexSku['sellers']>[number];

type VtexOffer = NonNullable<VtexSeller['commertialOffer']>;

type VtexSearchRequest = NonNullable<
  SearchPaths['/product-search/{facets}']['get']['parameters']['query']
>;

type VtexSearchResponse = SearchComponents['schemas']['ProductSearch'];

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
