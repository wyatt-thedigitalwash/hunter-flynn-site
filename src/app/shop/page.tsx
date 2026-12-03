import type { Metadata } from "next";
import ProductCard from "@/components/shop/ProductCard";
import ProductDetail from "@/components/shop/ProductDetail";
import ProductJsonLd from "@/components/shop/ProductJsonLd";
import { SITE } from "@/lib/site";
import { getSeller, listProducts } from "@/lib/store";

export const metadata: Metadata = {
  title: "Shop",
  description: `Official ${SITE.artistName} store. Vinyl and merch.`,
  alternates: { canonical: `${SITE.url}/shop` },
  openGraph: {
    title: `Shop | ${SITE.artistName}`,
    description: `Official ${SITE.artistName} store. Vinyl and merch.`,
    url: `${SITE.url}/shop`,
  },
};

export default async function ShopPage() {
  const [products, seller] = await Promise.all([listProducts(), getSeller()]);
  const single = products.length === 1 ? products[0] : null;

  return (
    <>
      <section aria-label="Page header" className="bg-black pt-36 pb-16 px-6" data-bg="dark">
        <h1
          className="font-din uppercase tracking-widest text-white text-center"
          style={{ fontSize: "clamp(48px, 8vw, 80px)" }}
        >
          Shop
        </h1>
      </section>

      <section aria-label="Products" className="bg-black pb-20 px-6" data-bg="dark">
        {products.length === 0 && (
          <p className="font-adobe text-white text-base text-center">
            Nothing in the store right now. Check back soon.
          </p>
        )}

        {single && (
          <>
            <ProductJsonLd
              product={single}
              url={`${SITE.url}/shop/${single.handle}`}
              brand={SITE.artistName}
              sellerName={seller?.name ?? null}
            />
            <ProductDetail product={single} sellerName={seller?.name ?? null} headingLevel="h2" priority />
          </>
        )}

        {products.length > 1 && (
          <div className="mx-auto w-full max-w-[1000px] grid grid-cols-1 sm:grid-cols-2 gap-10">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
