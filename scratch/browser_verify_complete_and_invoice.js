const puppeteer = require('puppeteer-core');
const axios = require('axios');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const API_URL = 'http://localhost:5042/api';
const UI_URL = 'http://localhost:3000';
const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/91ce427d-675d-45a2-8e8d-a7e99615aeea';

async function setupData() {
  // Login as admin
  const adminRes = await axios.post(`${API_URL}/auth/login`, {
    username: 'admin',
    password: 'admin123'
  });
  const adminToken = adminRes.data.token;
  const adminHeaders = { headers: { Authorization: `Bearer ${adminToken}` } };

  // Create part
  const partRes = await axios.post(`${API_URL}/parts`, {
    partNumber: `UI-PRT-${Date.now()}`,
    partName: 'Electrolux Drainage Solenoid Valve 24V',
    category: 'Valves',
    stockQuantity: 15,
    minimumStockQuantity: 3,
    defaultSellingPriceAed: 320.00,
    costPriceAed: 160.00
  }, adminHeaders);
  const part = partRes.data;

  // Create Service Request
  const srRes = await axios.post(`${API_URL}/servicerequests`, {
    businessName: 'Atlantis The Royal Hotel Laundry',
    contactPerson: 'Zubair Al Mansoor',
    phone: '+971 50 777 6655',
    locationArea: 'Palm Jumeirah, Dubai',
    problemDescription: 'Washing machine drain pump error E03 on spin phase',
    priority: 3
  }, adminHeaders);
  const sr = srRes.data;

  // Assign to tech.ahmed (StaffId: 1)
  await axios.patch(`${API_URL}/servicerequests/${sr.id}/assign-staff`, { staffMemberId: 1 }, adminHeaders);

  // Login as tech
  const techRes = await axios.post(`${API_URL}/auth/login`, {
    username: 'tech.ahmed',
    password: 'admin123'
  });
  const techHeaders = { headers: { Authorization: `Bearer ${techRes.data.token}` } };

  // Start work
  await axios.post(`${API_URL}/servicerequests/${sr.id}/start-work`, {}, techHeaders);

  // Log diagnosis & scope
  await axios.post(`${API_URL}/servicerequests/${sr.id}/diagnosis`, {
    diagnosticFindings: 'Internal seal puncture and coil resistance breakdown on drain solenoid.',
    recommendedScope: 'Install OEM 24V drain solenoid assembly, run 90C diagnostic test cycle.',
    estimatedLaborHours: 1.5
  }, techHeaders);

  // Add 1 part to job
  await axios.post(`${API_URL}/servicerequests/${sr.id}/parts`, {
    partId: part.id,
    quantity: 1,
    unitPrice: 320.00
  }, techHeaders);

  return { sr, part, techToken: techRes.data.token };
}

async function runVerification() {
  console.log('--- Setting up Test Data via API ---');
  const { sr } = await setupData();
  console.log(`✓ Test Service Request created: ${sr.referenceCode} (ID: ${sr.id})`);

  console.log('--- Launching Chrome Browser ---');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', err => {
    consoleErrors.push(err.message);
  });

  try {
    // 1. Login Page
    console.log('1. Navigating to Login...');
    await page.goto(`${UI_URL}/login`, { waitUntil: 'networkidle0' });
    await page.type('input[type="text"]', 'tech.ahmed');
    await page.type('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle0' });
    console.log('✓ Logged in as tech.ahmed');

    // 2. Navigate to Job Detail
    console.log(`2. Navigating to Job Detail: ${UI_URL}/tech/jobs/${sr.id}`);
    await page.goto(`${UI_URL}/tech/jobs/${sr.id}`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('h1');

    // Capture Job Detail screenshot
    const jobDetailPath = path.join(ARTIFACT_DIR, 'technician_job_detail_preview.png');
    await page.screenshot({ path: jobDetailPath, fullPage: true });
    console.log(`✓ Job Detail Page rendered & captured: ${jobDetailPath}`);

    // Verify "CREATE FINAL INVOICE & COMPLETE JOB" button exists
    const completeBtn = await page.waitForSelector('button ::-p-text(CREATE FINAL INVOICE & COMPLETE JOB)');
    console.log('✓ Found "CREATE FINAL INVOICE & COMPLETE JOB" button');

    // 3. Click "CREATE FINAL INVOICE & COMPLETE JOB"
    console.log('3. Opening Complete & Generate Final Invoice Modal...');
    await completeBtn.click();
    await page.waitForSelector('h3 ::-p-text(Create Final Tax Invoice & Complete Service Job)');

    // Capture Modal screenshot
    const modalPath = path.join(ARTIFACT_DIR, 'complete_and_invoice_modal_preview.png');
    await page.screenshot({ path: modalPath, fullPage: false });
    console.log(`✓ Complete & Invoice Modal captured: ${modalPath}`);

    // 4. Submit Completion & Invoice
    console.log('4. Submitting Complete & Invoice form...');
    const submitBtn = await page.waitForSelector('button[type="submit"] ::-p-text(GENERATE FINAL INVOICE & CLOSE TICKET)');
    await submitBtn.click();

    // 5. Wait for Quick Fix-style Success Popup Modal
    console.log('5. Waiting for Success Popup Modal...');
    await page.waitForSelector('h3 ::-p-text(Service Job Completed Successfully)');

    // Capture Success Popup screenshot
    const successPath = path.join(ARTIFACT_DIR, 'completion_success_popup_preview.png');
    await page.screenshot({ path: successPath, fullPage: false });
    console.log(`✓ Completion Success Popup captured: ${successPath}`);

    // 6. Dismiss Modal and Verify Completed State
    console.log('6. Dismissing popup to inspect completed ticket...');
    const viewJobDetailsBtn = await page.waitForSelector('button ::-p-text(View Job Details)');
    await viewJobDetailsBtn.click();
    await page.waitForSelector('span ::-p-text(Work Completed)');

    const completedStatePath = path.join(ARTIFACT_DIR, 'job_completed_state_preview.png');
    await page.screenshot({ path: completedStatePath, fullPage: true });
    console.log(`✓ Completed Ticket view captured: ${completedStatePath}`);

    // 7. Multi-Viewport Responsive Tests
    console.log('7. Testing Responsive Viewports...');
    // Tablet Viewport
    await page.setViewport({ width: 800, height: 1024 });
    const tabletPath = path.join(ARTIFACT_DIR, 'responsive_tablet_preview.png');
    await page.screenshot({ path: tabletPath, fullPage: true });
    console.log(`✓ Tablet Viewport (800x1024) captured: ${tabletPath}`);

    // Mobile Viewport
    await page.setViewport({ width: 390, height: 844 });
    const mobilePath = path.join(ARTIFACT_DIR, 'responsive_mobile_preview.png');
    await page.screenshot({ path: mobilePath, fullPage: true });
    console.log(`✓ Mobile Viewport (390x844) captured: ${mobilePath}`);

    // 8. Console Error Inspection
    console.log('\n--- Console & Network Error Inspection ---');
    console.log(`Total Console Errors: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      consoleErrors.forEach(err => console.error(`  Console Error: ${err}`));
    }

    if (consoleErrors.length === 0) {
      console.log('✓ PASS: ZERO BROWSER CONSOLE ERRORS DETECTED.');
    }

  } finally {
    await browser.close();
  }
}

runVerification().catch(err => {
  console.error('Browser Verification Failed:', err);
  process.exit(1);
});
