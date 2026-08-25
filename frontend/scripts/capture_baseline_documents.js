import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const BASELINE_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/04043f8f-248b-45da-87b6-20d2ec5acee2/screenshots/baseline_documents';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

if (!fs.existsSync(BASELINE_DIR)) {
  fs.mkdirSync(BASELINE_DIR, { recursive: true });
}

async function run() {
  console.log('=== CAPTURING BASELINE DOCUMENTS (BEFORE REDESIGN) ===');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1100 });

  // 1. Log in
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.type('#gateway-username', 'admin');
  await page.type('#gateway-password', 'admin123');
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 2000));

  // 2. Capture Commercial Quotation 28 Preview
  console.log('Capturing Commercial Quotation 28 baseline preview...');
  await page.goto('http://localhost:3000/admin/quotations/28', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(BASELINE_DIR, '01_baseline_commercial_quote_28_preview.png'), fullPage: true });

  // 3. Capture Service Quotation 1 Preview
  console.log('Capturing Service Quotation 1 baseline preview...');
  await page.goto('http://localhost:3000/admin/quotations/1', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(BASELINE_DIR, '02_baseline_service_quote_1_preview.png'), fullPage: true });

  // 4. Capture Invoice 1 Preview
  console.log('Capturing Invoice 1 baseline preview...');
  await page.goto('http://localhost:3000/admin/invoices/1', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(BASELINE_DIR, '03_baseline_invoice_1_preview.png'), fullPage: true });

  // 5. Download Invoice 1 baseline PDF
  console.log('Fetching baseline Invoice 1 PDF...');
  const invoicePdfBase64 = await page.evaluate(async () => {
    const raw = sessionStorage.getItem('magnavolt_tab_session');
    const session = raw ? JSON.parse(raw) : null;
    const token = session?.token;
    const res = await fetch('http://localhost:5042/api/invoices/1/pdf', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`Invoice PDF Fetch failed: ${res.status}`);
    const arrayBuffer = await res.arrayBuffer();
    let binary = '';
    const bytes = new Uint8Array(arrayBuffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  });
  fs.writeFileSync(path.join(BASELINE_DIR, 'baseline_invoice_1.pdf'), Buffer.from(invoicePdfBase64, 'base64'));

  await browser.close();
  console.log('=== BASELINE CAPTURE COMPLETED ===');
}

run().catch((e) => {
  console.error('Error capturing baseline:', e);
  process.exit(1);
});
