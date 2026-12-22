import Image from "next/image";
import Link from "next/link";
import { formatPriceRange, formatShipDate } from "@/lib/shopify/format";
import type { ShopProduct } from "@/lib/store";
import AddToCart from "./AddToCart";
import ShippingNote from "./ShippingNote";

// Image left, details right, stacked on mobile.
export default function ProductDetail({ product }: { product: ShopProduct }) {
  const image = product.featuredImage;
  // One shipping line only: the note from site.ts, or the store's own date.
  const note = product.shipNote ?? (product.shipDate ? `Ships by ${formatShipDate(product.shipDate)}.` : null);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-start">
      <div className="relative w-full aspect-square">
        {image && (
          <Image
            src={image.url}
            alt={image.altText || product.title}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        )}
        {product.preorder && <span className="shop-tag absolute top-0 left-0">Pre-order</span>}
      </div>

      <div>
        <Link
          href={`/artists/${product.artist.slug}`}
          className="font-[family-name:var(--font-body)] text-[13px] uppercase no-underline text-[#C8C7C8] transition-colors duration-[400ms] ease-out hover:text-[#CA2125]"
          style={{ letterSpacing: "0.2em" }}
        >
          {product.artist.name}
        </Link>
        <h1 className="font-[family-name:var(--font-display)] text-[44px] md:text-[64px] uppercase text-white leading-none mt-3">
          {product.title}
        </h1>

        <p className="font-[family-name:var(--font-body)] text-[24px] text-white mt-5">
          {formatPriceRange(product.minPrice, product.maxPrice)}
        </p>
        <p className="font-[family-name:var(--font-body)] text-[13px] mt-1" style={{ color: "#C8C7C8" }}>
          Shipping and tax are calculated at checkout.
        </p>

        <ShippingNote note={note} preorder={product.preorder} />

        <div className={note ? "" : "mt-7"}>
          <AddToCart productTitle={product.title} variants={product.variants} preorder={product.preorder} />
        </div>

        {product.descriptionRich.length > 0 && (
          <div className="mt-8 flex flex-col gap-2">
            {product.descriptionRich.map((runs, i) => (
              <p
                key={i}
                className="font-[family-name:var(--font-body)] text-[15px] leading-relaxed"
                style={{ color: "#C8C7C8" }}
              >
                {runs.map((run, j) => {
                  // Bold and italic are the only formatting carried over from the store.
                  const className = `${run.bold ? "font-semibold text-white" : ""} ${run.italic ? "italic" : ""}`.trim();
                  return className ? (
                    <span key={j} className={className}>
                      {run.text}
                    </span>
                  ) : (
                    run.text
                  );
                })}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
