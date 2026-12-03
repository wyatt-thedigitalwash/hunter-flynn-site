// Routes the splash never covers. Shared by the pre-paint script in the root
// layout and by Splash.tsx, so the two can never disagree.
//
//   /legal        -- reading the Terms must not require agreeing to them first.
//   /shop, /cart  -- store pages open straight to the product (client request,
//                    2026-12-03). A visitor who arrives this way has NOT entered
//                    through the splash. They still get the cookie banner and
//                    then the Terms notice, as small corner cards over the page
//                    (see isStoreRoute below).
//
// Exempt is not entered: leaving these routes for the rest of the site shows
// the splash as usual.
export const SPLASH_EXEMPT_PREFIXES = ["/legal", "/shop", "/cart"] as const;

const STORE_PREFIXES = ["/shop", "/cart"] as const;

/**
 * Store routes have no splash, so nothing can stack on it: the cookie banner
 * and the Terms notice show here without waiting for the visitor to enter.
 */
export function isStoreRoute(pathname: string): boolean {
  return STORE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function isSplashExempt(pathname: string): boolean {
  return SPLASH_EXEMPT_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
