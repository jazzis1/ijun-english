const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1280,height:800}}); const errs=[]; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8769/'); await p.waitForTimeout(1500);
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('ijun-english-v1')||'null'); });
  await p.evaluate(() => window.__t && window.__t.showParent ? window.__t.showParent() : null);
  const has = await p.$('#vChk'); if (!has) { console.log('no parent via hook; keys', await p.evaluate(()=>Object.keys(window.__t||{}).join(','))); }
  else { await p.click('#vChk'); await p.waitForTimeout(8000); console.log(await p.textContent('#vRes')); await p.screenshot({path:'parent.png'}); }
  console.log('errors', errs); await b.close(); })();
