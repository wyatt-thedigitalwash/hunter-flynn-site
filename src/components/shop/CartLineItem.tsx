"use client";

import Image from "next/image";
import Link from "next/link";
import { setLineQuantityForm } from "@/app/cart/actions";
import { formatMoney, formatShipDate } from "@/lib/shopify/format";
import type { CartLine } from "@/lib/shopify/types";
import { useCart } from "./CartProvider";

const stepClass =
  "cursor-pointer disabled:cursor-not-allowed w-9 h-9 flex items-center justify-center text-white text-base transition-colors duration-200 ease-out hover:bg-white hover:text-black disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-white";

function StepButton({
  line,
  quantity,
  label,
  symbol,
  disabled,
}: {
  line: CartLine;
  quantity: number;
  label: string;
  symbol: string;
  disabled: boolean;
}) {
  const { setQuantity } = useCart();
  // A real form post, so the button also works before scripts have loaded.
  return (
    <form
      action={setLineQuantityForm}
      onSubmit={(e) => {
        e.preventDefault();
        setQuantity(line.id, quantity);
      }}
    >
      <input type="hidden" name="lineId" value={line.id} />
      <input type="hidden" name="quantity" value={quantity} />
      <button type="submit" disabled={disabled} aria-label={`${label}: ${line.productTitle}`} className={stepClass}>
        <span aria-hidden="true">{symbol}</span>
      </button>
    </form>
  );
}

// One cart line: art on the left; title and price on the top row, and the
// quantity stepper and Remove on a bottom row that lines up with the art.
export default function CartLineItem({
  line,
  maxQuantity,
  pending,
}: {
  line: CartLine;
  maxQuantity: number;
  pending: boolean;
}) {
  const { setQuantity } = useCart();
  const hasVariantName = line.variantTitle && line.variantTitle !== "Default Title";

  return (
    <li className="cart-line flex gap-4 py-5 border-b border-white/20 last:border-b-0">
      <Link
        href={`/shop/${line.productHandle}`}
        tabIndex={-1}
        aria-hidden="true"
        className="relative w-20 h-20 shrink-0 bg-white/5 block transition-opacity duration-200 hover:opacity-80"
      >
        {line.image && (
          <Image
            src={line.image.url}
            alt={line.image.altText || line.productTitle}
            fill
            sizes="80px"
            className="object-cover"
          />
        )}
      </Link>

      <div className="flex-1 min-w-0 min-h-20 flex flex-col justify-between gap-3">
        <div>
          <div className="flex justify-between items-baseline gap-4">
            <Link
              href={`/shop/${line.productHandle}`}
              className="font-adobe text-white text-sm leading-snug underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-200 hover:decoration-white"
            >
              {line.productTitle}
            </Link>
            <p className="font-adobe text-white text-sm leading-snug whitespace-nowrap">
              {formatMoney(line.lineTotal)}
            </p>
          </div>
          {hasVariantName && <p className="font-adobe text-white/70 text-xs mt-1">{line.variantTitle}</p>}
          {line.preorder && (
            <p className="font-din uppercase tracking-widest text-white text-[11px] mt-1">Pre-order</p>
          )}
          {line.shipDate && (
            <p className="font-adobe text-white/70 text-xs mt-1">Ships by {formatShipDate(line.shipDate)}</p>
          )}
          {!line.availableForSale && (
            <p className="font-adobe text-white text-xs mt-1">Sold out. Remove this item to check out.</p>
          )}
        </div>

        <div className="flex items-center justify-between">
          {/* One joined control: minus, count, plus. */}
          <div className="flex items-center border border-white/40">
            <StepButton
              line={line}
              quantity={line.quantity - 1}
              label="Decrease quantity"
              symbol="−"
              disabled={pending}
            />
            <span
              className="font-adobe text-white text-sm w-9 h-9 flex items-center justify-center border-x border-white/40 tabular-nums"
              aria-label={`Quantity ${line.quantity}`}
            >
              {line.quantity}
            </span>
            <StepButton
              line={line}
              quantity={line.quantity + 1}
              label="Increase quantity"
              symbol="+"
              disabled={pending || line.quantity >= maxQuantity}
            />
          </div>

          <form
            action={setLineQuantityForm}
            onSubmit={(e) => {
              e.preventDefault();
              setQuantity(line.id, 0);
            }}
          >
            <input type="hidden" name="lineId" value={line.id} />
            <input type="hidden" name="quantity" value={0} />
            <button
              type="submit"
              disabled={pending}
              aria-label={`Remove ${line.productTitle}`}
              className="cursor-pointer disabled:cursor-not-allowed h-9 font-din uppercase tracking-widest text-white/70 text-[11px] underline decoration-transparent underline-offset-4 transition-[color,text-decoration-color] duration-200 hover:text-white hover:decoration-white"
            >
              Remove
            </button>
          </form>
        </div>
      </div>
    </li>
  );
}
