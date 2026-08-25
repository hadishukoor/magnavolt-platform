export type QuotationStatus =
  | 'Draft'
  | 'SentToCustomer'
  | 'Approved'
  | 'Rejected'
  | 'Revised'
  | 'Expired'
  | 'Invoiced'
  | number;

export type QuotationType = 'Service' | 'Commercial' | 1 | 2;

export interface QuotationItemDto {
  id: number;
  partId?: number | null;
  itemDescription: string;
  quantity?: number | null;
  unitPriceAed?: number | null;
  lineTotalAed: number;
  itemType?: 'Part' | 'Labor' | 'Product' | string;
  chargeAmountAed?: number | null;
  itemName?: string | null;
  brand?: string | null;
  model?: string | null;
  unit?: string;
  discountAmountAed?: number;
  sortOrder?: number;
}

export interface CreateQuotationItemDto {
  partId?: number | null;
  itemDescription: string;
  quantity?: number | null;
  unitPriceAed?: number | null;
  chargeAmountAed?: number | null;
  itemType?: 'Part' | 'Labor' | 'Product' | string;
}

export interface CommercialQuotationItemInputDto {
  partId?: number | null;
  itemName?: string;
  itemDescription: string;
  brand?: string;
  model?: string;
  unit?: string;
  quantity: number;
  unitPriceAed: number;
  discountAmountAed?: number;
  itemType?: string;
  sortOrder?: number;
}

export interface CreateCommercialQuotationDto {
  customerId?: number | null;
  customerName?: string;
  companyName?: string;
  customerPhone?: string;
  customerEmail?: string;
  customerTrn?: string;
  serviceAddress?: string;
  projectName?: string;
  customerReference?: string;
  attentionTo?: string;
  validityDays?: number;
  discountAmountAed?: number;
  additionalChargesAed?: number;
  additionalChargesDescription?: string;
  isVatApplied?: boolean;
  vatRate?: number;
  paymentTerms?: string;
  deliveryTerms?: string;
  deliveryTimeline?: string;
  warrantyDuration?: number;
  warrantyUnit?: string;
  warrantyDescription?: string;
  installationScope?: string;
  exclusions?: string;
  generalTerms?: string;
  notes?: string;
  preparedByStaffId?: number | null;
  reviewedByStaffId?: number | null;
  approvedByStaffId?: number | null;
  items: CommercialQuotationItemInputDto[];
}

export interface QuotationDto {
  id: number;
  quotationNumber: string;
  quotationType?: QuotationType;
  revisionNumber: number;
  parentQuotationId?: number;
  serviceRequestId?: number | null;
  customerId?: number;
  customerName: string;
  companyId?: number;
  companyName?: string;
  subtotalAed: number;
  discountAmountAed: number;
  additionalChargesAed?: number;
  additionalChargesDescription?: string;
  taxableSubtotalAed?: number;
  isVatApplied?: boolean;
  vatRate?: number;
  vatAmountAed?: number;
  totalAmountAed: number;
  status: QuotationStatus;
  validUntil: string;
  paymentTerms?: string;
  deliveryTerms?: string;
  deliveryTimeline?: string;
  installationScope?: string;
  exclusions?: string;
  generalTerms?: string;
  projectName?: string;
  customerReference?: string;
  attentionTo?: string;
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

  // Service Request Reference & Snapshots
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
  isAdminOverride?: boolean;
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
