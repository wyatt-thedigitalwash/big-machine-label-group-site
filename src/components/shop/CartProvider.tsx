"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { addItem, loadCart, setLineQuantity } from "@/app/cart/actions";
import type { Cart, CartResult } from "@/lib/shopify/types";

// Holds the cart for the header button, the drawer and the /cart page. The
// cart itself lives in Shopify; the browser only ever sees the item count
// cookie, never the cart id.

type CartContextValue = {
  cart: Cart | null;
  count: number;
  /** True once the cart has been loaded from the server or seeded by a page. */
  loaded: boolean;
  open: boolean;
  pending: boolean;
  error: string | null;
  openCart: () => void;
  closeCart: () => void;
  add: (variantId: string, quantity: number) => void;
  setQuantity: (lineId: string, quantity: number) => void;
  /** Seed from a server-rendered cart (the /cart page). */
  seed: (cart: Cart | null) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}

// The count cookie has no change event; it is re-read on every render, and
// every cart change re-renders this provider.
const subscribeNever = () => () => {};

function readCountCookie(name: string): number {
  const match = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`));
  const n = match ? Number.parseInt(match.slice(name.length + 1), 10) : 0;
  return Number.isInteger(n) && n > 0 ? n : 0;
}

export default function CartProvider({
  countCookie,
  children,
}: {
  countCookie: string;
  children: React.ReactNode;
}) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Until the cart itself is loaded, the header count comes from the cookie.
  // It is only known in the browser, so the server renders zero.
  const cookieCount = useSyncExternalStore(
    subscribeNever,
    () => readCountCookie(countCookie),
    () => 0,
  );
  const count = loaded ? (cart?.totalQuantity ?? 0) : cookieCount;

  const apply = useCallback((result: CartResult) => {
    setError(result.error);
    if (result.cart || !result.error) {
      setCart(result.cart);
      setLoaded(true);
    }
  }, []);

  const run = useCallback(
    (work: () => Promise<CartResult>) => {
      startTransition(async () => {
        try {
          apply(await work());
        } catch {
          setError("The store is unavailable right now. Please try again.");
        }
      });
    },
    [apply],
  );

  const openCart = useCallback(() => {
    setOpen(true);
    run(loadCart);
  }, [run]);

  const closeCart = useCallback(() => setOpen(false), []);

  const add = useCallback(
    (variantId: string, quantity: number) => {
      setOpen(true);
      run(() => addItem(variantId, quantity));
    },
    [run],
  );

  const setQuantity = useCallback(
    (lineId: string, quantity: number) => run(() => setLineQuantity(lineId, quantity)),
    [run],
  );

  const seed = useCallback((next: Cart | null) => {
    setCart(next);
    setLoaded(true);
  }, []);

  const value = useMemo(
    () => ({ cart, count, loaded, open, pending, error, openCart, closeCart, add, setQuantity, seed }),
    [cart, count, loaded, open, pending, error, openCart, closeCart, add, setQuantity, seed],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
