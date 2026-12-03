// Big Machine Label Group theme for the Rivet signup widget (see rivetBase.ts
// for the token list). Values are the original SubscribeBar form's, as
// measured by the evaluation harness (client-sites/_rivet-eval, baseline/bigmachine.json):
//   fields   underline only: 1px #333 rule turning #CA2125 on focus or error,
//            transparent, 46px, Syne 14px white, #717171 placeholders
//   layout   1 column, 2 from 768px (first+last, email+phone, country+zip), 16px gaps
//   consent  ABOVE the button: #717171 13px centered, #C8C7C8 links (no underline)
//   button   centered, red #CA2125, white Bebas Neue 16px uppercase, 40px
//            side padding, 48px tall, 85% opacity on hover

const RED = "#CA2125";
const RULE = "#333333";
const MUTED = "#717171";
const LIGHT = "#C8C7C8";

export const RIVET_THEME_CSS = /* css */ `
:host {
  --dw-font: var(--font-body), sans-serif;
  --dw-font-display: var(--font-display), sans-serif;

  --dw-cols: minmax(0, 1fr);
  --dw-gap-x: 16px;
  --dw-gap-y: 16px;
  --dw-order-country: 5;
  --dw-order-zip: 6;

  --dw-field-height: 46px;
  --dw-field-bg: transparent;
  --dw-field-border: ${RULE};
  --dw-field-border-width: 0 0 1px 0;
  --dw-field-radius: 0;
  --dw-field-pad-x: 0px;
  --dw-field-size: 14px;
  --dw-field-weight: 400;
  --dw-field-text: #fff;
  --dw-placeholder: ${MUTED};
  --dw-dial-color: ${MUTED};
  --dw-focus-border: ${RED};
  --dw-focus-outline: ${RED};
  --dw-error: ${RED};
  --dw-error-size: 13px;

  --dw-fine-order: 2;
  --dw-fine-gap: 24px;
  --dw-actions-gap: 20px;
  --dw-fine-color: ${MUTED};
  --dw-fine-size: 13px;
  --dw-fine-lh: 1.625;
  --dw-fine-align: center;
  --dw-fine-link: ${LIGHT};
  --dw-fine-link-hover: #fff;
  --dw-fine-link-deco: none;
  --dw-fine-link-weight: 400;

  --dw-btn-width: auto;
  --dw-btn-justify: center;
  --dw-btn-height: 48px;
  --dw-btn-pad-x: 40px;
  --dw-btn-bg: ${RED};
  --dw-btn-fg: #fff;
  --dw-btn-font: var(--dw-font-display);
  --dw-btn-size: 16px;
  --dw-btn-weight: 400;
  --dw-btn-transform: uppercase;
  --dw-btn-lh: 1.5;
  --dw-btn-hover-opacity: 0.85;
  --dw-btn-disabled-opacity: 0.6;

  --dw-menu-bg: #000;
  --dw-menu-border: ${RULE};
  --dw-menu-text: ${LIGHT};
  --dw-menu-hover-bg: #1a1a1a;
  --dw-menu-hover-text: #fff;

  --dw-subtitle-color: ${MUTED};
  --dw-success-font: var(--dw-font-display);
  --dw-success-size: 28px;
  --dw-success-lh: 1;
  --dw-success-transform: uppercase;
  --dw-success-color: #fff;
  --dw-success-sub-color: ${MUTED};
  --dw-success-measure: 500px;
}
@media (min-width: 768px) {
  :host { --dw-cols: repeat(2, minmax(0, 1fr)); --dw-success-size: 36px; }
}
`;
