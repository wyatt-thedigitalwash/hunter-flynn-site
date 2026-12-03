import type { StorefrontConfig } from "@/lib/shopify/types";

// Everything about the store that is specific to this site. To add a store to
// another artist site, copy src/lib/shopify and the shop routes and components
// unchanged, then fill in this file.
export const SITE = {
  artistName: "Hunter Flynn",
  domain: "hunterflynn.com",
  url: "https://hunterflynn.com",
  /** Prefix for cookies and storage keys this site sets. */
  storagePrefix: "hf",
  shop: {
    collectionHandle: "hunter-flynn",
    countryCode: "US",
    /**
     * Legal name of the seller, shown in the cart and footer. LAUNCH BLOCKER:
     * not yet confirmed by the label. While null, the store's own name from
     * Shopify is shown instead.
     */
    sellerName: null as string | null,
    /**
     * Whether to show the "Sold by ..." line on the product page, in the cart
     * and in the footer. Turned off at the client's request (2026-12-03) while
     * the seller's name is unconfirmed. The store policy links still show.
     */
    showSellerName: false as boolean,
    /**
     * Products the store returns that must not show on the site. The signed
     * vinyl is hidden at the client's request (2026-12-03) until they say it
     * can go live. Remove a handle here to show it again.
     */
    hiddenHandles: ["hunter-flynn-roots-vinyl-signed"],
    /** Most of one item a single cart line may hold. */
    maxQuantityPerLine: 10,
    /** Fallback cache lifetime, in seconds, while no webhook is connected. */
    revalidateSeconds: 300,
    /**
     * Sources for the ship date and preorder badge. The store exposes neither
     * yet, so both stay off. Set each to { namespace, key } once the merch
     * company creates the metafield and opens it to the Storefront API.
     */
    shipDateMetafield: undefined,
    preorderMetafield: undefined,
  },
} as const;

export const CART_COOKIE = `${SITE.storagePrefix}_cart`;
/** Readable by the browser so the header can show a count without a request. */
export const CART_COUNT_COOKIE = `${SITE.storagePrefix}_cart_count`;

/** Storefront settings for this site. Credentials come from the environment. */
export function storefrontConfig(): StorefrontConfig {
  return {
    storeDomain: process.env.SHOPIFY_STORE_DOMAIN ?? "",
    privateToken: process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN || undefined,
    publicToken: process.env.SHOPIFY_STOREFRONT_PUBLIC_TOKEN || undefined,
    collectionHandle: SITE.shop.collectionHandle,
    hiddenHandles: SITE.shop.hiddenHandles,
    countryCode: SITE.shop.countryCode,
    revalidateSeconds: SITE.shop.revalidateSeconds,
    shipDateMetafield: SITE.shop.shipDateMetafield,
    preorderMetafield: SITE.shop.preorderMetafield,
  };
}
