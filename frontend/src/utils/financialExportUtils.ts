import {
  CustomerSoa,
  CustomerFinancialAccount,
  OutstandingInvoiceReportItem,
  PaymentHistoryReportItem,
  WorkHistoryReportItem,
} from '../types/financial.types';

function triggerCsvDownload(csvContent: string, fileName: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsv(value: unknown): string {
  if (value === null || value === undefined) return '""';
  const str = String(value).replace(/"/g, '""');
  return `"${str}"`;
}

export function exportCustomerSoaToCsv(soa: CustomerSoa) {
  const rows: string[] = [];

  // Header Block
  rows.push(['MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C'].map(escapeCsv).join(','));
  rows.push(['STATEMENT OF ACCOUNT'].map(escapeCsv).join(','));
  rows.push(['Customer / Company:', soa.account.accountName].map(escapeCsv).join(','));
  rows.push(['TRN:', soa.account.trnNumber || 'N/A'].map(escapeCsv).join(','));
  rows.push(['Period:', `${soa.statementFromDate.slice(0, 10)} to ${soa.statementToDate.slice(0, 10)}`].map(escapeCsv).join(','));
  rows.push(['Opening Balance (AED):', soa.openingBalanceAed.toFixed(2)].map(escapeCsv).join(','));
  rows.push(['Closing Balance Due (AED):', soa.closingBalanceAed.toFixed(2)].map(escapeCsv).join(','));
  rows.push('');

  // Transactions Header
  rows.push([
    'Date',
    'Transaction Type',
    'Reference #',
    'Description',
    'Job Ref',
    'Quotation Ref',
    'Payment Method',
    'Debit (AED)',
    'Credit (AED)',
    'Running Balance (AED)',
    'Status',
    'Due Date',
    'Days Overdue',
  ].map(escapeCsv).join(','));

  // Opening Balance Row
  rows.push([
    soa.statementFromDate.slice(0, 10),
    'Opening Balance',
    'OB-FORWARD',
    'Forwarded Balance as of period start',
    '',
    '',
    '',
    '',
    '',
    soa.openingBalanceAed.toFixed(2),
    'Applied',
    '',
    '0',
  ].map(escapeCsv).join(','));

  for (const tx of soa.periodTransactions) {
    rows.push([
      tx.transactionDate ? tx.transactionDate.slice(0, 10) : '',
      tx.transactionTypeLabel,
      tx.referenceNumber,
      tx.description,
      tx.jobReference || '',
      tx.quotationReference || '',
      tx.paymentMethod || '',
      tx.debitAmountAed !== undefined && tx.debitAmountAed !== null ? tx.debitAmountAed.toFixed(2) : '',
      tx.creditAmountAed !== undefined && tx.creditAmountAed !== null ? tx.creditAmountAed.toFixed(2) : '',
      tx.runningBalanceAed.toFixed(2),
      tx.status,
      tx.dueDate ? tx.dueDate.slice(0, 10) : '',
      tx.daysOverdue.toString(),
    ].map(escapeCsv).join(','));
  }

  rows.push('');
  rows.push(['AGING ANALYSIS'].map(escapeCsv).join(','));
  rows.push(['Current / Not Due', '1 - 30 Days', '31 - 60 Days', '61 - 90 Days', '90+ Days', 'Total Outstanding'].map(escapeCsv).join(','));
  rows.push([
    soa.agingSummary.currentAed.toFixed(2),
    soa.agingSummary.days1To30Aed.toFixed(2),
    soa.agingSummary.days31To60Aed.toFixed(2),
    soa.agingSummary.days61To90Aed.toFixed(2),
    soa.agingSummary.days90PlusAed.toFixed(2),
    soa.agingSummary.totalOutstandingAed.toFixed(2),
  ].map(escapeCsv).join(','));

  const csvContent = rows.join('\r\n');
  const fileName = `SOA_${soa.account.accountName.replace(/[^a-zA-Z0-9]/g, '_')}_${soa.statementToDate.slice(0, 10)}.csv`;
  triggerCsvDownload(csvContent, fileName);
}

export function exportOutstandingInvoicesToCsv(
  account: CustomerFinancialAccount,
  invoices: OutstandingInvoiceReportItem[]
) {
  const rows: string[] = [];
  rows.push(['MAGNAVOLT — OUTSTANDING INVOICES REPORT'].map(escapeCsv).join(','));
  rows.push(['Account:', account.accountName].map(escapeCsv).join(','));
  rows.push(['Total Outstanding (AED):', invoices.reduce((s, i) => s + i.balanceDueAed, 0).toFixed(2)].map(escapeCsv).join(','));
  rows.push('');

  rows.push([
    'Invoice #',
    'Issue Date',
    'Due Date',
    'Aging Status',
    'Job Ref',
    'Scope / Summary',
    'Subtotal (AED)',
    'VAT (AED)',
    'Grand Total (AED)',
    'Paid (AED)',
    'Balance Due (AED)',
  ].map(escapeCsv).join(','));

  for (const inv of invoices) {
    rows.push([
      inv.invoiceNumber,
      inv.issuedAt ? inv.issuedAt.slice(0, 10) : '',
      inv.dueDate ? inv.dueDate.slice(0, 10) : '',
      inv.daysOverdue > 0 ? `${inv.daysOverdue} Days Overdue` : 'Current',
      inv.jobReference || '',
      inv.scopeSummary || '',
      inv.subtotalAed.toFixed(2),
      inv.vatAmountAed.toFixed(2),
      inv.grandTotalAed.toFixed(2),
      inv.amountPaidAed.toFixed(2),
      inv.balanceDueAed.toFixed(2),
    ].map(escapeCsv).join(','));
  }

  const csvContent = rows.join('\r\n');
  const fileName = `Outstanding_Invoices_${account.accountName.replace(/[^a-zA-Z0-9]/g, '_')}.csv`;
  triggerCsvDownload(csvContent, fileName);
}

export function exportPaymentHistoryToCsv(
  account: CustomerFinancialAccount,
  payments: PaymentHistoryReportItem[]
) {
  const rows: string[] = [];
  rows.push(['MAGNAVOLT — PAYMENT & REMITTANCE HISTORY'].map(escapeCsv).join(','));
  rows.push(['Account:', account.accountName].map(escapeCsv).join(','));
  rows.push(['Total Cleared (AED):', payments.reduce((s, p) => s + p.amountAed, 0).toFixed(2)].map(escapeCsv).join(','));
  rows.push('');

  rows.push([
    'Payment Date',
    'Receipt # / Ref',
    'Method',
    'Invoice #',
    'Job Ref',
    'Bank Ref / Notes',
    'Amount (AED)',
  ].map(escapeCsv).join(','));

  for (const pmt of payments) {
    rows.push([
      pmt.paymentDate ? pmt.paymentDate.slice(0, 10) : '',
      pmt.receiptOrReference,
      pmt.paymentMethod,
      pmt.invoiceNumber || 'N/A',
      pmt.jobReference || '',
      pmt.paymentReference || pmt.notes || '',
      pmt.amountAed.toFixed(2),
    ].map(escapeCsv).join(','));
  }

  const csvContent = rows.join('\r\n');
  const fileName = `Payments_${account.accountName.replace(/[^a-zA-Z0-9]/g, '_')}.csv`;
  triggerCsvDownload(csvContent, fileName);
}

export function exportWorkHistoryToCsv(
  account: CustomerFinancialAccount,
  work: WorkHistoryReportItem[]
) {
  const rows: string[] = [];
  rows.push(['MAGNAVOLT — SERVICE & WORK ORDER HISTORY'].map(escapeCsv).join(','));
  rows.push(['Account:', account.accountName].map(escapeCsv).join(','));
  rows.push(['Total Jobs:', work.length.toString()].map(escapeCsv).join(','));
  rows.push('');

  rows.push([
    'Job #',
    'Service Date',
    'Service Type',
    'Status',
    'Machinery / Equipment',
    'Reported Problem',
    'Technician',
    'Invoice #',
    'Invoiced Amount (AED)',
  ].map(escapeCsv).join(','));

  for (const job of work) {
    rows.push([
      job.jobReference,
      job.serviceDate ? job.serviceDate.slice(0, 10) : '',
      job.serviceType,
      job.status,
      job.equipmentSummary || '',
      job.problemDescription || '',
      job.technicianName || '',
      job.invoiceNumber || '',
      job.invoicedAmountAed !== undefined && job.invoicedAmountAed !== null ? job.invoicedAmountAed.toFixed(2) : '',
    ].map(escapeCsv).join(','));
  }

  const csvContent = rows.join('\r\n');
  const fileName = `Work_History_${account.accountName.replace(/[^a-zA-Z0-9]/g, '_')}.csv`;
  triggerCsvDownload(csvContent, fileName);
}

export function exportAccountsListToCsv(accounts: CustomerFinancialAccount[]) {
  const rows: string[] = [];
  rows.push(['MAGNAVOLT — ACCOUNTS RECEIVABLE DIRECTORY'].map(escapeCsv).join(','));
  rows.push(['Exported At:', new Date().toISOString().slice(0, 10)].map(escapeCsv).join(','));
  rows.push('');

  rows.push([
    'Account Name',
    'Type',
    'TRN',
    'Primary Contact',
    'Phone',
    'City',
    'Payment Terms',
    'Total Invoiced (AED)',
    'Total Paid (AED)',
    'Current Balance Due (AED)',
    'Overdue Balance (AED)',
    'Open Invoices',
    'Overdue Invoices',
  ].map(escapeCsv).join(','));

  for (const acc of accounts) {
    rows.push([
      acc.accountName,
      acc.accountType,
      acc.trnNumber || '',
      acc.primaryContactName || '',
      acc.contactPhone || '',
      acc.city,
      acc.paymentTerms,
      acc.totalInvoicedAed.toFixed(2),
      acc.totalPaidAed.toFixed(2),
      acc.currentBalanceDueAed.toFixed(2),
      acc.overdueBalanceAed.toFixed(2),
      acc.openInvoicesCount.toString(),
      acc.overdueInvoicesCount.toString(),
    ].map(escapeCsv).join(','));
  }

  const csvContent = rows.join('\r\n');
  const fileName = `Accounts_Receivable_Directory_${new Date().toISOString().slice(0, 10)}.csv`;
  triggerCsvDownload(csvContent, fileName);
}
