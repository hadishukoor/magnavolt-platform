const puppeteer = require('puppeteer-core');
const path = require('path');

const ARTIFACTS_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/91ce427d-675d-45a2-8e8d-a7e99615aeea';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const API_BASE = 'http://localhost:5042/api';

async function setupCompletedJob() {
  const adminLoginRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });
  const { token: adminToken } = await adminLoginRes.json();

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
      businessName: 'Emirates Engineering Hub A',
      contactPerson: 'Rashid Al Nuaimi',
      phone: '+971 50 111 2233',
      locationArea: 'Jebel Ali Free Zone, Dubai',
      problemDescription: 'Centrifugal pump mechanical seal failure',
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
      diagnosticFindings: 'Compressor contactor pitting and thermal overload relay malfunction',
      recommendedScope: 'Replace contactor PRT-ELX-001 and thermal relay, test under 100% capacity',
      estimatedLaborHours: 2.0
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

  // Complete and invoice
  const compRes = await fetch(`${API_BASE}/servicerequests/${sr.id}/complete-and-invoice`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${techToken}`
    },
    body: JSON.stringify({
      laborCharge: 400.00,
      completionNotes: 'Field repairs and seal replacement finished.',
      paymentTerms: 'Immediate Cash',
      immediatePayment: {
        amount: 420.00,
        paymentMethod: 'Cash',
        paymentReference: 'CASH-REC-7712'
      }
    })
  });
  const compData = await compRes.json();
  if (!compRes.ok) {
    console.error('complete-and-invoice failed:', compRes.status, compData);
    throw new Error(`Failed to complete: ${JSON.stringify(compData)}`);
  }

  return { srId: sr.id, invoice: compData.invoice };
}

async function runBrowserVerification() {
  console.log('🌐 Launching Puppeteer to capture refactored FinalizedSummaryCard...');
  const { srId, invoice } = await setupCompletedJob();
  console.log(`📋 Created & Completed SR #${srId}, Invoice #${invoice.invoiceNumber}`);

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
        console.error('  [CONSOLE ERROR]:', msg.text());
        consoleErrors.push(msg.text());
      }
    });

    // 1. Desktop Viewport (1440x900)
    await page.setViewport({ width: 1440, height: 900 });

    console.log('🔑 Logging in as Technician...');
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle0' });
    await page.type('input[type="text"], input[name="username"], #username', 'tech.ahmed');
    await page.type('input[type="password"], input[name="password"], #password', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle0' });

    console.log(`🔍 Navigating to /tech/jobs/${srId}...`);
    await page.goto(`http://localhost:3000/tech/jobs/${srId}`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1200));

    // Capture Full Desktop Page
    const desktopScreenshot = path.join(ARTIFACTS_DIR, 'desktop_tech_job_finalized_card_refactored.png');
    await page.screenshot({ path: desktopScreenshot, fullPage: false });
    console.log(`📸 Saved Desktop: ${desktopScreenshot}`);

    // 2. Mobile Viewport (390x844)
    console.log('📱 Switching to Mobile Viewport (390x844)...');
    await page.setViewport({ width: 390, height: 844 });
    await page.evaluate(() => {
      const card = document.querySelector('.bg-green-50');
      if (card) card.scrollIntoView({ behavior: 'instant', block: 'center' });
    });
    await new Promise(r => setTimeout(r, 1000));

    const mobileScreenshot = path.join(ARTIFACTS_DIR, 'mobile_tech_job_finalized_card_refactored.png');
    await page.screenshot({ path: mobileScreenshot, fullPage: false });
    console.log(`📸 Saved Mobile: ${mobileScreenshot}`);

    console.log(`\n🔍 Console Error Check: ${consoleErrors.length} errors found.`);
    if (consoleErrors.length === 0) {
      console.log('✅ 0 Browser console errors recorded.');
    }
  } finally {
    await browser.close();
  }
}

runBrowserVerification().catch(err => {
  console.error('💥 Failed:', err);
  process.exit(1);
});
