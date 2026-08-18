export type FacturxProfile = "minimum" | "basicwl" | "basic" | "en16931" | "extended";

/** États Stripe synchronisés dans Supabase. `premium` = alias historique de `active`. */
export type SubscriptionStatus = "free" | "active" | "canceled" | "past_due" | "premium";

export type BillingInterval = "monthly" | "yearly";

export type InvoiceTypeCode = "380" | "381" | "384" | "389";

export type VatCategory = "S" | "Z" | "E" | "AE" | "K" | "G" | "O";

export interface Address {
  line1: string;
  line2?: string;
  postalCode: string;
  city: string;
  country: string;
}

export interface Party {
  name: string;
  siren?: string;
  siret?: string;
  vatNumber?: string;
  email?: string;
  phone?: string;
  contactName?: string;
  address: Address;
  iban?: string;
  bic?: string;
}

export interface InvoiceLine {
  id: string;
  description: string;
  quantity: number;
  unitCode: string;
  unitPrice: number;
  vatRate: number;
  vatCategory: VatCategory;
  sellerAssignedId?: string;
}

export interface InvoiceTotals {
  lineTotal: number;
  taxBasis: number;
  taxTotal: number;
  grandTotal: number;
  prepaid: number;
  duePayable: number;
  vatBreakdown: VatBreakdown[];
}

export interface VatBreakdown {
  rate: number;
  category: VatCategory;
  basis: number;
  tax: number;
}

export interface InvoiceData {
  number: string;
  typeCode: InvoiceTypeCode;
  issueDate: string;
  dueDate?: string;
  currency: string;
  profile: FacturxProfile;
  seller: Party;
  buyer: Party;
  lines: InvoiceLine[];
  notes?: string;
  purchaseOrderRef?: string;
  contractRef?: string;
  paymentTerms?: string;
  paymentMeansCode?: string;
  prepaid?: number;
}

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  company: Party | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  subscription_status: SubscriptionStatus;
  subscription_plan: BillingInterval | null;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
}

export interface StoredInvoice {
  id: string;
  user_id: string;
  invoice_number: string;
  profile: FacturxProfile;
  seller_name: string;
  buyer_name: string;
  grand_total: number;
  currency: string;
  issue_date: string;
  payload: InvoiceData;
  pdf_path: string | null;
  xml_path: string | null;
  created_at: string;
}

export interface SavedClient {
  id: string;
  user_id: string;
  name: string;
  party: Party;
  created_at: string;
  updated_at: string;
}

export interface Entitlements {
  isAuthenticated: boolean;
  isPremium: boolean;
  status: SubscriptionStatus;
  showAds: boolean;
  dailyLimit: number | null;
  allowedProfiles: FacturxProfile[];
  canBatch: boolean;
  canHistory: boolean;
  canSaveCompany: boolean;
  canSaveClients: boolean;
  canMultiExport: boolean;
}

export interface ValidationIssue {
  level: "error" | "warning" | "info";
  code?: string;
  message: string;
  path?: string;
}

export interface ValidationResult {
  valid: boolean;
  schematronValid?: boolean;
  flavor?: string;
  level?: string;
  issues: ValidationIssue[];
  xml?: string;
}

export type SirenErrorCode =
  | "INVALID_SIREN"
  | "INVALID_SIRET"
  | "NOT_FOUND"
  | "CLOSED"
  | "UPSTREAM";

export interface SirenError {
  code: SirenErrorCode;
  message: string;
}

export interface SirenResult {
  siren: string;
  siret?: string;
  name: string;
  tradeName?: string;
  vatNumber?: string;
  naf?: string;
  nafLabel?: string;
  address: Address;
  isActive: boolean;
  legalForm?: string;
  legalFormCode?: string;
  workforce?: string;
  createdAt?: string;
  closedAt?: string;
  source?: "recherche-entreprises" | "insee";
}

export interface SirenSearchResponse {
  results: SirenResult[];
  warning?: SirenError;
  error?: SirenError;
}

export interface PaPlatform {
  id: string;
  name: string;
  website: string;
  tagline: string;
  priceFrom: string;
  bestFor: string;
  features: string[];
  reception: boolean;
  emission: boolean;
  eReporting: boolean;
  chorusPro: boolean;
  api: boolean;
  score: number;
  highlighted?: boolean;
}
