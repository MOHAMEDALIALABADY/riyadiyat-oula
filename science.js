/* science.js — Grade 1 science, part 1 (1448H): plants, animals and their homes, our earth, safety.
   The 3D worlds live in scenes3d.js and load only when a science lesson opens. Without WebGL, pictures take their place. */
(window.EXT = window.EXT || []).push(A => {
'use strict';
const { el, AR, rnd, pick, shuffle, wait, ph, say, fx, CARDS, ACTS, NAMES, askBar, praise, wrong, actSort, SUBJECTS } = A;
const plain = t => t.replace(/[ً-ْ]/g, '');
const area = stage => { const a = el('div', 'area'); stage.append(a); return a; };

/* ---------- names & groups ---------- */
const N = {
  camel: ['الجَمَل', '🐪'], cow: ['البَقَرَة', '🐄'], sheep: ['الخَروف', '🐑'], goat: ['الماعِز', '🐐'], horse: ['الحِصان', '🐎'], tiger: ['النَّمِر', '🐅'], cheetah: ['الفَهْد', '🐆'], lion: ['الأَسَد', '🦁'],
  zebra: ['الحِمارُ الوَحْشِيّ', '🦓'], giraffe: ['الزَّرافَة', '🦒'], deer: ['الأَيِّل', '🦌'], gazelle: ['الغَزال', '🦌'], fox: ['الثَّعْلَب', '🦊'], rabbit: ['الأَرْنَب', '🐇'], monkey: ['القِرْد', '🐒'],
  sparrow: ['العُصْفور', '🐦'], dove: ['الحَمامَة', '🕊️'], duck: ['البَطَّة', '🦆'], goose: ['الإِوَزَّة', '🪿'], flamingo: ['الفِلامِنْجو', '🦩'], heron: ['مالِكُ الحَزين', '🐦'], woodpecker: ['نَقّارُ الخَشَب', '🐦'], eagle: ['النَّسْر', '🦅'], ostrich: ['النَّعامَة', '🐦'], peacock: ['الطّاووس', '🦚'],
  snake: ['الأَفْعى', '🐍'], lizard: ['السِّحْلِيَّة', '🦎'], crocodile: ['التِّمْساح', '🐊'], turtle: ['السُّلَحْفاة', '🐢'], seaturtle: ['السُّلَحْفاةُ البَحْرِيَّة', '🐢'], frog: ['الضِّفْدَع', '🐸'],
  goldfish: ['السَّمَكَة', '🐠'], bluefish: ['السَّمَكَة', '🐟'], stripefish: ['السَّمَكَة', '🐠'], fish: ['السَّمَكَة', '🐟'], shark: ['القِرْش', '🦈'], dolphin: ['الدُّلْفين', '🐬'], whale: ['الحوت', '🐋'],
  ant: ['النَّمْلَة', '🐜'], beetle: ['الخُنْفُساء', '🪲'], spider: ['العَنْكَبوت', '🕷️'], butterfly: ['الفَراشَة', '🦋'], bee: ['النَّحْلَة', '🐝'],
  apple: ['التُّفّاحَة', '🍎'], tomato: ['الطَّماطِم', '🍅'], carrot: ['الجَزَر', '🥕'], strawberry: ['الفَراوِلَة', '🍓'], mango: ['المانْجو', '🥭'], lettuce: ['الخَسّ', '🥬'], corn: ['الذُّرَة', '🌽'], egg: ['البَيْض', '🥚'], seeds: ['البُذور', '🫘'], milk: ['الحَليب', '🥛'],
  stone: ['الحَجَر', '🪨'], rock: ['الصَّخْر', '🪨'], wall: ['الجِدار', '🧱'], can: ['العُلْبَة', '🥫'], bottle: ['القارورَة', '🍾'], bag: ['الكيس', '🛍️'], car: ['السَّيّارَة', '🚗'], chair: ['الكُرْسِيّ', '🪑'], ball: ['الكُرَة', '⚽'], cup: ['الكوب', '☕'], wool: ['الصّوف', '🧶'], wood: ['الخَشَب', '🪵'], penholder: ['حامِلُ الأَقْلام', '🖍️'], trash: ['النُّفايات', '🗑️'], bin: ['سَلَّةُ النُّفايات', '🗑️'],
  palm: ['النَّخْلَة', '🌴'], tree: ['الشَّجَرَة', '🌳'], cactus: ['الصَّبّار', '🌵'], acacia: ['شَجَرَةُ الطَّلْح', '🌳'], flower: ['الزَّهْرَة', '🌼'], seedling: ['البادِرَة', '🌱'], leaf: ['الوَرَقَة', '🍃'], lily: ['زَنْبَقَةُ الماء', '🪷'], coral: ['المَرْجان', '🪸'], seaweed: ['الأَعْشابُ البَحْرِيَّة', '🌿'], bush: ['الشُّجَيْرَة', '🌿'],
  water: ['الماء', '💧'], soil: ['التُّرْبَة', '🟫'], chimney: ['المَدْخَنَة', '🏭'], stem: ['السّاق', '🌿'], root: ['الجُذور', '🌱'], fruit: ['الثَّمَرَة', '🍅'],
};
const set = s => new Set(s.split(' '));
const ANIMAL = set('camel cow sheep goat horse tiger cheetah lion zebra giraffe deer gazelle fox rabbit monkey sparrow dove duck goose flamingo heron woodpecker eagle ostrich peacock snake lizard crocodile turtle seaturtle frog goldfish bluefish stripefish fish shark dolphin whale ant beetle spider butterfly bee coral');
const PLANT = set('palm tree cactus acacia flower lily seaweed bush seedling');
for (const k in N) ph('sci.n.' + k, N[k][0]);
// tall letters take the article; "where is …"
for (const k in N) ph('sci.w.' + k, `أَيْنَ ${N[k][0]}؟`);

/* ---------- 3D loader, worlds and pictures ---------- */
let lib = null;
const load = () => lib || (lib = import('./scenes3d.js').then(m => m.webgl() ? m : null).catch(() => null));
const FB = { farm: 'cow sheep goat duck tree palm flower car stone wall chair', desert: 'camel gazelle lizard snake cactus palm bush stone', grassland: 'zebra giraffe lion ostrich gazelle acacia cheetah', forest: 'tree deer fox rabbit woodpecker monkey', lake: 'frog lily duck goose flamingo heron fish', ocean: 'coral seaweed dolphin shark whale seaturtle fish', beach: 'bottle can bag bottle can bag', factory: 'chimney chimney chimney', valley: 'water soil rock tree sheep cow', plant: 'stem leaf flower fruit root', growth: 'seeds', needs: 'flower', dye: 'lettuce' };
const WAIT = { farm: 'غزال يجهّز المزرعة…', desert: 'غزال يجهّز الصحراء…', grassland: 'غزال يجهّز المنطقة العشبية…', forest: 'غزال يزرع أشجار الغابة…', lake: 'غزال يملأ البحيرة…', ocean: 'غزال يغوص في المحيط…', beach: 'غزال يذهب إلى الشاطئ…' };
let KEEP = null; const FIXED = set('farm desert grassland forest lake ocean valley plant');
function flatWorld(box, ids) { // pictures instead of 3D
  const g = el('div', 'emo'), w = { items: [], flat: true, smoke: [1, 1, 1], onTap: null, set() {}, tween() {} }; box.append(g);
  ids.split(' ').forEach((id, i) => { const b = el('button', '', N[id][1]); b.setAttribute('aria-label', plain(N[id][0])); if (['stem', 'root', 'leaf', 'fruit', 'soil', 'water'].includes(id)) b.append(el('small', '', `<br><span style="font-size:15px">${plain(N[id][0])}</span>`)); const it = { id, key: id + i, b, g: { userData: {} } }; b.onclick = () => w.onTap && w.onTap(it); g.append(b); w.items.push(it); });
  w.label = (it, t, c = '') => { const s = el('small', 'lbf ' + c, t); s.style.cssText = 'display:block;font-size:14px;font-weight:800'; it.b.append(s); return () => s.remove(); };
  w.bounce = it => it.b.classList.add('good'); w.shake = it => wrong(it.b); w.throwTo = it => { it.off = 1; it.b.classList.add('off'); }; w.bin = null; return w;
}
async function world(ar, name) {
  if (KEEP && KEEP.name === name && !KEEP.w.dead) { const K = KEEP; ar.append(K.box); K.w.items.forEach(i => { i.off = 0; }); K.clean.splice(0).forEach(f => f()); K.w.onTap = null; return K.w; }
  const box = el('div', 'world'), l = el('div', 'load', WAIT[name] || 'غزال يجهّز المشهد…'); box.append(l); ar.append(box);
  let w = null; const m = await load(); if (!box.isConnected) return null;
  if (m) { try { w = await m.mountScene(box, name); if (!w) return null; } catch (e) { console.warn('3D', name, e); } }
  if (!w) w = flatWorld(box, FB[name]); else if (WAIT[name]) box.append(el('div', 'hint', '👆 اسحب لتنظر حولك')); l.remove();
  const clean = [], lab = w.label; w.label = (...a) => { const f = lab(...a); clean.push(f); return f; };
  KEEP = FIXED.has(name) ? { name, box, w, clean } : null; return w;
}
const pic = id => N[id] ? `<span class="m3 ph" data-m="${id}" style="font-size:54px;display:grid;place-items:center;line-height:1.1">${N[id][1]}</span>` : `<span style="font-size:58px;line-height:1.15">${id}</span>`;
function hydrate(root) { const L = [...root.querySelectorAll('[data-m]')]; if (L.length) load().then(m => { if (m) L.forEach(x => m.shot(x.dataset.m).then(u => { if (!x.isConnected) return; const i = new Image(); i.className = 'm3'; i.alt = plain(N[x.dataset.m][0]); i.draggable = false; i.src = u; x.replaceWith(i); }).catch(() => {})); }); }

/* ---------- word cards ---------- */
const card = (k, word, text, mean, v) => { CARDS['sci:' + k] = { word, say: ph('sci.c.' + k, text), mean, vis: () => '<div class="world"><div class="load">لحظة…</div></div>', mount: async vis => {
  const box = vis.firstElementChild; KEEP = null; const m = await load(); if (!box.isConnected) return; const done = () => { const l = box.querySelector('.load'); if (l) l.remove(); };
  if (Array.isArray(v)) { done(); box.innerHTML = `<div class="emo" style="font-size:74px;gap:18px">${v.map(x => `<span>${x}</span>`).join('')}</div>`; return; }
  if (m) try { const w = await (FB[v] ? m.mountScene(box, v) : m.mountModel(box, v)); if (w) done(); return; } catch (e) { console.warn('3D', v, e); }
  done(); box.innerHTML = `<div class="emo" style="font-size:90px">${FB[v] ? FB[v].split(' ').slice(0, 5).map(i => N[i][1]).join(' ') : N[v][1]}</div>`;
} }; };
card('living', 'المَخْلوقاتُ الحَيَّة', 'المَخْلوقاتُ الحَيَّةُ تَنْمو، وَتَحْتاجُ إلى الغِذاءِ وَالماءِ وَالهَواء، وَتُنْتِجُ مَخْلوقاتٍ تُشْبِهُها', 'تنمو وتحتاج إلى الغذاء والماء والهواء', 'rabbit');
card('nonliving', 'أَشْياءُ غَيْرُ حَيَّة', 'الأَشْياءُ غَيْرُ الحَيَّةِ لا تَنْمو، وَلا تَحْتاجُ إلى الغِذاءِ وَالماء', 'لا تنمو ولا تحتاج إلى غذاء', 'stone');
card('root', 'الجُذور', 'الجُذورُ تُثَبِّتُ النَّباتَ في التُّرْبَة، وَتَمْتَصُّ الماءَ وَالأَمْلاح', 'تثبّت النبات وتمتص الماء', 'carrot');
card('stem', 'السّاق', 'السّاقُ تَحْمِلُ الأَوْراق، وَتَنْقُلُ الماءَ وَالغِذاء', 'تحمل الأوراق وتنقل الماء', 'tree');
card('leaf', 'الوَرَقَة', 'الأَوْراقُ تَصْنَعُ الغِذاءَ مِن ضَوْءِ الشَّمْسِ وَالهَواءِ وَالماء', 'تصنع الغذاء للنبات', 'leaf');
card('flower', 'الزَّهْرَة', 'الزَّهْرَةُ تُكَوِّنُ البُذور', 'تكوّن البذور', 'flower');
card('fruit', 'الثَّمَرَة', 'الثَّمَرَةُ تَحْمي البُذور', 'تحمي البذور', 'apple');
card('seed', 'البَذْرَة', 'البَذْرَةُ تَنْمو وَتُصْبِحُ نَباتًا جَديدًا', 'تنمو وتصبح نباتًا جديدًا', 'seeds');
card('seedling', 'البادِرَة', 'البادِرَة: نَباتٌ صَغيرٌ نَبَتَ مِنَ البَذْرَة', 'نبات صغير', 'seedling');
card('cactus', 'الصَّبّار', 'الصَّبّارُ يَعيشُ في الصَّحْراء. الأَشْواكُ تُساعِدُهُ عَلى حِفْظِ الماء', 'أشواكه تحفظ الماء', 'cactus');
card('mammal', 'الثَّدْيِيّات', 'الثَّدْيِيّات: حَيَواناتٌ لَها شَعْرٌ أَوْ فَرْو، تَلِدُ وَتَعْتَني بِصِغارِها', 'لها شعر أو فرو، وتلد', 'camel');
card('bird', 'الطُّيور', 'الطُّيور: حَيَواناتٌ لَها ريشٌ وَمِنْقارٌ وَجَناحانِ وَرِجْلان، وَتَضَعُ البَيْض', 'لها ريش ومنقار وجناحان', 'peacock');
card('reptile', 'الزَّواحِف', 'الزَّواحِف: حَيَواناتٌ جِلْدُها جافٌّ وَعَلَيْهِ قُشور', 'جلدها جاف وعليه قشور', 'crocodile');
card('amphibian', 'البَرْمائِيّات', 'البَرْمائِيّات: حَيَواناتٌ تَعيشُ عَلى اليابِسَةِ وَفي الماء، مِثْلُ الضِّفْدَع', 'تعيش على اليابسة وفي الماء', 'frog');
card('fish', 'الأَسْماك', 'الأَسْماك: تَعيشُ في الماء، وَلَها قُشورٌ وَزَعانِفُ وَخَياشيم', 'لها قشور وزعانف وخياشيم', 'stripefish');
card('insect', 'الحَشَرات', 'الحَشَرات: جِسْمُها ثَلاثَةُ أَجْزاء، وَلَها سِتُّ أَرْجُل', 'ثلاثة أجزاء وست أرجل', 'ant');
card('shelter', 'المَأْوى', 'المَأْوى: مَكانٌ آمِنٌ يَعيشُ فيهِ الحَيَوان', 'مكان آمن للحيوان', ['🪺', '🕳️', '🏠']);
card('gills', 'الخَياشيم', 'الخَياشيم: تَتَنَفَّسُ بِها السَّمَكَةُ في الماء', 'تتنفس بها السمكة', 'goldfish');
card('herbivore', 'آكِلُ النَّبات', 'الحَيَواناتُ الّتي تَأْكُلُ النَّباتَ لَها أَسْنانٌ مُسَطَّحَة', 'أسنانه مسطّحة', 'horse');
card('carnivore', 'آكِلُ اللَّحْم', 'الحَيَواناتُ الّتي تَأْكُلُ اللَّحْمَ لَها أَسْنانٌ حادَّة', 'أسنانه حادّة', 'tiger');
card('habitat', 'المَوْطِن', 'المَوْطِن: مَكانٌ تَعيشُ فيهِ المَخْلوقاتُ الحَيَّة', 'مكان تعيش فيه المخلوقات الحية', 'lake');
card('desert', 'الصَّحْراء', 'الصَّحْراء: مَكانٌ جافٌّ، تَنْزِلُ عَلَيْهِ أَمْطارٌ قَليلَة', 'مكان جاف قليل المطر', 'desert');
card('grassland', 'المِنْطَقَةُ العُشْبِيَّة', 'المِنْطَقَةُ العُشْبِيَّة: أَرْضٌ واسِعَةٌ فيها أَعْشابٌ كَثيرَة', 'أرض واسعة كثيرة الأعشاب', 'grassland');
card('forest', 'الغابَة', 'الغابَة: مَكانٌ فيهِ أَشْجارٌ كَثيرَةٌ وَطَويلَة', 'أشجار كثيرة وطويلة', 'forest');
card('lake', 'البُحَيْرَة', 'البُحَيْرَة: مِياهٌ عَذْبَةٌ تُحيطُ بِها اليابِسَة', 'مياه عذبة تحيط بها اليابسة', 'lake');
card('ocean', 'المُحيط', 'المُحيط: مِياهٌ مالِحَة، واسِعَةٌ وَعَميقَة', 'مياه مالحة واسعة وعميقة', 'ocean');
card('resource', 'المَوارِدُ الطَّبيعِيَّة', 'المَوارِدُ الطَّبيعِيَّة: أَشْياءُ نَحْصُلُ عَلَيْها مِنَ الأَرْضِ وَنَسْتَعْمِلُها', 'أشياء نحصل عليها من الأرض', 'valley');
card('pollution', 'التَّلَوُّث', 'التَّلَوُّث: أَشْياءُ ضارَّةٌ في الماءِ أَوِ الهَواءِ أَوِ اليابِسَة', 'أشياء ضارة في الماء أو الهواء أو اليابسة', 'factory');
card('reuse', 'إِعادَةُ الاسْتِعْمال', 'إِعادَةُ الاسْتِعْمال: اسْتِعْمالُ الشَّيْءِ مَرَّةً أُخْرى', 'استعمال الشيء مرة أخرى', 'penholder');
card('recycle', 'التَّدْوير', 'التَّدْوير: صُنْعُ شَيْءٍ جَديدٍ مِن شَيْءٍ قَديم', 'صنع شيء جديد من شيء قديم', 'bin');
card('reduce', 'التَّرْشيد', 'التَّرْشيد: اسْتِعْمالُ الشَّيْءِ بِمِقْدارٍ قَليل', 'استعمال الشيء بمقدار قليل', ['🚰', '💡']);

/* ---------- 1) the worlds: look around, name, find ---------- */
ph('sci.tour', 'المِسِ الأَشْياءَ لِتَعْرِفَ أَسْماءَها');
const tally = (ar, n) => { const t = el('div', 'tally', '<i></i>'.repeat(n)); ar.append(t); let k = 0; return () => { if (t.children[k]) t.children[k].classList.add('on'); return ++k; }; };
async function actTour(stage, name, api) {
  askBar(stage, 'sci.tour', 'المس الأشياء لتعرف أسماءها، واسحب لتنظر حولك'); const ar = area(stage), w = await world(ar, name); if (!w) return;
  const n = Math.min(5, new Set(w.items.map(i => i.id)).size), t = tally(ar, n), seen = new Set(); let over = false;
  w.onTap = it => { if (!it || over) return; w.bounce(it); fx('pop'); say('sci.n.' + it.id); if (seen.has(it.id)) return; seen.add(it.id); w.label(it, plain(N[it.id][0])); if (t() >= n) { over = true; setTimeout(() => api.done(0), 1500); } };
}
async function actWho(stage, name, api) {
  const ids0 = FB[name].split(' '), ar0 = el('div'); let m = 0, k = 0, over = false; const first = askBar(stage, 'sci.look', 'انظر جيدًا…'); const ar = area(stage), w = await world(ar, name); ar0.remove(); if (!w) return;
  const list = shuffle([...new Set(w.items.map(i => i.id))].filter(i => ids0.includes(i))).slice(0, 4), t = tally(ar, list.length), q = first.querySelector('.q'), spk = first.querySelector('button');
  const next = () => { q.textContent = plain(PHq(list[k])); say('sci.w.' + list[k]); spk.onclick = () => say('sci.w.' + list[k]); }; next();
  w.onTap = it => { if (!it || over) return; if (it.id === list[k]) { over = true; w.bounce(it); fx('ok'); w.label(it, plain(N[it.id][0]), 'ok'); t(); k++; if (k === list.length) { praise(); api.done(m); } else setTimeout(() => { over = false; next(); }, 1100); } else { m++; fx('bad'); w.shake(it); const f = w.label(it, plain(N[it.id][0]), 'no'); say('sci.n.' + it.id); setTimeout(f, 1400); } };
}
const PHq = id => A.PH['sci.w.' + id]; ph('sci.look', 'اُنْظُرْ جَيِّدًا');
const FIND = {
  living: ['المِسْ كُلَّ المَخْلوقاتِ الحَيَّة', i => ANIMAL.has(i) || PLANT.has(i), 'هذا لا يَنْمو. هُوَ غَيْرُ حَيّ'], nonliving: ['المِسِ الأَشْياءَ غَيْرَ الحَيَّة', i => !ANIMAL.has(i) && !PLANT.has(i), 'هذا مَخْلوقٌ حَيّ. إِنَّهُ يَنْمو'],
  plants: ['المِسْ كُلَّ النَّباتات', i => PLANT.has(i), 'هذا لَيْسَ نَباتًا'], animals: ['المِسْ كُلَّ الحَيَوانات', i => ANIMAL.has(i), 'هذا لَيْسَ حَيَوانًا'],
  birds: ['المِسْ كُلَّ الطُّيور', i => set('duck goose flamingo heron ostrich woodpecker').has(i), 'هذا لَيْسَ طائِرًا'], resL: ['المِسِ المَوارِدَ الحَيَّة', i => ANIMAL.has(i) || PLANT.has(i), 'هذا مَوْرِدٌ غَيْرُ حَيّ'], resN: ['المِسِ المَوارِدَ غَيْرَ الحَيَّة', i => !ANIMAL.has(i) && !PLANT.has(i), 'هذا مَوْرِدٌ حَيّ'],
};
for (const k in FIND) { ph('sci.f.' + k, FIND[k][0]); ph('sci.fx.' + k, FIND[k][2]); }
async function actFind(stage, name, what, api) {
  let m = 0, left, over = false; const [txt, test] = FIND[what]; askBar(stage, 'sci.f.' + what, plain(txt)); const ar = area(stage), w = await world(ar, name); if (!w) return;
  const good = w.items.filter(i => test(i.id)); left = good.length; const t = tally(ar, left), got = new Set();
  w.onTap = it => { if (!it || over) return; if (!test(it.id)) { m++; fx('bad'); w.shake(it); const f = w.label(it, plain(N[it.id][0]), 'no'); say('sci.fx.' + what); setTimeout(f, 1600); return; } w.bounce(it); say('sci.n.' + it.id); if (got.has(it)) return; got.add(it); fx('pop'); w.label(it, plain(N[it.id][0]) + ' ✓', 'ok'); t(); if (!--left) { over = true; setTimeout(praise, 900); setTimeout(() => api.done(m), 1300); } };
}

/* ---------- 2) plants ---------- */
const PART = { root: ['الجُذور', 'أَيُّ جُزْءٍ يُثَبِّتُ النَّباتَ في التُّرْبَة، وَيَمْتَصُّ الماء؟'], stem: ['السّاق', 'أَيُّ جُزْءٍ يَحْمِلُ الأَوْراق، وَيَنْقُلُ الماء؟'], leaf: ['الوَرَقَة', 'أَيُّ جُزْءٍ يَصْنَعُ الغِذاءَ لِلنَّبات؟'], flower: ['الزَّهْرَة', 'أَيُّ جُزْءٍ يُكَوِّنُ البُذور؟'], fruit: ['الثَّمَرَة', 'أَيُّ جُزْءٍ يَحْمي البُذور؟'] };
for (const k in PART) { ph('sci.p.' + k, PART[k][1]); ph('sci.pw.' + k, 'المِسِ ' + PART[k][0].replace(/^ا/, '')); }
async function actParts(stage, mode, api) {
  let m = 0, k = 0, busy = false; const list = shuffle(Object.keys(PART)), id = x => mode === 'role' ? 'sci.p.' + x : 'sci.w.' + x; const bar = askBar(stage, id(list[0]), plain(A.PH[id(list[0])])), ar = area(stage), w = await world(ar, 'plant'); if (!w) return;
  const t = tally(ar, 5), q = bar.querySelector('.q'); bar.querySelector('button').onclick = () => say(id(list[k]));
  w.onTap = it => { if (!it || busy) return; if (it.id === list[k]) { busy = true; w.bounce(it); fx('ok'); w.label(it, plain(PART[it.id][0]), 'ok'); say('sci.n.' + it.id); t(); if (++k === 5) { setTimeout(praise, 800); setTimeout(() => api.done(m), 1200); } else setTimeout(() => { busy = false; q.textContent = plain(A.PH[id(list[k])]); say(id(list[k])); }, 1300); } else { m++; fx('bad'); w.shake(it); const f = w.label(it, plain(N[it.id][0]), 'no'); say('sci.n.' + it.id); setTimeout(f, 1400); } };
}
const GROW = [['بَذْرَة', '🫘'], ['بَذْرَةٌ لَها جُذور', '🫘'], ['بَذْرَةٌ نابِتَة', '🌱'], ['بادِرَة', '🌿'], ['نَباتٌ مُكْتَمِلُ النُّمُوّ', '🪴']];
GROW.forEach((g, i) => ph('sci.g.' + i, g[0])); ph('sci.grow', 'اِسْقِ البَذْرَةَ بِالماء، وَشاهِدْ كَيْفَ تَنْمو'); ph('sci.growseq', 'رَتِّبْ مَراحِلَ نُمُوِّ النَّبات. المِسِ الأولى أَوَّلًا');
let growPics = null;
function snapAll(box, w) { if (growPics || w.flat) return; const P = []; for (let i = 0; i < 5; i++) { w.set('stage', i); w.step(.05, 30); const c = box.querySelector('canvas'), q = document.createElement('canvas'), s = Math.min(c.width, c.height) * [.42, .42, .5, .62, .86][i], cy = c.height * [.63, .63, .6, .55, .5][i]; q.width = q.height = 220; q.getContext('2d').drawImage(c, (c.width - s) / 2, Math.min(c.height - s, cy - s / 2), s, s, 0, 0, 220, 220); P.push(q.toDataURL('image/jpeg', .85)); } w.set('stage', 0); growPics = P; }
async function actGrow(stage, api) {
  let i = 0, busy = false; askBar(stage, 'sci.grow', 'اسقِ البذرة وشاهد كيف تنمو'); const ar = area(stage), w = await world(ar, 'growth'); if (!w) return; if (!w.flat) snapAll(ar.querySelector('.world'), w);
  const inf = el('div', 'info', GROW[0][0]), b = el('button', 'go', '🚿 اسقِ'); b.style.alignSelf = 'center'; ar.append(inf, b); const t = tally(ar, 5); t(); say('sci.g.0');
  const draw = () => { inf.textContent = GROW[i][0]; if (w.flat) w.items[0].b.textContent = GROW[i][1]; else w.set('stage', i); say('sci.g.' + i); t(); };
  b.onclick = () => { if (busy || i >= 4) return; busy = true; fx('pop'); i++; draw(); setTimeout(() => { busy = false; }, 1200); if (i === 4) { b.style.visibility = 'hidden'; setTimeout(praise, 1600); setTimeout(() => api.done(0), 2600); } };
}
async function actGrowSeq(stage, api) {
  askBar(stage, 'sci.growseq', 'رتّب مراحل نمو النبات'); const ar = area(stage);
  if (!growPics) { const h = el('div', 'world'); h.style.cssText = 'min-height:260px'; h.append(el('div', 'load', 'غزال يصوّر النبات…')); ar.append(h); const m = await load(); if (!h.isConnected) return; if (m) try { const w = await m.mountScene(h, 'growth'); if (!w) return; snapAll(h, w); w.dispose(); } catch (e) { console.warn('3D', e); } h.remove(); }
  orderTap(ar, GROW.map((g, i) => ({ html: `${growPics ? `<img src="${growPics[i]}" alt="" draggable="false">` : `<span style="font-size:44px">${g[1]}</span>`}${plain(g[0])}`, say: 'sci.g.' + i })), api);
}
function orderTap(ar, list, api) { // tap the pictures from first to last
  let m = 0, at = 0; const top = el('div', 'steps5'), pool = el('div', 'steps5'); top.style.gridTemplateColumns = `repeat(${list.length},1fr)`; pool.style.gridTemplateColumns = `repeat(${list.length === 5 ? 3 : list.length === 4 ? 2 : 3},1fr)`; pool.classList.add('pk'); ar.append(top, pool); const S = list.map((_, i) => { const c = el('div', 'blank', AR(i + 1)); top.append(c); return c; });
  shuffle(list.map((x, i) => [x, i])).forEach(([x, i]) => { const b = el('button', '', x.html); b.onclick = () => { if (b.dataset.u) return; if (x.say) say(x.say); if (i !== at) { m++; wrong(b); return; } b.dataset.u = 1; b.style.visibility = 'hidden'; S[at].className = ''; S[at].innerHTML = x.html; fx('pop'); if (++at === list.length) { setTimeout(praise, 900); setTimeout(() => api.done(m), 1300); } }; pool.append(b); }); hydrate(ar);
}
ph('sci.needs', 'النَّباتُ ذابِل. ماذا يَحْتاجُ لِيَنْمو؟ اخْتَرْ ثَلاثَةَ أَشْياء'); ph('sci.needs.ok', 'النَّباتُ يَحْتاجُ إلى ضَوْءِ الشَّمْسِ وَالماءِ وَالهَواء');
async function actNeeds(stage, api) {
  let m = 0, left = 3; askBar(stage, 'sci.needs', 'النبتة ذابلة! ماذا تحتاج لتنمو؟ اختر ٣'); const ar = area(stage), w = await world(ar, 'needs'); if (!w) return; const bar = el('div', 'choices'); ar.append(bar);
  shuffle([['sun', '☀️', 'ضوء الشمس'], ['water', '💧', 'الماء'], ['air', '💨', 'الهواء'], [0, '🍬', 'الحلوى'], [0, '🧸', 'الألعاب']]).forEach(([k, e, t]) => { const b = el('button', 'dg', e); b.setAttribute('aria-label', t); b.style.width = b.style.height = '72px'; b.style.fontSize = '42px'; b.onclick = () => { if (b.dataset.u) return; if (!k) { m++; wrong(b); say(t + ' لا تُساعِدُ النَّبات'); return; } b.dataset.u = 1; b.classList.add('good'); w.set(k); fx('ok'); say(t); if (!--left) { setTimeout(() => say('sci.needs.ok'), 1200); setTimeout(() => { fx('star'); api.done(m); }, 4600); } }; bar.append(b); });
}
ph('sci.dye', 'ضَعِ الكَرَفْسَ في ماءٍ مُلَوَّن، وَشاهِدْ ماذا يَحْدُث'); ph('sci.dyeq', 'أَيُّ جُزْءٍ نَقَلَ الماءَ إلى الأَوْراق؟');
async function actDye(stage, api) {
  let m = 0; askBar(stage, 'sci.dye', 'تجربة: اختر لون الماء، وراقب الكرفس'); const ar = area(stage), w = await world(ar, 'dye'); if (!w) return; const bar = el('div', 'answers'); ar.append(bar);
  [['red', '🔴 أحمر'], ['blue', '🔵 أزرق']].forEach(([k, t]) => { const b = el('button', 'ans', t); b.onclick = () => { if (bar.dataset.u) return; bar.dataset.u = 1; b.classList.add('good'); w.set('color', k); fx('pop'); say('اُنْظُرْ. الماءُ يَصْعَدُ في السّاق'); setTimeout(() => { bar.remove(); if (!ar.isConnected) return; say('sci.dyeq'); const q = el('div', 'answers'); ar.append(el('div', 'info', 'أي جزء نقل الماء إلى الأوراق؟'), q); shuffle([['السّاق', 1], ['الزَّهْرَة', 0], ['الثَّمَرَة', 0]]).forEach(([x, ok]) => { const y = el('button', 'ans', plain(x)); y.style.minWidth = '96px'; y.onclick = () => { say(x); if (ok) { y.classList.add('good'); setTimeout(praise, 700); api.done(m); } else { m++; wrong(y); } }; q.append(y); }); }, w.flat ? 800 : 6000); }; bar.append(b); });
}

/* ---------- 3) our earth ---------- */
ph('sci.clean', 'الشّاطِئُ مُلَوَّث. المِسِ النُّفاياتِ لِتَضَعَها في السَّلَّة'); ph('sci.clean.ok', 'شاطِئٌ نَظيف! الحَيَواناتُ سَعيدَة');
async function actClean(stage, api) {
  askBar(stage, 'sci.clean', 'نظّف الشاطئ: المس النفايات'); const ar = area(stage), w = await world(ar, 'beach'); if (!w) return; let left = w.items.length; const t = tally(ar, left);
  w.onTap = it => { if (!it || it.off) return; w.throwTo(it, w.bin); fx('pop'); t(); if (!--left) { setTimeout(() => { fx('star'); say('sci.clean.ok'); }, 900); setTimeout(() => api.done(0), 3000); } };
}
ph('sci.air', 'دُخانُ المَصْنَعِ يُلَوِّثُ الهَواء. المِسِ المَداخِنَ لِتُرَكِّبَ لَها مُرَشِّحًا'); ph('sci.air.ok', 'الهَواءُ نَظيفٌ الآن');
async function actAir(stage, api) {
  askBar(stage, 'sci.air', 'الدخان يلوّث الهواء: المس كل مدخنة لتركّب لها مرشّحًا'); const ar = area(stage), w = await world(ar, 'factory'); if (!w) return; let left = 3; const t = tally(ar, 3);
  w.onTap = it => { if (!it || it.off) return; it.off = 1; const k = w.items.indexOf(it); if (w.smoke) w.smoke[k] = 0; if (it.g.userData.cap) it.g.userData.cap.visible = true; if (w.flat) it.b.classList.add('good'); fx('ok'); t(); if (!--left) { setTimeout(() => say('sci.air.ok'), 900); setTimeout(() => { fx('star'); api.done(0); }, 3200); } };
}
/* picture graph (الرسم بالصور) */
const PICT = { seeds: ['بُذورُ خالِد', [['فاصولياء', 5, '🫘'], ['تباع الشمس', 7, '🌻'], ['ذرة', 4, '🌽'], ['تمر', 6, '🌴']], 'نَوْع'], cans: ['العُلَبُ الّتي جُمِعَت', [['السبت', 5, '🥫'], ['الأحد', 4, '🥫'], ['الاثنين', 2, '🥫'], ['الثلاثاء', 6, '🥫'], ['الأربعاء', 3, '🥫']], 'يَوْم'], wash: ['كَمْ مَرَّةً نَسْتَعْمِلُ الماءَ في اليَوْم', [['غسل اليدين', 3, '🧼'], ['تنظيف الأسنان', 2, '🪥'], ['الوضوء', 5, '🚰'], ['الشرب', 6, '🥛']], 'شَيْء'] };
function actPict(stage, k, api) {
  let m = 0, i = 0; const [title, rows, unit] = PICT[k], by = [...rows].sort((a, b) => b[1] - a[1]), r = pick(rows), qs = [['أَيُّ ' + unit + ' لَهُ أَكْبَرُ عَدَد؟', by[0][0]], ['أَيُّ ' + unit + ' لَهُ أَصْغَرُ عَدَد؟', by.at(-1)[0]], ['كَمِ العَدَدُ عِنْدَ ' + r[0] + '؟', r[1]]];
  const bar = askBar(stage, title + '. ' + qs[0][0], plain(qs[0][0])), ar = area(stage); ar.append(el('div', 'info', plain(title)), el('div', 'pict', rows.map(x => `<div><b>${x[0]}</b><span>${x[2].repeat(x[1])}</span></div>`).join(''))); const box = el('div', 'answers'); ar.append(box);
  const ask = () => { const [q, a] = qs[i]; bar.querySelector('.q').textContent = plain(q); bar.querySelector('button').onclick = () => say(q); if (i) say(q); box.innerHTML = ''; const o = typeof a === 'number' ? shuffle([a, a + 1, a - 1]) : rows.map(x => x[0]); o.forEach(v => { const b = el('button', 'ans', typeof v === 'number' ? AR(v) : v); b.style.cssText = 'min-width:84px;height:62px;padding:0 14px;font-size:19px'; b.onclick = () => { if (b.dataset.u) return; if (v !== a) { m++; wrong(b); return; } b.dataset.u = 1; b.classList.add('good'); fx('ok'); if (++i === qs.length) { praise(); api.done(m); } else setTimeout(ask, 900); }; box.append(b); }); }; ask();
}

/* ---------- 4) sort, quiz, choose all, put in order ---------- */
const T = (e, t) => `<span style="font-size:40px;line-height:1.1">${e}</span>${t ? `<small>${t}</small>` : ''}`;
const SORT = {
  living: ['ضَعِ المَخْلوقاتِ الحَيَّةَ في سَلَّة، وَالأَشْياءَ غَيْرَ الحَيَّةِ في سَلَّة', [['a', '🌱', 'حيّ', 'rabbit tree sparrow flower snake ant cactus goat'], ['b', '🪨', 'غير حيّ', 'stone car ball chair cup bottle']]],
  mambird: ['ضَعِ الثَّدْيِيّاتِ في سَلَّة، وَالطُّيورَ في سَلَّة', [['a', '🐾', 'ثدييات', 'camel rabbit cow lion horse monkey dolphin'], ['b', '🪶', 'طيور', 'sparrow duck eagle ostrich flamingo peacock dove']]],
  repfish: ['ضَعِ الزَّواحِفَ في سَلَّة، وَالأَسْماكَ في سَلَّة', [['a', '🐊', 'زواحف', 'snake crocodile lizard turtle'], ['b', '🐟', 'أسماك', 'goldfish shark bluefish stripefish']]],
  insect: ['الحَشَرَةُ لَها سِتُّ أَرْجُل. ضَعِ الحَشَراتِ في سَلَّتِها', [['a', '🐜', 'حشرة', 'ant butterfly beetle bee'], ['b', '❌', 'ليست حشرة', 'spider frog lizard sparrow']]],
  teeth: ['مَن يَأْكُلُ النَّبات؟ وَمَن يَأْكُلُ اللَّحْم؟', [['a', '🌿', 'نبات', 'cow horse rabbit goat sheep zebra giraffe'], ['b', '🥩', 'لحم', 'tiger lion cheetah shark']]],
  landwater: ['مَن يَعيشُ عَلى اليابِسَة؟ وَمَن يَعيشُ في الماء؟', [['a', '⛰️', 'اليابسة', 'camel giraffe deer monkey zebra lion'], ['b', '🌊', 'الماء', 'whale shark dolphin goldfish stripefish seaturtle']]],
  homes: ['ضَعْ كُلَّ مَخْلوقٍ في مَوْطِنِه', [['a', '🏜️', 'الصحراء', 'camel cactus lizard'], ['b', '🌾', 'العشبية', 'zebra giraffe lion'], ['c', '🌲', 'الغابة', 'deer woodpecker monkey']]],
  lakesea: ['مَن يَعيشُ في البُحَيْرَة؟ وَمَن يَعيشُ في المُحيط؟', [['a', '🏞️', 'البحيرة', 'frog heron lily goose flamingo'], ['b', '🌊', 'المحيط', 'whale shark dolphin coral seaturtle']]],
  source: ['مِن أَيْنَ نَحْصُلُ عَلَيْه؟ مِنَ النَّباتِ أَمْ مِنَ الحَيَوان؟', [['a', '🌳', 'من النبات', 'apple wood carrot corn lettuce strawberry'], ['b', '🐄', 'من الحيوان', 'milk egg wool']]],
  resource: ['ضَعِ المَوارِدَ الحَيَّةَ في سَلَّة، وَغَيْرَ الحَيَّةِ في سَلَّة', [['a', '🌱', 'حيّ', 'tree cow sheep palm goat'], ['b', '💧', 'غير حيّ', 'rock water soil']]],
  food: ['أَيُّ طَعامٍ ثَمَرَة؟', [['a', '🍎', 'ثمرة', 'apple mango tomato strawberry'], ['b', '🥬', 'ليس ثمرة', 'carrot lettuce milk egg']]],
};
for (const k in SORT) ph('sci.s.' + k, SORT[k][0]);
const NOPIC = set('water soil');
function sciSort(stage, k, api) {
  const g = SORT[k], each = g[1].length === 3 ? 2 : 3, items = []; g[1].forEach(([key, , , ids]) => shuffle(ids.split(' ')).slice(0, each).forEach(id => items.push({ key, say: 'sci.n.' + id, html: NOPIC.has(id) ? T(N[id][1], '') : pic(id) })));
  actSort(stage, { prompt: 'sci.s.' + k, bins: g[1].map(([key, e, t]) => ({ key, html: `<span style="font-size:34px">${e}</span><small>${t}</small>` })), items }, api); hydrate(stage);
}
// quiz: [question, picture shown or '', right, wrong, wrong]; an option is a model id or 'emoji|text'
const QUIZ = {
  living: [['أَيُّها مَخْلوقٌ حَيّ؟', '', 'rabbit', 'stone', 'car'], ['أَيُّها شَيْءٌ غَيْرُ حَيّ؟', '', 'stone', 'tree', 'duck'], ['أَيُّها يَنْمو وَيَكْبُر؟', '', 'tree', 'chair', 'ball'], ['أَيُّها يَحْتاجُ إلى الغِذاءِ وَالماء؟', '', 'goat', 'cup', 'car'], ['مَن يُشْبِهُ صَغيرُهُ أُمَّه؟', '', 'cow', 'bottle', 'wall']],
  parts: [['أَيُّ طَعامٍ هُوَ جَذْر؟', '', 'carrot', 'lettuce', 'apple'], ['أَيُّ طَعامٍ هُوَ أَوْراق؟', '', 'lettuce', 'carrot', 'mango'], ['أَيُّ طَعامٍ هُوَ ثَمَرَة؟', '', 'mango', 'carrot', 'lettuce'], ['جِذْعُ الشَّجَرَةِ هُوَ…', 'tree', '🌿|ساق', '🌼|زهرة', '🍎|ثمرة']],
  mango: [['كَيْفَ يَكونُ المَكانُ المُناسِبُ لِزِراعَةِ المانْجو؟', 'mango', '☀️|دافئ', '❄️|بارد جدًا', '🌑|مظلم'], ['أَيُّ مِنْطَقَةٍ في المَمْلَكَةِ تَشْتَهِرُ بِزِراعَةِ المانْجو؟', 'mango', '🥭|جازان', '🏔️|تبوك', '🏜️|الجوف']],
  grow: [['مِن أَيِّ شَيْءٍ يَنْمو النَّباتُ الجَديد؟', '', 'seeds', 'stone', 'ball'], ['ما اسْمُ النَّباتِ الصَّغير؟', 'seedling', '🌱|بادرة', '🪨|صخرة', '🍎|ثمرة'], ['ماذا تُصْبِحُ الزَّهْرَة؟', 'flower', '🍑|ثمرة', '🪨|حجرًا', '☁️|غيمة'], ['ما أَوَّلُ ما يَخْرُجُ مِنَ البَذْرَة؟', 'seeds', '🌱|الجذور', '🌸|الأزهار', '🍅|الثمار']],
  places: [['أَيُّ نَباتٍ يَعيشُ في الصَّحْراء؟', '', 'cactus', 'lily', 'seaweed'], ['أَشْواكُ الصَّبّارِ تُساعِدُهُ عَلى…', 'cactus', '💧|حفظ الماء', '🎵|الغناء', '🏃|الجري'], ['كَيْفَ تَكونُ الصَّحْراء؟', '', '☀️|جافة قليلة المطر', '🌧️|رطبة كثيرة المطر', '❄️|مغطاة بالثلج'], ['الأَوْراقُ الكَبيرَةُ في الغابَةِ تُساعِدُ النَّباتَ عَلى…', 'leaf', '💦|التخلص من الماء الزائد', '🔥|الاحتراق', '🛌|النوم']],
  kinds: [['أَيُّ حَيَوانٍ يُغَطّي جِسْمَهُ الرّيش؟', '', 'sparrow', 'cow', 'snake'], ['أَيُّ حَيَوانٍ لَهُ فَرْو؟', '', 'rabbit', 'frog', 'goldfish'], ['أَيُّ حَيَوانٍ لَهُ قُشورٌ وَزَعانِف؟', '', 'goldfish', 'monkey', 'duck'], ['أَيُّ حَيَوانٍ يَعيشُ عَلى اليابِسَةِ وَفي الماء؟', '', 'frog', 'camel', 'sparrow'], ['أَيُّ حَيَوانٍ لَهُ سِتُّ أَرْجُل؟', '', 'ant', 'horse', 'duck'], ['أَيُّ حَيَوانٍ لَهُ دِرْع؟', '', 'turtle', 'rabbit', 'snake'], ['أَيُّ طائِرٍ لا يَطير؟', '', 'ostrich', 'eagle', 'sparrow']],
  needs: [['بِماذا تَتَنَفَّسُ السَّمَكَة؟', 'goldfish', '🐟|الخياشيم', '👃|الأنف', '👂|الأذنان'], ['بِماذا يَتَنَفَّسُ الجَمَل؟', 'camel', '🫁|الرئتان', '🐟|الخياشيم', '🦴|العظام'], ['أَيُّ حَيَوانٍ أَسْنانُهُ حادَّة؟', '', 'tiger', 'cow', 'rabbit'], ['أَيُّ حَيَوانٍ أَسْنانُهُ مُسَطَّحَة؟', '', 'cow', 'lion', 'tiger'], ['أَيُّ حَيَوانٍ يَطيرُ بِجَناحَيْه؟', '', 'eagle', 'horse', 'crocodile'], ['مَن يَجْري بِسُرْعَةٍ كَبيرَةٍ بِأَرْجُلِه؟', '', 'cheetah', 'turtle', 'snake'], ['ما مَأْوى العُصْفور؟', 'sparrow', '🪺|العش', '🕳️|الجحر', '🌊|البحر']],
  land: [['عُنُقُ الزَّرافَةِ الطَّويلُ يُساعِدُها عَلى…', 'giraffe', '🍃|أكل الأوراق العالية', '🏊|السباحة', '🪽|الطيران'], ['أَيْنَ يَعيشُ الجَمَل؟', 'camel', '🏜️|الصحراء', '🌊|المحيط', '🌲|الغابة'], ['أَيْنَ يَجِدُ نَقّارُ الخَشَبِ مَأْواه؟', 'woodpecker', '🪵|جذع الشجرة', '🏖️|الرمل', '🌊|الماء'], ['لِماذا تَرْتَفِعُ أَشْجارُ الغابَة؟', 'tree', '☀️|لتصل إلى ضوء الشمس', '🌙|لترى القمر', '🐟|لتأكل السمك'], ['أَيْنَ تَخْتَبِئُ الحَيَواناتُ في المِنْطَقَةِ العُشْبِيَّة؟', 'zebra', '🌾|بين الأعشاب', '☁️|في الغيوم', '🧊|في الثلج']],
  water: [['كَيْفَ يَكونُ ماءُ البُحَيْرَة؟', '', '💧|عذب', '🧂|مالح', '🍬|حلو مثل الحلوى'], ['كَيْفَ يَكونُ ماءُ المُحيط؟', 'whale', '🧂|مالح', '💧|عذب', '☕|ساخن'], ['ما أَكْبَرُ المَواطِن؟', '', '🌊|المحيط', '🏞️|البحيرة', '🏜️|الصحراء'], ['جِلْدُ الدُّلْفينِ السَّميكُ يُساعِدُهُ عَلى…', 'dolphin', '🌡️|البقاء دافئًا', '🪽|الطيران', '🥕|الأكل'], ['بِماذا تَسْبَحُ السَّمَكَة؟', 'stripefish', '🐟|الذيل والزعانف', '🦵|الأرجل', '🪽|الأجنحة'], ['ماذا تُعْطي النَّباتاتُ لِحَيَواناتِ البُحَيْرَة؟', 'lily', '🥬|الغذاء والمأوى', '🧸|الألعاب', '👟|الأحذية']],
  use: [['ماذا نَصْنَعُ مِنَ الصُّخور؟', 'stone', 'wall', 'cup', 'wool'], ['ماذا يَصْنَعُ الإِنْسانُ مِنَ الطّين؟', '🟫|', 'cup', 'wool', 'milk'], ['ماذا نَصْنَعُ مِن صوفِ الخَروف؟', 'wool', '🧥|الملابس', '🧱|الجدار', '🥛|الحليب'], ['ماذا نَصْنَعُ مِنَ الخَشَب؟', 'wood', 'chair', 'bottle', 'can'], ['ماذا نَحْتاجُ لِنَتَنَفَّس؟', '', '💨|الهواء', '🪨|الصخور', '🪵|الخشب'], ['أَيْنَ تَنْمو النَّباتات؟', 'seedling', '🟫|التربة', '🪨|الصخر', '☁️|الغيوم'], ['مَن يُعْطينا الحَليب؟', 'milk', 'cow', 'snake', 'eagle']],
  pollution: [['أَيُّها يُلَوِّثُ الهَواء؟', '', '🏭|دخان المصانع', '🌳|الأشجار', '🌤️|ضوء الشمس'], ['ماذا يُسَبِّبُ التَّلَوُّث؟', 'trash', '🤒|المرض', '😀|الصحة', '🌸|الأزهار'], ['أَيْنَ نَضَعُ النُّفايات؟', 'trash', 'bin', '🏖️|على الشاطئ', '🌊|في البحر']],
  rrr: [['عُلْبَةٌ قَديمَةٌ صارَتْ حامِلًا لِلْأَقْلام. هذا…', 'penholder', '🔁|إعادة استعمال', '♻️|تدوير', '🚰|ترشيد'], ['نُغْلِقُ الماءَ وَنَحْنُ نُنَظِّفُ أَسْنانَنا. هذا…', '🚰|', '🚰|ترشيد', '♻️|تدوير', '🔁|إعادة استعمال'], ['نَصْهَرُ العُلَبَ القَديمَةَ وَنَصْنَعُ مِنْها عُلَبًا جَديدَة. هذا…', 'can', '♻️|تدوير', '🚰|ترشيد', '🔁|إعادة استعمال'], ['نُطْفِئُ المِصْباحَ عِنْدَما نَخْرُج. هذا…', '💡|', '🚰|ترشيد', '♻️|تدوير', '🔁|إعادة استعمال'], ['أَيُّها لا يَتَحَلَّلُ في الماء؟', '', '🛍️|البلاستيك', '🧻|المنديل الورقي', '🍃|الورقة']],
  home: [['وَجَدْتَ عُلْبَةَ كِبْريت. ماذا تَفْعَل؟', '🔥|', '🧑|أخبر شخصًا كبيرًا', '✋|ألعب بها', '👅|أتذوقها'], ['ماذا تَفْعَلُ إِذا شَبَّ حَريق؟', '🔥|', '🚪|أخرج بسرعة', '🛏️|أختبئ تحت السرير', '🧸|أجمع ألعابي'], ['وَجَدْتَ شَيْئًا لا تَعْرِفُه. هَلْ تَتَذَوَّقُه؟', '🧪|', '🙅|لا أتذوقه', '👅|أتذوقه', '🤲|أعطيه لأخي']],
  out: [['أَيْنَ نَعْبُرُ الشّارِع؟', '', '🚸|ممر المشاة', '🚗|بين السيارات', '🏃|من أي مكان'], ['ماذا نَلْبَسُ عِنْدَ رُكوبِ الدَّرّاجَة؟', '🚲|', '⛑️|الخوذة', '🎩|القبعة', '🕶️|النظارة'], ['ماذا نَفْعَلُ في السَّيّارَة؟', 'car', '💺|نربط حزام الأمان', '🤸|نقف ونلعب', '🪟|نخرج رؤوسنا'], ['كَيْفَ نَلْعَبُ مَعَ أَصْدِقائِنا؟', '⚽|', '🤝|نتبع قواعد اللعب', '👊|ندفع بعضنا', '😠|نصرخ']],
};
for (const k in QUIZ) QUIZ[k].forEach((q, i) => ph(`sci.q.${k}.${i}`, q[0]));
const last = {};
function optHtml(o, big) { if (N[o]) return pic(o) + (big ? `<small>${plain(N[o][0])}</small>` : ''); const [e, t] = o.split('|'); return `<span style="font-size:${big ? 46 : 70}px;line-height:1.15">${e}</span>${t ? `<small>${t}</small>` : ''}`; }
function actQuiz(stage, k, api) {
  let m = 0, over = false; const L = QUIZ[k]; last[k] = last[k] == null ? rnd(L.length) : (last[k] + 1) % L.length; const i = last[k], [q, show, ...o] = L[i]; askBar(stage, `sci.q.${k}.${i}`, plain(q)); const ar = area(stage);
  if (show) { const s = el('div', 'bubble big', N[show] ? pic(show) : optHtml(show)); s.style.cssText = 'padding:10px 26px;min-height:150px'; ar.append(s); if (N[show]) s.firstElementChild.style.fontSize = '90px'; setTimeout(() => { const g = s.querySelector('.m3'); if (g) g.style.height = '150px'; }); const ob = new MutationObserver(() => { const g = s.querySelector('img'); if (g) g.style.height = '170px'; }); ob.observe(s, { childList: true }); }
  const og = el('div', 'opts'); ar.append(og); shuffle(o).forEach(x => { const b = el('button', 'opt', optHtml(x, 1)); b.onclick = () => { if (over) return; const sp = N[x] ? 'sci.n.' + x : x.split('|')[1]; if (x === o[0]) { over = true; b.classList.add('good'); fx('ok'); if (sp) say(sp); setTimeout(praise, 1000); setTimeout(() => api.done(m), 900); } else { m++; wrong(b); if (sp) say(sp); } }; og.append(b); }); hydrate(ar);
}
const MULTI = {
  aneeds: ['ماذا تَحْتاجُ الحَيَواناتُ لِتَعيش؟ اخْتَرْ أَرْبَعَة', ['🥕|غذاء', '💧|ماء', '💨|هواء', '🏠|مأوى'], ['🎮|ألعاب', '👟|حذاء']], water: ['كَيْفَ نَسْتَعْمِلُ الماء؟ اخْتَرْ أَرْبَعَة', ['🥛|الشرب', '🕌|الوضوء', '🛁|الاستحمام', '🪴|سقي النبات'], ['🪁|الطيران', '✏️|الكتابة']],
  danger: ['المِسِ الأَشْياءَ الخَطِرَةَ الّتي لا نَلْمِسُها', ['🔥|النار', '🕯️|الشمعة', '🎆|الألعاب النارية', '🍳|الموقد'], ['📕|الكتاب', '🧸|الدب']], recycle: ['أَيُّ الأَشْياءِ يُمْكِنُ تَدْويرُها؟ اخْتَرْ أَرْبَعَة', ['📰|الورق', '🍶|الزجاج', '🥫|العلب', '🧴|البلاستيك'], ['🍌|قشر الموز', '🪨|الحجر']],
};
for (const k in MULTI) ph('sci.m.' + k, MULTI[k][0]);
function actMulti(stage, k, api) {
  let m = 0; const [q, ok, bad] = MULTI[k]; let left = ok.length; askBar(stage, 'sci.m.' + k, plain(q)); const ar = area(stage), og = el('div', 'opts'); ar.append(og); const t = tally(ar, left);
  shuffle([...ok, ...bad]).forEach(x => { const b = el('button', 'opt', optHtml(x, 1)); b.onclick = () => { if (b.dataset.u) return; say(x.split('|')[1]); if (!ok.includes(x)) { m++; wrong(b); return; } b.dataset.u = 1; b.classList.add('good'); fx('pop'); t(); if (!--left) { setTimeout(praise, 800); api.done(m); } }; og.append(b); });
}
/* legs */
const LEGS = { spider: 8, beetle: 6, seaturtle: 4, flamingo: 2, ant: 6, cow: 4, duck: 2, frog: 4 }; ph('sci.legsq', 'كَمْ رِجْلًا لِهذا الحَيَوان؟ أَدِرْهُ وَعُدّ'); ph('sci.legso', 'رَتِّبِ الحَيَوانات: مِنَ الأَقَلِّ أَرْجُلًا إلى الأَكْثَر');
async function actLegs(stage, api) {
  let m = 0; const id = pick(Object.keys(LEGS)); askBar(stage, 'sci.legsq', 'كم رجلًا له؟ أدِره بإصبعك وعُدّ'); const ar = area(stage), box = el('div', 'world'); box.append(el('div', 'load', 'لحظة…')); ar.append(box); const ch = el('div', 'choices'); ar.append(ch);
  [2, 4, 6, 8].forEach(v => { const b = el('button', 'dg', AR(v)); b.style.width = b.style.height = '76px'; b.onclick = () => { say('n.' + v); if (v === LEGS[id]) { b.classList.add('good'); setTimeout(praise, 700); api.done(m); } else { m++; wrong(b); } }; ch.append(b); });
  KEEP = null; const md = await load(); if (!box.isConnected) return; let w = null; if (md) try { w = await md.mountModel(box, id); if (!w) return; } catch (e) { console.warn('3D', id, e); } if (!w) box.innerHTML = `<div class="emo" style="font-size:130px">${N[id][1]}</div>`; else box.querySelector('.load').remove();
}
const legsOrder = (stage, api) => { askBar(stage, 'sci.legso', 'رتّب من الأقل أرجلًا إلى الأكثر'); orderTap(area(stage), ['flamingo', 'seaturtle', 'beetle', 'spider'].map(i => ({ html: pic(i) + plain(N[i][0]), say: 'sci.n.' + i })), api); };
ph('sci.fire', 'اِشْتَعَلَتِ المَلابِس! ماذا نَفْعَلُ بِالتَّرْتيب؟'); ['تَوَقَّف', 'اِنْزِلْ عَلى الأَرْض', 'تَدَحْرَج'].forEach((t, i) => ph('sci.fire.' + i, t));
const fire = (stage, api) => { askBar(stage, 'sci.fire', 'إذا اشتعلت الملابس: ماذا نفعل بالترتيب؟'); orderTap(area(stage), [['✋', 'توقف'], ['🧎', 'انزل على الأرض'], ['🔄', 'تدحرج']].map(([e, t], i) => ({ html: `<span style="font-size:60px">${e}</span><span style="font-size:17px">${t}</span>`, say: 'sci.fire.' + i })), api); };

/* ---------- registration ---------- */
const reg = (k, f, name) => { ACTS['sci:' + k] = p => (st, api) => f(st, p, api); NAMES['sci:' + k] = p => 'العلوم: ' + name(p); };
const WN = { farm: 'المزرعة', desert: 'الصحراء', grassland: 'المنطقة العشبية', forest: 'الغابة', lake: 'البحيرة', ocean: 'المحيط', valley: 'الموارد' };
reg('tour', (s, p, a) => actTour(s, p[1], a), p => 'جولة في ' + WN[p[1]]); reg('who', (s, p, a) => actWho(s, p[1], a), p => 'أسماء مخلوقات ' + WN[p[1]]);
reg('find', (s, p, a) => actFind(s, p[1], p[2], a), p => plain(FIND[p[2]][0])); reg('parts', (s, p, a) => actParts(s, p[1], a), p => p[1] === 'role' ? 'وظائف أجزاء النبات' : 'أجزاء النبات');
reg('grow', (s, p, a) => actGrow(s, a), () => 'نمو النبات'); reg('growseq', (s, p, a) => actGrowSeq(s, a), () => 'ترتيب مراحل النمو'); reg('needs', (s, p, a) => actNeeds(s, a), () => 'حاجات النبات'); reg('dye', (s, p, a) => actDye(s, a), () => 'الساق تنقل الماء');
reg('clean', (s, p, a) => actClean(s, a), () => 'تنظيف الشاطئ'); reg('air', (s, p, a) => actAir(s, a), () => 'تلوث الهواء'); reg('pict', (s, p, a) => actPict(s, p[1], a), () => 'قراءة التمثيل بالصور');
const SN = { living: 'حي وغير حي', mambird: 'الثدييات والطيور', repfish: 'الزواحف والأسماك', insect: 'الحشرات', teeth: 'آكل النبات وآكل اللحم', landwater: 'اليابسة والماء', homes: 'المواطن', lakesea: 'البحيرة والمحيط', source: 'من النبات أم الحيوان', resource: 'موارد حية وغير حية', food: 'الثمار' };
const QN = { living: 'المخلوقات الحية', parts: 'أجزاء النبات في الطعام', mango: 'زراعة المانجو', grow: 'نمو النبات', places: 'أماكن النباتات', kinds: 'أنواع الحيوانات', needs: 'حاجات الحيوانات', land: 'مواطن اليابسة', water: 'مواطن الماء', use: 'الاستفادة من الموارد', pollution: 'التلوث', rrr: 'المحافظة على الموارد', home: 'السلامة في البيت', out: 'السلامة خارج البيت' };
reg('sort', (s, p, a) => sciSort(s, p[1], a), p => 'تصنيف: ' + SN[p[1]]); reg('quiz', (s, p, a) => actQuiz(s, p[1], a), p => QN[p[1]]); reg('multi', (s, p, a) => actMulti(s, p[1], a), p => ({ aneeds: 'ما تحتاجه الحيوانات', water: 'استعمالات الماء', danger: 'الأشياء الخطرة', recycle: 'ما يمكن تدويره' })[p[1]]);
reg('legs', (s, p, a) => actLegs(s, a), () => 'عدد الأرجل'); reg('legso', (s, p, a) => legsOrder(s, a), () => 'ترتيب حسب عدد الأرجل'); reg('fire', (s, p, a) => fire(s, a), () => 'السلامة من الحريق');

const X = l => l && l.split(' ').map(x => 'sci:' + x), L = [];
const add = (id, u, n, t, p, cards, acts, ch) => L.push({ id: 's' + id, u, n, t, p, cards: X(cards), acts: X(acts), ch: ch && 'sci:' + ch }), chal = (id, u, t, p, acts) => L.push({ id: 's' + id, u, t, p, challenge: true, acts: X(acts) });
add('1-1', 1, '١', 'المخلوقات الحية', '١٤–١٩', 'living nonliving', 'tour.farm find.farm.living find.farm.nonliving sort.living quiz.living', 'quiz.living');
add('1-2', 1, '٢', 'النباتات وأجزاؤها', '٢٠–٢٤', 'root stem leaf flower fruit', 'needs parts.name parts.role dye quiz.parts', 'sort.food');
add('1-2b', 1, '🥭', 'قراءة علمية: زراعة المانجو', '٢٥', null, 'quiz.mango quiz.mango quiz.parts');
chal('1-r1', 1, 'مراجعة الفصل الأول', '٢٦–٢٧', 'find.farm.plants parts.role sort.living quiz.parts needs');
add('1-3', 1, '٣', 'نمو النباتات', '٣٠–٣٥', 'seed seedling', 'grow growseq quiz.grow quiz.grow', 'quiz.grow');
add('1-4', 1, '٤', 'تعيش النباتات في أماكن كثيرة', '٣٦–٤٠', 'cactus', 'tour.desert find.desert.plants quiz.places find.forest.plants quiz.places', 'quiz.places');
add('1-4b', 1, '🫘', 'بذور متنوعة', '٤١–٤٢', null, 'pict.seeds quiz.grow pict.seeds');
chal('1-r2', 1, 'مراجعة الفصل الثاني', '٤٣–٤٤', 'growseq quiz.places quiz.grow pict.seeds parts.role quiz.living');
add('2-1', 2, '٥', 'أنواع الحيوانات', '٤٨–٥٥', 'mammal bird reptile amphibian fish insect', 'sort.mambird sort.repfish sort.insect quiz.kinds legs', 'quiz.kinds');
add('2-2', 2, '٦', 'الحيوانات وحاجاتها', '٥٦–٦٣', 'shelter gills', 'multi.aneeds quiz.needs who.grassland quiz.needs', 'quiz.needs');
add('2-2b', 2, '🥕', 'ماذا تأكل الحيوانات؟', '٦٤–٦٥', 'herbivore carnivore', 'sort.teeth quiz.needs sort.teeth');
chal('2-r1', 2, 'مراجعة الفصل الثالث', '٦٦–٦٧', 'find.lake.animals sort.mambird quiz.kinds multi.aneeds sort.insect quiz.needs');
add('2-3', 2, '٧', 'مواطن على اليابسة', '٧٠–٧٥', 'habitat desert grassland forest', 'tour.desert who.grassland who.forest sort.homes quiz.land', 'quiz.land');
add('2-4', 2, '٨', 'مواطن في الماء', '٧٦–٨١', 'lake ocean', 'tour.lake who.lake tour.ocean who.ocean sort.lakesea quiz.water', 'quiz.water');
add('2-4b', 2, '🕷️', 'أعدّ الأرجل', '٨٢', null, 'legs legs legso');
chal('2-r2', 2, 'مراجعة الفصل الرابع', '٨٣–٨٤', 'sort.landwater who.ocean quiz.water sort.homes quiz.land legso');
add('3-1', 3, '٩', 'موارد الأرض', '٨٨–٩٣', 'resource', 'tour.valley find.valley.resL find.valley.resN sort.resource sort.source', 'sort.source');
add('3-2', 3, '١٠', 'الاستفادة من موارد الأرض', '٩٤–٩٩', null, 'quiz.use quiz.use multi.water quiz.use pict.wash', 'quiz.use');
add('3-3', 3, '١١', 'المحافظة على موارد الأرض', '١٠٠–١٠٥', 'pollution reuse recycle reduce', 'clean air quiz.pollution quiz.rrr quiz.rrr', 'quiz.rrr');
add('3-3b', 3, '♻️', 'تدوير العلب المعدنية', '١٠٦', null, 'multi.recycle pict.cans quiz.rrr');
chal('3-r', 3, 'مراجعة الفصل الخامس', '١٠٧–١٠٨', 'find.valley.resN sort.source quiz.use quiz.pollution quiz.rrr clean');
add('4-1', 4, '🏠', 'السلامة في المنزل', '٨ و ١١٠', null, 'multi.danger quiz.home fire quiz.home');
add('4-2', 4, '🚸', 'السلامة خارج المنزل', '١١١', null, 'quiz.out quiz.out quiz.out quiz.out');
chal('4-r', 4, 'تحدّي العلوم الكبير', '١١٢–١١٨', 'who.ocean sort.homes parts.role quiz.kinds air quiz.use fire');
SUBJECTS.sci = { name: 'العلوم', icon: '🔬', title: 'العلوم', sub: 'الصف الأول، الفصل الدراسي الأول', lessons: L, units: { 1: { t: 'الوحدة ١: النباتات من حولنا', p: 'ص ٩–٤٤', cls: 's1' }, 2: { t: 'الوحدة ٢: الحيوانات ومساكنها', p: 'ص ٤٥–٨٤', cls: 's2' }, 3: { t: 'الوحدة ٣: أرضنا', p: 'ص ٨٥–١٠٨', cls: 's3' }, 4: { t: 'السلامة والمراجعة', p: 'ص ٨ و ١١٠–١١٨', cls: 's4' } }, note: 'الدروس تنفتح بالترتيب. كل درس مكتوب عليه صفحاته في كتاب العلوم (الجزء الأول، طبعة ١٤٤٨هـ). أول فتح للمشهد ثلاثي الأبعاد يأخذ ثواني، وبعدها يصير أسرع.' };
ph('subj.sci', 'العُلوم');
A.recGroups.push(['العلوم: البطاقات', k => /^sci\.c\./.test(k)], ['العلوم: الأسماء', k => /^sci\.(n|w|g)\./.test(k)], ['العلوم: الأسئلة', k => /^sci\./.test(k) && !/^sci\.(c|n|w|g)\./.test(k)]);
window.__sci = { load, world, N, QUIZ, SORT, FB }; // used by the automated tests
});
