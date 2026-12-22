// Types for the Shopify Storefront module. Nothing in src/lib/shopify may be
// specific to one site: everything site-specific arrives through
// StorefrontConfig (see src/lib/site.ts for this site's values).

/** A product metafield that the store has exposed to the Storefront API. */
export type MetafieldRef = { namespace: string; key: string };

export type StorefrontConfig = {
  /** Store address, e.g. "example.myshopify.com". No protocol. */
  storeDomain: string;
  /** Private Storefront token. Preferred for server calls when present. */
  privateToken?: string;
  /** Public Storefront token. Used from the server when there is no private one. */
  publicToken?: string;
  /**
   * Product handles to leave off the site even though the store returns them.
   * A stopgap: the lasting fix is to unpublish the product from the storefront.
   */
  hiddenHandles?: readonly string[];
  /** Seconds a cached catalog response lives. */
  revalidateSeconds: number;
  /** Two-letter country used for pricing and the cart's buyer identity. */
  countryCode: string;
  /**
   * Matches the start of a product title that marks a preorder. The matched
   * text is removed from the title the site shows.
   */
  preorderTitle?: RegExp;
  /** Optional metafields for the ship date and preorder state. */
  shipDateMetafield?: MetafieldRef;
  preorderMetafield?: MetafieldRef;
};

/** A stretch of description text and whether the store set it bold or italic. */
export type TextRun = { text: string; bold: boolean; italic: boolean };

export type Money = { amount: string; currencyCode: string };

export type ShopImage = {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
};

export type ProductVariant = {
  id: string;
  title: string;
  sku: string | null;
  barcode: string | null;
  availableForSale: boolean;
  price: Money;
  compareAtPrice: Money | null;
};

export type Product = {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  productType: string;
  /** Plain-text paragraphs taken from the store's description. */
  description: string[];
  /** The same paragraphs, keeping only the store's bold and italic. */
  descriptionRich: TextRun[][];
  availableForSale: boolean;
  featuredImage: ShopImage | null;
  images: ShopImage[];
  variants: ProductVariant[];
  minPrice: Money;
  maxPrice: Money;
  updatedAt: string;
  /** ISO date, only when the store exposes a ship date metafield. */
  shipDate: string | null;
  /** True when the title or the preorder metafield marks it. */
  preorder: boolean;
};

export type CartLine = {
  id: string;
  quantity: number;
  variantId: string;
  variantTitle: string;
  productHandle: string;
  productTitle: string;
  image: ShopImage | null;
  availableForSale: boolean;
  unitPrice: Money;
  lineTotal: Money;
  shipDate: string | null;
  preorder: boolean;
  /** The site's shipping line for this item. Filled in by src/lib/store.ts. */
  shipNote: string | null;
};

export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  lines: CartLine[];
  subtotal: Money;
};

export type ShopPolicy = { title: string; url: string };

export type ShopInfo = {
  name: string;
  policies: {
    terms: ShopPolicy | null;
    refund: ShopPolicy | null;
    shipping: ShopPolicy | null;
    privacy: ShopPolicy | null;
  };
};

/** Result of a cart change: the cart as it now stands, plus any message. */
export type CartResult = { cart: Cart | null; error: string | null };
