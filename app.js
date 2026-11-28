/* رياضيات أولى — offline learning games for Grade 1 Math (Saudi), Units 1–2.
   No network, no analytics: everything stays in this browser (localStorage + IndexedDB). */
(() => {
'use strict';

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const WORDS = ['صِفْر', 'واحِد', 'اثْنان', 'ثَلاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة'];
const WORDS_PLAIN = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة'];
const star = on => `<svg viewBox="0 0 24 24"><use href="#i-${on ? 'star' : 'star0'}"/></svg>`;
const icon = id => `<svg viewBox="0 0 24 24"><use href="#i-${id}"/></svg>`;

/* ---------- storage ---------- */
const KEY = 'g1math.v1';
const S = (() => {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  d = Object.assign({ stars: 0, lessons: {}, sr: {}, session: 0, music: 35, voice: 90, rate: 0.85, unlockAll: false }, d || {});
  return d;
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- objects & pictures ---------- */
const COLORS = { red: '#EF6B6B', blue: '#5B9BEF', yellow: '#F6C945', green: '#4FC489', purple: '#A78BFA', orange: '#F7A14A' };
const COLOR_NAME = { red: 'الأحمر', blue: 'الأزرق', yellow: 'الأصفر', green: 'الأخضر', purple: 'البنفسجي', orange: 'البرتقالي' };
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(r * k); g = Math.round(g * k); b = Math.round(b * k); return `rgb(${Math.min(r, 255)},${Math.min(g, 255)},${Math.min(b, 255)})`; };
const SHAPES = {
  circle: c => `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="${c}" stroke="${shade(c, .8)}" stroke-width="3"/></svg>`,
  square: c => `<svg viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="48" rx="6" fill="${c}" stroke="${shade(c, .8)}" stroke-width="3"/></svg>`,
  triangle: c => `<svg viewBox="0 0 64 64"><path d="M32 7 L58 55 H6 Z" fill="${c}" stroke="${shade(c, .8)}" stroke-width="3" stroke-linejoin="round"/></svg>`,
  heart: c => `<svg viewBox="0 0 64 64"><path d="M32 56 C10 40 4 30 8 20 C12 10 26 9 32 20 C38 9 52 10 56 20 C60 30 54 40 32 56Z" fill="${c}" stroke="${shade(c, .8)}" stroke-width="3" stroke-linejoin="round"/></svg>`,
};
const SHAPE_NAME = { circle: 'الدائرة', square: 'المربع', triangle: 'المثلث', heart: 'القلب' };
const THINGS = {
  balloon: c => `<svg viewBox="0 0 64 64"><path d="M32 46 Q30 54 34 62" stroke="#999" stroke-width="2" fill="none"/><ellipse cx="32" cy="24" rx="17" ry="20" fill="${c}"/><path d="M29 44 h6 l-3 4z" fill="${shade(c, .8)}"/><ellipse cx="25" cy="16" rx="4" ry="6" fill="#fff" opacity=".45"/></svg>`,
  cup: c => `<svg viewBox="0 0 64 64"><path d="M46 24 h4 a8 8 0 0 1 0 16 h-5" stroke="${shade(c, .8)}" stroke-width="5" fill="none"/><path d="M12 14 H48 L44 54 a4 4 0 0 1-4 4 H20 a4 4 0 0 1-4-4Z" fill="${c}"/><rect x="10" y="11" width="40" height="6" rx="3" fill="${shade(c, .85)}"/></svg>`,
  shirt: c => `<svg viewBox="0 0 64 64"><path d="M22 8 L32 13 L42 8 L58 18 L52 30 L46 27 V56 H18 V27 L12 30 L6 18Z" fill="${c}" stroke="${shade(c, .8)}" stroke-width="2.5" stroke-linejoin="round"/><path d="M26 9 Q32 18 38 9" fill="none" stroke="${shade(c, .75)}" stroke-width="2.5"/></svg>`,
  cap: c => `<svg viewBox="0 0 64 64"><path d="M10 40 Q10 14 34 14 Q54 14 54 40Z" fill="${c}"/><path d="M8 40 H60 Q60 47 50 47 H8Z" fill="${shade(c, .8)}"/><circle cx="33" cy="14" r="3" fill="${shade(c, .7)}"/></svg>`,
};
const THING_KEYS = Object.keys(THINGS);
const KINDS = [
  { e: '🦆', pl: 'البَطّات' }, { e: '🐟', pl: 'الأَسْماك' }, { e: '🍎', pl: 'التُّفّاحات' }, { e: '⚽', pl: 'الكُرات' },
  { e: '🌼', pl: 'الأَزْهار' }, { e: '🐝', pl: 'النَّحْلات' }, { e: '🦋', pl: 'الفَراشات' }, { e: '🐻', pl: 'الدِّبَبَة' },
  { e: '🎈', pl: 'البالونات' }, { e: '🐑', pl: 'الخِراف' }, { e: '🐸', pl: 'الضَّفادِع' }, { e: '🚗', pl: 'السَّيّارات' },
  { e: '⭐', pl: 'النُّجوم' }, { e: '🐱', pl: 'القِطَط' }
];
const PAIRS = [['🐭', '🧀'], ['🐰', '🥕'], ['🐵', '🍌'], ['🐶', '🦴'], ['🐝', '🌸'], ['🐸', '🪰'], ['🐦', '🪱'], ['✏️', '📒'], ['🧁', '🕯️'], ['🐼', '🎋']];
const PRODUCE = {
  green: ['🥒', '🥦', '🍏', '🫑', '🥬', '🥝'], orange: ['🍊', '🥕', '🎃', '🍑'],
  red: ['🍎', '🍓', '🍒', '🍅', '🌶️'], yellow: ['🍌', '🍋', '🌽', '🧀', '🐤']
};
const BIGSMALL = ['🐘', '🚌', '🌳', '🐻', '🍉', '🏠', '🦒', '🐳'];

/* ---------- gazelle (Ghazal) ---------- */
function gazelle(level = 0, mood = 'happy') {
  const acc = [];
  if (level >= 1) acc.push(`<path d="M126 82 Q140 92 156 80 L158 89 Q140 103 124 91Z" fill="#EF6B6B"/><path d="M146 92 l5 17 l8-3 l-5-16z" fill="#E05656"/>`);
  if (level >= 2) acc.push(`<circle cx="136" cy="100" r="6" fill="#F6C945" stroke="#D9A520" stroke-width="2"/><circle cx="136" cy="102" r="1.6" fill="#8a6100"/>`);
  if (level >= 3) acc.push(`<g transform="translate(140 36)"><circle cx="0" cy="0" r="6" fill="#F28CB1"/><circle cx="12" cy="-4" r="6" fill="#F6C945"/><circle cx="24" cy="0" r="6" fill="#A78BFA"/><circle cx="36" cy="6" r="6" fill="#5B9BEF"/><circle cx="12" cy="-4" r="2" fill="#fff"/><circle cx="0" cy="0" r="2" fill="#fff"/><circle cx="24" cy="0" r="2" fill="#fff"/><circle cx="36" cy="6" r="2" fill="#fff"/></g>`);
  if (level >= 4) acc.push(`<path d="M150 70 l4 9 10 1-8 6 3 10-9-5-9 5 3-10-8-6 10-1z" fill="#F5B83D" transform="translate(-118 10)"/>`);
  const eye = mood === 'eat' ? `<path d="M151 54 q5 4 10 0" stroke="#2b1d12" stroke-width="3" fill="none" stroke-linecap="round"/>` : `<circle cx="156" cy="54" r="5.5" fill="#2b1d12"/><circle cx="158" cy="52" r="2" fill="#fff"/>`;
  const mouth = mood === 'eat' ? `<ellipse cx="176" cy="74" rx="4" ry="3" fill="#7a4a2a"/><path d="M178 72 l14 -6 l2 4 l-14 6z" fill="#5CC98A"/>` : `<path d="M170 73 q5 4 10 0" stroke="#7a4a2a" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 220 200" class="gz" role="img" aria-label="غزال">
    <ellipse cx="110" cy="188" rx="70" ry="8" fill="rgba(0,0,0,.08)"/>
    <rect x="62" y="122" width="9" height="62" rx="4.5" fill="#C98C55"/><rect x="80" y="126" width="9" height="58" rx="4.5" fill="#B97C47"/>
    <rect x="116" y="122" width="9" height="62" rx="4.5" fill="#C98C55"/><rect x="132" y="126" width="9" height="58" rx="4.5" fill="#B97C47"/>
    <rect x="62" y="178" width="9" height="7" rx="3" fill="#5a3a22"/><rect x="80" y="178" width="9" height="7" rx="3" fill="#5a3a22"/><rect x="116" y="178" width="9" height="7" rx="3" fill="#5a3a22"/><rect x="132" y="178" width="9" height="7" rx="3" fill="#5a3a22"/>
    <path d="M46 104 q-14 -6 -10 -18" stroke="#C98C55" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="112" rx="58" ry="30" fill="#D9A066"/>
    <ellipse cx="104" cy="124" rx="44" ry="14" fill="#F6E6CF"/>
    <path d="M58 104 q40 10 86 0" stroke="#A8693A" stroke-width="5" fill="none" opacity=".55"/>
    <path d="M128 100 Q134 70 146 58 L162 70 Q150 90 150 108Z" fill="#D9A066"/>
    <path d="M151 38 q-9 -18 -3 -30" stroke="#4a3426" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M163 36 q0 -20 9 -28" stroke="#4a3426" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="135" cy="42" rx="14" ry="7" fill="#C98C55" transform="rotate(-25 135 42)"/><ellipse cx="135" cy="42" rx="8" ry="3.5" fill="#F2C9A0" transform="rotate(-25 135 42)"/>
    <ellipse cx="160" cy="54" rx="24" ry="22" fill="#D9A066"/>
    <ellipse cx="174" cy="66" rx="14" ry="11" fill="#E8BB86"/>
    <path d="M148 46 q8 -6 16 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>
    ${eye}<circle cx="184" cy="64" r="2.6" fill="#4a3426"/>${mouth}
    <circle cx="146" cy="64" r="5" fill="#F2A08A" opacity=".55"/>
    ${acc.join('')}
  </svg>`;
}
const PET_LEVELS = [0, 10, 25, 45, 70];
const PET_ACC = [{ e: '🧣', n: 'وشاح', at: 10 }, { e: '🔔', n: 'جرس', at: 25 }, { e: '🌸', n: 'تاج زهور', at: 45 }, { e: '⭐', n: 'نجمة', at: 70 }];
const petLevel = () => PET_LEVELS.filter(x => S.stars >= x).length - 1;

/* ---------- voice (device TTS + optional parent recordings) ---------- */
const PH = {}; // id -> text (registry of every spoken phrase)
const ph = (id, text) => (PH[id] = text, id);
const PRAISE = [ph('praise.1', 'أَحْسَنْت!'), ph('praise.2', 'مُمْتاز!'), ph('praise.3', 'رائِع!'), ph('praise.4', 'شاطِر!')];
ph('retry', 'حاوِلْ مَرَّةً ثانِيَة');
ph('welcome', 'أَهْلًا! أنا غَزال. هَيّا نَلْعَبُ وَنَتَعَلَّم');
ph('lesson.done', 'أَحْسَنْت! انْتَهى الدَّرْس');
ph('trace.start', 'ابْدَأْ مِنَ النُّقْطَةِ الحَمْراءِ، وامْشِ مَعَ الأَسْهُم');
ph('trace.faint', 'اكْتُبِ الرَّقْمَ مَرَّةً ثانِيَة');
ph('trace.free', 'اكْتُبِ الرَّقْمَ وَحْدَك');
ph('trace.zero', 'الصِّفْرُ نُقْطَة. المِسِ النُّقْطَة');
ph('cards.next', 'اضْغَطْ على السَّهْمِ لِلْبِطاقَةِ التّالِيَة');
for (let n = 0; n <= 7; n++) ph('n.' + n, WORDS[n]);

let voices = [], arVoice = null;
const loadVoices = () => {
  if (!('speechSynthesis' in window)) return;
  voices = speechSynthesis.getVoices();
  arVoice = voices.find(v => /^ar[-_]SA/i.test(v.lang)) || voices.find(v => /^ar/i.test(v.lang)) || null;
};
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

const REC = {}; // id -> object URL (parent recordings)
let curAudio = null;
function say(id, opts = {}) {
  const text = PH[id] || id;
  stopVoice();
  duckMusic(true);
  return new Promise(res => {
    const end = () => { duckMusic(false); res(); };
    if (REC[id]) {
      curAudio = new Audio(REC[id]); curAudio.volume = S.voice / 100;
      curAudio.onended = end; curAudio.onerror = end; curAudio.play().catch(end);
      return;
    }
    if (!('speechSynthesis' in window)) return setTimeout(end, 300);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-SA'; if (arVoice) u.voice = arVoice;
    u.rate = opts.rate || S.rate; u.pitch = 1.08; u.volume = S.voice / 100;
    let done = false; const fin = () => { if (!done) { done = true; end(); } };
    u.onend = fin; u.onerror = fin;
    setTimeout(fin, 1200 + text.length * 140);
    speechSynthesis.speak(u);
  });
}
function stopVoice() { try { speechSynthesis.cancel(); } catch (e) {} if (curAudio) { curAudio.pause(); curAudio = null; } }

/* IndexedDB for recordings */
const idb = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    try { const r = indexedDB.open('g1math', 1); r.onupgradeneeded = () => r.result.createObjectStore('rec'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }
    catch (e) { rej(e); }
  }));
  const tx = (mode, fn) => open().then(db => new Promise((res, rej) => { const t = db.transaction('rec', mode); const st = t.objectStore('rec'); const q = fn(st); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
  return {
    put: (k, v) => tx('readwrite', s => s.put(v, k)),
    del: k => tx('readwrite', s => s.delete(k)),
    all: () => open().then(db => new Promise(res => { const out = {}; const t = db.transaction('rec'); const c = t.objectStore('rec').openCursor(); c.onsuccess = () => { const cur = c.result; if (cur) { out[cur.key] = cur.value; cur.continue(); } else res(out); }; c.onerror = () => res(out); }))
  };
})();
idb.all().then(all => { for (const k in all) REC[k] = URL.createObjectURL(all[k]); }).catch(() => {});

/* ---------- sound: soft generated music + effects (WebAudio, no files) ---------- */
let AC = null, musicGain = null, fxGain = null, musicOn = false, duck = 1;
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  AC = new C();
  const master = AC.createGain(); master.connect(AC.destination);
  musicGain = AC.createGain(); musicGain.gain.value = 0;
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
  const dl = AC.createDelay(); dl.delayTime.value = .38; const fb = AC.createGain(); fb.gain.value = .28;
  musicGain.connect(lp); lp.connect(master); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(master);
  fxGain = AC.createGain(); fxGain.gain.value = .5; fxGain.connect(master);
  setMusicVol(); startMusic();
}
function setMusicVol() { if (musicGain) musicGain.gain.setTargetAtTime((S.music / 100) * 0.16 * duck, AC.currentTime, .3); }
function duckMusic(on) { duck = on ? .35 : 1; setMusicVol(); }
const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
const CHORDS = [[0, 2, 4], [3, 5, 7], [4, 6, 1], [2, 4, 6]];
function note(freq, t, dur, gainNode, type = 'sine', vol = .5) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  o.connect(g); g.connect(gainNode); o.start(t); o.stop(t + dur + .05);
}
function startMusic() {
  if (musicOn) return; musicOn = true;
  let bar = 0; const beat = .6; let next = AC.currentTime + .2;
  const tick = () => {
    while (next < AC.currentTime + 1.5) {
      const ch = CHORDS[bar % 4];
      note(SCALE[ch[0]] / 2, next, beat * 7, musicGain, 'sine', .35);
      for (let i = 0; i < 8; i++) {
        if (Math.random() < .55) note(SCALE[pick(ch)] * (Math.random() < .3 ? 2 : 1), next + i * beat, 1.4, musicGain, 'triangle', .22);
      }
      next += beat * 8; bar++;
    }
  };
  tick(); setInterval(tick, 500);
}
function fx(kind) {
  if (!AC) return; const t = AC.currentTime;
  if (kind === 'ok') { note(659.25, t, .25, fxGain, 'sine', .5); note(987.77, t + .1, .4, fxGain, 'sine', .45); }
  else if (kind === 'bad') { note(220, t, .25, fxGain, 'triangle', .35); note(196, t + .12, .3, fxGain, 'triangle', .3); }
  else if (kind === 'tap') { note(880, t, .12, fxGain, 'sine', .25); }
  else if (kind === 'star') { [523, 659, 784, 1047].forEach((f, i) => note(f, t + i * .09, .5, fxGain, 'sine', .35)); }
  else if (kind === 'pop') { note(1200, t, .08, fxGain, 'sine', .2); }
}

/* ---------- curriculum ---------- */
const CARDS = {
  'vocab.sort': { word: 'التَّصْنيف', say: ph('c.sort', 'التَّصْنيف: نَجْمَعُ الأَشْياءَ المُتَشابِهَةَ مَعًا'), vis: () => `<div style="display:flex;gap:18px"><div style="display:flex;gap:4px;background:#fff;border-radius:16px;padding:8px">${SHAPES.circle(COLORS.red).replace('<svg', '<svg width="34"')}${SHAPES.circle(COLORS.red).replace('<svg', '<svg width="34"')}</div><div style="display:flex;gap:4px;background:#fff;border-radius:16px;padding:8px">${SHAPES.circle(COLORS.blue).replace('<svg', '<svg width="34"')}${SHAPES.circle(COLORS.blue).replace('<svg', '<svg width="34"')}</div></div>`, mean: 'نجمع الأشياء المتشابهة معًا' },
  'vocab.equal': { word: 'يُساوي', say: ph('c.equal', 'يُساوي: العَدَدُ نَفْسُه. لِكُلِّ واحِدٍ واحِد'), vis: () => rowsVis('🍎', 3, '🍐', 3), mean: 'العدد نفسه في المجموعتين' },
  'vocab.more': { word: 'أَكْثَرُ مِن', say: ph('c.more', 'أَكْثَرُ مِن: المَجْموعَةُ الّتي فيها عَدَدٌ أَكْبَر'), vis: () => rowsVis('🐑', 4, '🌾', 2), mean: 'الخراف أكثر من الحزم' },
  'vocab.less': { word: 'أَقَلُّ مِن', say: ph('c.less', 'أَقَلُّ مِن: المَجْموعَةُ الّتي فيها عَدَدٌ أَصْغَر'), vis: () => rowsVis('🐸', 2, '🪰', 4), mean: 'الضفادع أقل من الذباب' },
  'vocab.count': { word: 'أَعُدُّ', say: ph('c.count', 'أَعُدُّ: أَقولُ الأَعْدادَ بِالتَّرْتيب: واحِد، اثْنان، ثَلاثَة'), vis: () => `<div style="font-size:46px">🍎🍎🍎</div><div style="font-size:26px;font-weight:800;color:var(--blue)">١ ٢ ٣</div>`, mean: 'أقول الأعداد بالترتيب' },
  'vocab.number': { word: 'العَدَد', say: ph('c.number', 'العَدَدُ يُخْبِرُنا كَمْ شَيْئًا عِنْدَنا'), vis: () => `<div style="font-size:46px">⚽⚽</div><div class="dig" style="font-size:60px">٢</div>`, mean: 'يخبرنا كم شيئًا عندنا' },
};
for (let n = 0; n <= 5; n++) CARDS['num.' + n] = {
  word: WORDS[n], dig: AR(n), say: ph('c.n' + n, n === 0 ? 'صِفْر: لا شَيْء' : WORDS[n]),
  vis: () => n === 0 ? `<div style="font-size:64px;opacity:.9">🫙</div>` : `<div class="dots">${'<i></i>'.repeat(n)}</div><div style="font-size:42px">${'🦆'.repeat(n)}</div>`,
  mean: n === 0 ? 'لا شيء' : ''
};
function rowsVis(a, na, b, nb) { return `<div style="font-size:36px;line-height:1.2">${a.repeat(na)}</div><div style="width:70%;height:2px;background:var(--line)"></div><div style="font-size:36px;line-height:1.2">${b.repeat(nb)}</div>`; }

const LESSONS = [
  { id: '1-1', u: 1, t: 'التصنيف وفق خاصية واحدة', p: '٨–٩', cards: ['vocab.sort'], acts: ['sort.color', 'sort.shape', 'sort.size', 'sort.color', 'sort.shape'], ch: 'sort.color3' },
  { id: '1-2', u: 1, t: 'أحلّ المسألة: أمثّلها', p: '١٠–١١', acts: ['sort.produce', 'sort.shape', 'sort.produce', 'sort.size'], ch: 'sort.color3' },
  { id: '1-3', u: 1, t: 'التصنيف وفق أكثر من خاصية', p: '١٢–١٣', acts: ['sort.two', 'sort.two', 'sort.two', 'sort.two'], ch: 'sort.twosize' },
  { id: '1-4', u: 1, t: 'يساوي', p: '١٦–١٧', cards: ['vocab.equal'], acts: ['cmp.equal', 'cmp.equal', 'listen.equal', 'cmp.equal'], ch: 'cmp.equalbig' },
  { id: '1-5', u: 1, t: 'أكثر من، أقل من', p: '١٨–١٩', cards: ['vocab.more', 'vocab.less'], acts: ['cmp.more', 'cmp.less', 'listen.more', 'cmp.more', 'listen.less', 'cmp.less'], ch: 'cmp.mixbig' },
  { id: 'u1', u: 1, t: 'تحدّي الوحدة الأولى', p: '١٤–١٥ و ٢٠–٢٣', challenge: true, acts: ['sort.color', 'sort.two', 'cmp.equal', 'cmp.more', 'cmp.less', 'listen.more', 'sort.size', 'listen.equal'] },
  { id: '2-1', u: 2, t: 'الأعداد ١، ٢، ٣', p: '٢٦–٢٧', cards: ['vocab.count', 'num.1', 'num.2', 'num.3'], acts: ['count.1', 'count.2', 'count.3', 'listen.num.2', 'count.3', 'listen.num.1'], ch: 'countx.3' },
  { id: '2-2', u: 2, t: 'قراءة الأعداد ١، ٢، ٣ وكتابتها', p: '٢٨–٢٩', cards: ['vocab.number'], acts: ['write.1', 'write.2', 'write.3', 'listen.digit.2', 'listen.digit.3'], ch: 'writefree.2' },
  { id: '2-3', u: 2, t: 'العددان ٤، ٥', p: '٣٠–٣١', cards: ['num.4', 'num.5'], acts: ['count.4', 'count.5', 'listen.num.4', 'count.5', 'listen.num.5', 'count.4'], ch: 'countx.5' },
  { id: '2-4', u: 2, t: 'قراءة العددين ٤، ٥ وكتابتهما', p: '٣٤–٣٥', acts: ['write.4', 'write.5', 'listen.digit.4', 'listen.digit.5'], ch: 'writefree.4' },
  { id: '2-5', u: 2, t: 'أحلّ المسألة: أرسم صورة', p: '٣٦–٣٧', acts: ['build.3', 'build.5', 'build.2', 'build.4'], ch: 'build.1' },
  { id: '2-6', u: 2, t: 'قراءة العدد صفر وكتابته', p: '٣٨–٣٩', cards: ['num.0'], acts: ['count.0', 'write.0', 'count.2', 'count.0', 'listen.digit.0'], ch: 'countx.4' },
  { id: 'u2', u: 2, t: 'تحدّي الوحدة الثانية', p: '٣٢–٣٣ و ٤٠–٤٣', challenge: true, acts: ['count.3', 'write.5', 'listen.digit.4', 'build.4', 'count.0', 'numcmp', 'numcmp', 'writefree.3'] },
];
const UNITS = { 1: { t: 'الوحدة ١ · المقارنة والتصنيف', p: 'ص ٦–٢٣', cls: 'u1' }, 2: { t: 'الوحدة ٢ · الأعداد حتى ٥', p: 'ص ٢٤–٤٣', cls: 'u2' } };
const SKILL_NAME = s => {
  const [a, b, c] = s.split('.');
  const m = { 'sort.color': 'التصنيف حسب اللون', 'sort.shape': 'التصنيف حسب الشكل', 'sort.size': 'التصنيف حسب الحجم', 'sort.produce': 'تمثيل التصنيف', 'sort.two': 'التصنيف بخاصيتين', 'sort.color3': 'تصنيف بثلاث سلال', 'sort.twosize': 'لون وحجم', 'cmp.equal': 'يساوي', 'cmp.more': 'أكثر من', 'cmp.less': 'أقل من', 'cmp.equalbig': 'يساوي (أعداد أكبر)', 'cmp.mixbig': 'أكثر/أقل (أعداد أكبر)', 'listen.equal': 'كلمة يساوي', 'listen.more': 'كلمة أكثر من', 'listen.less': 'كلمة أقل من', numcmp: 'مقارنة عددين' };
  if (m[s]) return m[s];
  if (a === 'count') return 'عدّ ' + AR(b);
  if (a === 'countx') return 'عدّ نوع واحد حتى ' + AR(b);
  if (a === 'write') return 'كتابة ' + AR(b);
  if (a === 'writefree') return 'كتابة ' + AR(b) + ' بدون مساعدة';
  if (a === 'build') return 'رسم ' + AR(b) + ' أشياء';
  if (a === 'listen' && b === 'num') return 'سماع العدد ' + AR(c);
  if (a === 'listen' && b === 'digit') return 'قراءة الرقم ' + AR(c);
  return s;
};

/* ---------- spaced review (Leitner boxes) ---------- */
const GAP = [0, 1, 2, 4, 7, 12];
function srRecord(skill, ok) {
  const r = S.sr[skill] || (S.sr[skill] = { box: 1, due: 0, seen: 0, wrong: 0 });
  r.seen++;
  if (ok) r.box = Math.min(5, r.box + 1); else { r.box = 1; r.wrong++; }
  r.due = S.session + GAP[r.box];
}
function srPick(n, exclude = []) {
  const ids = Object.keys(S.sr).filter(k => !exclude.includes(k));
  if (!ids.length) return [];
  const scored = ids.map(k => { const r = S.sr[k]; const overdue = S.session - r.due; return { k, w: (overdue >= 0 ? 10 + overdue : 0) + (6 - r.box) ** 2 + r.wrong * 2 + Math.random() * 3 }; });
  scored.sort((a, b) => b.w - a.w);
  return scored.slice(0, n).map(x => x.k);
}

/* ---------- screens ---------- */
function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); $('#vol').classList.remove('on'); }
document.querySelectorAll('[data-home]').forEach(b => b.onclick = () => { fx('tap'); goHome(); });

function lessonState(i) {
  const L = LESSONS[i]; const st = S.lessons[L.id] || {};
  const prev = i === 0 ? true : !!(S.lessons[LESSONS[i - 1].id] || {}).done;
  return { L, stars: st.best || 0, done: !!st.done, open: S.unlockAll || prev || st.done };
}
function goHome() {
  stopVoice(); show('home');
  $('#starCount').textContent = AR(S.stars);
  $('#petMini').innerHTML = gazelle(petLevel());
  const box = $('#homeScroll'); box.innerHTML = '';
  const hello = el('div', 'hello', `<div style="width:92px;flex:none">${gazelle(petLevel())}</div><div><h1>رياضيات أولى</h1><div class="sub">الصف الأول · الفصل الدراسي الأول</div></div>`);
  box.append(hello);
  const anyDone = Object.keys(S.sr).length > 0;
  const quick = el('div', 'quick');
  const cb = el('button', 'qbtn', icon('cards') + 'بطاقاتي'); cb.onclick = () => { fx('tap'); playCards(); };
  const rb = el('button', 'qbtn', icon('loop') + 'مراجعة'); rb.disabled = !anyDone; rb.onclick = () => { fx('tap'); startReview(); };
  quick.append(cb, rb); box.append(quick);
  let nextMarked = false;
  [1, 2].forEach(u => {
    box.append(el('div', 'unit', `<h2>${UNITS[u].t}</h2><span>${UNITS[u].p}</span>`));
    const g = el('div', 'lessons ' + UNITS[u].cls);
    LESSONS.forEach((L, i) => {
      if (L.u !== u) return;
      const s = lessonState(i);
      const b = el('button', 'les' + (L.challenge ? ' ch' : '') + (s.open ? '' : ' lock'));
      if (s.open && !s.done && !nextMarked) { b.classList.add('next'); nextMarked = true; }
      b.innerHTML = `<div class="num">${L.challenge ? '★' : AR(L.id)}</div><div><div class="t">${L.t}</div><div class="pg">صفحة ${L.p} في الكتاب</div></div>
        <div class="stars">${[1, 2, 3].map(k => star(k <= s.stars)).join('')}</div><svg class="lk" viewBox="0 0 24 24"><use href="#i-lock"/></svg>`;
      b.setAttribute('aria-label', `${L.t}، صفحة ${L.p}`);
      b.onclick = () => { if (!s.open) { fx('bad'); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); say('lock'); return; } fx('tap'); startLesson(i); };
      g.append(b);
    });
    box.append(g);
  });
  box.append(el('p', 'note', 'الدروس تنفتح بالترتيب. كل درس مكتوب عليه صفحاته في كتاب الطالب (طبعة ١٤٤٤هـ).'));
  const nx = box.querySelector('.next'); if (nx) setTimeout(() => nx.scrollIntoView({ block: 'center', behavior: 'smooth' }), 200);
}
ph('lock', 'هذا الدَّرْسُ مُقْفَل. أَكْمِلِ الدَّرْسَ الّذي قَبْلَه');

/* ---------- session engine ---------- */
let SES = null;
function startLesson(i) {
  const L = LESSONS[i];
  const acts = L.acts.slice();
  const learned = new Set(LESSONS.slice(0, i).flatMap(x => x.acts));
  const reviews = srPick(2, acts).filter(k => learned.has(k) || S.sr[k]);
  const q = [];
  if (L.cards) q.push({ type: 'cards', cards: L.cards });
  acts.forEach((a, k) => { q.push({ skill: a }); if (k === 1 && reviews[0]) q.push({ skill: reviews[0], review: true }); });
  if (reviews[1]) q.push({ skill: reviews[1], review: true });
  if (L.ch) q.push({ skill: L.ch, challenge: true });
  runSession({ lesson: L, idx: i, queue: q });
}
function startReview() { const ks = srPick(6); runSession({ lesson: null, queue: ks.map(k => ({ skill: k, review: true })) }); }
function playCards() {
  const all = []; LESSONS.forEach((L, i) => { if (lessonState(i).done || S.unlockAll) (L.cards || []).forEach(c => all.push(c)); });
  const list = all.length ? all : ['vocab.sort'];
  runSession({ lesson: null, cardsOnly: true, queue: [{ type: 'cards', cards: list }] });
}
function runSession(s) {
  audioInit();
  S.session++; save();
  SES = Object.assign(s, { pos: 0, mistakes: 0, graded: 0 });
  show('play'); nextStep();
}
$('#closeBtn').onclick = () => { fx('tap'); SES = null; goHome(); };
function nextStep() {
  if (!SES) return;
  const q = SES.queue;
  $('#progBar').style.width = (SES.pos / q.length * 100) + '%';
  if (SES.pos >= q.length) return finish();
  const step = q[SES.pos];
  const stage = $('#stage'); stage.innerHTML = '';
  const api = {
    done: (m = 0) => {
      if (!SES) return;
      if (step.skill) { srRecord(step.skill, m === 0); SES.mistakes += Math.min(m, 3); SES.graded++; }
      save(); SES.pos++; setTimeout(nextStep, 650);
    },
    mistake: () => { fx('bad'); },
  };
  if (step.type === 'cards') return actCards(stage, step.cards, api);
  if (step.challenge) stage.append(el('div', 'chip', '👑 تحدّي'));
  else if (step.review) stage.append(el('div', 'chip', '🔁 مراجعة'));
  makeActivity(step.skill)(stage, api);
}
function finish() {
  const s = SES; SES = null;
  if (s.cardsOnly) return goHome();
  const m = s.mistakes, g = Math.max(1, s.graded);
  const stars = m <= Math.ceil(g * .15) ? 3 : m <= Math.ceil(g * .5) ? 2 : 1;
  const before = petLevel();
  S.stars += stars;
  if (s.lesson) { const st = S.lessons[s.lesson.id] || (S.lessons[s.lesson.id] = {}); st.done = true; st.best = Math.max(st.best || 0, stars); st.plays = (st.plays || 0) + 1; }
  save();
  show('result');
  $('#bigStars').innerHTML = [1, 2, 3].map(k => star(k <= stars)).join('');
  $('#resTitle').textContent = stars === 3 ? 'ممتاز!' : stars === 2 ? 'أحسنت!' : 'شاطر! جرّب مرة ثانية';
  $('#resPet').innerHTML = gazelle(petLevel(), 'eat');
  const after = petLevel();
  $('#resNote').textContent = after > before ? `غزال حصل على ${PET_ACC[after - 1].n} جديد ${PET_ACC[after - 1].e}` : `مجموع نجومك: ${AR(S.stars)}`;
  fx('star'); say('lesson.done');
  $('#resBtn').onclick = () => { fx('tap'); goHome(); };
}

/* ---------- shared UI ---------- */
function askBar(stage, phraseId, short) {
  const a = el('div', 'ask');
  const b = el('button', 'ib', icon('speak')); b.setAttribute('aria-label', 'أعد السؤال');
  b.onclick = () => { fx('tap'); say(phraseId); };
  a.append(b, el('div', 'q', short || PH[phraseId]));
  stage.append(a);
  setTimeout(() => say(phraseId), 250);
  return a;
}
let toastT = 0;
function praise() {
  fx('ok'); const id = pick(PRAISE); say(id);
  const t = $('#toast'); t.innerHTML = icon('check') + PH[id].replace(/[ً-ْ]/g, ''); t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 900);
}
function wrong(node) { fx('bad'); if (node) { node.classList.remove('shake'); void node.offsetWidth; node.classList.add('shake'); } }

/* drag-or-tap: calls onDrop(target) where target matched by selector at release point */
function dragTap(item, targetSel, onDrop, onTap) {
  let sx, sy, moved = false, id = null;
  item.addEventListener('pointerdown', e => {
    if (item.dataset.locked) return;
    e.preventDefault(); id = e.pointerId; item.setPointerCapture(id);
    sx = e.clientX; sy = e.clientY; moved = false;
    item.classList.remove('back');
  });
  item.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && Math.hypot(dx, dy) > 8) { moved = true; item.classList.add('drag'); }
    if (moved) {
      item.style.transform = `translate(${dx}px,${dy}px) scale(1.08)`;
      document.querySelectorAll(targetSel).forEach(t => t.classList.toggle('hot', hit(t, e.clientX, e.clientY)));
    }
  });
  const up = e => {
    if (e.pointerId !== id) return; id = null;
    document.querySelectorAll(targetSel).forEach(t => t.classList.remove('hot'));
    item.classList.remove('drag');
    if (!moved) { item.style.transform = ''; onTap && onTap(); return; }
    const tgt = [...document.querySelectorAll(targetSel)].find(t => hit(t, e.clientX, e.clientY));
    const ok = tgt ? onDrop(tgt) : false;
    if (!ok) { item.classList.add('back'); item.style.transform = ''; }
  };
  item.addEventListener('pointerup', up); item.addEventListener('pointercancel', up);
}
const hit = (t, x, y) => { const r = t.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };

/* ---------- activity factory ---------- */
function makeActivity(skill) {
  const [a, b, c] = skill.split('.');
  if (a === 'sort') return (st, api) => actSort(st, b, api);
  if (a === 'cmp') return (st, api) => actPair(st, b, api);
  if (a === 'count') return (st, api) => actCount(st, +b, false, api);
  if (a === 'countx') return (st, api) => actCount(st, 1 + rnd(+b), true, api);
  if (a === 'write') return (st, api) => actTrace(st, +b, [1, 2], api);
  if (a === 'writefree') return (st, api) => actTrace(st, +b, [3], api);
  if (a === 'listen') return (st, api) => actListen(st, b, c, api);
  if (a === 'build') return (st, api) => actBuild(st, +b, api);
  if (a === 'numcmp') return (st, api) => actNumCmp(st, api);
  return (st, api) => api.done(0);
}

/* ---------- 1) sort (سلة الترتيب) ---------- */
ph('sort.color', 'ضَعْ كُلَّ شَيْءٍ في السَّلَّةِ الّتي لَها اللَّوْنُ نَفْسُه');
ph('sort.shape', 'ضَعْ كُلَّ شَكْلٍ في السَّلَّةِ الّتي لَها الشَّكْلُ نَفْسُه');
ph('sort.size', 'ضَعِ الكَبيرَ مَعَ الكَبير، والصَّغيرَ مَعَ الصَّغير');
ph('sort.produce', 'ضَعِ الخُضارَ والفَواكِهَ في الكيسِ الّذي لَهُ اللَّوْنُ نَفْسُه');
ph('sort.two', 'ضَعْ ما يُشْبِهُ هذا الشَّكْلَ تَمامًا، في اللَّوْنِ والشَّكْل، في سَلَّةِ الصَّح');
ph('sort.twosize', 'ضَعْ ما يُشْبِهُ هذا تَمامًا، في اللَّوْنِ والحَجْم، في سَلَّةِ الصَّح');
function actSort(stage, by, api) {
  let bins = [], items = [], prompt = 'sort.' + by;
  if (by === 'color' || by === 'color3') {
    prompt = 'sort.color';
    const cols = shuffle(Object.keys(COLORS)).slice(0, by === 'color3' ? 3 : 2);
    bins = cols.map(c => ({ key: c, html: `<span style="width:46px;height:46px;border-radius:23px;background:${COLORS[c]};display:block;box-shadow:inset 0 -4px 0 rgba(0,0,0,.12)"></span>` }));
    const n = by === 'color3' ? 9 : 6;
    for (let i = 0; i < n; i++) { const c = cols[i % cols.length]; items.push({ key: c, html: THINGS[pick(THING_KEYS)](COLORS[c]) }); }
  } else if (by === 'shape') {
    const sh = shuffle(Object.keys(SHAPES)).slice(0, 2);
    bins = sh.map(s => ({ key: s, html: SHAPES[s]('none').replace(/fill="none"/, 'fill="#fff"').replace(/stroke="[^"]+"/, 'stroke="#8E8E93"') }));
    for (let i = 0; i < 6; i++) { const s = sh[i % 2]; items.push({ key: s, html: SHAPES[s](COLORS[pick(Object.keys(COLORS))]) }); }
  } else if (by === 'size') {
    const k = shuffle(BIGSMALL).slice(0, 3);
    bins = [{ key: 'big', html: `<span style="font-size:44px">${k[0]}</span><small>كبير</small>` }, { key: 'small', html: `<span style="font-size:22px">${k[0]}</span><small>صغير</small>` }];
    for (let i = 0; i < 6; i++) { const big = i % 2 === 0; items.push({ key: big ? 'big' : 'small', html: k[i % 3], small: !big }); }
  } else if (by === 'produce') {
    const cols = pick([['green', 'orange'], ['red', 'yellow']]);
    bins = cols.map(c => ({ key: c, html: `<svg viewBox="0 0 64 64"><path d="M12 22h40l-4 36H16z" fill="${COLORS[c]}"/><path d="M22 22v-6a10 10 0 0 1 20 0v6" stroke="${shade(COLORS[c], .7)}" stroke-width="4" fill="none"/></svg>` }));
    cols.forEach(c => shuffle(PRODUCE[c]).slice(0, 3).forEach(e => items.push({ key: c, html: e })));
  } else if (by === 'two' || by === 'twosize') {
    const c0 = pick(Object.keys(COLORS)), cOther = pick(Object.keys(COLORS).filter(c => c !== c0));
    if (by === 'two') {
      const s0 = pick(Object.keys(SHAPES)), sOther = pick(Object.keys(SHAPES).filter(s => s !== s0));
      var sampleHtml = SHAPES[s0](COLORS[c0]);
      items = [{ key: 'y', html: SHAPES[s0](COLORS[c0]) }, { key: 'y', html: SHAPES[s0](COLORS[c0]) }, { key: 'n', html: SHAPES[sOther](COLORS[c0]) }, { key: 'n', html: SHAPES[s0](COLORS[cOther]) }, { key: 'n', html: SHAPES[sOther](COLORS[cOther]) }, { key: Math.random() < .5 ? 'y' : 'n' }];
      if (!items[5].html) items[5].html = items[5].key === 'y' ? SHAPES[s0](COLORS[c0]) : SHAPES[pick(Object.keys(SHAPES))](COLORS[cOther]);
    } else {
      const t = pick(THING_KEYS);
      var sampleHtml = THINGS[t](COLORS[c0]), sampleSmall = false;
      items = [{ key: 'y', html: THINGS[t](COLORS[c0]) }, { key: 'y', html: THINGS[t](COLORS[c0]) }, { key: 'n', html: THINGS[t](COLORS[c0]), small: true }, { key: 'n', html: THINGS[t](COLORS[cOther]) }, { key: 'n', html: THINGS[t](COLORS[cOther]), small: true }, { key: 'n', html: THINGS[t](COLORS[c0]), small: true }];
    }
    bins = [{ key: 'y', html: icon('check') + '<small>يشبهه</small>' }, { key: 'n', html: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#C7C7CC"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg><small>لا يشبهه</small>` }];
    prompt = 'sort.' + by;
    askBar(stage, prompt);
    const smp = el('div', 'sample', `<span style="font-weight:800">مثل هذا:</span>`);
    const si = el('div', 'it', sampleHtml); smp.append(si); stage.append(smp);
  }
  if (!(by === 'two' || by === 'twosize')) askBar(stage, prompt);
  const area = el('div', 'area'); stage.append(area);
  const tray = el('div', 'tray'); const binsEl = el('div', 'bins'); binsEl.style.setProperty('--n', bins.length);
  area.append(tray, binsEl);
  let sel = null, left = items.length, m = 0;
  const binEls = bins.map(b => { const be = el('div', 'bin'); be.dataset.key = b.key; be.innerHTML = `<div class="lab">${b.html}</div><div class="in"></div>`; binsEl.append(be); return be; });
  const place = (node, be) => {
    if (node.dataset.key !== be.dataset.key) { wrong(node); m++; if (sel) { sel.classList.remove('sel'); sel = null; } return false; }
    fx('pop'); node.style.transform = ''; node.classList.remove('sel', 'drag', 'back'); node.dataset.locked = 1;
    be.querySelector('.in').append(node); left--; sel = null;
    if (left === 0) { praise(); api.done(m); }
    return true;
  };
  shuffle(items).forEach(it => {
    const n = el('div', 'it' + (it.small ? ' sm' : ''), it.html); n.dataset.key = it.key; tray.append(n);
    dragTap(n, '.bin', be => place(n, be), () => { fx('tap'); if (sel) sel.classList.remove('sel'); sel = n; n.classList.add('sel'); });
  });
  binEls.forEach(be => be.addEventListener('click', () => { if (sel) place(sel, be); }));
}

/* ---------- 2) pair & compare (وصّل الأزواج) ---------- */
ph('cmp.link', 'صِلْ كُلَّ واحِدٍ مِن فَوْق، بِواحِدٍ مِن تَحْت');
ph('cmp.qEqual', 'هَلِ المَجْموعَتانِ مُتَساوِيَتان؟');
ph('cmp.qMore', 'أَيُّ مَجْموعَةٍ أَكْثَر؟ المِسْها');
ph('cmp.qLess', 'أَيُّ مَجْموعَةٍ أَقَلّ؟ المِسْها');
function actPair(stage, mode, api) {
  const big = mode === 'equalbig' || mode === 'mixbig';
  const max = big ? 7 : 5;
  let q = mode === 'mixbig' ? pick(['more', 'less']) : mode === 'equalbig' ? 'equal' : mode;
  let n1 = 2 + rnd(max - 1), n2;
  if (q === 'equal') n2 = Math.random() < .55 ? n1 : Math.max(1, Math.min(max, n1 + pick([-2, -1, 1, 2])));
  else { do { n2 = 1 + rnd(max); } while (n2 === n1); }
  const [ea, eb] = pick(PAIRS);
  askBar(stage, 'cmp.link');
  const area = el('div', 'area'); stage.append(area);
  const box = el('div', 'pairbox'); area.append(box);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'pairsvg');
  const r1 = el('div', 'prow'), r2 = el('div', 'prow');
  box.append(r1, r2, svg);
  const mk = (row, e, n, side) => Array.from({ length: n }, () => { const it = el('div', 'it', e); it.dataset.side = side; row.append(it); return it; });
  const A = mk(r1, ea, n1, 'a'), B = mk(r2, eb, n2, 'b');
  const pairs = []; let sel = null, m = 0, phase = 1, tmp = null;
  const center = it => { const r = it.getBoundingClientRect(), b = box.getBoundingClientRect(); return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top]; };
  const line = (p, q2, cls) => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); l.setAttribute('x1', p[0]); l.setAttribute('y1', p[1]); l.setAttribute('x2', q2[0]); l.setAttribute('y2', q2[1]); if (cls) l.setAttribute('class', cls); svg.append(l); return l; };
  const redraw = () => { svg.innerHTML = ''; pairs.forEach(([x, y]) => line(center(x), center(y))); };
  const ro = new ResizeObserver(redraw); ro.observe(box);
  const target = Math.min(n1, n2);
  const link = (x, y) => {
    if (x.dataset.side === y.dataset.side || x.dataset.p || y.dataset.p) return false;
    const a = x.dataset.side === 'a' ? x : y, b = a === x ? y : x;
    a.dataset.p = b.dataset.p = 1; a.classList.add('done'); b.classList.add('done');
    pairs.push([a, b]); fx('pop'); redraw();
    if (pairs.length === target) setTimeout(ask2, 450);
    return true;
  };
  [...A, ...B].forEach(it => {
    let id = null, moved = false, sx = 0, sy = 0;
    it.addEventListener('pointerdown', e => { if (phase !== 1 || it.dataset.p) return; e.preventDefault(); id = e.pointerId; it.setPointerCapture(id); sx = e.clientX; sy = e.clientY; moved = false; });
    it.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return;
      if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) moved = true;
      if (moved) { const b = box.getBoundingClientRect(); if (tmp) tmp.remove(); tmp = line(center(it), [e.clientX - b.left, e.clientY - b.top], 'tmp'); }
    });
    const up = e => {
      if (e.pointerId !== id) return; id = null; if (tmp) { tmp.remove(); tmp = null; }
      if (!moved) {
        if (sel && sel !== it && link(sel, it)) { sel.classList.remove('sel'); sel = null; return; }
        if (sel) sel.classList.remove('sel'); sel = it; it.classList.add('sel'); fx('tap'); return;
      }
      const t = [...A, ...B].find(o => o !== it && hit(o, e.clientX, e.clientY));
      if (!t || !link(it, t)) { /* missed: ignore gently */ }
    };
    it.addEventListener('pointerup', up); it.addEventListener('pointercancel', up);
  });
  function ask2() {
    phase = 2; [...A, ...B].forEach(it => { if (!it.dataset.p) it.classList.add('left'); });
    stage.querySelector('.ask').remove();
    if (q === 'equal') {
      const a = askBar(stage, 'cmp.qEqual'); stage.insertBefore(a, area);
      const ans = el('div', 'answers');
      const yes = el('button', 'ans', '<b>=</b> يساوي'), no = el('button', 'ans', '<b>≠</b> لا يساوي');
      ans.append(yes, no); area.append(ans);
      const go = (btn, v) => { if ((n1 === n2) === v) { btn.classList.add('good'); praise(); ro.disconnect(); api.done(m); } else { m++; wrong(btn); } };
      yes.onclick = () => go(yes, true); no.onclick = () => go(no, false);
    } else {
      const a = askBar(stage, q === 'more' ? 'cmp.qMore' : 'cmp.qLess'); stage.insertBefore(a, area);
      [r1, r2].forEach(r => r.classList.add('pick'));
      const right = (q === 'more') === (n1 > n2) ? r1 : r2;
      [r1, r2].forEach(r => r.addEventListener('click', () => {
        if (phase !== 2) return;
        if (r === right) { phase = 3; r.classList.add('good'); praise(); ro.disconnect(); api.done(m); } else { m++; wrong(r); }
      }));
    }
  }
}

/* ---------- 3) count & touch (عُدّ والمس) ---------- */
KINDS.forEach((k, i) => ph('count.q.' + i, 'المِسْ كُلَّ واحِدٍ وَعُدّ. كَمْ عَدَدُ ' + k.pl + '؟'));
KINDS.forEach((k, i) => ph('count.qx.' + i, 'عُدَّ ' + k.pl + ' فَقَط. كَمْ عَدَدُها؟'));
ph('count.which', 'كَمْ عَدَدُها؟ اخْتَرِ الرَّقْم');
ph('count.zero', 'كَمْ سَمَكَةً في الحَوْض؟');
ph('count.only', 'لا، عُدَّ النَّوْعَ المَطْلوبَ فَقَط');
function actCount(stage, n, mixed, api) {
  let m = 0;
  const ki = rnd(KINDS.length), kind = KINDS[ki];
  if (n === 0) {
    askBar(stage, 'count.zero');
    const area = el('div', 'area'); stage.append(area);
    const sc = el('div', 'scene'); area.append(sc);
    sc.innerHTML = `<svg class="jar" viewBox="0 0 200 170"><ellipse cx="100" cy="160" rx="80" ry="8" fill="rgba(0,0,0,.08)"/><path d="M40 30 Q20 90 40 140 Q100 168 160 140 Q180 90 160 30Z" fill="#BFE6FF" stroke="#7CC4EE" stroke-width="5"/><path d="M42 60 Q100 74 158 60 Q172 100 158 138 Q100 162 42 138 Q28 100 42 60Z" fill="#7CC9F2" opacity=".6"/><ellipse cx="100" cy="30" rx="62" ry="10" fill="#E8F6FF" stroke="#7CC4EE" stroke-width="5"/></svg>`;
    choicesFor(area, 0, true);
    return;
  }
  askBar(stage, (mixed ? 'count.qx.' : 'count.q.') + ki, (mixed ? 'عُدّ ' : 'المس وعُدّ: كم ') + kind.e + '؟');
  const area = el('div', 'area'); stage.append(area);
  const sc = el('div', 'scene'); area.append(sc);
  let others = [];
  if (mixed) { const oi = pick(KINDS.map((_, i) => i).filter(i => i !== ki)); others = Array.from({ length: 1 + rnd(3) }, () => KINDS[oi].e); }
  const all = shuffle([...Array(n).fill(kind.e), ...others]);
  const cells = shuffle(Array.from({ length: 12 }, (_, i) => i)).slice(0, all.length);
  let counted = 0;
  all.forEach((e, i) => {
    const c = cells[i], col = c % 4, row = Math.floor(c / 4);
    const o = el('button', 'obj', e);
    o.style.left = (14 + col * 24 + (Math.random() * 8 - 4)) + '%';
    o.style.top = (20 + row * 30 + (Math.random() * 8 - 4)) + '%';
    o.onclick = () => {
      if (e !== kind.e) { wrong(o); say('count.only'); return; }
      if (o.classList.contains('c')) { say('n.' + o.dataset.n); return; }
      counted++; o.dataset.n = counted; o.classList.add('c'); o.append(el('span', 'bd', AR(counted)));
      fx('tap'); say('n.' + counted, { rate: 1 });
      if (counted === n) setTimeout(() => { say('count.which'); choicesFor(area, n, false); }, 700);
    };
    sc.append(o);
  });
  function choicesFor(area, ans, zero) {
    const pool = shuffle([0, 1, 2, 3, 4, 5].filter(x => x !== ans && (zero || x !== 0 || S.sr['count.0']))).slice(0, 2);
    const ch = el('div', 'choices');
    shuffle([ans, ...pool]).forEach(v => {
      const b = el('button', 'dg', AR(v)); b.setAttribute('aria-label', WORDS_PLAIN[v]);
      b.onclick = () => { if (v === ans) { b.classList.add('good'); say('n.' + v); setTimeout(praise, 600); api.done(m); } else { m++; wrong(b); say('n.' + v); } };
      ch.append(b);
    });
    area.append(ch);
  }
}

/* ---------- 4) trace digits (اكتب بإصبعك) — strokes follow the book's start dot & arrows ---------- */
const DIGIT_PATHS = {
  1: [[48, 16], [49, 40], [51, 63], [53, 86]],
  2: [[70, 24], [60, 18], [50, 19], [42, 25], [42, 40], [45, 62], [50, 86]],
  3: [[76, 26], [71, 17], [65, 26], [60, 17], [54, 26], [48, 19], [42, 26], [42, 42], [45, 63], [50, 86]],
  4: [[62, 16], [49, 19], [42, 28], [47, 37], [56, 40], [45, 45], [38, 55], [42, 67], [54, 75], [66, 82]],
  5: [[50, 20], [60, 33], [67, 51], [63, 69], [50, 78], [37, 69], [33, 51], [40, 33], [50, 20]],
};
function spline(pts, step = 1.6) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]); const k = Math.max(2, Math.ceil(len / step));
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(d => .5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]); return out;
}
const TPL = {}; for (const d in DIGIT_PATHS) TPL[d] = spline(DIGIT_PATHS[d]);
function arrowHeads(pts) {
  const out = []; const total = pts.length;
  [.14, .58].forEach(f => {
    const i = Math.floor(total * f), a = pts[Math.max(0, i - 2)], b = pts[Math.min(total - 1, i + 2)], c = pts[i];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    out.push(`<path d="M-3.2 -3.4 L3.6 0 L-3.2 3.4 Z" transform="translate(${c[0].toFixed(1)} ${c[1].toFixed(1)}) rotate(${ang.toFixed(0)})" fill="#2F7CF6"/>`);
  });
  return out.join('');
}
function actTrace(stage, d, stages, api) {
  let m = 0, si = 0;
  const first = stages[0] === 3 ? 'trace.free' : 'trace.start';
  askBar(stage, d === 0 ? 'trace.zero' : first, d === 0 ? 'الصفر نقطة: المس النقطة' : stages[0] === 3 ? 'اكتب الرقم ' + AR(d) + ' وحدك' : 'ابدأ من النقطة الحمراء');
  const area = el('div', 'area'); stage.append(area);
  const wrap = el('div', 'tracewrap'); area.append(wrap);
  const model = el('div', 'model', `<div class="d">${AR(d)}</div><div class="w">${WORDS[d]}</div><div class="steps">${stages.map(() => '<i></i>').join('')}</div>`);
  model.onclick = () => say('n.' + d);
  const tb = el('div', 'tbox'); wrap.append(tb, model);
  const guide = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); guide.setAttribute('viewBox', '0 0 100 100');
  const cv = document.createElement('canvas'); tb.append(guide, cv);
  let ctx, W = 0;
  const fit = () => { const r = tb.getBoundingClientRect(); W = r.width; const dpr = devicePixelRatio || 1; cv.width = W * dpr; cv.height = W * dpr; ctx = cv.getContext('2d'); ctx.setTransform(dpr * W / 100, 0, 0, dpr * W / 100, 0, 0); ctx.lineCap = ctx.lineJoin = 'round'; };
  fit(); const ro = new ResizeObserver(() => { fit(); }); ro.observe(tb);
  const tpl = TPL[d];
  const drawGuide = () => {
    const sNo = stages[si];
    if (d === 0) { guide.innerHTML = `<circle cx="50" cy="52" r="5" fill="${sNo === 3 ? '#E5E5EA' : '#EF6B6B'}"/>`; return; }
    const path = 'M' + tpl.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L');
    guide.innerHTML = (sNo === 1 ? `<path d="${path}" fill="none" stroke="#C7C7CC" stroke-width="2.2" stroke-dasharray="3 3" stroke-linecap="round"/>${arrowHeads(tpl)}`
      : sNo === 2 ? `<path d="${path}" fill="none" stroke="#EDEDF0" stroke-width="7" stroke-linecap="round"/>` : '')
      + (sNo !== 3 ? `<circle cx="${tpl[0][0]}" cy="${tpl[0][1]}" r="3.6" fill="#EF6B6B"/>` : '');
    model.querySelectorAll('.steps i').forEach((x, k) => x.classList.toggle('on', k < si));
  };
  drawGuide();
  let pts = [], prog = 0, drawing = false, failed = false;
  const P = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
  const ink = () => { ctx.clearRect(0, 0, 100, 100); ctx.strokeStyle = '#2F7CF6'; ctx.lineWidth = 6; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); if (pts.length === 1) { ctx.fillStyle = '#2F7CF6'; ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], 4, 0, 7); ctx.fill(); } };
  const reset = (msg) => { pts = []; prog = 0; drawing = false; setTimeout(() => ctx && ctx.clearRect(0, 0, 100, 100), msg ? 350 : 0); if (msg) { m++; wrong(tb); say('retry'); } };
  const stageDone = () => {
    drawing = false; fx('ok'); si++;
    model.querySelectorAll('.steps i').forEach((x, k) => x.classList.toggle('on', k < si));
    if (si >= stages.length) { praise(); ro.disconnect(); api.done(Math.min(m, 3)); return; }
    setTimeout(() => { reset(); drawGuide(); say('trace.faint'); }, 700);
  };
  const TOL = 11;
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); cv.setPointerCapture(e.pointerId);
    const p = P(e); const sNo = stages[si];
    if (d === 0) { if (Math.hypot(p[0] - 50, p[1] - 52) < 14) { pts = [p]; ink(); stageDone(); } else { m++; wrong(tb); } return; }
    if (sNo !== 3 && Math.hypot(p[0] - tpl[0][0], p[1] - tpl[0][1]) > 14) { wrong(tb); say('trace.start'); return; }
    drawing = true; failed = false; pts = [p]; prog = 0; ink();
  });
  cv.addEventListener('pointermove', e => {
    if (!drawing) return; const p = P(e); pts.push(p); ink();
    if (stages[si] === 3) return;
    let best = -1, bd = 1e9;
    for (let j = prog; j < Math.min(tpl.length, prog + 14); j++) { const dd = Math.hypot(p[0] - tpl[j][0], p[1] - tpl[j][1]); if (dd < bd) { bd = dd; best = j; } }
    if (bd < TOL) prog = Math.max(prog, best);
    else { let gd = 1e9; for (let j = Math.max(0, prog - 4); j < tpl.length; j++) gd = Math.min(gd, Math.hypot(p[0] - tpl[j][0], p[1] - tpl[j][1])); if (gd > TOL * 1.9) { failed = true; reset(true); } }
  });
  const end = () => {
    if (!drawing) return; drawing = false;
    if (stages[si] === 3) { if (freeMatch(pts, tpl)) stageDone(); else reset(true); return; }
    if (prog >= tpl.length - 4) stageDone(); else reset(true);
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
}
function resample(p, n) {
  if (p.length < 2) return null;
  const L = []; let tot = 0; for (let i = 1; i < p.length; i++) { tot += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); L.push(tot); }
  if (tot < 1) return null;
  const out = [p[0]]; let j = 0;
  for (let k = 1; k < n; k++) { const t = tot * k / (n - 1); while (j < L.length - 1 && L[j] < t) j++; const a = p[j], b = p[j + 1], l0 = j ? L[j - 1] : 0, f = (t - l0) / Math.max(1e-6, L[j] - l0); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
  return out;
}
function norm(p) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; p.forEach(q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
  const h = Math.max(y1 - y0, (x1 - x0) * .9, 1), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return { pts: p.map(q => [(q[0] - cx) / h, (q[1] - cy) / h]), h };
}
function freeMatch(user, tpl) {
  const a = resample(user, 40), b = resample(tpl, 40); if (!a) return false;
  const A = norm(a), B = norm(b); if (A.h < 25) return false;
  let s = 0; for (let i = 0; i < 40; i++) s += Math.hypot(A.pts[i][0] - B.pts[i][0], A.pts[i][1] - B.pts[i][1]);
  return s / 40 < 0.2;
}

/* ---------- 5) listen & choose (اسمع واختر) ---------- */
for (let n = 1; n <= 5; n++) ph('listen.num.' + n, 'أَيْنَ الصّورَةُ الّتي فيها ' + WORDS[n] + '؟');
for (let n = 0; n <= 5; n++) ph('listen.digit.' + n, 'أَيْنَ العَدَدُ ' + WORDS[n] + '؟');
ph('listen.equal', 'أَيْنَ الصّورَةُ الّتي فيها التُّفّاحُ يُساوي الكُمَّثْرى؟');
ph('listen.more', 'أَيْنَ الصّورَةُ الّتي فيها التُّفّاحُ أَكْثَرُ مِنَ الكُمَّثْرى؟');
ph('listen.less', 'أَيْنَ الصّورَةُ الّتي فيها التُّفّاحُ أَقَلُّ مِنَ الكُمَّثْرى؟');
function actListen(stage, kind, arg, api) {
  let m = 0, id, opts = [];
  if (kind === 'num') {
    const n = +arg; id = 'listen.num.' + n; const e = pick(KINDS).e;
    const vals = [n, ...shuffle([1, 2, 3, 4, 5].filter(x => x !== n)).slice(0, 2)];
    opts = vals.map(v => ({ ok: v === n, html: `<div class="em">${e.repeat(v)}</div>`, v }));
  } else if (kind === 'digit') {
    const n = +arg; id = 'listen.digit.' + n;
    const vals = [n, ...shuffle([0, 1, 2, 3, 4, 5].filter(x => x !== n && (x !== 0 || S.sr['count.0']))).slice(0, 2)];
    opts = vals.map(v => ({ ok: v === n, html: AR(v), cls: 'dgt', v }));
  } else {
    id = 'listen.' + kind;
    const mkp = (a, b) => `<div class="row">${'🍎'.repeat(a)}</div><div class="sep"></div><div class="row">${'🍐'.repeat(b)}</div>`;
    const rel = (a, b) => a === b ? 'equal' : a > b ? 'more' : 'less';
    const want = kind; const made = new Set(); const kinds = ['equal', 'more', 'less'];
    kinds.forEach(r => { let a, b; do { a = 1 + rnd(4); b = 1 + rnd(4); } while (rel(a, b) !== r || made.has(a + ',' + b)); made.add(a + ',' + b); opts.push({ ok: r === want, html: mkp(a, b), small: true }); });
  }
  askBar(stage, id, '🔊 اسمع واختر');
  const area = el('div', 'area'); stage.append(area);
  const sp = el('button', 'bigspeak', icon('speak')); sp.style.alignSelf = 'center'; sp.setAttribute('aria-label', 'اسمع');
  sp.onclick = () => { fx('tap'); say(id); };
  const og = el('div', 'opts'); area.append(sp, og);
  shuffle(opts).forEach(o => {
    const b = el('button', 'opt' + (o.cls ? ' ' + o.cls : ''), o.html);
    if (o.small) b.style.fontSize = '26px';
    b.onclick = () => { if (o.ok) { b.classList.add('good'); praise(); api.done(m); } else { m++; wrong(b); if (o.v != null) say('n.' + o.v); } };
    og.append(b);
  });
}

/* ---------- 3b) build a picture (أرسم صورة) ---------- */
for (let n = 1; n <= 5; n++) ph('build.' + n, 'المِسِ البِرْكَةَ وَضَعْ ' + WORDS[n] + ' بَطّات. ثُمَّ اضْغَطْ تَمّ');
ph('build.check', 'عُدَّ البَطّاتِ مَرَّةً ثانِيَة');
function actBuild(stage, n, api) {
  let m = 0;
  askBar(stage, 'build.' + n, `ضع ${AR(n)} بطات في البركة`);
  const area = el('div', 'area'); stage.append(area);
  const pond = el('div', 'pond'); area.append(pond);
  const okb = el('button', 'go green', 'تمّ ✓'); okb.style.alignSelf = 'center'; area.append(okb);
  let ducks = [];
  pond.addEventListener('pointerdown', e => {
    if (e.target.closest('.obj')) return;
    if (ducks.length >= 9) return;
    const r = pond.getBoundingClientRect();
    const o = el('button', 'obj', '🦆'); o.style.left = ((e.clientX - r.left) / r.width * 100) + '%'; o.style.top = ((e.clientY - r.top) / r.height * 100) + '%';
    o.onclick = ev => { ev.stopPropagation(); o.remove(); ducks = ducks.filter(x => x !== o); fx('pop'); };
    pond.append(o); ducks.push(o); fx('pop'); say('n.' + ducks.length, { rate: 1 });
  });
  okb.onclick = () => { if (ducks.length === n) { okb.classList.add('good'); praise(); api.done(m); } else { m++; wrong(okb); say('build.check'); } };
}

/* ---------- challenge: compare two numbers ---------- */
ph('numcmp', 'أَيُّ العَدَدَيْنِ أَكْبَر؟');
function actNumCmp(stage, api) {
  let m = 0; let a = 1 + rnd(5), b; do { b = rnd(6); } while (b === a);
  askBar(stage, 'numcmp', 'أي العددين أكبر؟');
  const area = el('div', 'area'); stage.append(area);
  const og = el('div', 'opts'); og.style.setProperty('--n', 2); area.append(og);
  [a, b].forEach(v => {
    const bt = el('button', 'opt dgt', `${AR(v)}<div class="dots" style="opacity:0;transition:opacity .4s">${'<i style="width:18px;height:18px"></i>'.repeat(v)}</div>`);
    bt.onclick = () => { og.querySelectorAll('.dots').forEach(x => x.style.opacity = 1); if (v === Math.max(a, b)) { bt.classList.add('good'); praise(); api.done(m); } else { m++; wrong(bt); } };
    og.append(bt);
  });
}

/* ---------- word cards (بطاقات) ---------- */
function actCards(stage, list, api) {
  let i = 0;
  const box = el('div', 'stage'); stage.append(box);
  const render = () => {
    const c = CARDS[list[i]]; box.innerHTML = '';
    const cv = el('button', 'cardv', `<div class="vis">${c.vis()}</div>${c.dig ? `<div class="dig">${c.dig}</div>` : ''}<div class="word">${c.word}</div>${c.mean ? `<div class="mean">${c.mean}</div>` : ''}`);
    cv.onclick = () => { fx('tap'); say(c.say); };
    const nav = el('div', 'answers');
    const nx = el('button', 'go', i < list.length - 1 ? 'التالي ‹' : 'هيا نلعب ‹');
    nx.onclick = () => { fx('tap'); i++; if (i >= list.length) { api.done(0); } else render(); };
    box.append(cv, nav); nav.append(nx);
    say(c.say);
  };
  render();
}

/* ---------- pet screen ---------- */
$('#petBtn').onclick = () => {
  fx('tap'); show('pet');
  const lv = petLevel(); const next = PET_LEVELS[lv + 1];
  const box = $('#petScroll');
  box.innerHTML = `<div class="petcard"><div style="width:min(80vw,340px)">${gazelle(lv)}</div><h2 style="margin:0">غزال</h2>
    <div class="pill" style="box-shadow:none;background:var(--sunSoft)">${AR(S.stars)} ${star(true).replace('<svg', '<svg width="26" height="26"')}</div>
    ${next ? `<div class="note">باقي ${AR(next - S.stars)} نجمة للهدية الجاية</div><div class="meter"><i style="width:${Math.round((S.stars - PET_LEVELS[lv]) / (next - PET_LEVELS[lv]) * 100)}%"></i></div>` : '<div class="note">غزال لبس كل الهدايا! 🎉</div>'}
    <div class="acc">${PET_ACC.map(a => `<div class="${S.stars >= a.at ? '' : 'lockd'}"><b>${a.e}</b>${a.n}<br>${AR(a.at)}★</div>`).join('')}</div></div>`;
  box.querySelector('.petcard > div').onclick = () => { fx('star'); say('welcome'); };
};

/* ---------- volume ---------- */
const vol = $('#vol');
['#volBtn', '#volBtn2'].forEach(s => $(s).onclick = e => { e.stopPropagation(); audioInit(); vol.classList.toggle('on'); });
document.addEventListener('pointerdown', e => { if (!vol.contains(e.target) && !e.target.closest('#volBtn,#volBtn2')) vol.classList.remove('on'); });
$('#musicVol').value = S.music; $('#voiceVol').value = S.voice;
$('#musicVol').oninput = e => { S.music = +e.target.value; setMusicVol(); save(); };
$('#voiceVol').oninput = e => { S.voice = +e.target.value; save(); };
$('#voiceVol').onchange = () => say('n.1');

/* ---------- parent corner ---------- */
$('#parentBtn').onclick = () => { fx('tap'); parentGate(); };
function parentGate() {
  show('parent');
  const box = $('#parentScroll');
  const a = 6 + rnd(4), b = 5 + rnd(4); let v = '';
  box.innerHTML = `<div class="gate"><div class="note">لولي الأمر فقط: اكتب الناتج</div><div class="eq">${a} + ${b} = ?</div><div class="gin" id="gin">&nbsp;</div><div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div></div>`;
  box.querySelectorAll('.keypad button').forEach(bt => bt.onclick = () => {
    const k = bt.dataset.k;
    if (k === '⌫') v = v.slice(0, -1); else if (k === '✓') { if (+v === a + b) return parentPanel(); v = ''; wrong(box.querySelector('.eq')); } else if (v.length < 3) v += k;
    $('#gin').textContent = v || ' ';
  });
}
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
function parentPanel() {
  const box = $('#parentScroll');
  const rows = LESSONS.map((L, i) => { const st = S.lessons[L.id] || {}; return `<tr><td>${L.challenge ? '★' : AR(L.id)} ${L.t}<div class="note">ص ${L.p}</div></td><td>${st.done ? '★'.repeat(st.best) + '☆'.repeat(3 - st.best) : '—'}<div class="note">${AR(st.plays || 0)} مرة</div></td></tr>`; }).join('');
  const weak = Object.entries(S.sr).filter(([, r]) => r.wrong > 0).sort((x, y) => (y[1].wrong - x[1].wrong) || (x[1].box - y[1].box)).slice(0, 6);
  const voiceOk = !!arVoice;
  box.innerHTML = `
  <div class="sec"><h3>التقدّم</h3><table>${rows}</table></div>
  <div class="sec"><h3>مهارات يحتاج يتدرّب عليها</h3>${weak.length ? weak.map(([k, r]) => `<div class="row2"><span class="grow">${SKILL_NAME(k)}</span><span class="note">أخطأ ${AR(r.wrong)} · مستوى ${AR(r.box)}/٥</span></div>`).join('') : '<div class="note">لا شيء حتى الآن — ممتاز.</div>'}
    <div class="note" style="margin-top:8px">المراجعة المتباعدة ترجع هذه المهارات أكثر في الدروس الجاية وفي زر «مراجعة».</div></div>
  <div class="sec"><h3>الصوت</h3>
    <div class="row2"><span class="grow">الموسيقى</span><input type="range" id="pm" min="0" max="100" value="${S.music}" style="width:55%"></div>
    <div class="row2"><span class="grow">سرعة الكلام</span><input type="range" id="pr" min="60" max="110" value="${Math.round(S.rate * 100)}" style="width:55%"></div>
    <div class="row2"><span class="grow">صوت الجهاز العربي</span><span class="note">${voiceOk ? 'موجود ✓' : 'غير موجود — ثبّت «الصوت العربي» من إعدادات تحويل النص إلى كلام، أو سجّل صوتك تحت'}</span><button class="sbtn" id="ptest">جرّب</button></div>
  </div>
  <div class="sec"><h3>سجّل صوتك</h3><div class="note">التسجيل يحل محل صوت الجهاز لهذه الجملة. يبقى على هذا الجهاز فقط.</div><div id="recList"></div></div>
  <div class="sec"><h3>أدوات</h3>
    ${installEvt ? '<div class="row2"><span class="grow">ثبّت التطبيق على الشاشة الرئيسية</span><button class="sbtn on" id="pinst">ثبّت</button></div>' : ''}
    <div class="row2"><span class="grow">فتح كل الدروس</span><button class="sbtn ${S.unlockAll ? 'on' : ''}" id="pun">${S.unlockAll ? 'مفتوحة' : 'مقفلة بالترتيب'}</button></div>
    <div class="row2"><span class="grow">مسح التقدّم والنجوم</span><button class="sbtn danger" id="preset">مسح</button></div>
    <div class="note" style="margin-top:8px">لا إعلانات، لا روابط خارجية، ولا يُرسل أي شيء من هذا الجهاز. كل البيانات محفوظة في المتصفح فقط.</div>
  </div>`;
  $('#pm').oninput = e => { S.music = +e.target.value; $('#musicVol').value = S.music; audioInit(); setMusicVol(); save(); };
  $('#pr').onchange = e => { S.rate = +e.target.value / 100; save(); say('welcome'); };
  $('#ptest').onclick = () => { audioInit(); say('welcome'); };
  $('#pun').onclick = () => { S.unlockAll = !S.unlockAll; save(); parentPanel(); };
  let armed = false;
  $('#preset').onclick = e => { if (!armed) { armed = true; e.target.textContent = 'متأكد؟ اضغط مرة ثانية'; return; } const keep = { music: S.music, voice: S.voice, rate: S.rate }; for (const k in S) delete S[k]; Object.assign(S, { stars: 0, lessons: {}, sr: {}, session: 0, unlockAll: false }, keep); save(); parentPanel(); };
  if ($('#pinst')) $('#pinst').onclick = () => installEvt.prompt();
  renderRecList();
}
function renderRecList() {
  const list = $('#recList'); if (!list) return;
  const groups = [['أساسية', k => /^(n\.|praise|retry|welcome|lesson|lock|cards)/.test(k)], ['البطاقات', k => /^c\./.test(k)], ['التعليمات', k => /^(sort|cmp|trace|build|numcmp|count\.(which|zero|only)|listen)/.test(k)], ['العدّ', k => /^count\.q/.test(k)]];
  list.innerHTML = '';
  const canRec = !!(navigator.mediaDevices && window.MediaRecorder);
  if (!canRec) list.append(el('div', 'note', 'التسجيل غير متاح في هذا المتصفح.'));
  groups.forEach(([gname, f]) => {
    const det = el('details'); det.innerHTML = `<summary style="font-weight:800;padding:10px 0;cursor:pointer">${gname}</summary>`;
    Object.keys(PH).filter(f).forEach(k => {
      const r = el('div', 'row2'); r.append(el('span', 'grow', PH[k]));
      const play = el('button', 'sbtn', '▶'); play.onclick = () => { audioInit(); say(k); };
      r.append(play);
      if (canRec) {
        const rec = el('button', 'sbtn rec', REC[k] ? 'أعد' : '● سجّل');
        rec.onclick = () => recordPhrase(k, rec);
        r.append(rec);
        if (REC[k]) { const del = el('button', 'sbtn', '✕'); del.setAttribute('aria-label', 'حذف التسجيل'); del.onclick = () => { URL.revokeObjectURL(REC[k]); delete REC[k]; idb.del(k).catch(() => {}); renderRecList(); }; r.append(del); }
      }
      det.append(r);
    });
    list.append(det);
  });
}
let recState = null;
async function recordPhrase(k, btn) {
  if (recState) { recState.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mr = new MediaRecorder(stream); const chunks = [];
    mr.ondataavailable = e => chunks.push(e.data);
    mr.onstop = async () => {
      stream.getTracks().forEach(t => t.stop()); recState = null;
      const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
      if (REC[k]) URL.revokeObjectURL(REC[k]);
      REC[k] = URL.createObjectURL(blob); try { await idb.put(k, blob); } catch (e) {}
      renderRecList();
    };
    mr.start(); recState = mr; btn.textContent = '■ إيقاف'; btn.classList.add('on');
    setTimeout(() => { if (recState === mr) mr.stop(); }, 8000);
  } catch (e) { btn.textContent = 'المايك مرفوض'; }
}

/* ---------- start ---------- */
$('#startPet').innerHTML = gazelle(petLevel());
$('#goBtn').onclick = () => { audioInit(); say('welcome'); goHome(); };
document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.hidden) AC.suspend(); else AC.resume(); });
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
window.__app = { S, LESSONS, makeActivity, TPL, PH, gazelle, startLesson, goHome }; // used by the automated tests
})();
