import puppeteer from 'puppeteer-core';
import path from 'path';

const SCREENSHOT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/04043f8f-248b-45da-87b6-20d2ec5acee2/screenshots/audit_preview_vs_pdf';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: false, // Non-headless so Chrome built-in PDF viewer renders
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1200,1600'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 1600 });

  // 1. Log in
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.type('#gateway-username', 'admin');
  await page.type('#gateway-password', 'admin123');
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 2000));

  // 2. Open PDF direct URL in Chrome
  console.log('Navigating to PDF endpoint in Chrome...');
  await page.goto('http://localhost:5042/api/quotations/28/pdf', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 2500));

  const shotPdf = path.join(SCREENSHOT_DIR, '02_questpdf_rendered_page_28.png');
  await page.screenshot({ path: shotPdf });
  console.log('Saved:', shotPdf);

  // 3. Open Service Quotation 1 PDF
  console.log('Navigating to Service Quotation 1 PDF...');
  await page.goto('http://localhost:5042/api/quotations/1/pdf', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 2500));

  const shotPdf1 = path.join(SCREENSHOT_DIR, '04_questpdf_rendered_page_1.png');
  await page.screenshot({ path: shotPdf1 });
  console.log('Saved:', shotPdf1);

  await browser.close();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
