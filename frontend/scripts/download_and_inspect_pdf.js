import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/04043f8f-248b-45da-87b6-20d2ec5acee2/screenshots/audit_preview_vs_pdf';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function run() {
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

  // 2. Extract token from sessionStorage & fetch PDF
  console.log('Fetching Quotation 28 (CQ-2026-0017) PDF...');
  const pdfBase64 = await page.evaluate(async () => {
    const raw = sessionStorage.getItem('magnavolt_tab_session');
    const session = raw ? JSON.parse(raw) : null;
    const token = session?.token;
    const res = await fetch('http://localhost:5042/api/quotations/28/pdf', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    if (!res.ok) {
      throw new Error(`PDF Fetch failed: ${res.status} ${res.statusText}`);
    }
    const arrayBuffer = await res.arrayBuffer();
    let binary = '';
    const bytes = new Uint8Array(arrayBuffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  });

  const pdfPath28 = path.join(SCREENSHOT_DIR, 'CQ-2026-0017.pdf');
  const buffer = Buffer.from(pdfBase64, 'base64');
  fs.writeFileSync(pdfPath28, buffer);
  console.log(`Saved PDF (${buffer.length} bytes) to:`, pdfPath28);

  // 3. Fetch Quotation 1 (QT-2026-0001) PDF
  console.log('Fetching Quotation 1 (QT-2026-0001) PDF...');
  const pdfBase64_1 = await page.evaluate(async () => {
    const raw = sessionStorage.getItem('magnavolt_tab_session');
    const session = raw ? JSON.parse(raw) : null;
    const token = session?.token;
    const res = await fetch('http://localhost:5042/api/quotations/1/pdf', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    if (!res.ok) {
      throw new Error(`PDF Fetch failed: ${res.status} ${res.statusText}`);
    }
    const arrayBuffer = await res.arrayBuffer();
    let binary = '';
    const bytes = new Uint8Array(arrayBuffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  });

  const pdfPath1 = path.join(SCREENSHOT_DIR, 'QT-2026-0001.pdf');
  const buffer1 = Buffer.from(pdfBase64_1, 'base64');
  fs.writeFileSync(pdfPath1, buffer1);
  console.log(`Saved Service PDF (${buffer1.length} bytes) to:`, pdfPath1);

  await browser.close();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
