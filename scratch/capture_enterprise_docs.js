import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
  const page = await context.newPage();

  // Log page errors or console messages for debugging
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  console.log('Navigating to login page...');
  await page.goto('http://localhost:3000/login');
  await page.waitForTimeout(1000);

  console.log('Filling in login credentials...');
  await page.fill('input[type="text"]', 'admin');
  await page.fill('input[type="password"]', 'admin123');
  await page.click('button[type="submit"]');

  await page.waitForTimeout(3000);
  console.log('Current URL after submit:', page.url());

  console.log('Capturing Quotation Page...');
  await page.goto('http://localhost:3000/admin/quotations/1');
  await page.waitForTimeout(2000);
  console.log('Quotation Page URL:', page.url());
  await page.screenshot({ path: 'docs/ui/reviews/enterprise_quotation_letterhead.png', fullPage: true });

  console.log('Capturing Invoice Page...');
  await page.goto('http://localhost:3000/admin/invoices/1');
  await page.waitForTimeout(2000);
  console.log('Invoice Page URL:', page.url());
  await page.screenshot({ path: 'docs/ui/reviews/enterprise_tax_invoice_letterhead.png', fullPage: true });

  await browser.close();
  console.log('Screenshots captured successfully!');
})();
