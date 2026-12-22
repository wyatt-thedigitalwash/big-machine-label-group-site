import Image from "next/image";
import Link from "next/link";
import { formatPriceRange } from "@/lib/shopify/format";
import type { ShopProduct } from "@/lib/store";

// Grid card. Same treatment as the roster cards on /artists: art eases in on
// hover, title in Bebas turning red.
export default function ProductCard({
  product,
  headingLevel: Heading,
  eager,
}: {
  product: ShopProduct;
  headingLevel: "h2" | "h3";
  eager: boolean;
}) {
  const image = product.featuredImage;

  return (
    <Link href={`/shop/${product.handle}`} className="group block no-underline">
      <div className="relative overflow-hidden w-full aspect-square">
        {image && (
          <Image
            src={image.url}
            alt={image.altText || product.title}
            fill
            loading={eager ? "eager" : "lazy"}
            className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.03]"
            sizes="(max-width: 1024px) 50vw, 25vw"
          />
        )}
        {(product.preorder || !product.availableForSale) && (
          <span className="absolute top-0 left-0 flex">
            {product.preorder && <span className="shop-tag" data-size="card">Pre-order</span>}
            {!product.availableForSale && (
              <span className="shop-tag" data-tone="muted" data-size="card">
                Sold out
              </span>
            )}
          </span>
        )}
      </div>
      <p className="font-[family-name:var(--font-body)] text-[12px] md:text-[13px] uppercase mt-4" style={{ color: "#C8C7C8" }}>
        {product.artist.name}
      </p>
      <Heading className="font-[family-name:var(--font-display)] text-[20px] md:text-[24px] leading-[1.1] uppercase text-white mt-1 transition-colors duration-[400ms] ease-out group-hover:text-[#CA2125]">
        {product.title}
      </Heading>
      <p className="font-[family-name:var(--font-body)] text-[14px] mt-2" style={{ color: "#C8C7C8" }}>
        {formatPriceRange(product.minPrice, product.maxPrice)}
      </p>
    </Link>
  );
}
