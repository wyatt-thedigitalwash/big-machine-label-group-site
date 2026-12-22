import Link from "next/link";
import SectionHeader from "@/components/SectionHeader";
import { listProducts } from "@/lib/store";
import ProductGrid from "./ProductGrid";

// Store section for other pages. On the homepage: the first four products in
// shop order. With an artist: everything that artist has. Hidden when empty.
export default async function ShopTeaserSection({ artistSlug }: { artistSlug?: string }) {
  const all = await listProducts();
  const products = artistSlug ? all.filter((p) => p.artist.slug === artistSlug) : all.slice(0, 4);
  if (products.length === 0) return null;

  // No bottom padding: the next section is on the same black and brings its own.
  return (
    <section className="w-full bg-black pt-12 md:pt-20 px-8 md:px-20">
      <SectionHeader title="Shop" />
      <ProductGrid products={products} headingLevel="h3" />
      <div className="text-center mt-10">
        <Link
          href="/shop"
          className="font-[family-name:var(--font-body)] uppercase no-underline transition-colors duration-[400ms] ease-out hover:text-white"
          style={{ fontSize: 13, color: "#CA2125" }}
        >
          Shop All &rarr;
        </Link>
      </div>
    </section>
  );
}
