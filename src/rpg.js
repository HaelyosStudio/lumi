/* ===== Maîtrise, potager hors ligne, dojo et arène ===== */
const xpAt = L => 2 * (L - 1) ** 2, lvlOf = xp => Math.min(100, 1 + Math.floor(Math.sqrt((xp || 0) / 2)));
const TIT = ['Débutant', 'Apprenti', 'Initié', 'Habile', 'Adroit', 'Confirmé', 'Expert', 'Virtuose', 'Maître', 'Grand maître', 'Légende'];
const starCap = l => l >= 35 ? 3 : l >= 15 ? 2 : l >= 5 ? 1 : 0, STAR_LV = [0, 5, 15, 35];
const WEAP = {
  baton: { n: 'Bâton', d: 4, s: .8, p: 0, x: 'Rapide, esquive 15 %' }, epee: { n: 'Épée', d: 6, s: 1, p: 40, x: 'Coups critiques +5 %' },
  lance: { n: 'Lance', d: 7, s: 1.2, p: 80, x: 'Ignore 25 % de l’armure' }, arc: { n: 'Arc', d: 5, s: 1, p: 120, x: 'Ignore 40 % de l’armure' },
  marteau: { n: 'Marteau', d: 14, s: 2.2, p: 200, x: 'Étourdit parfois' }, fouet: { n: 'Fouet', d: 3, s: .5, p: 300, x: 'Un coup sur 4 est double' }
};
const CROPS = {
  radis: { n: 'Radis', t: 5, seed: 2, sell: 5, fr: 1, lv: 1, e: '🌱' }, laitue: { n: 'Laitue', t: 15, seed: 4, sell: 12, fr: 2, lv: 3, e: '🥬' },
  carotte: { n: 'Carotte', t: 30, seed: 6, sell: 22, fr: 3, lv: 6, e: '🥕' }, tomate: { n: 'Tomate', t: 60, seed: 10, sell: 45, fr: 4, lv: 10, e: '🍅' },
  mais: { n: 'Maïs', t: 120, seed: 18, sell: 90, fr: 6, lv: 16, e: '🌽' }, citrouille: { n: 'Citrouille', t: 240, seed: 30, sell: 190, fr: 10, lv: 25, e: '🎃' },
  melon: { n: 'Melon', t: 480, seed: 60, sell: 420, fr: 18, lv: 40, e: '🍈' }, ananas: { n: 'Ananas doré', t: 1440, seed: 120, sell: 1100, fr: 40, lv: 60, e: '🍍' }
};
const FOES = ['Limace', 'Gobelin', 'Loup', 'Squelette', 'Golem', 'Troll', 'Spectre', 'Dragonnet', 'Chevalier noir', 'Hydre'];
const TACT = { att: ['Attaque', 1.3, 1.2], eq: ['Équilibré', 1, 1], def: ['Défense', .8, .6] };
const rpDay = () => new Date().toISOString().slice(0, 10);
const fmtDur = ms => { const s = Math.max(0, Math.ceil(ms / 1e3)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${String(m).padStart(2, '0')}` : m ? `${m} min ${String(s % 60).padStart(2, '0')} s` : `${s} s`; };

function rpInit() { G.ms = G.ms || {}; G.wl = G.wl || { baton: 0 }; G.dd = G.dd || {}; G.pot = G.pot || { n: 2, p: [null, null] }; G.pot.f = G.pot.f || []; G.pot.seeds = G.pot.seeds || {}; G.ct = G.ct || { d: '', l: [] }; G.js = G.js || 0; G.land = G.land || { own: ['3,3', '4,3', '5,3', '3,4', '4,4', '5,4', '3,5', '4,5', '5,5'], st: 0, b: null }; if (!G.land.v) { G.land.own = G.land.own.map(s => { const [i, j] = s.split(',').map(Number); return (i + 3) + ',' + (j + 3); }); G.land.v = 2; } G.dojo = G.dojo || null; G.arena = G.arena || 0; G.wpn = G.wpn || 'baton'; G.tac = G.tac || 'eq'; }
function rpLegacy(d) { // anciennes parties : maîtrise estimée d'après les étoiles déjà gagnées
  if (d.ms) return; G.ms = {}; for (const id of IDS) { const s = SK[id].st.filter(v => best(id) >= v).length; if (s) G.ms[id] = xpAt(STAR_LV[s]); }
}
const wk = k => k.startsWith('w_') ? k.slice(2) : k, xpOf = k => (k = wk(k)) in WEAP ? (G.wl[k] || 0) : (G.ms[k] || 0), lvl = k => lvlOf(xpOf(k));
function addXp(k, n) {
  k = wk(k); const key = k, old = lvl(k); if (G.dd[key] !== rpDay()) { G.dd[key] = rpDay(); n += 40; if (G.born) setTimeout(() => toast('Bonus du jour : +40 XP de maîtrise !', 2400), 400); }
  if (key in WEAP) G.wl[key] = xpOf(key) + n; else G.ms[key] = xpOf(key) + n;
  const nw = lvl(k), nm = k in WEAP ? WEAP[k].n : k === 'pot' ? 'Potager' : k === 'arene' ? 'Arène' : SK[k].n;
  if (nw > old) { let c = 0; for (let l = old + 1; l <= nw; l++) if (l % 5 === 0) c += l * 2; G.coins += c; setTimeout(() => { fan(); toast(`${nm} : niveau ${nw} — ${TIT[Math.floor(nw / 10)]}${c ? ` (+${c} pièces)` : ''}`, 3800); }, 600); if (!(k in WEAP) && k !== 'pot' && k !== 'arene') checkOpen(); topSig = ''; }
}
function checkOpen() { IDS.filter(i => open(i) && !G.seen[i]).forEach((i, j) => { G.seen[i] = 1; setTimeout(() => toast(`Nouvelle activité : ${SK[i].n}`, 3600), 1500 + j * 300); }); }
const lvBar = k => { const l = lvl(k), a = xpAt(l), b = xpAt(l + 1), p = l >= 100 ? 100 : Math.round((xpOf(k) - a) / (b - a) * 100); return `<div class="xp"><i style="width:${p}%"></i></div>`; };

/* ---- Maîtrises ---- */
function completion() { // part du jeu terminée : niveaux de maîtrise, étoiles, arène
  const ids = IDS.filter(open), p = [...ids.map(i => lvl(i) / 100), ...ids.map(i => stars(i) / 3), ...Object.keys(WEAP).map(k => (k in G.wl ? lvl(k) : 0) / 100), lvl('pot') / 100, lvl('arene') / 100, G.arena / 50, IDS.filter(open).length / IDS.length];
  return Math.floor(p.reduce((a, b) => a + b, 0) / p.length * 100);
}
function masterySheet() {
  const row = (k, n, extra = '') => `<div class="ms"><b>${n}</b><span>Niv. ${lvl(k)} · ${TIT[Math.floor(lvl(k) / 10)]}${extra}</span>${lvBar(k)}</div>`;
  sheet(`<div class="head"><h2>Maîtrises</h2><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div><p class="mut">Plus ${esc(G.name)} pratique, plus il progresse : jusqu’au niveau 100. Les étoiles demandent un niveau (★ 5, ★★ 15, ★★★ 35) et le premier entraînement du jour donne un bonus.</p><div class="ms"><b>Jeu terminé à ${completion()} %</b><span>${completion() >= 100 ? 'Tout est maîtrisé : ' + esc(G.name) + ' est une légende !' : 'Niveau 100 partout, 3 étoiles partout, arène vaincue.'}</span><div class="xp"><i style="width:${completion()}%"></i></div></div><h3>Activités</h3>${IDS.filter(open).map(i => row(i, SK[i].n)).join('')}<h3>Armes</h3>${Object.keys(WEAP).filter(k => k in G.wl).map(k => row(k, WEAP[k].n)).join('')}<h3>Vie</h3>${row('pot', 'Potager')}${row('arene', 'Arène', ` · ${G.arena}/50`)}`);
}

/* ---- Potager : une vraie scène, en temps réel (continue hors ligne) ---- */
const potCare = () => Math.min(1, .5 + lvl('pot') / 200), potDur = c => CROPS[c].t * 6e4 * (1 - Math.min(.3, lvl('pot') * .003)) * (1 - .24 * potCare());
const potLeft = p => p.t0 + potDur(p.c) - Date.now(), potRipe = () => G.pot ? G.pot.p.filter(p => p && potLeft(p) <= 0).length : 0;
const potXY = i => [-3.6 + (i % 4) * 2.4, i < 4 ? 0 : 1.7];
const potFree = () => { let n = 0; for (let i = 0; i < G.pot.n; i++) if (!G.pot.p[i]) n++; return n; }, potStock = () => Object.values(G.pot.seeds).reduce((a, b) => a + b, 0);
const potWant = () => potFree() > potStock() && G.born > 0;
function potWishes() { // ce que Lumi a envie de planter aujourd'hui
  const lv = lvl('pot'), d = rpDay(), hungry = G.food < 45;
  return Object.entries(CROPS).filter(([, c]) => lv >= c.lv).map(([k, c]) => [k, c, hash(k.length * 17 + d.charCodeAt(9) * 3.1 + d.charCodeAt(8) * 7 + k.charCodeAt(0)) + (hungry ? c.fr / 40 : 0) - (c.seed > G.coins ? .6 : 0)]).sort((a, b) => b[2] - a[2]).slice(0, 3);
}
function potSim(now = Date.now()) { // Lumi plante, arrose, récolte : même quand le jeu est fermé
  const P = G.pot; let n = 0, co = 0, fr = 0, last = null; P.p.length = Math.max(P.p.length, P.n);
  for (let i = 0; i < P.n; i++) for (let g = 0; g < 60; g++) {
    if (!P.p[i]) { const k = Object.keys(P.seeds).find(k => P.seeds[k] > 0); if (!k) break; P.seeds[k]--; P.p[i] = { c: k, t0: g ? P.f[i] : now }; }
    const p = P.p[i], end = p.t0 + potDur(p.c); if (end > now) break;
    const c = CROPS[p.c], y = 1 + lvl('pot') * .02; co += Math.round(c.sell * y); fr += Math.round(c.fr * y); n++; last = [i, p.c]; addXp('pot', Math.round(c.sell * .8) + 5); P.p[i] = null; P.f[i] = end;
  }
  P.sim = now; if (n) { G.coins += co; G.fruits += fr; if (env && phase === 'pot' && last) { env.focus = last[0]; env.watT = T; const [x, y] = potXY(last[0]); burst('conf', X(x), Y(y + .8), 14); chirp(1.2); } toast(`${G.name} a récolté ${n} culture${n > 1 ? 's' : ''} : +${co} pièces, +${fr} fruits`, 3600); dock(); top(); save(); }
  return n;
}
const wSk = () => Object.fromEntries(Object.entries(WEAP).map(([k, W]) => ['w_' + k, { n: W.n, u: ' pts', st: [6, 12, 20], need: 0, but: 'Toucher le mannequin, éviter ses ripostes.', show: 'Avance et recule pour rester à bonne distance, frappe quand il est à portée. Il riposte après être devenu rouge !', pads: [['l', 'Reculer', '←', 'g'], ['r', 'Avancer', '→', 'd'], ['a', 'Frapper', 'Espace', 'haut']], act: q => [(q.r ? 1 : 0) - (q.l ? 1 : 0), q.a ? 1 : -1] }]));
const SK_EXTRA = { pot: { n: 'Potager', u: '', st: [1, 2, 3], need: 99 }, duel: { n: 'Combat', u: '', st: [1, 2, 3], need: 99 }, land: { n: 'Terrain', u: '', st: [1, 2, 3], need: 99 }, dojo: { n: 'Dojo', u: '', st: [1, 2, 3], need: 99 } };
function startScene(id, ph) { cur = id; $('#sheet').hidden = true; $('#toast').innerHTML = ''; go('train'); phase = ph; waitT = 0; ev2 = im = cmp = null; $('#pads').hidden = true; topSig = ''; }
function startPot() { startScene('pot', 'pot'); env = { score: 0, t: 0, lx: 0, watT: -9, focus: 0, nextW: 0, events: [] }; act = null; potSim(); panel(); top(); }
function potHtml() {
  const P = G.pot, lv = lvl('pot'), n = P.n, w = potWishes(), st = Object.entries(P.seeds).filter(([, v]) => v > 0);
  const cells = Array.from({ length: n }, (_, i) => { const p = P.p[i]; if (!p) return `<div class="plot"><b>${i + 1}. Libre</b><span>${potStock() ? 'Lumi va planter' : 'Lumi attend une graine'}</span></div>`; const c = CROPS[p.c], left = potLeft(p);
    return `<div class="plot"><b>${i + 1}. ${c.e} ${c.n}</b><div class="xp"><i data-pt="${i}" style="width:${Math.min(100, (1 - left / potDur(p.c)) * 100)}%"></i></div><span data-pl="${i}">${fmtDur(left)}</span></div>`; }).join('');
  const want = potWant() ? `<p><b>${esc(G.name)} voudrait planter :</b></p><div class="row seeds">${w.map(([k, c]) => `<button data-r="seed:${k}" ${G.coins >= c.seed ? '' : 'disabled'}>${c.e} ${c.n}<small>${c.seed} pièces · ${fmtDur(potDur(k))}</small></button>`).join('')}</div>` : `<p class="mut">${esc(G.name)} s’occupe de tout : il plante, arrose et récolte tout seul, même quand tu n’es pas là.</p>`;
  return `<div class="head"><b>Niveau ${lv} · ${TIT[Math.floor(lv / 10)]}</b><span class="coin">${ic('piece')}<b>${G.coins}</b></span></div>${lvBar('pot')}${want}${st.length ? `<p class="mut">En réserve : ${st.map(([k, v]) => CROPS[k].e + ' ×' + v).join(' ')}</p>` : ''}<div class="plots sm" id="pot">${cells}</div>${n < 8 ? `<button class="buy ${G.coins >= 30 * 2 ** (n - 1) ? 'sun' : ''}" data-r="parcel" ${G.coins >= 30 * 2 ** (n - 1) ? '' : 'disabled'}>Nouvelle parcelle · ${30 * 2 ** (n - 1)} ${ic('piece')}</button>` : ''}`;
}
const potBack = () => { if (mode === 'train' && phase === 'pot') panel(); };
function potTick() { if (!G.pot) return; const had = potRipe(); if (had || potStock()) potSim(); const el = $('#pot'); if (!el || mode !== 'train' || phase !== 'pot') return; let ch = false; G.pot.p.forEach((p, i) => { if (!p) return; const l = potLeft(p), b = el.querySelector(`[data-pt="${i}"]`), t = el.querySelector(`[data-pl="${i}"]`); if (b) b.style.width = Math.min(100, (1 - l / potDur(p.c)) * 100) + '%'; if (t) t.textContent = fmtDur(l); }); if (ch) panel(); }
function potNotice() { if (!G.pot) return; const n = potSim(); if (!n && potWant()) setTimeout(() => toast(`${G.name} aimerait planter quelque chose : choisis une graine au potager.`, 4200), 1500); }

/* ---- Combat (pur : testable) : le joueur donne des ordres pendant que l'adversaire annonce ses coups ---- */
const TRAIT = ['', 'fast', 'poison', 'shield', 'heavy', 'poison', 'shield', 'heavy', 'fast', 'heavy'], TRN = { fast: 'Rapide', poison: 'Venimeux', shield: 'Bouclier', heavy: 'Coups lourds' };
const TECH = { baton: 'Tourbillon', epee: 'Coup de grâce', lance: 'Percée', arc: 'Pluie de flèches', marteau: 'Séisme', fouet: 'Rafale' };
function foe(n) { const b = n % 10 === 0; return { n: (b ? 'Chef ' : '') + FOES[(n - 1) % 10], hp: Math.round(30 * 1.07 ** (n - 1) * (b ? 1.8 : 1)), atk: 3 * 1.065 ** (n - 1) * (b ? 1.4 : 1), def: (n - 1) * .25, boss: b, trait: TRAIT[(n - 1) % 10] }; }
/* Combat physique (planck) : Lumi et l'adversaire sont de vrais corps ; l'arme est un corps articulé,
   les dégâts viennent de la vitesse d'impact, les coups repoussent selon la masse. */
const WGEO = { baton: { L: 1, m: .5, v: 12 }, epee: { L: 1.2, m: .6, v: 12 }, lance: { L: 1.9, m: .8, v: 7 }, arc: { L: 0, m: 0, v: 0 }, marteau: { L: 1.1, m: 1.6, v: 7 }, fouet: { L: 1.8, m: .3, v: 8 } }, HITV = 11;
function fightInit(w, tac, wl, ar, n, tr = 1, fr = 0) {
  const W = WEAP[w], e = foe(n), t = TACT[tac], G2 = WGEO[w], tech = 1 + (wl >= 25 ? .1 : 0) + (wl >= 50 ? .15 : 0) + (wl >= 75 ? .2 : 0), hp = 50 + 4 * wl + 3 * ar, k = e.boss ? 1.45 : 1;
  const wd = new P.World({ gravity: V(0, -10) }), g = wd.createBody(); g.createFixture({ shape: new P.Edge(V(-9, 0), V(9, 0)), friction: .9 }); g.createFixture({ shape: new P.Edge(V(-5.6, 0), V(-5.6, 6)) }); g.createFixture({ shape: new P.Edge(V(5.6, 0), V(5.6, 6)) });
  const mb = wd.createDynamicBody({ position: V(-2.2, .5), fixedRotation: true, linearDamping: 1.2 }); mb.createFixture({ shape: new P.Circle(.5), density: 1.2, friction: .1, filterGroupIndex: -1, userData: 'm' });
  const eb = wd.createDynamicBody({ position: V(2.4, .5 * k), fixedRotation: true, linearDamping: 1.2 }), re = .5 * k; eb.createFixture({ shape: new P.Circle(re), density: 1.2 * (e.trait === 'heavy' ? 1.7 : 1) * (e.boss ? 1.6 : 1), friction: .1, filterCategoryBits: 4, userData: 'e' });
  let wb = null, jt = null;
  if (G2.L) { const A = 1.5, ax = V(-1.85, .7); wb = wd.createDynamicBody({ position: V(ax.x + Math.cos(A) * G2.L / 2, ax.y + Math.sin(A) * G2.L / 2), angle: A, bullet: true }); wb.createFixture({ shape: new P.Box(G2.L / 2, .1), density: G2.m / (G2.L * .2), filterCategoryBits: 2, filterMaskBits: 4, userData: 'w' });
    if (w === 'marteau') wb.createFixture({ shape: new P.Box(.22, .3, V(G2.L / 2, 0), 0), density: 3, filterCategoryBits: 2, filterMaskBits: 4, userData: 'w' });
    jt = wd.createJoint(new P.RevoluteJoint({ enableMotor: true, maxMotorTorque: 400, motorSpeed: 0, enableLimit: true, lowerAngle: -1.85, upperAngle: 0 }, mb, wb, ax)); }
  const s = { w, wd, mb, eb, wb, jt, G2, re, k, t: 0, k0: 0, res: null, evs: [], fr, used: 0, tkind: 'n', sw: 0, swT: 0, swHit: false, swMult: 1, isTech: false, qn: 0, qm: 1, qpierce: 0, qT: 0, lg: 0, lh: true, arrows: [], dead: [], pend: [], tac, r: Math.random,
    me: { hp, max: hp, atk: W.d * (1 + wl * .12) * tech * t[1] * tr, iv: W.s, cd: W.s, crit: .05 + wl * .004 + (w === 'epee' ? .05 : 0), take: t[2] * (w === 'baton' ? .85 : 1), elan: 0, guard: 0, pg: 0, gcd: 0, dodge: 0, dcd: 0, hcd: 0, poison: 0, auto: Math.min(.4, wl / 250), kb: 0, x: -2.2, y: .5 },
    en: { ...e, max: e.hp, cd: 1.3, tel: 0, stun: 0, brk: 0, rage: 0, iv: e.trait === 'fast' ? .8 : 1.3, x: 2.4, y: .5 * k, kb: 0 } };
  s.k = 0; s.k0 = 0; s.wa = 1.5;
  const hitE = (f, o) => { // arme ou flèche contre l'adversaire
    if (s.res || s.me.hp <= 0) return; const m = s.me, e2 = s.en, isA = f.getUserData() === 'a'; if (!isA && (s.sw !== 1 || s.swHit)) return; const body = f.getBody(), wm = c => c; const p = body.getWorldCenter();
    let v; if (isA) v = Math.hypot(body.getLinearVelocity().x - eb.getLinearVelocity().x, body.getLinearVelocity().y - eb.getLinearVelocity().y); else { const tip = body.getWorldPoint(V(G2.L, 0)), vt = body.getLinearVelocityFromWorldPoint(tip); v = Math.hypot(vt.x - eb.getLinearVelocity().x, vt.y - eb.getLinearVelocity().y); }
    const sf = clamp(v / HITV, .55, 1.5), tc = s.isTech && !isA || (isA && f.tech), mult = isA ? (f.tech ? 1.2 : 1) : s.swMult, sh = e2.trait === 'shield' && e2.brk <= 0, pierce = w === 'lance' || (isA ? f.pierce : s.qpierce) ? 0 : 1;
    let d = Math.max(1, m.atk * mult * sf - e2.def * (w === 'lance' ? 0 : w === 'arc' ? .6 : .5 + .5 * (tc ? 0 : 1)) * 1) * (sh && !tc ? .5 : 1), c = !tc && s.r() < m.crit; if (c) d *= 2; if (w === 'fouet' && !tc && s.k % 4 === 0) d *= 2;
    if (!isA) s.swHit = true; e2.hp -= d; m.elan = Math.min(100, m.elan + (c ? 10 : 6)); e2.brk = tc ? 5 : e2.brk; s.evs.push({ t: tc ? 'tech' : c ? 'crit' : sh ? 'shield' : 'hit', d: Math.round(d) });
    const em = eb.getMass(); eb.applyLinearImpulse(V(em * (2.2 + 2.6 * sf) * (tc ? 1.6 : 1) * (w === 'marteau' ? 1.5 : 1), em * 1.2), eb.getWorldCenter()); e2.kb = .3 + (tc ? .15 : 0);
    if (tc && w === 'marteau') e2.stun = 2; if (tc && w === 'baton' && s.qn === 0) m.hp = Math.min(m.max, m.hp + m.max * .15); if (isA) s.dead.push(body);
    if (e2.hp <= 0) { e2.hp = 0; s.res = 'win'; } };
  const hitM = () => { // l'adversaire percute Lumi
    const m = s.me, e2 = s.en; if (s.res || s.lh || s.lg <= 0) return; s.lh = true; const heavy = s.tkind === 'h';
    if (m.dodge > 0) { m.elan = Math.min(100, m.elan + 10); s.evs.push({ t: 'dodge' }); return; }
    const v = Math.hypot(eb.getLinearVelocity().x - mb.getLinearVelocity().x, eb.getLinearVelocity().y - mb.getLinearVelocity().y), sf = clamp(v / 6.5, .6, 1.5); let d = e2.atk * m.take * (heavy ? 2 : 1) * sf; const em = eb.getMass(), mm = mb.getMass();
    if (m.guard > 0 && !heavy) { if (m.pg > 0) { m.elan = Math.min(100, m.elan + 25); e2.stun = 1.2; e2.brk = 5; e2.kb = .5; const cd = m.atk * 2; e2.hp -= cd; eb.setLinearVelocity(V(0, 0)); eb.applyLinearImpulse(V(em * 5, em * 2), eb.getWorldCenter()); s.evs.push({ t: 'parry', d: Math.round(cd) }); if (e2.hp <= 0) { e2.hp = 0; s.res = 'win'; } return; } d *= .2; s.evs.push({ t: 'block' }); eb.applyLinearImpulse(V(em * 2.5, em), eb.getWorldCenter()); e2.kb = .3; }
    else if (s.r() < m.auto) { d *= .5; s.evs.push({ t: 'block' }); }
    mb.applyLinearImpulse(V(-mm * (heavy ? 5 : 3), mm * 1.5), mb.getWorldCenter()); m.kb = .3; m.hp -= Math.max(1, d); s.evs.push({ t: 'hurt', d: Math.round(Math.max(1, d)) }); if (e2.trait === 'poison' || (e2.boss && s.r() < .3)) m.poison = 4; if (m.hp <= 0) { m.hp = 0; s.res = 'lose'; } };
  wd.on('begin-contact', c => { const A = c.getFixtureA(), B = c.getFixtureB(), a = A.getUserData(), b = B.getUserData(); const ws = a === 'w' || a === 'a' ? A : b === 'w' || b === 'a' ? B : null; if (ws && (a === 'e' || b === 'e')) hitE(ws); else if ((a === 'm' && b === 'e') || (a === 'e' && b === 'm')) hitM(); });
  wd.on('pre-solve', c => { const a = c.getFixtureA().getUserData(), b = c.getFixtureB().getUserData(); if (s.me.dodge > 0 && ((a === 'm' && b === 'e') || (a === 'e' && b === 'm'))) c.setEnabled(false); });
  return s;
}
function fightSwing(s) { // lance un coup (corps articulé) ou une flèche
  const m = s.me, W = s.w; if (s.qn > 0) { s.swMult = s.qm; s.isTech = true; s.qn--; } else { s.swMult = 1; s.isTech = false; } s.k++; s.swHit = false; s.sw = 1; s.swT = 0;
  if (W === 'arc') { const b = s.wd.createDynamicBody({ position: V(s.mb.getPosition().x + .6, .75), bullet: true, linearVelocity: V(13, 2.6), angularDamping: 2 }); b.createFixture({ shape: new P.Box(.28, .04), density: .6, filterCategoryBits: 2, filterMaskBits: 4, userData: 'a' }); b.getFixtureList().tech = s.isTech; b.getFixtureList().pierce = 0; s.arrows.push(b); } else s.jt.setMotorSpeed(-s.G2.v);
}
function fightOrder(s, k) {
  const m = s.me, e = s.en; if (s.res) return false;
  if (k === 'parry' && m.gcd <= 0) { m.guard = .5; m.pg = .25; m.gcd = 1.3; return true; }
  if (k === 'dodge' && m.dcd <= 0) { m.dodge = .4; m.dcd = 1.2; m.kb = .4; s.mb.setLinearVelocity(V(-3.4, 4.6)); return true; }
  if (k === 'heal' && m.hcd <= 0 && s.fr - s.used > 0) { s.used++; const h = Math.round(m.max * .35); m.hp = Math.min(m.max, m.hp + h); m.poison = 0; m.hcd = 4; s.evs.push({ t: 'heal', d: h }); return true; }
  if (k === 'tech' && m.elan >= 50) {
    m.elan -= 50; const W = s.w; let n = 1, mu = 3; if (W === 'lance') mu = 3.4; if (W === 'fouet') { n = 4; mu = 1; } if (W === 'arc') { n = 3; mu = 1.2; } if (W === 'epee') { n = 2; mu = 2.2; } if (W === 'marteau') mu = 3.2;
    s.qn = n; s.qm = mu; s.qpierce = W === 'lance' ? 1 : 0; s.qT = 0; s.mb.applyLinearImpulse(V(s.mb.getMass() * 6, 0), s.mb.getWorldCenter()); m.kb = .25; s.tflash = 1; return true;
  }
  return false;
}
function fightStep(s, dt, r = Math.random) {
  if (s.res) return; s.t += dt; s.r = r; const m = s.me, e = s.en, mb = s.mb, eb = s.eb; s.evs = []; s.ev = null;
  for (const k of ['guard', 'pg', 'gcd', 'dodge', 'dcd', 'hcd', 'kb']) m[k] = Math.max(0, m[k] - dt); e.brk = Math.max(0, e.brk - dt); e.kb = Math.max(0, e.kb - dt); s.lg = Math.max(0, s.lg - dt);
  if (m.poison > 0) { m.poison -= dt; m.hp -= m.max * .02 * dt; if (m.hp <= 0) { m.hp = 0; s.res = 'lose'; return; } }
  if (!e.rage && e.boss && e.hp < e.max * .5) { e.rage = 1; e.atk *= 1.25; e.iv *= .8; s.evs.push({ t: 'rage' }); }
  const mp = mb.getPosition(), ep = eb.getPosition(), gap = ep.x - mp.x, G2 = s.G2, reach = s.w === 'arc' ? 5 : .4 + G2.L + s.re;
  // Lumi : se place à bonne distance et frappe quand l'adversaire est à portée
  m.cd -= dt; const vm = mb.getLinearVelocity();
  if (!m.kb) { const dg = reach * .88 * (s.tac === 'att' ? .9 : s.tac === 'def' ? 1.12 : 1) + (s.w === 'arc' ? -1.2 : 0), want = clamp((gap - dg) * 3, -3, 3.4) * (s.sw === 1 && s.w !== 'arc' ? .3 : 1); mb.setLinearVelocity(V(vm.x + (want - vm.x) * Math.min(1, dt * 9), vm.y)); }
  if (s.sw === 0 && (s.qn > 0 ? (s.qT -= dt) <= 0 : m.cd <= 0) && gap <= reach + .25) { if (s.qn <= 0) m.cd += m.iv; else s.qT = .08; fightSwing(s); }
  if (s.sw > 0) { s.swT += dt; if (s.w === 'arc') { if (s.swT > .18) { s.sw = 0; } } else { const a = s.jt.getJointAngle(); if (s.sw === 1 && (a <= -1.8 || s.swT > .4)) { s.sw = 2; s.jt.setMotorSpeed(s.G2.v * .5); } else if (s.sw === 2 && (a >= -.05 || s.swT > 1.2)) { s.sw = 0; s.jt.setMotorSpeed(0); } } }
  // adversaire
  if (e.stun > 0) e.stun -= dt;
  else if (e.tel > 0) { e.tel -= dt; if (!e.kb) eb.setLinearVelocity(V(.7, eb.getLinearVelocity().y)); if (e.tel <= 0) { const h = s.tkind === 'h', sp = (e.trait === 'fast' ? 1.25 : 1) * (e.rage ? 1.1 : 1); s.lg = h ? .5 : .34; s.lh = false; e.cd = e.iv; eb.setLinearVelocity(V(-(h ? 6.2 : 7) * sp, h ? 5.6 : 0)); } }
  else if (s.lg <= 0) { e.cd -= dt; if (!e.kb) { const want = gap > 2.9 ? -1.7 : gap < 1.7 ? 1.4 : 0, v = eb.getLinearVelocity(); eb.setLinearVelocity(V(v.x + (want - v.x) * Math.min(1, dt * 6), v.y)); } if (e.cd <= 0 && gap < 3.1 && !e.kb) { const h = (e.trait === 'heavy' && r() < .5) || (e.boss && r() < .3); s.tkind = h ? 'h' : 'n'; e.tel = h ? 1.1 : .8; s.evs.push({ t: 'tel', h }); } }
  s.wd.step(dt, 8, 3);
  for (const b of s.dead) { s.wd.destroyBody(b); s.arrows = s.arrows.filter(a => a !== b); } s.dead = [];
  for (const b of s.arrows.slice()) { const p = b.getPosition(); if (p.y < -.2 || p.x > 6 || p.x < -6) { s.wd.destroyBody(b); s.arrows = s.arrows.filter(a => a !== b); } else b.setAngle(Math.atan2(b.getLinearVelocity().y, b.getLinearVelocity().x)); }
  const np = mb.getPosition(), ne = eb.getPosition(); m.x = np.x; m.y = np.y; e.x = ne.x; e.y = ne.y; s.wa = s.wb ? s.wb.getAngle() : 0;
  if (e.hp <= 0 && !s.res) { e.hp = 0; s.res = 'win'; } if (m.hp <= 0 && !s.res) { m.hp = 0; s.res = 'lose'; }
  const q = s.evs.find(v => v.t === 'hit' || v.t === 'crit' || v.t === 'tech'); if (q) { s.ev = q.t; s.dmg = q.d; }
}
if (typeof module !== 'undefined') module.exports = { foe, fightInit, fightStep, fightOrder, WEAP, lvlOf, xpAt };

/* ---- Dojo et arène : on voit Lumi s'entraîner et se battre ---- */
const DUR = [[15, '15 min'], [60, '1 h'], [240, '4 h']];
let dojoTab = 'train';
const dojoDone = () => G.dojo && Date.now() >= G.dojo.t1;
function dojoSheet() {
  const d = G.dojo;
  const tabs = `<div class="tabs"><button data-r="dt:train" class="${dojoTab === 'train' ? 'on' : ''}">Dojo</button><button data-r="dt:arena" class="${dojoTab === 'arena' ? 'on' : ''}">Arène</button></div>`; let b;
  if (dojoTab === 'train') {
    const run = d ? `<div class="plot ${dojoDone() ? 'ripe' : ''}"><b>${WEAP[d.w].n} · ${dojoDone() ? 'terminé !' : fmtDur(d.t1 - Date.now())}</b>${dojoDone() ? `<button class="sun" data-r="dcol">Récupérer +${d.xp} XP</button>` : `<button data-r="dwatch">Regarder</button><span>Continue même hors ligne.</span>`}</div>` : '<p class="mut">Lumi apprend chaque arme pour de vrai : regarde-le s’améliorer, ou lance une séance longue qui continue hors ligne.</p>';
    b = run + Object.entries(WEAP).map(([k, W]) => k in G.wl ? `<div class="ms"><b>${W.n}</b><span>Niv. ${lvl(k)} · ${W.x}</span>${lvBar(k)}<div class="row"><button class="go" data-r="dlearn:${k}">Apprendre en direct</button>${DUR.map(([m, t]) => `<button data-r="dtr:${k}:${m}" ${d ? 'disabled' : ''}>${t}</button>`).join('')}</div></div>` : `<div class="ms"><b>${W.n}</b><span>${W.x}</span><button class="buy ${G.coins >= W.p ? 'sun' : ''}" data-r="dbuy:${k}" ${G.coins >= W.p ? '' : 'disabled'}>Acheter · ${W.p} ${ic('piece')}</button></div>`).join('');
  } else {
    const n = Math.min(50, G.arena + 1), f = foe(n);
    b = `<p class="mut">Adversaire ${n}/50 : <b>${f.n}</b>${f.boss ? ' (chef !)' : ''}. Niveau d’arène ${lvl('arene')}. Plus ${esc(G.name)} a bien appris son arme, plus il frappe fort.</p><div class="row">${Object.keys(G.wl).map(k => `<button data-r="dw:${k}" class="${G.wpn === k ? 'on' : ''}">${WEAP[k].n} ${lvl(k)}</button>`).join('')}</div><div class="row">${Object.entries(TACT).map(([k, t]) => `<button data-r="dtac:${k}" class="${G.tac === k ? 'on' : ''}">${t[0]}</button>`).join('')}</div><button class="go" data-r="fight" >${G.arena >= 50 ? 'Arène vaincue ! Revanche (entraînement)' : 'Combattre'}</button>`;
  }
  sheet(`<div class="head"><h2>Dojo et arène</h2><span class="coin">${ic('piece')}<b>${G.coins}</b></span><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div>${tabs}${b}`);
}
function startDojo(w, m) { startScene('w_' + w, 'dojo'); mk(brain(cur).m.slice()); env.live = true; panel(); top(); }
function dojoHtml() { const d = G.dojo; return `<div class="head"><b>${WEAP[wk(cur)].n} · niveau ${lvl(cur)}</b></div>${lvBar(cur)}<p class="mut" id="dj">${d && d.w === wk(cur) ? (dojoDone() ? 'Séance terminée !' : 'Séance : ' + fmtDur(d.t1 - Date.now())) : 'Lumi s’exerce avec ce qu’il a appris.'}</p>${d && d.w === wk(cur) && dojoDone() ? `<button class="sun" data-r="dcol">Récupérer +${d.xp} XP</button>` : ''}`; }
function startFight() {
  if (G.energy < 8) { toast(`${G.name} est trop fatigué pour combattre.`); return; } if (G.food < 10) { toast(`${G.name} a trop faim pour combattre.`); return; }
  const n = G.arena >= 50 ? 50 : G.arena + 1, w = G.wpn; G.energy -= 8; G.food -= 6; startScene('duel', 'duel');
  env = new ENVS.duel(1, { w, tac: G.tac, wl: lvl(w), ar: lvl('arene'), n, tr: 1 + clamp(best('w_' + w) / 20, 0, 1) * .25, fr: G.fruits }); env.live = true; act = () => []; panel(); top();
}
function duelHtml() { const s = env.s, f = s.en; return `<div class="head"><b>${f.n}${f.trait ? ' · ' + TRN[f.trait] : ''}</b></div><div class="row duel"><button data-r="o:parry" id="o-parry">Parer <small>(1)</small></button><button data-r="o:dodge" id="o-dodge">Esquiver <small>(2)</small></button><button data-r="o:tech" id="o-tech">${TECH[G.wpn]} <small>(3)</small></button><button data-r="o:heal" id="o-heal">Soin <small>(4)</small></button></div><p class="mut">${f.trait === 'heavy' ? 'Les coups lourds (!!) ne se parent pas : esquive-les. ' : ''}Pare quand le « ! » est presque fini pour une parade parfaite. L'élan monte à chaque coup.</p>`; }
function duelTick() { if (phase !== 'duel' || !env || !env.s) return; const m = env.s.me, e = env.s.en, q = (id, f) => { const b = $('#' + id); if (b) f(b); };
  q('o-parry', b => { b.disabled = m.gcd > 0; b.classList.toggle('sun', e.tel > 0 && e.tel < .35 && env.s.tkind === 'n'); }); q('o-dodge', b => { b.disabled = m.dcd > 0; b.classList.toggle('sun', e.tel > 0 && e.tel < .45 && env.s.tkind === 'h'); });
  q('o-tech', b => { b.disabled = m.elan < 50; b.classList.toggle('sun', m.elan >= 50); b.firstChild.nodeValue = TECH[G.wpn] + ' ' + Math.floor(m.elan) + '% '; }); q('o-heal', b => { const k = env.s.fr - env.s.used; b.disabled = m.hcd > 0 || k <= 0; b.firstChild.nodeValue = 'Soin ×' + k + ' '; }); }
function duelOrder(k) { if (phase === 'duel' && env && env.order) env.order(k); duelTick(); }
function duelEnd() {
  const s = env.s, n = env.num, win = s.res === 'win', w = G.wpn; let c = 0; G.fruits = Math.max(0, G.fruits - s.used);
  if (win) { c = (4 + 2 * n) * (n % 10 ? 1 : 2); if (n <= G.arena) c = Math.round(c / 4); G.coins += c; G.arena = Math.max(G.arena, n); addXp(w, 20 + 4 * n); addXp('arene', 40 + 8 * n); G.joy = clamp(G.joy + 6, 0, 100); fan(); } else { addXp(w, 5); G.joy = clamp(G.joy - 3, 0, 100); }
  phase = ''; go('home'); dojoTab = 'arena'; sheet(`<div class="head"><h2>${win ? 'Victoire !' : 'Défaite…'}</h2></div><p>${win ? `+${c} pièces. Prochain adversaire : ${foe(Math.min(50, G.arena + 1)).n}.` : 'Entraîne encore ton arme ou change de tactique.'}</p><button class="go" data-r="dojo">Continuer</button>`); top(); save();
}
const RPG = {
  seed: k => { const c = CROPS[k]; if (!c || G.coins < c.seed || lvl('pot') < c.lv) return; G.coins -= c.seed; G.pot.seeds[k] = (G.pot.seeds[k] || 0) + 1; snd(500, .1, 'sine', .05, 700); potSim(); potBack(); top(); save(); },
  parcel: () => { const c = 30 * 2 ** (G.pot.n - 1); if (G.pot.n >= 8 || G.coins < c) return; G.coins -= c; G.pot.n++; G.pot.p.push(null); potBack(); top(); save(); },
  o: k => duelOrder(k), send: sendChat, chat: toggleChat, hist: toggleHist,
  dt: t => { dojoTab = t; dojoSheet(); }, dw: k => { G.wpn = k; dojoSheet(); }, dtac: k => { G.tac = k; dojoSheet(); }, dojo: () => { if (mode === 'train') { phase = ''; go('home'); } dojoSheet(); }, fight: startFight,
  dlearn: k => startSkill('w_' + k), dwatch: () => startDojo(G.dojo.w),
  dbuy: k => { if (G.coins < WEAP[k].p) return; G.coins -= WEAP[k].p; G.wl[k] = 0; chirp(1.1); dojoSheet(); top(); save(); },
  dtr: (k, m) => { if (G.dojo) return; if (G.energy < 10 || G.food < 12) { toast(`${G.name} est trop fatigué ou a faim.`); return; } G.energy -= 10; G.food -= 10; G.dojo = { w: k, t1: Date.now() + m * 6e4, xp: Math.round(m * 14) }; save(); startDojo(k); },
  dcol: () => { const d = G.dojo; if (!d || !dojoDone()) return; G.dojo = null; addXp(d.w, d.xp); chirp(1.2); burst('conf', W / 2, H * .4, 24); if (mode === 'train') { phase = ''; go('home'); } dojoSheet(); top(); save(); }
};
document.addEventListener('click', e => { const b = e.target.closest('button[data-r]'); if (!b) return; const [a, ...r] = b.dataset.r.split(':'); if (RPG[a]) RPG[a](...r); });
setInterval(() => { potTick(); landTick(); duelTick(); const d = $('#dj'); if (d && phase === 'dojo' && G.dojo) { const t = dojoDone() ? 'Séance terminée !' : 'Séance : ' + fmtDur(G.dojo.t1 - Date.now()); if (d.textContent !== t) { d.textContent = t; if (dojoDone()) panel(); } } }, 1000);

addEventListener('keydown', e => { if (phase === 'duel' && mode === 'train' && e.target.tagName !== 'INPUT') { const k = { 1: 'parry', 2: 'dodge', 3: 'tech', 4: 'heal', p: 'parry', e: 'dodge', s: 'tech', h: 'heal' }[e.key]; if (k) duelOrder(k); } if (e.key === 'Enter' && e.target.id === 'chatin') sendChat(); if (e.key === 'Escape' && chatOpen) { chatOpen = histOpen = false; chatVis(); } });
setInterval(duelTick, 100);

/* ---- Câlins, bulles de dialogue ---- */
const pk = a => a[Math.random() * a.length | 0];
function say(txt, t = 3.4) { if (home) home.say = { txt, until: T + t }; }
function drawSay() {
  const h = home; if (!h || !h.say || T > h.say.until || mode !== 'home') return; const p = h.b.getPosition(), words = h.say.txt.split(' '), lines = []; let l = '';
  cx.font = '700 15px Grandstander,sans-serif'; for (const w of words) { if ((l + ' ' + w).length > 30 && l) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l);
  const w = Math.max(...lines.map(s => cx.measureText(s).width)) + 26, hh = lines.length * 20 + 16, x = clamp(X(p.x), w / 2 + 8, W - w / 2 - 8), y = Y(p.y) - S * 1.1 - hh;
  cx.save(); cx.globalAlpha = clamp((h.say.until - T) * 3, 0, 1); fill(cx, '#fffaf0', c => { rr(c, x - w / 2, y, w, hh, 14); c.moveTo(x - 8, y + hh); c.lineTo(clamp(X(p.x), x - w / 2 + 16, x + w / 2 - 16), y + hh + 12); c.lineTo(x + 8, y + hh); });
  cx.fillStyle = '#4a3a55'; cx.textAlign = 'center'; lines.forEach((s, i) => cx.fillText(s, x, y + 22 + i * 20)); cx.restore();
}
function autoSay(dt) {
  const h = home; if (!h || mode !== 'home') return; h.chat = (h.chat ?? 20) - dt; if (h.chat > 0) return; h.chat = 30 + Math.random() * 40;
  const l = G.food < 25 ? ['J’ai un petit creux…', 'Mon ventre gargouille.'] : G.clean < 25 ? ['Je me sens un peu sale…'] : G.joy < 25 ? ['On joue un peu ?', 'Je m’ennuie…'] : G.energy < 25 ? ['Je commence à avoir sommeil.'] : ['Quelle belle journée !', 'Tu veux discuter ?', 'Je m’entraîne bientôt ?', `J’ai ${total()} étoiles !`, 'Regarde comme je saute bien !'];
  say(pk(l), 3.8);
}

/* ---- Discussion écrite : réponses locales, selon l'état réel de Lumi ---- */
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const JOKES = ['Pourquoi les plantes ne vont jamais sur Internet ? Parce qu’elles ont peur des virus !', 'Qu’est-ce qui est vert et qui monte et descend ? Un petit pois dans un ascenseur.', 'Pourquoi le mochi a rejoint l’équipe ? Parce qu’il est très rebondissant !', 'Que dit un escargot sur une tortue ? Hiiiiii !', 'Quel est le comble pour un jardinier ? De raconter des salades.', 'Pourquoi les poissons détestent l’ordinateur ? À cause du filet.'];
function chatReply(raw) {
  const t = nrm(raw.trim()), p = G.pname ? ', ' + G.pname : '', n = G.name, has = re => re.test(t), days = Math.max(0, Math.floor((Date.now() - G.born) / 864e5));
  let m;
  if ((m = t.match(/(?:je m'?appelle|moi c'?est|mon prenom (?:est|c'?est)|appelle.moi) ([a-z-]{2,16})/))) { G.pname = cap(m[1]); return pk([`Enchanté ${G.pname} ! Je vais retenir ton prénom.`, `${G.pname}… c’est joli ! Je m’en souviendrai.`]); }
  if (has(/^(oui|ouais|yep)\b/)) return pk(['Super !', 'Chouette, on est d’accord.', 'Hihi, je savais !']); if (has(/^(non|nan|nope)\b/)) return pk(['Ah… d’accord.', 'Pas grave, on trouvera autre chose.', 'Je comprends.']);
  if (has(/(comment (tu )?t'?appelles|ton nom|qui es.tu|t'?es qui)/)) return `Je suis ${n}, un petit mochi qui apprend plein de choses. Et toi${G.pname ? ', tu es ' + G.pname : ', comment tu t’appelles ?'} ?`;
  if (has(/(mon (nom|prenom)|tu sais comment je m)/)) return G.pname ? `Tu t’appelles ${G.pname}, bien sûr !` : 'Je ne le sais pas encore… dis-moi « je m’appelle … ».';
  if (has(/^(salut|bonjour|coucou|hello|hey|yo|bonsoir|cc)\b/)) { const h = new Date().getHours(); return pk([h >= 18 || h < 5 ? `Bonsoir${p} !` : `Bonjour${p} !`, `Coucou${p} !`, `Salut${p} ! Contente de te voir.`]) + (G.food < 30 ? ' J’ai un peu faim, d’ailleurs…' : ''); }
  if (has(/(au revoir|bye|a plus|a demain|bonne nuit|bonne soiree|a bientot)/)) return pk([`À bientôt${p} ! Reviens vite.`, 'Bonne nuit, je vais rêver d’entraînement.', 'Au revoir ! Je garde le potager à l’œil.']);
  if (has(/(je t'?aime|t'?adore|bisou|mon ami|tu es mon|calin)/)) { G.joy = Math.min(100, G.joy + 5); return pk([`Moi aussi je t’aime${p} !`, 'Ça me fait chaud au cœur…', 'Tu es mon humain préféré !']); }
  if (has(/(merci)/)) return pk(['Avec plaisir !', 'De rien !', 'C’est normal entre amis.']);
  if (has(/(nul|idiot|bete|moche|stupide|debile|je te deteste|ferme)/)) { G.joy = Math.max(0, G.joy - 4); return pk(['Aïe… ça me fait de la peine.', 'Pourquoi tu dis ça ? Je fais de mon mieux…', '…']); }
  if (has(/(bravo|genial|super|bien joue|tu es fort|mignon|beau|belle|trop fort|champion)/)) { G.joy = Math.min(100, G.joy + 2); return pk(['Merci ! Ça me motive.', 'Hihi, je rougis.', 'Je vais encore progresser !']); }
  if (has(/(ca va|comment vas|comment tu vas|la forme|tu vas bien)/)) { const w = [['food', G.food], ['clean', G.clean], ['joy', G.joy], ['energy', G.energy]].sort((a, b) => a[1] - b[1])[0]; if (w[1] > 60) return pk([`Ça va très bien${p} ! Et toi ?`, 'Super forme ! Et toi ?']); return { food: 'Je crois que j’ai un peu faim…', clean: 'Je me sens un peu sale.', joy: 'Je m’ennuie un peu, on joue ?', energy: 'Je suis fatigué, un dodo me ferait du bien.' }[w[0]]; }
  if (has(/(faim|manger|mange|nourri|a manger)/)) return G.food < 40 ? pk(['Oui, j’ai faim !', 'Je mangerais bien un onigiri…']) : `Non, ça va : je suis à ${Math.round(G.food)} % de faim. Mais je ne dis jamais non à un gâteau !`;
  if (has(/(sale|propre|laver|bain|douche)/)) return G.clean < 40 ? 'Oui, je suis sale… un petit coup d’éponge ?' : 'Je suis tout propre, merci !';
  if (has(/(fatigu|dormir|sommeil|dodo|energie|repos)/)) return G.energy < 35 ? 'Oui… j’ai besoin de dormir. Je m’entraîne aussi en rêve, tu sais.' : `J’ai encore de l’énergie (${Math.round(G.energy)} %) !`;
  if (has(/(sais.*faire|apprend|competence|capable|que fais|activite)/)) { const top = IDS.filter(open).sort((a, b) => lvl(b) - lvl(a)).slice(0, 3).filter(i => lvl(i) > 1); return top.length ? `Je sais ${top.map(i => SK[i].n.toLowerCase() + ' (niveau ' + lvl(i) + ')').join(', ')}. Et j’en apprends d’autres !` : 'Pas encore grand-chose… emmène-moi apprendre !'; }
  if (has(/(niveau|maitrise|xp|progress|etoile)/)) { const a = IDS.filter(open).sort((x, y) => lvl(y) - lvl(x))[0]; return `J’ai ${total()} étoiles. Ma meilleure maîtrise est ${SK[a].n.toLowerCase()} au niveau ${lvl(a)} (${TIT[Math.floor(lvl(a) / 10)]}).`; }
  if (has(/(arme|epee|baton|lance|arc|marteau|fouet|combat|arene|battre|dojo|monstre)/)) return G.arena ? `J’ai battu ${G.arena} adversaire${G.arena > 1 ? 's' : ''} dans l’arène. Mon arme préférée est ${WEAP[Object.keys(G.wl).sort((a, b) => lvl(b) - lvl(a))[0]].n.toLowerCase()}. Pare au bon moment, ça aide !` : 'Je n’ai encore combattu personne. Le dojo m’attend !';
  if (has(/(potager|legume|plante|jardin|radis|carotte|tomate|recolte|graine)/)) { const r = potRipe(), k = G.pot.p.filter(Boolean).length; return r ? `Il y a ${r} culture${r > 1 ? 's' : ''} à récolter !` : k ? `${k} culture${k > 1 ? 's poussent' : ' pousse'}, patience.` : 'Le potager est vide… plantons quelque chose !'; }
  if (has(/(meteo|temps qu|pluie|neige|soleil|froid|chaud|il fait)/)) return REAL.on ? `Dehors, il fait ${Math.round(REAL.temp)}°${G.loc && G.loc.city ? ' à ' + G.loc.city : ''}${REAL.kind === 'pluie' ? ' et il pleut' : REAL.kind === 'neige' ? ' et il neige' : ''}. ${REAL.temp < 8 ? 'Je mets mon écharpe !' : ''}` : `On est en ${SEA_N[season()].toLowerCase()}. Active la météo dans les réglages pour que je sache le temps réel !`;
  if (has(/(quel age|ton age|ne quand|anniversaire|depuis quand)/)) return days ? `J’ai ${days} jour${days > 1 ? 's' : ''}.` : 'Je viens de naître aujourd’hui !';
  if (has(/(blague|drole|faire rire|rire)/)) return pk(JOKES);
  if (has(/(couleur)/)) return `Je suis ${G.col}, et j’adore ça.`;
  if (has(/(prefere|aime.*(manger|plat)|ton plat|gout)/)) { const l = Object.keys(G.known).filter(k => taste(k) === 2).map(k => FOODS[k].n.toLowerCase()); return l.length ? `J’adore : ${l.join(', ')} !` : 'Je ne connais pas encore mes plats préférés. Fais-moi goûter des choses !'; }
  if (has(/(jouer|jeu|ennui|s'?ennuie|on fait quoi)/)) return pk(['On pourrait aller au dojo ou au potager !', 'Fais-moi apprendre quelque chose de nouveau.', 'Jouons au ballon !']);
  if ((m = t.match(/je suis (triste|content|heureux|fatigue|stresse|malade|ennuye|en colere|joyeux)/))) return { triste: 'Oh… je reste avec toi. Un câlin ?', content: 'Je suis content aussi alors !', heureux: 'Ça me rend heureux aussi !', joyeux: 'Ça fait plaisir à voir !', fatigue: 'Repose-toi bien, je veille.', stresse: 'Respire. Je suis là.', malade: 'Prends soin de toi, vraiment.', ennuye: 'On joue ensemble ?', 'en colere': 'Raconte-moi, ça aidera peut-être.' }[m[1]];
  if (has(/(pourquoi|comment|qu'?est.ce|quoi|qui |ou est|quand)/)) return pk(['Bonne question… je n’en sais rien !', 'Hmm, je réfléchis… je crois que ça dépend.', 'Je suis encore en train d’apprendre, tu sais.']);
  const w = t.split(/[^a-z]+/).filter(x => x.length > 4).sort((a, b) => b.length - a.length)[0];
  return w ? pk([`« ${w} »… raconte-m’en plus !`, `Hmm, ${w}. Je ne connais pas bien, mais ça m’intéresse.`, `Tu parles de ${w} ? J’aimerais comprendre.`]) : pk(['Hein ? Dis-moi autrement.', 'Je t’écoute !', 'Hihi, continue.', 'Raconte !']);
}
let chatOpen = false, histOpen = false;
function chatVis() {
  let el = $('#chatbar'); if (!el) { document.body.insertAdjacentHTML('beforeend', `<div id="chathist" hidden></div><div id="chatecho" hidden></div><div id="chatbar" hidden><button class="round" data-r="hist" aria-label="Historique de discussion">${ic('menu')}</button><input id="chatin" maxlength="140" placeholder="Écris à ${esc(G.name)}…" autocomplete="off"><button class="go" data-r="send" aria-label="Envoyer">Envoyer</button></div>`); el = $('#chatbar'); }
  const on = chatOpen && mode === 'home' && $('#sheet').hidden; el.hidden = !on; $('#chathist').hidden = !(on && histOpen); if (!on) $('#chatecho').hidden = true;
}
function histHtml() { return (G.chat || []).map(([w, x]) => `<p class="${w}">${esc(x)}</p>`).join('') || '<p class="l">Aucun message pour l’instant.</p>'; }
function toggleChat() { chatOpen = !chatOpen; histOpen = false; if (chatOpen && !(G.chat || []).length) { G.chat = [['l', `Coucou${G.pname ? ' ' + G.pname : ''} ! Écris-moi ce que tu veux.`]]; say(G.chat[0][1], 4); } chatVis(); if (chatOpen) setTimeout(() => { const i = $('#chatin'); if (i) i.focus(); }, 50); }
function toggleHist() { histOpen = !histOpen; const h = $('#chathist'); h.innerHTML = histHtml(); chatVis(); h.scrollTop = h.scrollHeight; }
function sendChat() {
  const i = $('#chatin'); if (!i) return; const v = i.value.trim(); if (!v) return; i.value = ''; G.chat = G.chat || []; G.chat.push(['u', v]);
  const ec = $('#chatecho'); ec.textContent = v; ec.hidden = false; clearTimeout(ec.t); ec.t = setTimeout(() => ec.hidden = true, 3200);
  setTimeout(() => { const a = chatReply(v); G.chat.push(['l', a]); G.chat = G.chat.slice(-60); chirp(1.1); say(a, 2.5 + a.length * .06); feel('happy', 'open', 1.4); const h = $('#chathist'); if (h && !h.hidden) { h.innerHTML = histHtml(); h.scrollTop = h.scrollHeight; } save(); top(); }, 450 + Math.random() * 500);
}

/* ---- Métiers : missions à difficulté, séries, contrats du jour ---- */
const TIERS = [['Facile', 1, 1], ['Normal', 1.8, 1.3], ['Difficile', 3, 1.6]], tierTarget = (id, t) => SK[id].st[t], tierOpen = (id, t) => t === 0 || stars(id) >= t;
function ctToday() {
  const d = rpDay(); if (G.ct.d !== d) { const ids = IDS.filter(i => JOBS[i] && open(i)), l = [], s = d.charCodeAt(9) * 13 + d.charCodeAt(8) * 7 + d.charCodeAt(6) * 3;
    for (let k = 0; k < 6 && l.length < 3 && ids.length; k++) { const id = ids[Math.floor(hash(s + k * 5.3) * ids.length)]; if (l.some(c => c.id === id)) continue; const ok = [0, 1, 2].filter(t => tierOpen(id, t)); l.push({ id, t: ok[Math.floor(hash(s + k * 9.1) * ok.length)], done: 0 }); }
    G.ct = { d, l }; }
  return G.ct;
}
const ctReward = (id, t) => Math.round(pay(id, tierTarget(id, t)) * TIERS[t][1] * 2) + 10 + 5 * t, workLabel = () => G.wk ? ` / objectif ${fmt(tierTarget(G.wk.id, G.wk.t))} · ${TIERS[G.wk.t][0]}` : '';
function jobSheet() {
  const js = IDS.filter(id => JOBS[id] && open(id)), ct = ctToday().l;
  const tb = id => TIERS.map((T2, t) => `<button data-r="job:${id}:${t}" ${tierOpen(id, t) ? '' : 'disabled'}>${T2[0]}<small>${tierOpen(id, t) ? '≥ ' + fmt(tierTarget(id, t)) : '★'.repeat(t) + ' requis'}</small></button>`).join('');
  sheet(`<div class="head"><h2>Travailler</h2><span class="coin">${ic('piece')}<b>${G.coins}</b></span><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div>` + (js.length ? `<p class="mut">Atteins l’objectif pour toucher la paie complète. Chaque réussite d’affilée ajoute 10 % (série actuelle : <b>${G.js}</b>). ${esc(G.name)} progresse sur le tas.</p>${ct.length ? `<h3>Contrats du jour</h3><div class="grid">${ct.map((c, i) => `<button class="sk ${c.done ? 'lock' : ''}" data-r="ct:${i}" ${c.done ? 'disabled' : ''}><div><b>${c.done ? '✓ ' : ''}${JOBS[c.id].n}</b><span>${TIERS[c.t][0]} · objectif ${fmt(tierTarget(c.id, c.t))}</span><span>Prime : +${ctReward(c.id, c.t)} pièces</span></div></button>`).join('')}</div>` : ''}<h3>Métiers</h3><div class="grid">${js.map(id => { const l = brain(id).hist.at(-1) || best(id), r = rank(id); return `<div class="sk"><canvas data-id="${id}"></canvas><div><b>${JOBS[id].n}</b><span>${RANKS[r][0]} · ${G.jobs[id] || 0} services</span><span>≈ ${Math.max(0, pay(id, l))} pièces × difficulté</span><span class="mut">${nextRank(id)}</span><div class="row tiers">${tb(id)}</div></div></div>`; }).join('')}</div>` : `<p>Apprends d’abord une activité : ${esc(G.name)} pourra s’en servir pour gagner des pièces.</p>`)); thumbs();
}
function startWork(id, t = 0, ci = -1) {
  const e = Math.round(JOBS[id].e * TIERS[t][2]); if (G.energy < e) { toast(`${G.name} est trop fatigué pour ce travail.`); return; } if (G.food < 15) { toast(`${G.name} a trop faim pour travailler.`); return; }
  G.wk = { id, t, ct: ci, e }; cur = id; $('#sheet').hidden = true; go('train'); phase = 'work'; waitT = 0; genDone = 0; ev2 = null; $('#panel').hidden = true; mk(brain(id).m.slice()); topSig = ''; top();
}
function finishWork() {
  const w = G.wk || { id: cur, t: 0, ct: -1, e: JOBS[cur].e }, id = w.id, sc = env.score, tg = tierTarget(id, w.t), ok = sc >= tg, a = rank(id), l = brain(id); l.pop = l.env = null; genDone = 0; ev2 = null; G.jobs[id] = (G.jobs[id] || 0) + 1; const b = rank(id);
  const base = pay(id, sc); G.js = ok ? G.js + 1 : 0; const sb = ok ? Math.min(.5, .1 * (G.js - 1)) : 0, wage = ok ? Math.round(base * TIERS[w.t][1] * (1 + sb)) : Math.round(base * .35);
  let bonus = 0; const c = w.ct >= 0 ? G.ct.l[w.ct] : null; if (c && ok && !c.done) { c.done = 1; bonus = ctReward(id, w.t); } const prime = b > a ? 20 * b : 0, tot = wage + bonus + prime, xp = Math.round(12 * (1 + w.t) * (ok ? 1 : .5));
  phase = ''; G.wk = null; G.coins += tot; G.energy = Math.max(0, G.energy - w.e); G.food = Math.max(0, G.food - 6); G.clean = Math.max(0, G.clean - 4); G.joy = clamp(G.joy + (ok ? 4 : -2), 0, 100); addXp(id, xp * 2); go('home'); if (ok) { chirp(1.2); burst('conf', W / 2, H * .4, 26); } if (b > a) setTimeout(fan, 600);
  sheet(`<div class="head"><h2>${JOBS[id].n}</h2><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div><p><b>${ok ? 'Objectif atteint !' : 'Objectif manqué…'}</b> ${fmt(sc)}${unit(id, sc)} pour ${fmt(tg)} demandés (${TIERS[w.t][0]}).</p><div class="ms"><span>Salaire${ok ? ' × ' + TIERS[w.t][1] : ' réduit'} : <b>${wage}</b></span>${sb ? `<span>Série de ${G.js} : <b>+${Math.round(sb * 100)} %</b> inclus</span>` : ok ? '' : '<span>Série perdue.</span>'}${bonus ? `<span>Contrat du jour : <b>+${bonus}</b></span>` : ''}${prime ? `<span>Promotion ${RANKS[b][0]} : <b>+${prime}</b></span>` : ''}<span>XP de maîtrise : <b>+${xp}</b></span></div><p><b>Total : +${tot} pièces</b></p><div class="row"><button class="go" data-r="job:${id}:${w.t}">Rejouer</button><button data-a="close">Fermer</button></div>`); save();
}
Object.assign(RPG, { job: (id, t) => startWork(id, +t), ct: i => { const c = G.ct.l[i]; if (c && !c.done) startWork(c.id, c.t, +i); } });
