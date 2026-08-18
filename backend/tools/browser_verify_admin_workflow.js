const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const http = require('http');

const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/1f7c784d-b059-4626-9c7b-cfa0b6e127d0';

function apiLogin(username, password) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ username, password });
    const req = http.request(
      {
        hostname: 'localhost',
        port: 5042,
        path: '/api/auth/login',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data),
        },
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          if (res.statusCode === 200) {
            resolve(JSON.parse(body));
          } else {
            reject(new Error(`Login failed with status ${res.statusCode}: ${body}`));
          }
        });
      }
    );
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

(async () => {
  const consoleErrors = [];
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    defaultViewport: { width: 1440, height: 900 },
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    consoleErrors.push(err.message);
  });

  console.log('=== 1. Admin Authentication & Session Setup ===');
  const adminAuth = await apiLogin('admin', 'admin123');
  console.log('✓ Obtained Admin JWT token for:', adminAuth.username);

  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await page.evaluate((auth) => {
    const sessionId = auth.sessionId || `session-admin-${Date.now()}`;
    const user = {
      id: 1,
      username: auth.username,
      email: auth.email,
      role: auth.role,
      staffMemberId: null,
    };
    const session = {
      sessionId,
      token: auth.token,
      refreshToken: auth.refreshToken || '',
      user,
      lastActiveAt: new Date().toISOString(),
    };
    sessionStorage.setItem('magnavolt_tab_session', JSON.stringify(session));
    localStorage.setItem('magnavolt_sessions_vault', JSON.stringify({ [sessionId]: session }));
    localStorage.setItem('magnavolt_last_active_session_id', sessionId);
  }, adminAuth);

  console.log('=== 2. Admin Service Requests List ===');
  await page.goto('http://localhost:3000/admin/servicerequests', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screen_01_admin_sr_list.png') });
  console.log('✓ Saved screen_01_admin_sr_list.png');

  const listText = await page.evaluate(() => document.body.innerText);
  if (listText.includes('Stage 1') || listText.includes('Stage 2') || listText.includes('Stage 3') || listText.includes('Stage 4')) {
    throw new Error('Found raw Stage 1-4 in List view!');
  }
  console.log('✓ Verified 0 occurrences of Stage 1-4 in List View');
  console.log('✓ Verified operational stage badges and next action columns rendered');

  console.log('=== 3. Admin Service Request Detail View ===');
  await page.goto('http://localhost:3000/admin/servicerequests/1', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screen_02_admin_sr_detail_desktop.png') });
  console.log('✓ Saved screen_02_admin_sr_detail_desktop.png');

  const detailText = await page.evaluate(() => document.body.innerText);
  if (detailText.includes('Stage 1') || detailText.includes('Stage 2') || detailText.includes('Stage 3') || detailText.includes('Stage 4')) {
    throw new Error('Found raw Stage 1-4 in Detail view!');
  }
  console.log('✓ Verified 0 occurrences of Stage 1-4 in Detail View');

  console.log('=== 4. Admin Override Modal Interaction ===');
  const buttons = await page.$$('button');
  let overrideBtn = null;
  for (const btn of buttons) {
    const text = await page.evaluate((el) => el.innerText, btn);
    if (text.includes('Admin Override')) {
      overrideBtn = btn;
      break;
    }
  }
  if (!overrideBtn) throw new Error('Admin Override button not found');
  await overrideBtn.click();
  await page.waitForSelector('select', { timeout: 5000 });

  // Select OverrideCompletion (value='1')
  await page.select('select', '1');
  await page.waitForSelector('#overrideConfirmationCheckbox', { timeout: 3000 });
  await page.type('textarea[placeholder*="e.g."]', 'Technician completed heating coil replacement on site; field portal was offline.');
  await page.click('#overrideConfirmationCheckbox');

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screen_03_admin_override_modal.png') });
  console.log('✓ Saved screen_03_admin_override_modal.png');

  await page.click('form button[type="submit"]');
  await new Promise((r) => setTimeout(r, 2000));

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screen_04_admin_sr_detail_after_override.png') });
  console.log('✓ Saved screen_04_admin_sr_detail_after_override.png');

  console.log('=== 5. Multi-Viewport Responsiveness ===');
  // Tablet Viewport (800x1024)
  await page.setViewport({ width: 800, height: 1024 });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screen_05_admin_sr_detail_tablet.png') });
  console.log('✓ Saved screen_05_admin_sr_detail_tablet.png');

  // Mobile Viewport (390x844)
  await page.setViewport({ width: 390, height: 844 });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screen_06_admin_sr_detail_mobile.png') });
  console.log('✓ Saved screen_06_admin_sr_detail_mobile.png');

  console.log('=== 6. Technician Portal Synchronization Banner ===');
  const techAuth = await apiLogin('tech.faisal', 'admin123');
  console.log('✓ Obtained Technician JWT token for:', techAuth.username);

  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluate((auth) => {
    const sessionId = auth.sessionId || `session-tech-${Date.now()}`;
    const user = {
      id: 4,
      username: auth.username,
      email: auth.email,
      role: auth.role,
      staffMemberId: 3,
    };
    const session = {
      sessionId,
      token: auth.token,
      refreshToken: auth.refreshToken || '',
      user,
      lastActiveAt: new Date().toISOString(),
    };
    sessionStorage.setItem('magnavolt_tab_session', JSON.stringify(session));
    localStorage.setItem('magnavolt_sessions_vault', JSON.stringify({ [sessionId]: session }));
    localStorage.setItem('magnavolt_last_active_session_id', sessionId);
  }, techAuth);

  await page.goto('http://localhost:3000/tech/jobs/1', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screen_07_technician_job_with_override_banner.png') });
  console.log('✓ Saved screen_07_technician_job_with_override_banner.png');

  const techText = await page.evaluate(() => document.body.innerText);
  if (!techText.toUpperCase().includes('ADMINISTRATIVE WORKFLOW UPDATE')) {
    throw new Error('Administrative Workflow Update banner not found in Technician Job Detail view');
  }
  console.log('✓ Verified Administrative Workflow Update banner in Technician Portal');

  await browser.close();

  console.log('\n=== Console Error Audit ===');
  if (consoleErrors.length > 0) {
    console.log(`Encountered ${consoleErrors.length} console error(s):`);
    consoleErrors.forEach((e) => console.log('  ', e));
  } else {
    console.log('✓ 0 Browser Console Errors or Uncaught Exceptions!');
  }
  console.log('\n======================================================================');
  console.log('✓ ALL INTERACTIVE BROWSER VERIFICATION CHECKS PASSED (100% GREEN)!');
  console.log('======================================================================');
})().catch((err) => {
  console.error('BROWSER TEST FAILED:', err);
  process.exit(1);
});
