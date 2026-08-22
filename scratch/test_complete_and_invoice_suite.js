/**
 * MAGNAVOLT — Comprehensive Integration Test Suite
 * Unify Job Completion With Final Invoice Creation
 */

const axios = require('axios');
const API_URL = 'http://localhost:5042/api';

const adminAuth = {
  username: 'admin',
  password: 'admin123'
};

const techAuth = {
  username: 'tech.ahmed',
  password: 'admin123'
};

let adminToken = '';
let techToken = '';

async function login(creds) {
  const res = await axios.post(`${API_URL}/auth/login`, creds);
  return res.data.token;
}

function authHeader(token) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

async function runSuite() {
  console.log('================================================================');
  console.log('  MAGNAVOLT TEST SUITE: COMPLETE & INVOICE ATOMIC WORKFLOW');
  console.log('================================================================\n');

  try {
    adminToken = await login(adminAuth);
    techToken = await login(techAuth);
    console.log('✓ Authentication successful for Admin and Technician.\n');
  } catch (err) {
    console.error('Failed to authenticate:', err.message);
    process.exit(1);
  }

  // -------------------------------------------------------------
  // TEST 1: Prerequisite Gates (Must start work and log diagnosis)
  // -------------------------------------------------------------
  console.log('--- TEST 1: Prerequisite Lifecycle Gates ---');
  try {
    // 1. Create a service request assigned to technician
    const srRes = await axios.post(`${API_URL}/servicerequests`, {
      businessName: 'Al Barsha Laundromat',
      contactPerson: 'Kareem Mansoor',
      phone: '+971 50 111 2233',
      locationArea: 'Al Barsha 1, Dubai',
      problemDescription: 'Dryer heating failure and lint blockage',
      priority: 2
    }, authHeader(adminToken));
    const sr = srRes.data;

    // Assign to technician (staff id 1 = Ahmed)
    await axios.patch(`${API_URL}/servicerequests/${sr.id}/assign-staff`, {
      staffMemberId: 1
    }, authHeader(adminToken));

    // Try to complete before starting work
    try {
      await axios.post(`${API_URL}/servicerequests/${sr.id}/complete-and-invoice`, {
        completionNotes: 'Direct close attempt'
      }, authHeader(techToken));
      assert(false, 'Should have rejected completion before Start Work');
    } catch (err) {
      assert(err.response?.status === 409 || err.response?.status === 400, 'Rejects completion before Start Work (409 Conflict: NotStarted)');
    }

    // Start work
    await axios.post(`${API_URL}/servicerequests/${sr.id}/start-work`, {}, authHeader(techToken));

    // Try to complete before logging diagnosis
    try {
      await axios.post(`${API_URL}/servicerequests/${sr.id}/complete-and-invoice`, {
        completionNotes: 'Direct close attempt without diagnosis'
      }, authHeader(techToken));
      assert(false, 'Should have rejected completion before Diagnosis');
    } catch (err) {
      assert(err.response?.status === 409 || err.response?.status === 400, 'Rejects completion before Diagnosis (409 Conflict: DiagnosisRequired)');
    }
  } catch (err) {
    console.error('Test 1 error:', err.response?.data || err.message);
    failed++;
  }

  // -------------------------------------------------------------
  // TEST 2: Direct Complete & Invoice (No Quotation, Parts + Labor)
  // -------------------------------------------------------------
  console.log('\n--- TEST 2: Direct Complete & Invoice with Parts + Labor (No Quotation) ---');
  try {
    // 1. Create unique part with initial stock
    const partNum = `PRT-COMP-${Date.now()}`;
    const partRes = await axios.post(`${API_URL}/parts`, {
      partNumber: partNum,
      partName: 'Commercial Dryer Heating Element 6kW',
      category: 'Heating',
      stockQuantity: 10,
      minimumStockQuantity: 2,
      defaultSellingPriceAed: 450.00,
      costPriceAed: 220.00
    }, authHeader(adminToken));
    const part = partRes.data;

    // 2. Create Service Request
    const srRes = await axios.post(`${API_URL}/servicerequests`, {
      businessName: 'Emirates Palace Laundry',
      contactPerson: 'Tariq Al Hashimi',
      phone: '+971 52 999 8877',
      locationArea: 'Downtown Dubai',
      problemDescription: 'Industrial Dryer No Heat Output',
      priority: 3
    }, authHeader(adminToken));
    const sr = srRes.data;

    await axios.patch(`${API_URL}/servicerequests/${sr.id}/assign-staff`, { staffMemberId: 1 }, authHeader(adminToken));

    // 3. Technician Starts Work
    await axios.post(`${API_URL}/servicerequests/${sr.id}/start-work`, {}, authHeader(techToken));

    // 4. Technician Logs Diagnosis & Scope
    await axios.post(`${API_URL}/servicerequests/${sr.id}/diagnosis`, {
      diagnosticFindings: 'Open circuit in secondary heating coil',
      recommendedScope: 'Replace heating element with OEM 6kW assembly and clean lint tunnel',
      estimatedLaborHours: 2.0
    }, authHeader(techToken));

    // 5. Technician Adds Part (2 units)
    await axios.post(`${API_URL}/servicerequests/${sr.id}/parts`, {
      partId: part.id,
      quantity: 2,
      unitPrice: 450.00
    }, authHeader(techToken));

    // Verify part stock was deducted to 8
    const partAfterAdd = (await axios.get(`${API_URL}/parts/${part.id}`, authHeader(adminToken))).data;
    assert(partAfterAdd.stockQuantity === 8, 'Stock correctly deducted to 8 upon adding part to job');

    // 6. Complete and Invoice
    const compRes = await axios.post(`${API_URL}/servicerequests/${sr.id}/complete-and-invoice`, {
      laborCharge: 200.00,
      discountAmount: 50.00,
      isVatApplied: true,
      vatRate: 5.0,
      paymentTerms: 'Immediate Cash',
      completionNotes: 'Replaced element, tested 60min cycle at 75C, customer accepted.',
      warrantyDuration: 90,
      warrantyUnit: 'Days'
    }, authHeader(techToken));

    const compData = compRes.data;
    assert(compData.serviceRequest.status === 'Completed' || compData.serviceRequest.status === 6, 'Service Request status is Completed');
    assert(compData.serviceRequest.closedAt !== null, 'Service Request ClosedAt timestamp is set');
    assert(compData.invoice !== null, 'Invoice object is returned');
    assert(compData.invoice.invoiceNumber.startsWith('INV-'), `Invoice generated with number ${compData.invoice.invoiceNumber}`);
    
    // Financial calculation check:
    // Labor: 200, Parts: 2 * 450 = 900 -> Subtotal: 1100, Discount: 50 -> Taxable: 1050, VAT (5%): 52.50 -> Grand Total: 1102.50
    const totalAed = compData.invoice.totalAmountAed;
    assert(Math.abs(totalAed - 1102.50) < 0.01, `Invoice Grand Total is exactly 1102.50 AED (Got: ${totalAed})`);

    // Verify stock was NOT deducted again upon invoicing (remains 8)
    const partAfterInvoice = (await axios.get(`${API_URL}/parts/${part.id}`, authHeader(adminToken))).data;
    assert(partAfterInvoice.stockQuantity === 8, 'Zero duplicate stock deduction: Part stock remains exactly 8');
  } catch (err) {
    console.error('Test 2 error:', err.response?.data || err.message);
    failed++;
  }

  // -------------------------------------------------------------
  // TEST 3: Quotation Workflow (Quotation remains pre-bill until completion)
  // -------------------------------------------------------------
  console.log('\n--- TEST 3: Quotation Flow (Quotation as Pre-Bill + Completion) ---');
  try {
    const srRes = await axios.post(`${API_URL}/servicerequests`, {
      businessName: 'Marina Beach Hotel',
      contactPerson: 'David Miller',
      phone: '+971 55 444 3322',
      locationArea: 'Dubai Marina',
      problemDescription: 'Washing machine high vibration during extraction',
      priority: 2
    }, authHeader(adminToken));
    const sr = srRes.data;
    await axios.patch(`${API_URL}/servicerequests/${sr.id}/assign-staff`, { staffMemberId: 1 }, authHeader(adminToken));

    await axios.post(`${API_URL}/servicerequests/${sr.id}/start-work`, {}, authHeader(techToken));
    await axios.post(`${API_URL}/servicerequests/${sr.id}/diagnosis`, {
      diagnosticFindings: 'Damaged shock absorbers and drum bearing wear',
      recommendedScope: 'Replace 4x commercial shock absorbers and rebalance suspension',
      estimatedLaborHours: 3.0
    }, authHeader(techToken));

    // Create Quotation for SR
    const qRes = await axios.post(`${API_URL}/quotations`, {
      serviceRequestId: sr.id,
      scopeSummary: 'Shock absorber overhaul and suspension alignment',
      paymentTerms: 'Net 30 Days',
      isVatApplied: true,
      items: [
        { itemDescription: 'Heavy Duty Suspension Damper Set', quantity: 4, unitPrice: 180.00 },
        { itemDescription: 'Precision Mechanical Alignment & Calibration', quantity: 1, unitPrice: 350.00 }
      ]
    }, authHeader(techToken));
    const quotation = qRes.data;

    // VERIFY: Creating quotation does NOT mark Service Request as Completed!
    const srAfterQuote = (await axios.get(`${API_URL}/servicerequests/${sr.id}`, authHeader(techToken))).data;
    assert(srAfterQuote.status === 'InProgress' || srAfterQuote.status === 4, 'Service Request remains InProgress after Quotation creation');

    // Now Complete and Invoice with the quotation
    const compRes = await axios.post(`${API_URL}/servicerequests/${sr.id}/complete-and-invoice`, {
      quotationId: quotation.id,
      completionNotes: 'All dampers replaced and spin cycle tested at 1000 RPM with zero vibration.'
    }, authHeader(techToken));

    const compData = compRes.data;
    assert(compData.serviceRequest.status === 'Completed' || compData.serviceRequest.status === 6, 'Service Request is Completed after Final Invoice');
    assert(compData.invoice.quotationId === quotation.id, 'Invoice is linked to the Quotation');

    // Verify quotation status transitioned to Invoiced (6)
    const qAfter = (await axios.get(`${API_URL}/quotations/${quotation.id}`, authHeader(adminToken))).data;
    assert(qAfter.status === 'Invoiced' || qAfter.status === 6, `Quotation status updated to Invoiced (Got: ${qAfter.status})`);
  } catch (err) {
    console.error('Test 3 error:', err.response?.data || err.message);
    failed++;
  }

  // -------------------------------------------------------------
  // TEST 4: Duplicate Invoice & Concurrency Protection
  // -------------------------------------------------------------
  console.log('\n--- TEST 4: Concurrency & Duplicate Invoice Protection ---');
  try {
    const srRes = await axios.post(`${API_URL}/servicerequests`, {
      businessName: 'Jumeirah Luxury Suites',
      contactPerson: 'Fatima Al Nuaimi',
      phone: '+971 50 888 7766',
      locationArea: 'Palm Jumeirah',
      problemDescription: 'Rotary iron temperature sensor defect',
      priority: 2
    }, authHeader(adminToken));
    const sr = srRes.data;
    await axios.patch(`${API_URL}/servicerequests/${sr.id}/assign-staff`, { staffMemberId: 1 }, authHeader(adminToken));
    await axios.post(`${API_URL}/servicerequests/${sr.id}/start-work`, {}, authHeader(techToken));
    await axios.post(`${API_URL}/servicerequests/${sr.id}/diagnosis`, {
      diagnosticFindings: 'PT100 sensor calibration drift',
      recommendedScope: 'Replace thermocouple sensor',
      estimatedLaborHours: 1.0
    }, authHeader(techToken));

    // Fire 2 simultaneous completion requests
    const payload = {
      laborCharge: 300.00,
      isVatApplied: true,
      completionNotes: 'Sensor replaced and calibrated to 180C.'
    };

    const [res1, res2] = await Promise.allSettled([
      axios.post(`${API_URL}/servicerequests/${sr.id}/complete-and-invoice`, payload, authHeader(techToken)),
      axios.post(`${API_URL}/servicerequests/${sr.id}/complete-and-invoice`, payload, authHeader(techToken))
    ]);

    const successes = [res1, res2].filter(r => r.status === 'fulfilled');
    const failures = [res1, res2].filter(r => r.status === 'rejected');

    assert(successes.length === 1, `Exactly 1 request succeeded under concurrency race (Successes: ${successes.length})`);
    assert(failures.length === 1, `Second concurrent request was rejected (Failures: ${failures.length})`);

    // Verify invoices in DB for this SR
    const allInvoices = (await axios.get(`${API_URL}/invoices`, authHeader(adminToken))).data;
    const srInvoices = allInvoices.filter(i => i.serviceRequestId === sr.id);
    assert(srInvoices.length === 1, `Database authoritative guarantee: Exactly 1 invoice exists for Service Request #${sr.id}`);
  } catch (err) {
    console.error('Test 4 error:', err.response?.data || err.message);
    failed++;
  }

  // -------------------------------------------------------------
  // TEST 5: Direct Completion Endpoint Bypass Prevention
  // -------------------------------------------------------------
  console.log('\n--- TEST 5: Direct Completion Endpoint Bypass Prevention ---');
  try {
    const srRes = await axios.post(`${API_URL}/servicerequests`, {
      businessName: 'Deira Commercial Cleaners',
      contactPerson: 'Salim Khan',
      phone: '+971 50 333 4455',
      locationArea: 'Deira, Dubai',
      problemDescription: 'Water valve leak',
      priority: 1
    }, authHeader(adminToken));
    const sr = srRes.data;
    await axios.patch(`${API_URL}/servicerequests/${sr.id}/assign-staff`, { staffMemberId: 1 }, authHeader(adminToken));
    await axios.post(`${API_URL}/servicerequests/${sr.id}/start-work`, {}, authHeader(techToken));

    // Try calling old finish-work endpoint
    try {
      await axios.post(`${API_URL}/servicerequests/${sr.id}/finish-work`, {
        completionNotes: 'Bypass attempt'
      }, authHeader(techToken));
      assert(false, 'Should reject finish-work endpoint without invoice');
    } catch (err) {
      assert(err.response?.status === 400, 'Direct finish-work is blocked (400 Bad Request: InvoiceRequired)');
    }

    // Try calling status patch to Completed as technician
    try {
      await axios.patch(`${API_URL}/servicerequests/${sr.id}/status`, {
        status: 6 // Completed
      }, authHeader(techToken));
      assert(false, 'Should reject PATCH status=Completed by technician');
    } catch (err) {
      assert(err.response?.status === 400, 'Direct PATCH status=Completed is blocked for technicians (400 Bad Request)');
    }
  } catch (err) {
    console.error('Test 5 error:', err.response?.data || err.message);
    failed++;
  }

  // -------------------------------------------------------------
  // TEST 6: Immediate Field Payment Settlement Flow
  // -------------------------------------------------------------
  console.log('\n--- TEST 6: Immediate Field Payment Settlement ---');
  try {
    const srRes = await axios.post(`${API_URL}/servicerequests`, {
      businessName: 'Sharjah Bakery & Cafe',
      contactPerson: 'Omar Zaid',
      phone: '+971 56 123 9876',
      locationArea: 'Al Qasimia, Sharjah',
      problemDescription: 'Dosing pump calibration',
      priority: 2
    }, authHeader(adminToken));
    const sr = srRes.data;
    await axios.patch(`${API_URL}/servicerequests/${sr.id}/assign-staff`, { staffMemberId: 1 }, authHeader(adminToken));
    await axios.post(`${API_URL}/servicerequests/${sr.id}/start-work`, {}, authHeader(techToken));
    await axios.post(`${API_URL}/servicerequests/${sr.id}/diagnosis`, {
      diagnosticFindings: 'Chemical intake tube clogged',
      recommendedScope: 'Flush tube and recalibrate per cycle ml dosage',
      estimatedLaborHours: 1.0
    }, authHeader(techToken));

    const compRes = await axios.post(`${API_URL}/servicerequests/${sr.id}/complete-and-invoice`, {
      laborCharge: 350.00,
      isVatApplied: true,
      paymentTerms: 'Immediate Cash',
      immediatePayment: {
        amount: 367.50, // 350 + 5% VAT = 367.50
        paymentMethod: 'Cash',
        paymentReference: 'RCPT-CASH-9988',
        notes: 'Cash received on site by Ahmed'
      },
      completionNotes: 'Chemical pump flushed and calibrated to 45ml/cycle.'
    }, authHeader(techToken));

    const invoice = compRes.data.invoice;
    assert(invoice.status === 'Paid' || invoice.status === 3, 'Invoice status is Paid upon immediate field settlement');
    assert(invoice.amountPaidAed === 367.50, `Amount paid is 367.50 AED (Got: ${invoice.amountPaidAed})`);
    assert(invoice.balanceDueAed === 0.00, `Balance due is 0.00 AED (Got: ${invoice.balanceDueAed})`);
    assert(invoice.payments && invoice.payments.length === 1, 'Payment record was created on invoice');
  } catch (err) {
    console.error('Test 6 error:', err.response?.data || err.message);
    failed++;
  }

  console.log('\n================================================================');
  console.log(`  COMPLETE & INVOICE SUITE RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runSuite();
