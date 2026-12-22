import type { Product } from "@/lib/shopify/types";

// schema.org Product data for search engines.
export default function ProductJsonLd({
  product,
  url,
  brand,
}: {
  product: Product;
  url: string;
  brand: string;
}) {
  const offers = product.variants.map((variant) => ({
    "@type": "Offer",
    url,
    price: variant.price.amount,
    priceCurrency: variant.price.currencyCode,
    availability: `https://schema.org/${!variant.availableForSale ? "OutOfStock" : product.preorder ? "PreOrder" : "InStock"}`,
    itemCondition: "https://schema.org/NewCondition",
    ...(variant.sku ? { sku: variant.sku } : {}),
    ...(variant.barcode ? { gtin: variant.barcode } : {}),
  }));

  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    url,
    ...(product.description.length ? { description: product.description.join(" ") } : {}),
    ...(product.images.length ? { image: product.images.map((i) => i.url) } : {}),
    ...(product.productType ? { category: product.productType } : {}),
    brand: { "@type": "Brand", name: brand },
    offers: offers.length === 1 ? offers[0] : offers,
  };

  // "<" is escaped so store text can never close the script tag.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
