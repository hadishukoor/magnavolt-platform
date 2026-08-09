const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'frontend', 'public', 'images', 'website', 'services');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750">
  <rect width="1200" height="750" fill="#0B1528"/>
  <rect x="24" y="24" width="1152" height="702" rx="16" fill="#1E293B" stroke="#334155" stroke-width="3" stroke-dasharray="10 10"/>
  
  <!-- Industrial Machinery Frame Graphic -->
  <rect x="450" y="220" width="300" height="240" rx="12" fill="#09101F" stroke="#E09C47" stroke-width="4"/>
  <circle cx="600" cy="340" r="70" fill="none" stroke="#E09C47" stroke-width="6"/>
  <circle cx="600" cy="340" r="30" fill="none" stroke="#334155" stroke-width="4"/>
  <path d="M570 170 L630 170 L640 220 L560 220 Z" fill="#E09C47"/>
  
  <!-- Text Elements -->
  <text x="600" y="520" font-family="sans-serif" font-size="28" font-weight="800" fill="#FFFFFF" text-anchor="middle" letter-spacing="2">MAGNAVOLT TECHNICAL SERVICES</text>
  <text x="600" y="565" font-family="sans-serif" font-size="20" font-weight="700" fill="#E09C47" text-anchor="middle" letter-spacing="4">REFURBISHED MACHINES PROGRAM</text>
  <text x="600" y="605" font-family="sans-serif" font-size="16" font-weight="600" fill="#94A3B8" text-anchor="middle" letter-spacing="3">COMING SOON — FUTURE EQUIPMENT OFFERING</text>
</svg>`;

fs.writeFileSync(path.join(dir, 'refurbished-machines-showcase.svg'), svgContent);
console.log('Refurbished machines showcase SVG created at frontend/public/images/website/services/refurbished-machines-showcase.svg');
