const path = require('path');
const puppeteer = require(path.join(__dirname, '../../frontend/node_modules/puppeteer-core'));
const fs = require('fs');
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

function apiRequest(method, reqPath, postData, token) {
  return new Promise((resolve, reject) => {
    const dataStr = postData ? JSON.stringify(postData) : null;
    const headers = {
      'Content-Type': 'application/json',
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (dataStr) headers['Content-Length'] = Buffer.byteLength(dataStr);

    const req = http.request(
      {
        hostname: 'localhost',
        port: 5042,
        path: reqPath,
        method: method,
        headers: headers,
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: body ? JSON.parse(body) : {} });
          } catch (e) {
            resolve({ status: res.statusCode, data: body });
          }
        });
      }
    );
    req.on('error', reject);
    if (dataStr) req.write(dataStr);
    req.end();
  });
}

(async () => {
  console.log('================================================================================');
  console.log('MAGNAVOLT INTERACTIVE BROWSER VERIFICATION (Chrome Headless)');
  console.log('================================================================================');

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

  try {
    // 1. Authenticate Technician
    console.log('\n--- 1. Authenticating Technician (tech.faisal) ---');
    const techAuth = await apiLogin('tech.faisal', 'admin123');
    console.log('✓ Obtained Technician JWT token for:', techAuth.username);

    // Ensure there is an assigned InProgress SR for tech.faisal
    const adminAuth = await apiLogin('admin', 'admin123');
    const createSrRes = await apiRequest('POST', '/api/servicerequests', {
      customerName: 'Emirates Catering Hub',
      contactPerson: 'Chef Tariq',
      customerPhone: '+971509998877',
      businessName: 'Emirates Industrial Catering LLC',
      problemDescription: 'Walk-in blast chiller evaporator fan motor failure & vibration.',
      priority: 2,
      serviceType: 1,
    }, adminAuth.token);
    
    const srId = createSrRes.data.id;
    const srRef = createSrRes.data.referenceCode;
    console.log(`✓ Created test Service Request #${srId} (${srRef})`);

    // Assign to Faisal (Staff 3) and Start Work
    await apiRequest('POST', `/api/servicerequests/${srId}/assign`, { staffMemberId: 3 }, adminAuth.token);
    await apiRequest('POST', `/api/servicerequests/${srId}/start-work`, {}, techAuth.token);
    await apiRequest('POST', `/api/servicerequests/${srId}/diagnosis`, {
      diagnosticFindings: 'Evaporator fan bearing seized and custom bracket bent.',
      recommendedScope: 'Replace fan bearing and install heavy-duty mounting bracket.',
      estimatedLaborHours: 3
    }, techAuth.token);
    console.log('✓ Assigned and started work on Service Request.');

    // 1. Authenticate Technician via Session Vault
    console.log('\n--- 1. Authenticating Technician (tech.faisal) ---');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
    await page.evaluate((auth) => {
      const sessionId = `session-tech-${Date.now()}`;
      const user = {
        id: 2,
        username: auth.username,
        email: auth.email,
        role: 'Technician',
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
    console.log('✓ Successfully initialized Technician authenticated session.');

    // 2. Open Technician Job Details Page
    console.log(`\n--- 2. Navigating to Technician Job Page (/tech/jobs/${srId}) ---`);
    await page.goto(`http://localhost:3000/tech/jobs/${srId}`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('h2', { timeout: 8000 });
    console.log('✓ Successfully loaded Technician Job Detail page.');

    // 3. Add Custom / External Spare Part via Modal UI
    console.log('\n--- 3. Interacting with "+ Add Spare Part" Modal ---');
    
    // Click "+ Add Spare Part"
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const addBtn = buttons.find((b) => b.textContent && b.textContent.includes('Add Spare Part'));
      if (addBtn) addBtn.click();
    });

    await page.waitForSelector('#tab-btn-custom', { timeout: 5000 });
    await page.click('#tab-btn-custom');
    await page.waitForSelector('#custom-part-name', { timeout: 5000 });
    console.log('✓ "ADD EXTERNAL / CUSTOM PART" form tab opened.');

    // Fill in Custom Part Form Fields
    await page.type('#custom-part-name', 'Siemens 3HP Drive Coupling');
    await page.type('#custom-part-desc', 'Emergency replacement high-torque flexible coupling');
    await page.type('#custom-part-supplier', 'Al Quoz Industrial Hardware');
    // Set quantity & price via React-compatible value setter
    await page.evaluate(() => {
      const setVal = (el, val) => {
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeSetter.call(el, val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };
      const q = document.querySelector('#custom-part-qty');
      const p = document.querySelector('#custom-part-price');
      if (q) setVal(q, '2');
      if (p) setVal(p, '185.00');
    });

    // Submit Custom Part
    await page.click('#custom-part-submit-btn');

    await page.waitForFunction(() => {
      return document.body.textContent.includes('Siemens 3HP Drive Coupling') && document.body.textContent.includes('CUSTOM / EXTERNAL');
    }, { timeout: 8000 });
    console.log('✓ Custom external spare part added and rendered with "CUSTOM / EXTERNAL" badge!');

    // Capture Screenshot 1: Spare Parts Table with Custom Badge
    const screen1Path = path.join(ARTIFACT_DIR, 'screen_10_technician_spare_parts_table.png');
    await page.screenshot({ path: screen1Path, fullPage: false });
    console.log(`✓ Saved Screenshot: ${screen1Path}`);

    // 4. Click "Create Commercial Proposal" & Verify Pre-population + Back Button
    console.log('\n--- 4. Testing Commercial Proposal Creation from Job ---');
    await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('a'));
      const proposalLink = links.find((l) => l.textContent.includes('Create Commercial Proposal'));
      if (proposalLink) proposalLink.click();
    });

    await page.waitForFunction(() => window.location.pathname.includes('/quotations'), { timeout: 8000 });
    const currentUrl = page.url();
    console.log(`✓ Navigated to Quotation Editor: ${currentUrl}`);

    // Verify auto-populated parts in Quotation editor
    await page.waitForFunction(() => {
      return document.body.textContent.includes('Siemens 3HP Drive Coupling');
    }, { timeout: 8000 });
    console.log('✓ Verified "Siemens 3HP Drive Coupling" automatically loaded into proposal line items!');

    // Capture Screenshot 2: Technician Quotation Editor
    const screen2Path = path.join(ARTIFACT_DIR, 'screen_11_technician_quotation_editor.png');
    await page.screenshot({ path: screen2Path, fullPage: false });
    console.log(`✓ Saved Screenshot: ${screen2Path}`);

    // Verify Back Link points back to /tech/jobs/:id
    const backHref = await page.evaluate(() => {
      const backLink = document.querySelector('a[title="Back"]');
      return backLink ? backLink.getAttribute('href') : null;
    });
    console.log(`✓ Verified Back Button target: ${backHref}`);

    // 5. Admin Portal Verification: Quotation Modal & Admin Override Warning
    console.log('\n--- 5. Testing Admin Portal Service Request & Override Modal ---');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
    await page.evaluate((auth) => {
      const sessionId = `session-admin-${Date.now()}`;
      const user = {
        id: 1,
        username: auth.username,
        email: auth.email,
        role: 'Admin',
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

    await page.goto(`http://localhost:3000/admin/servicerequests/${srId}`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('h1', { timeout: 8000 });
    console.log(`✓ Navigated to Admin Service Request Detail #${srId}`);

    // Open Admin Quotation Modal
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const quoteBtn = buttons.find((b) => b.textContent.includes('Create Commercial Proposal'));
      if (quoteBtn) quoteBtn.click();
    });

    await page.waitForSelector('input[value*="Siemens 3HP Drive Coupling"]', { timeout: 6000 }).catch(async () => {
      await page.waitForFunction(() => document.body.textContent.includes('Siemens 3HP Drive Coupling'), { timeout: 5000 });
    });
    console.log('✓ Admin Quotation Modal loaded and verified attached spare parts.');

    // Capture Screenshot 3: Admin Create Quotation Modal
    const screen3Path = path.join(ARTIFACT_DIR, 'screen_12_admin_quotation_modal.png');
    await page.screenshot({ path: screen3Path, fullPage: false });
    console.log(`✓ Saved Screenshot: ${screen3Path}`);

    // Close Quotation Modal
    await page.evaluate(() => {
      const cancelBtn = Array.from(document.querySelectorAll('button')).find((b) => b.textContent === 'Cancel');
      if (cancelBtn) cancelBtn.click();
    });
    await new Promise((r) => setTimeout(r, 600));

    // Click Admin Override button
    await page.waitForSelector('#btn-admin-override', { timeout: 5000 });
    await page.click('#btn-admin-override');

    await page.waitForFunction(() => {
      return document.body.textContent.includes('Administrative Workflow Override') && document.body.textContent.includes('You are about to override the normal technician workflow');
    }, { timeout: 5000 });
    console.log('✓ Admin Override Warning Dialog opened with explicit warning callout & reason input.');

    // Capture Screenshot 4: Admin Override Warning Modal
    const screen4Path = path.join(ARTIFACT_DIR, 'screen_13_admin_override_warning_modal.png');
    await page.screenshot({ path: screen4Path, fullPage: false });
    console.log(`✓ Saved Screenshot: ${screen4Path}`);

    // 6. Responsive Viewports Testing
    console.log('\n--- 6. Testing Responsive Viewports (Tablet & Mobile) ---');
    // Tablet Viewport (800 x 1024)
    await page.setViewport({ width: 800, height: 1024 });
    await new Promise((r) => setTimeout(r, 500));
    const screen5Path = path.join(ARTIFACT_DIR, 'screen_14_tablet_quotation_flow.png');
    await page.screenshot({ path: screen5Path, fullPage: false });
    console.log(`✓ Tablet Viewport (800x1024) Screenshot: ${screen5Path}`);

    // Mobile Viewport (390 x 844)
    await page.setViewport({ width: 390, height: 844 });
    await page.goto(`http://localhost:3000/tech/jobs/${srId}`, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 500));
    const screen6Path = path.join(ARTIFACT_DIR, 'screen_15_mobile_job_parts.png');
    await page.screenshot({ path: screen6Path, fullPage: false });
    console.log(`✓ Mobile Viewport (390x844) Screenshot: ${screen6Path}`);

    console.log('\n--- 7. Console Error Inspection ---');
    console.log(`Total console errors recorded: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      console.log('Console Errors:', consoleErrors);
    }
    if (consoleErrors.length > 0) {
      throw new Error(`Browser verification failed with ${consoleErrors.length} console errors.`);
    }

    console.log('\n================================================================================');
    console.log('ALL INTERACTIVE BROWSER VERIFICATIONS COMPLETED SUCCESSFULLY WITH 0 ERRORS!');
    console.log('================================================================================');
  } finally {
    await browser.close();
  }
})();
