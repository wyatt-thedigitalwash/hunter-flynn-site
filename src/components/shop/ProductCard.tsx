import Image from "next/image";
import Link from "next/link";
import { formatPriceRange } from "@/lib/shopify/format";
import type { Product } from "@/lib/shopify/types";

// Grid card. Mirrors the singles cards on /music: square art, title, one line
// of DIN underneath.
export default function ProductCard({ product }: { product: Product }) {
  const image = product.featuredImage;
  const badge = !product.availableForSale ? "Sold out" : product.preorder ? "Pre-order" : "";

  return (
    <article className="shop-card flex flex-col items-center">
      <Link
        href={`/shop/${product.handle}`}
        tabIndex={-1}
        aria-hidden="true"
        className="shop-card-art relative w-full aspect-square block overflow-hidden bg-white/5"
      >
        {image && (
          <Image
            src={image.url}
            alt={image.altText || product.title}
            fill
            loading="lazy"
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 480px"
          />
        )}
        {badge && (
          <span className="absolute top-3 left-3 bg-black text-white font-din uppercase tracking-widest text-[10px] py-1.5 px-3">
            {badge}
          </span>
        )}
      </Link>
      <h2 className="font-adobe italic text-white text-[22px] mt-4 text-center">
        <Link href={`/shop/${product.handle}`} className="shop-card-title pb-0.5">
          {product.title}
        </Link>
      </h2>
      <p className="font-din uppercase tracking-widest text-white text-sm mt-2 text-center">
        {formatPriceRange(product.minPrice, product.maxPrice)}
      </p>
    </article>
  );
}
