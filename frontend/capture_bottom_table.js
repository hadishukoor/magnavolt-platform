import puppeteer from 'puppeteer-core';
import path from 'path';

const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/1f7c784d-b059-4626-9c7b-cfa0b6e127d0';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function captureBottomTable() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,1200'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1200 });

  // Sign in as Technician Ahmed
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    const u = document.querySelector('input[placeholder*="name@magnavoltuae.com"], input[type="text"]');
    const p = document.querySelector('input[placeholder="••••••••"], input[type="password"]');
    if (u) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(u, 'tech.ahmed');
      u.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (p) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(p, 'admin123');
      p.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  await new Promise((r) => setTimeout(r, 300));
  await page.click('button[type="submit"]');
  await page.waitForFunction(() => !window.location.pathname.includes('login'), { timeout: 5000 });
  await new Promise((r) => setTimeout(r, 1000));

  // Open SR #10
  await page.goto('http://localhost:3000/tech/jobs/10', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 1200));

  // Scroll to Spare Parts table
  await page.evaluate(() => {
    window.scrollTo(0, document.body.scrollHeight);
  });
  await new Promise((r) => setTimeout(r, 600));

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screen_10_parts_table_bottom.png') });
  await browser.close();
  console.log('✓ Captured bottom parts table screenshot.');
}

captureBottomTable();
