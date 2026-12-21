(function () {
  'use strict';
  const C = window.MAKRO_CONFIG, T = window.MAKRO_CONTENT, M = window.MakroMap;
  const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey);
  const app = document.getElementById('app');

  // ---------- Hilfen ----------
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const fName = f => (T.factions[f] && T.factions[f].name) || f;
  const fShort = f => (T.factions[f] && T.factions[f].short) || f;
  // Alle Fraktionen kommen aus content.js – neue Fraktion dort ergänzen, Rest folgt automatisch.
  const FKEYS = Object.keys(T.factions);
  const servoSrc = () => 'img/servo/servo-' + String(1 + Math.floor(Math.random() * 10)).padStart(2, '0') + '.svg';   // zufällige Servoschädel-Variante
  (function factionStyles() {
    const css = FKEYS.map(k => { const c = T.factions[k].color || '#c9a45c'; return `:root{--${k}:${c}} .f-${k}{color:var(--${k}) !important}`; }).join('\n');
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  })();
  const fmtDate = d => { if (!d) return ''; const [y, m, dd] = String(d).slice(0, 10).split('-'); return dd + '.' + m + '.' + y; };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
  function errText(e) { return (e && (e.message || e.details)) || 'Unbekannter Fehler'; }

  // ---------- Daten ----------
  const S = { fields: {}, fieldList: [], control: {}, players: [], games: [], placements: [], session: null, isAdmin: false, adminFields: null, loaded: false, loadError: null };

  async function loadAll() {
    const [f, c, p, g, pl] = await Promise.all([
      sb.from('fields_public').select('*').order('label'),
      sb.from('field_control').select('*'),
      sb.from('players').select('id,nickname,avatar_url,created_at').order('nickname'),
      sb.from('games').select('*').order('created_at', { ascending: false }),
      sb.from('placements').select('game_id,player_id,faction,field_id,kp')
    ]);
    const err = [f, c, p, g, pl].find(r => r.error);
    if (err) { S.loadError = errText(err.error); S.loaded = true; return; }
    S.loadError = null;
    S.fieldList = f.data; S.fields = {}; f.data.forEach(x => S.fields[x.id] = x);
    S.control = {}; c.data.forEach(x => { (S.control[x.field_id] = S.control[x.field_id] || {})[x.faction] = x.kp; });
    S.players = p.data; S.games = g.data; S.placements = pl.data; S.loaded = true;
  }
  async function loadAdmin() {
    if (!S.isAdmin) { S.adminFields = null; return; }
    const r = await sb.from('fields').select('*').order('label');
    S.adminFields = r.error ? null : r.data;
    const su = await sb.from('signups').select('*').order('created_at', { ascending: false });
    S.signups = su.error ? null : su.data;
  }
  const player = id => S.players.find(p => p.id === id);
  const nick = id => (player(id) || {}).nickname || '?';

  function owner(id) {
    const c = S.control[id]; if (!c) return null;
    const best = Math.max(0, ...FKEYS.map(k => c[k] || 0));
    if (best === 0) return null;
    const top = FKEYS.filter(k => (c[k] || 0) === best);
    return top.length > 1 ? 'umkaempft' : top[0];
  }
  function mapState(sel, gm, dim) {
    const fields = {};
    const src = gm && S.adminFields ? S.adminFields : S.fieldList;
    src.forEach(x => {
      const o = owner(x.id);
      fields[x.id] = { sprite: x.sprite, name: x.name, hq: x.hq, heart: x.is_heart, visibility: x.visibility, hidden: x.visibility !== 'offen', owner: FKEYS.includes(o) ? o : null };
    });
    return { fields, sel, gm, dim };
  }
  function tally() {
    const t = { umkaempft: 0 }; FKEYS.forEach(k => t[k] = 0);
    M.KEYS.forEach(k => { const o = owner(k); if (o) t[o]++; });
    return t;
  }

  // ---------- Navigation ----------
  const ROUTES = [
    ['karte', 'Karte'], ['eintragen', 'Spiel eintragen'], ['story', 'Story'], ['felder', 'Feldeffekte'], ['ergebnisse', 'Ergebnisse'],
    ['ranking', 'Ranking'], ['spieler', 'Spieler'], ['missionen', 'Missionen'], ['bericht', 'Lagebericht'], ['nemesis', 'Nemesis'], ['faq', 'FAQ'], ['spielleiter', 'Spielleitung']
  ];
  const BOTTOM = [['karte', 'Karte'], ['eintragen', '+ Spiel'], ['story', 'Story'], ['ergebnisse', 'Ergebnisse'], ['ranking', 'Ranking'], ['felder', 'Felder'], ['spieler', 'Spieler'], ['missionen', 'Missionen'], ['bericht', 'Bericht'], ['nemesis', 'Nemesis'], ['faq', 'FAQ'], ['spielleiter', 'SL']];
  function renderNav(cur) {
    $('#sidenav').innerHTML = BOTTOM.map(([k, l]) => `<a href="#/${k}"${k === cur ? ' aria-current="page"' : ''}>${l}</a>`).join('');
    $('#bottomnav').innerHTML = BOTTOM.map(([k, l]) => `<a href="#/${k}"${k === cur ? ' aria-current="page"' : ''}>${l}</a>`).join('');
  }
  function route() {
    const parts = location.hash.replace(/^#\/?/, '').split('/');
    const h = parts[0] === 'so-gehts' ? 'info' : parts[0] || 'karte';
    const r = ROUTES.find(x => x[0] === h) || h === 'anmeldung' || h === 'info' ? h : 'karte';
    renderNav(r === 'info' ? 'faq' : r);
    app.classList.remove('wide');
    if (!S.loaded) return;
    if (S.loadError && r !== 'spielleiter') { app.innerHTML = `<h1 class="title">Verbindung gestört</h1><div class="panel"><p class="err">${esc(S.loadError)}</p><p class="muted">Die Datenbank antwortet nicht. Falls die Kampagne länger pausiert war, muss die Spielleitung das Supabase-Projekt wieder starten.</p></div>`; return; }
    ({ karte: viewMap, eintragen: viewWizard, story: viewStory, felder: viewFields, ergebnisse: viewResults, ranking: viewRanking, spieler: viewPlayers, missionen: viewMissions, bericht: viewReport, nemesis: viewNemesis, faq: viewFaq, spielleiter: viewGM, anmeldung: viewSignup, info: () => viewInfo(parts[0] === 'so-gehts' ? 'einstieg' : parts[1]) })[r]();
    window.scrollTo(0, 0);
  }

  // ---------- Karte ----------
  let mapSel = null, mapFilter = 'alle';
  function sitrep() {
    const t = tally();
    let head, quote, cls = '';
    const best = Math.max(...FKEYS.map(k => t[k]));
    const leaders = FKEYS.filter(k => t[k] === best);
    if (leaders.length > 1) {
      head = 'Gleichstand an allen Fronten!';
      quote = T.tie[Math.floor(Math.random() * T.tie.length)];
    } else {
      const lead = leaders[0];
      cls = 'f-' + lead;
      head = `Die ${fName(lead)} liegen vorne!`;
      quote = T.lead[Math.floor(Math.random() * T.lead.length)].replace(/\[Führende\]/g, fName(lead));
    }
    return `<section class="panel sitrep" aria-label="Lagebericht"><span class="tag">LAGEBERICHT</span>
      <div class="head ${cls}">${esc(head)}</div><p class="quote">${esc(quote)}</p>
      <div class="score">${FKEYS.map(k => `<span class="f-${k}">${esc(fShort(k))} ${t[k]}</span>`).join('')}<span class="muted">Umkämpft ${t.umkaempft}</span><span class="muted">Spiele ${S.games.length}</span></div></section>`;
  }
  function tickerItems() {
    const items = S.games.slice(0, 3).map(g => {
      const w = g.winner ? `${nick(g.winner)} (${fShort(g.winner === g.player_a ? g.faction_a : g.faction_b)}) siegt gegen ${nick(g.winner === g.player_a ? g.player_b : g.player_a)}` : `${nick(g.player_a)} und ${nick(g.player_b)} trennen sich unentschieden`;
      const n = new Set(S.placements.filter(p => p.game_id === g.id).map(p => p.field_id)).size;
      return `+++ ${fmtDate(g.played_on)}: ${w} · ${g.vp_a}:${g.vp_b} SP · ${n} Feld${n === 1 ? '' : 'er'} verstärkt`;
    });
    if (!items.length) items.push('+++ Noch keine Einsätze gemeldet. Das Oberkommando wartet auf euren ersten Bericht.');
    return items;
  }
  function gridHTML() {
    let h = '';
    M.COLS.forEach(c => {
      const left = `calc(26px + (100% - 52px) * ${(c.x / M.W).toFixed(4)})`;
      h += `<span class="gl" data-col="${c.L}" style="left:${left};top:13px">${c.L}</span><span class="gl" data-col="${c.L}" style="left:${left};top:calc(100% - 13px)">${c.L}</span>`;
    });
    M.ROWS.forEach(r => {
      const top = `calc(26px + (100% - 52px) * ${(r.y / M.H).toFixed(4)})`;
      h += `<span class="gl" data-row="${r.n}" style="top:${top};left:13px">${r.n}</span><span class="gl" data-row="${r.n}" style="top:${top};left:calc(100% - 13px)">${r.n}</span>`;
    });
    let svg = `<svg class="grid" viewBox="0 0 ${M.W} ${M.H}" preserveAspectRatio="none" aria-hidden="true">`;
    M.COLS.forEach(c => svg += `<line data-col="${c.L}" x1="${c.x}" y1="0" x2="${c.x}" y2="${M.H}" stroke="#4dff6a" stroke-opacity=".07" stroke-width=".8"/>`);
    M.ROWS.forEach(r => svg += `<line data-row="${r.n}" x1="0" y1="${r.y}" x2="${M.W}" y2="${r.y}" stroke="#4dff6a" stroke-opacity=".07" stroke-width=".8"/>`);
    return h + svg + '</svg>';
  }
  function fieldInfoHTML(id, gm) {
    if (!id) return `<div class="name">Feld antippen</div><p class="muted">Am Rand stehen Buchstabe und Zahl: so liest du die Feldnummer ab, z. B. D4 für das Herz der Stadt.</p>`;
    const src = gm && S.adminFields ? S.adminFields.find(x => x.id === id) : S.fields[id];
    const label = M.label(id);
    const c = S.control[id] || {}, tot = FKEYS.reduce((s, k) => s + (c[k] || 0), 0);
    const o = owner(id);
    const kpTxt = FKEYS.map(k => `${esc(fShort(k))} ${c[k] || 0} KP`).join(' · ');
    const ctrl = tot ? `<div class="bars" aria-label="${kpTxt}">${FKEYS.map(k => `<i style="width:${(c[k] || 0) / tot * 100}%;background:var(--${k})"></i>`).join('')}</div>
      <p class="muted" style="margin:4px 0 0">${kpTxt} · ${o === 'umkaempft' ? 'umkämpft' : 'gehalten von ' + esc(fName(o))}</p>` : `<p class="muted" style="margin:6px 0 0">Noch keine Kampagnenpunkte gesetzt.</p>`;
    if (!src || (!gm && src.visibility !== 'offen')) {
      return `<div class="code">${label}</div><div class="name">${src && src.visibility === 'gesperrt' ? 'Gesperrtes Feld' : 'Verdecktes Feld'}</div>
        <div class="loc">Niemand weiß, was hier lauert. Die Spielleitung öffnet es im Laufe der Kampagne.</div>${ctrl}`;
    }
    const intro = src.intro || T.fieldIntro[label] || 'Die Beschreibung dieses Feldes folgt in Kürze.';
    const missions = (T.missionTiers || []).map((p, i) => `<li><a href="#/missionen" class="secret"><span>Secret Mission ${i + 1}</span><span class="muted">ab ${p} Punkten</span><span class="lock" aria-label="gesperrt">&#128274;</span></a></li>`).join('');
    return `<div class="code">${label}</div><div class="name">${esc(src.name)} <button type="button" class="info-i" data-fi aria-expanded="false" aria-label="Beschreibung des Feldes">i</button></div>
      <div class="infobox" data-fi-box hidden>${esc(intro)}</div>
      <div class="loc">Hamburgg: ${esc(src.loc)} · ${esc(src.category || '–')}${gm ? ` · <span class="vis-${src.visibility}">${src.visibility}</span>` : ''}</div>
      <h3 class="fi-h">Geländebedingung</h3>
      <p class="fi-cond"><b>${esc(src.condition || '–')}</b> <span class="muted">${esc(src.code || '')}</span></p>
      <p class="fi-rule">${esc(src.rule || '–')}</p>${src.gear && src.gear !== '–' ? `<p class="muted">Gelände: ${esc(src.gear)}</p>` : ''}
      <h3 class="fi-h">Missionen</h3><ul class="secrets">${missions}</ul>${ctrl}`;
  }
  function mountMap(root, opts) {
    const cv = $('svg.map-svg', root); const info = opts.info;
    const dimFn = k => {
      if (mapFilter === 'alle') return false;
      const f = S.fields[k] || {};
      if (mapFilter === 'effekt') return !(f.visibility === 'offen' && f.code && f.code !== 'SC11');
      return owner(k) !== mapFilter;
    };
    const draw = () => {
      M.render(cv, mapState(mapSel, opts.gm, dimFn));
      $$('[data-col],[data-row]', root).forEach(el => el.classList.remove('on'));
      if (mapSel) {
        const lab = M.label(mapSel), col = lab[0], row = lab.slice(1);
        $$(`[data-col="${col}"],[data-row="${row}"]`, root).forEach(el => { el.classList.add('on'); if (el.tagName === 'line') el.setAttribute('stroke-opacity', '.45'); });
        $$('line', root).forEach(l => { if (!l.classList.contains('on')) l.setAttribute('stroke-opacity', '.07'); });
      } else $$('line', root).forEach(l => l.setAttribute('stroke-opacity', '.07'));
      if (info) info.innerHTML = fieldInfoHTML(mapSel, opts.gm);
    };
    const choose = id => { mapSel = id; draw(); if (opts.onPick) opts.onPick(mapSel); const g = id && cv.querySelector(`[data-id="${id}"]`); if (g && document.activeElement && document.activeElement.closest && document.activeElement.closest('svg') === cv) g.focus(); };
    cv.addEventListener('click', ev => choose(M.pick(cv, ev)));
    cv.addEventListener('keydown', ev => { if (ev.key !== 'Enter' && ev.key !== ' ') return; const id = M.pick(cv, ev); if (id) { ev.preventDefault(); choose(id); } });
    if (info) info.addEventListener('click', ev => { const b = ev.target.closest('[data-fi]'); if (!b) return; const box = $('[data-fi-box]', info); const open = box.hidden; box.hidden = !open; b.setAttribute('aria-expanded', open); });
    draw();
    return draw;
  }
  function mapBlock(withChips, sideTop) {
    return `<div class="mapwrap${sideTop ? ' big' : ''}"><div class="mapcol">
      ${withChips ? `<div class="chips" role="group" aria-label="Karte filtern">${[['alle', 'Alle'], ...FKEYS.map(k => [k, fShort(k)]), ['umkaempft', 'Umkämpft'], ['effekt', 'Mit Effekt']].map(([k, l]) => `<button class="chip" data-filter="${k}" aria-pressed="${mapFilter === k}">${l}</button>`).join('')}</div>` : ''}
      <div class="mapframe"><svg class="map-svg" viewBox="0 0 ${M.W} ${M.H}" role="group" aria-label="Kampagnenkarte von Hamburgg mit ${M.KEYS.length} Hexfeldern. Feld antippen für Details."><image href="img/hamburgg-terrain.jpg" x="0" y="-5" width="${M.W}" height="750" preserveAspectRatio="none"/></svg>${gridHTML()}</div>
      <div class="legend">${FKEYS.map(k => `<span><b style="background:var(--${k})"></b>${esc(fShort(k))} hält</span>`).join('')}<span><b style="background:#4dff6a"></b>neutral</span><span><b style="background:#ffd75e"></b>Herz</span><span><b class="lk" aria-hidden="true">&#128274;</b>gesperrt / verdeckt</span></div>
      </div><div class="sidecol">${sideTop || ''}<div class="panel fieldinfo" aria-live="polite"></div></div></div>`;
  }
  function viewMap() {
    const t = tickerItems();
    app.classList.add('wide');
    app.innerHTML = `<h1 class="sr-only">Makropole Hamburgg – Kampagnenkarte</h1>
      ${mapBlock(true, `${sitrep()}
        <div class="ticker" aria-label="Letzte Meldungen"><div class="ticker-track">${[...t, ...t].map(x => `<span>${esc(x)}</span>`).join('')}</div></div>
        <div class="cta-row"><a class="btn primary big" href="#/eintragen">&gt; Spiel eintragen</a></div>`)}
      <footer class="foot">The North Re-Rolls <span class="blink">_</span></footer>`;
    const draw = mountMap(app, { info: $('.fieldinfo', app), gm: false });
    $$('.chip', app).forEach(b => b.addEventListener('click', () => { mapFilter = b.dataset.filter; $$('.chip', app).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }));
  }

  // ---------- Feldeffekte ----------
  function viewFields() {
    const rows = M.KEYS.map(k => S.fields[k]).filter(Boolean).sort((a, b) => a.label.localeCompare(b.label, 'de', { numeric: true }));
    app.innerHTML = `<img class="lecturer" src="${servoSrc()}" alt="" width="132" height="150"><h1 class="title">Feldeffekte</h1><p class="lead">Alle Felder der Karte, von oben nach unten. Verdeckte Felder öffnet die Spielleitung im Laufe der Kampagne.</p>
      <div class="tablewrap"><table><thead><tr><th>Feld</th><th>Name</th><th>Bedingung</th><th>Regel</th><th>Gelände</th><th>Hält</th></tr></thead><tbody>
      ${rows.map(f => { const o = owner(f.id); const open = f.visibility === 'offen';
        return `<tr class="${open ? '' : 'locked'}"><td><b>${f.label}</b></td><td>${open ? esc(f.name) + `<br><span class="muted">${esc(f.loc)}</span>` : '???'}</td>
        <td>${open ? esc(f.condition) + ` <span class="muted">${esc(f.code)}</span>` : (f.visibility === 'gesperrt' ? 'gesperrt' : 'verdeckt')}</td><td>${open ? esc(f.rule) : ''}</td><td>${open ? esc(f.gear) : ''}</td>
        <td>${o ? `<span class="pill ${o === 'umkaempft' ? '' : 'f-' + o}">${o === 'umkaempft' ? 'umkämpft' : fShort(o)}</span>` : '<span class="muted">–</span>'}</td></tr>`; }).join('')}
      </tbody></table></div>`;
  }

  // ---------- Ergebnisse ----------
  function viewResults() {
    app.innerHTML = `<h1 class="title">Ergebnisse</h1><p class="lead">Alle gemeldeten Spiele, das neueste oben.</p>
      ${S.games.length ? `<div class="tablewrap"><table><thead><tr><th>Datum</th><th>Spieler</th><th class="num">SP</th><th>Sieger</th><th class="num">KP</th><th>Kill Teams · Map</th></tr></thead><tbody>
      ${S.games.map(g => `<tr><td>${fmtDate(g.played_on)}</td>
        <td><span class="f-${g.faction_a}">${esc(nick(g.player_a))}</span> vs <span class="f-${g.faction_b}">${esc(nick(g.player_b))}</span>${g.nemesis ? ' <span class="pill" style="color:var(--amber)">Nemesis</span>' : ''}</td>
        <td class="num">${g.vp_a}:${g.vp_b}</td><td>${g.winner ? esc(nick(g.winner)) : 'Unentschieden'}</td><td class="num">${g.kp_a}/${g.kp_b}</td>
        <td class="muted">${esc([g.team_a, g.team_b].filter(Boolean).join(' vs '))}${g.map ? ' · ' + esc(g.map) : ''}</td></tr>`).join('')}
      </tbody></table></div>` : `<div class="panel"><p>Noch keine Spiele gemeldet.</p><a class="btn primary" href="#/eintragen">Erstes Spiel eintragen</a></div>`}`;
  }

  // ---------- Ranking ----------
  let rankBy = 'siege';
  function stats() {
    const m = {};
    S.players.forEach(p => m[p.id] = { id: p.id, spiele: 0, siege: 0, remis: 0, niederlagen: 0, sp: 0, kp: 0, ruhm: 0 });
    S.games.forEach(g => {
      [['a', g.player_a], ['b', g.player_b]].forEach(([s, id]) => {
        const x = m[id]; if (!x) return;
        x.spiele++; x.sp += g['vp_' + s]; x.kp += g['kp_' + s]; x.ruhm += g['rp_' + s];
        if (!g.winner) x.remis++; else if (g.winner === id) x.siege++; else x.niederlagen++;
      });
    });
    return Object.values(m);
  }
  function viewRanking() {
    const keys = [['siege', 'Siege'], ['kp', 'Kampagnenpunkte'], ['ruhm', 'Ruhm'], ['sp', 'Siegpunkte'], ['spiele', 'Spiele']];
    const list = stats().filter(x => x.spiele > 0).sort((a, b) => b[rankBy] - a[rankBy] || b.kp - a.kp || b.sp - a.sp);
    app.innerHTML = `<div class="howto-head"><img src="${servoSrc()}" alt="Sprechender Servoschädel" width="200" height="210"><p class="speech">+++ Du willst aufsteigen, Rekrut? Hier erfährst du, wie du dir Punkte verdienst. +++</p></div>
      <a class="info-card rank-help" href="#/info/punkte"><span class="ic-n">?</span><span class="ic-t"><b>So verdienst du Punkte</b><span>Kampagnenpunkte, Ruhm und wie das Ranking zählt – mit Rechenbeispielen.</span></span><span class="faq-go" aria-hidden="true">→</span></a>
      <h1 class="title">Ranking</h1><p class="lead">Wird automatisch aus allen Ergebnissen berechnet.</p>
      <div class="chips" role="group" aria-label="Sortieren nach">${keys.map(([k, l]) => `<button class="chip" data-k="${k}" aria-pressed="${rankBy === k}">${l}</button>`).join('')}</div>
      ${list.length ? `<div class="tablewrap"><table><thead><tr><th class="num">#</th><th>Spieler</th><th class="num">Spiele</th><th class="num">S/U/N</th><th class="num">SP</th><th class="num">KP</th><th class="num">Ruhm</th></tr></thead><tbody>
      ${list.map((x, i) => `<tr><td class="num">${i + 1}</td><td><b>${esc(nick(x.id))}</b></td><td class="num">${x.spiele}</td><td class="num">${x.siege}/${x.remis}/${x.niederlagen}</td><td class="num">${x.sp}</td><td class="num">${x.kp}</td><td class="num">${x.ruhm}</td></tr>`).join('')}
      </tbody></table></div>` : `<div class="panel"><p>Sobald Spiele gemeldet sind, steht hier die Rangliste.</p></div>`}`;
    $$('.chip', app).forEach(b => b.addEventListener('click', () => { rankBy = b.dataset.k; viewRanking(); }));
  }

  // ---------- Spieler ----------
  function avatar(p) {
    if (p.avatar_url && /^https:\/\//.test(p.avatar_url)) return `<img class="avatar" src="${esc(p.avatar_url)}" alt="" loading="lazy">`;
    let h = 0; for (const ch of p.nickname) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    let cells = '';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) { h = (h * 1103515245 + 12345) >>> 0; if ((h >> 16) & 1) { cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`; if (x < 2) cells += `<rect x="${4 - x}" y="${y}" width="1" height="1"/>`; } }
    const hue = h % 360;
    return `<svg class="avatar" viewBox="-1 -1 7 7" aria-hidden="true"><g fill="hsl(${hue} 70% 60%)">${cells}</g></svg>`;
  }
  function viewPlayers() {
    const st = {}; stats().forEach(x => st[x.id] = x);
    app.innerHTML = `<h1 class="title">Spieler</h1><p class="lead">Alle Teilnehmer der Kampagne. Eigene Avatare trägt die Spielleitung ein.</p>
      ${S.players.length ? `<div class="players">${S.players.map(p => `<div class="panel pcard">${avatar(p)}<div class="nick">${esc(p.nickname)}</div><div class="meta">${st[p.id].spiele} Spiele · ${st[p.id].siege} Siege · ${st[p.id].ruhm} Ruhm</div></div>`).join('')}</div>`
      : `<div class="panel"><p>Noch keine Spieler angelegt. Die Spielleitung legt Spieler unter „Spielleitung“ an.</p></div>`}`;
  }

  // ---------- Missionen / FAQ ----------
  function viewStory() {
    const St = T.story, pick = [];
    while (pick.length < 3) { const v = servoSrc(); if (!pick.includes(v)) pick.push(v); }   // drei verschiedene Schädel
    const rich = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    app.innerHTML = `<div class="story">
      <div class="story-skulls">${pick.map((src, i) => `<img src="${src}" alt="${i === 1 ? 'Sprechende Servoschädel' : ''}" width="200" height="210">`).join('')}</div>
      <p class="speech story-speech">${esc(St.speech)}</p>
      <h1 class="title">${esc(St.title)}</h1>
      ${St.entries.map(e => `<article class="story-text log-entry"><p class="log-head">${esc(St.logPrefix)}-${esc(e.date)}</p>
        <h2>${esc(e.title)}</h2>${e.paragraphs.map((t, i) => `<p${i === 1 ? ' class="story-q"' : ''}>${rich(t)}</p>`).join('')}</article>`).join('')}
      <div class="cta-row mt"><a class="btn primary" href="#/faq">So spielst du mit</a><a class="btn" href="#/karte">Zur Karte</a></div>
    </div>`;
  }

  function viewMissions() {
    app.innerHTML = `<img class="lecturer" src="${servoSrc()}" alt="" width="132" height="150"><h1 class="title">Missionen</h1><p class="lead">Jedes Feld hat vier Secret Missions. Sie werden freigeschaltet, sobald auf dem Feld genug Punkte liegen (${(T.missionTiers || []).join(' / ')}). Jede Mission gibt es dann als 1–2-seitiges A4-PDF mit Story, Karte und Missionsregeln.</p>
      <div class="panel nem-how"><h3>${esc(T.narrative.title)}</h3><p class="nem-intro">${esc(T.narrative.intro)}</p><div class="nem-steps three">${T.narrative.blocks.map(([h, l], i) => `<section><h4><span>${i + 1}</span>${esc(h)}</h4><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}</div></div>
      <div class="panel"><h3>Funkstille</h3><p>Das Oberkommando hat noch keine Mission freigegeben. Haltet die Vox-Kanäle offen.</p>
      ${C.discordUrl ? `<a class="btn" href="${esc(C.discordUrl)}" target="_blank" rel="noopener">Zum Discord</a>` : `<button class="btn" disabled>Discord-Link folgt</button>`}</div>`;
  }
  // ---------- Servitor-Lagebericht (Newsletter) ----------
  // Baut den Bericht aus den Spieldaten. Muster: claude/newsletter-muster.md im Projekt.
  function buildReport() {
    const R = T.report, DAY = 864e5, now = new Date();
    const start = new Date(R.campaignStart + 'T00:00:00');
    const days = Math.floor((now - start) / DAY);
    const since = new Date(now.getTime() - R.periodDays * DAY);
    const gameTime = {}; S.games.forEach(g => gameTime[g.id] = new Date(g.created_at));
    // Kontrolle vor dem Zeitraum und jetzt
    const ctrlAt = before => { const c = {}; S.placements.forEach(p => { const t = gameTime[p.game_id]; if (!t || (before && t >= since)) return; (c[p.field_id] = c[p.field_id] || {})[p.faction] = (c[p.field_id][p.faction] || 0) + p.kp; }); return c; };
    const own = c => { if (!c) return null; const best = Math.max(0, ...FKEYS.map(k => c[k] || 0)); if (!best) return null; const top = FKEYS.filter(k => (c[k] || 0) === best); return top.length > 1 ? 'umkaempft' : top[0]; };
    const sum = c => FKEYS.reduce((s, k) => s + ((c || {})[k] || 0), 0);
    const old = ctrlAt(true), cur = ctrlAt(false);
    const t = tally(), held = FKEYS.reduce((s, k) => s + t[k], 0);
    const best = Math.max(...FKEYS.map(k => t[k])), leaders = FKEYS.filter(k => t[k] === best);
    const lead = !held ? 'KEINE. DIE STADT GEHÖRT NIEMANDEM.' : leaders.length > 1 ? 'GLEICHSTAND. ' + leaders.map(k => fShort(k).toUpperCase()).join(' = ') + '.' : fName(leaders[0]).toUpperCase() + ' (' + fShort(leaders[0]).toUpperCase() + ').';
    const recent = S.games.filter(g => new Date(g.created_at) >= since);
    // Statistik des Zeitraums
    const fieldKp = {}, agent = {};
    S.placements.forEach(p => { const tt = gameTime[p.game_id]; if (tt && tt >= since) fieldKp[p.field_id] = (fieldKp[p.field_id] || 0) + p.kp; });
    recent.forEach(g => [g.player_a, g.player_b].forEach(id => agent[id] = (agent[id] || 0) + 1));
    const hot = Object.entries(fieldKp).sort((a, b) => b[1] - a[1])[0];
    const top = Object.entries(agent).sort((a, b) => b[1] - a[1])[0];
    const big = recent.filter(g => g.winner).map(g => ({ g, d: Math.abs(g.vp_a - g.vp_b) })).sort((a, b) => b.d - a.d)[0];
    const fname = id => { const f = S.fields[id]; return M.label(id) + (f && f.visibility === 'offen' ? ' ' + f.name.toUpperCase() : ''); };
    // Besondere Vorkommnisse
    const ev = [];
    M.KEYS.forEach(k => { const a = own(old[k]), b = own(cur[k]); if (b && b !== 'umkaempft' && a !== b) ev.push(`FELD ${fname(k)} FÄLLT AN ${fShort(b).toUpperCase()}.`); else if (b === 'umkaempft' && a && a !== 'umkaempft') ev.push(`FELD ${fname(k)} IST NUN UMKÄMPFT.`); });
    M.KEYS.forEach(k => { const a = sum(old[k]), b = sum(cur[k]); (T.missionTiers || []).forEach((tier, i) => { if (a < tier && b >= tier) ev.push(`SECRET MISSION ${i + 1} AUF FELD ${fname(k)} FREIGESCHALTET.`); }); });
    const narr = recent.filter(g => g.mode && g.mode !== 'standard').length;
    if (narr) ev.push(`${narr} NARRATIVE ${narr === 1 ? 'MISSION' : 'MISSIONEN'} ABGESCHLOSSEN.`);
    const nr = Math.max(1, Math.floor(days / R.periodDays) + 1);
    const L = [];
    L.push(['h', '+++ SERVITOR-ÜBERTRAGUNG +++']);
    L.push(['h', `+++ MAKROPOLE HAMBURGG // LAGEBERICHT ${String(nr).padStart(3, '0')} +++`]);
    L.push(['l', `DATUM: ${fmtDate(today())}`]);
    L.push(['s', 'KAMPAGNENSTATUS']);
    if (days < 0) L.push(['l', `ZUSTAND: BEREITSCHAFT. START IN ${-days} TERRANISCHEN UMDREHUNGEN.`]);
    else L.push(['l', `ZUSTAND: AKTIV. ${days} TERRANISCHE UMDREHUNGEN. RUNDE ${nr}.`]);
    L.push(['l', `FELDER EROBERT: ${held} VON ${M.KEYS.length}.`]);
    L.push(['l', FKEYS.map(k => `${fShort(k).toUpperCase()} ${t[k]}`).join(' // ') + ` // UMKÄMPFT ${t.umkaempft}`]);
    L.push(['l', `FÜHRENDE FRAKTION: ${lead}`]);
    L.push(['s', `DATEN DER LETZTEN ${R.periodDays} UMDREHUNGEN`]);
    L.push(['l', `EINSÄTZE GEMELDET: ${recent.length}.`]);
    L.push(['l', hot ? `HEISSESTES FELD: ${fname(hot[0])}. ${hot[1]} KP GESETZT.` : 'HEISSESTES FELD: KEINE DATEN.']);
    L.push(['l', top ? `AKTIVSTER AGENT: ${nick(top[0]).toUpperCase()}. ${top[1]} ${top[1] === 1 ? 'EINSATZ' : 'EINSÄTZE'}.` : 'AKTIVSTER AGENT: KEINE DATEN.']);
    if (big) L.push(['l', `HÄRTESTER SIEG: ${nick(big.g.winner).toUpperCase()}. ${Math.max(big.g.vp_a, big.g.vp_b)}:${Math.min(big.g.vp_a, big.g.vp_b)} SIEGPUNKTE.`]);
    L.push(['s', 'BESONDERE VORKOMMNISSE']);
    (ev.length ? ev : ['KEINE BESONDEREN VORKOMMNISSE.']).forEach(e => L.push(['l', e]));
    L.push(['s', 'DAS SCHLACHTFELD HAT SICH VERÄNDERT']);
    L.push(['l', `BETRACHTET DIE NEUE KARTE: ${R.mapUrl}`]);
    L.push(['h', `+++ ${R.mottos[nr % R.mottos.length]} +++`]);
    L.push(['h', '+++ ÜBERTRAGUNG ENDE +++']);
    return L;
  }
  function reportText(L) { return L.map(([k, x]) => k === 's' ? `\n>> ${x}` : k === 'l' ? `> ${x}` : x).join('\n'); }
  function viewReport() {
    const L = buildReport();
    app.innerHTML = `<h1 class="title">Lagebericht</h1><p class="lead">Wird automatisch aus den eingetragenen Spielen erstellt – Vorlage für Newsletter, Discord und Website.</p>
      <div class="servitor" role="document" aria-label="Servitor-Lagebericht">${L.map(([k, x]) => k === 'h' ? `<div class="sv-h">${esc(x)}</div>` : k === 's' ? `<div class="sv-s">&gt;&gt; ${esc(x)}</div>` : `<div class="sv-l">&gt; ${esc(x)}</div>`).join('')}<span class="blink">_</span></div>
      <div class="cta-row"><button class="btn" id="rep-copy" type="button">Text kopieren</button></div>`;
    $('#rep-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(reportText(L)); toast('Bericht kopiert'); } catch (e) { toast('Kopieren nicht möglich'); } });
  }
  function viewNemesis() {
    const N = T.nemesis;
    app.innerHTML = `<img class="lecturer" src="${servoSrc()}" alt="" width="132" height="150"><h1 class="title">Nemesis-System</h1><p class="lead">${esc(N.intro)}</p>
      <div class="panel"><h3>Die Stufen</h3><dl class="nem">${N.stages.map(([s, t]) => `<dt>${esc(s)}</dt><dd>${esc(t)}</dd>`).join('')}</dl></div>
      <div class="panel nem-how"><h3>${esc(N.howTitle)}</h3><p class="nem-intro">${esc(N.howIntro)}</p><div class="nem-steps">${N.how.map(([h, l], i) => `<section><h4><span>${i + 1}</span>${esc(h)}</h4><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}</div></div>`;
  }
  function viewFaq() {
    const link = (url, txt, wait) => url ? `<a class="btn${url[0] === '#' ? ' primary' : ''}" href="${esc(url)}"${url[0] === '#' ? '' : ' target="_blank" rel="noopener"'}>${txt}</a>` : `<button class="btn" disabled>${wait}</button>`;
    app.innerHTML = `<div class="welcome-wrap"><section class="welcome" aria-labelledby="welcome-h">
      <h1 class="title" id="welcome-h">Willkommen in der Makropole Hamburgg!</h1>
      <p class="welcome-lead">Herzlich willkommen in der Kampagne. Was wird jetzt von dir erwartet?</p>
      <ol class="welcome-steps">
        <li><b>Leg dir ein Spielerprofil an.</b> Damit bekommst du deinen Nickname und Zugangscode und kannst jedes Spiel, das du machst, selbst eintragen.
          <div class="welcome-links">${link(C.signupUrl, '&gt; Spielerprofil anlegen', 'Anmeldung folgt in Kürze')}<a class="btn" href="#/spieler">Alle Spieler</a></div></li>
        <li><b>Tritt der Community bei.</b> Dort sprichst du dich mit den anderen Spielern ab und bekommst alle Updates zur Kampagne.
          <div class="welcome-links">${link(C.whatsappUrl, 'WhatsApp-Gruppe', 'WhatsApp-Link folgt')}${link(C.discordUrl, 'Discord-Server', 'Discord-Link folgt')}</div></li>
        <li><b>Lies dir die Erklärungen unten durch.</b> So verstehst du, wie die Kampagne funktioniert und wie du die Seite bedienst. Mehr dazu findest du auch unter <a href="#/karte">Karte</a>, <a href="#/felder">Feldeffekte</a> und <a href="#/nemesis">Nemesis</a>.</li>
      </ol>
    </section>
    <aside class="speaker" aria-label="Hinweis">
      <img src="${servoSrc()}" alt="Sprechender Servoschädel" width="200" height="210">
      <p class="speech">Klicke bitte auf alles, über das du mehr erfahren möchtest.</p>
    </aside></div>
    <h2 class="title faq-h">FAQ</h2><p class="lead">Alles Wichtige zur Kampagne in fünf Schritten – von der Anmeldung bis zu den Secret Missions.</p>
      <div class="info-cards">${T.infoPages.map((x, i) => `<a class="info-card" href="#/info/${x.slug}"><span class="ic-n">${i + 1}</span><span class="ic-t"><b>${esc(x.title)}</b><span>${esc(x.question)}</span><small>${esc(x.teaser)}</small></span><span class="faq-go" aria-hidden="true">→</span></a>`).join('')}</div>`;
  }

  // ---------- So läuft die Kampagne (aus dem FAQ verlinkt) ----------
  function viewInfo(slug) {
    const list = T.infoPages, i = Math.max(0, list.findIndex(x => x.slug === slug)), P = list[i], H = T.howto;
    const prev = list[i - 1], next = list[i + 1];
    app.innerHTML = `<div class="howto">
      <div class="howto-head"><img src="${servoSrc()}" alt="Sprechender Servoschädel" width="220" height="230"><p class="speech">${esc(P.speech)}</p></div>
      <p class="info-kicker">Teil ${i + 1} von ${list.length} · ${esc(P.title)}</p>
      <h1 class="title">${esc(P.howto ? H.title : P.question)}</h1>
      ${P.howto ? `<p class="howto-lead">${esc(H.lead)}</p>
      <ol class="howto-steps">${H.steps.map(([h, t]) => `<li><h2>${esc(h)}</h2><p>${esc(t)}</p></li>`).join('')}</ol>
      <div class="panel"><h3>${esc(H.easyTitle)}</h3><ul>${H.easy.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <h2 class="info-sub">Häufige Fragen zum Einstieg</h2>` : `<p class="howto-lead">${esc(P.teaser)}</p>`}
      <div class="info-qa">${P.qa.map(([q, a, l]) => `<section class="panel"><h2>${esc(q)}</h2>${(Array.isArray(a) ? a : [a]).map(x => `<p>${esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</p>`).join('')}${l ? `<p><a class="btn small" href="${esc(l[1])}">${esc(l[0])} →</a></p>` : ''}</section>`).join('')}</div>
      <div class="cta-row mt info-nav">
        ${prev ? `<a class="btn" href="#/info/${prev.slug}">← ${esc(prev.title)}</a>` : `<a class="btn" href="#/faq">← FAQ</a>`}
        ${next ? `<a class="btn primary" href="#/info/${next.slug}">Weiter: ${esc(next.title)} →</a>` : (C.signupUrl ? `<a class="btn primary" href="${esc(C.signupUrl)}">&gt; Jetzt anmelden</a>` : '')}
      </div>
    </div>`;
  }

  // ---------- Anmeldung (nur über den Willkommensbereich verlinkt) ----------
  function viewSignup() {
    app.innerHTML = `<h1 class="title">Melde dich zum Einsatz</h1>
      <p class="lead">Trag dich hier ein. Die Spielleitung legt dir dann dein Spielerprofil an und schickt dir deinen Zugangscode per Mail.</p>
      <form class="panel wizard" id="su" novalidate>
        <label class="f" for="su-nick">Wunsch-Nickname</label><input id="su-nick" maxlength="40" autocomplete="nickname" required>
        <p class="muted">So erscheinst du auf der Karte und in den Ergebnissen.</p>
        <label class="f" for="su-name">Vorname</label><input id="su-name" maxlength="40" autocomplete="given-name" required>
        <label class="f" for="su-mail">E-Mail</label><input id="su-mail" type="email" maxlength="120" autocomplete="email" required>
        <label class="f" for="su-fac">Welcher Fraktion willst du dich zum Start anschließen?</label>
        <select id="su-fac"><option value="-" selected disabled>– bitte wählen –</option>${FKEYS.map(k => `<option value="${esc(k)}">${esc(fShort(k))} – ${esc(T.factions[k].name)}</option>`).join('')}<option value="none">Noch unentschieden</option></select>
        <p class="muted">Du kannst das Lager später bei jedem Spiel wechseln.</p>
        <label class="f" for="su-pic">Wunsch-Profilbild <span class="muted">(optional)</span></label>
        <div class="su-pic"><img id="su-prev" alt="" hidden><input id="su-pic" type="file" accept="image/*"></div>
        <label class="f" for="su-note">Nachricht an die Spielleitung <span class="muted">(optional)</span></label><textarea id="su-note" maxlength="500" rows="3"></textarea>
        <div class="check"><input type="checkbox" id="su-ok"><label for="su-ok">Ich bin einverstanden, dass meine Angaben für die Kampagne gespeichert werden. Auf der Website erscheinen nur mein Nickname und mein Profilbild.</label></div>
        <p class="err" id="su-err"></p>
        <div class="cta-row"><button class="btn primary big" type="submit" id="su-go">&gt; Anmeldung abschicken</button></div>
      </form>`;
    let picBlob = null;
    $('#su-pic').addEventListener('change', ev => {   // Bild auf max. 512 px verkleinern, damit es schnell hochlädt
      const file = ev.target.files[0]; picBlob = null; const prev = $('#su-prev'); prev.hidden = true;
      if (!file || !/^image\//.test(file.type)) return;
      const img = new Image(); const url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, 512 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(b => { picBlob = b; prev.src = URL.createObjectURL(b); prev.hidden = false; }, 'image/jpeg', .85);
      };
      img.onerror = () => { $('#su-err').textContent = 'Dieses Bild kann nicht gelesen werden. Bitte ein JPG oder PNG wählen.'; };
      img.src = url;
    });
    $('#su').addEventListener('submit', async ev => {
      ev.preventDefault();
      const v = id => $('#' + id).value.trim();
      const d = { nickname: v('su-nick'), vorname: v('su-name'), email: v('su-mail'), faction: FKEYS.includes($('#su-fac').value) ? $('#su-fac').value : null, notiz: v('su-note') || null };
      const err = $('#su-err');
      if (d.nickname.length < 2) return err.textContent = 'Bitte einen Nickname mit mindestens 2 Zeichen eingeben.';
      if (!d.vorname) return err.textContent = 'Bitte deinen Vornamen eingeben.';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) return err.textContent = 'Bitte eine gültige E-Mail-Adresse eingeben.';
      if ($('#su-fac').value === '-') return err.textContent = 'Bitte wähle eine Fraktion oder „Noch unentschieden“.';
      if (!$('#su-ok').checked) return err.textContent = 'Bitte das Häkchen beim Einverständnis setzen.';
      err.textContent = ''; const btn = $('#su-go'); btn.disabled = true; btn.textContent = 'Wird übermittelt …';
      if (picBlob) {
        try {
          const path = 'anmeldung/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
          const up = await sb.storage.from('avatars').upload(path, picBlob, { contentType: 'image/jpeg' });
          if (!up.error) d.avatar_url = sb.storage.from('avatars').getPublicUrl(path).data.publicUrl;
        } catch (e) { /* Anmeldung geht auch ohne Bild durch */ }
      }
      const r = await sb.from('signups').insert(d);
      let mailed = false;
      if (C.signupMail) {
        try {
          const m = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(C.signupMail), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ _subject: 'Makropole Hamburgg – neue Anmeldung: ' + d.nickname, _template: 'table', _captcha: 'false', Nickname: d.nickname, Vorname: d.vorname, 'E-Mail': d.email, Fraktion: d.faction ? fShort(d.faction) : 'unentschieden', Profilbild: d.avatar_url || '–', Nachricht: d.notiz || '–' }) });
          mailed = m.ok;
        } catch (e) { mailed = false; }
      }
      if (r.error && !mailed) { btn.disabled = false; btn.textContent = '> Anmeldung abschicken'; err.textContent = 'Die Anmeldung konnte nicht übermittelt werden. Bitte versuch es später noch einmal oder melde dich im Discord.'; return; }
      app.innerHTML = `<h1 class="title">Anmeldung eingegangen</h1><div class="panel"><p class="ok">+++ Übertragung empfangen. Willkommen, ${esc(d.nickname)}. +++</p>
        <p>Die Spielleitung legt dein Profil an und schickt dir deinen Zugangscode an ${esc(d.email)}. Bis dahin: Tritt der Community bei und schau dir die Karte an.</p>
        <div class="welcome-links">${C.whatsappUrl ? `<a class="btn" href="${esc(C.whatsappUrl)}" target="_blank" rel="noopener">WhatsApp-Gruppe</a>` : ''}${C.discordUrl ? `<a class="btn" href="${esc(C.discordUrl)}" target="_blank" rel="noopener">Discord-Server</a>` : ''}<a class="btn" href="#/karte">Zur Karte</a></div></div>`;
      window.scrollTo(0, 0);
    });
  }

  // ---------- Ergebnis-App (Assistent) ----------
  let W = null;
  function newWizard() {
    return { step: 1, nick: '', code: '', me: null, opp: '', mode: 'standard', narr_vp: false, terrain: false, weather: false, nemesis: false,
      date: today(), fa: '', fb_sel: '', team_a: '', team_b: '', map: '', crit_op: '',
      a_tac: 0, a_kill: 0, a_primary: 0, a_crit: 0, b_tac: 0, b_kill: 0, b_primary: 0, b_crit: 0,
      alloc: { a: [], b: [] }, result: null, error: '' };
  }
  const flatNarr = w => w.mode === 'narrativ' && !w.narr_vp;   // narrative Mission ohne eigene Siegpunkte → Pauschale
  function calc(w) {
    const bonusF = (w.terrain ? 1 : 0) + (w.nemesis ? 1 : 0);
    if (flatNarr(w)) return { vpa: 0, vpb: 0, win: null, kpa: 1, kpb: 1, rpa: 1 + bonusF, rpb: 1 + bonusF, bonus: bonusF, flat: true };
    const vpa = +w.a_tac + +w.a_kill + +w.a_primary + +w.a_crit, vpb = +w.b_tac + +w.b_kill + +w.b_primary + +w.b_crit;
    const win = vpa > vpb ? 'a' : vpb > vpa ? 'b' : null;
    const bonus = (w.terrain ? 1 : 0) + (w.nemesis ? 1 : 0);
    return { vpa, vpb, win, kpa: Math.floor(vpa / 5) + (win === 'a' ? 1 : 0), kpb: Math.floor(vpb / 5) + (win === 'b' ? 1 : 0), rpa: +w.a_primary + bonus, rpb: +w.b_primary + bonus, bonus };
  }
  // Gegnerlager: bei genau einer übrigen Fraktion automatisch, sonst aus dem zweiten Dropdown
  const fb = w => { if (!w.fa) return ''; const rest = FKEYS.filter(k => k !== w.fa); return rest.length === 1 ? rest[0] : (rest.includes(w.fb_sel) ? w.fb_sel : ''); };
  const iBtn = key => `<button type="button" class="info-i" data-info="${key}" aria-label="Erklärung">i</button>`;
  function stepHead(n, title) {
    const labels = ['Kennung', 'Spiel', 'Datum & Lager', 'Spieldaten', 'Punkte', 'Ergebnis', 'Felder ' + nick(W.me), 'Felder ' + nick(W.opp), 'Senden'];
    return `<div class="steps">Schritt <b>${String(n).padStart(2, '0')}</b> / 09 · ${esc(labels[n - 1] || '')}</div><h2 style="margin-top:4px">${esc(title)}</h2>`;
  }
  function viewWizard() {
    if (!W) W = newWizard();
    const w = W; let h = '';
    if (w.step === 1) {
      h = stepHead(1, 'Kennung') + `<p class="lead">Melde dich mit deinem Nickname und dem Zugangscode von der Spielleitung.</p>
        <label class="f" for="w-nick">Nickname</label><input id="w-nick" autocomplete="username" value="${esc(w.nick)}" list="w-nicks">
        <datalist id="w-nicks">${S.players.map(p => `<option value="${esc(p.nickname)}">`).join('')}</datalist>
        <label class="f" for="w-code">Zugangscode</label><input id="w-code" type="password" autocomplete="current-password" value="${esc(w.code)}">`;
    } else if (w.step === 2) {
      h = stepHead(2, 'Wer hat gespielt?') + `<p class="lead">Du bist <b class="ok">${esc(nick(w.me))}</b>.</p>
        <label class="f" for="w-opp">Gegner</label><select id="w-opp"><option value="">– Gegner wählen –</option>${S.players.filter(p => p.id !== w.me).map(p => `<option value="${p.id}"${w.opp === p.id ? ' selected' : ''}>${esc(p.nickname)}</option>`).join('')}</select>
        <label class="f">Spielart ${iBtn('mode')}</label>
        <div class="factions">${[['standard', 'Standard', 'Kill Team'], ['narrativ', 'Narrativ', 'Mission']].map(([k, a, b]) => `<button type="button" class="fbtn" data-mode="${k}" aria-pressed="${w.mode === k}"><b>${a}</b>${b}</button>`).join('')}</div>
        ${w.mode === 'narrativ' ? `<div class="check"><input type="checkbox" id="w-narr_vp"${w.narr_vp ? ' checked' : ''}><label for="w-narr_vp">Die Mission vergibt eigene Siegpunkte</label>${iBtn('narrVp')}</div>
        <p class="muted">${w.narr_vp ? 'Normales System: Punkte eintragen, daraus werden Kampagnenpunkte und Ruhm.' : 'Pauschale: Jeder Spieler bekommt 1 Ruhm und 1 Kampagnenpunkt.'}</p>` : ''}
        ${['terrain', 'nemesis'].map(k => `<div class="check"><input type="checkbox" id="w-${k}"${w[k] ? ' checked' : ''}><label for="w-${k}">${{ terrain: 'Geländebedingung des Feldes gespielt', nemesis: 'Nemesis-Spiel' }[k]} <span class="muted">(+1 Ruhm)</span></label>${iBtn(k)}</div>`).join('')}`;
    } else if (w.step === 3) {
      h = stepHead(3, 'Datum & Lager') + `<label class="f" for="w-date">Datum des Spiels</label><input id="w-date" type="date" value="${esc(w.date)}" max="${today()}">
        <label class="f" for="w-fa">Dein Lager (${esc(nick(w.me))})</label>
        <select id="w-fa" class="${w.fa ? 'f-' + w.fa : ''}"><option value="">– Lager wählen –</option>${FKEYS.map(f => `<option value="${f}"${w.fa === f ? ' selected' : ''}>${esc(fShort(f))} – ${esc(fName(f))}</option>`).join('')}</select>
        ${(() => {
          const rest = FKEYS.filter(k => k !== w.fa);
          if (!w.fa) return '<p class="muted mt">Es treten immer zwei verschiedene Lager an.</p>';
          if (rest.length === 1) return `<p class="muted mt">${esc(nick(w.opp))} spielt damit automatisch <b class="f-${fb(w)}">${esc(fShort(fb(w)))}</b>.</p>`;
          return `<label class="f" for="w-fb">Lager von ${esc(nick(w.opp))}</label>
            <select id="w-fb" class="${fb(w) ? 'f-' + fb(w) : ''}"><option value="">– Lager wählen –</option>${rest.map(f => `<option value="${f}"${fb(w) === f ? ' selected' : ''}>${esc(fShort(f))} – ${esc(fName(f))}</option>`).join('')}</select>`;
        })()}`;
    } else if (w.step === 4) {
      h = stepHead(4, 'Spieldaten') + `<div class="row2"><div><label class="f" for="w-ta">Dein Kill Team</label><input id="w-ta" value="${esc(w.team_a)}" maxlength="80"></div>
        <div><label class="f" for="w-tb">Kill Team ${esc(nick(w.opp))}</label><input id="w-tb" value="${esc(w.team_b)}" maxlength="80"></div></div>
        <label class="f" for="w-map">Map / Kartenfeld, auf dem gespielt wurde</label><input id="w-map" value="${esc(w.map)}" maxlength="80" placeholder="z. B. F4 oder Killzone-Name">
        <label class="f" for="w-crit">${w.mode === 'narrativ' ? 'Mission (Name und Quelle, z. B. White Dwarf 512)' : 'Crit Op'}</label><input id="w-crit" value="${esc(w.crit_op)}" maxlength="80">`;
    } else if (w.step === 5 && flatNarr(w)) {
      const c = calc(w);
      h = stepHead(5, 'Punkte') + `<div class="panel"><p><b>Narrative Mission ohne eigene Siegpunkte.</b></p><p>Jeder Spieler bekommt pauschal <b>1 Kampagnenpunkt</b> und <b>${c.rpa} Ruhm</b>${c.bonus ? ' (1 Ruhm Pauschale + ' + c.bonus + ' Bonus)' : ''}. Hier gibt es nichts einzutragen.</p></div>`;
    } else if (w.step === 5) {
      const cols = [['tac', 'Tac/Tech Op'], ['kill', 'Kill Op'], ['primary', 'Primary'], ['crit', 'Crit Op']];
      h = stepHead(5, 'Punkte') + `<div class="tablewrap"><table class="ptable"><thead><tr><th></th><th class="num">${esc(nick(w.me))}</th><th class="num">${esc(nick(w.opp))}</th></tr></thead><tbody>
        ${cols.map(([k, l]) => `<tr><td>${l}</td><td><input type="number" inputmode="numeric" min="0" max="30" id="w-a_${k}" value="${w['a_' + k]}" aria-label="${l} ${esc(nick(w.me))}"></td><td><input type="number" inputmode="numeric" min="0" max="30" id="w-b_${k}" value="${w['b_' + k]}" aria-label="${l} ${esc(nick(w.opp))}"></td></tr>`).join('')}
        </tbody></table></div><p class="muted">Der Sieger wird automatisch ermittelt.</p>`;
    } else if (w.step === 6) {
      const c = calc(w);
      h = stepHead(6, 'Zwischenergebnis') + `<div class="panel"><div class="result-big">${c.flat ? 'Narrative Mission' : c.vpa + ' : ' + c.vpb}</div>
        <p>${c.flat ? 'Pauschale für beide Spieler' : c.win ? `Sieger: <b class="f-${c.win === 'a' ? w.fa : fb(w)}">${esc(nick(c.win === 'a' ? w.me : w.opp))}</b>` : 'Unentschieden'}</p>
        <table><thead><tr><th></th><th class="num">${esc(nick(w.me))}</th><th class="num">${esc(nick(w.opp))}</th></tr></thead><tbody>
        <tr><td>Kampagnenpunkte ${iBtn('kp')}</td><td class="num">${c.kpa}</td><td class="num">${c.kpb}</td></tr>
        <tr><td>Ruhm ${iBtn('rp')}</td><td class="num">${c.rpa}</td><td class="num">${c.rpb}</td></tr></tbody></table></div>`;
    } else if (w.step === 7 || w.step === 8) {
      const side = w.step === 7 ? 'a' : 'b', c = calc(w), total = side === 'a' ? c.kpa : c.kpb;
      const used = w.alloc[side].reduce((s, x) => s + x.kp, 0), left = total - used;
      const pid = side === 'a' ? w.me : w.opp, fac = side === 'a' ? w.fa : fb(w);
      const open = M.KEYS.map(k => S.fields[k]).filter(f => f && f.visibility !== 'gesperrt').sort((a, b) => a.label.localeCompare(b.label, 'de', { numeric: true }));
      h = stepHead(w.step, `Kartenfelder: ${nick(pid)}`) + `<p class="lead"><b class="f-${fac}">${esc(nick(pid))}</b> verteilt <b>${total} KP</b>. ${iBtn('field')}</p>
        ${total === 0 ? '<div class="panel"><p>Keine Kampagnenpunkte zu verteilen. Weiter.</p></div>' : `
        <div class="panel"><div class="result-big">${left} KP übrig</div>
        <div class="alloc"><div><label class="f" for="w-field">Feld</label><select id="w-field">${open.map(f => `<option value="${f.id}">${f.label} · ${f.visibility === 'offen' ? esc(f.name) : 'verdeckt'}</option>`).join('')}</select></div>
        <div style="flex:0 1 110px"><label class="f" for="w-kp">KP</label><select id="w-kp">${[1, 2, 3, 4].filter(n => n <= left).map(n => `<option>${n}</option>`).join('')}</select></div>
        <div style="flex:0 1 auto"><button type="button" class="btn" id="w-add"${left <= 0 ? ' disabled' : ''}>Setzen</button></div></div>
        <ul class="alloc-list">${w.alloc[side].map((x, i) => `<li><span><b>${M.label(x.field)}</b> ${S.fields[x.field] && S.fields[x.field].name ? esc(S.fields[x.field].name) : ''} · ${x.kp} KP</span><button type="button" class="btn small danger" data-del="${i}" aria-label="Entfernen">x</button></li>`).join('')}</ul></div>`}
        <details class="faq mt"><summary>Karte ansehen</summary><div style="padding:0 12px 12px">${mapBlock(false)}</div></details>`;
    } else if (w.step === 9) {
      const c = calc(w);
      h = stepHead(9, 'Einsatz senden') + `<div class="panel"><p><b class="f-${w.fa}">${esc(nick(w.me))}</b> vs <b class="f-${fb(w)}">${esc(nick(w.opp))}</b> · ${fmtDate(w.date)}</p>
        <div class="result-big">${c.flat ? 'Narrative Mission' : c.vpa + ' : ' + c.vpb}</div><p>KP ${c.kpa} / ${c.kpb} · Ruhm ${c.rpa} / ${c.rpb}</p>
        <p class="muted">Felder: ${['a', 'b'].map(s => w.alloc[s].map(x => M.label(x.field) + '+' + x.kp).join(', ') || '–').join(' | ')}</p></div>`;
    } else if (w.step === 10) {
      const r = w.result, fields = [...new Set([...w.alloc.a, ...w.alloc.b].map(x => x.field))];
      h = `<h1 class="title">Übermittelt</h1><div class="panel"><p class="result-big">Hervorragend! Ihr Einsatz wurde eingetragen.</p>
        <p>Save, over and out. ${esc(nick(W.opp))} sieht das Ergebnis ab sofort unter „Ergebnisse“.</p>
        <p>Veränderte Felder: <b>${fields.map(f => M.label(f)).join(', ') || 'keine'}</b></p>
        <div class="cta-row"><a class="btn primary" href="#/karte">Zur Karte</a><button class="btn" id="w-again">Noch ein Spiel</button></div></div>`;
    }
    const nav = w.step <= 9 ? `<p class="err" id="w-err">${esc(w.error)}</p><div class="nav-row">${w.step > 1 ? '<button class="btn" id="w-back">Zurück</button>' : '<span></span>'}<button class="btn primary" id="w-next">${w.step === 9 ? 'Absenden' : w.step === 1 ? 'Anmelden' : 'Weiter'}</button></div>` : '';
    app.innerHTML = `<div class="wizard">${w.step <= 9 ? '<h1 class="title">Spiel eintragen</h1>' : ''}${h}${nav}</div>`;
    w.error = '';
    bindWizard();
  }
  function readWizard() {
    const w = W, v = id => { const el = $('#' + id); return el ? el.value : undefined; };
    if (w.step === 1) { w.nick = v('w-nick') || ''; w.code = v('w-code') || ''; }
    if (w.step === 2) { w.opp = v('w-opp') || ''; ['terrain', 'nemesis'].forEach(k => w[k] = $('#w-' + k).checked); const nv = $('#w-narr_vp'); if (nv) w.narr_vp = nv.checked; }
    if (w.step === 3) { w.date = v('w-date') || today(); w.fa = v('w-fa') || ''; w.fb_sel = v('w-fb') || w.fb_sel; }
    if (w.step === 4) { w.team_a = v('w-ta'); w.team_b = v('w-tb'); w.map = v('w-map'); w.crit_op = v('w-crit'); }
    if (w.step === 5 && !flatNarr(w)) ['a', 'b'].forEach(s => ['tac', 'kill', 'primary', 'crit'].forEach(k => { const n = parseInt(v(`w-${s}_${k}`), 10); w[s + '_' + k] = isNaN(n) ? 0 : Math.max(0, Math.min(30, n)); }));
  }
  async function nextStep() {
    const w = W; readWizard();
    const fail = m => { w.error = m; const e = $('#w-err'); if (e) e.textContent = m; };
    if (w.step === 1) {
      if (!w.nick.trim() || !w.code) return fail('Bitte Nickname und Zugangscode eingeben.');
      $('#w-next').disabled = true;
      const r = await sb.rpc('verify_player', { p_nick: w.nick, p_code: w.code });
      if (r.error) { $('#w-next').disabled = false; return fail(errText(r.error)); }
      w.me = r.data;
    }
    if (w.step === 2 && !w.opp) return fail('Bitte einen Gegner wählen.');
    if (w.step === 3) {
      if (!w.fa) return fail('Bitte dein Lager wählen.');
      if (!fb(w)) return fail('Bitte das Lager deines Gegners wählen.');
      if (w.date > today()) return fail('Das Datum liegt in der Zukunft.');
      const dup = S.games.find(g => Date.now() - new Date(g.created_at).getTime() < 48 * 3600e3 &&
        ((g.player_a === w.me && g.player_b === w.opp && g.faction_a === w.fa) || (g.player_a === w.opp && g.player_b === w.me && g.faction_a === fb(w))));
      if (dup) return fail('Bereits gemeldet: dieselben Spieler mit denselben Lagern innerhalb von 48 Stunden. Revanche mit getauschten Lagern ist erlaubt.');
    }
    if (w.step === 6) { const c = calc(w); if (w.alloc.a.reduce((s, x) => s + x.kp, 0) > c.kpa) w.alloc.a = []; if (w.alloc.b.reduce((s, x) => s + x.kp, 0) > c.kpb) w.alloc.b = []; }
    if (w.step === 7 || w.step === 8) {
      const side = w.step === 7 ? 'a' : 'b', c = calc(w), total = side === 'a' ? c.kpa : c.kpb;
      const used = w.alloc[side].reduce((s, x) => s + x.kp, 0);
      if (used !== total) return fail(`Noch ${total - used} KP verteilen.`);
    }
    if (w.step === 9) {
      $('#w-next').disabled = true;
      const merge = list => { const m = {}; list.forEach(x => m[x.field] = (m[x.field] || 0) + x.kp); const out = []; Object.entries(m).forEach(([f, k]) => { while (k > 0) { const n = Math.min(4, k); out.push({ field: f, kp: n }); k -= n; } }); return out; };
      const placements = [...merge(w.alloc.a).map(x => ({ side: 'a', ...x })), ...merge(w.alloc.b).map(x => ({ side: 'b', ...x }))];
      const g = { mode: w.mode, narr_vp: w.narr_vp, opponent_id: w.opp, faction_a: w.fa, faction_b: fb(w), played_on: w.date, team_a: w.team_a, team_b: w.team_b, map: w.map, crit_op: w.crit_op,
        terrain: w.terrain, weather: false, nemesis: w.nemesis, ...(flatNarr(w) ? {} : { a_tac: w.a_tac, a_kill: w.a_kill, a_primary: w.a_primary, a_crit: w.a_crit,
        b_tac: w.b_tac, b_kill: w.b_kill, b_primary: w.b_primary, b_crit: w.b_crit }), placements };
      const r = await sb.rpc('submit_game', { p_nick: w.nick, p_code: w.code, g });
      if (r.error) { $('#w-next').disabled = false; return fail(errText(r.error)); }
      w.result = r.data; w.code = '';
      await loadAll();
    }
    w.step++; viewWizard();
  }
  function bindWizard() {
    const w = W;
    $$('.info-i', app).forEach(b => b.addEventListener('click', () => {
      const nx = b.parentElement.nextElementSibling;
      if (nx && nx.classList.contains('infobox')) { nx.remove(); return; }
      const d = document.createElement('div'); d.className = 'infobox'; d.textContent = T.info[b.dataset.info];
      b.parentElement.insertAdjacentElement('afterend', d);
    }));
    const next = $('#w-next'); if (next) next.addEventListener('click', nextStep);
    const back = $('#w-back'); if (back) back.addEventListener('click', () => { readWizard(); w.step--; viewWizard(); });
    $$('[data-mode]', app).forEach(b => b.addEventListener('click', () => { readWizard(); w.mode = b.dataset.mode; viewWizard(); }));
    { const nv = $('#w-narr_vp', app); if (nv) nv.addEventListener('change', () => { readWizard(); viewWizard(); }); }
    ['#w-fa', '#w-fb'].forEach(id => { const el = $(id, app); if (el) el.addEventListener('change', () => { readWizard(); viewWizard(); }); });
    const add = $('#w-add'); if (add) add.addEventListener('click', () => { const side = w.step === 7 ? 'a' : 'b'; w.alloc[side].push({ field: $('#w-field').value, kp: parseInt($('#w-kp').value, 10) }); viewWizard(); });
    $$('[data-del]', app).forEach(b => b.addEventListener('click', () => { const side = w.step === 7 ? 'a' : 'b'; w.alloc[side].splice(+b.dataset.del, 1); viewWizard(); }));
    const again = $('#w-again'); if (again) again.addEventListener('click', () => { const keep = { nick: w.nick }; W = newWizard(); W.nick = keep.nick; viewWizard(); });
    if (w.step === 1) { const i = $('#w-code'); if (i) i.addEventListener('keydown', e => { if (e.key === 'Enter') nextStep(); }); }
    if ((w.step === 7 || w.step === 8) && $('.map-canvas', app)) {
      mapSel = null;
      mountMap(app, { info: $('.fieldinfo', app), gm: false, onPick: k => { const sel = $('#w-field'); if (k && sel && [...sel.options].some(o => o.value === k)) sel.value = k; } });
    }
  }

  // ---------- Spielleitung ----------
  async function refreshSession() {
    const { data } = await sb.auth.getSession();
    S.session = data.session;
    if (S.session) { const r = await sb.rpc('claim_admin'); S.isAdmin = !r.error && r.data === true; } else S.isAdmin = false;
    await loadAdmin();
  }
  function viewGM() {
    if (!S.session) {
      app.innerHTML = `<h1 class="title">Spielleitung</h1><div class="panel wizard"><p>Anmeldung nur für die Spielleitung.</p>
        <label class="f" for="g-mail">E-Mail</label><input id="g-mail" type="email" autocomplete="email">
        <label class="f" for="g-pw">Passwort</label><input id="g-pw" type="password" autocomplete="current-password">
        <p class="err" id="g-err"></p>
        <div class="cta-row"><button class="btn primary" id="g-login">Anmelden</button><button class="btn" id="g-reg">Erstes Konto anlegen</button></div>
        <p class="muted">„Erstes Konto anlegen“ ist nur einmal nötig. Das erste Konto, das sich hier anmeldet, wird Spielleitung – alle späteren nicht.</p></div>`;
      const go = async reg => {
        const email = $('#g-mail').value.trim(), password = $('#g-pw').value;
        if (!email || password.length < 8) { $('#g-err').textContent = 'E-Mail und Passwort (mind. 8 Zeichen) eingeben.'; return; }
        const r = reg ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.href.split('#')[0] + '#/spielleiter' } }) : await sb.auth.signInWithPassword({ email, password });
        if (r.error) { $('#g-err').textContent = errText(r.error); return; }
        if (reg && !r.data.session) { $('#g-err').innerHTML = '<span class="ok">Konto angelegt. Bitte die Bestätigungs-Mail öffnen und danach hier anmelden.</span>'; return; }
        await refreshSession(); viewGM();
      };
      $('#g-login').addEventListener('click', () => go(false));
      $('#g-reg').addEventListener('click', () => go(true));
      return;
    }
    if (!S.isAdmin) {
      app.innerHTML = `<h1 class="title">Spielleitung</h1><div class="panel"><p>Angemeldet als ${esc(S.session.user.email)}, aber ohne Spielleiter-Rechte.</p><button class="btn" id="g-out">Abmelden</button></div>`;
      $('#g-out').addEventListener('click', async () => { await sb.auth.signOut(); await refreshSession(); viewGM(); });
      return;
    }
    const AF = S.adminFields || [];
    app.innerHTML = `<h1 class="title">Spielleitung</h1>
      <div class="panel gm-bar"><h3>Angemeldet: ${esc(S.session.user.email)}</h3><div class="cta-row"><button class="btn small" id="g-out">Abmelden</button></div></div>
      <h2>Karte (Spielleiter-Ansicht)</h2><p class="lead">Alle Inhalte sichtbar. Symbol lila = verdeckt, orange = gesperrt.</p>
      ${mapBlock(false)}
      <h2>Anmeldungen</h2>
      ${S.signups === null ? '<div class="panel"><p class="muted">Die Tabelle für Anmeldungen fehlt noch: <b>supabase/update-2026-12-21-anmeldung.sql</b> einmal im Supabase-SQL-Editor ausführen.</p></div>'
        : `<div class="tablewrap"><table><thead><tr><th>Nickname</th><th>Vorname / E-Mail</th><th>Fraktion / Nachricht</th><th>Eingang</th><th></th></tr></thead><tbody>
        ${(S.signups || []).map(x => `<tr${x.done ? ' class="muted"' : ''}><td>${x.avatar_url ? `<img class="su-av" src="${esc(x.avatar_url)}" alt="">` : ''}<b>${esc(x.nickname)}</b></td><td>${esc(x.vorname)}<br><a href="mailto:${esc(x.email)}">${esc(x.email)}</a></td><td>${x.faction && T.factions[x.faction] ? esc(fShort(x.faction)) : 'unentschieden'}${x.notiz ? `<br><span class="muted">${esc(x.notiz)}</span>` : ''}</td><td>${fmtDate(x.created_at)}</td>
          <td>${x.done ? 'erledigt' : `<button class="btn small" data-sutake="${esc(x.nickname)}" data-suav="${esc(x.avatar_url || '')}" data-suid="${x.id}">Anlegen</button>`} <button class="btn small danger" data-sudel="${x.id}">Löschen</button></td></tr>`).join('') || '<tr><td colspan="5" class="muted">Noch keine Anmeldungen. Link zum Formular: #/anmeldung</td></tr>'}
      </tbody></table></div>`}
      <h2>Spieler</h2>
      <div class="panel"><div class="row2"><div><label class="f" for="p-nick">Nickname</label><input id="p-nick" maxlength="40"></div><div><label class="f" for="p-code">Zugangscode</label><input id="p-code" maxlength="40" placeholder="mind. 4 Zeichen"></div></div>
        <label class="f" for="p-av">Avatar-Bild (Link, optional)</label><input id="p-av" placeholder="https://…">
        <p class="err" id="p-err"></p><button class="btn primary" id="p-save">Spieler speichern</button>
        <p class="muted">Gleicher Nickname nochmal = Zugangscode bzw. Avatar ändern.</p></div>
      <div class="tablewrap mt"><table><thead><tr><th>Nickname</th><th>Seit</th><th></th></tr></thead><tbody>
        ${S.players.map(p => `<tr><td>${esc(p.nickname)}</td><td>${fmtDate(p.created_at)}</td><td><button class="btn small danger" data-delp="${p.id}">Löschen</button></td></tr>`).join('') || '<tr><td colspan="3" class="muted">Noch keine Spieler.</td></tr>'}
      </tbody></table></div>
      <h2>Felder freischalten</h2><p class="lead">offen = alle sehen alles · verdeckt = Inhalt versteckt, Feld bespielbar · gesperrt = versteckt und keine KP möglich.</p>
      <div class="tablewrap"><table><thead><tr><th>Feld</th><th>Name</th><th>Phase</th><th>Status</th></tr></thead><tbody>
        ${AF.map(f => `<tr><td><b>${f.label}</b></td><td>${esc(f.name)}<br><span class="muted">${esc(f.condition)}</span></td><td class="num">${f.phase}</td>
          <td><select data-vis="${f.id}" aria-label="Status ${f.label}">${['offen', 'verdeckt', 'gesperrt'].map(v => `<option${f.visibility === v ? ' selected' : ''}>${v}</option>`).join('')}</select></td></tr>`).join('')}
      </tbody></table></div>
      <h2>Gemeldete Spiele</h2>
      <div class="tablewrap"><table><thead><tr><th>Datum</th><th>Spiel</th><th class="num">SP</th><th></th></tr></thead><tbody>
        ${S.games.map(g => `<tr><td>${fmtDate(g.played_on)}</td><td>${esc(nick(g.player_a))} vs ${esc(nick(g.player_b))}</td><td class="num">${g.vp_a}:${g.vp_b}</td><td><button class="btn small danger" data-delg="${g.id}">Löschen</button></td></tr>`).join('') || '<tr><td colspan="4" class="muted">Noch keine Spiele.</td></tr>'}
      </tbody></table></div>`;
    mapSel = null;
    mountMap(app, { info: $('.fieldinfo', app), gm: true });
    $('#g-out').addEventListener('click', async () => { await sb.auth.signOut(); await refreshSession(); viewGM(); });
    $('#p-save').addEventListener('click', async () => {
      const n = $('#p-nick').value.trim(), c = $('#p-code').value.trim(), a = $('#p-av').value.trim();
      if (a && !/^https:\/\//.test(a)) { $('#p-err').textContent = 'Avatar-Link muss mit https:// beginnen.'; return; }
      const r = await sb.rpc('admin_save_player', { p_nick: n, p_code: c || null, p_avatar: a || null });
      if (r.error) { $('#p-err').textContent = errText(r.error); return; }
      toast('Spieler gespeichert'); await loadAll(); viewGM();
    });
    $$('[data-sutake]', app).forEach(b => b.addEventListener('click', async () => {
      $('#p-nick').value = b.dataset.sutake; $('#p-av').value = b.dataset.suav || ''; $('#p-code').focus();
      await sb.from('signups').update({ done: true }).eq('id', b.dataset.suid);
      toast('Nickname übernommen – jetzt Zugangscode vergeben und speichern');
    }));
    $$('[data-sudel]', app).forEach(b => b.addEventListener('click', async () => {
      if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Wirklich?'; return; }
      const r = await sb.from('signups').delete().eq('id', b.dataset.sudel);
      if (r.error) return toast(errText(r.error)); await loadAdmin(); viewGM();
    }));
    $$('[data-delp]', app).forEach(b => b.addEventListener('click', async () => {
      if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Wirklich? Auch seine Spiele!'; return; }
      const r = await sb.from('players').delete().eq('id', b.dataset.delp);
      if (r.error) return toast(errText(r.error)); await loadAll(); viewGM();
    }));
    $$('[data-delg]', app).forEach(b => b.addEventListener('click', async () => {
      if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Wirklich löschen?'; return; }
      const r = await sb.from('games').delete().eq('id', b.dataset.delg);
      if (r.error) return toast(errText(r.error)); await loadAll(); viewGM();
    }));
    $$('[data-vis]', app).forEach(s => s.addEventListener('change', async () => {
      const r = await sb.from('fields').update({ visibility: s.value }).eq('id', s.dataset.vis);
      if (r.error) return toast(errText(r.error));
      toast(M.label(s.dataset.vis) + ': ' + s.value); await loadAll(); await loadAdmin(); viewGM();
    }));
  }

  // ---------- Start ----------
  window.addEventListener('hashchange', route);
  sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') { S.session = null; S.isAdmin = false; } });
  (async () => {
    renderNav('karte');
    await loadAll();
    await refreshSession();
    route();
  })();
})();
