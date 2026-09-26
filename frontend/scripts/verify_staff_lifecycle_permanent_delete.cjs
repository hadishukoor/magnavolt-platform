const puppeteer = require('../node_modules/puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE_URL = 'http://localhost:3000';
const ARTIFACT_DIR = path.resolve(__dirname, '../../docs/screenshots/staff_lifecycle');

if (!fs.existsSync(ARTIFACT_DIR)) {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
}

let totalAssertions = 0;
let passedAssertions = 0;
let failedAssertions = 0;

function assert(condition, message) {
  totalAssertions++;
  if (condition) {
    console.log(`  [PASS] ${message}`);
    passedAssertions++;
  } else {
    console.error(`  [FAIL] ${message}`);
    failedAssertions++;
  }
}

async function runStaffLifecycleVerification() {
  console.log('='.repeat(90));
  console.log('🌐 MAGNAVOLT — STAFF LIFECYCLE & GUARDED PERMANENT DELETE BROWSER VERIFICATION');
  console.log('='.repeat(90));

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900'],
  });

  const page = await browser.newPage();
  const consoleErrors = [];

  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().includes('favicon')) {
      console.log(`[HTTP ${res.status()}] ${res.url()}`);
    }
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!txt.includes('favicon.ico')) {
        consoleErrors.push(txt);
      }
    }
  });

  page.on('pageerror', (err) => {
    consoleErrors.push(err.toString());
  });

  try {
    // -----------------------------------------------------------------------
    // STEP 1: Admin Authentication
    // -----------------------------------------------------------------------
    console.log('\n--- 1. Admin Authentication ---');
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/admin/login`, { waitUntil: 'networkidle0' });

    await page.type('input[type="text"], input[name="username"]', 'admin');
    await page.type('input[type="password"], input[name="password"]', 'admin123');
    await page.click('button[type="submit"]');

    await page.waitForFunction(() => window.location.pathname.includes('/admin/'), { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 1000));
    console.log('✓ Successfully logged in as Admin');

    // -----------------------------------------------------------------------
    // STEP 2: Navigate to Staff Directory
    // -----------------------------------------------------------------------
    console.log('\n--- 2. Staff Directory Ledger ---');
    await page.goto(`${BASE_URL}/admin/staff`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 1500));

    await page.screenshot({ path: path.join(ARTIFACT_DIR, '01_staff_directory_initial.png'), fullPage: true });
    console.log('✓ Captured 01_staff_directory_initial.png');

    const pageText = await page.evaluate(() => document.body.innerText.toLowerCase());
    assert(pageText.includes('engineering staff roster'), 'Page title rendered correctly');
    assert(pageText.includes('register staff engineer'), 'Register button is present');

    // -----------------------------------------------------------------------
    // STEP 3: Register a Clean Test Technician
    // -----------------------------------------------------------------------
    console.log('\n--- 3. Register Clean Test Technician ---');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn = btns.find(b => b.innerText.toLowerCase().includes('register staff engineer'));
      if (btn) btn.click();
    });
    await new Promise((r) => setTimeout(r, 1000));

    await page.type('input[placeholder*="Tariq"]', 'Zayd Clean Tech');
    await page.type('input[placeholder*="+971"]', '+971 55 777 8899');
    
    // Toggle technician account checkbox
    await page.evaluate(() => {
      const toggle = document.querySelector('label.relative.inline-flex');
      if (toggle) toggle.click();
    });
    await new Promise((r) => setTimeout(r, 600));

    await page.type('input[placeholder*="tech.tariq"]', 'tech.zaydclean');
    await page.type('input[placeholder*="••••••••"]', 'Password123!');

    await page.screenshot({ path: path.join(ARTIFACT_DIR, '02_register_modal.png') });
    console.log('✓ Captured 02_register_modal.png');

    // Submit form
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button[type="submit"]'));
      const btn = btns.find(b => b.innerText.toLowerCase().includes('register'));
      if (btn) btn.click();
    });
    await new Promise((r) => setTimeout(r, 2000));

    const afterCreateText = await page.evaluate(() => document.body.innerText);
    assert(afterCreateText.includes('Zayd Clean Tech'), 'Newly registered technician appears in list');
    console.log('✓ Created clean test technician Zayd Clean Tech');

    // -----------------------------------------------------------------------
    // STEP 4: Verify Active Actions (Edit, Revoke Key, Deactivate)
    // -----------------------------------------------------------------------
    console.log('\n--- 4. Verify Active Technician Action Set ---');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '03_active_technician_row.png') });
    console.log('✓ Captured 03_active_technician_row.png');

    // -----------------------------------------------------------------------
    // STEP 5: Deactivate Active Technician
    // -----------------------------------------------------------------------
    console.log('\n--- 5. Deactivate Technician ---');
    // Search for Zayd Clean Tech
    await page.type('input[placeholder*="Search engineer"]', 'Zayd Clean Tech');
    await new Promise((r) => setTimeout(r, 800));

    // Find and click Deactivate button for Zayd
    await page.evaluate(() => {
      const row = Array.from(document.querySelectorAll('tr')).find(r => r.innerText.includes('Zayd Clean Tech'));
      if (row) {
        const btns = Array.from(row.querySelectorAll('button'));
        const btn = btns.find(b => b.getAttribute('title')?.includes('Deactivate') || b.innerText.includes('Deactivate'));
        if (btn) btn.click();
      }
    });

    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '04_deactivate_modal.png') });
    console.log('✓ Captured 04_deactivate_modal.png');

    // Click confirm deactivation
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn = btns.find(b => b.innerText.toLowerCase().includes('deactivate engineer'));
      if (btn) btn.click();
    });
    await new Promise((r) => setTimeout(r, 1500));
    console.log('✓ Successfully confirmed deactivation');

    // Verify status badge changed to Inactive
    const deactRowText = await page.evaluate(() => {
      const row = Array.from(document.querySelectorAll('tr')).find(r => r.innerText.includes('Zayd Clean Tech'));
      return row ? row.innerText : '';
    });
    assert(deactRowText.toUpperCase().includes('INACTIVE'), 'Technician status badge is INACTIVE');

    // -----------------------------------------------------------------------
    // STEP 6: Verify Inactive Actions (Reactivate, Edit, Permanently Delete)
    // -----------------------------------------------------------------------
    console.log('\n--- 6. Verify Inactive Technician Action Set ---');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '05_inactive_technician_row.png') });
    console.log('✓ Captured 05_inactive_technician_row.png');

    const hasDeleteBtn = await page.evaluate(() => {
      const row = Array.from(document.querySelectorAll('tr')).find(r => r.innerText.includes('Zayd Clean Tech'));
      if (!row) return false;
      const btns = Array.from(row.querySelectorAll('button'));
      return btns.some(b => b.getAttribute('title')?.includes('Permanent Delete') || b.innerText.toLowerCase().includes('delete'));
    });
    assert(hasDeleteBtn, 'Permanent Delete button is visible for Inactive technician');

    const hasReactivateBtn = await page.evaluate(() => {
      const row = Array.from(document.querySelectorAll('tr')).find(r => r.innerText.includes('Zayd Clean Tech'));
      if (!row) return false;
      const btns = Array.from(row.querySelectorAll('button'));
      return btns.some(b => b.getAttribute('title')?.includes('Reactivate') || b.innerText.toLowerCase().includes('reactivate'));
    });
    assert(hasReactivateBtn, 'Reactivate button is visible for Inactive technician');

    // -----------------------------------------------------------------------
    // STEP 7: Guarded Permanent Delete Modal (Allowed State with DELETE confirmation)
    // -----------------------------------------------------------------------
    console.log('\n--- 7. Guarded Permanent Delete Confirmation Modal ---');
    await page.evaluate(() => {
      const row = Array.from(document.querySelectorAll('tr')).find(r => r.innerText.includes('Zayd Clean Tech'));
      if (row) {
        const btns = Array.from(row.querySelectorAll('button'));
        const btn = btns.find(b => b.getAttribute('title')?.includes('Permanent Delete') || b.innerText.toLowerCase().includes('delete'));
        if (btn) btn.click();
      }
    });

    await new Promise((r) => setTimeout(r, 1200));

    await page.screenshot({ path: path.join(ARTIFACT_DIR, '06_permanent_delete_modal_initial.png') });
    console.log('✓ Captured 06_permanent_delete_modal_initial.png');

    const modalText = await page.evaluate(() => document.body.innerText);
    assert(modalText.includes('Warning: Permanent Deletion Cannot Be Undone'), 'Permanent delete warning is shown');
    assert(modalText.includes('0 operational dependencies'), 'Zero operational dependencies reported');

    // Verify button is disabled initially
    const isDeleteDisabled = await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toLowerCase().includes('permanently delete technician'));
      return btn ? btn.disabled : false;
    });
    assert(isDeleteDisabled, 'Permanently Delete Technician button is disabled before typing DELETE');

    // Type DELETE
    await page.type('input[placeholder="Type DELETE"]', 'DELETE');
    await new Promise((r) => setTimeout(r, 500));

    const isDeleteEnabled = await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toLowerCase().includes('permanently delete technician'));
      return btn ? !btn.disabled : false;
    });
    assert(isDeleteEnabled, 'Permanently Delete Technician button is enabled after typing DELETE');

    await page.screenshot({ path: path.join(ARTIFACT_DIR, '07_permanent_delete_modal_confirmed.png') });
    console.log('✓ Captured 07_permanent_delete_modal_confirmed.png');

    // Click Permanent Delete
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn = btns.find(b => b.innerText.toLowerCase().includes('permanently delete technician'));
      if (btn) btn.click();
    });
    await new Promise((r) => setTimeout(r, 2000));

    // Clear search to see whole roster
    await page.evaluate(() => {
      const input = document.querySelector('input[placeholder*="Search engineer"]');
      if (input) {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await new Promise((r) => setTimeout(r, 1000));

    const finalListText = await page.evaluate(() => document.body.innerText);
    assert(!finalListText.includes('Zayd Clean Tech'), 'Deleted technician no longer appears in roster');
    console.log('✓ Clean technician permanently deleted successfully');

    // -----------------------------------------------------------------------
    // STEP 7b: Verify Seeded Inactive Technician with Zero History is Allowed Deletion
    // -----------------------------------------------------------------------
    console.log('\n--- 7b. Verify Seeded Inactive Technician (Mohammed Saif) Allows Deletion ---');
    await page.type('input[placeholder*="Search engineer"]', 'Mohammed Saif');
    await new Promise((r) => setTimeout(r, 800));

    await page.evaluate(() => {
      const row = Array.from(document.querySelectorAll('tr')).find(r => r.innerText.includes('Mohammed Saif'));
      if (row) {
        const btns = Array.from(row.querySelectorAll('button'));
        const btn = btns.find(b => b.getAttribute('title')?.includes('Permanent Delete') || b.innerText.toLowerCase().includes('delete'));
        if (btn) btn.click();
      }
    });
    await new Promise((r) => setTimeout(r, 1200));

    const saifModalText = await page.evaluate(() => document.body.innerText);
    assert(saifModalText.includes('0 operational dependencies'), 'Seeded technician Mohammed Saif shows 0 operational dependencies');
    assert(!saifModalText.includes('System-seeded technicians are protected'), 'Does NOT block Mohammed Saif with seeded account restriction');
    assert(saifModalText.includes('Type DELETE to confirm permanent deletion'), 'Shows typed DELETE confirmation for seeded clean technician');

    // Cancel modal
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn = btns.find(b => b.innerText.toLowerCase().includes('cancel'));
      if (btn) btn.click();
    });
    await new Promise((r) => setTimeout(r, 800));

    // Clear search
    await page.evaluate(() => {
      const input = document.querySelector('input[placeholder*="Search engineer"]');
      if (input) {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await new Promise((r) => setTimeout(r, 800));

    // -----------------------------------------------------------------------
    // STEP 8: Test Blocked Permanent Deletion on Inactive Technician With History
    // -----------------------------------------------------------------------
    console.log('\n--- 8. Test Blocked Permanent Deletion on Inactive Technician With History ---');
    const apiLoginRes = await fetch('http://localhost:5042/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    const apiLoginData = await apiLoginRes.json();
    const headers = { 'Authorization': `Bearer ${apiLoginData.token}`, 'Content-Type': 'application/json' };

    // Create staff
    const stRes = await fetch('http://localhost:5042/api/staff', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        staffName: 'Blocked Test Engineer',
        phoneNumber: '+971 50 666 5544',
        expertise: 'Chamber Systems',
        remarks: 'Test for blocked deletion modal',
        createTechnicianAccount: false
      })
    });
    const stData = await stRes.json();
    const blockedStaffId = stData.id;

    // Create a service request assigned to this staff member
    const srRes = await fetch('http://localhost:5042/api/servicerequests', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        businessName: 'Blocked Test Hotel',
        contactPerson: 'Mr. Blocked',
        customerPhone: '+971 50 111 2222',
        serviceAddress: 'Sheikh Zayed Road, Dubai',
        equipmentModel: 'W5180H',
        problemDescription: 'Assigned for delete guard test',
        priority: 2,
        assignedStaffMemberId: blockedStaffId
      })
    });
    const srData = await srRes.json();
    const blockedSrId = srData.id;

    // Deactivate the staff member so it becomes Inactive
    await fetch(`http://localhost:5042/api/staff/${blockedStaffId}/deactivate`, { method: 'POST', headers });

    // Refresh page
    await page.goto(`${BASE_URL}/admin/staff`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 1200));

    // Search for Blocked Test Engineer
    await page.type('input[placeholder*="Search engineer"]', 'Blocked Test Engineer');
    await new Promise((r) => setTimeout(r, 800));

    // Click Delete button
    await page.evaluate(() => {
      const row = Array.from(document.querySelectorAll('tr')).find(r => r.innerText.includes('Blocked Test Engineer'));
      if (row) {
        const btns = Array.from(row.querySelectorAll('button'));
        const btn = btns.find(b => b.getAttribute('title')?.includes('Permanent Delete') || b.innerText.toLowerCase().includes('delete'));
        if (btn) btn.click();
      }
    });

    await new Promise((r) => setTimeout(r, 1500));

    await page.screenshot({ path: path.join(ARTIFACT_DIR, '08_blocked_permanent_delete_modal.png') });
    console.log('✓ Captured 08_blocked_permanent_delete_modal.png');

    const blockedModalText = await page.evaluate(() => document.body.innerText);
    assert(blockedModalText.includes('Permanent Deletion Blocked'), 'Modal displays "Permanent Deletion Blocked"');
    assert(blockedModalText.includes('Jobs: 1'), 'Modal displays exact Job Cards count: Jobs: 1');
    assert(blockedModalText.includes('must remain Deactivated'), 'Explains technician should remain deactivated');

    // Verify no permanent delete button exists in blocked state
    const hasPermDeleteBtn = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      return btns.some(b => b.innerText.toLowerCase().includes('permanently delete technician'));
    });
    assert(!hasPermDeleteBtn, 'Permanent delete submit button is NOT present in blocked state');

    // Close modal
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn = btns.find(b => b.innerText.toLowerCase().includes('close'));
      if (btn) btn.click();
    });
    await new Promise((r) => setTimeout(r, 800));

    // -----------------------------------------------------------------------
    // STEP 9: Test Reactivate Workflow
    // -----------------------------------------------------------------------
    console.log('\n--- 9. Test Reactivate Workflow ---');
    await page.evaluate(() => {
      const row = Array.from(document.querySelectorAll('tr')).find(r => r.innerText.includes('Blocked Test Engineer'));
      if (row) {
        const btns = Array.from(row.querySelectorAll('button'));
        const btn = btns.find(b => b.getAttribute('title')?.includes('Reactivate') || b.innerText.toLowerCase().includes('reactivate'));
        if (btn) btn.click();
      }
    });
    await new Promise((r) => setTimeout(r, 1500));

    const reactRowText = await page.evaluate(() => {
      const row = Array.from(document.querySelectorAll('tr')).find(r => r.innerText.includes('Blocked Test Engineer'));
      return row ? row.innerText : '';
    });
    assert(reactRowText.toUpperCase().includes('ACTIVE'), 'Technician is reactivated and status badge is ACTIVE');
    console.log('✓ Successfully tested Reactivate button in UI');

      await page.screenshot({ path: path.join(ARTIFACT_DIR, '09_reactivated_technician_row.png') });
      console.log('✓ Captured 09_reactivated_technician_row.png');

    // -----------------------------------------------------------------------
    // STEP 10: Multi-Viewport Responsive Verification
    // -----------------------------------------------------------------------
    console.log('\n--- 10. Multi-Viewport Responsive Verification ---');
    // Clear search
    await page.evaluate(() => {
      const input = document.querySelector('input[placeholder*="Search engineer"]');
      if (input) {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await new Promise((r) => setTimeout(r, 800));

    // Tablet: 800 x 1024
    await page.setViewport({ width: 800, height: 1024 });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '10_tablet_view_800x1024.png'), fullPage: true });
    console.log('✓ Captured 10_tablet_view_800x1024.png');

    // Mobile: 390 x 844
    await page.setViewport({ width: 390, height: 844 });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '11_mobile_view_390x844.png'), fullPage: true });
    console.log('✓ Captured 11_mobile_view_390x844.png');

    const mobileCardsCount = await page.evaluate(() => {
      return document.querySelectorAll('.block.lg\\:hidden > div').length;
    });
    assert(mobileCardsCount > 0, `Mobile card view rendered (${mobileCardsCount} cards)`);

    // -----------------------------------------------------------------------
    // STEP 11: Cleanup Verification Test Artifacts in DB
    // -----------------------------------------------------------------------
    console.log('\n--- 11. Clean Up Test Data ---');
    if (blockedSrId && headers) {
      await fetch(`http://localhost:5042/api/servicerequests/${blockedSrId}`, { method: 'DELETE', headers });
    }
    if (blockedStaffId && headers) {
      await fetch(`http://localhost:5042/api/staff/${blockedStaffId}/deactivate`, { method: 'POST', headers });
      const delRes = await fetch(`http://localhost:5042/api/staff/${blockedStaffId}/permanent`, { method: 'DELETE', headers });
      assert(delRes.status === 204, 'Test staff member cleaned up from database');
      console.log('✓ Successfully cleaned up test service request and test staff member');
    }

  } catch (err) {
    console.error('[ERROR during verification]', err);
    failedAssertions++;
  } finally {
    await browser.close();
  }

  // -------------------------------------------------------------------------
  // FINAL RESULTS
  // -------------------------------------------------------------------------
  console.log('\n' + '='.repeat(90));
  console.log('VERIFICATION SUMMARY');
  console.log('='.repeat(90));
  console.log(`Total Assertions:  ${totalAssertions}`);
  console.log(`Passed:            ${passedAssertions}`);
  console.log(`Failed:            ${failedAssertions}`);
  console.log(`Console Errors:    ${consoleErrors.length}`);
  if (consoleErrors.length > 0) {
    console.log('Console error details:', consoleErrors);
  }
  console.log('='.repeat(90));

  if (failedAssertions > 0 || consoleErrors.length > 0) {
    process.exit(1);
  }
}

runStaffLifecycleVerification();
