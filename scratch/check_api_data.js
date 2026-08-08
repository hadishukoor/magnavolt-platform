import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const authResponse = await page.request.post('http://localhost:5042/api/auth/login', {
    data: { username: 'admin', password: 'admin123' },
  });
  const authData = await authResponse.json();
  const token = authData.token;

  const srRes = await page.request.get('http://localhost:5042/api/servicerequests', {
    headers: { Authorization: `Bearer ${token}` }
  });
  console.log('GET /api/servicerequests status:', srRes.status());
  console.log('GET /api/servicerequests body:', await srRes.text());

  await browser.close();
})();
