import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SUITE_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/04043f8f-248b-45da-87b6-20d2ec5acee2/screenshots/unified_document_redesign';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

if (!fs.existsSync(SUITE_DIR)) {
  fs.mkdirSync(SUITE_DIR, { recursive: true });
}

async function run() {
  console.log('=== STARTING UNIFIED DOCUMENT & PDF VERIFICATION SUITE ===');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1100 });

  // 1. Log in
  console.log('1. Logging in...');
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.type('#gateway-username', 'admin');
  await page.type('#gateway-password', 'admin123');
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 2000));

  // Helper to download PDF
  async function downloadPdf(url, filename) {
    console.log(`Downloading PDF from ${url}...`);
    const pdfBase64 = await page.evaluate(async (endpoint) => {
      const raw = sessionStorage.getItem('magnavolt_tab_session');
      const session = raw ? JSON.parse(raw) : null;
      const token = session?.token;
      const res = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`PDF Fetch failed: ${res.status} ${res.statusText}`);
      const arrayBuffer = await res.arrayBuffer();
      let binary = '';
      const bytes = new Uint8Array(arrayBuffer);
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary);
    }, url);

    const pdfPath = path.join(SUITE_DIR, filename);
    const buffer = Buffer.from(pdfBase64, 'base64');
    fs.writeFileSync(pdfPath, buffer);
    console.log(`Saved PDF (${buffer.length} bytes) to: ${pdfPath}`);
    return pdfPath;
  }

  // 2. Commercial Quotation 28 (CQ-2026-0017)
  console.log('2. Testing Commercial Quotation 28...');
  await page.goto('http://localhost:3000/admin/quotations/28', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(SUITE_DIR, '01_commercial_quote_preview_desktop.png'), fullPage: true });
  await downloadPdf('http://localhost:5042/api/quotations/28/pdf', 'CQ-2026-0017_redesigned.pdf');

  // 3. Service Quotation 1 (QT-2026-0001)
  console.log('3. Testing Service Quotation 1...');
  await page.goto('http://localhost:3000/admin/quotations/1', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(SUITE_DIR, '02_service_quote_preview_desktop.png'), fullPage: true });
  await downloadPdf('http://localhost:5042/api/quotations/1/pdf', 'QT-2026-0001_redesigned.pdf');

  // 4. Invoice 1 (INV-2026-0001)
  console.log('4. Testing Invoice 1...');
  await page.goto('http://localhost:3000/admin/invoices/1', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(SUITE_DIR, '03_invoice_preview_desktop.png'), fullPage: true });
  await downloadPdf('http://localhost:5042/api/invoices/1/pdf', 'INV-2026-0001_redesigned.pdf');

  // 5. Multi-Viewport Responsive QA for previews
  console.log('5. Capturing Tablet & Mobile responsive previews...');
  // Tablet
  await page.setViewport({ width: 800, height: 1024 });
  await page.goto('http://localhost:3000/admin/quotations/28', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(SUITE_DIR, '04_commercial_quote_preview_tablet.png'), fullPage: true });

  await page.goto('http://localhost:3000/admin/invoices/1', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(SUITE_DIR, '05_invoice_preview_tablet.png'), fullPage: true });

  // Mobile
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://localhost:3000/admin/quotations/28', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  // Close drawer backdrop if open
  await page.evaluate(() => {
    const backdrop = document.querySelector('.fixed.inset-0.bg-slate-900\\/50') || document.querySelector('.bg-slate-900\\/60');
    if (backdrop) backdrop.click();
  });
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: path.join(SUITE_DIR, '06_commercial_quote_preview_mobile.png'), fullPage: true });

  await browser.close();
  console.log('=== UNIFIED DOCUMENT & PDF SUITE COMPLETED SUCCESSFULLY ===');
}

run().catch((e) => {
  console.error('Test Suite Failed:', e);
  process.exit(1);
});
