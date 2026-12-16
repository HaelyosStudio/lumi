/* ===== Terrain isométrique : Lumi construit lui-même sa maison ===== */
VIEW.land = [10, 7.4];
const LN = 16, OFF = 3, BSTEP = [
  { n: 'Fondations', cost: 30, min: 1, mins: 3 }, { n: 'Murs', cost: 60, min: 2, mins: 6 }, { n: 'Toit', cost: 100, min: 3, mins: 12 },
  { n: 'Porte et fenêtres', cost: 150, min: 4, mins: 20 }, { n: 'Cheminée', cost: 220, min: 5, mins: 30, tiles: 12 }, { n: 'Jardin et clôture', cost: 300, min: 6, mins: 45, tiles: 16 }
];
const landSkill = () => best('house'), bDur = s => BSTEP[s].mins * 6e4 / (1 + landSkill() * .25);
const landOwn = () => new Set(G.land.own), landPrice = () => Math.min(400, 20 + 8 * Math.max(0, G.land.own.length - 9));
const landAdj = (i, j) => { const o = landOwn(); return !o.has(i + ',' + j) && i >= 0 && j >= 0 && i < LN && j < LN && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => o.has((i + a) + ',' + (j + b))); };
function landSim(now = Date.now()) {
  const L = G.land; if (!L.b || now < L.b.t0 + L.b.dur) return false; const s = L.st; L.st++; L.b = null; addXp('house', 40 * L.st); G.joy = Math.min(100, G.joy + 8); fan();
  toast(L.st >= 6 ? `${G.name} a terminé sa maison !` : `${G.name} a fini : ${BSTEP[s].n}.`, 3800); top(); save(); return true;
}
function startLand() { startScene('land', 'land'); env = { score: 0, t: 0, ci: OFF + 4, cj: OFF + 4, zoom: 2.6, li: OFF + 4.5, lj: OFF + 6.5, ti: OFF + 4.5, tj: OFF + 6.5, wait: 1, lt: T, sel: null, face: 1, mv: false, events: [], dust: 0 }; act = null; landSim(); panel(); top(); }
function landHtml() {
  const L = G.land, s = L.st, o = L.own.length, e = env, sel = e && e.sel;
  let h = `<div class="head"><b>Terrain de ${esc(G.name)}</b><span class="coin">${ic('piece')}<b>${G.coins}</b></span></div><div class="row"><button data-r="lz:1">Zoom +</button><button data-r="lz:-1">Zoom −</button><button data-r="lc">Centrer</button></div><p class="mut">${o} cases · ${s >= 6 ? 'maison terminée' : `étape ${s + 1}/6`}</p>`;
  if (L.b) h += `<p><b>${esc(G.name)} construit : ${BSTEP[s].n}</b></p><div class="xp"><i id="lbar" style="width:${Math.min(100, (Date.now() - L.b.t0) / L.b.dur * 100)}%"></i></div><p class="mut" id="ltime">${fmtDur(L.b.t0 + L.b.dur - Date.now())} · il continue même hors ligne</p>`;
  else if (s < 6) { const b = BSTEP[s], sk = landSkill(), okS = sk >= b.min, okT = !b.tiles || o >= b.tiles, okC = G.coins >= b.cost;
    h += `<p><b>Prochaine étape : ${b.n}</b> · matériaux ${b.cost} pièces · ${fmtDur(bDur(s))}</p><p class="mut">${okS ? '✓' : '✗'} ${esc(G.name)} sait empiler ${fmt(sk)}/${b.min} pièces${b.tiles ? ` · ${okT ? '✓' : '✗'} terrain de ${b.tiles} cases (${o})` : ''}</p><div class="row"><button class="go" data-r="lbuild" ${okS && okT && okC ? '' : 'disabled'}>Lui fournir les matériaux</button><button data-r="ltrain">${okS ? 'S’entraîner encore' : 'L’entraîner à bâtir'}</button></div>`; }
  else h += '<p>La maison est terminée. Agrandis le terrain pour la décorer !</p>';
  h += sel ? (landAdj(sel[0], sel[1]) ? `<button class="buy ${G.coins >= landPrice() ? 'sun' : ''}" data-r="lbuy" ${G.coins >= landPrice() ? '' : 'disabled'}>Acheter cette case · ${landPrice()} ${ic('piece')}</button>` : '<p class="mut">Touche une case voisine de ton terrain pour l’acheter.</p>') : '<p class="mut">Touche une case voisine pour agrandir le terrain.</p>';
  return h;
}
function landTick() { const L = G.land; if (!L) return; if (landSim() && mode === 'train' && phase === 'land') panel(); if (mode !== 'train' || phase !== 'land' || !L.b) return; const b = $('#lbar'), t = $('#ltime'); if (b) b.style.width = Math.min(100, (Date.now() - L.b.t0) / L.b.dur * 100) + '%'; if (t) t.textContent = fmtDur(L.b.t0 + L.b.dur - Date.now()) + ' · il continue même hors ligne'; }
function landNotice() { if (!G.land) return; const s = G.land.st; if (landSim() === false && G.land.b) setTimeout(() => toast(`${G.name} construit : ${BSTEP[s].n}.`, 3200), 1800); }
let landDrag = null;
function landDown(ev) { landDrag = { x: ev.clientX, y: ev.clientY, moved: 0 }; }
addEventListener('pointermove', ev => { if (!landDrag || phase !== 'land' || !env || !env.iso) return; const I = env.iso, dx = ev.clientX - landDrag.x, dy = ev.clientY - landDrag.y; landDrag.x = ev.clientX; landDrag.y = ev.clientY; landDrag.moved += Math.abs(dx) + Math.abs(dy); const u = env.ci - env.cj - dx / (I.tw / 2), v = env.ci + env.cj - dy / (I.th / 2); env.ci = clamp((u + v) / 2, 0, LN); env.cj = clamp((v - u) / 2, 0, LN); });
addEventListener('pointerup', ev => { if (!landDrag) return; const d = landDrag; landDrag = null; if (phase === 'land' && mode === 'train' && d.moved < 8) landPick(ev.clientX, ev.clientY); });
addEventListener('wheel', ev => { if (mode === 'train' && phase === 'land' && env) env.zoom = clamp(env.zoom * (ev.deltaY < 0 ? 1.12 : 1 / 1.12), 1, 5); }, { passive: true });
function landPick(px, py) {
  const e = env, I = e && e.iso; if (!I) return; const fx = (px - I.ox) / (I.tw / 2), fy = (py - I.oy) / (I.th / 2), i = Math.floor((fx + fy) / 2), j = Math.floor((fy - fx) / 2);
  e.sel = i >= 0 && j >= 0 && i < LN && j < LN ? [i, j] : null; panel();
}
Object.assign(RPG, {
  lz: d => { if (env) env.zoom = clamp(env.zoom * (+d > 0 ? 1.25 : .8), 1, 5); }, lc: () => { if (env) { env.ci = env.cj = OFF + 4; } },
  land: startLand, ltrain: () => startSkill('house'),
  lbuy: () => { const s = env.sel; if (!s || !landAdj(s[0], s[1]) || G.coins < landPrice()) return; G.coins -= landPrice(); G.land.own.push(s[0] + ',' + s[1]); env.sel = null; snd(520, .1, 'sine', .05, 800); chirp(1.1); panel(); top(); save(); },
  lbuild: () => { const L = G.land, s = L.st, b = BSTEP[s]; if (L.b || s >= 6 || landSkill() < b.min || G.coins < b.cost || (b.tiles && L.own.length < b.tiles)) return; if (G.energy < 5) { toast(`${G.name} est trop fatigué.`); return; } G.coins -= b.cost; G.energy -= 5; L.b = { t0: Date.now(), dur: bDur(s) }; chirp(1); panel(); top(); save(); }
});

/* ---- Dessin ---- */
const isoPal = () => ({ hiver: ['#f2f7fb', '#e3edf5', '#fff'], automne: ['#d9a95a', '#cf9e50', '#f08a3c'], printemps: ['#a9dc86', '#9ed17d', '#ffb7d0'] }[season()] || ['#93d27a', '#88c870', '#6fc46a']);
DRAW.land = e => {
  const sea = season(), tw = S * e.zoom, th = tw * .5, uu = e.ci - e.cj, vv = e.ci + e.cj, ox = CX - uu * tw / 2, oy = GY - S * 3.2 - vv * th / 2; e.iso = { tw, th, ox, oy };
  const P = (i, j, z = 0) => [ox + (i - j) * tw / 2, oy + (i + j) * th / 2 - z * tw * .5], PH = (i, j, z) => P(i + OFF, j + OFF, z), poly = (col, pts) => fill(cx, col, c => { pts.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); });
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, sea === 'hiver' ? '#cfe3f0' : '#bfe7f4'); g.addColorStop(1, '#eaf6e8'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  const own = landOwn(), [gA, gB, acc] = isoPal(), L = G.land, hs = L.st;
  const box = (i0, j0, w, d, z0, z1, top, lf, rt) => { poly(lf, [P(i0, j0 + d, z0), P(i0 + w, j0 + d, z0), P(i0 + w, j0 + d, z1), P(i0, j0 + d, z1)]); poly(rt, [P(i0 + w, j0, z0), P(i0 + w, j0 + d, z0), P(i0 + w, j0 + d, z1), P(i0 + w, j0, z1)]); poly(top, [P(i0, j0, z1), P(i0 + w, j0, z1), P(i0 + w, j0 + d, z1), P(i0, j0 + d, z1)]); };
  for (let d = 0; d <= 2 * LN - 2; d++) for (let i = 0; i < LN; i++) { const j = d - i; if (j < 0 || j >= LN) continue; const [qx, qy] = P(i + .5, j + .5); if (qx < -tw || qx > W + tw || qy < -tw * 2 || qy > H + tw) continue; const o = own.has(i + ',' + j), adj = !o && landAdj(i, j), sel = e.sel && e.sel[0] === i && e.sel[1] === j;
    box(i, j, 1, 1, -.22, 0, o ? ((i + j) % 2 ? gA : gB) : adj ? '#a9c79a' : '#789f74', o ? '#8a6a4c' : '#6d7a62', o ? '#a07a58' : '#7d8a70');
    if (sel) line(cx, '#ffd35c', 3, c => { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; q.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); });
    if (adj) { const [x, y] = P(i + .5, j + .5); cx.fillStyle = 'rgba(255,255,255,.85)'; cx.font = `800 ${tw * .3}px Grandstander,sans-serif`; cx.textAlign = 'center'; cx.fillText('+', x, y + tw * .1); } }
  const items = [], inHouse = (i, j) => i >= OFF + 3 && i < OFF + 5 && j >= OFF + 3 && j < OFF + 5, tc = { hiver: '#e9f4fa', automne: '#e0883c', printemps: '#f6a8c8' }[sea] || '#5fb86a';
  for (let i = 0; i < LN; i++) for (let j = 0; j < LN; j++) { if (inHouse(i, j)) continue; const [x, y] = P(i + .5, j + .5); if (x < -tw || x > W + tw || y < -tw * 2 || y > H + tw * 1.5) continue; const h = hash(i * 9.1 + j * 3.7), o = own.has(i + ',' + j);
    if (!o && h < .2) items.push([i + j + .5, () => { fill(cx, '#7a5a40', c => rr(c, x - tw * .05, y - tw * .3, tw * .1, tw * .35, 2)); fill(cx, tc, c => { ell(c, x, y - tw * .5, tw * .3, tw * .28); ell(c, x - tw * .15, y - tw * .38, tw * .2, tw * .18); ell(c, x + tw * .16, y - tw * .4, tw * .2, tw * .18); }); }]);
    else if (!o && h < .3) items.push([i + j + .5, () => fill(cx, '#9aa0a4', c => { ell(c, x, y - tw * .08, tw * .2, tw * .13); })]);
    else if (o && h < .14 && !(i >= 5 + OFF && j === 4 + OFF)) items.push([i + j + .5, () => { for (let k = 0; k < 3; k++) fill(cx, ['#ffc4cf', '#fff6dc', '#d9c4ff'][k], c => ell(c, x + (k - 1) * tw * .12, y - tw * .02 + (k % 2) * tw * .04, tw * .04, tw * .04)); }]);
    else if (o && h > .93) items.push([i + j + .5, () => fill(cx, acc, c => { ell(c, x, y - tw * .1, tw * .17, tw * .13); })]); }
  if (hs >= 4) for (const i of [5, 6, 7]) { const [x, y] = PH(i + .5, 4.5); items.push([i + 4.5 + .2 + 2 * OFF, () => fill(cx, '#b7a98f', c => ell(c, x, y, tw * .17, tw * .08))]); }
  if (hs >= 6) { const post = (i, j) => { const a = PH(i, j), b = PH(i, j, .32); line(cx, '#b98a5e', 2.5, c => { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }); }, rail = (i1, j1, i2, j2) => line(cx, '#c99a6a', 2, c => { const a = PH(i1, j1, .24), b = PH(i2, j2, .24); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); });
    for (const [key, i1, j1, i2, j2] of [[5 + 2 * OFF, 2, 2, 6, 2], [5 + 2 * OFF, 2, 2, 2, 6], [13 + 2 * OFF, 6, 2, 6, 3.6], [13 + 2 * OFF, 2, 6, 3.6, 6]]) items.push([key, () => { rail(i1, j1, i2, j2); for (let k = 0; k <= 4; k++) post(i1 + (i2 - i1) * k / 4, j1 + (j2 - j1) * k / 4); }]); }
  const b = L.b, p = b ? clamp((Date.now() - b.t0) / b.dur, 0, 1) : 0, st = i => i < hs ? 1 : (b && i === hs ? p : 0);
  items.push([9.9 + 2 * OFF, () => {
    const f0 = st(0), f1 = st(1), f2 = st(2), f3 = st(3), f4 = st(4), f5 = st(5);
    if (f0) box(3, 3, 2, 2, 0, .15 * f0, '#c9cdd2', '#aeb4ba', '#b9bfc5');
    if (f1) box(3.05, 3.05, 1.9, 1.9, .15, .15 + f1, '#f6e8d0', '#f0dcc0', '#e2c9a6');
    if (f2) { const zb = 1.15 + (1 - f2) * .4, hh = .95 * f2, A = PH(2.85, 2.85, zb), B = PH(5.15, 2.85, zb), C = PH(5.15, 5.15, zb), D = PH(2.85, 5.15, zb), M = PH(4, 4, zb + hh); cx.globalAlpha = .4 + .6 * f2; poly('#d95b4a', [D, C, M]); poly('#c44a3b', [C, B, M]); line(cx, '#a63a2e', 1.5, c => { c.moveTo(D[0], D[1]); c.lineTo(C[0], C[1]); c.lineTo(B[0], B[1]); }); cx.globalAlpha = 1; }
    if (f3) { cx.globalAlpha = f3; poly('#7a4f35', [PH(5.05, 3.8, .15), PH(5.05, 4.2, .15), PH(5.05, 4.2, .85), PH(5.05, 3.8, .85)]); for (const [i, j, z] of [[5.05, 3.25, .55], [5.05, 4.75, .55]]) poly('#8fd6ea', [PH(i, j - .12, z), PH(i, j + .12, z), PH(i, j + .12, z + .32), PH(i, j - .12, z + .32)]); for (const i of [3.5, 4.5]) poly('#8fd6ea', [PH(i - .12, 5.05, .55), PH(i + .12, 5.05, .55), PH(i + .12, 5.05, .87), PH(i - .12, 5.05, .87)]); cx.globalAlpha = 1; }
    if (f4) { cx.globalAlpha = f4; box(3.3, 3.2, .35, .35, 1.2, 1.2 + .8 * f4, '#b5654f', '#a2523f', '#8f4636'); cx.globalAlpha = 1; if (hs >= 5 && !calm) for (let k = 0; k < 3; k++) { const q = (T * .5 + k / 3) % 1, [x, y] = PH(3.47, 3.37, 2.1 + q * .7); cx.globalAlpha = (1 - q) * .55; fill(cx, '#fff', c => ell(c, x + Math.sin(T + k) * 4, y, tw * (.07 + q * .1), tw * (.07 + q * .1))); cx.globalAlpha = 1; } }
    if (b && p < 1) { cx.globalAlpha = .75; for (const [i, j] of [[2.9, 2.9], [5.1, 2.9], [5.1, 5.1], [2.9, 5.1]]) { const a = PH(i, j, 0), c2 = PH(i, j, 1.7 * Math.min(1, .5 + hs * .2)); line(cx, '#c99a6a', 2.5, c => { c.moveTo(a[0], a[1]); c.lineTo(c2[0], c2[1]); }); } cx.globalAlpha = 1; }
  }]);
  const lt = clamp(T - e.lt, 0, .1); e.lt = T; const bi = [[5.7, 4.5], [4.5, 5.7], [2.3, 4.5], [4.5, 2.3]].map(([a, b2]) => [a + OFF, b2 + OFF]);
  if (b) { if (e.wait <= 0 && !e.mv) { const t = bi[Math.floor(T / 5) % 4]; e.ti = t[0]; e.tj = t[1]; } } else if (e.wait <= 0 && !e.mv) { const l = [...own].map(s => s.split(',').map(Number)).filter(([i, j]) => !inHouse(i, j)); const t = l[Math.random() * l.length | 0]; if (t) { e.ti = t[0] + .5; e.tj = t[1] + .5; } e.wait = 2 + Math.random() * 3; }
  const dx = e.ti - e.li, dy = e.tj - e.lj, dist = Math.hypot(dx, dy); e.mv = dist > .08; if (e.mv) { const s = Math.min(dist, 1.1 * lt); e.li += dx / dist * s; e.lj += dy / dist * s; e.face = dx - dy > 0 ? 1 : -1; } else e.wait -= lt;
  const hammer = b && !e.mv; if (hammer && Math.random() < lt * .9) { const [x, y] = P(e.li, e.lj, .4); burst('terre', x, y, 2); }
  items.push([e.li + e.lj, () => { const [x, y] = P(e.li, e.lj, 0), k = .72, hop = e.mv ? Math.abs(Math.sin(T * 9)) * .12 : 0; fill(cx, 'rgba(30,50,40,.22)', c => ell(c, x, y, tw * .3, tw * .09));
    cx.save(); cx.translate(x, y - tw * (.5 * k + hop * k)); cx.scale(tw * k, tw * k); mochi(cx, me({ r: .5, look: [e.face, .2], arm: hammer ? 1 : e.mv ? .4 : 0, eye: hammer ? 'happy' : 'open', mouth: hammer ? 'open' : 'smile', hat: hammer ? '#f5c02f' : undefined })); if (hammer) { cx.save(); cx.translate(e.face * .5, .05); cx.rotate(e.face * (1.2 - Math.abs(Math.sin(T * 7)) * 2)); cx.scale(e.face * .8, .8); weaponArt(cx, 'marteau'); cx.restore(); } cx.restore(); }]);
  items.sort((a, b2) => a[0] - b2[0]); for (const [, f] of items) f();
  cx.fillStyle = '#4a3a55'; cx.font = '700 15px Grandstander,sans-serif'; cx.textAlign = 'center'; cx.fillText(hs >= 6 ? 'Maison terminée' : `Maison : étape ${hs + 1}/6 — ${BSTEP[Math.min(5, hs)].n}`, W / 2, 96);
};
