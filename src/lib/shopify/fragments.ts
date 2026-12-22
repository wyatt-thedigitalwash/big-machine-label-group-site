import type { MetafieldRef, Money, ShopImage, StorefrontConfig, TextRun } from "./types";

// Shared GraphQL pieces and the mapping from Shopify's shapes to this module's.

export const IMAGE_FIELDS = `url altText width height`;
export const MONEY_FIELDS = `amount currencyCode`;

const SAFE_NAME = /^[A-Za-z0-9_-]{1,64}$/;

function metafieldSelection(alias: string, ref: MetafieldRef | undefined): string {
  if (!ref || !SAFE_NAME.test(ref.namespace) || !SAFE_NAME.test(ref.key)) return "";
  return `${alias}: metafield(namespace: "${ref.namespace}", key: "${ref.key}") { value }`;
}

/** Product-level selections for the optional ship date and preorder sources. */
export function fulfillmentFields(config: StorefrontConfig): string {
  return [
    metafieldSelection("shipDateField", config.shipDateMetafield),
    metafieldSelection("preorderField", config.preorderMetafield),
  ].join("\n");
}

export type RawFulfillment = {
  title: string;
  shipDateField?: { value: string } | null;
  preorderField?: { value: string } | null;
};

export function readFulfillment(
  raw: RawFulfillment,
  config: StorefrontConfig,
): { title: string; shipDate: string | null; preorder: boolean } {
  const value = raw.shipDateField?.value ?? null;
  const shipDate = value && !Number.isNaN(Date.parse(value)) ? value : null;
  const marked = config.preorderTitle?.test(raw.title) ?? false;
  const title = marked ? raw.title.replace(config.preorderTitle!, "").trim() || raw.title : raw.title;
  return { title, shipDate, preorder: marked || raw.preorderField?.value === "true" };
}

export type RawImage = { url: string; altText: string | null; width: number | null; height: number | null };

export function toImage(raw: RawImage | null | undefined): ShopImage | null {
  if (!raw?.url) return null;
  return { url: raw.url, altText: raw.altText, width: raw.width, height: raw.height };
}

export function toMoney(raw: Money): Money {
  return { amount: raw.amount, currencyCode: raw.currencyCode };
}

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
};

function decode(text: string): string {
  return text.replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/g, (m) => ENTITIES[m] ?? m);
}

const BLOCK_BREAK = /^\/?(p|div|li|ul|ol|h[1-6]|br|tr|table|blockquote)$/;

/**
 * Turn the store's description HTML into paragraphs of plain text runs, keeping
 * only bold and italic. Every tag is dropped and nothing from the store is ever
 * injected as HTML, so a description cannot run code or restyle the page.
 */
export function htmlToRichParagraphs(html: string): TextRun[][] {
  const paragraphs: TextRun[][] = [];
  let current: TextRun[] = [];
  let bold = 0;
  let italic = 0;

  const flush = () => {
    // Trim the paragraph's outer whitespace and drop it if nothing is left.
    while (current.length && !current[0].text.trim()) current.shift();
    while (current.length && !current[current.length - 1].text.trim()) current.pop();
    if (current.length) {
      current[0] = { ...current[0], text: current[0].text.trimStart() };
      const last = current.length - 1;
      current[last] = { ...current[last], text: current[last].text.trimEnd() };
      paragraphs.push(current);
    }
    current = [];
  };

  // Script and style blocks are removed whole, contents included.
  const cleaned = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "");

  for (const part of cleaned.split(/(<[^>]*>)/)) {
    if (!part) continue;
    if (part.startsWith("<")) {
      const name = part.replace(/^<\s*(\/?)\s*([a-zA-Z0-9]*)[^>]*>$/, "$1$2").toLowerCase();
      if (name === "strong" || name === "b") bold++;
      else if (name === "/strong" || name === "/b") bold = Math.max(0, bold - 1);
      else if (name === "em" || name === "i") italic++;
      else if (name === "/em" || name === "/i") italic = Math.max(0, italic - 1);
      else if (BLOCK_BREAK.test(name)) flush();
      continue;
    }
    const text = decode(part).replace(/\s+/g, " ");
    if (!text) continue;
    const prev = current[current.length - 1];
    if (prev && prev.bold === bold > 0 && prev.italic === italic > 0) {
      prev.text = (prev.text + text).replace(/ {2,}/g, " ");
    } else {
      current.push({ text, bold: bold > 0, italic: italic > 0 });
    }
  }
  flush();
  return paragraphs;
}

/** Plain-text paragraphs, for meta descriptions and structured data. */
export function htmlToParagraphs(html: string): string[] {
  return htmlToRichParagraphs(html).map((runs) => runs.map((r) => r.text).join("").replace(/ {2,}/g, " ").trim());
}
