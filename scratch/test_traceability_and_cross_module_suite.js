const API_BASE = 'http://localhost:5042/api';

let passCount = 0;
let failCount = 0;

function assert(condition, message, details = '') {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passCount++;
  } else {
    console.error(`  ✗ FAIL: ${message} ${details ? `(${details})` : ''}`);
    failCount++;
  }
}

async function login(username, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Login failed for ${username}: ${err}`);
  }
  const data = await res.json();
  return data.token;
}

async function runSuite() {
  console.log('========================================================================');
  console.log('🔗 MAGNAVOLT — Traceability, Cross-Module & Authoritative Completion Suite');
  console.log('========================================================================\n');

  try {
    // 1. Authenticate
    console.log('--- Step 1: Authentication & Role Verification ---');
    const adminToken = await login('admin', 'admin123');
    const techToken = await login('tech.ahmed', 'admin123');
    assert(Boolean(adminToken) && Boolean(techToken), 'Admin and Technician authenticated successfully');

    const techHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${techToken}`
    };
    const adminHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    };

    // 2. Create Service Ticket
    console.log('\n--- Step 2: Create Normal Service Ticket ---');
    const createSrRes = await fetch(`${API_BASE}/servicerequests`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        businessName: 'Al Barsha Hospitality Group',
        contactPerson: 'Rashid Al-Nuaimi',
        phone: '+971509876543',
        locationArea: 'Al Barsha 1, Street 14, Villa 88, Dubai',
        landmarkNotes: 'Next to Grand Mall',
        problemDescription: 'Industrial rotary ironer thermal heating coil failure and drive belt slipping',
        equipmentType: 'Rotary Ironer',
        equipmentModel: 'Electrolux IC44832',
        equipmentSerialNumber: 'ELX-ROT-98231',
        priority: 2,
        serviceType: 2,
      })
    });

    assert(createSrRes.ok, 'Service ticket created (HTTP 200/201)');
    const sr = await createSrRes.json();
    const srId = sr.id;
    const srRef = sr.referenceCode;
    console.log(`    -> Created SR: ${srRef} (ID: ${srId})`);
    assert(srRef && srRef.startsWith('SR-'), `SR Reference format matches SR-YYYY-XXXX (${srRef})`);

    // Assign to Ahmed (staff member id 1)
    await fetch(`${API_BASE}/servicerequests/${srId}/assign-staff`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ staffMemberId: 1 })
    });

    // 3. Start Work & Record Diagnosis + Scope
    console.log('\n--- Step 3: Start Work, Record Diagnostics & Scope ---');
    const startRes = await fetch(`${API_BASE}/servicerequests/${srId}/start-work`, {
      method: 'POST',
      headers: techHeaders
    });
    assert(startRes.ok, 'Field work started successfully');

    const diagRes = await fetch(`${API_BASE}/servicerequests/${srId}/diagnosis`, {
      method: 'POST',
      headers: techHeaders,
      body: JSON.stringify({
        diagnosticFindings: 'Thermal heating element open-circuit. Drive belt tensioner pulley bearing seized.',
        recommendedScope: 'Replace OEM thermal heating assembly and high-durability drive belt tensioner.',
        estimatedLaborHours: 3.5,
      })
    });
    assert(diagRes.ok, 'Diagnosis and recommended scope recorded');

    // 4. Create Commercial Quotation Proposal (Pre-Bill)
    console.log('\n--- Step 4: Create Commercial Quotation Proposal (Pre-Bill) ---');
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 30);

    const quoteRes = await fetch(`${API_BASE}/quotations`, {
      method: 'POST',
      headers: techHeaders,
      body: JSON.stringify({
        serviceRequestId: srId,
        validUntil: validUntil.toISOString(),
        isVatApplied: true,
        vatRate: 5.0,
        discountAmountAed: 50.0,
        notes: 'Standard 30 days commercial validity with warranty on parts.',
        items: [
          {
            itemDescription: 'OEM Thermal Heating Element 6kW',
            quantity: 1,
            unitPriceAed: 450.0,
            itemType: 'Part',
          },
          {
            itemDescription: 'Drive Belt Tensioner Pulley Assembly',
            quantity: 1,
            unitPriceAed: 180.0,
            itemType: 'Part',
          },
          {
            itemDescription: 'Field Technician Labor & Calibration (3.5 Hrs)',
            chargeAmountAed: 280.0,
            itemType: 'Labor',
          },
        ],
      })
    });

    assert(quoteRes.ok, 'Quotation created successfully');
    const quote = await quoteRes.json();
    const quoteId = quote.id;
    const quoteNumber = quote.quotationNumber;
    console.log(`    -> Created Quotation: ${quoteNumber} (ID: ${quoteId})`);
    assert(quoteNumber && quoteNumber.startsWith('QT-'), `Quotation Number format matches QT-YYYY-XXXX (${quoteNumber})`);
    assert(quote.serviceRequestId === srId, 'Quotation contains linked ServiceRequestId');
    assert(quote.serviceRequestReference === srRef, `Quotation displays linked ServiceRequestReference ${srRef}`);

    // Verify Financial separation: Subtotal = 450 + 180 + 280 = 910, Discount = 50 -> Taxable = 860, VAT(5%) = 43 -> GrandTotal = 903
    console.log(`    -> Quotation Total: ${quote.totalAmountAed} AED (Gross: ${quote.subtotalAed}, VAT: ${quote.vatAmountAed})`);
    assert(quote.subtotalAed === 910, `Quotation Gross Subtotal is 910 AED (${quote.subtotalAed})`);
    assert(quote.discountAmountAed === 50, `Quotation Discount is 50 AED (${quote.discountAmountAed})`);
    assert(quote.vatAmountAed === 43, `Quotation 5% VAT is 43 AED (${quote.vatAmountAed})`);
    assert(quote.totalAmountAed === 903, `Quotation Grand Total is 903 AED (${quote.totalAmountAed})`);

    // Verify Job is STILL In Progress (Quotation is NOT final invoice)
    const srCheck1Res = await fetch(`${API_BASE}/servicerequests/${srId}`, { headers: techHeaders });
    const srCheck1 = await srCheck1Res.json();
    assert(srCheck1.status !== 'Completed' && srCheck1.status !== 6, `Service ticket is NOT completed by quotation creation alone (Status: ${srCheck1.status})`);
    assert(!srCheck1.closedAt, 'Service ticket ClosedAt is null');

    // 5. Quotation Workspace Direct Invoicing (Authoritative Transition)
    console.log('\n--- Step 5: Complete & Final Invoice from Quotation Workspace ---');
    const completeAndInvoiceRes = await fetch(`${API_BASE}/servicerequests/${srId}/complete-and-invoice`, {
      method: 'POST',
      headers: techHeaders,
      body: JSON.stringify({
        quotationId: quoteId,
        laborCharge: 280.0,
        discountAmount: 50.0,
        isVatApplied: true,
        vatRate: 5.0,
        paymentTerms: 'Immediate Cash',
        completionNotes: 'Completed thermal heating coil overhaul and drive belt calibration. Full operating cycle verified.',
        warrantyDuration: 90,
        warrantyUnit: 'Days',
        warrantyDescription: '90-Day commercial warranty on heating element and pulley',
        immediatePayment: {
          amount: 400.0, // Partial payment on site
          paymentMethod: 'Card',
          paymentReference: 'POS-TX-99482',
          notes: 'Partial settlement collected on-site via card terminal.',
        },
      })
    });

    assert(completeAndInvoiceRes.ok, 'Complete and Invoice succeeded (HTTP 200)');
    const completion = await completeAndInvoiceRes.json();
    const inv = completion.invoice;
    const invId = inv.id;
    const invNumber = inv.invoiceNumber;
    console.log(`    -> Created Final Invoice: ${invNumber} (ID: ${invId})`);

    assert(invNumber && invNumber.startsWith('INV-'), `Invoice Number format matches INV-YYYY-XXXX (${invNumber})`);
    assert(inv.serviceRequestId === srId, 'Invoice has ServiceRequestId foreign key');
    assert(inv.serviceRequestReference === srRef, `Invoice has ServiceRequestReference ${srRef}`);
    assert(inv.quotationId === quoteId, 'Invoice has QuotationId foreign key');
    assert(inv.quotationNumber === quoteNumber, `Invoice has QuotationNumber ${quoteNumber}`);

    // Verify Settlement bounds
    console.log(`    -> Invoice Total: ${inv.totalAmountAed} AED, Amount Paid: ${inv.amountPaidAed} AED, Balance Due: ${inv.balanceDueAed} AED`);
    assert(inv.totalAmountAed === 903, `Invoice Grand Total matches 903 AED (${inv.totalAmountAed})`);
    assert(inv.amountPaidAed === 400, `Invoice Amount Paid is 400 AED (${inv.amountPaidAed})`);
    assert(inv.balanceDueAed === 503, `Invoice Balance Due is 503 AED (${inv.balanceDueAed})`);
    assert(inv.status === 'PartiallyPaid' || inv.status === 2, `Invoice status is PartiallyPaid (${inv.status})`);

    // Verify Job is now Atomically Completed
    const srCheck2Res = await fetch(`${API_BASE}/servicerequests/${srId}`, { headers: techHeaders });
    const srCheck2 = await srCheck2Res.json();
    assert(srCheck2.status === 'Completed' || srCheck2.status === 6, `Service ticket status is Completed (Status: ${srCheck2.status})`);
    assert(srCheck2.closedAt !== null, `Service ticket ClosedAt is timestamped (${srCheck2.closedAt})`);

    // Verify Quotation is marked Invoiced
    const quoteCheckRes = await fetch(`${API_BASE}/quotations/${quoteId}`, { headers: techHeaders });
    const quoteCheck = await quoteCheckRes.json();
    assert(quoteCheck.status === 'Invoiced' || quoteCheck.status === 6, `Quotation status is Invoiced (${quoteCheck.status})`);

    // 6. Concurrency Protection: Re-attempting completion on completed job
    console.log('\n--- Step 6: Concurrency & Duplicate Completion Protection ---');
    const duplicateRes = await fetch(`${API_BASE}/servicerequests/${srId}/complete-and-invoice`, {
      method: 'POST',
      headers: techHeaders,
      body: JSON.stringify({
        laborCharge: 100,
        completionNotes: 'Duplicate completion attempt',
      })
    });

    assert(duplicateRes.status === 400 || duplicateRes.status === 409, `Duplicate completion rejected with HTTP 400/409 (${duplicateRes.status})`);
    const dupErr = await duplicateRes.json().catch(() => ({}));
    console.log(`    -> Error returned: ${JSON.stringify(dupErr.error || dupErr.message || dupErr)}`);

    // 7. Direct Job Invoicing Flow (Without Quotation)
    console.log('\n--- Step 7: Direct Service Job Completion Flow (No Pre-Bill) ---');
    const srDirectRes = await fetch(`${API_BASE}/servicerequests`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        businessName: 'Marina Waves Bakery LLC',
        contactPerson: 'Farhan Zaidi',
        phone: '+971501122334',
        locationArea: 'Dubai Marina, Marina Promenade, Shop 4',
        problemDescription: 'Convection oven motor thermal cutout trip',
        equipmentType: 'Convection Oven',
        equipmentModel: 'Unox Bakertop',
        priority: 1,
        serviceType: 2,
      })
    });
    const directSr = await srDirectRes.json();
    const directSrId = directSr.id;
    const directSrRef = directSr.referenceCode;

    await fetch(`${API_BASE}/servicerequests/${directSrId}/assign-staff`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ staffMemberId: 1 })
    });

    await fetch(`${API_BASE}/servicerequests/${directSrId}/start-work`, { method: 'POST', headers: techHeaders });
    await fetch(`${API_BASE}/servicerequests/${directSrId}/diagnosis`, {
      method: 'POST',
      headers: techHeaders,
      body: JSON.stringify({
        diagnosticFindings: 'Blower fan motor thermal protection triggered due to dust blockage.',
        recommendedScope: 'Clean cooling fins, replace motor thermal sensor and test air throughput.',
        estimatedLaborHours: 1.5,
      })
    });

    const directCompleteRes = await fetch(`${API_BASE}/servicerequests/${directSrId}/complete-and-invoice`, {
      method: 'POST',
      headers: techHeaders,
      body: JSON.stringify({
        laborCharge: 350.0,
        discountAmount: 0.0,
        isVatApplied: true,
        vatRate: 5.0,
        paymentTerms: 'Immediate Cash',
        completionNotes: 'Cleaned airflow channel and replaced thermal sensor.',
        immediatePayment: {
          amount: 367.5, // 350 + 5% VAT (17.5) = 367.5
          paymentMethod: 'Cash',
          paymentReference: 'CASH-REC-01',
        },
      })
    });

    assert(directCompleteRes.ok, 'Direct Complete and Invoice succeeded');
    const directCompletion = await directCompleteRes.json();
    const directInv = directCompletion.invoice;
    assert(directInv.quotationId === null || directInv.quotationId === undefined, 'Direct invoice has NULL quotationId');
    assert(directInv.quotationNumber === null || directInv.quotationNumber === undefined, 'Direct invoice has NULL quotationNumber');
    assert(directInv.serviceRequestId === directSrId, `Direct invoice linked to SR ${directSrRef}`);
    assert(directInv.totalAmountAed === 367.5, `Direct invoice total is 367.5 AED (${directInv.totalAmountAed})`);
    assert(directInv.balanceDueAed === 0, 'Direct invoice is fully paid');
    assert(directInv.status === 'Paid' || directInv.status === 3, 'Direct invoice status is Paid');

    // 8. Financial Truth & Dashboard Revenue Check
    console.log('\n--- Step 8: Financial Source of Truth Verification ---');
    const dashRes = await fetch(`${API_BASE}/dashboard/summary`, { headers: adminHeaders });
    assert(dashRes.ok, 'Dashboard summary fetched successfully');
    const dash = await dashRes.json();
    console.log(`    -> Total Revenue from Invoices: ${dash.totalRevenueAed || dash.revenueAed || dash.totalRevenue} AED`);
    console.log(`    -> Total Invoices Issued: ${dash.totalInvoices || dash.invoicesCount || 0}`);

    console.log('\n========================================================================');
    console.log(`🎯 INTEGRATION SUITE RESULTS: ${passCount} Passed, ${failCount} Failed`);
    console.log('========================================================================\n');

    if (failCount > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  }
}

runSuite();
