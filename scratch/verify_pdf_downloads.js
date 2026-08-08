import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
  const page = await context.newPage();

  console.log('Logging in to API to get JWT token...');
  const authResponse = await page.request.post('http://localhost:5042/api/auth/login', {
    data: { username: 'admin', password: 'admin123' },
  });
  const authData = await authResponse.json();
  console.log('Logged in successfully!');

  // Fetch list of quotations
  const quotesRes = await page.request.get('http://localhost:5042/api/quotations', {
    headers: { Authorization: `Bearer ${authData.token}` },
  });
  const quotes = await quotesRes.json();
  const targetQuoteId = quotes && quotes.length > 0 ? quotes[0].id : 1;

  // Fetch list of invoices
  const invoicesRes = await page.request.get('http://localhost:5042/api/invoices', {
    headers: { Authorization: `Bearer ${authData.token}` },
  });
  const invoices = await invoicesRes.json();
  const targetInvoiceId = invoices && invoices.length > 0 ? invoices[0].id : 1;

  // 1. Download Quotation PDF from backend API endpoint
  console.log(`Downloading Quotation ${targetQuoteId} PDF from API endpoint /api/quotations/${targetQuoteId}/pdf ...`);
  const quotePdfResponse = await page.request.get(`http://localhost:5042/api/quotations/${targetQuoteId}/pdf`, {
    headers: { Authorization: `Bearer ${authData.token}` },
  });
  const quotePdfBuffer = await quotePdfResponse.body();
  const quotePdfPath = path.resolve('docs/ui/reviews/downloaded_quotation_1.pdf');
  fs.writeFileSync(quotePdfPath, quotePdfBuffer);
  console.log(`Saved Quotation PDF (${quotePdfBuffer.length} bytes) to ${quotePdfPath}`);

  // 2. Download Invoice PDF from backend API endpoint
  console.log(`Downloading Invoice ${targetInvoiceId} PDF from API endpoint /api/invoices/${targetInvoiceId}/pdf ...`);
  const invoicePdfResponse = await page.request.get(`http://localhost:5042/api/invoices/${targetInvoiceId}/pdf`, {
    headers: { Authorization: `Bearer ${authData.token}` },
  });
  const invoicePdfBuffer = await invoicePdfResponse.body();
  const invoicePdfPath = path.resolve('docs/ui/reviews/downloaded_invoice_1.pdf');
  fs.writeFileSync(invoicePdfPath, invoicePdfBuffer);
  console.log(`Saved Invoice PDF (${invoicePdfBuffer.length} bytes) to ${invoicePdfPath}`);

  await browser.close();
  console.log('PDF downloads completed successfully!');
})();
