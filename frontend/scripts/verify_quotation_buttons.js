import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/04043f8f-248b-45da-87b6-20d2ec5acee2/screenshots/commercial_button_fix';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function run() {
  console.log('Launching Chrome via puppeteer-core for multi-viewport visual QA...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const viewports = [
    { name: 'desktop_1440', width: 1440, height: 900 },
    { name: 'desktop_1280', width: 1280, height: 800 },
    { name: 'tablet_768', width: 768, height: 1024 },
    { name: 'mobile_390', width: 390, height: 844 },
  ];

  for (const vp of viewports) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height });

    // 1. Login
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
    await page.type('#gateway-username', 'admin');
    await page.type('#gateway-password', 'admin123');
    await page.click('button[type="submit"]');
    await new Promise((r) => setTimeout(r, 2000));

    // 2. Navigate to Quotations List
    await page.goto('http://localhost:3000/admin/quotations', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 2000));

    // Verify both buttons exist and are visible
    const buttons = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      return btns.map((b) => ({
        text: b.textContent?.trim() || '',
        visible: b.offsetWidth > 0 && b.offsetHeight > 0 && window.getComputedStyle(b).display !== 'none',
      }));
    });

    const hasServiceBtn = buttons.some((b) => b.text.includes('Service Quotation') && b.visible);
    const hasCommercialBtn = buttons.some((b) => b.text.includes('New Commercial Quotation') && b.visible);

    console.log(`[${vp.name}] Service Button Visible: ${hasServiceBtn}, Commercial Button Visible: ${hasCommercialBtn}`);

    if (!hasServiceBtn || !hasCommercialBtn) {
      throw new Error(`[${vp.name}] One or both buttons missing or not visible!`);
    }

    const shotPath = path.join(SCREENSHOT_DIR, `01_quotations_list_${vp.name}.png`);
    await page.screenshot({ path: shotPath, fullPage: false });
    console.log(`Saved screenshot: ${shotPath}`);

    // If desktop_1440, perform interactive form and preview capture
    if (vp.name === 'desktop_1440') {
      console.log('Testing interactive click on "+ New Commercial Quotation"...');
      
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const commBtn = btns.find((b) => b.textContent?.includes('Commercial Quotation'));
        if (commBtn) commBtn.click();
      });

      await new Promise((r) => setTimeout(r, 2000));
      const formShot = path.join(SCREENSHOT_DIR, '02_commercial_builder_form.png');
      await page.screenshot({ path: formShot, fullPage: true });
      console.log(`Saved screenshot: ${formShot}`);

      // Go back to quotations list and open a commercial quotation detail preview
      await page.goto('http://localhost:3000/admin/quotations', { waitUntil: 'networkidle2' });
      await new Promise((r) => setTimeout(r, 2000));

      // Click View Details on first commercial quotation
      await page.evaluate(() => {
        const commRow = Array.from(document.querySelectorAll('tr')).find((tr) => tr.textContent?.includes('COMMERCIAL'));
        if (commRow) {
          const viewLink = commRow.querySelector('a[href*="/admin/quotations/"]');
          if (viewLink) viewLink.click();
        }
      });

      await new Promise((r) => setTimeout(r, 2000));
      const detailShot = path.join(SCREENSHOT_DIR, '03_commercial_quotation_preview.png');
      await page.screenshot({ path: detailShot, fullPage: true });
      console.log(`Saved screenshot: ${detailShot}`);
    }

    await page.close();
  }

  await browser.close();
  console.log('\n==================================================================');
  console.log('ALL MULTI-VIEWPORT VISUAL QA CHECKS PASSED WITH 100% SUCCESS!');
  console.log('==================================================================');
}

run().catch((err) => {
  console.error('Visual QA error:', err);
  process.exit(1);
});
