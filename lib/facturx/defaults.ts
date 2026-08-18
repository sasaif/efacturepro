import { todayPlusDays, toIsoDate } from "@/lib/utils";
import type { InvoiceData, InvoiceLine, Party } from "@/types";

export const emptyAddress = {
  line1: "",
  postalCode: "",
  city: "",
  country: "FR",
};

export const emptyParty = (): Party => ({
  name: "",
  siren: "",
  siret: "",
  vatNumber: "",
  email: "",
  phone: "",
  contactName: "",
  address: { ...emptyAddress },
  iban: "",
  bic: "",
});

export const emptyLine = (): InvoiceLine => ({
  id: crypto.randomUUID(),
  description: "",
  quantity: 1,
  unitCode: "C62",
  unitPrice: 0,
  vatRate: 20,
  vatCategory: "S",
});

export function defaultInvoice(): InvoiceData {
  return {
    number: `FA-${new Date().getFullYear()}-001`,
    typeCode: "380",
    issueDate: toIsoDate(),
    dueDate: todayPlusDays(30),
    currency: "EUR",
    profile: "en16931",
    seller: emptyParty(),
    buyer: emptyParty(),
    lines: [
      {
        id: crypto.randomUUID(),
        description: "Prestation de conseil",
        quantity: 1,
        unitCode: "C62",
        unitPrice: 1200,
        vatRate: 20,
        vatCategory: "S",
      },
    ],
    notes: "",
    purchaseOrderRef: "",
    paymentTerms: "Paiement à 30 jours",
    paymentMeansCode: "30",
    prepaid: 0,
  };
}

export const UNIT_CODES = [
  { value: "C62", label: "Unité" },
  { value: "HUR", label: "Heure" },
  { value: "DAY", label: "Jour" },
  { value: "MON", label: "Mois" },
  { value: "KGM", label: "Kilogramme" },
  { value: "LTR", label: "Litre" },
  { value: "MTR", label: "Mètre" },
  { value: "MTK", label: "m²" },
  { value: "SET", label: "Lot" },
];

export const VAT_RATES = [0, 2.1, 5.5, 10, 20];
