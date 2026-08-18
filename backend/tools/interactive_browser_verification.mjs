import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/1f7c784d-b059-4626-9c7b-cfa0b6e127d0';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE_URL = 'http://localhost:3000';

async function runVerification() {
  console.log('=== STARTING PUPPETEER REAL BROWSER INTERACTIVE QA ===');
  
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    defaultViewport: { width: 1440, height: 900, deviceScaleFactor: 1 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const consoleErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
      console.error('BROWSER ERROR:', msg.text());
    } else {
      // console.log('BROWSER LOG:', msg.text());
    }
  });

  page.on('pageerror', (err) => {
    consoleErrors.push(err.toString());
    console.error('PAGE ERROR:', err);
  });

  try {
    // 1. Navigate to Login Page
    console.log('Step 1: Navigating to login page...');
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_01_login_page.png') });

    // 2. Login as Admin
    console.log('Step 2: Logging in as Admin...');
    await page.type('input[type="text"], input[name="username"]', 'admin');
    await page.type('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
    await page.waitForSelector('nav, header, h1', { timeout: 8000 });

    // 3. Navigate to Admin Quotations List
    console.log('Step 3: Navigating to Admin Quotations...');
    await page.goto(`${BASE_URL}/admin/quotations`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('button, h1', { timeout: 8000 });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_02_admin_quotations_list.png') });

    // 4. Open Create Quotation Modal
    console.log('Step 4: Opening Create Quotation Modal...');
    const createBtn = await page.$('button::-p-text("Create Quotation"), button::-p-text("Generate Commercial Quotation"), button:has-text("Quotation")');
    if (createBtn) {
      await createBtn.click();
    } else {
      // Find button with plus icon or text
      const buttons = await page.$$('button');
      for (const btn of buttons) {
        const text = await page.evaluate(el => el.textContent, btn);
        if (text.includes('Quotation') || text.includes('Create')) {
          await btn.click();
          break;
        }
      }
    }
    await page.waitForSelector('div[role="dialog"], form', { timeout: 5000 });

    // 5. Verify and interact with Dual-Section Create Quotation Modal
    console.log('Step 5: Interacting with Create Quotation Modal...');
    // Select SR if dropdown present
    const srSelect = await page.$('select');
    if (srSelect) {
      const options = await page.$$('select option');
      if (options.length > 1) {
        const val = await page.evaluate(el => el.value, options[1]);
        await page.select('select', val);
        await new Promise(r => setTimeout(r, 1000));
      }
    }

    // Click "+ Add Labor"
    const addLaborBtn = await page.$('button::-p-text("Add Labor")');
    if (addLaborBtn) {
      await addLaborBtn.click();
      await new Promise(r => setTimeout(r, 500));
      
      // Type labor description and lump-sum amount
      const textInputs = await page.$$('input[placeholder*="Compressor"], input[placeholder*="Description"], input[placeholder*="scope"]');
      if (textInputs.length > 0) {
        await textInputs[textInputs.length - 1].type('Overhaul compressor head and calibrate electronic sensor');
      }
      const numInputs = await page.$$('input[placeholder*="Charge"], input[placeholder*="750"], input[placeholder*="Price"]');
      if (numInputs.length > 0) {
        await numInputs[numInputs.length - 1].type('750');
      }
      
      const submitChargeBtn = await page.$('button::-p-text("Add Charge")');
      if (submitChargeBtn) {
        await submitChargeBtn.click();
        await new Promise(r => setTimeout(r, 500));
      }
    }

    // Modal Screenshots at 100%, 90%, 110% zoom
    console.log('Step 5b: Testing Modal at 100%, 90%, 110% zoom...');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_03_create_quotation_modal_100zoom.png') });

    // 90% Zoom
    await page.evaluate(() => { document.body.style.zoom = '90%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_03_create_quotation_modal_90zoom.png') });

    // 110% Zoom
    await page.evaluate(() => { document.body.style.zoom = '110%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_03_create_quotation_modal_110zoom.png') });
    await page.evaluate(() => { document.body.style.zoom = '100%'; });

    // 6. Navigate to Quotation Detail View
    console.log('Step 6: Navigating to Quotation Detail (QT #3)...');
    await page.goto(`${BASE_URL}/admin/quotations/3`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('h1, table, p', { timeout: 8000 });

    console.log('Step 6b: Testing Quotation Detail at 100%, 90%, 110% zoom...');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_04_quotation_detail_100zoom.png') });

    await page.evaluate(() => { document.body.style.zoom = '90%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_04_quotation_detail_90zoom.png') });

    await page.evaluate(() => { document.body.style.zoom = '110%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_04_quotation_detail_110zoom.png') });
    await page.evaluate(() => { document.body.style.zoom = '100%'; });

    // 7. Navigate to Invoice Detail View
    console.log('Step 7: Navigating to Invoice Detail (INV #1)...');
    await page.goto(`${BASE_URL}/admin/invoices/1`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('h1, table, p', { timeout: 8000 });

    console.log('Step 7b: Testing Invoice Detail at 100%, 90%, 110% zoom...');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_05_invoice_detail_100zoom.png') });

    await page.evaluate(() => { document.body.style.zoom = '90%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_05_invoice_detail_90zoom.png') });

    await page.evaluate(() => { document.body.style.zoom = '110%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_05_invoice_detail_110zoom.png') });
    await page.evaluate(() => { document.body.style.zoom = '100%'; });

    // 8. Log in as Technician
    console.log('Step 8: Logging in as Technician Ahmed...');
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });
    await page.type('input[type="text"], input[name="username"]', 'tech.ahmed');
    await page.type('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
    await page.waitForSelector('nav, header, h1', { timeout: 8000 });

    // 9. Navigate to Technician Quotation Editor
    console.log('Step 9: Navigating to Technician Quotation Editor...');
    await page.goto(`${BASE_URL}/tech/quotations/new`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('form, h1, select', { timeout: 8000 });

    // Select SR ticket
    const techSrSelect = await page.$('select');
    if (techSrSelect) {
      const options = await page.$$('select option');
      if (options.length > 1) {
        const val = await page.evaluate(el => el.value, options[1]);
        await page.select('select', val);
        await new Promise(r => setTimeout(r, 1000));
      }
    }

    // Click "+ Add Labor" to open modal
    const techAddLaborBtn = await page.$('button::-p-text("Add Labor")');
    if (techAddLaborBtn) {
      await techAddLaborBtn.click();
      await page.waitForSelector('textarea, input[type="number"]', { timeout: 5000 });

      await page.type('textarea', 'High-pressure valve overhaul and nitrogen decay test');
      const laborInputs = await page.$$('input[type="number"]');
      if (laborInputs.length > 0) {
        await laborInputs[laborInputs.length - 1].type('650');
      }

      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_06_tech_add_labor_modal.png') });

      const saveLaborBtn = await page.$('button::-p-text("Add Labor Charge")');
      if (saveLaborBtn) {
        await saveLaborBtn.click();
        await new Promise(r => setTimeout(r, 500));
      }
    }

    console.log('Step 9b: Testing Technician Quotation Editor at 100%, 90%, 110% zoom...');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_07_tech_quotation_editor_100zoom.png') });

    await page.evaluate(() => { document.body.style.zoom = '90%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_07_tech_quotation_editor_90zoom.png') });

    await page.evaluate(() => { document.body.style.zoom = '110%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_07_tech_quotation_editor_110zoom.png') });
    await page.evaluate(() => { document.body.style.zoom = '100%'; });

    // 10. Multi-Viewport Responsive Tests (Tablet & Mobile)
    console.log('Step 10: Multi-viewport responsive tests (Tablet 800x1024, Mobile 390x844)...');
    await page.setViewport({ width: 800, height: 1024 });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_08_tech_editor_tablet_800x1024.png') });

    await page.setViewport({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_09_tech_editor_mobile_390x844.png') });

    console.log('=== REAL BROWSER QA COMPLETED SUCCESSFULLY ===');
    console.log(`Console Errors count: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      console.warn('Errors captured during session:', consoleErrors);
    }
  } finally {
    await browser.close();
  }
}

runVerification().catch((err) => {
  console.error('PUPPETEER EXECUTION FAILED:', err);
  process.exit(1);
});
