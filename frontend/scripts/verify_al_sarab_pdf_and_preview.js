import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/04043f8f-248b-45da-87b6-20d2ec5acee2/screenshots/company_info_audit';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1100 });

  // 1. Sign In
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.type('#gateway-username', 'admin');
  await page.type('#gateway-password', 'admin123');
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 2000));

  // 2. Open Quotation 28 (AL SARAB LAUNDRY)
  await page.goto('http://localhost:3000/admin/quotations/28', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));

  // Capture preview screenshot
  const shotPath = path.join(SCREENSHOT_DIR, '01_al_sarab_quotation_preview_updated_company_info.png');
  await page.screenshot({ path: shotPath, fullPage: true });
  console.log('Saved document preview screenshot to:', shotPath);

  // Extract visible texts from preview
  const previewText = await page.evaluate(() => document.body.innerText);

  console.log('\n--- VERIFYING PREVIEW TEXT ---');
  const checks = [
    { label: 'Legal Company Name', text: 'MAGNAVOLT TECHNICAL SERVICES L.L.C', expected: true },
    { label: 'Commercial License CN-6650361', text: 'CN-6650361', expected: true },
    { label: 'Official Phone +971 55 962 0032', text: '+971 55 962 0032', expected: true },
    { label: 'Official Email info@magnavoltuae.com', text: 'info@magnavoltuae.com', expected: true },
    { label: 'Official Location Musaffah 32, Abu Dhabi', text: 'Musaffah 32, Abu Dhabi', expected: true },
    { label: 'Legacy License CN-1092834 ABSENT', text: 'CN-1092834', expected: false },
    { label: 'Legacy TRN 100492817200003 ABSENT', text: '100492817200003', expected: false },
    { label: 'Legacy Phone +971 4 888 9900 ABSENT', text: '+971 4 888 9900', expected: false },
    { label: 'Legacy Email info@magnavolt.ae ABSENT', text: 'info@magnavolt.ae', expected: false },
    { label: 'Legacy Email service@magnavolt.ae ABSENT', text: 'service@magnavolt.ae', expected: false },
    { label: 'Federal Tax Authority text ABSENT', text: 'Federal Tax Authority', expected: false },
  ];

  let passed = true;
  for (const c of checks) {
    const found = previewText.includes(c.text);
    const ok = found === c.expected;
    console.log(`  [${ok ? 'PASS' : 'FAIL'}] ${c.label}: found=${found}`);
    if (!ok) passed = false;
  }

  // 3. Test Public About Page
  await page.goto('http://localhost:3000/about', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  const aboutShot = path.join(SCREENSHOT_DIR, '02_about_page_updated_info.png');
  await page.screenshot({ path: aboutShot, fullPage: true });
  console.log('Saved about page screenshot to:', aboutShot);

  const aboutText = await page.evaluate(() => document.body.innerText);
  console.log('\n--- VERIFYING ABOUT PAGE TEXT ---');
  const aboutChecks = [
    { label: 'Legal Company Name', text: 'MAGNAVOLT TECHNICAL SERVICES L.L.C', expected: true },
    { label: 'Commercial License CN-6650361', text: 'CN-6650361', expected: true },
    { label: 'Official Location Musaffah 32, Abu Dhabi', text: 'Musaffah 32', expected: true },
    { label: 'Legacy License CN-1092834 ABSENT', text: 'CN-1092834', expected: false },
    { label: 'Legacy TRN 100492817200003 ABSENT', text: '100492817200003', expected: false },
    { label: 'Legacy Email info@magnavolt.ae ABSENT', text: 'info@magnavolt.ae', expected: false },
    { label: 'Federal Tax Authority text ABSENT', text: 'Federal Tax Authority', expected: false },
  ];
  for (const c of aboutChecks) {
    const found = aboutText.includes(c.text);
    const ok = found === c.expected;
    console.log(`  [${ok ? 'PASS' : 'FAIL'}] ${c.label}: found=${found}`);
    if (!ok) passed = false;
  }

  // 4. Test Public Contact Page
  await page.goto('http://localhost:3000/contact', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  const contactShot = path.join(SCREENSHOT_DIR, '03_contact_page_updated_info.png');
  await page.screenshot({ path: contactShot, fullPage: true });
  console.log('Saved contact page screenshot to:', contactShot);

  const contactText = await page.evaluate(() => document.body.innerText);
  console.log('\n--- VERIFYING CONTACT PAGE TEXT ---');
  const contactChecks = [
    { label: 'Official Phone +971 55 962 0032', text: '+971 55 962 0032', expected: true },
    { label: 'Official Email info@magnavoltuae.com', text: 'info@magnavoltuae.com', expected: true },
    { label: 'Official Location Musaffah 32, Abu Dhabi', text: 'Musaffah 32', expected: true },
    { label: 'Legacy Phone +971 4 888 9900 ABSENT', text: '+971 4 888 9900', expected: false },
    { label: 'Legacy Email info@magnavolt.ae ABSENT', text: 'info@magnavolt.ae', expected: false },
  ];
  for (const c of contactChecks) {
    const found = contactText.includes(c.text);
    const ok = found === c.expected;
    console.log(`  [${ok ? 'PASS' : 'FAIL'}] ${c.label}: found=${found}`);
    if (!ok) passed = false;
  }

  // 5. Test Admin Login Page in clean session
  const incognitoContext = await browser.createBrowserContext();
  const loginPage = await incognitoContext.newPage();
  await loginPage.setViewport({ width: 1440, height: 900 });
  await loginPage.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  const loginShot = path.join(SCREENSHOT_DIR, '04_login_page_updated_info.png');
  await loginPage.screenshot({ path: loginShot, fullPage: true });
  console.log('Saved login page screenshot to:', loginShot);

  const loginText = await loginPage.evaluate(() => document.body.innerText);
  console.log('\n--- VERIFYING LOGIN PAGE TEXT ---');
  const loginChecks = [
    { label: 'Commercial License CN-6650361', text: 'CN-6650361', expected: true },
    { label: 'Official Location Musaffah 32', text: 'Musaffah 32', expected: true },
    { label: 'Legacy TRN 100492817200003 ABSENT', text: '100492817200003', expected: false },
    { label: 'Legacy License CN-1092834 ABSENT', text: 'CN-1092834', expected: false },
  ];
  for (const c of loginChecks) {
    const found = loginText.includes(c.text);
    const ok = found === c.expected;
    console.log(`  [${ok ? 'PASS' : 'FAIL'}] ${c.label}: found=${found}`);
    if (!ok) passed = false;
  }

  await incognitoContext.close();
  await browser.close();

  if (!passed) {
    throw new Error('Some company info verification checks failed!');
  }
  console.log('\n✓ ALL REAL-WORLD LIVE BROWSER VERIFICATION CHECKS PASSED 100%!');
}

run().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
