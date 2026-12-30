import type {
  AddCartItemInput,
  CartItem,
  CartResult,
  Money,
  Offer,
  Product,
  SearchInput,
  SearchResult,
  UpdateCartItemInput,
} from '../../domain/index.js';
import type {
  VtexAddCartItemsRequest,
  VtexCartItem,
  VtexOrderForm,
  VtexProduct,
  VtexSeller,
  VtexSearchResponse,
  VtexSearchRequest,
  VtexUpdateCartItemsRequest,
} from './vtex-types.js';

const DEFAULT_CURRENCY = 'BRL';

function mapMoney(value: number): Money {
  return {
    amount: Math.round(value * 100),
    currency: DEFAULT_CURRENCY,
  };
}

function mapSeller(seller: VtexSeller): Offer {
  const offer = seller.commertialOffer;

  if (!seller.sellerId || offer?.Price == null || offer.AvailableQuantity == null) {
    throw new Error('Invalid VTEX offer');
  }

  return {
    sellerId: seller.sellerId,
    price: mapMoney(offer.Price),
    listPrice: offer.ListPrice != null ? mapMoney(offer.ListPrice) : undefined,
    available: offer.AvailableQuantity > 0,
  };
}

/**
 * Maps a {@link VtexProduct} object to one or more {@link Product} objects.
 */
function mapProduct(product: VtexProduct): Product[] {
  const id = product.productId;

  if (!id) {
    throw new Error('Missing VTEX product ID');
  }

  return (product.items ?? []).map((item) => {
    const name = item.nameComplete ?? item.name ?? product.productName;

    if (!item.itemId || !name) {
      throw new Error('Invalid VTEX SKU');
    }

    return {
      id,
      sku: item.itemId,
      name,
      brand: product.brand,
      description: product.description,
      imageUrl: item.images?.[0]?.imageUrl,
      url: product.link,
      offers: (item.sellers ?? []).map(mapSeller),
    };
  });
}

/**
 * Maps a {@link SearchInput} object to a {@link VtexSearchRequest} object.
 */
function mapSearchRequest(input: SearchInput): VtexSearchRequest {
  if ('sku' in input) {
    throw new Error('Search by SKU is not supported yet');
  }

  return {
    query: [input.query, ...(input.tags ?? [])].join(' '),
    count: input.limit,
    page: input.cursor ? Number(input.cursor) : undefined,
    hideUnavailableItems: true,
  };
}

/**
 * Maps a {@link VtexSearchResponse} object to a {@link SearchResult} object.
 */
function mapSearchResponse(response: VtexSearchResponse): SearchResult {
  const nextPage = response.pagination?.next?.index;

  return {
    products: (response.products ?? []).flatMap(mapProduct),
    total: response.recordsFiltered ?? 0,
    nextCursor: nextPage != null ? String(nextPage) : undefined,
  };
}

function mapCartMoney(value: number): Money {
  if (!Number.isSafeInteger(value)) {
    throw new Error('Invalid VTEX cart value');
  }

  return {
    amount: value,
    currency: DEFAULT_CURRENCY,
  };
}

function mapCartUrl(value: string | undefined, baseUrl: string): string | undefined {
  if (!value) {
    return undefined;
  }

  try {
    const url = new URL(value, baseUrl);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function mapCartItem(item: VtexCartItem, baseUrl: string): CartItem {
  const name = item.name || item.skuName;
  const unitPrice = item.priceDefinition?.calculatedSellingPrice ?? item.sellingPrice;

  if (
    !item.uniqueId ||
    !item.id ||
    !item.productId ||
    !item.seller ||
    !name ||
    item.quantity == null ||
    !Number.isSafeInteger(item.quantity) ||
    item.quantity < 0 ||
    unitPrice == null
  ) {
    throw new Error('Invalid VTEX cart item');
  }

  const lineTotal = item.priceDefinition?.total;

  return {
    id: item.uniqueId,
    product: {
      id: item.productId,
      sku: item.id,
      name,
      brand: item.additionalInfo?.brandName,
      imageUrl: mapCartUrl(item.imageUrl, baseUrl),
      url: mapCartUrl(item.detailUrl, baseUrl),
    },
    sellerId: item.seller,
    quantity: item.quantity,
    unitPrice: mapCartMoney(unitPrice),
    lineTotal: lineTotal != null ? mapCartMoney(lineTotal) : undefined,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function mapCartTotalizer(totalizers: unknown[] | undefined, id: string): Money | undefined {
  for (const totalizer of totalizers ?? []) {
    if (isRecord(totalizer) && totalizer.id === id && typeof totalizer.value === 'number') {
      return mapCartMoney(totalizer.value);
    }
  }
  return undefined;
}

function mapCartWarnings(messages: unknown[] | undefined): string[] {
  return (messages ?? []).flatMap((message) => {
    if (typeof message === 'string' && message.trim()) {
      return [message];
    }

    if (
      isRecord(message) &&
      typeof message.text === 'string' &&
      message.text.trim() &&
      message.status !== 'success'
    ) {
      return [message.text];
    }

    return [];
  });
}

/**
 * Maps a {@link VtexOrderForm} object to a {@link CartResult} object.
 */
function mapCartResponse(response: VtexOrderForm, baseUrl: string): CartResult {
  if (!response.orderFormId || response.value == null || !Array.isArray(response.items)) {
    throw new Error('Invalid VTEX order form');
  }

  const discount = mapCartTotalizer(response.totalizers, 'Discounts');
  const warnings = mapCartWarnings(response.messages);

  return {
    cart: {
      id: response.orderFormId,
      items: response.items.map((item) => mapCartItem(item, baseUrl)),
      subtotal: mapCartTotalizer(response.totalizers, 'Items'),
      discount: discount != null ? mapCartMoney(Math.abs(discount.amount)) : undefined,
      shipping: mapCartTotalizer(response.totalizers, 'Shipping'),
      total: mapCartMoney(response.value),
    },
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}

function assertCartQuantity(quantity: number, minimum: number): void {
  if (!Number.isInteger(quantity) || quantity < minimum || quantity > 2147483647) {
    throw new Error('Invalid cart item quantity');
  }
}

/**
 * Maps a batch of {@link AddCartItemInput} objects to a {@link VtexAddCartItemsRequest}.
 */
function mapAddCartRequest(input: AddCartItemInput[]): VtexAddCartItemsRequest {
  if (input.length === 0) {
    throw new Error('No cart items provided');
  }

  const items = new Map<string, AddCartItemInput>();

  for (const item of input) {
    if (!item.sku.trim() || !item.sellerId.trim()) {
      throw new Error('Missing SKU or seller ID');
    }

    assertCartQuantity(item.quantity, 1);

    const key = JSON.stringify([item.sku, item.sellerId]);
    const quantity = (items.get(key)?.quantity ?? 0) + item.quantity;

    assertCartQuantity(quantity, 1);

    items.set(key, { ...item, quantity });
  }

  return {
    orderItems: Array.from(items.values(), (item, index) => ({
      id: item.sku,
      seller: item.sellerId,
      quantity: item.quantity,
      index,
    })),
  };
}

/**
 * Resolves domain cart item IDs against the current VTEX item positions.
 */
function mapUpdateCartRequest(
  input: UpdateCartItemInput[],
  items: VtexCartItem[],
): VtexUpdateCartItemsRequest {
  if (input.length === 0) {
    throw new Error('No cart items provided');
  }

  const seen = new Set<string>();

  return {
    orderItems: input.map(({ id, quantity }) => {
      assertCartQuantity(quantity, 0);

      if (seen.has(id)) {
        throw new Error('Duplicate cart item ID');
      }
      seen.add(id);

      const index = items.findIndex((item) => item.uniqueId === id);

      if (index < 0) {
        throw new Error(`Cart item not found: ${id}`);
      }

      return { index, quantity };
    }),
  };
}

export {
  mapAddCartRequest,
  mapCartResponse,
  mapProduct,
  mapSearchResponse,
  mapSearchRequest,
  mapUpdateCartRequest,
};
