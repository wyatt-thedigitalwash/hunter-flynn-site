"use client";

import Link from "next/link";
import { formatMoney } from "@/lib/shopify/format";
import type { Cart, ShopPolicy } from "@/lib/shopify/types";
import CartLineItem from "./CartLineItem";
import { useCart } from "./CartProvider";

export type SellerProps = {
  name: string | null;
  policies: {
    terms: ShopPolicy | null;
    refund: ShopPolicy | null;
    shipping: ShopPolicy | null;
    privacy: ShopPolicy | null;
  };
} | null;

const linkClass = "underline underline-offset-2 transition-opacity duration-200 hover:opacity-70";

function PolicyLink({ policy, label }: { policy: ShopPolicy | null; label: string }) {
  if (!policy) return null;
  return (
    <a href={policy.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {label}
      <span className="sr-only"> (opens in new tab)</span>
    </a>
  );
}

// The cart's lines and summary. In the drawer (`pinned`) the lines scroll and
// the summary stays fixed at the bottom; on /cart everything flows in the page.
export default function CartContents({
  cart,
  seller,
  maxQuantity,
  pinned = false,
  onNavigate,
}: {
  cart: Cart | null;
  seller: SellerProps;
  maxQuantity: number;
  pinned?: boolean;
  onNavigate?: () => void;
}) {
  const { pending, error } = useCart();
  const empty = !cart || cart.lines.length === 0;
  // First open: the cart is still being fetched, so do not flash "empty".
  const loading = !cart && pending;
  const blocked = !empty && cart.lines.some((line) => !line.availableForSale);
  const policies = seller
    ? [
        { label: "Shipping Policy", policy: seller.policies.shipping },
        { label: "Refund Policy", policy: seller.policies.refund },
        { label: "Privacy Policy", policy: seller.policies.privacy },
      ].filter((p) => p.policy)
    : [];

  return (
    <div className={pinned ? "flex flex-col h-full min-h-0" : "flex flex-col"}>
      <p role="status" aria-live="polite" className="sr-only">
        {pending ? "Updating your cart" : ""}
      </p>

      <div className={pinned ? "flex-1 min-h-0 overflow-y-auto px-6" : ""}>
        {error && (
          <p role="alert" className="font-adobe text-white text-sm border border-white/40 px-4 py-3 mt-5">
            {error}
          </p>
        )}

        {loading ? (
          <div className="py-5" aria-hidden="true">
            <div className="flex gap-4 animate-pulse">
              <div className="w-20 h-20 bg-white/10" />
              <div className="flex-1 flex flex-col gap-3 pt-1">
                <div className="h-3 w-3/4 bg-white/10" />
                <div className="h-3 w-1/3 bg-white/10" />
              </div>
            </div>
          </div>
        ) : empty ? (
          <div className="py-16 flex flex-col items-center text-center">
            <p className="font-din uppercase tracking-widest text-white text-xl">Your cart is empty</p>
            <Link href="/shop" onClick={onNavigate} className="shop-btn mt-8">
              Go to Shop
            </Link>
          </div>
        ) : (
          <ul className="cart-lines" data-pending={pending}>
            {cart.lines.map((line) => (
              <CartLineItem key={line.id} line={line} maxQuantity={maxQuantity} pending={pending} />
            ))}
          </ul>
        )}
      </div>

      {!loading && !empty && (
        <div className={pinned ? "border-t border-white/20 px-6 pt-5 pb-6" : "border-t border-white/20 pt-6"}>
          <div className="flex justify-between items-baseline">
            <p className="font-din uppercase tracking-widest text-white text-lg">Subtotal</p>
            <p className="font-adobe text-white text-lg tabular-nums">{formatMoney(cart.subtotal)}</p>
          </div>
          <p className="font-adobe text-white/70 text-xs leading-relaxed mt-1">
            Shipping and tax are calculated at checkout.
            {seller?.name && <> Sold by {seller.name}.</>}
          </p>

          <form action="/checkout" method="post" className="mt-5">
            <button type="submit" disabled={pending || blocked} className="shop-btn w-full">
              Checkout
            </button>
          </form>

          <p className="font-adobe text-white/70 text-[11px] leading-relaxed mt-4">
            {/* Same arbitration and class-waiver call-out, and the same three
                links, as the site's Terms notice (consent/TermsGate.tsx). */}
            By selecting Checkout, you agree to our{" "}
            <Link href="/legal/terms" onClick={onNavigate} className={linkClass}>
              Terms &amp; Conditions
            </Link>
            , which includes your agreement to{" "}
            <Link href="/legal/terms#section-17" onClick={onNavigate} className={linkClass}>
              arbitrate any claims
            </Link>{" "}
            as well as a{" "}
            <Link href="/legal/terms#class-action-waiver" onClick={onNavigate} className={linkClass}>
              waiver of any class action rights
            </Link>
            {seller?.policies.terms && (
              <>
                , and to the seller&apos;s <PolicyLink policy={seller.policies.terms} label="Terms of Service" />
              </>
            )}
            . Checkout is completed on Shopify.
          </p>
          {policies.length > 0 && (
            <ul className="flex flex-wrap gap-x-4 gap-y-1 mt-2 font-adobe text-white/70 text-[11px]">
              {policies.map((p) => (
                <li key={p.label}>
                  <PolicyLink policy={p.policy} label={p.label} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
