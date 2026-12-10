// Pixel-Hexkarte von Hamburgg (aus der Kampagnenkarte vom 07.12.2026 übernommen)
window.MakroMap = (function () {
  const K = 2; // Auflösung: Karte doppelt so fein, Symbole bleiben klein
  const W = 190*K, H = 200*K, OX = 95*K, OY = 105*K, r = 20*K, S3 = Math.sqrt(3);
  const KEYS = ["0,0","-1,0","2,-2","-1,2","0,-1","1,-1","1,0","-1,1","0,1","1,-2","0,-2","-2,2","0,2","-2,0","2,0","-1,-1","2,-1","-2,1","1,1","1,-3","2,-3","3,-2","-1,-2","-2,-1","3,-1","-3,1","-3,2","2,1","1,2","-2,3","-1,3"];
  const FACTION = {};
  Object.entries((window.MAKRO_CONTENT || {}).factions || {}).forEach(([k, f]) => { FACTION[k] = f.color || '#c9a45c'; });
  const P = {K:'#d9cfb8',k:'#a89f8a',B:'#c9a45c',b:'#8a6d32',R:'#8a4b2a',r:'#b08a5a',d:'#4a423b',h:'#857a6b',W:'#e8b84a',G:'#8fd050',g:'#4f7a30',T:'#2f4a22',X:'#d0392f',L:'#8fc0d0',l:'#2f5a70',O:'#e0702a',Y:'#f0d060',y:'#e0b020',z:'#141210',Q:'#a82828',V:'#9a6cff',E:'#c8ffb0',p:'#8a4aa0'};
  const S = {
herz:["..B...B...B","..h...h...h",".hdh.hdh.hdh",".hdh.hdh.hdh",".hdhhhdhhhdh",".hdddKKKdddh",".hddKKKKKddh",".hddKdKdKddh",".hddKKKKKddh",".hdddKdKdddh",".hdWdddddWdh",".hdWdd.ddWdh","hhhhhhhhhhhhh"],
hq:["....b","....bFFFFF","....bFKFFF","....bFFFFF","....b","h.h.h.h.h.h.h","hhhhhhhhhhhhh","hddddKKKddddh","hdddKdKdKdddh","hddddKKKddddh","hdzdddKdddzdh","hdddddddddddh","hddddzzzddddh","hhhhhhhhhhhhh"],
admin:[".....hhh","....hYYYh","....hYdYh","....hYYYh","....hhhhh","...hhKKKhh","...hKkKkKh","...hKKKKKh","...hKkKkKh","...hKKKKKh","KKk.hKkKkKh.kKK","kKK.hKKKKKh.KKk","KKk.hhdddhh.kKK","ddddddddddddddd"],
burn:["....O....O","...OYO..OYO","...OYO..OYO","....O....O","...d.......d","..ddd.....ddd","..dhd..O..dhd","..ddd.OYO.ddd",".dddddOYOdddd",".dhdddOOOddhd",".ddd.....dddd",".dd..KKK..ddd",".dd.KdKdK.ddd","ddddKKKKKdddd","ddddddddddddd"],
saint:["......Y",".....YKY","......K","..kk.KKK.kk",".kkkkKKKkkkk","..kkKKKKKkk",".....KKK",".....KKK","....KKKKK","....KKKKK","W.W.hhhhh.W.W","h.h.hhhhh.h.h","hhhhhhhhhhhhh","ddddddddddddd"],
oss:[".....KKK","....KdKdK","....KKKKK",".....KdK","..KKK...KKK",".KdKdK.KdKdK",".KKKKK.KKKKK","..KdK...KdK","KKK..KKK..KKK","KdKdKdKdKdKdK","KKKKKKKKKKKKK",".KdK.KdK.KdK","ddddddddddddd"],
ship:["...........d","..........ddd","..........dWd","......d..ddddd",".....ddd.dWdWd","..BBBBBBBBBBBBBB",".BRRRRRRRRRRRRRR","BRRWRRWRRWRRWRRR",".BRRRRRRRRRRRRRR","..BBBBBBBBBBBBBB","..h....h....h","..h....h....h","hhhhhhhhhhhhhhhh"],
forge:["...hhhhh","..hOOOOOh","..hOYYYOh","...hOOOh..h","....hOh..hhh",".....O..hhdhh",".....Y...hhh",".....O....h","....OOO","hhhhhhhhhhhh","hddddddddddh","hdOOOOOOOOdh","hddddddddddh","hhhhhhhhhhhh"],
lander:["......hh",".....hKKh","....hKKKKh","..hhKKKKKKhh",".hKKKKLLKKKKh","hKKhKKKKKKhKKh","hKh.hKKKKh.hKh","hh...hhhh...hh","......OO",".....OYYO","......OO",".......O","","hhhhhhhhhhhhhh"],
depot:["..B.B.B",".BBBBBBB",".bBbBbBb",".BBBBBBB",".bBbBbBb....hh","gggggggggg.hKKh","gTgggggTgg.hKKh","gggKKKgggg.hhhh","ggKdKdKggg.hKKh","gggKKKgggg.hKKh","ggggggggggghhhh","ddddddddddddddd"],
gen:["..L.....L",".L.L...L.L","..L.....L",".hhh...hhh",".hBh...hBh",".hBh.L.hBh",".hBhLLLhBh",".hBhLGLhBh","hhhhhhhhhhh","hdddddddddh","hdyzyzyzydh","hdddddddddh","hhhhhhhhhhh"],
prom:["..O",".OYO","..O","..h","..h..hhhhh","..h.hOOOOOh",".hhhhOdOdOOh",".h.hhOOOOOh",".h..hhhhhh","hhhh.hhhhhhh","hOOh.hOOOOOh","hOOh.hOdOdOh","hOOh.hOOOOOh","hhhhhhhhhhhh"],
transit:[".....hhhhh","...hhKKKKKhh","..hKKdddddKKh",".hKdd.....ddKh",".hKd.......dKh",".hKd.hhhhh.dKh",".hKd.hLLLh.dKh",".hKd.hhhhh.dKh",".hKd.hYhYh.dKh",".hKd.hhhhh.dKh","hhhhhhhhhhhhhhh","BzBzBzBzBzBzBzB"],
port:["......hh",".....hKKh","....hKKKKh","...hhKLLKhh","..hKhKKKKhKh","..hh.hhhh.hh","......O","......Y","","X.hhhhhhhhhh.X","hhyzyzyzyzyzhh","hhhhhhhhhhhhhh"],
bridge:["K.............K","KK...........KK","hh...........hh","hhhhhhhhhhhhhhh","hdhhhhhKhhhhhdh","hh.hhhKdKhhh.hh","h...hhhKhhh...h","h....hhhhh....h","h.....hhh.....h","h.....h.h.....h","lllllllllllllll","lLllllLlllllLll"],
hatch:["....hhhhhhh","...hhdddddhh","..hhdKdddKdhh","..hddd.B.dddh","..hdd.BBB.ddh","..hddd.B.dddh","..hhdKdddKdhh","...hhdddddhh","....hhhhhhh",".yzyzyzyzyzyzy",".zyzyzyzyzyzyz","hhhhhhhhhhhhhhh"],
fighter:["......K",".....KKK","....KKLKK","....KKKKK","..KKKKKKKKK","KKKKKKKKKKKKK","KK..KKKKK..KK","....KKKKK","...KK.K.KK","...O..O..O","","hhhhhhhhhhhhh","hYhhYhhYhhYhh"],
eye:["..V...V...V","...V..V..V","....V.V.V",".VV.KKKKK.VV","...KKVVVKK","..KKVVEVVKK","...KKVVVKK","....KKKKK","",".....hhh","....hLLLh","...hhLLLhh","..hLLLLLLLh","hhhhhhhhhhhhh"],
vox:[".....X",".....h","...h.h.h","...hhhhh","....hhh","...KKKKK","...KdKdK","...KKKKK","....KdK","..hh.h.hh",".hBh.h.hBh",".hh..h..hh",".....h","....hhh","...ddddd"],
battery:["z.......z",".z.......z","..z.......z","...zz.....zz","...hhhh...hhhh","..hhhhhhhhhhhhh","..hdhhhhhhhhhdh","..hhhhhKhhhhhhh","..hhhhKdKhhhhhh","..hdhhhKhhhhhdh","..hhhhhhhhhhhhh","..hhhhhzzzhhhhh",".ddddddddddddddd"],
keep:["....B...B","...hdh.hdh","...hdh.hdh","...hhhhhhh",".h.hdhhhdh.h","hhhhhhhhhhhhh","hdhhhhhhhhhdh","hhhhhhKhhhhhh","hhhhhKdKhhhhh","hdhhhhzhhhhdh","hhhhhzzzhhhhh","llllbbbbblll"],
recl:["...hhhhhhh","..hlllllllh","..hlLlllLlh","..hllQQQllh","..hllQQQllh","..hlllKlllh","..hhhhKhhhh","......K","hhhh.....hhhh","h..hhhhhhh..h","h...hlllh...h","hhhhhhhhhhhhh"],
agri:["......LLL","....LLLLLLL","...LLgLLLgLL","..LLgggLgggLL","..LgggggggggL",".LggXgggXgggL",".LgggggggggggL","hhhhhhhhhhhhhhh","hdddddddddddddh","hhhhhhhhhhhhhhh"],
relic:["......G",".....GEG","....GEEEG","...GEEYEEG","....GEEEG",".....GEG","......G","..G.......G","...h.....h","....hhhhh","....hBBBh","...hhhhhhh","..hhhhhhhhh","ddddddddddddd"],
obs:["...........Y","..........z",".........hh","........hhh",".......hhh","....hhhhh","...hhhhhhh","..hhhhhhhhh","..hdddddddh","..hdWdddWdh","..hdddddddh","..hdWdddWdh","..hdddzdddh","hhhhhhhhhhhhh"],
den:["X...........X","h..d..d..d..h","hdddddddddddh","hdpdddXdddpdh","hdddddddddddh","hdWdd...ddWdh","hdddd...ddddh","hdddd...ddddh","hhhhhhhhhhhhh","",".KdK....KKK",".KKK....KdK"],
vat:["...hhhhhhh","..hBBBBBBBh","..hGGGdGGGh","..hGLdddGGh","..hGGGdGGLh","..hGGdddGGh","..hGdGdGdGh","..hLGGdGGGh","..hGGdGdGGh","..hGGdGdGLh","..hGGGGGGGh","..hBBBBBBBh","..hhhhhhhhh",".hhhhhhhhhhh"],
pit:["O.............O","Y.............Y","h...hhhhhhh...h","h..hdddddddh..h","..hddrrrrrddh","..hdrKKKKKrdh","..hdrKdKdKrdh","..hdrrKKKrrdh","..hddrrrrrddh","...hdddddddh","....hhhhhhh"],
xen:["p...........p",".p..ppppp..p","..ppppppppp","..ppEpppEpp",".ppppppppppp",".pppKpKpKppp","..ppKpKpKpp","...ppppppp","..p.p...p.p",".p..p...p..p","p...p...p...p","hhhhhhhhhhhhh"],
q:["...KKKKK...","..KK...KK..","..KK...KK..",".......KK..","......KK...",".....KK....",".....KK....","...........",".....KK....",".....KK....","..........."]};

  // Symbole einfarbig: Helligkeit des Originals auf eine ruhige Pergament-Skala abbilden
  function mono(hex, locked) {
    if (!hex) return null;
    const v = (0.3*parseInt(hex.slice(1,3),16) + 0.59*parseInt(hex.slice(3,5),16) + 0.11*parseInt(hex.slice(5,7),16)) / 255;
    const a = [36, 32, 28], b = locked ? [120, 112, 96] : [226, 214, 186], t = Math.min(1, v * 1.25);
    return '#' + a.map((x, i) => Math.round(x + (b[i] - x) * t).toString(16).padStart(2, '0')).join('');
  }
  function axial(x, y) { const rx = x - OX, ry = y - OY; let q = (S3/3*rx - ry/3)/r, s = (2/3*ry)/r, z = -q-s; let a = Math.round(q), b = Math.round(s), c = Math.round(z); const dq = Math.abs(a-q), ds = Math.abs(b-s), dz = Math.abs(c-z); if (dq > ds && dq > dz) a = -b-c; else if (ds > dz) b = -a-c; return a + ',' + b; }
  function ctr(k) { const [q, s] = k.split(',').map(Number); return [OX + r*S3*(q + s/2), OY + r*1.5*s]; }
  function label(k) { const [q, s] = k.split(',').map(Number); return String.fromCharCode(65 + 2*q + s + 5) + (s + 4); }
  const COLS = 'ABCDEFGHIJK'.split('').map((L, i) => ({ L, x: OX + r*S3*(i - 5)/2 }));
  const ROWS = [1,2,3,4,5,6,7].map(n => ({ n, y: OY + r*1.5*(n - 4) }));

  function mask(paths, fn) { const m = document.createElement('canvas'); m.width = W; m.height = H; const c = m.getContext('2d'); c.scale(K/2, K/2); c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round'; paths.forEach(p => { c.lineWidth = p[1]; c.stroke(new Path2D(p[0])); }); if (fn) fn(c); const d = c.getImageData(0, 0, W, H).data; return (x, y) => d[(y*W + x)*4 + 3] > 110; }
  let isW, isR, isP, base = null, ids = null;
  function prepare() {
    isW = mask([["M0 270 C40 264 80 258 112 250",30],["M112 250 C140 240 172 228 205 226 C240 226 270 238 300 250 C330 262 360 262 380 258",13],["M112 252 C130 282 170 314 215 320 C252 324 282 300 300 252",10],["M300 252 C320 270 345 282 380 288",5],["M210 0 C205 30 212 60 205 88",5],["M204 168 L206 222",4],["M380 200 C340 214 300 230 268 232",4],["M140 238 L150 252",5],["M162 234 L168 250",5],["M184 232 L188 248",4],["M120 255 L128 275",6]], c => { c.beginPath(); c.ellipse(205,120,13,30,0,0,7); c.fill(); c.fillRect(197,154,14,13); });
    isR = mask([["M218 200 L226 0",2.4],["M212 205 L380 150",2.4],["M212 210 C260 214 320 250 360 300",2.4],["M226 215 L232 280 L218 340 L212 400",2.6],["M200 206 C150 216 80 228 0 236",2.4],["M200 198 L60 100 L0 64",2.4],["M214 198 L330 20",2.4],["M90 0 L90 400",2.6],["M218 340 L120 332 L0 342",2.4],["M218 340 L380 330",2.4],["M100 240 L132 280",2.8]], c => { c.lineWidth = 2.4; c.beginPath(); c.ellipse(205,190,95,75,0,0,7); c.stroke(); });
    isP = mask([], c => { [[236,80,16,14],[80,150,15,13],[150,382,34,20],[40,330,40,30],[120,45,10,8]].forEach(e => { c.beginPath(); c.ellipse(e[0],e[1],e[2],e[3],0,0,7); c.fill(); }); });
    ids = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) ids.push(axial(x, y));
  }

  // state: { fields: {id:{sprite,hq,heart,hidden,owner}}, gm, sel }
  function render(cv, state) {
    if (!ids) prepare();
    const ctx = cv.getContext('2d'); let sd = 11; const rnd = () => { sd = (sd*16807) % 2147483647; return sd/2147483647; };
    const img = ctx.createImageData(W, H), d = img.data;
    const put = (x, y, col) => { if (x < 0 || y < 0 || x >= W || y >= H || !col) return; const i = (y*W + x)*4; d[i] = parseInt(col.slice(1,3),16); d[i+1] = parseInt(col.slice(3,5),16); d[i+2] = parseInt(col.slice(5,7),16); d[i+3] = 255; };
    const F = state.fields || {};
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const w = isW(x,y), rd = isR(x,y); if (w && rd && !(x >= 43*K && x <= 47*K)) put(x,y,'#c9a45c'); else if (w) put(x,y,((x*7 + y*3) % 13 === 0) ? '#6d8d45' : '#3f5a2a'); else if (rd) put(x,y,'#5f564d'); else if (isP(x,y)) put(x,y, rnd() < 0.3 ? '#4f7a30' : '#2f3a26'); else put(x,y, rnd() < 0.5 ? '#2b2724' : '#302b27'); }
    for (let y = 1; y < H-2; y += 3) for (let x = 1; x < W-2; x += 3) { let ok = true; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) if (isW(x+a,y+b) || isR(x+a,y+b) || isP(x+a,y+b)) ok = false; if (!ok) continue; const dc = Math.hypot(x-OX, y-OY)/K; if (rnd() < 0.62 - dc/320) { const c = rnd() < 0.5 ? '#3d3631' : '#4a413a'; put(x,y,c); put(x+1,y,c); put(x,y+1,c); put(x+1,y+1,c); if (rnd() < 0.12) put(x+1,y,'#e0b050'); } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = ids[y*W + x], h = F[k], i = (y*W + x)*4; let f = 1; if (!h) f = 0.3; else if (state.dim && state.dim(k)) f = 0.38; else if (h.hidden && !state.gm) f = (x+y) % 2 ? 0.42 : 0.58; else if (h.owner && FACTION[h.owner]) { const c = FACTION[h.owner]; const t = 0.32; d[i] = d[i]*(1-t) + parseInt(c.slice(1,3),16)*t; d[i+1] = d[i+1]*(1-t) + parseInt(c.slice(3,5),16)*t; d[i+2] = d[i+2]*(1-t) + parseInt(c.slice(5,7),16)*t; } if (f < 1) { d[i] *= f; d[i+1] *= f; d[i+2] *= f; } }
    for (const k of KEYS) { const h = F[k] || {}; const c = ctr(k); const locked = (h.hidden && !state.gm) || !h.sprite; const sp = S[locked ? 'q' : h.sprite] || S.q; const w = Math.max(...sp.map(rr => rr.length)), hh = sp.length, ox = Math.round(c[0] - w/2), oy = Math.round(c[1] - hh/2);
      const teamCol = (h.hq && FACTION[h.hq]) || '#c9a45c';
      const col = ch => ch === 'F' ? teamCol : mono(P[ch], locked); const on = (x, y) => { const rr = sp[y]; return !!(rr && rr[x] && rr[x] !== '.'); };
      for (let yy = -1; yy <= hh; yy++) for (let xx = -1; xx <= w; xx++) { if (on(xx,yy)) continue; if (on(xx+1,yy) || on(xx-1,yy) || on(xx,yy+1) || on(xx,yy-1)) put(ox+xx, oy+yy, '#141210'); }
      sp.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch !== '.') put(ox+xx, oy+yy, col(ch)); })); }
    for (let y = 0; y < H-1; y++) for (let x = 0; x < W-1; x++) { const a = ids[y*W+x], b = ids[y*W+x+1], c = ids[(y+1)*W+x]; if (a === b && a === c) continue; const ks = [a,b,c].filter(k => F[k]); if (!ks.length) continue; let col = '#c9a45c';
      const lk = ks.map(k => F[k]); if (lk.every(h => h.hidden) && !state.gm) col = '#6b5a38';
      if (state.gm) { const p = lk.find(h => h.hidden); if (p) col = p.visibility === 'verdeckt' ? '#9f97ee' : '#e8774a'; }
      const o = lk.find(h => h.owner && FACTION[h.owner]); if (o) col = FACTION[o.owner];
      const t = lk.find(h => h.hq && FACTION[h.hq]); if (t) col = FACTION[t.hq];
      if (lk.some(h => h.heart)) col = '#f2d24a';
      if (state.sel && ks.includes(state.sel)) col = '#ffffff';
      put(x, y, col); }
    ctx.putImageData(img, 0, 0);
  }
  function pick(cv, ev) { const R = cv.getBoundingClientRect(); const x = (ev.clientX - R.left)*W/R.width, y = (ev.clientY - R.top)*H/R.height; const k = axial(x, y); return KEYS.includes(k) ? k : null; }
  return { W, H, KEYS, COLS, ROWS, FACTION, render, pick, label, ctr };
})();
