# Shopify tests: consent handoff and Collective

Results here are what was observed, not what the docs say. Date: December 3, 2026.

## Test 1: does the visitor's consent choice reach Shopify's checkout?

### Observed so far (local build, headless Chromium, no consent choice made)

- Selecting Checkout went `localhost` -> `bigmachinerecords.myshopify.com` -> `shop.app` -> `61uace-e0.myshopify.com` -> `bigmachinerecords.myshopify.com/password`. **The store is password-protected**, so the real checkout page could not be reached.
- The checkout address Shopify returns carries three query keys: `key`, `_s`, `_y`. Nothing in it describes consent.
- On arrival Shopify set these cookies on its own domains: `_shopify_essential`, `_shopify_analytics`, `_shopify_marketing`, `_shopify_cmp`, `localization`, `cart_currency`, and `_shop_app_essential` on `shop.app`. They were set with no consent choice made on our site.
- Our site set only `hf_cart` (not readable by scripts) and `hf_cart_count`. It set no Shopify cookies.

This is not yet the answer: it was not run from the real domain, and the password page is not the checkout page.

### Still to run (one preview deploy, from the `shop` branch)

Run each case in a fresh browser profile and record the Shopify cookies and their values, the network requests to Shopify analytics endpoints, and whether Shopify shows its own cookie banner.

1. Reject all on our banner, then Checkout.
2. Accept all on our banner, then Checkout.
3. Global Privacy Control on, then Checkout.
4. Repeat case 1 with the cart query sent with Shopify's `visitorConsent` argument, to see whether the checkout address changes and whether checkout then withholds analytics and marketing cookies. This is a test-only code path and is not in the build.

Needs first: the store password removed, or the store password given to us for the test. A preview address is a `vercel.app` domain, which shares no root domain with the checkout, the same as hunterflynn.com.

Pass means Shopify's checkout withholds its analytics and marketing cookies in cases 1 and 3. If case 4 is the only one that passes, we add `visitorConsent` to the cart calls.

## Test 2: are Collective-imported products readable through a Headless storefront?

Priority test. Every two-store site depends on the answer.

### What we need from the label and merch company

1. Collective installed and connected: label store as retailer, one artist store as supplier.
2. One physical product imported, active, in stock.
3. That product published to the Hunter Flynn Headless storefront (or a test storefront) and placed in a collection we can read. The handle of the product and collection.
4. Leave to place one test order (100 percent discount code or test payment mode).
5. A contact on the supplier side to confirm what arrived.

### Steps, about an hour once the above exists

1. Query the collection with the storefront token. Record whether the imported product appears.
2. Record what came across: title, images, variants, price, stock, tags (Collective is documented to drop tags and add its own), vendor.
3. Add it to a cart with a label store product. Record whether both lines are accepted and what the cart totals show.
4. Go to checkout. Record the shipping lines shown: one combined rate or two.
5. Place the test order. Record what the label store's order shows, what the supplier store received, and which emails the buyer got and from whom.
6. Change the price and stock in the supplier store. Record how long the label store and our site take to follow.
7. Mark the product as a preorder in the supplier store, if they use one. Record whether it survives the import.

### Outcomes

- **Appears and behaves like any other product:** two-store sites need no new code. Add the artist tag after import and publish to the artist's storefront.
- **Appears but loses data we need** (tags, ship date): a small job re-applies them after import. This needs the app from the request document.
- **Does not appear:** fall back to a link out to the artist's store, and revisit a split cart only if the label wants both catalogs on one page.
