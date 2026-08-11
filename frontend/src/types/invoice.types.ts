export type InvoiceStatus = 'Issued' | 'PartiallyPaid' | 'Paid' | 'Overdue' | number;

export interface InvoiceItemDto {
  id: number;
  itemDescription: string;
  quantity: number;
  unitPriceAed: number;
  lineTotalAed: number;
}

export interface InvoicePaymentDto {
  id: number;
  invoiceId: number;
  amountAed: number;
  paymentDate: string;
  paymentMethod: string;
  paymentReference?: string;
  notes?: string;
  createdAt: string;
}

export interface InvoiceDto {
  id: number;
  invoiceNumber: string;
  quotationId: number;
  quotationNumber: string;
  serviceRequestId: number;
  customerId: number;
  customerName: string;
  companyId?: number;
  companyName?: string;
  status: InvoiceStatus;
  paymentTerms: string;
  issuedAt: string;
  dueDate?: string;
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
  totalAmountAed: number;
  amountPaidAed?: number;
  balanceDueAed?: number;
  items: InvoiceItemDto[];
  payments?: InvoicePaymentDto[];
  createdAt: string;
}

export interface UpdateInvoiceStatusDto {
  status: number; // 1=Issued, 2=PartiallyPaid, 3=Paid, 4=Overdue
}
