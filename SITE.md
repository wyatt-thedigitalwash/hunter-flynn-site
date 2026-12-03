# Hunter Flynn – Site Memory

## Project
- Site: hunterflynn.com
- Stack: Next.js, TypeScript, Tailwind, App Router, src/ directory
- Deployed to Vercel

## Brand

### Colors
- Background: #000000
- Text: #FFFFFF
- No accent color. Black and white only.

### Typography
- Headlines: DIN Engschrift LT Pro Regular
- Body: Adobe Clean Regular (self-hosted from public/fonts/AdobeClean-Regular.otf)
- Adobe Fonts embed: https://use.typekit.net/vct8cdm.css
- "Roots" release fonts (label spec, Adobe Fonts kit https://use.typekit.net/nra2cor.css, loaded
  alongside the main kit): DIN Condensed VF Demi Bold for headlines, DIN Condensed VF Regular for
  sub-heads, DIN Condensed Light for body. Tailwind classes: font-din-cond (+ font-semibold for
  Demi Bold) and font-din-cond-light. Used only on Roots release elements: the splash and
  src/components/AlbumFeature.tsx
- "Roots" release palette (label spec): Dark Green #1A2016 (PMS 5535 C) background, Tan #F1E4CB
  (PMS 7506 C) copy. Tailwind: bg-roots-green / text-roots-tan. SPLASH ONLY. Client call: the
  Roots sections inside the site (AlbumFeature) stay on black with white type
- Headline font must always be used at minimum 30% larger than body copy per label spec
- All headlines uppercase
- No em dashes anywhere in copy

### Logos
- Nav: public/logos/HunterFlynn_LogoName_White.png
- Footer: public/logos/HunterFlynn_LogoName_White.png (the plain name logo, same as the nav)
- Logos must never have a white background behind them
- Logos must be scaled proportionally, never stretched

### Voice
- Direct, unpolished, real
- No marketing language, no "rising star" clichés
- Quotes from Hunter are used verbatim, never paraphrased
- "Appalachian Soul" is his self-described genre — use it exactly

## Pages
- / (Home)
- /about (About)
- /music (Music)
- /shows (Shows)
- /booking (Booking)
- /shop, /shop/[handle], /cart (Store)

## Nav
Home / Music / About / Shows / Shop / Booking, then a cart button
Logo links to /

## Store
- Pages: /shop (grid, or a featured layout when there is one product), /shop/[handle], /cart.
  /checkout redirects to Shopify's hosted checkout
- Products come from the label's Shopify store through the Storefront API, server-side only.
  Site-specific settings live in src/lib/site.ts; the shared module is src/lib/shopify (nothing
  Hunter-specific in it); src/lib/store.ts binds the two
- Env: SHOPIFY_STORE_DOMAIN, SHOPIFY_STOREFRONT_PRIVATE_TOKEN (optional, preferred),
  SHOPIFY_STOREFRONT_PUBLIC_TOKEN, SHOPIFY_WEBHOOK_SECRET (unset = webhook route off)
- The cart id is an httpOnly cookie (hf_cart); hf_cart_count is the header badge
- No Shopify analytics or pixels. The consent cleanup does not touch Shopify's cookies
- Ship date and preorder badge show only when the store exposes metafields for them
  (shipDateMetafield / preorderMetafield in src/lib/site.ts). Never parsed from descriptions
- The splash gate applies to shop and product links like every other page
- Requests, legal gaps and test plans: docs/shopify/

## Videos
- Desktop hero: https://res.cloudinary.com/dgbiatexy/video/upload/v1782762637/RobbingABank_DesktopV2_lcmdl9.mp4
- Mobile hero: https://res.cloudinary.com/dgbiatexy/video/upload/v1782762637/RobbingABank_MobileV2_fytcod.mp4
- Music video: https://res.cloudinary.com/dgbiatexy/video/upload/v1782775383/RobbingABank_MusicVideo_ffzxhh.mp4
- "Second Guessing" official video: https://www.youtube.com/watch?v=0Xb1ZRstpSw. First card in the
  home VideoStack (title set in type, no PNG yet) and the featured video on /music
- YouTube videos (in order):
  1. https://www.youtube.com/watch?v=Qr6gisD81Yg (featured on home)
  2. https://www.youtube.com/watch?v=L09msLEDVNs
  3. https://www.youtube.com/watch?v=Tvd7PgeglDg
  4. https://www.youtube.com/watch?v=fBKRUlsaKzM
  5. https://www.youtube.com/watch?v=l5Uwx8XXrqo

## Album: Roots
- Releases October 30, 2026. Pre-save / stream link: https://hunterflynn.ffm.to/roots.OWE
- Cover: public/covers/HunterFlynn_ALBUMRoots_Cover.jpg
- All campaign config lives in src/lib/release.ts (link, cover, release date, copy)
- Highlighted in three places: the splash, below the home hero, and below the /music header.
  The last two are the shared src/components/AlbumFeature.tsx (cover left, type right, stacked
  on mobile, mirroring the label's release graphic)
- Copy flips on its own at midnight Eastern on October 30: "Out October 30" / "Pre-Save Now"
  becomes "Out now" / "Listen Now". isRootsOut() is only ever called in server components and
  passed down as a prop (the splash takes `released`), and the root layout sets
  revalidate = 3600 so every route re-renders within the hour. No deploy needed on release day
- The home hero is the "Second Guessing" single: videos HunterFlynn_SecondGuesses_{Desktop,Mobile}Hero.m4v
  on media.thedigitalwash.com, "SECOND GUESSING" set in DIN Condensed VF Regular (400) over
  public/logos/HunterFlynn_YouNotMe_Name.png, Listen Now -> https://hunterflynn.ffm.to/secondguessing.OWE

## Singles
Newest first. Shown as a 2x2 grid on both / and /music.
- "You, Not Me" — released August 21, 2026. https://hunterflynn.ffm.to/younotme.OWE
  Cover: public/covers/HunterFlynn_YouNotMe_cover.jpg (note the lowercase "cover" in the filename)
- "Dreams Keep Dying" — https://hunterflynn.ffm.to/dreamskeepdying.OWE
  Cover: public/covers/HunterFlynn_DreamKeepDying_Cover.jpg
- "Robbing A Bank" — released June 26, 2026. https://hunterflynn.ffm.to/robbingabank
  Cover: public/covers/HunterFlynn_RobbingABank_Cover.jpg
- "Wasted Day" — https://hunterflynn.ffm.to/wastedday
  Cover: public/covers/HunterFlynn_WastedDay_Cover.jpg

## Splash / Pre-Home Overlay
- Component: src/components/Splash.tsx, rendered as the first child of <body> in the root layout
- Shows once per browser session, gating every route except /legal
- Session key: hf_splash_roots_presave (sessionStorage). Bump the suffix when the
  campaign changes and the splash re-shows to everyone automatically. The same key is
  duplicated in src/app/layout.tsx for the pre-paint script and in
  src/components/consent/useSplashEntered.ts, keep all three in sync
- Two <html> classes: splash-entered (clicked through) and splash-exempt (deep-linked to
  a legal page). Exempt visitors are NOT marked as entered, so reading the Terms is never
  treated as agreeing to them
- Layout follows the label's release graphic. From md (768px) up: cover on the left, and on
  the right, centered, the "HUNTER FLYNN / ROOTS" lockup (Demi Bold, title 1.35x the artist
  line), then "NEW ALBUM OUT OCTOBER 30", then the buttons, then the legal notice. Below md it
  is one centered column in the same order, cover first. Cover and lockup sizes are set in
  globals.css (.splash-cover, .splash-title) against both vw and vh so the card never scrolls
  on a laptop
- Flat Dark Green field with Tan type and tan buttons (filled primary, outlined "Enter Site").
  No backdrop art. The earlier "You, Not Me" splash used an inverted charcoal texture backdrop
  (public/backgrounds/HunterFlynn_YouNotMe_Texture.jpg, still in the repo, now unused)
- Consent flow follows client-sites/UNIVERSAL-LEGAL-PROMPT.md Step 4, same as marfa-site:
  - useSplashEntered() reports ONLY splash-entered, never splash-exempt. Entering is consent;
    an exempt legal page is just a hidden overlay
  - CookieConsent and the Case B TermsGate notice both wait on "entered", so a visitor
    reading the Terms pre-entry is not stacked with prompts
  - TermsGate Case A is the escape hatch: on /legal without having entered there is no
    "Enter Site" button anywhere, so the notice shows one. It calls markSplashEntered()
    and routes home. Always available, even after a past acknowledgement
  - The splash carries the arbitration / class-action notice under its buttons, with
    Terms, #section-17 and #class-action-waiver each linked separately

## Bio (Short — Home Page)
Hunter Flynn is a native to the Bluegrass state, born and raised in Pulaski County, Kentucky. Flynn's first public performance came in early 2022. Since then, the 28 year old singer/songwriter has gained national recognition as one of Appalachia's most promising young artists. In an area that has no shortage of talent, it is Flynn's soul-shattering vocal ability and veracious songwriting that makes him unique and leaves the listener with no doubt to whether or not he believes the songs he is singing. Flynn has now shared stages with the likes of Zach Top, Megan Moroney, Josh Meloy, and more. The sky is the limit for this young artist who refers to his style of music as "Appalachian Soul."

## Bio (Full — About Page)
Same as short bio above, followed by:

### A Second Chance at Life
"This whole thing was jump started by a near death experience when I flipped my old '99 4Runner 3 times across all three lanes of traffic on i75 in the summer of 2021. It forced me to realize that our time here is short and precious, and that I didn't want to waste another second of the time I had left doing something I didn't love. I ended up quitting my day job soon after and started doing commissioned charcoal portraits to make ends meet. In my free time I started going to open mics, and eventually worked up enough nerve to sing some of the songs I'd wrote. I got offered my first gig in February of 2022 and after that I knew that I'd found what I wanted to do for the rest of my life."

### Looking Ahead
"I want to leave something behind that I am proud of. I want to see the corners of the world. To laugh, cry, and love with every fiber of my being. I can only hope, when it's all said and done, that my songs reflect that."

### Visual Art
Before Hunter was ever a touring musician, he was trained in visual arts at Eastern Kentucky University and specializes in hyperrealism charcoal drawings. Charcoal on paper. 9 pieces. (PLACEHOLDER — photos needed from client)

## Shows
- Bandsintown artist ID: 15543032
- Bandsintown URL: https://www.bandsintown.com/a/15543032-hunter-flynn
- Current state: No upcoming shows. Display "No upcoming shows. Check back soon."

## Booking
BOOKING INQUIRIES:
Lance Roberts | WME | 615.963.3088 | LRoberts@WMEAgency.com
Geoff Turner | WME | 615.963.3366 | GTurner@WMEAgency.com

ARTIST MANAGEMENT:
MJ | 615.981.0202 | bookhunterflynn@gmail.com

## Subscribe Form
Fields: Email, Phone Number, Zip Code, Country (dropdown, United States first)
Integrations: Laylo + Mailchimp (wired in a later prompt)

## Socials
- Facebook: https://www.facebook.com/HunterFlynnMusic
- Instagram: https://www.instagram.com/h_nterflynn
- TikTok: https://www.tiktok.com/@hunter_flynn
- YouTube: https://www.youtube.com/@hunterflynn

## Footer
- Logo: HunterFlynn_LogoName_White.png
- Copyright: Copyright © 2026 Hunter Flynn Music - All Rights Reserved.
- Secondary line: © Borchetta Entertainment Group, LLC d/b/a Big Machine Records
- Links: Terms | Do Not Sell My Personal Information | Privacy | Cookie Choices
- (Footer links are placeholders — pages TBD)

## Assets in /public
- /public/backgrounds/HunterFlynn_Background_V1.jpg
- /public/backgrounds/HunterFlynn_Background_V2.jpg
- /public/backgrounds/HunterFlynn_Background_V3.jpg
- /public/backgrounds/HunterFlynn_Background_V4.jpg
- /public/covers/HunterFlynn_RobbingABank_Cover.jpg
- /public/covers/HunterFlynn_WastedDay_Cover.jpg
- /public/fonts/AdobeClean-Regular.otf
- /public/logos/HunterFlynn_LogoLocked_Black.png
- /public/logos/HunterFlynn_LogoLocked_White.png
- /public/logos/HunterFlynn_LogoName_Black.png
- /public/logos/HunterFlynn_LogoName_White.png

## Design Rules
- Black background everywhere (#000000)
- White text only (#FFFFFF)
- No gradients, no color accents, no decorative borders
- No pill buttons — use flat rectangular buttons, white border or white fill with black text
- No Lucide icons in colored circles
- No card grids with drop shadows
- Typography sets the visual hierarchy, not color or decoration
- All section backgrounds are black unless a full-bleed image or video overrides it
