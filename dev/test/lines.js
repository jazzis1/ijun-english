const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file:///home/user/ijun-english/index.html'); await p.waitForTimeout(500);
  const L = await p.evaluate(() => window.ALL_LINES());
  require('fs').writeFileSync('/home/user/ijun-english/lines.json', JSON.stringify(L, null, 1)); console.log(L.length); await b.close(); })();
