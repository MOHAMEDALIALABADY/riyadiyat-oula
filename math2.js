/* math2.js — math units 5 (numbers to 20) and 6 (addition), from the student book, 1448H edition, pages 91–136. */
(window.EXT = window.EXT || []).push(A => {
'use strict';
const { el, AR, rnd, pick, shuffle, wait, WORDS, WORDS_PLAIN, ph, say, fx, CARDS, tenFrames, ACTS, NAMES, askBar, praise, wrong, MATH_LESSONS, MATH_UNITS } = A;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const area = stage => { const a = el('div', 'area'); stage.append(a); return a; };
const red = '<i class="ct r"></i>', yel = '<i class="ct y"></i>';
const eq = (...p) => `<div class="eqn">${p.map(x => x === '+' || x === '=' ? `<b class="op">${x}</b>` : `<b>${typeof x === 'number' ? AR(x) : x}</b>`).join('')}</div>`;
const sayEq = (a, b) => say(`${WORDS[a]} زائِد ${WORDS[b]} يُساوي ${WORDS[a + b]}`);
// three number buttons; the right one calls ok()
function choices(box, ans, { lo = 0, hi = 20, n = 3 }, ok, bad) {
  const near = shuffle(range(Math.max(lo, ans - 3), Math.min(hi, ans + 3)).filter(x => x !== ans)).slice(0, n - 1), ch = el('div', 'choices');
  let over = false;
  shuffle([ans, ...near]).forEach(v => {
    const b = el('button', 'dg', AR(v)); b.setAttribute('aria-label', WORDS_PLAIN[v]);
    b.onclick = () => { if (over) return; if (v === ans) { over = true; b.classList.add('good'); ok(v); } else { wrong(b); say('n.' + v); bad(); } };
    ch.append(b);
  });
  box.append(ch); return ch;
}

/* ---------- vocabulary cards ---------- */
for (let n = 11; n <= 20; n++) CARDS['num.' + n].mean = n < 20 ? `١٠ و ${AR(n - 10)}` : '١٠ و ١٠';
CARDS['vocab.nline'] = { word: 'خَطُّ الأَعْداد', say: ph('c.nline', 'خَطُّ الأَعْداد: الأَعْدادُ مُرَتَّبَةٌ على خَطّ'), vis: () => lineVis(10, 15), mean: 'الأعداد مرتبة على خط' };
CARDS['vocab.between'] = { word: 'بَيْن', say: ph('c.between', 'اثْنا عَشَر بَيْنَ أَحَدَ عَشَر وَثَلاثَةَ عَشَر'), vis: () => lineVis(11, 13, 12), mean: '١٢ بين ١١ و ١٣' };
CARDS['vocab.add'] = { word: 'الجَمْع', say: ph('c.add', 'الجَمْع: نَضُمُّ مَجْموعَتَيْنِ مَعًا، وَنَعُدُّ الكُلّ'), vis: () => `<div style="font-size:40px">🐦🐦🐦 <b style="color:var(--blue)">+</b> 🐦🐦</div>`, mean: 'نضم مجموعتين معًا' };
CARDS['vocab.part'] = { word: 'الجُزْءُ وَالكُلّ', say: ph('c.part', 'الكُلُّ مُكَوَّنٌ مِن أَجْزاء. جُزْءٌ وَجُزْءٌ يُكَوِّنانِ الكُلّ'), vis: () => ppw(red.repeat(4), yel, AR(5)), mean: 'جزء وجزء يكوّنان الكل' };
CARDS['vocab.plus'] = { word: 'زائِد', say: ph('c.plus', 'زائِد: إشارَةُ الجَمْع'), vis: () => eq(3, '+', 2), mean: 'إشارة الجمع +' };
CARDS['vocab.sentence'] = { word: 'جُمْلَةُ الجَمْع', say: ph('c.sentence', 'ثَلاثَة زائِد اثْنان يُساوي خَمْسَة. هذِهِ جُمْلَةُ جَمْع'), vis: () => eq(3, '+', 2, '=', 5), mean: '٣ زائد ٢ يساوي ٥' };
CARDS['vocab.sum'] = { word: 'ناتِجُ الجَمْع', say: ph('c.sum', 'ناتِجُ الجَمْع: العَدَدُ الّذي نَحْصُلُ عَلَيْهِ عِنْدَما نَجْمَع'), vis: () => eq(3, '+', 2, '=', '<u>٥</u>'), mean: 'العدد بعد إشارة يساوي' };
CARDS['vocab.vert'] = { word: 'الجَمْعُ الرَّأْسِيّ', say: ph('c.vert', 'الجَمْعُ الرَّأْسِيّ: نَكْتُبُ العَدَدَيْنِ فَوْقَ بَعْضِهِما، والنّاتِجُ تَحْتَ الخَطّ'), vis: () => vertVis(3, 2, AR(5)), mean: 'نكتب العددين فوق بعضهما' };
function lineVis(a, b, hi) { return `<div class="nl">${range(a, b).map(v => `<span class="${v === hi ? 'hi' : ''}"><i></i>${AR(v)}</span>`).join('')}</div>`; }
function ppw(a, b, w) { return `<div class="ppw"><div><small>جزء</small><p>${a}</p></div><div><small>جزء</small><p>${b}</p></div><div class="whole"><small>الكل</small><p>${w}</p></div></div>`; }
function vertVis(a, b, r) { return `<div class="vert"><b>${AR(a)}</b><b><span class="op">+</span>${AR(b)}</b><hr><b class="res">${r}</b></div>`; }
const PIPS = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8], 7: [0, 2, 3, 4, 5, 6, 8], 8: [0, 1, 2, 3, 5, 6, 7, 8], 9: [0, 1, 2, 3, 4, 5, 6, 7, 8] };
const half = n => `<span>${range(0, 8).map(i => `<i class="${PIPS[n].includes(i) ? 'on' : ''}"></i>`).join('')}</span>`;
const domino = (a, b, v) => `<div class="dom${v ? ' v' : ''}">${half(a)}${half(b)}</div>`;

/* ---------- unit 5: two ten-frames ---------- */
ph('frame.count', 'المِسْ كُلَّ واحِدٍ وَعُدّ. كَمِ العَدَد؟');
for (let n = 11; n <= 20; n++) ph('fill.' + n, 'المِسِ المُرَبَّعاتِ وَضَعْ ' + WORDS[n] + '. ثُمَّ اضْغَطْ تَمّ');
const FRAME_E = ['⚽', '🥕', '🍎', '🌼', '🪶', '🎈', '🥛', '⭐', '🍽️'];
function actFrame(stage, n, api) {
  let m = 0, c = 0; const e = pick(FRAME_E); askBar(stage, 'frame.count', 'المس وعُدّ: كم ' + e + '؟');
  const ar = area(stage), box = el('div', 'fbox', tenFrames(n, e)); ar.append(box); const cells = [...box.querySelectorAll('i.on')];
  cells.forEach(x => { x.onclick = () => {
    if (x.dataset.n) return say('n.' + x.dataset.n);
    c++; x.dataset.n = c; x.classList.add('c'); fx('tap');
    if (c === 10) box.querySelector('.tf').classList.add('full');
    say('n.' + c, { rate: 1 });
    if (c === n) setTimeout(() => { say('count.which'); choices(ar, n, { lo: 10 }, v => { say('n.' + v); setTimeout(praise, 700); api.done(m); }, () => m++); }, 700);
  }; });
}
function actFill(stage, n, api) {
  let m = 0, c = 0; const e = pick(FRAME_E); askBar(stage, 'fill.' + n, `ضع ${AR(n)} في الإطارين`);
  const ar = area(stage), box = el('div', 'fbox', tenFrames(0)), num = el('div', 'bigq', AR(0)); ar.append(num, box);
  const cells = [...box.querySelectorAll('i')], draw = () => { cells.forEach((x, i) => { x.textContent = i < c ? e : ''; x.classList.toggle('on', i < c); }); num.textContent = AR(c); };
  cells.forEach((x, i) => { x.onclick = () => { if (i < c) c--; else c++; fx('pop'); draw(); say('n.' + c, { rate: 1 }); }; });
  const ok = el('button', 'go green', 'تمّ ✓'); ok.style.alignSelf = 'center'; ar.append(ok);
  ok.onclick = () => { if (c === n) { ok.classList.add('good'); praise(); api.done(m); } else { m++; wrong(box); say('retry'); } };
}
/* number pattern (5-4): columns grow by the same amount */
ph('numpat', 'اُنْظُرْ إلى النَّمَط. ما العَدَدُ الّذي يَأْتي بَعْد؟');
function actNumPat(stage, step, api) {
  let m = 0; const k = 4, s0 = step === 2 ? 2 + rnd(10) : 9 + rnd(7), seq = range(0, k - 1).map(i => s0 + i * step), e = pick(['🪶', '🥕', '🌶️', '🥒']);
  askBar(stage, 'numpat', 'ما العدد التالي في النمط؟'); const ar = area(stage), row = el('div', 'cols'); ar.append(row);
  seq.forEach((v, i) => row.append(el('div', 'col' + (i === k - 1 ? ' q' : ''), `<p>${i === k - 1 ? '' : `<i>${e}</i>`.repeat(v)}</p><b>${i === k - 1 ? '؟' : AR(v)}</b>`)));
  choices(ar, seq[k - 1], { hi: 20 }, v => { const c = row.lastChild; c.classList.remove('q'); c.innerHTML = `<p>${`<i>${e}</i>`.repeat(v)}</p><b>${AR(v)}</b>`; say('n.' + v); setTimeout(praise, 700); api.done(m); }, () => m++);
}
/* compare two plates up to 20 (5-6) */
ph('cmp20', 'قارِنِ المَجْموعَتَيْن. هَلِ الأولى أَكْثَر، أَمْ أَقَلّ، أَمْ تُساوي الثّانِيَة؟');
function actCmp20(stage, api) {
  let m = 0; const r = pick(['more', 'less', 'eq']), x = 9 + rnd(11), y = x + 1 + rnd(20 - x), a = r === 'more' ? y : x, b = r === 'less' ? y : x;
  askBar(stage, 'cmp20', 'المجموعة الأولى … الثانية'); const ar = area(stage), box = el('div', 'two'), [e, f] = shuffle(FRAME_E);
  box.innerHTML = [[a, e, 'الأولى'], [b, f, 'الثانية']].map(([n, i, t]) => `<div class="plate"><small>${t}</small>${tenFrames(n, i, true)}<b class="num">${AR(n)}</b></div>`).join(''); ar.append(box);
  const ans = el('div', 'answers'); ar.append(ans);
  [['more', 'أكثر من'], ['less', 'أقل من'], ['eq', 'يساوي']].forEach(([k, t]) => { const q = el('button', 'ans', t); q.onclick = () => { if (k === r) { q.classList.add('good'); say(`${WORDS[a]} ${k === 'more' ? 'أَكْثَرُ مِن' : k === 'less' ? 'أَقَلُّ مِن' : 'يُساوي'} ${WORDS[b]}`); fx('ok'); api.done(m); } else { m++; wrong(q); } }; ans.append(q); });
}
/* number line (5-7): before, after, between — the number hides under a leaf */
for (let n = 0; n <= 20; n++) {
  if (n > 0) ph('nl.before.' + n, 'ما العَدَدُ الّذي قَبْلَ ' + WORDS[n] + '؟');
  if (n < 20) ph('nl.after.' + n, 'ما العَدَدُ الّذي بَعْدَ ' + WORDS[n] + '؟');
  if (n > 0 && n < 20) ph('nl.between.' + n, 'ما العَدَدُ الّذي بَيْنَ ' + WORDS[n - 1] + ' وَ' + WORDS[n + 1] + '؟');
}
function actLine(stage, mode, api) {
  let m = 0; if (mode === 'mix') mode = pick(['before', 'after', 'between']);
  const s = 5 + rnd(10), seq = range(s, s + 6), h = s + 2 + rnd(3), given = mode === 'before' ? h + 1 : mode === 'after' ? h - 1 : h;
  askBar(stage, `nl.${mode}.${given}`, mode === 'before' ? `ما العدد الذي قبل ${AR(given)}؟` : mode === 'after' ? `ما العدد الذي بعد ${AR(given)}؟` : `ما العدد الذي بين ${AR(h - 1)} و ${AR(h + 1)}؟`);
  const ar = area(stage), row = el('div', 'nl big', seq.map(v => `<span class="${(v === given && v !== h) || (mode === 'between' && Math.abs(v - h) === 1) ? 'hi' : ''}"><i></i>${v === h ? '<em>🍃</em>' : AR(v)}</span>`).join('')); ar.append(row);
  choices(ar, h, { hi: 20 }, v => { const c = row.children[h - s]; c.classList.add('ok'); c.innerHTML = `<i></i>${AR(v)}`; say('n.' + v); setTimeout(praise, 700); api.done(m); }, () => m++);
}
function actOrder20(stage, k, api) {
  let m = 0, at = 0; const nums = shuffle(range(6, 20)).slice(0, k).sort((a, b) => a - b); askBar(stage, 'order.tap');
  const ar = area(stage), sl = el('div', 'numrow'), pool = el('div', 'numrow pool'); ar.append(sl, pool);
  const slots = nums.map(() => { const c = el('div', 'ncard blank'); sl.append(c); return c; });
  shuffle(nums).forEach(v => {
    const b = el('button', 'ncard', AR(v));
    b.onclick = () => { if (v === nums[at]) { slots[at].classList.remove('blank'); slots[at].textContent = AR(v); b.style.visibility = 'hidden'; say('n.' + v, { rate: 1 }); if (++at === k) { setTimeout(praise, 600); api.done(m); } } else { m++; wrong(b); } };
    pool.append(b);
  });
}
/* dice board games (هيا بنا نلعب): frog pond to 17, garden path with sums */
ph('pond.start', 'بُحَيْرَةُ الضَّفادِع. اِرْمِ المُكَعَّب'); ph('pond.go', 'اِقْفِزْ، وَالمِسِ الوَرَقَةَ الّتي يَصِلُ إلَيْها الضِّفْدَع'); ph('garden.start', 'مَمَرُّ الحَديقَة. اِرْمِ المُكَعَّب');
const DIE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
function board(stage, kind, api) {
  const pond = kind === 'pond', N = pond ? 17 : 12; let m = 0, at = 0, step = 0, busy = false;
  askBar(stage, kind + '.start', pond ? '🐸 ارمِ المكعب، وحرّك الضفدع إلى ١٧' : '🌷 ارمِ المكعب، واجمع لتصل إلى البيت');
  const ar = area(stage), bd = el('div', 'board ' + kind), sums = range(0, N).map(() => { const a = 1 + rnd(5); return [a, 1 + rnd(Math.min(5, 9 - a))]; }); ar.append(bd);
  const cols = pond ? 5 : 4;
  const pads = range(1, N).map(i => {
    const r = Math.floor((i - 1) / cols), c = (i - 1) % cols, b = el('button', 'pad', pond ? AR(i) : i === N ? '🏡' : `<span>${AR(sums[i][0])} + ${AR(sums[i][1])}</span>`);
    b.style.gridRow = r + 1; b.style.gridColumn = r % 2 ? cols - c : c + 1; bd.append(b); return b;
  });
  const pl = el('div', 'player', pond ? '🐸' : '🧒'), bar = el('div', 'answers'), die = el('button', 'die', DIE[6]); die.setAttribute('aria-label', 'ارمِ المكعب'); bar.append(pl, die); ar.append(bar);
  const move = t => { at = t; pads.forEach((p, i) => p.classList.toggle('here', i + 1 === at)); pads[at - 1].append(pl); fx('pop'); };
  const end = () => { setTimeout(praise, 500); api.done(m); };
  die.onclick = async () => {
    if (busy) return; busy = true; let v = 1;
    for (let i = 0; i < 7; i++) { v = 1 + rnd(pond ? 6 : 4); die.textContent = DIE[v]; fx('tap'); await wait(80); if (!die.isConnected) return; }
    step = Math.min(v, N - at); if (v > step) die.textContent = DIE[step];
    if (pond) {
      say('pond.go'); die.classList.add('off');
      pads.forEach((p, i) => { p.onclick = () => {
        if (i + 1 !== at + step) { m++; wrong(p); say('n.' + (i + 1)); return; }
        pads.forEach(x => { x.onclick = null; }); move(i + 1); say('n.' + (i + 1));
        if (at === N) return end();
        die.classList.remove('off'); busy = false;
      }; });
      return;
    }
    move(at + step); if (at === N) return end();
    const [a, b] = sums[at]; die.classList.add('off'); say(`${WORDS[a]} زائِد ${WORDS[b]}`);
    const q = el('div', 'boardq', eq(a, '+', b, '=', '؟')); ar.append(q);
    choices(q, a + b, { lo: 1, hi: 10 }, () => { sayEq(a, b); setTimeout(() => { q.remove(); die.classList.remove('off'); busy = false; }, 1100); }, () => m++);
  };
}

/* ---------- unit 6: addition ---------- */
const STO = [['🐦', 'العَصافير', '🌳'], ['🐢', 'السَّلاحِف', '🌴'], ['🦋', 'الفَراشات', '🌷'], ['🦊', 'الثَّعالِب', '🌲'], ['🦌', 'الغِزْلان', '🌿'], ['🐊', 'التَّماسيح', '🪷'], ['🧑‍🚀', 'رُوّادِ الفَضاء', '🌙'], ['🏇', 'الفُرْسان', '🏰'], ['🚀', 'الصَّواريخ', '🪐']];
const split = (max, min = 2) => { const t = min + rnd(max - min + 1), a = 1 + rnd(t - 1); return [a, t - a]; };
ph('add.many', 'كَمِ العَدَدُ كُلُّه؟');
function actStory(stage, max, api) {
  let m = 0, c = 0; const [a, b] = split(max, 3), [e, pl, bg] = pick(STO);
  askBar(stage, `عَدَدُ ${pl} ${WORDS[a]}. ثُمَّ جاءَ ${WORDS[b]}. كَمِ العَدَدُ كُلُّه؟`, `${e} كان العدد ${AR(a)}، ثم جاء ${AR(b)}. كم العدد كله؟`);
  const ar = area(stage), sc = el('div', 'scene story'); sc.innerHTML = `<span class="bg">${bg}</span><div class="g1">${`<i>${e}</i>`.repeat(a)}</div><div class="g2">${`<i>${e}</i>`.repeat(b)}</div>`; ar.append(sc);
  sc.querySelectorAll('i').forEach(x => { x.onclick = () => { if (x.dataset.n) return say('n.' + x.dataset.n); x.dataset.n = ++c; x.append(el('span', 'bd', AR(c))); fx('tap'); say('n.' + c, { rate: 1 }); }; });
  setTimeout(() => sc.classList.add('in'), 2600);
  choices(ar, a + b, { lo: 1, hi: 12 }, () => { sc.classList.add('in'); fx('ok'); sayEq(a, b); api.done(m); }, () => m++);
}
/* part–part–whole mat */
ph('ppw', 'اِنْقُلِ القِطَعَ إلى الكُلِّ واحِدَةً واحِدَة، وَعُدّ');
function actPPW(stage, max, api) {
  let m = 0, c = 0; const [a, b] = split(max, 3); askBar(stage, 'ppw', 'المس القطع لتنتقل إلى الكل');
  const ar = area(stage); ar.insertAdjacentHTML('beforeend', ppw(red.repeat(a), yel.repeat(b), '')); const W = ar.querySelector('.whole p');
  ar.querySelectorAll('.ppw > div:not(.whole) i').forEach(x => { x.onclick = () => {
    if (x.classList.contains('gone')) return; W.append(el('i', x.className)); x.classList.add('gone'); fx('pop'); say('n.' + ++c, { rate: 1 });
    if (c === a + b) setTimeout(() => { say('add.many'); choices(ar, a + b, { lo: 1, hi: 12 }, () => { ar.append(el('div', 'bubble', eq(a, '+', b, '=', a + b))); fx('ok'); sayEq(a, b); setTimeout(() => api.done(m), 1500); }, () => m++); }, 700);
  }; });
}
/* build the addition sentence */
ph('sent', 'اُكْتُبْ جُمْلَةَ الجَمْع. اخْتَرِ الأَعْدادَ بِالتَّرْتيب');
function actSentence(stage, max, api) {
  let m = 0, at = 0; const [a, b] = split(max, 3), e = pick(['🪁', '🎈', '🚗', '⚽', '🌼']); askBar(stage, 'sent', 'اكتب جملة الجمع'); const ar = area(stage);
  ar.append(el('div', 'groups', `<div>${e.repeat(a)}</div><div>${e.repeat(b)}</div>`));
  const want = [a, b, a + b], row = el('div', 'eqn slots', `<b class="s"></b><b class="op">+</b><b class="s"></b><b class="op">=</b><b class="s"></b>`); ar.append(row);
  const slots = [...row.querySelectorAll('.s')]; slots[0].classList.add('cur');
  const pool = shuffle([...new Set([...want, ...shuffle(range(1, 10).filter(x => !want.includes(x)))])].slice(0, 5)), ch = el('div', 'choices'); ar.append(ch);
  pool.forEach(v => { const x = el('button', 'dg', AR(v)); x.onclick = () => {
    if (at > 2) return; if (v !== want[at]) { m++; wrong(x); return; }
    slots[at].textContent = AR(v); slots[at].classList.remove('cur'); fx('pop'); at++;
    if (at < 3) { slots[at].classList.add('cur'); say('n.' + v, { rate: 1 }); } else { fx('ok'); sayEq(a, b); setTimeout(() => api.done(m), 1500); }
  }; ch.append(x); });
}
/* dominoes: add zero, any, or vertical */
ph('dom', 'اجْمَعِ النِّقاط. ما ناتِجُ الجَمْع؟'); ph('dom.zero', 'إذا جَمَعْنا عَدَدًا مَعَ الصِّفْر، يَبْقى العَدَدُ نَفْسُه');
function actDomino(stage, mode, api) {
  let m = 0, a, b; const v = mode === 'vert';
  if (mode === 'zero') { a = 1 + rnd(8); b = 0; if (rnd(2)) [a, b] = [b, a]; } else { a = 1 + rnd(6); b = 1 + rnd(Math.min(6, 10 - a)); }
  askBar(stage, 'dom', 'ما ناتج الجمع؟'); const ar = area(stage); ar.append(el('div', 'domrow', domino(a, b, v) + (v ? vertVis(a, b, '؟') : eq(a, '+', b, '=', '؟'))));
  choices(ar, a + b, { hi: 12 }, async () => {
    const r = ar.querySelector('.res') || ar.querySelector('.eqn b:last-child'); r.textContent = AR(a + b); fx('ok');
    if (mode === 'zero') say(`${WORDS[a]} زائِد ${WORDS[b]} يُساوي ${WORDS[a + b]}. إذا جَمَعْنا عَدَدًا مَعَ الصِّفْر، يَبْقى العَدَدُ نَفْسُه`); else sayEq(a, b);
    setTimeout(() => api.done(m), 1500);
  }, () => m++);
}
/* same sum, written across and down (6-9) */
ph('vmatch', 'أَيْنَ الجَمْعُ الرَّأْسِيُّ الّذي يُشْبِهُ هذِهِ الجُمْلَة؟');
function actVMatch(stage, api) {
  let m = 0; const [a, b] = split(10, 4); askBar(stage, 'vmatch', 'أين الجمع الرأسي نفسه؟');
  const ar = area(stage); ar.append(el('div', 'bubble big', eq(a, '+', b, '=', a + b))); const og = el('div', 'opts'); ar.append(og);
  const o = [[a, b]]; while (o.length < 3) { const x = split(10, 4); if (!o.some(y => y.join() === x.join() || y.join() === x.slice().reverse().join())) o.push(x); }
  shuffle(o).forEach(([x, y]) => { const t = el('button', 'opt', vertVis(x, y, AR(x + y))); t.onclick = () => { if (x === a && y === b) { t.classList.add('good'); fx('ok'); sayEq(a, b); setTimeout(() => api.done(m), 900); } else { m++; wrong(t); } }; og.append(t); });
}
/* act it out with counters (6-5) */
ph('model.bad', 'اِسْمَعِ المَسْأَلَةَ مَرَّةً ثانِيَة، وَعُدَّ القِطَع');
function actModel(stage, api) {
  let m = 0, r = 0, y = 0; const [a, b] = split(9, 4), [e, pl] = pick(STO);
  askBar(stage, `عَدَدُ ${pl} ${WORDS[a]}. ثُمَّ جاءَ ${WORDS[b]}. مَثِّلِ المَسْأَلَةَ بِالقِطَعِ الحَمْراءِ ثُمَّ الصَّفْراء`, `${e} كان العدد ${AR(a)}، ثم جاء ${AR(b)}. مثّلها: الأحمر أولًا، ثم الأصفر`);
  const ar = area(stage), mt = el('div', 'mat'), bar = el('div', 'answers'); ar.append(mt, bar);
  const draw = () => { mt.innerHTML = red.repeat(r) + yel.repeat(y); };
  const add = (h, l, f) => { const x = el('button', 'ans', h); x.style.minWidth = '88px'; x.setAttribute('aria-label', l); x.onclick = () => { f(); fx('pop'); draw(); }; bar.append(x); };
  add('+ ' + red, 'أضف قطعة حمراء', () => { if (r < 10) r++; }); add('+ ' + yel, 'أضف قطعة صفراء', () => { if (y < 10) y++; }); add('⌫', 'امسح', () => { if (y) y--; else if (r) r--; });
  const ok = el('button', 'go green', 'تمّ ✓'); ok.style.alignSelf = 'center'; ar.append(ok);
  ok.onclick = () => {
    if (r !== a || y !== b) { m++; wrong(mt); say('model.bad'); return; }
    bar.remove(); ok.remove(); say('add.many');
    choices(ar, a + b, { lo: 1, hi: 12 }, () => { ar.append(el('div', 'bubble', eq(a, '+', b, '=', a + b))); fx('ok'); sayEq(a, b); setTimeout(() => api.done(m), 1500); }, () => m++);
  };
}
/* ways to make a number (6-6 … 6-8) */
for (let n = 4; n <= 12; n++) ph('make.' + n, 'لَوِّنِ الدَّوائِرَ بِالأَحْمَرِ وَالأَصْفَرِ لِتُكَوِّنَ العَدَدَ ' + WORDS[n]);
ph('make.more', 'أَحْسَنْت. الآنَ كَوِّنْهُ بِطَريقَةٍ أُخْرى'); ph('make.same', 'هذِهِ الطَّريقَةُ عَمِلْناها. جَرِّبْ طَريقَةً أُخْرى'); ph('make.both', 'اِسْتَعْمِلِ اللَّوْنَيْن');
function actMake(stage, n, ways, api) {
  let m = 0; const c = range(1, n).map(() => 0), seen = []; askBar(stage, 'make.' + n, `كوّن العدد ${AR(n)} بـ${ways === 2 ? 'طريقتين' : 'ثلاث طرق'}. المس الدوائر`);
  const ar = area(stage), num = el('div', 'bigq', AR(n)), row = el('div', 'mk'), lst = el('div', 'ways'), now = el('div', 'nowq'); ar.append(num, row, now);
  const reds = () => c.filter(x => !x).length, draw = () => { [...row.children].forEach((x, i) => { x.className = 'ct ' + (c[i] ? 'y' : 'r'); }); now.innerHTML = eq(reds(), '+', n - reds()); };
  c.forEach((_, i) => { const b = el('button', 'ct r'); b.setAttribute('aria-label', 'دائرة ' + AR(i + 1)); b.onclick = () => { c[i] = 1 - c[i]; fx('pop'); draw(); }; row.append(b); }); draw();
  const ok = el('button', 'go green', 'تمّ ✓'); ok.style.alignSelf = 'center'; ar.append(ok, lst);
  ok.onclick = () => {
    const a = reds(); if (!a || a === n) { m++; wrong(row); return say('make.both'); }
    if (seen.includes(a)) { wrong(row); return say('make.same'); }
    seen.push(a); lst.append(el('div', 'way', eq(a, '+', n - a, '=', n))); fx('ok');
    if (seen.length === ways) { ok.remove(); sayEq(a, n - a); setTimeout(() => api.done(m), 1200); } else say('make.more');
  };
}

/* ---------- registration ---------- */
const reg = (k, f, name) => { ACTS[k] = p => (st, api) => f(st, p, api); NAMES[k] = name; };
reg('frame', (s, p, a) => actFrame(s, +p[1], a), p => 'عدّ ' + AR(p[1]) + ' في الإطارين');
reg('framex', (s, p, a) => actFrame(s, 11 + rnd(10), a), () => 'عدّ حتى ٢٠');
reg('fill', (s, p, a) => actFill(s, +p[1], a), p => 'تمثيل العدد ' + AR(p[1]));
reg('numpat', (s, p, a) => actNumPat(s, +p[1], a), p => 'النمط العددي' + (p[1] === '2' ? ' (اثنان اثنان)' : ''));
reg('cmp20', (s, p, a) => actCmp20(s, a), () => 'مقارنة الأعداد حتى ٢٠');
reg('nline', (s, p, a) => actLine(s, p[1], a), p => ({ before: 'العدد السابق', after: 'العدد التالي', between: 'العدد بين عددين', mix: 'خط الأعداد' })[p[1]]);
reg('order20', (s, p, a) => actOrder20(s, +p[1], a), () => 'ترتيب الأعداد حتى ٢٠');
reg('board', (s, p, a) => board(s, p[1], a), p => p[1] === 'pond' ? 'لعبة بحيرة الضفادع' : 'لعبة ألعب وأجمع');
reg('story', (s, p, a) => actStory(s, +p[1], a), () => 'قصص الجمع');
reg('ppw', (s, p, a) => actPPW(s, +p[1], a), () => 'الجزء والكل');
reg('sent', (s, p, a) => actSentence(s, +p[1], a), () => 'جملة الجمع');
reg('dom', (s, p, a) => actDomino(s, p[1], a), p => ({ zero: 'الجمع إلى الصفر', any: 'جمع نقاط الدومينو', vert: 'الجمع الرأسي' })[p[1]]);
reg('vmatch', (s, p, a) => actVMatch(s, a), () => 'الجمع الأفقي والرأسي');
reg('model', (s, p, a) => actModel(s, a), () => 'تمثيل مسألة الجمع');
reg('make', (s, p, a) => actMake(s, +p[1], +p[2] || 2, a), p => 'تكوين العدد ' + AR(p[1]));

MATH_UNITS[5] = { t: 'الوحدة ٥: الأعداد حتى ٢٠', p: 'ص ٩١–١١٠', cls: 'u5' };
MATH_UNITS[6] = { t: 'الوحدة ٦: الجمع', p: 'ص ١١٣–١٣٦', cls: 'u6' };
const L = (id, u, t, p, acts, ch, cards, n) => MATH_LESSONS.push({ id, u, t, p, acts, ch, cards, n });
L('5-1', 5, 'العددان ١١، ١٢', '٩٢–٩٣', ['frame.11', 'frame.12', 'write.11', 'write.12', 'listen.digit.12'], 'fill.12', ['num.11', 'num.12']);
L('5-2', 5, 'الأعداد ١٣، ١٤، ١٥', '٩٤–٩٥', ['frame.13', 'frame.14', 'frame.15', 'write.13', 'write.14', 'write.15'], 'fill.15', ['num.13', 'num.14', 'num.15']);
L('5-3', 5, 'العددان ١٦، ١٧', '٩٦–٩٧', ['frame.16', 'frame.17', 'write.16', 'write.17', 'listen.num.16'], 'fill.17', ['num.16', 'num.17']);
L('5-4', 5, 'أحلّ المسألة: أبحث عن نمط', '٩٨–٩٩', ['numpat.1', 'numpat.1', 'numpat.1', 'numpat.1'], 'numpat.2');
L('5-5', 5, 'الأعداد ١٨، ١٩، ٢٠', '١٠٢–١٠٣', ['frame.18', 'frame.19', 'frame.20', 'write.18', 'write.19', 'write.20'], 'fill.20', ['num.18', 'num.19', 'num.20']);
L('5-6', 5, 'مقارنة الأعداد حتى ٢٠', '١٠٤–١٠٥', ['cmp20', 'cmp20', 'cmp20', 'cmp20'], 'cmp20');
L('5-7', 5, 'ترتيب الأعداد حتى ٢٠', '١٠٦–١٠٧', ['nline.before', 'nline.after', 'nline.between', 'order20.4', 'nline.mix'], 'order20.6', ['vocab.nline', 'vocab.between']);
L('5-g', 5, 'هيا بنا نلعب: بحيرة الضفادع', '١٠٨', ['board.pond'], undefined, undefined, '🐸');
MATH_LESSONS.push({ id: 'u5', u: 5, t: 'تحدّي الوحدة الخامسة', p: '١٠٠–١٠١ و ١٠٩–١١٠', challenge: true, acts: ['framex', 'listen.digit.15', 'numpat.1', 'cmp20', 'write.17', 'nline.mix', 'order20.4', 'fill.14'] });
L('6-1', 6, 'قصص الجمع', '١١٤–١١٥', ['story.6', 'story.6', 'story.8', 'story.8'], 'story.10', ['vocab.add']);
L('6-2', 6, 'تمثيل الجمع', '١١٦–١١٧', ['ppw.5', 'ppw.6', 'ppw.8', 'ppw.8'], 'ppw.10', ['vocab.part']);
L('6-3', 6, 'جمل الجمع', '١١٨–١١٩', ['sent.6', 'sent.6', 'sent.8', 'sent.8'], 'sent.10', ['vocab.plus', 'vocab.sentence', 'vocab.sum']);
L('6-4', 6, 'الجمع إلى الصفر', '١٢٠–١٢١', ['dom.zero', 'dom.zero', 'dom.any', 'dom.zero', 'dom.any'], 'dom.any');
L('6-5', 6, 'أحلّ المسألة: أمثّلها', '١٢٤–١٢٥', ['model', 'model', 'model'], 'model');
L('6-6', 6, 'تكوين الأعداد ٤، ٥، ٦', '١٢٦–١٢٧', ['make.4', 'make.5', 'make.6'], 'make.6.3');
L('6-7', 6, 'تكوين الأعداد ٧، ٨، ٩', '١٢٨–١٢٩', ['make.7', 'make.8', 'make.9'], 'make.9.3');
L('6-8', 6, 'تكوين الأعداد ١٠، ١١، ١٢', '١٣٠–١٣١', ['make.10', 'make.11', 'make.12'], 'make.12.3');
L('6-9', 6, 'الجمع الرأسي', '١٣٢–١٣٣', ['dom.vert', 'vmatch', 'dom.vert', 'vmatch'], 'dom.vert', ['vocab.vert']);
L('6-g', 6, 'هيا بنا نلعب: ألعب وأجمع', '١٣٤', ['board.garden'], undefined, undefined, '🎲');
MATH_LESSONS.push({ id: 'u6', u: 6, t: 'تحدّي الوحدة السادسة', p: '١٢٢–١٢٣ و ١٣٥–١٣٦', challenge: true, acts: ['story.8', 'ppw.8', 'sent.9', 'dom.zero', 'make.7', 'dom.vert', 'vmatch', 'model'] });
A.recGroups.push(['الرياضيات: الوحدتان ٥ و٦', k => /^(frame|fill|numpat|cmp20|nl|pond|garden|add|ppw|sent|dom|vmatch|model|make)(\.|$)/.test(k)]);
});
