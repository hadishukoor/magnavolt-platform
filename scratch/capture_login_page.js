import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  await page.goto('http://localhost:3000/login');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'docs/ui/reviews/refactored_login_card.png', fullPage: true });

  await context.close();
  await browser.close();
  console.log('Login card screenshot captured!');
})();
