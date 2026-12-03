// Brand override for the Rivet inline signup widget.
//
// Rivet renders the form with Preact into an OPEN shadow root and styles almost
// everything with inline style="" attributes taken from the widget's dashboard
// config (colors, radii, paddings, font sizes). Page CSS cannot reach into the
// shadow root, so this sheet is adopted INTO it (see RivetSignup.tsx), and most
// declarations need !important to beat the inline styles.
//
// Selectors are keyed to Rivet's own markup (Tailwind utility classes baked into
// inline_signup.js, last audited against the build served 2026-10-30). If Rivet
// ships new markup the widget falls back to its dashboard styling, it does not
// break. Re-run the evaluation harness after any Rivet update.
//
// Target spec = the original footer SubscribeForm:
//   inputs   black bg, 1px white border, square, 46px tall, 12px padding,
//            AdobeClean 14px white, placeholder white/50, focus border white/70,
//            error border red-500 / text red-400
//   layout   2 columns, 16px gaps at >=768px, 1 column below
//   button   full width, white bg, black DIN uppercase 14px, 0.1em tracking, 44px
//   consent  AdobeClean 12px, white/40, centered, leading 1.625, underlined links

const FIELD = '[class*="border-outline-color"]'; // Rivet's field box (div), also the 6-digit code inputs
const ROW = ".flex-row.justify-center.items-end"; // one row of fields
const FORM = ":host > div > .flex-col > .w-full > div > .w-full"; // form / success / verify view root
const BUTTON = 'button[class*="hover:brightness-125"]'; // Rivet's primary button
const CHIP = ".w-fit.border.space-x-1"; // selected-country chip
const MENU = ".shadow-deep"; // floating dropdown (phone code, country search)

const WHITE_50 = "rgb(255 255 255 / 0.5)";
const WHITE_40 = "rgb(255 255 255 / 0.4)";
const WHITE_70 = "rgb(255 255 255 / 0.7)";
const RED_500 = "#ef4444";
const RED_400 = "#f87171";
const BODY = "var(--font-adobe, 'AdobeClean', sans-serif)";
const DISPLAY = "var(--font-din, 'din-1451-engschrift', sans-serif)";

export const RIVET_THEME_CSS = /* css */ `
:host {
  display: block !important;
  color: #fff;
  font-family: ${BODY} !important;
}
/* Dashboard fonts/weights arrive as inline styles: make them inherit. Kept at
   attribute specificity so the DIN rules below (button, headline) still win. */
[style*="font-family"] {
  font-family: inherit !important;
}
[style*="font-weight"],
.font-semibold,
.font-medium {
  font-weight: 400 !important;
}
input,
textarea,
button {
  font-family: inherit;
}

/* ---------- outer chrome: transparent, no padding, no artwork ---------- */
:host > div {
  background: transparent !important;
  overflow: visible !important;
}
:host > div > .flex-col {
  margin: 0 !important;
  width: 100% !important;
  max-width: 100% !important;
  overflow: visible !important;
}
:host > div > img,
:host > div > div[style*="background-image"] {
  display: none !important;
}

/* ---------- vertical rhythm: one 16px gap between every block ---------- */
${FORM} {
  display: flex !important;
  flex-direction: column;
  gap: 16px;
}
${FORM} > * {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}
/* Rivet always renders wrappers for optional consent checkboxes, even when
   there are none, which would add phantom gaps. Hide the empty ones. */
${FORM} > .mt-3:empty,
${FORM} > .mt-3:not(:has(> :not(:empty))) {
  display: none !important;
}
${FORM} .mt-3:empty {
  display: none !important;
}
${FORM} > .mt-3 > .mt-3 {
  margin-top: 0 !important;
}

/* ---------- title / subtitle (form, success and Spotify views) ---------- */
.text-center.whitespace-pre-wrap {
  color: ${WHITE_70} !important;
  font-size: 14px !important;
  line-height: 1.5 !important;
  margin: 0 !important;
}
.text-center.whitespace-pre-wrap:first-child {
  color: #fff !important;
  font-family: ${DISPLAY} !important;
  font-size: 24px !important;
  line-height: 1.1 !important;
  letter-spacing: 0.05em !important;
  text-transform: uppercase !important;
}
/* the view root spaces children 16px apart; pull the subtitle up to 8px */
.text-center.whitespace-pre-wrap:first-child + .text-center.whitespace-pre-wrap {
  margin-top: -8px !important;
}

/* ---------- field grid: 2 columns, 16px gutters ---------- */
${ROW} {
  gap: 16px;
  align-items: flex-start !important;
}
${ROW} + ${ROW} {
  margin-top: 16px !important;
}
${ROW} > .max-w-full {
  margin-left: 0 !important;
  min-width: 0;
  flex: 1 1 0%;
}
/* submit button placed inline with the last row */
${ROW} > div:not(.max-w-full) {
  margin-left: 0 !important;
  flex: 0 0 auto;
  width: auto !important;
}
@media (max-width: 767.98px) {
  ${ROW} {
    flex-direction: column !important;
    align-items: stretch !important;
  }
  ${ROW} > div:not(.max-w-full),
  ${ROW} > div:not(.max-w-full) ${BUTTON} {
    width: 100% !important;
  }
}

/* ---------- labels: hidden like the original (sr-only), never display:none ---------- */
label > div.hidden,
div.mb-1.text-left.hidden {
  display: block !important;
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
}
label > div.block.w-fit:not(.hidden),
div.mb-1.text-left:not(.hidden),
.flex.items-center:has(+ .w-full > textarea),
.flex.items-center:has(+ .max-w-full) {
  color: ${WHITE_70} !important;
  font-size: 12px !important;
  padding-bottom: 6px !important;
  margin: 0 !important;
}

/* ---------- inputs ---------- */
${FIELD} {
  background: #000 !important;
  color: #fff !important;
  border: 1px solid #fff !important;
  border-radius: 0 !important;
  min-height: 46px !important;
  font-size: 14px !important;
  transition: border-color 150ms ease;
}
${FIELD}:focus-within {
  border-color: ${WHITE_70} !important;
}
${FIELD}:has([aria-invalid="true"]) {
  border-color: ${RED_500} !important;
}
${FIELD}:has([aria-invalid="true"]):focus-within {
  border-color: ${RED_400} !important;
}
${FIELD} input,
textarea {
  background: transparent !important;
  color: #fff !important;
  font-size: 14px !important;
  line-height: 20px !important;
  padding: 12px !important;
  outline: none !important;
  border-radius: 0 !important;
  caret-color: #fff;
}
textarea {
  background: #000 !important;
  border: 1px solid #fff !important;
}
input::placeholder,
textarea::placeholder,
input:focus::placeholder,
textarea:focus::placeholder {
  color: ${WHITE_50} !important;
  opacity: 1 !important;
}
input:-webkit-autofill {
  -webkit-text-fill-color: #fff !important;
  -webkit-box-shadow: 0 0 0 1000px #000 inset !important;
}

/* phone: "+1" prefix in white/50 like the original, no colored flag */
${FIELD} .flex-shrink-0.pb-2 {
  padding: 0 0 0 12px !important;
  margin: 0 !important;
  align-self: stretch;
  display: flex;
  align-items: center;
}
${FIELD} .flex-shrink-0.pb-2 + input {
  padding-left: 8px !important;
}
${FIELD} .flex-shrink-0.pb-2 img {
  display: none !important;
}
${FIELD} .flex-shrink-0.pb-2 button {
  display: flex;
  align-items: center;
  background: transparent;
}
${FIELD} .flex-shrink-0.pb-2 button > div,
${FIELD} .flex-shrink-0.pb-2 button > svg {
  color: ${WHITE_50} !important;
  font-size: 14px !important;
  margin-left: 0 !important;
}
${FIELD} .flex-shrink-0.pb-2 button > svg {
  width: 10px !important;
  height: 10px !important;
  margin-left: 4px !important;
}

/* inline field error: red-400 like the original error line */
.flex.items-center.mt-2:has(> .text-xs),
.text-xs.font-semibold.mt-2 {
  margin-top: 6px !important;
  color: ${RED_400} !important;
}
.flex.items-center.mt-2 > .text-xs,
.text-xs.font-semibold.mt-2 > div {
  color: ${RED_400} !important;
  font-size: 12px !important;
  margin-left: 6px !important;
}
.flex.items-center.mt-2 > svg,
.text-xs.font-semibold.mt-2 > svg {
  color: ${RED_400} !important;
  width: 12px !important;
  height: 12px !important;
}

/* ---------- selected-country chip: reads as a plain field ---------- */
${CHIP} {
  width: 100% !important;
  max-width: 100% !important;
  justify-content: space-between;
  background: #000 !important;
  color: #fff !important;
  border: 1px solid #fff !important;
  border-radius: 0 !important;
  min-height: 46px !important;
  padding: 12px !important;
  font-size: 14px !important;
  line-height: 20px !important;
}
${CHIP} button,
${CHIP} svg {
  color: ${WHITE_50} !important;
  background: transparent !important;
}
${CHIP} button:hover svg {
  color: #fff !important;
}

/* ---------- dropdown menus ---------- */
${MENU} {
  background: #000 !important;
  border: 1px solid #fff !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  z-index: 60;
}
${MENU} [role="option"],
${MENU} [data-select-menu-option],
${MENU} > div {
  background: #000 !important;
  color: #fff !important;
  font-size: 14px !important;
  min-height: 0 !important;
  padding: 10px 12px !important;
  filter: none !important;
}
${MENU} [role="option"] span,
${MENU} > div span {
  color: inherit !important;
  font-size: 14px !important;
}
${MENU} [role="option"]:hover,
${MENU} [role="option"]:focus,
${MENU} .select-menu-option-active,
${MENU} > div:hover {
  background: rgb(255 255 255 / 0.12) !important;
}

/* ---------- primary button ---------- */
${FORM} > .flex.justify-center > div {
  width: 100% !important;
}
${BUTTON} {
  width: 100% !important;
  height: auto !important;
  min-height: 44px;
  padding: 12px 24px !important;
  background: #fff !important;
  color: #000 !important;
  border: 0 !important;
  border-radius: 0 !important;
  font-family: ${DISPLAY} !important;
  font-size: 14px !important;
  line-height: 20px !important;
  letter-spacing: 0.1em !important;
  text-transform: uppercase !important;
  filter: none !important;
  transition: background-color 150ms ease !important;
}
${BUTTON} * {
  font-family: ${DISPLAY} !important;
}
${BUTTON}:hover {
  background: rgb(255 255 255 / 0.9) !important;
}
${BUTTON}:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
${BUTTON}:focus-visible {
  outline: 2px solid #fff !important;
  outline-offset: 2px !important;
}
${BUTTON} svg.animate-spin circle {
  stroke: #000 !important;
}
${BUTTON} svg.animate-spin path {
  fill: #000 !important;
}
/* secondary "Skip" link in the Spotify step */
button.underline.bg-transparent {
  color: ${WHITE_70} !important;
  font-size: 12px !important;
}

/* ---------- consent, fine print, checkboxes ---------- */
${FORM} > .mt-3.text-center {
  color: ${WHITE_40} !important;
  font-size: 12px !important;
  line-height: 1.625 !important;
  text-align: center !important;
}
${FORM} > .mt-3.text-center * {
  font-size: 12px !important;
  line-height: 1.625 !important;
}
${FORM} a {
  color: inherit !important;
  text-decoration: underline !important;
}
${FORM} a:hover {
  color: ${WHITE_70} !important;
}
.space-y-3.text-left label {
  color: ${WHITE_70} !important;
  align-items: flex-start;
}
.space-y-3.text-left label > span:first-child {
  width: 16px !important;
  height: 16px !important;
  margin-top: 2px;
  border: 1px solid #fff !important;
  border-radius: 0 !important;
  color: #fff !important;
}
.space-y-3.text-left .italic {
  font-style: normal !important;
  color: ${RED_400} !important;
  opacity: 1 !important;
}

/* submission error line */
${FORM} > .italic {
  color: ${RED_400} !important;
  font-size: 14px !important;
  font-style: normal !important;
  text-align: center !important;
}

/* "Powered by Rivet": kept (account setting), muted and centered */
${FORM} > .mt-10 {
  justify-content: center !important;
  opacity: 0.4;
}
${FORM} > .mt-10 .text-sm {
  color: #fff !important;
  font-size: 11px !important;
}
${FORM} > .mt-10 svg {
  color: #fff !important;
  width: 52px !important;
  height: 16px !important;
}

/* ---------- 6-digit verification step ---------- */
.flew .w-full.flex.justify-center {
  color: ${WHITE_70} !important;
  font-size: 14px !important;
}
.flew input[type="number"] {
  width: 44px !important;
  height: 46px !important;
  margin-right: 0 !important;
  background: #000 !important;
  color: #fff !important;
  border: 1px solid #fff !important;
  border-radius: 0 !important;
  font-size: 20px !important;
}
.flew input[type="number"]:focus {
  border-color: ${WHITE_70} !important;
}
.flew > .mt-5 {
  margin-top: 16px !important;
}
.flew > p.italic {
  font-style: normal !important;
  color: ${RED_400} !important;
  font-size: 14px !important;
}
`;
