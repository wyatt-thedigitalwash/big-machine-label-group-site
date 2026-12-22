import type { StorefrontConfig } from "@/lib/shopify/types";

// Everything about the store that is specific to this site. Artists, shipping
// notes and limits are all changed here and nowhere else.

export type ShopArtist = {
  /** Shown as the heading above the artist's products. */
  name: string;
  /** The artist's collection handle in the Big Machine store. */
  collection: string;
  /** The artist's page on this site (/artists/<slug>). */
  slug: string;
};

/** Text plus the last day it shows. It is gone the next morning. */
export type DatedNote = { text: string; endsOn: string };

export const SITE = {
  name: "Big Machine Records",
  url: "https://bigmachinerecords.com",
  /** Prefix for the cookies the cart sets. */
  storagePrefix: "bmr",
  shop: {
    countryCode: "US",
    /** Most of one item a single cart line may hold. */
    maxQuantityPerLine: 10,
    /** How long the catalog is cached, in seconds. Store edits show within this. */
    revalidateSeconds: 300,
    /** Handles to keep off the site even though they are in a collection. */
    hiddenHandles: [] as string[],
    /**
     * How the store marks a pre-order: the product title starts with
     * "PRE-ORDER!". The store has no tag or field for it. The matched text is
     * dropped from the title shown here, because a Pre-order tag replaces it.
     */
    preorderTitle: /^\s*pre-?\s?order\b[\s!:-]*/i,
  },
} as const;

/** Shop order on the page. To add an artist, add one entry. */
export const SHOP_ARTISTS: readonly ShopArtist[] = [
  { name: "Marfa", collection: "marfa", slug: "marfa" },
  { name: "Hunter Flynn", collection: "hunter-flynn", slug: "hunter-flynn" },
  { name: "Riley Green", collection: "riley-green", slug: "riley-green" },
];

/** End dates below are read in this time zone (the label's). */
const NOTE_TIME_ZONE = "America/Chicago";

/** Shown on every product that has no pre-order note of its own. */
const SHIPPING_NOTE: DatedNote = {
  text: "Orders placed now will not ship until January 4, 2027.",
  endsOn: "2027-01-04",
};

/**
 * Ship dates for pre-orders. The store does not publish them, so they are kept
 * here by product handle. A pre-order not listed gets the general note above.
 */
const PREORDER_NOTES: readonly (DatedNote & { handles: readonly string[] })[] = [
  {
    handles: [
      "pre-order-riley-greens-thats-just-me-duckman-edition-vinyl",
      "pre-order-riley-greens-thats-just-me-duckman-edition-vinyl-signed",
    ],
    text: "Ships the week of January 4, 2027.",
    endsOn: "2027-01-04",
  },
];

/** The one shipping line for a product, or null once it has expired. */
export function shippingNote(handle: string, preorder: boolean, now: Date = new Date()): string | null {
  const own = preorder ? PREORDER_NOTES.find((n) => n.handles.includes(handle)) : undefined;
  const note = own ?? SHIPPING_NOTE;
  // en-CA formats a date as YYYY-MM-DD, which compares correctly as text.
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: NOTE_TIME_ZONE }).format(now);
  return today <= note.endsOn ? note.text : null;
}

export const CART_COOKIE = `${SITE.storagePrefix}_cart`;
/** Readable by the browser so the header can show a count without a request. */
export const CART_COUNT_COOKIE = `${SITE.storagePrefix}_cart_count`;

/** Storefront settings for this site. Credentials come from the environment. */
export function storefrontConfig(): StorefrontConfig {
  return {
    storeDomain: process.env.SHOPIFY_STORE_DOMAIN ?? "",
    privateToken: process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN || undefined,
    publicToken: process.env.SHOPIFY_STOREFRONT_PUBLIC_TOKEN || undefined,
    hiddenHandles: SITE.shop.hiddenHandles,
    countryCode: SITE.shop.countryCode,
    revalidateSeconds: SITE.shop.revalidateSeconds,
    preorderTitle: SITE.shop.preorderTitle,
  };
}
