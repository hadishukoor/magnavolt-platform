/**
 * MAGNAVOLT Financial Management & Customer SOA Domain Types
 */

export interface FinancialSummary {
  totalReceivablesAed: number;
  totalOverdueAed: number;
  totalInvoicedAed: number;
  totalCollectedAed: number;
  totalActiveAccounts: number;
  overdueAccountsCount: number;
  agingCurrentAed: number;
  aging1To30Aed: number;
  aging31To60Aed: number;
  aging61To90Aed: number;
  aging90PlusAed: number;
}

export interface CustomerFinancialAccount {
  accountId: number;
  accountType: 'Company' | 'Customer';
  accountName: string;
  tradeLicenseNumber?: string;
  trnNumber?: string;
  primaryContactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  city: string;
  address?: string;
  paymentTerms: string;
  totalInvoicedAed: number;
  totalPaidAed: number;
  currentBalanceDueAed: number;
  overdueBalanceAed: number;
  openInvoicesCount: number;
  overdueInvoicesCount: number;
  lastInvoiceDate?: string;
  lastPaymentDate?: string;
  lastServiceJobReference?: string;
}

export type FinancialTransactionType = 'Invoice' | 'Payment';

export interface SoaTransaction {
  id: number;
  transactionDate: string;
  transactionType: FinancialTransactionType;
  transactionTypeLabel: string;
  referenceNumber: string;
  description: string;
  jobReference?: string;
  quotationReference?: string;
  equipmentSummary?: string;
  paymentMethod?: string;
  debitAmountAed?: number;
  creditAmountAed?: number;
  runningBalanceAed: number;
  status: string;
  dueDate?: string;
  daysOverdue: number;
  sourceDocumentId: number;
  createdByName?: string;
}

export interface AgingSummary {
  currentAed: number;
  days1To30Aed: number;
  days31To60Aed: number;
  days61To90Aed: number;
  days90PlusAed: number;
  totalOutstandingAed: number;
}

export interface CustomerSoa {
  account: CustomerFinancialAccount;
  statementFromDate: string;
  statementToDate: string;
  openingBalanceAed: number;
  totalPeriodDebitsAed: number;
  totalPeriodCreditsAed: number;
  closingBalanceAed: number;
  periodTransactions: SoaTransaction[];
  agingSummary: AgingSummary;
  generatedAt: string;
  generatedByName: string;
}

export interface OutstandingInvoiceReportItem {
  invoiceId: number;
  invoiceNumber: string;
  issuedAt: string;
  dueDate: string;
  daysOverdue: number;
  status: string;
  jobReference?: string;
  scopeSummary?: string;
  subtotalAed: number;
  vatAmountAed: number;
  grandTotalAed: number;
  amountPaidAed: number;
  balanceDueAed: number;
}

export interface PaymentHistoryReportItem {
  paymentId: number;
  receiptOrReference: string;
  paymentDate: string;
  paymentMethod: string;
  paymentReference?: string;
  invoiceNumber?: string;
  jobReference?: string;
  amountAed: number;
  notes?: string;
}

export interface WorkHistoryReportItem {
  serviceRequestId: number;
  jobReference: string;
  serviceDate: string;
  serviceType: string;
  status: string;
  equipmentSummary?: string;
  problemDescription?: string;
  technicianName?: string;
  invoiceNumber?: string;
  invoicedAmountAed?: number;
  invoiceStatus?: string;
}
