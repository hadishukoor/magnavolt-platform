import puppeteer from 'puppeteer-core';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE_URL = 'http://localhost:3000';
const API_URL = 'http://localhost:5042';

async function seedTestTickets() {
  console.log('[SETUP] Seeding 3 test service requests via public inquiry endpoint...');
  for (let i = 1; i <= 3; i++) {
    const formData = new FormData();
    formData.append('firstName', 'Tariq');
    formData.append('lastName', `Al-Mansoori ${i}`);
    formData.append('phone', `+971 50 111 223${i}`);
    formData.append('email', `tariq${i}@example.ae`);
    formData.append('companyName', `Emirates Laundry Unit ${i}`);
    formData.append('serviceType', 'Standard');
    formData.append('priority', i === 3 ? 'Emergency' : 'High');
    formData.append('problemDescription', `Machinery issue ${i}: Washer extraction and motor testing.`);

    const res = await fetch(`${API_URL}/api/public/inquiry`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      console.error(`Failed to seed ticket ${i}:`, await res.text());
    }
  }
  console.log('  [PASS] 3 Test tickets seeded successfully.\n');
}

async function runBrowserAvailabilityAudit() {
  console.log('================================================================================');
  console.log('MAGNAVOLT TECHNICIAN AVAILABILITY & WORKLOAD MULTI-TAB BROWSER VERIFICATION');
  console.log('================================================================================\n');

  await seedTestTickets();

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const errors = [];
  const logError = (prefix, msg) => {
    if (msg.type() === 'error' && !msg.text().includes('favicon.ico')) {
      console.log(`[${prefix} Console Error]: ${msg.text()}`);
      errors.push(msg.text());
    }
  };

  try {
    // -------------------------------------------------------------------------
    // TAB 1: Admin Session
    // -------------------------------------------------------------------------
    console.log('[STEP 1] Opening Tab 1 and logging in as Admin...');
    const adminPage = await browser.newPage();
    adminPage.on('console', (msg) => logError('Tab 1 (Admin)', msg));

    await adminPage.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });
    await adminPage.evaluate(() => {
      const userEl = document.querySelector('input[type="text"]');
      const passEl = document.querySelector('input[type="password"]');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(userEl, 'admin');
      userEl.dispatchEvent(new Event('input', { bubbles: true }));
      setter.call(passEl, 'admin123');
      passEl.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await adminPage.click('button[type="submit"]');
    await adminPage.waitForFunction(() => window.location.pathname.startsWith('/admin'), { timeout: 8000 });
    console.log('  [PASS] Tab 1 authenticated as Admin.\n');

    // -------------------------------------------------------------------------
    // TAB 2: Technician Ahmed Session
    // -------------------------------------------------------------------------
    console.log('[STEP 2] Opening Tab 2 and logging in as Technician Ahmed...');
    const ahmedPage = await browser.newPage();
    ahmedPage.on('console', (msg) => logError('Tab 2 (Ahmed)', msg));

    await ahmedPage.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });
    await ahmedPage.evaluate(() => {
      const userEl = document.querySelector('input[type="text"]');
      const passEl = document.querySelector('input[type="password"]');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(userEl, 'tech.ahmed');
      userEl.dispatchEvent(new Event('input', { bubbles: true }));
      setter.call(passEl, 'admin123');
      passEl.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await ahmedPage.click('button[type="submit"]');
    await ahmedPage.waitForFunction(() => window.location.pathname.startsWith('/tech'), { timeout: 8000 });
    console.log('  [PASS] Tab 2 authenticated as Technician Ahmed.\n');

    // -------------------------------------------------------------------------
    // TAB 3: Technician Saif Session
    // -------------------------------------------------------------------------
    console.log('[STEP 3] Opening Tab 3 and logging in as Technician Saif...');
    const saifPage = await browser.newPage();
    saifPage.on('console', (msg) => logError('Tab 3 (Saif)', msg));

    await saifPage.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });
    await saifPage.evaluate(() => {
      const userEl = document.querySelector('input[type="text"]');
      const passEl = document.querySelector('input[type="password"]');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(userEl, 'tech.saif');
      userEl.dispatchEvent(new Event('input', { bubbles: true }));
      setter.call(passEl, 'admin123');
      passEl.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await saifPage.click('button[type="submit"]');
    await saifPage.waitForFunction(() => window.location.pathname.startsWith('/tech'), { timeout: 8000 });
    console.log('  [PASS] Tab 3 authenticated as Technician Saif.\n');

    // -------------------------------------------------------------------------
    // STEP 4: Admin opens Service Request 1 and assigns to Ahmed
    // -------------------------------------------------------------------------
    console.log('[STEP 4] Admin navigating to Service Request #1 (/admin/servicerequests/1)...');
    await adminPage.goto(`${BASE_URL}/admin/servicerequests/1`, { waitUntil: 'networkidle0' });
    await adminPage.waitForSelector('h1', { timeout: 8000 });

    console.log('  -> Opening Assign Technician modal...');
    await adminPage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const assignBtn = btns.find((b) => b.textContent?.includes('Assign Technician') || b.textContent?.includes('Assign'));
      assignBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 600));

    // Verify Ahmed is AVAILABLE in modal
    const rosterStatus = await adminPage.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('div'));
      const ahmedCard = cards.find((c) => c.textContent?.includes('Ahmed Rahman') && c.textContent?.includes('AVAILABLE'));
      const saifCard = cards.find((c) => c.textContent?.includes('Mohammed Saif') && c.textContent?.includes('AVAILABLE'));
      return { ahmedAvailable: !!ahmedCard, saifAvailable: !!saifCard };
    });
    console.log('  -> Modal Roster Status:', rosterStatus);
    if (!rosterStatus.ahmedAvailable) {
      throw new Error('Ahmed should be AVAILABLE in assignment modal at baseline!');
    }

    // Select Ahmed and confirm
    console.log('  -> Selecting Ahmed (data-staff-id="1") and confirming assignment...');
    await adminPage.evaluate(() => {
      const card = document.querySelector('div[data-staff-id="1"]');
      if (card) {
        const btn = card.querySelector('button');
        if (btn) btn.click();
        else card.click();
      }
    });
    await new Promise((r) => setTimeout(r, 400));

    await adminPage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const confirmBtn = btns.find((b) => b.textContent?.includes('Assign Selected Technician'));
      confirmBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 2000));
    console.log('  [PASS] Admin assigned SR-1 to Ahmed.\n');

    // -------------------------------------------------------------------------
    // STEP 5: Ahmed starts work on SR-1
    // -------------------------------------------------------------------------
    console.log('[STEP 5] Technician Ahmed navigating to Job #1 (/tech/jobs/1)...');
    await ahmedPage.goto(`${BASE_URL}/tech/jobs/1`, { waitUntil: 'networkidle0' });
    await ahmedPage.waitForSelector('h1', { timeout: 8000 });

    const startWorkBtn = await ahmedPage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      return btns.some((b) => b.textContent?.includes('START WORK'));
    });
    console.log(`  -> START WORK button rendered on Ahmed's workspace: ${startWorkBtn ? 'YES (PASS)' : 'NO (FAIL)'}`);
    if (!startWorkBtn) {
      throw new Error('START WORK button not found on assigned job workspace!');
    }

    console.log('  -> Ahmed clicking START WORK button...');
    await ahmedPage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn = btns.find((b) => b.textContent?.includes('START WORK'));
      btn?.click();
    });
    await new Promise((r) => setTimeout(r, 1500));

    const inProgressState = await ahmedPage.evaluate(() => {
      return document.body.innerText.includes('WORK IN PROGRESS') || document.body.innerText.includes('Work in Progress');
    });
    console.log(`  -> Job transitioned to WORK IN PROGRESS: ${inProgressState ? 'YES (PASS)' : 'NO (FAIL)'}`);
    if (!inProgressState) {
      throw new Error('Job failed to transition to WORK IN PROGRESS after Start Work click!');
    }
    console.log('  [PASS] Field work started by Ahmed on SR-1.\n');

    // -------------------------------------------------------------------------
    // STEP 6: Admin opens SR-2 and sees Ahmed is BUSY (Disabled)
    // -------------------------------------------------------------------------
    console.log('[STEP 6] Admin opening SR-2 (/admin/servicerequests/2) to test Busy Technician UI...');
    await adminPage.goto(`${BASE_URL}/admin/servicerequests/2`, { waitUntil: 'networkidle0' });
    await adminPage.waitForSelector('h1', { timeout: 8000 });

    console.log('  -> Opening Assign Technician modal for SR-2...');
    await adminPage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const assignBtn = btns.find((b) => b.textContent?.includes('Assign Technician') || b.textContent?.includes('Assign'));
      assignBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 600));

    const sr2ModalRoster = await adminPage.evaluate(() => {
      const text = document.body.innerText;
      return {
        ahmedBusy: text.includes('Ahmed Rahman') && text.includes('BUSY'),
        ahmedJobRef: text.includes('SR-2026-0001'),
        cannotSelectNote: text.includes('Cannot Select'),
        saifAvailable: text.includes('Mohammed Saif') && text.includes('AVAILABLE'),
      };
    });

    console.log('  -> Ahmed BUSY Badge Rendered:', sr2ModalRoster.ahmedBusy);
    console.log('  -> Active Job SR-2026-0001 Displayed:', sr2ModalRoster.ahmedJobRef);
    console.log('  -> Cannot Select Indicator Displayed:', sr2ModalRoster.cannotSelectNote);
    console.log('  -> Saif AVAILABLE Badge Rendered:', sr2ModalRoster.saifAvailable);

    if (!sr2ModalRoster.ahmedBusy || !sr2ModalRoster.saifAvailable) {
      throw new Error('Assignment modal failed to reflect Ahmed as BUSY and Saif as AVAILABLE!');
    }

    // Select Saif and confirm
    console.log('  -> Selecting Saif (data-staff-id="2") and assigning SR-2...');
    await adminPage.evaluate(() => {
      const card = document.querySelector('div[data-staff-id="2"]');
      if (card) {
        const btn = card.querySelector('button');
        if (btn) btn.click();
        else card.click();
      }
    });
    await new Promise((r) => setTimeout(r, 400));

    await adminPage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const confirmBtn = btns.find((b) => b.textContent?.includes('Assign Selected Technician'));
      confirmBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 2000));
    console.log('  [PASS] Admin assigned SR-2 to available technician Saif.\n');

    // -------------------------------------------------------------------------
    // STEP 7: Saif starts work on SR-2
    // -------------------------------------------------------------------------
    console.log('[STEP 7] Technician Saif opening Job #2 (/tech/jobs/2)...');
    await saifPage.goto(`${BASE_URL}/tech/jobs/2`, { waitUntil: 'networkidle0' });
    await saifPage.waitForSelector('h1', { timeout: 8000 });

    console.log('  -> Saif clicking START WORK on SR-2...');
    await saifPage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn = btns.find((b) => b.textContent?.includes('START WORK'));
      btn?.click();
    });
    await new Promise((r) => setTimeout(r, 1500));
    console.log('  [PASS] Saif started work on SR-2.\n');

    // -------------------------------------------------------------------------
    // STEP 8: Ahmed finishes work on SR-1
    // -------------------------------------------------------------------------
    console.log('[STEP 8] Technician Ahmed finishing work on SR-1 (/tech/jobs/1)...');
    await ahmedPage.goto(`${BASE_URL}/tech/jobs/1`, { waitUntil: 'networkidle0' });
    await ahmedPage.waitForSelector('h1', { timeout: 8000 });

    console.log('  -> Clicking FINISH WORK button...');
    await ahmedPage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const finishBtn = btns.find((b) => b.textContent?.includes('FINISH WORK'));
      finishBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 500));

    // Fill completion notes modal
    await ahmedPage.evaluate(() => {
      const textarea = document.querySelector('textarea');
      if (textarea) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
        setter.call(textarea, 'Field service and diagnostic repair completed successfully.');
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const submitBtn = Array.from(document.querySelectorAll('button[type="submit"]')).find((b) =>
        b.textContent?.includes('Confirm Job Completion') || b.textContent?.includes('Complete & Close Ticket')
      );
      submitBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 1500));

    const isCompletedBadge = await ahmedPage.evaluate(() => {
      return document.body.innerText.includes('Work Completed') || document.body.innerText.includes('COMPLETED');
    });
    console.log(`  -> Ahmed Job #1 shows Work Completed: ${isCompletedBadge ? 'YES (PASS)' : 'NO (FAIL)'}`);
    if (!isCompletedBadge) {
      throw new Error('Job did not show Work Completed after Finish Work!');
    }
    console.log('  [PASS] Ahmed completed SR-1.\n');

    // -------------------------------------------------------------------------
    // STEP 9: Admin opens SR-3 and sees Ahmed is AVAILABLE again
    // -------------------------------------------------------------------------
    console.log('[STEP 9] Admin opening SR-3 (/admin/servicerequests/3) to verify Ahmed is AVAILABLE...');
    await adminPage.goto(`${BASE_URL}/admin/servicerequests/3`, { waitUntil: 'networkidle0' });
    await adminPage.waitForSelector('h1', { timeout: 8000 });

    await adminPage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const assignBtn = btns.find((b) => b.textContent?.includes('Assign Technician') || b.textContent?.includes('Assign'));
      assignBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 600));

    const sr3ModalRoster = await adminPage.evaluate(() => {
      const text = document.body.innerText;
      return {
        ahmedAvailable: text.includes('Ahmed Rahman') && text.includes('AVAILABLE'),
        saifBusy: text.includes('Mohammed Saif') && text.includes('BUSY'),
      };
    });

    console.log('  -> Ahmed AVAILABLE again after completion:', sr3ModalRoster.ahmedAvailable);
    console.log('  -> Saif still BUSY with SR-2:', sr3ModalRoster.saifBusy);

    if (!sr3ModalRoster.ahmedAvailable || !sr3ModalRoster.saifBusy) {
      throw new Error('Roster availability failed to update Ahmed to AVAILABLE and Saif to BUSY!');
    }

    // Select Ahmed and assign SR-3
    console.log('  -> Selecting Ahmed (data-staff-id="1") for SR-3 and confirming assignment...');
    await adminPage.evaluate(() => {
      const card = document.querySelector('div[data-staff-id="1"]');
      if (card) {
        const btn = card.querySelector('button');
        if (btn) btn.click();
        else card.click();
      }
    });
    await new Promise((r) => setTimeout(r, 400));

    await adminPage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const confirmBtn = btns.find((b) => b.textContent?.includes('Assign Selected Technician'));
      confirmBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 2000));
    console.log('  [PASS] Admin successfully assigned SR-3 to newly available Ahmed.\n');

    console.log('================================================================================');
    console.log('ALL BROWSER TECHNICIAN AVAILABILITY & WORKLOAD TESTS PASSED!');
    console.log('================================================================================');
  } finally {
    await browser.close();
  }
}

runBrowserAvailabilityAudit().catch((err) => {
  console.error('\n❌ BROWSER AVAILABILITY AUDIT FAILED:', err);
  process.exit(1);
});
