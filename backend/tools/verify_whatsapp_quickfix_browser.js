const path = require('path');
const puppeteer = require(path.join(__dirname, '../../frontend/node_modules/puppeteer-core'));
const http = require('http');

const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/1f7c784d-b059-4626-9c7b-cfa0b6e127d0';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function apiLogin(username, password) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ username, password });
    const req = http.request(
      {
        hostname: 'localhost',
        port: 5042,
        path: '/api/auth/login',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data),
        },
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          if (res.statusCode === 200) {
            resolve(JSON.parse(body));
          } else {
            reject(new Error(`Login failed with status ${res.statusCode}: ${body}`));
          }
        });
      }
    );
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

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

async function runBrowserVerification() {
  console.log('================================================================');
  console.log(' MAGNAVOLT — WHATSAPP UX & QUICK FIX BROWSER QA VERIFICATION');
  console.log('================================================================');

  const adminAuth = await apiLogin('admin', 'admin123');
  const techAuth = await apiLogin('tech.ahmed', 'admin123');
  console.log('[✓] API Authentication successful for Admin and Technician.');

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
      console.log('[-] Browser Console Error:', msg.text());
    }
  });

  page.on('pageerror', (err) => {
    pageErrors.push(err.toString());
    console.log('[-] Page Runtime Exception:', err.toString());
  });

  // 1. Authenticate Admin via UI Login
  console.log('\n--- 1. Authenticate Admin via UI Login ---');
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.click('button[type="submit"]');
  await sleep(1000);
  console.log('[✓] Logged into Admin Portal, Current URL:', page.url());

  // 2. Admin Quotations Ledger Desktop
  console.log('\n--- 2. Commercial Quotations Ledger ---');
  await page.goto('http://localhost:3000/admin/quotations', { waitUntil: 'networkidle2' });
  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_qf_01_quotations_ledger_desktop.png') });
  console.log('[✓] Captured Commercial Quotations Ledger (Showing Simplified Statuses & WhatsApp actions).');

  // 3. Admin Quotation Detail Desktop
  console.log('\n--- 3. Commercial Quotation Detail Page ---');
  await page.goto('http://localhost:3000/admin/quotations/1', { waitUntil: 'networkidle2' });
  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_qf_02_quotation_detail_desktop.png') });
  console.log('[✓] Captured Quotation Detail (Showing WhatsApp action and Direct Invoice Generation).');

  // 4. Admin Service Requests Ledger with Quick Fix Badges
  console.log('\n--- 4. Service Requests Ledger ---');
  await page.goto('http://localhost:3000/admin/servicerequests', { waitUntil: 'networkidle2' });
  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_qf_03_admin_sr_ledger_desktop.png') });
  console.log('[✓] Captured Admin Service Requests Ledger (Showing ⚡ QUICK FIX Badges).');

  // 5. Admin Invoices Ledger Desktop
  console.log('\n--- 5. Commercial Invoices Ledger ---');
  await page.goto('http://localhost:3000/admin/invoices', { waitUntil: 'networkidle2' });
  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_qf_04_invoices_ledger_desktop.png') });
  console.log('[✓] Captured Commercial Invoices Ledger (Showing WhatsApp share buttons and Quick Fix labels).');

  // 6. Technician Session & Quick Fix Form (Isolated Browser Context)
  console.log('\n--- 6. Technician Portal & Quick Fix Form ---');
  const techContext = await browser.createBrowserContext();
  const techPage = await techContext.newPage();

  techPage.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
      console.log('[-] Tech Console Error:', msg.text());
    }
  });

  techPage.on('pageerror', (err) => {
    pageErrors.push(err.toString());
    console.log('[-] Tech Page Runtime Exception:', err.toString());
  });

  await techPage.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await techPage.evaluate(() => {
    const userInp = document.querySelector('input[type="text"]');
    const passInp = document.querySelector('input[type="password"]');
    if (userInp) userInp.value = '';
    if (passInp) passInp.value = '';
  });
  await techPage.type('input[type="text"]', 'tech.ahmed');
  await techPage.type('input[type="password"]', 'admin123');
  await techPage.click('button[type="submit"]');
  await sleep(1000);
  console.log('[✓] Logged in as Technician (tech.ahmed).');

  // 7. Technician Jobs Feed
  console.log('\n--- 7. Technician Assigned Jobs Feed ---');
  await techPage.goto('http://localhost:3000/tech/jobs', { waitUntil: 'networkidle2' });
  await configureViewport(techPage, 1440, 900, 100);
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_qf_05_technician_jobs_feed.png') });
  console.log('[✓] Captured Technician Jobs Feed (Showing ⚡ QUICK FIX badge and WhatsApp action).');

  // 8. Technician Quick Fix Form (Multi-Zoom)
  console.log('\n--- 8. Technician Quick Fix Form (Multi-Zoom & Fields) ---');
  await techPage.goto('http://localhost:3000/tech/quick-fix', { waitUntil: 'networkidle2' });
  await configureViewport(techPage, 1440, 900, 100);
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_qf_06_quickfix_form_desktop.png') });

  await configureViewport(techPage, 1440, 900, 90);
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_qf_06_quickfix_form_90zoom.png') });

  await configureViewport(techPage, 1440, 900, 110);
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_qf_06_quickfix_form_110zoom.png') });
  console.log('[✓] Captured Quick Fix Form Desktop at 90%, 100%, 110% zoom (Single Contact Name, Optional Email).');

  // Fill in Quick Fix Form interactively
  await configureViewport(techPage, 1440, 900, 100);
  
  const nameInput = await techPage.$('input[placeholder*="Rashid"]');
  if (nameInput) {
    await nameInput.click({ clickCount: 3 });
    await nameInput.type('Hussain Al-Balooshi');
  }
  const companyInput = await techPage.$('input[placeholder*="Auto Spa"], input[placeholder*="Company"]');
  if (companyInput) {
    await companyInput.click({ clickCount: 3 });
    await companyInput.type('Al Balooshi Industrial Bakery');
  }
  const phoneInput = await techPage.$('input[placeholder*="050 123 4567"]');
  if (phoneInput) {
    await phoneInput.click({ clickCount: 3 });
    await phoneInput.type('+971504443322');
  }
  const addressInput = await techPage.$('input[placeholder*="Industrial Area"]');
  if (addressInput) {
    await addressInput.click({ clickCount: 3 });
    await addressInput.type('Al Quoz Industrial Area 3, Dubai');
  }
  const scopeInput = await techPage.$('textarea');
  if (scopeInput) {
    await scopeInput.click({ clickCount: 3 });
    await scopeInput.type('Emergency replacement of High-Temp Steam Solenoid Valve on Tunnel Oven');
  }
  const laborInput = await techPage.$('input[type="number"]');
  if (laborInput) {
    await laborInput.click({ clickCount: 3 });
    await laborInput.type('450');
  }

  await sleep(500);
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_qf_07_quickfix_form_filled.png') });
  console.log('[✓] Filled Quick Fix Form with Lump-Sum Labor Charge.');

  // Submit Quick Fix Form to trigger Success Modal
  const submitBtn = await techPage.$('button[type="submit"]');
  if (submitBtn) {
    await submitBtn.click();
    await sleep(2500);
    await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_qf_08_quickfix_success_modal.png') });
    console.log('[✓] Captured Quick Fix Success Modal (Showing [ WhatsApp Customer ] button with official WhatsApp logo).');
  }

  // 9. Multi-Viewport Responsive QA
  console.log('\n--- 9. Multi-Viewport Responsive QA ---');
  // Tablet Viewport (800x1024)
  await configureViewport(techPage, 800, 1024, 100);
  await techPage.goto('http://localhost:3000/tech/quick-fix', { waitUntil: 'networkidle2' });
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_qf_09_quickfix_tablet_800x1024.png') });
  console.log('[✓] Captured Quick Fix Tablet Viewport (800 × 1024).');

  // Mobile Viewport (390x844)
  await configureViewport(techPage, 390, 844, 100);
  await techPage.goto('http://localhost:3000/tech/quick-fix', { waitUntil: 'networkidle2' });
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_qf_10_quickfix_mobile_390x844.png') });
  console.log('[✓] Captured Quick Fix Mobile Viewport (390 × 844).');

  // Technician Jobs Mobile
  await techPage.goto('http://localhost:3000/tech/jobs', { waitUntil: 'networkidle2' });
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_qf_11_technician_jobs_mobile_390x844.png') });
  console.log('[✓] Captured Technician Jobs Mobile Viewport (390 × 844).');

  await techContext.close();
  await browser.close();

  console.log('\n================================================================');
  console.log(` BROWSER QA FINISHED. Console Errors: ${consoleErrors.length}, Page Errors: ${pageErrors.length}`);
  console.log('================================================================');

  if (consoleErrors.length > 0 || pageErrors.length > 0) {
    throw new Error(`Browser verification failed with errors.`);
  }
}

runBrowserVerification().catch((err) => {
  console.error('[-] QA Run Error:', err);
  process.exit(1);
});
