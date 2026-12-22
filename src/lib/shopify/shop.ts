import "server-only";
import { storefrontRequest } from "./client";
import { TAGS } from "./catalog";
import type { ShopInfo, ShopPolicy, StorefrontConfig } from "./types";

type RawPolicy = { title: string; url: string } | null;

function toPolicy(raw: RawPolicy): ShopPolicy | null {
  return raw?.url ? { title: raw.title, url: raw.url } : null;
}

/**
 * The store's name and its live policy links. Policies are always linked from
 * Shopify, never copied into the site, so they cannot drift from what the
 * seller publishes.
 */
export async function getShopInfo(config: StorefrontConfig): Promise<ShopInfo> {
  const data = await storefrontRequest<{
    shop: {
      name: string;
      termsOfService: RawPolicy;
      refundPolicy: RawPolicy;
      shippingPolicy: RawPolicy;
      privacyPolicy: RawPolicy;
    };
  }>(
    config,
    `query ShopInfo {
      shop {
        name
        termsOfService { title url }
        refundPolicy { title url }
        shippingPolicy { title url }
        privacyPolicy { title url }
      }
    }`,
    // The seller name and policy links rarely change, and this runs on every
    // page (footer and cart), so it keeps a longer lifetime than the catalog.
    { tags: [TAGS.shop], revalidate: 3600 },
  );

  return {
    name: data.shop.name,
    policies: {
      terms: toPolicy(data.shop.termsOfService),
      refund: toPolicy(data.shop.refundPolicy),
      shipping: toPolicy(data.shop.shippingPolicy),
      privacy: toPolicy(data.shop.privacyPolicy),
    },
  };
}
