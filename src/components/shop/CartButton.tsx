"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";

// Header cart control. It is a link to /cart, so it works without scripts;
// with scripts it opens the drawer instead (except on /cart itself).
export default function CartButton({ className = "" }: { className?: string }) {
  const { count, openCart } = useCart();
  const pathname = usePathname();

  return (
    <Link
      href="/cart"
      prefetch={false}
      onClick={(e) => {
        if (pathname === "/cart") return;
        e.preventDefault();
        openCart();
      }}
      aria-label={count > 0 ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}
      className={`relative flex items-center justify-center w-11 h-11 text-white transition-[opacity,transform] duration-200 ease-out hover:opacity-70 active:scale-95 ${className}`}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M5 8h14l-1 12H6L5 8z" />
        <path d="M9 8V6a3 3 0 016 0v2" />
      </svg>
      {count > 0 && (
        <span
          key={count}
          aria-hidden="true"
          className="cart-badge absolute top-1 right-0 min-w-[18px] h-[18px] px-1 bg-white text-black font-adobe text-[11px] leading-[18px] text-center"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
