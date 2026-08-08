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

  // 1. Download Quotation PDF from backend API endpoint
  console.log('Downloading Quotation 1 PDF from API endpoint /api/quotations/1/pdf ...');
  const quotePdfResponse = await page.request.get('http://localhost:5042/api/quotations/1/pdf', {
    headers: { Authorization: `Bearer ${authData.token}` },
  });
  const quotePdfBuffer = await quotePdfResponse.body();
  const quotePdfPath = path.resolve('docs/ui/reviews/downloaded_quotation_1.pdf');
  fs.writeFileSync(quotePdfPath, quotePdfBuffer);
  console.log(`Saved Quotation PDF (${quotePdfBuffer.length} bytes) to ${quotePdfPath}`);

  // 2. Download Invoice PDF from backend API endpoint
  console.log('Downloading Invoice 1 PDF from API endpoint /api/invoices/1/pdf ...');
  const invoicePdfResponse = await page.request.get('http://localhost:5042/api/invoices/1/pdf', {
    headers: { Authorization: `Bearer ${authData.token}` },
  });
  const invoicePdfBuffer = await invoicePdfResponse.body();
  const invoicePdfPath = path.resolve('docs/ui/reviews/downloaded_invoice_1.pdf');
  fs.writeFileSync(invoicePdfPath, invoicePdfBuffer);
  console.log(`Saved Invoice PDF (${invoicePdfBuffer.length} bytes) to ${invoicePdfPath}`);

  await browser.close();
  console.log('PDF downloads completed successfully!');
})();
