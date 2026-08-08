import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
  const page = await context.newPage();

  console.log('Logging in to API...');
  const authResponse = await page.request.post('http://localhost:5042/api/auth/login', {
    data: { username: 'admin', password: 'admin123' },
  });
  const authData = await authResponse.json();
  const token = authData.token;
  console.log('Logged in successfully!');

  // 1. Create Quotation for Service Request 2
  console.log('Creating Quotation for Service Request 2...');
  const createQRes = await page.request.post('http://localhost:5042/api/quotations', {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      serviceRequestId: 2,
      discountAmountAed: 0,
      validityDays: 30,
      notes: "Main drum motor VFD drive replacement and circuit breaker inspection.",
      items: [
        { itemDescription: "Electrolux Inverter Motor Control Board 5.5kW", quantity: 1, unitPriceAed: 2450.00 },
        { itemDescription: "Industrial Electrical Circuit Inspection & Calibration", quantity: 1, unitPriceAed: 650.00 }
      ]
    }
  });

  const qText = await createQRes.text();
  console.log('Create Quotation HTTP Status:', createQRes.status());
  console.log('Create Quotation Body:', qText);

  if (!createQRes.ok()) {
    process.exit(1);
  }

  const createdQ = JSON.parse(qText);

  // 2. Approve Quotation 1 (PATCH status: 3 -> Approved)
  console.log('Approving Quotation (Status: 3)...');
  const patchRes = await page.request.patch(`http://localhost:5042/api/quotations/${createdQ.id}/status`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { status: 3 } // 3 = Approved
  });
  console.log('Approve Quotation HTTP Status:', patchRes.status());

  // 3. Create Invoice 1 from Quotation 1
  console.log('Creating Invoice from Quotation...');
  const createInvRes = await page.request.post('http://localhost:5042/api/invoices', {
    headers: { Authorization: `Bearer ${token}` },
    data: { quotationId: createdQ.id, paymentTermsDays: 30 }
  });
  const invText = await createInvRes.text();
  console.log('Create Invoice HTTP Status:', createInvRes.status());
  console.log('Create Invoice Body:', invText);

  if (!createInvRes.ok()) {
    process.exit(1);
  }

  const createdInv = JSON.parse(invText);

  // 4. Download Quotation PDF
  console.log(`Downloading Quotation ${createdQ.id} PDF...`);
  const qPdfRes = await page.request.get(`http://localhost:5042/api/quotations/${createdQ.id}/pdf`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const qBuffer = await qPdfRes.body();
  const qPath = path.resolve('docs/ui/reviews/downloaded_quotation_1.pdf');
  fs.writeFileSync(qPath, qBuffer);
  console.log(`Saved Quotation PDF (${qBuffer.length} bytes) to ${qPath}`);

  // 5. Download Invoice PDF
  console.log(`Downloading Invoice ${createdInv.id} PDF...`);
  const iPdfRes = await page.request.get(`http://localhost:5042/api/invoices/${createdInv.id}/pdf`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const iBuffer = await iPdfRes.body();
  const iPath = path.resolve('docs/ui/reviews/downloaded_invoice_1.pdf');
  fs.writeFileSync(iPath, iBuffer);
  console.log(`Saved Invoice PDF (${iBuffer.length} bytes) to ${iPath}`);

  await browser.close();
  console.log('All PDF downloads completed successfully!');
})();
