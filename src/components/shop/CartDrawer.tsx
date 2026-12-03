"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import CartContents, { type SellerProps } from "./CartContents";
import { useCart } from "./CartProvider";

// Slide-over cart. /cart is the same contents as a full page, for visitors
// without scripts and for anyone who lands there directly.
export default function CartDrawer({ seller, maxQuantity }: { seller: SellerProps; maxQuantity: number }) {
  const { cart, count, open, closeCart } = useCart();
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  // Close on navigation.
  useEffect(() => {
    closeCart();
  }, [pathname, closeCart]);

  useEffect(() => {
    if (!open) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    // Focus the panel itself, so opening with the mouse shows no focus ring;
    // the first Tab then lands on the close button.
    panelRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        closeCart();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      returnFocusRef.current?.focus();
    };
  }, [open, closeCart]);

  // Always mounted so it can slide both ways. While closed it is hidden from
  // sight, from the keyboard and from screen readers (inert).
  return (
    <div className="cart-drawer fixed inset-0 z-[70]" data-open={open} inert={!open}>
      <div className="cart-drawer-backdrop absolute inset-0 bg-black/70" onClick={closeCart} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        tabIndex={-1}
        className="cart-drawer-panel absolute right-0 top-0 h-full w-full max-w-[440px] bg-black border-l border-white/20 flex flex-col outline-none"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/20">
          <h2 id="cart-drawer-title" className="font-din uppercase tracking-widest text-white text-2xl">
            Cart
            {count > 0 && (
              <span className="font-adobe normal-case tracking-normal text-white/70 text-sm ml-3">
                {count} {count === 1 ? "item" : "items"}
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="cursor-pointer -mr-2 w-11 h-11 flex flex-col justify-center items-center gap-[5px] transition-[opacity,transform] duration-200 ease-out hover:opacity-70 active:scale-95"
          >
            <span className="block w-6 h-[2px] bg-white origin-center rotate-45 translate-y-[3.5px]" aria-hidden="true" />
            <span className="block w-6 h-[2px] bg-white origin-center -rotate-45 -translate-y-[3.5px]" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 min-h-0">
          <CartContents cart={cart} seller={seller} maxQuantity={maxQuantity} pinned onNavigate={closeCart} />
        </div>
      </div>
    </div>
  );
}
