// The one shipping line for a product, shown beside the buy button. The text
// and its end date live in src/lib/site.ts.
export default function ShippingNote({ note, preorder }: { note: string | null; preorder: boolean }) {
  if (!note) return null;
  return (
    <p
      className="font-[family-name:var(--font-body)] text-[15px] font-semibold leading-normal text-white my-7 py-1 pl-4"
      style={{ borderLeft: "2px solid #CA2125" }}
    >
      {preorder && "Pre-order. "}
      {note}
    </p>
  );
}
