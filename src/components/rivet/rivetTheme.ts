// Hunter Flynn theme for the Rivet signup widget (see rivetBase.ts for the
// token list). Values are the original footer SubscribeForm's, as measured by
// the evaluation harness (client-sites/_rivet-eval, baseline/hunter.json):
//   fields   black, 1px white border, square, 46px, AdobeClean 14px white,
//            12px inset, white/50 placeholders, focus white/70, error red-500
//            (Tailwind v4 lab() values, not the v3 hex)
//   layout   1 column, 2 from 768px (first+last, email+phone, country+zip), 16px gaps
//   button   full width, white, black DIN 14px uppercase 0.1em, 44px, white/90 hover
//   consent  white/40 12px, centered, underlined links, 16px under the button

const BODY = "var(--font-adobe, 'AdobeClean', sans-serif)";
const DISPLAY = "var(--font-din, 'din-1451-engschrift', sans-serif)";

export const RIVET_THEME_CSS = /* css */ `
:host {
  --dw-font: ${BODY};
  --dw-font-display: ${DISPLAY};

  --dw-cols: minmax(0, 1fr);
  --dw-gap-x: 16px;
  --dw-gap-y: 16px;
  --dw-order-country: 5;
  --dw-order-zip: 6;

  --dw-field-height: 46px;
  --dw-field-bg: #000;
  --dw-field-border: #fff;
  --dw-field-border-width: 1px;
  --dw-field-radius: 0;
  --dw-field-pad-x: 12px;
  --dw-field-size: 14px;
  --dw-field-weight: 400;
  --dw-field-text: #fff;
  --dw-placeholder: rgb(255 255 255 / 0.5);
  --dw-dial-color: rgb(255 255 255 / 0.5);
  --dw-focus-border: rgb(255 255 255 / 0.7);
  --dw-focus-outline: #fff;
  --dw-error: lab(55.4814 75.0732 48.8528); /* Tailwind v4 red-500 */
  --dw-error-size: 12px;

  --dw-actions-gap: 16px;
  --dw-btn-width: 100%;
  --dw-btn-height: 44px;
  --dw-btn-pad-x: 24px;
  --dw-btn-bg: #fff;
  --dw-btn-fg: #000;
  --dw-btn-font: var(--dw-font-display);
  --dw-btn-size: 14px;
  --dw-btn-weight: 400;
  --dw-btn-transform: uppercase;
  --dw-btn-tracking: 0.1em;
  --dw-btn-hover-bg: rgb(255 255 255 / 0.9);

  --dw-fine-gap: 16px;
  --dw-fine-color: rgb(255 255 255 / 0.4);
  --dw-fine-size: 12px;
  --dw-fine-lh: 1.625;
  --dw-fine-align: center;
  --dw-fine-link: inherit;
  --dw-fine-link-hover: rgb(255 255 255 / 0.7);
  --dw-fine-link-deco: underline;
  --dw-fine-link-weight: 400;

  --dw-menu-bg: #000;
  --dw-menu-border: #fff;
  --dw-menu-text: #fff;
  --dw-menu-hover-bg: rgb(255 255 255 / 0.12);

  --dw-subtitle-color: rgb(255 255 255 / 0.7);
  --dw-success-font: var(--dw-font-display);
  --dw-success-size: 24px;
  --dw-success-tracking: 0.05em;
  --dw-success-transform: uppercase;
  --dw-success-color: #fff;
  --dw-success-sub-color: rgb(255 255 255 / 0.7);
}
@media (min-width: 768px) {
  :host { --dw-cols: repeat(2, minmax(0, 1fr)); }
}
/* field messages in red-400, like the original error line */
[data-dw=field-error] > div { color: lab(63.7053 60.745 31.3109) !important; /* red-400 */ }
`;
