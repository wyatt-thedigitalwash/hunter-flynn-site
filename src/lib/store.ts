import "server-only";
import { cookies, headers } from "next/headers";
import {
  addLine,
  buyerIpFromHeaders,
  createCart,
  getCart,
  getProduct,
  getProducts,
  getShopInfo,
  isConfigured,
  removeLine,
  updateLine,
  type Cart,
  type CartResult,
  type Product,
  type ShopInfo,
} from "@/lib/shopify";
import { CART_COOKIE, CART_COUNT_COOKIE, SITE, storefrontConfig } from "@/lib/site";

// Binds the shared Shopify module to this site: its config, its cart cookies
// and the visitor's IP. Pages and actions import from here, not from the module.

const CART_MAX_AGE = 60 * 60 * 24 * 14;

export function storeEnabled(): boolean {
  return isConfigured(storefrontConfig());
}

/** Catalog reads never throw: a Shopify outage shows an empty store, not an error page. */
export async function listProducts(): Promise<Product[]> {
  if (!storeEnabled()) return [];
  try {
    return await getProducts(storefrontConfig());
  } catch {
    return [];
  }
}

export async function findProduct(handle: string): Promise<Product | null> {
  if (!storeEnabled()) return null;
  try {
    return await getProduct(storefrontConfig(), handle);
  } catch {
    return null;
  }
}

/** `name` is null when the site is set not to show a seller line. */
export type Seller = { name: string | null; policies: ShopInfo["policies"] };

/** Seller name and live policy links, or null when Shopify cannot be reached. */
export async function getSeller(): Promise<Seller | null> {
  if (!storeEnabled()) return null;
  try {
    const shop = await getShopInfo(storefrontConfig());
    const name = SITE.shop.showSellerName ? (SITE.shop.sellerName ?? shop.name) : null;
    return { name, policies: shop.policies };
  } catch {
    return null;
  }
}

async function buyerIp(): Promise<string | null> {
  return buyerIpFromHeaders(await headers());
}

async function writeCartCookies(cart: Cart | null): Promise<void> {
  const store = await cookies();
  if (!cart) {
    store.delete(CART_COOKIE);
    store.delete(CART_COUNT_COOKIE);
    return;
  }
  const base = {
    path: "/",
    maxAge: CART_MAX_AGE,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
  };
  // The cart id carries a secret key, so it is never readable by scripts.
  store.set(CART_COOKIE, cart.id, { ...base, httpOnly: true });
  store.set(CART_COUNT_COOKIE, String(cart.totalQuantity), { ...base, httpOnly: false });
}

/** The visitor's cart. Read-only, so it is safe to call from a page. */
export async function readCart(): Promise<Cart | null> {
  if (!storeEnabled()) return null;
  const id = (await cookies()).get(CART_COOKIE)?.value;
  if (!id) return null;
  try {
    return await getCart(storefrontConfig(), id, await buyerIp());
  } catch {
    return null;
  }
}

const UNAVAILABLE = "The store is unavailable right now. Please try again.";

function clampQuantity(quantity: number): number {
  if (!Number.isInteger(quantity)) return 1;
  return Math.min(Math.max(quantity, 1), SITE.shop.maxQuantityPerLine);
}

/** Cart changes below set cookies, so they run only in actions and route handlers. */
export async function addToCart(variantId: string, quantity: number): Promise<CartResult> {
  if (!storeEnabled()) return { cart: null, error: UNAVAILABLE };
  const config = storefrontConfig();
  const ip = await buyerIp();
  try {
    // Only items this site lists can be added, so a hidden product (or another
    // artist's, if the storefront is shared) cannot be put in the cart.
    const listed = (await getProducts(config)).some((p) => p.variants.some((v) => v.id === variantId));
    if (!listed) return { cart: await readCart(), error: "That item is not available." };
    const existing = await readCart();
    let result: CartResult;
    if (existing) {
      const line = existing.lines.find((l) => l.variantId === variantId);
      const room = SITE.shop.maxQuantityPerLine - (line?.quantity ?? 0);
      if (room <= 0) {
        return { cart: existing, error: `Limit ${SITE.shop.maxQuantityPerLine} per order.` };
      }
      result = await addLine(config, existing.id, variantId, Math.min(clampQuantity(quantity), room), ip);
    } else {
      result = await createCart(config, variantId, clampQuantity(quantity), ip);
    }
    if (result.cart) await writeCartCookies(result.cart);
    return result;
  } catch {
    return { cart: null, error: UNAVAILABLE };
  }
}

export async function changeLine(lineId: string, quantity: number): Promise<CartResult> {
  const existing = await readCart();
  if (!existing) {
    await writeCartCookies(null);
    return { cart: null, error: null };
  }
  try {
    const result =
      quantity <= 0
        ? await removeLine(storefrontConfig(), existing.id, lineId, await buyerIp())
        : await updateLine(storefrontConfig(), existing.id, lineId, clampQuantity(quantity), await buyerIp());
    if (result.cart) await writeCartCookies(result.cart);
    return result;
  } catch {
    return { cart: existing, error: UNAVAILABLE };
  }
}
