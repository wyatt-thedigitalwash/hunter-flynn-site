"use client";

import { useState } from "react";
import { addItemForm } from "@/app/cart/actions";
import { formatMoney } from "@/lib/shopify/format";
import type { ProductVariant } from "@/lib/shopify/types";
import { useCart } from "./CartProvider";

// Adds one exact variant to the cart as its own line. Posts a plain form when
// scripts are not running, which lands the buyer on /cart.
export default function AddToCart({
  productTitle,
  variants,
  preorder,
}: {
  productTitle: string;
  variants: ProductVariant[];
  preorder: boolean;
}) {
  const { add, pending } = useCart();
  // True only while this button's own add is saving.
  const [adding, setAdding] = useState(false);
  if (adding && !pending) setAdding(false);
  const firstAvailable = variants.find((v) => v.availableForSale) ?? variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id ?? "");
  const selected = variants.find((v) => v.id === variantId) ?? firstAvailable;

  if (!selected) return null;
  const soldOut = !selected.availableForSale;
  const label = soldOut ? "Sold Out" : preorder ? "Pre-Order" : "Add to Cart";
  const shown = adding ? "Adding" : label;

  return (
    <form
      action={addItemForm}
      onSubmit={(e) => {
        e.preventDefault();
        if (soldOut) return;
        setAdding(true);
        add(selected.id, 1);
      }}
      className="w-full flex flex-col items-center md:items-start"
    >
      {variants.length > 1 ? (
        <label className="w-full max-w-[20rem] mb-5 flex flex-col gap-2">
          <span className="font-din uppercase tracking-widest text-white text-xs">Option</span>
          <select
            name="variantId"
            value={variantId}
            onChange={(e) => setVariantId(e.target.value)}
            className="bg-black text-white font-adobe text-base border border-white/60 px-3 py-3"
          >
            {variants.map((v) => (
              <option key={v.id} value={v.id} disabled={!v.availableForSale}>
                {v.title} ({v.availableForSale ? formatMoney(v.price) : "Sold out"})
              </option>
            ))}
          </select>
        </label>
      ) : (
        <input type="hidden" name="variantId" value={selected.id} />
      )}
      <input type="hidden" name="quantity" value={1} />
      <button
        type="submit"
        disabled={soldOut || pending}
        aria-label={`${label}: ${productTitle}`}
        data-sold-out={soldOut}
        aria-busy={adding}
        className="shop-btn min-w-[13rem]"
      >
        {shown}
      </button>
    </form>
  );
}
