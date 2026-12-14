/* رياضيات أولى — offline learning games for Grade 1 Math (Saudi): math, science, English.
   math2.js, science.js and english2.js add their lessons through window.EXT (loaded before this file).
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
const WORDS = ['صِفْر', 'واحِد', 'اثْنان', 'ثَلاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمانِيَة', 'تِسْعَة', 'عَشَرَة',
  'أَحَدَ عَشَر', 'اثْنا عَشَر', 'ثَلاثَةَ عَشَر', 'أَرْبَعَةَ عَشَر', 'خَمْسَةَ عَشَر', 'سِتَّةَ عَشَر', 'سَبْعَةَ عَشَر', 'ثَمانِيَةَ عَشَر', 'تِسْعَةَ عَشَر', 'عِشْرون'];
const WORDS_PLAIN = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر', 'عشرون'];
const ORD = ['', 'الأَوَّل', 'الثّاني', 'الثّالِث', 'الرّابِع', 'الخامِس', 'السّادِس', 'السّابِع', 'الثّامِن', 'التّاسِع', 'العاشِر'];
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
const LANG = {}; // id -> 'en' for English phrases
const ph = (id, text, lang) => (PH[id] = text, lang && (LANG[id] = lang), id);
const PRAISE = [ph('praise.1', 'أَحْسَنْت!'), ph('praise.2', 'مُمْتاز!'), ph('praise.3', 'رائِع!'), ph('praise.4', 'شاطِر!')];
ph('retry', 'حاوِلْ مَرَّةً ثانِيَة');
ph('welcome', 'أَهْلًا! أنا غَزال. هَيّا نَلْعَبُ وَنَتَعَلَّم');
ph('lesson.done', 'أَحْسَنْت! انْتَهى الدَّرْس');
ph('trace.start', 'ابْدَأْ مِنَ النُّقْطَةِ الحَمْراءِ، وامْشِ مَعَ الأَسْهُم');
ph('trace.faint', 'اكْتُبِ الرَّقْمَ مَرَّةً ثانِيَة');
ph('trace.again', 'مَرَّةً ثانِيَة، بِدونِ أَسْهُم');
ph('trace.free', 'اكْتُبِ الرَّقْمَ وَحْدَك');
ph('trace.zero', 'الصِّفْرُ نُقْطَة. المِسِ النُّقْطَة');
ph('cards.next', 'اضْغَطْ على السَّهْمِ لِلْبِطاقَةِ التّالِيَة');
for (let n = 0; n <= 20; n++) ph('n.' + n, WORDS[n]);

let voices = [], arVoice = null, enVoice = null;
const loadVoices = () => {
  if (!('speechSynthesis' in window)) return;
  voices = speechSynthesis.getVoices();
  arVoice = voices.find(v => /^ar[-_]SA/i.test(v.lang)) || voices.find(v => /^ar/i.test(v.lang)) || null;
  enVoice = voices.find(v => /^en[-_]US/i.test(v.lang) && /google|samantha|female/i.test(v.name)) || voices.find(v => /^en[-_]US/i.test(v.lang)) || voices.find(v => /^en[-_]GB/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang)) || null;
};
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

const REC = {}; // id -> object URL (parent recordings)
const SILENT = {}; // Quran verses are never read by the synthetic voice: id -> phrase said instead, unless a parent recorded the verse
let curAudio = null;
function say(id, opts = {}) {
  if (SILENT[id] && !REC[id]) id = SILENT[id];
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
    const en = LANG[id] === 'en';
    if (en) { u.lang = 'en-US'; if (enVoice) u.voice = enVoice; } else { u.lang = 'ar-SA'; if (arVoice) u.voice = arVoice; }
    u.rate = opts.rate || (en ? Math.min(S.rate, .8) : S.rate); u.pitch = 1.08; u.volume = S.voice / 100;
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
  'vocab.above': { word: 'فَوْق', say: ph('c.above', 'فَوْق: المَوْزَةُ فَوْقَ القِرْد'), vis: () => `<div style="font-size:44px;line-height:1.1">🍌<br>🐒</div>`, mean: 'الموزة فوق القرد' },
  'vocab.below': { word: 'تَحْت', say: ph('c.below', 'تَحْت: المَوْزَةُ تَحْتَ القِرْد'), vis: () => `<div style="font-size:44px;line-height:1.1">🐒<br>🍌</div>`, mean: 'الموزة تحت القرد' },
  'vocab.top': { word: 'أَعْلى', say: ph('c.top', 'أَعْلى: الشَّيْءُ الّذي فَوْقَ الكُلّ'), vis: () => stackVis(0), mean: 'الذي فوق الكل' },
  'vocab.middle': { word: 'أَوْسَط', say: ph('c.middle', 'أَوْسَط: الشَّيْءُ الّذي في الوَسَط'), vis: () => stackVis(1), mean: 'الذي في الوسط' },
  'vocab.bottom': { word: 'أَسْفَل', say: ph('c.bottom', 'أَسْفَل: الشَّيْءُ الّذي تَحْتَ الكُلّ'), vis: () => stackVis(2), mean: 'الذي تحت الكل' },
  'vocab.before': { word: 'قَبْل', say: ph('c.before', 'قَبْل: الحِصانُ قَبْلَ البَقَرَة. يَصِلُ أَوَّلًا'), vis: () => `<div style="font-size:40px;direction:ltr">🏠<b style="outline:3px solid var(--blue);border-radius:12px">🐎</b>🐄🐑</div>`, mean: 'الحصان قبل البقرة' },
  'vocab.after': { word: 'بَعْد', say: ph('c.after', 'بَعْد: الخَروفُ بَعْدَ البَقَرَة'), vis: () => `<div style="font-size:40px;direction:ltr">🏠🐎🐄<b style="outline:3px solid var(--blue);border-radius:12px">🐑</b></div>`, mean: 'الخروف بعد البقرة' },
  'vocab.pattern': { word: 'نَمَط', say: ph('c.pattern', 'النَّمَط: أَشْياءُ تَتَكَرَّرُ بِتَرْتيبٍ ثابِت'), vis: () => patVis(['r', 'b', 'r', 'b', 'r', 'b']), mean: 'أشياء تتكرر بترتيب ثابت' },
  'vocab.unit': { word: 'وَحْدَةُ النَّمَط', say: ph('c.unit', 'وَحْدَةُ النَّمَط: الجُزْءُ الّذي يَتَكَرَّر'), vis: () => `<div style="display:flex;gap:6px;align-items:center"><span style="outline:3px dashed var(--blue);border-radius:10px;padding:4px">${patVis(['r', 'b'])}</span>${patVis(['r', 'b', 'r', 'b'])}</div>`, mean: 'الجزء الذي يتكرر' },
  'vocab.order': { word: 'التَّرْتيب', say: ph('c.order', 'التَّرْتيب: نَضَعُ الأَعْدادَ مِنَ الأَصْغَرِ إلى الأَكْبَر'), vis: () => `<div style="font-size:40px;font-weight:800;color:var(--blue)">١ ٢ ٣ ٤ ٥</div>`, mean: 'من الأصغر إلى الأكبر' },
  'vocab.ordinal': { word: 'العَدَدُ التَّرْتيبيّ', say: ph('c.ordinal', 'العَدَدُ التَّرْتيبيّ: الأَوَّل، الثّاني، الثّالِث'), vis: () => `<div style="font-size:38px">🥕🐇🐇🐇</div><div style="font-size:18px;font-weight:800">الأول · الثاني · الثالث</div>`, mean: 'يخبرنا عن المكان في الصف' },
  'vocab.number': { word: 'العَدَد', say: ph('c.number', 'العَدَدُ يُخْبِرُنا كَمْ شَيْئًا عِنْدَنا'), vis: () => `<div style="font-size:46px">⚽⚽</div><div class="dig" style="font-size:60px">٢</div>`, mean: 'يخبرنا كم شيئًا عندنا' },
};
// ten-frames (الإطارات العشرية), as in the book: first frame fills up, the rest goes in the second
function tenFrames(n, e = '', small) { return `<div class="tfs${small ? ' sm' : ''}">${[0, 10].map(o => `<div class="tf">${Array.from({ length: 10 }, (_, i) => `<i class="${o + i < n ? 'on' : ''}">${o + i < n ? e : ''}</i>`).join('')}</div>`).join('')}</div>`; }
for (let n = 0; n <= 20; n++) CARDS['num.' + n] = {
  word: WORDS[n], dig: AR(n), say: ph('c.n' + n, n === 0 ? 'صِفْر: لا شَيْء' : WORDS[n]),
  vis: () => n > 10 ? tenFrames(n, pick(['⚽', '🥕', '🍎', '🌼'])) : n === 0 ? `<div style="font-size:64px;opacity:.9">🫙</div>` : `<div class="dots">${'<i></i>'.repeat(n)}</div><div style="font-size:42px">${'🦆'.repeat(n)}</div>`,
  mean: n === 0 ? 'لا شيء' : ''
};
function stackVis(hi) { return `<div style="display:flex;flex-direction:column;align-items:center;gap:2px">${['red', 'green', 'blue'].map((c, i) => `<span style="width:${i === hi ? 74 : 64}px;height:30px;border-radius:8px;background:${COLORS[c]};${i === hi ? 'outline:3px solid var(--ink)' : ''}"></span>`).join('')}</div>`; }
const PAT_TOK = { r: () => SHAPES.circle(COLORS.red), b: () => SHAPES.square(COLORS.blue), y: () => SHAPES.triangle(COLORS.yellow), g: () => SHAPES.heart(COLORS.green) };
function patVis(seq) { return `<div style="display:flex;gap:3px">${seq.map(t => PAT_TOK[t]().replace('<svg', '<svg width="30" height="30"')).join('')}</div>`; }
function rowsVis(a, na, b, nb) { return `<div style="font-size:36px;line-height:1.2">${a.repeat(na)}</div><div style="width:70%;height:2px;background:var(--line)"></div><div style="font-size:36px;line-height:1.2">${b.repeat(nb)}</div>`; }

const MATH_LESSONS = [
  { id: '1-1', u: 1, t: 'التصنيف وفق خاصية واحدة', p: '١٠–١١', cards: ['vocab.sort'], acts: ['sort.color', 'sort.shape', 'sort.size', 'sort.color', 'sort.shape'], ch: 'sort.color3' },
  { id: '1-2', u: 1, t: 'أحلّ المسألة: أمثّلها', p: '١٢–١٣', acts: ['sort.produce', 'sort.shape', 'sort.produce', 'sort.size'], ch: 'sort.color3' },
  { id: '1-3', u: 1, t: 'التصنيف وفق أكثر من خاصية', p: '١٤–١٥', acts: ['sort.two', 'sort.two', 'sort.two', 'sort.two'], ch: 'sort.twosize' },
  { id: '1-4', u: 1, t: 'يساوي', p: '١٨–١٩', cards: ['vocab.equal'], acts: ['cmp.equal', 'cmp.equal', 'listen.equal', 'cmp.equal'], ch: 'cmp.equalbig' },
  { id: '1-5', u: 1, t: 'أكثر من، أقل من', p: '٢٠–٢١', cards: ['vocab.more', 'vocab.less'], acts: ['cmp.more', 'cmp.less', 'listen.more', 'cmp.more', 'listen.less', 'cmp.less'], ch: 'cmp.mixbig' },
  { id: 'u1', u: 1, t: 'تحدّي الوحدة الأولى', p: '١٦–١٧ و ٢٢–٢٤', challenge: true, acts: ['sort.color', 'sort.two', 'cmp.equal', 'cmp.more', 'cmp.less', 'listen.more', 'sort.size', 'listen.equal'] },
  { id: '2-1', u: 2, t: 'الأعداد ١، ٢، ٣', p: '٢٨–٢٩', cards: ['vocab.count', 'num.1', 'num.2', 'num.3'], acts: ['count.1', 'count.2', 'count.3', 'listen.num.2', 'count.3', 'listen.num.1'], ch: 'countx.3' },
  { id: '2-2', u: 2, t: 'قراءة الأعداد ١، ٢، ٣ وكتابتها', p: '٣٠–٣١', cards: ['vocab.number'], acts: ['write.1', 'write.2', 'write.3', 'listen.digit.2', 'listen.digit.3'], ch: 'writefree.2' },
  { id: '2-3', u: 2, t: 'العددان ٤، ٥', p: '٣٢–٣٣', cards: ['num.4', 'num.5'], acts: ['count.4', 'count.5', 'listen.num.4', 'count.5', 'listen.num.5', 'count.4'], ch: 'countx.5' },
  { id: '2-4', u: 2, t: 'قراءة العددين ٤، ٥ وكتابتهما', p: '٣٦–٣٧', acts: ['write.4', 'write.5', 'listen.digit.4', 'listen.digit.5'], ch: 'writefree.4' },
  { id: '2-5', u: 2, t: 'أحلّ المسألة: أرسم صورة', p: '٣٨–٣٩', acts: ['build.3', 'build.5', 'build.2', 'build.4'], ch: 'build.1' },
  { id: '2-6', u: 2, t: 'قراءة العدد صفر وكتابته', p: '٤٠–٤١', cards: ['num.0'], acts: ['count.0', 'write.0', 'count.2', 'count.0', 'listen.digit.0'], ch: 'countx.4' },
  { id: 'u2', u: 2, t: 'تحدّي الوحدة الثانية', p: '٣٤–٣٥ و ٤٢–٤٤', challenge: true, acts: ['count.3', 'write.5', 'listen.digit.4', 'build.4', 'count.0', 'numcmp', 'numcmp', 'writefree.3'] },
  { id: '3-1', u: 3, t: 'فوق، تحت', p: '٤٨–٤٩', cards: ['vocab.above', 'vocab.below'], acts: ['where.ab', 'where.ab', 'where.ab', 'where.ab'], ch: 'where.ab4' },
  { id: '3-2', u: 3, t: 'أعلى، أوسط، أسفل', p: '٥٠–٥١', cards: ['vocab.top', 'vocab.middle', 'vocab.bottom'], acts: ['where.stack', 'where.stack', 'where.stack', 'where.stack'], ch: 'where.stack4' },
  { id: '3-3', u: 3, t: 'قبل، بعد', p: '٥٢–٥٣', cards: ['vocab.before', 'vocab.after'], acts: ['where.line', 'where.line', 'where.line', 'where.line'], ch: 'where.line5' },
  { id: '3-4', u: 3, t: 'تحديد الأنماط', p: '٥٦–٥٧', cards: ['vocab.pattern', 'vocab.unit'], acts: ['pattern.ab', 'pattern.aab', 'pattern.abb', 'pattern.ab'], ch: 'pattern.abc' },
  { id: '3-5', u: 3, t: 'إنشاء الأنماط', p: '٥٨–٥٩', acts: ['pattern.next', 'pattern.create', 'pattern.next', 'pattern.create'], ch: 'pattern.abc' },
  { id: '3-6', u: 3, t: 'أحلّ المسألة: أبحث عن نمط', p: '٦٠–٦١', acts: ['pattern.translate', 'pattern.translate', 'pattern.translate'], ch: 'pattern.create3' },
  { id: 'u3', u: 3, t: 'تحدّي الوحدة الثالثة', p: '٥٤–٥٥ و ٦٢–٦٤', challenge: true, acts: ['where.ab', 'where.stack', 'where.line', 'pattern.aab', 'pattern.translate', 'pattern.abb', 'where.line5', 'pattern.create'] },
  { id: '4-1', u: 4, t: 'الأعداد ٦، ٧، ٨', p: '٦٨–٦٩', cards: ['num.6', 'num.7', 'num.8'], acts: ['count.6', 'count.7', 'count.8', 'listen.num.7', 'count.8', 'listen.num.6'], ch: 'countx.8' },
  { id: '4-2', u: 4, t: 'قراءة الأعداد ٦، ٧، ٨ وكتابتها', p: '٧٠–٧١', acts: ['write.6', 'write.7', 'write.8', 'listen.digit.7', 'listen.digit.8'], ch: 'writefree.7' },
  { id: '4-3', u: 4, t: 'العددان ٩، ١٠', p: '٧٢–٧٣', cards: ['num.9', 'num.10'], acts: ['count.9', 'count.10', 'listen.num.9', 'count.10', 'listen.num.10', 'count.9'], ch: 'countx.10' },
  { id: '4-4', u: 4, t: 'قراءة العددين ٩، ١٠ وكتابتهما', p: '٧٤–٧٥', acts: ['write.9', 'write.10', 'listen.digit.9', 'listen.digit.10'], ch: 'writefree.9' },
  { id: '4-5', u: 4, t: 'أحلّ المسألة: أرسم صورة', p: '٧٨–٧٩', acts: ['build.9', 'build.8', 'build.10', 'build.7', 'build.6'], ch: 'build.10' },
  { id: '4-6', u: 4, t: 'مقارنة الأعداد حتى ١٠', p: '٨٠–٨١', acts: ['cmp.mix10', 'cmp.mix10', 'cmp.mix10', 'numcmp10'], ch: 'numcmp10' },
  { id: '4-7', u: 4, t: 'ترتيب الأعداد حتى ١٠', p: '٨٢–٨٣', cards: ['vocab.order'], acts: ['order.missing', 'order.tap', 'order.missing', 'order.tap'], ch: 'order.tap6' },
  { id: '4-8', u: 4, t: 'العدد الترتيبي', p: '٨٤–٨٥', cards: ['vocab.ordinal'], acts: ['ordinal.5', 'ordinal.6', 'ordinal.8', 'ordinal.8'], ch: 'ordinal.10' },
  { id: 'u4', u: 4, t: 'تحدّي الوحدة الرابعة', p: '٧٦–٧٧ و ٨٦–٨٨', challenge: true, acts: ['count.9', 'write.8', 'build.7', 'cmp.mix10', 'order.missing', 'ordinal.10', 'listen.digit.10', 'pattern.abb'] },
];
const MATH_UNITS = { 1: { t: 'الوحدة ١: المقارنة والتصنيف', p: 'ص ٩–٢٤', cls: 'u1' }, 2: { t: 'الوحدة ٢: الأعداد حتى ٥', p: 'ص ٢٧–٤٤', cls: 'u2' }, 3: { t: 'الوحدة ٣: الموقع والنمط', p: 'ص ٤٧–٦٤', cls: 'u3' }, 4: { t: 'الوحدة ٤: الأعداد حتى ١٠', p: 'ص ٦٧–٨٨', cls: 'u4' } };
let LESSONS = MATH_LESSONS, UNITS = MATH_UNITS;
const ACTS = {}, NAMES = {}; // filled by the extension files: ACTS[name] = (parts, skill) => (stage, api) => …
const SKILL_NAME = s => {
  const X = NAMES[s.split('.')[0]]; if (X) return X(s.split('.'), s);
  if (s.startsWith('en:')) return EN_SKILL_NAME(s.slice(3));
  const [a, b, c] = s.split('.');
  const m = { 'sort.color': 'التصنيف حسب اللون', 'sort.shape': 'التصنيف حسب الشكل', 'sort.size': 'التصنيف حسب الحجم', 'sort.produce': 'تمثيل التصنيف', 'sort.two': 'التصنيف بخاصيتين', 'sort.color3': 'تصنيف بثلاث سلال', 'sort.twosize': 'لون وحجم', 'cmp.equal': 'يساوي', 'cmp.more': 'أكثر من', 'cmp.less': 'أقل من', 'cmp.equalbig': 'يساوي (أعداد أكبر)', 'cmp.mixbig': 'أكثر/أقل (أعداد أكبر)', 'listen.equal': 'كلمة يساوي', 'listen.more': 'كلمة أكثر من', 'listen.less': 'كلمة أقل من', numcmp: 'مقارنة عددين', numcmp10: 'مقارنة عددين حتى ١٠', 'cmp.mix10': 'مقارنة مجموعات حتى ١٠', 'where.ab': 'فوق وتحت', 'where.ab4': 'فوق وتحت (أصعب)', 'where.stack': 'أعلى وأوسط وأسفل', 'where.stack4': 'أعلى وأسفل (٤ أشياء)', 'where.line': 'قبل وبعد', 'where.line5': 'قبل وبعد (صف أطول)', 'pattern.ab': 'نمط أ ب', 'pattern.aab': 'نمط أ أ ب', 'pattern.abb': 'نمط أ ب ب', 'pattern.abc': 'نمط أ ب ج', 'pattern.next': 'إكمال النمط', 'pattern.create': 'إنشاء نمط', 'pattern.create3': 'إنشاء نمط من ٣', 'pattern.translate': 'عرض النمط بطريقة أخرى', 'order.tap': 'ترتيب الأعداد', 'order.tap6': 'ترتيب ٦ أعداد', 'order.missing': 'العدد المفقود' };
  if (m[s]) return m[s];
  if (a === 'count') return 'عدّ ' + AR(b);
  if (a === 'countx') return 'عدّ نوع واحد حتى ' + AR(b);
  if (a === 'write') return 'كتابة ' + AR(b);
  if (a === 'writefree') return 'كتابة ' + AR(b) + ' بدون مساعدة';
  if (a === 'build') return 'رسم ' + AR(b) + ' أشياء';
  if (a === 'listen' && b === 'num') return 'سماع العدد ' + AR(c);
  if (a === 'listen' && b === 'digit') return 'قراءة الرقم ' + AR(c);
  if (a === 'ordinal') return 'العدد الترتيبي حتى ' + AR(b);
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
const subjOf = k => (k.match(/^(en|sci|ar|isl):/) || [0, 'math'])[1];
function srPick(n, exclude = []) {
  const ids = Object.keys(S.sr).filter(k => !exclude.includes(k) && subjOf(k) === (S.subject || 'math'));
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
  const prev = i === 0 || L.free ? true : !!(S.lessons[LESSONS[i - 1].id] || {}).done;
  return { L, stars: st.best || 0, done: !!st.done, open: S.unlockAll || prev || st.done };
}
function goHome() {
  stopVoice(); show('home');
  $('#starCount').textContent = AR(S.stars);
  $('#petMini').innerHTML = gazelle(petLevel());
  const box = $('#homeScroll'); box.innerHTML = '';
  const SB = SUBJECTS[S.subject || 'math'];
  const hello = el('div', 'hello', `<div style="width:92px;flex:none">${gazelle(petLevel())}</div><div><h1>${SB.title}</h1><div class="sub">${SB.sub}</div></div>`);
  box.append(hello);
  const seg = el('div', 'seg');
  Object.entries(SUBJECTS).forEach(([k, v]) => {
    const b = el('button', 'segb' + (k === (S.subject || 'math') ? ' on' : ''), `<span class="si">${v.icon}</span>${v.name}`);
    b.onclick = () => { fx('tap'); setSubject(k); save(); goHome(); say('subj.' + k); };
    seg.append(b);
  });
  box.append(seg);
  const anyDone = Object.keys(S.sr).some(k => subjOf(k) === (S.subject || 'math'));
  const quick = el('div', 'quick');
  const cb = el('button', 'qbtn', icon('cards') + 'بطاقاتي'); cb.onclick = () => { fx('tap'); playCards(); };
  const rb = el('button', 'qbtn', icon('loop') + 'مراجعة'); rb.disabled = !anyDone; rb.onclick = () => { fx('tap'); startReview(); };
  quick.append(cb, rb); box.append(quick);
  let nextMarked = false;
  Object.keys(UNITS).map(Number).forEach(u => {
    box.append(el('div', 'unit', `<h2>${UNITS[u].t}</h2><span>${UNITS[u].p}</span>`));
    const g = el('div', 'lessons ' + UNITS[u].cls);
    LESSONS.forEach((L, i) => {
      if (L.u !== u) return;
      const s = lessonState(i);
      const b = el('button', 'les' + (L.challenge ? ' ch' : '') + (s.open ? '' : ' lock'));
      if (s.open && !s.done && !nextMarked) { b.classList.add('next'); nextMarked = true; }
      b.innerHTML = `<div class="num">${L.challenge ? '★' : L.n || AR(L.id)}</div><div><div class="t"${L.en ? ' dir="ltr" style="text-align:right"' : ''}>${L.t}</div>${L.ta ? `<div class="pg" style="color:var(--ink)">${L.ta}</div>` : ''}<div class="pg">صفحة ${L.p} في الكتاب</div></div>
        <div class="stars">${[1, 2, 3].map(k => star(k <= s.stars)).join('')}</div><svg class="lk" viewBox="0 0 24 24"><use href="#i-lock"/></svg>`;
      b.setAttribute('aria-label', `${L.t}، صفحة ${L.p}`);
      b.onclick = () => { if (!s.open) { fx('bad'); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); say('lock'); return; } fx('tap'); startLesson(i); };
      g.append(b);
    });
    box.append(g);
  });
  box.append(el('p', 'note', SB.note));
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
  const list = all.length ? all : [LESSONS.find(L => L.cards).cards[0]];
  runSession({ lesson: null, cardsOnly: true, queue: [{ type: 'cards', cards: list }] });
}
function runSession(s) {
  audioInit();
  S.session++; save();
  SES = Object.assign(s, { pos: 0, mistakes: 0, graded: 0 });
  show('play'); nextStep();
}
$('#closeBtn').onclick = () => { fx('tap'); SES = null; $('#stage').innerHTML = ''; goHome(); };
function nextStep() {
  if (!SES) return;
  const q = SES.queue;
  $('#progBar').style.width = (SES.pos / q.length * 100) + '%';
  if (SES.pos >= q.length) return finish();
  const step = q[SES.pos];
  const stage = $('#stage'); stage.innerHTML = '';
  const api = {
    done: (m = 0) => {
      if (!SES || SES.queue[SES.pos] !== step) return;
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
  const s = SES; SES = null; $('#stage').innerHTML = '';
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
  const X = ACTS[skill.split('.')[0]]; if (X) return X(skill.split('.'), skill);
  if (skill.startsWith('en:')) return makeEn(skill.slice(3));
  const [a, b, c] = skill.split('.');
  if (a === 'sort') return (st, api) => actSort(st, b, api);
  if (a === 'cmp') return (st, api) => actPair(st, b, api);
  if (a === 'count') return (st, api) => actCount(st, +b, false, api);
  if (a === 'countx') return (st, api) => actCount(st, 1 + rnd(+b), true, api);
  if (a === 'write') return (st, api) => actTrace(st, +b, [1, 2], api);
  if (a === 'writefree') return (st, api) => actTrace(st, +b, [3], api);
  if (a === 'listen') return (st, api) => actListen(st, b, c, api);
  if (a === 'build') return (st, api) => actBuild(st, +b, api);
  if (a === 'numcmp') return (st, api) => actNumCmp(st, 5, api);
  if (a === 'numcmp10') return (st, api) => actNumCmp(st, 10, api);
  if (a === 'where') return (st, api) => actWhere(st, b, api);
  if (a === 'pattern') return (st, api) => actPattern(st, b, api);
  if (a === 'order') return (st, api) => actOrder(st, b, api);
  if (a === 'ordinal') return (st, api) => actOrdinal(st, +b, api);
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
  if (typeof by === 'object') ({ bins, items, prompt } = by);
  else if (by === 'lettype') {
    prompt = 'en.lettype';
    bins = [{ key: 'short', html: linesIcon(16, 26) + '<small>short</small>' }, { key: 'tall', html: linesIcon(6, 26) + '<small>tall</small>' }, { key: 'tail', html: linesIcon(16, 36) + '<small>tail</small>' }];
    const pickT = t => shuffle(ABC.filter(c => LETTER_TYPE(c) === t)).slice(0, 2);
    ['short', 'tall', 'tail'].forEach(t => pickT(t).forEach(c => items.push({ key: t, html: `<span dir="ltr" style="${EN_FONT};font-size:46px;font-weight:600">${c}</span>` })));
  } else if (by === 'color' || by === 'color3') {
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
    if (node.dataset.key !== be.dataset.key) { wrong(node); m++; if (by.onWrong) by.onWrong(node.dataset.say); if (sel) { sel.classList.remove('sel'); sel = null; } return false; }
    fx('pop'); if (node.dataset.say) say(node.dataset.say); node.style.transform = ''; node.classList.remove('sel', 'drag', 'back'); node.dataset.locked = 1;
    be.querySelector('.in').append(node); left--; sel = null;
    if (left === 0) { praise(); api.done(m); }
    return true;
  };
  shuffle(items).forEach(it => {
    const n = el('div', 'it' + (it.small ? ' sm' : ''), it.html); n.dataset.key = it.key; if (it.say) n.dataset.say = it.say; tray.append(n);
    dragTap(n, '.bin', be => place(n, be), () => { fx('tap'); if (it.say) say(it.say); if (sel) sel.classList.remove('sel'); sel = n; n.classList.add('sel'); });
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
  const max = mode === 'mix10' ? 10 : big ? 7 : 5;
  let q = mode === 'mixbig' ? pick(['more', 'less']) : mode === 'mix10' ? pick(['more', 'less', 'equal']) : mode === 'equalbig' ? 'equal' : mode;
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
  const many = all.length > 8, R = many ? 4 : 3, J = many ? 4 : 8;
  const cells = shuffle(Array.from({ length: 4 * R }, (_, i) => i)).slice(0, all.length);
  let counted = 0;
  all.forEach((e, i) => {
    const c = cells[i], col = c % 4, row = Math.floor(c / 4);
    const o = el('button', 'obj' + (many ? ' sm' : ''), e);
    o.style.left = (14 + col * 24 + (Math.random() * J - J / 2)) + '%';
    o.style.top = (many ? 13 + row * 24.5 : 20 + row * 30) + (Math.random() * J - J / 2) + '%';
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
    const top = Math.max(5, Math.min(10, ans + 2)), lo = ans > 5 ? ans - 3 : 0;
    const pool = shuffle(Array.from({ length: top - lo + 1 }, (_, i) => lo + i).filter(x => x !== ans && (zero || x !== 0 || S.sr['count.0']))).slice(0, 2);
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
// each digit = list of strokes; a stroke with one point is a dot to tap (٠, and the dot of ١٠)
const DIGIT_PATHS = {
  0: [[[50, 52]]],
  1: [[[48, 16], [49, 40], [51, 63], [53, 86]]],
  2: [[[70, 24], [60, 18], [50, 19], [42, 25], [42, 40], [45, 62], [50, 86]]],
  3: [[[76, 26], [71, 17], [65, 26], [60, 17], [54, 26], [48, 19], [42, 26], [42, 42], [45, 63], [50, 86]]],
  4: [[[62, 16], [49, 19], [42, 28], [47, 37], [56, 40], [45, 45], [38, 55], [42, 67], [54, 75], [66, 82]]],
  5: [[[50, 20], [60, 33], [67, 51], [63, 69], [50, 78], [37, 69], [33, 51], [40, 33], [50, 20]]],
  6: [[[32, 22], [42, 22], [51, 23], [53, 44], [55, 65], [58, 86]]],
  7: [[[70, 16], [64, 38], [57, 60], [50, 84], [43, 60], [36, 38], [30, 18]]],
  8: [[[70, 86], [63, 62], [56, 40], [50, 16], [44, 40], [37, 62], [30, 86]]],
  9: [[[47, 44], [38, 36], [39, 22], [50, 15], [59, 23], [60, 40], [61, 62], [64, 86]]],
  10: [[[34, 18], [35, 40], [36, 62], [37, 84]], [[68, 60]]],
};
function spline(pts, step = 1.6) {
  if (pts.length === 1) return pts;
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
const twoDigits = (t, u) => [...DIGIT_PATHS[t].map(st => st.map(([x, y]) => [x - (t === 1 ? 23 : 21), y])), ...DIGIT_PATHS[u].map(st => st.map(([x, y]) => [x + (t === 1 ? 14 : 20), y + (u === 0 ? 4 : 0)]))]; // tens on the left, units on the right
for (let n = 11; n <= 20; n++) DIGIT_PATHS[n] = twoDigits(Math.floor(n / 10), n % 10);
const TPL = {}; for (const d in DIGIT_PATHS) TPL[d] = DIGIT_PATHS[d].map(st => spline(st));
function arrowHeads(pts) {
  if (pts.length < 6) return '';
  const out = []; const total = pts.length;
  [.14, .58].forEach(f => {
    const i = Math.floor(total * f), a = pts[Math.max(0, i - 2)], b = pts[Math.min(total - 1, i + 2)], c = pts[i];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    out.push(`<path d="M-3.2 -3.4 L3.6 0 L-3.2 3.4 Z" transform="translate(${c[0].toFixed(1)} ${c[1].toFixed(1)}) rotate(${ang.toFixed(0)})" fill="#2F7CF6"/>`);
  });
  return out.join('');
}
const GLYPHS = {}; // Arabic letters and lines, filled by lughati.js
function glyphInfo(d) {
  if (GLYPHS[d]) return GLYPHS[d];
  if (typeof d === 'number') return { label: AR(d), word: WORDS[d], sayId: 'n.' + d };
  return { label: d, word: EN_LETTER_WORD[d.toLowerCase()], sayId: 'en.l.' + d, lines: true, en: true };
}
function actTrace(stage, d, stages, api) {
  let m = 0, si = 0, k = 0;
  const strokes = TPL[d], G = glyphInfo(d);
  const first = stages[0] === 3 ? 'trace.free' : 'trace.start';
  askBar(stage, d === 0 ? 'trace.zero' : first, d === 0 ? 'الصفر نقطة: المس النقطة' : stages[0] === 3 ? 'اكتب الرقم ' + AR(d) + ' وحدك' : G.en ? 'ابدأ من النقطة الحمراء، واكتب الحرف على الأسطر' : G.ask ? G.ask : 'ابدأ من النقطة الحمراء');
  if (G.en || G.ask) setTimeout(() => { if (stage.isConnected && si === 0 && !done.length) say(G.sayId); }, G.en ? 2600 : 4200);
  const area = el('div', 'area'); stage.append(area);
  const wrap = el('div', 'tracewrap'); area.append(wrap);
  const model = el('div', 'model', `<div class="d"${G.en ? ' dir="ltr" style="font-family:-apple-system,Roboto,sans-serif"' : ''}>${G.label}</div><div class="w"${G.en ? ' dir="ltr"' : ''}>${G.word}</div><div class="steps">${stages.map(() => '<i></i>').join('')}</div>`);
  model.onclick = () => say(G.sayId);
  const tb = el('div', 'tbox'); wrap.append(tb, model);
  const guide = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); guide.setAttribute('viewBox', '0 0 100 100');
  const cv = document.createElement('canvas'); tb.append(guide, cv);
  let ctx;
  let done = []; // finished strokes' ink for this stage
  let pts = [], prog = 0, drawing = false;
  const fit = () => { const r = tb.getBoundingClientRect(); const W = r.width; const dpr = devicePixelRatio || 1; cv.width = W * dpr; cv.height = W * dpr; ctx = cv.getContext('2d'); ctx.setTransform(dpr * W / 100, 0, 0, dpr * W / 100, 0, 0); ctx.lineCap = ctx.lineJoin = 'round'; ink(); };
  const drawGuide = () => {
    const sNo = stages[si];
    let g = G.lines ? `<g stroke-linecap="round"><path d="M4 ${GL.T}H96" stroke="#C9D7F2" stroke-width=".8"/><path d="M4 ${GL.M}H96" stroke="#C9D7F2" stroke-width=".8" stroke-dasharray="2 2"/><path d="M4 ${GL.B}H96" stroke="#F2A3A3" stroke-width="1.1"/><path d="M4 ${GL.D}H96" stroke="#C9D7F2" stroke-width=".8"/></g>` : '';
    strokes.forEach((tp, i) => {
      if (tp.length === 1) { g += `<circle cx="${tp[0][0]}" cy="${tp[0][1]}" r="4.6" fill="${sNo === 3 ? 'none' : i === k ? '#EF6B6B' : '#D1D1D6'}"/>`; return; }
      const path = 'M' + tp.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L');
      if (sNo === 1) g += `<path d="${path}" fill="none" stroke="#C7C7CC" stroke-width="2.2" stroke-dasharray="3 3" stroke-linecap="round"/>${arrowHeads(tp)}`;
      else if (sNo === 2) g += `<path d="${path}" fill="none" stroke="#EDEDF0" stroke-width="7" stroke-linecap="round"/>`;
      if (sNo !== 3 && i === k) g += `<circle cx="${tp[0][0]}" cy="${tp[0][1]}" r="3.6" fill="#EF6B6B"/>`;
    });
    guide.innerHTML = g;
    model.querySelectorAll('.steps i').forEach((x, j) => x.classList.toggle('on', j < si));
  };
  const line = p => { if (p.length === 1) { ctx.beginPath(); ctx.arc(p[0][0], p[0][1], 4, 0, 7); ctx.fill(); return; } ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); };
  function ink() { if (!ctx) return; ctx.clearRect(0, 0, 100, 100); ctx.strokeStyle = ctx.fillStyle = '#2F7CF6'; ctx.lineWidth = 6; done.forEach(line); if (pts.length) line(pts); }
  fit(); const ro = new ResizeObserver(fit); ro.observe(tb);
  drawGuide();
  const P = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
  const fail = () => { pts = []; prog = 0; drawing = false; done = []; k = 0; m++; wrong(tb); say('retry'); setTimeout(() => { ink(); drawGuide(); }, 300); };
  const strokeDone = () => {
    done.push(pts); pts = []; drawing = false; k++; ink();
    if (k < strokes.length) { fx('pop'); drawGuide(); return; }
    fx('ok'); si++; k = 0;
    model.querySelectorAll('.steps i').forEach((x, j) => x.classList.toggle('on', j < si));
    if (si >= stages.length) { praise(); ro.disconnect(); api.done(Math.min(m, 3)); return; }
    setTimeout(() => { done = []; ink(); drawGuide(); say(G.en || G.ask ? 'trace.again' : 'trace.faint'); }, 700);
  };
  const TOL = 11;
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); cv.setPointerCapture(e.pointerId);
    const p = P(e), sNo = stages[si], tp = strokes[k];
    if (tp.length === 1) { // a dot
      if (Math.hypot(p[0] - tp[0][0], p[1] - tp[0][1]) < (sNo === 3 ? 22 : 14)) { pts = [p]; strokeDone(); } else { m++; wrong(tb); }
      return;
    }
    if (sNo !== 3 && Math.hypot(p[0] - tp[0][0], p[1] - tp[0][1]) > 14) { wrong(tb); say('trace.start'); return; }
    drawing = true; pts = [p]; prog = 0; ink();
  });
  cv.addEventListener('pointermove', e => {
    if (!drawing) return; const p = P(e); pts.push(p); ink();
    if (stages[si] === 3) return;
    const tp = strokes[k];
    let best = -1, bd = 1e9;
    for (let j = prog; j < Math.min(tp.length, prog + 14); j++) { const dd = Math.hypot(p[0] - tp[j][0], p[1] - tp[j][1]); if (dd < bd) { bd = dd; best = j; } }
    if (bd < TOL) prog = Math.max(prog, best);
    else { let gd = 1e9; for (let j = Math.max(0, prog - 4); j < tp.length; j++) gd = Math.min(gd, Math.hypot(p[0] - tp[j][0], p[1] - tp[j][1])); if (gd > TOL * 1.9) fail(); }
  });
  const end = () => {
    if (!drawing) return; drawing = false;
    const tp = strokes[k];
    if (stages[si] === 3) { if (freeMatch(pts, tp)) strokeDone(); else fail(); return; }
    if (prog >= tp.length - 4) strokeDone(); else fail();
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
for (let n = 1; n <= 20; n++) ph('listen.num.' + n, 'أَيْنَ الصّورَةُ الّتي فيها ' + WORDS[n] + '؟');
for (let n = 0; n <= 20; n++) ph('listen.digit.' + n, 'أَيْنَ العَدَدُ ' + WORDS[n] + '؟');
ph('listen.equal', 'أَيْنَ الصّورَةُ الّتي فيها التُّفّاحُ يُساوي الكُمَّثْرى؟');
ph('listen.more', 'أَيْنَ الصّورَةُ الّتي فيها التُّفّاحُ أَكْثَرُ مِنَ الكُمَّثْرى؟');
ph('listen.less', 'أَيْنَ الصّورَةُ الّتي فيها التُّفّاحُ أَقَلُّ مِنَ الكُمَّثْرى؟');
function actListen(stage, kind, arg, api) {
  let m = 0, id, opts = [];
  if (kind === 'num') {
    const n = +arg; id = 'listen.num.' + n; const e = pick(KINDS).e;
    const near = n > 10 ? [n - 2, n - 1, n + 1, n + 2].filter(x => x > 10 && x <= 20) : n > 5 ? [n - 2, n - 1, n + 1, n + 2].filter(x => x >= 1 && x <= 10) : [1, 2, 3, 4, 5].filter(x => x !== n);
    const vals = [n, ...shuffle(near).slice(0, 2)];
    opts = vals.map(v => ({ ok: v === n, html: v > 10 ? tenFrames(v, e, true) : `<div class="em">${e.repeat(v)}</div>`, v }));
  } else if (kind === 'digit') {
    const n = +arg; id = 'listen.digit.' + n;
    const near = n > 10 ? [11, 12, 13, 14, 15, 16, 17, 18, 19, 20].filter(x => x !== n) : n > 5 ? [6, 7, 8, 9, 10, 1, 4].filter(x => x !== n) : [0, 1, 2, 3, 4, 5].filter(x => x !== n && (x !== 0 || S.sr['count.0']));
    const vals = [n, ...shuffle(near).slice(0, 2)];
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
for (let n = 1; n <= 10; n++) ph('build.' + n, 'المِسِ البِرْكَةَ وَضَعْ ' + WORDS[n] + ' بَطّات. ثُمَّ اضْغَطْ تَمّ');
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
    if (ducks.length >= 13) return;
    const r = pond.getBoundingClientRect();
    const o = el('button', 'obj', '🦆'); o.style.left = ((e.clientX - r.left) / r.width * 100) + '%'; o.style.top = ((e.clientY - r.top) / r.height * 100) + '%';
    o.onclick = ev => { ev.stopPropagation(); o.remove(); ducks = ducks.filter(x => x !== o); fx('pop'); };
    pond.append(o); ducks.push(o); fx('pop'); say('n.' + ducks.length, { rate: 1 });
  });
  okb.onclick = () => { if (ducks.length === n) { okb.classList.add('good'); praise(); api.done(m); } else { m++; wrong(okb); say('build.check'); } };
}

/* ---------- challenge: compare two numbers ---------- */
ph('numcmp', 'أَيُّ العَدَدَيْنِ أَكْبَر؟');
function actNumCmp(stage, max, api) {
  let m = 0; let a = 1 + rnd(max), b; do { b = rnd(max + 1); } while (b === a);
  askBar(stage, 'numcmp', 'أي العددين أكبر؟');
  const area = el('div', 'area'); stage.append(area);
  const og = el('div', 'opts'); og.style.setProperty('--n', 2); area.append(og);
  [a, b].forEach(v => {
    const bt = el('button', 'opt dgt', `${AR(v)}<div class="dots" style="opacity:0;transition:opacity .4s">${'<i style="width:18px;height:18px"></i>'.repeat(v)}</div>`);
    bt.onclick = () => { og.querySelectorAll('.dots').forEach(x => x.style.opacity = 1); if (v === Math.max(a, b)) { bt.classList.add('good'); praise(); api.done(m); } else { m++; wrong(bt); } };
    og.append(bt);
  });
}

/* ---------- 6) where is it? (وين هو؟) — فوق/تحت، أعلى/أوسط/أسفل، قبل/بعد ---------- */
const AB_PAIRS = [
  { a: '🐒', an: 'القِرْد', o: '🍌', on: 'المَوْزَةَ', f: 1 }, { a: '🌳', an: 'الشَّجَرَة', o: '🐦', on: 'العُصْفورَ', f: 0 },
  { a: '☁️', an: 'الغَيْمَة', o: '✈️', on: 'الطّائِرَةَ', f: 1 }, { a: '🌿', an: 'النَّبْتَة', o: '🐟', on: 'السَّمَكَةَ', f: 1 },
  { a: '🪑', an: 'الكُرْسِيّ', o: '🐱', on: 'القِطَّةَ', f: 1 }, { a: '🛏️', an: 'السَّرير', o: '🧸', on: 'الدُّبَّ', f: 0 }];
AB_PAIRS.forEach((p, i) => ['above', 'below'].forEach(w => ph(`where.ab.${i}.${w}`, `المِسْ ${p.on} ${p.f ? 'الّتي' : 'الّذي'} ${w === 'above' ? 'فَوْقَ' : 'تَحْتَ'} ${p.an}`)));
const STACK_KINDS = [{ k: 'cap', n: 'القُبَّعَةَ', f: 1 }, { k: 'box', n: 'الصُّنْدوقَ', f: 0 }, { k: 'cup', n: 'الكوبَ', f: 0 }];
const POS = { top: 'في الأَعْلى', middle: 'في الوَسَط', bottom: 'في الأَسْفَل' };
STACK_KINDS.forEach((k, i) => Object.keys(POS).forEach(p => ph(`where.stack.${i}.${p}`, `المِسِ ${k.n} ${k.f ? 'الّتي' : 'الّذي'} ${POS[p]}`)));
const ANIMALS = [{ e: '🐄', n: 'البَقَرَة' }, { e: '🐑', n: 'الخَروف' }, { e: '🐐', n: 'الماعِز' }, { e: '🐎', n: 'الحِصان' }, { e: '🐓', n: 'الدّيك' }, { e: '🐕', n: 'الكَلْب' }, { e: '🦆', n: 'البَطَّة' }, { e: '🐈', n: 'القِطَّة' }];
ANIMALS.forEach((a, i) => { ph(`where.line.b.${i}`, `المِسِ الحَيَوانَ الّذي قَبْلَ ${a.n}`); ph(`where.line.a.${i}`, `المِسِ الحَيَوانَ الّذي بَعْدَ ${a.n}`); });
ph('where.lineHint', 'الحَيَواناتُ ذاهِبَةٌ إلى البَيْت. الّذي قَبْلُ يَصِلُ أَوَّلًا');
function actWhere(stage, kind, api) {
  let m = 0;
  const area = el('div', 'area'); 
  const ok = (node) => { node.classList.add('good'); praise(); api.done(m); };
  const bad = (node) => { m++; wrong(node); };
  if (kind === 'ab' || kind === 'ab4') {
    const pi = rnd(AB_PAIRS.length), P = AB_PAIRS[pi], n = kind === 'ab4' ? 4 : 3;
    const want = pick(['above', 'below']), other = want === 'above' ? 'below' : 'above';
    const odd = rnd(n);
    askBar(stage, `where.ab.${pi}.${want}`); stage.append(area);
    const row = el('div', 'wcols'); area.append(row);
    for (let i = 0; i < n; i++) {
      const pos = i === odd ? want : other;
      const col = el('button', 'wcol');
      col.innerHTML = `<span class="wo">${pos === 'above' ? P.o : ''}</span><span class="wa">${P.a}</span><span class="wo">${pos === 'below' ? P.o : ''}</span>`;
      col.onclick = () => i === odd ? ok(col) : bad(col);
      row.append(col);
    }
    return;
  }
  if (kind === 'stack' || kind === 'stack4') {
    const ki = rnd(STACK_KINDS.length), K = STACK_KINDS[ki], n = kind === 'stack4' ? 4 : 3;
    const want = n === 4 ? pick(['top', 'bottom']) : pick(['top', 'middle', 'bottom']);
    const idx = want === 'top' ? 0 : want === 'bottom' ? n - 1 : 1;
    askBar(stage, `where.stack.${ki}.${want}`); stage.append(area);
    const st = el('div', 'stackv'); area.append(st);
    shuffle(Object.keys(COLORS)).slice(0, n).forEach((c, i) => {
      const html = K.k === 'box' ? `<svg viewBox="0 0 64 40"><rect x="4" y="4" width="56" height="32" rx="4" fill="${COLORS[c]}" stroke="${shade(COLORS[c], .78)}" stroke-width="3"/><path d="M4 14h56" stroke="${shade(COLORS[c], .78)}" stroke-width="2"/></svg>` : THINGS[K.k](COLORS[c]);
      const b = el('button', 'sit', html);
      b.onclick = () => i === idx ? ok(b) : bad(b);
      st.append(b);
    });
    return;
  }
  // line: animals walking to the house on the left; "before" = nearer the house
  const n = kind === 'line5' ? 5 : 3;
  const ids = shuffle(ANIMALS.map((_, i) => i)).slice(0, n);
  const mid = 1 + rnd(n - 2), dir = pick(['b', 'a']);
  const target = dir === 'b' ? mid - 1 : mid + 1;
  askBar(stage, `where.line.${dir}.${ids[mid]}`); stage.append(area);
  const row = el('div', 'lrow'); row.style.direction = 'ltr'; area.append(row);
  row.append(el('span', 'house', '🏠'));
  ids.forEach((ai, i) => {
    const b = el('button', 'anim', `<span>${ANIMALS[ai].e}</span><small>${ANIMALS[ai].n.replace(/[ً-ْ]/g, '')}</small>`);
    b.onclick = () => i === target ? ok(b) : bad(b);
    row.append(b);
  });
  area.append(el('div', 'note', '← الحيوانات ذاهبة إلى البيت'));
}

/* ---------- 7) patterns (الأنماط): أكمل، أنشئ، اعرض بطريقة أخرى ---------- */
ph('pattern.next', 'ما الّذي يَأْتي بَعْدُ في النَّمَط؟ المِسْه');
ph('pattern.create', 'اصْنَعْ نَمَطًا. المِسِ الأَشْكالَ لِتَمْلَأَ المُرَبَّعات، ثُمَّ اضْغَطْ تَمّ');
ph('pattern.translate', 'اعْرِضْ هذا النَّمَطَ بِالأَلْوان. المِسِ اللَّوْنَ لِتَمْلَأَ المُرَبَّعات');
ph('pattern.bad', 'هذا لَيْسَ نَمَطًا بَعْد. حاوِلْ مَرَّةً ثانِيَة');
const UNIT_OF = { ab: [0, 1], aab: [0, 0, 1], abb: [0, 1, 1], abc: [0, 1, 2] };
function tokHtml(t) { return PAT_TOK[t](); }
function isPattern(seq, need) {
  for (const p of [2, 3]) {
    if (p >= seq.length) continue;
    let ok = true; for (let i = p; i < seq.length; i++) if (seq[i] !== seq[i - p]) { ok = false; break; }
    const used = new Set(seq.slice(0, p)).size;
    if (ok && used >= 2 && used >= need) return true;
  }
  return false;
}
function actPattern(stage, mode, api) {
  let m = 0;
  if (mode === 'create' || mode === 'create3' || mode === 'translate') return patternBuild(stage, mode, api);
  const type = mode === 'next' ? pick(['ab', 'aab', 'abb']) : mode;
  const toks = shuffle(Object.keys(PAT_TOK)).slice(0, type === 'abc' ? 3 : 2);
  const unit = UNIT_OF[type].map(i => toks[i]);
  const shown = unit.length * 2 + (type === 'ab' ? 1 : 0), blanks = 2;
  const seq = Array.from({ length: shown + blanks }, (_, i) => unit[i % unit.length]);
  askBar(stage, 'pattern.next'); const area = el('div', 'area'); stage.append(area);
  const row = el('div', 'patrow'); area.append(row);
  const cells = seq.map((t, i) => { const c = el('div', 'pt' + (i >= shown ? ' blank' : ''), i < shown ? tokHtml(t) : '?'); row.append(c); return c; });
  let at = shown;
  const choices = shuffle([...new Set(toks)].concat(type === 'abc' ? [] : [pick(Object.keys(PAT_TOK).filter(t => !toks.includes(t)))]));
  const ch = el('div', 'choices'); area.append(ch);
  choices.forEach(t => {
    const b = el('button', 'dg pchoice', tokHtml(t));
    b.onclick = () => {
      if (t === seq[at]) { cells[at].classList.remove('blank'); cells[at].innerHTML = tokHtml(t); cells[at].classList.add('pop'); fx('pop'); at++; if (at >= seq.length) { praise(); api.done(m); } }
      else { m++; wrong(b); }
    };
    ch.append(b);
  });
}
const TR_PAIRS = [['👧', '👦'], ['🐱', '🐶'], ['⭐', '🌙'], ['🍎', '🍌'], ['🙋', '🧍']];
function patternBuild(stage, mode, api) {
  let m = 0;
  const n3 = mode === 'create3';
  const toks = shuffle(Object.keys(PAT_TOK)).slice(0, n3 ? 3 : 2);
  const N = n3 ? 6 : 6;
  askBar(stage, mode === 'translate' ? 'pattern.translate' : 'pattern.create');
  const area = el('div', 'area'); stage.append(area);
  let model = null;
  if (mode === 'translate') {
    const pr = pick(TR_PAIRS), type = pick(['ab', 'aab', 'abb']);
    model = Array.from({ length: N }, (_, i) => UNIT_OF[type][i % UNIT_OF[type].length]);
    const top = el('div', 'patrow emo'); model.forEach(i => top.append(el('div', 'pt', pr[i]))); area.append(top);
  }
  const row = el('div', 'patrow'); area.append(row);
  const slots = Array.from({ length: N }, () => { const c = el('div', 'pt blank', ''); row.append(c); return c; });
  const seq = [];
  const pal = el('div', 'choices'); area.append(pal);
  toks.forEach(t => {
    const b = el('button', 'dg pchoice', tokHtml(t));
    b.onclick = () => { if (seq.length >= N) return; slots[seq.length].classList.remove('blank'); slots[seq.length].innerHTML = tokHtml(t); seq.push(t); fx('pop'); };
    pal.append(b);
  });
  const bar = el('div', 'answers');
  const undo = el('button', 'ans', '⌫'); undo.setAttribute('aria-label', 'امسح');
  undo.onclick = () => { if (!seq.length) return; seq.pop(); slots[seq.length].innerHTML = ''; slots[seq.length].classList.add('blank'); fx('tap'); };
  const done = el('button', 'go green', 'تمّ ✓');
  done.onclick = () => {
    let good;
    if (seq.length < N) good = false;
    else if (model) { const map = {}, back = {}; good = model.every((mi, i) => { const t = seq[i]; if (map[mi] == null && back[t] == null) { map[mi] = t; back[t] = mi; } return map[mi] === t && back[t] === mi; }); }
    else good = isPattern(seq, n3 ? 3 : 2);
    if (good) { done.classList.add('good'); praise(); api.done(m); }
    else { m++; wrong(row); say(seq.length < N ? 'retry' : 'pattern.bad'); }
  };
  bar.append(undo, done); area.append(bar);
}

/* ---------- 8) order numbers (رتّب الأعداد) ---------- */
ph('order.tap', 'رَتِّبِ الأَعْدادَ مِنَ الأَصْغَرِ إلى الأَكْبَر. المِسِ الأَصْغَرَ أَوَّلًا');
ph('order.missing', 'ما العَدَدُ النّاقِص؟');
function actOrder(stage, mode, api) {
  let m = 0;
  const area = el('div', 'area');
  if (mode === 'missing') {
    const s0 = rnd(7), seq = [0, 1, 2, 3, 4].map(i => s0 + i), hole = 1 + rnd(3), ans = seq[hole];
    askBar(stage, 'order.missing'); stage.append(area);
    const row = el('div', 'numrow'); area.append(row);
    seq.forEach((v, i) => row.append(el('div', 'ncard' + (i === hole ? ' blank' : ''), i === hole ? '?' : `${AR(v)}<span class="dots">${'<i></i>'.repeat(v)}</span>`)));
    const opts = shuffle([ans, ...shuffle([ans - 2, ans - 1, ans + 1, ans + 2].filter(x => x >= 0 && x <= 10)).slice(0, 2)]);
    const ch = el('div', 'choices'); area.append(ch);
    [...new Set(opts)].forEach(v => {
      const b = el('button', 'dg', AR(v));
      b.onclick = () => { if (v === ans) { const c = row.children[hole]; c.classList.remove('blank'); c.innerHTML = `${AR(v)}<span class="dots">${'<i></i>'.repeat(v)}</span>`; b.classList.add('good'); say('n.' + v); setTimeout(praise, 500); api.done(m); } else { m++; wrong(b); say('n.' + v); } };
      ch.append(b);
    });
    return;
  }
  const k = mode === 'tap6' ? 6 : 4;
  const nums = shuffle(Array.from({ length: 11 }, (_, i) => i)).slice(0, k).sort((a, b) => a - b);
  askBar(stage, 'order.tap'); stage.append(area);
  const slots = el('div', 'numrow'); area.append(slots);
  const sl = nums.map(() => { const c = el('div', 'ncard blank', ''); slots.append(c); return c; });
  const pool = el('div', 'numrow pool'); area.append(pool);
  let at = 0;
  shuffle(nums).forEach(v => {
    const b = el('button', 'ncard', `${AR(v)}<span class="dots">${'<i></i>'.repeat(v)}</span>`);
    b.onclick = () => {
      if (v === nums[at]) { sl[at].classList.remove('blank'); sl[at].innerHTML = b.innerHTML; b.style.visibility = 'hidden'; say('n.' + v, { rate: 1 }); at++; if (at === k) { setTimeout(praise, 500); api.done(m); } }
      else { m++; wrong(b); }
    };
    pool.append(b);
  });
}

/* ---------- 9) ordinal numbers (العدد الترتيبي) ---------- */
const ORD_KINDS = [{ e: '🐇', n: 'الأَرْنَبَ', g: '🥕' }, { e: '🐥', n: 'الكَتْكوتَ', g: '🌾' }, { e: '🐎', n: 'الحِصانَ', g: '🌾' }, { e: '🐑', n: 'الخَروفَ', g: '🌿' }];
ORD_KINDS.forEach((k, i) => { for (let j = 1; j <= 10; j++) ph(`ordinal.${i}.${j}`, `المِسِ ${k.n} ${ORD[j]}`); });
ph('ordinal.hint', 'الأَوَّلُ هُوَ الأَقْرَبُ إلى الطَّعام');
function actOrdinal(stage, n, api) {
  let m = 0;
  const ki = rnd(ORD_KINDS.length), K = ORD_KINDS[ki], want = 1 + rnd(n);
  askBar(stage, `ordinal.${ki}.${want}`, `المس ${K.n.replace(/[ً-ْ]/g, '')} ${ORD[want].replace(/[ً-ْ]/g, '')}`);
  const area = el('div', 'area'); stage.append(area);
  const row = el('div', 'ordrow'); area.append(row); // RTL: first child sits at the right, next to the food
  row.append(el('span', 'goal', K.g));
  const w = Math.max(30, Math.min(58, Math.floor((Math.min(innerWidth, 640) - 40) / (n + 1)) - 4));
  for (let i = 1; i <= n; i++) {
    const b = el('button', 'ordit', `<span style="font-size:${Math.round(w * .78)}px">${K.e}</span><small></small>`);
    b.style.width = w + 'px';
    b.onclick = () => {
      if (i === want) { b.classList.add('good'); b.querySelector('small').textContent = ORD[i].replace(/[ً-ْ]/g, ''); praise(); api.done(m); }
      else { m++; wrong(b); b.querySelector('small').textContent = ORD[i].replace(/[ً-ْ]/g, ''); setTimeout(() => { b.querySelector('small').textContent = ''; }, 1200); }
    };
    row.append(b);
  }
  area.append(el('div', 'note', 'الأول هو الأقرب إلى الطعام'));
}

/* =====================================================================
   ENGLISH — We Can! 1, Student's Book Part 1 (pages 2–50)
   ===================================================================== */
/* letters: four-line handwriting, stroke order as in the book (numbered strokes / arrows) */
const GL = { T: 15, M: 40, B: 65, D: 88 };
function seg(pts, step = 1.5) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]]; const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let j = 0; j < n; j++) out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]);
  }
  out.push(pts[pts.length - 1]); return out;
}
function arcP(cx, cy, rx, ry, a0, a1) {
  const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) / 5)), out = [];
  for (let j = 0; j <= n; j++) { const a = (a0 + (a1 - a0) * j / n) * Math.PI / 180; out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  return out;
}
const jn = (...p) => p.flat();
(() => {
  const { T, M, B, D } = GL;
  const L = {
    A: [seg([[50, T], [32, B]]), seg([[50, T], [68, B]]), seg([[39, 48], [61, 48]])],
    B: [seg([[36, T], [36, B]]), jn(seg([[36, T], [50, T]]), arcP(50, 27.5, 12, 12.5, -90, 90), seg([[50, M], [36, M]])), jn(seg([[36, M], [52, M]]), arcP(52, 52.5, 13, 12.5, -90, 90), seg([[52, B], [36, B]]))],
    C: [arcP(52, 40, 18, 25, -40, -320)],
    D: [seg([[36, T], [36, B]]), jn(seg([[36, T], [44, T]]), arcP(44, 40, 20, 25, -90, 90), seg([[44, B], [36, B]]))],
    E: [seg([[37, T], [37, B]]), seg([[37, T], [63, T]]), seg([[37, M], [58, M]]), seg([[37, B], [63, B]])],
    F: [seg([[38, T], [38, B]]), seg([[38, T], [63, T]]), seg([[38, M], [58, M]])],
    G: [arcP(52, 40, 18, 25, -40, -360), seg([[57, 42], [70, 42]])],
    H: [seg([[34, T], [34, B]]), seg([[66, T], [66, B]]), seg([[34, M], [66, M]])],
    I: [seg([[50, T], [50, B]])],
    J: [jn(seg([[60, T], [60, 53]]), arcP(48, 53, 12, 12, 0, 180))],
    K: [seg([[36, T], [36, B]]), seg([[64, T], [36, 44]]), seg([[45, 37], [65, B]])],
    L: [seg([[37, T], [37, B], [63, B]])],
    M: [seg([[31, T], [31, B]]), seg([[31, T], [50, 50], [69, T], [69, B]])],
    N: [seg([[34, T], [34, B]]), seg([[34, T], [66, B], [66, T]])],
    O: [arcP(50, 40, 19, 25, -90, -450)],
    P: [seg([[37, T], [37, B]]), jn(seg([[37, T], [52, T]]), arcP(52, 28, 12, 13, -90, 90), seg([[52, 41], [37, 41]]))],
    Q: [arcP(50, 40, 19, 25, -90, -450), seg([[54, 52], [69, 68]])],
    R: [seg([[37, T], [37, B]]), jn(seg([[37, T], [52, T]]), arcP(52, 28, 12, 13, -90, 90), seg([[52, 41], [37, 41]])), seg([[50, 41], [65, B]])],
    S: [spline([[65, 21], [57, 15], [44, 15], [36, 22], [39, 33], [50, 40], [61, 46], [64, 57], [56, 65], [43, 65], [35, 59]])],
    T: [seg([[50, T], [50, B]]), seg([[34, T], [66, T]])],
    U: [jn(seg([[34, T], [34, 49]]), arcP(50, 49, 16, 16, 180, 0), seg([[66, 49], [66, T]]))],
    V: [seg([[32, T], [50, B], [68, T]])],
    W: [seg([[27, T], [38, B], [50, 28], [62, B], [73, T]])],
    X: [seg([[34, T], [66, B]]), seg([[66, T], [34, B]])],
    Y: [seg([[33, T], [50, 42]]), seg([[67, T], [50, 42], [50, B]])],
    Z: [seg([[34, T], [66, T], [34, B], [66, B]])],
    a: [arcP(49, 52.5, 12, 12.5, -20, -340), seg([[61, M], [61, B]])],
    b: [seg([[38, T], [38, B]]), arcP(50, 52.5, 12, 12.5, 180, 540)],
    c: [arcP(52, 52.5, 12, 12.5, -40, -320)],
    d: [arcP(49, 52.5, 12, 12.5, -20, -340), seg([[61, T], [61, B]])],
    e: [jn(seg([[38, 53], [62, 53]]), arcP(50, 52.5, 12, 12.5, 0, -320))],
    f: [spline([[62, 19], [56, 15], [49, 17], [46, 26], [46, B]]), seg([[37, M], [57, M]])],
    g: [arcP(49, 52.5, 12, 12.5, -20, -340), spline([[61, M], [61, 60], [61, 78], [55, 87], [43, 86]])],
    h: [seg([[38, T], [38, B]]), spline([[38, 51], [43, 42], [52, 40], [60, 45], [61, B]])],
    i: [seg([[50, M], [50, B]]), [[50, 29]]],
    j: [spline([[55, M], [55, 62], [55, 80], [49, 88], [40, 85]]), [[55, 29]]],
    k: [seg([[38, T], [38, B]]), seg([[60, M], [38, 55]]), seg([[45, 50], [62, B]])],
    l: [seg([[50, T], [50, B]])],
    m: [seg([[33, M], [33, B]]), spline([[33, 50], [37, 42], [44, 41], [50, 46], [50, B]]), spline([[50, 50], [54, 42], [61, 41], [67, 46], [67, B]])],
    n: [seg([[38, M], [38, B]]), spline([[38, 51], [43, 42], [52, 40], [60, 45], [61, B]])],
    o: [arcP(50, 52.5, 12, 12.5, -90, -450)],
    p: [seg([[38, M], [38, D]]), arcP(50, 52.5, 12, 12.5, 180, 540)],
    q: [arcP(49, 52.5, 12, 12.5, -20, -340), seg([[61, M], [61, D]])],
    r: [seg([[41, M], [41, B]]), spline([[41, 51], [46, 43], [53, 40], [60, 42]])],
    s: [spline([[60, 43], [54, 40], [44, 40], [39, 45], [45, 51], [55, 54], [61, 59], [56, 65], [44, 65], [38, 61]])],
    t: [spline([[50, 22], [50, 45], [50, 60], [55, 65], [60, 64]]), seg([[40, M], [60, M]])],
    u: [spline([[38, M], [38, 56], [43, 64], [52, 65], [61, 58]]), seg([[61, M], [61, B]])],
    v: [seg([[36, M], [50, B], [64, M]])],
    w: [seg([[29, M], [39, B], [50, 45], [61, B], [71, M]])],
    x: [seg([[38, M], [62, B]]), seg([[62, M], [38, B]])],
    y: [seg([[36, M], [50, B]]), seg([[64, M], [42, D]])],
    z: [seg([[38, M], [62, M], [38, B], [62, B]])],
  };
  for (const k in L) TPL[k] = L[k];
})();
const LETTER_NAME = { a: 'ay', b: 'bee', c: 'see', d: 'dee', e: 'ee', f: 'ef', g: 'jee', h: 'aitch', i: 'eye', j: 'jay', k: 'kay', l: 'el', m: 'em', n: 'en', o: 'oh', p: 'pee', q: 'cue', r: 'ar', s: 'ess', t: 'tee', u: 'you', v: 'vee', w: 'double you', x: 'ex', y: 'why', z: 'zee' };
const EN_LETTER_WORD = { a: 'apple', b: 'bear', c: 'cow', d: 'duck', e: 'egg', f: 'fish', g: 'goat', h: 'hat', i: 'ink', j: 'jet', k: 'kiwi', l: 'lion', m: 'monkey', n: 'nest', o: 'octopus', p: 'pen', q: 'quilt', r: 'rabbit', s: 'sun', t: 'tiger', u: 'umbrella', v: 'vase', w: 'wolf', x: 'fox', y: 'yard', z: 'zebra' };
const ABC = 'abcdefghijklmnopqrstuvwxyz'.split('');
ABC.forEach(c => { ph('en.l.' + c.toUpperCase(), `${LETTER_NAME[c]}. ${LETTER_NAME[c]} for ${EN_LETTER_WORD[c]}.`, 'en'); ph('en.l.' + c, `small ${LETTER_NAME[c]}. ${LETTER_NAME[c]} for ${EN_LETTER_WORD[c]}.`, 'en'); ph('en.ln.' + c, LETTER_NAME[c] + '.', 'en'); });

/* pictures */
const swatch = c => `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="2"/></svg>`;
const ESHAPE = {
  square: `<svg viewBox="0 0 64 64"><rect x="10" y="10" width="44" height="44" rx="3" fill="#5B9BEF"/></svg>`,
  triangle: `<svg viewBox="0 0 64 64"><path d="M32 8 L58 54 H6Z" fill="#4FC489"/></svg>`,
  rectangle: `<svg viewBox="0 0 64 64"><rect x="4" y="18" width="56" height="30" rx="3" fill="#F7A14A"/></svg>`,
  circle: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="25" fill="#EF6B6B"/></svg>`,
  diamond: `<svg viewBox="0 0 64 64"><path d="M32 4 L54 32 L32 60 L10 32Z" fill="#A78BFA"/></svg>`,
  star: `<svg viewBox="0 0 64 64"><path d="M32 5l8 17 18 2-13 12 4 18-17-9-17 9 4-18L6 24l18-2z" fill="#F6C945"/></svg>`,
};
const EPIC = {
  eraser: `<svg viewBox="0 0 64 64"><g transform="rotate(-20 32 32)"><rect x="8" y="22" width="48" height="22" rx="4" fill="#F59EB3"/><rect x="8" y="22" width="16" height="22" rx="4" fill="#5B9BEF"/></g></svg>`,
  quilt: `<svg viewBox="0 0 64 64">${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${8 + c * 16}" y="${8 + r * 16}" width="16" height="16" fill="${['#EF6B6B', '#F6C945', '#5B9BEF', '#4FC489'][(r + c * 2) % 4]}" stroke="#fff" stroke-width="2"/>`).join('')).join('')}</svg>`,
};
/* vocabulary: [id, English, Arabic meaning, picture, group] — words and pages from the book */
const ECOL = { red: '#EF4444', orange: '#F7941D', yellow: '#FACC15', green: '#22C55E', blue: '#3B82F6', purple: '#8B5CF6', pink: '#F472B6', white: '#FFFFFF', black: '#1F2937', brown: '#92400E' };
const VOCAB = [
  ['welcome', 'Welcome!', 'أَهْلًا وَسَهْلًا', '🤗', 'class'], ['bags', 'Put your bags away.', 'ضَعوا حَقائِبَكُم جانِبًا', '🎒', 'class'],
  ['pencils', 'Take out your pencils.', 'أَخْرِجوا أَقْلامَكُم', '✏️', 'class'], ['books', 'Take out your books.', 'أَخْرِجوا كُتُبَكُم', '📚', 'class'],
  ['seat', 'Please take a seat.', 'تَفَضَّلِ اجْلِس', '🪑', 'class'], ['window', 'Please open the window.', 'افْتَحِ النّافِذَةَ مِن فَضْلِك', '🪟', 'class'],
  ['okay', 'Okay.', 'حَسَنًا', '👌', 'class'], ['thankyou', 'Thank you.', 'شُكْرًا لَك', '🙏', 'class'], ['yourewelcome', "You're welcome.", 'عَفْوًا', '😊', 'class'],
  ['hello', 'Hello.', 'مَرْحَبًا', '👋', 'greet'], ['hi', 'Hi.', 'أَهْلًا', '🙋', 'greet'], ['whatsname', "What's your name?", 'ما اسْمُك؟', '❓', 'greet'],
  ['myname', "My name's Labeeb.", 'اسْمي لَبيب', '🧒', 'greet'], ['howareyou', 'How are you?', 'كَيْفَ حالُك؟', '🤔', 'greet'],
  ['fine', "I'm fine, thank you.", 'أَنا بِخَيْر، شُكْرًا', '😄', 'greet'], ['goodbye', 'Good-bye.', 'مَعَ السَّلامَة', '🖐️', 'greet'], ['seeyou', 'See you again.', 'أَراكَ مَرَّةً أُخْرى', '🔜', 'greet'],
  ...Object.keys(ECOL).map(c => [c, c, { red: 'أَحْمَر', orange: 'بُرْتُقالِيّ', yellow: 'أَصْفَر', green: 'أَخْضَر', blue: 'أَزْرَق', purple: 'بَنَفْسَجِيّ', pink: 'وَرْدِيّ', white: 'أَبْيَض', black: 'أَسْوَد', brown: 'بُنِّيّ' }[c], 'col:' + c, 'color']),
  ['closeeyes', 'Close your eyes!', 'أَغْمِضْ عَيْنَيْك', '😌', 'action'], ['openeyes', 'Open your eyes!', 'افْتَحْ عَيْنَيْك', '😳', 'action'],
  ['raisehands', 'Raise your hands!', 'ارْفَعْ يَدَيْك', '🙌', 'action'], ['clap', 'Clap your hands!', 'صَفِّقْ بِيَدَيْك', '👏', 'action'],
  ['head', 'head', 'رَأْس', '🧑', 'body'], ['shoulders', 'shoulders', 'كَتِفان', '🤷', 'body'], ['knees', 'knees', 'رُكْبَتان', '🦵', 'body'], ['toes', 'toes', 'أَصابِعُ القَدَم', '🦶', 'body'],
  ['eyes', 'eyes', 'عَيْنان', '👀', 'body'], ['ears', 'ears', 'أُذُنان', '👂', 'body'], ['mouth', 'mouth', 'فَم', '👄', 'body'], ['nose', 'nose', 'أَنْف', '👃', 'body'],
  ['standup', 'Please stand up.', 'قِفْ مِن فَضْلِك', '🧍', 'instr'], ['front', 'Please come to the front.', 'تَعالَ إلى الأَمام', '🧑‍🏫', 'instr'],
  ['makeline', 'Please make a line.', 'اصْنَعوا صَفًّا', '🚶‍♂️🚶🚶‍♀️', 'instr'], ['makecircle', 'Please make a circle.', 'اصْنَعوا دائِرَة', '⭕', 'instr'],
  ['goback', 'Please go back to your seat.', 'ارْجِعْ إلى مَقْعَدِك', '🔙', 'instr'], ['sitdown', 'Please sit down.', 'اجْلِسْ مِن فَضْلِك', '🧎', 'instr'],
  ['thisis', 'This is my brother, Jack.', 'هذا أَخي جاك', '👦👈', 'intro'], ['nice', 'Nice to meet you.', 'تَشَرَّفْتُ بِمَعْرِفَتِك', '🤝', 'intro'], ['nicetoo', 'Nice to meet you, too.', 'وَأَنا أَيْضًا تَشَرَّفْت', '😊🤝', 'intro'],
  ['grandpa', 'Grandpa', 'جَدّ', '👴', 'family'], ['grandma', 'Grandma', 'جَدَّة', '👵', 'family'], ['dad', 'Dad', 'أَب', '👨', 'family'], ['mom', 'Mom', 'أُمّ', '👩', 'family'], ['brother', 'brother', 'أَخ', '👦', 'family'], ['sister', 'sister', 'أُخْت', '👧', 'family'],
  ['howold', 'How old are you?', 'كَمْ عُمْرُك؟', '🎂', 'age'], ['seven', "I'm seven years old.", 'عُمْري سَبْعُ سَنَوات', '7️⃣', 'age'],
  ...['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'].map((w, i) => ['n' + (i + 1), w, WORDS[i + 1], 'num:' + (i + 1), 'num']),
  ...Object.keys(ESHAPE).map(k => [k, k, { square: 'مُرَبَّع', triangle: 'مُثَلَّث', rectangle: 'مُسْتَطيل', circle: 'دائِرَة', diamond: 'مُعَيَّن', star: 'نَجْمَة' }[k], 'shape:' + k, 'shape']),
  ['whatsthis', "What's this?", 'ما هذا؟', '👉❓', 'this'], ['itsapencil', "It's a pencil.", 'إِنَّهُ قَلَمُ رَصاص', '✏️', 'this'],
  ['pencil', 'pencil', 'قَلَمُ رَصاص', '✏️', 'obj'], ['notebook', 'notebook', 'دَفْتَر', '📓', 'obj'], ['book', 'book', 'كِتاب', '📕', 'obj'], ['eraser', 'eraser', 'مِمْحاة', 'pic:eraser', 'obj'],
  ['orangefruit', 'orange', 'بُرْتُقالَة', '🍊', 'obj'], ['pen', 'pen', 'قَلَمُ حِبْر', '🖊️', 'obj'],
  ['apple', 'apple', 'تُفّاحَة', '🍎', 'abc'], ['bear', 'bear', 'دُبّ', '🐻', 'abc'], ['cow', 'cow', 'بَقَرَة', '🐄', 'abc'], ['duck', 'duck', 'بَطَّة', '🦆', 'abc'], ['egg', 'egg', 'بَيْضَة', '🥚', 'abc'],
  ['fish', 'fish', 'سَمَكَة', '🐟', 'abc'], ['goat', 'goat', 'ماعِز', '🐐', 'abc'], ['hat', 'hat', 'قُبَّعَة', '👒', 'abc'], ['ink', 'ink', 'حِبْر', '🖋️', 'abc'], ['jet', 'jet', 'طائِرَةٌ نَفّاثَة', '✈️', 'abc'],
  ['kiwi', 'kiwi', 'كيوي', '🥝', 'abc'], ['lion', 'lion', 'أَسَد', '🦁', 'abc'], ['monkey', 'monkey', 'قِرْد', '🐒', 'abc'], ['nest', 'nest', 'عُشّ', '🪺', 'abc'], ['octopus', 'octopus', 'أُخْطُبوط', '🐙', 'abc'],
  ['quilt', 'quilt', 'لِحاف', 'pic:quilt', 'abc'], ['rabbit', 'rabbit', 'أَرْنَب', '🐇', 'abc'], ['sun', 'sun', 'شَمْس', '☀️', 'abc'], ['tiger', 'tiger', 'نَمِر', '🐯', 'abc'], ['umbrella', 'umbrella', 'مِظَلَّة', '☂️', 'abc'],
  ['vase', 'vase', 'مَزْهَرِيَّة', '🏺', 'abc'], ['wolf', 'wolf', 'ذِئْب', '🐺', 'abc'], ['fox', 'fox', 'ثَعْلَب', '🦊', 'abc'], ['yard', 'yard', 'فِناءُ البَيْت', '🏡', 'abc'], ['zebra', 'zebra', 'حِمارٌ وَحْشِيّ', '🦓', 'abc'],
];
const EV = {}; VOCAB.forEach(([id, en, ar, pic, g]) => { EV[id] = { id, en, ar, pic, g }; ph('en.w.' + id, en, 'en'); ph('en.a.' + id, ar); });
const LETTER_VOCAB = ABC.map(c => EN_LETTER_WORD[c] === 'pen' ? 'pen' : EN_LETTER_WORD[c]);
function picHtml(p, size = 56) {
  if (p.startsWith('col:')) return swatch(ECOL[p.slice(4)]).replace('<svg', `<svg width="${size}" height="${size}"`);
  if (p.startsWith('shape:')) return ESHAPE[p.slice(6)].replace('<svg', `<svg width="${size}" height="${size}"`);
  if (p.startsWith('pic:')) return EPIC[p.slice(4)].replace('<svg', `<svg width="${size}" height="${size}"`);
  if (p.startsWith('num:')) { const n = +p.slice(4); return `<span style="display:flex;flex-direction:column;align-items:center;gap:2px"><b style="font-size:${size * .7}px;line-height:1;color:var(--blue);font-family:-apple-system,Roboto,sans-serif">${n}</b><span style="font-size:${Math.max(12, size * .26)}px;line-height:1.1;max-width:${size * 2.2}px">${'🐪'.repeat(n)}</span></span>`; }
  return `<span style="font-size:${size}px;line-height:1.1">${p}</span>`;
}
VOCAB.forEach(([id]) => { const v = EV[id]; CARDS['en:' + id] = { en: true, word: v.en, mean: v.ar.replace(/[ً-ْ]/g, ''), say: 'en.w.' + id, sayAr: 'en.a.' + id, vis: () => picHtml(v.pic, 96) }; });
ph('subj.math', 'الرِّياضِيّات');
ph('subj.en', 'اللُّغَةُ الإِنْجليزِيَّة');
ph('en.listen', 'اسْمَعْ واخْتَرِ الصّورَة');
ph('en.reply', 'اسْمَعِ السُّؤال، واخْتَرِ الجَوابَ الصَّحيح');
ph('en.yesno', 'اسْمَع. هَلْ هذا صَحيح؟');
ph('en.letter', 'اسْمَعْ واخْتَرِ الحَرْف');
ph('en.next', 'ما الحَرْفُ الّذي يَأْتي بَعْد؟');
ph('en.match', 'أَيْنَ الحَرْفُ الصَّغيرُ لِهذا الحَرْف؟');
ph('en.first', 'ما الحَرْفُ الأَوَّلُ في هذِهِ الكَلِمَة؟');
ph('en.lettype', 'ضَعِ الحُروفَ القَصيرَةَ والطَّويلَةَ وذَواتِ الذَّيْل، كُلٌّ في مَكانِه');
const EN_FONT = `font-family:-apple-system,Roboto,'Segoe UI',sans-serif`;
const enTxt = t => `<span dir="ltr" lang="en" style="${EN_FONT}">${t}</span>`;

/* talk time: question -> right reply (+ wrong ones), from the book's dialogues */
const REPLY = {
  hello: ['hi', 'goodbye', 'seven'], whatsname: ['myname', 'fine', 'goodbye'], howareyou: ['fine', 'myname', 'seven'],
  goodbye: ['seeyou', 'hello', 'myname'], thankyou: ['yourewelcome', 'whatsname', 'seven'], thisis: ['nice', 'goodbye', 'seven'],
  nice: ['nicetoo', 'goodbye', 'myname'], howold: ['seven', 'fine', 'myname'], whatsthis: ['itsapencil', 'myname', 'fine'], closeeyes: ['okay', 'hello', 'seven'],
};
function makeEn(spec) {
  const [a, b, c] = spec.split('.');
  if (a === 'pick') return (st, api) => actEnPick(st, b, api);
  if (a === 'reply') return (st, api) => actReply(st, b, api);
  if (a === 'yesno') return (st, api) => actYesNo(st, api);
  if (a === 'letter') return (st, api) => actLetter(st, b, api);
  if (a === 'phon') return (st, api) => actPhon(st, b, api);
  if (a === 'trace') return (st, api) => actTrace(st, b, [1, 2], api);
  if (a === 'sort') return (st, api) => actSort(st, 'lettype', api);
  return (st, api) => api.done(0);
}
const EN_SKILL_NAME = spec => {
  const [a, b] = spec.split('.');
  const G = { class: 'جمل الفصل', greet: 'التحية', color: 'الألوان', action: 'أوامر الجسم', body: 'أجزاء الجسم', instr: 'تعليمات الفصل', family: 'العائلة', num: 'الأعداد ١–١٠', num5: 'الأعداد ١–٥', shape: 'الأشكال', obj: 'أدوات المدرسة', abc: 'كلمات الحروف' };
  if (a === 'pick') return 'English: ' + (G[b] || b);
  if (a === 'reply') return 'English: الرد على ' + EV[b].en;
  if (a === 'yesno') return 'English: Is it red?';
  if (a === 'letter') return 'English: ' + ({ listenU: 'سماع الحروف الكبيرة', listenL: 'سماع الحروف الصغيرة', next: 'ترتيب الحروف', match: 'الكبير والصغير' }[b] || b);
  if (a === 'phon') return 'English: الحرف الأول ' + b;
  if (a === 'trace') return 'English: كتابة ' + b;
  if (a === 'sort') return 'English: قصير وطويل وذيل';
  return spec;
};
function enAsk(stage, sayEn, arId, short) {
  // Arabic instruction, then the English word/question
  const a = el('div', 'ask');
  const b = el('button', 'ib', icon('speak')); b.setAttribute('aria-label', 'أعد');
  b.onclick = () => { fx('tap'); say(sayEn); };
  a.append(b, el('div', 'q', short));
  stage.append(a);
  setTimeout(async () => { await say(arId); await wait(150); say(sayEn); }, 250);
}
function actEnPick(stage, group, api) {
  let m = 0;
  let pool = VOCAB.map(v => v[0]).filter(id => EV[id].g === (group === 'num5' ? 'num' : group));
  if (group === 'num5') pool = pool.slice(0, 5);
  const target = pick(pool), n = pool.length >= 4 && group !== 'num' && group !== 'num5' ? 3 : 3;
  const opts = shuffle([target, ...shuffle(pool.filter(x => x !== target)).slice(0, n - 1)]);
  enAsk(stage, 'en.w.' + target, 'en.listen', '🔊 اسمع واختر');
  const area = el('div', 'area'); stage.append(area);
  const sp = el('button', 'bigspeak', icon('speak')); sp.style.alignSelf = 'center';
  sp.onclick = () => { fx('tap'); say('en.w.' + target); };
  const og = el('div', 'opts'); area.append(sp, og);
  opts.forEach(id => {
    const pic = group === 'num5' ? `<span style="font-size:24px;line-height:1.15;max-width:120px;display:block">${'🐒'.repeat(+id.slice(1))}</span>` : picHtml(EV[id].pic, 62);
    const b = el('button', 'opt', pic);
    b.onclick = () => {
      if (id === target) { b.classList.add('good'); praise(); api.done(m); }
      else { m++; wrong(b); say('en.w.' + id); }
    };
    og.append(b);
  });
}
function actReply(stage, q, api) {
  let m = 0;
  const [ans, ...bad] = REPLY[q];
  enAsk(stage, 'en.w.' + q, 'en.reply', 'اختر الرد الصحيح');
  const area = el('div', 'area'); stage.append(area);
  const bub = el('button', 'bubble', `${picHtml(EV[q].pic, 44)}<span>${enTxt(EV[q].en)}</span>`);
  bub.onclick = () => say('en.w.' + q);
  area.append(bub);
  const list = el('div', 'replies'); area.append(list);
  shuffle([ans, ...bad]).forEach(id => {
    const b = el('button', 'reply', `${picHtml(EV[id].pic, 36)}<span>${enTxt(EV[id].en)}</span>`);
    b.onclick = async () => {
      if (id === ans) { b.classList.add('good'); await say('en.w.' + id); praise(); api.done(m); }
      else { m++; wrong(b); say('en.w.' + id); }
    };
    list.append(b);
  });
}
Object.keys(ECOL).forEach(c => ph('en.q.isit.' + c, `Is it ${c}?`, 'en'));
ph('en.s.yes', 'Yes, it is.', 'en'); ph('en.s.no', "No, it isn't.", 'en');
function actYesNo(stage, api) {
  let m = 0;
  const cols = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown'];
  const real = pick(cols), asked = Math.random() < .5 ? real : pick(cols.filter(c => c !== real));
  enAsk(stage, 'en.q.isit.' + asked, 'en.yesno', enTxt(`Is it ${asked}?`));
  const area = el('div', 'area'); stage.append(area);
  const obj = el('button', 'bubble big', THINGS[pick(THING_KEYS)](ECOL[real]).replace('<svg', '<svg width="130" height="130"'));
  obj.onclick = () => say('en.q.isit.' + asked);
  area.append(obj);
  const ans = el('div', 'answers'); area.append(ans);
  [['yes', '✓ Yes, it is.'], ['no', "✗ No, it isn't."]].forEach(([k, t]) => {
    const b = el('button', 'ans', enTxt(t));
    b.onclick = async () => {
      if ((k === 'yes') === (asked === real)) { b.classList.add('good'); await say('en.s.' + k); praise(); api.done(m); }
      else { m++; wrong(b); }
    };
    ans.append(b);
  });
}
function actLetter(stage, mode, api) {
  let m = 0;
  const area = el('div', 'area');
  const big = c => `<span dir="ltr" style="${EN_FONT};font-size:64px;font-weight:600">${c}</span>`;
  let target, opts, label, sayId, arId;
  if (mode === 'next') {
    const i = rnd(23), seqL = ABC.slice(i, i + 3).map(x => x.toUpperCase());
    target = ABC[i + 3].toUpperCase();
    opts = shuffle([target, ...shuffle(ABC.filter(x => x.toUpperCase() !== target && !seqL.includes(x.toUpperCase()))).slice(0, 2).map(x => x.toUpperCase())]);
    sayId = 'en.ln.' + seqL[2].toLowerCase(); arId = 'en.next';
    enAsk(stage, sayId, arId, 'ما الحرف التالي؟');
    stage.append(area);
    const row = el('div', 'patrow'); row.style.direction = 'ltr';
    seqL.forEach(x => row.append(el('div', 'pt letter', big(x).replace('64px', '40px'))));
    row.append(el('div', 'pt blank', '?')); area.append(row);
  } else if (mode === 'match') {
    const c = pick(ABC); target = c;
    opts = shuffle([c, ...shuffle(ABC.filter(x => x !== c)).slice(0, 2)]);
    enAsk(stage, 'en.ln.' + c, 'en.match', 'أين الحرف الصغير؟');
    stage.append(area);
    area.append(el('div', 'bubble big', big(c.toUpperCase()).replace('64px', '96px')));
  } else {
    const upper = mode === 'listenU';
    const c = pick(ABC); target = upper ? c.toUpperCase() : c;
    opts = shuffle([target, ...shuffle(ABC.filter(x => x !== c)).slice(0, 2).map(x => upper ? x.toUpperCase() : x)]);
    enAsk(stage, 'en.ln.' + c, 'en.letter', '🔊 اسمع واختر الحرف');
    stage.append(area);
    const sp = el('button', 'bigspeak', icon('speak')); sp.style.alignSelf = 'center'; sp.onclick = () => say('en.ln.' + c);
    area.append(sp);
  }
  const og = el('div', 'opts'); area.append(og);
  opts.forEach(x => {
    const b = el('button', 'opt', big(x));
    b.onclick = () => { if (x === target) { b.classList.add('good'); say('en.ln.' + x.toLowerCase()); setTimeout(praise, 500); api.done(m); } else { m++; wrong(b); say('en.ln.' + x.toLowerCase()); } };
    og.append(b);
  });
}
function actPhon(stage, range, api) {
  let m = 0;
  const from = ABC.indexOf(range[0].toLowerCase()), to = ABC.indexOf(range[1].toLowerCase());
  const letters = ABC.slice(from, to + 1);
  const c = pick(letters), w = EN_LETTER_WORD[c], id = w;
  const opts = shuffle([c, ...shuffle(letters.length >= 3 ? letters.filter(x => x !== c) : ABC.filter(x => x !== c)).slice(0, 2)]);
  enAsk(stage, 'en.w.' + id, 'en.first', 'ما الحرف الأول؟');
  const area = el('div', 'area'); stage.append(area);
  const card = el('button', 'bubble big col', `${picHtml(EV[id].pic, 84)}<span dir="ltr" style="${EN_FONT};font-size:34px;letter-spacing:3px;font-weight:600"><u style="color:var(--blue)">&nbsp;?&nbsp;</u>${w.slice(1).toUpperCase()}</span>`);
  card.onclick = () => say('en.w.' + id);
  area.append(card);
  const og = el('div', 'opts'); area.append(og);
  opts.forEach(x => {
    const b = el('button', 'opt', `<span dir="ltr" style="${EN_FONT};font-size:60px;font-weight:600">${x.toUpperCase()}</span>`);
    b.onclick = () => {
      if (x === c) { b.classList.add('good'); card.querySelector('u').textContent = c.toUpperCase(); say('en.l.' + c.toUpperCase()); setTimeout(praise, 900); api.done(m); }
      else { m++; wrong(b); say('en.ln.' + x); }
    };
    og.append(b);
  });
}
// the book's lists (p.19): short aceimnorsuvwxz, tall bdfhkl, tail gjpqy
const LETTER_TYPE = c => 'gjpqy'.includes(c) ? 'tail' : 'bdfhkl'.includes(c) ? 'tall' : 'aceimnorsuvwxz'.includes(c) ? 'short' : 'none';
const linesIcon = (y0, y1) => `<svg viewBox="0 0 40 40" width="44" height="44"><path d="M2 6H38M2 26H38M2 36H38" stroke="#C9D7F2" stroke-width="1.2"/><path d="M2 16H38" stroke="#C9D7F2" stroke-dasharray="2 2"/><rect x="14" y="${y0}" width="12" height="${y1 - y0}" rx="3" fill="#2F7CF6"/></svg>`;

const EL = (id, u, n, t, ta, p, cards, acts, ch) => ({ id, u, n, t, ta, p, en: true, cards: cards && cards.map(c => 'en:' + c), acts: acts.map(a => 'en:' + a), ch: ch && 'en:' + ch });
const EN_LESSONS = [
  EL('e0', 0, 'Hi', 'Welcome!', 'جمل الفصل', '2–3', ['welcome', 'bags', 'pencils', 'books', 'seat', 'window', 'okay', 'thankyou', 'yourewelcome'], ['pick.class', 'pick.class', 'reply.thankyou', 'pick.class'], 'pick.class'),
  EL('e1-1', 1, '1-1', "Hello! What's your name?", 'مرحبًا! ما اسمك؟', '4–5', ['hello', 'hi', 'whatsname', 'myname'], ['reply.hello', 'reply.whatsname', 'pick.greet', 'reply.whatsname'], 'reply.hello'),
  EL('e1-2', 1, '1-2', 'How are you? Good-bye', 'كيف حالك؟ مع السلامة', '6–7', ['howareyou', 'fine', 'goodbye', 'seeyou'], ['reply.howareyou', 'reply.goodbye', 'pick.greet', 'reply.howareyou'], 'pick.greet'),
  EL('e1-3', 1, '1-3', 'Colors', 'الألوان', '8–9', ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'white', 'black', 'brown'], ['pick.color', 'pick.color', 'pick.color', 'pick.color', 'pick.color'], 'yesno'),
  EL('e1-4', 1, '1-4', 'The Alphabet A–Z', 'الحروف الكبيرة', '10–11', null, ['letter.listenU', 'letter.listenU', 'letter.next', 'letter.listenU', 'letter.next'], 'letter.next'),
  EL('e2-1', 2, '2-1', 'Close your eyes!', 'أغمض عينيك!', '12–13', ['closeeyes', 'openeyes', 'raisehands', 'clap'], ['pick.action', 'pick.action', 'reply.closeeyes', 'pick.action'], 'pick.action'),
  EL('e2-2', 2, '2-2', 'Head, Shoulders, Knees, and Toes', 'أجزاء الجسم', '14–15', ['head', 'shoulders', 'knees', 'toes', 'eyes', 'ears', 'mouth', 'nose'], ['pick.body', 'pick.body', 'pick.body', 'pick.body', 'pick.body'], 'pick.body'),
  EL('e2-3', 2, '2-3', 'Please stand up.', 'تعليمات الفصل', '16–17', ['standup', 'front', 'makeline', 'makecircle', 'goback', 'sitdown'], ['pick.instr', 'pick.instr', 'pick.instr', 'pick.instr'], 'pick.instr'),
  EL('e2-4', 2, '2-4', 'Small letters a–z', 'الحروف الصغيرة', '18–19', null, ['letter.match', 'letter.listenL', 'sort.lettype', 'letter.match', 'letter.listenL', 'sort.lettype'], 'letter.match'),
  EL('e3-1', 3, '3-1', 'This is my brother.', 'هذا أخي', '20–21', ['thisis', 'nice', 'nicetoo'], ['reply.thisis', 'reply.nice', 'reply.thisis', 'reply.nice'], 'reply.hello'),
  EL('e3-2', 3, '3-2', 'Five Little Monkeys', 'خمسة قرود صغيرة', '22–23', ['n1', 'n2', 'n3', 'n4', 'n5', 'mom', 'dad'], ['pick.num5', 'pick.num5', 'pick.family', 'pick.num5'], 'pick.num5'),
  EL('e3-3', 3, '3-3', 'My Family', 'عائلتي', '24–25', ['grandpa', 'grandma', 'dad', 'mom', 'brother', 'sister'], ['pick.family', 'pick.family', 'pick.family', 'pick.family'], 'pick.family'),
  EL('e3-4', 3, '3-4', 'Phonics: A B C D E', 'أصوات الحروف وكتابتها', '26–27', ['apple', 'bear', 'cow', 'duck', 'egg'], ['phon.AE', 'trace.A', 'trace.B', 'phon.AE', 'trace.C', 'trace.D', 'trace.E'], 'phon.AE'),
  EL('e4-1', 4, '4-1', 'How old are you?', 'كم عمرك؟', '28–29', ['howold', 'seven'], ['reply.howold', 'pick.num', 'reply.howold', 'pick.num'], 'reply.howold'),
  EL('e4-2', 4, '4-2', 'Numbers 1–10', 'الأعداد من ١ إلى ١٠', '30–31', ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n10'], ['pick.num', 'pick.num', 'pick.num', 'pick.num', 'pick.num'], 'pick.num'),
  EL('e4-3', 4, '4-3', 'Shapes', 'الأشكال', '32–33', ['square', 'triangle', 'rectangle', 'circle', 'diamond', 'star'], ['pick.shape', 'pick.shape', 'pick.shape', 'pick.shape'], 'pick.shape'),
  EL('e4-4', 4, '4-4', 'Phonics: F G H I J', 'أصوات الحروف وكتابتها', '34–35', ['fish', 'goat', 'hat', 'ink', 'jet'], ['phon.FJ', 'trace.F', 'trace.G', 'phon.FJ', 'trace.H', 'trace.I', 'trace.J'], 'phon.FJ'),
  EL('e5-1', 5, '5-1', "What's this? What's that?", 'ما هذا؟ ما ذلك؟', '36–37', ['whatsthis', 'itsapencil', 'pencil', 'notebook', 'book', 'eraser', 'orangefruit', 'pen'], ['reply.whatsthis', 'pick.obj', 'pick.obj', 'reply.whatsthis', 'pick.obj'], 'pick.obj'),
  EL('e5-2', 5, '5-2', 'How old are they?', 'كم أعمارهم؟', '38–39', null, ['pick.num', 'reply.howold', 'pick.num', 'pick.num'], 'pick.num'),
  EL('e5-3', 5, '5-3', 'What color is it?', 'ما لونه؟', '40–41', null, ['yesno', 'yesno', 'pick.color', 'yesno', 'yesno'], 'pick.color'),
  EL('e5-4', 5, '5-4', 'Review: A to J', 'مراجعة الحروف A–J', '42–43', null, ['phon.AJ', 'phon.AJ', 'phon.AJ', 'phon.AJ'], 'letter.next'),
  EL('ep-1', 6, 'P1', 'Alphabet Jingle: A–M', 'كلمات الحروف A–M', '44–45', ['kiwi', 'lion', 'monkey'], ['phon.AM', 'phon.AM', 'phon.AM', 'pick.abc'], 'phon.AM'),
  EL('ep-2', 6, 'P2', 'Alphabet Jingle: N–Z', 'كلمات الحروف N–Z', '44–45', ['nest', 'octopus', 'pen', 'quilt', 'rabbit', 'sun', 'tiger', 'umbrella', 'vase', 'wolf', 'fox', 'yard', 'zebra'], ['phon.NZ', 'phon.NZ', 'phon.NZ', 'phon.NZ'], 'phon.NZ'),
  EL('ep-3', 6, 'P3', 'Tracing: a b c d e', 'كتابة الحروف الصغيرة', '46', null, ['trace.a', 'trace.b', 'trace.c', 'trace.d', 'trace.e'], 'phon.AE'),
  EL('ep-4', 6, 'P4', 'Tracing: f g h i j', 'كتابة الحروف الصغيرة', '47', null, ['trace.f', 'trace.g', 'trace.h', 'trace.i', 'trace.j'], 'phon.FJ'),
  EL('ep-5', 6, 'P5', 'Tracing: k l m n o', 'كتابة الحروف', '48', null, ['trace.k', 'trace.K', 'trace.l', 'trace.L', 'trace.m', 'trace.M', 'trace.n', 'trace.N', 'trace.o', 'trace.O'], 'phon.KO'),
  EL('ep-6', 6, 'P6', 'Tracing: p q r s t', 'كتابة الحروف', '49', null, ['trace.p', 'trace.P', 'trace.q', 'trace.Q', 'trace.r', 'trace.R', 'trace.s', 'trace.S', 'trace.t', 'trace.T'], 'phon.PT'),
  EL('ep-7', 6, 'P7', 'Tracing: u v w x y z', 'كتابة الحروف', '50', null, ['trace.u', 'trace.U', 'trace.v', 'trace.V', 'trace.w', 'trace.W', 'trace.x', 'trace.X', 'trace.y', 'trace.Y', 'trace.z', 'trace.Z'], 'phon.UZ'),
];
const EN_UNITS = { 0: { t: 'Introduction', p: 'ص 2–3', cls: 'e0' }, 1: { t: 'Unit 1: My Friends', p: 'ص 4–11', cls: 'e1' }, 2: { t: 'Unit 2: My Body', p: 'ص 12–19', cls: 'e2' }, 3: { t: 'Unit 3: My Family', p: 'ص 20–27', cls: 'e3' }, 4: { t: 'Unit 4: How Old Are You?', p: 'ص 28–35', cls: 'e4' }, 5: { t: "Unit 5: What's This? What's That?", p: 'ص 36–43', cls: 'e5' }, 6: { t: 'Phonics Practice', p: 'ص 44–50', cls: 'e6' } };
const SUBJECTS = {
  math: { name: 'الرياضيات', icon: '🔢', title: 'رياضيات أولى', sub: 'الصف الأول، الفصل الدراسي الأول', lessons: MATH_LESSONS, units: MATH_UNITS, note: 'الدروس تنفتح بالترتيب. كل درس مكتوب عليه صفحاته في كتاب الطالب (طبعة ١٤٤٨هـ).' },
  en: { name: 'English', icon: '🔤', title: 'We Can! 1', sub: 'كتاب الطالب، الجزء الأول', lessons: EN_LESSONS, units: EN_UNITS, note: 'الدروس تنفتح بالترتيب. كل درس مكتوب عليه صفحاته في كتاب We Can! 1 (الجزء الأول).' },
};
function setSubject(k) { if (!SUBJECTS[k]) k = 'math'; S.subject = k; LESSONS = SUBJECTS[k].lessons; UNITS = SUBJECTS[k].units; }

/* ---------- word cards (بطاقات) ---------- */
function actCards(stage, list, api) {
  let i = 0;
  const box = el('div', 'stage'); stage.append(box);
  const render = () => {
    const c = CARDS[list[i]]; box.innerHTML = '';
    const cv = el('button', 'cardv', `<div class="vis">${c.vis()}</div>${c.dig ? `<div class="dig">${c.dig}</div>` : ''}<div class="word"${c.en ? ' dir="ltr" lang="en" style="font-family:-apple-system,Roboto,\'Segoe UI\',sans-serif"' : ''}>${c.word}</div>${c.mean ? `<div class="mean${c.en ? ' ar' : ''}">${c.mean}</div>` : ''}`);
    const speak = async () => { await say(c.say); if (c.sayAr && list[i] === key) { await wait(250); if (list[i] === key) say(c.sayAr); } };
    const key = list[i];
    cv.onclick = () => { fx('tap'); speak(); };
    const nav = el('div', 'answers');
    const nx = el('button', 'go', i < list.length - 1 ? 'التالي ‹' : 'هيا نلعب ‹');
    nx.onclick = () => { fx('tap'); i++; if (i >= list.length) { api.done(0); } else render(); };
    box.append(cv, nav); nav.append(nx);
    if (c.mount) c.mount(cv.querySelector('.vis'));
    speak();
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
  const rows = LESSONS.map((L, i) => { const st = S.lessons[L.id] || {}; return `<tr><td>${L.challenge ? '★' : L.n || AR(L.id)} ${L.t}<div class="note">ص ${L.p}</div></td><td>${st.done ? '★'.repeat(st.best) + '☆'.repeat(3 - st.best) : '—'}<div class="note">${AR(st.plays || 0)} مرة</div></td></tr>`; }).join('');
  const weak = Object.entries(S.sr).filter(([k, r]) => r.wrong > 0 && subjOf(k) === (S.subject || 'math')).sort((x, y) => (y[1].wrong - x[1].wrong) || (x[1].box - y[1].box)).slice(0, 6);
  const voiceOk = !!arVoice;
  box.innerHTML = `
  <div class="sec"><h3>التقدّم: ${SUBJECTS[S.subject || 'math'].name}</h3><table>${rows}</table></div>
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
const REC_GROUPS = [];
function renderRecList() {
  const list = $('#recList'); if (!list) return;
  const groups = [...REC_GROUPS, ['الإنجليزي: الكلمات والحروف', k => /^en\.(w|l)\./.test(k)], ['الإنجليزي: المعاني بالعربي', k => /^en\.a\./.test(k)], ['الإنجليزي: الأسئلة والجمل', k => /^en\.(q|s|listen|reply|yesno|letter$|next|match|first|lettype)/.test(k)], ['أساسية', k => /^(n\.|praise|retry|welcome|lesson|lock|cards)/.test(k)], ['البطاقات', k => /^c\./.test(k)], ['التعليمات', k => /^(sort|cmp|trace|build|numcmp|count\.(which|zero|only)|listen)/.test(k)], ['العدّ', k => /^count\.q/.test(k)]];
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

/* ---------- extension files ---------- */
const API = { $, el, AR, rnd, pick, shuffle, wait, icon, WORDS, WORDS_PLAIN, S, COLORS, KINDS, SHAPES, THINGS, ph, say, PH, fx, CARDS, tenFrames, ACTS, NAMES, askBar, praise, wrong, actSort, actTrace, actCards, dragTap,
  MATH_LESSONS, MATH_UNITS, SUBJECTS, EN_LESSONS, EN_UNITS, VOCAB, EV, REPLY, EPIC, picHtml, enTxt, enAsk, actEnPick, EL, EN_FONT, ABC, EN_LETTER_WORD, recGroups: REC_GROUPS, TPL, GLYPHS, spline, SILENT };
(window.EXT || []).forEach(f => f(API));
{ const o = {}; ['ar', 'isl', 'math', 'sci', 'en'].forEach(k => { if (SUBJECTS[k]) { o[k] = SUBJECTS[k]; delete SUBJECTS[k]; } }); Object.assign(SUBJECTS, o); } // tab order

/* ---------- start ---------- */
setSubject(S.subject || 'math');
$('#startPet').innerHTML = gazelle(petLevel());
$('#goBtn').onclick = () => { audioInit(); say('welcome'); goHome(); };
document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.hidden) AC.suspend(); else AC.resume(); });
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
window.__app = { S, get LESSONS() { return LESSONS; }, makeActivity, TPL, PH, CARDS, SUBJECTS, SKILL_NAME, gazelle, startLesson, goHome, setSubject }; // used by the automated tests
})();
