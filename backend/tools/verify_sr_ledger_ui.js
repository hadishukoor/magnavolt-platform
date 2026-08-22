const path = require('path');
const puppeteer = require(path.join(__dirname, '../../frontend/node_modules/puppeteer-core'));

const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/055b5d09-b2ac-481b-9574-c53dfa68f041';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function configureViewport(targetPage, width, height, zoomPercent = 100) {
  await targetPage.setViewport({ width, height, deviceScaleFactor: 1 });
  if (zoomPercent !== 100) {
    await targetPage.evaluate((z) => {
      document.body.style.zoom = `${z}%`;
    }, zoomPercent);
  } else {
    await targetPage.evaluate(() => {
      document.body.style.zoom = '100%';
    });
  }
  await sleep(400);
}

async function loginAsAdmin(page) {
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.waitForSelector('input[name="username"]', { timeout: 5000 });

  await page.type('input[name="username"]', 'admin');
  await page.type('input[name="password"]', 'admin123');
  await page.click('button[type="submit"]');
  await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 8000 }).catch(() => {});
  await sleep(1000);
}

async function runServiceRequestsLedgerQA() {
  console.log('================================================================');
  console.log(' MAGNAVOLT — SERVICE REQUESTS LEDGER UI VERIFICATION');
  console.log('================================================================');

  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    defaultViewport: { width: 1440, height: 900 },
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  const pageErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
      console.log('[-] Console Error:', msg.text());
    }
  });

  page.on('pageerror', (err) => {
    pageErrors.push(err.toString());
    console.log('[-] Page Runtime Exception:', err.toString());
  });

  await loginAsAdmin(page);

  // 1. Desktop 100% Zoom
  console.log('\n--- 1. Testing Desktop (1440x900) at 100% Zoom ---');
  await configureViewport(page, 1440, 900, 100);
  await page.goto('http://localhost:3000/admin/servicerequests', { waitUntil: 'networkidle2' });
  await page.waitForSelector('table', { timeout: 8000 });
  await sleep(1200);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sr_ledger_desktop_100zoom.png') });
  console.log('[✓] Captured Desktop 100% Zoom');

  // 2. Desktop 90% Zoom
  console.log('\n--- 2. Testing Desktop (1440x900) at 90% Zoom ---');
  await configureViewport(page, 1440, 900, 90);
  await sleep(500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sr_ledger_desktop_90zoom.png') });
  console.log('[✓] Captured Desktop 90% Zoom');

  // 3. Desktop 110% Zoom
  console.log('\n--- 3. Testing Desktop (1440x900) at 110% Zoom ---');
  await configureViewport(page, 1440, 900, 110);
  await sleep(500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sr_ledger_desktop_110zoom.png') });
  console.log('[✓] Captured Desktop 110% Zoom');

  // 4. Tablet (800x1024)
  console.log('\n--- 4. Testing Tablet (800x1024) ---');
  await configureViewport(page, 800, 1024, 100);
  await page.goto('http://localhost:3000/admin/servicerequests', { waitUntil: 'networkidle2' });
  await page.waitForSelector('table', { timeout: 8000 });
  await sleep(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sr_ledger_tablet.png') });
  console.log('[✓] Captured Tablet View');

  // 5. Inspect DOM for unassigned and assigned technician elements
  const cellAnalysis = await page.evaluate(() => {
    const rows = Array.from(document.querySelectorAll('tbody tr'));
    return rows.map((row, idx) => {
      const text = row.innerText;
      const ref = row.querySelector('td:nth-child(1)')?.innerText.trim() || `Row ${idx + 1}`;
      const techCol = row.querySelector('td:nth-child(5)')?.innerText.trim();
      const visitCol = row.querySelector('td:nth-child(8)')?.innerText.trim();
      return { ref, techCol, visitCol };
    });
  });

  console.log('\n--- DOM Column Inspection ---');
  cellAnalysis.forEach((c) => {
    console.log(`[${c.ref}] Tech: "${c.techCol.replace(/\n/g, ' ')}" | Schedule: "${c.visitCol.replace(/\n/g, ' ')}"`);
  });

  await browser.close();

  console.log('\n================================================================');
  console.log(` SERVICE REQUESTS LEDGER UI QA FINISHED.`);
  console.log(` Console Errors: ${consoleErrors.length}, Page Errors: ${pageErrors.length}`);
  console.log('================================================================');

  if (consoleErrors.length > 0 || pageErrors.length > 0) {
    throw new Error('Browser QA encountered errors.');
  }
}

runServiceRequestsLedgerQA().catch((err) => {
  console.error('[-] QA Failed:', err);
  process.exit(1);
});
