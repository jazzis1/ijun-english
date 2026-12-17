const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const dev of ['tab', 'phone']) {
  const ctx = await b.newContext(dev === 'tab' ? {viewport: {width: 1280, height: 800}, serviceWorkers: 'block'} : {...devices['iPhone 13'], deviceScaleFactor: 1, serviceWorkers: 'block'});
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8769/'); await p.waitForTimeout(600);
  await p.evaluate(() => { const t = window.__t, S = t.S(); S.level = 3; t.arena(t.REG().find(r => r.id === 'town')); });
  await p.waitForTimeout(7000);
  let hits = 0, wrong = 0;
  for (let k = 0; k < 10; k++) {
    const pos = await p.evaluate(w => { const m = (document.getElementById('talkText') || {}).textContent.match(/Can I have the (\w+)/); if (!m) return null;
      const ws = [...document.querySelectorAll('.ware')]; const x = window.__t.CH.flatMap(c => c.items).find(i => i.en === m[1] && !i.c);
      const el = ws.find(e => x && (x.c ? e.innerHTML.includes(x.c) : e.textContent.includes(x.pic.split('\n')[0]))); const bad = ws.find(e => e !== el && e.style.visibility !== 'hidden');
      const tgt = w ? bad : el; if (!tgt) return null; const r = tgt.getBoundingClientRect(), c = document.getElementById('cust').getBoundingClientRect();
      return {x: r.left + r.width / 2, y: r.top + r.height / 2, cx: c.left + c.width / 2, cy: c.top + c.height / 2}; }, k === 2);
    console.log(k, JSON.stringify(pos), await p.evaluate(() => (document.getElementById('talkText')||{}).textContent)); if (!pos) { await p.waitForTimeout(600); continue; }
    await p.waitForTimeout(700); await p.mouse.move(pos.x, pos.y); await p.mouse.down();
    for (let i = 1; i <= 8; i++) { await p.mouse.move(pos.x + (pos.cx - pos.x) * i / 8, pos.y + (pos.cy - pos.y) * i / 8); await p.waitForTimeout(16); }
    if (k === 4) await p.screenshot({path: dev + '-shop-drag.png'});
    await p.mouse.up(); await p.waitForTimeout(k === 2 ? 900 : 2200);
  }
  await p.screenshot({path: dev + '-shop.png'});
  console.log(dev, await p.$eval('#hScore', e => e.textContent).catch(() => 'n/a'), await p.$eval('#hCombo', e => e.textContent).catch(() => ''), 'errors', errs);
  await ctx.close(); }
  await b.close(); })();
