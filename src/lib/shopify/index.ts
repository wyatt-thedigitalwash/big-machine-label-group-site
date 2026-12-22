// Server-side Shopify Storefront module. Self-contained so it can be lifted
// into a shared package: it imports nothing from the rest of the site, and
// every site-specific value arrives through StorefrontConfig.
//
// Client components may import only "./format" and "./types".

export { STOREFRONT_API_VERSION, ShopifyError, buyerIpFromHeaders, isConfigured } from "./client";
export { TAGS, getProducts } from "./catalog";
export { addLine, createCart, getCart, isCartId, isLineId, isVariantId, removeLine, updateLine } from "./cart";
export { getShopInfo } from "./shop";
export type * from "./types";
