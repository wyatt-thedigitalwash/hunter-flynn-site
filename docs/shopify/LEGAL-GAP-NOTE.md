# Legal gap note for the label's counsel: hunterflynn.com store

From: The Digital Wash (web agency, not counsel). Date: December 3, 2026.

This lists where the site's published policies and the new store do not line up. It is not legal advice. We have changed no legal page text. Items marked **LAUNCH BLOCKER** need a decision before the store goes live. The same policy pages are used on the other label artist sites, so most items apply to each of them.

## What the store does

- hunterflynn.com shows two vinyl products read from the Shopify store named "Nashville Harbor Records" (`bigmachinerecords.myshopify.com`).
- The buyer builds a cart on hunterflynn.com, then selects Checkout and is sent to Shopify's hosted checkout on `bigmachinerecords.myshopify.com` (then Shop Pay).
- The cart and footer say "Sold by Nashville Harbor Records" and link to the store's own Terms of Service, Refund, Shipping and Privacy policies, live from Shopify.
- Beside the Checkout button: "By selecting Checkout, you agree to our Terms & Conditions and the seller's Terms of Service. Checkout is completed on Shopify."
- The site loads no Shopify analytics or pixels. It sets two first-party cookies when a buyer adds to cart: the cart id (not readable by scripts) and an item count.

## Launch blockers

| # | Gap | Where | Decision needed |
|---|---|---|---|
| 1 | **Seller's legal name is unconfirmed.** The site shows the Shopify shop name, "Nashville Harbor Records". The Terms name Borchetta Entertainment Group, LLC as operator; the Privacy Policy lists Nashville Harbor Records & Entertainment, LLC first; the footer credits Appalachian Soul Music, LLC under license to Nashville Harbor. | Cart, footer; `legal/terms` intro and section 16; `legal/privacy` intro | Which entity is the seller and merchant of record, and what name and contact details should the site show? |
| 2 | **"Webstore Terms and Conditions" do not exist on the site.** The Terms say "Purchases on Company's Sites are governed by Company's Webstore Terms and Conditions," with no link and no such document. | `legal/terms` intro | Are the Shopify store's Terms of Service that document? If so, should the sentence link to them? |
| 3 | **Worldwide shipping against US-only Terms.** The Shopify store ships to about 240 countries and prices in over 100 currencies. The Terms allow orders only from buyers domiciled in the United States who are 18 or older. | `legal/terms` section 9; Shopify shipping settings | Restrict the store to US shipping, or change the Terms. Shipping abroad also raises EU and UK product-safety, withdrawal-right, VAT and duty questions. |
| 4 | **The assent wording at Checkout is ours and unreviewed.** Recent Ninth Circuit decisions turn on whether the notice sits beside the button and names it. | Cart drawer and `/cart` | Approve or rewrite the line. Say whether a checkbox is wanted. Shopify's checkout itself shows policy links in its footer only. |
| 5 | **Preorder and ship dates.** The signed vinyl says "Pre-order now" in its description with no ship date anywhere. The FTC Mail Order Rule requires shipment within the stated time, or 30 days if none is stated, and a delay notice with a cancel option if that is missed. | Shopify product data | Confirm the ship date. The site will show it once the store supplies it. |
| 6 | **Privacy Policy says opt-out signals are ignored; the site honors Global Privacy Control.** The policy states no action is taken on "do not track" signals "or similar signals" and does not mention GPC. | `legal/privacy` "Do not track" paragraph | Update the policy to describe GPC handling. California regulators have penalized policies that are silent on it. |
| 7 | **Consent does not carry to checkout.** A visitor's cookie choice on hunterflynn.com is not passed to Shopify's checkout, which is on a different domain. In a local test Shopify's checkout domain set its own analytics and marketing cookies with no reference to the choice made on the site. A test from the live domain is pending. | Handoff to checkout | Decide whether this is acceptable given the store's own Shopify privacy settings, and confirm those settings cover US opt-out rights. |

## Other gaps

| # | Gap | Where |
|---|---|---|
| 8 | "We do not sell personal information" in the Terms conflicts with the Privacy Policy, which says advertising cookies may be a "sale". Neither uses the CPRA term "share". The footer link reads "Do Not Sell My Personal Information" and goes to a policy section, not an opt-out control. | `legal/terms` 18d; `legal/privacy` 10.2; footer |
| 9 | No policy names Shopify, Shop Pay, or the merch and fulfillment company as recipients of buyer data. | `legal/privacy` |
| 10 | Two privacy policies now apply to a buyer: the site's and the Shopify store's. They should not contradict each other. | Both |
| 11 | No shipping, returns or accessibility page on the site. The store's Shopify policies are linked; we have not reviewed their content. | Site |
| 12 | The Terms' arbitration clause (JAMS, Nashville, class waiver, one-year limit, no opt-out) is agreed through the entry splash. Whether it reaches store purchases depends on item 2 and item 4. | `legal/terms` section 17 |
| 13 | The Shopify store has an accessibility overlay widget. The FTC acted against an overlay vendor in 2025 over compliance claims, and stores with overlays are still sued. | Shopify store |
| 14 | State all-in pricing laws: the site shows the item price and says shipping and tax are calculated at checkout. If the store adds a handling fee, it must be in the listed price. We have asked the merch company. | Shopify checkout |
| 15 | Sales tax, and VAT or duties if shipping abroad, are the seller's. We assume Shopify Tax is configured; not verified. | Shopify |
| 16 | Shopify Collective (planned for artist-owned merch): the label store becomes seller of the artist's goods and its refund policy governs, though the artist's merch company ships. Returns handling needs a written agreement per artist. | Future |
| 17 | The email signup is now a Rivet widget whose consent wording lives in Rivet's dashboard. The Privacy Policy describes confirmed opt-in. Not part of the store, noted because it is live on the same page. | Footer |

## Who is responsible, as we understand it

- **Label (seller):** seller identity, store policies, tax, shipping promises, refunds, Shopify privacy settings, pixels on checkout.
- **Agency:** how the site displays price, ship date, seller, policy links and the assent line; accessibility of the site up to the handoff; honoring cookie choices on the site.
- **Shopify-hosted checkout:** configured by the label and its merch company. The agency cannot change it.
