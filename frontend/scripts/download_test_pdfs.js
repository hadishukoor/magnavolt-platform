import fs from 'fs';
import path from 'path';

async function testPdfs() {
  const loginRes = await fetch('http://localhost:5042/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });
  const loginData = await loginRes.json();
  const token = loginData.token;

  const testCases = [
    { type: 'quotation', id: 1, name: 'QT-2026-0001_Admin_Assigned_Ahmed' },
    { type: 'quotation', id: 25, name: 'QT-2026-0025_Admin_Unassigned' },
    { type: 'quotation', id: 28, name: 'CQ-2026-0017_Commercial_Admin' },
    { type: 'invoice', id: 1, name: 'INV-2026-0001_Admin_Invoice' },
    { type: 'invoice', id: 4, name: 'INV-2026-0004_Ahmed_QuickFix' },
  ];

  const outputDir = path.resolve('/Users/hadishukoor/.gemini/antigravity-ide/brain/04043f8f-248b-45da-87b6-20d2ec5acee2/scratch');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  for (const tc of testCases) {
    const url = `http://localhost:5042/api/${tc.type}s/${tc.id}/pdf`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) {
      console.error(`Failed to download ${tc.name}: HTTP ${res.status}`);
      continue;
    }
    const buffer = Buffer.from(await res.arrayBuffer());
    const filePath = path.join(outputDir, `${tc.name}.pdf`);
    fs.writeFileSync(filePath, buffer);
    console.log(`Saved ${tc.name}.pdf (${buffer.length} bytes)`);
  }
}

testPdfs().catch(console.error);
