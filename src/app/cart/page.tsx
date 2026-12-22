import type { Metadata } from "next";
import SectionHeader from "@/components/SectionHeader";
import CartPageContents from "@/components/shop/CartPageContents";
import { SITE } from "@/lib/site";
import { getPolicies, readCart } from "@/lib/store";

export const metadata: Metadata = {
  title: "Cart",
  description: `Review the items in your ${SITE.name} store cart before checkout.`,
  alternates: { canonical: `${SITE.url}/cart` },
  robots: { index: false, follow: true },
};

export default async function CartPage() {
  const [cart, policies] = await Promise.all([readCart(), getPolicies()]);

  return (
    <section
      aria-label="Cart"
      className="w-full min-h-screen pt-[100px] md:pt-[120px] px-8 md:px-20 pb-20 bg-black"
    >
      <SectionHeader title="Cart" as="h1" />
      <div className="w-full max-w-[720px]">
        <CartPageContents initialCart={cart} policies={policies} maxQuantity={SITE.shop.maxQuantityPerLine} />
      </div>
    </section>
  );
}
