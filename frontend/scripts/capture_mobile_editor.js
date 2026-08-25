import puppeteer from 'puppeteer-core';
import path from 'path';

const SCREENSHOT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/04043f8f-248b-45da-87b6-20d2ec5acee2/screenshots/commercial_editor_redesign';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });

  // 1. Log in
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.type('#gateway-username', 'admin');
  await page.type('#gateway-password', 'admin123');
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 2000));

  // 2. Open Editor on mobile
  await page.goto('http://localhost:3000/admin/quotations/28/edit', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));

  // Close mobile drawer if open
  await page.evaluate(() => {
    const backdrop = document.querySelector('.fixed.inset-0.bg-slate-900\\/50') || document.querySelector('.bg-slate-900\\/60');
    if (backdrop) {
      backdrop.click();
    }
  });
  await new Promise((r) => setTimeout(r, 500));

  const shotMobile = path.join(SCREENSHOT_DIR, '07_editor_mobile_content_390x844.png');
  await page.screenshot({ path: shotMobile, fullPage: true });
  console.log('Saved:', shotMobile);

  await browser.close();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
