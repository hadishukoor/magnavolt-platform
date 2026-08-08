const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function checkNewAssetsBBox() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  const files = [
    'assets/logo/primary/primary.svg',
    'assets/logo/primary/primaryStacked.svg',
    'assets/logo/primary/reverse.svg',
    'assets/logo/primary/reverseStacked.svg',
    'assets/logo/icon/icon.svg',
    'assets/logo/icon/reverseIcon.svg',
    'assets/logo/stacked/newPrimaryStacked.svg',
    'assets/logo/stacked/newStackedReverse.svg',
  ];

  for (const relPath of files) {
    const fullPath = path.resolve(__dirname, '..', relPath);
    if (!fs.existsSync(fullPath)) {
      console.log(`File missing: ${relPath}`);
      continue;
    }

    const rawSvg = fs.readFileSync(fullPath, 'utf8');

    await page.setContent(`<!DOCTYPE html><html><body style="margin:0;padding:0;"><div id="container" style="display:inline-block;">${rawSvg}</div></body></html>`);

    const info = await page.evaluate(() => {
      const svg = document.querySelector('svg');
      const g = document.querySelector('g#layer1') || svg;

      const vb = svg.getAttribute('viewBox');
      const w = svg.getAttribute('width');
      const h = svg.getAttribute('height');

      const paths = Array.from(document.querySelectorAll('path'));
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

      paths.forEach(p => {
        try {
          const pRect = p.getBoundingClientRect();
          if (pRect.width > 0 && pRect.height > 0) {
            const pt1 = svg.createSVGPoint();
            pt1.x = pRect.left;
            pt1.y = pRect.top;
            const pt2 = svg.createSVGPoint();
            pt2.x = pRect.right;
            pt2.y = pRect.bottom;

            const ctm = svg.getScreenCTM().inverse();
            const svgPt1 = pt1.matrixTransform(ctm);
            const svgPt2 = pt2.matrixTransform(ctm);

            minX = Math.min(minX, svgPt1.x, svgPt2.x);
            minY = Math.min(minY, svgPt1.y, svgPt2.y);
            maxX = Math.max(maxX, svgPt1.x, svgPt2.x);
            maxY = Math.max(maxY, svgPt1.y, svgPt2.y);
          }
        } catch (e) {}
      });

      return {
        viewBox: vb,
        width: w,
        height: h,
        pathBox: {
          x: minX.toFixed(2),
          y: minY.toFixed(2),
          w: (maxX - minX).toFixed(2),
          h: (maxY - minY).toFixed(2),
        }
      };
    });

    console.log(`Asset Check for ${relPath}:`);
    console.log(`  Current viewBox: "${info.viewBox}"`);
    console.log(`  Path Box: x=${info.pathBox.x}, y=${info.pathBox.y}, w=${info.pathBox.w}, h=${info.pathBox.h}`);
  }

  await browser.close();
}

checkNewAssetsBBox().catch(console.error);
