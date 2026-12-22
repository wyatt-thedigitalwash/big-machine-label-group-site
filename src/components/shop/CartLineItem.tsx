"use client";

import Image from "next/image";
import Link from "next/link";
import { setLineQuantityForm } from "@/app/cart/actions";
import { formatMoney, formatShipDate } from "@/lib/shopify/format";
import type { CartLine } from "@/lib/shopify/types";
import { useCart } from "./CartProvider";

const stepClass =
  "cursor-pointer disabled:cursor-not-allowed w-11 h-11 flex items-center justify-center bg-transparent border-none text-white text-[16px] transition-colors duration-[400ms] ease-out hover:text-[#CA2125] disabled:opacity-40 disabled:hover:text-white";

function StepButton({
  line,
  quantity,
  label,
  symbol,
  disabled,
}: {
  line: CartLine;
  quantity: number;
  label: string;
  symbol: string;
  disabled: boolean;
}) {
  const { setQuantity } = useCart();
  // A real form post, so the button also works before scripts have loaded.
  return (
    <form
      action={setLineQuantityForm}
      onSubmit={(e) => {
        e.preventDefault();
        setQuantity(line.id, quantity);
      }}
    >
      <input type="hidden" name="lineId" value={line.id} />
      <input type="hidden" name="quantity" value={quantity} />
      <button type="submit" disabled={disabled} aria-label={`${label}: ${line.productTitle}`} className={stepClass}>
        <span aria-hidden="true">{symbol}</span>
      </button>
    </form>
  );
}

// One cart line: art on the left; title and price on the top row, and the
// quantity stepper and Remove on a bottom row that lines up with the art.
export default function CartLineItem({
  line,
  maxQuantity,
  pending,
}: {
  line: CartLine;
  maxQuantity: number;
  pending: boolean;
}) {
  const { setQuantity } = useCart();
  // One shipping line only: the note from site.ts, or the store's own date.
  const shipLine = line.shipNote ?? (line.shipDate ? `Ships by ${formatShipDate(line.shipDate)}.` : null);
  const hasVariantName = line.variantTitle && line.variantTitle !== "Default Title";

  return (
    <li className="cart-line flex gap-4 py-5 border-b border-[#1a1a1a] last:border-b-0">
      <Link
        href={`/shop/${line.productHandle}`}
        tabIndex={-1}
        aria-hidden="true"
        className="relative w-[88px] h-[88px] shrink-0 block transition-opacity duration-[400ms] ease-out hover:opacity-80"
      >
        {line.image && (
          <Image
            src={line.image.url}
            alt={line.image.altText || line.productTitle}
            fill
            sizes="88px"
            className="object-cover"
          />
        )}
      </Link>

      <div className="flex-1 min-w-0 min-h-[88px] flex flex-col justify-between gap-3">
        <div>
          <div className="flex justify-between items-baseline gap-4">
            <Link
              href={`/shop/${line.productHandle}`}
              className="font-[family-name:var(--font-body)] text-white text-[14px] leading-snug no-underline transition-colors duration-[400ms] ease-out hover:text-[#CA2125]"
            >
              {line.productTitle}
            </Link>
            <p className="font-[family-name:var(--font-body)] text-white text-[14px] leading-snug whitespace-nowrap">
              {formatMoney(line.lineTotal)}
            </p>
          </div>
          {hasVariantName && <p className="font-[family-name:var(--font-body)] text-[#C8C7C8] text-[13px] mt-1">{line.variantTitle}</p>}
          {line.preorder && (
            <span className="shop-tag mt-2" data-size="small">
              Pre-order
            </span>
          )}
          {shipLine && (
            <p className="font-[family-name:var(--font-body)] font-semibold text-white text-[13px] leading-normal mt-2">{shipLine}</p>
          )}
          {!line.availableForSale && (
            <p className="font-[family-name:var(--font-body)] text-white text-[13px] mt-1">Sold out. Remove this item to check out.</p>
          )}
        </div>

        <div className="flex items-center justify-between">
          {/* One joined control: minus, count, plus. */}
          <div className="flex items-center border border-[#717171]">
            <StepButton
              line={line}
              quantity={line.quantity - 1}
              label="Decrease quantity"
              symbol="−"
              disabled={pending}
            />
            <span
              className="font-[family-name:var(--font-body)] text-white text-[14px] w-11 h-11 flex items-center justify-center border-x border-[#717171] tabular-nums"
              aria-label={`Quantity ${line.quantity}`}
            >
              {line.quantity}
            </span>
            <StepButton
              line={line}
              quantity={line.quantity + 1}
              label="Increase quantity"
              symbol="+"
              disabled={pending || line.quantity >= maxQuantity}
            />
          </div>

          <form
            action={setLineQuantityForm}
            onSubmit={(e) => {
              e.preventDefault();
              setQuantity(line.id, 0);
            }}
          >
            <input type="hidden" name="lineId" value={line.id} />
            <input type="hidden" name="quantity" value={0} />
            <button
              type="submit"
              disabled={pending}
              aria-label={`Remove ${line.productTitle}`}
              className="cursor-pointer disabled:cursor-not-allowed h-11 bg-transparent border-none p-0 font-[family-name:var(--font-body)] uppercase text-[#C8C7C8] text-[13px] transition-colors duration-[400ms] ease-out hover:text-[#CA2125]"
            >
              Remove
            </button>
          </form>
        </div>
      </div>
    </li>
  );
}
