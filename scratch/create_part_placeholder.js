const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'frontend', 'public', 'images', 'website', 'parts');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="#0B1528"/>
  <rect x="20" y="20" width="760" height="560" rx="12" fill="#1E293B" stroke="#334155" stroke-width="2" stroke-dasharray="8 8"/>
  <path d="M350 230 L450 230 L480 310 L320 310 Z" fill="none" stroke="#E09C47" stroke-width="4"/>
  <circle cx="400" cy="270" r="24" fill="none" stroke="#E09C47" stroke-width="4"/>
  <text x="400" y="370" font-family="sans-serif" font-size="22" font-weight="800" fill="#FFFFFF" text-anchor="middle" letter-spacing="2">MAGNAVOLT TECHNICAL SPARE PART</text>
  <text x="400" y="405" font-family="sans-serif" font-size="14" font-weight="700" fill="#E09C47" text-anchor="middle" letter-spacing="3">PRODUCT IMAGE COMING SOON</text>
  <text x="400" y="440" font-family="sans-serif" font-size="12" fill="#94A3B8" text-anchor="middle">OFFICIAL SPARE PARTS CATALOG</text>
</svg>`;

fs.writeFileSync(path.join(dir, 'generic-technical-part.svg'), svgContent);
console.log('Technical placeholder SVG created at frontend/public/images/website/parts/generic-technical-part.svg');
