# Multi-store, Shopify Collective, and per-artist catalog splitting for headless label/artist sites

Research date: 2026-12-03. Storefront API "latest" resolved to version `2026-10` at fetch time. Shopify help pages carry no visible revision dates, so "current" means "as served on 2026-12-03". Anything marked UNVERIFIED comes from the researcher's prior knowledge or from inference and was not confirmed against a source in this session.

Source-quality legend: [P] primary (Shopify help/dev/changelog, Luminate), [V] vendor (app maker marketing or support, treat as claims), [C] community/forum, [M] music press.

---

## 1. Shopify Collective: what it is, eligibility, flows, limits, API visibility

### Takeaway
Collective is a free first-party Shopify channel that lets one Shopify store (retailer) import and sell another Shopify store's (supplier's) products through the retailer's own checkout, with the supplier fulfilling and being paid the cost price plus shipping automatically via Shopify Payments. For the label/artist scenario it is the only first-party way to get products from two stores into ONE cart and ONE checkout, but it drops metafields, tags, and collections on import, excludes digital products and gift cards, caps reliable sync at 100 variants, and requires both stores to be in the same country and currency with active Shopify Payments.

### Cited Findings

Definition and roles
- Collective "lets Shopify stores connect with other Shopify stores and sell each other's products"; retailers import supplier products with no inventory cost or commitment; suppliers create price lists and share products; one business can be both supplier and retailer. [P] — [Shopify Help: Shopify Collective overview](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective)
- Two separate apps/channels exist: "Collective (Retailer)" and "Collective (Supplier)". Supplier products must be `ACTIVE` and published to the publication whose `publication.catalog.title = "Collective (Supplier)"` (via `publishablePublish`) before they can be added to a price list. Adding products to price lists is UI-only; there are no APIs to send or accept Collective invitations. [P] — [shopify.dev: Collective products](https://shopify.dev/docs/apps/build/collective/products)

Eligibility (same list for supplier and retailer unless noted)
- "Free to use with all Shopify plans, subject to store eligibility." "There is no minimum store sales requirement for using Shopify Collective." [P] — [Shopify Help: Collective overview](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective)
- Store must be on an active Shopify plan; Pause and Build plan is not supported. [P] — [Retailer requirements](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/requirements-and-considerations); [Supplier requirements](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/suppliers/requirements-and-considerations)
- Business must be in a supported country (list includes United States, Canada, United Kingdom, Australia, most of the EU, Japan, Mexico, Singapore, Hong Kong, New Zealand, Norway, Switzerland) and use a supported default store currency (AUD, CAD, CHF, CZK, DKK, EUR, GBP, HKD, HUF, JPY, MXN, NOK, NZD, PLN, RON, SEK, SGD, USD). [P] — [Retailer requirements](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/requirements-and-considerations)
- To connect, retailer and supplier must share the SAME country and SAME currency. [P] — [Retailer requirements](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/requirements-and-considerations); [Supplier requirements](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/suppliers/requirements-and-considerations)
- Shopify Payments: account setup complete, payouts active, payout currency must match store currency. [P] — same two requirement pages
- Must accept Collective Terms of Service, meet trust/safety/fraud requirements; ID verification (ID document plus selfie) may be required; Shopify Network Intelligence must be enabled in privacy settings. [P] — [Retailer requirements](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/requirements-and-considerations)
- Tax setup restrictions apply to Canada/UK/EU (must use Shopify Tax, Basic Tax, or third-party tax app; Manual Tax not eligible). No US-specific tax-setup restriction is listed. [P] — [Supplier requirements](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/suppliers/requirements-and-considerations)
- Ineligible stores get limited app access only (Overview, Discovery, Policies, Suppliers pages); if Shopify Payments is the sole missing requirement, products can be imported but stay Draft with inventory 0. [P] — [Retailer requirements](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/requirements-and-considerations)

Importing and what syncs
- Retailer imports from Apps > Collective > Suppliers > "Import products"; private price lists allow select-all; "product policies" can automate import (including importing directly as Active) and keep details such as images in sync. [P] — [Importing products](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/importing-products)
- Continuously synced: price, compare-at price, cost price, inventory. Optional ongoing sync (via policy): title, description, media, category, compare-at price, product type, SKU, barcode, weight, country of origin, HS code. [P] — [shopify.dev: Collective products](https://shopify.dev/docs/apps/build/collective/products); [Importing products](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/importing-products)
- NOT imported: "Collections, tags, metafields, and discount codes." [P] — [Importing products](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/importing-products)
- Retailer can edit price (when retail price sync is off, which is the default per the help page), title, description, media. Retailer cannot edit variants, cannot choose which variants to publish, cannot edit cost price. Inventory is read-only and held at an app-created location named "Supplier name via Shopify Collective"; changing that location can break order sync. Only online inventory syncs (not POS). [P] — [Importing products](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/importing-products)
- CONFLICT on retail price control: the dev doc says price is "set by the supplier when the price list is created and synced to the retailer. Retailer changes are reverted to the supplier price." The help doc says retail price syncing is off by default so the retailer can set its own price. Likely depends on the price-list/policy setting; confirm in the admin. — [shopify.dev: Collective products](https://shopify.dev/docs/apps/build/collective/products); contradicted by [Importing products](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/importing-products)
- Variant limit: "Products can have up to 100 variants. Products over the limit may not sync inventory or pricing correctly." [P] — [Importing products](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/importing-products)
- Duplicating an imported product creates a disconnected copy whose orders fail fulfillment. Uninstalling Collective removes supplier connections and leaves products at inventory 0. [P] — [Importing products](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/importing-products)

How imported products are identified
- "Products that are managed by Collective have the `Shopify Collective` and `{$supplier_name}` tags" on the retailer side. [P] — [shopify.dev: Collective products](https://shopify.dev/docs/apps/build/collective/products)
- Inventory location is "Supplier name via Shopify Collective". [P] — [Importing products](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/importing-products)
- Retailers can enrich imported products after import with `productUpdate`, `fileUpdate`, `metafieldsSet`/`metafieldDefinitionCreate`, and remove with `productDelete`; webhooks `products/create`, `products/update`, `products/delete` signal imports and changes. [P] — [shopify.dev: Collective products](https://shopify.dev/docs/apps/build/collective/products)
- Supplier-side orders carry tags for "Shopify Collective" and the retailer's name (from an App Store review, corroboration only). [C] — [Shopify App Store reviews for Collective](https://apps.shopify.com/reviews/1987381)

Pricing and margins
- Cost price = retail price minus the supplier's margin percentage; typical margins 20% to 50% depending on supplier. [P] — [Importing products](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/importing-products); [Collective for retailers](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/requirements)
- Customer discount codes reduce the retailer's profit, not what is owed to the supplier (example: $100 retail, $70 cost, $20 discount leaves $10 profit). [P] — [Importing products](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/importing-products)

Orders, payment, fulfillment
- Customer orders from the retailer's store; "you and your supplier each receive an order in your Shopify stores." Supplier order is created two minutes after the retailer order is marked Paid (hold window for fraud review). With automatic capture, a fulfillment request is sent automatically; with manual capture the retailer clicks "Request fulfillment". [P] — [Managing Collective orders](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/managing-collective-orders)
- Supplier ships; fulfillment and tracking are recorded in the retailer's store; the customer's shipping confirmation comes from the RETAILER's store. [P] — [Managing Collective orders](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/managing-collective-orders)
- Supplier receives customer name, shipping address, and phone (if given) but NOT the customer email; it gets a unique alias of the retailer's contact email. [P] — [Managing Collective orders](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/managing-collective-orders)
- "When a customer places an order in your store, you receive full payment for that order. From that payment, you need to pay your supplier for the cost of the product sold, and for the cost of shipping." With automatic payments, cost price is debited from the retailer's Shopify Payments balance immediately, held, and released to the supplier's Shopify Payments account when the supplier marks the order fulfilled. Supplier payouts cover product cost, shipping, and applicable taxes, adjusted for refunds and cancellations. [P] — [Collective payments (retailers)](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/payments)
- Automatic payments require both stores in the same supported country, same currency, Shopify Payments in that country; only the supplier can turn them off; if off, the parties settle by invoice. No extra charge for automatic payments. [P] — [Collective payments (retailers)](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/payments)
- For stores you own on both sides, the page describes sending all funds "minus payment fees". [P] — [Collective payments (retailers)](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/payments)
- Insufficient-balance risk: PayPal and other alternative methods do not add to Shopify Payments balance; daily payouts leave less balance; Collective retries the debit and the supplier sees "Payment pending" and may delay fulfillment. [P] — [Collective payments (retailers)](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/payments)
- Cancellations only before fulfillment; refunds done by cancelling/refunding in the retailer admin; with automatic payments on both sides supplier refund funds return automatically. [P] — [Managing Collective orders](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/managing-collective-orders)
- Overselling protection: checkout checks supplier inventory only for sales made through Shopify's checkout, not for manually inserted orders. [P] — [shopify.dev: Collective products](https://shopify.dev/docs/apps/build/collective/products)

Shipping rates
- Collective products go in a default "Shopify Collective" shipping profile. Customers see the SUPPLIER's rates (flat, or calculated at checkout) for those items. Mixed cart of retailer-own plus supplier products: rates are combined and "the customer sees one combined rate". With split shipping enabled, each shipment gets its own rate. [P] — [Collective shipping (retailers)](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/shipping)
- Retailer may override with its own flat rate/free-shipping threshold/discount via a custom shipping profile, but still owes the supplier the supplier's configured rate (example: customer pays $10 or free over $50; retailer pays supplier's $6 flat). [P] — [Collective shipping (retailers)](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/shipping)
- Supplier rates are set per zone including United States, Canada, and International; if a supplier does not ship to a zone the customer sees "shipping isn't available" for those items. Duties/taxes/tariffs on international labels are not passed from retailer to supplier. [P] — [Collective shipping (retailers)](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/shipping); [Retailer requirements](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/requirements-and-considerations)

Exclusions and feature compatibility
- "Digital and gift card products aren't supported." [P] — [Retailer requirements](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/requirements-and-considerations)
- Incompatible for retailers: Managed Markets, Pickup in store, Metafields (not synced). Compatible for retailers: product bundles, subscriptions, combined listings, Shopify Flow. [P] — [Retailer requirements](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/requirements-and-considerations)
- Incompatible for suppliers: subscriptions, product bundles (bundles are not synced to retailers), metafields, Managed Markets, pickup in store, combined listings. [P] — [Supplier requirements](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/suppliers/requirements-and-considerations)

Storefront API / Headless visibility
- No Collective doc mentions the Storefront API. What the docs do say: an imported product must be Active and "published to at least one sales channel" to be purchasable, and status/channels are managed on the product page or by bulk action like any product. [P] — [Importing products](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/importing-products)
- A Storefront API token only exposes products in its channel's publication; since 2025-01-17 each Headless storefront is its own publication. [P] — [Shopify changelog 2025-01-17](https://changelog.shopify.com/posts/each-headless-storefront-supports-unique-resource-publishing-and-order-attribution); corroborated [C] by [Shopify dev community thread](https://community.shopify.dev/t/printful-synced-products-not-appearing-in-storefront-api-collection-query/12509)

Chart reporting and Collective
- Single's help center lists an article titled "Reporting Shopify Collective Sales" among its chart-reporting articles, which indicates the vendor has a defined process for Collective orders. Article body was not retrieved. [V] — [Single support: How Single Automates D2C Chart Reporting](https://support.single.xyz/en/articles/13604053-how-single-automates-d2c-chart-reporting)

### Inferences
- Collective-imported products are ordinary `Product` records in the retailer store (they have status, sales-channel publishing, tags, editable title/description/media). They should therefore be queryable through the Storefront API once published to the relevant Headless storefront publication. This is an inference from the docs above, not a documented guarantee; test on a real store before committing.
- Because tags are not imported but Collective adds `Shopify Collective` and the supplier-name tag, a headless site can identify label-sourced items with `tag:"Shopify Collective"` or the supplier-name tag. Artist attribution still has to be re-applied on the retailer side (tags/metafields are dropped on import), ideally by a Shopify Flow or small Admin API job triggered on `products/create`.
- Merchant of record for the customer sale is the retailer: the customer buys from the retailer's checkout, the retailer receives full payment, and the supplier never sees the customer email. The retailer store's tax settings therefore govern sales tax collected from the customer. Shopify's pages do not use the phrase "merchant of record" for Collective, and "applicable taxes" also appear in the retailer-to-supplier payment, so get tax advice on the wholesale leg (resale certificates, nexus).
- Direction matters. If an artist site must show both stores' goods in one checkout, the cleaner direction is: artist store = retailer, label store = supplier (label products imported into the artist's store, artist site talks only to the artist store). The reverse (label store as retailer of artist products) would serve the label-wide site.
- Blockers for a record label specifically: (1) vinyl/CD preorders via selling-plan apps are a risk since subscriptions/selling plans are listed incompatible on the supplier side; (2) digital albums cannot go through Collective at all; (3) metafield-driven PDP content must be re-entered; (4) chart reporting would need to be confirmed with Single/Luminate because the "sale" is in the retailer store while shipment happens in the supplier store.
- A merch company operating the label store would need to agree to act as Collective supplier (install the Supplier app, build a price list, accept cost-price payouts through Shopify Payments). That is a business negotiation, not a technical toggle.

### Gaps
- Whether selling-plan (preorder) products can be shared by a supplier at all is not stated explicitly; the page only lists "Subscriptions" as incompatible. Needs a test or Shopify Support confirmation.
- Historical eligibility thresholds (UNVERIFIED prior knowledge: at 2023 launch Collective was US-only and retailers needed roughly $50,000 USD trailing-12-month sales) are no longer on the pages; the current overview states there is no minimum sales requirement. Date of the change was not found.
- No Shopify fee schedule specific to Collective was found beyond "free to use"; standard Shopify Payments processing fees on the customer payment presumably apply to the retailer (UNVERIFIED).
- Explicit statement of who remits sales tax, and the returns-label flow details, were not retrieved (returns page not fetched).
- No explicit documentation that Collective products work with the Headless channel / Storefront API; no documented limitation either.
- How Single reports Collective sales to Luminate (article body not retrieved).

---

## 2. Alternatives for two stores on one site; is a single checkout across two stores possible?

### Takeaway
A normal merchant site cannot run one checkout across two Shopify stores; each store has its own cart, checkout, order, shipping charge, and confirmation email. The realistic options are (a) two Storefront API clients with a split cart and two checkouts, (b) Collective to consolidate into one store, (c) third-party sync apps that copy products between stores, or (d) linking out. Shopify's new "Universal Checkout" does combine carts from multiple merchants, but it is an early-access agentic-commerce (UCP) feature, not a storefront feature.

### Cited Findings
- Community consensus: "each Shopify store acts as its own unique account with their own checkouts"; a single cart across separate Shopify stores is generally not possible. [C] — [Shopify Community: Can two Shopify accounts use one checkout?](https://community.shopify.com/t/can-two-shopify-accounts-stores-use-one-checkout/326230); [Shopify Community: share cart between two store backends](https://community.shopify.com/t/is-it-possible-to-share-the-cart-between-two-different-shopify-store-backends/16759)
- Universal Checkout: combines one or more carts (up to 15 cart IDs, same currency) from multiple Shopify merchants into one combined checkout via the `create_checkout` tool on the global UCP endpoint, returning a top-level `continue_url` plus a per-cart `continue_url`; falls back to separate per-merchant checkout links when carts cannot be combined. Status: early access by request; requires Catalog API credentials from the Dev Dashboard, Cart MCP auth per merchant, and an agent profile declaring the draft `dev.shopify.shopping.universal_checkout` capability; web only; names and fields may change before GA. [P] — [shopify.dev: Universal Checkout](https://shopify.dev/docs/agents/carts-and-checkout/universal-checkout)
- A developer question on multi-merchant cart/checkout in UCP remained open on Shopify's dev forum. [C] — [Shopify dev community: Multi-merchant cart/checkout in UCP](https://community.shopify.dev/t/multi-merchant-cart-checkout-in-ucp/36542)
- Each Storefront API cart is bound to one shop and returns its own `checkoutUrl` (`URL!`); cart ID has the form `<token>?key=<secret>`. [P] — [shopify.dev: Manage a cart](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage); [Storefront API Cart object](https://shopify.dev/docs/api/storefront/latest/objects/Cart)
- Sync apps: Syncio (Shopify App Store) syncs inventory, products, and orders between separate Shopify stores, matches by SKU or barcode, can forward orders for fulfillment, and has a "payouts" feature for revenue splits; free tier imports up to 25 products. Paid pricing not retrieved. [V] — [Syncio on Shopify App Store](https://apps.shopify.com/syncio)
- Other sync apps named in forums: Multify, Multi-Store Sync Power (anecdotal). [C] — [Shopify dev community: Sales Channels and multiple stores](https://community.shopify.dev/t/sales-channels-and-multiple-stores/19851)
- Real-world label practice (agency blog): Merge Records consolidated separate US and UK stores into one Shopify store with orders routed to regional fulfillment; Polyvinyl runs D2C and wholesale on one Shopify Plus storefront; Third Man Records runs its Vault club with Submarine. The article recommends modeling artists/releases/formats as connected data in one store. [V] — [Softlimit: Record Label Ecommerce](https://www.softlimit.com/blogs/insights/record-label-ecommerce)

### Inferences
Option comparison for an artist site that must show label-store and artist-store merch:

| Option | Customer experience | Build cost | Ops/business cost | Main risks |
|---|---|---|---|---|
| (a) Two Storefront API clients, split cart | One site, one cart UI grouped by "Ships from X", two "Checkout" buttons, two payments, two shipping charges, two confirmation emails, two order-status pages | Medium: two tokens, two cart IDs in cookies, product IDs namespaced by shop, two `checkoutUrl`s, duplicated discount/market logic | None beyond API access to both stores | Abandonment on second checkout; free-shipping thresholds do not combine; discount codes are per store; Shop Pay makes second checkout fast but not zero-friction |
| (b) Collective | One cart, one checkout, one payment, one confirmation; combined shipping rate | Low on front end (one store) plus re-tagging job | Supplier/retailer agreement, margin, Shopify Payments on both, same country/currency | Excludes digital and gift cards; metafields/tags dropped; 100-variant sync cap; preorder and chart-reporting uncertainty |
| (c) Sync app (Syncio etc.) | Same as (b) for the customer | Low on front end | App fees, settlement between parties handled by app/manual | Third-party dependency; order forwarding quality; same chart-reporting question |
| (d) Link out | Section or nav link opens the other store | Trivial | None | Leaves the site; no shared cart; weakest merchandising |

- UX pattern for (a): keep one visual cart drawer with two clearly labeled groups, show per-group subtotal and shipping note, and present checkout as a two-step sequence ("Checkout 1 of 2"). After checkout 1 completes, the buyer lands on Shopify's order status page, so returning them to checkout 2 needs either a "return to store" link configured in the first store or opening checkout 1 in a new tab. UNVERIFIED design guidance, no primary source.
- Many artist sites with a separate label store simply use (d), or keep each product in exactly one store and avoid overlap. No primary evidence was gathered on what specific Big Machine artist sites do.
- Universal Checkout is worth watching through 2027: if it reaches GA and opens to merchant-owned surfaces, it would be the first sanctioned single checkout across stores. As of 2026-12 it is not usable for this build.

### Gaps
- No primary Shopify statement of the form "a checkout cannot span stores" was found; the claim rests on API design plus forum posts.
- No audited examples of named artist/label sites running split carts were collected.
- Syncio pricing tiers, order-forwarding mechanics, and Storefront API visibility of synced products were not verified.

---

## 3. Shopify Plus expansion stores, organization features, Markets vs multiple stores

### Takeaway
Plus expansion stores do not help: they are separate stores with nothing synced by default and are contractually limited to the same brand; a different brand (for example each artist) needs a multi-brand agreement with a separate Plus subscription. Markets is the tool for international pricing inside one store, not for splitting artists.

### Cited Findings
- A Plus organization can have ten stores at no extra cost: one main plus nine expansion stores; staging stores do not count; more requires contacting Shopify and an additional fee. [P] — [Shopify Help: Expansion stores](https://help.shopify.com/en/manual/organization-settings/expansion-stores); [Shopify Plus plan](https://help.shopify.com/en/manual/intro-to-shopify/pricing-plans/plans-features/shopify-plus-plan)
- To qualify, an expansion store must extend the main brand and use the same store name and branding (permitted uses: international/language/currency stores, product line extensions, one B2B wholesale store, employee/VIP stores, physical retail). Stores that do not meet the criteria "may need a multi-brand agreement, which requires a separate Shopify Plus subscription for each brand." [P] — [Shopify Help: Expansion stores](https://help.shopify.com/en/manual/organization-settings/expansion-stores)
- "Store settings, products, collections, and inventory aren't synced" between stores by default; apps are billed per store; each live store needs its own theme license; users and billing are managed centrally. [P] — [Shopify Help: Expansion stores](https://help.shopify.com/en/manual/organization-settings/expansion-stores)
- `@inContext(country: XX)` returns market-specific prices/currency and filters out products not published for that country; without it, primary-market prices in shop currency are returned. Requires API version 2022-07+, Markets international pricing configured, and each country's currency enabled in payment settings (otherwise falls back to store currency). [P] — [shopify.dev: International pricing](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/markets/international-pricing)
- Markets can limit product availability by territory, useful for region-licensed releases. [V] — [Softlimit: Record Label Ecommerce](https://www.softlimit.com/blogs/insights/record-label-ecommerce)
- Managed Markets is incompatible with Collective on both sides. [P] — [Retailer requirements](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/requirements-and-considerations)

### Inferences
- For 10 artists under one label store, per-artist Headless storefronts on ONE store (section 4) achieve what people often reach for expansion stores to do, at no extra plan cost and with one inventory/order pool.
- Organization-level features (central users/billing) do not create a cross-store cart or catalog.

### Gaps
- Organization-level analytics / cross-store reporting capabilities in 2026 were not researched.
- Whether Big Machine's store is on Plus is unknown.

---

## 4. Splitting one store's catalog per artist; Storefront API filtering

### Takeaway
The most robust isolation is one Headless storefront (own token and own publication) per artist site plus one for the label-wide site, with products published only to the storefronts that should see them; this is enforced server-side by Shopify and also gives per-site order attribution. Inside each site, use one smart collection per artist (driven by an artist tag or vendor) for browsing, and treat vendor/tag query filters as secondary, because the top-level `products(query:)` supports only a short filter list and cannot filter by metafield.

### Cited Findings

Per-storefront publications
- 2025-01-17: "Each Headless storefront is now treated as a unique channel." Different products and collections can be published to each Headless storefront; each storefront appears under its own name as a publishing destination and in the Orders page for attribution. API callers must now pass each storefront's own `publicationId` to `publishablePublish`, once per storefront. [P] — [Shopify changelog](https://changelog.shopify.com/posts/each-headless-storefront-supports-unique-resource-publishing-and-order-attribution)
- A Storefront token tied to a channel only exposes resources in that channel's publication. [C corroborating P] — [Shopify dev community thread](https://community.shopify.dev/t/printful-synced-products-not-appearing-in-storefront-api-collection-query/12509)

`products(query:)` filters (Storefront API 2026-10)
- Supported filter fields: `available_for_sale`, `created_at`, `product_type`, `tag`, `tag_not`, `title`, `updated_at`, `variants.price`, `vendor`. Arguments: `first`, `last`, `after`, `before`, `query`, `reverse`, `sortKey` (`ProductSortKeys`, default `ID`). No metafield filter. [P] — [Storefront API: products query](https://shopify.dev/docs/api/storefront/latest/queries/products)
- Search syntax: `field:value` with no space after the colon; implicit `AND`; `OR` binds tighter than `AND`; `-term` or `NOT term` to negate; parentheses group; double quotes for phrases (`vendor:"Hunter Flynn"`); `*` suffix for prefix match; escape `: \ ( )` with backslash; an invalid field name is ignored and all results are returned (silent failure mode). In storefront search, range comparators are not supported, use `productFilters` instead. [P] — [shopify.dev: Search syntax](https://shopify.dev/docs/api/usage/search-syntax)
- Example query strings consistent with the above: `vendor:"Artist Name"`, `tag:"artist:artist-handle"`, `tag:artist-handle AND product_type:Vinyl`, `tag:artist-handle -tag:hidden`, `(tag:a OR tag:b) available_for_sale:true`. [P for syntax] — [Search syntax](https://shopify.dev/docs/api/usage/search-syntax); [products query](https://shopify.dev/docs/api/storefront/latest/queries/products)

Collection filters
- `collection(handle:) { products(first:, filters: [...]) }` takes `ProductFilter` inputs: `available` (Boolean), `price { min max }`, `productMetafield { namespace key value }`, `variantMetafield { namespace key value }`, `productType`, `productVendor`, `variantOption { name value }`, `category { id }`. Different filter types combine with AND; multiple values of the same type combine with OR. Only one price range is honored. [P] — [shopify.dev: Filter products in a collection](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/products-collections/filter-products)
- Requirements: Shopify Search & Discovery app installed and the filter enabled there (availability and price are on by default; vendor, type, category, metafield filters must be added under Search & Discovery > Filters); an Online Store 2.0 theme installed (need not be published); `unauthenticated_read_product_listings` scope; API 2022-01+ (2022-04+ for metafield filters). [P] — [Filter products in a collection](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/products-collections/filter-products)
- Metafield filter types supported per the guide: `single_line_text_field`, `boolean`, integer, decimal. The guide spells the numeric types `numeric_integer`/`numeric_decimal`, the `MetafieldFilter` reference uses `number_integer`/`number_decimal`; theme storefront filtering additionally lists `list.single_line_text_field`, `metaobject_reference`, `list.metaobject_reference` (documented for URL-param theme filtering, not confirmed for the Storefront API input). [P] — [Filter products guide](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/products-collections/filter-products); [MetafieldFilter reference](https://shopify.dev/docs/api/storefront/latest/input-objects/MetafieldFilter); [Storefront filtering (themes)](https://shopify.dev/docs/storefronts/themes/navigation-search/filtering/storefront-filtering)

Metafields and metaobjects exposure
- To expose a metafield to the Storefront API, create/update its definition with `access.storefront` = `"PUBLIC_READ"` via `metafieldDefinitionCreate` / `metafieldDefinitionUpdate`; set `"NONE"` to hide. `metafieldStorefrontVisibilityCreate` was removed in API version 2025-01. [P] — [shopify.dev: Retrieve metafields with the Storefront API](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/products-collections/metafields)
- Metaobject definitions have a "Storefronts access" option that allows use via Liquid or the Storefront API. [P] — [Shopify Help: custom data options](https://help.shopify.com/en/manual/custom-data/options)
- Product fields: `vendor` (String!), `tags` ([String!]!), `productType` (String!), `collections`, `metafield(namespace:, key:)`, `metafields(identifiers:)`, `category` (TaxonomyCategory). [P] — [Storefront API Product object](https://shopify.dev/docs/api/storefront/latest/objects/Product)

### Inferences
Mechanism comparison for "which artist does this product belong to":

| Mechanism | Storefront API filterability | Strengths | Weaknesses |
|---|---|---|---|
| Per-storefront publication (one Headless storefront per site) | Implicit: token sees only its publication; applies to products, collections, search | Hard isolation, no query discipline needed, per-site order attribution, works for search/predictive search/recommendations | Publishing must be maintained per product per storefront (automate with Flow or Admin API `publishablePublish`); a merch company must cooperate; storefront-count limits not verified |
| Smart collection per artist (rule: tag or vendor equals artist) | `collection(handle:)` plus `filters` | Auto-maintained, sortable (manual/best-selling), supports faceted filters, good for the label-wide site's artist pages | Collection must itself be published to the storefront; rules depend on tag/vendor hygiene |
| Manual collection per artist | same | Hand-curated order | Human upkeep; easy to forget new drops |
| `vendor` | `products(query: "vendor:\"X\"")`, `productVendor` filter | Single-valued, visible in admin lists, already what many label stores use | One value only (no collabs/compilations); often repurposed for manufacturer or by Collective/apps; string matching fragility |
| Tags (`artist:handle`) | `tag:` / `tag_not:` in `products(query:)` | Multi-valued, drives smart collections and Flow, cheap | Free-text, typo-prone; no `tag` field in documented `ProductFilter` guide; not carried through Collective |
| `productType` | `product_type:` / `productType` filter | Good for format (Vinyl, CD, Apparel) | Should not be used for artist |
| Metafield `custom.artist` referencing an Artist metaobject | Only inside `collection.products(filters:)` / search filters, limited types; NOT in top-level `products(query:)` | Structured, typed, carries artist page data (bio, images, links) for PDP and artist pages | Needs storefront access enabled, Search & Discovery filter config; metaobject-reference filtering via Storefront API unconfirmed; dropped by Collective |

Recommended approach
1. One Headless storefront per site in the label store: one per artist site, one for the label-wide site (publish everything to the latter). Publications are the security/visibility boundary.
2. Canonical artist key as a tag `artist:<handle>` (multi-value capable) and, where clean, `vendor` = artist display name. A Flow or Admin API job publishes each product to the matching artist storefront publication based on that tag.
3. One smart collection per artist (rule: tag equals `artist:<handle>`), published to the label-wide storefront for artist landing pages; within an artist storefront use ordinary merchandising collections (New, Music, Apparel).
4. Artist metaobject (name, handle, bio, image, socials) referenced from a product metafield for rich content, storefront access `PUBLIC_READ`; do not rely on it for filtering.
5. Because a per-storefront token only sees its own publication, `search` and `predictiveSearch` on an artist site are scoped automatically; without separate publications every search would need a `tag:`/`vendor:` clause or `productFilters`, which is fragile (invalid field names are silently ignored).

### Gaps
- Maximum number of Headless storefronts per store/plan was not found in this session (UNVERIFIED prior knowledge suggests a per-plan cap; confirm in the Headless channel admin or docs before planning 11+ storefronts).
- Exact `predictiveSearch` scoping behavior and its `query` field support were not fetched.
- Whether `ProductFilter` currently includes a `tag` field and metaobject-reference metafield filtering in 2026-10 was not confirmed (the guide does not list them).
- How to retrieve each Headless storefront's `publicationId` (the changelog does not explain; UNVERIFIED: Admin API `publications` query, matching on catalog/app title as shown for Collective).

---

## 5. Storefront API details relevant to merch

### Takeaway
The 2026-10 Storefront API covers the merch feature set (high-variant products, selling plans for preorders, gift cards, 3D/video media, Markets pricing), but several fields need explicit scopes or per-definition exposure, and preorders are an app-layer concern rather than a native product flag.

### Cited Findings
- Variant limit: effective 2025-10-15 all merchants can create products with up to 2,048 variants (previous historical limit 100); the changelog tags the Storefront API as affected; apps not on the supported GraphQL product APIs may break above 100 variants. [P] — [Shopify dev changelog 2025-10-15](https://shopify.dev/changelog/posts/the-product-variant-limit-is-now-2048-for-all-merchants.md)
- Product option limit is exposed per shop via `Shop.resourceLimits.maxProductOptions`; `Product.variantsCount` returns the variant count. [P] — [Storefront API product query](https://shopify.dev/docs/api/storefront/2026-01/queries/product)
- High-variant helpers on `Product`: `selectedOrFirstAvailableVariant`, `variantBySelectedOptions` (null if no match), `adjacentVariants`, `encodedVariantExistence`, `encodedVariantAvailability`. Hydrogen React's `getProductOptions` utility is built around these and references a 2000-variant limit. [P] — [Storefront API Product object](https://shopify.dev/docs/api/storefront/latest/objects/Product); [hydrogen-react getProductOptions](https://shopify.dev/docs/api/hydrogen-react/latest/utilities/getproductoptions)
- Liquid `product.variants` remains capped at 250; Storefront GraphQL `Product.variants` with cursor pagination is the recommended path beyond that (forum reply, verify). [C] — [Shopify dev community: new pagination limits](https://community.shopify.dev/t/new-pagination-limits-for-liquid-storefront-graphql-api/17481)
- Inventory/availability: `Product.availableForSale` (Boolean!, true if at least one variant is available); `Product.totalInventory` (Int, requires token access). Product requires scope `unauthenticated_read_product_listings`. [P] — [Storefront API Product object](https://shopify.dev/docs/api/storefront/latest/objects/Product)
- Selling plans: `Product.sellingPlanGroups` (SellingPlanGroupConnection!), `Product.requiresSellingPlan` (Boolean!); cart lines accept a selling plan on `CartLineInput` and it can be changed with `cartLinesUpdate`. Making a product selling-plan-only unpublishes it from all channels except the online store (doc note on `requiresSellingPlan`), which matters for Headless publications. [P] — [Storefront API Product object](https://shopify.dev/docs/api/storefront/latest/objects/Product); [Storefront API Cart object](https://shopify.dev/docs/api/storefront/latest/objects/Cart)
- Preorders: Shopify's supported route is a pre-order app from the App Store; payment options are full payment at order, partial payment (deposit) with remainder after fulfillment, or no payment at order; pre-orders "are currently only available to merchants using Shopify Payments or PayPal Express"; preorder data is deleted 48 hours after the app is uninstalled. [P] — [Shopify Help: Pre-orders](https://help.shopify.com/en/manual/products/purchase-options/pre-orders)
- Label practice: preorder apps control when fans pay and when each item ships (one pressing ships while a colored variant waits); Submarine is used for preorders/subscriptions on Plus. [V] — [Softlimit: Record Label Ecommerce](https://www.softlimit.com/blogs/insights/record-label-ecommerce)
- Gift cards: `Product.isGiftCard` (Boolean!); `Cart.appliedGiftCards` ([AppliedGiftCard!]!). Gift card and digital products are not supported by Collective. [P] — [Product object](https://shopify.dev/docs/api/storefront/latest/objects/Product); [Cart object](https://shopify.dev/docs/api/storefront/latest/objects/Cart); [Retailer requirements](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/requirements-and-considerations)
- Media: `Product.media` (MediaConnection!) covers images, 3D models, and videos through the `Media` interface. [P] — [Product object](https://shopify.dev/docs/api/storefront/latest/objects/Product)
- Metafields must be exposed per definition (`access.storefront: "PUBLIC_READ"`); `metafield`/`metafields` require token access. [P] — [Retrieve metafields with the Storefront API](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/products-collections/metafields); [Product object](https://shopify.dev/docs/api/storefront/latest/objects/Product)
- Markets: `query @inContext(country: CA) { ... }` contextualizes prices (`price { amount currencyCode }`, `priceRange`, `compareAtPriceRange`); `localization { availableCountries { isoCode name currency { isoCode name symbol } unitSystem } country { ... } }` lists enabled countries; carts take `buyerIdentity: { countryCode: FR }` on `cartCreate` rather than `@inContext`, and cart context can change as the buyer enters an address. Scopes listed: `unauthenticated_read_product_listings`, `unauthenticated_read_customers`, `unauthenticated_write_checkouts`. [P] — [shopify.dev: International pricing](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/markets/international-pricing)
- Digital music delivery through Shopify is app-based; Single states it takes 15% of digital sales (music, video, memberships) capped at $1.50, and supports "instant grat"/pre-release tracks attached to a physical album; a product cannot hold a physical reporting tag and a digital attachment at the same time. [V] — [Single homepage](https://single.xyz/); [Single support: Attach Instant Grat tracks](https://support.single.xyz/en/articles/10779305-attach-instant-grat-pre-release-tracks-to-a-physical-album)

### Inferences
- Preorder approaches for a headless build: (1) selling-plan-based preorder app: site must query `sellingPlanGroups`, show the plan's terms, and pass the selling plan ID on the cart line, otherwise the order is not flagged as a preorder and deferred-charge/fulfillment-hold logic does not run; (2) "Continue selling when out of stock" plus a tag/metafield with a ship date and custom PDP copy: simplest, charges in full immediately, no app dependency, but no fulfillment hold or partial payment and inventory goes negative. For chart purposes both work since physical units are reported at shipment (section 7).
- Check the `requiresSellingPlan` unpublishing note carefully before setting any preorder product to "selling plan only": it could silently remove the product from every Headless storefront.

### Gaps
- `ProductVariant.quantityAvailable` and its `unauthenticated_read_product_inventory` scope requirement were not on the fetched page (UNVERIFIED prior knowledge: the field needs that scope and reflects inventory available to the online/headless channel).
- Media concrete types (`MediaImage`, `Video`, `ExternalVideo`, `Model3d`) not confirmed on the fetched page (UNVERIFIED prior knowledge that these are the implementing types).
- Shopify Bundles behavior in the Storefront API (bundle parent as a normal variant, component availability) not researched.
- `@inContext(language:)` and translation behavior not on the fetched page.
- Exact per-option-value limits under the 2,048-variant model not found.

---

## 6. Discounts, Functions, Shop Pay, and attribution in headless carts

### Takeaway
Storefront API carts carry discount codes, gift cards, attributes, notes, and metafields, and each Headless storefront is its own sales channel for order attribution, so per-artist-site reporting is mostly free if each site has its own storefront. Shop Pay is available in headless through Shopify's `<shop-pay-button>` web component or by redirecting to `checkoutUrl`.

### Cited Findings
- Cart fields (2026-10): `attributes` ([Attribute!]!), `discountCodes` ([CartDiscountCode!]!), `discountAllocations` ([CartDiscountAllocation!]!, marked deprecated at cart level), `appliedGiftCards`, `buyerIdentity`, `cost` (CartCost!), `checkoutUrl` (URL!), `note`, `metafield` (token access), `deliveryGroups`, `lines`. [P] — [Storefront API Cart object](https://shopify.dev/docs/api/storefront/latest/objects/Cart)
- Limits: `cartLinesAdd`/`cartLinesUpdate`/`cartLinesRemove` accept up to 250 lines/IDs per request; up to 20 delivery addresses per cart. [P] — [Storefront API Cart object](https://shopify.dev/docs/api/storefront/latest/objects/Cart)
- Mutations: `cartCreate` (lines, `buyerIdentity { email countryCode preferences }`, `attributes { key value }`), `cartLinesUpdate`, `cartMetafieldsSet` (2023-04+), `cartBuyerIdentityUpdate`, `cartDeliveryAddressesAdd/Update/Remove/Replace`; a `warnings` return field reports automatic cart changes; for server-side requests send the `Shopify-Storefront-Buyer-IP` header; never expose the `?key=` secret part of the cart ID. [P] — [shopify.dev: Manage a cart](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage)
- Order attribution: since 2025-01-17 each Headless storefront is a distinct channel on the Orders page and elsewhere in admin. [P] — [Shopify changelog](https://changelog.shopify.com/posts/each-headless-storefront-supports-unique-resource-publishing-and-order-attribution)
- Shop Pay in headless: Storefront Web Components include a Buy with Shop Pay component hosted on Shopify's CDN (`<shop-pay-button>` with store URL and variant IDs); `ShopPayButton` in `@shopify/hydrogen-react` renders that element and lazy-loads it; a separate Shop Pay Wallet JavaScript SDK (Commerce Components) also provides Shop Pay button and Shop Pay Login components. Shopify's Web Components are not covered by Shopify Support. [P] — [shopify.dev: Web components](https://shopify.dev/docs/storefronts/headless/additional-sdks/web-components); [Hydrogen ShopPayButton](https://shopify.dev/docs/api/hydrogen/latest/components/shoppaybutton); [Shop Pay JavaScript SDK](https://shopify.dev/docs/api/commerce-components/pay/javascript-sdk)
- With Collective, discount codes applied in the retailer's checkout reduce the retailer's margin only; discount codes are not imported with products. [P] — [Importing products](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/importing-products)

### Inferences
- Attribution stack for "which artist site sold this": (1) per-site Headless storefront gives native sales-channel attribution and channel-filtered analytics; (2) add a cart attribute such as `{ key: "site", value: "artist-handle" }` at `cartCreate`, which lands on the order as an additional detail and can drive a Shopify Flow that tags the order `site:artist-handle`; (3) UTM parameters on `checkoutUrl` for marketing attribution. (2) and (3) are standard practice but not verified against a primary doc in this session.
- In a split-cart build (two stores), discount codes, automatic discounts, gift cards, and free-shipping thresholds are evaluated per store and cannot be shared.

### Gaps
- How automatic discounts and Shopify Functions (discount, cart transform, delivery/payment customization) surface in Storefront API carts was not retrieved. UNVERIFIED prior knowledge: automatic and Function-based discounts are applied to the cart server-side and appear in line/cart `discountAllocations` (types `CartAutomaticDiscountAllocation`, `CartCodeDiscountAllocation`, `CartCustomDiscountAllocation`) and in checkout; channel eligibility of each discount must include the Headless storefront; the cart-level `discountAllocations` field is now marked deprecated so confirm the replacement field in 2026-10.
- `discountCodes` input on `cartCreate` / `cartDiscountCodesUpdate` not shown on the fetched guide (UNVERIFIED prior knowledge that both exist).
- Dynamic checkout buttons other than Shop Pay (Apple Pay/Google Pay express buttons before checkout) in headless were not researched; they appear inside Shopify checkout regardless.
- Limits on number of cart attributes not found.

---

## 7. Music-specific commerce: Luminate/Billboard chart reporting from Shopify

### Takeaway
Chart eligibility is decided by Billboard under rules maintained with Luminate; the detailed rules are behind a Luminate Knowledge Base login, change roughly quarterly, and "if it's not covered, it's not eligible". On Shopify, reporting is done by an approved reporter app, in practice Single, which files daily to Luminate and filters ineligible sales; physical units are reported on shipment with carrier tracking. A headless front end is fine as long as orders are real Shopify orders in a store where the reporting app is installed and products are set up with correct UPCs.

### Cited Findings

Governance and rule access
- Luminate develops chart eligibility guidelines with Billboard; Billboard "ultimately determines eligibility for their charts". Any promotional tactic, product category, transaction type, or scenario not mentioned in the Chart Eligibility Rules is ineligible. Rules are reviewed about once a quarter. The detailed articles (Music Eligibility, Provider Reporting Requirements, Product Eligibility incl. pricing policies, Incentives and Bundles, Fan Packs, Special Events, Venue Sales, Data Reconciliation) require a Luminate login; access requests go to help@luminatedata.com with subject "Chart Eligibility Knowledge Base access". [P] — [Luminate: Eligibility guidelines and review process](https://support.luminatedata.com/portal/en/kb/articles/eligibility)
- D2C sales are purchases made directly from artists and labels rather than through another retail entity. [P] — [Luminate: Activity types](https://support.luminatedata.com/portal/en/kb/articles/activity-types)
- Data providers must supply daily sales data from an electronic point-of-sale system and be approved by Luminate; products, transactions, and reporters not meeting criteria are not counted. [P] — [Luminate: Become a data provider](https://support.luminatedata.com/portal/en/kb/articles/become-a-data-provider)
- As of 2023-01-01, any new retailer (physical or digital storefront) must submit four weeks of retail data to Luminate before inclusion in chart reporting. [P] — [Luminate FAQ](https://luminatedata.com/faq)
- Chart weeks run Friday to Friday, 12am UTC. [P] — [Luminate: Methodology FAQs](https://support.luminatedata.com/portal/en/kb/articles/methodology-faqs)
- Releases need registered UPC/EAN and ISRCs to be tracked. [P] — [Luminate: Methodology FAQs](https://support.luminatedata.com/portal/en/kb/articles/methodology-faqs)

Bundle and fan-pack history
- Rules effective 2020-01-03: bundled merch had to be sold separately at a lower price; bundle had to cost at least $3.49 more than the merch alone ($3.49 being the then minimum album price to count); only artist D2C channels counted. [M] — [NME](https://www.nme.com/news/music/billboard-reveals-new-chart-rules-doing-away-with-merch-bundles-2707182); [Stereogum](https://stereogum.com/?p=2066237)
- July 2020: Billboard eliminated merch/album and ticket/album bundles from chart counting; albums sold with merch or tickets must be promoted as add-ons to count. [M] — [NME](https://www.nme.com/news/music/billboard-reveals-new-chart-rules-doing-away-with-merch-bundles-2707182)
- May 2023: "Fan packs" reintroduced limited merch plus PHYSICAL album combinations (no digital downloads; no tickets, NFTs, or meet-and-greets); every fan pack must be approved by Luminate and Billboard before on-sale; effective for charts dated 2023-07-15 (tracking week 2023-06-30 to 2023-07-06). [M] — [Stereogum](https://stereogum.com/2222730/billboard-introduces-fan-packs-re-allowing-controversial-bundles-on-album-chart/news); [Complete Music Update](https://completemusicupdate.com/billboard-updates-chart-rules-on-bundles-yet-again/); [Digital Music News](https://www.digitalmusicnews.com/2023/05/05/billboard-merch-bundle-update-may-2023/); requirements PDF [P] [Luminate Fan Pack Sales Reporting Requirements](https://luminatedata.com/wp-content/uploads/2023/11/Fan-Pack-Sales-Reporting-Requirements.pdf)

Minimum pricing and shipment (secondary sources, conflicting)
- Bandcamp help: Luminate (US and Canada) requires minimum prices to count; $0.69 for digital tracks/singles (album figure truncated in retrieval); Luminate requires physical items be reported only once shipped. [V] — [Bandcamp help](https://get.bandcamp.help/hc/articles/23020695486231)
- EVEN help: albums must be sold for at least $4.99 USD; only sales made during the initial checkout count. [V] — [EVEN help](https://intercom.help/even-biz/en/articles/10008076-how-to-ensure-your-sales-are-reported-to-music-charts-on-even); conflicts with the historical $3.49 figure in [NME](https://www.nme.com/news/music/billboard-reveals-new-chart-rules-doing-away-with-merch-bundles-2707182)
- Bandzoogle advises not putting music into product bundles so sales still get reported. [V] — [Bandzoogle help](https://bndzgl.com/help/articles/483-reporting-sales-to-soundscan)

Single (Shopify app) — vendor claims
- Single "automatically reports eligible physical and digital music sales made on Shopify" with daily sales files to Billboard (Luminate), OCC, ARIA, and FIMI; each sale is analyzed by customer geography and that territory's chart rules applied; ineligible sales are filtered before submission; a Chart Reporting page shows reported totals, CSV export, and an Exclusion Summary (Billboard only so far). Existing Shopify products are set up for reporting individually or via product export. Related help articles exist titled "Report Sales to Luminate (Billboard Charts)", "Why didn't my sales report?", and "Reporting Shopify Collective Sales". [V] — [Single support](https://support.single.xyz/en/articles/13604053-how-single-automates-d2c-chart-reporting)
- Single pulls carrier tracking via EasyPost (100+ carriers) because "Luminate requires those updates for reporting"; sales are labeled reported, blocked, or queued; release date selects the Billboard chart week; formats handled include digital, physical, fan packs, boxed sets. [V] — [Single blog: Smarter chart reporting](https://single.xyz/blogs/stories/smarter-chart-reporting-for-dtc-album-sales-on-shopify)
- For preorder bundles with instant-grat tracks, only shipment of the physical item triggers the physical report. [V] — [Single support: Instant Grat](https://support.single.xyz/en/articles/10779305-attach-instant-grat-pre-release-tracks-to-a-physical-album)
- Fees: pricing page lists $0.25 per physical unit reported, $0.50 when bundled with a digital album; free plan reports one physical UPC, paid tiers allow more concurrent reporting releases; digital sales 15% capped at $1.50. [V] — [Single pricing](https://single.xyz/pages/pricing); [Single homepage](https://single.xyz/)
- Luminate's active-retailer list includes Single as a D2C reporter, and Luminate's partner page lists Shopify among platforms data is accepted from. [P] — [Luminate: Active retailers list](https://support.luminatedata.com/portal/en/kb/articles/active-retailers-list); [Luminate partners](https://luminatedata.com/partners)
- Agency view: chart reporting on Shopify is "an app install" (Single), with chart rules determining which sales count. [V] — [Softlimit](https://www.softlimit.com/blogs/insights/record-label-ecommerce)

### Inferences
What a custom headless storefront must do to keep sales chart-eligible (derived from the above, confirm with Single and the label's chart/sales team):
1. Orders must be created by Shopify checkout in the store where the reporting app is installed and the product is configured for reporting. Storefront API cart to `checkoutUrl` satisfies this; no custom order creation or draft-order workarounds.
2. Do not alter the variant/SKU/UPC mapping: sell the exact variant the app has tagged for reporting. Do not wrap music in ad hoc front-end "bundles" or cart-transform bundles unless the fan pack has been approved in advance by Luminate/Billboard and configured in the app.
3. Merch plus album offers must be presented as separate add-on line items priced on their own, not a single bundled SKU, unless it is an approved fan pack (physical only).
4. Keep album prices above the chart minimum and be careful with discount codes or automatic discounts that could push the effective price below it or look like a giveaway; the exact 2026 minimums are in the gated Product Eligibility article.
5. Collect a full, real shipping address and pass the correct country so territory rules apply; US charts count US-shipped sales.
6. Fulfillment must produce carrier tracking in Shopify; physical preorders count in the week they ship, not the week ordered, so the site's ship-date messaging matters for street-week strategy.
7. Digital albums need the app's delivery flow (download/stream fulfillment) rather than a generic digital-download app if they are to be reported.
8. If the store is a brand-new reporter, allow for Luminate's four-week data submission before counting; using an established reporter app avoids this for the app but confirm per store.
- Split-store implication: an album sold from the artist's own store only charts if that store also has reporting set up with the same UPC; the label will usually want all music SKUs sold from the label store. This argues for keeping music in the label store and using the artist store only for non-music merch.
- Collective implication: selling the label's vinyl through an artist store via Collective creates the customer sale in the artist store and the shipment in the label store. Single evidently has a documented procedure ("Reporting Shopify Collective Sales") but its content is unknown; treat chart eligibility of Collective-routed music as unconfirmed until read.
- Access implication: label stores are commonly operated by a merch/fulfillment company that owns the Shopify admin. The agency will likely need that operator to (a) create Headless storefronts and issue Storefront API tokens, (b) add tags/metafields and publish products per storefront, (c) approve any apps or Flow automations, and (d) confirm that a third-party front end does not disturb their chart reporting and fulfillment integrations. Plan for a collaborator/staff account request and a change-control process.

### Gaps
- The current (2026) Luminate/Billboard rule text: minimum prices by format, per-customer quantity caps, discount limits, digital download rules, fulfillment-timing rules, signed-item and D2C exclusives rules. All are behind the Luminate Knowledge Base login; secondary sources conflict ($3.49 historical vs $4.99 per EVEN). UNVERIFIED prior knowledge: a per-customer cap of 4 copies per title per transaction has applied to digital/D2C sales in recent years.
- No rule change after May 2023 was found in press search; that does not mean none occurred (Luminate reviews quarterly).
- Single's "Report Sales to Luminate" and "Reporting Shopify Collective Sales" article bodies were not retrieved; nothing was found from Single on headless/Storefront API compatibility specifically.
- No source was found describing which merch company operates Big Machine's store or the access model; the statement that label stores are typically run by a merch/fulfillment partner is industry knowledge not sourced here.
- Other Shopify chart-reporting integrations besides Single were not identified in this session.
