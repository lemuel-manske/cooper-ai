interface Product {
  id: string;
  sku: string;
  name: string;
  brand?: string;
  description?: string;
  imageUrl?: string;
  url?: string;
  offers: Offer[];
}

interface Offer {
  sellerId: string;
  price: Money;
  listPrice?: Money;
  available: boolean;
}

interface Money {
  amount: number; // minor units (centavos)
  currency: string;
}

interface Cart {
  id: string;
  items: CartItem[];
  total: Money;
}

interface CartItem {
  id: string;
  product: Product;
  sellerId: string;
  quantity: number;
  unitPrice: Money;
}

interface Preference {
  aliases: string[];
  merchantId: string;
  sku?: string;
  tags?: string[];
}

interface PreferenceStore {
  get(...aliases: string[]): Promise<Preference | null>;
  list(): Promise<Preference[]>;
  set(preference: Preference): Promise<void>;
  remove(...aliases: string[]): Promise<void>;
}

interface Merchant {
  id: string;
  name: string;
  baseUrl: string;
}

export type {
  Cart,
  CartItem,
  Merchant,
  Money,
  Offer,
  Preference,
  PreferenceStore,
  Product,
}
