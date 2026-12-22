"use client";

import Link from "next/link";
import { formatMoney } from "@/lib/shopify/format";
import type { Cart, ShopInfo, ShopPolicy } from "@/lib/shopify/types";
import CartLineItem from "./CartLineItem";
import { useCart } from "./CartProvider";

export type PoliciesProps = ShopInfo["policies"] | null;

const linkClass = "text-white underline underline-offset-2 transition-colors duration-[400ms] ease-out hover:text-[#CA2125]";

function PolicyLink({ policy, label }: { policy: ShopPolicy | null; label: string }) {
  if (!policy) return null;
  return (
    <a href={policy.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {label}
      <span className="sr-only"> (opens in new tab)</span>
    </a>
  );
}

// The cart's lines and summary. In the drawer (`pinned`) the lines scroll and
// the summary stays fixed at the bottom; on /cart everything flows in the page.
export default function CartContents({
  cart,
  policies,
  maxQuantity,
  pinned = false,
  onNavigate,
}: {
  cart: Cart | null;
  policies: PoliciesProps;
  maxQuantity: number;
  pinned?: boolean;
  onNavigate?: () => void;
}) {
  const { pending, error } = useCart();
  const empty = !cart || cart.lines.length === 0;
  // First open: the cart is still being fetched, so do not flash "empty".
  const loading = !cart && pending;
  const blocked = !empty && cart.lines.some((line) => !line.availableForSale);
  const policyLinks = policies
    ? [
        { label: "Shipping Policy", policy: policies.shipping },
        { label: "Refund Policy", policy: policies.refund },
        { label: "Privacy Policy", policy: policies.privacy },
      ].filter((p) => p.policy)
    : [];

  return (
    <div className={pinned ? "flex flex-col h-full min-h-0" : "flex flex-col"}>
      <p role="status" aria-live="polite" className="sr-only">
        {pending ? "Updating your cart" : ""}
      </p>

      <div className={pinned ? "flex-1 min-h-0 overflow-y-auto px-6" : ""}>
        {error && (
          <p role="alert" className="font-[family-name:var(--font-body)] text-white text-[14px] border border-[#CA2125] px-4 py-3 mt-5">
            {error}
          </p>
        )}

        {loading ? (
          <div className="py-5" aria-hidden="true">
            <div className="flex gap-4 animate-pulse">
              <div className="w-[88px] h-[88px] bg-white/10" />
              <div className="flex-1 flex flex-col gap-3 pt-1">
                <div className="h-3 w-3/4 bg-white/10" />
                <div className="h-3 w-1/3 bg-white/10" />
              </div>
            </div>
          </div>
        ) : empty ? (
          <div className="py-16 flex flex-col items-center text-center">
            <p className="font-[family-name:var(--font-display)] uppercase text-white text-[28px] leading-none">Your cart is empty</p>
            <Link href="/shop" onClick={onNavigate} className="shop-btn mt-8 max-w-[280px]">
              Go to Shop
            </Link>
          </div>
        ) : (
          <ul className="cart-lines" data-pending={pending}>
            {cart.lines.map((line) => (
              <CartLineItem key={line.id} line={line} maxQuantity={maxQuantity} pending={pending} />
            ))}
          </ul>
        )}
      </div>

      {!loading && !empty && (
        <div className={pinned ? "border-t border-[#1a1a1a] px-6 pt-5 pb-6" : "border-t border-[#1a1a1a] pt-6"}>
          <div className="flex justify-between items-baseline">
            <p className="font-[family-name:var(--font-display)] uppercase text-white text-[24px] leading-none">Subtotal</p>
            <p className="font-[family-name:var(--font-body)] text-white text-[18px] tabular-nums">{formatMoney(cart.subtotal)}</p>
          </div>
          <p className="font-[family-name:var(--font-body)] text-[#C8C7C8] text-[12px] leading-relaxed mt-1">
            Shipping and tax are calculated at checkout.
          </p>

          <form action="/checkout" method="post" className="mt-5">
            <button type="submit" disabled={pending || blocked} className="shop-btn">
              Checkout
            </button>
          </form>

          <p className="font-[family-name:var(--font-body)] text-[#C8C7C8] text-[12px] leading-relaxed mt-4">
            {/* Same arbitration and class-waiver call-out, and the same three
                links, as the site's Terms notice (consent/TermsGate.tsx).
                data-no-transition keeps the #section in the address. */}
            By selecting Checkout, you agree to our{" "}
            <Link href="/legal/terms" onClick={onNavigate} className={linkClass}>
              Terms &amp; Conditions
            </Link>
            , which includes your agreement to{" "}
            <Link data-no-transition href="/legal/terms#section-17" onClick={onNavigate} className={linkClass}>
              arbitrate any claims
            </Link>{" "}
            as well as a{" "}
            <Link data-no-transition href="/legal/terms#class-action-waiver" onClick={onNavigate} className={linkClass}>
              waiver of any class action rights
            </Link>
            {policies?.terms && (
              <>
                , and to the seller&apos;s <PolicyLink policy={policies.terms} label="Terms of Service" />
              </>
            )}
            . Checkout is completed on Shopify.
          </p>
          {policyLinks.length > 0 && (
            <ul className="flex flex-wrap gap-x-4 gap-y-1 mt-2 font-[family-name:var(--font-body)] text-[12px]">
              {policyLinks.map((p) => (
                <li key={p.label}>
                  <PolicyLink policy={p.policy} label={p.label} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
