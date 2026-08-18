import { round2 } from "@/lib/utils";
import type { InvoiceData, InvoiceTotals, VatBreakdown } from "@/types";

export function computeTotals(invoice: Pick<InvoiceData, "lines" | "prepaid">): InvoiceTotals {
  const map = new Map<string, VatBreakdown>();
  let lineTotal = 0;

  for (const line of invoice.lines) {
    const net = round2(line.quantity * line.unitPrice);
    lineTotal = round2(lineTotal + net);
    const key = `${line.vatCategory}:${line.vatRate}`;
    const current = map.get(key) ?? {
      rate: line.vatRate,
      category: line.vatCategory,
      basis: 0,
      tax: 0,
    };
    current.basis = round2(current.basis + net);
    current.tax = round2(current.basis * (line.vatRate / 100));
    map.set(key, current);
  }

  const vatBreakdown = [...map.values()].sort((a, b) => b.rate - a.rate);
  const taxTotal = round2(vatBreakdown.reduce((s, v) => s + v.tax, 0));
  const grandTotal = round2(lineTotal + taxTotal);
  const prepaid = round2(invoice.prepaid ?? 0);

  return {
    lineTotal,
    taxBasis: lineTotal,
    taxTotal,
    grandTotal,
    prepaid,
    duePayable: round2(Math.max(grandTotal - prepaid, 0)),
    vatBreakdown,
  };
}
