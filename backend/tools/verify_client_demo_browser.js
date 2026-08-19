const path = require('path');
const puppeteer = require(path.join(__dirname, '../../frontend/node_modules/puppeteer-core'));

const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/1f7c784d-b059-4626-9c7b-cfa0b6e127d0';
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
  await sleep(350);
}

async function loginAs(page, username, password) {
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.waitForSelector('input[name="username"]', { timeout: 5000 });

  await page.type('input[name="username"]', username);
  await page.type('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 8000 }).catch(() => {});
  await sleep(1000);
}

async function runClientDemoBrowserQA() {
  console.log('================================================================');
  console.log(' MAGNAVOLT — CLIENT DEMONSTRATION DATASET BROWSER QA');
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

  // =========================================================================
  // 1. ADMIN DASHBOARD & FINANCIAL PARITY
  // =========================================================================
  console.log('\n--- 1. Verifying Admin Financial Dashboard ---');
  await configureViewport(page, 1440, 900, 100);
  await loginAs(page, 'admin', 'admin123');

  await page.goto('http://localhost:3000/admin/dashboard', { waitUntil: 'networkidle2' });
  await page.waitForSelector('main', { timeout: 8000 });
  await sleep(1500);

  // Capture Multi-Zoom Screenshots of Admin Dashboard
  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_01_admin_dashboard_100zoom.png') });

  await configureViewport(page, 1440, 900, 90);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_01_admin_dashboard_90zoom.png') });

  await configureViewport(page, 1440, 900, 110);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_01_admin_dashboard_110zoom.png') });
  console.log('[✓] Captured Admin Financial Dashboard at 90%, 100%, 110% zoom');

  // =========================================================================
  // 2. ADMIN SERVICE REQUESTS LEDGER
  // =========================================================================
  console.log('\n--- 2. Verifying Admin Service Requests Ledger (9 Scenarios) ---');
  await configureViewport(page, 1440, 900, 100);
  await page.goto('http://localhost:3000/admin/servicerequests', { waitUntil: 'networkidle2' });
  await page.waitForSelector('table, [role="table"], tbody', { timeout: 8000 });
  await sleep(1500);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_02_admin_sr_ledger_desktop.png') });

  // Tablet & Mobile
  await configureViewport(page, 800, 1024, 100);
  await page.goto('http://localhost:3000/admin/servicerequests', { waitUntil: 'networkidle2' });
  await sleep(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_02_admin_sr_ledger_tablet.png') });

  await configureViewport(page, 390, 844, 100);
  await page.goto('http://localhost:3000/admin/servicerequests', { waitUntil: 'networkidle2' });
  await sleep(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_02_admin_sr_ledger_mobile.png') });
  console.log('[✓] Captured Admin Service Requests Ledger across Desktop, Tablet, Mobile');

  // =========================================================================
  // 3. ADMIN QUOTATIONS LEDGER & DETAIL
  // =========================================================================
  console.log('\n--- 3. Verifying Admin Quotations Ledger & Proposal Details ---');
  await configureViewport(page, 1440, 900, 100);
  await page.goto('http://localhost:3000/admin/quotations', { waitUntil: 'networkidle2' });
  await page.waitForSelector('table, [role="table"], tbody', { timeout: 8000 });
  await sleep(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_03_admin_quotations_ledger.png') });

  // Open Quotation 1 (QT-2026-0001 - Multiple labor charges + Spare parts)
  await page.goto('http://localhost:3000/admin/quotations/1', { waitUntil: 'networkidle2' });
  await page.waitForSelector('main', { timeout: 8000 });
  await sleep(1200);

  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_04_quotation_detail_100zoom.png') });

  await configureViewport(page, 1440, 900, 90);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_04_quotation_detail_90zoom.png') });

  await configureViewport(page, 1440, 900, 110);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_04_quotation_detail_110zoom.png') });
  console.log('[✓] Captured Quotation Detail (QT-2026-0001) at 90%, 100%, 110% zoom');

  // =========================================================================
  // 4. ADMIN INVOICES LEDGER & DETAIL (PARTIALLY PAID & UNPAID)
  // =========================================================================
  console.log('\n--- 4. Verifying Admin Invoices Ledger & Partially Paid Reconciliation ---');
  await configureViewport(page, 1440, 900, 100);
  await page.goto('http://localhost:3000/admin/invoices', { waitUntil: 'networkidle2' });
  await page.waitForSelector('table, [role="table"], tbody', { timeout: 8000 });
  await sleep(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_05_admin_invoices_ledger.png') });

  // Open Invoice 2 (INV-2026-0002 - Partially Paid: 1,890.00 Total, 945.00 Paid, 945.00 Balance)
  await page.goto('http://localhost:3000/admin/invoices/2', { waitUntil: 'networkidle2' });
  await page.waitForSelector('main', { timeout: 8000 });
  await sleep(1200);

  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_06_invoice_partially_paid_detail_100zoom.png') });

  await configureViewport(page, 1440, 900, 90);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_06_invoice_partially_paid_detail_90zoom.png') });

  await configureViewport(page, 1440, 900, 110);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_06_invoice_partially_paid_detail_110zoom.png') });
  console.log('[✓] Captured Partially Paid Invoice Detail (INV-2026-0002) at 90%, 100%, 110% zoom');

  // =========================================================================
  // 5. TECHNICIAN PORTAL & JOB CARDS (tech.ahmed / Ahmed Rahman)
  // =========================================================================
  console.log('\n--- 5. Verifying Technician Portal & Assigned Job Cards ---');
  await configureViewport(page, 1440, 900, 100);
  await loginAs(page, 'tech.ahmed', 'admin123');

  await page.goto('http://localhost:3000/tech/jobs', { waitUntil: 'networkidle2' });
  await page.waitForSelector('main', { timeout: 8000 });
  await sleep(1500);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_07_tech_jobs_feed_desktop.png') });

  // Tablet & Mobile
  await configureViewport(page, 800, 1024, 100);
  await page.goto('http://localhost:3000/tech/jobs', { waitUntil: 'networkidle2' });
  await sleep(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_07_tech_jobs_feed_tablet.png') });

  await configureViewport(page, 390, 844, 100);
  await page.goto('http://localhost:3000/tech/jobs', { waitUntil: 'networkidle2' });
  await sleep(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_demo_07_tech_jobs_feed_mobile.png') });
  console.log('[✓] Captured Technician Portal Feed across Desktop, Tablet, Mobile');

  await browser.close();

  console.log('\n================================================================');
  console.log(` CLIENT DEMO BROWSER QA FINISHED.`);
  console.log(` Console Errors: ${consoleErrors.length}, Page Errors: ${pageErrors.length}`);
  console.log('================================================================');

  if (consoleErrors.length > 0 || pageErrors.length > 0) {
    throw new Error(`Browser QA recorded console/runtime errors.`);
  }
}

runClientDemoBrowserQA().catch((err) => {
  console.error('[-] Demo Browser QA Run Error:', err);
  process.exit(1);
});
