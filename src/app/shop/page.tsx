import type { Metadata } from "next";
import SectionHeader from "@/components/SectionHeader";
import ProductGrid from "@/components/shop/ProductGrid";
import { SHOP_ARTISTS, SITE } from "@/lib/site";
import { listProducts } from "@/lib/store";

// Matches SITE.shop.revalidateSeconds (Next needs a literal here). Also what
// lets the shipping note expire without a deploy.
export const revalidate = 300;

const description = `The official ${SITE.name} store. Vinyl and more from ${SHOP_ARTISTS.map((a) => a.name).join(", ")}.`;

export const metadata: Metadata = {
  title: "Shop",
  description,
  alternates: { canonical: `${SITE.url}/shop` },
  openGraph: {
    title: `Shop | ${SITE.name}`,
    description,
    url: `${SITE.url}/shop`,
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
};

export default async function ShopPage() {
  // One grid, in the artist order set in src/lib/site.ts.
  const products = await listProducts();

  return (
    <section aria-label="Shop" className="w-full min-h-screen pt-[100px] md:pt-[120px] px-8 md:px-20 pb-20 bg-black">
      <SectionHeader title="Shop" as="h1" />

      {products.length === 0 && (
        <p className="font-[family-name:var(--font-body)] text-[14px]" style={{ color: "#C8C7C8" }}>
          Nothing in the store right now. Check back soon.
        </p>
      )}

      {products.length > 0 && <ProductGrid products={products} headingLevel="h2" eager />}
    </section>
  );
}
