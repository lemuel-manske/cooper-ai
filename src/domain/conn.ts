import type { Product, Cart, Merchant } from './core.js';

type SearchInput = ({ query: string; tags?: string[] } | { sku: string }) & {
  limit?: number;
  cursor?: string;
};

interface SearchResult {
  products: Product[];
  total: number;
  nextCursor?: string;
}

interface AddCartItemInput {
  sku: string;
  sellerId: string;
  quantity: number;
}

interface UpdateCartItemInput {
  id: string;
  quantity: number;
}

interface CartResult {
  cart: Cart;
  warnings?: string[];
}

interface Connector<M extends Merchant = Merchant> {
  readonly merchant: M;

  search(input: SearchInput): Promise<SearchResult>;

  getCart(): Promise<CartResult>;
  addToCart(input: AddCartItemInput[]): Promise<CartResult>;
  updateCart(input: UpdateCartItemInput[]): Promise<CartResult>;
  removeFromCart(ids: string[]): Promise<CartResult>;
  clearCart(): Promise<CartResult>;
}

export type {
  AddCartItemInput,
  CartResult,
  Connector,
  SearchInput,
  SearchResult,
  UpdateCartItemInput,
};
