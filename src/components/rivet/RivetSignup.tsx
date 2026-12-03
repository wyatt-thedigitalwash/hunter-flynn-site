"use client";

// Rivet inline signup widget, restyled to match the site.
//
// How Rivet's embed works (inline_signup.js):
//   1. The script reads document.currentScript.parentElement, fetches the
//      widget config, then appends a new <div> host to that parent.
//   2. It attaches an OPEN shadow root to the host, appends a <style> whose
//      text @imports Google Fonts (Inter), and renders the form with Preact.
// React never executes a <script> written in JSX, so the tag is injected here.
//
// Before Rivet renders, two instance-level hooks (no global prototypes are
// touched) catch the host as it is appended to OUR container:
//   - the host's attachShadow, so the brand sheet is adopted into the shadow
//     root before the first paint (no flash of Rivet's default styling)
//   - the shadow root's first <style>, so the Google Fonts @import is dropped
//     (the CSP blocks it anyway, and it would leak visitor IPs to Google)
// A MutationObserver is the fallback if Rivet changes its internals.

import { useEffect, useRef, useState } from "react";
import { RIVET_THEME_CSS } from "./rivetTheme";

const RIVET_CDN = "https://cdn.rivetapp.co/widgets/inline_signup.js";
const LOAD_TIMEOUT_MS = 15000;

type Status = "loading" | "ready" | "failed";

function buildSheet(): CSSStyleSheet | null {
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(RIVET_THEME_CSS);
    return sheet;
  } catch {
    return null; // constructable stylesheets unsupported: <style> fallback
  }
}

function themeShadowRoot(root: ShadowRoot) {
  if (root.querySelector("style[data-hf-theme]")) return;
  const sheet = buildSheet();
  if (sheet && "adoptedStyleSheets" in root) {
    if (root.adoptedStyleSheets.some((s) => (s as CSSStyleSheet & { hf?: true }).hf)) return;
    (sheet as CSSStyleSheet & { hf?: true }).hf = true;
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    // Marker so the fallback path can tell the root is already themed.
    const marker = document.createElement("style");
    marker.setAttribute("data-hf-theme", "");
    root.appendChild(marker);
    return;
  }
  const style = document.createElement("style");
  style.setAttribute("data-hf-theme", "");
  style.textContent = RIVET_THEME_CSS;
  root.appendChild(style);
}

// Matches the whole statement, including the quoted URL, which itself contains
// semicolons (family=Inter:wght@400;500;600;700), so it cannot stop at ";".
const GOOGLE_FONTS_IMPORT =
  /@import\s+(?:url\(\s*)?(["'])https:\/\/fonts\.googleapis\.com\/[^"']*\1\s*\)?[^;"']*;/g;

function withoutFontImport(css: string): string {
  const stripped = css.replace(GOOGLE_FONTS_IMPORT, "");
  // Only use the result if exactly the import went away (never mangle the sheet).
  return stripped.includes("fonts.googleapis.com") ? css : stripped;
}

// Strip the Google Fonts @import from the first <style> Rivet puts in the root.
function stripFontImport(root: ShadowRoot) {
  const nativeAppend = root.appendChild;
  root.appendChild = function <T extends Node>(this: ShadowRoot, node: T): T {
    if (node instanceof HTMLStyleElement && !node.hasAttribute("data-hf-theme")) {
      const desc = Object.getOwnPropertyDescriptor(Node.prototype, "textContent");
      if (desc?.set && desc.get) {
        Object.defineProperty(node, "textContent", {
          configurable: true,
          get: desc.get,
          set(value: string | null) {
            desc.set!.call(this, value ? withoutFontImport(value) : value);
          },
        });
      }
      // Only the first style matters; hand appendChild back to the prototype.
      delete (root as { appendChild?: unknown }).appendChild;
    }
    return nativeAppend.call(this, node) as T;
  };
}

function hookHost(host: HTMLElement) {
  // Rivet gives the host a 10px radius and overflow:auto, which would clip
  // the phone/country dropdowns. The form sits flush in the footer instead.
  host.style.borderRadius = "0";
  host.style.overflow = "visible";
  host.style.width = "100%";
  if (host.shadowRoot) {
    themeShadowRoot(host.shadowRoot);
    return;
  }
  const nativeAttach = host.attachShadow;
  host.attachShadow = function (this: HTMLElement, init: ShadowRootInit) {
    const root = nativeAttach.call(this, init);
    try {
      stripFontImport(root);
      themeShadowRoot(root);
    } catch {
      /* fall through to the MutationObserver path */
    }
    delete (host as { attachShadow?: unknown }).attachShadow;
    return root;
  };
}

export default function RivetSignup({ widgetId }: { widgetId: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isHost = (n: Node): n is HTMLDivElement =>
      n instanceof HTMLDivElement && n.parentElement === container;

    // Hook #1: Rivet appends its host via parent.appendChild(host).
    const nativeAppend = container.appendChild;
    container.appendChild = function <T extends Node>(this: HTMLDivElement, node: T): T {
      const result = nativeAppend.call(this, node) as T;
      if (isHost(node)) {
        try {
          hookHost(node);
        } catch {
          /* MutationObserver below still themes it */
        }
      }
      return result;
    };

    // Fallback + readiness: theme any host that shows up, flag when rendered.
    const observer = new MutationObserver(() => {
      for (const child of Array.from(container.children)) {
        if (child instanceof HTMLDivElement && child.shadowRoot) {
          themeShadowRoot(child.shadowRoot);
          child.style.borderRadius = "0";
          child.style.overflow = "visible";
          setStatus("ready");
        }
      }
    });
    observer.observe(container, { childList: true });

    const script = document.createElement("script");
    script.src = `${RIVET_CDN}?id=${encodeURIComponent(widgetId)}`;
    script.async = true;
    script.onerror = () => setStatus("failed");
    container.appendChild(script);

    // Rivet renders nothing (and reports nothing) when the widget id is
    // unknown or unpublished, so stop reserving space after a while.
    const timeout = window.setTimeout(() => {
      setStatus((s) => (s === "loading" ? "failed" : s));
    }, LOAD_TIMEOUT_MS);

    return () => {
      window.clearTimeout(timeout);
      observer.disconnect();
      delete (container as { appendChild?: unknown }).appendChild;
      container.replaceChildren();
    };
  }, [widgetId]);

  return (
    <div
      className={`w-full mb-4 ${
        status === "loading" ? "min-h-[470px] md:min-h-[300px]" : ""
      }`}
      aria-busy={status === "loading"}
    >
      <div
        ref={containerRef}
        id={`rivet-inline-signup-${widgetId}`}
        data-rivet-status={status}
        className="w-full"
      />
    </div>
  );
}
