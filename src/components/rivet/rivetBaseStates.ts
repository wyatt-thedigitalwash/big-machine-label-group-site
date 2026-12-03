// Second half of the Rivet base sheet (see rivetBase.ts): dropdown menus,
// submit button, fine print, consent checkboxes, branding, and the email
// verification and confirmation views. Canonical copy:
// client-sites/_rivet-eval/template.

export const RIVET_BASE_STATES_CSS = /* css */ `
/* ---------- dropdown menus (phone code, country search) ---------- */
[data-dw=menu] {
  background: var(--dw-menu-bg) !important;
  border: 1px solid var(--dw-menu-border) !important;
  border-radius: var(--dw-menu-radius, var(--dw-field-radius, 0)) !important;
  box-shadow: var(--dw-menu-shadow, none) !important;
  outline: none !important;
  font-family: var(--dw-font) !important;
  z-index: 60;
}
[data-dw=menu] [role=option] {
  min-height: 0 !important;
  padding: 10px var(--dw-field-pad-x, 12px) !important;
  background: transparent !important;
  color: var(--dw-menu-text) !important;
  font-family: var(--dw-font) !important;
  font-size: var(--dw-menu-size, var(--dw-field-size)) !important;
  font-weight: 400 !important;
  filter: none !important;
}
[data-dw=menu] [role=option] * {
  color: inherit !important;
  font: inherit !important;
}
[data-dw=menu] [role=option]:hover,
[data-dw=menu] [role=option][aria-selected=true],
[data-dw=menu] .select-menu-option-active {
  background: var(--dw-menu-hover-bg) !important;
  color: var(--dw-menu-hover-text, var(--dw-menu-text)) !important;
}

/* ---------- submit ---------- */
[data-dw=actions] {
  display: flex !important;
  justify-content: var(--dw-btn-justify, center) !important;
  width: 100% !important;
}
[data-dw=actions] > div { width: var(--dw-btn-width, auto) !important; }
[data-dw=submit] {
  box-sizing: border-box !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 100% !important;
  height: var(--dw-btn-height) !important;
  min-height: 0 !important;
  padding: 0 var(--dw-btn-pad-x, 24px) !important;
  background: var(--dw-btn-bg) !important;
  color: var(--dw-btn-fg) !important;
  border-style: solid !important;
  border-width: var(--dw-btn-border-width, 0) !important;
  border-color: var(--dw-btn-border, transparent) !important;
  border-radius: var(--dw-btn-radius, 0) !important;
  font-family: var(--dw-btn-font, var(--dw-font-display)) !important;
  font-size: var(--dw-btn-size) !important;
  font-weight: var(--dw-btn-weight, 400) !important;
  line-height: var(--dw-btn-lh, 1.25) !important;
  letter-spacing: var(--dw-btn-tracking, normal) !important;
  text-transform: var(--dw-btn-transform, none) !important;
  filter: none !important;
  opacity: 1;
  cursor: pointer;
  transition: background-color 200ms ease-out, color 200ms ease-out, border-color 200ms ease-out, opacity 200ms ease-out !important;
}
[data-dw=submit] > div {
  font: inherit !important;
  letter-spacing: inherit !important;
  text-transform: inherit !important;
}
[data-dw=submit]:hover:not(:disabled) {
  background: var(--dw-btn-hover-bg, var(--dw-btn-bg)) !important;
  color: var(--dw-btn-hover-fg, var(--dw-btn-fg)) !important;
  border-color: var(--dw-btn-hover-border, var(--dw-btn-border, transparent)) !important;
  opacity: var(--dw-btn-hover-opacity, 1);
}
[data-dw=submit]:disabled {
  background: var(--dw-btn-bg) !important;
  color: var(--dw-btn-fg) !important;
  border-color: var(--dw-btn-border, transparent) !important;
  opacity: var(--dw-btn-disabled-opacity, 0.5) !important;
  cursor: not-allowed !important;
}
[data-dw=submit]:focus-visible {
  outline: 2px solid var(--dw-focus-outline, currentColor) !important;
  outline-offset: 2px !important;
}
[data-dw=submit] svg { color: currentColor !important; }
[data-dw=submit] svg circle { stroke: currentColor !important; }
[data-dw=submit] svg path { fill: currentColor !important; }

/* submission error (network, rate limit, bad code) */
[data-dw=submit-error] {
  margin-top: 16px !important;
  color: var(--dw-error) !important;
  font-family: var(--dw-font) !important;
  font-size: var(--dw-error-msg-size, 14px) !important;
  font-style: normal !important;
  text-align: var(--dw-fine-align, center) !important;
}

/* ---------- fine print: Rivet's consent text, always shown ---------- */
[data-dw=fineprint] {
  display: block !important;
  visibility: visible !important;
  opacity: 1 !important;
  color: var(--dw-fine-color) !important;
  font-family: var(--dw-font) !important;
  font-size: var(--dw-fine-size) !important;
  font-weight: 400 !important;
  line-height: var(--dw-fine-lh) !important;
  text-align: var(--dw-fine-align, center) !important;
}
[data-dw=fineprint] * {
  color: inherit;
  font-family: inherit !important;
  font-size: inherit !important;
  line-height: inherit !important;
}
[data-dw=fineprint] a {
  color: var(--dw-fine-link, inherit) !important;
  font-weight: var(--dw-fine-link-weight, inherit) !important;
  text-decoration-line: var(--dw-fine-link-deco, underline) !important;
  text-underline-offset: 2px;
  transition: color 200ms ease-out;
}
[data-dw=fineprint] a:hover { color: var(--dw-fine-link-hover, var(--dw-fine-link, inherit)) !important; }
[data-dw=fineprint] a:focus-visible {
  outline: 2px solid var(--dw-focus-outline, currentColor) !important;
  outline-offset: 2px;
}

/* optional consent checkboxes (Rivet account setting) */
[data-dw=checkboxes] {
  color: var(--dw-fine-color) !important;
  font-family: var(--dw-font) !important;
  font-size: var(--dw-fine-size) !important;
  font-weight: 400 !important;
  line-height: var(--dw-fine-lh) !important;
}
[data-dw=checkboxes] * { font-family: inherit !important; }
[data-dw=checkboxes] > div { margin: 0 !important; }
[data-dw=checkboxes] label {
  align-items: flex-start;
  color: var(--dw-label-color, var(--dw-field-text)) !important;
}
[data-dw=checkboxes] label > span:first-child {
  width: 16px !important;
  height: 16px !important;
  margin-top: 2px;
  background: var(--dw-field-bg) !important;
  border: 1px solid var(--dw-field-border-strong, var(--dw-field-text)) !important;
  border-radius: var(--dw-check-radius, 2px) !important;
  color: var(--dw-field-text) !important;
}
[data-dw=checkboxes] .italic {
  color: var(--dw-error) !important;
  font-style: normal !important;
  opacity: 1 !important;
}

/* "Powered by Rivet" (account setting), kept and muted */
[data-dw=branding] {
  margin-top: var(--dw-branding-gap, 20px) !important;
  justify-content: var(--dw-branding-justify, center) !important;
  opacity: var(--dw-branding-opacity, 0.6);
}
[data-dw=branding] .text-sm {
  color: var(--dw-fine-color) !important;
  font-family: var(--dw-font) !important;
  font-size: 11px !important;
}
[data-dw=branding] svg {
  width: 52px !important;
  height: 16px !important;
  color: var(--dw-fine-color) !important;
}

/* ---------- 6-digit email verification step ---------- */
[data-dw=verify] { color: var(--dw-field-text) !important; font-family: var(--dw-font) !important; }
[data-dw=verify-text] {
  color: var(--dw-subtitle-color, var(--dw-placeholder)) !important;
  font-family: var(--dw-font) !important;
  font-size: var(--dw-verify-size, 14px) !important;
  font-weight: 400 !important;
  line-height: 1.5 !important;
}
[data-dw=verify] > .space-x-2 { gap: 8px; }
[data-dw=verify] > .space-x-2 > * { margin: 0 !important; }
[data-dw=code] {
  width: 44px !important;
  height: var(--dw-field-height) !important;
  margin: 0 !important;
  background: var(--dw-field-bg) !important;
  color: var(--dw-field-text) !important;
  border-style: solid !important;
  border-color: var(--dw-field-border) !important;
  border-width: var(--dw-field-border-width, 1px) !important;
  border-radius: var(--dw-field-radius, 0) !important;
  font-family: var(--dw-font) !important;
  font-size: 20px !important;
  font-weight: 400 !important;
  -moz-appearance: textfield;
}
[data-dw=code]:focus {
  border-color: var(--dw-focus-border) !important;
  box-shadow: var(--dw-focus-ring, none) !important;
}
[data-dw=code]::-webkit-inner-spin-button,
[data-dw=code]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
[data-dw=verify] [data-dw=submit] { margin-top: 0; }
[data-dw=verify] > .mt-5 { margin-top: var(--dw-actions-gap) !important; }

/* ---------- confirmation ---------- */
[data-dw=success-title] {
  margin: 0 !important;
  color: var(--dw-success-color, var(--dw-field-text)) !important;
  font-family: var(--dw-success-font, var(--dw-font-display)) !important;
  font-size: var(--dw-success-size, 28px) !important;
  font-weight: var(--dw-success-weight, 400) !important;
  line-height: var(--dw-success-lh, 1.1) !important;
  letter-spacing: var(--dw-success-tracking, normal) !important;
  text-transform: var(--dw-success-transform, none) !important;
  text-align: var(--dw-success-align, center) !important;
}
[data-dw=success-subtitle] {
  max-width: var(--dw-success-measure, 32rem);
  margin: var(--dw-success-gap, 12px) var(--dw-success-sub-margin, auto) 0 !important;
  color: var(--dw-success-sub-color, var(--dw-placeholder)) !important;
  font-family: var(--dw-font) !important;
  font-size: var(--dw-success-sub-size, 14px) !important;
  font-weight: 400 !important;
  line-height: 1.6 !important;
  text-align: var(--dw-success-align, center) !important;
}
[data-dw-view=success] .items-center { align-items: var(--dw-success-items, center) !important; }

/* Reduced motion: switch off only the transitions this sheet adds. A blanket
   "* { transition/animation-duration: 0.01ms }" stopped Rivet's dial-code menu
   from opening on some layouts (and froze its loading spinner). */
@media (prefers-reduced-motion: reduce) {
  [data-dw=box], [data-dw=submit], [data-dw=fineprint] a { transition: none !important; }
}
`;
