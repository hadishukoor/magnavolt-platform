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
  partId?: number;
  itemDescription: string;
  quantity: number;
  unitPriceAed: number;
  lineTotalAed: number;
}

export interface CreateQuotationItemDto {
  partId?: number;
  itemDescription: string;
  quantity: number;
  unitPriceAed: number;
}

export interface QuotationDto {
  id: number;
  quotationNumber: string;
  revisionNumber: number;
  parentQuotationId?: number;
  serviceRequestId: number;
  customerId: number;
  customerName: string;
  companyId?: number;
  companyName?: string;
  subtotalAed: number;
  discountAmountAed: number;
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
}

export interface CreateQuotationDto {
  serviceRequestId: number;
  discountAmountAed: number;
  validityDays: number;
  notes?: string;
  items: CreateQuotationItemDto[];
}

export interface UpdateQuotationStatusDto {
  status: number; // 0=Draft, 1=SentToCustomer, 2=Approved, 3=Rejected, 4=Expired, 5=Invoiced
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
  paymentTermsDays: number;
  notes?: string;
}
