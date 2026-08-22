const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const UI_URL = 'http://localhost:3000';
const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/91ce427d-675d-45a2-8e8d-a7e99615aeea';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

  try {
    // 1. Login as technician
    await page.goto(`${UI_URL}/login`, { waitUntil: 'networkidle0' });
    await page.type('input[type="text"]', 'tech.ahmed');
    await page.type('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle0' });

    // 2. Navigate to active job
    await page.goto(`${UI_URL}/tech/jobs/45`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));

    // 3. Open Create Final Invoice & Complete Job Modal
    const invoiceBtn = await page.waitForSelector('button ::-p-text(CREATE FINAL INVOICE & COMPLETE JOB)');
    await invoiceBtn.click();
    await new Promise(r => setTimeout(r, 800));

    // Scroll modal dialog to bottom to view Commercial Engine and action buttons
    await page.evaluate(() => {
      const modalDialog = document.querySelector('.max-h-\\[92vh\\]');
      if (modalDialog) {
        modalDialog.scrollTop = modalDialog.scrollHeight;
      }
    });
    await new Promise(r => setTimeout(r, 500));

    const bottomModalPath = path.join(ARTIFACT_DIR, 'modal_refined_bottom_engine.png');
    await page.screenshot({ path: bottomModalPath, fullPage: false });
    console.log(`✓ Bottom calculation engine and action button captured: ${bottomModalPath}`);

  } finally {
    await browser.close();
  }
})();
