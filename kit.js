/* kit.js — game templates shared by لغتي and الدراسات الإسلامية: the subject files only hold the content.
   A token is "emoji|text", "emoji" or "text". Texts carry tashkeel for the voice; questions are shown without it. */
(window.EXT = window.EXT || []).push(A => {
'use strict';
const { el, rnd, pick, shuffle, ph, say, fx, CARDS, ACTS, NAMES, askBar, praise, wrong, AR } = A;
const plain = t => t.replace(/[ً-ْ]/g, '');
const voice = t => t.replace(/ ?ﷺ/g, ' صَلّى اللهُ عَلَيْهِ وَسَلَّم').replace(/[«»]/g, '').replace(/…+|_+/g, '، ');
const area = stage => { const a = el('div', 'area'); stage.append(a); return a; };
const tally = (ar, n) => { const t = el('div', 'tally', '<i></i>'.repeat(n)); ar.append(t); let k = 0; return () => { if (t.children[k]) t.children[k].classList.add('on'); return ++k; }; };
const isPic = s => s.startsWith('<') || (!!s && !/[ء-ي0-9٠-٩]/.test(s));
const parts = o => { const i = o.indexOf('|'); return i >= 0 ? [o.slice(0, i), o.slice(i + 1)] : isPic(o) ? [o, ''] : ['', o]; };
const glyphs = s => [...new Intl.Segmenter().segment(s)].length;
const tok = (o, size = 54) => { const [e, t] = parts(o), n = e && !e.startsWith('<') ? glyphs(e) : 1; return (e ? `<span class="tk" style="font-size:${n > 2 ? size * .5 : n > 1 ? size * .68 : size}px">${e}</span>` : '') + (t ? `<b>${t}</b>` : ''); };

A.kit = (px, title) => {
  const id = (k, t) => ph(`${px}.${k}`, voice(t));
  const word = t => { const w = parts(t)[1]; return w ? id('w.' + plain(w), w) : null; };
  const sayTok = o => { const w = word(o); if (w) say(w); };
  const reg = (k, f, name) => { ACTS[px + ':' + k] = p => (st, api) => f(st, p[1], api, p); NAMES[px + ':' + k] = p => title + ': ' + name(p[1], p); };
  const D = { quiz: {}, judge: {}, match: {}, order: {}, sent: {}, multi: {}, read: {} };
  const reword = (bar, qid, text) => { bar.querySelector('.q').innerHTML = plain(text); bar.querySelector('button').onclick = () => { fx('tap'); say(qid); }; };

  /* questions one after another: [question, picture or text to look at, right answer, wrong…] */
  function ask(stage, key, items, n, api, m0 = 0) {
    const list = shuffle(items).slice(0, n); let i = 0, m = m0;
    list.forEach(q => id(`q.${key}.${items.indexOf(q)}`, q[0]));
    const qid = q => `${px}.q.${key}.${items.indexOf(q)}`;
    const bar = askBar(stage, qid(list[0]), plain(list[0][0])), ar = area(stage), t = tally(ar, list.length), body = el('div', 'qbody'); ar.append(body);
    const show = () => {
      const q = list[i], opts = shuffle(q.slice(2)), tiny = opts.every(o => !parts(o)[0] && glyphs(plain(o)) < 6), short = tiny || opts.every(o => parts(o)[0] && glyphs(plain(parts(o)[1])) < 15); body.innerHTML = '';
      if (i) { reword(bar, qid(q), q[0]); say(qid(q)); }
      if (q[1]) { const v = el('button', 'bubble big look' + (isPic(q[1]) ? ' pic' : ''), tok(q[1], 92)); v.onclick = () => sayTok(q[1]); body.append(v); }
      const g = el('div', short ? 'opts' : 'replies'); if (short) g.style.setProperty('--n', opts.length === 4 ? 2 : opts.length); body.append(g);
      opts.forEach(o => { const b = el('button', short ? 'opt' + (tiny ? ' tiny' : '') : 'reply ar', tok(o, short ? 62 : 36)); b.onclick = () => {
        if (body.dataset.x) return;
        if (o !== q[2]) { m++; wrong(b); sayTok(o); return; }
        b.classList.add('good'); body.dataset.x = 1; t(); praise(); i++;
        if (i === list.length) api.done(m); else setTimeout(() => { delete body.dataset.x; if (body.isConnected) show(); }, 1100);
      }; g.append(b); });
    };
    show();
  }
  reg('quiz', (st, k, api) => ask(st, k, D.quiz[k].items, D.quiz[k].n || 3, api), k => D.quiz[k].t);

  /* a few short pages, then questions about them */
  id('listen', 'اِسْمَعْ وَاقْرَأ'); 
  reg('read', (st, k, api) => {
    const R = D.read[k]; let i = 0; R.pages.forEach((p, j) => id(`r.${k}.${j}`, p[1])); const bar = askBar(st, `${px}.r.${k}.0`, `📖 ${plain(R.t)}`), ar = area(st), t = tally(ar, R.pages.length), pg = el('button', 'page'), nx = el('button', 'go', 'التالي ‹'); ar.append(pg, nx);
    const show = () => { const p = R.pages[i], s = `${px}.r.${k}.${i}`; pg.innerHTML = `<span class="pe">${p[0]}</span><span class="pt">${p[1]}</span>`; pg.onclick = bar.querySelector('button').onclick = () => { fx('tap'); say(s); }; if (i) say(s); t(); };
    nx.onclick = () => { fx('tap'); if (++i < R.pages.length) show(); else { st.querySelectorAll('.ask,.area').forEach(x => x.remove()); ask(st, 'r' + k, R.items, R.n || 3, api); } };
    show();
  }, k => D.read[k].t);

  /* right or wrong, this or that: [token, first?] */
  reg('judge', (st, k, api) => {
    const J = D.judge[k], a = shuffle(J.items.filter(x => x[1])), b = shuffle(J.items.filter(x => !x[1])), n = J.n || 5, h = Math.min(b.length, Math.max(n - a.length, Math.floor(n / 2))), list = shuffle([...a.slice(0, n - h), ...b.slice(0, h)]); let i = 0, m = 0, lock = false;
    askBar(st, id('j.' + k, J.q), plain(J.q)); const ar = area(st), t = tally(ar, list.length), c = el('button', 'bubble big look col judge'), an = el('div', 'answers'); ar.append(c, an);
    const show = () => { const x = list[i]; c.className = 'bubble big look col judge'; c.innerHTML = tok(x[0], 92); c.onclick = () => sayTok(x[0]); if (i) sayTok(x[0]); else setTimeout(() => { if (!i && c.isConnected) sayTok(x[0]); }, 800 + J.q.length * 75); };
    (J.labels || ['✅|صَحيح', '❌|خَطَأ']).forEach((l, z) => { const btn = el('button', 'ans', tok(l, 32)); btn.onclick = () => {
      if (lock) return; const ok = !!list[i][1] === !z; if (!ok) { m++; wrong(btn); return; }
      lock = true; fx('ok'); c.classList.add('good'); t(); i++; if (i === list.length) { praise(); api.done(m); } else setTimeout(() => { lock = false; if (c.isConnected) show(); }, 750);
    }; an.append(btn); });
    show();
  }, k => D.judge[k].t);

  /* join the two sides */
  reg('match', (st, k, api) => {
    const M = D.match[k], L = shuffle(M.pairs).slice(0, M.n || 4); let m = 0, left = L.length, sel = null;
    askBar(st, id('m.' + k, M.q), plain(M.q)); const ar = area(st), g = el('div', 'pairs rtl'), R = el('div', 'pcol'), W = el('div', 'pcol'); g.append(R, W); ar.append(g);
    const side = (box, z) => shuffle(L).forEach(p => { const b = el('button', 'pw', tok(p[z], 46)); b.onclick = () => {
      if (b.dataset.u) return; sayTok(p[z]);
      if (!sel || sel.z === z) { if (sel) sel.b.classList.remove('sel'); sel = { p, b, z }; b.classList.add('sel'); return; }

      if (sel.p !== p) { m++; wrong(b); return; }
      [b, sel.b].forEach(x => { x.dataset.u = 1; x.classList.remove('sel'); x.classList.add('good'); }); sel = null; fx('pop'); if (!--left) { praise(); api.done(m); }
    }; box.append(b); });
    side(R, 0); side(W, 1);
  }, k => D.match[k].t);

  /* tap from first to last */
  reg('order', (st, k, api) => {
    const O = D.order[k], items = Array.isArray(O.items[0]) ? pick(O.items) : O.items; let at = 0, m = 0; askBar(st, id('o.' + k, O.q), plain(O.q)); const ar = area(st), g = el('div', items.some(o => glyphs(plain(parts(o)[1])) > 16) ? 'replies' : 'opts'); g.style.setProperty('--n', items.length === 3 ? 3 : 2); ar.append(g);
    shuffle(items).forEach(o => { const b = el('button', g.className === 'opts' ? 'opt' : 'reply ar', tok(o, g.className === 'opts' ? 58 : 36)); b.onclick = () => { if (b.dataset.u) return; if (o !== items[at]) { m++; wrong(b); return; } b.dataset.u = 1; at++; b.classList.add('good'); b.append(el('i', 'bd', AR(at))); fx('pop'); sayTok(o); if (at === items.length) { setTimeout(praise, 900); setTimeout(() => api.done(m), 1300); } }; g.append(b); });
  }, k => D.order[k].t);

  /* put the words of a sentence in order, right to left */
  id('sent', 'رَتِّبِ الكَلِماتِ لِتُكَوِّنَ جُمْلَة'); id('senth', 'اِسْمَعِ الجُمْلَة، ثُمَّ رَتِّبْ كَلِماتِها');
  reg('sent', (st, k, api) => {
    const N = D.sent[k], [text, e] = pick(N.list), W = text.split(' '), sid = id('s.' + plain(text), text); let at = 0, m = 0;
    const bar = askBar(st, px + '.sent', 'رتّب الكلمات لتكوّن جملة'); const ar = area(st), v = el('button', 'bubble big', `<span class="tk" style="font-size:${glyphs(e) > 1 ? 58 : 84}px">${e}</span>`), line = el('div', 'sline rtl'), pool = el('div', 'sline rtl pool'); ar.append(v, line, pool);
    const speak = () => { fx('tap'); say(sid); }; v.onclick = speak; bar.querySelector('button').onclick = speak; setTimeout(() => { if (v.isConnected && !at) say(sid); }, 3000);
    const slots = W.map(() => { const s = el('span', 'wd blank', '&nbsp;'); line.append(s); return s; }); slots[0].classList.add('cur');
    shuffle(W.map((w, i) => i)).forEach(i => { const b = el('button', 'wd', W[i]); b.onclick = () => { if (b.dataset.u) return; if (W[i] !== W[at]) { m++; wrong(b); return; } b.dataset.u = 1; b.style.visibility = 'hidden'; slots[at].className = 'wd'; slots[at].textContent = W[at]; fx('pop'); if (++at < W.length) slots[at].classList.add('cur'); else { fx('ok'); say(sid); setTimeout(() => api.done(m), 1900); } }; pool.append(b); });
  }, k => D.sent[k].t);

  /* touch every picture that fits */
  const multi = (st, qid, q, yes, no, api) => {
    let m = 0, left = yes.length; askBar(st, qid, plain(q)); const ar = area(st), t = tally(ar, left), g = el('div', 'opts grid'), L = shuffle([...yes, ...no]); g.style.setProperty('--n', L.some(o => glyphs(plain(parts(o)[1])) > 12) ? 2 : 3); ar.append(g);
    L.forEach(o => { const b = el('button', 'opt', tok(o, 50)); b.onclick = () => { if (b.dataset.u) return; sayTok(o); if (!yes.includes(o)) { m++; wrong(b); return; } b.dataset.u = 1; b.classList.add('good'); fx('pop'); t(); if (!--left) { setTimeout(praise, 700); setTimeout(() => api.done(m), 1100); } }; g.append(b); });
  };
  reg('multi', (st, k, api) => { const M = D.multi[k]; multi(st, id('mu.' + k, M.q), M.q, shuffle(M.yes).slice(0, M.n || 5), shuffle(M.no).slice(0, M.x || 4), api); }, k => D.multi[k].t);

  /* cards: [word, meaning, what the voice says, picture] */
  const card = (k, w, mean, v, text) => { CARDS[px + ':' + k] = { word: w, mean, say: id('c.' + k, text || plain(w) && w), vis: () => `<span class="tk" style="font-size:${glyphs(v) > 2 ? 64 : 100}px">${v}</span>` }; };
  const lesson = (lid, u, n, t, ta, p, cards, acts, ch, free) => ({ id: lid, u, n, t, ta, p, cards: cards && cards.map(c => px + ':' + c), acts: acts.map(a => px + ':' + a), ch: ch ? px + ':' + ch : undefined, free });
  // every phrase is registered up front so that parents can find it in the recording list
  const prime = () => {
    const toks = [];
    for (const k in D.quiz) D.quiz[k].items.forEach((q, i) => { id(`q.${k}.${i}`, q[0]); toks.push(...q.slice(1)); });
    for (const k in D.read) { D.read[k].pages.forEach((p, j) => id(`r.${k}.${j}`, p[1])); D.read[k].items.forEach((q, i) => { id(`q.r${k}.${i}`, q[0]); toks.push(...q.slice(1)); }); }
    for (const k in D.judge) { id('j.' + k, D.judge[k].q); toks.push(...D.judge[k].items.map(x => x[0])); }
    for (const k in D.match) { id('m.' + k, D.match[k].q); toks.push(...D.match[k].pairs.flat()); }
    for (const k in D.order) { id('o.' + k, D.order[k].q); toks.push(...D.order[k].items.flat()); }
    for (const k in D.multi) { id('mu.' + k, D.multi[k].q); toks.push(...D.multi[k].yes, ...D.multi[k].no); }
    for (const k in D.sent) D.sent[k].list.forEach(([t]) => id('s.' + plain(t), t));
    toks.filter(Boolean).forEach(word);
  };
  return { D, reg, card, lesson, prime, id, word, multi, sayTok, tok, plain, area, tally, parts };
};
});
