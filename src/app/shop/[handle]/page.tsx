import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/shop/ProductDetail";
import ProductJsonLd from "@/components/shop/ProductJsonLd";
import { SITE } from "@/lib/site";
import { findProduct, getSeller, listProducts } from "@/lib/store";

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
    product.description.join(" ").slice(0, 155) || `${product.title}, from the official ${SITE.artistName} store.`;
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
  const [product, seller] = await Promise.all([findProduct(handle), getSeller()]);
  if (!product) notFound();

  return (
    <section aria-label={product.title} className="bg-black pt-36 pb-20 px-6" data-bg="dark">
      <ProductJsonLd
        product={product}
        url={`${SITE.url}/shop/${product.handle}`}
        brand={SITE.artistName}
        sellerName={seller?.name ?? null}
      />
      <nav aria-label="Breadcrumb" className="mx-auto w-full max-w-[1000px] mb-8">
        <Link
          href="/shop"
          className="group inline-flex items-center gap-2 font-din uppercase tracking-widest text-white text-sm transition-opacity duration-200 hover:opacity-70"
        >
          <span aria-hidden="true" className="inline-block transition-transform duration-300 ease-out group-hover:-translate-x-1">&larr;</span>
          Shop
        </Link>
      </nav>
      <ProductDetail product={product} sellerName={seller?.name ?? null} priority />
    </section>
  );
}
