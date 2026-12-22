"use client";

import { useEffect } from "react";
import type { Cart } from "@/lib/shopify/types";
import CartContents, { type PoliciesProps } from "./CartContents";
import { useCart } from "./CartProvider";

// The /cart page. The server renders the cart it read from the cookie, so the
// page is complete before (or without) scripts; once scripts run, changes made
// here and in the drawer share one state.
export default function CartPageContents({
  initialCart,
  policies,
  maxQuantity,
}: {
  initialCart: Cart | null;
  policies: PoliciesProps;
  maxQuantity: number;
}) {
  const { cart, loaded, seed } = useCart();

  useEffect(() => {
    seed(initialCart);
  }, [initialCart, seed]);

  return <CartContents cart={loaded ? cart : initialCart} policies={policies} maxQuantity={maxQuantity} />;
}
