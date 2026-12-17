// 같은 챕터를 세 번 했을 때 단어가 바뀌는지, 단계별 활동, 녹음 재생(패드 목소리로 새지 않는지)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1280, height: 800}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__dev = []; const ss = window.speechSynthesis; if (ss) { const o = ss.speak.bind(ss); ss.speak = u => { if (u.text) window.__dev.push(u.text); o(u); }; } });
  await p.goto('http://localhost:8769/'); await p.waitForTimeout(800);
  for (const cid of ['c1', 'c9', 'c13']) {
    await p.evaluate(() => { const S = window.__t.S(); S.level = 3; S.ch = {}; S.seen = {}; });
    for (let run = 1; run <= 4; run++) {
      const r = await p.evaluate(cid => { const t = window.__t, c = t.CH.find(x => x.id === cid); t.startLesson(c); const L = t.L();
        const steps = L.s.map(f => String(f).match(/(opening|intro|choose|game|speak|build|finish)/)[1]);
        const sent = L.s.some(f => /sentOf/.test(String(f)));
        // 이 판을 끝낸 것으로 기록
        const S = t.S(); const prev = S.ch[c.id] || {done: 0, stars: 0}; S.ch[c.id] = {done: prev.done + 1, stars: 2, at: 'x'};
        S.seen[c.id] = [...new Set([...(S.seen[c.id] || []), ...L.words.map(x => x.en)])];
        t.shut(); t.stopListen();
        return {words: L.words.map(x => x.en).join(','), stage: L.stage, sentence: sent, learned: S.seen[c.id].length + '/' + c.items.length}; }, cid);
      console.log(cid, 'run', run, JSON.stringify(r));
    }
  }
  // 3단계 고르기 보기 수, 문장 만들기 화면
  const opts = await p.evaluate(() => { const t = window.__t, c = t.CH.find(x => x.id === 'c9'); t.S().ch.c9 = {done: 2, stars: 2, at: 'x'}; t.startLesson(c); const L = t.L(); L.i = L.s.findIndex(f => /choose/.test(String(f))) - 1; t.next(); return document.querySelectorAll('#act .opt').length; });
  console.log('stage-3 choose options:', opts);
  await p.waitForTimeout(3000);
  await p.evaluate(() => { const t = window.__t; t.shut(); const L = t.L(); L.i = L.s.findIndex(f => /sentOf/.test(String(f))) - 1; t.next(); });
  await p.waitForTimeout(2500); await p.screenshot({path: 'sent.png'});
  console.log('sentence tiles:', await p.$$eval('#act .tile', bs => bs.map(b => b.textContent).join(' ')));
  // 녹음 목소리가 실제로 나오는지: 지역 화면 + 수업 첫 화면
  await p.evaluate(() => { window.__dev = []; const t = window.__t; t.shut(); t.startLesson(t.CH.find(x => x.id === 's2')); });
  await p.waitForTimeout(9000);
  console.log('device-voice lines during s2 opening:', JSON.stringify(await p.evaluate(() => window.__dev)));
  console.log('packs fetched:', await p.evaluate(() => performance.getEntriesByType('resource').filter(e => /audio\//.test(e.name)).map(e => e.name.split('audio/')[1].split('?')[0]).join(',')));
  console.log('errors', errs); await b.close(); })();
