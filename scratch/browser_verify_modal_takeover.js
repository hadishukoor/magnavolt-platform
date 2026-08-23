/**
 * Interactive Multi-Viewport Browser Verification for Refactored CompleteAndInvoiceModal
 * Validates Desktop Centered Modal vs Mobile Full-Screen Takeover
 */

const puppeteer = require('puppeteer-core');
const path = require('path');

const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/91ce427d-675d-45a2-8e8d-a7e99615aeea';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FRONTEND_URL = 'http://localhost:3000';

async function verify() {
  console.log('🚀 Launching Puppeteer for Mobile Full-Screen Takeover Verification...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  // 1. Desktop Viewport (1440x900)
  console.log('\n--- 1. Testing Desktop Modal Viewport (1440x900) ---');
  await page.setViewport({ width: 1440, height: 900 });

  // Login as Technician
  await page.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle0' });
  await page.type('input[placeholder*="username" i], input[type="text"]', 'tech.ahmed');
  await page.type('input[type="password"]', 'admin123');
  await page.click('button[type="submit"]');
  await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});

  // Go to job 94 (which has diagnosis ready to complete)
  console.log('Navigating to /tech/jobs/94...');
  await page.goto(`${FRONTEND_URL}/tech/jobs/94`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  // Click Generate Final Invoice & Complete Job button
  console.log('Opening Complete & Invoice Modal on Desktop...');
  const completeBtn = await page.$('button::-p-text(GENERATE FINAL INVOICE & COMPLETE JOB)');
  if (completeBtn) {
    await completeBtn.click();
  } else {
    // Fallback selector
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(el => el.textContent.includes('GENERATE FINAL INVOICE'));
      if (b) b.click();
    });
  }
  await new Promise(r => setTimeout(r, 800));

  // Capture Desktop Centered Modal
  const desktopModalPath = path.join(ARTIFACT_DIR, 'desktop_modal_lightened_takeover_1440px.png');
  await page.screenshot({ path: desktopModalPath, fullPage: false });
  console.log(`Saved screenshot: ${desktopModalPath}`);

  // 2. Mobile Viewport (390x844 - iPhone 14 / standard mobile)
  console.log('\n--- 2. Testing Mobile Full-Screen Takeover Viewport (390x844) ---');
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(`${FRONTEND_URL}/tech/jobs/94`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  // Open modal on mobile
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const b = btns.find(el => el.textContent.includes('GENERATE FINAL INVOICE'));
    if (b) b.click();
  });
  await new Promise(r => setTimeout(r, 800));

  // Capture Top of Mobile Full-Screen Takeover
  const mobileTopPath = path.join(ARTIFACT_DIR, 'mobile_fullscreen_modal_top_390px.png');
  await page.screenshot({ path: mobileTopPath, fullPage: false });
  console.log(`Saved screenshot: ${mobileTopPath}`);

  // Scroll down within the form body
  console.log('Scrolling through form body on mobile...');
  await page.evaluate(() => {
    const form = document.querySelector('#complete-invoice-form');
    if (form) form.scrollTop = 300;
  });
  await new Promise(r => setTimeout(r, 500));

  const mobileScrolledPath = path.join(ARTIFACT_DIR, 'mobile_fullscreen_modal_scrolled_390px.png');
  await page.screenshot({ path: mobileScrolledPath, fullPage: false });
  console.log(`Saved screenshot: ${mobileScrolledPath}`);

  // Click Payment Method 'Card' & Toggle Warranty
  console.log('Interacting with Payment Method & Warranty...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const cardBtn = btns.find(el => el.textContent.trim() === 'Card');
    if (cardBtn) cardBtn.click();

    const warrantyCheckbox = document.querySelector('input[type="checkbox"]');
    if (warrantyCheckbox && !warrantyCheckbox.checked) warrantyCheckbox.click();
  });
  await new Promise(r => setTimeout(r, 500));

  // Scroll to bottom to view full footer stack and warranty
  await page.evaluate(() => {
    const form = document.querySelector('#complete-invoice-form');
    if (form) form.scrollTop = 800;
  });
  await new Promise(r => setTimeout(r, 500));

  const mobileBottomPath = path.join(ARTIFACT_DIR, 'mobile_fullscreen_modal_bottom_390px.png');
  await page.screenshot({ path: mobileBottomPath, fullPage: false });
  console.log(`Saved screenshot: ${mobileBottomPath}`);

  // 3. Tablet Viewport (800x1024)
  console.log('\n--- 3. Testing Tablet Viewport (800x1024) ---');
  await page.setViewport({ width: 800, height: 1024 });
  await page.goto(`${FRONTEND_URL}/tech/jobs/94`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const b = btns.find(el => el.textContent.includes('GENERATE FINAL INVOICE'));
    if (b) b.click();
  });
  await new Promise(r => setTimeout(r, 800));

  const tabletModalPath = path.join(ARTIFACT_DIR, 'tablet_modal_lightened_800px.png');
  await page.screenshot({ path: tabletModalPath, fullPage: false });
  console.log(`Saved screenshot: ${tabletModalPath}`);

  await browser.close();

  console.log('\n========================================================================');
  console.log(`Console Errors encountered: ${consoleErrors.length}`);
  if (consoleErrors.length > 0) {
    console.log('Errors:', consoleErrors);
  }
  console.log('========================================================================\n');
}

verify().catch(err => {
  console.error('Browser verification failed:', err);
  process.exit(1);
});
