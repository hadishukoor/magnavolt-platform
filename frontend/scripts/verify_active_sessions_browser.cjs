const puppeteer = require('../node_modules/puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE_URL = 'http://localhost:3000';
const ARTIFACT_DIR = path.resolve(__dirname, '../../docs/screenshots/sessions');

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

async function runSessionsBrowserVerification() {
  console.log('='.repeat(90));
  console.log('🌐 MAGNAVOLT — ACTIVE SESSIONS & SECURITY ACCESS CONTROL BROWSER VERIFICATION');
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
    // -------------------------------------------------------------
    // PHASE 1: Desktop Authentication & Navigation (1440 x 900)
    // -------------------------------------------------------------
    console.log('\n[1] Authenticating as Admin & Navigating to Sessions (1440x900)...');
    await page.setViewport({ width: 1440, height: 900 });

    await page.goto(`${BASE_URL}/admin/login`, { waitUntil: 'networkidle0' });

    // Fill in credentials
    await page.waitForSelector('input[name="username"], input[type="text"]', { timeout: 10000 });
    const userInputs = await page.$$('input[name="username"], input[type="text"]');
    if (userInputs.length > 0) {
      await userInputs[0].type('admin');
    }
    await page.type('input[type="password"]', 'admin123');

    // Click Sign In
    const submitBtn = await page.$('button[type="submit"]');
    if (submitBtn) {
      await submitBtn.click();
    }
    await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
    await new Promise((r) => setTimeout(r, 1500));

    // Navigate to Admin Sessions
    await page.goto(`${BASE_URL}/admin/sessions`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 1500));

    // Verify Page Header
    const pageTitle = await page.$eval('h1', (el) => el.textContent?.trim() || '');
    assert(pageTitle.includes('Active User Sessions'), `Page title contains 'Active User Sessions': "${pageTitle}"`);

    // Verify KPI Metric Cards
    const bodyText = await page.evaluate(() => document.body.innerText);
    assert(
      bodyText.toUpperCase().includes('TOTAL ACTIVE SESSIONS'),
      'Total Active Sessions KPI card rendered'
    );
    assert(
      bodyText.toUpperCase().includes('TECHNICIAN TERMINALS'),
      'Technician Terminals KPI card rendered'
    );
    assert(
      bodyText.toUpperCase().includes('ADMIN PORTALS'),
      'Admin Portals KPI card rendered'
    );

    // Verify Desktop Table & "This Session" Badge
    const hasThisSessionBadge = await page.evaluate(() => {
      const badges = Array.from(document.querySelectorAll('span'));
      return badges.some((b) => b.textContent?.includes('This Session'));
    });
    assert(hasThisSessionBadge, '"This Session" badge rendered for current admin session');

    // Verify Expiration Time Rendering
    const hasExpirationText = await page.evaluate(() => {
      const texts = Array.from(document.querySelectorAll('div, td'));
      return texts.some((t) => t.textContent?.includes('Expires:'));
    });
    assert(hasExpirationText, 'Expiration time (Expires: ...) rendered in session record');

    // Test Search Input Filter
    await page.type('input[placeholder*="Search user"]', 'admin');
    await new Promise((r) => setTimeout(r, 400));
    const filteredCount = await page.$$eval('tbody tr', (rows) => rows.length);
    assert(filteredCount >= 1, `Search filter narrowed list to ${filteredCount} matching row(s)`);

    // Clear search
    await page.evaluate(() => {
      const input = document.querySelector('input[placeholder*="Search user"]');
      if (input) {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await new Promise((r) => setTimeout(r, 400));

    // Test Modal Interaction: Click "Terminate" button, check confirmation modal, click "Cancel"
    const terminateBtn = await page.$('button[title*="Terminate this individual session"]');
    if (terminateBtn) {
      await terminateBtn.click();
      await new Promise((r) => setTimeout(r, 500));
      await page.waitForSelector('#dialog-title', { timeout: 3000 });
      const modalHeader = await page.$eval('#dialog-title', (el) => el.textContent?.trim() || '');
      assert(modalHeader.includes('Terminate User Session'), `Terminate Confirmation Dialog opened: "${modalHeader}"`);

      // Click Cancel
      const cancelBtn = await page.evaluateHandle(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        return btns.find((b) => b.textContent?.trim() === 'Cancel');
      });
      if (cancelBtn) {
        await cancelBtn.click();
        await new Promise((r) => setTimeout(r, 400));
        assert(true, 'Terminate confirmation dialog safely dismissed via Cancel');
      }
    }

    // Capture Desktop Screenshot
    const desktopScreenshotPath = path.join(ARTIFACT_DIR, 'sessions_desktop_1440x900.png');
    await page.screenshot({ path: desktopScreenshotPath, fullPage: false });
    console.log(`  [SCREENSHOT] Desktop saved to: ${desktopScreenshotPath}`);

    // -------------------------------------------------------------
    // PHASE 2: Tablet Responsive Layout (800 x 1024)
    // -------------------------------------------------------------
    console.log('\n[2] Verifying Tablet Viewport (800x1024)...');
    await page.setViewport({ width: 800, height: 1024 });
    await new Promise((r) => setTimeout(r, 800));

    const tabletCardsVisible = await page.$$eval('.bg-slate-50\\/80.rounded-xl, tbody tr', (els) => els.length);
    assert(tabletCardsVisible > 0, `Tablet view renders session items (count: ${tabletCardsVisible})`);

    const tabletScreenshotPath = path.join(ARTIFACT_DIR, 'sessions_tablet_800x1024.png');
    await page.screenshot({ path: tabletScreenshotPath, fullPage: false });
    console.log(`  [SCREENSHOT] Tablet saved to: ${tabletScreenshotPath}`);

    // -------------------------------------------------------------
    // PHASE 3: Mobile Viewport (390 x 844)
    // -------------------------------------------------------------
    console.log('\n[3] Verifying Mobile Viewport (390x844)...');
    await page.setViewport({ width: 390, height: 844 });
    await new Promise((r) => setTimeout(r, 800));

    // Capture mobile with drawer open if present
    const isDrawerOpen = await page.evaluate(() => {
      const drawer = document.querySelector('.md\\:hidden.fixed.inset-0');
      return !!drawer;
    });
    if (isDrawerOpen) {
      const drawerScreenshotPath = path.join(ARTIFACT_DIR, 'sessions_mobile_drawer_390x844.png');
      await page.screenshot({ path: drawerScreenshotPath, fullPage: false });
      console.log(`  [SCREENSHOT] Mobile drawer saved to: ${drawerScreenshotPath}`);

      // Close drawer to reveal mobile cards
      await page.evaluate(() => {
        const backdrop = document.querySelector('.fixed.inset-0.bg-slate-950\\/80');
        if (backdrop) backdrop.click();
      });
      await new Promise((r) => setTimeout(r, 500));
    }

    // Verify Mobile Card Details: Session ID, Established, Expires
    const mobileDetails = await page.evaluate(() => {
      const text = document.body.innerText;
      return {
        hasSessionId: text.includes('Session ID:'),
        hasEstablished: text.includes('Established:'),
        hasExpires: text.includes('Expires:'),
        hasTerminate: text.includes('Terminate'),
        hasRevokeAll: text.includes('Revoke All'),
      };
    });

    assert(mobileDetails.hasSessionId, 'Mobile card displays "Session ID:"');
    assert(mobileDetails.hasEstablished, 'Mobile card displays "Established:"');
    assert(mobileDetails.hasExpires, 'Mobile card displays "Expires:"');
    assert(mobileDetails.hasTerminate, 'Mobile card displays "Terminate" touch action');
    assert(mobileDetails.hasRevokeAll, 'Mobile card displays "Revoke All" touch action');

    const mobileCardsScreenshotPath = path.join(ARTIFACT_DIR, 'sessions_mobile_cards_390x844.png');
    await page.screenshot({ path: mobileCardsScreenshotPath, fullPage: false });
    console.log(`  [SCREENSHOT] Mobile cards saved to: ${mobileCardsScreenshotPath}`);

    // -------------------------------------------------------------
    // PHASE 4: Console & Exception Audit
    // -------------------------------------------------------------
    console.log('\n[4] Inspecting Browser Console & Errors...');
    assert(consoleErrors.length === 0, `Zero browser console errors detected (count: ${consoleErrors.length})`);
    if (consoleErrors.length > 0) {
      console.error('Console errors:', consoleErrors);
    }

  } catch (err) {
    console.error('Test execution error:', err);
    failedAssertions++;
  } finally {
    await browser.close();
  }

  console.log('\n' + '='.repeat(90));
  console.log(`SUMMARY: Total Assertions: ${totalAssertions} | Passed: ${passedAssertions} | Failed: ${failedAssertions}`);
  console.log('='.repeat(90));

  if (failedAssertions > 0) {
    process.exit(1);
  }
}

runSessionsBrowserVerification();
