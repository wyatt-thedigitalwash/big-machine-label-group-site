// DOM helpers for RivetSignup.tsx (canonical copy: client-sites/_rivet-eval/template):
// font filtering, theme adoption and the data-dw role tagging the theme targets.

import { RIVET_BASE_CSS } from "./rivetBase";
import type { RivetField, RivetSignupOptions, RivetView } from "./RivetSignup";

const FIELD_PATTERNS: [RivetField, RegExp][] = [
  ["first_name", /first/i],
  ["last_name", /last|surname/i],
  ["email", /e-?mail/i],
  ["phone", /phone|mobile|cell/i],
  ["zip", /zip|postal|post ?code/i],
  ["country", /country/i],
];

/* ------------------------------------------------------------------ fonts */

// Rivet's font links go to document.head. Filter only those; everything else
// passes straight through. Installed once, before the script runs.
let headFiltered = false;
export function filterRivetFontLinks() {
  if (headFiltered || typeof document === "undefined") return;
  headFiltered = true;
  const head = document.head;
  const native = head.appendChild;
  head.appendChild = function <T extends Node>(this: HTMLHeadElement, node: T): T {
    if (node instanceof HTMLLinkElement && node.hasAttribute("data-rivet-font")) return node;
    return native.call(this, node) as T;
  };
}

// Matches the whole statement. The URL itself contains semicolons
// (family=Inter:wght@400;500;600;700), so the match cannot stop at ";".
const GOOGLE_FONTS_IMPORT =
  /@import\s+(?:url\(\s*)?(["'])https:\/\/fonts\.googleapis\.com\/[^"']*\1\s*\)?[^;"']*;/g;

function withoutFontImport(css: string): string {
  const stripped = css.replace(GOOGLE_FONTS_IMPORT, "");
  // Only use the result if exactly the import went away (never mangle the sheet).
  return stripped.includes("fonts.googleapis.com") ? css : stripped;
}

// Rivet appends its <style> first and sets textContent afterwards: intercept
// that setter on the node so the @import never reaches the parser.
export function stripFontImport(root: ShadowRoot) {
  const native = root.appendChild;
  root.appendChild = function <T extends Node>(this: ShadowRoot, node: T): T {
    if (node instanceof HTMLStyleElement) {
      const desc = Object.getOwnPropertyDescriptor(Node.prototype, "textContent");
      if (desc?.set && desc.get) {
        Object.defineProperty(node, "textContent", {
          configurable: true,
          get: desc.get,
          set(value: string | null) {
            desc.set!.call(this, value ? withoutFontImport(value) : value);
          },
        });
      }
      delete (root as { appendChild?: unknown }).appendChild;
    }
    return native.call(this, node) as T;
  };
}

/* ------------------------------------------------------------------ theme */

const sheetCache = new Map<string, CSSStyleSheet>();
function sheetFor(css: string): CSSStyleSheet | null {
  try {
    let sheet = sheetCache.get(css);
    if (!sheet) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
      sheetCache.set(css, sheet);
    }
    return sheet;
  } catch {
    return null; // no constructable stylesheets: <style> fallback below
  }
}

export function applyTheme(root: ShadowRoot, theme: string) {
  if (root.host.hasAttribute("data-dw-themed")) return;
  root.host.setAttribute("data-dw-themed", "");
  const base = sheetFor(RIVET_BASE_CSS);
  const site = sheetFor(theme);
  if (base && site && "adoptedStyleSheets" in root) {
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, base, site];
    return;
  }
  const style = document.createElement("style");
  style.setAttribute("data-dw-theme", "");
  style.textContent = RIVET_BASE_CSS + "\n" + theme;
  root.appendChild(style);
}

// Rivet sizes the host itself (radius, overflow:auto). overflow:auto would clip
// the phone-code and country menus, so the host is flattened here.
export function flattenHost(host: HTMLElement) {
  host.style.borderRadius = "0";
  host.style.overflow = "visible";
  host.style.width = "100%";
  host.style.maxWidth = "100%";
  host.style.margin = "0";
}

/* --------------------------------------------------------------- decorate */

function set(el: Element | null | undefined, name: string, value: string) {
  if (el && el.getAttribute(name) !== value) el.setAttribute(name, value);
}
const text = (el: Element | null | undefined) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();

function fieldOf(cell: Element): RivetField | null {
  const labelText = text(cell.querySelector("label > div:first-child, .mb-1.text-left"));
  for (const [key, re] of FIELD_PATTERNS) if (re.test(labelText)) return key;
  if (cell.querySelector("input[type=tel]")) return "phone";
  if (cell.querySelector(".w-fit.space-x-1.border, input[role=combobox]")) return "country";
  const ph = cell.querySelector("input")?.getAttribute("placeholder") ?? "";
  if (/@/.test(ph)) return "email";
  return null;
}

// Tags every part of Rivet's DOM with a role. Idempotent; runs on every
// mutation inside the shadow root (MutationObserver callbacks run before the
// next paint, so the themed form is the first thing a visitor sees).
export function decorate(root: ShadowRoot, o: Required<Pick<RivetSignupOptions, "labels" | "header" | "requiredMark">> & RivetSignupOptions) {
  const shell = Array.from(root.children).find((el) => el.tagName === "DIV") as HTMLElement | undefined;
  if (!shell) return null;
  set(shell, "data-dw", "shell");
  set(shell, "data-dw-labels", o.labels);
  set(shell, "data-dw-header", o.header);
  // step artwork (left/right image panel)
  shell.querySelectorAll(":scope > [style*='background-image'], :scope > img").forEach((el) => set(el, "data-dw", "artwork"));

  const view: RivetView = root.querySelector("input[type=number]")
    ? "verify"
    : root.querySelector("input, [data-select-menu-option], .w-fit.space-x-1.border")
      ? "form"
      : root.querySelector(".whitespace-pre-wrap")
        ? "success"
        : "other";
  set(shell, "data-dw-view", view);

  if (view === "form") {
    const firstRow = root.querySelector(".flex-row.items-end");
    const fields = firstRow?.parentElement;
    const form = fields?.parentElement;
    set(form, "data-dw", "form");
    set(fields, "data-dw", "fields");
    if (form) {
      let headerIndex = 0;
      for (const child of Array.from(form.children)) {
        if (child === fields) break;
        if (child.classList.contains("whitespace-pre-wrap")) set(child, "data-dw", headerIndex++ === 0 ? "title" : "subtitle");
      }
      let afterActions = false;
      for (const child of Array.from(form.children)) {
        if (child === fields || child.classList.contains("whitespace-pre-wrap")) continue;
        if (child.querySelector("button.whitespace-nowrap") && !child.closest("[data-dw=fields]")) {
          set(child, "data-dw", "actions");
          set(child.querySelector("button.whitespace-nowrap"), "data-dw", "submit");
          afterActions = true;
        } else if (child.classList.contains("mt-10")) {
          set(child, "data-dw", "branding");
        } else if (child.classList.contains("italic")) {
          set(child, "data-dw", "submit-error");
        } else if (child.querySelector(".space-y-3")) {
          set(child, "data-dw", "checkboxes");
          set(child, "data-dw-place", afterActions ? "below" : "above");
        } else if (text(child) === "") {
          set(child, "data-dw", "empty");
        } else if (child.classList.contains("text-center")) {
          set(child, "data-dw", "fineprint");
          if (o.linkFixes) {
            child.querySelectorAll("a[href]").forEach((a) => {
              const to = o.linkFixes?.[a.getAttribute("href") ?? ""];
              if (to) set(a, "href", to);
            });
          }
        }
      }
    }
    root.querySelectorAll(".flex-row.items-end").forEach((row) => {
      set(row, "data-dw", "row");
      for (const cell of Array.from(row.children)) {
        if (!cell.classList.contains("max-w-full")) {
          set(cell, "data-dw", "inline-action");
          continue;
        }
        set(cell, "data-dw", "cell");
        const field = fieldOf(cell);
        if (field) set(cell, "data-dw-field", field);
        const label = cell.querySelector("label > div:first-child, .mb-1.text-left");
        const labelText = text(label);
        const required = /\*\s*$/.test(labelText);
        const name = labelText.replace(/\s*\*\s*$/, "");
        set(label, "data-dw", "label");
        if (required) set(cell, "data-dw-required", "");
        cell.querySelectorAll('[class*="border-outline-color"]').forEach((box) => set(box, "data-dw", "box"));
        const chip = cell.querySelector(".w-fit.space-x-1.border");
        if (chip) {
          set(chip, "data-dw", "box");
          set(chip, "data-dw-chip", "");
          const clear = chip.querySelector("button");
          set(clear, "aria-label", `Clear ${name.toLowerCase() || "selection"}`);
        }
        const combo = cell.querySelector("div[role=combobox]");
        const dial = combo?.closest(".flex-shrink-0");
        if (combo && dial) {
          set(dial, "data-dw", "dial");
          // Rivet points aria-labelledby at an id that does not exist.
          combo.removeAttribute("aria-labelledby");
          set(combo, "aria-label", "Country calling code");
        }
        cell.querySelectorAll(".flex.items-center.mt-2").forEach((err) => set(err, "data-dw", "field-error"));
        cell.querySelectorAll<HTMLInputElement>("input").forEach((input) => {
          set(input, "data-dw", "input");
          // The country search input sits outside Rivet's <label>, so it has no name.
          if (!input.closest("label") && name) set(input, "aria-label", name);
          const want = field ? o.placeholders?.[field] : undefined;
          if (want === undefined) return;
          const ph = want && required ? want + o.requiredMark : want;
          if (input.placeholder !== ph) input.placeholder = ph;
        });
      }
    });
  } else if (view === "verify") {
    const verify = root.querySelector(".flew");
    set(verify, "data-dw", "verify");
    verify?.querySelectorAll(".text-center > .w-full").forEach((el) => set(el, "data-dw", "verify-text"));
    verify?.querySelectorAll<HTMLInputElement>("input[type=number]").forEach((input, i, all) => {
      set(input, "data-dw", "code");
      set(input, "aria-label", `Digit ${i + 1} of ${all.length}`);
    });
    set(verify?.querySelector("button.whitespace-nowrap"), "data-dw", "submit");
    set(verify?.querySelector("p.italic"), "data-dw", "submit-error");
  } else if (view === "success") {
    root.querySelectorAll(".whitespace-pre-wrap").forEach((el, i) => set(el, "data-dw", i === 0 ? "success-title" : "success-subtitle"));
  }

  root.querySelectorAll("[role=listbox]").forEach((menu) => set(menu, "data-dw", "menu"));
  return view;
}
