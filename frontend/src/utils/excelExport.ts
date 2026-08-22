import * as XLSX from 'xlsx';
import type { InvoiceDto } from '../types/invoice.types';
import { formatUaeDate } from './dateUtils';

/**
 * Returns clean human-readable label for InvoiceStatus
 */
export function getInvoiceStatusLabel(status: number | string): string {
  const s = String(status).toLowerCase();
  if (s === '0' || s === 'draft') return 'Draft';
  if (s === '1' || s === 'issued') return 'Issued (Unpaid)';
  if (s === '2' || s === 'partiallypaid') return 'Partially Paid';
  if (s === '3' || s === 'paid') return 'Paid (Settled)';
  if (s === '4' || s === 'overdue') return 'Overdue';
  if (s === '5' || s === 'cancelled') return 'Cancelled';
  return String(status);
}

export interface InvoiceExcelRow {
  'Invoice Number': string;
  'Source Reference': string;
  'Customer Name': string;
  'Company Name': string;
  'Contact Phone': string;
  'Payment Terms': string;
  'Subtotal (AED)': number;
  'VAT (AED)': number;
  'Total Amount (AED)': number;
  'Amount Paid (AED)': number;
  'Amount Due (AED)': number;
  'Status': string;
  'Issue Date': string;
  'Due Date': string;
}

/**
 * Generates and triggers automatic download of real .xlsx spreadsheet for invoices
 */
export function exportInvoicesToExcel(invoices: InvoiceDto[], customFilename?: string): void {
  if (!invoices || invoices.length === 0) {
    throw new Error('No invoice data available to export.');
  }

  const data: InvoiceExcelRow[] = invoices.map((inv) => {
    const total = Number(inv.totalAmountAed || 0);
    const paid = Number(inv.amountPaidAed || 0);
    const due = inv.balanceDueAed !== undefined ? Number(inv.balanceDueAed) : Math.max(0, total - paid);

    return {
      'Invoice Number': inv.invoiceNumber || '—',
      'Source Reference': inv.quotationNumber || inv.serviceRequestReference || 'Direct Standard',
      'Customer Name': inv.customerName || '—',
      'Company Name': inv.companyName || '—',
      'Contact Phone': inv.customerPhone || '—',
      'Payment Terms': inv.paymentTerms || 'Standard Terms',
      'Subtotal (AED)': Number((inv.subtotalAed || 0).toFixed(2)),
      'VAT (AED)': Number((inv.vatAmountAed || 0).toFixed(2)),
      'Total Amount (AED)': Number(total.toFixed(2)),
      'Amount Paid (AED)': Number(paid.toFixed(2)),
      'Amount Due (AED)': Number(due.toFixed(2)),
      'Status': getInvoiceStatusLabel(inv.status),
      'Issue Date': inv.issuedAt ? formatUaeDate(inv.issuedAt) : '—',
      'Due Date': inv.dueDate ? formatUaeDate(inv.dueDate) : '—',
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(data);

  // Set column widths for polished presentation across Excel, Apple Numbers, and Google Sheets
  const colWidths = [
    { wch: 18 }, // Invoice Number
    { wch: 20 }, // Source Reference
    { wch: 24 }, // Customer Name
    { wch: 28 }, // Company Name
    { wch: 18 }, // Contact Phone
    { wch: 18 }, // Payment Terms
    { wch: 16 }, // Subtotal (AED)
    { wch: 14 }, // VAT (AED)
    { wch: 18 }, // Total Amount (AED)
    { wch: 18 }, // Amount Paid (AED)
    { wch: 18 }, // Amount Due (AED)
    { wch: 18 }, // Status
    { wch: 16 }, // Issue Date
    { wch: 16 }, // Due Date
  ];
  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Invoices');

  // Format: magnavolt-invoices-YYYY-MM-DD.xlsx
  const todayStr = new Date().toISOString().slice(0, 10);
  const filename = customFilename || `magnavolt-invoices-${todayStr}.xlsx`;

  XLSX.writeFile(workbook, filename);
}
