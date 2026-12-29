import type { Product, Offer, Money, SearchResult, SearchInput } from '../../domain/index.js';
import type { VtexProduct, VtexSeller, VtexSearchResponse, VtexSearchRequest } from './vtex-types.js';

const DEFAULT_CURRENCY = 'BRL';

function mapMoney(value: number): Money {
  return {
    amount: Math.round(value * 100),
    currency: DEFAULT_CURRENCY,
  };
}

function mapSeller(seller: VtexSeller): Offer {
  const offer = seller.commertialOffer;

  if (
    !seller.sellerId ||
    offer?.Price == null ||
    offer.AvailableQuantity == null
  ) {
    throw new Error('Invalid VTEX offer');
  }

  return {
    sellerId: seller.sellerId,
    price: mapMoney(offer.Price),
    listPrice: offer.ListPrice != null
      ? mapMoney(offer.ListPrice)
      : undefined,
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

  return (product.items ?? []).map(item => {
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
function mapSearchRequest(
  input: SearchInput,
): VtexSearchRequest {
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
function mapSearchResponse(
  response: VtexSearchResponse,
): SearchResult {
  const nextPage = response.pagination?.next?.index;

  return {
    products: (response.products ?? []).flatMap(mapProduct),
    total: response.recordsFiltered ?? 0,
    nextCursor: nextPage != null
      ? String(nextPage)
      : undefined,
  };
}

export { mapProduct, mapSearchResponse, mapSearchRequest };
