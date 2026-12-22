import "server-only";
import type { StorefrontConfig } from "./types";

// Shopify releases an API version each quarter and supports it for about a
// year. Bump this once a quarter; an expired version is silently served as a
// newer one.
export const STOREFRONT_API_VERSION = "2026-10";

export class ShopifyError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ShopifyError";
  }
}

export type RequestOptions = {
  variables?: Record<string, unknown>;
  /** Cache tags. When set the response is cached; when absent it is never cached. */
  tags?: string[];
  /** Cache lifetime in seconds for this request. Defaults to the config's. */
  revalidate?: number;
  /** Visitor IP, forwarded so Shopify's bot protection sees the real buyer. */
  buyerIp?: string | null;
};

type GraphQLResponse<T> = {
  data?: T;
  errors?: { message: string; extensions?: { code?: string } }[];
};

const RETRYABLE = new Set(["THROTTLED", "INTERNAL_SERVER_ERROR", "TIMEOUT"]);

export function isConfigured(config: StorefrontConfig): boolean {
  return Boolean(config.storeDomain && (config.privateToken || config.publicToken));
}

/** First address in x-forwarded-for, which is the visitor on Vercel. */
export function buyerIpFromHeaders(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || headers.get("x-real-ip");
  return ip || null;
}

export async function storefrontRequest<T>(
  config: StorefrontConfig,
  query: string,
  { variables, tags, revalidate, buyerIp }: RequestOptions = {},
): Promise<T> {
  if (!isConfigured(config)) {
    throw new ShopifyError("Shopify is not configured");
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (config.privateToken) {
    headers["Shopify-Storefront-Private-Token"] = config.privateToken;
  } else if (config.publicToken) {
    headers["X-Shopify-Storefront-Access-Token"] = config.publicToken;
  }
  if (buyerIp) headers["Shopify-Storefront-Buyer-IP"] = buyerIp;

  const url = `https://${config.storeDomain}/api/${STOREFRONT_API_VERSION}/graphql.json`;
  const init: RequestInit & { next?: { tags: string[]; revalidate: number } } = {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  };
  if (tags?.length) {
    init.next = { tags, revalidate: revalidate ?? config.revalidateSeconds };
  } else {
    init.cache = "no-store";
  }

  // One retry with a short pause for throttling and passing server errors.
  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, init);
    } catch {
      if (attempt === 0) {
        await pause();
        continue;
      }
      throw new ShopifyError("Could not reach Shopify");
    }

    if (res.status >= 500 || res.status === 429) {
      if (attempt === 0) {
        await pause();
        continue;
      }
      throw new ShopifyError("Shopify is unavailable", res.status);
    }
    if (!res.ok) {
      throw new ShopifyError(`Shopify refused the request (${res.status})`, res.status);
    }

    const body = (await res.json()) as GraphQLResponse<T>;
    if (body.errors?.length) {
      const retry = body.errors.some((e) => RETRYABLE.has(e.extensions?.code ?? ""));
      if (retry && attempt === 0) {
        await pause();
        continue;
      }
      throw new ShopifyError(body.errors.map((e) => e.message || e.extensions?.code).join("; "), res.status);
    }
    if (!body.data) throw new ShopifyError("Shopify returned no data", res.status);
    return body.data;
  }
}

function pause(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 400 + Math.random() * 400));
}
