/* english2.js — We Can! 1: Workbook (Goals 1–40, pages 61–102), Word List and Picture Dictionary (pages 51–55). */
(window.EXT = window.EXT || []).push(A => {
'use strict';
const { el, rnd, pick, shuffle, wait, ph, say, fx, CARDS, ACTS, NAMES, praise, wrong, EN_LESSONS, EN_UNITS, VOCAB, EV, REPLY, picHtml, enTxt, enAsk, actEnPick, EL, EN_FONT, ABC, THINGS, askBar } = A;
const area = stage => { const a = el('div', 'area'); stage.append(a); return a; };
const fit = (p, n) => picHtml(p, /:/.test(p) || [...new Intl.Segmenter().segment(p)].length < 3 ? n : n * .6);
const strip = t => t.replace(/[ً-ْ]/g, '');
const COL = { red: '#EF4444', orange: '#F7941D', yellow: '#FACC15', green: '#22C55E', blue: '#3B82F6', purple: '#8B5CF6', pink: '#F472B6', white: '#FFFFFF', black: '#1F2937', brown: '#92400E' };

/* ---------- new words and sentences ---------- */
const add = (id, en, ar, pic, g) => {
  const v = [id, en, ar, pic, g]; VOCAB.push(v); EV[id] = { id, en, ar, pic, g }; ph('en.w.' + id, en, 'en'); ph('en.a.' + id, ar);
  CARDS['en:' + id] = { en: true, word: en, mean: strip(ar), say: 'en.w.' + id, sayAr: 'en.a.' + id, vis: () => picHtml(pic, 90) };
};
// Picture Dictionary and Word List words that the Student Book lessons do not teach as cards
add('bed', 'bed', 'سَرير', '🛏️', 'dict'); add('camels', 'camels', 'جِمال', '🐪🐪', 'dict'); add('finger', 'finger', 'إِصْبَع', '☝️', 'dict'); add('hand', 'hand', 'يَد', '✋', 'dict');
add('rainbow', 'rainbow', 'قَوْسُ قُزَح', '🌈', 'dict'); add('parrots', 'parrots', 'بَبَّغاوات', '🦜🦜', 'dict'); add('doctor', 'doctor', 'طَبيب', '👨‍⚕️', 'dict'); add('friend', 'friend', 'صَديق', '🧑‍🤝‍🧑', 'dict'); add('family', 'family', 'عائِلَة', '👨‍👩‍👧‍👦', 'dict');
// meeting people
add('nametom', "My name's Tom.", 'اسْمي توم', '👦🏷️', 'card'); add('namemona', "My name's Mona.", 'اسْمي مُنى', '👧🏷️', 'card'); add('namecard', 'This is my name card.', 'هذِهِ بِطاقَةُ اسْمي', '🪪', 'card');
add('tbadr', 'This is my brother, Badr.', 'هذا أَخي بَدْر', '👦', 'meet'); add('tasma', 'This is my sister, Asma.', 'هذِهِ أُخْتي أَسْماء', '👧', 'meet'); add('tsaeed', 'This is my friend, Saeed.', 'هذا صَديقي سَعيد', '🧑‍🤝‍🧑', 'meet');
add('tmom', 'This is my Mom.', 'هذِهِ أُمّي', '👩', 'meet'); add('tdad', 'This is my Dad.', 'هذا أَبي', '👨', 'meet'); add('tgrandpa', 'This is my Grandpa.', 'هذا جَدّي', '👴', 'meet'); add('tgrandma', 'This is my Grandma.', 'هذِهِ جَدَّتي', '👵', 'meet');
// touch game
[['head', 'رَأْسَك', '🧑'], ['nose', 'أَنْفَك', '👃'], ['mouth', 'فَمَك', '👄'], ['shoulders', 'كَتِفَيْك', '🤷'], ['knees', 'رُكْبَتَيْك', '🦵'], ['toes', 'أَصابِعَ قَدَمَيْك', '🦶']].forEach(([w, ar, e]) => add('touch' + w, `Touch your ${w}.`, 'المِسْ ' + ar, '👉' + e, 'touch'));
add('nomore', 'No more monkeys jumping on the bed!', 'مَمْنوعٌ القَفْزُ عَلى السَّرير', '🛏️🚫', 'bed');
// ages
add('imsix', "I'm six years old.", 'عُمْري سِتُّ سَنَوات', '6️⃣🎂', 'age2'); add('imten', "I'm ten years old.", 'عُمْري عَشْرُ سَنَوات', '🔟🎂', 'age2');
add('hesten', 'He is ten.', 'عُمْرُهُ عَشْر', '👦🔟', 'who'); add('shesten', 'She is ten.', 'عُمْرُها عَشْر', '👧🔟', 'who'); add('weten', 'We are ten.', 'أَعْمارُنا عَشْر', '🙋‍♂️🙋🔟', 'who'); add('theyten', 'They are ten.', 'أَعْمارُهُمْ عَشْر', '👫🔟', 'who'); add('hesnine', "He's nine.", 'عُمْرُهُ تِسْع', '👦9️⃣', 'who'); add('shesnine', "She's nine.", 'عُمْرُها تِسْع', '👧9️⃣', 'who');
add('howhe', 'How old is he?', 'كَمْ عُمْرُه؟', '👦❓', 'askage'); add('howshe', 'How old is she?', 'كَمْ عُمْرُها؟', '👧❓', 'askage');
// things near and far
[['apple', 'an', '🍎', 'تُفّاحَة'], ['eraser', 'an', 'pic:eraser', 'مِمْحاة'], ['pen', 'a', '🖊️', 'قَلَم'], ['orangefruit', 'an', '🍊', 'بُرْتُقالَة'], ['book', 'a', '📕', 'كِتاب'], ['pencil', 'a', '✏️', 'قَلَمُ رَصاص']].forEach(([id, a, p, ar]) => { const w = EV[id].en; add('this_' + id, `This is ${a} ${w}.`, 'هذا قَريب: ' + ar, p, 'near'); add('that_' + id, `That's ${a} ${w}.`, 'ذلِكَ بَعيد: ' + ar, p, 'far'); });
add('whatthat', "What's that?", 'ما ذلِك؟', '❓🔭', 'q'); add('itsabook', "It's a book.", 'إِنَّهُ كِتاب', '📕', 'ans');
['triangle', 'circle', 'star', 'rectangle', 'diamond', 'square'].forEach(s => add('its_' + s, `It's a ${s}.`, 'إِنَّهُ ' + EV[s].ar, EV[s].pic, 'sign'));
add('whatcolor', 'What color is it?', 'ما لَوْنُه؟', '🎨❓', 'q'); add('whatcolors', 'What color are they?', 'ما أَلْوانُها؟', '🎨🎨❓', 'q');
add('cowcolor', "It's black and white.", 'لَوْنُهُ أَبْيَضُ وَأَسْوَد', '🐄', 'animcol'); add('parrotcolor', "They're yellow and orange.", 'لَوْنُها أَصْفَرُ وَبُرْتُقالِيّ', '🦜🦜', 'animcol'); add('itsacow', "It's a cow.", 'إِنَّها بَقَرَة', '🐄', 'anim'); add('theyparrots', "They're parrots!", 'إِنَّها بَبَّغاوات', '🦜🦜', 'anim'); add('itsabear', "It's a bear.", 'إِنَّهُ دُبّ', '🐻', 'anim'); add('bearcolor', "It's brown.", 'لَوْنُهُ بُنِّيّ', '🐻', 'animcol'); add('frogcolor', "It's green.", 'لَوْنُهُ أَخْضَر', '🐸', 'animcol');
Object.keys(COL).forEach(c => add('thisis_' + c, `This is ${c}.`, 'هذا ' + EV[c].ar, 'col:' + c, 'thiscol'));
Object.assign(REPLY, { howhe: ['hesten', 'shesnine', 'myname'], howshe: ['shesnine', 'hesten', 'fine'], whatthat: ['itsabook', 'imsix', 'goodbye'], whatcolor: ['cowcolor', 'imten', 'fine'], whatcolors: ['parrotcolor', 'nametom', 'seven'], tsaeed: ['nice', 'goodbye', 'imsix'], tbadr: ['nice', 'seven', 'goodbye'], tasma: ['nice', 'okay', 'imten'] });

/* ---------- activities ---------- */
// put the words of a sentence in order, left to right
ph('en.build', 'اسْمَعْ، وَرَتِّبِ الكَلِماتِ مِنَ اليَسارِ إلى اليَمين');
function actBuild(stage, ids, api) {
  let m = 0, at = 0; const id = pick(ids), words = EV[id].en.split(' '); enAsk(stage, 'en.w.' + id, 'en.build', 'رتّب الجملة من اليسار إلى اليمين');
  const ar = area(stage), pc = el('button', 'bubble big', fit(EV[id].pic, 84)); pc.onclick = () => say('en.w.' + id); const line = el('div', 'sline'), pool = el('div', 'sline pool'); ar.append(pc, line, pool);
  const slots = words.map(() => { const s = el('span', 'wd blank', '&nbsp;'); line.append(s); return s; }); slots[0].classList.add('cur');
  shuffle(words.map((w, i) => i)).forEach(i => { const b = el('button', 'wd', words[i]); b.onclick = async () => {
    if (b.dataset.u) return; if (words[i] !== words[at]) { m++; wrong(b); return; }
    b.dataset.u = 1; b.style.visibility = 'hidden'; slots[at].className = 'wd'; slots[at].textContent = words[at]; fx('pop'); at++;
    if (at < words.length) slots[at].classList.add('cur'); else { fx('ok'); say('en.w.' + id); setTimeout(() => api.done(m), 1700); }
  }; pool.append(b); });
}
// tap the letters in order (forwards or backwards)
ph('en.abcgo', 'المِسِ الحُروفَ بِالتَّرْتيب'); ph('en.abcback', 'المِسِ الحُروفَ بِالتَّرْتيبِ مِنَ الآخِرِ إلى الأَوَّل');
function actAbc(stage, range, mode, api) {
  let m = 0, at = 0; const back = mode === 'back', up = range[0] < 'a', a = ABC.indexOf(range[0].toLowerCase()), b = ABC.indexOf(range[1].toLowerCase()), L = ABC.slice(a, b + 1).map(x => up ? x.toUpperCase() : x); if (back) L.reverse();
  askBar(stage, back ? 'en.abcback' : 'en.abcgo', back ? `المس من ${enTxt(L[0])} رجوعًا إلى ${enTxt(L.at(-1))}` : `المس من ${enTxt(L[0])} إلى ${enTxt(L.at(-1))}`);
  const ar = area(stage), line = el('div', 'abcline', L.map(() => '<span></span>').join('')), g = el('div', 'abcgrid'); ar.append(line, g);
  shuffle(L).forEach(x => { const t = el('button', 'abtn', x); t.onclick = () => { if (t.dataset.u) return; say('en.ln.' + x.toLowerCase()); if (x !== L[at]) { m++; wrong(t); return; } t.dataset.u = 1; t.classList.add('used'); line.children[at].textContent = x; line.children[at].classList.add('on'); fx('pop'); if (++at === L.length) { setTimeout(praise, 700); setTimeout(() => api.done(m), 1000); } }; g.append(t); });
}
// match words with pictures
ph('en.pairs', 'صِلْ كُلَّ كَلِمَةٍ بِصورَتِها. المِسِ الكَلِمَةَ ثُمَّ الصّورَة');
function actPairs(stage, group, api) {
  let m = 0, left = 4, sel = null; const GR = { aj: 'apple bear cow duck egg fish goat hat ink jet'.split(' ') }, ids = shuffle(GR[group] || VOCAB.filter(v => v[4] === group).map(v => v[0])).slice(0, 4); askBar(stage, 'en.pairs', 'المس الكلمة ثم صورتها'); const ar = area(stage), g = el('div', 'pairs'), W = el('div', 'pcol'), P = el('div', 'pcol'); g.append(W, P); ar.append(g);
  shuffle(ids).forEach(id => { const b = el('button', 'pw', enTxt(group === 'aj' ? EV[id].en.toUpperCase() : EV[id].en)); b.onclick = () => { if (b.dataset.u) return; say('en.w.' + id); [...W.children].forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = { id, b }; }; W.append(b); });
  shuffle(ids).forEach(id => { const b = el('button', 'pw', picHtml(EV[id].pic, 44)); b.setAttribute('aria-label', EV[id].en); b.onclick = () => { if (b.dataset.u) return; if (!sel) { say('en.w.' + id); return; } if (sel.id !== id) { m++; wrong(b); return; } [b, sel.b].forEach(x => { x.dataset.u = 1; x.classList.remove('sel'); x.classList.add('good'); }); sel = null; fx('pop'); if (!--left) { praise(); api.done(m); } }; P.append(b); });
}
// near or far: This is … / That's …
ph('en.near', 'هَلِ الشَّيْءُ قَريبٌ مِنَ الوَلَدِ أَمْ بَعيد؟ اخْتَرِ الجُمْلَة');
function actNear(stage, api) {
  let m = 0; const id = pick('apple eraser pen orangefruit book pencil'.split(' ')), far = !!rnd(2), right = (far ? 'that_' : 'this_') + id; askBar(stage, 'en.near', 'قريب أم بعيد؟ اختر الجملة الصحيحة'); const ar = area(stage);
  ar.append(el('div', 'nearbox' + (far ? ' far' : ''), `<span class="kid">🧒</span><span class="ob">${picHtml(EV[id].pic, far ? 44 : 72)}</span>`)); const list = el('div', 'replies'); ar.append(list);
  shuffle(['this_' + id, 'that_' + id]).forEach(k => { const b = el('button', 'reply', `<span>${enTxt(EV[k].en)}</span>`); b.onclick = () => { say('en.w.' + k); if (k === right) { b.classList.add('good'); fx('ok'); setTimeout(() => api.done(m), 1300); } else { m++; wrong(b); } }; list.append(b); });
}
// How many claps?
ph('en.claps', 'كَمْ تَصْفيقَة؟ اسْمَعْ وَعُدّ'); ph('en.howmany', 'How many claps?', 'en');
function actClaps(stage, api) {
  let m = 0, tok = 0; const n = 2 + rnd(6); enAsk(stage, 'en.howmany', 'en.claps', 'How many claps? اضغط واسمع'); const ar = area(stage), b = el('button', 'bubble big', '<span style="font-size:110px;line-height:1.1">👏</span>'); b.setAttribute('aria-label', 'اسمع التصفيق'); ar.append(b);
  const play = async () => { const t = ++tok; for (let i = 0; i < n; i++) { if (t !== tok || !b.isConnected) return; fx('tap'); b.classList.add('clap'); await wait(170); b.classList.remove('clap'); await wait(430); } }; b.onclick = play; setTimeout(() => { if (b.isConnected && !tok) play(); }, 4200);
  const og = el('div', 'opts'); ar.append(og); shuffle([n, ...shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(x => x !== n && Math.abs(x - n) < 4)).slice(0, 2)]).forEach(v => { const o = el('button', 'opt', `<span dir="ltr" style="${EN_FONT};font-size:58px;font-weight:700">${v}</span>`); o.onclick = () => { say('en.w.n' + v); if (v === n) { tok++; o.classList.add('good'); setTimeout(praise, 800); api.done(m); } else { m++; wrong(o); } }; og.append(o); });
}
// count monkeys down, or camels up, saying each number in English
ph('en.mon', 'المِسْ قِرْدًا لِيَنْزِلَ مِنَ السَّرير'); ph('en.cam', 'المِسِ الجِمالَ وَعُدَّ بِالإِنْجليزِيَّة'); ph('en.nomon', 'No more monkeys!', 'en');
function actCount(stage, k, api) {
  const mon = k === 'monkeys', N = mon ? 5 : 10; let c = 0, over = false; askBar(stage, mon ? 'en.mon' : 'en.cam', mon ? 'المس قردًا لينزل من السرير' : 'المس الجمال وعُدّ بالإنجليزية'); const ar = area(stage), bx = el('div', 'scene cnt' + (mon ? ' bed' : '')), big = el('div', 'bigq', mon ? '5' : '0'); big.dir = 'ltr'; ar.append(bx, big);
  for (let i = 0; i < N; i++) { const b = el('button', 'mk1', mon ? '🐒' : '🐪'); b.setAttribute('aria-label', mon ? 'monkey' : 'camel'); b.onclick = () => { if (b.dataset.u || over) return; b.dataset.u = 1; c++; fx('pop'); if (mon) { b.classList.add('fall'); big.textContent = N - c; say(c === N ? 'en.nomon' : 'en.w.n' + (N - c)); } else { b.append(el('span', 'bd', String(c))); big.textContent = c; say('en.w.n' + c); } if (c === N) { over = true; setTimeout(praise, 1500); setTimeout(() => api.done(0), 1800); } }; bx.append(b); }
}
// first page of the workbook: English goes left to right, the book opens from the left
ph('en.dir', 'الإِنْجليزِيَّةُ نَكْتُبُها وَنَقْرَؤُها مِنَ اليَسارِ إلى اليَمين. المِسِ النِّقاطَ بِالتَّرْتيب'); ph('en.dirbad', 'نَبْدَأُ مِنَ اليَسار'); ph('en.openbook', 'أَيْنَ نَبْدَأُ الكِتابَةَ بِالإِنْجليزِيَّة؟');
function actDir(stage, mode, api) {
  let m = 0, at = 0; const ar = document.createDocumentFragment();
  if (mode === 'side') { askBar(stage, 'en.openbook', 'من أين نبدأ الكتابة بالإنجليزية؟'); const a = area(stage), bk = el('div', 'bubble big', '<svg viewBox="0 0 220 120" width="260" height="142"><path d="M110 18C80 4 40 4 10 14V108C40 98 80 98 110 112C140 98 180 98 210 108V14C180 4 140 4 110 18Z" fill="#fff" stroke="#2F7CF6" stroke-width="4"/><path d="M110 18V112" stroke="#2F7CF6" stroke-width="3"/><g stroke="#C9D7F2" stroke-width="3">' + [34, 50, 66, 82].map(y => `<path d="M24 ${y}H96M124 ${y}H196"/>`).join('') + '</g></svg>'), an = el('div', 'answers'); an.dir = 'ltr'; a.append(bk, an); [['⬅️ اليسار', 1], ['اليمين ➡️', 0]].forEach(([t, ok]) => { const b = el('button', 'ans', t); b.onclick = () => { if (ok) { b.classList.add('good'); praise(); api.done(m); } else { m++; wrong(b); say('en.dirbad'); } }; an.append(b); }); return; }
  askBar(stage, 'en.dir', 'المس النقاط من اليسار إلى اليمين'); const a = area(stage), rows = el('div', 'dots'); a.append(rows, ar);
  for (let i = 0; i < 12; i++) { const b = el('button', 'dt'); b.setAttribute('aria-label', 'نقطة ' + (i + 1)); b.onclick = () => { if (b.dataset.u) return; if (i !== at) { m++; wrong(b); say('en.dirbad'); return; } b.dataset.u = 1; b.classList.add('on'); fx('tap'); if (++at === 12) { praise(); api.done(m); } }; rows.append(b); }
}
// yes / no about a sentence and a picture
ph('en.true', 'اسْمَعِ الجُمْلَة. هَلِ الصّورَةُ صَحيحَة؟');
function actTrue(stage, group, api) {
  let m = 0; const P = VOCAB.filter(v => v[4] === group).map(v => v[0]), id = pick(P), ok = !!rnd(2), other = pick(P.filter(x => x !== id && EV[x].pic !== EV[id].pic)); enAsk(stage, 'en.w.' + id, 'en.true', enTxt(EV[id].en)); const ar = area(stage), p = el('button', 'bubble big', fit(EV[ok ? id : other].pic, 120)); p.onclick = () => say('en.w.' + id); ar.append(p); const an = el('div', 'answers'); ar.append(an);
  [['✓ Yes', true], ['✗ No', false]].forEach(([t, v]) => { const b = el('button', 'ans', enTxt(t)); b.onclick = () => { if (v === ok) { b.classList.add('good'); praise(); api.done(m); } else { m++; wrong(b); say('en.w.' + id); } }; an.append(b); });
}
const GN = { class: 'جمل الفصل', card: 'بطاقة الاسم', meet: 'التعريف بالعائلة', touch: 'المس…', who: 'كم عمره؟', sign: 'الأشكال', thiscol: 'الألوان', animcol: 'ألوان الحيوانات', anim: 'الحيوانات', dict: 'قاموس الصور', body: 'أجزاء الجسم', aj: 'الكلمات A–J', color: 'الألوان', shape: 'الأشكال', family: 'العائلة', obj: 'أدوات المدرسة', age2: 'العمر' };
const reg = (k, f, name) => { ACTS['en:' + k] = p => (st, api) => f(st, p, api); NAMES['en:' + k] = p => 'English: ' + name(p); };
reg('build', (s, p, a) => actBuild(s, p.slice(1), a), p => 'ترتيب جملة'); reg('abc', (s, p, a) => actAbc(s, p[1], p[2], a), p => `ترتيب الحروف ${p[1][0]}–${p[1][1]}` + (p[2] === 'back' ? ' بالعكس' : ''));
reg('pairs', (s, p, a) => actPairs(s, p[1], a), p => 'توصيل: ' + (GN[p[1]] || p[1])); reg('near', (s, p, a) => actNear(s, a), () => 'This أو That'); reg('claps', (s, p, a) => actClaps(s, a), () => 'عدّ التصفيق'); reg('count', (s, p, a) => actCount(s, p[1], a), p => p[1] === 'monkeys' ? 'العدّ التنازلي ٥–٠' : 'العدّ ١–١٠');
reg('dir', (s, p, a) => actDir(s, p[1], a), () => 'اتجاه الكتابة'); reg('true', (s, p, a) => actTrue(s, p[1], a), p => 'صح أو خطأ: ' + (GN[p[1]] || p[1])); reg('pick2', (s, p, a) => actEnPick(s, p[1], a), p => GN[p[1]] || p[1]);

/* ---------- lessons ---------- */
EN_UNITS[7] = { t: 'Picture Dictionary', p: 'ص 51–55', cls: 'e7' };
[['Getting Ready', '61–62'], ['My Friends', '63–70'], ['My Body', '71–78'], ['My Family', '79–86'], ['How Old Are You?', '87–94'], ["What's This? What's That?", '95–102']].forEach(([t, p], i) => { EN_UNITS[8 + i] = { t: i ? `Workbook ${i}: ${t}` : 'Workbook: ' + t, p: 'ص ' + p, cls: 'e' + i }; });
const push = (...a) => EN_LESSONS.push(EL(...a));
push('ed-1', 7, 'D1', 'apple, bear, bed, camels…', 'قاموس الصور ١', '52–53', ['bed', 'camels', 'finger', 'hand'], ['pairs.aj', 'pick2.dict', 'pairs.dict', 'pick2.dict'], 'pairs.dict');
push('ed-2', 7, 'D2', 'hat, knee, monkey, rainbow…', 'قاموس الصور ٢', '54–55', ['rainbow', 'parrots'], ['pairs.body', 'pick2.dict', 'pairs.shape', 'pairs.color'], 'pairs.body');
push('ed-3', 7, 'D3', 'Word List', 'قائمة الكلمات', '51', ['friend', 'family', 'doctor'], ['pairs.family', 'pairs.obj', 'pick2.dict', 'pairs.dict'], 'pairs.aj');
push('ew-0', 8, '✏️', 'Left to right', 'من اليسار إلى اليمين', '61–62', null, ['dir.dots', 'dir.side', 'pick.class', 'dir.dots']);
// goal g is on page 62 + g; every goal in the workbook ends with a letter to trace
const G = (g, u, t, ta, cards, acts, ch) => push('ew-' + g, u, String(g), t, ta, String(62 + g), cards, acts, ch);
G(1, 9, "What's your name?", 'ما اسمك؟', ['nametom'], ['reply.whatsname', 'build.nametom.whatsname', 'trace.A'], 'build.whatsname');
G(2, 9, 'Hello!', 'مرحبًا!', null, ['reply.hello', 'pick.greet', 'trace.B'], 'reply.whatsname');
G(3, 9, 'Hello and Good-bye', 'مرحبًا ومع السلامة', null, ['pick.greet', 'reply.goodbye', 'trace.C'], 'build.seeyou');
G(4, 9, 'How are you?', 'كيف حالك؟', null, ['reply.howareyou', 'build.howareyou.fine', 'trace.D'], 'build.fine');
G(5, 9, 'orange, green, purple, white, brown', 'الألوان', null, ['pick.color', 'pairs.color', 'pick.color', 'trace.E'], 'pairs.color');
G(6, 9, 'This is purple.', 'هذا بنفسجي', ['thisis_pink', 'thisis_black', 'thisis_purple'], ['true.thiscol', 'build.thisis_pink.thisis_black.thisis_purple', 'true.thiscol', 'trace.F'], 'pick2.thiscol');
G(7, 9, 'Alphabet chant: Aa–Zz', 'ترتيب الحروف', null, ['abc.AI.go', 'abc.JR.go', 'abc.SZ.go', 'trace.G'], 'letter.next');
G(8, 9, 'My name card', 'بطاقة اسمي', ['namemona', 'namecard'], ['build.namecard', 'pick2.card', 'build.namemona.nametom', 'trace.H'], 'pick2.card');
G(9, 10, 'Open your eyes!', 'افتح عينيك!', null, ['pick.action', 'build.openeyes.closeeyes', 'pick.action', 'trace.I'], 'build.raisehands.clap');
G(10, 10, 'Okay!', 'حسنًا!', null, ['reply.closeeyes', 'pick.action', 'trace.J'], 'build.clap.raisehands');
G(11, 10, 'Head, shoulders…', 'أجزاء الجسم', null, ['pairs.body', 'pick.body', 'pairs.body', 'trace.K'], 'pairs.body');
G(12, 10, 'Touch your nose.', 'المس أنفك', ['touchhead', 'touchnose', 'touchmouth', 'touchshoulders', 'touchknees', 'touchtoes'], ['pick2.touch', 'build.touchnose.touchhead.touchtoes', 'pick2.touch', 'trace.L'], 'build.touchmouth.touchshoulders.touchknees');
G(13, 10, 'Please make a line.', 'اصنعوا صفًا', null, ['pick.instr', 'build.standup.makeline.sitdown', 'trace.M'], 'build.makecircle.makeline');
G(14, 10, 'Please come to the front.', 'تعال إلى الأمام', null, ['pick.instr', 'build.front', 'trace.N'], 'build.goback');
G(15, 10, 'a to z', 'من a إلى z', null, ['abc.ai.go', 'abc.jr.go', 'abc.sz.go', 'trace.O'], 'letter.match');
G(16, 10, 'z to a: backwards!', 'الحروف بالعكس', null, ['abc.af.back', 'abc.gm.back', 'abc.uz.back', 'trace.P'], 'abc.nt.back');
G(17, 11, 'This is my brother, Badr.', 'هذا أخي بدر', ['tbadr', 'tasma'], ['reply.tbadr', 'reply.tasma', 'build.tbadr.tasma', 'trace.Q'], 'build.nice');
G(18, 11, 'This is my friend, Saeed.', 'هذا صديقي سعيد', ['tsaeed'], ['reply.tsaeed', 'build.tsaeed', 'reply.nice', 'trace.R'], 'build.nicetoo');
G(19, 11, 'Jumping on the bed!', 'القفز على السرير', ['nomore'], ['count.monkeys', 'build.nomore', 'trace.S'], 'pick.num5');
G(20, 11, 'Five little monkeys', 'خمسة قرود صغيرة', null, ['count.monkeys', 'pick.num5', 'pick.num5', 'trace.T'], 'pick.num5');
G(21, 11, 'Finger family game', 'لعبة عائلة الأصابع', null, ['pairs.family', 'pick.family', 'trace.U'], 'pairs.family');
G(22, 11, 'This is my Mom.', 'هذه أمي', ['tmom', 'tdad', 'tgrandpa', 'tgrandma'], ['pick2.meet', 'true.meet', 'build.tmom.tdad.tgrandma.tgrandpa', 'trace.V'], 'pick2.meet');
G(23, 11, 'A says a, a, apple', 'أصوات A–E', null, ['phon.AE', 'phon.AE', 'phon.AE', 'trace.W'], 'phon.AE');
G(24, 11, 'Air writing', 'الكتابة في الهواء', null, ['trace.X', 'trace.Y', 'trace.Z', 'phon.AE'], 'letter.listenU');
G(25, 12, "I'm six years old.", 'عمري ست سنوات', ['imsix'], ['build.imsix.seven', 'reply.howold', 'trace.a'], 'build.imten');
G(26, 12, 'How old are you?', 'كم عمرك؟', null, ['reply.howold', 'build.howold', 'pick.num', 'trace.b'], 'build.howold');
G(27, 12, 'One little, two little… camels', 'عدّ الجمال', null, ['count.camels', 'pick.num', 'trace.c'], 'pick.num');
G(28, 12, 'How many claps?', 'كم تصفيقة؟', null, ['claps', 'claps', 'pick.num', 'trace.d'], 'claps');
G(29, 12, 'Shapes', 'الأشكال', null, ['pairs.shape', 'pick.shape', 'trace.e'], 'pairs.shape');
G(30, 12, "It's a triangle.", 'إنه مثلث', ['its_triangle', 'its_circle', 'its_star'], ['true.sign', 'build.its_triangle.its_star.its_diamond', 'true.sign', 'trace.f'], 'pick2.sign');
G(31, 12, 'fish, goat, hat, ink, jet', 'أصوات F–J', null, ['phon.FJ', 'phon.FJ', 'phon.FJ', 'trace.g'], 'phon.FJ');
G(32, 12, 'Phonics A–J', 'أصوات A–J', null, ['phon.AJ', 'pairs.aj', 'phon.AJ', 'trace.h'], 'pairs.aj');
G(33, 13, "What's this? What's that?", 'ما هذا؟ ما ذلك؟', ['whatthat', 'itsabook'], ['reply.whatsthis', 'reply.whatthat', 'build.whatsthis.whatthat', 'trace.i'], 'build.itsabook');
G(34, 13, "This is an apple. That's a book.", 'قريب وبعيد', ['this_apple', 'that_book'], ['near', 'near', 'build.this_apple.that_eraser.this_pen', 'near', 'trace.j'], 'near');
G(35, 13, 'How old is he?', 'كم عمره؟', ['howhe', 'howshe', 'hesten', 'shesten', 'weten', 'theyten'], ['reply.howhe', 'reply.howshe', 'pick2.who', 'trace.k'], 'pick2.who');
G(36, 13, "We're ten. He's nine.", 'أعمارنا وأعمارهم', ['hesnine', 'shesnine'], ['pick2.who', 'true.who', 'build.hesnine.shesnine.weten.theyten', 'trace.l'], 'pick2.who');
G(37, 13, 'What color is it?', 'ما لونه؟', ['whatcolor', 'cowcolor', 'itsacow'], ['yesno', 'reply.whatcolor', 'build.cowcolor', 'trace.m'], 'yesno');
G(38, 13, "They're parrots!", 'إنها ببغاوات!', ['whatcolors', 'parrotcolor', 'theyparrots'], ['reply.whatcolors', 'true.animcol', 'build.parrotcolor.theyparrots', 'trace.n'], 'true.animcol');
G(39, 13, 'APPLE to INK', 'توصيل الكلمات بالصور', null, ['pairs.aj', 'pairs.aj', 'pairs.aj', 'trace.o'], 'pairs.aj');
G(40, 13, '_AT, _ISH, _EAR…', 'الحرف الناقص', null, ['phon.AJ', 'phon.AJ', 'phon.AJ', 'phon.AJ', 'trace.p'], 'phon.AM');
A.SUBJECTS.en.sub = 'كتاب الطالب وكتاب النشاط، الجزء الأول';
A.SUBJECTS.en.note = 'الدروس تنفتح بالترتيب. دروس كتاب الطالب أولًا، ثم قاموس الصور، ثم كتاب النشاط (Workbook) بأهدافه الأربعين. كل درس مكتوب عليه صفحاته في كتاب We Can! 1 (الجزء الأول).';
// the dictionary and the workbook can be opened without finishing the Student Book first
EN_LESSONS.forEach(l => { if (l.id === 'ed-1' || l.id === 'ew-0') l.free = true; });
{ const e = A.SUBJECTS.en; delete A.SUBJECTS.en; A.SUBJECTS.en = e; } // tab order: math, science, English
});
