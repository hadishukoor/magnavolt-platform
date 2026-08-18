import puppeteer from 'puppeteer-core';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE_URL = 'http://localhost:3000';

async function fillLoginForm(page, username, password) {
  await page.waitForSelector('input[type="text"]');
  await page.evaluate((u, p) => {
    const userEl = document.querySelector('input[type="text"]');
    const passEl = document.querySelector('input[type="password"]');

    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    nativeInputValueSetter.call(userEl, u);
    userEl.dispatchEvent(new Event('input', { bubbles: true }));

    nativeInputValueSetter.call(passEl, p);
    passEl.dispatchEvent(new Event('input', { bubbles: true }));
  }, username, password);
}

async function runTest() {
  console.log('================================================================================');
  console.log('MAGNAVOLT MULTI-TAB BROWSER SESSION ISOLATION TEST');
  console.log('================================================================================\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const errors = [];
  const captureErrors = (page, tabName) => {
    page.on('console', (msg) => {
      console.log(`[${tabName} Console ${msg.type()}]: ${msg.text()}`);
      if (msg.type() === 'error' && !msg.text().includes('favicon.ico')) {
        errors.push(`[${tabName}]: ${msg.text()}`);
      }
    });
    page.on('pageerror', (err) => {
      console.log(`[${tabName} Page Error]: ${err.message}`);
      errors.push(`[${tabName} PageError]: ${err.message}`);
    });
    page.on('request', (req) => {
      if (req.url().includes('/api/auth/login') && req.method() === 'POST') {
        console.log(`[${tabName} Login Request Payload]: ${req.postData()}`);
      }
    });
    page.on('requestfailed', (req) => {
      console.log(`[${tabName} Request Failed]: ${req.url()} - ${req.failure()?.errorText}`);
    });
    page.on('response', async (res) => {
      if (res.url().includes('/api/auth/login')) {
        try {
          const body = await res.text();
          console.log(`[${tabName} Login Response]: Status ${res.status()} - Body: ${body}`);
        } catch {
          // ignore
        }
      }
    });
  };

  try {
    // -------------------------------------------------------------------------
    // STEP 1: Tab 1 — Login as Admin
    // -------------------------------------------------------------------------
    console.log('[STEP 1] Opening Tab 1 (Admin)...');
    const tab1 = (await browser.pages())[0] || (await browser.newPage());
    captureErrors(tab1, 'TAB 1');
    await tab1.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });

    await fillLoginForm(tab1, 'admin', 'admin123');
    await tab1.click('button[type="submit"]');
    await tab1.waitForFunction(() => window.location.pathname.startsWith('/admin'), { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 500));

    const tab1Url = tab1.url();
    const tab1User = await tab1.evaluate(() => {
      const data = sessionStorage.getItem('magnavolt_user_info');
      return data ? JSON.parse(data) : null;
    });

    console.log(`  -> Tab 1 URL: ${tab1Url}`);
    console.log(`  -> Tab 1 User: ${tab1User?.username} (Role: ${tab1User?.role})`);
    if (!tab1Url.includes('/admin/dashboard') || tab1User?.role !== 'Admin') {
      throw new Error(`Tab 1 failed to authenticate as Admin. URL: ${tab1Url}`);
    }
    console.log('  [PASS] Tab 1 authenticated as Admin.\n');

    // -------------------------------------------------------------------------
    // STEP 2: Tab 2 — Login as Technician Ahmed
    // -------------------------------------------------------------------------
    console.log('[STEP 2] Opening Tab 2 (Technician Ahmed)...');
    const tab2 = await browser.newPage();
    captureErrors(tab2, 'TAB 2');
    await tab2.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });

    const tab2InitialUser = await tab2.evaluate(() => sessionStorage.getItem('magnavolt_user_info'));
    console.log(`  -> Tab 2 Initial Session Storage: ${tab2InitialUser ? 'PRESENT (FAILED)' : 'EMPTY (PASS)'}`);
    if (tab2InitialUser) {
      throw new Error('Tab 2 contaminated with existing session from Tab 1!');
    }

    await fillLoginForm(tab2, 'tech.ahmed', 'admin123');
    await tab2.click('button[type="submit"]');
    await tab2.waitForFunction(() => window.location.pathname.startsWith('/tech'), { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 500));

    const tab2Url = tab2.url();
    const tab2User = await tab2.evaluate(() => {
      const data = sessionStorage.getItem('magnavolt_user_info');
      return data ? JSON.parse(data) : null;
    });

    console.log(`  -> Tab 2 URL: ${tab2Url}`);
    console.log(`  -> Tab 2 User: ${tab2User?.username} (Role: ${tab2User?.role})`);
    if (!tab2Url.includes('/tech/jobs') || tab2User?.username !== 'tech.ahmed') {
      throw new Error(`Tab 2 failed to authenticate as Technician Ahmed. URL: ${tab2Url}`);
    }
    console.log('  [PASS] Tab 2 authenticated as Technician Ahmed.\n');

    // -------------------------------------------------------------------------
    // STEP 3: Tab 3 — Login as Technician Saif
    // -------------------------------------------------------------------------
    console.log('[STEP 3] Opening Tab 3 (Technician Saif)...');
    const tab3 = await browser.newPage();
    captureErrors(tab3, 'TAB 3');
    await tab3.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });

    const tab3InitialUser = await tab3.evaluate(() => sessionStorage.getItem('magnavolt_user_info'));
    if (tab3InitialUser) {
      throw new Error('Tab 3 contaminated with existing session!');
    }

    await fillLoginForm(tab3, 'tech.saif', 'admin123');
    await tab3.click('button[type="submit"]');
    await tab3.waitForFunction(() => window.location.pathname.startsWith('/tech'), { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 500));

    const tab3Url = tab3.url();
    const tab3User = await tab3.evaluate(() => {
      const data = sessionStorage.getItem('magnavolt_user_info');
      return data ? JSON.parse(data) : null;
    });

    console.log(`  -> Tab 3 URL: ${tab3Url}`);
    console.log(`  -> Tab 3 User: ${tab3User?.username} (Role: ${tab3User?.role})`);
    if (!tab3Url.includes('/tech/jobs') || tab3User?.username !== 'tech.saif') {
      throw new Error(`Tab 3 failed to authenticate as Technician Saif. URL: ${tab3Url}`);
    }
    console.log('  [PASS] Tab 3 authenticated as Technician Saif.\n');

    // -------------------------------------------------------------------------
    // STEP 4, 5, 6: Verify Concurrent Identity Across All 3 Tabs
    // -------------------------------------------------------------------------
    console.log('[STEP 4-6] Verifying concurrent identities across all 3 active tabs...');
    const t1Check = await tab1.evaluate(() => JSON.parse(sessionStorage.getItem('magnavolt_user_info') || '{}'));
    const t2Check = await tab2.evaluate(() => JSON.parse(sessionStorage.getItem('magnavolt_user_info') || '{}'));
    const t3Check = await tab3.evaluate(() => JSON.parse(sessionStorage.getItem('magnavolt_user_info') || '{}'));

    console.log(`  -> Tab 1 is: ${t1Check.username} (${t1Check.role})`);
    console.log(`  -> Tab 2 is: ${t2Check.username} (${t2Check.role})`);
    console.log(`  -> Tab 3 is: ${t3Check.username} (${t3Check.role})`);

    if (t1Check.username !== 'admin' || t2Check.username !== 'tech.ahmed' || t3Check.username !== 'tech.saif') {
      throw new Error('Identity cross-contamination detected across open tabs!');
    }
    console.log('  [PASS] All 3 tabs maintain separate, independent authenticated sessions.\n');

    // -------------------------------------------------------------------------
    // STEP 7: Browser Refresh on All Three Tabs
    // -------------------------------------------------------------------------
    console.log('[STEP 7] Refreshing all 3 tabs to verify session persistence...');
    await tab1.reload({ waitUntil: 'networkidle0' });
    await tab2.reload({ waitUntil: 'networkidle0' });
    await tab3.reload({ waitUntil: 'networkidle0' });

    const t1Refreshed = await tab1.evaluate(() => JSON.parse(sessionStorage.getItem('magnavolt_user_info') || '{}'));
    const t2Refreshed = await tab2.evaluate(() => JSON.parse(sessionStorage.getItem('magnavolt_user_info') || '{}'));
    const t3Refreshed = await tab3.evaluate(() => JSON.parse(sessionStorage.getItem('magnavolt_user_info') || '{}'));

    console.log(`  -> Tab 1 after refresh: ${t1Refreshed.username} (${tab1.url()})`);
    console.log(`  -> Tab 2 after refresh: ${t2Refreshed.username} (${tab2.url()})`);
    console.log(`  -> Tab 3 after refresh: ${t3Refreshed.username} (${tab3.url()})`);

    if (t1Refreshed.username !== 'admin' || t2Refreshed.username !== 'tech.ahmed' || t3Refreshed.username !== 'tech.saif') {
      throw new Error('Session lost or cross-contaminated on page refresh!');
    }
    console.log('  [PASS] Page refresh preserved all 3 sessions independently.\n');

    // -------------------------------------------------------------------------
    // STEP 8: Logout Isolation Test (Logout Tab 2 only)
    // -------------------------------------------------------------------------
    console.log('[STEP 8] Logging out from Tab 2 (Technician Ahmed)...');
    await tab2.evaluate(() => {
      sessionStorage.clear();
      window.location.href = '/login';
    });
    await tab2.waitForFunction(() => window.location.pathname.startsWith('/login'), { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 500));

    const t2LoggedOut = await tab2.evaluate(() => sessionStorage.getItem('magnavolt_user_info'));
    const t1PostLogout = await tab1.evaluate(() => JSON.parse(sessionStorage.getItem('magnavolt_user_info') || '{}'));
    const t3PostLogout = await tab3.evaluate(() => JSON.parse(sessionStorage.getItem('magnavolt_user_info') || '{}'));

    console.log(`  -> Tab 2 session: ${t2LoggedOut ? 'ACTIVE (FAIL)' : 'LOGGED OUT (PASS)'}`);
    console.log(`  -> Tab 1 session: ${t1PostLogout.username} (${t1PostLogout.role})`);
    console.log(`  -> Tab 3 session: ${t3PostLogout.username} (${t3PostLogout.role})`);

    if (t2LoggedOut !== null || t1PostLogout.username !== 'admin' || t3PostLogout.username !== 'tech.saif') {
      throw new Error('Logout in Tab 2 affected Tab 1 or Tab 3!');
    }
    console.log('  [PASS] Logout in Tab 2 left Tab 1 (Admin) and Tab 3 (Saif) completely intact.\n');

    // -------------------------------------------------------------------------
    // STEP 9: Perform Admin API Operation in Tab 1
    // -------------------------------------------------------------------------
    console.log('[STEP 9] Performing live Admin API operation in Tab 1...');
    const adminApiResult = await tab1.evaluate(async () => {
      try {
        const token = sessionStorage.getItem('magnavolt_jwt_token');
        const res = await fetch('http://localhost:5042/api/dashboard/summary', {
          headers: { Authorization: `Bearer ${token}` },
        });
        return { status: res.status, ok: res.ok };
      } catch (e) {
        return { error: e.message };
      }
    });
    console.log(`  -> Tab 1 Admin API Status: ${adminApiResult.status} (OK: ${adminApiResult.ok})`);
    if (adminApiResult.status !== 200) {
      throw new Error(`Tab 1 failed to execute Admin API call. Status: ${adminApiResult.status}`);
    }
    console.log('  [PASS] Tab 1 performed Admin API operation successfully.\n');

    // -------------------------------------------------------------------------
    // STEP 10: Perform Technician API Operation in Tab 3
    // -------------------------------------------------------------------------
    console.log('[STEP 10] Performing live Technician API operation in Tab 3...');
    const techApiResult = await tab3.evaluate(async () => {
      try {
        const token = sessionStorage.getItem('magnavolt_jwt_token');
        const res = await fetch('http://localhost:5042/api/servicerequests', {
          headers: { Authorization: `Bearer ${token}` },
        });
        return { status: res.status, ok: res.ok };
      } catch (e) {
        return { error: e.message };
      }
    });
    console.log(`  -> Tab 3 Technician API Status: ${techApiResult.status} (OK: ${techApiResult.ok})`);
    if (techApiResult.status !== 200) {
      throw new Error(`Tab 3 failed to execute Technician API call. Status: ${techApiResult.status}`);
    }
    console.log('  [PASS] Tab 3 performed Technician API operation successfully.\n');

    // -------------------------------------------------------------------------
    // STEP 11: Security / RBAC Cross-Validation
    // -------------------------------------------------------------------------
    console.log('[STEP 11] Verifying RBAC protection: Tab 3 (Technician) accessing Admin endpoint...');
    const rbacDeniedResult = await tab3.evaluate(async () => {
      try {
        const token = sessionStorage.getItem('magnavolt_jwt_token');
        const res = await fetch('http://localhost:5042/api/dashboard/summary', {
          headers: { Authorization: `Bearer ${token}` },
        });
        return { status: res.status };
      } catch (e) {
        return { error: e.message };
      }
    });
    console.log(`  -> Tab 3 Admin API Access Status: ${rbacDeniedResult.status} (Expected: 403 Forbidden)`);
    if (rbacDeniedResult.status !== 403) {
      throw new Error(`RBAC violation! Technician received status ${rbacDeniedResult.status} instead of 403.`);
    }
    console.log('  [PASS] RBAC strictly enforced: Technician is rejected with 403 on Admin endpoints.\n');

    console.log('================================================================================');
    console.log('ALL 11 BROWSER MULTI-TAB ISOLATION AND SECURITY CHECKS PASSED!');
    console.log('================================================================================');
  } finally {
    await browser.close();
  }
}

runTest().catch((err) => {
  console.error('\n❌ BROWSER MULTI-TAB TEST FAILED:', err);
  process.exit(1);
});
