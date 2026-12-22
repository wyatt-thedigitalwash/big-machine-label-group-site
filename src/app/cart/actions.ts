"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isLineId, isVariantId, type CartResult } from "@/lib/shopify";
import { addToCart, changeLine, readCart } from "@/lib/store";

// Every input is validated here on the server before it reaches Shopify.

const INVALID: CartResult = { cart: null, error: "That item could not be added." };

function toQuantity(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : Number.parseInt(String(value ?? ""), 10);
  return Number.isInteger(n) && n >= 0 && n <= 999 ? n : fallback;
}

/** Called from the cart drawer and add-to-cart button when scripts are running. */
export async function addItem(variantId: string, quantity: number): Promise<CartResult> {
  if (!isVariantId(variantId)) return INVALID;
  return addToCart(variantId, toQuantity(quantity, 1) || 1);
}

export async function setLineQuantity(lineId: string, quantity: number): Promise<CartResult> {
  if (!isLineId(lineId)) return { cart: await readCart(), error: null };
  return changeLine(lineId, toQuantity(quantity, 1));
}

export async function loadCart(): Promise<CartResult> {
  return { cart: await readCart(), error: null };
}

/** Plain form posts, so the store still works before or without scripts. */
export async function addItemForm(formData: FormData): Promise<void> {
  const variantId = formData.get("variantId");
  if (isVariantId(variantId)) await addToCart(variantId, toQuantity(formData.get("quantity"), 1) || 1);
  redirect("/cart");
}

export async function setLineQuantityForm(formData: FormData): Promise<void> {
  const lineId = formData.get("lineId");
  if (isLineId(lineId)) await changeLine(lineId, toQuantity(formData.get("quantity"), 1));
  revalidatePath("/cart");
}
