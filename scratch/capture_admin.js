const puppeteer = require('../frontend/node_modules/puppeteer-core');
const path = require('path');

const ARTIFACTS_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/91ce427d-675d-45a2-8e8d-a7e99615aeea';
const FRONTEND_URL = 'http://localhost:3000';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function captureAdmin() {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });

    await page.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle0' });
    const usernameInput = await page.$('input[type="text"], input[name="username"]');
    const passwordInput = await page.$('input[type="password"]');
    if (usernameInput && passwordInput) {
      await usernameInput.click({ clickCount: 3 });
      await usernameInput.type('admin');
      await passwordInput.click({ clickCount: 3 });
      await passwordInput.type('admin123');
      const submitLogin = await page.$('button[type="submit"]');
      if (submitLogin) {
        await submitLogin.click();
        await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
        await new Promise(r => setTimeout(r, 1000));
      }
    }

    await page.goto(`${FRONTEND_URL}/admin/servicerequests/87`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, 'desktop_admin_sr_detail_1440px.png'),
      fullPage: true,
    });
    console.log('✓ Captured Admin SR Detail as Admin');
  } finally {
    await browser.close();
  }
}

captureAdmin();
