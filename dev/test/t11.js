// 따라 말하기: 틀린 단어 / 비슷한 발음 / 정확한 말 을 들었을 때 칭찬하는지
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const mode of ['wrong', 'near', 'right']) {
  const ctx = await b.newContext({viewport: {width: 1280, height: 800}, serviceWorkers: 'block'}); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(m => {
    window.webkitSpeechRecognition = window.SpeechRecognition = class { start() { const me = this; setTimeout(() => me.onstart && me.onstart(), 50);
      setTimeout(() => { const t = window.__target || ''; const say = m === 'wrong' ? 'banana' : m === 'near' ? t.replace(/[aeiou]/, 'u') : t;
        const res = [Object.assign([{transcript: say}], {isFinal: true})]; me.onresult && me.onresult({resultIndex: 0, results: res}); }, 600);
      me.__e = setTimeout(() => me.onend && me.onend(), 4000); }
      stop() { clearTimeout(this.__e); setTimeout(() => this.onend && this.onend(), 20); } }; }, mode);
  await p.goto('http://localhost:8769/'); await p.waitForTimeout(600);
  await p.evaluate(() => { const t = window.__t; t.S().level = 1; t.startLesson(t.CH.find(c => c.id === 's1') || t.CH[8]); });
  await p.waitForTimeout(300);
  await p.evaluate(() => { const t = window.__t; t.shut(); t.stopListen(); const L = t.L(); L.i = L.s.findIndex(f => /speak\(/.test(String(f))) - 1; t.next(); });
  await p.waitForSelector('#mic');
  const said = []; await p.exposeFunction('__log', t => said.push(t));
  await p.evaluate(() => { const e0 = document.getElementById('talkText'); const m = e0 && e0.querySelector('b'); window.__target = m ? m.textContent : '';
    const o = new MutationObserver(() => { const e = document.getElementById('talkText'); if (e) { window.__log(e.textContent); const bb = e.querySelector('b'); if (bb && !/!/.test(bb.textContent)) window.__target = window.__target || bb.textContent; } }); o.observe(document.body, {subtree: true, childList: true, characterData: true}); });
  await p.waitForTimeout(22000);
  const heard = await p.$$eval('.heard', es => es.map(e => e.className + ':' + e.textContent).join(' | ')).catch(() => '');
  console.log(mode, 'target=', await p.evaluate(() => window.__target), '| heard:', heard);
  console.log('  teacher said:', [...new Set(said)].join(' / '));
  console.log('  errors', errs); await ctx.close(); }
  await b.close(); })();
