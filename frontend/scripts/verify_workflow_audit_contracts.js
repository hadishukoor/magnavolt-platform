async function runVerification() {
  console.log('=== MAGNAVOLT WORKFLOW & DOCUMENT CREATOR VERIFICATION ===\n');

  // 1. Authenticate as Admin
  const loginRes = await fetch('http://localhost:5042/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });
  if (!loginRes.ok) throw new Error('Admin login failed');
  const loginData = await loginRes.json();
  const token = loginData.token;
  console.log('✓ Admin authenticated successfully.');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failed++;
    }
  }

  // 2. Test Case 1: Service Quotation QT-2026-0001 (Admin Creator + Ahmed Rahman Assigned Tech)
  console.log('\n--- Case 1: QT-2026-0001 (Admin Creator + Ahmed Rahman Assigned Tech) ---');
  const q1Res = await fetch('http://localhost:5042/api/quotations/1', {
    headers: { Authorization: `Bearer ${token}` }
  });
  const q1 = await q1Res.json();
  assert(q1.createdByName === 'admin', `Created By is 'admin' (actual: '${q1.createdByName}')`);
  assert(q1.preparedByStaffRole === 'Administrator', `Prepared By Role is 'Administrator' (actual: '${q1.preparedByStaffRole}')`);
  assert(q1.leadEngineerName === 'Ahmed Rahman', `Assigned Specialist is 'Ahmed Rahman' (actual: '${q1.leadEngineerName}')`);
  assert(q1.preparedByStaffRole !== 'Field Specialist', `Zero fabricated 'Field Specialist' role`);

  // 3. Test Case 2: Service Quotation QT-2026-0025 (Admin Creator + Unassigned Ticket)
  console.log('\n--- Case 2: QT-2026-0025 (Admin Creator + Unassigned Ticket) ---');
  const q25Res = await fetch('http://localhost:5042/api/quotations/25', {
    headers: { Authorization: `Bearer ${token}` }
  });
  const q25 = await q25Res.json();
  assert(q25.createdByName === 'admin', `Created By is 'admin' (actual: '${q25.createdByName}')`);
  assert(q25.preparedByStaffRole === 'Administrator', `Prepared By Role is 'Administrator' (actual: '${q25.preparedByStaffRole}')`);
  assert(q25.leadEngineerName === 'Unassigned', `Assigned Specialist is 'Unassigned' (actual: '${q25.leadEngineerName}')`);
  assert(q25.preparedByStaffRole !== 'Field Specialist', `Zero fabricated 'Field Specialist' role`);

  // 4. Test Case 3: Commercial Quotation CQ-2026-0017 (Standalone Commercial Proposal)
  console.log('\n--- Case 3: CQ-2026-0017 (Al Sarab Commercial Proposal) ---');
  const cqRes = await fetch('http://localhost:5042/api/quotations/28', {
    headers: { Authorization: `Bearer ${token}` }
  });
  const cq = await cqRes.json();
  assert(cq.quotationType === 2, `Quotation Type is Commercial (2)`);
  assert(cq.createdByName === 'admin', `Created By is 'admin' (actual: '${cq.createdByName}')`);
  assert(cq.preparedByStaffRole === 'Administrator', `Prepared By Role is 'Administrator' (actual: '${cq.preparedByStaffRole}')`);
  assert(!cq.leadEngineerName || cq.leadEngineerName === '', `Zero assigned specialist on standalone commercial proposal`);
  assert(cq.preparedByStaffRole !== 'Commercial Specialist', `Zero fabricated 'Commercial Specialist' role`);

  // 5. Test Case 4: Invoice INV-2026-0001 (Admin Creator)
  console.log('\n--- Case 4: INV-2026-0001 (Admin Created Invoice) ---');
  const inv1Res = await fetch('http://localhost:5042/api/invoices/1', {
    headers: { Authorization: `Bearer ${token}` }
  });
  const inv1 = await inv1Res.json();
  assert(inv1.createdByName === 'admin', `Created By is 'admin' (actual: '${inv1.createdByName}')`);
  assert(inv1.preparedByStaffRole === 'Administrator', `Prepared By Role is 'Administrator' (actual: '${inv1.preparedByStaffRole}')`);
  assert(inv1.preparedByStaffRole !== 'Billing Specialist', `Zero fabricated 'Billing Specialist' role`);

  // 6. Test Case 5: Invoice INV-2026-0004 (Ahmed Rahman QuickFix Emergency Invoice)
  console.log('\n--- Case 5: INV-2026-0004 (Technician QuickFix Invoice) ---');
  const inv4Res = await fetch('http://localhost:5042/api/invoices/4', {
    headers: { Authorization: `Bearer ${token}` }
  });
  const inv4 = await inv4Res.json();
  assert(inv4.preparedByStaffName === 'Ahmed Rahman', `Prepared By Staff Name is 'Ahmed Rahman' (actual: '${inv4.preparedByStaffName}')`);
  assert(inv4.preparedByStaffRole === 'Senior Technician — Steam Systems', `Prepared By Role is authentic expertise 'Senior Technician — Steam Systems' (actual: '${inv4.preparedByStaffRole}')`);
  assert(inv4.preparedByStaffRole !== 'Billing Specialist', `Zero fabricated 'Billing Specialist' role`);

  // 7. Test PDF Endpoints Generation
  console.log('\n--- PDF Binary Generation Tests ---');
  const pdfEndpoints = [
    { name: 'Quotation 1 PDF', url: 'http://localhost:5042/api/quotations/1/pdf' },
    { name: 'Quotation 25 PDF', url: 'http://localhost:5042/api/quotations/25/pdf' },
    { name: 'Quotation 28 PDF', url: 'http://localhost:5042/api/quotations/28/pdf' },
    { name: 'Invoice 1 PDF', url: 'http://localhost:5042/api/invoices/1/pdf' },
    { name: 'Invoice 4 PDF', url: 'http://localhost:5042/api/invoices/4/pdf' },
  ];

  for (const ep of pdfEndpoints) {
    const res = await fetch(ep.url, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const bytes = Buffer.from(await res.arrayBuffer());
    assert(res.status === 200 && bytes.length > 50000, `${ep.name} rendered valid PDF binary (${bytes.length} bytes, HTTP ${res.status})`);
  }

  console.log(`\n========================================`);
  console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log(`========================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runVerification().catch((err) => {
  console.error(err);
  process.exit(1);
});
