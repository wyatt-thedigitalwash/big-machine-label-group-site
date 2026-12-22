"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";

// Header cart control. It is a link to /cart, so it works without scripts;
// with scripts it opens the drawer instead (except on /cart itself).
// data-no-transition keeps PageTransition from navigating on the click.
export default function CartButton() {
  const { count, openCart } = useCart();
  const pathname = usePathname();

  return (
    <Link
      href="/cart"
      prefetch={false}
      data-no-transition
      onClick={(e) => {
        if (pathname === "/cart") return;
        e.preventDefault();
        openCart();
      }}
      aria-label={count > 0 ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}
      className="relative flex items-center justify-center w-11 h-11 text-white no-underline transition-colors duration-[400ms] ease-out hover:text-[#CA2125]"
    >
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M5 8h14l-1 12H6L5 8z" />
        <path d="M9 8V6a3 3 0 016 0v2" />
      </svg>
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-0.5 right-0 min-w-[18px] h-[18px] px-1 bg-[#CA2125] text-white font-[family-name:var(--font-body)] font-semibold text-[11px] leading-[18px] text-center"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
