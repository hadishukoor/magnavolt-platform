export type InvoiceStatus = 'Draft' | 'Issued' | 'PartiallyPaid' | 'Paid' | 'Overdue' | 'Cancelled' | number;
export type InvoiceType = 'Standard' | 'QuickFix' | 'Commercial' | number;

export interface CommercialInvoiceItemInputDto {
  partId?: number | null;
  itemName?: string | null;
  itemDescription: string;
  brand?: string | null;
  model?: string | null;
  unit?: string;
  quantity: number;
  unitPriceAed: number;
  discountAmountAed?: number;
  itemType?: string;
  sortOrder?: number;
}

export interface CreateCommercialInvoiceDto {
  customerId?: number | null;
  customerName?: string | null;
  companyName?: string | null;
  customerPhone?: string | null;
  customerEmail?: string | null;
  customerTrn?: string | null;
  serviceAddress?: string | null;
  projectName?: string | null;
  customerReference?: string | null;
  attentionTo?: string | null;
  paymentTerms?: string | null;
  dueDate?: string | null;
  invoiceDate?: string | null;
  discountAmountAed?: number;
  additionalChargesAed?: number;
  additionalChargesDescription?: string | null;
  isVatApplied?: boolean;
  vatRate?: number | null;
  notes?: string | null;
  preparedByStaffId?: number | null;
  reviewedByStaffId?: number | null;
  approvedByStaffId?: number | null;
  hasBankOverride?: boolean | null;
  overrideBankName?: string | null;
  overrideBankAccountName?: string | null;
  overrideIban?: string | null;
  overrideSwiftCode?: string | null;
  items?: CommercialInvoiceItemInputDto[];
}

export interface InvoiceItemDto {
  id: number;
  partId?: number | null;
  itemDescription: string;
  quantity?: number | null;
  unitPriceAed?: number | null;
  lineTotalAed: number;
  itemType?: 'Part' | 'Labor' | string;
  chargeAmountAed?: number | null;
}

export interface InvoicePaymentDto {
  id: number;
  invoiceId: number;
  amount: number;
  amountAed?: number;
  paymentDate: string;
  paymentMethod: string;
  paymentReference?: string;
  notes?: string;
  createdAt: string;
}

export interface InvoiceDto {
  id: number;
  invoiceNumber: string;
  invoiceType?: InvoiceType;
  quotationId?: number | null;
  quotationNumber?: string | null;
  serviceRequestId?: number | null;
  serviceRequestReference?: string | null;
  customerId?: number | null;
  customerName: string;
  companyId?: number | null;
  companyName?: string | null;
  status: InvoiceStatus;
  paymentTerms: string;
  issuedAt: string;
  dueDate?: string;
  finalizedAt?: string | null;
  warrantyDuration?: number;
  warrantyUnit?: string;
  warrantyDescription?: string;
  scopeSummary?: string;
  leadEngineerName?: string;
  assignedTechnicianName?: string;
  customerPhone?: string;
  serviceAddress?: string;
  equipmentSummary?: string;
  preparedByStaffId?: number;
  preparedByStaffName?: string;
  preparedByStaffRole?: string;
  reviewedByStaffId?: number;
  reviewedByStaffName?: string;
  reviewedByStaffRole?: string;
  approvedByStaffId?: number;
  approvedByStaffName?: string;
  approvedByStaffRole?: string;

  // Dynamic Actor & Signatory Details
  createdByUserId?: number;
  createdByName?: string;
  issuedByUserId?: number;
  issuedByName?: string;
  approvedByUserId?: number;
  approvedByName?: string;
  approvedAt?: string;
  signatoryName?: string;
  signatoryDesignation?: string;

  dateOfSupply?: string;
  customerEmail?: string;
  customerTrn?: string;
  companyTrn?: string;
  tradeLicenseNumber?: string;
  companyAddress?: string;
  companyPhone?: string;
  hasBankConfigured?: boolean;

  hasBankOverride?: boolean;
  bankName?: string;
  bankAccountName?: string;
  iban?: string;
  swiftCode?: string;
  overrideBankName?: string;
  overrideBankAccountName?: string;
  overrideIban?: string;
  overrideSwiftCode?: string;
  notes?: string;
  subtotalAed: number;
  discountAmountAed?: number;
  taxableSubtotalAed?: number;
  isVatApplied?: boolean;
  vatRate?: number;
  vatAmountAed?: number;
  totalAmountAed: number;
  amountPaidAed?: number;
  balanceDueAed?: number;
  items: InvoiceItemDto[];
  payments?: InvoicePaymentDto[];
  createdAt: string;
}

export interface UpdateInvoiceStatusDto {
  status: number; // 0=Draft, 1=Issued, 2=PartiallyPaid, 3=Paid, 4=Overdue, 5=Cancelled
}

export interface UpdateInvoiceCommercialDto {
  discountAmount?: number;
  discountAmountAed?: number;
  isVatApplied: boolean;
  vatRate?: number;
  paymentTerms?: string;
  notes?: string;
}

export interface UpdateInvoiceItemsDto {
  items: {
    partId?: number | null;
    itemDescription: string;
    quantity: number;
    unitPrice: number;
  }[];
}
