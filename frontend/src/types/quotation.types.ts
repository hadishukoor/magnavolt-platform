export type QuotationStatus =
  | 'Draft'
  | 'SentToCustomer'
  | 'Approved'
  | 'Rejected'
  | 'Expired'
  | 'Invoiced'
  | number;

export interface QuotationItemDto {
  id: number;
  partId?: number | null;
  itemDescription: string;
  quantity?: number | null;
  unitPriceAed?: number | null;
  lineTotalAed: number;
  itemType?: 'Part' | 'Labor' | string;
  chargeAmountAed?: number | null;
}

export interface CreateQuotationItemDto {
  partId?: number | null;
  itemDescription: string;
  quantity?: number | null;
  unitPriceAed?: number | null;
  chargeAmountAed?: number | null;
  itemType?: 'Part' | 'Labor' | string;
}

export interface QuotationDto {
  id: number;
  quotationNumber: string;
  revisionNumber: number;
  parentQuotationId?: number;
  serviceRequestId: number;
  customerId?: number;
  customerName: string;
  companyId?: number;
  companyName?: string;
  subtotalAed: number;
  discountAmountAed: number;
  taxableSubtotalAed?: number;
  isVatApplied?: boolean;
  vatRate?: number;
  vatAmountAed?: number;
  totalAmountAed: number;
  status: QuotationStatus;
  validUntil: string;
  paymentTerms?: string;
  warrantyDuration?: number;
  warrantyUnit?: string;
  warrantyDescription?: string;
  scopeSummary?: string;
  leadEngineerName?: string;
  preparedByStaffId?: number;
  preparedByStaffName?: string;
  preparedByStaffRole?: string;
  reviewedByStaffId?: number;
  reviewedByStaffName?: string;
  reviewedByStaffRole?: string;
  approvedByStaffId?: number;
  approvedByStaffName?: string;
  approvedByStaffRole?: string;
  notes?: string;
  items: QuotationItemDto[];
  createdAt: string;
  updatedAt: string;

  // New Service Request Reference & Snapshots
  serviceRequestReference?: string;
  assignedTechnicianName?: string;
  customerPhone?: string;
  customerEmail?: string;
  customerTrn?: string;
  serviceAddress?: string;
  equipmentSummary?: string;
  diagnosticFindings?: string;
  recommendedScope?: string;

  // Dynamic Actor & Signatory Details
  createdByUserId?: number;
  createdByName?: string;
  approvedByUserId?: number;
  approvedByName?: string;
  approvedAt?: string;
  signatoryName?: string;
  signatoryDesignation?: string;

  companyTrn?: string;
  tradeLicenseNumber?: string;
  companyAddress?: string;
  companyPhone?: string;
}

export interface CreateQuotationDto {
  serviceRequestId: number;
  discountAmountAed: number;
  validityDays?: number;
  isVatApplied?: boolean;
  vatRate?: number;
  paymentTerms?: string;
  warrantyDuration?: number;
  warrantyUnit?: string;
  warrantyDescription?: string;
  scopeSummary?: string;
  notes?: string;
  preparedByStaffId?: number;
  reviewedByStaffId?: number;
  approvedByStaffId?: number;
  items: CreateQuotationItemDto[];
}

export interface UpdateQuotationStatusDto {
  status: number; // 1=Draft, 2=Sent, 3=Approved, 4=Rejected, 5=Revised, 6=Invoiced
}

export interface SendEmailRequestDto {
  overrideRecipientEmail?: string;
}

export interface WhatsAppUrlResponseDto {
  recipientPhoneNumber: string;
  messageText: string;
  whatsAppUrl: string;
}

export interface CreateInvoiceFromQuotationDto {
  quotationId: number;
  paymentTermsDays?: number;
  notes?: string;
}
