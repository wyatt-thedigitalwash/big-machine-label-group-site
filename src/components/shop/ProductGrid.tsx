import type { ShopProduct } from "@/lib/store";
import ProductCard from "./ProductCard";

// Two across on a phone, four on desktop. Used on /shop and the homepage.
export default function ProductGrid({
  products,
  headingLevel,
  eager = false,
}: {
  products: ShopProduct[];
  headingLevel: "h2" | "h3";
  eager?: boolean;
}) {
  return (
    <ul className="list-none p-0 m-0 grid grid-cols-2 lg:grid-cols-4 gap-x-4 md:gap-x-6 gap-y-10 md:gap-y-14">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} headingLevel={headingLevel} eager={eager} />
        </li>
      ))}
    </ul>
  );
}
