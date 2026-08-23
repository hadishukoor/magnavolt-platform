/**
 * Interactive Multi-Viewport Browser Verification for Refactored CompleteAndInvoiceModal
 * Validates Desktop Centered Modal Scrolling & Pinned Footer vs Mobile Full-Screen Takeover
 */

const puppeteer = require('puppeteer-core');
const path = require('path');

const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/91ce427d-675d-45a2-8e8d-a7e99615aeea';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FRONTEND_URL = 'http://localhost:3000';

async function verify() {
  console.log('🚀 Launching Puppeteer for Desktop & Mobile Modal Verification...');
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

  // Go to job 94
  console.log('Navigating to /tech/jobs/94...');
  await page.goto(`${FRONTEND_URL}/tech/jobs/94`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  // Open modal on desktop
  console.log('Opening Complete & Invoice Modal on Desktop...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const b = btns.find(el => el.textContent.includes('GENERATE FINAL INVOICE'));
    if (b) b.click();
  });
  await new Promise(r => setTimeout(r, 800));

  // Capture Desktop Centered Modal (Top)
  const desktopModalTopPath = path.join(ARTIFACT_DIR, 'desktop_modal_fixed_scroll_top_1440px.png');
  await page.screenshot({ path: desktopModalTopPath, fullPage: false });
  console.log(`Saved screenshot: ${desktopModalTopPath}`);

  // Scroll the form body on Desktop
  console.log('Scrolling form body on Desktop...');
  await page.evaluate(() => {
    const form = document.querySelector('#complete-invoice-form');
    if (form) form.scrollTop = 500;
  });
  await new Promise(r => setTimeout(r, 500));

  // Capture Desktop Modal (Scrolled to view Payment Method & Warranty)
  const desktopModalScrolledPath = path.join(ARTIFACT_DIR, 'desktop_modal_fixed_scroll_bottom_1440px.png');
  await page.screenshot({ path: desktopModalScrolledPath, fullPage: false });
  console.log(`Saved screenshot: ${desktopModalScrolledPath}`);

  // 2. Mobile Viewport (390x844)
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

  const mobileTopPath = path.join(ARTIFACT_DIR, 'mobile_fullscreen_modal_fixed_390px.png');
  await page.screenshot({ path: mobileTopPath, fullPage: false });
  console.log(`Saved screenshot: ${mobileTopPath}`);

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
