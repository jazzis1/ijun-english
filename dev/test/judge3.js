let S={judge:process.argv[2]||'easy'};
function lev(a, b) {
  const m = a.length, n = b.length, d = Array.from({length: m + 1}, (_, i) => [i]);
  for (let k = 1; k <= n; k++) d[0][k] = k;
  for (let i = 1; i <= m; i++) for (let k = 1; k <= n; k++) d[i][k] = Math.min(d[i-1][k] + 1, d[i][k-1] + 1, d[i-1][k-1] + (a[i-1] === b[k-1] ? 0 : 1));
  return d[m][n];
}
const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
// 소리가 같은 말: 패드가 이렇게 받아 적어도 맞은 것으로 본다
const SAME = {
  a: 'a ay eh hey hay ei', b: 'b be bee bi', c: 'c see sea si she', d: 'd dee de the', e: 'e ee he', f: 'f ef eff if', g: 'g gee ji jee', h: 'h age each aitch', i: 'i eye aye ai hi', j: 'j jay jaye', k: 'k kay okay ok cay', l: 'l el elle al', m: 'm em am im', n: 'n en and in an', o: 'o oh owe', p: 'p pee pea pe', q: 'q queue cue kyu cute', r: 'r are our ar', s: 's es ess yes', t: 't tea tee ti', u: 'u you yu ew', v: 'v vee we be', w: 'w double', x: 'x ex ax eggs', y: 'y why wai', z: 'z zee zed z',
  one: 'one won 1 wan', two: 'two to too 2 do', three: 'three tree free 3', four: 'four for 4 far', five: 'five 5 fine', six: 'six 6 sex sick sics', seven: 'seven 7', eight: 'eight ate 8 hate', nine: 'nine 9 night line', ten: 'ten 10 tan', red: 'red read wed', blue: 'blue blew', pear: 'pear pair bear', sun: 'sun son some', bee: 'bee be b', bye: 'bye by buy bi',
  eye: 'eye i aye ai hi', ice: 'ice eyes is', ear: 'ear year here', egg: 'egg ag eggs ek', owl: 'owl all oil', juice: 'juice jus juices use', ant: 'ant and aunt', nut: 'nut not', sock: 'sock suck sack', web: 'web wap'
};
const words = s => s.toLowerCase().replace(/\b(\d{1,2})\b/g, (m, d) => NUMW[+d] || m).replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
// 아이 발음에 너그럽도록 소리 모양만 남긴 열쇠: 비슷한 소리를 한 글자로 묶는다
const soundKey = w => w.toLowerCase().replace(/ph/g, 'f').replace(/th/g, 't').replace(/sh|ch|j|z/g, 's').replace(/ck|q|c(?=[aou])|k/g, 'k').replace(/c/g, 's')
  .replace(/[bp]/g, 'p').replace(/[dt]/g, 't').replace(/[gk]/g, 'k').replace(/[fv]/g, 'f').replace(/[lr]/g, 'r').replace(/[mn]/g, 'n').replace(/[aeiouy]+/g, 'a').replace(/(.)\1+/g, '$1').replace(/[wh']/g, '');
const JUDGE = {easy: [0.5, 0.5], normal: [0.6, 0.6], hard: [0.8, 0.85]};
// 첫소리 무리: 아이가 헷갈리기 쉬운 소리(b/p, d/t/th, g/k/c, f/v/ph, l/r, s/z/j/sh/ch)는 한 무리, 모음은 모두 한 무리
// 한국 아이가 자주 섞는 소리(f/p, v/b, z/j, th/s/t, l/r)도 같은 무리로 본다
const first = w => { const c = w.slice(0, 2); if (/^(th)/.test(c)) return 't'; if (/^(ph)/.test(c)) return 'p'; if (/^(sh|ch)/.test(c)) return 's'; if (/^[cg][eiy]/.test(c)) return 's';
  const g = {b: 'p', p: 'p', f: 'p', v: 'p', d: 't', t: 't', g: 'k', k: 'k', c: 'k', q: 'k', l: 'r', r: 'r', s: 's', z: 's', j: 's', x: 'k', a: 'v', e: 'v', i: 'v', o: 'v', u: 'v'}; return g[c[0]] || c[0]; };
function wordOK(w, h, lvl) {
  if (h === w) return true;
  if (SAME[w] && SAME[w].split(' ').includes(h)) return true;
  const sim = 1 - lev(h, w) / Math.max(h.length, w.length);
  if (lvl === 'hard') return sim >= JUDGE.hard[0];
  // 첫소리가 다르면 다른 단어 (cat 과 hat, bear 와 pig 를 가른다)
  if (first(w) !== first(h)) return false;
  // 짧은 단어는 한 글자만 달라도 다른 단어가 되기 쉬워서, 소리 모양이 같을 때만 너그럽게 본다
  if (soundKey(w) === soundKey(h) && Math.abs(w.length - h.length) <= 2 && sim >= 0.4) return true;
  if (w.length <= 3) return sim >= 0.66;
  return sim >= JUDGE[lvl][0];
}
function heardOK(target, heard) {
  const lvl = JUDGE[S.judge] ? S.judge : 'easy';
  let tw = words(target); const hw0 = words(heard);
  if (!hw0.length) return false;
  // 긴 단어가 두 단어로 쪼개져 들릴 때(air plane, water melon)를 위해 이웃한 두 단어를 붙인 것도 본다
  const hw = [...hw0, ...hw0.slice(1).map((h, i) => hw0[i] + h)];
  if (tw.length > 1) tw = tw.filter(w => !/^(a|an|the)$/.test(w));
  const hit = tw.filter(w => hw.some(h => wordOK(w, h, lvl))).length;
  return hit / tw.length >= JUDGE[lvl][1];
}

const fs=require('fs');
const vs=[...new Set(JSON.parse(fs.readFileSync('/home/user/ijun-english/lines.json')).filter(l=>l.lang==='en'&&/^[a-z]+$/.test(l.text)).map(l=>l.text))];
let n=0,fa=0,ex=[];for(const t of vs)for(const h of vs){if(t===h)continue;n++;if(heardOK(t,h)){fa++;ex.push(t+'<-'+h)}}
const P=[['fish','pish'],['fish','fis'],['fox','pox'],['fork','pork'],['flower','plower'],['flower','flour'],['five','pive'],['van','ban'],['zebra','jebra'],['juice','jus'],['three','tree'],['three','free'],['rabbit','labbit'],['leaf','reef'],['lemon','remon'],['milk','mill'],['sheep','ship'],['shell','sell'],['giraffe','jiraf'],['giraffe','giraf'],['jacket','zacket'],['cherry','jerry'],['airplane','air plane'],['watermelon','water melon'],['pineapple','pine apple'],['strawberry','straw berry'],['hedgehog','hedge hog'],['bus','boss'],['cat','cut'],['lion','line'],['penguin','pinguin'],['elephant','alephant'],['shark','sharp'],['snake','snack'],['turtle','total'],['dog','dug'],['red','led'],['green','grin'],['crocodile','crocodial'],['dolphin','dolfin'],['ball','bowl'],['pig','big'],['duck','dock'],['bear','bare'],['octopus','octopas'],['koala','koalla'],['vase','base'],['wolf','woof'],['owl','all'],['ambulance','ambulans'],['helicopter','helicopta'],['envelope','envelop'],['kangaroo','kangaru'],['squirrel','squiral'],['banana','bnana'],['carrot','carot'],['corn','con'],['cake','cak'],['ant','and'],['ice','eyes'],['egg','ag'],['eye','i'],['ear','year'],['beach','bitch'],['peach','pitch'],['sock','suck'],['nut','not'],['web','wave']];
const miss=P.filter(([t,h])=>!heardOK(t,h)).map(x=>x.join('<-'));
console.log(S.judge,'vocab',vs.length,'wrong-word accept',fa,'/',n,(100*fa/n).toFixed(2)+'%  | near-miss accepted',P.length-miss.length,'/',P.length);console.log(' accepted wrong (sample):',ex.slice(0,40).join(', '));console.log(' rejected near:',miss.join(', '));