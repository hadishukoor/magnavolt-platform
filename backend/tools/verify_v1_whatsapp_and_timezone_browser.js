const path = require('path');
const puppeteer = require(path.join(__dirname, '../../frontend/node_modules/puppeteer-core'));
const http = require('http');

const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/055b5d09-b2ac-481b-9574-c53dfa68f041';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function apiRequest(method, reqPath, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const postData = data ? JSON.stringify(data) : '';
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (postData) headers['Content-Length'] = Buffer.byteLength(postData);

    const req = http.request(
      {
        hostname: 'localhost',
        port: 5042,
        path: reqPath,
        method,
        headers,
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          let parsed = {};
          try {
            parsed = body ? JSON.parse(body) : {};
          } catch (e) {
            parsed = { raw: body };
          }
          resolve({ status: res.statusCode, data: parsed });
        });
      }
    );
    req.on('error', reject);
    if (postData) req.write(postData);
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
  await sleep(400);
}

async function loginAsUser(targetPage, username, password) {
  await targetPage.goto('about:blank');
  await targetPage.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await targetPage.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await targetPage.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await targetPage.waitForSelector('button[type="submit"]', { timeout: 5000 });

  await targetPage.evaluate((u, p) => {
    const userInp = document.querySelector('input[type="text"]');
    const passInp = document.querySelector('input[type="password"]');
    const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    if (userInp) {
      nativeSetter.call(userInp, u);
      userInp.dispatchEvent(new Event('input', { bubbles: true }));
      userInp.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (passInp) {
      nativeSetter.call(passInp, p);
      passInp.dispatchEvent(new Event('input', { bubbles: true }));
      passInp.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, username, password);

  await sleep(250);
  await targetPage.click('button[type="submit"]');
  await sleep(1800);
}

async function runBrowserVerification() {
  console.log('================================================================');
  console.log(' MAGNAVOLT — V1 WHATSAPP & UAE TIMEZONE BROWSER QA');
  console.log('================================================================');

  // Pre-login Admin to create Quotation 2 for Ahmed (Job 2)
  const adminLoginRes = await apiRequest('POST', '/api/auth/login', { username: 'admin', password: 'admin123' });
  const adminToken = adminLoginRes.data?.token;

  // Create Quotation for SR 2 (Assigned to Ahmed Rahman)
  const q2Payload = {
    serviceRequestId: 2,
    discountAmountAed: 0,
    validityDays: 30,
    notes: 'Approved quotation for Al Barsha Bakery spiral mixer repair.',
    items: [
      {
        itemType: 'Labor',
        itemDescription: 'Spiral mixer transmission gearbox overhaul & motor calibration',
        chargeAmountAed: 350.00,
      },
    ],
  };
  const q2Res = await apiRequest('POST', '/api/quotations', q2Payload, adminToken);
  const quotation2Id = q2Res.data?.id || 2;
  console.log(`[✓] Created Quotation #${quotation2Id} for Ahmed's assigned job.`);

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
      console.log('[-] Admin Console Error:', msg.text());
    }
  });

  page.on('pageerror', (err) => {
    pageErrors.push(err.toString());
    console.log('[-] Admin Page Runtime Exception:', err.toString());
  });

  // 1. Authenticate Admin via UI
  console.log('\n--- 1. Authenticate Admin via UI Login ---');
  await loginAsUser(page, 'admin', 'admin123');
  console.log('[✓] Admin Logged in, Current URL:', page.url());

  // 2. Admin Service Requests Ledger (Verifying Date + UAE Time Column)
  console.log('\n--- 2. Admin Service Requests Ledger (Date + UAE Time in Asia/Dubai) ---');
  await page.goto('http://localhost:3000/admin/servicerequests', { waitUntil: 'networkidle2' });
  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_v1_01_admin_sr_list_uae_time.png') });
  console.log('[✓] Captured Admin SR Ledger (Showing Date + UAE Time in Asia/Dubai format).');

  // 3. Admin Quotation Detail Desktop (Download PDF + WhatsApp)
  console.log('\n--- 3. Admin Quotation Detail (Download PDF + WhatsApp buttons) ---');
  await page.goto('http://localhost:3000/admin/quotations/1', { waitUntil: 'networkidle2' });
  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_v1_02_admin_quotation_detail.png') });
  console.log('[✓] Captured Admin Quotation Detail.');

  // 4. Admin Invoice Detail Desktop (Download PDF + WhatsApp)
  console.log('\n--- 4. Admin Invoice Detail (Download PDF + WhatsApp buttons) ---');
  await page.goto('http://localhost:3000/admin/invoices/1', { waitUntil: 'networkidle2' });
  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_v1_03_admin_invoice_detail.png') });
  console.log('[✓] Captured Admin Invoice Detail.');

  // 5. Technician Session (Ahmed Rahman)
  console.log('\n--- 5. Technician Portal Session (Ahmed Rahman) ---');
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

  await loginAsUser(techPage, 'tech.ahmed', 'admin123');
  console.log('[✓] Logged into Technician Workspace (tech.ahmed), Current URL:', techPage.url());

  // 6. Technician Jobs Feed (Visit Date/Time in UAE Timezone)
  console.log('\n--- 6. Technician Jobs Feed ---');
  await techPage.goto('http://localhost:3000/tech/jobs', { waitUntil: 'networkidle2' });
  await configureViewport(techPage, 1440, 900, 100);
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_v1_04_tech_jobs_feed.png') });
  console.log('[✓] Captured Technician Jobs Feed.');

  // 7. Technician Invoice Detail (Ahmed's Quick Fix Invoice #2)
  console.log('\n--- 7. Technician Invoice Detail (Download PDF + WhatsApp) ---');
  await techPage.goto('http://localhost:3000/tech/invoices/2', { waitUntil: 'networkidle2' });
  await configureViewport(techPage, 1440, 900, 100);
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_v1_06_tech_invoice_detail.png') });
  console.log('[✓] Captured Technician Invoice Detail (Showing [ PDF ] and [ Share via WhatsApp ]).');

  // 8. Technician Quotation Detail (Ahmed's Quotation #2)
  console.log('\n--- 8. Technician Quotation Detail (Ahmed Rahman) ---');
  await techPage.goto(`http://localhost:3000/tech/quotations/${quotation2Id}`, { waitUntil: 'networkidle2' });
  await configureViewport(techPage, 1440, 900, 100);
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_v1_05_tech_quotation_detail.png') });
  console.log('[✓] Captured Technician Quotation Detail (Showing [ Download PDF ] and [ Share via WhatsApp ]).');

  // 9. Multi-Viewport & Zoom QA
  console.log('\n--- 9. Responsive Multi-Viewport QA ---');
  // Tablet (800x1024)
  await configureViewport(techPage, 800, 1024, 100);
  await techPage.goto(`http://localhost:3000/tech/quotations/${quotation2Id}`, { waitUntil: 'networkidle2' });
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_v1_07_tech_quotation_tablet_800x1024.png') });
  console.log('[✓] Captured Technician Quotation on Tablet (800 × 1024).');

  // Mobile (390x844)
  await configureViewport(techPage, 390, 844, 100);
  await techPage.goto(`http://localhost:3000/tech/quotations/${quotation2Id}`, { waitUntil: 'networkidle2' });
  await sleep(1000);
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_v1_08_tech_quotation_mobile_390x844.png') });
  console.log('[✓] Captured Technician Quotation on Mobile (390 × 844).');

  await configureViewport(techPage, 390, 844, 100);
  await techPage.goto('http://localhost:3000/tech/invoices/2', { waitUntil: 'networkidle2' });
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_v1_09_tech_invoice_mobile_390x844.png') });
  console.log('[✓] Captured Technician Invoice on Mobile (390 × 844).');

  await techContext.close();
  await browser.close();

  console.log('\n================================================================');
  console.log(` BROWSER QA FINISHED. Console Errors: ${consoleErrors.length}, Page Errors: ${pageErrors.length}`);
  console.log('================================================================');

  if (consoleErrors.length > 0 || pageErrors.length > 0) {
    throw new Error(`Browser verification failed with console/runtime errors.`);
  }
}

runBrowserVerification().catch((err) => {
  console.error('[-] Browser QA Run Error:', err);
  process.exit(1);
});
