import type {
  AddCartItemInput,
  CartResult,
  Connector,
  SearchInput,
  SearchResult,
  UpdateCartItemInput,
} from '../../domain/index.js';

import type { VtexClient } from './vtex-client.js';
import type { VtexMerchant } from './vtex-merchant.js';
import {
  mapAddCartRequest,
  mapCartResponse,
  mapSearchRequest,
  mapSearchResponse,
  mapUpdateCartRequest,
} from './vtex-mapper.js';
import type { VtexCartItem, VtexOrderForm } from './vtex-types.js';

class VtexConnector implements Connector<VtexMerchant> {
  private cartQueue: Promise<void> = Promise.resolve();

  constructor(
    readonly merchant: VtexMerchant,
    private readonly client: VtexClient,
  ) {}

  async search(input: SearchInput): Promise<SearchResult> {
    const params = mapSearchRequest(input);

    return this.client.search(params).then(mapSearchResponse);
  }

  async getCart(): Promise<CartResult> {
    return this.enqueueCart(async () => {
      const response = await this.client.getCart();
      return mapCartResponse(response, this.merchant.baseUrl);
    });
  }

  async addToCart(input: AddCartItemInput[]): Promise<CartResult> {
    const params = mapAddCartRequest(input);

    return this.mutateCart((orderFormId) => this.client.addCartItems(orderFormId, params));
  }

  async updateCart(input: UpdateCartItemInput[]): Promise<CartResult> {
    return this.mutateCart((orderFormId, items) => {
      const params = mapUpdateCartRequest(input, items);

      return this.client.updateCartItems(orderFormId, params);
    });
  }

  async removeFromCart(ids: string[]): Promise<CartResult> {
    return this.updateCart(Array.from(new Set(ids), (id) => ({ id, quantity: 0 })));
  }

  async clearCart(): Promise<CartResult> {
    return this.mutateCart((orderFormId) => this.client.clearCart(orderFormId));
  }

  private mutateCart(
    operation: (orderFormId: string, items: VtexCartItem[]) => Promise<VtexOrderForm>,
  ): Promise<CartResult> {
    return this.enqueueCart(async () => {
      const { orderFormId, items } = await this.client.getCart();

      if (!orderFormId || !Array.isArray(items)) {
        throw new Error('Invalid VTEX order form');
      }

      const response = await operation(orderFormId, items);

      return mapCartResponse(response, this.merchant.baseUrl);
    });
  }

  private enqueueCart<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.cartQueue.then(operation);

    this.cartQueue = result.then(
      () => undefined,
      () => undefined,
    );

    return result;
  }
}

export { VtexConnector };
