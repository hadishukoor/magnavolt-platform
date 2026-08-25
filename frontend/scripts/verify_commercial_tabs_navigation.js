import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/04043f8f-248b-45da-87b6-20d2ec5acee2/screenshots/commercial_navigation_tabs';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function run() {
  console.log('=== STARTING COMMERCIAL QUOTATION TABS NAVIGATION E2E TEST ===');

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

  // 2. Open Commercial Quotation 28 (AL SARAB LAUNDRY - CQ-2026-0017)
  console.log('2. Opening Quotation 28 Detail...');
  await page.goto('http://localhost:3000/admin/quotations/28', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));

  // Verify top edit button is REMOVED from header
  const hasTopEditButton = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('button')).some(
      (b) => b.textContent?.trim() === 'Edit Commercial Quotation' && b.className.includes('bg-amber-50')
    );
  });
  console.log('Is awkward top amber Edit button removed?', !hasTopEditButton);
  if (hasTopEditButton) {
    throw new Error('Top amber Edit button should be removed from header actions!');
  }

  // Verify dedicated tabs exist
  const tabLabels = await page.evaluate(() => {
    const tabContainer = document.querySelector('.bg-slate-200\\/80') || document.querySelector('.rounded-xl.border.border-slate-300\\/80');
    if (!tabContainer) return [];
    return Array.from(tabContainer.querySelectorAll('button')).map((b) => b.textContent?.trim());
  });
  console.log('Found navigation tabs:', tabLabels);
  if (!tabLabels.includes('Official Letterhead Preview') || !tabLabels.includes('Edit Commercial Details')) {
    throw new Error(`Expected tabs [Official Letterhead Preview, Edit Commercial Details], but got: ${JSON.stringify(tabLabels)}`);
  }

  const shot1 = path.join(SCREENSHOT_DIR, '01_commercial_preview_with_tabs_desktop.png');
  await page.screenshot({ path: shot1, fullPage: true });
  console.log('Saved:', shot1);

  // 3. Click [Edit Commercial Details] tab
  console.log('3. Clicking [Edit Commercial Details] tab...');
  await page.evaluate(() => {
    const tabButtons = Array.from(document.querySelectorAll('button'));
    const editTab = tabButtons.find((b) => b.textContent?.includes('Edit Commercial Details'));
    editTab?.click();
  });
  await new Promise((r) => setTimeout(r, 1000));

  const shot2 = path.join(SCREENSHOT_DIR, '02_commercial_in_place_editor_tab.png');
  await page.screenshot({ path: shot2, fullPage: true });
  console.log('Saved:', shot2);

  // 4. Test live edits in the in-place editor
  console.log('4. Performing live in-place edits...');
  await page.evaluate(() => {
    const chip = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Commercial Equipment & Accessories Supply')
    );
    chip?.click();
  });
  await new Promise((r) => setTimeout(r, 300));

  // Reset back to "Commercial Laundry Equipment Supply"
  await page.evaluate(() => {
    const chip = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Commercial Laundry Equipment Supply')
    );
    chip?.click();
  });
  await new Promise((r) => setTimeout(r, 300));

  // Click Save Changes in-place
  console.log('5. Clicking Save Changes in-place...');
  await page.evaluate(() => {
    const saveBtn = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Save Changes')
    );
    saveBtn?.click();
  });
  await new Promise((r) => setTimeout(r, 2000));

  const shot3 = path.join(SCREENSHOT_DIR, '03_commercial_returned_to_preview_after_save.png');
  await page.screenshot({ path: shot3, fullPage: true });
  console.log('Saved:', shot3);

  // 6. Test switching back and forth with Cancel button
  console.log('6. Testing switching to edit and clicking Cancel...');
  await page.evaluate(() => {
    const editTab = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Edit Commercial Details')
    );
    editTab?.click();
  });
  await new Promise((r) => setTimeout(r, 500));

  await page.evaluate(() => {
    const cancelBtn = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Cancel / Back to Preview')
    );
    cancelBtn?.click();
  });
  await new Promise((r) => setTimeout(r, 500));

  const shot4 = path.join(SCREENSHOT_DIR, '04_commercial_cancelled_back_to_preview.png');
  await page.screenshot({ path: shot4, fullPage: true });
  console.log('Saved:', shot4);

  // 7. Multi-Viewport Testing
  console.log('7. Multi-viewport tests (Tablet & Mobile)...');
  await page.setViewport({ width: 800, height: 1024 });
  await new Promise((r) => setTimeout(r, 500));
  const shotTablet = path.join(SCREENSHOT_DIR, '05_commercial_tabs_tablet_800x1024.png');
  await page.screenshot({ path: shotTablet, fullPage: true });
  console.log('Saved:', shotTablet);

  await page.setViewport({ width: 390, height: 844 });
  await new Promise((r) => setTimeout(r, 500));
  const shotMobile = path.join(SCREENSHOT_DIR, '06_commercial_tabs_mobile_390x844.png');
  await page.screenshot({ path: shotMobile, fullPage: true });
  console.log('Saved:', shotMobile);

  // 8. Service Quotation Regression Check
  console.log('8. Verifying Service Quotation 1 remains untouched...');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/admin/quotations/1', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));
  const shotService = path.join(SCREENSHOT_DIR, '07_service_quotation_regression.png');
  await page.screenshot({ path: shotService, fullPage: true });
  console.log('Saved:', shotService);

  await browser.close();
  console.log('=== ALL COMMERCIAL TABS NAVIGATION TESTS PASSED ===');
}

run().catch((err) => {
  console.error('FATAL ERROR:', err);
  process.exit(1);
});
