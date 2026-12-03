# Shopify API access, credentials, and architecture for headless custom storefronts (state as of 2026-12-03)

Research date: 2026-12-03. Latest stable Shopify API version at time of research: `2026-10`; release candidate `2027-01`.

Verification legend used below:
- [FETCHED] = I read the official page directly.
- [SNIPPET] = taken from a search-result summary of an official page; the page itself was not opened. Treat as likely-correct but re-verify before quoting.
- [COMMUNITY] = forum or third-party post, not confirmed by official docs.

Scenario shorthand: "the label" = the merchant that owns the single Shopify store; "the agency" = outside web agency building ~10 artist sites + 1 label store in Next.js App Router on Vercel.

---

## 1. Storefront API vs Admin API vs Customer Account API; what is deprecated; versioning

### Takeaway
A headless merch storefront needs the Storefront API (GraphQL) for catalog, cart, and checkout hand-off; the GraphQL Admin API is only needed for back-office automation (webhook subscriptions, publishing products to each storefront, metafield/metaobject definitions); the Customer Account API is only needed if shoppers must log in. Checkout mutations on the Storefront API are gone (shut off 2025-04-01), REST Admin is legacy (since 2024-10-01), legacy customer accounts are deprecated (2026-02-26), and admin-created custom apps can no longer be created (since 2026-01-01).

### Cited Findings

**Storefront API**
- [FETCHED] Latest version `2026-10`. Endpoint: `POST https://{store_name}.myshopify.com/api/2026-10/graphql.json`. GraphQL only, no REST. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)
- [FETCHED] Serves products, collections, search, markets, and cart, and hands customers off to checkout. -- [Bring your own stack](https://shopify.dev/docs/storefronts/headless/bring-your-own-stack)
- [FETCHED] Tokenless access (no token at all) works for products and collections, selling plans, search, pages/blogs/articles, and cart read/write. A token is required for product tags, metaobjects and metafields, menus, and customers. Tokenless queries have a query complexity limit of 1,000; exceeding returns `MAX_COMPLEXITY_EXCEEDED`. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)
- [FETCHED] `@inContext` directive args: `country`, `language`, `buyer`, `visitorConsent` (from 2025-10, encoded into the checkout URL). `@defer` only in `unstable`. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)

**GraphQL Admin API**
- [FETCHED] Endpoint: `POST https://{store_name}.myshopify.com/admin/api/2026-10/graphql.json`; auth header `X-Shopify-Access-Token`. Single query max cost 1,000 points. -- [GraphQL Admin API reference](https://shopify.dev/docs/api/admin-graphql/latest)
- [FETCHED] Public Storefront tokens can be created with the Admin mutation `storefrontAccessTokenCreate`. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)

**Customer Account API**
- [FETCHED] Lets customers sign in and serves their orders, addresses, and profile. GraphQL, callable from any HTTP client. -- [Bring your own stack](https://shopify.dev/docs/storefronts/headless/bring-your-own-stack)

**Deprecations and removals**
- [SNIPPET] REST Admin API: "The REST Admin API is a legacy API as of October 1, 2024. Starting April 1, 2025, all new public apps must be built exclusively with the GraphQL Admin API." Existing apps can continue using REST per Shopify partner blog. -- [REST Admin API reference](https://shopify.dev/docs/api/admin-rest); [All in on GraphQL](https://www.shopify.com/partners/blog/all-in-on-graphql)
- [SNIPPET] Storefront API Checkout mutations (`checkoutCreate`, etc.) and REST Checkout endpoints: deprecated from version 2024-04, shut off 2025-04-01; "checkout mutations will no longer be available on any version". Replacement is the Storefront Cart API (and Checkout Sheet Kit for mobile). -- [Checkout APIs will be shut down April 1 2025](https://shopify.dev/changelog/posts/checkout-apis-will-be-shut-down-april-1-2025); [Removal of deprecated Storefront API checkout mutations](https://shopify.dev/changelog/removal-of-deprecated-storefront-api-checkout-mutations); [Migrate to the Storefront Cart API](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/migrate-to-cart-api)
- [FETCHED] Legacy custom apps (created in Shopify admin): posted 2025-10-30, "Starting January 1, 2026, you can no longer create new custom apps in the Shopify admin." Build in the Dev Dashboard instead. Existing ones keep working. -- [Changelog](https://shopify.dev/changelog/posts/legacy-custom-apps-can-t-be-created-after-january-1-2026.md)
- [FETCHED] Legacy customer accounts: deprecated 2026-02-26; unavailable to new stores and to existing stores not already using them; no more feature updates or technical support; final sunset date "will be announced later in 2026" (none found as of this research). Custom storefronts using Storefront API customer-scoped mutations are told to move to the Customer Account API "as soon as possible". -- [Legacy customer accounts are deprecated](https://shopify.dev/changelog/legacy-customer-accounts-are-deprecated)
- [SNIPPET] checkout.liquid: Plus deadline to upgrade Thank you and Order status pages to Checkout Extensibility was 2025-08-28. Additional scripts are not supported on the new Thank you / Order status pages; tracking moves to web pixels. -- [Checkout Extensibility upgrade guide](https://help.shopify.com/en/manual/checkout-settings/checkout-extensibility/checkout-upgrade); [Replacing additional scripts](https://help.shopify.com/en/manual/checkout-settings/customize-checkout-configurations/upgrade-thank-you-order-status/additional-scripts)
- [COMMUNITY] Non-Plus stores reportedly lost Additional Scripts / ScriptTags on Thank you and Order status pages on 2026-08-26. Not confirmed against an official page in this research. -- [Community thread](https://community.shopify.com/t/shopify-checkout-update-aug-2026-which-liquid-files-will-be-deprecated/606879)
- [SNIPPET] `checkoutBrandingUpsert` is marked deprecated in the latest Admin reference in favor of `checkoutAndAccountsConfigurationUpdate`. -- [checkoutBrandingUpsert](https://shopify.dev/docs/api/admin-graphql/latest/mutations/checkoutBrandingUpsert)

**Versioning**
- [FETCHED] New API version every three months, at 5pm UTC on the first day of the quarter; named `YYYY-MM`. Each stable version supported a minimum of 12 months; consecutive versions overlap at least nine months. -- [API versioning](https://shopify.dev/docs/api/usage/versioning)
- [FETCHED] Stable as of research: `2026-01`, `2026-04`, `2026-07`, `2026-10` (latest). Release candidate: `2027-01` (not for production). -- [API versioning](https://shopify.dev/docs/api/usage/versioning)
- [FETCHED] Requesting an unsupported version "falls forward" to the oldest accessible stable version; response header `X-Shopify-API-Version` shows the version actually served. Webhooks carry `X-Shopify-Api-Version`. -- [API versioning](https://shopify.dev/docs/api/usage/versioning)
- [FETCHED] Deprecation channels: Dev Dashboard alerts on deprecated calls with deadline, warnings in GraphiQL Explorer, developer changelog posts, API reference annotations, and the app's emergency developer contact for imminent breaking changes. -- [API versioning](https://shopify.dev/docs/api/usage/versioning)

### Inferences
- Pin the version in every URL (`/api/2026-10/`) and schedule a quarterly bump; with a 12-month window, `2026-10` should be supported until roughly October 2027. Monitor `X-Shopify-API-Version` in responses to detect silent fall-forward.
- For a catalog + cart + checkout-redirect merch site, the Storefront API alone is sufficient at runtime. Admin API use is build/ops-time only.
- Because legacy customer accounts and Storefront API customer mutations (`customerAccessTokenCreate` etc.) are on the way out, do not build any new login flow on them.

### Gaps
- No official sunset date for legacy customer accounts or for Storefront API customer mutations was found; the changelog promised one "later in 2026".
- I could not confirm from an official page whether custom (non-public) apps have any REST Admin cutoff date. Community posts say custom apps are not yet forced off REST.
- The official non-Plus date for Thank you / Order status page script removal (reported as 2026-08-26) was not verified against shopify.dev or help.shopify.com.
- `X-Shopify-API-Deprecated-Reason` header was not mentioned on the versioning page I read; unverified as current.

---

## 2. How an agency gets access in 2026 (Headless channel, Dev Dashboard apps, collaborators, permissions, token changes)

### Takeaway
For storefront reads/cart, the label installs the free Headless channel and creates one "storefront" per site; each yields a public and a private Storefront API token. For Admin API (webhooks, publishing), the old "Settings > Apps > Develop apps" path is closed to new apps since 2026-01-01; apps are now created in the Dev Dashboard by someone inside the label's Shopify organization, and tokens are short-lived (client credentials grant = 24h; new custom apps from 2026-12-01 must use expiring offline tokens). Collaborator accounts cannot access the Dev Dashboard.

### Cited Findings

**Headless channel (Storefront API + Customer Account API credentials)**
- [FETCHED] Requirements: a staff role on the store with "Apps and channels" permissions. Steps: install the Headless channel from the Shopify App Store; click "Create storefront" (generates public and private access tokens); add more via Sales channels > Headless > "Add storefront"; edit "Storefront API permissions". -- [Getting started with the Storefront API](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/getting-started)
- [FETCHED] Installing Headless and creating a storefront provides Storefront API tokens and Customer Account API credentials, and lets you manage permissions and rotate credentials. `mock.shop` is a public demo Storefront API for building before store access exists. -- [Bring your own stack](https://shopify.dev/docs/storefronts/headless/bring-your-own-stack)
- [FETCHED] Token rotation: Credentials card > "Rotate private access token" > "Generate new token"; old token stays valid until revoked; a storefront can hold two private tokens during rotation. Deleting a storefront invalidates its tokens and cannot be undone. -- [Manage the Headless channel](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/manage-headless-channels)

**Custom apps / Dev Dashboard (Admin API)**
- [FETCHED] Custom apps are created and managed in the Dev Dashboard. Creating/editing/deleting requires the "App developer" role; on Plus, a custom org role with "Build and manage apps" also works; org owner and "Organization administrator" already have Dev Dashboard access. -- [Custom apps (Help Center)](https://help.shopify.com/en/manual/apps/app-types/custom-apps)
- [FETCHED] "Legacy custom apps" = created before 2026-01-01. A legacy app moved to the Dev Dashboard can still be installed/uninstalled and have its token retrieved in the Shopify admin by users with the store permission "App development > Develop". -- [Custom apps (Help Center)](https://help.shopify.com/en/manual/apps/app-types/custom-apps)
- [FETCHED] Collaborators cannot access the Dev Dashboard because they lack organization-level permissions. For moved legacy apps, collaborators can still access the app in the Shopify admin but cannot change it (e.g. edit scopes) in the Dev Dashboard. -- [Custom apps (Help Center)](https://help.shopify.com/en/manual/apps/app-types/custom-apps)
- [FETCHED] Custom apps needing Level 2 PII require the Grow plan or higher. -- [Custom apps (Help Center)](https://help.shopify.com/en/manual/apps/app-types/custom-apps)

**Client credentials grant (the practical way to get an Admin token for a merchant-owned app)**
- [FETCHED] Request: `POST https://{SHOP}.myshopify.com/admin/oauth/access_token`, header `Content-Type: application/x-www-form-urlencoded`, body `grant_type=client_credentials`, `client_id`, `client_secret`. Do not send `scope`. Response: `access_token`, `scope`, `expires_in` = 86399 (24 hours). Use token in `X-Shopify-Access-Token`. -- [Client credentials grant](https://shopify.dev/docs/apps/build/authentication-authorization/access-tokens/client-credentials-grant)
- [FETCHED] "The client credentials grant only works when the app and the store belong to the same Shopify organization." Owning or installing a store does not place it in your org. Other merchants' stores need custom distribution with token exchange / authorization code grant. -- [Client credentials grant](https://shopify.dev/docs/apps/build/authentication-authorization/access-tokens/client-credentials-grant)

**Expiring tokens (2026 changes)**
- [FETCHED] Posted 2026-11-19: "Starting December 1, 2026, every new custom app must request and use expiring offline access tokens" for GraphQL Admin and REST Admin requests (add `expiring=1` to the token request; store and use the refresh token). Custom and merchant-created apps created before 2026-12-01 can keep existing non-expiring offline tokens. Client credentials apps need no changes (tokens already expire in 24h). -- [Changelog](https://shopify.dev/changelog/expiring-offline-access-tokens-required-for-new-custom-apps-as-of-december-1-2026)
- [SNIPPET] Expiring offline access token lasts one hour; refresh token lasts 90 days and is rotated on each use. New public apps required expiring offline tokens from 2026-04-01; from 2027-01-01 Shopify rejects Admin requests from public apps using non-expiring offline tokens. -- [Offline access tokens](https://shopify.dev/docs/apps/build/authentication-authorization/access-token-types/offline-access-tokens); [Changelog: all public apps by Jan 1 2027](https://shopify.dev/changelog/posts/expiring-offline-access-tokens-required-for-all-public-apps-as-of-january-1-2027)

**Access scope approvals**
- [FETCHED] `read_all_orders`: apps created under a merchant organization in the Dev Dashboard do not need approval; apps under a Partner organization must request it in Dev Dashboard > Settings > Access requests. Protected customer data requires separate approval before non-development stores return data. -- [Access scopes](https://shopify.dev/docs/api/usage/access-scopes)

### Inferences
- Minimum ask of the label for a browse/cart/checkout storefront: (1) install the Headless channel; (2) create one storefront per site (11 total), named per artist; (3) set the shared Storefront API permissions; (4) hand over, per storefront, the public token and private token, plus the `*.myshopify.com` domain; (5) publish the right products/collections to each storefront. No Admin API app is strictly required for this.
- If the agency needs webhooks for cache revalidation or wants to automate publishing, the cleanest 2026 path is: the label (org owner / App developer role) creates one Dev Dashboard app in the label's own organization, installs it on the store, and shares `client_id` + `client_secret`; the agency's server exchanges those for a 24h token via client credentials. This avoids OAuth redirect flows and the agency never holds a long-lived token.
- Alternative if the label will not create the app: the agency builds the app in its Partner organization with custom distribution, and the label installs via the install link; that path requires the authorization code grant or token exchange with expiring offline tokens (1h access / 90d rotating refresh) for any app created on or after 2026-12-01, so the agency needs durable refresh-token storage.
- A collaborator account alone is no longer enough to create Admin API credentials, since collaborators cannot use the Dev Dashboard. A collaborator (or staff) account with "Apps and channels" permission should still be enough to operate the Headless channel, since that is the stated requirement.

### Gaps
- Exact click-path wording inside the Dev Dashboard for "create app > configure scopes > release version > install on store" was not captured from an official page; only the Help Center summary was read.
- I did not verify current collaborator-request mechanics (collaborator request code, permissions list) on help.shopify.com in this pass.
- The Hydrogen sales channel as an access path (it also issues Storefront/Customer Account credentials) was only confirmed indirectly via the Customer Account API prerequisites ("Headless or Hydrogen sales channel installed"); whether Hydrogen channel storefronts are useful for non-Oxygen Next.js hosting was not verified.
- Whether Headless channel is available on every plan (including Basic/Starter) was not confirmed from an official page.

---

## 3. Public vs private Storefront tokens; buyer IP header; limits; multiple Headless storefronts per store

### Takeaway
One store can host up to 100 Headless storefronts, each with its own public token, private token, publication (own product/collection availability, since 2025-01-17), and own order-attribution channel name. Storefront API permissions are shared across all storefronts in the channel. Use the private token server-side with the buyer IP header; use the public token only in browser code.

### Cited Findings
- [FETCHED] Public access token: for browser/mobile where the buyer can see it; header `X-Shopify-Storefront-Access-Token`. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)
- [FETCHED] Private access token: server-side only, treat as a secret; header `Shopify-Storefront-Private-Token`. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)
- [FETCHED] Buyer IP: for requests driven by buyer traffic include `Shopify-Storefront-Buyer-IP` (case-sensitive); used for bot protection and traffic management. Requests not tied to buyers (e.g. static site builds) do not need it. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)
- [FETCHED] Server-side requests need `Shopify-Storefront-Buyer-IP` to keep the logged-in checkout experience when using `checkoutUrl` with a customer access token. -- [Manage a cart](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage)
- [FETCHED] Private tokens can come from the Headless channel, from a delegate access token for a custom app, or via unauthenticated scopes on an existing token. "Apps can have up to 100 active storefront access tokens per shop." -- [Storefront API reference](https://shopify.dev/docs/api/storefront)
- [FETCHED] "Maximum of 100 active storefronts and access tokens per shop." No per-plan variation is stated. -- [Getting started](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/getting-started); [Manage the Headless channel](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/manage-headless-channels)
- [FETCHED] "Storefront API and Customer Account API permissions are shared across all storefronts. Changing them affects every storefront." -- [Manage the Headless channel](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/manage-headless-channels)
- [FETCHED] Dated 2025-01-17: each Headless storefront can have its own products and collections published to it; each storefront has its own publication ID (replacing the single Headless app publication ID); `publishablePublish` must be called once per storefront publication; "Each Headless storefront is now treated as a unique channel" and the Orders page shows the storefront name instead of "Headless". -- [Changelog](https://changelog.shopify.com/posts/each-headless-storefront-supports-unique-resource-publishing-and-order-attribution)
- [FETCHED] Headless channel supports standard channel features: product publishing and scheduled product publishing; order Channel column shows the storefront name. -- [Manage the Headless channel](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/manage-headless-channels)

### Inferences
- Architecture fit: one Headless storefront per artist site + one for the label store = 11 of 100. Each site's token only "sees" products published to that storefront's publication, which gives per-artist catalog isolation without tagging hacks, and per-artist sales reporting via the order channel name.
- Because permissions are shared channel-wide, the scope set must be the union of what any site needs; a single site cannot be given narrower scopes.
- In Next.js on Vercel: keep the private token in a server-only env var, call Shopify from Server Components / Route Handlers / Server Actions, and forward the visitor IP (from `x-forwarded-for` / Vercel's `x-real-ip`) as `Shopify-Storefront-Buyer-IP` on buyer-driven requests (cart mutations, uncached reads). Omit it for build-time/ISR background fetches, as the docs allow.
- Private-token + cached server rendering means most page views never hit Shopify at all, which is the main protection during drops.

### Gaps
- No official statement was found that storefront/token limits vary by plan; docs state a flat 100.
- Whether the public token is strictly necessary at all (given tokenless access and server-side private token) is a design choice; docs do not say one must be used.
- Not verified: whether a product must also be "Active" and have inventory at a location assigned to the channel/market to appear; standard publishing rules presumably apply.

---

## 4. Storefront API unauthenticated access scopes and what each use case needs

### Takeaway
There are 13 `unauthenticated_*` scopes. A basic merch store needs product listings, product inventory (if showing stock), tags, selling plans (for preorders/subscriptions), metaobjects, content, and read/write checkouts for the cart; customer scopes only if using legacy Storefront customer mutations (not recommended).

### Cited Findings
Complete list of unauthenticated scopes (names exact; descriptions paraphrased) -- [Access scopes](https://shopify.dev/docs/api/usage/access-scopes) [FETCHED]:

| Scope | Grants |
|---|---|
| `unauthenticated_read_checkouts` | Read cart |
| `unauthenticated_write_checkouts` | Modify cart |
| `unauthenticated_read_content` | Storefront content: articles, blogs, comments |
| `unauthenticated_read_customer_tags` | Tags on customers |
| `unauthenticated_read_customers` | Read customer objects |
| `unauthenticated_write_customers` | Write customer objects |
| `unauthenticated_read_metaobjects` | Metaobjects, their fields, SEO data |
| `unauthenticated_read_product_inventory` | Available quantity on variants, total available on products |
| `unauthenticated_read_product_listings` | Products and collections |
| `unauthenticated_read_product_pickup_locations` | Locations and store availability |
| `unauthenticated_read_product_tags` | Tags on products |
| `unauthenticated_read_selling_plans` | Selling plan content on products |
| `unauthenticated_read_shop_pay_installments_pricing` | Shop Pay Installments pricing on shop and variants |

Customer Account API scopes (for reference) -- [Access scopes](https://shopify.dev/docs/api/usage/access-scopes) [FETCHED]: `customer_read_customers` / `customer_write_customers`, `customer_read_orders` / `customer_write_orders`, `customer_read_draft_orders`, `customer_read_markets`, `customer_read_metaobjects`, `customer_read_companies` / `customer_write_companies`, `customer_read_locations` / `customer_write_locations`, `customer_read_store_credit_accounts`, `customer_read_store_credit_account_transactions`, `customer_read_own_subscription_contracts` / `customer_write_own_subscription_contracts`, `customer_write_subscription_contracts` (only for Hydrogen and Headless storefronts).

- [FETCHED] Token-required data (not available tokenless): product tags, metaobjects and metafields, menus, customers. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)

### Inferences
Mapping of use case to scope (derived from the scope descriptions above):

| Use case | Scope(s) |
|---|---|
| Product listing, PDP, collections | `unauthenticated_read_product_listings` |
| Filter/badge by product tags | `unauthenticated_read_product_tags` |
| Cart (create, lines, discount codes, attributes) and `checkoutUrl` | `unauthenticated_read_checkouts`, `unauthenticated_write_checkouts` |
| Checkout | No separate scope; checkout is Shopify-hosted and reached via `checkoutUrl` from the cart |
| Preorders / subscriptions (selling plans) | `unauthenticated_read_selling_plans` |
| Metaobjects (artist bios, lookbooks, size charts) | `unauthenticated_read_metaobjects` |
| "Only 3 left" / sold-out display (`quantityAvailable`, `totalInventory`) | `unauthenticated_read_product_inventory` |
| Pages / blogs / articles | `unauthenticated_read_content` |
| Legacy Storefront customer login (avoid) | `unauthenticated_read_customers`, `unauthenticated_write_customers`, `unauthenticated_read_customer_tags` |
| New customer accounts | Customer Account API scopes, not unauthenticated scopes |
| Store pickup | `unauthenticated_read_product_pickup_locations` |
| Shop Pay Installments messaging | `unauthenticated_read_shop_pay_installments_pricing` |

- Recommended request to the label for a merch store without login: enable product listings, product inventory, product tags, selling plans, metaobjects, content, read + write checkouts. Leave customer scopes off.

### Gaps
- The exact labels of the permission checkboxes shown in the Headless channel UI were not captured (the manage page did not list them); they should correspond to the scope names above.
- Which scope gates product/variant metafields and menus is not explicit in the scopes table; docs only say these need a token. Metafields additionally need Storefront access enabled on the metafield definition (not verified in this pass).

---

## 5. Rate limits and behavior under merch-drop traffic

### Takeaway
Storefront API buyer traffic has no fixed rate limit; bots are limited, checkout creation is throttled per minute, and suspicious requests get HTTP 430. Admin GraphQL uses a leaky bucket of cost points that scales by plan (100/200/1,000/2,000 points per second), with a 1,000-point single-query cap. For drops: cache catalog reads, keep cart mutations per-buyer with the buyer IP header, and retry `Throttled` with backoff.

### Cited Findings
- [FETCHED] "Buyer traffic has no fixed requests-per-minute limit." Automated traffic and bots are limited, most strictly when unsigned; bot operators can sign with Web Bot Auth for higher limits. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)
- [FETCHED] Checkout creation is throttled per minute and returns a `200 Throttled` error; clients should retry, e.g. exponential backoff. Requests that look malicious receive `430 Shopify Security Rejection`. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)
- [FETCHED] Storefront GraphQL error codes: `THROTTLED`, `ACCESS_DENIED`, `SHOP_INACTIVE`, `INTERNAL_SERVER_ERROR`; HTTP 400, 402 (shop frozen), 403, 404, 423 (shop unavailable), 5xx. Mutations return `userErrors`; check success before retrying. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)
- [FETCHED] `Shopify-Storefront-Buyer-IP` is used for bot protection and traffic management on buyer-driven server-side requests. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)
- [FETCHED] Limits overview: Storefront API "Buyer traffic isn't rate-limited at all"; limits are bot/crawler limits plus a checkout throttle. Customer Account API: cost points per store and customer plus 3,000 requests per minute per customer. Recommended backoff is one second. Any array argument max 250 items. Pagination caps at 25,000 objects. Stores with 500,000+ variants limited to 10,000 new variants/day (not Plus). -- [Shopify API limits](https://shopify.dev/docs/api/usage/limits)
- [SNIPPET] GraphQL Admin API restore rate by plan: Standard 100 points/second, Advanced 200, Plus 1,000, Enterprise (Commerce Components) 2,000. Bucket is per app per store. -- [GraphQL Admin API rate limits](https://shopify.dev/docs/apps/build/apis/graphql-admin/rate-limits)
- [FETCHED] Single Admin query max cost 1,000; sample response shows `maximumAvailable` 2000.0 and `restoreRate` 100.0; bulk operations recommended for large reads. -- [GraphQL Admin API reference](https://shopify.dev/docs/api/admin-graphql/latest)
- [SNIPPET] Historical: 2023 changelog removed fixed rate limits on the Storefront API; a separate changelog introduced the checkout throttle. -- [Remove rate limits on the Storefront API](https://shopify.dev/changelog/remove-rate-limits-on-the-storefront-api); [Storefront API checkout throttle](https://shopify.dev/changelog/storefront-api-checkout-throttle)

### Inferences
- Drop-day playbook: (a) serve product/collection pages from the Next.js cache so traffic spikes do not translate into Shopify calls; (b) do cart mutations server-side with the private token and always pass the real buyer IP so Shopify's bot protection attributes traffic per shopper rather than to Vercel's egress IPs; (c) treat HTTP 200 with a `THROTTLED` error as retryable with exponential backoff and jitter, and show a "hold tight" UI rather than failing; (d) never retry blindly on mutations without checking `userErrors`; (e) do not poll inventory from the client -- revalidate via webhook; (f) the actual checkout queue/throttling is handled by Shopify-hosted checkout once the buyer follows `checkoutUrl`.
- If server-side requests omit the buyer IP, all shoppers appear to come from a small set of server IPs, which is the likeliest way to trip bot protection (430) during a spike. This is an inference from the header's stated purpose.
- All 11 sites share one store, so a drop on one artist site shares the store-level checkout throttle with every other site.

### Gaps
- The exact per-minute checkout-creation throttle number is not published in what I read.
- No official numeric thresholds for bot limits or for what triggers 430.
- Per-plan GraphQL Admin numbers came from a search summary of the official page, not a direct read; older sources list 50/100/500, which appear outdated.
- Whether Shopify recommends a pre-drop heads-up (e.g. via Plus support / launch team) was not researched.

---

## 6. Cart API and checkout; checkout domains; branding; Plus-only features

### Takeaway
Build the cart with Storefront Cart API mutations and redirect to `cart.checkoutUrl`; checkout is always Shopify-hosted. Shopify's documented pattern is to connect a subdomain (e.g. `checkout.example.com`) to Shopify and make it the Online Store primary domain while the storefront domain points to the third-party host. A store has one primary domain, so 11 artist domains cannot each have a branded checkout domain from one store per the documented pattern. Checkout styling via API and checkout UI extensions on information/shipping/payment steps are Plus-only.

### Cited Findings

**Cart API**
- [FETCHED] Mutations documented on the cart guide: `cartCreate`, `cartLinesUpdate`, `cartMetafieldsSet`, `cartBuyerIdentityUpdate`, `cartDeliveryAddressesAdd`, `cartDeliveryAddressesUpdate`, `cartDeliveryAddressesRemove`, `cartDeliveryAddressesReplace`; query `cart(id:)`. -- [Manage a cart](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage)
- [FETCHED] Cart fields: `id`, `createdAt`, `updatedAt`, `lines`, `attributes` (`key`, `value`), `cost` (`totalAmount`, `subtotalAmount` with `amount`, `currencyCode`), `buyerIdentity`, `checkoutUrl`. `cartCreate` input: `lines` (`quantity`, `merchandiseId`), `buyerIdentity`, `attributes`. Line fields: `id`, `quantity`, `merchandise`, `attributes`. -- [Manage a cart](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage)
- [FETCHED] `buyerIdentity`: `email`, `phone`, `countryCode`, `customer { id }`, `preferences { delivery { deliveryMethod, pickupHandle } }`; input also accepts `customerAccessToken`. -- [Manage a cart](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage)
- [FETCHED] Cart ID has the form `<token>?key=<secret>`; always send the full ID. Without the key, reads strip private buyer details and mutations fail with "cart does not exist". The secret must never be exposed. -- [Manage a cart](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage)
- [FETCHED] `checkoutUrl` "should be requested when the buyer is ready to navigate to checkout" and can be re-requested if stale; sample URL uses the store's domain with a `/cart/c/` path. -- [Manage a cart](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage)
- [FETCHED] Cart object: `checkoutUrl` "The URL of the checkout for the cart"; `discountCodes` "The case-insensitive discount codes that the customer added at checkout"; `attributes`; `note`. -- [cart query reference](https://shopify.dev/docs/api/storefront/latest/queries/cart)
- [SNIPPET] Migration guide: delivery addresses handled by `cartBuyerIdentityUpdate` and `cartDeliveryAddressesAdd` as of 2025-01; gift cards on cart supported as of 2024-07. -- [Migrate to the Storefront Cart API](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/migrate-to-cart-api)
- [FETCHED] `@inContext(visitorConsent: ...)` (2025-10+) encodes consent into the checkout URL. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)

**Checkout domain**
- [FETCHED] Shopify's go-live guide: add a subdomain (e.g. `checkout.example.com`); if DNS is third-party, add a `CNAME` named `checkout` pointing to `shops.myshopify.com` then "Connect existing domain"; set the subdomain's Target to "Online Store" and its domain type to "Primary". For non-Oxygen runtimes, skip the root-domain step and follow the host's docs. DNS can take up to 48 hours. -- [Take your storefront live](https://shopify.dev/docs/storefronts/hydrogen/deploy/go-live)
- [FETCHED] Same guide: turn off Online Store private mode; install the Hydrogen redirect theme with the storefront hostname (plus optional custom redirect rules) so online-store URLs redirect to the headless site; Meta and Google product feeds still use online store URLs and need rewriting. -- [Take your storefront live](https://shopify.dev/docs/storefronts/hydrogen/deploy/go-live)
- [COMMUNITY] Reports that checkout launched from a Headless storefront still showed `myshopify.com` even with a custom primary domain; that the domain used in the Storefront API request host determines the `checkoutUrl` domain; and that after making a checkout subdomain primary, Shopify-generated links (discount links, product links, sitemap) pointed at the subdomain. Not confirmed by official docs. -- [Community: checkout on primary domain](https://community.shopify.com/t/headless-store-checkout-on-primary-domain/265100); [Elevar guide](https://dev.getelevar.com/guides/api/headless/checkout-url); [Community: same-domain checkout](https://community.shopify.com/t/checkout-on-the-same-domain-as-the-headless-store/287424)
- [COMMUNITY] Post-checkout "Continue shopping" / return links pointing at the wrong domain is a recurring headless complaint. -- [Community thread](https://community.shopify.dev/t/headless-shopify-continue-shopping-button-redirects-to-wrong-domain-after-checkout/18950)

**Branding and plan-gated features**
- [SNIPPET] Checkout styling customizations (Checkout Branding API) "are available only to Shopify Plus merchants"; access requires the shop to be on a Plus plan or a Development store plan. `checkoutBrandingUpsert` is deprecated in favor of `checkoutAndAccountsConfigurationUpdate`. Styles apply across checkout, checkout queue, checkout UI extensions, and customer account pages. -- [Checkout styling](https://shopify.dev/docs/apps/build/checkout/styling); [checkoutBrandingUpsert](https://shopify.dev/docs/api/admin-graphql/latest/mutations/checkoutBrandingUpsert)
- [SNIPPET] Checkout UI extensions for the information, shipping, and payment steps are available only to stores on a Shopify Plus plan. -- [Checkout UI extensions](https://shopify.dev/docs/api/checkout-ui-extensions/latest)
- [COMMUNITY] Third-party (Vercel guide) states Thank you / Order status extensions are available on Basic and above, and that Shopify Functions in custom apps are Plus-only while App Store apps with Functions run on any plan. Not confirmed on shopify.dev in this pass. -- [Vercel: Shopify checkout extensibility](https://vercel.com/i/shopify-checkout-extensibility)

### Inferences
- With a single store, the realistic checkout-domain choice is one label-level subdomain (e.g. `checkout.labeldomain.com` or `shop.labeldomain.com`) set as the store's primary domain, used by all 11 sites. Per-artist checkout domains would require either unverified host-based behavior or separate stores (Plus expansion stores) -- neither confirmed here. Test before promising per-artist checkout URLs.
- Checkout look-and-feel is store-wide: one logo/colors for all artists unless the store is Plus and uses checkout profiles / branding API; even then, per-storefront branding of checkout was not verified.
- Use cart `attributes` (e.g. `artist_site: hunter-flynn`) and/or line `attributes` to tag which site originated an order, in addition to the automatic per-storefront channel attribution.
- Apply discount codes with `cartDiscountCodesUpdate` and add lines with `cartLinesAdd` / `cartLinesRemove`, notes with `cartNoteUpdate`, attributes with `cartAttributesUpdate` (standard Cart API mutation names; these were not on the specific guide page fetched, so confirm against the Storefront API reference).
- Store the cart ID (including `?key=`) in an httpOnly cookie, not localStorage, given the docs' secrecy warning.
- Changing the Online Store primary domain affects any existing Liquid storefront the label runs on that store; this needs the label's sign-off before any DNS/primary-domain change.

### Gaps
- No official doc found on: multiple checkout domains for one store, which domain `checkoutUrl` uses when the store has several connected domains, or per-Headless-storefront domain targeting. The Hydrogen go-live guide lets a domain's Target be a Hydrogen storefront, but an equivalent for Headless-channel storefronts was not found.
- Cart permalink documentation (`/cart/{variant_id}:{quantity}` with discount/attribute params) could not be located at a current shopify.dev URL (the guessed URL returned 404); not verified.
- Cart line limits and cart expiry were not found on the pages read.
- Domain count limits per plan (commonly cited as 20, or 1,000 on Plus) not confirmed.
- Plan availability for Thank you / Order status UI extensions, Shopify Functions in custom apps, B2B, and expansion stores was not confirmed from official pages.
- How post-purchase "return to store" links are set per storefront in headless was not confirmed officially.

---

## 7. Hydrogen, Hydrogen React, Storefront API client, codegen, Next.js support, Vercel templates

### Takeaway
This changed materially in 2026: Hydrogen was rebuilt with Vercel as a framework-agnostic library (developer preview 2026-06-17, GA 2026-10-14 as Hydrogen 2026-10) with Next.js bindings at `@shopify/hydrogen/react`. Vercel's old `vercel/commerce` template is archived and replaced by `vercel/shop` (Next.js 16 + Hydrogen). `@shopify/hydrogen-react` is now described as the React layer of "legacy Hydrogen (2026-04 and earlier)". `@shopify/storefront-api-client` remains Shopify's lightweight client for non-Hydrogen stacks.

### Cited Findings
- [FETCHED] Hydrogen 2026-10 GA on 2026-10-14: "a framework-agnostic JavaScript library to add Shopify commerce to your existing stack"; starters for React Router and Next.js. Main package `@shopify/hydrogen`; setup `npx @shopify/hydrogen@latest setup`; React bindings `@shopify/hydrogen/react` (e.g. `createCartComponents` returning `CartProvider` and `useCart`). Features: race-safe cart, variant selection, collection filters, predictive search, Markets pricing, consent-aware analytics, Shop Pay, customer login. Oxygen not required; host anywhere. Existing Hydrogen storefronts keep working; a migration skill exists. Includes 20 coding-agent skills; `npx @shopify/hydrogen skills sync` after upgrades. -- [Hydrogen 2026-10 is now available](https://shopify.dev/changelog/hydrogen-2026-10-is-now-available)
- [SNIPPET] Developer preview launched 2026-06-17, rebuilt with Vercel to be framework- and runtime-agnostic; core depends only on fetch and web platform APIs. Hydrogen 2026-04 and earlier are published under the same package name, so `^2026.4.0` can resolve to 2026-10; use `~2026.4.0` to stay on the old line. -- [Hydrogen docs](https://shopify.dev/docs/storefronts/hydrogen); [Vercel blog](https://vercel.com/blog/vercel-and-shopify-are-rebuilding-hydrogen); [Hydrogen developer preview](https://hydrogen.shopify.dev/update/hydrogen-developer-preview)
- [FETCHED] Hydrogen React (`@shopify/hydrogen-react`): "the React layer of legacy Hydrogen (versions 2026-04 and earlier)", usable in other React frameworks; versions track Storefront API versions (`2026-04` -> `2026.4.x`). `createStorefrontClient({ storeDomain, publicStorefrontToken })`; server code uses `client.getStorefrontApiUrl()` and `client.getPrivateTokenHeaders()`. Components/hooks/utilities include `ShopPayButton`, `useMoney`, `flattenConnection`, `MediaFile`. For Hydrogen 2026-10+, React bindings live at `@shopify/hydrogen/react`. -- [Hydrogen React reference](https://shopify.dev/docs/api/hydrogen-react)
- [FETCHED] `@shopify/storefront-api-client` is listed as the "lightweight JavaScript client ... recommended for custom storefronts without Hydrogen". Also listed: `@shopify/shopify-api` (Node, Admin + Storefront). -- [Storefront API reference](https://shopify.dev/docs/api/storefront)
- [FETCHED] `vercel/commerce` is archived/read-only; README says the template is deprecated and development moved to `vercel/shop`. It was a Next.js App Router template using RSC, Server Actions, Suspense, `useOptimistic`, with Shopify code in `lib/shopify`. -- [vercel/commerce](https://github.com/vercel/commerce)
- [FETCHED] `vercel/shop`: "production-ready Shopify storefront on Next.js"; MIT; Next.js 16 App Router, React 19, React Compiler, Tailwind CSS 4, shadcn/ui. "Shopify owns commerce through the framework-agnostic Hydrogen SDK". Storefront API with typed GraphQL; Customer Account API opt-in (`auth.isEnabled` in `lib/config/index.ts`); partial prerendering with "tagged caches invalidated by Shopify webhooks"; Hydrogen cart handlers for an optimistic cart. Env vars: `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN`, `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN`, `NEXT_PUBLIC_SHOPIFY_SHOP_ID`. Setup: Shopify admin > Settings > Apps and sales channels > Headless > create a storefront token and enable required Storefront API permissions. -- [vercel/shop](https://github.com/vercel/shop)

### Inferences
- For new Next.js 16 builds in December 2026 there are two sanctioned routes: (1) adopt Hydrogen 2026-10 via `@shopify/hydrogen` + `@shopify/hydrogen/react` (reference implementation: `vercel/shop`), or (2) a thin hand-rolled layer using `fetch` or `@shopify/storefront-api-client` with your own cart Server Actions (the pattern the archived `vercel/commerce` used). Route 2 is lower-dependency and adequate for a simple merch grid + cart; route 1 buys Shopify-maintained cart, analytics, and consent plumbing.
- Avoid starting new work on `@shopify/hydrogen-react`, since Shopify now labels it legacy. If it is used, pin with `~`.
- `vercel/shop` uses `NEXT_PUBLIC_` env vars, i.e. the public token; an agency wanting private-token server-side calls with buyer IP needs to adapt that.
- Since 11 sites share one store, a shared internal package (Shopify client, GraphQL fragments, cart actions, webhook handler) parameterized by per-site token/env is the natural structure.

### Gaps
- GraphQL codegen specifics (`@shopify/hydrogen-codegen`, `@shopify/api-codegen-preset`, `storefront.schema.json`) were not verified in this pass; `vercel/shop` says "typed GraphQL" without detail.
- Which Hydrogen React components are client-only vs RSC-safe was not documented on the pages read.
- Support/EOL timeline for `@shopify/hydrogen-react` and legacy Hydrogen not stated.
- Maturity of Hydrogen 2026-10 on Next.js is under two months post-GA at research time; no independent production reports reviewed.
- The webhook topics and handler `vercel/shop` uses were not inspected in the repo source.

---

## 8. Webhooks for cache revalidation; HMAC; Next.js 16 caching

### Takeaway
Subscribe to product/collection/inventory topics, verify `X-Shopify-Hmac-SHA256` over the raw body with the app's client secret, respond 200 within 5 seconds, dedupe on `X-Shopify-Webhook-Id`, and call `revalidateTag(tag, 'max')` (or `{ expire: 0 }` for immediate expiry) from a Route Handler. In Next.js 16 the single-argument `revalidateTag(tag)` is deprecated and tags are attached with `cacheTag()` inside `'use cache'` functions or `fetch(..., { next: { tags } })`.

### Cited Findings

**Shopify webhooks**
- [FETCHED] HTTPS deliveries carry `X-Shopify-Hmac-SHA256`: base64-encoded HMAC-SHA256 of the raw request body keyed with the app's client secret. "Always verify HMAC before trusting payload contents." Read the raw body before body-parser middleware. After rotating the client secret, it can take up to an hour for the digest to use the new secret. -- [HTTPS webhook delivery](https://shopify.dev/docs/apps/build/webhooks/subscribe/https)
- [FETCHED] Dedupe with `X-Shopify-Webhook-Id`; multiple subscriptions to the same topic share `X-Shopify-Event-Id` but have different webhook IDs. -- [HTTPS webhook delivery](https://shopify.dev/docs/apps/build/webhooks/subscribe/https)
- [FETCHED] Return `200 OK` quickly; any non-200 including 3XX is a failure. One-second connection timeout, five-second total timeout. Retries: 8 times over the next 4 hours; after 8 consecutive failures, Admin-API-created subscriptions are automatically deleted; warning emails go to the app's emergency developer email. -- [HTTPS webhook delivery](https://shopify.dev/docs/apps/build/webhooks/subscribe/https)
- [FETCHED] Delivery methods: HTTPS, Google Cloud Pub/Sub, Amazon EventBridge (HMAC verification only applies to HTTPS). -- [HTTPS webhook delivery](https://shopify.dev/docs/apps/build/webhooks/subscribe/https)
- [FETCHED] Webhooks include `X-Shopify-Api-Version`. -- [API versioning](https://shopify.dev/docs/api/usage/versioning)

**Next.js 16 caching (docs last updated 2026-11-16)**
- [FETCHED] Signature: `revalidateTag(tag: string, profile: string | { expire?: number }): void`. Callable in Server Functions and Route Handlers; not in Client Components or Proxy. `profile="max"` (recommended) = stale-while-revalidate with a one-year window. `{ expire: 0 }` = next request is a blocking cache miss. "The single-argument form `revalidateTag(tag)` is deprecated." -- [revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)
- [FETCHED] "A revalidation is triggered by a request, not by the `revalidateTag` call, so pages using the tag revalidate as they are visited rather than all at once." -- [revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)
- [FETCHED] For webhooks: "When the invalidation comes from outside a Server Action, for example a webhook or another service calling a Route Handler, `updateTag` is not available. Pass `{ expire: 0 }` to expire the data immediately". -- [revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)
- [FETCHED] Tagging: `fetch(url, { next: { tags: ['posts'] } })` or `cacheTag('posts')` inside a function with the `'use cache'` directive (`import { cacheTag } from 'next/cache'`). Tags are case-sensitive, max 256 characters. Route Handler invalidation does not refresh an already-open page's client cache. -- [revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)
- [FETCHED] `vercel/shop` uses partial prerendering with "tagged caches invalidated by Shopify webhooks". -- [vercel/shop](https://github.com/vercel/shop)

### Inferences
- Suggested topics for a merch store (standard Shopify topic names; not individually verified in this pass): `products/create`, `products/update`, `products/delete`, `collections/create`, `collections/update`, `collections/delete`, `inventory_levels/update`. Map to tags like `products`, `product:{handle}`, `collections`, `collection:{handle}`.
- Policy choice per tag: use `'max'` (SWR) for descriptive product data; use `{ expire: 0 }` for sold-out/inventory and price changes during drops, where serving stale "in stock" is worse than one blocking render.
- In an App Router Route Handler, read `await request.text()` for the raw body, compute HMAC with Node `crypto`, compare with `timingSafeEqual`, then parse JSON. Return 200 immediately; revalidateTag is cheap so no queue is needed.
- Webhook subscriptions require an app (Dev Dashboard app + Admin API, or app config) -- the Headless channel itself only issues Storefront/Customer Account credentials. So cache revalidation is the main reason the agency needs the Admin-side app from the label. The HMAC secret is that app's client secret.
- With 11 sites on one store: use one webhook receiver that fans out (calls each site's revalidate endpoint with a shared secret), or register up to one subscription per site per topic. A single fan-out receiver is simpler to keep under the 5-second limit if fan-out is done asynchronously (e.g. `after()` / queue).
- Because an Admin-API-created subscription is auto-deleted after 8 consecutive failures, add a health check that re-lists subscriptions and a time-based `cacheLife` fallback so stale data self-heals.
- `inventory_levels/update` payloads identify inventory item and location rather than product handle; mapping to a product tag may need a lookup or a coarse `products` tag (inference from general knowledge of the payload; verify).

### Gaps
- Did not verify the current list of webhook topic names, required Admin scopes per topic (e.g. `read_products`, `read_inventory`), or whether webhooks created in admin "Settings > Notifications > Webhooks" are still available and how they are signed.
- `'use cache'`, `cacheLife`, `cacheComponents` config flag, and `updateTag` pages were not read directly; only referenced through the `revalidateTag` page.
- Other webhook headers (`X-Shopify-Topic`, `X-Shopify-Shop-Domain`, `X-Shopify-Triggered-At`) not confirmed on the page read.
- Whether webhook filters / `include_fields` (payload trimming) are current was not checked.

---

## 9. Customer accounts

### Takeaway
A simple merch store does not need customer login: guest checkout via `checkoutUrl` works, and order-status/account pages are Shopify-hosted under new customer accounts. If login is wanted in the headless site, the only forward-looking option is the Customer Account API (OAuth 2.0 authorization code, PKCE for public clients), configured in the Headless channel; legacy accounts and Storefront customer mutations are deprecated as of 2026-02-26.

### Cited Findings
- [FETCHED] Legacy customer accounts deprecated 2026-02-26; no longer available to new stores or stores not already using them; sunset date to be announced "later in 2026". Custom storefronts should use the Customer Account API for customer-scoped data and authenticated customer actions. -- [Legacy customer accounts are deprecated](https://shopify.dev/changelog/legacy-customer-accounts-are-deprecated)
- [SNIPPET] 2026-07-30 changelog: themes no longer required to include legacy customer account templates; `shopify-account` web component handles sign-in on storefront. Customer Account API 2026-10 removes `Customer.lastIncompleteCheckout`. -- [Theme store requirement changelog](https://shopify.dev/changelog/the-shopify-account-component-for-customer-accounts-is-now-a-theme-store-requirement); [Customer Account API changelog](https://shopify.dev/changelog/customer-account-api-last-incomplete-checkout-and-checkout-types-removed)
- [FETCHED] Customer Account API prerequisites: "Apps and channels" permission; Headless or Hydrogen sales channel installed; customer accounts enabled under Settings > Customer accounts. Client types: Public (SPAs, mobile, Hydrogen; PKCE required with `code_challenge` / `code_challenge_method` e.g. S256) and Confidential (server-side session; sends `client_id` and `client_secret` in the Authorization header). Authorization request params: `scope`, `client_id`, `response_type=code`, `redirect_uri`, `state`; optional `locale`, `region_country`. Token request: `grant_type=authorization_code`, `client_id`, `code`, `redirect_uri`. Authorization/Token/Logout endpoints are shown under "Application endpoints" in the admin. -- [Customer Account API getting started](https://shopify.dev/docs/storefronts/headless/building-with-the-customer-account-api/getting-started)
- [FETCHED] Callback URIs must be HTTPS: "Shopify doesn't support the use of `localhost` or any `http` based URL due to security concerns"; use a tunnel (e.g. ngrok) in development. Credential rotation: generate new, update apps, revoke old (irreversible). -- [Customer Account API getting started](https://shopify.dev/docs/storefronts/headless/building-with-the-customer-account-api/getting-started)
- [FETCHED] Customer Account API rate limit: cost points per store and customer plus 3,000 requests/minute per customer. -- [Shopify API limits](https://shopify.dev/docs/api/usage/limits)
- [FETCHED] Customer Account API permissions are shared across all Headless storefronts. -- [Manage the Headless channel](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/manage-headless-channels)
- [FETCHED] `vercel/shop` ships customer accounts disabled by default (opt-in). -- [vercel/shop](https://github.com/vercel/shop)

### Inferences
- Recommend skipping in-site login for v1 of the artist stores: guests check out on Shopify, and returning customers use Shopify-hosted new customer accounts (passwordless) linked from the site header if desired.
- If login is added later: Next.js on Vercel can act as a Confidential client (tokens in an encrypted httpOnly session cookie); each site's callback URL must be registered, and local dev needs an HTTPS tunnel.
- Customer accounts are store-wide: a fan who buys on two artist sites has one customer record/login at the label's store, and Shopify-hosted account pages carry the store's (label's) branding.

### Gaps
- OAuth scope strings (e.g. `openid email customer-account-api:full`), discovery URLs, token lifetimes, and the Customer Account API endpoint URL were not present on the page read; verify in the Customer Account API reference.
- Whether callback URIs / client credentials are per Headless storefront or shared was not confirmed.
- No official final-sunset date for legacy accounts found as of 2026-12-03.
- Multipass status with new customer accounts not researched.

---

## 10. Shopify's published best practices and requirements for headless storefronts

### Takeaway
Shopify's official guidance, as far as located, is spread across the Storefront API reference, Headless channel guides, and the Hydrogen go-live guide rather than one checklist: use private tokens server-side with the buyer IP header, version-pin, use the Cart API and Shopify Checkout, verify webhook HMACs, put checkout on a connected subdomain, redirect the Online Store to the headless site, and prefer the Customer Account API.

### Cited Findings
- [FETCHED] Treat private tokens as secrets, never use client-side, request only needed scopes; include `Shopify-Storefront-Buyer-IP` on buyer-driven server requests; specify API version in the URL. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)
- [FETCHED] Bots/agents should identify via Web Bot Auth; unsigned automated traffic gets the strictest limits. -- [Storefront API reference](https://shopify.dev/docs/api/storefront); [Changelog](https://shopify.dev/changelog/posts/bots-and-agents-should-identify-themselves-via-web-bot-auth)
- [FETCHED] Handle `Throttled` with retries/backoff; check `userErrors` before retrying mutations because some failures happen after changes are saved. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)
- [FETCHED] Request `checkoutUrl` only when the buyer is ready to check out; keep the cart ID secret key private. -- [Manage a cart](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage)
- [FETCHED] Go-live: checkout subdomain connected to Shopify and set Primary with Target Online Store; Online Store made public; redirect theme sends online-store URLs to the headless hostname; fix Meta/Google product feed URLs; run the production checklist. -- [Take your storefront live](https://shopify.dev/docs/storefronts/hydrogen/deploy/go-live)
- [FETCHED] Webhooks: verify HMAC, respond within 5s, idempotent processing, Keep-Alive, queue for bursts. -- [HTTPS webhook delivery](https://shopify.dev/docs/apps/build/webhooks/subscribe/https)
- [FETCHED] Use Customer Account API rather than Storefront customer mutations. -- [Legacy customer accounts are deprecated](https://shopify.dev/changelog/legacy-customer-accounts-are-deprecated)
- [FETCHED] Headless stacks may use any language/framework/hosting; Hydrogen is optional; Storefront Web Components and `mock.shop` are available. -- [Bring your own stack](https://shopify.dev/docs/storefronts/headless/bring-your-own-stack)
- [FETCHED] Passing visitor consent to checkout via `@inContext(visitorConsent:)` from 2025-10. -- [Storefront API reference](https://shopify.dev/docs/api/storefront)

### Inferences
- Consolidated "what to ask the label for" list:
  1. Store `*.myshopify.com` domain and Shopify plan (Plus or not -- determines checkout branding/UI extension options and Admin rate limits).
  2. Headless channel installed; 11 storefronts created and named; shared Storefront API permissions set per section 4.
  3. Per storefront: public token + private token, delivered through a secrets channel; products/collections published to each storefront's publication.
  4. A Dev Dashboard app in the label's organization, installed on the store, with minimal Admin scopes (likely `read_products`, `read_inventory`, `read_publications`/`write_publications` if automating publishing) and its `client_id`/`client_secret` -- for webhooks and ops automation.
  5. A decision and DNS access for the checkout subdomain / primary domain, and confirmation of what currently runs on the Online Store channel.
  6. Staff or collaborator access with "Apps and channels" permission if the agency is to self-serve steps 2-3.
  7. Customer accounts setting (new customer accounts) and whether in-site login is required.
  8. Emergency developer contact email on the app pointing at a monitored agency inbox (webhook-failure and deprecation notices go there).
- Analytics/consent continuity across the storefront-to-checkout hop (Shopify cookies, `visitorConsent`, shared root domain) deserves its own design pass, particularly given this project already implements GPC/consent handling.

### Gaps
- A single official "headless storefront requirements / production checklist" page was referenced (the go-live guide mentions a production checklist) but not read.
- Official guidance on Shopify analytics cookies (`_shopify_y`, `_shopify_s`) and the requirement to share a root domain between storefront and checkout was not located in this pass.
- Admin scope names in item 4 are from general knowledge and should be confirmed against the access scopes page.
