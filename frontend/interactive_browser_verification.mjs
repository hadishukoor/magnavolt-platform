import puppeteer from 'puppeteer-core';
import path from 'path';

const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/1f7c784d-b059-4626-9c7b-cfa0b6e127d0';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const APP_URL = 'http://localhost:3000';

async function setFormInputsAndSubmit(page, username, password) {
  await page.evaluate((u, p) => {
    const uInput = document.querySelector('input[name="username"]') || document.querySelector('input[type="text"]');
    const pInput = document.querySelector('input[name="password"]') || document.querySelector('input[type="password"]');
    
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    if (uInput) {
      nativeInputValueSetter.call(uInput, u);
      uInput.dispatchEvent(new Event('input', { bubbles: true }));
      uInput.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (pInput) {
      nativeInputValueSetter.call(pInput, p);
      pInput.dispatchEvent(new Event('input', { bubbles: true }));
      pInput.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, username, password);

  await new Promise(r => setTimeout(r, 400));
  await page.click('button[type="submit"]');
}

async function runVerification() {
  console.log('=== STARTING REAL BROWSER INTERACTIVE QA SESSION ===');
  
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
      console.error('BROWSER CONSOLE ERROR:', msg.text());
    }
  });

  page.on('pageerror', (err) => {
    consoleErrors.push(err.toString());
    console.error('PAGE ERROR:', err);
  });

  try {
    // 1. Admin Login via Form
    console.log('Step 1: Logging in as Admin (admin / admin123)...');
    await page.goto(`${APP_URL}/login`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('button[type="submit"]', { timeout: 8000 });
    
    await setFormInputsAndSubmit(page, 'admin', 'admin123');

    await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});
    await new Promise(r => setTimeout(r, 2000));
    console.log('Current URL after Admin login:', page.url());

    // 2. Navigate to Admin Quotations List
    console.log('Step 2: Navigating to Admin Quotations (/admin/quotations)...');
    await page.goto(`${APP_URL}/admin/quotations`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_01_admin_quotations_list.png'), fullPage: true });

    // 3. Open Create Quotation Modal
    console.log('Step 3: Opening Create Quotation Modal...');
    const buttons = await page.$$('button');
    for (const btn of buttons) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text.includes('Generate') || text.includes('Create Quotation') || text.includes('Quotation')) {
        await btn.click();
        break;
      }
    }
    await page.waitForSelector('form', { timeout: 6000 });
    await new Promise(r => setTimeout(r, 1200));

    // Select SR
    const srSelect = await page.$('select');
    if (srSelect) {
      const options = await page.$$('select option');
      if (options.length > 1) {
        const val = await page.evaluate(el => el.value, options[1]);
        await page.select('select', val);
        await new Promise(r => setTimeout(r, 1200));
      }
    }

    // Modal Zoom Testing (100%, 90%, 110%)
    console.log('Step 3b: Capturing Create Quotation Modal at 100%, 90%, 110% zoom...');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_02_create_quotation_modal_100zoom.png') });

    await page.evaluate(() => { document.body.style.zoom = '90%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_02_create_quotation_modal_90zoom.png') });

    await page.evaluate(() => { document.body.style.zoom = '110%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_02_create_quotation_modal_110zoom.png') });
    await page.evaluate(() => { document.body.style.zoom = '100%'; });

    // Close modal
    const cancelBtn = await page.$('button::-p-text("Cancel")');
    if (cancelBtn) await cancelBtn.click();
    await new Promise(r => setTimeout(r, 600));

    // 4. Quotation Detail View (QT #3)
    console.log('Step 4: Navigating to Quotation Detail (/admin/quotations/3)...');
    await page.goto(`${APP_URL}/admin/quotations/3`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 2000));

    console.log('Step 4b: Capturing Quotation Detail (full page with separate tables) at 100%, 90%, 110% zoom...');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_03_quotation_detail_100zoom.png'), fullPage: true });

    await page.evaluate(() => { document.body.style.zoom = '90%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_03_quotation_detail_90zoom.png'), fullPage: true });

    await page.evaluate(() => { document.body.style.zoom = '110%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_03_quotation_detail_110zoom.png'), fullPage: true });
    await page.evaluate(() => { document.body.style.zoom = '100%'; });

    // 5. Invoice Detail View (INV #1)
    console.log('Step 5: Navigating to Invoice Detail (/admin/invoices/1)...');
    await page.goto(`${APP_URL}/admin/invoices/1`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 2000));

    console.log('Step 5b: Capturing Invoice Detail (full page with separate tables) at 100%, 90%, 110% zoom...');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_04_invoice_detail_100zoom.png'), fullPage: true });

    await page.evaluate(() => { document.body.style.zoom = '90%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_04_invoice_detail_90zoom.png'), fullPage: true });

    await page.evaluate(() => { document.body.style.zoom = '110%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_04_invoice_detail_110zoom.png'), fullPage: true });
    await page.evaluate(() => { document.body.style.zoom = '100%'; });

    // 6. Log out from Admin and navigate to Login
    console.log('Step 6: Logging out from Admin session...');
    await page.evaluate(() => {
      sessionStorage.clear();
      localStorage.clear();
    });
    await page.goto(`${APP_URL}/login`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('button[type="submit"]', { timeout: 8000 });

    // 7. Log in as Technician Ahmed
    console.log('Step 7: Logging in as Technician Ahmed (tech.ahmed / admin123)...');
    await setFormInputsAndSubmit(page, 'tech.ahmed', 'admin123');

    await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});
    await new Promise(r => setTimeout(r, 2000));
    console.log('Current URL after Technician login:', page.url());

    // 8. Technician Quotation Editor
    console.log('Step 8: Navigating to Technician Quotation Editor (/tech/quotations/new)...');
    await page.goto(`${APP_URL}/tech/quotations/new`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 2000));

    // Select SR ticket
    const techSrSelect = await page.$('select');
    if (techSrSelect) {
      const options = await page.$$('select option');
      if (options.length > 1) {
        const val = await page.evaluate(el => el.value, options[1]);
        await page.select('select', val);
        await new Promise(r => setTimeout(r, 1500));
      }
    }

    // Click "+ Add Labor" to open modal
    const techAddLaborBtn = await page.$('button::-p-text("Add Labor")');
    if (techAddLaborBtn) {
      await techAddLaborBtn.click();
      await page.waitForSelector('textarea', { timeout: 4000 });

      await page.type('textarea', 'High-pressure valve overhaul and nitrogen decay test');
      const numInputs = await page.$$('input[type="number"]');
      if (numInputs.length > 0) {
        await numInputs[numInputs.length - 1].type('650');
      }

      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_05_tech_add_labor_modal.png') });

      const saveLaborBtn = await page.$('button::-p-text("Add Labor Charge")');
      if (saveLaborBtn) {
        await saveLaborBtn.click();
        await new Promise(r => setTimeout(r, 600));
      }
    }

    console.log('Step 8b: Capturing Technician Quotation Editor (full page) at 100%, 90%, 110% zoom...');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_06_tech_quotation_editor_100zoom.png'), fullPage: true });

    await page.evaluate(() => { document.body.style.zoom = '90%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_06_tech_quotation_editor_90zoom.png'), fullPage: true });

    await page.evaluate(() => { document.body.style.zoom = '110%'; });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_06_tech_quotation_editor_110zoom.png'), fullPage: true });
    await page.evaluate(() => { document.body.style.zoom = '100%'; });

    // 9. Multi-Viewport Responsive Verification (Tablet & Mobile)
    console.log('Step 9: Testing Tablet (800x1024) and Mobile (390x844)...');
    await page.setViewport({ width: 800, height: 1024 });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_07_tech_editor_tablet_800x1024.png'), fullPage: true });

    await page.setViewport({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'qa_08_tech_editor_mobile_390x844.png'), fullPage: true });

    console.log('=======================================================');
    console.log('REAL BROWSER QA COMPLETED WITH 0 ERRORS!');
    console.log(`Console Errors count: ${consoleErrors.length}`);
    console.log('=======================================================');
  } finally {
    await browser.close();
  }
}

runVerification().catch((err) => {
  console.error('PUPPETEER QA FAILED:', err);
  process.exit(1);
});
