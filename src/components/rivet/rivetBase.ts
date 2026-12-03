// Structural base sheet for the Rivet signup widget, shared by every site
// (canonical copy: client-sites/_rivet-eval/template). Adopted into Rivet's
// shadow root BEFORE the site theme.
//
// It targets the data-dw roles RivetSignup.tsx puts on Rivet's markup, and
// reads every visual value from --dw-* custom properties that the site theme
// sets on :host. Most declarations need !important to beat the inline styles
// Rivet copies from its dashboard, which is also why a dashboard change cannot
// break the site's look.
//
// Tokens (set in the site theme):
//   fonts       --dw-font --dw-font-display
//   layout      --dw-cols --dw-gap-x --dw-gap-y --dw-span-<field> --dw-order-<field>
//               --dw-actions-gap --dw-fine-gap --dw-fine-order
//   fields      --dw-field-height --dw-field-bg --dw-field-border --dw-field-border-width
//               --dw-field-radius --dw-field-pad-x --dw-field-size --dw-field-weight
//               --dw-field-text --dw-placeholder --dw-dial-color --dw-hover-border
//               --dw-focus-border --dw-focus-ring --dw-error --dw-error-size
//   labels      --dw-label-font --dw-label-size --dw-label-weight --dw-label-transform
//               --dw-label-tracking --dw-label-color --dw-label-gap
//   button      --dw-btn-width --dw-btn-justify --dw-btn-height --dw-btn-pad-x --dw-btn-bg
//               --dw-btn-fg --dw-btn-border-width --dw-btn-border --dw-btn-radius
//               --dw-btn-font --dw-btn-size --dw-btn-weight --dw-btn-transform
//               --dw-btn-tracking --dw-btn-hover-bg --dw-btn-hover-fg
//               --dw-btn-hover-border --dw-btn-hover-opacity
//   fine print  --dw-fine-color --dw-fine-size --dw-fine-lh --dw-fine-align
//               --dw-fine-link --dw-fine-link-hover --dw-fine-link-deco
//   menus       --dw-menu-bg --dw-menu-border --dw-menu-text --dw-menu-hover-bg
//   headings    --dw-title-* --dw-subtitle-* --dw-success-*

export const RIVET_BASE_CSS = /* css */ `
:host {
  display: block !important;
  width: 100% !important;
  max-width: 100% !important;
  margin: 0 !important;
  border-radius: 0 !important;
  overflow: visible !important;
  color: var(--dw-field-text);
  font-family: var(--dw-font) !important;
  text-align: left;
}

/* ---------- shell: no card, no padding, no artwork, nothing clipped ---------- */
[data-dw=shell] {
  background: transparent !important;
  font-family: var(--dw-font) !important;
  overflow: visible !important;
}
[data-dw=shell] > div:not([data-dw=artwork]),
[data-dw=shell] > div > div,
[data-dw=shell] > div > div > div {
  margin: 0 !important;
  width: 100% !important;
  max-width: none !important;
  overflow: visible !important;
}
[data-dw=artwork] { display: none !important; }
[data-dw=empty] { display: none !important; }

/* ---------- form step: one column of blocks, spacing owned by the theme ---------- */
[data-dw=form] {
  display: flex !important;
  flex-direction: column !important;
}
[data-dw=form] > * {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}
[data-dw=title]         { order: 0; }
[data-dw=subtitle]      { order: 0; }
[data-dw=fields]        { order: 1; }
[data-dw=checkboxes][data-dw-place=above] { order: 2; margin-top: var(--dw-gap-y) !important; }
[data-dw=actions]       { order: 3; margin-top: var(--dw-actions-gap) !important; }
[data-dw=fineprint]     { order: var(--dw-fine-order, 4); margin-top: var(--dw-fine-gap) !important; }
[data-dw=checkboxes][data-dw-place=below] { order: 5; margin-top: var(--dw-fine-gap) !important; }
[data-dw=submit-error]  { order: 6; }
[data-dw=branding]      { order: 7; }

[data-dw-header=hidden] [data-dw=title],
[data-dw-header=hidden] [data-dw=subtitle] { display: none !important; }
[data-dw=title] {
  color: var(--dw-title-color, var(--dw-field-text)) !important;
  font-family: var(--dw-title-font, var(--dw-font-display)) !important;
  font-size: var(--dw-title-size, 24px) !important;
  font-weight: var(--dw-title-weight, 400) !important;
  line-height: var(--dw-title-lh, 1.1) !important;
  letter-spacing: var(--dw-title-tracking, normal) !important;
  text-transform: var(--dw-title-transform, none) !important;
  text-align: var(--dw-title-align, center) !important;
}
[data-dw=subtitle] {
  margin-top: var(--dw-subtitle-gap, 8px) !important;
  color: var(--dw-subtitle-color, var(--dw-placeholder)) !important;
  font-family: var(--dw-font) !important;
  font-size: var(--dw-subtitle-size, 14px) !important;
  font-weight: 400 !important;
  line-height: 1.5 !important;
  text-align: var(--dw-title-align, center) !important;
}
[data-dw-header=visible] [data-dw=fields] { margin-top: var(--dw-header-gap, 24px) !important; }

/* ---------- field grid: Rivet's rows dissolve into one grid ---------- */
[data-dw=fields] {
  display: grid !important;
  grid-template-columns: var(--dw-cols, minmax(0, 1fr));
  column-gap: var(--dw-gap-x);
  row-gap: var(--dw-gap-y);
  align-items: start;
}
[data-dw=row] { display: contents !important; }
[data-dw=cell] {
  margin: 0 !important;
  min-width: 0;
  width: auto !important;
  max-width: none !important;
  font-family: var(--dw-font) !important;
}
[data-dw-field=first_name] { order: var(--dw-order-first_name, 1); grid-column: var(--dw-span-first_name, auto); }
[data-dw-field=last_name]  { order: var(--dw-order-last_name, 2);  grid-column: var(--dw-span-last_name, auto); }
[data-dw-field=email]      { order: var(--dw-order-email, 3);      grid-column: var(--dw-span-email, auto); }
[data-dw-field=phone]      { order: var(--dw-order-phone, 4);      grid-column: var(--dw-span-phone, auto); }
[data-dw-field=zip]        { order: var(--dw-order-zip, 5);        grid-column: var(--dw-span-zip, auto); }
[data-dw-field=country]    { order: var(--dw-order-country, 6);    grid-column: var(--dw-span-country, auto); }
[data-dw=cell]:not([data-dw-field]) { order: 20; grid-column: 1 / -1; }
[data-dw=inline-action] { order: 30; grid-column: 1 / -1; margin: 0 !important; width: auto !important; }

/* ---------- labels ---------- */
[data-dw=label] {
  display: block !important;
  width: auto !important;
  margin: 0 0 var(--dw-label-gap, 8px) !important;
  padding: 0 !important;
  color: var(--dw-label-color, var(--dw-field-text)) !important;
  font-family: var(--dw-label-font, var(--dw-font)) !important;
  font-size: var(--dw-label-size, 12px) !important;
  font-weight: var(--dw-label-weight, 400) !important;
  line-height: var(--dw-label-lh, 1.333) !important;
  letter-spacing: var(--dw-label-tracking, normal) !important;
  text-transform: var(--dw-label-transform, none) !important;
  cursor: default !important;
}
/* screen-reader only: never display:none, so every field keeps its name */
[data-dw-labels=sr-only] [data-dw=label] {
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

/* ---------- field boxes ---------- */
[data-dw=box] {
  box-sizing: border-box !important;
  display: flex !important;
  align-items: center !important;
  width: 100% !important;
  max-width: 100% !important;
  height: var(--dw-field-height) !important;
  min-height: var(--dw-field-height) !important;
  padding: 0 !important;
  background: var(--dw-field-bg) !important;
  border-style: solid !important;
  border-color: var(--dw-field-border) !important;
  border-width: var(--dw-field-border-width, 1px) !important;
  border-radius: var(--dw-field-radius, 0) !important;
  box-shadow: none !important;
  color: var(--dw-field-text) !important;
  font-family: var(--dw-font) !important;
  font-size: var(--dw-field-size) !important;
  font-weight: var(--dw-field-weight, 400) !important;
  line-height: 1.5 !important;
  cursor: text;
  transition: border-color 150ms ease-out, box-shadow 150ms ease-out;
}
[data-dw=box]:hover { border-color: var(--dw-hover-border, var(--dw-field-border)) !important; }
[data-dw=box]:focus-within {
  border-color: var(--dw-focus-border) !important;
  box-shadow: var(--dw-focus-ring, none) !important;
}
[data-dw=box]:has([aria-invalid=true]),
[data-dw=box]:has([aria-invalid=true]):hover { border-color: var(--dw-error) !important; }
[data-dw=box]:not([data-dw-chip]) > div { height: 100%; }

[data-dw=input] {
  box-sizing: border-box !important;
  width: 100% !important;
  min-width: 0;
  height: 100% !important;
  margin: 0 !important;
  padding: 0 var(--dw-field-pad-x) !important;
  background: transparent !important;
  border: 0 !important;
  border-radius: 0 !important;
  outline: none !important;
  color: var(--dw-field-text) !important;
  caret-color: var(--dw-field-text);
  font-family: var(--dw-font) !important;
  font-size: var(--dw-field-size) !important;
  font-weight: var(--dw-field-weight, 400) !important;
  line-height: 1.5 !important;
  letter-spacing: normal !important;
}
[data-dw=input]::placeholder,
[data-dw=input]:focus::placeholder {
  color: var(--dw-placeholder) !important;
  opacity: 1 !important;
}
[data-dw=input]:-webkit-autofill,
[data-dw=input]:-webkit-autofill:hover,
[data-dw=input]:-webkit-autofill:focus {
  -webkit-text-fill-color: var(--dw-field-text) !important;
  caret-color: var(--dw-field-text);
  transition: background-color 99999s ease-out 0s !important;
}

/* phone: plain "+1" prefix like the site forms, no flag */
[data-dw=dial] {
  align-self: stretch;
  display: flex !important;
  align-items: center !important;
  margin: 0 !important;
  padding: 0 0 0 var(--dw-field-pad-x) !important;
}
[data-dw=dial] img { display: none !important; }
[data-dw=dial] button {
  display: flex !important;
  align-items: center !important;
  padding: 0 !important;
  background: transparent !important;
  color: var(--dw-dial-color, var(--dw-placeholder)) !important;
}
[data-dw=dial] button > div {
  margin: 0 !important;
  color: inherit !important;
  font-family: var(--dw-font) !important;
  font-size: var(--dw-dial-size, var(--dw-field-size)) !important;
  font-weight: var(--dw-field-weight, 400) !important;
}
[data-dw=dial] button > svg {
  width: 8px !important;
  height: 8px !important;
  margin-left: 3px !important;
  color: inherit !important;
}
[data-dw=dial] + [data-dw=input] { padding-left: var(--dw-dial-gap, 8px) !important; }

/* country: the selected-value chip reads as a plain field */
[data-dw=box][data-dw-chip] {
  justify-content: space-between !important;
  gap: 8px;
  padding: 0 var(--dw-field-pad-x) !important;
  cursor: default;
}
[data-dw-chip] > * { margin: 0 !important; }
[data-dw-chip] > .min-w-0 { flex: 1 1 auto; display: flex; align-items: center; }
[data-dw-chip] .truncate { color: var(--dw-chip-text, var(--dw-field-text)) !important; }
[data-dw-chip] button {
  display: flex !important;
  padding: 0 !important;
  background: transparent !important;
  color: var(--dw-placeholder) !important;
  cursor: pointer;
}
[data-dw-chip] button svg { width: 14px !important; height: 14px !important; color: inherit !important; }
[data-dw-chip] button:hover { color: var(--dw-field-text) !important; }

/* field-level validation message */
[data-dw=field-error] {
  margin-top: var(--dw-error-gap, 6px) !important;
  align-items: flex-start !important;
}
[data-dw=field-error] > svg { display: none !important; }
[data-dw=field-error] > div {
  margin: 0 !important;
  color: var(--dw-error) !important;
  font-family: var(--dw-font) !important;
  font-size: var(--dw-error-size, 13px) !important;
  font-weight: 400 !important;
  line-height: 1.4 !important;
}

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
