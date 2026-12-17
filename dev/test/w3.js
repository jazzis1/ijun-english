const { chromium, devices } = require('playwright');
const OUT = '/tmp/claude-0/s/262832579056/scratchpad/';
(async () => { const b = await chromium.launch();
  const [name, opt] = process.argv[2] === 'phone' ? ['phone', devices['iPhone 13']] : ['tab', {viewport: {width: 1280, height: 800}, hasTouch: true}];
  for (const rid of ['sea', 'safari', 'forest']) {
    const ctx = await b.newContext({...opt, deviceScaleFactor: 1, serviceWorkers: 'block'}); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => localStorage.setItem('ijun-english-v1', JSON.stringify({v:1, level:3, ch:{}, mons:{}, help:{}, log:[], at:Date.now(), seenWorld:1})));
    await p.goto('http://localhost:8769/'); await p.waitForTimeout(600);
    await p.evaluate(id => { const t = window.__t; t.arena(t.REG().find(r => r.id === id)); }, rid);
    // 자동 플레이어: 선생님 말(#talkText)에서 목표 단어를 읽고 맞는 그림을 고른다
    await p.evaluate(() => {
      const t = window.__t, items = t.CH.flatMap(c => c.items);
      const tgt = () => { const m = (document.getElementById('talkText') || {}).textContent || ''; const k = m.match(/(?:Catch|Hit) (?:the |number )?(\w+)/); return k && items.find(x => x.en === k[1]); };
      const has = (el, x) => x && (x.c ? el.innerHTML.includes(x.c) : el.textContent.includes(x.pic.split('\n')[0]));
      window.__auto = setInterval(() => {
        const gm = document.getElementById('gm'); if (!gm) return; const x = tgt(); if (!x) return;
        const R = gm.getBoundingClientRect();
        if (gm.classList.contains('gm-fish')) { const s = [...gm.querySelectorAll('.swim')].find(e => has(e, x) && !e.classList.contains('flee')); if (s && !gm.dataset.cast) s.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); }
        if (gm.classList.contains('gm-bat')) { const pb = document.getElementById('pb'), z = document.getElementById('zone'); if (!pb || pb.className !== 'pball') return;
          const dy = Math.abs(parseFloat(pb.style.top) - parseFloat(z.style.top)); if (has(pb, x) && dy < 10) gm.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, clientX: R.left + 10, clientY: R.top + 10})); }
      }, 16);
    });
    if (rid === 'forest') {
      // 던지기: 목표 그림 쪽으로 공을 튕긴다
      for (let k = 0; k < 60; k++) {
        await p.waitForTimeout(500);
        const info = await p.evaluate(() => { const gm = document.getElementById('gm'); if (!gm) return null; const R = gm.getBoundingClientRect(); const bb = document.getElementById('ball'); if (!bb) return null; const b = bb.getBoundingClientRect();
          const m = (document.getElementById('talkText') || {}).textContent.match(/Catch (?:the |number )?(\w+)/); if (!m) return null;
          const x = window.__t.CH.flatMap(c => c.items).find(i => i.en === m[1]); const el = [...gm.querySelectorAll('.tgt2')].find(e => x && (x.c ? e.innerHTML.includes(x.c) : e.textContent.includes(x.pic.split('\n')[0])));
          if (!el) return null; const r = el.getBoundingClientRect(); return {bx: b.left + b.width / 2, by: b.top + b.height / 2, tx: r.left + r.width / 2, ty: r.top + r.height / 2}; });
        if (!info || ![info.bx,info.by,info.tx,info.ty].every(Number.isFinite) || info.by - info.ty < 40) {  continue; }
        const {bx, by, tx, ty} = info; await p.mouse.move(bx, by); await p.mouse.down();
        for (let i = 1; i <= 4; i++) { await p.mouse.move(bx + (tx - bx) * (120 / (by - ty)) * i / 4, by - 120 * i / 4); await p.waitForTimeout(10); }
        await p.mouse.up();
      }
    }
    await p.waitForTimeout(rid === 'forest' ? 1000 : 25000);
    await p.screenshot({path: OUT + name + '-game-' + rid + '.png'});
    const hud = await p.$eval('#hScore', e => e.textContent).catch(() => 'n/a');
    const combo = await p.$eval('#hCombo', e => e.textContent).catch(() => '');
    console.log(rid, 'score', hud, combo, 'errors', errs);
    await ctx.close(); }
  await b.close(); })();
