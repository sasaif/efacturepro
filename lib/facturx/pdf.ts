import { PDFDocument, RGB, StandardFonts, rgb } from "pdf-lib";
import { computeTotals } from "@/lib/facturx/totals";
import { PROFILE_META } from "@/lib/facturx/profiles";
import { formatDateFr, formatEurPdf } from "@/lib/utils";
import type { InvoiceData } from "@/types";

const INDIGO = rgb(0.22, 0.31, 0.67);
const SLATE = rgb(0.2, 0.23, 0.3);
const MUTED = rgb(0.42, 0.45, 0.52);
const LINE = rgb(0.89, 0.91, 0.94);
const GREEN = rgb(0.09, 0.55, 0.38);
const BG = rgb(0.97, 0.98, 0.99);

function drawText(
  page: ReturnType<PDFDocument["addPage"]>,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  text: string,
  x: number,
  y: number,
  size: number,
  color: RGB = SLATE
) {
  page.drawText(sanitize(text), { x, y, size, font, color });
}

function sanitize(text: string) {
  return text
    .replace(/[\u00A0\u202F\u2007\u2009]/g, " ")
    .replace(/€/g, "EUR")
    .replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\u00FF]/g, "");
}

export async function buildVisualInvoicePdf(invoice: InvoiceData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const totals = computeTotals(invoice);
  const { width, height } = page.getSize();

  page.drawRectangle({ x: 0, y: height - 92, width, height: 92, color: INDIGO });
  drawText(page, bold, invoice.seller.name || "Emetteur", 40, height - 42, 16, rgb(1, 1, 1));
  drawText(
    page,
    font,
    invoice.seller.siret ? `SIRET ${invoice.seller.siret}` : "Facture electronique Factur-X",
    40,
    height - 62,
    10,
    rgb(0.8, 0.85, 1)
  );
  drawText(page, bold, invoice.typeCode === "381" ? "AVOIR" : "FACTURE", 430, height - 42, 18, rgb(1, 1, 1));
  drawText(page, font, invoice.number, 430, height - 62, 11, rgb(0.85, 0.88, 1));

  let y = height - 130;
  drawText(page, bold, "EMETTEUR", 40, y, 8, MUTED);
  drawText(page, bold, "DESTINATAIRE", 320, y, 8, MUTED);
  y -= 16;
  drawText(page, bold, invoice.seller.name, 40, y, 12);
  drawText(page, bold, invoice.buyer.name, 320, y, 12);
  y -= 14;
  const sellerLines = [
    invoice.seller.address.line1,
    `${invoice.seller.address.postalCode} ${invoice.seller.address.city}`.trim(),
    invoice.seller.siret ? `SIRET ${invoice.seller.siret}` : "",
    invoice.seller.vatNumber ? `TVA ${invoice.seller.vatNumber}` : "",
    invoice.seller.email ?? "",
  ].filter(Boolean);
  const buyerLines = [
    invoice.buyer.address.line1,
    `${invoice.buyer.address.postalCode} ${invoice.buyer.address.city}`.trim(),
    invoice.buyer.siret ? `SIRET ${invoice.buyer.siret}` : "",
    invoice.buyer.vatNumber ? `TVA ${invoice.buyer.vatNumber}` : "",
    invoice.buyer.email ?? "",
  ].filter(Boolean);

  sellerLines.forEach((line, i) => drawText(page, font, line, 40, y - i * 13, 9, MUTED));
  buyerLines.forEach((line, i) => drawText(page, font, line, 320, y - i * 13, 9, MUTED));

  y -= Math.max(sellerLines.length, buyerLines.length) * 13 + 28;
  page.drawRectangle({ x: 40, y: y - 8, width: width - 80, height: 36, color: BG });
  drawText(page, font, `Date : ${formatDateFr(invoice.issueDate)}`, 50, y + 8, 9);
  drawText(page, font, `Echeance : ${invoice.dueDate ? formatDateFr(invoice.dueDate) : "—"}`, 220, y + 8, 9);
  drawText(page, font, `Profil : ${PROFILE_META[invoice.profile].short}`, 400, y + 8, 9);

  y -= 40;
  const cols = [40, 210, 300, 370, 450];
  ["Description", "Qte", "P.U. HT", "TVA", "Total HT"].forEach((h, i) => {
    drawText(page, bold, h, cols[i], y, 8, MUTED);
  });
  y -= 8;
  page.drawLine({ start: { x: 40, y }, end: { x: width - 40, y }, thickness: 0.6, color: LINE });
  y -= 16;

  for (const line of invoice.lines) {
    if (y < 180) break;
    const net = line.quantity * line.unitPrice;
    drawText(page, font, line.description.slice(0, 36), 40, y, 9);
    drawText(page, font, String(line.quantity), 210, y, 9);
    drawText(page, font, formatEurPdf(line.unitPrice), 300, y, 9);
    drawText(page, font, `${line.vatRate} %`, 370, y, 9);
    drawText(page, font, formatEurPdf(net), 450, y, 9);
    y -= 16;
  }

  y -= 10;
  page.drawLine({ start: { x: 340, y }, end: { x: width - 40, y }, thickness: 0.6, color: LINE });
  y -= 18;
  const rows: [string, string, boolean?][] = [
    ["Total HT", formatEurPdf(totals.lineTotal)],
    ["TVA", formatEurPdf(totals.taxTotal)],
    ["Total TTC", formatEurPdf(totals.grandTotal), true],
    ["Net a payer", formatEurPdf(totals.duePayable), true],
  ];
  for (const [label, value, emph] of rows) {
    drawText(page, emph ? bold : font, label, 360, y, 10, emph ? INDIGO : MUTED);
    drawText(page, emph ? bold : font, value, 470, y, 10, emph ? INDIGO : SLATE);
    y -= 16;
  }

  if (invoice.seller.iban) {
    y -= 12;
    drawText(page, bold, "Reglement", 40, y, 9, MUTED);
    y -= 14;
    drawText(page, font, `IBAN ${invoice.seller.iban}`, 40, y, 9);
    if (invoice.seller.bic) drawText(page, font, `BIC ${invoice.seller.bic}`, 280, y, 9);
  }

  page.drawRectangle({ x: 40, y: 36, width: 10, height: 10, color: GREEN });
  drawText(
    page,
    font,
    `Genere par eFacturePro · Factur-X ${PROFILE_META[invoice.profile].label} · XML CII embarque`,
    56,
    38,
    8,
    MUTED
  );

  pdf.setTitle(`Facture ${invoice.number}`);
  pdf.setAuthor(invoice.seller.name);
  pdf.setSubject("Facture Factur-X");
  pdf.setCreator("eFacturePro");
  pdf.setLanguage("fr-FR");

  return pdf.save();
}

/** Fallback d'embarquement XML si la lib officielle n'est pas disponible. */
export async function embedXmlFallback(pdfBytes: Uint8Array, xml: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(pdfBytes);
  await pdf.attach(new TextEncoder().encode(xml), "factur-x.xml", {
    mimeType: "text/xml",
    description: "Factur-X XML invoice",
    creationDate: new Date(),
    modificationDate: new Date(),
  });
  return pdf.save();
}
