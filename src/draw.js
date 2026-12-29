/* ===== Dessin ===== */
const cv = document.getElementById('stage'), cx = cv.getContext('2d');
const INK = '#43304f', TAU = Math.PI * 2;
const COLS = { peche: ['#ffc9b5', '#f79f8f', '#ff8f8f'], menthe: ['#bdeedb', '#84cfb6', '#ff9fa5'], lilas: ['#dccdfb', '#ad97e0', '#ff96b8'], vanille: ['#fff0c4', '#ecc67c', '#ff9f88'] };
const SKY = { jour: ['#8fd6ea', '#fdf0cc', '#a8ddb0', '#8acb92', '#74bb7c', '#5fa56b'], soir: ['#8e7cc9', '#ffc59a', '#a9b98c', '#8aa57e', '#75956f', '#5f8060'], nuit: ['#262350', '#6b5a9e', '#4b5d86', '#41527a', '#3a4b6e', '#2f3e5e'] };
let W = 0, H = 0, S = 50, GY = 0, CX = 0, CAMX = 0, CAMY = 0, T = 0;
const X = x => CX + (x - CAMX) * S, Y = y => GY - (y - CAMY) * S;
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
function at(c, x, y, a, fn, k = 1) { c.save(); try { c.translate(X(x), Y(y)); c.rotate(-a); c.scale(S * k, S * k); fn(c); } finally { c.restore(); } }
const fill = (c, col, f) => { c.fillStyle = col; c.beginPath(); f(c); c.fill(); };
const ell = (c, x, y, a, b, r = 0) => { c.moveTo(x + a, y); c.ellipse(x, y, a, b, r, 0, TAU); };
const rr = (c, x, y, w, h, r) => c.roundRect(x, y, w, h, r);
const line = (c, col, w, f) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); f(c); c.stroke(); };

/* ----- saisons ----- */
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const SEAS = {
  printemps: { s: ['#a6dff2', '#fff0dc'], h1: '#bfe8ae', h2: '#9edb90', gr: '#88d27a', dk: '#68ba64', leaf: '#ffb7d0', blade: '#a6dd78' },
  ete: { s: null, h1: '#a8ddb0', h2: '#8acb92', gr: '#74bb7c', dk: '#5fa56b', leaf: '#6fc46a', blade: '#9fcf74' },
  automne: { s: ['#9fc8da', '#ffe3bd'], h1: '#e8c88b', h2: '#dcab6c', gr: '#d3a35a', dk: '#ad7e45', leaf: '#f08a3c', blade: '#dcb45f' },
  hiver: { s: ['#b5d3e8', '#f2f6fb'], h1: '#e4eef6', h2: '#d0e1ec', gr: '#f3f8fc', dk: '#c6d9e7', leaf: '#e9f4fa', blade: '#dcebf4' }
};
const season = () => G.season && G.season !== 'auto' ? G.season : (m => m < 2 || m === 11 ? 'hiver' : m < 5 ? 'printemps' : m < 8 ? 'ete' : 'automne')((new Date().getMonth() + (G.loc && G.loc.lat < 0 ? 6 : 0)) % 12);
const NK = { jour: 0, soir: .42, nuit: .68 };
function pals(p) { const b = SKY[p], s = SEAS[season()], k = NK[p], q = p === 'jour' ? .75 : .3; return [s.s ? mix(b[0], s.s[0], q) : b[0], s.s ? mix(b[1], s.s[1], q) : b[1], mix(s.h1, b[2], k), mix(s.h2, b[3], k), mix(s.gr, b[4], k), mix(s.dk, b[5], k), mix(s.leaf, b[3], k), mix(s.blade, b[4], k)]; }

/* La créature, en mètres, y vers le bas, centrée */
const heartP = (c, s) => { c.moveTo(0, s * .85); c.bezierCurveTo(-s * 1.4, -s * .1, -s * .75, -s * 1.05, 0, -s * .38); c.bezierCurveTo(s * .75, -s * 1.05, s * 1.4, -s * .1, 0, s * .85); };
const starP = (c, s) => { for (let i = 0; i < 10; i++) { const a = -1.571 + i * .6283, r = i % 2 ? s * .46 : s; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); };
function mochi(c, o) {
  const r = o.r || .5, [a, b, ck] = COLS[o.col] || COLS.peche, sq = o.sq || 0, e = o.eye || 'open', st = o.stage || 0, m0 = o.mouth || 'smile';
  c.save(); c.translate(0, r * .9); c.scale(1 + sq * .5, 1 - sq); c.translate(0, -r * .9); c.scale(r, r);
  fill(c, 'rgba(60,40,50,.13)', c => ell(c, 0, .98, .95, .13)); fill(c, b, c => { ell(c, -.4, .92, .28, .17); ell(c, .4, .92, .28, .17); });                       // petits pieds
  c.save(); c.translate(0, -.95); c.rotate((o.sway || 0) + Math.sin(T * 1.8) * .06);                  // la pousse
  const hgt = .3 + st * .06; line(c, '#5fa860', .08, c => { c.moveTo(0, .08); c.quadraticCurveTo(.03, -hgt * .5, 0, -hgt); }); c.translate(0, -hgt);
  for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.rotate(-.35); fill(c, s > 0 ? '#8fd77c' : '#6fbd66', c => { c.moveTo(0, 0); c.quadraticCurveTo(.14, -.34, .5, -.15); c.quadraticCurveTo(.34, .16, 0, 0); }); line(c, 'rgba(255,255,255,.45)', .03, c => { c.moveTo(.04, -.02); c.quadraticCurveTo(.2, -.12, .38, -.12); }); c.restore(); }
  if (st === 1) { fill(c, '#ff8fae', c => ell(c, 0, -.14, .1, .15)); fill(c, '#ffc0d3', c => ell(c, -.03, -.18, .035, .05)); }
  if (st >= 2) { for (let i = 0; i < 5; i++) { const t = i / 5 * TAU - 1.57; fill(c, st > 2 ? '#ffd35c' : '#ff8fae', c => ell(c, Math.cos(t) * .16, -.16 + Math.sin(t) * .16, .13, .13)); } fill(c, '#fff6dc', c => ell(c, 0, -.16, .1, .1)); }
  c.restore();
  const g = c.createRadialGradient(-.32, -.5, .08, 0, .05, 1.4); g.addColorStop(0, '#fffaf3'); g.addColorStop(.36, a); g.addColorStop(1, b);
  fill(c, b, c => { ell(c, -1.02, .3 + (o.arm || 0) * -.4, .18, .14, -.5); ell(c, 1.02, .3 + (o.arm || 0) * -.4, .18, .14, .5); });  // bras
  const body = c => { c.moveTo(0, -1); c.bezierCurveTo(.66, -1, 1.08, -.35, 1.08, .25); c.bezierCurveTo(1.08, .8, .7, .94, 0, .94); c.bezierCurveTo(-.7, .94, -1.08, .8, -1.08, .25); c.bezierCurveTo(-1.08, -.35, -.66, -1, 0, -1); };
  fill(c, g, body); c.strokeStyle = 'rgba(120,70,100,.16)'; c.lineWidth = .04; c.beginPath(); body(c); c.stroke();
  line(c, 'rgba(255,210,235,.38)', .06, c => { c.moveTo(.95, .05); c.bezierCurveTo(1.02, .55, .72, .86, .2, .9); }); fill(c, 'rgba(255,255,255,.28)', c => ell(c, 0, .62, .6, .22)); fill(c, 'rgba(255,255,255,.7)', c => ell(c, -.45, -.6, .22, .11, -.6)); fill(c, 'rgba(255,255,255,.7)', c => ell(c, -.17, -.74, .06, .035, -.4));
  if (o.dirt > 0) for (let i = 0; i < 6; i++) { c.globalAlpha = clamp(o.dirt * 6 - i, 0, 1) * .5; fill(c, '#8a6a4f', c => ell(c, (hash(i + 3) - .5) * 1.5, (hash(i + 9) - .3) * 1, .09 + hash(i) * .08, .07)); c.globalAlpha = 1; }
  if (o.coat) { line(c, '#ffcf3a', .2, c => { c.moveTo(-.98, .3); c.bezierCurveTo(-1.05, -.7, -.5, -1.1, 0, -1.1); c.bezierCurveTo(.5, -1.1, 1.05, -.7, .98, .3); }); line(c, '#fff0a8', .05, c => { c.moveTo(-.9, .2); c.bezierCurveTo(-.95, -.55, -.45, -1, 0, -1); }); fill(c, '#ff9a3c', c => { ell(c, -.5, .62, .05, .05); ell(c, .5, .62, .05, .05); }); }
  if (o.scarf) { line(c, '#e8584d', .24, c => { c.moveTo(-.92, .42); c.quadraticCurveTo(0, .92, .92, .42); }); line(c, '#ff9a8c', .06, c => { c.moveTo(-.74, .5); c.quadraticCurveTo(0, .86, .74, .5); }); fill(c, '#e8584d', c => rr(c, .42, .56, .24, .58, .09)); fill(c, '#ff9a8c', c => rr(c, .42, .86, .24, .08, 0)); }
  if (o.hat) { fill(c, o.hat, c => { c.moveTo(-.86, -.42); c.bezierCurveTo(-.9, -1.3, .9, -1.3, .86, -.42); c.closePath(); }); fill(c, 'rgba(255,255,255,.35)', c => ell(c, -.3, -.92, .22, .09, -.5)); fill(c, '#fff4e8', c => rr(c, -.92, -.5, 1.84, .24, .12)); for (let i = -3; i <= 3; i++) line(c, 'rgba(0,0,0,.08)', .025, c => { c.moveTo(i * .25, -.5); c.lineTo(i * .25, -.28); }); fill(c, '#fff4e8', c => ell(c, 0, -1.12, .17, .17)); }
  const lx = (o.look ? o.look[0] : 0) * .1, ly = (o.look ? o.look[1] : 0) * .07; c.translate(lx, ly);
  const puff = m0 === 'pout' ? 1.25 : 1; c.globalAlpha = .65; fill(c, ck, c => { ell(c, -.68, .31, .19 * puff, .12 * puff); ell(c, .68, .31, .19 * puff, .12 * puff); }); c.globalAlpha = 1;
  const bl = (T + (o.id || 0)) % 3.7 < .13 && e === 'open';
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * .4, .1); const E = e === 'wink' ? (s > 0 ? 'happy' : 'open') : bl ? 'sleep' : e;
    if (E === 'happy') line(c, INK, .08, c => { c.moveTo(-.14, .06); c.quadraticCurveTo(0, -.18, .14, .06); });
    else if (E === 'sleep') line(c, INK, .07, c => { c.moveTo(-.13, 0); c.quadraticCurveTo(0, .1, .13, 0); });
    else if (E === 'dizzy') line(c, INK, .065, c => { c.moveTo(-.11, -.1); c.lineTo(.11, .1); c.moveTo(.11, -.1); c.lineTo(-.11, .1); });
    else if (E === 'love') { fill(c, '#ff5f86', c => heartP(c, .17)); fill(c, '#fff', c => ell(c, -.06, -.06, .035, .03)); }
    else if (E === 'star') { fill(c, '#ffd35c', c => starP(c, .2)); fill(c, '#fff8d6', c => ell(c, -.03, -.04, .03, .03)); }
    else if (E === 'half') { fill(c, INK, c => ell(c, 0, .02, .14, .17)); fill(c, a, c => c.rect(-.2, -.2, .4, .2)); line(c, INK, .06, c => { c.moveTo(-.15, 0); c.lineTo(.15, 0); }); fill(c, '#fff', c => ell(c, -.04, .07, .04, .035)); }
    else { const k = E === 'wow' ? 1.25 : 1; fill(c, INK, c => ell(c, 0, 0, .14 * k, .19 * k)); fill(c, '#fff', c => ell(c, -.05, -.08, .056 * k, .066 * k)); fill(c, 'rgba(255,255,255,.85)', c => ell(c, .05, .075, .026, .026));
      if (E === 'sad' || E === 'cry') { fill(c, 'rgba(130,200,255,.7)', c => ell(c, 0, .13, .1, .045)); line(c, INK, .05, c => { c.moveTo(-.17 * s, -.22); c.lineTo(.1 * s, -.32); }); }
      if (E === 'cry') { c.globalAlpha = .75; fill(c, '#7fd0ff', c => { c.moveTo(s * .08, .12); c.quadraticCurveTo(s * .2, .4, s * .12, .62); c.quadraticCurveTo(s * .02, .5, s * .02, .12); }); c.globalAlpha = 1; } }
    c.restore();
  }
  c.translate(0, .32);
  const m = m0 === 'chew' ? (Math.sin(T * 14) > 0 ? 'open' : 'smile') : m0;
  if (m === 'open') { fill(c, '#a8425a', c => { c.moveTo(-.16, -.04); c.quadraticCurveTo(0, -.09, .16, -.04); c.quadraticCurveTo(.14, .22, 0, .22); c.quadraticCurveTo(-.14, .22, -.16, -.04); }); fill(c, '#ff8a96', c => ell(c, 0, .14, .08, .05)); }
  else if (m === 'o') fill(c, '#a8425a', c => ell(c, 0, .04, .06, .075));
  else if (m === 'yawn') { fill(c, '#a8425a', c => ell(c, 0, .1, .12, .17)); fill(c, '#ff8a96', c => ell(c, 0, .2, .075, .055)); }
  else if (m === 'sad') line(c, INK, .055, c => { c.moveTo(-.1, .08); c.quadraticCurveTo(0, -.03, .1, .08); });
  else if (m === 'pout') line(c, INK, .055, c => { c.moveTo(-.08, .06); c.quadraticCurveTo(0, 0, .08, .06); });
  else if (m === 'cat') line(c, INK, .05, c => { c.moveTo(-.17, -.02); c.quadraticCurveTo(-.09, .1, 0, -.01); c.quadraticCurveTo(.09, .1, .17, -.02); });
  else if (m === 'bleh') { line(c, INK, .05, c => { c.moveTo(-.14, .02); c.quadraticCurveTo(-.07, -.05, 0, .02); c.quadraticCurveTo(.07, .09, .14, .02); }); fill(c, '#ff8a96', c => { c.moveTo(-.06, .04); c.quadraticCurveTo(-.07, .2, 0, .2); c.quadraticCurveTo(.07, .2, .06, .04); }); }
  else { line(c, INK, .055, c => { c.moveTo(-.13, -.01); c.quadraticCurveTo(-.065, .085, 0, .005); c.quadraticCurveTo(.065, .085, .13, -.01); }); if (m === 'tongue') fill(c, '#ff8a96', c => { c.moveTo(.0, .05); c.quadraticCurveTo(0, .17, .06, .17); c.quadraticCurveTo(.12, .17, .11, .03); }); }
  if (o.shades) { for (const s of [-1, 1]) { fill(c, '#2c2a3e', c => rr(c, s * .4 - .22, -.06, .44, .32, .13)); fill(c, 'rgba(255,255,255,.5)', c => ell(c, s * .4 - .08, .02, .06, .03, -.5)); } line(c, '#2c2a3e', .05, c => { c.moveTo(-.18, .06); c.lineTo(.18, .06); }); line(c, '#2c2a3e', .04, c => { c.moveTo(-.62, .1); c.lineTo(-.9, .04); c.moveTo(.62, .1); c.lineTo(.9, .04); }); }
  if (o.snore) { c.globalAlpha = .75; const q = .07 + .06 * Math.abs(Math.sin(T * 1.2)); c.strokeStyle = '#fff'; c.lineWidth = .025; fill(c, 'rgba(255,255,255,.45)', c => ell(c, .24, -.06, q, q)); c.stroke(); c.globalAlpha = 1; }
  c.translate(-lx, -ly - .32);
  if (o.fan) { c.save(); c.translate(1.12, .3); c.rotate(-.5 + Math.sin(T * 14) * .22); fill(c, '#ff9fbf', c => { c.moveTo(0, 0); c.arc(0, 0, .62, -2.3, -.85); c.closePath(); }); for (let i = 0; i < 5; i++) line(c, '#ffe0ec', .02, c => { c.moveTo(0, 0); const a = -2.3 + i * .36; c.lineTo(Math.cos(a) * .6, Math.sin(a) * .6); }); fill(c, '#a97850', c => ell(c, 0, 0, .05, .05)); c.restore(); }
  if (o.umb) { line(c, '#5fa860', .07, c => { c.moveTo(1.02, .25); c.quadraticCurveTo(1.2, -.6, .5, -1.45); }); c.save(); c.translate(.32, -1.62); c.rotate(-.18); fill(c, '#7fd16f', c => { c.moveTo(-.95, 0); c.quadraticCurveTo(-.3, -.85, .95, -.05); c.quadraticCurveTo(-.2, .5, -.95, 0); }); line(c, '#5fa860', .04, c => { c.moveTo(-.85, 0); c.quadraticCurveTo(0, -.2, .85, -.05); }); c.restore(); }
  c.restore();
}
const REAL = { on: false, kind: 'clair', temp: 15, wind: 0, city: '' };
function outfit(home) {
  const k = wx.kind, t = REAL.on ? REAL.temp : { hiver: 3, automne: 12, printemps: 16, ete: 27 }[season()], hr = new Date().getHours(), day = hr >= 8 && hr < 20;
  return { scarf: t <= 10 || k === 'neige' || (k === 'vent' && t < 18), hat: t <= 4 || k === 'neige' ? (t <= -3 ? '#e8584d' : '#5c8de6') : 0, coat: k === 'pluie', umb: home && k === 'pluie', shades: t >= 24 && day && k !== 'pluie' && k !== 'neige', fan: home && t >= 28 };
}
const me = (x = {}) => ({ col: G.col, stage: stage(), ...outfit(!!x.home), ...x });
const shadow = (x, y, r, h = 0) => { if (h > 12) return; at(cx, x, y, 0, c => { c.globalAlpha = .18 / (1 + h); fill(c, '#1e3a2a', c => ell(c, 0, .03, r * Math.max(.2, 1 - h * .08), r * .2)); }); };

/* Décor */
let HZ = 0, wx = { kind: 'clair', t: 0, next: 25, rb: 0 };
function tree(x, y, sz, col, pal, i) {
  const sea = season(), tr = mix('#9a7358', SKY[pal][3], NK[pal] * .8), can = sea === 'printemps' && hash(i * 5) < .5 ? mix('#ffb7d0', SKY[pal][3], NK[pal]) : col;
  fill(cx, tr, c => rr(c, x - sz * .09, y - sz * 1.1, sz * .18, sz * 1.15, 2));
  fill(cx, can, c => { ell(c, x, y - sz * 1.45, sz * .62, sz * .56); ell(c, x - sz * .38, y - sz * 1.15, sz * .42, sz * .38); ell(c, x + sz * .38, y - sz * 1.15, sz * .42, sz * .38); });
  fill(cx, 'rgba(255,255,255,.22)', c => ell(c, x - sz * .2, y - sz * 1.6, sz * .22, sz * .12, -.5));
  if (sea === 'hiver') fill(cx, '#fff', c => { ell(c, x, y - sz * 1.92, sz * .42, sz * .14); });
}
function land(pal, x0 = CAMX, flat = true) {
  const [a, b, h1, h2, gr, dk, lf] = pals(pal), g0 = HZ, g = cx.createLinearGradient(0, 0, 0, g0); g.addColorStop(0, a); g.addColorStop(1, b); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  if (pal === 'nuit') { for (let i = 0; i < 50; i++) { cx.globalAlpha = .35 + .5 * Math.abs(Math.sin(T * .7 + i)); fill(cx, '#fff6d8', c => ell(c, hash(i) * W, hash(i + 70) * g0 * .8, 1 + hash(i + 5) * 1.3, 1 + hash(i + 5) * 1.3)); } cx.globalAlpha = 1; cx.save(); cx.beginPath(); cx.rect(0, 0, W, H); cx.arc(W * .8 - 13, H * .22 - 7, 26, 0, TAU); cx.clip('evenodd'); fill(cx, '#fff1c4', c => ell(c, W * .8, H * .22, 30, 30)); cx.restore(); }
  else { fill(cx, pal === 'soir' ? '#ffe3a8' : '#fff7d6', c => ell(c, W * .78, pal === 'soir' ? g0 - 130 : H * .24, 34, 34)); fill(cx, pal === 'soir' ? 'rgba(255,227,168,.25)' : 'rgba(255,247,214,.3)', c => ell(c, W * .78, pal === 'soir' ? g0 - 130 : H * .24, 52, 52));
    for (let i = 0; i < 5; i++) { const s = 40 + hash(i) * 34, x = ((hash(i + 4) * (W + 300) + T * (3 + i) - x0 * 6) % (W + 300) + W + 300) % (W + 300) - 150, y = H * (.14 + hash(i + 8) * .24); cx.globalAlpha = .85; fill(cx, wx.kind === 'pluie' ? '#d9dfe8' : '#fffdf6', c => { ell(c, x, y, s, s * .34); ell(c, x - s * .3, y - s * .2, s * .38, s * .34); ell(c, x + s * .25, y - s * .26, s * .44, s * .4); }); } cx.globalAlpha = 1; }
  { const mc = mix(mix(h1, a, .55), '#ffffff', pal === 'jour' ? .15 : 0), mx = u => g0 - 120 - Math.abs(Math.sin(u * .004 + 1)) * 70 - Math.sin(u * .011) * 22; fill(cx, mc, c => { c.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, mx(x + x0 * S * .05)); c.lineTo(W, H); });
 }
  [[h1, .12, 70, .006, 34], [h2, .3, 30, .011, 20]].forEach(([col, par, up, f, am], k) => {
    const hy = u => g0 - up - Math.sin(u * f + k) * am - Math.sin(u * f * 2.3 + 2) * am * .4;
    fill(cx, col, c => { c.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, hy(x + x0 * S * par)); c.lineTo(W, H); });
    const sp = k ? 96 : 150, off = x0 * S * par; for (let i = Math.floor((off - 60) / sp); i * sp < off + W + 60; i++) if (hash(i * 3 + k * 40) < (k ? .6 : .45)) { const u = i * sp + hash(i) * 30, sx = u - off; tree(sx, hy(u) + 4, (k ? 26 : 38) + hash(i + 7) * 12, mix(lf, col, k ? .1 : .35), pal, i); }
  });
  if (flat) soil(pal, () => 0);
  if (flat) life(pal, g0);
}
const SEA_SNOW = () => season() === 'hiver';
function life(pal, g0) { // oiseaux, papillons et lucioles : le monde bouge derrière Lumi
  const sea = season(); if (calm || wx.kind === 'pluie') return;
  if (pal !== 'nuit' && sea !== 'hiver') for (let i = 0; i < 4; i++) { const x = ((T * (18 + i * 5) + i * 260) % (W + 160)) - 80, y = H * (.12 + i * .06) + Math.sin(T * 1.3 + i * 2) * 14, f = Math.sin(T * 9 + i * 3) * 5; line(cx, 'rgba(60,50,80,.6)', 1.8, c => { c.moveTo(x - 9, y - f * .6); c.quadraticCurveTo(x - 4, y - f - 3, x, y); c.quadraticCurveTo(x + 4, y - f - 3, x + 9, y - f * .6); }); }
  if (pal === 'jour' && (sea === 'printemps' || sea === 'ete')) for (let i = 0; i < 3; i++) { const x = W * (.2 + i * .3) + Math.sin(T * .6 + i * 2) * 90, y = g0 - 50 - i * 22 + Math.sin(T * 1.4 + i) * 20, f = Math.abs(Math.sin(T * 11 + i)) * 5 + 1.5, col = ['#ffb0d0', '#ffe08a', '#d9c4ff'][i]; fill(cx, col, c => { ell(c, x - 3, y, f, 4, -.5); ell(c, x + 3, y, f, 4, .5); }); }
  if (pal !== 'jour') for (let i = 0; i < 14; i++) { const x = hash(i) * W + Math.sin(T * .5 + i) * 30, y = g0 - 10 - hash(i + 9) * 150 + Math.cos(T * .6 + i * 2) * 18; cx.globalAlpha = .35 + .6 * Math.abs(Math.sin(T * 1.7 + i * 5)); fill(cx, '#fff2a8', c => ell(c, x, y, 2.4, 2.4)); cx.globalAlpha = .18; fill(cx, '#fff2a8', c => ell(c, x, y, 7, 7)); cx.globalAlpha = 1; }
}
function soil(pal, yf) {
  const [, , , , gr, dk, lf, bl] = pals(pal), sea = season(), path = d => c => { c.moveTo(-5, H + 5); for (let x = -5; x <= W + 10; x += 8) c.lineTo(x, Y(yf(CAMX + (x - CX) / S)) + d); c.lineTo(W + 10, H + 5); };
  fill(cx, mix(gr, '#ffffff', pal === 'jour' ? .22 : .08), path(-1)); fill(cx, gr, path(Math.max(5, S * .14))); fill(cx, dk, path(S * 1.1 + 20));
  { const g = cx.createLinearGradient(0, Y(yf(CAMX)) + S * 1.1, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,10,30,.28)'); cx.fillStyle = g; cx.fillRect(0, Y(yf(CAMX)) + S * 1.1, W, H);
    line(cx, 'rgba(255,255,255,.22)', 2, c => { c.moveTo(-5, Y(yf(CAMX - CX / S)) + 3); for (let x = -5; x <= W + 10; x += 16) c.lineTo(x, Y(yf(CAMX + (x - CX) / S)) + 3 + Math.sin(x * .05) * .8); }); }
  const a = Math.floor(CAMX - CX / S) - 1, b = a + W / S + 3, FL = { printemps: ['#ffc4cf', '#fff6dc', '#ffb0d0', '#d9c4ff'], ete: ['#fff6dc', '#ffe08a', '#ffc4cf'] }[sea];
  for (let i = a; i < b; i++) for (let j = 0; j < 2; j++) {
    const q = i * 2 + j, x = i + hash(q) * .9, y = yf(x), h = hash(q + 50), px = X(x), py = Y(y);
    if (h < .4) line(cx, bl, 2.2, c => { for (const d of [-4, 0, 4]) { c.moveTo(px + d * .6, py + 1); c.lineTo(px + d * 1.5 + Math.sin(T * 1.8 + q + d) * 1.8, py - 5 - hash(q + d) * 4); } });
    else if (FL && h > (sea === 'printemps' ? .62 : .8)) { const fy = py + S * (.35 + hash(q) * .5), col = FL[((q % FL.length) + FL.length) % FL.length]; fill(cx, col, c => { for (let p = 0; p < 5; p++) ell(c, px + Math.cos(p * 1.257) * 3.6, fy + Math.sin(p * 1.257) * 3.6, 2.7, 2.7); }); fill(cx, '#f2b04a', c => ell(c, px, fy, 2.1, 2.1)); }
    const h2 = hash(q + 90);
    if (hash(q + 200) < .3) { const r = 2 + hash(q + 201) * 4, yy = py + S * (.55 + hash(q + 202) * 1.4); fill(cx, mix(dk, '#000', .22), c => ell(c, px, yy, r * 1.6, r)); fill(cx, 'rgba(255,255,255,.16)', c => ell(c, px - r * .4, yy - r * .35, r * .7, r * .35)); }
    if (hash(q + 300) < .08) line(cx, mix(dk, '#000', .3), 2, c => { const yy = py + S * .4; c.moveTo(px, yy); c.quadraticCurveTo(px + 10, yy + S * .5, px + 4 + hash(q) * 14, yy + S * .9); });
    if (h2 < .05) { const R = S * (.26 + hash(q + 3) * .22), col = mix(sea === 'automne' ? '#c5873a' : '#4fa863', dk, pal === 'jour' ? 0 : .4); fill(cx, col, c => { ell(c, px, py - R * .5, R, R * .8); ell(c, px - R * .7, py - R * .3, R * .6, R * .5); ell(c, px + R * .7, py - R * .3, R * .6, R * .5); }); fill(cx, 'rgba(255,255,255,.2)', c => ell(c, px - R * .3, py - R * .8, R * .3, R * .18)); if (sea === 'hiver') fill(cx, '#fff', c => ell(c, px, py - R * 1.15, R * .8, R * .25)); else if (sea === 'printemps') fill(cx, '#ffc4d8', c => { for (let k = 0; k < 4; k++) ell(c, px + (hash(q + k) - .5) * R * 1.6, py - R * (.4 + hash(q + k + 9) * .6), 2.4, 2.4); }); }
    else if (h2 > .94 && sea !== 'hiver') { const R = S * .14; fill(cx, '#fff1e0', c => rr(c, px - R * .35, py - R * 1.1, R * .7, R * 1.2, 3)); fill(cx, sea === 'automne' ? '#d9822f' : '#ff6f61', c => { c.moveTo(px - R, py - R * 1); c.quadraticCurveTo(px, py - R * 2.6, px + R, py - R); c.closePath(); }); fill(cx, '#fff', c => { ell(c, px - R * .3, py - R * 1.4, R * .2, R * .2); ell(c, px + R * .35, py - R * 1.2, R * .16, R * .16); }); }
    if (sea === 'hiver' && h2 > .55 && h2 < .72) fill(cx, '#fff', c => ell(c, px, py + 2, S * (.18 + hash(q) * .2), S * .08));
    if (sea === 'automne' && h2 > .6 && h2 < .72) fill(cx, ['#f08a3c', '#e2602f', '#f2b134'][q % 3 < 0 ? 0 : q % 3], c => ell(c, px, py + 3 + hash(q) * 6, S * .12, S * .05, hash(q)));
  }
}
/* Météo : en pixels, par-dessus la scène */
let wp = [];
function weatherFx(dt, pal) {
  const sea = season(); wx.t += dt; if (REAL.on) { if (wx.kind !== REAL.kind) { const was = wx.kind; wx.kind = REAL.kind; if (was === 'pluie' && wx.kind === 'clair' && pal === 'jour') wx.rb = 30; } } else if (wx.t > wx.next) { const was = wx.kind, r = Math.random(), tb = { printemps: [['pluie', .35]], ete: [['pluie', .12]], automne: [['pluie', .28], ['vent', .55]], hiver: [['neige', .62]] }[sea]; wx.kind = (tb.find(([, p]) => r < p) || ['clair'])[0]; wx.t = 0; wx.next = 70 + Math.random() * 90; if (was === 'pluie' && wx.kind === 'clair' && pal === 'jour') wx.rb = 30; }
  if (wx.rb > 0) wx.rb -= dt; const k = wx.kind, lim = calm ? 25 : 130;
  const rate = k === 'pluie' ? 85 : k === 'neige' ? 26 : k === 'vent' ? 6 : sea === 'automne' ? 2 : sea === 'printemps' ? 2.5 : 0, kind = k === 'pluie' ? 'r' : k === 'neige' ? 's' : sea === 'printemps' ? 'p' : 'l';
  if (wp.length < lim && Math.random() < rate * dt * (calm ? .25 : 1)) wp.push({ k: kind, x: Math.random() * (W + 80) - 40, y: -10, vx: k === 'vent' ? 140 + Math.random() * 90 : kind === 'r' ? -40 : (Math.random() - .5) * 30, vy: kind === 'r' ? 620 + Math.random() * 160 : kind === 's' ? 45 + Math.random() * 40 : 40 + Math.random() * 30, s: 1.5 + Math.random() * 1.8, a: Math.random() * 6, c: Math.random() });
  for (const q of wp) { q.x += q.vx * dt + (q.k === 's' || q.k === 'p' || q.k === 'l' ? Math.sin(T * 1.6 + q.a) * 16 * dt : 0); q.y += q.vy * dt; q.a += dt * 2.5; }
  wp = wp.filter(q => q.y < H + 10 && q.x < W + 60); cx.save();
  for (const q of wp) { if (q.k === 'r') line(cx, 'rgba(190,220,255,.65)', 1.5, c => { c.moveTo(q.x, q.y); c.lineTo(q.x + q.vx * .022, q.y - q.vy * .022); }); else if (q.k === 's') { cx.globalAlpha = .9; fill(cx, '#fff', c => ell(c, q.x, q.y, q.s, q.s)); } else if (q.k === 'p') fill(cx, '#ffc4d8', c => ell(c, q.x, q.y, q.s * 1.5, q.s, q.a)); else fill(cx, ['#f08a3c', '#e2602f', '#f2b134'][Math.floor(q.c * 3)], c => ell(c, q.x, q.y, q.s * 2, q.s * 1.1, q.a)); }
  cx.globalAlpha = 1;
  if (wx.rb > 0) { const al = clamp(Math.min(wx.rb, 30 - wx.rb) / 4, 0, 1) * .38, cxm = W * .35, cy = H * .62 + 40; ['#ff6f61', '#ffb03a', '#ffe36a', '#86cf74', '#6cc5d9', '#9b8bf0'].forEach((col, i) => { cx.globalAlpha = al; line(cx, col, 8, c => c.arc(cxm, cy, W * .5 - i * 8, Math.PI * 1.08, Math.PI * 1.92)); }); cx.globalAlpha = 1; }
  if (pal === 'nuit' && (sea === 'ete' || sea === 'printemps') && k !== 'pluie') for (let i = 0; i < 12; i++) { const x = (hash(i) * W + Math.sin(T * .5 + i * 2) * 40 + W) % W, y = H * (.3 + hash(i + 9) * .45) + Math.cos(T * .6 + i) * 24, al = .35 + .65 * Math.abs(Math.sin(T * 1.3 + i * 1.7)), gl = cx.createRadialGradient(x, y, 0, x, y, 14); gl.addColorStop(0, `rgba(255,243,150,${al})`); gl.addColorStop(1, 'rgba(255,243,150,0)'); cx.fillStyle = gl; cx.fillRect(x - 14, y - 14, 28, 28); fill(cx, '#fffbd0', c => ell(c, x, y, 1.6, 1.6)); }
  cx.restore();
}
function fruit(c, k, r) { // centré, rayon r
  c.save(); c.scale(r, r);
  const col = [['#ff6f61', '#d94a4a'], ['#ffb03a', '#e88a1f'], ['#9b7be0', '#7a57c4'], ['#ff8fb5', '#e8638f']][k % 4];
  fill(c, col[1], c => ell(c, 0, 0, 1, .95)); fill(c, col[0], c => ell(c, -.08, -.08, .86, .8)); fill(c, 'rgba(255,255,255,.6)', c => ell(c, -.4, -.4, .2, .13, -.6));
  line(c, '#7a5a3c', .14, c => { c.moveTo(0, -.85); c.lineTo(.08, -1.2); }); fill(c, '#79c267', c => ell(c, .38, -1.12, .32, .15, -.4)); c.restore();
}
function foodArt(c, id, r) {
  c.save(); c.scale(r, r);
  const F = {
    onigiri: () => { fill(c, '#fffaf0', c => { c.moveTo(0, -.95); c.quadraticCurveTo(.35, -.95, 1, .72); c.quadraticCurveTo(1.08, .98, .72, .98); c.lineTo(-.72, .98); c.quadraticCurveTo(-1.08, .98, -1, .72); c.quadraticCurveTo(-.35, -.95, 0, -.95); }); fill(c, '#3f4a45', c => rr(c, -.52, .32, 1.04, .66, [0, 0, .2, .2])); fill(c, '#e9dfcc', c => ell(c, -.3, -.2, .1, .06)); },
    cookie: () => { fill(c, '#d9a066', c => ell(c, 0, 0, 1, .95)); fill(c, '#e8b97f', c => ell(c, -.1, -.1, .85, .8)); for (const [x, y] of [[-.4, -.3], [.3, -.4], [.45, .2], [-.2, .35], [.0, -.02]]) fill(c, '#6b4331', c => ell(c, x, y, .15, .12)); },
    carotte: () => { c.rotate(-.6); fill(c, '#79c267', c => { ell(c, -.15, -.95, .16, .4, .3); ell(c, .15, -.95, .16, .4, -.3); }); fill(c, '#ff9a3c', c => { c.moveTo(-.38, -.7); c.quadraticCurveTo(0, -.9, .38, -.7); c.quadraticCurveTo(.3, .3, 0, 1.15); c.quadraticCurveTo(-.3, .3, -.38, -.7); }); line(c, '#e57d1f', .06, c => { c.moveTo(-.2, -.3); c.lineTo(.05, -.3); c.moveTo(.0, .1); c.lineTo(.2, .1); }); },
    donut: () => { c.fillStyle = '#e9b27a'; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.arc(0, 0, .3, 0, TAU); c.fill('evenodd'); c.fillStyle = '#ff9fbf'; c.beginPath(); c.arc(0, -.04, .85, 0, TAU); c.arc(0, -.04, .36, 0, TAU); c.fill('evenodd'); [['#fff', -.5, -.4], ['#6cc5d9', .5, -.3], ['#ffd35c', .1, -.7], ['#fff', .55, .3], ['#86cf74', -.45, .25]].forEach(([col, x, y], i) => { c.save(); c.translate(x, y); c.rotate(i * 1.3); fill(c, col, c => rr(c, -.12, -.04, .24, .08, .04)); c.restore(); }); },
    soupe: () => { fill(c, '#ffffff', c => { c.globalAlpha = .6; line(c, '#fff', .07, c => { c.moveTo(-.3, -.35); c.quadraticCurveTo(-.5, -.65, -.3, -.95); c.moveTo(.2, -.35); c.quadraticCurveTo(0, -.65, .2, -.95); }); }); fill(c, '#ff9a8d', c => { c.moveTo(-1, -.15); c.quadraticCurveTo(-.9, .95, 0, .95); c.quadraticCurveTo(.9, .95, 1, -.15); c.closePath(); }); fill(c, '#ffcf5c', c => ell(c, 0, -.15, 1, .28)); fill(c, '#ff7d6b', c => { ell(c, -.3, -.15, .12, .08); ell(c, .35, -.12, .1, .07); }); fill(c, '#86cf74', c => ell(c, .05, -.2, .09, .06)); },
    fromage: () => { fill(c, '#ffe58a', c => { c.moveTo(-1, .2); c.lineTo(.9, -.7); c.lineTo(1, .4); c.lineTo(-1, .75); c.closePath(); }); fill(c, '#ffd35c', c => { c.moveTo(-1, .2); c.lineTo(1, .4); c.lineTo(-1, .75); c.closePath(); }); fill(c, '#f2b93f', c => { ell(c, .4, 0, .13, .11); ell(c, -.2, .45, .1, .08); ell(c, .7, .24, .08, .07); }); },
    glace: () => { fill(c, '#e8b676', c => { c.moveTo(-.6, .0); c.lineTo(.6, 0); c.lineTo(0, 1.15); c.closePath(); }); line(c, '#cf9657', .05, c => { c.moveTo(-.3, .05); c.lineTo(.2, .65); c.moveTo(.3, .05); c.lineTo(-.2, .65); }); fill(c, '#9be3d0', c => ell(c, 0, -.1, .66, .42)); fill(c, '#ffb0cf', c => ell(c, 0, -.62, .55, .45)); fill(c, '#ff5f6d', c => ell(c, .08, -1.12, .13, .13)); fill(c, 'rgba(255,255,255,.5)', c => ell(c, -.25, -.75, .12, .07, -.5)); },
    gateau: () => { fill(c, '#fff1d6', c => rr(c, -1, -.15, 2, .95, .18)); fill(c, '#ff9fbf', c => { c.moveTo(-1.02, -.1); c.quadraticCurveTo(-1, -.7, -.3, -.5); c.quadraticCurveTo(.5, -.75, 1.02, -.1); c.quadraticCurveTo(.8, .15, .6, -.05); c.quadraticCurveTo(.3, .3, 0, -.02); c.quadraticCurveTo(-.4, .3, -.6, -.05); c.quadraticCurveTo(-.85, .15, -1.02, -.1); }); fill(c, '#ff5f6d', c => ell(c, 0, -.72, .22, .2)); line(c, '#79c267', .06, c => { c.moveTo(0, -.9); c.lineTo(.1, -1.05); }); fill(c, '#e9b27a', c => rr(c, -1, .62, 2, .18, .06)); },
    champignon: () => { fill(c, '#fff4e0', c => rr(c, -.36, -.05, .72, 1, .22)); fill(c, '#ff6f61', c => { c.moveTo(-1, .05); c.quadraticCurveTo(-1, -1, 0, -1); c.quadraticCurveTo(1, -1, 1, .05); c.closePath(); }); fill(c, '#fff', c => { ell(c, -.4, -.4, .17, .13); ell(c, .15, -.62, .15, .12); ell(c, .5, -.2, .13, .1); }); },
    poisson: () => { fill(c, '#ff7d6b', c => { c.moveTo(-.55, 0); c.lineTo(-1.05, -.4); c.lineTo(-1.05, .4); c.closePath(); }); fill(c, '#ff9a5c', c => ell(c, .05, 0, .78, .5)); fill(c, '#ffd0a8', c => ell(c, .1, .18, .55, .2)); fill(c, '#ff7d6b', c => { c.moveTo(-.1, -.4); c.lineTo(.2, -.75); c.lineTo(.4, -.4); c.closePath(); }); fill(c, '#fff', c => ell(c, .45, -.1, .13, .13)); fill(c, INK, c => ell(c, .48, -.1, .07, .07)); line(c, 'rgba(255,255,255,.5)', .04, c => { c.moveTo(-.15, -.15); c.quadraticCurveTo(0, 0, -.15, .15); }); },
    miel: () => { fill(c, '#f2b93f', c => rr(c, -.72, -.5, 1.44, 1.45, .35)); fill(c, '#ffd35c', c => rr(c, -.62, -.4, .5, 1.2, .2)); fill(c, '#a97850', c => rr(c, -.55, -.85, 1.1, .4, .12)); fill(c, '#fff3d6', c => ell(c, .05, .3, .45, .38)); fill(c, '#e0a93c', c => ell(c, .05, .3, .22, .2)); fill(c, '#f2b93f', c => { c.moveTo(-.3, -.5); c.quadraticCurveTo(-.3, -.1, -.2, -.1); c.quadraticCurveTo(-.1, -.1, -.1, -.5); }); },
    pizza: () => { fill(c, '#f3c27a', c => { c.moveTo(-1, -.6); c.quadraticCurveTo(0, -1.2, 1, -.6); c.lineTo(0, 1.05); c.closePath(); }); fill(c, '#ffd35c', c => { c.moveTo(-.85, -.5); c.quadraticCurveTo(0, -.95, .85, -.5); c.lineTo(0, .85); c.closePath(); }); for (const [x, y] of [[-.35, -.4], [.35, -.4], [0, .15]]) fill(c, '#e8584d', c => ell(c, x, y, .16, .16)); fill(c, '#79c267', c => ell(c, .0, -.55, .07, .05)); },
    sushi: () => { fill(c, '#fffaf0', c => rr(c, -.95, -.35, 1.9, 1.1, .4)); fill(c, '#ff8e7a', c => rr(c, -.9, -.6, 1.8, .55, .25)); line(c, '#ffc2b5', .05, c => { c.moveTo(-.5, -.45); c.lineTo(-.3, -.15); c.moveTo(0, -.5); c.lineTo(.2, -.15); c.moveTo(.5, -.45); c.lineTo(.7, -.15); }); fill(c, '#34503f', c => rr(c, -.12, -.6, .24, 1.35, .05)); },
    crepe: () => { fill(c, '#f2c98a', c => ell(c, 0, .3, 1.05, .42)); fill(c, '#ffe0a8', c => ell(c, 0, .22, .92, .34)); fill(c, '#6b4331', c => { c.moveTo(-.6, .15); c.quadraticCurveTo(-.2, -.1, .1, .15); c.quadraticCurveTo(.4, .4, .7, .2); c.quadraticCurveTo(.3, .5, -.2, .5); c.closePath(); }); fill(c, '#ff6f61', c => ell(c, .05, -.05, .2, .2)); },
    pomme: () => { fill(c, '#e8584d', c => { c.moveTo(0, -.7); c.bezierCurveTo(.9, -1, 1.1, .1, .6, .8); c.quadraticCurveTo(0, 1.1, -.6, .8); c.bezierCurveTo(-1.1, .1, -.9, -1, 0, -.7); }); fill(c, 'rgba(255,255,255,.5)', c => ell(c, -.4, -.2, .15, .25, .4)); line(c, '#6b4331', .09, c => { c.moveTo(0, -.7); c.lineTo(.08, -1.05); }); fill(c, '#79c267', c => ell(c, .3, -.9, .3, .14, -.4)); },
    banane: () => { fill(c, '#ffe05c', c => { c.moveTo(-.95, -.3); c.quadraticCurveTo(0, 1.25, .95, -.5); c.quadraticCurveTo(.85, -.05, 0, .35); c.quadraticCurveTo(-.55, .25, -.95, -.3); }); fill(c, '#6b4331', c => ell(c, .95, -.5, .08, .08)); fill(c, 'rgba(255,255,255,.4)', c => ell(c, -.2, .35, .4, .06, .2)); },
    fraise: () => { fill(c, '#ff5f6f', c => { c.moveTo(0, 1.05); c.bezierCurveTo(-1.1, .4, -1, -.6, 0, -.6); c.bezierCurveTo(1, -.6, 1.1, .4, 0, 1.05); }); for (const [x, y] of [[-.4, -.1], [.4, -.1], [0, .15], [-.2, .55], [.2, .55]]) fill(c, '#ffe58a', c => ell(c, x, y, .06, .09)); fill(c, '#79c267', c => { ell(c, -.3, -.62, .28, .12, .3); ell(c, .3, -.62, .28, .12, -.3); ell(c, 0, -.7, .12, .2); }); },
    brochette: () => { line(c, '#c98f5f', .07, c => { c.moveTo(-1, .8); c.lineTo(1, -.8); }); for (const [x, y, col] of [[-.6, .5, '#e8584d'], [-.2, .2, '#79c267'], [.2, -.1, '#ffb03a'], [.6, -.4, '#e8584d']]) fill(c, col, c => ell(c, x, y, .3, .28)); },
    ramen: () => { fill(c, '#fff', c => { c.moveTo(-1, 0); c.quadraticCurveTo(-.9, 1.05, 0, 1.05); c.quadraticCurveTo(.9, 1.05, 1, 0); c.closePath(); }); fill(c, '#ffd978', c => ell(c, 0, 0, 1, .3)); line(c, '#f2b93f', .05, c => { c.moveTo(-.6, -.05); c.quadraticCurveTo(-.3, .2, 0, -.05); c.quadraticCurveTo(.3, .2, .6, -.05); }); fill(c, '#fffaf0', c => ell(c, -.35, -.08, .2, .13)); fill(c, '#ffb03a', c => ell(c, -.35, -.08, .08, .06)); fill(c, '#79c267', c => ell(c, .4, -.05, .15, .08)); line(c, '#a97850', .05, c => { c.moveTo(.3, -.9); c.lineTo(.8, .0); c.moveTo(.5, -.95); c.lineTo(.95, -.1); }); },
    croissant: () => { fill(c, '#e0a458', c => { c.moveTo(-1.05, .4); c.quadraticCurveTo(-.9, -.4, -.3, -.5); c.quadraticCurveTo(0, -.8, .3, -.5); c.quadraticCurveTo(.9, -.4, 1.05, .4); c.quadraticCurveTo(.6, .15, .5, .5); c.quadraticCurveTo(0, .1, -.5, .5); c.quadraticCurveTo(-.6, .15, -1.05, .4); }); line(c, '#b87d3a', .05, c => { c.moveTo(-.3, -.45); c.lineTo(-.4, .25); c.moveTo(.3, -.45); c.lineTo(.4, .25); c.moveTo(0, -.6); c.lineTo(0, .1); }); fill(c, 'rgba(255,255,255,.35)', c => ell(c, -.2, -.3, .25, .08, -.3)); },
    popcorn: () => { fill(c, '#fff', c => { c.moveTo(-.7, -.1); c.lineTo(.7, -.1); c.lineTo(.5, 1); c.lineTo(-.5, 1); c.closePath(); }); for (const x of [-.4, 0, .4]) fill(c, '#ff6f61', c => rr(c, x - .1, -.1, .2, 1.1, .04)); for (const [x, y] of [[-.4, -.3], [0, -.5], [.4, -.3], [-.2, -.15], [.2, -.2]]) fill(c, '#fff7d6', c => ell(c, x, y, .26, .24)); },
    muffin: () => { fill(c, '#c98f5f', c => { c.moveTo(-.7, .1); c.lineTo(.7, .1); c.lineTo(.5, 1); c.lineTo(-.5, 1); c.closePath(); }); for (const x of [-.3, 0, .3]) line(c, 'rgba(0,0,0,.12)', .04, c => { c.moveTo(x, .15); c.lineTo(x * .8, .95); }); fill(c, '#a9714b', c => { ell(c, 0, -.2, .95, .55); }); for (const [x, y] of [[-.4, -.3], [.1, -.5], [.4, -.15]]) fill(c, '#fff', c => ell(c, x, y, .1, .08)); fill(c, '#e8584d', c => ell(c, 0, -.78, .14, .14)); },
    pasteque: () => { fill(c, '#79c267', c => { c.moveTo(-1, -.3); c.quadraticCurveTo(0, 1.4, 1, -.3); c.closePath(); }); fill(c, '#ff5f6f', c => { c.moveTo(-.88, -.3); c.quadraticCurveTo(0, 1.15, .88, -.3); c.closePath(); }); for (const [x, y] of [[-.35, .05], [0, .35], [.35, .05]]) fill(c, '#2c2a3e', c => ell(c, x, y, .05, .08)); },
    cacao: () => { fill(c, '#fff', c => { c.moveTo(-.7, -.4); c.lineTo(.7, -.4); c.quadraticCurveTo(.7, 1, 0, 1); c.quadraticCurveTo(-.7, 1, -.7, -.4); }); line(c, '#fff', .12, c => { c.moveTo(.7, -.1); c.quadraticCurveTo(1.2, .05, .7, .5); }); fill(c, '#6b4331', c => ell(c, 0, -.4, .7, .14)); fill(c, '#fffaf0', c => { ell(c, -.2, -.55, .2, .15); ell(c, .15, -.58, .15, .12); }); line(c, 'rgba(255,255,255,.7)', .06, c => { c.moveTo(-.2, -.95); c.quadraticCurveTo(-.4, -1.2, -.15, -1.4); }); },
    flan: () => { fill(c, '#ffffff', c => ell(c, 0, .72, 1.1, .26)); fill(c, '#ffd978', c => { c.moveTo(-.85, .7); c.quadraticCurveTo(-.85, -.65, 0, -.65); c.quadraticCurveTo(.85, -.65, .85, .7); c.closePath(); }); fill(c, '#c8742c', c => { c.moveTo(-.55, -.3); c.quadraticCurveTo(-.4, -.7, 0, -.68); c.quadraticCurveTo(.45, -.7, .55, -.3); c.quadraticCurveTo(.3, -.15, .15, -.3); c.quadraticCurveTo(-.1, -.1, -.3, -.3); c.quadraticCurveTo(-.45, -.15, -.55, -.3); }); fill(c, 'rgba(255,255,255,.5)', c => ell(c, -.45, .15, .1, .25, .2)); }
  }; (F[id] || F.cookie)(); c.restore();
}
function chili(c, r) { c.save(); c.scale(r, r); fill(c, '#4f8f4a', c => ell(c, -.5, -.75, .38, .2, .6)); fill(c, '#3f7d46', c => { c.moveTo(-.85, -.6); c.quadraticCurveTo(0, -1, .35, 0); c.quadraticCurveTo(.5, .8, 1, 1.05); c.quadraticCurveTo(-.3, 1.2, -.85, -.6); }); line(c, '#fff', .14, c => { c.moveTo(-.4, -.1); c.lineTo(-.15, .1); c.moveTo(.15, -.1); c.lineTo(-.05, .12); }); c.restore(); }
function ballArt(c, r) { fill(c, '#fffaf0', c => ell(c, 0, 0, r, r)); c.save(); c.beginPath(); ell(c, 0, 0, r, r); c.clip(); for (let i = 0; i < 3; i++) { fill(c, ['#ff7d6b', '#ffd35c', '#6cc5d9'][i], c => { c.moveTo(0, 0); c.arc(0, 0, r * 1.1, i * 2.094, i * 2.094 + 1.047); }); } c.restore(); fill(c, '#fffaf0', c => ell(c, 0, 0, r * .26, r * .26)); }
function plant(c, k, g, sad) { // pied en 0,0 ; y vers le bas
  if (g < .04) { fill(c, '#7b5a3d', c => ell(c, 0, -.02, .05, .035)); return; }
  const h = .18 + g * .62; c.save(); c.rotate(Math.sin(T * 2 + k) * .04 + (sad ? .3 : 0));
  line(c, sad ? '#b5a865' : '#5fa860', .06, c => { c.moveTo(0, 0); c.quadraticCurveTo(.04, -h / 2, 0, -h); });
  for (let i = 0; i < 1 + g * 3; i++) { const s = i % 2 ? 1 : -1; fill(c, sad ? '#c6b96f' : '#86cf74', c => ell(c, s * .14, -h * (.3 + i * .2), .15, .07, -s * .5)); }
  if (g > .7) { c.translate(0, -h); fruit(c, k + (k === 2 ? 1 : 0), .1 + (g - .7) * .4); } c.restore();
}
function piece(c, w, h, kind) {
  if (kind === 'mur') { fill(c, '#e9bd8b', c => rr(c, -w / 2, -h / 2, w, h, .06)); line(c, '#d39d68', .035, c => { for (const k of [-.2, .12]) { c.moveTo(-w / 2 + .05, h * k); c.lineTo(w / 2 - .05, h * k); } }); }
  else if (kind === 'poutre') { fill(c, '#c98f5f', c => rr(c, -w / 2, -h / 2, w, h, .09)); fill(c, '#dcab7a', c => rr(c, -w / 2 + .08, -h / 2 + .04, w - .16, h * .3, .03)); }
  else { fill(c, '#ff7d6b', c => { c.moveTo(-w / 2 - .08, h / 2); c.lineTo(w / 2 + .08, h / 2); c.lineTo(.14, -h / 2); c.lineTo(-.14, -h / 2); }); line(c, '#ffa797', .07, c => { for (const y of [.12, .42, .7]) { const s = .14 + (w / 2 - .14) * y - .1; c.moveTo(-s, -h / 2 + h * y); c.lineTo(s, -h / 2 + h * y); } }); fill(c, '#fff3cf', c => ell(c, 0, h * .12, .15, .15)); }
}
function houseBits(c, n) { // maison posée en 0,0 pour la prairie
  if (n >= 3) { fill(c, '#fff0d2', c => c.rect(-.8, -.9, 1.6, .9)); if (n >= 6) fill(c, '#ffe7bf', c => c.rect(-.62, -2.04, 1.24, .9)); }
  for (let i = 0; i < n; i++) { const d = PIECES[i]; c.save(); c.translate(d[0], -(d[3] + d[2] / 2)); piece(c, d[1], d[2], d[4]); c.restore(); }
  if (n >= 3) { fill(c, '#8f5d4a', c => { c.roundRect(-.26, -.66, .52, .66, [.26, .26, 0, 0]); }); fill(c, '#ffd35c', c => ell(c, .13, -.3, .04, .04)); }
  if (n >= 6) { fill(c, isNight() ? '#ffdf7e' : '#9fdcec', c => rr(c, -.26, -1.86, .52, .5, .1)); line(c, '#c98f5f', .05, c => { c.moveTo(0, -1.86); c.lineTo(0, -1.36); c.moveTo(-.26, -1.61); c.lineTo(.26, -1.61); }); }
}
function wheel(c, r) { fill(c, '#54405f', c => ell(c, 0, 0, r, r)); fill(c, '#ffd35c', c => ell(c, 0, 0, r * .6, r * .6)); line(c, '#e0a93c', r * .13, c => { for (let i = 0; i < 3; i++) { const t = i * 1.047; c.moveTo(-Math.cos(t) * r * .5, -Math.sin(t) * r * .5); c.lineTo(Math.cos(t) * r * .5, Math.sin(t) * r * .5); } }); fill(c, '#54405f', c => ell(c, 0, 0, r * .16, r * .16)); }
function chassis(c, s, rider) {
  const h = s.base / 2 + .18; if (rider) { c.save(); c.translate(-.05, -.5); mochi(c, rider); c.restore(); }
  fill(c, '#4fb3c8', c => rr(c, -h, -.19, h * 2, .38, .17)); fill(c, '#7fd0df', c => rr(c, -h + .1, -.15, h * 2 - .2, .11, .05));
  fill(c, '#54405f', c => rr(c, s.bal * s.base / 2 * .8 - .16, -.02, .32, .16, .05)); fill(c, '#fff1b8', c => ell(c, h - .06, -.02, .07, .09));
}

/* Activités */
const face = (e, d = {}) => e.fell ? { eye: 'dizzy', mouth: 'o' } : d;
const VIEW = { walk: [6.4, 5], jump: [8.6, 5.4], catch: [7, 7.6], ball: [9.6, 6], field: [9.8, 5], house: [7.4, 6.6], car: [9, 6], drive: [9.6, 6.4], fish: [9, 7.6], rocket: [9.6, 7.6], xylo: [9.6, 7.2], bridge: [14, 6.2], swing: [12.5, 7], crepe: [8, 6.4], garden: [10.5, 6.2], juggle: [9.5, 7], mail: [10.5, 6], fire: [11, 6.4], pot: [10, 6.4], duel: [10, 6] };
function camOf(id, e) {
  if (id === 'pot' || id === 'duel' || id === 'land' || id.startsWith('w_')) return [0, 0];
  if (id === 'crepe' || id === 'garden' || id === 'juggle') return [0, 0]; if (id === 'mail') return [4.2, 0]; if (id === 'fire') return [1.7, 0];
  if (id === 'fish') return [1.6, -2.6]; if (id === 'rocket' || id === 'xylo') return [0, 0]; if (id === 'bridge') return [4.5, -1.6];
  if (id === 'swing') return [e.rel ? clamp(e.b.getPosition().x * .55 + 1.5, 1, 7) : 1.8, 0];
  if (id === 'walk') return [e.body.getPosition().x + .9, 0]; if (id === 'jump') return [e.b.getPosition().x + 2.2, 0];
  if (id === 'catch') return [0, 0]; if (id === 'ball') { const m = (e.b.getPosition().x + e.ball.getPosition().x) / 2, h = Math.min(6.8, W / S / 2 - .2); return [h >= 6.8 ? .6 : clamp(m, -6.4 + h, 7.6 - h), 0]; }
  if (id === 'field') return [.7, 0]; if (id === 'house') return [0, 0]; const p = e.c.getPosition(); return [p.x + 2, Math.min(e.yAt(p.x), e.yAt(p.x + 3)) - .2];
}
const lf2 = () => '#6fc46a';
const DRAW = {
  fish(e) {
    const wl = Y(0), x0 = X(-.2), hk = e.hook.getPosition(), p = e.tx;
    const wg = cx.createLinearGradient(0, wl, 0, H); wg.addColorStop(0, '#74d3e6'); wg.addColorStop(1, '#2f7fb0'); cx.fillStyle = wg; cx.fillRect(x0, wl, W - x0, H - wl);
    fill(cx, '#b6985f', c => c.rect(x0 - S * .35, wl, S * .35 + 2, H - wl)); line(cx, 'rgba(255,255,255,.85)', 3, c => { for (let x = x0; x <= W + 8; x += 8) c[x === x0 ? 'moveTo' : 'lineTo'](x, wl + Math.sin(x * .04 + T * 2) * 2.2); });
    cx.globalAlpha = .35; for (let i = 0; i < 9; i++) { const x = x0 + hash(i) * (W - x0), y = wl + ((hash(i + 3) * 5 - T * .4 * (1 + hash(i)) + 50) % 5) * S * .8 + 10; fill(cx, '#fff', c => ell(c, x, H - ((y - wl) % (H - wl)) , 2 + hash(i) * 2.5, 2 + hash(i) * 2.5)); } cx.globalAlpha = 1;
    at(cx, -2.45, 0, 0, c => { fill(c, '#c98f5f', c => rr(c, -1.4, -.06, 2.8, .16, .05)); fill(c, '#a97850', c => { rr(c, -1.2, .1, .14, 1.2, .03); rr(c, .9, .1, .14, 1.2, .03); }); });
    for (const f of e.fishes) if (!f.dead) at(cx, f.x, f.y, 0, c => { c.scale(f.vx >= 0 ? 1 : -1, 1); fishArt(c, f.gold); });
    shadow(-1.9, 0, .45); line(cx, '#8a6a4f', S * .07, c => { c.moveTo(X(-1.5), Y(.55)); c.quadraticCurveTo(X((-1.5 + p) / 2), Y(1.95), X(p), Y(1.6)); });
    line(cx, 'rgba(255,255,255,.95)', 1.7, c => { c.moveTo(X(p), Y(1.6)); c.lineTo(X(hk.x), Y(hk.y)); }); at(cx, hk.x, hk.y, 0, c => { fill(c, '#ff7d6b', c => ell(c, 0, 0, .09, .09)); fill(c, '#fff', c => ell(c, 0, -.03, .06, .03)); line(c, '#8d7a99', .035, c => c.arc(0, .12, .07, 0, 3.4)); });
    at(cx, -1.9, .5, 0, c => mochi(c, me({ r: .48, look: [1, .5], sway: -.4, arm: 1, eye: e.caught && e.t - (e.lastc || -9) < 1 ? 'happy' : 'open', mouth: 'smile' })));
  },
  rocket(e) {
    const gl = Y(0); fill(cx, '#4a4670', c => c.rect(0, gl, W, H - gl)); fill(cx, '#bdb6d6', c => c.rect(0, gl + 3, W, H - gl)); for (let i = 0; i < 14; i++) fill(cx, '#a49cc4', c => ell(c, hash(i) * W, gl + 14 + hash(i + 4) * (H - gl) * .8, 12 + hash(i + 9) * 22, 4 + hash(i) * 7));
    fill(cx, '#6cc5d9', c => ell(c, W * .2, H * .22, 34, 34)); fill(cx, '#86cf74', c => { ell(c, W * .2 - 9, H * .22 - 6, 12, 10); ell(c, W * .2 + 12, H * .22 + 8, 9, 7); });
    const px = e.padx; at(cx, px, 0, 0, c => { fill(c, '#ff7d6b', c => rr(c, -1.1, -.13, 2.2, .13, .04)); for (let i = -4; i < 4; i++) fill(c, i % 2 ? '#fffaf0' : '#ff7d6b', c => c.rect(i * .27, -.13, .27, .13)); fill(c, Math.sin(T * 6) > 0 ? '#ffd35c' : '#fff3c0', c => { ell(c, -1.02, -.16, .07, .06); ell(c, 1.02, -.16, .07, .06); }); });
    if (e.state === 'fly') at(cx, px, 1.0 + Math.sin(T * 4) * .08, 0, c => fill(c, '#ffd35c', c => { c.moveTo(-.2, -.15); c.lineTo(.2, -.15); c.lineTo(0, .1); c.closePath(); }));
    const p = e.b.getPosition(), a = e.b.getAngle(), crashed = e.state === 'wait' && !e.on; shadow(p.x, 0, .4, Math.max(0, p.y - .5));
    at(cx, p.x, p.y, a, c => { rocketArt(c, e.flame); c.save(); c.beginPath(); c.arc(0, -.06, .12, 0, TAU); c.clip(); c.translate(0, -.04); mochi(c, me({ r: .105, stage: 0, scarf: false, eye: crashed ? 'dizzy' : e.flame ? 'wow' : 'open', mouth: crashed ? 'o' : e.flame ? 'open' : 'smile' })); c.restore(); }, 1.35);
    at(cx, p.x + .7, p.y, 0, c => { fill(c, 'rgba(67,48,79,.3)', c => rr(c, 0, -.35, .1, .7, .05)); fill(c, e.fuel < .25 ? '#ff7d6b' : '#ffd35c', c => rr(c, 0, .35 - .7 * e.fuel, .1, Math.max(.06, .7 * e.fuel), .05)); });
  },
  crepe(e) {
    const px = e.px, yp = e.yp, cook = e.air ? e.mouth : 0;
    at(cx, px - 1.02, .58, 0, c => mochi(c, me({ r: .52, look: [1, -.3], arm: e.air ? 1 : .3, hat: 0, eye: e.air ? 'wow' : 'open', mouth: e.air ? 'o' : 'smile' })));
    at(cx, px, yp, 0, c => { line(c, '#7a5a40', .12, c => { c.moveTo(-.5, 0); c.lineTo(-1.0, .08); }); fill(c, '#3b3a46', c => ell(c, 0, .02, .7, .12)); fill(c, '#55546a', c => ell(c, 0, -.01, .62, .08)); });
    const side = ((Math.floor(e.th / Math.PI + .0) % 2) + 2) % 2;
    at(cx, e.x, e.y, e.air ? e.th : 0, c => { fill(c, side ? '#d9a066' : '#ffe0a8', c => ell(c, 0, 0, .46, .08)); fill(c, side ? '#b87d3a' : '#f2c98a', c => ell(c, 0, .03, .44, .045)); });
    at(cx, 2.7, 0, 0, c => { fill(c, '#a97850', c => rr(c, -.8, -.9, 1.6, .9, .1)); fill(c, '#c98f5f', c => rr(c, -.85, -.98, 1.7, .14, .06)); for (let i = 0; i < e.nt; i++) { fill(c, '#ffe0a8', c => ell(c, 0, -1.08 - i * .06, .4, .06)); fill(c, '#d9a066', c => ell(c, 0, -1.05 - i * .06, .38, .03)); } });
    at(cx, 0, 5.7, 0, c => { for (let i = 0; i < 6; i++) fill(c, i < e.nt ? '#ffd35c' : 'rgba(255,255,255,.55)', c => ell(c, (i - 2.5) * .5, 0, .17, .17)); });
  },
  garden(e) {
    for (const f of e.fl) at(cx, f.x, 0, 0, c => {
      const wilt = f.th && f.w < 6, d = wilt ? .22 : 0, col = ['#ff8fb5', '#ffb03a', '#b69bf0', '#ff6f61', '#6cc5d9'][((f.x * 2 + 5) | 0) % 5];
      line(c, wilt ? '#8aa86a' : '#5faa56', .1, c => { c.moveTo(0, 0); c.quadraticCurveTo(d * 1.2, -.5, d * 2, -.9); }); fill(c, wilt ? '#8aa86a' : '#79c267', c => { ell(c, -.2, -.3, .22, .09, -.5); ell(c, .22 + d * .3, -.4, .22, .09, .5); });
      c.save(); c.translate(d * 2, -.98); if (wilt) c.rotate(.5); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * TAU / 6); fill(c, wilt ? '#b9a7a0' : col, c => ell(c, 0, -.22, .13, .2)); c.restore(); } fill(c, wilt ? '#d9c9a0' : '#ffd35c', c => ell(c, 0, 0, .13, .13)); if (!wilt) { fill(c, '#2c2a3e', c => { ell(c, -.05, -.02, .02, .03); ell(c, .05, -.02, .02, .03); }); } c.restore();
      if (f.th) for (let i = 0; i < 6; i++) fill(c, i < f.w ? '#6cc5d9' : 'rgba(255,255,255,.55)', c => ell(c, (i - 2.5) * .17, .3, .05, .05)); });
    const pour = e.pour;
    at(cx, e.cx - .1, .55, 0, c => mochi(c, me({ r: .45, look: [1, -.4], arm: 1, eye: 'open', mouth: pour ? 'open' : 'smile' })));
    at(cx, e.cx + .25, 1.5, pour ? -.45 : 0, c => { fill(c, '#6cc5d9', c => rr(c, -.4, -.3, .7, .55, .12)); fill(c, '#8fdcec', c => rr(c, -.34, -.26, .3, .4, .1)); line(c, '#6cc5d9', .1, c => { c.moveTo(.3, 0); c.lineTo(.62, -.22); }); line(c, '#4aa6bd', .06, c => { c.moveTo(-.4, -.05); c.quadraticCurveTo(-.7, -.2, -.4, -.3); }); });
    for (const d of e.drops) at(cx, d.x, d.y, 0, c => fill(c, '#6cc5d9', c => ell(c, 0, 0, .05, .08)));
    at(cx, -4.1, 5.5, 0, c => { fill(c, 'rgba(255,255,255,.55)', c => rr(c, 0, 0, 1.6, .22, .1)); fill(c, '#6cc5d9', c => rr(c, 0, 0, 1.6 * e.tank / 110, .22, .1)); });
  },
  juggle(e) {
    at(cx, 0, 0, 0, c => { fill(c, '#b8584d', c => rr(c, -4.6, -.14, 9.2, .14, .05)); });
    at(cx, e.px, .52, 0, c => mochi(c, me({ r: .5, look: [0, -.8], arm: 1, eye: e.swing > .2 ? 'happy' : 'open', mouth: e.swing > .2 ? 'open' : 'smile', hat: '#9b7be0' })));
    at(cx, e.px, e.py - .02 + e.swing * .1, 0, c => { fill(c, '#ffd35c', c => rr(c, -.55, -.05, 1.1, .1, .05)); });
    at(cx, 0, e.tgt, 0, c => { c.globalAlpha = .6; c.setLineDash([.12, .12]); line(c, '#fff', .04, c => { c.moveTo(-4.2, 0); c.lineTo(4.2, 0); }); c.setLineDash([]); fill(c, '#ffd35c', c => starP(c, .18)); });
    at(cx, e.bx, e.by, e.t * 3, c => ballArt(c, .2));
    at(cx, 0, 6.3, 0, c => { c.fillStyle = '#fff'; c.font = '700 .5px Grandstander,sans-serif'; c.textAlign = 'center'; c.fillText(String(e.nb), 0, 0); });
  },
  mail(e) {
    at(cx, e.d, 0, 0, c => { fill(c, '#8d6b4f', c => rr(c, -.06, -.95, .12, .95, .03)); fill(c, '#e8584d', c => rr(c, -.4, -1.35, .8, .5, .2)); fill(c, '#c94545', c => rr(c, -.3, -1.2, .6, .08, .03)); fill(c, '#fff', c => rr(c, .25, -1.55, .08, .4, .02)); fill(c, '#ffd35c', c => rr(c, .3, -1.6, .22, .14, .04)); if (e.res) { c.font = '700 .45px Grandstander,sans-serif'; c.textAlign = 'center'; c.fillStyle = e.res > 0 ? '#79c267' : '#e8584d'; c.fillText(e.res > 0 ? '✓' : '✗', 0, -1.75); } });
    at(cx, 0, .5, 0, c => mochi(c, me({ r: .5, look: [1, .2], arm: e.st === 1 ? 1 : .2, eye: 'open', mouth: e.st === 1 ? 'o' : 'smile', hat: '#5c8de6' })));
    fill(cx, '#7a5a40', c => { }); if (e.pos) at(cx, e.pos.x, e.pos.y, Math.atan2(e.pos.vy, e.pos.vx), c => { fill(c, '#fff', c => rr(c, -.16, -.1, .32, .2, .03)); line(c, '#e8584d', .03, c => { c.moveTo(-.16, -.1); c.lineTo(0, .02); c.lineTo(.16, -.1); }); });
    for (let i = 0; i < 3; i++) at(cx, 0.6 + i * .2, 5.2 - i * .22, 0, c => { c.globalAlpha = .75; const w = e.wnd; line(c, '#fff', .05, c => { c.moveTo(0, 0); c.lineTo(w * .5, 0); c.lineTo(w * .5 - Math.sign(w) * .1, -.07); c.moveTo(w * .5, 0); c.lineTo(w * .5 - Math.sign(w) * .1, .07); }); });
    at(cx, 2.2, 5.7, 0, c => { for (let i = 0; i < 6; i++) fill(c, i < e.k - (e.st === 0 ? 1 : 0) ? (i < e.score ? '#79c267' : '#e8584d') : 'rgba(255,255,255,.55)', c => ell(c, i * .45, 0, .15, .15)); });
  },
  fire(e) {
    at(cx, 4.8, 0, 0, c => { fill(c, '#d98d6e', c => rr(c, -1.8, -4.4, 3.6, 4.4, .08)); fill(c, '#c0735a', c => rr(c, -2, -4.7, 4, .4, .1)); for (const [x, y] of [[-1, -1.6], [.5, -1.6], [-1, -3.2], [.5, -3.2]]) { fill(c, '#7fb6d6', c => rr(c, x - .3, y - .5, .9, .9, .1)); fill(c, 'rgba(255,255,255,.4)', c => rr(c, x - .22, y - .42, .3, .7, .08)); } fill(c, '#7a5a40', c => rr(c, -.15, -1.2, .8, 1.2, .1)); });
    for (const f of e.fl) if (!f.out) at(cx, f.x, f.y, 0, c => { const k = .35 + f.hp * .65, w = Math.sin(T * 12 + f.x * 5) * .06; c.scale(k, k); fill(c, '#ff7d3a', c => { c.moveTo(0, .45); c.bezierCurveTo(-.55 + w, .4, -.5, -.2, -.1, -.45 - w); c.bezierCurveTo(-.05, -.15, .2, -.2, .15, -.7 + w); c.bezierCurveTo(.5, -.2, .6 + w, .35, 0, .45); }); fill(c, '#ffd35c', c => { c.moveTo(0, .4); c.bezierCurveTo(-.3, .3, -.25, -.05, 0, -.25); c.bezierCurveTo(.3, -.05, .3, .3, 0, .4); }); fill(c, '#2c2a3e', c => { ell(c, -.1, .12, .03, .04); ell(c, .1, .12, .03, .04); }); });
    at(cx, e.nx - .3, .52, 0, c => mochi(c, me({ r: .5, look: [1, .3], arm: 1, eye: 'open', mouth: e.spray ? 'open' : 'smile', hat: '#e8584d' })));
    at(cx, e.nx + .2, e.ny, e.ang, c => { fill(c, '#e8584d', c => rr(c, 0, -.1, .6, .2, .08)); fill(c, '#ffd35c', c => rr(c, .5, -.13, .16, .26, .05)); });
    for (const d of e.drops) at(cx, d.x, d.y, 0, c => fill(c, '#6cc5d9', c => ell(c, 0, 0, .06, .06)));
    at(cx, -3.4, 5.6, 0, c => { fill(c, 'rgba(255,255,255,.55)', c => rr(c, 0, 0, 1.6, .22, .1)); fill(c, '#6cc5d9', c => rr(c, 0, 0, 1.6 * e.tank / 170, .22, .1)); });
  },
  xylo(e) {
    const bars = e.bars, tk = e.mel[Math.min(e.idx, 4)];
    for (const b of bars) at(cx, b.x, 0, 0, c => { fill(c, '#a97850', c => { rr(c, -.3, -b.getPosition().y, .06, b.getPosition().y, .02); rr(c, .24, -b.getPosition().y, .06, b.getPosition().y, .02); }); });
    for (const b of bars) { const k = b.k, y = b.getPosition().y; at(cx, b.x, y, 0, c => { fill(c, NOTE[k], c => rr(c, -.46, -.1, .92, .2, .07)); fill(c, 'rgba(255,255,255,.45)', c => rr(c, -.4, -.08, .8, .05, .03)); fill(c, 'rgba(0,0,0,.18)', c => { ell(c, -.34, 0, .03, .03); ell(c, .34, 0, .03, .03); }); if (k === tk && e.idx < 5) { c.translate(0, -.5 - Math.abs(Math.sin(T * 5)) * .18); fill(c, '#ff5f86', c => { c.moveTo(-.14, -.12); c.lineTo(.14, -.12); c.lineTo(0, .1); c.closePath(); }); } }); }
    at(cx, 0, 5.9, 0, c => { for (let i = 0; i < 5; i++) { fill(c, i < e.idx ? NOTE[e.mel[i]] : 'rgba(255,255,255,.5)', c => ell(c, (i - 2) * .55 + 3.4, .55, .2, .2)); if (i < e.idx) fill(c, '#fff', c => ell(c, (i - 2) * .55 + 3.34, .5, .05, .05)); } });
    const wx_ = e.nw; for (let i = 0; i < 3; i++) at(cx, -3.6 + i * .2, 6.35 - i * .22, 0, c => { c.globalAlpha = .75; line(c, '#fff', .05, c => { c.moveTo(0, 0); c.lineTo(wx_ * .5, 0); c.lineTo(wx_ * .5 - Math.sign(wx_) * .1, -.07); c.moveTo(wx_ * .5, 0); c.lineTo(wx_ * .5 - Math.sign(wx_) * .1, .07); }); });
    at(cx, e.cx, 5.55, 0, c => { fill(c, '#fffdf6', c => { ell(c, 0, .1, .55, .2); ell(c, -.3, -.02, .28, .22); ell(c, .3, 0, .3, .22); }); mochi(c, me({ r: .3, look: [0, 1], arm: 1, eye: 'open', mouth: e.ball ? 'smile' : 'open' })); });
    if (!e.ball) at(cx, e.cx, 5.05, 0, c => ballArt(c, .15)); else { const q = e.ball.getPosition(); at(cx, q.x, q.y, e.ball.getAngle(), c => ballArt(c, .15)); }
  },
  bridge(e) {
    const x0 = X(0), x1 = X(BG), wl = Y(0) + 1; const wg = cx.createLinearGradient(0, wl, 0, H); wg.addColorStop(0, '#74d3e6'); wg.addColorStop(1, '#2f7fb0'); cx.fillStyle = wg; cx.fillRect(x0, wl, x1 - x0, H - wl);
    fill(cx, '#b6985f', c => { c.rect(x0 - 3, wl, 3, H - wl); c.rect(x1, wl, 3, H - wl); }); line(cx, 'rgba(255,255,255,.7)', 2.5, c => { for (let x = x0; x <= x1; x += 8) c[x === x0 ? 'moveTo' : 'lineTo'](x, Y(-1.4) + Math.sin(x * .05 + T * 2) * 2); });
    for (const b of e.pil) { const p = b.getPosition(); at(cx, p.x, p.y, 0, c => { fill(c, '#a9a2c0', c => rr(c, -.16, -1.5, .32, 3, .05)); fill(c, '#c9c3dc', c => rr(c, -.12, -1.5, .1, 3, .03)); }); }
    for (const b of e.pl) { const p = b.getPosition(); at(cx, p.x, p.y, b.getAngle(), c => { fill(c, '#c98f5f', c => rr(c, -.375, -e.th / 2, .75, e.th, .04)); fill(c, '#e0b185', c => rr(c, -.34, -e.th / 2 + .01, .68, e.th * .3, .02)); line(c, 'rgba(120,70,40,.35)', .02, c => { c.moveTo(-.37, 0); c.lineTo(-.37, 0); }); }); }
    at(cx, BG + 1.6, 0, 0, c => { fill(c, '#a97850', c => rr(c, -.05, -1.8, .1, 1.8, .03)); fill(c, '#ffd35c', c => { c.moveTo(.05, -1.8); c.lineTo(.9, -1.5); c.lineTo(.05, -1.2); }); });
    const p = e.c.getPosition(); shadow(p.x, 0, .4, Math.max(0, p.y));
    at(cx, p.x, p.y, 0, c => mochi(c, me({ r: .4, sq: -.03, look: [1, .3], sway: -.3, eye: e.fell ? 'dizzy' : e.win ? 'happy' : 'open', mouth: e.fell ? 'o' : e.win ? 'open' : 'smile', arm: e.t > .8 ? Math.sin(e.t * 10) * .4 + .4 : 0 })));
  },
  swing(e) {
    const py = e.py, b = e.b.getPosition(), th = e.ang();
    at(cx, 0, 0, 0, c => { fill(c, '#a97850', c => { rr(c, -1.45, -py - .1, .3, py + .1, .08); rr(c, 1.15, -py - .1, .3, py + .1, .08); rr(c, -1.55, -py - .22, 3.1, .22, .08); }); fill(c, 'rgba(255,255,255,.2)', c => { rr(c, -1.4, -py - .05, .08, py, .03); rr(c, 1.2, -py - .05, .08, py, .03); }); const lc = mix(lf2(), '#79c267', .3); });
    fill(cx, '#79c267', c => { ell(c, X(-1.3), Y(py + .5), S * 1.0, S * .75); ell(c, X(1.3), Y(py + .5), S * 1.0, S * .75); });
    const px = e.px, rl = e.rel ? null : 1; const sl = e.rel ? V(Math.sin(th) * e.L, -Math.cos(th) * e.L) : null;
    if (!e.rel) { const cs = Math.cos(th), sn = Math.sin(th), sx = b.x, sy = b.y; line(cx, '#8d6b4f', 2.4, c => { c.moveTo(X(px - .12), Y(py)); c.lineTo(X(sx - .26 * cs), Y(sy + .26 * sn)); c.moveTo(X(px + .12), Y(py)); c.lineTo(X(sx + .26 * cs), Y(sy - .26 * sn)); }); at(cx, sx, sy - .16, -th, c => fill(c, '#e0a96d', c => rr(c, -.36, .1, .72, .1, .04))); }
    for (let i = 2; i <= 16; i += 2) sign(i, i + ' m');
    shadow(b.x, 0, .3, Math.max(0, b.y - .3)); at(cx, b.x, b.y + (e.rel ? 0 : .04), e.rel ? clamp(e.b.getLinearVelocity().y * -.04, -.5, .5) : -th * .6, c => mochi(c, me({ r: .34, look: [1, -.2], arm: 1, sway: -th * .5, eye: e.rel ? 'wow' : 'happy', mouth: e.rel ? 'open' : 'smile' })));
  },
  walk(e) {
    const p = e.body.getPosition();
    for (let i = Math.max(1, Math.floor(p.x - 6)); i < p.x + 9; i++) if (i % 5 === 0) sign(i, i + ' m');
    shadow(p.x, 0, .5);
    const leg = l => { const h = l.up.getPosition(), f = l.ft.getPosition(); line(cx, COLS[G.col][1], S * .17, c => { const t = e.body.getWorldPoint(V(0, -.3)); c.moveTo(X(t.x * .4 + h.x * .6), Y(t.y * .5 + h.y * .5)); c.lineTo(X(f.x), Y(f.y)); }); at(cx, f.x, f.y, l.ft.getAngle(), c => fill(c, COLS[G.col][1], c => ell(c, .05, .01, .21, .1))); };
    cx.globalAlpha = .85; leg(e.legs[0]); cx.globalAlpha = 1; const v = e.body.getLinearVelocity();
    at(cx, p.x, p.y, e.body.getAngle(), c => mochi(c, me({ r: .47, look: [.8, clamp(-v.y * .3, -1, 1)], sway: clamp(-v.x * .12, -.6, .6), arm: Math.sin(e.t * 9) * .5 + .3, ...face(e, { mouth: v.x > 1.4 ? 'open' : 'smile' }) }))); leg(e.legs[1]);
  },
  jump(e) {
    for (const o of e.obst) if (Math.abs(o.x - CAMX) < W / S) {
      if (o.pud) { fill(cx, '#6cc5d9', c => ell(c, X(o.x + o.w / 2), Y(-.06), o.w / 2 * S, S * .13)); fill(cx, '#a5e2ee', c => ell(c, X(o.x + o.w / 2) - 4, Y(-.04), o.w / 3.4 * S, S * .05)); }
      else at(cx, o.x + o.w / 2, 0, 0, c => { fill(c, '#b8835a', c => rr(c, -o.w / 2, -o.h, o.w, o.h + .05, .1)); fill(c, '#86cf74', c => rr(c, -o.w / 2 - .05, -o.h - .04, o.w + .1, .16, .08)); line(c, '#9a6a45', .04, c => { c.moveTo(-o.w / 5, -o.h + .25); c.lineTo(-o.w / 5, -.06); c.moveTo(o.w / 5, -o.h + .3); c.lineTo(o.w / 5, -.1); }); });
    }
    const p = e.b.getPosition(), v = e.b.getLinearVelocity(), up = !e.on; shadow(p.x, 0, .45, Math.max(0, p.y - .45));
    at(cx, p.x, p.y, up ? clamp(v.y * .03, -.2, .2) : 0, c => mochi(c, me({ r: .46, look: [.9, up ? -.5 : 0], sq: up ? clamp(-Math.abs(v.y) * .03, -.15, 0) : .05 + Math.abs(Math.sin(e.t * 11)) * .09, sway: -.35, arm: up ? 1 : 0, ...face(e, { mouth: up ? 'open' : 'smile' }) })));
  },
  catch(e) {
    const tr = s => { at(cx, 3.35 * s, 0, 0, c => { fill(c, '#a97850', c => rr(c, -.2, -6.4, .4, 6.5, .12)); }); for (let i = 0; i < 6; i++) fill(cx, i % 2 ? '#74bf6f' : '#8fd383', c => ell(c, X(3.35 * s + (hash(i) - .5) * 1.5), Y(6.2 + (hash(i + 3) - .5) * 1.5), S * .85, S * .7)); }; tr(-1); tr(1);
    for (const i of e.items) { const q = i.b.getPosition(); shadow(q.x, 0, .22, q.y * .5); at(cx, q.x, q.y, i.b.getAngle(), c => i.bad ? chili(c, .24) : fruit(c, i.k, .25)); }
    const p = e.b.getPosition(), v = e.b.getLinearVelocity(), g = e.pick(false), q = g && g.b.getPosition(), near = q && Math.hypot(q.x - p.x, q.y - p.y) < 1.7; shadow(p.x, 0, .5);
    at(cx, p.x, p.y, -v.x * .025, c => mochi(c, me({ r: .52, look: [q ? clamp(q.x - p.x, -1, 1) : 0, -1], sway: -v.x * .08, sq: Math.abs(Math.sin(e.t * 9)) * .02 * Math.abs(v.x), mouth: near ? 'open' : 'smile', arm: near ? 1 : 0, eye: e.yuck > e.t ? 'dizzy' : 'open' })));
  },
  ball(e) {
    const hedge = (x, w, h) => { for (let i = 0; i < w * 2; i++) fill(cx, i % 2 ? '#5fa860' : '#74bf6f', c => ell(c, X(x + i * .5), Y(h * (.3 + hash(i) * .7)), S * .5, S * .5)); };
    hedge(-8.6, 2.2, 2); const x0 = X(6), x1 = X(7.4), y1 = Y(2.1);
    cx.globalAlpha = .5; line(cx, '#fff', 1.4, c => { for (let i = 0; i <= 6; i++) { c.moveTo(x0 + (x1 - x0) * i / 6, y1); c.lineTo(x0 + (x1 - x0) * i / 6, Y(0)); c.moveTo(x0, y1 + (Y(0) - y1) * i / 6); c.lineTo(x1, y1 + (Y(0) - y1) * i / 6); } }); cx.globalAlpha = 1;
    line(cx, '#fffaf0', S * .12, c => { c.moveTo(x0, Y(0)); c.lineTo(x0, y1); c.lineTo(x1, y1); c.lineTo(x1, Y(0)); }); hedge(7.9, 2.5, 1.6);
    const q = e.ball.getPosition(), p = e.b.getPosition(), v = e.b.getLinearVelocity(); shadow(q.x, gy(e, q.x), .3, q.y * .4); shadow(p.x, gy(e, p.x), .45, Math.max(0, p.y - .5) * .6);
    at(cx, q.x, q.y, e.ball.getAngle(), c => ballArt(c, .33));
    at(cx, p.x, p.y, -v.x * .03, c => mochi(c, me({ r: .46, look: [clamp(q.x - p.x, -1, 1), clamp(p.y - q.y, -1, 1)], sway: -v.x * .1, sq: e.on ? Math.abs(Math.sin(e.t * 10)) * .02 * Math.abs(v.x) : -.08, arm: e.on ? 0 : 1 })));
  },
  field(e) {
    at(cx, e.well, 0, 0, c => { fill(c, '#b9a7c9', c => rr(c, -.42, -.5, .84, .55, .1)); fill(c, '#6cc5d9', c => ell(c, 0, -.48, .36, .09)); line(c, '#a97850', .08, c => { c.moveTo(-.36, -.5); c.lineTo(-.36, -1.3); c.moveTo(.36, -.5); c.lineTo(.36, -1.3); }); fill(c, '#ff7d6b', c => { c.moveTo(-.6, -1.25); c.lineTo(.6, -1.25); c.lineTo(0, -1.7); }); });
    e.plots.forEach((p, i) => { const wet = clamp(p.m, 0, 1); at(cx, p.x, 0, 0, c => { fill(c, `hsl(${25 + wet * 4} ${38 + wet * 8}% ${56 - wet * 30}%)`, c => rr(c, -.5, -.08, 1, .24, .1)); c.translate(0, -.06); plant(c, p.k, p.g, p.g < 1 && (p.m < .12 || p.m > .95)); }); if (p.g < 1) at(cx, p.x, 0, 0, c => { fill(c, 'rgba(67,48,79,.28)', c => rr(c, -.4, .26, .8, .11, .055)); fill(c, p.ok ? '#8fe07e' : p.m >= .85 ? '#5aa8e8' : '#ffb25a', c => rr(c, -.4, .26, .8 * clamp(p.m, .12, 1), .11, .055)); }); });
    for (const d of e.drops) fill(cx, '#4fb3d8', c => ell(c, X(d.x), Y(d.y), 2.6, 4));
    shadow(e.x, 0, .45); at(cx, e.x, .46, -e.v * .02, c => { mochi(c, me({ r: .46, look: [.8, .3], sway: -e.v * .08, sq: Math.abs(Math.sin(e.t * 9)) * .02 * Math.abs(e.v), mouth: e.pour ? 'open' : 'smile' })); c.translate(.48, -.28); c.rotate(e.pour ? .5 : 0); fill(c, '#ffd35c', c => { rr(c, -.16, -.16, .3, .3, .07); }); line(c, '#ffd35c', .07, c => { c.moveTo(.1, .06); c.lineTo(.32, -.12); }); line(c, '#e0a93c', .05, c => c.arc(-.02, -.16, .12, Math.PI, 0)); });
    at(cx, e.x, 1.35, 0, c => { fill(c, 'rgba(67,48,79,.25)', c => rr(c, -.4, 0, .8, .12, .06)); fill(c, '#4fb3d8', c => rr(c, -.4, 0, Math.max(.12, .8 * e.tank), .12, .06)); });
  },
  house(e) {
    const gh = PIECES[e.k] && e.d; if (gh && !e.done) { cx.globalAlpha = .28 + Math.sin(T * 4) * .08; at(cx, gh[0], gh[3] + gh[2] / 2, 0, c => { c.setLineDash([.12, .12]); line(c, '#fff', .05, c => rr(c, -gh[1] / 2, -gh[2] / 2, gh[1], gh[2], .08)); }); cx.globalAlpha = 1; }
    for (const [b, d] of e.placed) { const p = b.getPosition(); at(cx, p.x, p.y, b.getAngle(), c => piece(c, d[1], d[2], d[4])); }
    if (e.p && e.d && e.state !== 'wait') { const p = e.p.getPosition(); if (e.state === 'hold') line(cx, '#7b5a6b', 2, c => { c.moveTo(X(e.x), Y(e.y + .2)); const t = e.p.getWorldPoint(V(0, e.d[2] / 2)); c.lineTo(X(t.x), Y(t.y)); }); if (!e.placed.some(q => q[0] === e.p)) at(cx, p.x, p.y, e.p.getAngle(), c => piece(c, e.d[1], e.d[2], e.d[4])); }
    const x = e.x, y = e.y + .5 + Math.sin(T * 2) * .03; line(cx, '#fffaf0', 2, c => { for (const s of [-1, 1]) { c.moveTo(X(x + s * .25), Y(y + .2)); c.lineTo(X(x + s * .35), Y(y + 1)); } });
    at(cx, x, y + 1.45, -e.v * .06, c => { fill(c, '#ffd35c', c => { ell(c, 0, 0, .78, .74); c.moveTo(-.3, .6); c.lineTo(.3, .6); c.lineTo(.14, .86); c.lineTo(-.14, .86); }); fill(c, '#ff9d8c', c => ell(c, 0, 0, .34, .74)); fill(c, 'rgba(255,255,255,.5)', c => ell(c, -.4, -.35, .12, .2, .5)); });
    at(cx, x, y, -e.v * .08, c => mochi(c, me({ r: .4, look: [0, 1], arm: 1, ...face(e, {}) })));
  },
  car(e) { road(e); if (e.end) flag(e); rig(e); }, drive(e) { road(e); flag(e); rig(e); }
};
const fishArt = (c, gold) => { fill(c, gold ? '#ffb02e' : '#ff8f6b', c => { c.moveTo(-.2, 0); c.lineTo(-.55, -.2 + Math.sin(T * 9) * .05); c.lineTo(-.55, .2 + Math.sin(T * 9) * .05); c.closePath(); }); fill(c, gold ? '#ffd35c' : '#ffa88a', c => ell(c, 0, 0, .3, .2)); fill(c, 'rgba(255,255,255,.4)', c => ell(c, .02, .08, .2, .07)); fill(c, '#fff', c => ell(c, .15, -.04, .055, .055)); fill(c, INK, c => ell(c, .17, -.04, .03, .03)); fill(c, '#ff8fa3', c => ell(c, .1, .05, .04, .03)); if (gold) { fill(c, '#fff8d6', c => starP(c, .07)); } };
function rocketArt(c, flame) {
  if (flame) { fill(c, '#ffb02e', c => { c.moveTo(-.12, .42); c.quadraticCurveTo(0, .42 + .55 + Math.random() * .2, .12, .42); c.closePath(); }); fill(c, '#fff3a0', c => { c.moveTo(-.06, .42); c.quadraticCurveTo(0, .42 + .3 + Math.random() * .1, .06, .42); c.closePath(); }); }
  line(c, '#8d7a99', .05, c => { c.moveTo(-.12, .4); c.lineTo(-.27, .55); c.moveTo(.12, .4); c.lineTo(.27, .55); });
  fill(c, '#ff7d6b', c => { c.moveTo(-.16, .1); c.lineTo(-.36, .46); c.lineTo(-.14, .38); c.closePath(); c.moveTo(.16, .1); c.lineTo(.36, .46); c.lineTo(.14, .38); c.closePath(); });
  fill(c, '#fffaf0', c => rr(c, -.19, -.42, .38, .84, .17)); fill(c, '#e6e0f0', c => rr(c, .06, -.38, .11, .76, .05)); fill(c, '#ff7d6b', c => { c.moveTo(-.19, -.3); c.quadraticCurveTo(-.15, -.62, 0, -.8); c.quadraticCurveTo(.15, -.62, .19, -.3); c.closePath(); });
  fill(c, '#8d7a99', c => ell(c, 0, -.06, .15, .15)); fill(c, '#a9e6f5', c => ell(c, 0, -.06, .12, .12)); fill(c, 'rgba(255,255,255,.7)', c => ell(c, -.04, -.1, .035, .02, -.6));
}
const NOTE = ['#ff7d6b', '#ffa75c', '#ffd35c', '#86cf74', '#6cc5d9', '#8f9bf0', '#c3a6f2'];
const gy = (e, x) => { for (let i = 1; i < e.pts.length; i++) if (x <= e.pts[i].x) { const a = e.pts[i - 1], b = e.pts[i]; return a.x === b.x ? a.y : a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x); } return 0; };
function road(e) { for (let i = Math.max(10, Math.floor((CAMX - 8) / 10) * 10); i < CAMX + W / S; i += 10) sign(i, i + ' m', e.yAt(i)); }
function rig(e) {
  const p = e.c.getPosition(), a = e.c.getAngle(), v = e.c.getLinearVelocity(); shadow(p.x, e.yAt(p.x), .9, Math.max(0, p.y - e.yAt(p.x) - 1));
  for (const w of [e.wr, e.wf]) { const q = w.getPosition(), t = e.c.getWorldPoint(V(w === e.wr ? -e.s.base / 2 : e.s.base / 2, 0)); line(cx, '#8d7a99', S * .09, c => { c.moveTo(X(t.x), Y(t.y)); c.lineTo(X(q.x), Y(q.y)); }); }
  at(cx, p.x, p.y, a, c => chassis(c, e.s, me({ r: .38, look: [1, 0], sway: clamp(-v.x * .07, -.6, .4), arm: .6, ...face(e, { mouth: v.x > 6 ? 'open' : 'smile', eye: v.x > 9 ? 'wow' : 'open' }) })));
  for (const w of [e.wr, e.wf]) { const q = w.getPosition(); at(cx, q.x, q.y, w.getAngle(), c => wheel(c, w.R)); }
}
function sign(x, txt, y = 0) { at(cx, x, y, 0, c => { fill(c, '#a97850', c => rr(c, -.04, -.6, .08, .62, .02)); fill(c, '#fff3d6', c => rr(c, -.42, -.95, .84, .42, .1)); c.fillStyle = INK; c.font = '600 .25px Grandstander,sans-serif'; c.textAlign = 'center'; c.fillText(txt, 0, -.66); }); }
function flag(e) { at(cx, e.end, e.yAt(e.end), 0, c => { fill(c, '#a97850', c => rr(c, -.05, -2, .1, 2, .03)); fill(c, '#ff7d6b', c => { c.moveTo(.05, -2); c.lineTo(1.1, -1.65); c.lineTo(.05, -1.3); }); }); }
function paint(id, e, box, pal = 'jour') { // box: zone libre {x,y,w,h}
  const [vw, vh] = VIEW[id]; S = Math.min(box.w / vw, box.h / vh, 120); CX = box.x + box.w / 2; GY = box.y + box.h - Math.min(S * .55, box.h * .14);
  [CAMX, CAMY] = camOf(id, e); HZ = id === 'fish' || id === 'bridge' ? Y(0) : GY; if (id === 'rocket') pal = 'nuit'; land(pal, CAMX, !e.pts); if (e.pts) soil(pal, e.yAt ? x => e.yAt(x) : x => gy(e, x)); DRAW[id](e);
}

/* Particules, en pixels */
let parts = [];
function burst(kind, x, y, n = 8) { if (parts.length > 160) return; for (let i = 0; i < (calm ? Math.min(2, n) : n); i++) parts.push({ kind, x: x + (Math.random() - .5) * 14, y, vx: (Math.random() - .5) * 190, vy: -60 - Math.random() * 190, l: 1, s: 5 + Math.random() * 5, c: ['#ff7d6b', '#ffd35c', '#6cc5d9', '#86cf74', '#c3a6f2'][Math.random() * 5 | 0], a: Math.random() * 6 }); }
function heart(c, s) { c.moveTo(0, s * .9); c.bezierCurveTo(-s * 1.5, -s * .1, -s * .8, -s * 1.1, 0, -s * .35); c.bezierCurveTo(s * .8, -s * 1.1, s * 1.5, -s * .1, 0, s * .9); }
let vig = null, vigK = '';
function finish() { // lumière douce : voile chaud en haut, bords légèrement assombris
  if (!W) return; const k = W + 'x' + H; if (k !== vigK) { vigK = k; vig = cx.createRadialGradient(W / 2, H * .5, Math.min(W, H) * .45, W / 2, H * .5, Math.max(W, H) * .75); vig.addColorStop(0, 'rgba(60,30,60,0)'); vig.addColorStop(1, 'rgba(60,30,60,.16)'); }
  cx.save(); cx.fillStyle = vig; cx.fillRect(0, 0, W, H); const g = cx.createLinearGradient(0, 0, 0, H * .5); g.addColorStop(0, 'rgba(255,238,200,.10)'); g.addColorStop(1, 'rgba(255,238,200,0)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H * .5); cx.restore();
}
function drawParts(dt) {
  for (const p of parts) {
    const up = p.kind === 'heart' || p.kind === 'zzz' || p.kind === 'bulle'; p.l -= dt * (up ? .6 : 1.1); p.x += p.vx * dt * (up ? .25 : 1); p.y += p.vy * dt * (up ? .5 : 1); if (!up) p.vy += 480 * dt; p.a += dt * 5;
    cx.save(); cx.globalAlpha = clamp(p.l * 2, 0, 1); cx.translate(p.x, p.y);
    if (p.kind === 'heart') fill(cx, '#ff6f8e', c => heart(c, p.s * 1.3)); else if (p.kind === 'zzz') { cx.fillStyle = '#fff6dc'; cx.font = `700 ${12 + p.s * 1.6}px Grandstander,sans-serif`; cx.fillText('z', 0, 0); }
    else if (p.kind === 'bulle') { fill(cx, 'rgba(255,255,255,.65)', c => ell(c, 0, 0, p.s * 1.3, p.s * 1.3)); fill(cx, '#fff', c => ell(c, -p.s * .4, -p.s * .4, p.s * .3, p.s * .3)); } else if (p.kind === 'eau') fill(cx, '#6cc5d9', c => ell(c, 0, 0, p.s * .5, p.s * .6)); else if (p.kind === 'terre') { cx.globalAlpha *= .6; fill(cx, '#e8dcb8', c => ell(c, 0, 0, p.s, p.s)); } else { cx.rotate(p.a); fill(cx, p.c, c => rr(c, -p.s / 2, -p.s / 3, p.s, p.s * .66, 1.5)); }
    cx.restore();
  }
  parts = parts.filter(p => p.l > 0);
}

/* ===== Armes, mannequin, combat, potager ===== */
for (const k of Object.keys(WEAP)) VIEW['w_' + k] = [10, 6];
function weaponArt(c, w) { // la poignée est en 0,0 ; l'arme monte vers le haut (y négatif)
  if (w === 'baton') line(c, '#a9764a', .1, c => { c.moveTo(0, .15); c.lineTo(0, -.95); }), line(c, '#d9a46b', .04, c => { c.moveTo(.02, .1); c.lineTo(.02, -.9); });
  else if (w === 'epee') { fill(c, '#d9e2ea', c => { c.moveTo(-.07, -.2); c.lineTo(-.07, -1); c.lineTo(0, -1.15); c.lineTo(.07, -1); c.lineTo(.07, -.2); }); fill(c, '#e0a93b', c => rr(c, -.2, -.22, .4, .07, .03)); line(c, '#7a5a40', .09, c => { c.moveTo(0, -.15); c.lineTo(0, .12); }); }
  else if (w === 'lance') { line(c, '#8d6b4f', .07, c => { c.moveTo(0, .3); c.lineTo(0, -1.5); }); fill(c, '#cfd8e0', c => { c.moveTo(-.1, -1.5); c.lineTo(0, -1.85); c.lineTo(.1, -1.5); }); }
  else if (w === 'arc') { line(c, '#8d6b4f', .07, c => { c.moveTo(0, .45); c.quadraticCurveTo(.5, -.4, 0, -1.25); }); line(c, '#f4ece0', .02, c => { c.moveTo(0, .45); c.lineTo(0, -1.25); }); }
  else if (w === 'marteau') { line(c, '#8d6b4f', .09, c => { c.moveTo(0, .2); c.lineTo(0, -.95); }); fill(c, '#9aa6b2', c => rr(c, -.3, -1.2, .6, .35, .06)); fill(c, '#c3ccd5', c => rr(c, -.3, -1.2, .6, .1, .05)); }
  else line(c, '#b0704a', .06, c => { c.moveTo(0, .1); c.quadraticCurveTo(.1, -.6, .55, -.7); c.quadraticCurveTo(.9, -.75, .85, -1.05); });
}
const wHand = (e, id, x, y, face, sw, w) => at(cx, x + face * .42, y + .05, 0, c => { c.rotate(face * (1.15 - 1.9 * sw)); c.scale(face, 1); weaponArt(c, w); });
function strikeDraw(e, id) {
  const w = id.slice(2), tel = e.tel > 0 || e.lunge > 0, lx = e.dx + (e.lunge > 0 ? -e.face * .5 : 0);
  at(cx, lx + (e.flash ? Math.sin(T * 60) * .04 : 0), 0, tel ? Math.sin(T * 30) * .05 : 0, c => {
    fill(c, '#8d6b4f', c => rr(c, -.07, -1.5, .14, 1.5, .03)); fill(c, '#e6c56a', c => rr(c, -.38, -1.35, .76, .85, .2)); fill(c, tel ? '#ff7d6b' : '#e6c56a', c => ell(c, 0, -1.65, .33, .33)); line(c, '#b88f3a', .05, c => { c.moveTo(-.55, -1.1); c.lineTo(.55, -1.1); });
    fill(c, '#3b2e2a', c => { ell(c, -.1, -1.7, .04, .04); ell(c, .1, -1.7, .04, .04); }); if (e.flash) fill(c, 'rgba(255,255,255,.55)', c => ell(c, 0, -1, .5, .7));
  });
  const arcK = w === 'arc' && e.sw > .5; if (arcK) at(cx, e.px + e.face * (.6 + (1 - e.sw) * 6), .7, 0, c => { c.scale(e.face, 1); line(c, '#8d6b4f', .04, c => { c.moveTo(-.25, 0); c.lineTo(.2, 0); }); fill(c, '#cfd8e0', c => { c.moveTo(.2, -.06); c.lineTo(.34, 0); c.lineTo(.2, .06); }); });
  at(cx, e.px, .5, 0, c => mochi(c, me({ r: .5, look: [e.face, 0], arm: 1, eye: e.hurt > .3 ? 'sad' : e.sw > .4 ? 'happy' : 'open', mouth: e.hurt > .3 ? 'pout' : e.sw > .4 ? 'open' : 'smile' })));
  wHand(e, id, e.px, .65, e.face, e.sw, w);
  at(cx, 0, 5.3, 0, c => { c.fillStyle = '#fff'; c.font = '700 .45px Grandstander,sans-serif'; c.textAlign = 'center'; c.fillText(`${e.hits} coups`, 0, 0); });
}
for (const k of Object.keys(WEAP)) DRAW['w_' + k] = e => strikeDraw(e, 'w_' + k);
const FOEC = ['#8bd17a', '#c98f5f', '#9a9ab8', '#e8e0cf', '#a39a8d', '#6fae6a', '#b9a7e8', '#ef8d6f', '#52506b', '#5fb7a7'];
DRAW.duel = e => {
  const s = e.s, f = s.en, m = s.me, n = e.num, col = FOEC[(n - 1) % 10], w = e.cfg.w, k = f.boss ? 1.45 : 1, tl = e.tl > 0, hv = s.tkind === 'h', ex = f.x + (tl ? Math.sin(T * 40) * .03 : 0);
  at(cx, f.x, .1, 0, c => fill(c, 'rgba(60,40,30,.2)', c => ell(c, 0, 0, .7 * k * Math.max(.5, 1 - f.y * .25), .1)), 1); at(cx, m.x, .1, 0, c => fill(c, 'rgba(60,40,30,.2)', c => ell(c, 0, 0, .55 * Math.max(.5, 1 - m.y * .25), .09)), 1);
  at(cx, ex, f.y + .05, 0, c => { c.scale(1 + Math.sin(T * 4) * .03, 1 - Math.sin(T * 4) * .03 - e.eh * .06); fill(c, col, c => ell(c, 0, 0, .6 * k, .55 * k)); if (e.eh > .3) fill(c, 'rgba(255,255,255,.55)', c => ell(c, 0, 0, .6 * k, .55 * k)); if (tl) fill(c, hv ? 'rgba(160,0,30,.45)' : 'rgba(255,60,60,.35)', c => ell(c, 0, 0, .6 * k, .55 * k)); fill(c, '#fff', c => { ell(c, -.2 * k, -.1 * k, .13 * k, .15 * k); ell(c, .2 * k, -.1 * k, .13 * k, .15 * k); }); fill(c, '#2b2230', c => { ell(c, -.17 * k, -.08 * k, .06 * k, .08 * k); ell(c, .17 * k, -.08 * k, .06 * k, .08 * k); });
    line(c, '#2b2230', .05, c => { c.moveTo(-.35 * k, -.3 * k); c.lineTo(-.08 * k, -.2 * k); c.moveTo(.35 * k, -.3 * k); c.lineTo(.08 * k, -.2 * k); c.moveTo(-.15 * k, .2 * k); c.quadraticCurveTo(0, .12 * k, .15 * k, .2 * k); }); if (f.boss) fill(c, f.rage ? '#ff7d6b' : '#ffd35c', c => { c.moveTo(-.4, -.5 * k); c.lineTo(-.3, -.85 * k); c.lineTo(-.12, -.6 * k); c.lineTo(0, -.9 * k); c.lineTo(.12, -.6 * k); c.lineTo(.3, -.85 * k); c.lineTo(.4, -.5 * k); });
    if (f.trait === 'shield' && f.brk <= 0) { fill(c, '#9aa6b2', c => rr(c, -.95 * k, -.35 * k, .3 * k, .75 * k, .12)); fill(c, '#c3ccd5', c => rr(c, -.92 * k, -.3 * k, .1 * k, .65 * k, .05)); }
    if (f.trait === 'poison') fill(c, '#79c267', c => { ell(c, -.3 * k, .35 * k, .07, .1); ell(c, .3 * k, .38 * k, .06, .09); }); if (f.stun > 0) for (let i = 0; i < 3; i++) fill(c, '#ffd35c', c => { c.save(); c.translate(Math.cos(T * 5 + i * 2.1) * .4, -.75 * k + Math.sin(T * 5 + i * 2.1) * .08); starP(c, .1); c.restore(); }); });
  if (tl) at(cx, ex, f.y + 1.4 * k, 0, c => { c.fillStyle = hv ? '#c8102e' : '#ff4b4b'; c.font = `800 ${.7 + Math.sin(T * 20) * .05}px Grandstander,sans-serif`; c.textAlign = 'center'; c.fillText(hv ? '!!' : '!', 0, 0); });
  const lx = m.x;
  at(cx, lx, m.y, 0, c => { if (e.dg > 0) c.globalAlpha = .55; mochi(c, me({ r: .5, look: [1, 0], arm: 1, eye: e.lh > .3 ? 'sad' : e.lsw > .4 ? 'happy' : 'open', mouth: e.lh > .3 ? 'pout' : e.lsw > .4 ? 'open' : 'smile' })); if (m.poison > 0) fill(c, 'rgba(120,200,90,.35)', c => ell(c, 0, .1, .55, .5)); });
  at(cx, lx + .35, m.y + .2, 0, c => { c.rotate(w === 'arc' ? -.5 : s.wa - Math.PI / 2); weaponArt(c, w); }); for (const b of s.arrows) { const p = b.getPosition(); at(cx, p.x, p.y, b.getAngle(), c => { fill(c, '#8a5a36', c => rr(c, -.28, -.025, .56, .05, .02)); fill(c, '#e8e0cf', c => { c.moveTo(.28, -.07); c.lineTo(.42, 0); c.lineTo(.28, .07); }); }); }
  if (m.guard > 0) at(cx, lx + .75, m.y + .1, 0, c => { c.globalAlpha = .55 + (m.pg > 0 ? .35 : 0); fill(c, m.pg > 0 ? '#ffd35c' : '#8fd6ea', c => { c.moveTo(0, -.65); c.quadraticCurveTo(.5, -.45, .35, .1); c.quadraticCurveTo(.2, .55, 0, .7); c.quadraticCurveTo(-.2, .55, -.35, .1); c.quadraticCurveTo(-.5, -.45, 0, -.65); }); });
  if (e.fl > 0) at(cx, f.x, f.y + .3, 0, c => { c.globalAlpha = e.fl * .7; fill(c, '#fff', c => starP(c, 1.1)); });
  const bar = (x, v, mx, cl, nm, y = 2.45, h = .2) => at(cx, x, y, 0, c => { fill(c, 'rgba(0,0,0,.25)', c => rr(c, -.85, 0, 1.7, h, h / 2)); fill(c, cl, c => rr(c, -.85, 0, Math.max(.02, 1.7 * v / mx), h, h / 2)); if (nm) { c.fillStyle = '#fff'; c.font = '700 .3px Grandstander,sans-serif'; c.textAlign = 'center'; c.fillText(nm, 0, -.1); } });
  bar(-2.2, m.hp, m.max, m.poison > 0 ? '#9acd3a' : '#79c267', G.name); bar(-2.2, m.elan, 100, m.elan >= 50 ? '#ffd35c' : '#f0b84a', '', 2.17, .14); bar(2.4, f.hp, f.max, '#ff7d6b', f.n + (f.trait ? ' · ' + TRN[f.trait] : ''));
  for (const p of e.pops) at(cx, p.x, p.y + p.t * .9, 0, c => { c.globalAlpha = Math.max(0, 1 - p.t); c.fillStyle = p.c ? '#ffd35c' : p.col || '#fff'; c.strokeStyle = '#2b2230'; c.lineWidth = .06; c.font = `800 ${p.c ? .5 : .4}px Grandstander,sans-serif`; c.textAlign = 'center'; c.strokeText(p.txt, 0, 0); c.fillText(p.txt, 0, 0); });
  at(cx, 0, 5.4, 0, c => { c.fillStyle = '#fff'; c.font = '700 .45px Grandstander,sans-serif'; c.textAlign = 'center'; c.fillText(`Adversaire ${n}/50`, 0, 0); });
};
DRAW.pot = e => {
  const P = G.pot, sw = Math.sin(T * 1.6) * .04;
  Array.from({ length: 8 }, (_, i) => P.p[i]).forEach((p, i) => {
    const [x, y] = potXY(i), k = i < 4 ? 1 : .85, locked = i >= P.n;
    at(cx, x, y, 0, c => { fill(c, locked ? 'rgba(120,100,80,.35)' : '#7a5236', c => rr(c, -.9, -.08, 1.8, .42, .18)); fill(c, locked ? 'rgba(150,130,100,.3)' : '#9a6b46', c => rr(c, -.85, -.1, 1.7, .22, .12)); if (locked) { c.fillStyle = '#fff'; c.font = '700 .4px Grandstander,sans-serif'; c.textAlign = 'center'; c.fillText('🔒', 0, .22); } c.fillStyle = 'rgba(255,255,255,.8)'; c.font = '700 .26px Grandstander,sans-serif'; c.textAlign = 'center'; c.fillText(String(i + 1), 0, .52); }, k);
    if (!p) return; const cr = CROPS[p.c], g = clamp(1 - potLeft(p) / potDur(p.c), 0, 1);
    at(cx, x, y + .1, sw * (.5 + i % 3 * .3), c => {
      if (g < .12) fill(c, '#b98a5e', c => ell(c, 0, -.04, .16, .08));
      else if (g < 1) { const h = .25 + g * .85; line(c, '#5fa56b', .06, c => { c.moveTo(0, 0); c.quadraticCurveTo(.05, -h * .5, 0, -h); }); const n = 1 + Math.floor(g * 4); for (let j = 0; j < n; j++) fill(c, g > .6 ? '#79c267' : '#a6dd78', c => ell(c, (j % 2 ? .16 : -.16) * (.6 + g), -h * (.35 + j * .14), .13 + g * .1, .07 + g * .05, j % 2 ? .5 : -.5)); }
      else { line(c, '#5fa56b', .06, c => { c.moveTo(0, 0); c.lineTo(0, -.55); }); fill(c, '#79c267', c => { ell(c, -.22, -.3, .2, .09, -.5); ell(c, .22, -.3, .2, .09, .5); }); c.font = `${.55 + Math.sin(T * 5 + i) * .03}px sans-serif`; c.textAlign = 'center'; c.fillText(cr.e, 0, -.55); if (Math.sin(T * 3 + i) > .6) fill(c, '#ffd35c', c => starP(c, .1)); }
    }, k * 1.15);
    const wd = Math.min(3, Math.floor(g * 4)); if (wd > 0 && g < 1) at(cx, x, y + .55, 0, c => { for (let j = 0; j < wd; j++) fill(c, '#74d3e6', c => ell(c, (j - (wd - 1) / 2) * .22, 0, .05, .07)); }, k);
  });
  if (T > e.nextW) { const g = G.pot.p.map((p, i) => p ? i : -1).filter(i => i >= 0); if (g.length) { e.focus = g[Math.random() * g.length | 0]; e.watT = T; } e.nextW = T + 4 + Math.random() * 3; }
  const tx = potXY(e.focus || 0)[0] + .95, lx = e.lx += (clamp(tx, -4, 4) - e.lx) * .06, wat = T - e.watT < 1.3;
  at(cx, lx, 0, 0, c => mochi(c, me({ r: .5, look: [-1, 0], arm: wat ? 1 : .3, eye: 'happy', mouth: wat ? 'open' : 'smile', hat: '#79c267' })), 1); 
  if (wat) { at(cx, lx - .45, .75, -.3, c => { fill(c, '#5b9bd5', c => rr(c, -.18, -.12, .36, .26, .06)); line(c, '#5b9bd5', .06, c => { c.moveTo(-.18, -.02); c.lineTo(-.4, -.18); }); }); for (let j = 0; j < 5; j++) at(cx, lx - .85 - j * .03, .75 - ((T * 2 + j * .2) % 1) * .7, 0, c => fill(c, '#74d3e6', c => ell(c, 0, 0, .04, .06))); }
};
