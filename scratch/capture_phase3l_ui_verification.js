import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });

  const viewports = [
    { name: 'desktop_1440', width: 1440, height: 900 },
    { name: 'tablet_800', width: 800, height: 1024 },
    { name: 'mobile_390', width: 390, height: 844 },
  ];

  for (const vp of viewports) {
    console.log(`--- Running verification for ${vp.name} ---`);
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();

    // Login via UI form
    await page.goto('http://localhost:3000/login');
    await page.fill('input[placeholder="admin"]', 'admin');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/admin/dashboard');

    // 1. Dashboard
    await page.screenshot({ path: `docs/ui/reviews/phase3l_${vp.name}_dashboard.png`, fullPage: true });

    // 2. Service Requests
    await page.goto('http://localhost:3000/admin/servicerequests');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `docs/ui/reviews/phase3l_${vp.name}_servicerequests.png`, fullPage: true });

    // 3. Quotations Engine
    await page.goto('http://localhost:3000/admin/quotations');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `docs/ui/reviews/phase3l_${vp.name}_quotations.png`, fullPage: true });

    // 4. Invoices Billing
    await page.goto('http://localhost:3000/admin/invoices');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `docs/ui/reviews/phase3l_${vp.name}_invoices.png`, fullPage: true });

    // 5. Spare Parts Catalog
    await page.goto('http://localhost:3000/admin/parts');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `docs/ui/reviews/phase3l_${vp.name}_parts.png`, fullPage: true });

    // 6. Audit Logs
    await page.goto('http://localhost:3000/admin/audit-logs');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `docs/ui/reviews/phase3l_${vp.name}_audit_logs.png`, fullPage: true });

    await context.close();
  }

  await browser.close();
  console.log('Phase 3L multi-viewport UI verification completed successfully!');
})();
