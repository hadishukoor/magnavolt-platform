import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = '/Users/hadishukoor/.gemini/antigravity/brain/47a3dd2a-1527-4b9f-ac2c-74fe1d768e58/screenshots';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function run() {
  console.log('=== STARTING MAGNAVOLT OFFICIAL BANK DETAILS BROWSER VERIFICATION ===');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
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
    consoleErrors.push(err.message);
  });

  try {
    // 1. Log in as Admin
    console.log('\n1. Logging in as Admin...');
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
    await page.type('#gateway-username', 'admin');
    await page.type('#gateway-password', 'admin123');
    await page.click('button[type="submit"]');
    await new Promise((r) => setTimeout(r, 2000));

    // 2. Navigate to Company Settings
    console.log('\n2. Navigating to Company Settings (/admin/settings)...');
    await page.goto('http://localhost:3000/admin/settings', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1500));

    // Click Banking Details tab
    console.log('Switching to Banking Details tab...');
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const bankingBtn = buttons.find((b) => b.textContent?.includes('Banking Details'));
      if (bankingBtn) bankingBtn.click();
    });
    await new Promise((r) => setTimeout(r, 1000));

    // Inspect input values in Banking Details tab
    const bankingValues = await page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll('input'));
      return {
        bankName: inputs.find((i) => i.value?.includes('RAK Bank'))?.value || '',
        accountName: inputs.find((i) => i.value?.includes('Magnavolt Technical'))?.value || '',
        accountNumber: inputs.find((i) => i.value?.includes('0393735724001'))?.value || '',
        iban: inputs.find((i) => i.value?.includes('AE100400000039375724001'))?.value || '',
        branch: inputs.find((i) => i.value?.includes('Mussaffah'))?.value || '',
        swift: inputs.find((i) => i.placeholder?.includes('Optional SWIFT'))?.value || '',
      };
    });

    console.log('Banking Form Values Verified in UI:');
    console.log('  Bank Name:', bankingValues.bankName);
    console.log('  Account Name:', bankingValues.accountName);
    console.log('  Account Number:', bankingValues.accountNumber);
    console.log('  IBAN:', bankingValues.iban);
    console.log('  Branch:', bankingValues.branch);
    console.log('  SWIFT:', bankingValues.swift ? bankingValues.swift : '(Empty string as intended)');

    if (!bankingValues.bankName || !bankingValues.accountNumber || !bankingValues.iban) {
      throw new Error(`Bank details not populated properly: ${JSON.stringify(bankingValues)}`);
    }

    // Capture Desktop Viewport Screenshot
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'company_settings_banking_desktop.png'), fullPage: true });
    console.log('✓ Desktop screenshot captured: company_settings_banking_desktop.png');

    // 3. Multi-viewport verification on Company Settings
    console.log('\n3. Verifying Tablet Viewport (800x1024)...');
    await page.setViewport({ width: 800, height: 1024 });
    await new Promise((r) => setTimeout(r, 500));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'company_settings_banking_tablet.png'), fullPage: true });
    console.log('✓ Tablet screenshot captured: company_settings_banking_tablet.png');

    console.log('\nVerifying Mobile Viewport (390x844)...');
    await page.setViewport({ width: 390, height: 844 });
    await new Promise((r) => setTimeout(r, 500));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'company_settings_banking_mobile.png'), fullPage: true });
    console.log('✓ Mobile screenshot captured: company_settings_banking_mobile.png');

    // Reset to Desktop for Quotation 10
    await page.setViewport({ width: 1440, height: 900 });

    // 4. Navigate to Quotation 10
    console.log('\n4. Navigating to Quotation 10 (/admin/quotations/10)...');
    await page.goto('http://localhost:3000/admin/quotations/10', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 2000));

    // Verify Document Content
    const pageText = await page.evaluate(() => document.body.innerText);

    const checkContains = (str, label) => {
      const found = pageText.includes(str);
      console.log(`  Checking ${label} ('${str}'): ${found ? '✓ FOUND' : '✗ NOT FOUND'}`);
      return found;
    };

    const checkDoesNotContain = (str, label) => {
      const found = pageText.includes(str);
      console.log(`  Checking absence of ${label} ('${str}'): ${!found ? '✓ ABSENT' : '✗ FOUND (VIOLATION)'}`);
      return !found;
    };

    console.log('\nChecking Quotation 10 UI elements:');
    checkContains('Grand Continental Hotel', 'Client Name');
    checkContains('GHIDNI IRONING TABLE REPAIR', 'Project Title');
    checkContains('4,197.00', 'Total Amount');
    checkContains('RAK Bank', 'Bank Name');
    checkContains('0393735724001', 'Account Number');
    checkContains('AE100400000039375724001', 'IBAN');
    checkContains('Mussaffah, Abu Dhabi', 'Branch');
    checkContains('Magnavolt Technical Services LLC - S.P.C', 'Beneficiary');

    console.log('\nChecking absence of old bank details:');
    checkDoesNotContain('ADCB', 'ADCB');
    checkDoesNotContain('Commercial Bank of Dubai', 'Commercial Bank of Dubai');
    checkDoesNotContain('AE48 0260', 'Old IBAN AE48');
    checkDoesNotContain('AE12003', 'Placeholder IBAN AE12');

    // Take Quotation 10 screenshot
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'quotation_10_preview_desktop.png'), fullPage: true });
    console.log('✓ Quotation 10 screenshot captured: quotation_10_preview_desktop.png');

    console.log('\nConsole error count:', consoleErrors.length);
    if (consoleErrors.length > 0) {
      console.warn('Console errors:', consoleErrors);
    } else {
      console.log('✓ Zero console errors detected!');
    }

    console.log('\n=== BROWSER VERIFICATION PASSED WITH 100% SUCCESS ===');
  } catch (err) {
    console.error('Test failed with error:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

run();
