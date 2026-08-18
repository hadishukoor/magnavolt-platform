import puppeteer from 'puppeteer-core';
import path from 'path';

const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/1f7c784d-b059-4626-9c7b-cfa0b6e127d0';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function captureScreens() {
  console.log('Capturing high-resolution detailed modal and workflow screenshots...');

  // 1. Create a fresh Service Request via API assigned to Ahmed
  const adminAuthRes = await fetch('http://localhost:5042/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' }),
  });
  const adminAuth = await adminAuthRes.json();
  const adminToken = adminAuth.token;

  const srRes = await fetch('http://localhost:5042/api/servicerequests', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      serviceType: 1,
      businessName: 'Emirates Industrial Bakery LLC',
      contactPerson: 'Chef Tariq',
      customerPhone: '+971501234567',
      whatsAppNumber: '+971501234567',
      serviceAddress: 'Warehouse 14, St 8, Al Quoz 1, Dubai',
      locationArea: 'Al Quoz Industrial Area 1, Dubai',
      landmarkNotes: 'Near Danube Metro',
      equipmentType: 'Industrial Oven',
      equipmentModel: 'Rotary Convection X900',
      problemDescription: 'Heating elements failing to reach set temperature and drive coupling sheared under load.',
      priority: 2,
      preferredVisitDate: '2026-08-20T10:00:00Z',
    }),
  });
  const newSr = await srRes.json();
  const srId = newSr.id;
  console.log(`Created Service Request #${srId} (${newSr.referenceCode})`);

  // Assign to Ahmed (Staff ID 1)
  await fetch(`http://localhost:5042/api/servicerequests/${srId}/assign`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ staffMemberId: 1 }),
  });

  // Login as Ahmed & Start work & Record initial diagnosis
  const ahmedAuthRes = await fetch('http://localhost:5042/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'tech.ahmed', password: 'admin123' }),
  });
  const ahmedAuth = await ahmedAuthRes.json();
  const ahmedToken = ahmedAuth.token;

  await fetch(`http://localhost:5042/api/servicerequests/${srId}/start-work`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${ahmedToken}` },
  });

  await fetch(`http://localhost:5042/api/servicerequests/${srId}/diagnosis`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${ahmedToken}`,
    },
    body: JSON.stringify({
      diagnosticFindings: 'Boiler heating elements calcified, pressure switch failure AND drive motor coupling sheared under high load.',
      recommendedScope: 'Replace pressure switch, install new drive motor coupling SP-MC-001, recalibrate thermostat.',
      estimatedLaborHours: 3.5,
    }),
  });

  // Add 2x SP-MC-001 and 1x SP-PB-002 parts to ticket
  const couplingRes = await fetch('http://localhost:5042/api/parts');
  const partsCatalog = await couplingRes.json();
  const coupling = partsCatalog.find((p) => p.partNumber === 'SP-MC-001');
  const bearing = partsCatalog.find((p) => p.partNumber === 'SP-PB-002');

  if (coupling) {
    await fetch(`http://localhost:5042/api/servicerequests/${srId}/parts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ahmedToken}`,
      },
      body: JSON.stringify({ partId: coupling.id, quantity: 2 }),
    });
  }

  if (bearing) {
    await fetch(`http://localhost:5042/api/servicerequests/${srId}/parts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ahmedToken}`,
      },
      body: JSON.stringify({ partId: bearing.id, quantity: 1 }),
    });
  }

  // Launch browser and capture UI states
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // Sign in as Technician Ahmed
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    const u = document.querySelector('input[placeholder*="name@magnavolt.ae"], input[type="text"]');
    const p = document.querySelector('input[placeholder="••••••••"], input[type="password"]');
    if (u) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(u, 'tech.ahmed');
      u.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (p) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(p, 'admin123');
      p.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  await new Promise((r) => setTimeout(r, 300));
  await page.click('button[type="submit"]');
  await page.waitForFunction(() => !window.location.pathname.includes('login'), { timeout: 5000 });
  await new Promise((r) => setTimeout(r, 1000));

  // 1. Technician Jobs Feed (Now shows active job with 2 parts, diagnosis completed, in progress badge)
  await page.goto('http://localhost:3000/tech/jobs', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screen_05_technician_jobs_feed.png'), fullPage: true });

  // 2. Technician Job Detail Full Page (showing diagnosis + spare parts used)
  await page.goto(`http://localhost:3000/tech/jobs/${srId}`, { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screen_06_technician_job_detail_full.png'), fullPage: true });

  // 3. Open Diagnosis Edit Modal & Screenshot
  await page.evaluate(() => {
    const editBtn = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.includes('EDIT DIAGNOSIS'));
    if (editBtn) editBtn.click();
  });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screen_07_diagnosis_modal.png') });

  // Close diagnosis modal
  await page.evaluate(() => {
    const closeBtn = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.includes('Cancel'));
    if (closeBtn) closeBtn.click();
  });
  await new Promise((r) => setTimeout(r, 500));

  // 4. Open Catalog Modal & Screenshot
  await page.evaluate(() => {
    const viewCatalogBtn = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.includes('View Spare Parts Catalog'));
    if (viewCatalogBtn) viewCatalogBtn.click();
  });
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screen_09_parts_catalog_modal.png') });

  // Close catalog modal
  await page.evaluate(() => {
    const closeBtn = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.includes('Close Catalog'));
    if (closeBtn) closeBtn.click();
  });
  await new Promise((r) => setTimeout(r, 500));

  // 5. Open Add Spare Part Modal & Screenshot
  await page.evaluate(() => {
    const addBtn = Array.from(document.querySelectorAll('button')).find(
      (b) => b.innerText.includes('+ Add Spare Part') || b.innerText.includes('Select Part From Catalog')
    );
    if (addBtn) addBtn.click();
  });
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screen_10_add_part_selector_modal.png') });

  await browser.close();
  console.log('✓ All detailed screenshots captured successfully.');
}

captureScreens();
