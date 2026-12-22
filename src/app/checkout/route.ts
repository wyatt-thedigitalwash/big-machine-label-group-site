import { NextResponse, type NextRequest } from "next/server";
import { readCart } from "@/lib/store";

// Hands the buyer to Shopify's hosted checkout. The checkout address is read
// fresh at this moment, as Shopify asks, and is never stored or shown on a page.
export const dynamic = "force-dynamic";

async function toCheckout(request: NextRequest): Promise<NextResponse> {
  const cart = await readCart();
  if (!cart || cart.lines.length === 0) {
    return NextResponse.redirect(new URL("/cart", request.url), 303);
  }
  let target: URL;
  try {
    target = new URL(cart.checkoutUrl);
  } catch {
    return NextResponse.redirect(new URL("/cart", request.url), 303);
  }
  if (target.protocol !== "https:") {
    return NextResponse.redirect(new URL("/cart", request.url), 303);
  }
  const response = NextResponse.redirect(target, 303);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export const GET = toCheckout;
export const POST = toCheckout;
