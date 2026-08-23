const API_BASE = 'http://localhost:5042/api';

async function login(username, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  return res.json();
}

async function audit() {
  const auth = await login('admin', 'admin123');
  const res = await fetch(`${API_BASE}/servicerequests`, {
    headers: { 'Authorization': `Bearer ${auth.token}` }
  });
  const data = await res.json();
  console.log(`Total Service Requests in DB: ${data.length}`);
  
  const statusCounts = {};
  data.forEach(sr => {
    statusCounts[sr.status] = (statusCounts[sr.status] || 0) + 1;
  });
  console.log('Status counts in DB (from API):', statusCounts);

  console.log('\nSample Service Requests:');
  data.slice(-10).forEach(sr => {
    console.log(`ID: ${sr.id} | Ref: ${sr.referenceCode} | Status: ${sr.status} | ClosedAt: ${sr.closedAt} | Diag: ${Boolean(sr.diagnosticFindings)} | Tech: ${sr.assignedStaffName}`);
  });

  // Specifically inspect SR-2026-0065 and SR-2026-0094 if they exist
  const target65 = data.find(s => s.referenceCode === 'SR-2026-0065');
  const target94 = data.find(s => s.referenceCode === 'SR-2026-0094');
  console.log('\nTarget 65:', target65 ? { id: target65.id, ref: target65.referenceCode, status: target65.status, closedAt: target65.closedAt } : 'Not found');
  console.log('Target 94:', target94 ? { id: target94.id, ref: target94.referenceCode, status: target94.status, closedAt: target94.closedAt } : 'Not found');
}

audit().catch(console.error);
