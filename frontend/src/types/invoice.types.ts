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
  subtotalAed: number;
  totalAmountAed: number;
  issuedAt: string;
  items: InvoiceItemDto[];
  createdAt: string;
}

export interface UpdateInvoiceStatusDto {
  status: number; // 0=Unpaid, 1=Paid, 2=Overdue, 3=Cancelled
}
