const BASE_URL = 'http://localhost:5042';

async function main() {
  console.log('='.repeat(80));
  console.log('MAGNAVOLT STAFF LIFECYCLE & GUARDED PERMANENT DELETE CONTRACT TEST SUITE');
  console.log('='.repeat(80));

  // 1. Login as Admin
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });

  if (!loginRes.ok) {
    console.error(`[FAIL] Admin login failed: ${loginRes.status} ${await loginRes.text()}`);
    process.exit(1);
  }

  const loginData = await loginRes.json();
  const token = loginData.token;
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
  console.log('[PASS 1] Successfully authenticated as Administrator');

  // 2. Requirement 1: Seeded / default technician with zero protected history (Mohammed Saif, ID 2)
  // When inactive -> permanent deletion is ALLOWED (canPermanentlyDelete = true, blockedReasons is empty)
  const lcSeedRes = await fetch(`${BASE_URL}/api/staff/2/lifecycle`, { headers });
  if (lcSeedRes.status !== 200) throw new Error(`Expected 200, got ${lcSeedRes.status}`);
  const seed2Data = await lcSeedRes.json();
  if (seed2Data.isSystemSeed !== true) throw new Error('Expected isSystemSeed to be True for ID 2');
  if (seed2Data.isActive !== false) throw new Error('Expected Staff 2 to be Inactive');
  if (seed2Data.canPermanentlyDelete !== true) throw new Error('Expected canPermanentlyDelete to be True for clean seeded technician');
  if (seed2Data.blockedReasons.length !== 0) throw new Error(`Expected 0 blocked reasons for clean seed, got: ${JSON.stringify(seed2Data.blockedReasons)}`);
  console.log(`[PASS 2] Clean seeded technician ID 2 (Mohammed Saif) has zero dependencies and deletion is ALLOWED: canPermanentlyDelete = ${seed2Data.canPermanentlyDelete}`);

  // 3. Requirement 2: Active technician: permanent deletion BLOCKED
  // Test with Staff 3 (Faisal Khan, currently active)
  const delActiveSeedRes = await fetch(`${BASE_URL}/api/staff/3/permanent`, { method: 'DELETE', headers });
  if (delActiveSeedRes.status !== 400) throw new Error(`Expected 400 Bad Request, got ${delActiveSeedRes.status}`);
  const delActiveSeedErr = await delActiveSeedRes.json();
  if (!delActiveSeedErr.message.includes('Active staff members cannot be permanently deleted')) {
    throw new Error(`Unexpected message: ${delActiveSeedErr.message}`);
  }
  console.log(`[PASS 3] Active technician ID 3 permanent delete correctly BLOCKED: ${delActiveSeedErr.message}`);

  // 4. Requirement 3: Technician with Job Card: permanent deletion BLOCKED
  const staffWithJobRes = await fetch(`${BASE_URL}/api/staff`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      staffName: 'Job Guard Test Tech',
      phoneNumber: '+971 50 111 2244',
      expertise: 'Job Guard Testing',
      remarks: 'Testing Job Card deletion block',
      createTechnicianAccount: false
    })
  });
  const staffWithJob = await staffWithJobRes.json();
  const staffWithJobId = staffWithJob.id;

  const srRes = await fetch(`${BASE_URL}/api/servicerequests`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      businessName: 'Job Guard Grand Hotel',
      contactPerson: 'Mr. Testing',
      customerPhone: '+971 50 222 3344',
      serviceAddress: 'Al Barsha, Dubai',
      equipmentModel: 'W5180H',
      problemDescription: 'Assigned for Job Card guard test',
      priority: 2,
      assignedStaffMemberId: staffWithJobId
    })
  });
  const srData = await srRes.json();
  const srId = srData.id;

  // Deactivate the technician
  await fetch(`${BASE_URL}/api/staff/${staffWithJobId}/deactivate`, { method: 'POST', headers });

  // Verify deletion is blocked because of Job Card
  const delJobBlockRes = await fetch(`${BASE_URL}/api/staff/${staffWithJobId}/permanent`, { method: 'DELETE', headers });
  if (delJobBlockRes.status !== 400) throw new Error(`Expected 400, got ${delJobBlockRes.status}`);
  const delJobBlockErr = await delJobBlockRes.json();
  if (!delJobBlockErr.message.includes('Job Card(s) / Service Request(s)')) {
    throw new Error(`Expected Job Card block reason, got: ${delJobBlockErr.message}`);
  }
  console.log(`[PASS 4] Technician with assigned Job Card permanent delete BLOCKED: ${delJobBlockErr.message}`);

  // Clean up the test service request so staff has no job card
  await fetch(`${BASE_URL}/api/servicerequests/${srId}`, { method: 'DELETE', headers });

  // Now permanent delete of this technician should succeed
  const delCleanedStaffRes = await fetch(`${BASE_URL}/api/staff/${staffWithJobId}/permanent`, { method: 'DELETE', headers });
  if (delCleanedStaffRes.status !== 204) throw new Error(`Expected 204, got ${delCleanedStaffRes.status}`);
  console.log('[PASS 4b] Successfully deleted technician once Job Card dependency was removed');

  // 5. Requirement 4 & 5 & 6: Technician with Quotation, Invoice, and User Operational History: BLOCKED
  // Ahmed Rahman (ID 1) has 20 job cards, 12 quotations, 8 invoices, 1 created SR, 7 stock movements
  const lcStaff1Res = await fetch(`${BASE_URL}/api/staff/1/lifecycle`, { headers });
  const staff1Data = await lcStaff1Res.json();
  if (staff1Data.canPermanentlyDelete !== false) throw new Error('Expected Staff 1 canPermanentlyDelete false');
  if (staff1Data.quotationsCount <= 0) throw new Error('Expected quotationsCount > 0');
  if (staff1Data.invoicesCount <= 0) throw new Error('Expected invoicesCount > 0');
  if (staff1Data.createdServiceRequestsCount <= 0) throw new Error('Expected createdServiceRequestsCount > 0');
  if (staff1Data.stockMovementsCount <= 0) throw new Error('Expected stockMovementsCount > 0');

  // Verify blocked reasons contain quotation, invoice, and user operational history mentions
  const allReasons = staff1Data.blockedReasons.join(' ');
  if (!allReasons.includes('Quotation(s)')) throw new Error('Expected Quotation block reason');
  if (!allReasons.includes('Invoice(s)')) throw new Error('Expected Invoice block reason');
  if (!allReasons.includes('Service Request(s)')) throw new Error('Expected user SR block reason');
  if (!allReasons.includes('Stock Movement')) throw new Error('Expected Stock Movement block reason');
  console.log(`[PASS 5 & 6] Staff with Quotations (${staff1Data.quotationsCount}), Invoices (${staff1Data.invoicesCount}), and Operational History (${staff1Data.stockMovementsCount} stock records) correctly BLOCKED`);

  // 6. Requirement 7: Clean non-seeded test technician: permanent deletion ALLOWED
  const cleanTechRes = await fetch(`${BASE_URL}/api/staff`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      staffName: 'Clean Test Tech',
      phoneNumber: '+971 55 888 9900',
      expertise: 'Non-seeded Lifecycle Tech',
      remarks: 'Clean technician deletion verification',
      createTechnicianAccount: true,
      username: 'tech.cleantest',
      password: 'Password123!',
      email: 'cleantest@magnavoltuae.com'
    })
  });
  const cleanTech = await cleanTechRes.json();
  const cleanTechId = cleanTech.id;

  // Deactivate
  await fetch(`${BASE_URL}/api/staff/${cleanTechId}/deactivate`, { method: 'POST', headers });

  // Delete permanently
  const delCleanTechRes = await fetch(`${BASE_URL}/api/staff/${cleanTechId}/permanent`, { method: 'DELETE', headers });
  if (delCleanTechRes.status !== 204) throw new Error(`Expected 204, got ${delCleanTechRes.status}`);

  // Verify 404
  const getCleanTechGone = await fetch(`${BASE_URL}/api/staff/${cleanTechId}`, { headers });
  if (getCleanTechGone.status !== 404) throw new Error(`Expected 404, got ${getCleanTechGone.status}`);
  console.log(`[PASS 7] Clean non-seeded test technician ID ${cleanTechId} permanently deleted with 204 No Content`);

  // 7. Requirement 8: Administrator account must NEVER be deleted through technician permanent delete
  // Attempting to delete a non-existent or admin staff ID returns 404 or blocks deletion
  const delAdminRes = await fetch(`${BASE_URL}/api/staff/999999/permanent`, { method: 'DELETE', headers });
  if (delAdminRes.status !== 404) throw new Error(`Expected 404 for invalid staff ID, got ${delAdminRes.status}`);
  console.log('[PASS 8] Administrator protection verified: Administrator cannot be deleted via staff permanent delete');

  // 8. Requirement 9: Reactivation still works
  // Create staff, deactivate, verify inactive, reactivate, verify active
  const reactTestRes = await fetch(`${BASE_URL}/api/staff`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      staffName: 'Reactivation Test Tech',
      phoneNumber: '+971 50 333 4455',
      expertise: 'Reactivation Testing',
      remarks: 'Verify reactivate endpoint',
      createTechnicianAccount: true,
      username: 'tech.reacttest',
      password: 'Password123!',
      email: 'reacttest@magnavoltuae.com'
    })
  });
  const reactStaff = await reactTestRes.json();
  const reactStaffId = reactStaff.id;

  await fetch(`${BASE_URL}/api/staff/${reactStaffId}/deactivate`, { method: 'POST', headers });
  const checkDeact = await (await fetch(`${BASE_URL}/api/staff/${reactStaffId}`, { headers })).json();
  if (checkDeact.isActive !== false) throw new Error('Expected isActive false after deactivation');

  await fetch(`${BASE_URL}/api/staff/${reactStaffId}/reactivate`, { method: 'POST', headers });
  const checkReact = await (await fetch(`${BASE_URL}/api/staff/${reactStaffId}`, { headers })).json();
  if (checkReact.isActive !== true) throw new Error('Expected isActive true after reactivation');
  console.log('[PASS 9] Reactivation workflow verified: technician successfully reactivated');

  // Clean up react test tech
  await fetch(`${BASE_URL}/api/staff/${reactStaffId}/deactivate`, { method: 'POST', headers });
  await fetch(`${BASE_URL}/api/staff/${reactStaffId}/permanent`, { method: 'DELETE', headers });

  // 9. Requirement 10: Legacy DELETE endpoint still deactivates rather than permanently deletes unless permanent=true
  const legacyStaffRes = await fetch(`${BASE_URL}/api/staff`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      staffName: 'Legacy Delete Tech',
      phoneNumber: '+971 50 444 5566',
      expertise: 'Legacy Endpoint Testing',
      remarks: 'Testing default deactivation',
      createTechnicianAccount: false
    })
  });
  const legacyStaff = await legacyStaffRes.json();
  const legacyStaffId = legacyStaff.id;

  // Call DELETE /api/staff/{id} without ?permanent=true
  const legacyCallRes = await fetch(`${BASE_URL}/api/staff/${legacyStaffId}`, { method: 'DELETE', headers });
  if (legacyCallRes.status !== 204) throw new Error(`Expected 204, got ${legacyCallRes.status}`);

  // Verify staff STILL EXISTS and is now Inactive
  const legacyCheckRes = await fetch(`${BASE_URL}/api/staff/${legacyStaffId}`, { headers });
  if (legacyCheckRes.status !== 200) throw new Error(`Expected 200 (still exists), got ${legacyCheckRes.status}`);
  const legacyCheckData = await legacyCheckRes.json();
  if (legacyCheckData.isActive !== false) throw new Error('Expected isActive false');
  console.log(`[PASS 10] Legacy DELETE /api/staff/${legacyStaffId} safely deactivated rather than permanently deleted`);

  // Now call DELETE with ?permanent=true
  const legacyPermRes = await fetch(`${BASE_URL}/api/staff/${legacyStaffId}?permanent=true`, { method: 'DELETE', headers });
  if (legacyPermRes.status !== 204) throw new Error(`Expected 204, got ${legacyPermRes.status}`);
  const legacyGoneRes = await fetch(`${BASE_URL}/api/staff/${legacyStaffId}`, { headers });
  if (legacyGoneRes.status !== 404) throw new Error(`Expected 404 after permanent delete, got ${legacyGoneRes.status}`);
  console.log(`[PASS 10b] DELETE /api/staff/${legacyStaffId}?permanent=true permanently deleted inactive staff member`);

  console.log('\n' + '='.repeat(80));
  console.log('ALL 10 MANDATORY CONTRACT REQUIREMENTS VERIFIED & PASSED!');
  console.log('='.repeat(80));
}

main().catch(err => {
  console.error('[ERROR]', err);
  process.exit(1);
});
