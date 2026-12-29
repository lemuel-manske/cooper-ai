import type { Product, Cart, Merchant, Preference } from './core.js';

type SearchInput = (
  | { query: string; tags?: string[] }
  | { sku: string }
) & {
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

type NewPreferenceInput =
  | { aliases: string[]; sku: string; tags?: string[] }
  | { aliases: string[]; sku?: string; tags: string[] };

interface PreferencesResult {
  entries: Preference[];
}

interface Connector<M extends Merchant = Merchant> {
  readonly merchant: M;

  search(input: SearchInput): Promise<SearchResult>;

  // getCart(): Promise<CartResult>;
  // addToCart(input: AddCartItemInput[]): Promise<CartResult>;
  // updateCart(input: UpdateCartItemInput[]): Promise<CartResult>;
  // removeFromCart(ids: string[]): Promise<CartResult>;

  // getPreferences(aliases: string[]): Promise<PreferencesResult>;
  // setPreferences(input: NewPreferenceInput[]): Promise<PreferencesResult>;
  // removePreferences(aliases: string[]): Promise<PreferencesResult>;
}

export type {
  AddCartItemInput,
  CartResult,
  Connector,
  NewPreferenceInput,
  PreferencesResult,
  SearchInput,
  SearchResult,
  UpdateCartItemInput,
}
