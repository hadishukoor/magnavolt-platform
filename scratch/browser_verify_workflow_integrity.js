/**
 * Interactive Browser Verification for Workflow Integrity & Status Normalization
 */

const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = '/Users/hadishukoor/.gemini/antigravity-ide/brain/91ce427d-675d-45a2-8e8d-a7e99615aeea';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FRONTEND_URL = 'http://localhost:3000';

async function verify() {
  console.log('🚀 Launching Puppeteer for Interactive Browser Verification...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  // 1. Desktop Viewport (1440x900)
  await page.setViewport({ width: 1440, height: 900 });

  // Login as Technician
  console.log('Logging in as tech.ahmed...');
  await page.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle0' });
  await page.type('input[placeholder*="username" i], input[type="text"]', 'tech.ahmed');
  await page.type('input[type="password"]', 'admin123');
  await page.click('button[type="submit"]');
  await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});

  // Wait for jobs list
  await page.goto(`${FRONTEND_URL}/tech/jobs`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1500));

  // Capture Jobs List Desktop
  const jobsListPath = path.join(ARTIFACT_DIR, 'desktop_tech_jobs_list_verified.png');
  await page.screenshot({ path: jobsListPath, fullPage: false });
  console.log(`Saved screenshot: ${jobsListPath}`);

  // Navigate to Target Job SR-2026-0065 (/tech/jobs/65)
  console.log('Navigating to SR-2026-0065 (/tech/jobs/65)...');
  await page.goto(`${FRONTEND_URL}/tech/jobs/65`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1500));

  // Verify elements on SR-2026-0065
  const pageContent = await page.content();
  const hasInProgressBadge = pageContent.includes('IN PROGRESS') || pageContent.includes('DIAGNOSIS COMPLETED') || pageContent.includes('Work in Progress');
  const hasWorkCompletedBadge = pageContent.includes('WORK COMPLETED');
  console.log(`SR-2026-0065 has In Progress badge: ${hasInProgressBadge}`);
  console.log(`SR-2026-0065 has WORK COMPLETED badge: ${hasWorkCompletedBadge}`);

  // Capture Desktop Job Detail
  const desktopDetailPath = path.join(ARTIFACT_DIR, 'desktop_tech_job_65_verified.png');
  await page.screenshot({ path: desktopDetailPath, fullPage: true });
  console.log(`Saved screenshot: ${desktopDetailPath}`);

  // Navigate to Target Job SR-2026-0094 (/tech/jobs/94)
  console.log('Navigating to SR-2026-0094 (/tech/jobs/94)...');
  await page.goto(`${FRONTEND_URL}/tech/jobs/94`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1500));
  const desktopDetail94Path = path.join(ARTIFACT_DIR, 'desktop_tech_job_94_verified.png');
  await page.screenshot({ path: desktopDetail94Path, fullPage: true });
  console.log(`Saved screenshot: ${desktopDetail94Path}`);

  // 2. Tablet Viewport (800x1024)
  console.log('Testing Tablet Viewport (800x1024)...');
  await page.setViewport({ width: 800, height: 1024 });
  await page.goto(`${FRONTEND_URL}/tech/jobs/65`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));
  const tabletDetailPath = path.join(ARTIFACT_DIR, 'tablet_tech_job_65_verified.png');
  await page.screenshot({ path: tabletDetailPath, fullPage: false });
  console.log(`Saved screenshot: ${tabletDetailPath}`);

  // 3. Mobile Viewport (390x844)
  console.log('Testing Mobile Viewport (390x844)...');
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(`${FRONTEND_URL}/tech/jobs/65`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));
  const mobileDetailPath = path.join(ARTIFACT_DIR, 'mobile_tech_job_65_verified.png');
  await page.screenshot({ path: mobileDetailPath, fullPage: false });
  console.log(`Saved screenshot: ${mobileDetailPath}`);

  // Also check Admin SR Detail in a fresh context
  console.log('Navigating to Admin view of SR-2026-0065 (/admin/service-requests/65)...');
  const adminContext = await browser.createBrowserContext();
  const adminPage = await adminContext.newPage();
  await adminPage.setViewport({ width: 1440, height: 900 });

  await adminPage.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle0' });
  await adminPage.type('input[placeholder*="username" i], input[type="text"]', 'admin');
  await adminPage.type('input[type="password"]', 'admin123');
  await adminPage.click('button[type="submit"]');
  await adminPage.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});

  await adminPage.goto(`${FRONTEND_URL}/admin/service-requests/65`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1500));
  const adminDetailPath = path.join(ARTIFACT_DIR, 'desktop_admin_sr_65_verified.png');
  await adminPage.screenshot({ path: adminDetailPath, fullPage: true });
  console.log(`Saved screenshot: ${adminDetailPath}`);

  await browser.close();

  console.log('\n========================================================================');
  console.log(`Console Errors encountered: ${consoleErrors.length}`);
  if (consoleErrors.length > 0) {
    console.log('Errors:', consoleErrors);
  }
  console.log('========================================================================\n');
}

verify().catch(err => {
  console.error('Browser verification failed:', err);
  process.exit(1);
});
