async function inspect() {
  const loginRes = await fetch('http://localhost:5042/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });
  const loginData = await loginRes.json();
  console.log('Login success:', loginData.username, '| Role:', loginData.role, '| StaffMemberId:', loginData.staffMemberId);
  const token = loginData.token;

  const staffRes = await fetch('http://localhost:5042/api/staff', {
    headers: { Authorization: `Bearer ${token}` }
  });
  const staff = await staffRes.json();
  console.log(`\nFound ${staff.length} staff members:`);
  for (const s of staff) {
    console.log(`- ID: ${s.id} | Name: ${s.staffName} | Expertise: ${s.expertise} | Phone: ${s.phoneNumber} | UserId: ${s.userId}`);
  }

  const quotesRes = await fetch('http://localhost:5042/api/quotations', {
    headers: { Authorization: `Bearer ${token}` }
  });
  const quotes = await quotesRes.json();
  console.log(`\nFound ${quotes.length} quotations:`);
  for (const q of quotes) {
    console.log(`- ID: ${q.id} | No: ${q.quotationNumber} | Type: ${q.quotationType} | SR: ${q.serviceRequestId} | TechSnap: ${q.leadEngineerName} | CreatedBy: ${q.createdByName} | PrepStaff: ${q.preparedByStaffName} (Role: ${q.preparedByStaffRole})`);
  }

  const invoicesRes = await fetch('http://localhost:5042/api/invoices', {
    headers: { Authorization: `Bearer ${token}` }
  });
  const invoices = await invoicesRes.json();
  console.log(`\nFound ${invoices.length} invoices:`);
  for (const inv of invoices) {
    console.log(`- ID: ${inv.id} | No: ${inv.invoiceNumber} | QuotationId: ${inv.quotationId} | SR: ${inv.serviceRequestId} | CreatedBy: ${inv.createdByName} | PrepStaff: ${inv.preparedByStaffName} (Role: ${inv.preparedByStaffRole})`);
  }
}

inspect().catch(console.error);
