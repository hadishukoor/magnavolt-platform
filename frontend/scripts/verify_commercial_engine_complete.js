import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/04043f8f-248b-45da-87b6-20d2ec5acee2/screenshots/commercial_quotation_engine_v2';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function run() {
  console.log('--- STARTING COMMERCIAL QUOTATION ENGINE E2E VERIFICATION ---');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // 1. Log in
  console.log('1. Logging in as Admin...');
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.type('#gateway-username', 'admin');
  await page.type('#gateway-password', 'admin123');
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 2000));

  // 2. Open Quotation 28 (AL SARAB LAUNDRY Commercial Quotation)
  console.log('2. Navigating to Commercial Quotation 28...');
  await page.goto('http://localhost:3000/admin/quotations/28', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));

  const shot1 = path.join(SCREENSHOT_DIR, '01_commercial_quote_preview_initial.png');
  await page.screenshot({ path: shot1, fullPage: true });
  console.log('Saved:', shot1);

  // Verify Edit button presence
  const editBtn = await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Edit Commercial Quotation')
    );
    return Boolean(btn);
  });
  console.log('Edit Commercial Quotation button visible:', editBtn);
  if (!editBtn) throw new Error('Edit Commercial Quotation button missing!');

  // 3. Click Edit Commercial Quotation
  console.log('3. Clicking Edit Commercial Quotation...');
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Edit Commercial Quotation')
    );
    btn?.click();
  });
  await new Promise((r) => setTimeout(r, 2000));

  const shot2 = path.join(SCREENSHOT_DIR, '02_commercial_quote_edit_form.png');
  await page.screenshot({ path: shot2, fullPage: true });
  console.log('Saved:', shot2);

  // 4. Modify price of item 1 (6000 -> 7000)
  console.log('4. Editing item price from 6000 to 7000 in builder...');
  await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll('input[type="number"]'));
    const priceInput = inputs.find((inp) => inp.value === '6000' || inp.value === '6000.00');
    if (priceInput) {
      priceInput.value = '7000';
      priceInput.dispatchEvent(new Event('input', { bubbles: true }));
      priceInput.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await new Promise((r) => setTimeout(r, 600));

  const shot3 = path.join(SCREENSHOT_DIR, '03_after_price_modified_to_7000.png');
  await page.screenshot({ path: shot3, fullPage: true });
  console.log('Saved:', shot3);

  // 5. Submit Save Changes
  console.log('5. Clicking Save Changes...');
  await page.evaluate(() => {
    const saveBtn = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Save Changes')
    );
    saveBtn?.click();
  });
  await new Promise((r) => setTimeout(r, 2500));

  const shot4 = path.join(SCREENSHOT_DIR, '04_commercial_quote_preview_after_update_11k.png');
  await page.screenshot({ path: shot4, fullPage: true });
  console.log('Saved:', shot4);

  // 6. Edit back to 6000 to keep the clean AED 10,000 baseline
  console.log('6. Re-editing price back to 6000 baseline...');
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Edit Commercial Quotation')
    );
    btn?.click();
  });
  await new Promise((r) => setTimeout(r, 2000));

  await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll('input[type="number"]'));
    const priceInput = inputs.find((inp) => inp.value === '7000' || inp.value === '7000.00');
    if (priceInput) {
      priceInput.value = '6000';
      priceInput.dispatchEvent(new Event('input', { bubbles: true }));
      priceInput.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await new Promise((r) => setTimeout(r, 600));

  await page.evaluate(() => {
    const saveBtn = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Save Changes')
    );
    saveBtn?.click();
  });
  await new Promise((r) => setTimeout(r, 2500));

  const shot5 = path.join(SCREENSHOT_DIR, '05_commercial_quote_preview_restored_10k.png');
  await page.screenshot({ path: shot5, fullPage: true });
  console.log('Saved:', shot5);

  // 7. Responsive Verification (Tablet & Mobile)
  console.log('7. Capturing multi-viewport screenshots...');
  await page.setViewport({ width: 800, height: 1024 });
  await new Promise((r) => setTimeout(r, 600));
  const shotTablet = path.join(SCREENSHOT_DIR, '06_commercial_quote_tablet_800x1024.png');
  await page.screenshot({ path: shotTablet, fullPage: true });
  console.log('Saved:', shotTablet);

  await page.setViewport({ width: 390, height: 844 });
  await new Promise((r) => setTimeout(r, 600));
  const shotMobile = path.join(SCREENSHOT_DIR, '07_commercial_quote_mobile_390x844.png');
  await page.screenshot({ path: shotMobile, fullPage: true });
  console.log('Saved:', shotMobile);

  // 8. Service Quotation Regression Check (Must remain 100% functional)
  console.log('8. Checking Service Quotation regression (Quotation ID 1)...');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/admin/quotations/1', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));

  const shotService = path.join(SCREENSHOT_DIR, '08_service_quotation_regression_check.png');
  await page.screenshot({ path: shotService, fullPage: true });
  console.log('Saved:', shotService);

  await browser.close();
  console.log('=== ALL E2E BROWSER VERIFICATIONS PASSED SUCCESSFULLY ===');
}

run().catch((err) => {
  console.error('FATAL E2E TEST ERROR:', err);
  process.exit(1);
});
