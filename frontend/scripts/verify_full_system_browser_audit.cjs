/**
 * MAGNAVOLT LLC-SPC UAE — Full System Browser Regression & UI Verification Suite
 * ==============================================================================
 * Tests the entire interactive UI using real Google Chrome via Puppeteer-Core:
 * 
 * 1. Technician Portal Authentication & Job Feed (/tech/jobs)
 * 2. Complete & Invoice Modal UI & Interaction Audit:
 *    - Settlement Toggle: "Collect Payment Now" vs "Invoice on Terms / Unpaid"
 *    - Clickable Payment Terms Pills ('Net 15 Days', 'Net 30 Days', 'Net 60 Days', 'Due upon receipt')
 *    - Dynamic Input updates & 'Clear terms' functionality
 *    - Settlement method pills & amount input
 * 3. Quotation & Invoice A4 Previews & Zero-Boilerplate Inspection
 * 4. Admin Portal Authentication & Unassigned / Admin Override UI (/admin/servicerequests)
 * 5. Multi-Viewport Responsive Verification (Desktop 1440x900, Tablet 800x1024, Mobile 390x844)
 * 6. Console Error & Network Exception Monitoring (0 errors required)
 */

const puppeteer = require('../node_modules/puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE_URL = 'http://localhost:3000';
const ARTIFACT_DIR = path.resolve(__dirname, '../../docs/screenshots/full_system_audit');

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

async function runBrowserAudit() {
  console.log('='.repeat(90));
  console.log('🌐 MAGNAVOLT — FULL SYSTEM REAL BROWSER INTERACTION & REGRESSION AUDIT');
  console.log('='.repeat(90));

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900'],
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  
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
    // STEP 1: Technician Authentication & Job Ledger
    // -----------------------------------------------------------------------
    console.log('\n--- 1. Technician Authentication & Job Feed ---');
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/tech/login`, { waitUntil: 'networkidle0' });
    
    // Login as Technician Ahmed
    await page.type('input[type="text"], input[name="username"]', 'tech.ahmed');
    await page.type('input[type="password"], input[name="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => window.location.pathname.includes('/tech/jobs'), { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 1000));

    const techUrl = page.url();
    assert(techUrl.includes('/tech/jobs'), `Technician landed on /tech/jobs (${techUrl})`);
    
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '01_tech_jobs_feed.png'), fullPage: true });
    console.log('✓ Captured 01_tech_jobs_feed.png');

    // Verify assigned job cards
    const feedText = await page.evaluate(() => document.body.innerText);
    assert(feedText.includes('SR-2026-0002') || feedText.includes('SR-2026-0006'), 'Assigned jobs visible in technician feed');

    // -----------------------------------------------------------------------
    // STEP 2: Job Details & Complete and Invoice Modal Audit
    // -----------------------------------------------------------------------
    console.log('\n--- 2. Auditing Complete and Invoice Modal ---');
    // Navigate to SR-2026-0006 (Approved / InProgress)
    await page.goto(`${BASE_URL}/tech/jobs/6`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 1200));

    // Click "GENERATE FINAL INVOICE & COMPLETE JOB" button
    const completeBtn = await page.evaluateHandle(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      return buttons.find((b) => b.innerText && (b.innerText.includes('GENERATE FINAL INVOICE') || b.innerText.includes('COMPLETE JOB')));
    });

    if (completeBtn && completeBtn.asElement()) {
      await completeBtn.asElement().click();
      await new Promise((r) => setTimeout(r, 1000));
      
      await page.screenshot({ path: path.join(ARTIFACT_DIR, '02_complete_invoice_modal_initial.png') });
      console.log('✓ Captured 02_complete_invoice_modal_initial.png');

      // Test "Invoice on Terms (Unpaid)" radio
      await page.evaluate(() => {
        const radios = document.querySelectorAll('input[name="settlement_mode"]');
        if (radios.length > 1) {
          (radios[1]).click();
        }
      });
      await new Promise((r) => setTimeout(r, 800));

      // Verify terms preset pills are visible
      const modalText = await page.evaluate(() => document.body.innerText);
      assert(modalText.includes('Net 15 Days') || modalText.includes('Net 30 Days'), 'Payment terms preset pills rendered');
      assert(modalText.includes('Due upon receipt'), '"Due upon receipt" pill rendered');

      // Click 'Net 30 Days' pill
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const net30 = btns.find((b) => b.innerText && b.innerText.trim() === 'Net 30 Days');
        if (net30) (net30).click();
      });
      await new Promise((r) => setTimeout(r, 500));
      
      const inputValue = await page.evaluate(() => {
        const input = document.querySelector('input[placeholder*="Custom payment terms"], input[placeholder*="Net 30 Days"]');
        return input ? input.value : '';
      });
      assert(inputValue === 'Net 30 Days', `Terms input successfully populated with 'Net 30 Days' (actual: '${inputValue}')`);
      
      await page.screenshot({ path: path.join(ARTIFACT_DIR, '03_modal_net30_terms_selected.png') });
      console.log('✓ Captured 03_modal_net30_terms_selected.png');

      // Test Clear Terms button
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const clear = btns.find((b) => b.innerText && b.innerText.includes('Clear'));
        if (clear) (clear).click();
      });
      await new Promise((r) => setTimeout(r, 500));
      const clearedVal = await page.evaluate(() => {
        const input = document.querySelector('input[placeholder*="Custom payment terms"], input[placeholder*="Net 30 Days"]');
        return input ? input.value : '';
      });
      assert(clearedVal === '', 'Terms input cleared successfully upon clicking Clear terms');

      // Switch back to "Collect Payment Now"
      await page.evaluate(() => {
        const radios = document.querySelectorAll('input[name="settlement_mode"]');
        if (radios.length > 0) {
          (radios[0]).click();
        }
      });
      await new Promise((r) => setTimeout(r, 500));
      const textAfterSwitch = await page.evaluate(() => document.body.innerText);
      assert(textAfterSwitch.includes('Payment Method') || textAfterSwitch.includes('Amount Received') || textAfterSwitch.includes('Cash'), 'Immediate payment options restored');

      // Close modal
      const closeBtn = await page.evaluateHandle(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        return btns.find((b) => b.innerText && (b.innerText.includes('Cancel') || b.innerText.includes('Close')));
      });
      if (closeBtn && closeBtn.asElement()) {
        await closeBtn.asElement().click();
        await new Promise((r) => setTimeout(r, 800));
      }
    }

    // -----------------------------------------------------------------------
    // STEP 3: Quotation Preview & A4 Rendering
    // -----------------------------------------------------------------------
    console.log('\n--- 3. Quotation Preview & A4 Rendering ---');
    await page.goto(`${BASE_URL}/tech/quotations`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 1200));

    const quoteRowLink = await page.$('a[href*="/tech/quotations/"]');
    if (quoteRowLink) {
      await quoteRowLink.click();
      await new Promise((r) => setTimeout(r, 2000));
      
      await page.screenshot({ path: path.join(ARTIFACT_DIR, '04_tech_quotation_preview.png'), fullPage: true });
      console.log('✓ Captured 04_tech_quotation_preview.png');

      const previewText = await page.evaluate(() => document.body.innerText);
      assert(previewText.includes('QT-') || previewText.includes('AED') || previewText.includes('Quotation'), 'Quotation preview rendered official quotation elements');
      assert(!previewText.includes('Warranty Terms: 90 Days'), 'ZERO unentered 90-day warranty boilerplate');
    }

    // -----------------------------------------------------------------------
    // STEP 4: Admin Portal Audit
    // -----------------------------------------------------------------------
    console.log('\n--- 4. Admin Portal & Invoices Audit ---');
    // Clear storage and navigate to Admin Login
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${BASE_URL}/admin/login`, { waitUntil: 'networkidle0' });
    await page.type('input[type="text"], input[name="username"]', 'admin');
    await page.type('input[type="password"], input[name="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => window.location.pathname.includes('/admin/'), { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 1200));

    // Admin Service Requests
    await page.goto(`${BASE_URL}/admin/servicerequests`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 1500));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '05_admin_service_requests.png'), fullPage: true });
    console.log('✓ Captured 05_admin_service_requests.png');

    const adminSrText = await page.evaluate(() => document.body.innerText);
    assert(adminSrText.includes('SR-2026-0001'), 'Unassigned request SR-2026-0001 visible in admin portal');

    // Admin Invoices Ledger
    await page.goto(`${BASE_URL}/admin/invoices`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 1500));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '06_admin_invoices_ledger.png'), fullPage: true });
    console.log('✓ Captured 06_admin_invoices_ledger.png');

    const invText = await page.evaluate(() => document.body.innerText);
    assert(invText.includes('INV-2026-0001') || invText.includes('INV-2026-0002'), 'Invoices visible in admin ledger');

    // Open INV-2026-0001 detail
    const invLink = await page.$('a[href*="/admin/invoices/"]');
    if (invLink) {
      await invLink.click();
      await new Promise((r) => setTimeout(r, 2000));
      await page.screenshot({ path: path.join(ARTIFACT_DIR, '07_admin_invoice_detail.png'), fullPage: true });
      console.log('✓ Captured 07_admin_invoice_detail.png');
    }

    // -----------------------------------------------------------------------
    // STEP 5: Multi-Viewport Responsive Verification
    // -----------------------------------------------------------------------
    console.log('\n--- 5. Multi-Viewport Responsive Verification ---');
    
    // Tablet: 800x1024
    await page.setViewport({ width: 800, height: 1024 });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '08_responsive_tablet_800x1024.png'), fullPage: true });
    console.log('✓ Captured 08_responsive_tablet_800x1024.png');

    // Mobile: 390x844
    await page.setViewport({ width: 390, height: 844 });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '09_responsive_mobile_390x844.png'), fullPage: true });
    console.log('✓ Captured 09_responsive_mobile_390x844.png');

    // -----------------------------------------------------------------------
    // STEP 6: Console Error & Integrity Check
    // -----------------------------------------------------------------------
    console.log('\n--- 6. Browser Console & Error Integrity ---');
    if (consoleErrors.length > 0) {
      console.log('Console Errors captured:', consoleErrors);
    }
    assert(consoleErrors.length === 0, `0 browser console errors / runtime exceptions (actual: ${consoleErrors.length})`);

  } finally {
    await browser.close();
  }

  // Summary
  console.log('\n' + '='.repeat(90));
  console.log(`BROWSER AUDIT ASSERTIONS: TOTAL: ${totalAssertions} | PASSED: ${passedAssertions} | FAILED: ${failedAssertions}`);
  console.log('='.repeat(90));

  if (failedAssertions > 0) {
    process.exit(1);
  }
}

runBrowserAudit().catch((err) => {
  console.error('Fatal error during browser audit execution:', err);
  process.exit(1);
});
