import Image from "next/image";
import { formatPriceRange, formatShipDate } from "@/lib/shopify/format";
import type { Product } from "@/lib/shopify/types";
import AddToCart from "./AddToCart";

// Image left, details right, stacked on mobile. Used for the product page and
// for /shop when the store holds a single product (a featured release).
export default function ProductDetail({
  product,
  sellerName,
  headingLevel = "h1",
  priority = false,
}: {
  product: Product;
  sellerName: string | null;
  headingLevel?: "h1" | "h2";
  priority?: boolean;
}) {
  const Heading = headingLevel;
  const image = product.featuredImage;

  return (
    <div className="mx-auto w-full max-w-[1000px] grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-start">
      <div className="relative w-full aspect-square bg-white/5">
        {image && (
          <Image
            src={image.url}
            alt={image.altText || product.title}
            fill
            priority={priority}
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 470px"
          />
        )}
        {product.preorder && (
          <span className="absolute top-3 left-3 bg-black text-white font-din uppercase tracking-widest text-[11px] py-1.5 px-3">
            Pre-order
          </span>
        )}
      </div>

      <div className="flex flex-col items-center md:items-start text-center md:text-left">
        {product.productType && (
          <span className="font-din uppercase tracking-[0.3em] text-white text-sm">{product.productType}</span>
        )}
        <Heading
          className="font-din uppercase tracking-widest text-white leading-tight mt-3"
          style={{ fontSize: "clamp(32px, 5vw, 48px)" }}
        >
          {product.title}
        </Heading>

        <p className="font-adobe text-white text-2xl mt-5">{formatPriceRange(product.minPrice, product.maxPrice)}</p>
        <p className="font-adobe text-white/70 text-sm mt-1">Shipping and tax are calculated at checkout.</p>

        {product.shipDate && (
          <p className="font-adobe text-white text-base mt-4">Ships by {formatShipDate(product.shipDate)}</p>
        )}

        <div className="mt-8 w-full">
          <AddToCart productTitle={product.title} variants={product.variants} preorder={product.preorder} />
        </div>

        {product.descriptionRich.length > 0 && (
          <div className="mt-8 flex flex-col gap-3 max-w-[28rem]">
            {product.descriptionRich.map((runs, i) => (
              <p key={i} className="font-adobe text-white/85 text-base leading-relaxed">
                {runs.map((run, j) => {
                  // Bold and italic are the only formatting carried over from the store.
                  const className = `${run.bold ? "font-bold text-white" : ""} ${run.italic ? "italic" : ""}`.trim();
                  return className ? (
                    <span key={j} className={className}>
                      {run.text}
                    </span>
                  ) : (
                    run.text
                  );
                })}
              </p>
            ))}
          </div>
        )}

        {sellerName && <p className="font-adobe text-white/70 text-sm mt-6">Sold by {sellerName}.</p>}
      </div>
    </div>
  );
}
