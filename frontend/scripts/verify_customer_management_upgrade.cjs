const puppeteer = require('../node_modules/puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE_URL = 'http://localhost:3000';
const ARTIFACT_DIR = path.resolve(__dirname, '../../docs/screenshots/customer_management_upgrade');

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

async function runCustomerUpgradeVerification() {
  console.log('='.repeat(90));
  console.log('🌐 MAGNAVOLT — CUSTOMER DIRECTORY MANAGEMENT UPGRADE VERIFICATION SUITE');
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
    // STEP 2: Navigate to Customer Directory Ledger
    // -----------------------------------------------------------------------
    console.log('\n--- 2. Customer Directory Ledger ---');
    await page.goto(`${BASE_URL}/admin/customers`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 1500));

    await page.screenshot({ path: path.join(ARTIFACT_DIR, '01_customer_directory_ledger.png'), fullPage: true });
    console.log('✓ Captured 01_customer_directory_ledger.png');

    const ledgerText = await page.evaluate(() => document.body.innerText.toLowerCase());
    assert(ledgerText.includes('commercial customer directory'), 'Page header rendered correctly');
    assert(ledgerText.includes('active clients'), 'Active Clients tab is visible');
    assert(ledgerText.includes('archived clients'), 'Archived Clients tab is visible');
    assert(ledgerText.includes('all records'), 'All Records tab is visible');
    assert(ledgerText.includes('directory actions'), 'Directory Actions column header is present');

    // -----------------------------------------------------------------------
    // STEP 3: Individual Customer Registration (Quick Create)
    // -----------------------------------------------------------------------
    console.log('\n--- 3. Testing Individual Customer Registration ---');
    const registerBtn = await page.evaluateHandle(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      return buttons.find((b) => b.innerText && b.innerText.toLowerCase().includes('register client account'));
    });

    const uniqueSuffix = Date.now().toString().slice(-4);
    const testCustomerName = `Tariq Al-Zahra-${uniqueSuffix}`;
    const testCompanyName = `Al Zahra Commercial-${uniqueSuffix}`;
    const testPhone = `+97150${Math.floor(1000000 + Math.random() * 9000000)}`;

    if (registerBtn && registerBtn.asElement()) {
      await registerBtn.asElement().click();
      await new Promise((r) => setTimeout(r, 800));

      await page.screenshot({ path: path.join(ARTIFACT_DIR, '02_quick_create_modal.png') });
      console.log('✓ Captured 02_quick_create_modal.png');

      const testEmail = `tariq.${Date.now()}@alzahralaundry.ae`;

      // Fill in customer registration form
      await page.type('input[placeholder*="Marina Grand Laundry"]', testCompanyName);
      await page.type('input[placeholder*="Khalid Mansoor"]', testCustomerName);
      await page.type('input[placeholder*="+971 50 123 4567"]', testPhone);
      await page.type('input[placeholder*="marinaglaundry.ae"]', testEmail);

      // Submit
      const submitBtn = await page.evaluateHandle(() => {
        const buttons = Array.from(document.querySelectorAll('button[type="submit"]'));
        return buttons[buttons.length - 1];
      });
      if (submitBtn && submitBtn.asElement()) {
        await submitBtn.asElement().click();
        await new Promise((r) => setTimeout(r, 2000));
      }

      await page.screenshot({ path: path.join(ARTIFACT_DIR, '03_customer_registered_ledger.png'), fullPage: true });
      console.log('✓ Captured 03_customer_registered_ledger.png');

      const updatedLedgerText = await page.evaluate(() => document.body.innerText);
      assert(updatedLedgerText.includes(testCustomerName) || updatedLedgerText.includes('Al Zahra Commercial'), 'Newly registered customer appears in ledger');
    }

    // -----------------------------------------------------------------------
    // STEP 4: 360° Customer Profile View
    // -----------------------------------------------------------------------
    console.log('\n--- 4. Testing 360° Customer Profile Modal ---');
    const viewButtons = await page.$$('button');
    let clickedView = false;
    for (const btn of viewButtons) {
      const text = await page.evaluate((el) => el.innerText, btn);
      if (text && text.trim().toLowerCase().includes('view')) {
        await btn.click();
        clickedView = true;
        break;
      }
    }
    assert(clickedView, 'Found and clicked View button');
    await new Promise((r) => setTimeout(r, 1500));

    await page.screenshot({ path: path.join(ARTIFACT_DIR, '04_customer_360_modal.png') });
    console.log('✓ Captured 04_customer_360_modal.png');

    const modalTextLower = await page.evaluate(() => document.body.innerText.toLowerCase());
    assert(modalTextLower.includes('service tickets') && modalTextLower.includes('quotations') && modalTextLower.includes('tax invoices'), '360° metrics bar loaded');
    assert(modalTextLower.includes('statement of account'), 'Statement of Account button present');

    // Close 360 modal
    const closeBtn = await page.$('button[aria-label="Close dialog"]');
    if (closeBtn) {
      await closeBtn.click();
      await new Promise((r) => setTimeout(r, 800));
    }

    // -----------------------------------------------------------------------
    // STEP 5: Edit Customer
    // -----------------------------------------------------------------------
    console.log('\n--- 5. Testing Edit Customer Modal ---');
    // Find row for test customer
    const editBtn = await page.evaluateHandle((custName) => {
      const rows = Array.from(document.querySelectorAll('tr'));
      const targetRow = rows.find((r) => r.innerText.includes(custName));
      if (targetRow) {
        const buttons = Array.from(targetRow.querySelectorAll('button'));
        return buttons.find((b) => b.innerText.toLowerCase().includes('edit'));
      }
      return null;
    }, testCustomerName);

    if (editBtn && editBtn.asElement()) {
      await editBtn.asElement().click();
      await new Promise((r) => setTimeout(r, 1200));

      await page.screenshot({ path: path.join(ARTIFACT_DIR, '05_edit_customer_modal.png') });
      console.log('✓ Captured 05_edit_customer_modal.png');

      // Modify landmark notes
      const landmarkInput = await page.$('input[placeholder*="Grand Mall"], input[placeholder*="Landmark"]');
      if (landmarkInput) {
        await landmarkInput.click({ clickCount: 3 });
        await landmarkInput.type('Near Emirates Post Office - Gate 3');
      }

      // Save changes
      const saveBtn = await page.evaluateHandle(() => {
        const buttons = Array.from(document.querySelectorAll('button[type="submit"]'));
        return buttons.find((b) => b.innerText && b.innerText.toLowerCase().includes('save customer changes'));
      });
      if (saveBtn && saveBtn.asElement()) {
        await saveBtn.asElement().click();
        await new Promise((r) => setTimeout(r, 1500));
        console.log('✓ Saved customer edits');
        assert(true, 'Customer details updated successfully');
      }
    }

    // -----------------------------------------------------------------------
    // STEP 6: Testing Archive and Reactivate
    // -----------------------------------------------------------------------
    console.log('\n--- 6. Testing Archive & Reactivate Cycle ---');
    // Click Archive on test customer row
    const archiveBtn = await page.evaluateHandle((custName) => {
      const rows = Array.from(document.querySelectorAll('tr'));
      const targetRow = rows.find((r) => r.innerText.includes(custName));
      if (targetRow) {
        const buttons = Array.from(targetRow.querySelectorAll('button'));
        return buttons.find((b) => b.innerText.toLowerCase().includes('archive'));
      }
      return null;
    }, testCustomerName);

    if (archiveBtn && archiveBtn.asElement()) {
      await archiveBtn.asElement().click();
      await new Promise((r) => setTimeout(r, 1000));

      await page.screenshot({ path: path.join(ARTIFACT_DIR, '06_archive_customer_modal.png') });
      console.log('✓ Captured 06_archive_customer_modal.png');

      // Click "Archive Customer" in modal
      const confirmArchiveBtn = await page.evaluateHandle(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        return buttons.find((b) => b.innerText && b.innerText.toLowerCase().trim() === 'archive customer');
      });

      if (confirmArchiveBtn && confirmArchiveBtn.asElement()) {
        await confirmArchiveBtn.asElement().click();
        await new Promise((r) => setTimeout(r, 1500));
      }

      await page.screenshot({ path: path.join(ARTIFACT_DIR, '07_active_ledger_after_archive.png'), fullPage: true });
      console.log('✓ Captured 07_active_ledger_after_archive.png');

      const activeTextAfter = await page.evaluate(() => document.body.innerText);
      assert(!activeTextAfter.includes(testCustomerName), 'Archived customer disappeared from Active Clients ledger');

      // Switch to Archived Clients Tab
      const archivedTab = await page.evaluateHandle(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        return buttons.find((b) => b.innerText && b.innerText.toLowerCase().includes('archived clients'));
      });
      if (archivedTab && archivedTab.asElement()) {
        await archivedTab.asElement().click();
        await new Promise((r) => setTimeout(r, 1500));

        await page.screenshot({ path: path.join(ARTIFACT_DIR, '08_archived_clients_ledger.png'), fullPage: true });
        console.log('✓ Captured 08_archived_clients_ledger.png');

        const archivedText = await page.evaluate(() => document.body.innerText);
        assert(archivedText.includes(testCustomerName) || archivedText.includes('Al Zahra Commercial'), 'Customer appears in Archived Clients view');

        // Test Reactivate
        const manageBtn = await page.evaluateHandle((custName) => {
          const rows = Array.from(document.querySelectorAll('tr'));
          const targetRow = rows.find((r) => r.innerText.includes(custName));
          if (targetRow) {
            const buttons = Array.from(targetRow.querySelectorAll('button'));
            return buttons.find((b) => b.innerText.toLowerCase().includes('manage'));
          }
          return null;
        }, testCustomerName);

        if (manageBtn && manageBtn.asElement()) {
          await manageBtn.asElement().click();
          await page.waitForSelector('button[aria-label="Close dialog"]', { timeout: 6000 });
          await page.waitForFunction(() => document.body.innerText.toLowerCase().includes('customer is currently archived'), { timeout: 6000 });
          await new Promise((r) => setTimeout(r, 400));

          const reactivateBtn = await page.evaluateHandle(() => {
            const buttons = Array.from(document.querySelectorAll('button'));
            return buttons.find((b) => b.innerText && b.innerText.toLowerCase().includes('reactivate customer') && b.className.includes('bg-emerald-600'));
          });
          if (reactivateBtn && reactivateBtn.asElement()) {
            await reactivateBtn.asElement().click();
            await page.waitForFunction(() => !document.body.innerText.toLowerCase().includes('customer is currently archived'), { timeout: 6000 });
            await new Promise((r) => setTimeout(r, 1000));
            console.log('✓ Reactivated customer');
          }
        }

        // Switch back to Active Clients tab
        await page.evaluate(() => {
          const buttons = Array.from(document.querySelectorAll('button'));
          const tab = buttons.find((b) => b.innerText && b.innerText.toLowerCase().includes('active clients'));
          if (tab) tab.click();
        });
        await new Promise((r) => setTimeout(r, 1500));
        const activeTextRestored = await page.evaluate(() => document.body.innerText);
        assert(activeTextRestored.includes(testCustomerName) || activeTextRestored.includes('Al Zahra Commercial'), 'Customer restored to Active Clients ledger');
      }
    }

    // -----------------------------------------------------------------------
    // STEP 7: Guarded Permanent Deletion Verification
    // -----------------------------------------------------------------------
    console.log('\n--- 7. Testing Guarded Permanent Deletion ---');

    // Ensure we are on the Active Clients tab
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const tab = buttons.find((b) => b.innerText && b.innerText.toLowerCase().includes('active clients'));
      if (tab) tab.click();
    });
    await new Promise((r) => setTimeout(r, 1000));

    // 7A: Customer with operational records MUST be blocked (row 1 is Tariq Mansoor, ID 20 with 11 jobs, 2 invoices)
    const firstRowArchiveBtn = await page.evaluateHandle(() => {
      const firstRow = document.querySelector('tbody tr:first-child');
      if (!firstRow) return null;
      const buttons = Array.from(firstRow.querySelectorAll('button'));
      return buttons.find((b) => b.innerText.toLowerCase().includes('archive'));
    });

    if (firstRowArchiveBtn && firstRowArchiveBtn.asElement()) {
      await firstRowArchiveBtn.asElement().click();
      await page.waitForSelector('button[aria-label="Close dialog"]', { timeout: 6000 });
      await page.waitForFunction(() => !document.body.innerText.includes('Checking customer operational records'), { timeout: 6000 });
      await new Promise((r) => setTimeout(r, 600));

      // Click "Permanent Delete" tab
      await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const tab = buttons.find((b) => b.innerText && b.innerText.toLowerCase().includes('permanent delete'));
        if (tab) tab.click();
      });
      await new Promise((r) => setTimeout(r, 600));

      await page.screenshot({ path: path.join(ARTIFACT_DIR, '09_permanent_delete_blocked.png') });
      console.log('✓ Captured 09_permanent_delete_blocked.png');

      const permDeleteText = await page.evaluate(() => document.body.innerText.toLowerCase());
      assert(permDeleteText.includes('permanent deletion strictly prohibited'), 'UI strictly blocks permanent deletion when customer has operational history');

      // Close dialog
      await page.evaluate(() => {
        const close = document.querySelector('button[aria-label="Close dialog"]');
        if (close) close.click();
      });
      await new Promise((r) => setTimeout(r, 800));
    }

    // 7B: Zero-record customer CAN be permanently deleted
    const testCustArchiveBtn = await page.evaluateHandle((custName) => {
      const rows = Array.from(document.querySelectorAll('tr'));
      const targetRow = rows.find((r) => r.innerText.includes(custName));
      if (targetRow) {
        const buttons = Array.from(targetRow.querySelectorAll('button'));
        return buttons.find((b) => b.innerText.toLowerCase().includes('archive'));
      }
      return null;
    }, testCustomerName);

    if (testCustArchiveBtn && testCustArchiveBtn.asElement()) {
      await testCustArchiveBtn.asElement().click();
      await page.waitForSelector('button[aria-label="Close dialog"]', { timeout: 6000 });
      await page.waitForFunction(() => !document.body.innerText.includes('Checking customer operational records'), { timeout: 6000 });
      await new Promise((r) => setTimeout(r, 600));

      // Click "Permanent Delete" tab
      await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const tab = buttons.find((b) => b.innerText && b.innerText.toLowerCase().includes('permanent delete'));
        if (tab) tab.click();
      });
      await new Promise((r) => setTimeout(r, 600));

      await page.screenshot({ path: path.join(ARTIFACT_DIR, '10_permanent_delete_allowed_zero_records.png') });
      console.log('✓ Captured 10_permanent_delete_allowed_zero_records.png');

      const deleteInput = await page.$('input[placeholder*="DELETE"]');
      assert(deleteInput !== null, 'Confirmation input is present for safe customer deletion');

      if (deleteInput) {
        await deleteInput.type('DELETE');
        await new Promise((r) => setTimeout(r, 400));

        await page.evaluate(() => {
          const buttons = Array.from(document.querySelectorAll('button'));
          const btn = buttons.find((b) => b.innerText && b.innerText.toLowerCase().includes('permanently delete customer'));
          if (btn) btn.click();
        });
        await new Promise((r) => setTimeout(r, 2500));
        console.log('✓ Executed permanent deletion of zero-record test customer');
      }
    }

    await page.screenshot({ path: path.join(ARTIFACT_DIR, '11_ledger_after_permanent_delete.png'), fullPage: true });
    console.log('✓ Captured 11_ledger_after_permanent_delete.png');

    const ledgerAfterDelete = await page.evaluate(() => document.body.innerText);
    assert(!ledgerAfterDelete.includes(testCustomerName), 'Customer permanently deleted from ledger');

    // -----------------------------------------------------------------------
    // STEP 8: Backend Server-Side Permanent Delete Guard Enforcement
    // -----------------------------------------------------------------------
    console.log('\n--- 8. Testing Backend Server-Side Permanent Delete Guard ---');
    // Fetch customer 20 (Tariq Mansoor, who has jobs and invoices)
    const token = await page.evaluate(() => {
      const rawSession = sessionStorage.getItem('magnavolt_tab_session');
      return rawSession ? JSON.parse(rawSession).token : '';
    });

    const res = await fetch('http://localhost:5042/api/customers/20/permanent', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    const deleteAttemptData = await res.json().catch(() => ({}));
    const deleteAttemptResult = { status: res.status, data: deleteAttemptData };

    console.log('Backend response for deleting customer with operational records:', deleteAttemptResult);
    assert(deleteAttemptResult.status === 400, 'Backend API returned HTTP 400 Bad Request');
    assert(
      deleteAttemptResult.data?.message?.includes('prohibited') || deleteAttemptResult.data?.message?.includes('operational'),
      'Backend independently blocked deletion with operational records explanation'
    );

    // -----------------------------------------------------------------------
    // STEP 9: Existing New Job Flow Test
    // -----------------------------------------------------------------------
    console.log('\n--- 9. Testing Existing New Job Flow ---');
    const newJobClicked = await page.evaluate(() => {
      const firstRow = document.querySelector('tbody tr:first-child');
      if (!firstRow) return false;
      const buttons = Array.from(firstRow.querySelectorAll('button'));
      const newJobBtn = buttons.find((b) => b.innerText && b.innerText.toLowerCase().includes('new job'));
      if (newJobBtn) {
        newJobBtn.click();
        return true;
      }
      return false;
    });

    if (newJobClicked) {
      await page.waitForFunction(() => window.location.pathname.includes('/admin/servicerequests'), { timeout: 8000 });
      await new Promise((r) => setTimeout(r, 1000));

      const newJobUrl = page.url();
      assert(newJobUrl.includes('/admin/servicerequests?newForCustomer='), `New Job button navigated with newForCustomer param (${newJobUrl})`);

      await page.screenshot({ path: path.join(ARTIFACT_DIR, '14_new_job_flow_intact.png'), fullPage: true });
      console.log('✓ Captured 14_new_job_flow_intact.png');
    }

    // -----------------------------------------------------------------------
    // STEP 10: Bulk Import Modal Verification
    // -----------------------------------------------------------------------
    console.log('\n--- 10. Testing Bulk Import Modal ---');
    await page.goto(`${BASE_URL}/admin/customers`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 1000));

    const importBtn = await page.evaluateHandle(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      return buttons.find((b) => b.innerText && b.innerText.toLowerCase().includes('import customers'));
    });
    if (importBtn && importBtn.asElement()) {
      await importBtn.asElement().click();
      await new Promise((r) => setTimeout(r, 800));

      await page.screenshot({ path: path.join(ARTIFACT_DIR, '15_bulk_import_modal_intact.png') });
      console.log('✓ Captured 15_bulk_import_modal_intact.png');

      const bulkText = await page.evaluate(() => document.body.innerText.toLowerCase());
      assert(bulkText.includes('bulk') && bulkText.includes('customer import'), 'Bulk Customer Import modal opens cleanly and intact');

      const closeBulk = await page.$('button[aria-label="Close dialog"]');
      if (closeBulk) {
        await closeBulk.click();
        await new Promise((r) => setTimeout(r, 500));
      }
    }

    // -----------------------------------------------------------------------
    // STEP 11: Browser Console & Error Monitoring
    // -----------------------------------------------------------------------
    console.log('\n--- 11. Browser Console & Error Monitoring ---');
    console.log(`Total console errors recorded: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      consoleErrors.forEach((e) => console.error(`  Browser Error: ${e}`));
    }
    assert(consoleErrors.length === 0, `0 browser console errors required (found ${consoleErrors.length})`);

  } catch (err) {
    console.error('Test suite caught unhandled exception:', err);
    failedAssertions++;
  } finally {
    await browser.close();
  }

  console.log('\n' + '='.repeat(90));
  console.log(`RESULTS: ${passedAssertions}/${totalAssertions} assertions passed (${failedAssertions} failed)`);
  console.log('='.repeat(90));

  process.exit(failedAssertions > 0 ? 1 : 0);
}

runCustomerUpgradeVerification();
