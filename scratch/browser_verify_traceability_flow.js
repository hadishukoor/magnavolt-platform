const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const ARTIFACTS_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/91ce427d-675d-45a2-8e8d-a7e99615aeea';
const API_BASE = 'http://localhost:5042/api';
const FRONTEND_URL = 'http://localhost:3000';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function login(username, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  return { token: data.token, user: data.user };
}

async function runBrowserVerification() {
  console.log('--- Starting Puppeteer Interactive Verification with Local Chrome ---');

  // Setup fresh test job & quotation via API
  const adminAuth = await login('admin', 'admin123');
  const techAuth = await login('tech.ahmed', 'admin123');

  const srRes = await fetch(`${API_BASE}/servicerequests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminAuth.token}`
    },
    body: JSON.stringify({
      businessName: 'Jumeirah Beachfront Resort & Spa',
      contactPerson: 'Director Tariq Mansoor',
      phone: '+971529988776',
      locationArea: 'Jumeirah Beach Road, Dubai, UAE',
      problemDescription: 'Commercial laundry extractor drum bearing overhaul and inverter calibration',
      equipmentType: 'Industrial Extractor',
      equipmentModel: 'Grandimpianti WR-45',
      equipmentSerialNumber: 'GI-WR45-8831',
      priority: 2,
      serviceType: 2,
    })
  });
  const sr = await srRes.json();

  await fetch(`${API_BASE}/servicerequests/${sr.id}/assign-staff`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminAuth.token}`
    },
    body: JSON.stringify({ staffMemberId: 1 })
  });

  await fetch(`${API_BASE}/servicerequests/${sr.id}/start-work`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${techAuth.token}` }
  });

  await fetch(`${API_BASE}/servicerequests/${sr.id}/diagnosis`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${techAuth.token}`
    },
    body: JSON.stringify({
      diagnosticFindings: 'Main drum roller bearing race scored with heavy vibration. VFD inverter frequency threshold error.',
      recommendedScope: 'Precision replacement of SKF bearing kit and frequency inverter fine calibration.',
      estimatedLaborHours: 4.0,
    })
  });

  const validUntil = new Date();
  validUntil.setDate(validUntil.getDate() + 30);

  const quoteRes = await fetch(`${API_BASE}/quotations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${techAuth.token}`
    },
    body: JSON.stringify({
      serviceRequestId: sr.id,
      validUntil: validUntil.toISOString(),
      isVatApplied: true,
      vatRate: 5.0,
      discountAmountAed: 75.0,
      notes: 'Includes certified OEM SKF bearing cartridge and manufacturer test protocol.',
      items: [
        {
          itemDescription: 'OEM SKF Heavy Duty Bearing Set 6312-2RS',
          quantity: 1,
          unitPriceAed: 620.0,
          itemType: 'Part',
        },
        {
          itemDescription: 'VFD Inverter Drive Calibration & Dynamic Balancing',
          chargeAmountAed: 450.0,
          itemType: 'Labor',
        },
      ],
    })
  });
  const quotation = await quoteRes.json();
  console.log(`Setup complete: SR ${sr.referenceCode} (ID: ${sr.id}), QT ${quotation.quotationNumber} (ID: ${quotation.id})`);

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });

    // Interactive UI Login
    console.log('Navigating to login page...');
    await page.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));

    // Fill Username & Password
    const usernameInput = await page.$('input[type="text"], input[name="username"], input[type="email"]');
    const passwordInput = await page.$('input[type="password"]');

    if (usernameInput && passwordInput) {
      await usernameInput.click({ clickCount: 3 });
      await usernameInput.type('tech.ahmed');
      await passwordInput.click({ clickCount: 3 });
      await passwordInput.type('admin123');

      const submitLogin = await page.$('button[type="submit"]');
      if (submitLogin) {
        await submitLogin.click();
        await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
        await new Promise(r => setTimeout(r, 1200));
      }
    }

    // 1. Visit Quotation Workspace
    console.log(`Navigating to /tech/quotations/${quotation.id}...`);
    await page.goto(`${FRONTEND_URL}/tech/quotations/${quotation.id}`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1200));

    const quoteWorkspaceShot = path.join(ARTIFACTS_DIR, 'quotation_workspace_traceability_preview.png');
    await page.screenshot({ path: quoteWorkspaceShot, fullPage: true });
    console.log(`✓ Captured Quotation Workspace: ${quoteWorkspaceShot}`);

    // 2. Click "CREATE FINAL INVOICE & COMPLETE JOB" button
    console.log('Clicking Create Final Invoice button...');
    const buttons = await page.$$('button');
    let createInvoiceBtn = null;
    for (const b of buttons) {
      const txt = await page.evaluate(el => el.textContent, b);
      if (txt && txt.includes('CREATE FINAL INVOICE & COMPLETE JOB')) {
        createInvoiceBtn = b;
        break;
      }
    }

    if (createInvoiceBtn) {
      await createInvoiceBtn.click();
      await new Promise(r => setTimeout(r, 1200));

      const modalShot = path.join(ARTIFACTS_DIR, 'quotation_direct_invoice_modal_preview.png');
      await page.screenshot({ path: modalShot, fullPage: false });
      console.log(`✓ Captured Direct Invoice Modal: ${modalShot}`);

      // Submit Final Invoice
      console.log('Submitting final invoice from modal...');
      const modalBtns = await page.$$('button[type="submit"]');
      let generateBtn = null;
      for (const b of modalBtns) {
        const txt = await page.evaluate(el => el.textContent, b);
        if (txt && txt.includes('GENERATE FINAL INVOICE')) {
          generateBtn = b;
          break;
        }
      }

      if (generateBtn) {
        await generateBtn.click();
        await new Promise(r => setTimeout(r, 2000));

        const popupShot = path.join(ARTIFACTS_DIR, 'quotation_post_completion_popup_preview.png');
        await page.screenshot({ path: popupShot, fullPage: false });
        console.log(`✓ Captured Post-Completion Popup: ${popupShot}`);
      }
    }

    // 3. Visit Technician Invoices List
    console.log('Navigating to /tech/invoices...');
    await page.goto(`${FRONTEND_URL}/tech/invoices`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1200));

    const invoicesListShot = path.join(ARTIFACTS_DIR, 'technician_invoices_traceability_list_preview.png');
    await page.screenshot({ path: invoicesListShot, fullPage: true });
    console.log(`✓ Captured Invoices List: ${invoicesListShot}`);

    // 4. Visit Technician Quotations List
    console.log('Navigating to /tech/quotations...');
    await page.goto(`${FRONTEND_URL}/tech/quotations`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1200));

    const quotesListShot = path.join(ARTIFACTS_DIR, 'technician_quotations_traceability_list_preview.png');
    await page.screenshot({ path: quotesListShot, fullPage: true });
    console.log(`✓ Captured Quotations List: ${quotesListShot}`);

    // 5. Responsive Views
    // Tablet (800x1024)
    await page.setViewport({ width: 800, height: 1024 });
    await page.goto(`${FRONTEND_URL}/tech/quotations/${quotation.id}`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));
    const tabletShot = path.join(ARTIFACTS_DIR, 'responsive_tablet_traceability_preview.png');
    await page.screenshot({ path: tabletShot, fullPage: true });
    console.log(`✓ Captured Tablet View: ${tabletShot}`);

    // Mobile (390x844)
    await page.setViewport({ width: 390, height: 844 });
    await page.goto(`${FRONTEND_URL}/tech/quotations/${quotation.id}`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));
    const mobileShot = path.join(ARTIFACTS_DIR, 'responsive_mobile_traceability_preview.png');
    await page.screenshot({ path: mobileShot, fullPage: true });
    console.log(`✓ Captured Mobile View: ${mobileShot}`);

    console.log('\n✨ ALL PUPPETEER INTERACTIVE VERIFICATIONS COMPLETED AND SCREENSHOTS CAPTURED!');
  } finally {
    await browser.close();
  }
}

runBrowserVerification().catch((err) => {
  console.error('Puppeteer verification error:', err);
  process.exit(1);
});
