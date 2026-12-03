"use client";

// Rivet inline signup widget, restyled to match the site's own form design.
// Shared across the label sites (canonical copy: client-sites/_rivet-eval/template).
//
// How Rivet's embed (cdn.rivetapp.co/widgets/inline_signup.js) works:
//   1. It reads document.currentScript.parentElement, fetches the widget config
//      and appends <link data-rivet-font> tags for the dashboard fonts to
//      document.head.
//   2. It appends a host <div> to that parent, attaches an OPEN shadow root,
//      appends a <style> (Tailwind build + a Google Fonts @import) and renders
//      the form with Preact. Dashboard colors, sizes and fonts arrive as inline
//      style="" attributes.
// React never executes a <script> written in JSX, so the tag is injected here.
//
// What this component adds, all before the first paint:
//   - drops the dashboard font downloads and the Google Fonts @import (the site
//     sets its own fonts, and they are extra third-party requests)
//   - tags Rivet's parts with stable data-dw="..." roles, so the theme never
//     depends on Rivet's utility classes
//   - adopts the base sheet + the site theme INTO the shadow root
//   - replaces the dashboard placeholders with the site's own, and gives every
//     control an accessible name
// The fine print (consent text) Rivet serves is never hidden or rewritten.

import { useEffect, useRef, useState } from "react";
import { applyTheme, decorate, filterRivetFontLinks, flattenHost, stripFontImport } from "./rivetDom";

const RIVET_CDN = "https://cdn.rivetapp.co/widgets/inline_signup.js";
// Rivet renders nothing and reports nothing when the widget id is unknown or
// the script is blocked, so give up after a while and show the fallback.
const LOAD_TIMEOUT_MS = 15000;

export type RivetField = "first_name" | "last_name" | "email" | "phone" | "zip" | "country";
export type RivetView = "loading" | "form" | "verify" | "success" | "other" | "failed";

export interface RivetSignupOptions {
  /** "sr-only" keeps Rivet's labels for screen readers only (placeholder-style forms). */
  labels?: "visible" | "sr-only";
  /** Rivet's own title/subtitle on the form step. Hide it when the page has its heading. */
  header?: "visible" | "hidden";
  /** Site placeholders, keyed by field. Omit a field to keep Rivet's; "" clears it. */
  placeholders?: Partial<Record<RivetField, string>>;
  /** Appended to the placeholder of a required field (Rivet marks them with "*"). */
  requiredMark?: string;
  /**
   * Exact fine-print link URLs to replace, e.g. a policy URL saved in the Rivet
   * dashboard that has since moved. Only the href changes, never the wording.
   */
  linkFixes?: Record<string, string>;
  /** Focus the first field once the form renders (e.g. inside a dialog). */
  autoFocus?: boolean;
}

interface Props extends RivetSignupOptions {
  widgetId: string;
  /** Site theme CSS (custom properties + layout), applied after the base sheet. */
  theme: string;
  onViewChange?: (view: RivetView) => void;
  className?: string;
  /** Classes on the wrapper while the widget loads (reserve its height). */
  loadingClassName?: string;
  /** Classes on the message shown if the widget fails to load. */
  fallbackClassName?: string;
}

/* -------------------------------------------------------------- component */

export default function RivetSignup({
  widgetId,
  theme,
  labels = "sr-only",
  header = "hidden",
  placeholders,
  requiredMark = "*",
  linkFixes,
  autoFocus = false,
  onViewChange,
  className = "",
  loadingClassName = "min-h-[420px]",
  fallbackClassName = "",
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<RivetView>("loading");
  const opts = useRef({ labels, header, placeholders, requiredMark, linkFixes, autoFocus });
  opts.current = { labels, header, placeholders, requiredMark, linkFixes, autoFocus };
  const viewCb = useRef(onViewChange);
  viewCb.current = onViewChange;

  useEffect(() => {
    viewCb.current?.(view);
  }, [view]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    filterRivetFontLinks();

    const observers: MutationObserver[] = [];
    const watch = (root: ShadowRoot) => {
      if (root.host.hasAttribute("data-dw-watched")) return;
      root.host.setAttribute("data-dw-watched", "");
      let focused = false;
      const run = () => {
        const v = decorate(root, opts.current);
        if (v) setView(v);
        if (v === "form" && opts.current.autoFocus && !focused) {
          focused = true;
          root.querySelector<HTMLInputElement>("[data-dw=input]")?.focus();
        }
      };
      const mo = new MutationObserver(run);
      mo.observe(root, { childList: true, subtree: true, characterData: true });
      observers.push(mo);
      run();
    };

    const hook = (host: HTMLElement) => {
      flattenHost(host);
      if (host.shadowRoot) {
        applyTheme(host.shadowRoot, theme);
        watch(host.shadowRoot);
        return;
      }
      const native = host.attachShadow;
      host.attachShadow = function (this: HTMLElement, init: ShadowRootInit) {
        const root = native.call(this, init);
        try {
          stripFontImport(root);
          applyTheme(root, theme);
          watch(root);
        } catch {
          /* the MutationObserver below still themes it */
        }
        delete (host as { attachShadow?: unknown }).attachShadow;
        return root;
      };
    };

    // Rivet appends its host with parent.appendChild(host): catch it there.
    const nativeAppend = container.appendChild;
    container.appendChild = function <T extends Node>(this: HTMLDivElement, node: T): T {
      if (node instanceof HTMLDivElement) {
        try {
          hook(node);
        } catch {
          /* fallback below */
        }
      }
      return nativeAppend.call(this, node) as T;
    };

    // Fallback if Rivet ever mounts differently.
    const outer = new MutationObserver(() => {
      for (const child of Array.from(container.children)) {
        if (child instanceof HTMLDivElement && child.shadowRoot) {
          flattenHost(child);
          applyTheme(child.shadowRoot, theme);
          watch(child.shadowRoot);
        }
      }
    });
    outer.observe(container, { childList: true });

    const script = document.createElement("script");
    script.src = `${RIVET_CDN}?id=${encodeURIComponent(widgetId)}`;
    script.async = true;
    script.onerror = () => setView("failed");
    container.appendChild(script);

    const timeout = window.setTimeout(() => {
      setView((v) => (v === "loading" ? "failed" : v));
    }, LOAD_TIMEOUT_MS);

    return () => {
      window.clearTimeout(timeout);
      outer.disconnect();
      observers.forEach((mo) => mo.disconnect());
      delete (container as { appendChild?: unknown }).appendChild;
      container.replaceChildren();
    };
  }, [widgetId, theme]);

  return (
    <div className={`w-full ${view === "loading" ? loadingClassName : ""} ${className}`} aria-busy={view === "loading"}>
      <div
        ref={containerRef}
        id={`rivet-inline-signup-${widgetId}`}
        data-rivet-view={view}
        role={view === "success" ? "status" : undefined}
        aria-live={view === "success" ? "polite" : undefined}
        className={`w-full transition-opacity duration-300 ${view === "loading" ? "opacity-0" : "opacity-100"}`}
      />
      {view === "failed" && (
        <p className={fallbackClassName}>
          The signup form did not load. Please refresh the page, or try again later.
        </p>
      )}
    </div>
  );
}
