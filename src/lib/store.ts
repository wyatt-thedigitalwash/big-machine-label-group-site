import "server-only";
import { cookies, headers } from "next/headers";
import {
  addLine,
  buyerIpFromHeaders,
  createCart,
  getCart,
  getProducts,
  getShopInfo,
  isConfigured,
  removeLine,
  updateLine,
  type Cart,
  type CartResult,
  type Product,
  type ShopInfo,
} from "@/lib/shopify";
import {
  CART_COOKIE,
  CART_COUNT_COOKIE,
  SHOP_ARTISTS,
  SITE,
  shippingNote,
  storefrontConfig,
  type ShopArtist,
} from "@/lib/site";

// Binds the shared Shopify module to this site: its config, its cart cookies
// and the visitor's IP. Pages and actions import from here, not from the module.

const CART_MAX_AGE = 60 * 60 * 24 * 14;

export function storeEnabled(): boolean {
  return isConfigured(storefrontConfig());
}

/** A product with its artist and its one shipping line. */
export type ShopProduct = Product & { artist: ShopArtist; shipNote: string | null };
export type ArtistCatalog = { artist: ShopArtist; products: ShopProduct[] };

async function readCatalog(artist: ShopArtist): Promise<ArtistCatalog> {
  const products = await getProducts(storefrontConfig(), artist.collection);
  return {
    artist,
    products: products.map((p) => ({ ...p, artist, shipNote: shippingNote(p.handle, p.preorder) })),
  };
}

/**
 * Every artist's products, in the order set in src/lib/site.ts. Reads never
 * throw: a Shopify outage shows an empty store, not an error page.
 */
export async function listCatalogs(): Promise<ArtistCatalog[]> {
  if (!storeEnabled()) return [];
  return Promise.all(
    SHOP_ARTISTS.map(async (artist) => {
      try {
        return await readCatalog(artist);
      } catch {
        return { artist, products: [] };
      }
    }),
  );
}

/** All products once each, even if one sits in two collections. */
export async function listProducts(): Promise<ShopProduct[]> {
  const seen = new Set<string>();
  return (await listCatalogs())
    .flatMap((c) => c.products)
    .filter((p) => !seen.has(p.handle) && seen.add(p.handle));
}

/** Looked up in the artists' collections, so nothing else in the store resolves. */
export async function findProduct(handle: string): Promise<ShopProduct | null> {
  return (await listProducts()).find((p) => p.handle === handle) ?? null;
}

export type StorePolicies = ShopInfo["policies"];

/** The store's live policy links, or null when Shopify cannot be reached. */
export async function getPolicies(): Promise<StorePolicies | null> {
  if (!storeEnabled()) return null;
  try {
    return (await getShopInfo(storefrontConfig())).policies;
  } catch {
    return null;
  }
}

/** Adds each line's shipping note, worked out now so it expires on time. */
function withNotes(cart: Cart | null): Cart | null {
  if (!cart) return null;
  return {
    ...cart,
    lines: cart.lines.map((l) => ({ ...l, shipNote: shippingNote(l.productHandle, l.preorder) })),
  };
}

function resultWithNotes(result: CartResult): CartResult {
  return { ...result, cart: withNotes(result.cart) };
}

async function buyerIp(): Promise<string | null> {
  return buyerIpFromHeaders(await headers());
}

async function writeCartCookies(cart: Cart | null): Promise<void> {
  const store = await cookies();
  if (!cart) {
    store.delete(CART_COOKIE);
    store.delete(CART_COUNT_COOKIE);
    return;
  }
  const base = {
    path: "/",
    maxAge: CART_MAX_AGE,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
  };
  // The cart id carries a secret key, so it is never readable by scripts.
  store.set(CART_COOKIE, cart.id, { ...base, httpOnly: true });
  store.set(CART_COUNT_COOKIE, String(cart.totalQuantity), { ...base, httpOnly: false });
}

/** The visitor's cart. Read-only, so it is safe to call from a page. */
export async function readCart(): Promise<Cart | null> {
  if (!storeEnabled()) return null;
  const id = (await cookies()).get(CART_COOKIE)?.value;
  if (!id) return null;
  try {
    return withNotes(await getCart(storefrontConfig(), id, await buyerIp()));
  } catch {
    return null;
  }
}

const UNAVAILABLE = "The store is unavailable right now. Please try again.";

function clampQuantity(quantity: number): number {
  if (!Number.isInteger(quantity)) return 1;
  return Math.min(Math.max(quantity, 1), SITE.shop.maxQuantityPerLine);
}

/** Cart changes below set cookies, so they run only in actions and route handlers. */
export async function addToCart(variantId: string, quantity: number): Promise<CartResult> {
  if (!storeEnabled()) return { cart: null, error: UNAVAILABLE };
  const config = storefrontConfig();
  const ip = await buyerIp();
  try {
    // Only items this site lists can be added, so a product outside the
    // artists' collections cannot be put in the cart.
    const listed = (await listProducts()).some((p) => p.variants.some((v) => v.id === variantId));
    if (!listed) return { cart: await readCart(), error: "That item is not available." };
    const existing = await readCart();
    let result: CartResult;
    if (existing) {
      const line = existing.lines.find((l) => l.variantId === variantId);
      const room = SITE.shop.maxQuantityPerLine - (line?.quantity ?? 0);
      if (room <= 0) {
        return { cart: existing, error: `Limit ${SITE.shop.maxQuantityPerLine} per order.` };
      }
      result = await addLine(config, existing.id, variantId, Math.min(clampQuantity(quantity), room), ip);
    } else {
      result = await createCart(config, variantId, clampQuantity(quantity), ip);
    }
    if (result.cart) await writeCartCookies(result.cart);
    return resultWithNotes(result);
  } catch {
    return { cart: null, error: UNAVAILABLE };
  }
}

export async function changeLine(lineId: string, quantity: number): Promise<CartResult> {
  const existing = await readCart();
  if (!existing) {
    await writeCartCookies(null);
    return { cart: null, error: null };
  }
  try {
    const result =
      quantity <= 0
        ? await removeLine(storefrontConfig(), existing.id, lineId, await buyerIp())
        : await updateLine(storefrontConfig(), existing.id, lineId, clampQuantity(quantity), await buyerIp());
    if (result.cart) await writeCartCookies(result.cart);
    return resultWithNotes(result);
  } catch {
    return { cart: existing, error: UNAVAILABLE };
  }
}
