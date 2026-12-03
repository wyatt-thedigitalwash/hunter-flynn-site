import type { MetafieldRef, Money, ShopImage, StorefrontConfig } from "./types";

// Shared GraphQL pieces and the mapping from Shopify's shapes to this module's.

export const IMAGE_FIELDS = `url altText width height`;
export const MONEY_FIELDS = `amount currencyCode`;

const SAFE_NAME = /^[A-Za-z0-9_-]{1,64}$/;

function metafieldSelection(alias: string, ref: MetafieldRef | undefined): string {
  if (!ref || !SAFE_NAME.test(ref.namespace) || !SAFE_NAME.test(ref.key)) return "";
  return `${alias}: metafield(namespace: "${ref.namespace}", key: "${ref.key}") { value }`;
}

/** Product-level selections for the optional ship date and preorder sources. */
export function fulfillmentFields(config: StorefrontConfig): string {
  return [
    metafieldSelection("shipDateField", config.shipDateMetafield),
    metafieldSelection("preorderField", config.preorderMetafield),
  ].join("\n");
}

export type RawFulfillment = {
  shipDateField?: { value: string } | null;
  preorderField?: { value: string } | null;
};

export function readFulfillment(raw: RawFulfillment): { shipDate: string | null; preorder: boolean } {
  const value = raw.shipDateField?.value ?? null;
  const shipDate = value && !Number.isNaN(Date.parse(value)) ? value : null;
  return { shipDate, preorder: raw.preorderField?.value === "true" };
}

export type RawImage = { url: string; altText: string | null; width: number | null; height: number | null };

export function toImage(raw: RawImage | null | undefined): ShopImage | null {
  if (!raw?.url) return null;
  return { url: raw.url, altText: raw.altText, width: raw.width, height: raw.height };
}

export function toMoney(raw: Money): Money {
  return { amount: raw.amount, currencyCode: raw.currencyCode };
}

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
};

/**
 * Turn the store's description HTML into plain-text paragraphs. The site never
 * injects store HTML into the page, so nothing in a description can run.
 */
export function htmlToParagraphs(html: string): string[] {
  return html
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6])\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/g, (m) => ENTITIES[m] ?? m)
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}
