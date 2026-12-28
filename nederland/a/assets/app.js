(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = window.DI || { c: [], p: [], base: '' }, nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
const eur = n => '€ ' + nl(n, Number.isInteger(n) ? 0 : 2);
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const live = (el, h) => { if (el) el.innerHTML = h; };

/* меню */
const mk = $('.menuknop'), mob = $('.mob');
const zet = o => { mk.setAttribute('aria-expanded', o); mk.setAttribute('aria-label', o ? 'Menu sluiten' : 'Menu openen'); o ? mob.setAttribute('data-open', '') : mob.removeAttribute('data-open'); };
mk && mk.addEventListener('click', () => zet(mk.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (mob.hasAttribute('data-open')) { zet(false); mk.focus(); } const m = $('.mk details[open]'); if (m) m.open = false; } });
document.addEventListener('click', e => { const m = $('.mk details[open]'); if (m && !m.contains(e.target)) m.open = false; });

/* окна */
const open = id => { const d = $('#' + id); if (d && !d.open) d.showModal(); return d; };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-uit]');
  if (b) { const n = b.dataset.uit; $('#uit-naam').textContent = n; open('dlg-uit'); }
  if (e.target.closest('[data-zoek]')) { open('dlg-zoek'); $('#zoek').focus(); }
  if (e.target.closest('[data-sluit]') || e.target.tagName === 'DIALOG') e.target.closest('dialog').close();
});
const zoek = $('#zoek');
const zoeken = () => { const q = zoek.value.trim().toLowerCase(); const r = D.p.filter(p => !q || (p[1] + ' ' + p[2]).toLowerCase().includes(q)).slice(0, 9);
  live($('#treffers'), r.map(p => `<li><a href="${D.base}${p[0]}"><span>${esc(p[1])}</span><small>${esc(p[2])}</small></a></li>`).join('')); $('#zoek-n').textContent = r.length ? '' : `Niets gevonden voor “${zoek.value}”. Probeer een casinonaam, een spel of een betaalmethode.`; };
if (zoek) { zoek.addEventListener('input', zoeken); zoeken(); }

/* списки: фильтр, сортировка, поиск, пустое состояние */
$$('[data-list]').forEach(box => {
  const lijst = $('[data-items]', box), items = $$('[data-item]', box), leeg = $('.leeg', box), tel = $('[data-tel]', box), meer = $('[data-meer]', box);
  const f = {}; $$('[data-groep]', box).forEach(g => { const a = $('[aria-pressed=true]', g); if (a) f[g.dataset.groep] = a.dataset.filter; }); let q = '', max = +box.dataset.max || 999;
  const run = () => {
    let n = 0, t = 0;
    $$('[data-item]', box).forEach(i => {
      const tags = ' ' + i.dataset.tags + ' ', ok = Object.values(f).every(v => !v || tags.includes(' ' + v + ' ')) && (!q || (i.dataset.zoek || i.textContent).toLowerCase().includes(q));
      if (ok) t++; i.hidden = !ok || t > max; if (!i.hidden) { n++; const nr = $('.rij-nr', i); if (nr) nr.textContent = n; i.toggleAttribute('data-kop', n === 1 && i.classList.contains('rij')); }
    });
    $$('[data-letter]', box).forEach(l => { l.hidden = !$$('[data-item]', l).some(i => !i.hidden); });
    if (leeg) leeg.hidden = t > 0; if (tel) tel.textContent = `${n} van ${t} ${box.dataset.wat || 'casino’s'} getoond`; if (meer) meer.hidden = t <= max;
  };
  $$('[data-filter]', box).forEach(b => b.addEventListener('click', () => { const g = b.closest('[data-groep]').dataset.groep; f[g] = b.dataset.filter; $$('[data-filter]', b.closest('[data-groep]')).forEach(x => x.setAttribute('aria-pressed', x === b)); run(); }));
  $$('select[data-groep]', box).forEach(s => s.addEventListener('change', () => { f[s.dataset.groep] = s.value; run(); }));
  const s = $('[data-sort]', box); if (s) s.addEventListener('change', () => { const [k, r] = s.value.split(':'); [...items].sort((a, b) => k === 'naam' ? a.dataset.naam.localeCompare(b.dataset.naam, 'nl') : (+a.dataset[k] - +b.dataset[k]) * (r === 'af' ? -1 : 1)).forEach(i => lijst.append(i)); run(); });
  const z = $('[data-zoekveld]', box); if (z) z.addEventListener('input', () => { q = z.value.trim().toLowerCase(); run(); });
  $$('[data-wis]', box).forEach(b => b.addEventListener('click', () => { for (const k in f) f[k] = ''; q = ''; if (z) z.value = ''; $$('[data-groep]', box).forEach(g => { if (g.tagName === 'SELECT') g.value = ''; else $$('[data-filter]', g).forEach(x => x.setAttribute('aria-pressed', x.dataset.filter === '')); }); run(); }));
  if (meer) meer.addEventListener('click', () => { max = 999; run(); });
  run();
});

/* сравнение */
const keus = new Set(), lade = $('.lade');
const laden = () => { if (!lade) return; lade.hidden = !keus.size; $('p', lade).textContent = keus.size < 2 ? `${keus.size} gekozen, kies er nog een` : `${keus.size} casino’s gekozen`; $('[data-vergelijk]', lade).disabled = keus.size < 2; $$('[data-vgl]').forEach(i => { i.checked = keus.has(i.value); i.disabled = !i.checked && keus.size >= 3; }); };
document.addEventListener('change', e => { const i = e.target.closest('[data-vgl]'); if (i) { i.checked ? keus.add(i.value) : keus.delete(i.value); laden(); } });
document.addEventListener('click', e => {
  if (e.target.closest('[data-leeg]')) { keus.clear(); laden(); }
  if (e.target.closest('[data-vergelijk]')) {
    const c = [...keus].map(s => D.c.find(x => x.s === s)), r = [['Voorbeeldscore', x => nl(x.sc, 1)], ['Minimale storting*', x => eur(x.m)], ['Uitbetaling, totaal*', x => x.u + ' uur'], ['Betaalmethoden', x => esc(x.p)], ['Spellen*', x => nl(x.g)], ['Live tafels*', x => x.l || 'Geen'], ['App*', x => x.a ? 'iOS en Android' : 'Via de browser'], ['Bonus*', x => esc(x.b)], ['Vergunning t/m', x => x.t]];
    live($('#vgl-t'), `<table class="breed"><thead><tr><th scope="col"><span class="sr">Onderdeel</span></th>${c.map(x => `<th scope="col"><a href="${D.base}/reviews/${x.s}/">${esc(x.n)}</a></th>`).join('')}</tr></thead><tbody>${r.map(([k, fn]) => `<tr><th scope="row">${k}</th>${c.map(x => `<td>${fn(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`); open('dlg-vgl');
  }
});

const el = $('[data-tool]') && Object.fromEntries($$('[data-tool]').map(t => [t.dataset.tool, t])) || {};
const val = (t, n) => { const i = $(`[name="${n}"]`, t); return i.type === 'range' || i.type === 'number' ? +i.value : i.value; };
const bind = (t, fn) => { if (!t) return; t.addEventListener('input', fn); fn(); };
const uit = (t, n, h) => { const o = $(`[data-o="${n}"]`, t); if (o) o.innerHTML = h; };

/* главная: предложение-подборщик */
bind(el.zin, () => {
  const t = el.zin, p = val(t, 'betaal'), g = val(t, 'spel'), w = val(t, 'let');
  const r = D.c.filter(c => c.k.includes(p) && (g === 'bingo' ? c.pr.includes('bingo') : g === 'poker' ? c.pr.includes('poker') : c.pr.includes('casino')) && (g !== 'live' || c.l > 60));
  const key = { score: c => -c.sc, uur: c => c.u, min: c => c.m, veilig: c => -c.v }[w]; r.sort((a, b) => key(a) - key(b) || b.sc - a.sc);
  const why = c => ({ score: `Voorbeeldscore ${nl(c.sc, 1)}`, uur: `Uitbetaald in circa ${c.u} uur`, min: `Storten vanaf ${eur(c.m)}`, veilig: `Veiligheid ${nl(c.v, 1)}, vergunning t/m ${c.t}` }[w]);
  live($('.top3', t), r.length ? r.slice(0, 3).map(c => `<article><img class="logo" src="${D.base}/assets/logos/${c.i}" alt="" width="64" height="64"><div><h3>${esc(c.n)}</h3><div class="klein">${why(c)}</div></div><p>${esc(c.q)}</p><a class="knop" href="${D.base}/reviews/${c.s}/">Bekijk ${esc(c.n)}</a></article>`).join('') : '<article style="grid-column:1/-1;display:block"><h3>Geen casino past bij deze combinatie</h3><p style="margin-top:6px">Niet elke betaalmethode werkt bij elk spel. Kies iDEAL | Wero of een andere spelsoort.</p></article>');
  uit(t, 'n', !r.length ? 'Geen casino past bij je zin.' : r.length === 1 ? 'Eén casino past bij je zin.' : `${r.length} casino’s passen bij je zin. Je ziet er ${Math.min(3, r.length)}.`);
});
/* веса оценки */
bind(el.weeg, () => { const t = el.weeg; let s = 0, w = 0; $$('[data-w]', t).forEach(i => { const v = +i.value; s += v * +i.dataset.w; w += v; $('b', i.closest('.staaf')).textContent = ['niet', 'iets', 'gewoon', 'veel', 'zwaar'][v]; }); uit(t, 's', w ? nl(s / w, 1) : '–'); uit(t, 'u', w ? 'Zo scoort dit casino met jouw nadruk.' : 'Geef minstens één onderdeel gewicht.'); });
/* RTP */
bind(el.rtp, () => { const t = el.rtp, i = val(t, 'inzet'), n = val(t, 'spins'), r = val(t, 'rtp'); uit(t, 'i', '€ ' + nl(i, 2)); uit(t, 'n', nl(n)); uit(t, 'r', nl(r, 1) + '%'); uit(t, 'tot', '€ ' + nl(i * n, 2)); uit(t, 'verlies', '€ ' + nl(i * n * (100 - r) / 100, 2)); uit(t, 'tijd', nl(n / 600 * 60)); });
/* депозит */
bind(el.storten, () => { const t = el.storten, b = val(t, 'bedrag'); const r = D.c.filter(c => c.m <= b && c.pr.includes('casino')).sort((a, c) => a.m - c.m || c.sc - a.sc); uit(t, 'b', eur(b)); uit(t, 'n', r.length); uit(t, 'l', r.length ? r.slice(0, 8).map(c => `<a href="${D.base}/reviews/${c.s}/">${esc(c.n)}</a>`).join(', ') + (r.length > 8 ? ` en ${r.length - 8} andere` : '') : 'Geen casino in ons voorbeeld accepteert dit bedrag.'); uit(t, 's', nl(Math.floor(b / .2))); });
/* бонус */
bind(el.bonus, () => { const t = el.bonus, s = val(t, 'storting'), p = val(t, 'pct'), x = val(t, 'x'), o = val(t, 'over'), b = Math.min(s * p / 100, 250), rond = (o === 'beide' ? s + b : b) * x; uit(t, 's', eur(s)); uit(t, 'p', p + '%'); uit(t, 'x', x + '×'); uit(t, 'b', '€ ' + nl(b, 2)); uit(t, 'r', '€ ' + nl(rond, 2)); uit(t, 'k', '€ ' + nl(rond * .04, 2)); uit(t, 'n', nl(rond / .5)); });
bind(el.spins, () => { const t = el.spins, n = val(t, 'n'), w = +val(t, 'w'), x = val(t, 'x'); uit(t, 'n', n); uit(t, 'x', x ? x + '×' : 'geen'); uit(t, 'tot', '€ ' + nl(n * w, 2)); uit(t, 'v', '€ ' + nl(n * w * .96, 2)); uit(t, 'r', x ? '€ ' + nl(n * w * .96 * x, 2) : 'niets'); });
/* рулетка */
if (el.roulette) { const t = el.roulette, R = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]; const B = { rood: ['Rood', n => R.includes(n), 1], zwart: ['Zwart', n => n && !R.includes(n), 1], even: ['Even', n => n && n % 2 === 0, 1], oneven: ['Oneven', n => n % 2 === 1, 1], d1: ['Eerste dozijn', n => n > 0 && n < 13, 2], d2: ['Tweede dozijn', n => n > 12 && n < 25, 2], d3: ['Derde dozijn', n => n > 24, 2] };
  const kies = b => { const k = b.dataset.b, z = B[k] || ['Nummer ' + k, n => n === +k, 35]; let n = 0; $$('button', t).forEach(x => { if (x.dataset.b === undefined) return; x.setAttribute('aria-pressed', x === b); const g = +x.dataset.b, h = !isNaN(g) && z[1](g); x.classList.toggle('raak', h); if (h) n++; }); uit(t, 'naam', z[0]); uit(t, 'kans', nl(n / 37 * 100, 1) + '%'); uit(t, 'uitleg', `${n} van de 37 vakken ${n === 1 ? 'wint' : 'winnen'}. Bij winst krijg je ${z[2]} keer je inzet, plus je inzet terug.`); uit(t, 'duur', `Van elke € 100 die je zo inzet, houdt het casino gemiddeld € 2,70.`); };
  t.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) kies(b); }); kies($('[data-b="rood"]', t)); }
/* блэкджек, базовая стратегия для твёрдых/мягких рук: диллер стоит на мягких 17 */
bind(el.blackjack, () => { const t = el.blackjack, h = val(t, 'hand'), d = +val(t, 'dealer'); let a, w; const n = +h.replace(/\D/g, ''), soft = h[0] === 's';
  if (soft) { if (n >= 19) a = 'Passen'; else if (n === 18) a = d >= 9 ? 'Kaart' : d >= 3 && d <= 6 ? 'Verdubbelen' : 'Passen'; else a = (n === 17 && d >= 3 || n >= 15 && d >= 4 || d >= 5) && d <= 6 ? 'Verdubbelen' : 'Kaart'; }
  else if (n >= 17) a = 'Passen'; else if (n >= 13) a = d <= 6 ? 'Passen' : 'Kaart'; else if (n === 12) a = d >= 4 && d <= 6 ? 'Passen' : 'Kaart'; else if (n === 11) a = d <= 10 ? 'Verdubbelen' : 'Kaart'; else if (n === 10) a = d <= 9 ? 'Verdubbelen' : 'Kaart'; else if (n === 9) a = d >= 3 && d <= 6 ? 'Verdubbelen' : 'Kaart'; else a = 'Kaart';
  w = { Passen: d <= 6 && !soft && n < 17 ? 'De dealer heeft een zwakke kaart en moet doorspelen. Laat het risico daar liggen.' : 'Een extra kaart maakt je hand gemiddeld slechter.', Kaart: soft ? 'Je aas telt desnoods als 1, dus je kunt met deze kaart niet kapot.' : n <= 11 ? 'Je kunt met één kaart niet boven de 21 komen.' : 'De dealer staat sterk. Passen verliest hier op de lange duur vaker.', Verdubbelen: 'Je staat er gunstig voor. ' + (soft && n === 18 ? 'Mag verdubbelen hier niet? Pas dan.' : 'Mag verdubbelen hier niet? Neem dan één kaart.') }[a]; uit(t, 'a', a); uit(t, 'w', w); });
/* демо-слот с условными кредитами */
if (el.demo) { const t = el.demo, S = JSON.parse($('[data-sym]', t).textContent), rl = $$('.rol', t), R = $('.rollen', t), b = $('[data-draai]', t); let cr = 1000, tot = 0, n = 0, bezig = 0; const upd = m => { uit(t, 'cr', nl(cr)); uit(t, 'n', nl(n)); uit(t, 'tot', nl(tot)); uit(t, 'm', m); };
  b.addEventListener('click', () => { if (bezig) return; if (cr < 10) { cr = 1000; tot = 0; n = 0; b.textContent = 'Draai voor 10 credits'; return upd('Je begint opnieuw met 1.000 credits.'); } bezig = 1; cr -= 10; tot += 10; n++; R.setAttribute('data-draait', ''); upd('De rollen draaien.'); setTimeout(() => { const u = rl.map(() => Math.random() * S.length | 0); u.forEach((k, i) => rl[i].innerHTML = S[k]); const g = new Set(u).size, w = g === 1 ? 60 : g === 2 ? 10 : 0; cr += w; R.removeAttribute('data-draait'); bezig = 0; if (cr < 10) b.textContent = 'Opnieuw met 1.000 credits'; upd(w === 60 ? 'Drie gelijk: 60 credits.' : w ? 'Twee gelijk: je inzet van 10 credits komt terug.' : 'Geen winst. Elke draai staat los van de vorige.'); }, 520); }); upd('Kies Draai om te beginnen.'); }
/* Pirots: пошаговая механика и заглушка демо */
if (el.pirots) { const t = el.pirots, sch = $$('[data-scherm]', t); const toon = k => sch.forEach(s => s.hidden = s.dataset.scherm !== k); t.addEventListener('click', e => { const b = e.target.closest('[data-toon]'); if (b) { toon(b.dataset.toon); if (b.dataset.toon === 'laad') setTimeout(() => toon('fout'), 1100); } }); }
if (el.collectr) { const t = el.collectr, X = JSON.parse($('[data-stap]', t).textContent); let i = 0; const c = $$('.mini span', t), b = $('[data-verder]', t); const orig = c.map(x => x.innerHTML); const teken = () => { const s = X[i]; c.forEach((x, j) => { x.classList.toggle('weg', s.weg.includes(j)); x.innerHTML = s.zet && s.zet[j] !== undefined ? orig[s.zet[j]] : orig[j]; }); uit(t, 'kop', s.kop); uit(t, 'tekst', s.tekst); b.textContent = i === X.length - 1 ? 'Begin opnieuw' : 'Volgende stap'; uit(t, 'nr', `Stap ${i + 1} van ${X.length}`); }; b.addEventListener('click', () => { i = (i + 1) % X.length; teken(); }); teken(); }
/* выплата ComeOn */
bind(el.klok, () => { const t = el.klok, d = +val(t, 'dag'), u = val(t, 'uur'), g = val(t, 'status'); const verw = g === 'ja' ? 4 : 28; let bank = d >= 5 ? 14 : 8; const tot = verw + bank, m = d * 24 + u + tot, dg = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag']; uit(t, 'u', String(u).padStart(2, '0') + ':00'); uit(t, 'wanneer', dg[(m / 24 | 0) % 7] + ' rond ' + String(m % 24).padStart(2, '0') + ':00'); uit(t, 'opbouw', `${verw} uur controle bij het casino en ${bank} uur tot het bij je bank staat.`); });
/* банк */
bind(el.bank, () => { const t = el.bank, o = $(`option[value="${val(t, 'bank')}"]`, t); uit(t, 'titel', o.dataset.t); uit(t, 'tekst', o.dataset.x); });
/* Cruks */
bind(el.check, () => { const t = el.check, o = $(`option[value="${val(t, 'plek')}"]`, t); uit(t, 'a', o.dataset.a); uit(t, 't', o.dataset.t); });
/* оглавление */
const toc = $$('.toc a'); if (toc.length && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) toc.forEach(a => a.getAttribute('href') === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }), { rootMargin: '-10% 0px -75%' }); toc.forEach(a => { const s = $(a.getAttribute('href')); s && io.observe(s); }); }
})();
