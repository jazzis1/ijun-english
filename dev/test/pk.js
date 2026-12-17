const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const n of [1, 3, 5]) {
  const p = await b.newPage({viewport: {width: 1280, height: 800}}); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8769/'); await p.waitForTimeout(500);
  const info = await p.evaluate(n => { const t = window.__t, S = t.S(); S.level = 1; S.ch = {};
    t.CH.slice(0, n).forEach(c => S.ch[c.id] = {done: 1, stars: 2, at: 'x'}); t.showWorld();
    return [...document.querySelectorAll('.portal[data-k]')].map(b => b.textContent.replace(/\s+/g, ' ').trim()).join(' | '); }, n);
  console.log('forest done', n, '::', info);
  for (const k of [1, 2, 3]) { await p.evaluate(k => document.querySelector(`.portal[data-k="${k}"]`).click(), k); await p.waitForTimeout(700);
    const r = await p.evaluate(() => ({btn: document.getElementById('play').textContent.replace(/\s+/g, ' '), nodes: [...document.querySelectorAll('.node')].map(b => (b.disabled ? '🔒' : '✓') + b.querySelector('span').firstChild.textContent).join(','), talk: (document.getElementById('talkText') || {}).textContent}));
    console.log('   ', JSON.stringify(r)); if (n === 1 && k === 2) await p.screenshot({path: 'peek.png'});
    await p.evaluate(() => document.getElementById('back').click()); await p.waitForTimeout(300); }
  console.log('  errors', errs); await p.close(); }
  await b.close(); })();
