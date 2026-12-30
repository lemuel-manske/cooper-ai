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

interface Merchant {
  id: string;
  name: string;
  baseUrl: string;
}

export type { Cart, CartItem, Merchant, Money, Offer, Product };
