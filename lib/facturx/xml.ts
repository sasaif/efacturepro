import { escapeXml, onlyDigits, toCiiDate, vatFromSiren } from "@/lib/utils";
import { PROFILE_META } from "@/lib/facturx/profiles";
import { computeTotals } from "@/lib/facturx/totals";
import type { InvoiceData, Party } from "@/types";

function money(n: number) {
  return n.toFixed(2);
}

function qty(n: number) {
  return n.toFixed(3);
}

function legalId(party: Party) {
  return onlyDigits(party.siret || party.siren || "");
}

function vatId(party: Party) {
  if (party.vatNumber?.trim()) return party.vatNumber.trim();
  const siren = onlyDigits(party.siren || party.siret || "").slice(0, 9);
  return siren ? vatFromSiren(siren) : "";
}

function partyBlock(party: Party, role: "seller" | "buyer", rich: boolean) {
  const id = legalId(party);
  const vat = vatId(party);
  const addr = party.address;
  const lines: string[] = [];
  lines.push(`        <ram:Name>${escapeXml(party.name)}</ram:Name>`);
  if (id) {
    lines.push(`        <ram:SpecifiedLegalOrganization>`);
    lines.push(`          <ram:ID schemeID="0002">${id}</ram:ID>`);
    lines.push(`        </ram:SpecifiedLegalOrganization>`);
  }
  if (rich && (party.contactName || party.phone || party.email)) {
    lines.push(`        <ram:DefinedTradeContact>`);
    if (party.contactName) {
      lines.push(`          <ram:PersonName>${escapeXml(party.contactName)}</ram:PersonName>`);
    }
    if (party.phone) {
      lines.push(`          <ram:TelephoneUniversalCommunication>`);
      lines.push(`            <ram:CompleteNumber>${escapeXml(party.phone)}</ram:CompleteNumber>`);
      lines.push(`          </ram:TelephoneUniversalCommunication>`);
    }
    if (party.email) {
      lines.push(`          <ram:EmailURIUniversalCommunication>`);
      lines.push(`            <ram:URIID schemeID="SMTP">${escapeXml(party.email)}</ram:URIID>`);
      lines.push(`          </ram:EmailURIUniversalCommunication>`);
    }
    lines.push(`        </ram:DefinedTradeContact>`);
  }
  lines.push(`        <ram:PostalTradeAddress>`);
  if (rich && addr.postalCode) {
    lines.push(`          <ram:PostcodeCode>${escapeXml(addr.postalCode)}</ram:PostcodeCode>`);
  }
  if (rich && addr.line1) {
    lines.push(`          <ram:LineOne>${escapeXml(addr.line1)}</ram:LineOne>`);
  }
  if (rich && addr.line2) {
    lines.push(`          <ram:LineTwo>${escapeXml(addr.line2)}</ram:LineTwo>`);
  }
  if (rich && addr.city) {
    lines.push(`          <ram:CityName>${escapeXml(addr.city)}</ram:CityName>`);
  }
  lines.push(`          <ram:CountryID>${escapeXml(addr.country || "FR")}</ram:CountryID>`);
  lines.push(`        </ram:PostalTradeAddress>`);
  if (vat && (role === "seller" || rich)) {
    lines.push(`        <ram:SpecifiedTaxRegistration>`);
    lines.push(`          <ram:ID schemeID="VA">${escapeXml(vat)}</ram:ID>`);
    lines.push(`        </ram:SpecifiedTaxRegistration>`);
  }
  return lines.join("\n");
}

function lineItems(invoice: InvoiceData) {
  return invoice.lines
    .map((line, index) => {
      const net = line.quantity * line.unitPrice;
      return `      <ram:IncludedSupplyChainTradeLineItem>
        <ram:AssociatedDocumentLineDocument>
          <ram:LineID>${index + 1}</ram:LineID>
        </ram:AssociatedDocumentLineDocument>
        <ram:SpecifiedTradeProduct>
          ${line.sellerAssignedId ? `<ram:SellerAssignedID>${escapeXml(line.sellerAssignedId)}</ram:SellerAssignedID>` : ""}
          <ram:Name>${escapeXml(line.description)}</ram:Name>
        </ram:SpecifiedTradeProduct>
        <ram:SpecifiedLineTradeAgreement>
          <ram:NetPriceProductTradePrice>
            <ram:ChargeAmount>${money(line.unitPrice)}</ram:ChargeAmount>
          </ram:NetPriceProductTradePrice>
        </ram:SpecifiedLineTradeAgreement>
        <ram:SpecifiedLineTradeDelivery>
          <ram:BilledQuantity unitCode="${escapeXml(line.unitCode || "C62")}">${qty(line.quantity)}</ram:BilledQuantity>
        </ram:SpecifiedLineTradeDelivery>
        <ram:SpecifiedLineTradeSettlement>
          <ram:ApplicableTradeTax>
            <ram:TypeCode>VAT</ram:TypeCode>
            <ram:CategoryCode>${line.vatCategory}</ram:CategoryCode>
            <ram:RateApplicablePercent>${line.vatRate.toFixed(2)}</ram:RateApplicablePercent>
          </ram:ApplicableTradeTax>
          <ram:SpecifiedTradeSettlementLineMonetarySummation>
            <ram:LineTotalAmount>${money(net)}</ram:LineTotalAmount>
          </ram:SpecifiedTradeSettlementLineMonetarySummation>
        </ram:SpecifiedLineTradeSettlement>
      </ram:IncludedSupplyChainTradeLineItem>`;
    })
    .join("\n");
}

export function invoiceToCiiXml(invoice: InvoiceData): string {
  const profile = invoice.profile;
  const guideline = PROFILE_META[profile].guideline;
  const rich = profile === "basic" || profile === "en16931" || profile === "extended";
  const withLines = profile === "basic" || profile === "en16931" || profile === "extended";
  const totals = computeTotals(invoice);
  const issue = toCiiDate(invoice.issueDate);
  const due = invoice.dueDate ? toCiiDate(invoice.dueDate) : "";
  const currency = invoice.currency || "EUR";

  const taxBlocks = totals.vatBreakdown
    .map(
      (vat) => `        <ram:ApplicableTradeTax>
          <ram:CalculatedAmount>${money(vat.tax)}</ram:CalculatedAmount>
          <ram:TypeCode>VAT</ram:TypeCode>
          <ram:BasisAmount>${money(vat.basis)}</ram:BasisAmount>
          <ram:CategoryCode>${vat.category}</ram:CategoryCode>
          <ram:RateApplicablePercent>${vat.rate.toFixed(2)}</ram:RateApplicablePercent>
        </ram:ApplicableTradeTax>`
    )
    .join("\n");

  const paymentMeans =
    rich && invoice.seller.iban
      ? `        <ram:SpecifiedTradeSettlementPaymentMeans>
          <ram:TypeCode>${escapeXml(invoice.paymentMeansCode || "30")}</ram:TypeCode>
          <ram:Information>${escapeXml(invoice.paymentTerms || "Virement bancaire")}</ram:Information>
          <ram:PayeePartyCreditorFinancialAccount>
            <ram:IBANID>${escapeXml(invoice.seller.iban.replace(/\s/g, ""))}</ram:IBANID>
          </ram:PayeePartyCreditorFinancialAccount>
          ${
            invoice.seller.bic
              ? `<ram:PayeeSpecifiedCreditorFinancialInstitution>
            <ram:BICID>${escapeXml(invoice.seller.bic.replace(/\s/g, ""))}</ram:BICID>
          </ram:PayeeSpecifiedCreditorFinancialInstitution>`
              : ""
          }
        </ram:SpecifiedTradeSettlementPaymentMeans>`
      : "";

  const notes =
    invoice.notes && rich
      ? `    <ram:IncludedNote>
      <ram:Content>${escapeXml(invoice.notes)}</ram:Content>
    </ram:IncludedNote>`
      : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice xmlns:qdt="urn:un:unece:uncefact:data:standard:QualifiedDataType:100" xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100" xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100">
  <rsm:ExchangedDocumentContext>
    <ram:GuidelineSpecifiedDocumentContextParameter>
      <ram:ID>${guideline}</ram:ID>
    </ram:GuidelineSpecifiedDocumentContextParameter>
  </rsm:ExchangedDocumentContext>
  <rsm:ExchangedDocument>
    <ram:ID>${escapeXml(invoice.number)}</ram:ID>
    <ram:TypeCode>${invoice.typeCode}</ram:TypeCode>
    <ram:IssueDateTime>
      <udt:DateTimeString format="102">${issue}</udt:DateTimeString>
    </ram:IssueDateTime>
${notes}
  </rsm:ExchangedDocument>
  <rsm:SupplyChainTradeTransaction>
${withLines ? lineItems(invoice) : ""}
    <ram:ApplicableHeaderTradeAgreement>
      <ram:SellerTradeParty>
${partyBlock(invoice.seller, "seller", rich)}
      </ram:SellerTradeParty>
      <ram:BuyerTradeParty>
${partyBlock(invoice.buyer, "buyer", rich)}
      </ram:BuyerTradeParty>
      ${
        invoice.purchaseOrderRef
          ? `<ram:BuyerOrderReferencedDocument>
        <ram:IssuerAssignedID>${escapeXml(invoice.purchaseOrderRef)}</ram:IssuerAssignedID>
      </ram:BuyerOrderReferencedDocument>`
          : ""
      }
      ${
        invoice.contractRef && rich
          ? `<ram:ContractReferencedDocument>
        <ram:IssuerAssignedID>${escapeXml(invoice.contractRef)}</ram:IssuerAssignedID>
      </ram:ContractReferencedDocument>`
          : ""
      }
    </ram:ApplicableHeaderTradeAgreement>
    <ram:ApplicableHeaderTradeDelivery/>
    <ram:ApplicableHeaderTradeSettlement>
      ${rich ? `<ram:PaymentReference>${escapeXml(invoice.number)}</ram:PaymentReference>` : ""}
      <ram:InvoiceCurrencyCode>${currency}</ram:InvoiceCurrencyCode>
${paymentMeans}
${rich ? taxBlocks : ""}
      ${
        due
          ? `<ram:SpecifiedTradePaymentTerms>
        ${invoice.paymentTerms ? `<ram:Description>${escapeXml(invoice.paymentTerms)}</ram:Description>` : ""}
        <ram:DueDateDateTime>
          <udt:DateTimeString format="102">${due}</udt:DateTimeString>
        </ram:DueDateDateTime>
      </ram:SpecifiedTradePaymentTerms>`
          : ""
      }
      <ram:SpecifiedTradeSettlementHeaderMonetarySummation>
        ${withLines ? `<ram:LineTotalAmount>${money(totals.lineTotal)}</ram:LineTotalAmount>` : ""}
        <ram:TaxBasisTotalAmount>${money(totals.taxBasis)}</ram:TaxBasisTotalAmount>
        <ram:TaxTotalAmount currencyID="${currency}">${money(totals.taxTotal)}</ram:TaxTotalAmount>
        <ram:GrandTotalAmount>${money(totals.grandTotal)}</ram:GrandTotalAmount>
        ${totals.prepaid > 0 ? `<ram:TotalPrepaidAmount>${money(totals.prepaid)}</ram:TotalPrepaidAmount>` : ""}
        <ram:DuePayableAmount>${money(totals.duePayable)}</ram:DuePayableAmount>
      </ram:SpecifiedTradeSettlementHeaderMonetarySummation>
    </ram:ApplicableHeaderTradeSettlement>
  </rsm:SupplyChainTradeTransaction>
</rsm:CrossIndustryInvoice>
`;
}

export function detectProfileFromXml(xml: string): string | null {
  const match = xml.match(
    /GuidelineSpecifiedDocumentContextParameter[\s\S]*?<ram:ID>([^<]+)<\/ram:ID>/i
  );
  return match?.[1] ?? null;
}
