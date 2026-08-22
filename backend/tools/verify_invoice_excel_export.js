const XLSX = require('xlsx');

// Mock real InvoiceDto payload matching backend response
const mockInvoices = [
  {
    id: 1,
    invoiceNumber: 'INV-2026-0001',
    quotationNumber: 'QUO-2026-0001',
    serviceRequestReference: 'SR-2026-0001',
    customerName: 'Rashid Al-Nuaimi',
    companyName: 'Al-Quoz Technical LLC',
    customerPhone: '+971 50 777 8899',
    paymentTerms: 'Credit 30 Days',
    subtotalAed: 4500.00,
    vatAmountAed: 225.00,
    totalAmountAed: 4725.00,
    amountPaidAed: 4725.00,
    balanceDueAed: 0.00,
    status: 3, // Paid
    issuedAt: '2026-08-18T10:00:00Z',
    dueDate: '2026-09-17T10:00:00Z',
  },
  {
    id: 2,
    invoiceNumber: 'INV-2026-0002',
    quotationNumber: null,
    serviceRequestReference: 'SR-2026-0004',
    customerName: 'Mansoor Al-Nuaimi',
    companyName: 'Gulf Precision Fabrication LLC',
    customerPhone: '+971 50 444 1122',
    paymentTerms: 'Due on Receipt',
    subtotalAed: 1200.00,
    vatAmountAed: 60.00,
    totalAmountAed: 1260.00,
    amountPaidAed: 500.00,
    balanceDueAed: 760.00,
    status: 2, // PartiallyPaid
    issuedAt: '2026-08-19T08:30:00Z',
    dueDate: '2026-08-19T08:30:00Z',
  },
  {
    id: 3,
    invoiceNumber: 'INV-2026-0003',
    quotationNumber: 'QUO-2026-0003',
    serviceRequestReference: 'SR-2026-0005',
    customerName: 'Khalid Al-Marri',
    companyName: 'Deira Golden Roast Coffee Roastery',
    customerPhone: '+971 52 456 7890',
    paymentTerms: 'Net 15 Days',
    subtotalAed: 850.00,
    vatAmountAed: 42.50,
    totalAmountAed: 892.50,
    amountPaidAed: 0.00,
    balanceDueAed: 892.50,
    status: 1, // Issued (Unpaid)
    issuedAt: '2026-08-20T12:00:00Z',
    dueDate: '2026-09-04T12:00:00Z',
  }
];

function getInvoiceStatusLabel(status) {
  const s = String(status).toLowerCase();
  if (s === '0' || s === 'draft') return 'Draft';
  if (s === '1' || s === 'issued') return 'Issued (Unpaid)';
  if (s === '2' || s === 'partiallypaid') return 'Partially Paid';
  if (s === '3' || s === 'paid') return 'Paid (Settled)';
  if (s === '4' || s === 'overdue') return 'Overdue';
  if (s === '5' || s === 'cancelled') return 'Cancelled';
  return String(status);
}

const data = mockInvoices.map((inv) => {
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
    'Issue Date': inv.issuedAt ? new Date(inv.issuedAt).toLocaleDateString('en-GB') : '—',
    'Due Date': inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('en-GB') : '—',
  };
});

const worksheet = XLSX.utils.json_to_sheet(data);
const colWidths = [
  { wch: 18 },
  { wch: 20 },
  { wch: 24 },
  { wch: 28 },
  { wch: 18 },
  { wch: 18 },
  { wch: 16 },
  { wch: 14 },
  { wch: 18 },
  { wch: 18 },
  { wch: 18 },
  { wch: 18 },
  { wch: 16 },
  { wch: 16 },
];
worksheet['!cols'] = colWidths;

const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, 'Invoices');

const testPath = '/tmp/test_magnavolt_invoices.xlsx';
XLSX.writeFile(workbook, testPath);

// Read back to verify valid structure
const readWb = XLSX.readFile(testPath);
console.log('Sheet Names:', readWb.SheetNames);
const sheet = readWb.Sheets['Invoices'];
const parsedRows = XLSX.utils.sheet_to_json(sheet);
console.log('Parsed Rows Count:', parsedRows.length);
console.log('First Row:', JSON.stringify(parsedRows[0], null, 2));

if (parsedRows.length === 3 && parsedRows[0]['Invoice Number'] === 'INV-2026-0001' && parsedRows[0]['Status'] === 'Paid (Settled)') {
  console.log('✅ EXCEL STRUCTURE AND VALIDATION PASSED!');
} else {
  console.error('❌ Validation failed');
  process.exit(1);
}
