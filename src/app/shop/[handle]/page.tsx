import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/shop/ProductDetail";
import ProductJsonLd from "@/components/shop/ProductJsonLd";
import { SITE } from "@/lib/site";
import { findProduct, listProducts } from "@/lib/store";

// See the note in ../page.tsx.
export const revalidate = 300;

type Props = { params: Promise<{ handle: string }> };

export async function generateStaticParams() {
  const products = await listProducts();
  return products.map((product) => ({ handle: product.handle }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const product = await findProduct(handle);
  if (!product) return { title: "Shop" };

  const description =
    product.description.join(" ").slice(0, 155) || `${product.title}, from the official ${SITE.name} store.`;
  const url = `${SITE.url}/shop/${product.handle}`;
  const image = product.featuredImage;

  return {
    title: product.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: product.title,
      description,
      url,
      images: image ? [{ url: image.url, alt: image.altText || product.title }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const product = await findProduct(handle);
  if (!product) notFound();

  return (
    <section
      aria-label={product.title}
      className="w-full min-h-screen pt-[100px] md:pt-[120px] px-8 md:px-20 pb-20 bg-black"
    >
      <ProductJsonLd product={product} url={`${SITE.url}/shop/${product.handle}`} brand={product.artist.name} />
      <nav aria-label="Breadcrumb" className="mb-6">
        <Link
          href="/shop"
          className="inline-block py-2 font-[family-name:var(--font-body)] text-[13px] uppercase text-white no-underline transition-colors duration-[400ms] ease-out hover:text-[#CA2125]"
        >
          <span aria-hidden="true">&larr; </span>Shop
        </Link>
      </nav>
      <ProductDetail product={product} />
    </section>
  );
}
