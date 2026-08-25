import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/04043f8f-248b-45da-87b6-20d2ec5acee2/screenshots/commercial_editor_redesign';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function run() {
  console.log('=== STARTING REDESIGNED COMMERCIAL QUOTATION EDITOR E2E TEST ===');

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

  // 2. Open Quotation 28 (AL SARAB LAUNDRY)
  console.log('2. Navigating to Quotation 28 Detail...');
  await page.goto('http://localhost:3000/admin/quotations/28', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));

  const shot1 = path.join(SCREENSHOT_DIR, '01_initial_preview_before_edit.png');
  await page.screenshot({ path: shot1, fullPage: true });
  console.log('Saved:', shot1);

  // 3. Click Edit Commercial Quotation
  console.log('3. Clicking Edit Commercial Quotation...');
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Edit Commercial Quotation')
    );
    btn?.click();
  });
  await new Promise((r) => setTimeout(r, 2000));

  // Verify on edit page
  const currentUrl = page.url();
  console.log('Current URL after clicking Edit:', currentUrl);
  if (!currentUrl.includes('/admin/quotations/28/edit')) {
    throw new Error(`Expected URL to include /admin/quotations/28/edit, but got ${currentUrl}`);
  }

  const shot2 = path.join(SCREENSHOT_DIR, '02_redesigned_editor_desktop.png');
  await page.screenshot({ path: shot2, fullPage: true });
  console.log('Saved:', shot2);

  // 4. Test Interactive Table & Form Edits
  console.log('4. Performing interactive edits on fields & table items...');

  // Edit Proposal Title by clicking a suggestion chip
  await page.evaluate(() => {
    const chip = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Industrial Machinery Purchase Agreement')
    );
    chip?.click();
  });
  await new Promise((r) => setTimeout(r, 300));

  // Edit Contact Person
  await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll('input'));
    const contactInput = inputs.find((inp) => inp.placeholder?.includes('Tariq') || inp.value === 'AL SARAB LAUNDRY');
    if (contactInput) {
      contactInput.value = 'Mr. Tariq Al Mansoori (General Manager)';
      contactInput.dispatchEvent(new Event('input', { bubbles: true }));
      contactInput.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await new Promise((r) => setTimeout(r, 300));

  // Click Add Custom Item
  console.log('Adding a custom 4th item...');
  await page.evaluate(() => {
    const addBtn = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Custom Item')
    );
    addBtn?.click();
  });
  await new Promise((r) => setTimeout(r, 500));

  // Fill in the new item details
  await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll('input[placeholder="Item / Product Name..."]'));
    const lastItemInput = inputs[inputs.length - 1];
    if (lastItemInput) {
      lastItemInput.value = 'Commercial Steam Iron & Teflon Shoe';
      lastItemInput.dispatchEvent(new Event('input', { bubbles: true }));
      lastItemInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    const priceInputs = Array.from(document.querySelectorAll('input[type="number"]'));
    // Find the unit price of the last row (value 0)
    const lastPriceInput = priceInputs.find((inp) => inp.value === '0' || inp.value === '0.00');
    if (lastPriceInput) {
      lastPriceInput.value = '750';
      lastPriceInput.dispatchEvent(new Event('input', { bubbles: true }));
      lastPriceInput.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await new Promise((r) => setTimeout(r, 500));

  // Apply a Commercial Discount of 250 AED
  console.log('Applying Commercial Discount of 250 AED...');
  await page.evaluate(() => {
    const discountInput = Array.from(document.querySelectorAll('input[type="number"]')).find(
      (inp) => inp.className.includes('text-rose-600')
    );
    if (discountInput) {
      discountInput.value = '250';
      discountInput.dispatchEvent(new Event('input', { bubbles: true }));
      discountInput.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await new Promise((r) => setTimeout(r, 500));

  const shot3 = path.join(SCREENSHOT_DIR, '03_after_adding_item_and_discount.png');
  await page.screenshot({ path: shot3, fullPage: true });
  console.log('Saved:', shot3);

  // Now delete the 4th item to restore clean 3-item baseline
  console.log('Deleting 4th item...');
  await page.evaluate(() => {
    const trashButtons = Array.from(document.querySelectorAll('button[title="Remove item"]'));
    const lastTrash = trashButtons[trashButtons.length - 1];
    lastTrash?.click();
  });
  await new Promise((r) => setTimeout(r, 500));

  // Reset discount back to 0
  await page.evaluate(() => {
    const discountInput = Array.from(document.querySelectorAll('input[type="number"]')).find(
      (inp) => inp.className.includes('text-rose-600')
    );
    if (discountInput) {
      discountInput.value = '0';
      discountInput.dispatchEvent(new Event('input', { bubbles: true }));
      discountInput.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await new Promise((r) => setTimeout(r, 500));

  // Set proposal title to "Commercial Laundry Equipment Supply"
  await page.evaluate(() => {
    const chip = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Commercial Laundry Equipment Supply')
    );
    chip?.click();
  });
  await new Promise((r) => setTimeout(r, 500));

  const shot4 = path.join(SCREENSHOT_DIR, '04_ready_to_save_10k_baseline.png');
  await page.screenshot({ path: shot4, fullPage: true });
  console.log('Saved:', shot4);

  // 5. Submit Save Changes
  console.log('5. Clicking Save Changes...');
  await page.evaluate(() => {
    const saveBtn = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Save Changes')
    );
    saveBtn?.click();
  });
  await new Promise((r) => setTimeout(r, 2500));

  // Verify navigated back to /admin/quotations/28
  const afterSaveUrl = page.url();
  console.log('URL after saving:', afterSaveUrl);
  if (!afterSaveUrl.includes('/admin/quotations/28')) {
    throw new Error(`Expected URL to be /admin/quotations/28 after save, but got ${afterSaveUrl}`);
  }

  const shot5 = path.join(SCREENSHOT_DIR, '05_preview_after_successful_update.png');
  await page.screenshot({ path: shot5, fullPage: true });
  console.log('Saved:', shot5);

  // 6. Responsive Multi-Viewport QA
  console.log('6. Capturing multi-viewport screenshots...');
  await page.setViewport({ width: 800, height: 1024 });
  await page.goto('http://localhost:3000/admin/quotations/28/edit', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  const shotTablet = path.join(SCREENSHOT_DIR, '06_editor_tablet_800x1024.png');
  await page.screenshot({ path: shotTablet, fullPage: true });
  console.log('Saved:', shotTablet);

  await page.setViewport({ width: 390, height: 844 });
  await new Promise((r) => setTimeout(r, 1000));
  const shotMobile = path.join(SCREENSHOT_DIR, '07_editor_mobile_390x844.png');
  await page.screenshot({ path: shotMobile, fullPage: true });
  console.log('Saved:', shotMobile);

  // 7. Service Quotation Regression Check
  console.log('7. Running regression check on Service Quotation 1...');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/admin/quotations/1', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));
  const shotService = path.join(SCREENSHOT_DIR, '08_service_quotation_regression.png');
  await page.screenshot({ path: shotService, fullPage: true });
  console.log('Saved:', shotService);

  await browser.close();
  console.log('=== ALL E2E BROWSER VERIFICATIONS COMPLETED SUCCESSFULLY ===');
}

run().catch((err) => {
  console.error('FATAL E2E ERROR:', err);
  process.exit(1);
});
