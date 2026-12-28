(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const base = document.body.dataset.base, eur = n => '€' + n.toLocaleString('nl-NL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const load = {}; const get = f => (load[f] ||= fetch(`${base}/assets/${f}.json`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }));
  const store = { get: k => { try { return JSON.parse(sessionStorage.getItem(k)) } catch { return null } }, set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)) } catch {} } };

  /* menu */
  const burger = $('.burger'), menu = $('#menu');
  burger.onclick = () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); burger.firstElementChild.textContent = o ? 'Sluit' : 'Menu'; };
  $$('details.m').forEach(d => d.addEventListener('toggle', () => d.open && $$('details.m').forEach(x => x !== d && (x.open = false))));
  document.addEventListener('click', e => { if (!e.target.closest('.menu')) $$('details.m[open]').forEach(d => d.open = false); });
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const d = $('details.m[open]'); if (d) { d.open = false; $('summary', d).focus(); } else if (menu.classList.contains('open')) { burger.click(); burger.focus(); } });

  /* dialogen */
  $$('[data-open]').forEach(b => b.onclick = () => { const d = $('#' + b.dataset.open); d.showModal(); if (d.id === 'zoek') { search(''); $('[data-sitesearch]').focus(); } });
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));
  /* veeghint: alleen zichtbaar als een tabel echt breder is dan het venster */
  const meet = t => { const h = $('.veeg', t); if (h) h.hidden = t.scrollWidth <= t.clientWidth + 1; };
  const breedte = 'ResizeObserver' in window ? new ResizeObserver(l => l.forEach(e => meet(e.target.closest('.tbl')))) : null;
  const veeg = r => $$('.tbl', r).forEach(t => { const c = $('caption', t); if (!c || $('.veeg', c)) return; const h = document.createElement('b'); h.className = 'veeg'; h.textContent = 'Veeg opzij voor meer kolommen'; c.append(h); meet(t); if (breedte) { breedte.observe(t); breedte.observe($('table', t)); } });
  if (!breedte) window.addEventListener('resize', () => $$('.tbl').forEach(meet));
  veeg(document);
  const info = (t, h) => { $('[data-info-t]').textContent = t; $('[data-info-b]').innerHTML = h; $('#info').showModal(); veeg($('#info')); };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'!]/g, '');
  const search = q => get('index').then(l => { const n = norm(q.trim()), r = l.filter(x => norm(x.t + ' ' + x.p).includes(n)).slice(0, n ? 12 : 6); $('[data-results]').innerHTML = r.length ? r.map(x => `<li><a href="${base + x.p}">${x.t}</a></li>`).join('') : '<li>Niets gevonden. Probeer een casino, spel of betaalmethode.</li>'; }).catch(() => { $('[data-results]').innerHTML = '<li>Zoeken lukt nu niet. Gebruik het menu.</li>'; });
  $('[data-sitesearch]').oninput = e => search(e.target.value);

  document.addEventListener('click', e => {
    const v = e.target.closest('[data-visit]'), s = e.target.closest('[data-slot]'), g = e.target.closest('[data-uitleg]');
    if (v) info(`Je gaat naar ${v.dataset.visit}`, '<p>In dit ontwerp stopt de route hier. Er is geen link naar een casino.</p><p>Op een echte site zie je hier nog één keer: 18+, bonussen vanaf 24 jaar, en je limieten stel je in voordat je stort.</p><button type="button" class="btn" data-close>Terug naar de review</button>');
    if (g) { const d = document.createElement('div'); const p = document.createElement('p'); p.textContent = g.dataset.uitleg; d.append(p); if (g.dataset.link) { const a = document.createElement('a'); a.className = 'btn'; a.href = g.dataset.link; a.textContent = 'Lees verder'; d.append(a); } info(g.dataset.titel, d.innerHTML); }
    if (s) get('slots').then(l => { const x = l.find(a => a.slug === s.dataset.slot), demo = 'demo' in s.dataset; info(x.name, `<div class="d-slot"><img class="poster" src="${base}/assets/posters/${x.slug}${/^pirots/.test(x.slug) ? '-breed.jpg' : '.webp'}" alt=""><div><dl class="feit">${[['Maker', x.prov], ['RTP', x.rtp ? x.rtp.toLocaleString('nl-NL') + '%' : 'Niet bekend'], ['Volatiliteit', ['', 'Laag', 'Vrij laag', 'Gemiddeld', 'Hoog', 'Zeer hoog'][x.vol]], ['Speelveld', x.reels], ['Functie', x.mech], ['Hoogste winst', x.max || 'Niet bekend']].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl></div></div><p style="margin-top:18px">${demo ? 'De demo is niet gekoppeld in dit ontwerp. Hier komt het spel van de maker, met speelgeld en een leeftijdscontrole.' : 'Voorbeeldgegevens. Controleer de RTP in de spelregels van je casino.'}</p>${x.slug === 'pirots-5' ? `<a class="btn" href="${base}/spellen/gokkasten/pirots-5/">Lees de review</a>` : ''}`); }).catch(() => info('Gegevens laden lukt niet', '<p>Probeer het zo opnieuw.</p>'));
  });

  /* filters */
  $$('form[data-filter]').forEach(f => {
    const box = $(f.dataset.filter), items = $$('[data-item]', box), home = items.map(i => i.parentNode), em = $('[data-empty]', box), cnt = $('[data-count]', f), kort = $('.kort', box);
    const run = () => {
      const d = new FormData(f), q = norm(d.get('q') || ''), tags = [...d.getAll('tag'), d.get('tagsel'), d.get('tagone')].filter(Boolean), so = d.get('sort');
      let n = 0; box.classList.toggle('gelijk', !!(q || tags.length || so));
      if (so !== null) { const [k, dir] = so.split(':'); const l = k ? [...items].sort((a, b) => (dir === 'asc' ? 1 : -1) * (parseFloat(a.dataset[k]) - parseFloat(b.dataset[k]))) : items; l.forEach(i => home[0].insertBefore(i, em && em.parentNode === home[0] ? em : null)); }
      (so !== null ? $$('[data-item]', box) : items).forEach(i => { const t = (i.dataset.tags || '').split(' '), ok = norm(i.dataset.name || '').includes(q) && tags.every(x => t.includes(x)); i.hidden = !ok; if (ok) { n++; if ('num' in box.dataset) { const p = $('.nr', i); p.textContent = n; p.setAttribute('aria-label', 'Plaats ' + n); } } });
      $$('[data-group]', box).forEach(g => g.hidden = !$$('[data-item]', g).some(i => !i.hidden));
      if (em) em.hidden = n > 0;
      const act = q || tags.length; const tb = $('table', box); if (tb && kort) { kort.hidden = !n; kort.classList.toggle('kort', !act && !kort.dataset.all); const m = $('[data-more]'); if (m) m.hidden = !!act || !!kort.dataset.all; }
      if (cnt) cnt.textContent = n === items.length ? `${n} resultaten` : `${n} van ${items.length} resultaten`;
    };
    f.addEventListener('input', run); f.addEventListener('submit', e => { e.preventDefault(); run(); });
    if (em) $('[data-reset]', em).onclick = () => { f.reset(); run(); ($('input', f) || f).focus(); };
    run();
  });
  $$('[data-more]').forEach(b => b.onclick = () => { const t = $('.kort', $(b.dataset.more)); t.dataset.all = 1; t.classList.remove('kort'); b.hidden = true; });

  /* grachtenhuizen */
  const w = $('[data-wens]'); if (w) { const sets = JSON.parse(w.dataset.wens), g = $('[data-gracht]'); w.addEventListener('change', e => { const l = sets[e.target.value], hs = $$('.huis', g); hs.forEach(h => h.hidden = true); l.forEach((s, i) => { const h = hs.find(x => x.dataset.slug === s); h.hidden = false; h.className = 'huis pos-' + (i + 1); const n = $('.nr', h); n.textContent = i + 1; n.setAttribute('aria-label', 'Plaats ' + (i + 1)); g.append(h); }); g.scrollTo({ left: 0 }); }); }

  /* vergelijken */
  const tray = $('[data-tray]'); let sel = store.get('sg-cmp') || [];
  const draw = () => { tray.hidden = !sel.length; $('[data-tray-list]').innerHTML = sel.map(s => `<img class="logo" src="${base}/assets/logos/${s}.${s === 'hard-rock-casino' ? 'webp' : 'svg'}" alt="${s}">`).join(''); const b = $('[data-tray-open]'); b.disabled = sel.length < 2; b.textContent = sel.length < 2 ? 'Kies er nog een' : `Vergelijk ${sel.length}`; $$('[data-cmp]').forEach(c => { c.checked = sel.includes(c.dataset.cmp); c.disabled = !c.checked && sel.length >= 3; }); store.set('sg-cmp', sel); };
  document.addEventListener('change', e => { const c = e.target.closest('[data-cmp]'); if (!c) return; sel = c.checked ? [...new Set([...sel, c.dataset.cmp])].slice(0, 3) : sel.filter(s => s !== c.dataset.cmp); draw(); });
  $('[data-tray-clear]').onclick = () => { sel = []; draw(); };
  $('[data-tray-open]').onclick = () => get('casinos').then(l => { const c = sel.map(s => l.find(x => x.slug === s)).filter(Boolean); info('Naast elkaar', `<div class="tbl" role="region" aria-label="Vergelijking van casino’s" tabindex="0"><table style="min-width:${180 + c.length * 150}px"><caption>${c.length} casino’s vergeleken</caption><thead><tr><th scope="col">Onderdeel</th>${c.map(x => `<th scope="col"><a href="${base}/reviews/${x.slug}/">${x.name}</a></th>`).join('')}</tr></thead><tbody>${[['Score', 'score'], ['Uitbetaling', 'dur'], ['Storten vanaf', 'min'], ['Betalen met', 'pay'], ['Spellen', 'games'], ['Live tafels', 'live'], ['App', 'app'], ['Welkomstactie', 'bonus'], ['Vergunning tot', 'to']].map(([t, k]) => `<tr><th scope="row">${t}</th>${c.map(x => `<td>${x[k]}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="ex">Voorbeeldgegevens, behalve de vergunningdatum.</p>`); }).catch(() => info('Vergelijken lukt niet', '<p>De gegevens zijn niet geladen. Probeer het opnieuw.</p>'));
  draw();

  /* rekenhulpen */
  const calc = {
    rtp: (v, o) => { const t = v.inzet * v.draai; o('loss', eur(+(t * (100 - v.rtp) / 100).toFixed(2))); o('tot', eur(t)); o('low', eur(+(t * .06).toFixed(2))); },
    budget: (v, o) => { o('b', eur(v.b)); o('n', Math.round(v.b / v.i) + ' draaien'); },
    bonus: (v, o) => { const b = Math.min(v.s * v.p / 100, v.m), t = v.x * (v.o === 'a' ? v.s + b : b), l = t * .04; o('tot', eur(+t.toFixed(2))); o('bon', eur(+b.toFixed(2))); o('loss', eur(+l.toFixed(2))); o('say', !b ? 'Zonder bonus kun je direct opnemen.' : l >= b ? 'Gemiddeld kost het rondspelen meer dan de bonus oplevert.' : `Gemiddeld blijft er ${eur(+(b - l).toFixed(2))} van de bonus over.`); },
    nul: (v, o) => { const t = v.b * v.x, l = t * .04; o('t', `€${v.b} tegoed met ${v.x}× rondspelen`); o('rest', eur(+Math.max(0, v.b - l).toFixed(2))); o('tot', eur(t)); o('loss', eur(+l.toFixed(2))); },
    spins: (v, o) => { const t = v.n * v.v, g = t * .96; o('win', eur(+g.toFixed(2))); o('tot', eur(+t.toFixed(2))); o('wag', eur(+(g * v.x).toFixed(2))); },
  };
  $$('[data-calc]').forEach(c => { const run = () => { const v = {}; $$('input', c).forEach(i => { if (i.type === 'radio' && !i.checked) return; v[i.name] = isNaN(parseFloat(i.value)) ? (i.type === 'radio' ? i.value : 0) : Math.max(0, parseFloat(i.value)); }); calc[c.dataset.calc](v, (k, t) => { const e = $(`[data-o=${k}]`, c); if (e) e.textContent = t; }); }; c.addEventListener('input', run); run(); });

  /* keuzes die een blok tonen */
  const toggle = (root, name, attr) => { const r = $(root); if (r) r.addEventListener('change', e => { if (e.target.name === name) $$(`[${attr}]`, r).forEach(x => x.hidden = x.getAttribute(attr) !== e.target.value); }); };
  toggle('[data-toon]', 'toon', 'data-v'); toggle('[data-situatie]', 'sit', 'data-v'); toggle('[data-duur]', 'w', 'data-w'); toggle('[data-kies]', 'kies', 'data-k');
  const os = $('[data-os]'); if (os) os.addEventListener('change', e => { const v = e.target.value; $$('[data-os-item]').forEach(a => a.hidden = !a.dataset.osItem.split(' ').includes(v)); $('[data-os-t]').textContent = { ios: 'Apps voor iPhone', android: 'Apps voor Android', web: 'Spelen in je browser' }[v]; });
  const men = $('[data-mening]'); if (men) { const t = { Uitbetalen: 'Vraag dan in ervaringen naar het bedrag, de datum en of het de eerste opname was.', Klantenservice: 'Let op reactietijd en of het antwoord het probleem oploste.', Controle: 'Kijk welke documenten nodig waren en hoe lang de controle duurde.', Bonus: 'Let op klachten over uitgesloten spellen en een te hoge inzet.' }, r = () => $('[data-m-uit]').textContent = t[new FormData(men).get('m')]; men.oninput = r; men.onsubmit = e => e.preventDefault(); r(); }

  /* status van opname */
  const sp = $('[data-spoor]'); if (sp) { const bs = $$('[data-s]', sp), set = b => { bs.forEach(x => { x.setAttribute('aria-pressed', x === b); x.classList.toggle('af', +x.dataset.s < +b.dataset.s); }); $('[data-sa]').textContent = b.dataset.a; $('[data-sb]').textContent = b.dataset.b; }; bs.forEach(b => b.onclick = () => set(b)); set(bs[1]); }

  /* roulette */
  const ro = $('[data-roulette]'); if (ro) { const red = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36], rng = (a, b) => [...Array(b - a + 1)].map((_, i) => a + i), B = { nummer: [[17], 35], split: [[17, 20], 17], straat: [[16, 17, 18], 11], hoek: [[16, 17, 19, 20], 8], zes: [rng(16, 21), 5], dozijn: [rng(13, 24), 2], kolom: [rng(0, 11).map(i => i * 3 + 2), 2], rood: [red, 1], even: [rng(1, 18).map(i => i * 2), 1] };
    const run = () => { const [n, p] = B[$('input:checked', ro).value]; $$('.laken [data-v]', ro).forEach(c => c.classList.toggle('on', n.includes(+c.dataset.v))); $('[data-r=kans]', ro).textContent = (n.length / 37 * 100).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%'; $('[data-r=uit]', ro).textContent = p + ' op 1'; $('[data-r=winst]', ro).textContent = eur(p + 1); }; ro.addEventListener('change', run); run(); }

  /* blackjack */
  const bj = $('[data-bj]'); if (bj) { let t = 16, d = 10; const T = { K: ['Kaart', 'Passen verliest hier vaker, ook al kun je boven de 21 komen.'], P: ['Passen', 'Je totaal is hoog genoeg, of de dealer heeft een zwakke kaart.'], D: ['Verdubbelen', 'Je staat er goed voor. Mag verdubbelen niet, neem dan een kaart.'] };
    const run = () => { $$('[data-t]', bj).forEach(b => b.setAttribute('aria-pressed', +b.dataset.t === t)); $$('[data-d]', bj).forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === d)); $$('.strat .nu').forEach(x => x.classList.remove('nu')); const c = $(`.strat [data-c="${t}-${d}"]`); c.classList.add('nu'); const a = T[c.textContent]; $('[data-adv]').textContent = a[0]; $('[data-why]').textContent = a[1]; };
    bj.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t) t = +b.dataset.t; if (b.dataset.d) d = +b.dataset.d; run(); }); run(); }

  /* demo met laad- en foutstaat */
  const dm = $('[data-demo-box]'); if (dm) { const show = s => $$('[data-st]', dm).forEach(x => x.hidden = x.dataset.st !== s); $$('[data-demo-start]', dm).forEach(b => b.onclick = () => { show('load'); setTimeout(() => { show('fail'); $('[data-st=fail] button', dm).focus({ preventScroll: true }); }, 1400); }); }

  /* CollectR, vereenvoudigd */
  const fl = $('[data-field]'); if (fl) {
    const C = ['#ff5a4f', '#57e0a6', '#5aa2ff', '#ffc53d'], N = 6; let g, birds, count, msg = $('[data-cmsg]');
    const gem = c => `<svg viewBox="0 0 40 40"><path d="M20 3 36 15 20 37 4 15z" fill="${C[c]}"/><path d="M20 3 27 15 20 37 13 15zM4 15h32" fill="#fff" fill-opacity=".28"/></svg>`, bird = c => `<svg viewBox="0 0 40 40"><path d="M9 37C5 20 10 5 22 5c9 0 13 7 12 15L30 37z" fill="${C[c]}"/><path d="M28 14c8 0 10 6 7 13-2-4-5-6-9-6z" fill="#2b1712"/><circle cx="21" cy="15" r="6" fill="#fff"/><circle cx="22.500" cy="15" r="3" fill="#04202b"/><path d="M8 12C12 3 24 1 31 7z" fill="#04202b"/></svg>`;
    const rnd = () => Math.floor(Math.random() * 4), draw = nw => fl.innerHTML = g.map((c, i) => { const b = birds.indexOf(i); return b >= 0 ? `<span class="vogel">${bird(b)}</span>` : `<span class="${nw && nw.includes(i) ? 'nieuw' : ''}">${c == null ? '' : gem(c)}</span>`; }).join('');
    const init = () => { g = [...Array(36)].map(rnd); birds = [7, 10, 25, 28]; birds.forEach((b, k) => { g[near(b)[k % 4]] = k; }); birds.forEach(b => g[b] = null); count = 0; msg.textContent = 'Verzameld: 0 edelstenen.'; draw(); };
    const near = i => [i % N ? i - 1 : -1, i % N < N - 1 ? i + 1 : -1, i - N, i + N].filter(x => x >= 0 && x < 36);
    $('[data-step]').onclick = () => { let m = 0; birds.forEach((b, k) => { const t = near(b).find(x => g[x] === k && !birds.includes(x)); if (t != null) { g[t] = null; birds[k] = t; m++; } }); count += m;
      if (m) { msg.textContent = `${m} ${m > 1 ? 'vogels pakken' : 'vogel pakt'} een steen. Verzameld: ${count}.`; draw(); } else { const nw = []; g.forEach((c, i) => { if (c == null && !birds.includes(i)) { g[i] = rnd(); nw.push(i); } }); msg.textContent = nw.length ? `Geen vogel kan verder. Er vallen ${nw.length} nieuwe stenen. Verzameld: ${count}.` : `De beurt is voorbij: het veld is vol en niemand kan verder. Verzameld: ${count}. Kies Nieuw veld om opnieuw te beginnen.`; draw(nw); } };
    $('[data-again]').onclick = init; init();
  }
})();
