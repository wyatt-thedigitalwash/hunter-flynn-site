"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// Store pages are about the product, so the signup form starts collapsed
// behind a single "Sign up for updates" toggle there and opens in place. The
// form (and Rivet's script) is only loaded the first time it is opened.
const COLLAPSED_PREFIXES = ["/shop", "/cart"];
const PANEL_ID = "footer-signup-panel";

function Collapsible({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  // Mounted on first open and kept, so reopening is instant and typed values stay.
  const [mounted, setMounted] = useState(false);
  const [height, setHeight] = useState(0);
  const innerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Track the form's real height. It loads after opening and changes again on
  // errors and on success, and the panel should glide to each new size.
  useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;
    const observer = new ResizeObserver(() => setHeight(inner.offsetHeight));
    observer.observe(inner);
    return () => observer.disconnect();
  }, [mounted]);

  // Once it has opened, bring the toggle and the form into view.
  useEffect(() => {
    if (!open) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      buttonRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [open]);

  return (
    <div id="signup" className="w-full flex flex-col items-center scroll-mt-28">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={PANEL_ID}
        onClick={() => {
          setMounted(true);
          setOpen((value) => !value);
        }}
        className="group cursor-pointer scroll-mt-28 inline-flex items-center gap-3 font-din uppercase tracking-widest text-white text-sm transition-opacity duration-200 hover:opacity-70"
      >
        Sign up for updates
        {/* Plus that turns into a minus when open. */}
        <span aria-hidden="true" className="relative block w-3 h-3">
          <span className="absolute left-0 top-1/2 w-3 h-px bg-white -translate-y-1/2" />
          <span
            className={`absolute left-0 top-1/2 w-3 h-px bg-white -translate-y-1/2 transition-transform duration-300 ease-out ${
              open ? "rotate-0" : "rotate-90"
            }`}
          />
        </span>
      </button>

      <div
        id={PANEL_ID}
        role="region"
        aria-label="Sign up for updates"
        inert={!open}
        style={{ height: open ? height : 0 }}
        className={`w-full overflow-hidden transition-[height,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "opacity-100" : "opacity-0"
        }`}
      >
        <div ref={innerRef} className="pt-8 flex flex-col items-center">
          {mounted && children}
        </div>
      </div>
    </div>
  );
}

export default function FooterSignup({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const collapsed = COLLAPSED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (collapsed) return <Collapsible>{children}</Collapsible>;

  return (
    <div id="signup" className="w-full flex flex-col items-center scroll-mt-24">
      {children}
    </div>
  );
}
