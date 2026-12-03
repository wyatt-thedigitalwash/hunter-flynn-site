# Request for Big Machine's Shopify team and the merch company

From: The Digital Wash. Date: December 3, 2026.

We are building the merch stores on the artist websites. Each site reads products from your Shopify store and sends the buyer to Shopify checkout. Hunter Flynn is built and waiting on the items marked **Blocks launch**. The rest covers the other artist sites and the label site.

Store we were given: "Nashville Harbor Records" (`bigmachinerecords.myshopify.com`, shop ID 101174706487).

## 1. Blocks the Hunter Flynn launch

| # | What we need | Why |
|---|---|---|
| 1 | **Remove the store password.** | The Checkout button on hunterflynn.com currently lands on the store's password page. No one can buy until it is off. |
| 2 | **Legal name of the seller** for this store. | It is shown in the cart and footer. We show the shop name "Nashville Harbor Records" until you confirm. |
| 3 | **Ship date and a real preorder setting for "Roots Vinyl (Signed)".** | The product says "Pre-order now" only in its description. We show no preorder badge and no ship date until the store has a real source. See section 4. |
| 4 | **A barcode on "Roots Vinyl (Signed)".** | The standard vinyl has one (00843930156917). The signed one has none. |
| 5 | **Chart reporting:** are orders that come from a Headless storefront reported to Luminate the same way as orders from your main store? Which reporting app do you use? Does the missing barcode affect it? | The store sells vinyl, and the site must not break chart eligibility. |
| 6 | **Unpublish "Roots Vinyl (Signed)" from the Headless storefront** until it is meant to be on sale. | It should not be on hunterflynn.com yet. We are hiding it on our side for now, but the store still offers it to the storefront. |

## 2. Storefronts and tokens (all sites)

1. **One Headless storefront per site**, named for the site (for example "hunterflynn.com"). Each storefront has its own tokens, its own published products, and its own name on orders, so each artist site can only see its own products and you get sales by site.
2. For each storefront, send us the **private** Storefront token (we have only a public one for Hunter) and the public token, through a secure channel.
3. **Is the token we have for a Hunter-only storefront or a shared one?** It can read two products and two collections today, so we cannot tell from outside.
4. **Publishing:** publish each artist's products and that artist's collection to that artist's storefront only. Publish everything to the label site's storefront.
5. Storefront permissions we use: product listings, product inventory, product tags, checkouts (read and write), selling plans, metaobjects.

## 3. The app (for instant updates)

Please create one custom app in your Shopify organization's Dev Dashboard and install it on the store. An agency collaborator account cannot create it. We need its client ID and client secret, with read access to products, inventory and publications.

We use it only so a price or stock change shows on the sites at once. Until it exists, the sites refresh every five minutes.

## 4. Product data we read

| Need | Request |
|---|---|
| Ship date | A product metafield of type date, open to the Storefront API. Tell us its namespace and key. |
| Preorder | A product metafield of type true/false, open to the Storefront API, or tell us the setting you use. |
| Artist | One consistent tag per artist on every product. Hunter's products carry "Hunter Flynn" today. |
| Image descriptions | Alt text on product images. Both vinyl images have none; we fall back to the product title. |
| Handling fee | Does checkout add a handling fee or any other mandatory fee? If so it must be in the listed price. |

## 5. Checkout

1. Checkout runs on `bigmachinerecords.myshopify.com` and then Shop Pay (`shop.app`). **Is a branded checkout domain planned?**
2. The store is on Shopify Plus. Who controls checkout branding, and can it stay neutral across artists?
3. The store has an accessibility overlay widget on it. Please tell us which one and whether it loads on checkout.
4. Which tracking pixels and apps run on checkout (Meta, Google, TikTok, Klaviyo, others)? We need the list for the privacy disclosures.
5. In Shopify's privacy settings, is the "Your Privacy Choices" opt-out page turned on for US regions? Shopify only honors a visitor's Global Privacy Control signal at checkout where it is.

## 6. Which store holds which artist

1. **Is this "Nashville Harbor Records" store the one that will hold every artist's products, or do other artists sit in a different store?** The Aaron Lewis site already reads products from a different label store, `big-machine-label-group-store.myshopify.com`.
2. For each artist below, which label store holds their products, and what is the collection handle?
3. Which store does the Big Machine Records label site read from?

## 7. Shopify Collective, per artist

Plan: the label store is the **retailer** and the artist's own store is the **supplier**. The artist's products are imported into the label store and sold through the label store's checkout. The artist's merch company ships them. Each site then reads one store only.

Three Collective rules that shape the answers:

- **The label store's refund policy governs.** The label store is the seller of the artist's goods. The fan deals with the label store even though the artist's merch company shipped the item.
- **The supplier never receives the fan's email address.**
- **Both stores need Shopify Payments, in the same country and currency.** Digital products and gift cards cannot be imported.

Please fill in one row per artist. The store addresses are what the artist sites link to today.

| Artist | Artist's current store | Will their merch company act as supplier? | Cost price or margin | Who takes returns and bears refunds? | Shopify Payments, US, USD? |
|---|---|---|---|---|---|
| Hunter Flynn | none yet | | | | |
| Marfa | shop.marfabandofficial.com | | | | |
| Cole Goodwin | none found | | | | |
| The Jack Wharff Band | gma20w-t4.myshopify.com | | | | |
| Mackenzie Carpenter | mackcarpmerch.myshopify.com | | | | |
| Aaron Lewis | aaronlewismerch.myshopify.com | | | | |
| Caroline Jones | richardsandsouthern.com (not her own store) | | | | |
| The Band Perry | thebandperry.colortestmerch.com (may not be Shopify) | | | | |
| Greylan James | greylanjames.myshopify.com | | | | |
| Riley Green (if in scope) | shop.rileygreenmusic.com | | | | |

Also:

1. Is the label store using Shopify's Managed Markets? It cannot be used together with Collective.
2. For the Collective test (below) we need one artist store connected as supplier with one product imported.

## 8. The Collective test we need to run

We need to confirm that a product imported through Collective can be read by a Headless storefront. This decides how every two-store site works.

What we need from you:

1. Collective installed on the label store (retailer) and on one artist store (supplier), connected.
2. One physical product imported from the artist store, active, with stock.
3. That product published to the Hunter Flynn Headless storefront (or a test storefront) and added to a collection we can read. Tell us the product handle.
4. Permission to place one test order with a 100 percent discount code or Shopify's test payment mode, so we can see the order split, the supplier's fulfillment request, and the confirmation emails.
5. Someone on the supplier side to confirm what they received.

We will report: whether the product appears, whether its tags and images came across, whether it can be added to a cart with a label store product, and what the fan sees at checkout.
