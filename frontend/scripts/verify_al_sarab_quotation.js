import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/04043f8f-248b-45da-87b6-20d2ec5acee2/screenshots/al_sarab_commercial_quote';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // 1. Login
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.type('#gateway-username', 'admin');
  await page.type('#gateway-password', 'admin123');
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 2000));

  // 2. Navigate to Quotations List
  await page.goto('http://localhost:3000/admin/quotations', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));

  // Search for AL SARAB
  await page.type('input[placeholder*="Search quotation"]', 'AL SARAB');
  await new Promise((r) => setTimeout(r, 500));

  const listShot = path.join(SCREENSHOT_DIR, '01_al_sarab_in_quotations_ledger.png');
  await page.screenshot({ path: listShot, fullPage: false });
  console.log('Saved ledger screenshot:', listShot);

  // 3. Open Quotation Detail / Preview
  const viewLink = await page.evaluate(() => {
    const row = Array.from(document.querySelectorAll('tr')).find((r) => r.textContent?.includes('AL SARAB'));
    if (row) {
      const link = row.querySelector('a[href*="/admin/quotations/"]');
      return link ? link.href : null;
    }
    return null;
  });

  if (viewLink) {
    console.log('Navigating to detail page:', viewLink);
    await page.goto(viewLink, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1500));

    const previewShot = path.join(SCREENSHOT_DIR, '02_al_sarab_quotation_preview.png');
    await page.screenshot({ path: previewShot, fullPage: true });
    console.log('Saved quotation preview screenshot:', previewShot);
  } else {
    throw new Error('Could not find AL SARAB LAUNDRY quotation in ledger!');
  }

  await browser.close();
  console.log('Visual QA complete for AL SARAB LAUNDRY Commercial Quotation!');
}

run().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
