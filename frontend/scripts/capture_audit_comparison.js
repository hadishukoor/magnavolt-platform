import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/04043f8f-248b-45da-87b6-20d2ec5acee2/screenshots/audit_preview_vs_pdf';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function run() {
  console.log('=== STARTING VISUAL AUDIT: FRONTEND PREVIEW VS GENERATED PDF ===');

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

  // 2. Capture Frontend Preview of Quotation 28 (Commercial)
  console.log('Capturing Frontend Preview for Quotation 28...');
  await page.goto('http://localhost:3000/admin/quotations/28', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));

  const previewElement = await page.$('.bg-white.overflow-hidden.text-slate-900.rounded-xl') || await page.$('main');
  const shotPreview = path.join(SCREENSHOT_DIR, '01_frontend_preview_commercial_28.png');
  if (previewElement) {
    await previewElement.screenshot({ path: shotPreview });
  } else {
    await page.screenshot({ path: shotPreview, fullPage: true });
  }
  console.log('Saved:', shotPreview);

  // 3. Fetch PDF binary and save to local file
  console.log('Downloading PDF for Quotation 28...');
  const pdfResponse = await page.goto('http://localhost:5042/api/quotations/28/pdf');
  const pdfBuffer = await pdfResponse.buffer();
  const pdfFilePath = path.join(SCREENSHOT_DIR, 'CQ-2026-0017.pdf');
  fs.writeFileSync(pdfFilePath, pdfBuffer);
  console.log('Saved PDF file:', pdfFilePath);

  // 4. Capture PDF rendering in HTML with PDF.js viewer
  console.log('Rendering PDF with PDF.js for visual inspection...');
  const pdfBase64 = pdfBuffer.toString('base64');
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
        <style>
          body { margin: 0; padding: 20px; background: #525659; display: flex; justify-content: center; }
          canvas { box-shadow: 0 4px 8px rgba(0,0,0,0.3); background: white; }
        </style>
      </head>
      <body>
        <canvas id="pdf-canvas"></canvas>
        <script>
          const pdfData = atob("${pdfBase64}");
          const loadingTask = pdfjsLib.getDocument({data: pdfData});
          loadingTask.promise.then(function(pdf) {
            return pdf.getPage(1);
          }).then(function(page) {
            const scale = 2.0;
            const viewport = page.getViewport({scale: scale});
            const canvas = document.getElementById('pdf-canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            const renderContext = {
              canvasContext: context,
              viewport: viewport
            };
            return page.render(renderContext).promise;
          }).then(function() {
            window.pdfRenderComplete = true;
          });
        </script>
      </body>
    </html>
  `;

  await page.setContent(htmlContent);
  await page.waitForFunction('window.pdfRenderComplete === true', { timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1000));

  const canvasElement = await page.$('#pdf-canvas');
  const shotPdf = path.join(SCREENSHOT_DIR, '02_questpdf_rendered_page_28.png');
  if (canvasElement) {
    await canvasElement.screenshot({ path: shotPdf });
  } else {
    await page.screenshot({ path: shotPdf, fullPage: true });
  }
  console.log('Saved:', shotPdf);

  // 5. Also capture Service Quotation 1 (QT-2026-0001) Frontend Preview & PDF for completeness
  console.log('Capturing Frontend Preview for Service Quotation 1...');
  await page.goto('http://localhost:3000/admin/quotations/1', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));

  const previewElement1 = await page.$('.bg-white.overflow-hidden.text-slate-900.rounded-xl');
  const shotPreview1 = path.join(SCREENSHOT_DIR, '03_frontend_preview_service_1.png');
  if (previewElement1) {
    await previewElement1.screenshot({ path: shotPreview1 });
  } else {
    await page.screenshot({ path: shotPreview1, fullPage: true });
  }
  console.log('Saved:', shotPreview1);

  console.log('Downloading PDF for Service Quotation 1...');
  const pdfResponse1 = await page.goto('http://localhost:5042/api/quotations/1/pdf');
  const pdfBuffer1 = await pdfResponse1.buffer();
  const pdfBase64_1 = pdfBuffer1.toString('base64');
  
  const htmlContent1 = `
    <!DOCTYPE html>
    <html>
      <head>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
        <style>
          body { margin: 0; padding: 20px; background: #525659; display: flex; justify-content: center; }
          canvas { box-shadow: 0 4px 8px rgba(0,0,0,0.3); background: white; }
        </style>
      </head>
      <body>
        <canvas id="pdf-canvas"></canvas>
        <script>
          const pdfData = atob("${pdfBase64_1}");
          const loadingTask = pdfjsLib.getDocument({data: pdfData});
          loadingTask.promise.then(function(pdf) {
            return pdf.getPage(1);
          }).then(function(page) {
            const scale = 2.0;
            const viewport = page.getViewport({scale: scale});
            const canvas = document.getElementById('pdf-canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            const renderContext = {
              canvasContext: context,
              viewport: viewport
            };
            return page.render(renderContext).promise;
          }).then(function() {
            window.pdfRenderComplete = true;
          });
        </script>
      </body>
    </html>
  `;

  await page.setContent(htmlContent1);
  await page.waitForFunction('window.pdfRenderComplete === true', { timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1000));

  const canvasElement1 = await page.$('#pdf-canvas');
  const shotPdf1 = path.join(SCREENSHOT_DIR, '04_questpdf_rendered_page_1.png');
  if (canvasElement1) {
    await canvasElement1.screenshot({ path: shotPdf1 });
  } else {
    await page.screenshot({ path: shotPdf1, fullPage: true });
  }
  console.log('Saved:', shotPdf1);

  await browser.close();
  console.log('=== VISUAL AUDIT CAPTURE COMPLETE ===');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
