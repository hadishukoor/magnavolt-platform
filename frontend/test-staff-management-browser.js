import puppeteer from 'puppeteer-core';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE_URL = 'http://localhost:3000';

async function runBrowserStaffAudit() {
  console.log('================================================================================');
  console.log('MAGNAVOLT STAFF DIRECTORY & TECHNICIAN ACCOUNT UI/UX BROWSER AUDIT');
  console.log('================================================================================\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  const errors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error' && !msg.text().includes('favicon.ico')) {
      console.log(`[Browser Console Error]: ${msg.text()}`);
      errors.push(msg.text());
    }
  });

  page.on('request', (req) => {
    if (req.url().includes('/api/staff') && (req.method() === 'POST' || req.method() === 'PUT')) {
      console.log(`[Staff API Request ${req.method()}]: ${req.postData()}`);
    }
  });

  page.on('response', async (res) => {
    if (res.url().includes('/api/staff') && (res.request().method() === 'POST' || res.request().method() === 'PUT')) {
      try {
        const body = await res.text();
        console.log(`[Staff API Response ${res.status()}]: ${body}`);
      } catch {}
    }
  });

  try {
    // -------------------------------------------------------------------------
    // STEP 1: Login as Admin and Navigate to Staff Directory
    // -------------------------------------------------------------------------
    console.log('[STEP 1] Logging into Admin Portal...');
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });

    await page.evaluate(() => {
      const userEl = document.querySelector('input[type="text"]');
      const passEl = document.querySelector('input[type="password"]');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(userEl, 'admin');
      userEl.dispatchEvent(new Event('input', { bubbles: true }));
      setter.call(passEl, 'admin123');
      passEl.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => window.location.pathname.startsWith('/admin'), { timeout: 8000 });

    console.log('[STEP 2] Navigating to Staff Directory (/admin/staff)...');
    await page.goto(`${BASE_URL}/admin/staff`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('table', { timeout: 8000 });
    console.log('  [PASS] Staff Directory loaded successfully.\n');

    // -------------------------------------------------------------------------
    // STEP 3: Open "Register Staff Engineer" Modal & Test Password Eye Toggle
    // -------------------------------------------------------------------------
    console.log('[STEP 3] Opening Register Staff Engineer modal...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn = btns.find((b) => b.textContent?.includes('Register Staff Engineer'));
      btn?.click();
    });

    await page.waitForSelector('input[placeholder*="Tariq"]', { timeout: 5000 });

    // Enable Provision Technician Login Account toggle
    console.log('  -> Enabling Provision Technician Login Account toggle...');
    await page.evaluate(() => {
      const checkbox = document.querySelector('input[type="checkbox"]');
      if (checkbox && !checkbox.checked) {
        checkbox.click();
      }
    });

    await page.waitForSelector('input[placeholder*="tech."]', { timeout: 5000 });

    // Fill form
    await page.evaluate(() => {
      const setVal = (el, val) => {
        if (!el) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(el, val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      };

      setVal(document.querySelector('input[placeholder*="Tariq"]'), 'Eng. Tariq Al-Mansoori');
      setVal(document.querySelector('input[placeholder*="123 4567"]'), '+971 50 999 1122');
      setVal(document.querySelector('input[placeholder*="Washer Extraction"]'), 'Steam Boilers, Girbau Extraction');
      setVal(document.querySelector('input[placeholder*="tech."]'), 'tech.tariq_ui');
      setVal(document.querySelector('input[placeholder="••••••••"]'), 'tariqPass2026');
    });

    // Test Eye Toggle
    console.log('  -> Testing password visibility toggle button...');
    const pwInputTypeBefore = await page.evaluate(() => {
      const pwInput = document.querySelector('input[placeholder="••••••••"]');
      return pwInput ? pwInput.getAttribute('type') : null;
    });
    console.log(`  -> Initial Password Input Type: ${pwInputTypeBefore}`);

    // Click eye button
    await page.evaluate(() => {
      const eyeBtn = document.querySelector('button[aria-label*="password"]');
      eyeBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 200));

    const pwInputTypeAfter = await page.evaluate(() => {
      const pwInput = document.querySelector('input[value="tariqPass2026"]');
      return pwInput ? pwInput.getAttribute('type') : null;
    });
    console.log(`  -> After Eye Click Password Input Type: ${pwInputTypeAfter}`);
    if (pwInputTypeAfter !== 'text') {
      throw new Error('Eye icon failed to toggle password input type to text!');
    }
    console.log('  [PASS] Password Eye icon toggle verified in Register modal.\n');

    // Submit Registration
    console.log('[STEP 4] Submitting engineer registration form...');
    await page.evaluate(() => {
      const submitBtn = Array.from(document.querySelectorAll('button[type="submit"]')).find(
        (b) => b.textContent?.includes('Register Engineer')
      );
      submitBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 2000));

    // Verify Tariq appears in the table
    const tariqInTable = await page.evaluate(() => {
      return document.body.innerText.includes('Eng. Tariq Al-Mansoori') && document.body.innerText.includes('tech.tariq_ui');
    });
    console.log(`  -> Registered technician visible in roster: ${tariqInTable ? 'YES (PASS)' : 'NO (FAIL)'}`);
    if (!tariqInTable) {
      throw new Error('Newly registered technician not rendered in roster table!');
    }
    console.log('  [PASS] Engineer registered and rendered in roster table.\n');

    // -------------------------------------------------------------------------
    // STEP 5: Edit Engineer & Password Reset Section Verification
    // -------------------------------------------------------------------------
    console.log('[STEP 5] Opening Edit Staff Member modal for Eng. Tariq...');
    await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('tr'));
      const tariqRow = rows.find((r) => r.textContent?.includes('Eng. Tariq Al-Mansoori'));
      const editBtn = tariqRow?.querySelector('button[title*="Edit"]');
      editBtn?.click();
    });
    await page.waitForSelector('input[value*="Tariq"]', { timeout: 5000 });

    const editModalInfo = await page.evaluate(() => {
      const text = document.body.innerText;
      return {
        hasLinkedAccount: text.includes('Linked Account') && text.includes('tech.tariq_ui'),
        hasRoleBadge: text.includes('Role: Technician (Field Access)'),
        hasResetHeader: text.includes('RESET LOGIN PASSWORD'),
        hasBlankNote: text.includes('Leave blank to keep current password'),
      };
    });

    console.log('  -> Linked Account Card Verified:', editModalInfo.hasLinkedAccount);
    console.log('  -> Read-only Role Badge Verified:', editModalInfo.hasRoleBadge);
    console.log('  -> RESET LOGIN PASSWORD Header Verified:', editModalInfo.hasResetHeader);
    console.log('  -> Leave Blank Helper Note Verified:', editModalInfo.hasBlankNote);

    if (!editModalInfo.hasLinkedAccount || !editModalInfo.hasRoleBadge || !editModalInfo.hasResetHeader) {
      throw new Error('Edit modal missing required account/role/password reset elements!');
    }

    // Test Eye Toggle in Edit Modal
    console.log('  -> Entering new password into Reset Password field and testing eye toggle...');
    await page.evaluate(() => {
      const pwInput = document.querySelector('input[placeholder*="New password"]');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(pwInput, 'newTariqPass999');
      pwInput.dispatchEvent(new Event('input', { bubbles: true }));
    });

    const editPwTypeBefore = await page.evaluate(() => {
      const pwInput = document.querySelector('input[placeholder*="New password"]');
      return pwInput?.getAttribute('type');
    });
    console.log(`  -> Edit Password Initial Type: ${editPwTypeBefore}`);

    await page.evaluate(() => {
      const eyeBtns = Array.from(document.querySelectorAll('button[aria-label*="password"]'));
      eyeBtns[eyeBtns.length - 1]?.click();
    });
    await new Promise((r) => setTimeout(r, 200));

    const editPwTypeAfter = await page.evaluate(() => {
      const pwInput = document.querySelector('input[value="newTariqPass999"]');
      return pwInput?.getAttribute('type');
    });
    console.log(`  -> After Eye Click Edit Password Type: ${editPwTypeAfter}`);
    if (editPwTypeAfter !== 'text') {
      throw new Error('Eye icon in Edit modal failed to toggle password type to text!');
    }
    console.log('  [PASS] Password Eye icon toggle verified in Edit modal.\n');

    // Submit Edit
    console.log('[STEP 6] Submitting Edit form with new password...');
    await page.evaluate(() => {
      const submitBtn = Array.from(document.querySelectorAll('button[type="submit"]')).find(
        (b) => b.textContent?.includes('Update Profile')
      );
      submitBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 2000));
    console.log('  [PASS] Profile & Password update submitted.\n');

    // -------------------------------------------------------------------------
    // STEP 7: New Browser Tab — Technician Login with New Password
    // -------------------------------------------------------------------------
    console.log('[STEP 7] Opening new tab to test Technician login with reset password...');
    const techPage = await browser.newPage();
    await techPage.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });

    await techPage.evaluate(() => {
      const userEl = document.querySelector('input[type="text"]');
      const passEl = document.querySelector('input[type="password"]');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(userEl, 'tech.tariq_ui');
      userEl.dispatchEvent(new Event('input', { bubbles: true }));
      setter.call(passEl, 'newTariqPass999');
      passEl.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await techPage.click('button[type="submit"]');
    await techPage.waitForFunction(() => window.location.pathname.startsWith('/tech'), { timeout: 8000 });

    const techUrl = techPage.url();
    const techUser = await techPage.evaluate(() => JSON.parse(sessionStorage.getItem('magnavolt_user_info') || '{}'));
    console.log(`  -> Technician URL: ${techUrl}`);
    console.log(`  -> Authenticated User: ${techUser.username} (Role: ${techUser.role})`);

    if (!techUrl.includes('/tech/jobs') || techUser.username !== 'tech.tariq_ui' || techUser.role !== 'Technician') {
      throw new Error(`Technician login failed with reset password. URL: ${techUrl}`);
    }
    console.log('  [PASS] Technician logged into /tech/jobs with reset password.\n');

    console.log('================================================================================');
    console.log('ALL BROWSER STAFF DIRECTORY & TECHNICIAN ACCOUNT UI/UX TESTS PASSED!');
    console.log('================================================================================');
  } finally {
    await browser.close();
  }
}

runBrowserStaffAudit().catch((err) => {
  console.error('\n❌ BROWSER STAFF AUDIT FAILED:', err);
  process.exit(1);
});
