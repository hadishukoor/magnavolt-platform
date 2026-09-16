export interface CompanySettings {
  id: number;
  companyName: string;
  tradeLicenseNumber: string;
  trnNumber: string;
  address: string;
  city: string;
  contactPhone: string;
  contactEmail: string;
  website: string;
  logoUrl: string;

  // Master Bank Remittance Details
  bankName: string;
  bankAccountName: string;
  bankAccountNumber?: string;
  iban: string;
  bankBranch?: string;
  swiftCode: string;

  // Master Commercial Defaults
  defaultPaymentTerms: string;
  defaultWarrantyDuration: number;
  defaultWarrantyUnit: string;
  defaultWarrantyDescription: string;
  defaultCurrency: string;
  defaultFooterText: string;
  quotationFooterText: string;
  invoiceFooterText: string;

  // Management & Document Identity
  ownerName?: string;
  ownerDesignation?: string;
  managerName?: string;
  managerDesignation?: string;
  documentSignatory?: string; // "Owner" or "Manager"
}
