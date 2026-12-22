import "server-only";
import { storefrontRequest } from "./client";
import {
  IMAGE_FIELDS,
  MONEY_FIELDS,
  fulfillmentFields,
  readFulfillment,
  toImage,
  toMoney,
  type RawFulfillment,
  type RawImage,
} from "./fragments";
import type { Cart, CartResult, Money, StorefrontConfig } from "./types";

// The cart lives in Shopify. Every item is added as its own exact variant and
// stays its own line: nothing is bundled, substituted or added on the buyer's
// behalf, so music lines reach checkout exactly as the store lists them.

const VARIANT_ID = /^gid:\/\/shopify\/ProductVariant\/\d+$/;
const LINE_ID = /^gid:\/\/shopify\/CartLine\/[A-Za-z0-9-]+(\?cart=[A-Za-z0-9_-]+)?$/;
const CART_ID = /^gid:\/\/shopify\/Cart\/[A-Za-z0-9_-]+(\?key=[A-Za-z0-9]+)?$/;

export const isVariantId = (value: unknown): value is string => typeof value === "string" && VARIANT_ID.test(value);
export const isLineId = (value: unknown): value is string => typeof value === "string" && LINE_ID.test(value);
export const isCartId = (value: unknown): value is string => typeof value === "string" && CART_ID.test(value);

type RawCart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: Money };
  lines: {
    nodes: {
      id: string;
      quantity: number;
      cost: { totalAmount: Money; amountPerQuantity: Money };
      merchandise: {
        id: string;
        title: string;
        availableForSale: boolean;
        image: RawImage | null;
        product: RawFulfillment & { handle: string; featuredImage: RawImage | null };
      };
    }[];
  };
};

type UserError = { message: string; code?: string | null };
type Payload = { cart: RawCart | null; userErrors: UserError[]; warnings?: { message: string }[] };

function cartFields(config: StorefrontConfig): string {
  return `
    id checkoutUrl totalQuantity
    cost { subtotalAmount { ${MONEY_FIELDS} } }
    lines(first: 100) { nodes {
      id quantity
      cost { totalAmount { ${MONEY_FIELDS} } amountPerQuantity { ${MONEY_FIELDS} } }
      merchandise { ... on ProductVariant {
        id title availableForSale
        image { ${IMAGE_FIELDS} }
        product { handle title featuredImage { ${IMAGE_FIELDS} } ${fulfillmentFields(config)} }
      } }
    } }
  `;
}

function toCart(raw: RawCart, config: StorefrontConfig): Cart {
  return {
    id: raw.id,
    checkoutUrl: raw.checkoutUrl,
    totalQuantity: raw.totalQuantity,
    subtotal: toMoney(raw.cost.subtotalAmount),
    lines: raw.lines.nodes
      .filter((line) => line.merchandise?.id)
      .map((line) => {
        const { product } = line.merchandise;
        const { title, shipDate, preorder } = readFulfillment(product, config);
        return {
          id: line.id,
          quantity: line.quantity,
          variantId: line.merchandise.id,
          variantTitle: line.merchandise.title,
          productHandle: product.handle,
          productTitle: title,
          image: toImage(line.merchandise.image) ?? toImage(product.featuredImage),
          availableForSale: line.merchandise.availableForSale,
          unitPrice: toMoney(line.cost.amountPerQuantity),
          lineTotal: toMoney(line.cost.totalAmount),
          shipDate,
          preorder,
          shipNote: null,
        };
      }),
  };
}

function toResult(payload: Payload, config: StorefrontConfig): CartResult {
  const message = payload.userErrors[0]?.message ?? payload.warnings?.[0]?.message ?? null;
  return { cart: payload.cart ? toCart(payload.cart, config) : null, error: message };
}

export async function getCart(
  config: StorefrontConfig,
  cartId: string,
  buyerIp?: string | null,
): Promise<Cart | null> {
  if (!isCartId(cartId)) return null;
  const data = await storefrontRequest<{ cart: RawCart | null }>(
    config,
    `query Cart($id: ID!) { cart(id: $id) { ${cartFields(config)} } }`,
    { variables: { id: cartId }, buyerIp },
  );
  return data.cart ? toCart(data.cart, config) : null;
}

export async function createCart(
  config: StorefrontConfig,
  variantId: string,
  quantity: number,
  buyerIp?: string | null,
): Promise<CartResult> {
  const data = await storefrontRequest<{ cartCreate: Payload }>(
    config,
    `mutation CartCreate($input: CartInput!) {
      cartCreate(input: $input) {
        cart { ${cartFields(config)} }
        userErrors { message code }
        warnings { message }
      }
    }`,
    {
      variables: {
        input: {
          lines: [{ merchandiseId: variantId, quantity }],
          buyerIdentity: { countryCode: config.countryCode },
        },
      },
      buyerIp,
    },
  );
  return toResult(data.cartCreate, config);
}

export async function addLine(
  config: StorefrontConfig,
  cartId: string,
  variantId: string,
  quantity: number,
  buyerIp?: string | null,
): Promise<CartResult> {
  const data = await storefrontRequest<{ cartLinesAdd: Payload }>(
    config,
    `mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart { ${cartFields(config)} }
        userErrors { message code }
        warnings { message }
      }
    }`,
    { variables: { cartId, lines: [{ merchandiseId: variantId, quantity }] }, buyerIp },
  );
  return toResult(data.cartLinesAdd, config);
}

export async function updateLine(
  config: StorefrontConfig,
  cartId: string,
  lineId: string,
  quantity: number,
  buyerIp?: string | null,
): Promise<CartResult> {
  const data = await storefrontRequest<{ cartLinesUpdate: Payload }>(
    config,
    `mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
      cartLinesUpdate(cartId: $cartId, lines: $lines) {
        cart { ${cartFields(config)} }
        userErrors { message code }
        warnings { message }
      }
    }`,
    { variables: { cartId, lines: [{ id: lineId, quantity }] }, buyerIp },
  );
  return toResult(data.cartLinesUpdate, config);
}

export async function removeLine(
  config: StorefrontConfig,
  cartId: string,
  lineId: string,
  buyerIp?: string | null,
): Promise<CartResult> {
  const data = await storefrontRequest<{ cartLinesRemove: Payload }>(
    config,
    `mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
        cart { ${cartFields(config)} }
        userErrors { message code }
        warnings { message }
      }
    }`,
    { variables: { cartId, lineIds: [lineId] }, buyerIp },
  );
  return toResult(data.cartLinesRemove, config);
}
