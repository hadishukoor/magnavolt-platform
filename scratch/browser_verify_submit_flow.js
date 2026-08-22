const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const UI_URL = 'http://localhost:3000';
const API_URL = 'http://localhost:5042/api';
const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/91ce427d-675d-45a2-8e8d-a7e99615aeea';

(async () => {
  // 1. Setup a fresh SR via API for browser completion test
  const adminRes = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });
  const { token: adminToken } = await adminRes.json();

  const srRes = await fetch(`${API_URL}/servicerequests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      businessName: 'Jumeirah Beach Club Laundry',
      contactPerson: 'Zaid Al-Habtoor',
      phone: '+971 52 333 4444',
      locationArea: 'Jumeirah 1, Dubai',
      problemDescription: 'Centrifugal extractor high vibration and bearing wear',
      priority: 2
    })
  });
  const sr = await srRes.json();

  // Assign to technician (staff id 1)
  await fetch(`${API_URL}/servicerequests/${sr.id}/assign-staff`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({ staffMemberId: 1 })
  });

  // Start work & record diagnosis
  const techRes = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'tech.ahmed', password: 'admin123' })
  });
  const { token: techToken } = await techRes.json();

  await fetch(`${API_URL}/servicerequests/${sr.id}/start-work`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${techToken}` }
  });

  await fetch(`${API_URL}/servicerequests/${sr.id}/diagnosis`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${techToken}`
    },
    body: JSON.stringify({
      diagnosticFindings: 'Main rotor bearing race pitted and unbalanced',
      recommendedScope: 'Replaced bearing set, dynamic spin balancing test passed at 1200 RPM',
      estimatedLaborHours: 2.0
    })
  });

  console.log(`[SETUP] Prepared SR #${sr.id} (${sr.referenceCode}) for full completion test.`);

  // 2. Launch browser to perform full completion and capture success popup
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

  try {
    // Login
    await page.goto(`${UI_URL}/login`, { waitUntil: 'networkidle0' });
    await page.type('input[type="text"]', 'tech.ahmed');
    await page.type('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle0' });

    // Navigate to the SR
    await page.goto(`${UI_URL}/tech/jobs/${sr.id}`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));

    // Open modal
    const openBtn = await page.waitForSelector('button ::-p-text(CREATE FINAL INVOICE & COMPLETE JOB)');
    await openBtn.click();
    await new Promise(r => setTimeout(r, 600));

    // Set partial payment: 150 AED out of 210 AED (Labor: 200, VAT 5% = 210)
    const amountInput = await page.$('input[placeholder="210.00"], input[type="number"][placeholder*="210"], input[type="number"][max]');
    if (amountInput) {
      await amountInput.click({ clickCount: 3 });
      await amountInput.type('150');
    }

    const refInput = await page.$('input[placeholder*="POS-9841"], input[placeholder*="CASH-01"]');
    if (refInput) {
      await refInput.type('CASH-JBR-01');
    }

    await new Promise(r => setTimeout(r, 400));

    // Submit completion
    const submitBtn = await page.waitForSelector('button[type="submit"] ::-p-text(GENERATE FINAL INVOICE & COMPLETE JOB)');
    await submitBtn.click();

    // Wait for Success Popup
    await page.waitForSelector('h3 ::-p-text(Service Job Completed Successfully)');
    await new Promise(r => setTimeout(r, 600));

    const successPath = path.join(ARTIFACT_DIR, 'modal_refined_success_popup.png');
    await page.screenshot({ path: successPath, fullPage: false });
    console.log(`✓ Success popup screenshot captured: ${successPath}`);

  } finally {
    await browser.close();
  }
})();
