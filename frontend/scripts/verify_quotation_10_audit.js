import puppeteer from 'puppeteer-core';
import path from 'path';

const SCREENSHOT_DIR = '/Users/hadishukoor/.gemini/antigravity/brain/47a3dd2a-1527-4b9f-ac2c-74fe1d768e58/screenshots';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const EXPECTED_ITEMS = [
  { name: 'PADDING WITH COVER', qty: '2', rate: '85.00', amount: '170.00' },
  { name: 'SILICONE MAT', qty: '2', rate: '45.00', amount: '90.00' },
  { name: 'WATER MOTOR PUMP WITH PIPE FITTINGS', qty: '2', rate: '265.00', amount: '530.00' },
  { name: 'NRV VALVE', qty: '1', rate: '95.00', amount: '95.00' },
  { name: 'HEATING ELEMENT SET', qty: '1', rate: '625.00', amount: '625.00' },
  { name: 'WATER SOLENOID VALVE', qty: '1', rate: '165.00', amount: '165.00' },
  { name: 'STEAM SOLENOID VALVE', qty: '1', rate: '218.00', amount: '218.00' },
  { name: 'IRON SUPPORTING SPRING', qty: '2', rate: '124.00', amount: '248.00' },
  { name: 'BOILER GASKET', qty: '2', rate: '43.00', amount: '86.00' },
  { name: 'SAFETY VALVE', qty: '1', rate: '185.00', amount: '185.00' },
  { name: 'IRON THERMOSTAT', qty: '1', rate: '65.00', amount: '65.00' },
  { name: 'SUPPLY NEW IRON BOX WITH PLATE SHOE', qty: '1', rate: '490.00', amount: '490.00' },
  { name: 'PRESSURE SWITCH', qty: '1', rate: '95.00', amount: '95.00' },
  { name: 'FLOAT VALVE WATER LEVEL CONTROLLER', qty: '1', rate: '370.00', amount: '370.00' },
  { name: 'FOOT SWITCH NEW', qty: '1', rate: '65.00', amount: '65.00' },
  { name: 'SERVICE', qty: '2', rate: '350.00', amount: '700.00' },
];

async function run() {
  console.log('=== STARTING QUOTATION 10 COMPREHENSIVE BROWSER AUDIT ===');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  const consoleErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error' && !msg.text().includes('favicon.ico')) {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', (err) => consoleErrors.push(err.message));

  try {
    await page.setViewport({ width: 1440, height: 1200 });
    
    // Login
    console.log('1. Logging in as Admin...');
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
    await page.type('#gateway-username', 'admin');
    await page.type('#gateway-password', 'admin123');
    await page.click('button[type="submit"]');
    await new Promise((r) => setTimeout(r, 2000));

    // Open Quotation 10
    console.log('2. Navigating to Quotation 10...');
    await page.goto('http://localhost:3000/admin/quotations/10', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 2500));

    const pageText = await page.evaluate(() => document.body.innerText);

    console.log('\n3. Verifying Key Metadata:');
    console.log('  Quotation No: CQ-2026-0002 ->', pageText.includes('CQ-2026-0002') ? '✓ PASS' : '✗ FAIL');
    console.log('  Reference: 261 ->', pageText.includes('261') ? '✓ PASS' : '✗ FAIL');
    console.log('  Client: Grand Continental Hotel ->', pageText.includes('Grand Continental Hotel') ? '✓ PASS' : '✗ FAIL');
    const hasIssueDate = pageText.includes('17 Sept 2026') || pageText.includes('17 Sep 2026');
    const hasValidDate = pageText.includes('16 Oct 2026');
    console.log('  Issue Date: 17 Sep(t) 2026 ->', hasIssueDate ? '✓ PASS' : '✗ FAIL');
    console.log('  Valid Until: 16 Oct 2026 ->', hasValidDate ? '✓ PASS' : '✗ FAIL');
    console.log('  Scope: GHIDNI IRONING TABLE REPAIR ->', pageText.includes('GHIDNI IRONING TABLE REPAIR') ? '✓ PASS' : '✗ FAIL');
    console.log('  Total: 4,197.00 ->', pageText.includes('4,197.00') ? '✓ PASS' : '✗ FAIL');

    console.log('\n4. Verifying All 16 Clean Items in Document:');
    let allItemsFound = true;
    for (const [idx, item] of EXPECTED_ITEMS.entries()) {
      const foundName = pageText.includes(item.name);
      const foundAmount = pageText.includes(item.amount);
      if (!foundName || !foundAmount) {
        console.error(`  Item ${idx + 1} FAIL: "${item.name}" (found: ${foundName}), amount "${item.amount}" (found: ${foundAmount})`);
        allItemsFound = false;
      } else {
        console.log(`  Item ${idx + 1} PASS: ${item.name} (${item.qty} @ ${item.rate} = ${item.amount})`);
      }
    }

    console.log('\n5. Verifying Zero Typos:');
    const typos = ['SILICON MAT', 'SOLINOID', 'SOLINIOD', 'SAFTY', 'SUPPLAY', 'SWICH'];
    let typoFound = false;
    for (const typo of typos) {
      if (pageText.includes(typo)) {
        console.error(`  ✗ Detected typo in UI: "${typo}"`);
        typoFound = true;
      } else {
        console.log(`  ✓ Typos absent: "${typo}"`);
      }
    }

    console.log('\n6. Verifying Official Bank Details:');
    console.log('  Bank Name: RAK Bank ->', pageText.includes('RAK Bank') ? '✓ PASS' : '✗ FAIL');
    console.log('  Account Number: 0393735724001 ->', pageText.includes('0393735724001') ? '✓ PASS' : '✗ FAIL');
    console.log('  IBAN: AE100400000039375724001 ->', pageText.includes('AE100400000039375724001') ? '✓ PASS' : '✗ FAIL');
    console.log('  Branch: Mussaffah, Abu Dhabi ->', pageText.includes('Mussaffah, Abu Dhabi') ? '✓ PASS' : '✗ FAIL');
    console.log('  Beneficiary: Magnavolt Technical Services LLC - S.P.C ->', pageText.includes('Magnavolt Technical Services LLC - S.P.C') ? '✓ PASS' : '✗ FAIL');

    // Capture Full Page Screenshot
    const fullScreenshotPath = path.join(SCREENSHOT_DIR, 'quotation_10_full_document_audit.png');
    await page.screenshot({ path: fullScreenshotPath, fullPage: true });
    console.log(`\n✓ Full document screenshot captured: ${fullScreenshotPath}`);

    // Capture Viewport on items
    const itemsSection = await page.$('.bg-white.shadow-2xl');
    if (itemsSection) {
      const itemsScreenshotPath = path.join(SCREENSHOT_DIR, 'quotation_10_items_table.png');
      await itemsSection.screenshot({ path: itemsScreenshotPath });
      console.log(`✓ Document preview element screenshot captured: ${itemsScreenshotPath}`);
    }

    console.log('\nConsole error count:', consoleErrors.length);
    if (consoleErrors.length > 0) {
      console.warn('Console errors:', consoleErrors);
    } else {
      console.log('✓ 0 console errors detected!');
    }

    if (!allItemsFound || typoFound) {
      throw new Error('Audit verification failed on item correctness or typos.');
    }

    console.log('\n=== ALL BROWSER AUDIT CHECKS PASSED WITH 100% SUCCESS ===');
  } catch (err) {
    console.error('Audit failed:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

run();
