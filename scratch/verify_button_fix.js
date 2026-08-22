const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const UI_URL = 'http://localhost:3000';
const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/91ce427d-675d-45a2-8e8d-a7e99615aeea';

async function verifyFix() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  try {
    // 1. Login
    await page.goto(`${UI_URL}/login`, { waitUntil: 'networkidle0' });
    await page.type('input[type="text"]', 'tech.ahmed');
    await page.type('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle0' });

    // 2. Go to job 45
    await page.goto(`${UI_URL}/tech/jobs/45`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('h1');

    // Scroll to Spare Parts section
    const partsSection = await page.waitForSelector('span ::-p-text(Spare Parts Used & Replaced)');
    await partsSection.scrollIntoView();
    await new Promise(r => setTimeout(r, 500));

    const previewPath = path.join(ARTIFACT_DIR, 'spare_parts_buttons_fixed_preview.png');
    await page.screenshot({ path: previewPath, fullPage: false });
    console.log(`✓ Screenshot captured: ${previewPath}`);
  } finally {
    await browser.close();
  }
}

verifyFix().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
