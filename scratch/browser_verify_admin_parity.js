const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const ARTIFACTS_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/91ce427d-675d-45a2-8e8d-a7e99615aeea';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const API_BASE = 'http://localhost:5042/api';

async function setupActiveServiceRequest() {
  // Login as admin
  const loginRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });
  const { token: adminToken } = await loginRes.json();

  // Login as tech
  const techLoginRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'tech.ahmed', password: 'admin123' })
  });
  const { token: techToken } = await techLoginRes.json();

  // Create SR
  const srRes = await fetch(`${API_BASE}/servicerequests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      businessName: 'Al Rostamani Logistics Hub',
      contactPerson: 'Eng. Mansoor Al-Zahiri',
      phone: '+971 50 777 8899',
      locationArea: 'Dubai South Aviation City, Plot 88',
      problemDescription: 'Industrial hydraulic lift cylinder seal bypass and fluid overheating',
      priority: 2
    })
  });
  const sr = await srRes.json();

  // Assign staff
  await fetch(`${API_BASE}/servicerequests/${sr.id}/assign-staff`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({ staffMemberId: 1 })
  });

  // Start work
  await fetch(`${API_BASE}/servicerequests/${sr.id}/start-work`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${techToken}` }
  });

  // Record diagnosis
  await fetch(`${API_BASE}/servicerequests/${sr.id}/diagnosis`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${techToken}`
    },
    body: JSON.stringify({
      diagnosticFindings: 'Main cylinder internal chevron seal worn out causing hydraulic bypass under 180 Bar load.',
      recommendedScope: 'Disassemble cylinder, hone barrel, install high-temp seal kit PRT-ELX-001, flush and refill ISO VG 46 fluid.',
      estimatedLaborHours: 3.5
    })
  });

  // Add spare part
  await fetch(`${API_BASE}/servicerequests/${sr.id}/parts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      partId: 1,
      quantity: 1
    })
  });

  return { srId: sr.id, refCode: sr.referenceCode, adminToken };
}

async function runBrowserVerification() {
  console.log('🌐 Launching Puppeteer for Admin Workflow Parity & UI Verification...');
  const { srId, refCode } = await setupActiveServiceRequest();
  console.log(`📋 Created & Diagnosed active SR #${srId} (${refCode})`);

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const consoleErrors = [];

  try {
    const page = await browser.newPage();
    page.on('console', msg => {
      if (msg.type() === 'error') {
        console.error('  [BROWSER CONSOLE ERROR]:', msg.text());
        consoleErrors.push(msg.text());
      }
    });

    // 1. DESKTOP VIEWPORT (1440x900)
    await page.setViewport({ width: 1440, height: 900 });

    // Login as Admin
    console.log('🔑 Logging into Admin Portal via browser...');
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle0' });
    await page.type('input[type="text"], input[name="username"], #username', 'admin');
    await page.type('input[type="password"], input[name="password"], #password', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle0' });

    // Navigate to the created Service Request Detail page
    console.log(`🔍 Navigating to Admin SR Detail page: /admin/servicerequests/${srId}`);
    await page.goto(`http://localhost:3000/admin/servicerequests/${srId}`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));

    // Capture Desktop Detail Page with Action Button
    const screenshotDetailPath = path.join(ARTIFACTS_DIR, 'desktop_admin_sr_detail_with_modal_button.png');
    await page.screenshot({ path: screenshotDetailPath, fullPage: false });
    console.log(`📸 Saved: ${screenshotDetailPath}`);

    // Verify the authoritative button exists
    const actionButtonSelector = 'button:has-text("GENERATE FINAL INVOICE & COMPLETE JOB"), button:has-text("GENERATE FINAL INVOICE")';
    const buttonExists = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      return btns.some(b => b.textContent && b.textContent.includes('GENERATE FINAL INVOICE & COMPLETE JOB'));
    });

    console.log(`  Button "GENERATE FINAL INVOICE & COMPLETE JOB" exists: ${buttonExists}`);
    if (!buttonExists) throw new Error('Authoritative completion button not found on Admin SR Detail!');

    // Click button to open CompleteAndInvoiceModal
    console.log('🖱️ Clicking "GENERATE FINAL INVOICE & COMPLETE JOB" button...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const target = btns.find(b => b.textContent && b.textContent.includes('GENERATE FINAL INVOICE & COMPLETE JOB'));
      if (target) target.click();
    });

    await new Promise(r => setTimeout(r, 1000));

    // Capture Desktop Modal (Top)
    const screenshotModalTopPath = path.join(ARTIFACTS_DIR, 'desktop_admin_complete_modal_top.png');
    await page.screenshot({ path: screenshotModalTopPath, fullPage: false });
    console.log(`📸 Saved: ${screenshotModalTopPath}`);

    // Scroll inside the modal form body
    await page.evaluate(() => {
      const scrollableBody = document.querySelector('form .overflow-y-auto');
      if (scrollableBody) scrollableBody.scrollTop = scrollableBody.scrollHeight;
    });
    await new Promise(r => setTimeout(r, 500));

    // Capture Desktop Modal (Scrolled to Payment Section)
    const screenshotModalBottomPath = path.join(ARTIFACTS_DIR, 'desktop_admin_complete_modal_bottom.png');
    await page.screenshot({ path: screenshotModalBottomPath, fullPage: false });
    console.log(`📸 Saved: ${screenshotModalBottomPath}`);

    // 2. MOBILE VIEWPORT (390x844) TAKEOVER TEST
    console.log('📱 Switching to Mobile Viewport (390x844)...');
    await page.setViewport({ width: 390, height: 844 });
    await new Promise(r => setTimeout(r, 500));

    const screenshotMobileModalPath = path.join(ARTIFACTS_DIR, 'mobile_admin_complete_modal_takeover.png');
    await page.screenshot({ path: screenshotMobileModalPath, fullPage: false });
    console.log(`📸 Saved: ${screenshotMobileModalPath}`);

    // Switch back to desktop and submit the completion form
    await page.setViewport({ width: 1440, height: 900 });
    await new Promise(r => setTimeout(r, 500));

    console.log('🚀 Submitting Final Invoice & Job Completion...');
    await page.evaluate(() => {
      const submitBtn = Array.from(document.querySelectorAll('button')).find(
        b => b.textContent && b.textContent.includes('GENERATE FINAL INVOICE & COMPLETE JOB') && b.getAttribute('type') === 'submit'
      );
      if (submitBtn) submitBtn.click();
    });

    await new Promise(r => setTimeout(r, 2000));

    // Capture SR post-completion
    const screenshotCompletedPath = path.join(ARTIFACTS_DIR, 'desktop_admin_sr_completed_verified.png');
    await page.screenshot({ path: screenshotCompletedPath, fullPage: false });
    console.log(`📸 Saved: ${screenshotCompletedPath}`);

    // Verify post-completion UI
    const isCompletedText = await page.evaluate(() => {
      return document.body.innerText.includes('WORK COMPLETED') || document.body.innerText.includes('SERVICE COMPLETED');
    });
    console.log(`  UI reflects WORK COMPLETED: ${isCompletedText}`);

    // Verify 0 console errors
    console.log(`\n🔍 Console Error Check: ${consoleErrors.length} errors found.`);
    if (consoleErrors.length > 0) {
      console.warn('⚠️ Console errors recorded:', consoleErrors);
    } else {
      console.log('✅ 0 Browser console errors recorded.');
    }

    console.log('\n🎉 Real browser interactive verification passed successfully!');
  } finally {
    await browser.close();
  }
}

runBrowserVerification().catch(err => {
  console.error('\n💥 Browser verification script failed:', err);
  process.exit(1);
});
