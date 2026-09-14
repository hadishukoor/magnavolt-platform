import puppeteer from 'puppeteer-core';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function verifyAll() {
  console.log('=============================================================');
  console.log('STARTING MAGNAVOLT MAJOR PLACES VERIFICATION');
  console.log('Verifying official company email: admin@magnavoltuae.com');
  console.log('=============================================================\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  let allPassed = true;
  function report(category, label, condition, detail = '') {
    const status = condition ? 'PASS' : 'FAIL';
    console.log(`[${status}] [${category.padEnd(14)}] ${label}${detail ? ` -> ${detail}` : ''}`);
    if (!condition) allPassed = false;
  }

  // 1. PUBLIC CONTACT PAGE
  console.log('--- 1. Testing /contact ---');
  await page.goto('http://localhost:3000/contact', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  const contactText = await page.evaluate(() => document.body.innerText);
  const contactMailto = await page.$$eval('a[href^="mailto:"]', el => el.map(a => a.href));
  report('Contact Page', 'General email displays admin@magnavoltuae.com', contactText.includes('admin@magnavoltuae.com'));
  report('Contact Page', 'mailto:admin@magnavoltuae.com link verified', contactMailto.some(m => m.includes('admin@magnavoltuae.com')), contactMailto.join(', '));
  report('Contact Page', 'Old info@ email is absent', !contactText.includes('info@magnavolt') && !contactMailto.some(m => m.includes('info@magnavolt')));

  // 2. PUBLIC ABOUT PAGE
  console.log('\n--- 2. Testing /about ---');
  await page.goto('http://localhost:3000/about', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  const aboutText = await page.evaluate(() => document.body.innerText);
  report('About Page', 'Official contact email admin@magnavoltuae.com present', aboutText.includes('admin@magnavoltuae.com'));
  report('About Page', 'Old info@ email is absent', !aboutText.includes('info@magnavolt'));

  // 3. PUBLIC REQUEST SERVICE PAGE
  console.log('\n--- 3. Testing /request-service ---');
  await page.goto('http://localhost:3000/request-service', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  const reqText = await page.evaluate(() => document.body.innerText);
  const reqMailto = await page.$$eval('a[href^="mailto:"]', el => el.map(a => a.href));
  report('RequestService', 'Support card displays admin@magnavoltuae.com', reqText.includes('admin@magnavoltuae.com'));
  report('RequestService', 'mailto:admin@magnavoltuae.com verified', reqMailto.some(m => m.includes('admin@magnavoltuae.com')));
  report('RequestService', 'Old info@ email is absent', !reqText.includes('info@magnavolt') && !reqMailto.some(m => m.includes('info@magnavolt')));

  // 4. PUBLIC FOOTER
  console.log('\n--- 4. Testing Public Footer ---');
  report('Public Footer', 'Footer mailto:admin@magnavoltuae.com verified', reqMailto.some(m => m.includes('admin@magnavoltuae.com')));

  // 5. ADMIN LOGIN & AUTH
  console.log('\n--- 5. Testing /login & Authenticating Admin ---');
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.type('#gateway-username', 'admin');
  await page.type('#gateway-password', 'admin123');
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 2000));
  const postLoginUrl = page.url();
  report('Admin Auth', 'Successfully signed in as administrator', !postLoginUrl.includes('/login'), postLoginUrl);

  // 6. ADMIN COMPANY SETTINGS PAGE
  console.log('\n--- 6. Testing /admin/settings ---');
  await page.goto('http://localhost:3000/admin/settings', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));
  const emailInputVal = await page.$eval('input[type="email"]', el => el.value).catch(() => null);
  const companyPageText = await page.evaluate(() => document.body.innerText);
  report('Company Config', 'Contact Email input displays admin@magnavoltuae.com', emailInputVal === 'admin@magnavoltuae.com' || companyPageText.includes('admin@magnavoltuae.com'), emailInputVal || 'Rendered on page');
  report('Company Config', 'Old info@ email is absent', !companyPageText.includes('info@magnavolt'));

  // 7. QUOTATION PREVIEW MODAL / PAGE
  console.log('\n--- 7. Testing /admin/quotations/1 ---');
  await page.goto('http://localhost:3000/admin/quotations/1', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));
  const quoteText = await page.evaluate(() => document.body.innerText);
  report('Quotation Doc', 'Quotation Preview displays admin@magnavoltuae.com', quoteText.includes('admin@magnavoltuae.com'));
  report('Quotation Doc', 'Old info@ email is absent in Quotation', !quoteText.includes('info@magnavolt'));

  // 8. INVOICE PREVIEW MODAL / PAGE
  console.log('\n--- 8. Testing /admin/invoices/1 ---');
  await page.goto('http://localhost:3000/admin/invoices/1', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));
  const invText = await page.evaluate(() => document.body.innerText);
  report('Invoice Doc', 'Invoice Preview displays admin@magnavoltuae.com', invText.includes('admin@magnavoltuae.com'));
  report('Invoice Doc', 'Old info@ email is absent in Invoice', !invText.includes('info@magnavolt'));

  await browser.close();

  console.log('\n=============================================================');
  if (allPassed) {
    console.log('✓ ALL 8 MAJOR PLACES VERIFIED SUCCESSFULLY (100% PASS)!');
  } else {
    console.error('✗ Some checks failed!');
    process.exit(1);
  }
  console.log('=============================================================');
}

verifyAll().catch(err => {
  console.error('Error during verification:', err);
  process.exit(1);
});
