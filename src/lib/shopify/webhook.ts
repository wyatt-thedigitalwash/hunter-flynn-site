import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { TAGS } from "./catalog";

/**
 * Check a Shopify webhook's signature: X-Shopify-Hmac-SHA256 is a base64
 * HMAC-SHA256 of the raw request body, keyed with the app's client secret.
 */
export function verifyWebhook(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature || !secret) return false;
  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest();
  let received: Buffer;
  try {
    received = Buffer.from(signature, "base64");
  } catch {
    return false;
  }
  return received.length === expected.length && timingSafeEqual(received, expected);
}

/** Cache tags to refresh for a webhook topic such as "products/update". */
export function tagsForTopic(topic: string | null): string[] {
  if (!topic) return [];
  if (topic.startsWith("products/") || topic.startsWith("collections/") || topic.startsWith("inventory_levels/")) {
    return [TAGS.products];
  }
  if (topic === "shop/update") return [TAGS.shop];
  return [];
}
