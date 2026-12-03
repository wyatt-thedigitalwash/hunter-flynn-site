import { revalidateTag } from "next/cache";
import { tagsForTopic, verifyWebhook } from "@/lib/shopify";

// Refreshes the cached catalog when the store changes. OFF until the label
// creates the Shopify app: with no SHOPIFY_WEBHOOK_SECRET set this route does
// not exist as far as a caller can tell. Until then the catalog refreshes on
// the time-based fallback in src/lib/site.ts.
//
// To turn on: set SHOPIFY_WEBHOOK_SECRET to the app's client secret and
// subscribe the app to products/create, products/update, products/delete,
// collections/update and inventory_levels/update at /api/shopify/webhook.
export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!secret) return new Response(null, { status: 404 });

  // The signature covers the exact bytes sent, so read the body as text.
  const rawBody = await request.text();
  if (!verifyWebhook(rawBody, request.headers.get("x-shopify-hmac-sha256"), secret)) {
    return new Response(null, { status: 401 });
  }

  // Refreshing a tag twice is harmless, so repeat deliveries need no tracking.
  for (const tag of tagsForTopic(request.headers.get("x-shopify-topic"))) {
    revalidateTag(tag, { expire: 0 });
  }
  return new Response(null, { status: 200 });
}
