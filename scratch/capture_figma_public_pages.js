const puppeteer = require('puppeteer');

async function capture() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();

  const pagesToCapture = [
    { name: 'public_home_desktop', url: 'http://localhost:3000/', viewport: { width: 1440, height: 900 } },
    { name: 'public_about_desktop', url: 'http://localhost:3000/about', viewport: { width: 1440, height: 900 } },
    { name: 'public_services_desktop', url: 'http://localhost:3000/services', viewport: { width: 1440, height: 900 } },
    { name: 'public_request_desktop', url: 'http://localhost:3000/request-service', viewport: { width: 1440, height: 900 } },
    { name: 'public_contact_desktop', url: 'http://localhost:3000/contact', viewport: { width: 1440, height: 900 } },
    
    // Mobile Viewport (390 x 844)
    { name: 'public_home_mobile', url: 'http://localhost:3000/', viewport: { width: 390, height: 844 } },
    { name: 'public_request_mobile', url: 'http://localhost:3000/request-service', viewport: { width: 390, height: 844 } }
  ];

  for (const item of pagesToCapture) {
    await page.setViewport(item.viewport);
    await page.goto(item.url, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: `docs/ui/reviews/${item.name}.png`, fullPage: false });
    console.log(`Captured ${item.name} (${item.viewport.width}x${item.viewport.height})`);
  }

  await browser.close();
}

capture();
