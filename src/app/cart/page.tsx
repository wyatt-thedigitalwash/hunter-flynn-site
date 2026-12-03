import type { Metadata } from "next";
import CartPageContents from "@/components/shop/CartPageContents";
import { SITE } from "@/lib/site";
import { getSeller, readCart } from "@/lib/store";

export const metadata: Metadata = {
  title: "Cart",
  description: `Review the items in your ${SITE.artistName} store cart before checkout.`,
  alternates: { canonical: `${SITE.url}/cart` },
  robots: { index: false, follow: true },
};

export default async function CartPage() {
  const [cart, seller] = await Promise.all([readCart(), getSeller()]);

  return (
    <section aria-label="Cart" className="bg-black pt-36 pb-20 px-6" data-bg="dark">
      <h1
        className="font-din uppercase tracking-widest text-white text-center"
        style={{ fontSize: "clamp(48px, 8vw, 80px)" }}
      >
        Cart
      </h1>
      <div className="mx-auto w-full max-w-[640px] mt-10">
        <CartPageContents initialCart={cart} seller={seller} maxQuantity={SITE.shop.maxQuantityPerLine} />
      </div>
    </section>
  );
}
