import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/04043f8f-248b-45da-87b6-20d2ec5acee2/screenshots/audit_preview_vs_pdf';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: false,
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

  // 2. Fetch Commercial Quotation 28 PDF with bearer token
  console.log('Fetching PDF binary with auth token...');
  const pdfBase64 = await page.evaluate(async () => {
    const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
    const res = await fetch('http://localhost:5042/api/quotations/28/pdf', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(blob);
    });
  });

  const pdfPath28 = path.join(SCREENSHOT_DIR, 'CQ-2026-0017.pdf');
  fs.writeFileSync(pdfPath28, Buffer.from(pdfBase64, 'base64'));
  console.log('Saved PDF to:', pdfPath28);

  // 3. Render PDF in an HTML container using Chrome's embedded PDF viewer
  const htmlPage = `
    <!DOCTYPE html>
    <html>
      <body style="margin: 0; padding: 20px; background: #334155; display: flex; justify-content: center;">
        <embed src="data:application/pdf;base64,${pdfBase64}#toolbar=0&navpanes=0" type="application/pdf" width="850" height="1200" style="box-shadow: 0 10px 25px rgba(0,0,0,0.5); border-radius: 8px;" />
      </body>
    </html>
  `;
  await page.setContent(htmlPage);
  await new Promise((r) => setTimeout(r, 3000));

  const shotPdf28 = path.join(SCREENSHOT_DIR, '02_questpdf_rendered_page_28.png');
  await page.screenshot({ path: shotPdf28 });
  console.log('Saved:', shotPdf28);

  // 4. Fetch Service Quotation 1 PDF
  console.log('Fetching Service Quotation 1 PDF...');
  const pdfBase64_1 = await page.evaluate(async () => {
    const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
    const res = await fetch('http://localhost:5042/api/quotations/1/pdf', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(blob);
    });
  });

  const pdfPath1 = path.join(SCREENSHOT_DIR, 'QT-2026-0001.pdf');
  fs.writeFileSync(pdfPath1, Buffer.from(pdfBase64_1, 'base64'));
  console.log('Saved PDF to:', pdfPath1);

  const htmlPage1 = `
    <!DOCTYPE html>
    <html>
      <body style="margin: 0; padding: 20px; background: #334155; display: flex; justify-content: center;">
        <embed src="data:application/pdf;base64,${pdfBase64_1}#toolbar=0&navpanes=0" type="application/pdf" width="850" height="1200" style="box-shadow: 0 10px 25px rgba(0,0,0,0.5); border-radius: 8px;" />
      </body>
    </html>
  `;
  await page.setContent(htmlPage1);
  await new Promise((r) => setTimeout(r, 3000));

  const shotPdf1 = path.join(SCREENSHOT_DIR, '04_questpdf_rendered_page_1.png');
  await page.screenshot({ path: shotPdf1 });
  console.log('Saved:', shotPdf1);

  await browser.close();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
