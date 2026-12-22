import "server-only";
import { storefrontRequest } from "./client";
import {
  IMAGE_FIELDS,
  MONEY_FIELDS,
  fulfillmentFields,
  htmlToParagraphs,
  htmlToRichParagraphs,
  readFulfillment,
  toImage,
  toMoney,
  type RawFulfillment,
  type RawImage,
} from "./fragments";
import type { Money, Product, StorefrontConfig } from "./types";

// Cache tags. Responses refresh on the time-based lifetime in StorefrontConfig.
export const TAGS = {
  products: "shopify:products",
  shop: "shopify:shop",
} as const;

type RawProduct = RawFulfillment & {
  id: string;
  handle: string;
  vendor: string;
  productType: string;
  descriptionHtml: string;
  availableForSale: boolean;
  updatedAt: string;
  featuredImage: RawImage | null;
  images: { nodes: RawImage[] };
  priceRange: { minVariantPrice: Money; maxVariantPrice: Money };
  variants: {
    nodes: {
      id: string;
      title: string;
      sku: string | null;
      barcode: string | null;
      availableForSale: boolean;
      price: Money;
      compareAtPrice: Money | null;
    }[];
  };
};

function productFields(config: StorefrontConfig): string {
  return `
    id handle title vendor productType descriptionHtml availableForSale updatedAt
    featuredImage { ${IMAGE_FIELDS} }
    images(first: 10) { nodes { ${IMAGE_FIELDS} } }
    priceRange { minVariantPrice { ${MONEY_FIELDS} } maxVariantPrice { ${MONEY_FIELDS} } }
    variants(first: 100) { nodes {
      id title sku barcode availableForSale
      price { ${MONEY_FIELDS} } compareAtPrice { ${MONEY_FIELDS} }
    } }
    ${fulfillmentFields(config)}
  `;
}

function toProduct(raw: RawProduct, config: StorefrontConfig): Product {
  const images = raw.images.nodes.map(toImage).filter((i) => i !== null);
  return {
    id: raw.id,
    handle: raw.handle,
    vendor: raw.vendor,
    productType: raw.productType,
    description: htmlToParagraphs(raw.descriptionHtml ?? ""),
    descriptionRich: htmlToRichParagraphs(raw.descriptionHtml ?? ""),
    availableForSale: raw.availableForSale,
    featuredImage: toImage(raw.featuredImage) ?? images[0] ?? null,
    images,
    variants: raw.variants.nodes.map((v) => ({
      id: v.id,
      title: v.title,
      sku: v.sku,
      barcode: v.barcode,
      availableForSale: v.availableForSale,
      price: toMoney(v.price),
      compareAtPrice: v.compareAtPrice ? toMoney(v.compareAtPrice) : null,
    })),
    minPrice: toMoney(raw.priceRange.minVariantPrice),
    maxPrice: toMoney(raw.priceRange.maxVariantPrice),
    updatedAt: raw.updatedAt,
    ...readFulfillment(raw, config),
  };
}

/** Every product in one collection, in the collection's own order. */
export async function getProducts(config: StorefrontConfig, collectionHandle: string): Promise<Product[]> {
  const query = `
    query CollectionProducts($handle: String!, $country: CountryCode, $after: String)
    @inContext(country: $country) {
      collection(handle: $handle) {
        products(first: 100, after: $after) {
          nodes { ${productFields(config)} }
          pageInfo { hasNextPage endCursor }
        }
      }
    }`;

  type Data = {
    collection: {
      products: { nodes: RawProduct[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } };
    } | null;
  };

  const products: Product[] = [];
  let after: string | null = null;
  // Capped at ten pages (1,000 products), far past any artist catalog.
  for (let page = 0; page < 10; page++) {
    const data: Data = await storefrontRequest<Data>(config, query, {
      variables: { handle: collectionHandle, country: config.countryCode, after },
      tags: [TAGS.products],
    });
    if (!data.collection) break;
    products.push(...data.collection.products.nodes.map((node) => toProduct(node, config)));
    if (!data.collection.products.pageInfo.hasNextPage) break;
    after = data.collection.products.pageInfo.endCursor;
  }
  const hidden = new Set(config.hiddenHandles ?? []);
  return hidden.size ? products.filter((p) => !hidden.has(p.handle)) : products;
}
