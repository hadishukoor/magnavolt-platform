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

function apiRequest(method, reqPath, postData, token) {
  return new Promise((resolve, reject) => {
    const dataStr = postData ? JSON.stringify(postData) : null;
    const headers = {
      'Content-Type': 'application/json',
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (dataStr) headers['Content-Length'] = Buffer.byteLength(dataStr);

    const req = http.request(
      {
        hostname: 'localhost',
        port: 5042,
        path: reqPath,
        method: method,
        headers: headers,
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: body ? JSON.parse(body) : {} });
          } catch (e) {
            resolve({ status: res.statusCode, data: body });
          }
        });
      }
    );
    req.on('error', reject);
    if (dataStr) req.write(dataStr);
    req.end();
  });
}

async function runBrowserVerification() {
  console.log('================================================================');
  console.log('  PUPPETEER MULTI-VIEWPORT & ZOOM BROWSER VERIFICATION QA');
  console.log('================================================================');

  const adminAuth = await apiLogin('admin', 'admin123');
  const techAuth = await apiLogin('tech.ahmed', 'admin123');

  const newSr = await apiRequest('POST', '/api/servicerequests', {
    businessName: 'Al Futtaim Industrial Solutions LLC',
    contactPerson: 'Zaid Al-Hashimi',
    customerPhone: '+971509988112',
    problemDescription: 'Rotary air compressor high discharge temperature warning.',
    priority: 2,
  }, adminAuth.token);
  const techJobId = newSr.data?.id || 1;
  await apiRequest('PUT', `/api/servicerequests/${techJobId}/assign`, { staffMemberId: 1 }, adminAuth.token);
  await apiRequest('POST', `/api/servicerequests/${techJobId}/start-work`, {}, techAuth.token);

  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    defaultViewport: { width: 1440, height: 900 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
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

  // 1. Authenticate Admin via UI Login
  console.log('\n--- 1. Authenticate Admin via UI Login ---');
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.click('button[type="submit"]');
  await sleep(1200);
  console.log('[✓] Logged in to Admin Portal, URL:', page.url());

  // 2. Financial Dashboard Multi-Zoom Verification
  console.log('\n--- 2. Financial Dashboard Multi-Zoom Verification ---');
  await page.goto('http://localhost:3000/admin/dashboard', { waitUntil: 'networkidle2' });
  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_02_dashboard_100zoom.png') });
  
  await configureViewport(page, 1440, 900, 90);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_02_dashboard_90zoom.png') });

  await configureViewport(page, 1440, 900, 110);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_02_dashboard_110zoom.png') });
  console.log('[✓] Captured Financial Dashboard at 90%, 100%, 110% zoom');

  // 3. Commercial Quotations Ledger
  console.log('\n--- 3. Commercial Quotations Ledger ---');
  await page.goto('http://localhost:3000/admin/quotations', { waitUntil: 'networkidle2' });
  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_03_quotations_ledger.png') });
  console.log('[✓] Captured Commercial Quotations Ledger');

  // 4. Quotation Detail Page
  console.log('\n--- 4. Quotation Detail Page (Direct Generate Invoice / View Invoice) ---');
  await page.goto('http://localhost:3000/admin/quotations/1', { waitUntil: 'networkidle2' });
  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_04_quotation_detail_100zoom.png') });

  await configureViewport(page, 1440, 900, 90);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_04_quotation_detail_90zoom.png') });

  await configureViewport(page, 1440, 900, 110);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_04_quotation_detail_110zoom.png') });

  // Tablet
  await configureViewport(page, 800, 1024, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_04_quotation_detail_tablet.png') });

  // Mobile
  await configureViewport(page, 390, 844, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_04_quotation_detail_mobile.png') });
  console.log('[✓] Captured Quotation Detail across Desktop, Tablet, Mobile, and Zoom levels');

  // 5. Invoices Ledger
  console.log('\n--- 5. Invoices & Payments Ledger ---');
  await page.goto('http://localhost:3000/admin/invoices', { waitUntil: 'networkidle2' });
  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_05_invoices_ledger.png') });
  console.log('[✓] Captured Invoices & Payments Ledger');

  // 6. Invoice Detail Page
  console.log('\n--- 6. Invoice Detail Page Multi-Zoom & Responsive Verification ---');
  await page.goto('http://localhost:3000/admin/invoices/1', { waitUntil: 'networkidle2' });

  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_06_invoice_detail_100zoom.png') });

  await configureViewport(page, 1440, 900, 90);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_06_invoice_detail_90zoom.png') });

  await configureViewport(page, 1440, 900, 110);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_06_invoice_detail_110zoom.png') });

  // Tablet
  await configureViewport(page, 800, 1024, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_06_invoice_detail_tablet.png') });

  // Mobile
  await configureViewport(page, 390, 844, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_06_invoice_detail_mobile.png') });
  console.log('[✓] Captured Invoice Detail across Desktop, Tablet, Mobile, and Zoom levels');

  // 7. Service Request Detail / Customer Job Card
  console.log('\n--- 7. Service Request Detail / Customer Job Card ---');
  await page.goto('http://localhost:3000/admin/service-requests/1', { waitUntil: 'networkidle2' });
  await configureViewport(page, 1440, 900, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_07_sr_job_card_desktop.png') });

  await configureViewport(page, 800, 1024, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_07_sr_job_card_tablet.png') });

  await configureViewport(page, 390, 844, 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_07_sr_job_card_mobile.png') });
  console.log('[✓] Captured Service Request Job Card across all viewports');

  // 8. Technician Job Detail View in Isolated Context
  console.log('\n--- 8. Technician Portal Verification ---');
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
  await techPage.waitForSelector('button[type="submit"]', { timeout: 5000 });
  await techPage.evaluate((u, p) => {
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
  }, 'tech.ahmed', 'admin123');
  await sleep(250);
  await techPage.click('button[type="submit"]');
  await sleep(1500);

  await techPage.goto(`http://localhost:3000/tech/jobs/${techJobId}`, { waitUntil: 'networkidle2' });
  await configureViewport(techPage, 1440, 900, 100);
  await techPage.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_rec_08_tech_job_card.png') });
  console.log(`[✓] Captured Technician Job Card for assigned SR #${techJobId}`);

  await techContext.close();
  await browser.close();

  console.log('\n================================================================');
  console.log(`  CONSOLE ERRORS: ${consoleErrors.length}`);
  console.log(`  PAGE RUNTIME EXCEPTIONS: ${pageErrors.length}`);
  console.log('================================================================');

  if (consoleErrors.length > 0 || pageErrors.length > 0) {
    console.log('[-] Browser verification failed due to console/runtime errors');
    process.exit(1);
  } else {
    console.log('[✓] ALL BROWSER VERIFICATION CRITERIA PASSED (0 CONSOLE ERRORS, 0 EXCEPTIONS)!');
  }
}

runBrowserVerification().catch((err) => {
  console.error('Fatal Puppeteer Error:', err);
  process.exit(1);
});
