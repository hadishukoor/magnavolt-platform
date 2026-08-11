export type InvoiceStatus = 'Unpaid' | 'Paid' | 'Overdue' | 'Cancelled' | number;

export interface InvoiceItemDto {
  id: number;
  itemDescription: string;
  quantity: number;
  unitPriceAed: number;
  lineTotalAed: number;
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
  createdAt: string;
}

export interface UpdateInvoiceStatusDto {
  status: number; // 0=Unpaid, 1=Paid, 2=Overdue, 3=Cancelled
}
