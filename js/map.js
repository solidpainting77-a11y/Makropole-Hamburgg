// Terminal-Karte von Hamburgg (Auspex-Karte vom 12.12.2026): 48 lose Hexfelder auf grünem Gelände.
// Feld-ID = Rasterfeld (z. B. D4). Lage und Symbol jedes Feldes stehen hier, alle Inhalte in Supabase.
window.MakroMap = (function () {
  const W = 1000, H = 740;           // Koordinatensystem der Karte (viewBox)
  const HW = 80, HH = 92;            // Größe eines Hexfeldes
  const NEUTRAL = '#4dff6a', HEART = '#ffd75e', SEL = '#e8ffe0', LOCKED = '#2bd14a';
  const GM_VERDECKT = '#c59bff', GM_GESPERRT = '#ffc24a';
  const FACTION = {};
  Object.entries((window.MAKRO_CONTENT || {}).factions || {}).forEach(([k, f]) => { FACTION[k] = f.color || '#c9a45c'; });

  // Die 48 Felder: Spalte A–I (West → Ost), Reihe 1–7 (Nord → Süd)
  const KEYS = ['B1','D1','F1','G1','H1','A2','B2','C2','D2','E2','F2','I2','B3','C3','E3','F3','G3','H3','I3',
    'B4','C4','D4','E4','G4','H4','I4','A5','C5','D5','E5','F5','G5','I5','A6','C6','D6','E6','F6','G6','H6','I6',
    'A7','B7','C7','D7','E7','F7','H7'];
  const POS = {};
  KEYS.forEach(k => {
    const c = 'ABCDEFGHI'.indexOf(k[0]), r = Number(k.slice(1)) - 1;
    const x = 19 + c * 104 + (r % 2 ? 52 : 0) + ((c * 7 + r * 13) % 17) - 8;   // lose Anordnung: leicht versetzt
    const y = 30 + r * 91 + ((c * 11 + r * 5) % 15) - 7;
    POS[k] = [x, y];
  });
  const COLS = 'ABCDEFGHI'.split('').map((L, i) => ({ L, x: 19 + i * 104 + 26 + HW / 2 }));
  const ROWS = [1, 2, 3, 4, 5, 6, 7].map(n => ({ n, y: 30 + (n - 1) * 91 + HH / 2 }));

  // Symbole (Linienzeichnungen, 24×24). Schlüssel = Spalte "sprite" in der Datenbank.
  const ICONS = {
    car: '<path d="M2 15v-3l2-4h9l4 4h5v3H2z M10 8l-1 4"/><circle cx="7" cy="16" r="2"/><circle cx="17" cy="16" r="2"/>',
    plane: '<path d="M12 2v20 M3 13l9-4 9 4 M8 21l4-2 4 2"/>',
    junk: '<circle cx="8" cy="17" r="4"/><circle cx="8" cy="17" r="1.5"/><path d="M13 21l3-9 5 2-2 7z M14 9l4-6"/>',
    church: '<path d="M12 2v5 M10 4h4 M6 22V11l6-4 6 4v11z M10 22v-5h4v5"/>',
    militia: '<path d="M5 21L19 3 M19 21L5 3 M3 19l2 2 M21 19l-2 2 M16 3h4v4 M8 3H4v4"/>',
    base: '<path d="M3 21V12h18v9 M3 15h18 M3 18h18 M12 12V3l6 2-6 2"/>',
    dish: '<path d="M4 14a8 8 0 0 0 10 4L6 10a8 8 0 0 0-2 4z M10 14l5-5 M15 9l2-2 M9 21h6 M12 18v3"/>',
    cave: '<path d="M2 20c2-8 5-14 10-14s8 6 10 14z M8 20c0-4 2-7 4-7s4 3 4 7"/>',
    cinema: '<path d="M3 4h18v10H3z M7 14v7 M17 14v7 M2 21h20"/>',
    hospital: '<path d="M4 4h16v16H4z M12 8v8 M8 12h8"/>',
    grave: '<path d="M7 21V9a5 5 0 0 1 10 0v12z M12 10v6 M10 12h4 M4 21h16"/>',
    vault: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2 M12 20v2 M2 12h2 M20 12h2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4"/>',
    rad: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1.5"/><path d="M12 10.5L9 5.5a7.5 7.5 0 0 1 6 0z M13.3 12.8h5.8a7.5 7.5 0 0 1-3 5.2z M10.7 12.8l-2.8 5.2a7.5 7.5 0 0 1-3-5.2z"/>',
    stadium: '<ellipse cx="12" cy="13" rx="10" ry="6"/><ellipse cx="12" cy="13" rx="5" ry="2.5"/><path d="M4 7V3 M20 7V3 M3 3h2 M19 3h2"/>',
    observatory: '<path d="M4 21v-8a8 8 0 0 1 16 0v8z M2 21h20 M11 6l5-4 2 3-5 3"/>',
    capitol: '<path d="M3 21h18 M5 21v-8 M9 21v-8 M15 21v-8 M19 21v-8 M3 13h18 M7 13a5 5 0 0 1 10 0 M12 8V3"/>',
    robot: '<path d="M6 8h12v11H6z M12 8V4 M10 4h4 M3 12v4 M21 12v4 M9 16h6"/><circle cx="9.5" cy="12" r="1.2"/><circle cx="14.5" cy="12" r="1.2"/>',
    police: '<path d="M12 2l2.5 3.5 4.3-.5-.6 4.3L21 12l-2.8 2.7.6 4.3-4.3-.5L12 22l-2.5-3.5-4.3.5.6-4.3L3 12l2.8-2.7L5.2 5l4.3.5z"/><circle cx="12" cy="12" r="3"/>',
    skull: '<path d="M5 11a7 7 0 0 1 14 0v4l-2 1v4H7v-4l-2-1z M11 17h2 M10 20v-2 M14 20v-2"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/>',
    heart: '<circle cx="12" cy="12" r="10"/><path d="M12 5l2 4.5 5 .5-3.7 3.3 1 4.9L12 15.6 7.7 18.2l1-4.9L5 10l5-.5z"/>',
    monument: '<circle cx="12" cy="4.5" r="2"/><path d="M12 6.5v7 M9 10l3-2 3 2 M10 17l2-3.5 2 3.5 M7 17h10v4H7z"/>',
    club: '<path d="M8 21V3l9 4-9 4 M3 21h14"/><ellipse cx="10" cy="21" rx="7" ry="1"/>',
    city: '<path d="M2 21h20 M4 21v-8h4v8 M8 21V7h5v14 M13 21V11h4v10 M17 21v-6h3v6"/>',
    rock: '<path d="M2 20l5-9 3 3 4-8 8 14z"/>',
    lighthouse: '<path d="M9 21l1-13h4l1 13z M10 8V5h4v3 M12 2v3 M5 3l3 2 M19 3l-3 2 M7 21h10"/>',
    metro: '<path d="M3 21V11a9 9 0 0 1 18 0v10 M7 21v-9a5 5 0 0 1 10 0v9 M9 17h6"/>',
    tower: '<path d="M8 21V6l4-4 4 4v15z M5 21h14 M10 9h4 M10 13h4 M10 17h4"/>',
    rails: '<path d="M8 2L5 22 M16 2l3 20 M7 6h10 M6.5 11h11 M6 16h12 M5.5 20h13"/>',
    sewer: '<circle cx="12" cy="12" r="9"/><path d="M5 9h14 M3.5 12h17 M5 15h14"/>',
    warehouse: '<path d="M2 21V10l10-6 10 6v11z M6 21v-7h12v7 M6 17h12"/>',
    castle: '<path d="M4 21V8h3v2h2V8h2v2h2V8h2v2h2V8h3v13z M10 21v-5a2 2 0 0 1 4 0v5"/>',
    factory: '<path d="M2 21V10l5 3v-3l5 3v-3l5 3V4h4v17z M2 21h20"/>',
    highway: '<path d="M2 8h20 M2 12h20 M5 12v9 M12 12v9 M19 12v9 M5 16a3.5 3.5 0 0 1 7 0 M12 16a3.5 3.5 0 0 1 7 0"/>',
    wreck: '<path d="M3 15l16-5 2 4-15 5z M8 12.5l-1-5 6-2 1 5 M2 21c3-1 5 1 8 0s5-1 8 0 3 1 4 0"/>',
    stacks: '<path d="M3 21v-9l5-3v3l5-3v12 M15 21V5h2v16 M19 21V8h2v13 M2 21h20 M16 3c0-1 1-1 1-2 M20 6c0-1 1-1 1-2"/>',
    dome: '<path d="M3 21v-5a9 9 0 0 1 18 0v5z M2 21h20 M12 7V3 M8 16h8"/>',
    bunker: '<path d="M2 21v-6a10 8 0 0 1 20 0v6z M7 16h4 M13 16h4 M2 21h20"/>',
    ruin: '<path d="M3 21V11l6-5 3 3 2-3 2 4 5 2v9z M8 21v-5h4v5"/>',
    forest: '<path d="M7 3l-4 8h3l-3 6h8l-3-6h3z M7 17v4 M17 6l-4 7h3l-3 5h8l-3-5h3z M17 18v3"/>',
    farm: '<path d="M3 21V10l4-5h10l4 5v11z M3 10h18 M9 21v-6h6v6 M9 15l6 6 M15 15l-6 6"/>',
    airship: '<ellipse cx="12" cy="9" rx="10" ry="5"/><path d="M9 14v3h6v-3 M2 9h20 M20 6l2-2 M20 12l2 2"/>',
    radio: '<path d="M8 21l4-17 4 17 M9.5 15h5 M10.7 10h2.6 M5 7a9 9 0 0 1 2.5-4 M19 7a9 9 0 0 0-2.5-4"/>',
    fuel: '<path d="M4 21V4h9v17 M2 21h13 M6 7h5v4H6z M13 10h3l2 2v6a1.5 1.5 0 0 0 3 0V8l-3-3"/>',
    pier: '<path d="M2 8h20 M5 8v10 M12 8v10 M19 8v10 M2 20c3-1.5 5 1.5 8 0s5-1.5 8 0 3 1 4 0"/>',
    tent: '<path d="M2 20L12 4l10 16z M12 4v16 M9 20l3-6 3 6"/>',
    crest: '<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z M12 6v12 M8 10h8"/>',
    lock: '<path d="M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2"/>'
  };
  const HEX = '40,1.5 78.5,23.5 78.5,68.5 40,90.5 1.5,68.5 1.5,23.5';
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const label = id => id;
  const ctr = id => { const p = POS[id]; return p ? [p[0] + HW / 2, p[1] + HH / 2] : [0, 0]; };

  // Gelände, Feld-Ebene und Ränder als SVG. state: { fields: {id:{sprite,hq,heart,visibility,hidden,owner,name}}, sel, gm, dim }
  function render(svg, state) {
    const F = state.fields || {};
    zones(svg, F);
    let h = '', tags = '';
    KEYS.forEach(k => {
      const f = F[k]; if (!f) return;
      const [x, y] = POS[k];
      const locked = f.hidden && !state.gm;
      const sel = state.sel === k;
      let edge = NEUTRAL, ink = NEUTRAL, sw = 2.5, edgeOp = .6;
      if (f.owner && FACTION[f.owner]) { edge = FACTION[f.owner]; edgeOp = 1; }
      if (f.hq && FACTION[f.hq]) { edge = ink = FACTION[f.hq]; edgeOp = 1; }
      if (f.heart) { ink = HEART; if (!f.owner) { edge = HEART; edgeOp = 1; } }
      if (locked) { ink = LOCKED; }
      else if (state.gm && f.hidden) { ink = f.visibility === 'verdeckt' ? GM_VERDECKT : GM_GESPERRT; }
      if (sel) { edge = SEL; sw = 3.5; edgeOp = 1; }
      const icon = ICONS[locked ? 'lock' : f.sprite] || ICONS.lock;
      const name = locked ? (f.visibility === 'gesperrt' ? 'Gesperrt' : 'Verdeckt') : (f.name || '');
      const tag = sel || (!locked && (f.hq || f.heart));
      const dim = state.dim && state.dim(k);
      if (tag && name && !dim) {   // Namensschilder liegen in einer eigenen Ebene über allen Feldern
        const tw = Math.min(150, name.length * 6.2 + 10);
        tags += `<g data-id="${k}" transform="translate(${x + 40} ${y + 71})" aria-hidden="true"><rect x="${-tw / 2}" y="0" width="${tw}" height="15" fill="${sel ? SEL : ink}"/><text x="0" y="11" class="hx-tag">${esc(name)}</text></g>`;
      }
      h += `<g class="hx${sel ? ' sel' : ''}${locked ? ' locked' : ''}" data-id="${k}" transform="translate(${x} ${y})" opacity="${dim ? .28 : 1}" tabindex="0" role="button" aria-label="${esc(k + ' ' + name)}">
<polygon points="${HEX}" fill="${sel ? 'rgba(77,255,106,.22)' : 'rgba(3,16,6,.12)'}" stroke="${edge}" stroke-opacity="${edgeOp}" stroke-width="${sw}"/>
<svg x="24.5" y="${tag ? 11 : 17}" width="31" height="31" viewBox="0 0 24 24" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="hx-icon" style="color:${ink}">${icon}</svg>
<text x="40" y="${tag ? 61 : 66}" class="hx-id" fill="${ink}">${k}</text></g>`;
    });
    let layer = svg.querySelector('g.hexes');
    if (!layer) { layer = document.createElementNS('http://www.w3.org/2000/svg', 'g'); layer.setAttribute('class', 'hexes'); svg.appendChild(layer); }
    layer.innerHTML = h + `<g class="tags">${tags}</g>`;
  }
  // ---------- Einflussgebiete ----------
  // Hinter jedem Rasterplatz liegt ein unsichtbarer Bereich in voller Rastergröße (spitzes Hexagon,
  // lückenlos). Hält eine Fraktion ein Feld, färbt sich sein Bereich; benachbarte Bereiche derselben
  // Fraktion verschmelzen zu einem Gebiet mit gemeinsamer Außengrenze. Leere Rasterplätze und
  // gesperrte Felder färben sich mit, wenn mindestens 3 offene Nachbarfelder derselben Fraktion gehören.
  const ZR = 60.7, ZONE_FILL = .2, ZONE_GAP_MIN = 3;
  const GRID = [];
  for (let c = 0; c < 9; c++) for (let r = 0; r < 7; r++) {
    GRID.push({ id: 'ABCDEFGHI'[c] + (r + 1), x: 19 + c * 104 + (r % 2 ? 52 : 0) + HW / 2, y: 30 + r * 91 + HH / 2 });
  }
  GRID.forEach(p => {
    p.nb = [0, 1, 2, 3, 4, 5].map(k => {
      const a = (-60 + 60 * k) * Math.PI / 180, tx = p.x + 104 * Math.cos(a), ty = p.y + 104 * Math.sin(a);
      return GRID.find(o => Math.abs(o.x - tx) < 8 && Math.abs(o.y - ty) < 8) || null;
    });
  });
  const zpts = (p, rad) => [0, 1, 2, 3, 4, 5].map(k => { const a = (-90 + 60 * k) * Math.PI / 180; return [p.x + rad * Math.cos(a), p.y + rad * Math.sin(a)]; });
  const f1 = n => n.toFixed(1);
  function zones(svg, F) {
    const open = p => { const f = F[p.id]; return f && !f.hidden; };
    const own = new Map();
    GRID.forEach(p => {
      const f = F[p.id];
      if (f && !f.hidden) { own.set(p, f.owner && FACTION[f.owner] ? f.owner : null); return; }
      const n = {};
      p.nb.forEach(q => { if (q && open(q)) { const o = F[q.id].owner; if (o && FACTION[o]) n[o] = (n[o] || 0) + 1; } });
      const best = Object.entries(n).sort((a, b) => b[1] - a[1]);
      own.set(p, best[0] && best[0][1] >= ZONE_GAP_MIN && !(best[1] && best[1][1] === best[0][1]) ? best[0][0] : null);
    });
    let fill = '', edge = '';
    GRID.forEach(p => {
      const o = own.get(p); if (!o) return;
      const col = FACTION[o];
      fill += `<polygon points="${zpts(p, ZR + .6).map(v => f1(v[0]) + ',' + f1(v[1])).join(' ')}" fill="${col}" fill-opacity="${ZONE_FILL}"/>`;
      const v = zpts(p, ZR - 2.5);
      p.nb.forEach((q, k) => {
        if (q && own.get(q) === o) return;
        const a = v[k], b = v[(k + 1) % 6];
        edge += `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${col}"/>`;
      });
    });
    let layer = svg.querySelector('g.zones');
    if (!layer) {
      layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      layer.setAttribute('class', 'zones'); layer.setAttribute('aria-hidden', 'true');
      const hexes = svg.querySelector('g.hexes');
      hexes ? svg.insertBefore(layer, hexes) : svg.appendChild(layer);
    }
    layer.innerHTML = `<defs><filter id="zone-glow" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<g class="zone-fill">${fill}</g><g class="zone-edge" filter="url(#zone-glow)" stroke-width="3" stroke-linecap="round">${edge}</g>`;
  }

  function pick(svg, ev) { const g = ev.target.closest && ev.target.closest('[data-id]'); return g && svg.contains(g) ? g.dataset.id : null; }
  return { W, H, KEYS, COLS, ROWS, FACTION, ICONS, POS, render, pick, label, ctr };
})();
