/* ===== Maîtrise, potager hors ligne, dojo et arène ===== */
const xpAt = L => 12 * (L - 1) ** 2, lvlOf = xp => Math.min(100, 1 + Math.floor(Math.sqrt((xp || 0) / 12)));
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

function rpInit() { G.ms = G.ms || {}; G.wl = G.wl || { baton: 0 }; G.dd = G.dd || {}; G.pot = G.pot || { n: 2, p: [null, null] }; G.dojo = G.dojo || null; G.arena = G.arena || 0; G.wpn = G.wpn || 'baton'; G.tac = G.tac || 'eq'; }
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
function masterySheet() {
  const row = (k, n, extra = '') => `<div class="ms"><b>${n}</b><span>Niv. ${lvl(k)} · ${TIT[Math.floor(lvl(k) / 10)]}${extra}</span>${lvBar(k)}</div>`;
  sheet(`<div class="head"><h2>Maîtrises</h2><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div><p class="mut">Plus ${esc(G.name)} pratique, plus il progresse : jusqu’au niveau 100. Les étoiles demandent un niveau (★ 5, ★★ 15, ★★★ 35) et le premier entraînement du jour donne un bonus.</p><h3>Activités</h3>${IDS.filter(open).map(i => row(i, SK[i].n)).join('')}<h3>Armes</h3>${Object.keys(WEAP).filter(k => k in G.wl).map(k => row(k, WEAP[k].n)).join('')}<h3>Vie</h3>${row('pot', 'Potager')}${row('arene', 'Arène', ` · ${G.arena}/50`)}`);
}

/* ---- Potager : une vraie scène, en temps réel (continue hors ligne) ---- */
const potDur = (c, w) => CROPS[c].t * 6e4 * (1 - Math.min(.3, lvl('pot') * .003)) * (1 - .08 * w);
const potLeft = p => p.t0 + potDur(p.c, p.w) - Date.now(), potRipe = () => G.pot ? G.pot.p.filter(p => p && potLeft(p) <= 0).length : 0;
const potXY = i => [-3.6 + (i % 4) * 2.4, i < 4 ? 0 : 1.7];
let potSel = null;
const wSk = () => Object.fromEntries(Object.entries(WEAP).map(([k, W]) => ['w_' + k, { n: W.n, u: ' pts', st: [6, 12, 20], need: 0, but: 'Toucher le mannequin, éviter ses ripostes.', show: 'Avance et recule pour rester à bonne distance, frappe quand il est à portée. Il riposte après être devenu rouge !', pads: [['l', 'Reculer', '←', 'g'], ['r', 'Avancer', '→', 'd'], ['a', 'Frapper', 'Espace', 'haut']], act: q => [(q.r ? 1 : 0) - (q.l ? 1 : 0), q.a ? 1 : -1] }]));
const SK_EXTRA = { pot: { n: 'Potager', u: '', st: [1, 2, 3], need: 99 }, duel: { n: 'Combat', u: '', st: [1, 2, 3], need: 99 }, dojo: { n: 'Dojo', u: '', st: [1, 2, 3], need: 99 } };
function startScene(id, ph) { cur = id; $('#sheet').hidden = true; $('#toast').innerHTML = ''; go('train'); phase = ph; waitT = 0; ev2 = im = cmp = null; $('#pads').hidden = true; topSig = ''; }
function startPot() { potSel = null; startScene('pot', 'pot'); env = { score: 0, t: 0, lx: 0, watT: -9, focus: 0, events: [] }; act = null; panel(); top(); }
function potHtml() {
  const P = G.pot, lv = lvl('pot'), n = P.n;
  const cells = P.p.map((p, i) => { if (!p) return `<div class="plot"><b>${i + 1}. Libre</b><button data-r="sow:${i}">Planter</button></div>`; const c = CROPS[p.c], left = potLeft(p), ripe = left <= 0;
    return `<div class="plot ${ripe ? 'ripe' : ''}"><b>${i + 1}. ${c.e} ${c.n}</b><div class="xp"><i data-pt="${i}" style="width:${Math.min(100, (1 - left / potDur(p.c, p.w)) * 100)}%"></i></div>` + (ripe ? `<button class="sun" data-r="har:${i}">Récolter</button>` : `<span data-pl="${i}">${fmtDur(left)}</span><button data-r="wat:${i}" ${p.w >= 3 ? 'disabled' : ''}>Arroser ${p.w}/3</button>`) + '</div>'; }).join('');
  return `<div class="head"><b>Niveau ${lv} · ${TIT[Math.floor(lv / 10)]}</b><span class="coin">${ic('piece')}<b>${G.coins}</b></span></div>${lvBar('pot')}<div class="plots sm" id="pot">${cells}</div>${n < 8 ? `<button class="buy ${G.coins >= 30 * 2 ** (n - 1) ? 'sun' : ''}" data-r="parcel" ${G.coins >= 30 * 2 ** (n - 1) ? '' : 'disabled'}>Nouvelle parcelle · ${30 * 2 ** (n - 1)} ${ic('piece')}</button>` : ''}`;
}
function potPick() {
  const lv = lvl('pot');
  sheet(`<div class="head"><h2>Quelle graine ?</h2><button class="round" data-r="nosel" aria-label="Fermer">${ic('croix')}</button></div><div class="grid">${Object.entries(CROPS).map(([k, c]) => { const ok = lv >= c.lv && G.coins >= c.seed; return `<button class="sk" data-r="put:${k}" ${ok ? '' : 'disabled'}><div><b>${c.e} ${c.n}</b><span>${lv < c.lv ? 'Niveau ' + c.lv : `${c.seed} pièces · ${fmtDur(c.t * 6e4 * (1 - Math.min(.3, lv * .003)))} · +${c.sell}`}</span></div></button>`; }).join('')}</div>`);
}
const potBack = () => { if (mode === 'train' && phase === 'pot') panel(); };
function potTick() { const el = $('#pot'); if (!el || mode !== 'train' || phase !== 'pot') return; G.pot.p.forEach((p, i) => { if (!p) return; const l = potLeft(p); if (l <= 0) { if (!el.children[i].classList.contains('ripe')) panel(); return; } const b = el.querySelector(`[data-pt="${i}"]`), t = el.querySelector(`[data-pl="${i}"]`); if (b) b.style.width = Math.min(100, (1 - l / potDur(p.c, p.w)) * 100) + '%'; if (t) t.textContent = fmtDur(l); }); }
function potNotice() { const r = potRipe(); if (r) setTimeout(() => toast(`Ton potager a ${r} culture${r > 1 ? 's' : ''} mûre${r > 1 ? 's' : ''} !`, 4200), 1200); }

/* ---- Combat (pur : testable) : le joueur donne des ordres pendant que l'adversaire annonce ses coups ---- */
const TRAIT = ['', 'fast', 'poison', 'shield', 'heavy', 'poison', 'shield', 'heavy', 'fast', 'heavy'], TRN = { fast: 'Rapide', poison: 'Venimeux', shield: 'Bouclier', heavy: 'Coups lourds' };
const TECH = { baton: 'Tourbillon', epee: 'Coup de grâce', lance: 'Percée', arc: 'Pluie de flèches', marteau: 'Séisme', fouet: 'Rafale' };
function foe(n) { const b = n % 10 === 0; return { n: (b ? 'Chef ' : '') + FOES[(n - 1) % 10], hp: Math.round(30 * 1.07 ** (n - 1) * (b ? 1.8 : 1)), atk: 3 * 1.065 ** (n - 1) * (b ? 1.4 : 1), def: (n - 1) * .25, boss: b, trait: TRAIT[(n - 1) % 10] }; }
function fightInit(w, tac, wl, ar, n, tr = 1, fr = 0) {
  const W = WEAP[w], e = foe(n), t = TACT[tac], tech = 1 + (wl >= 25 ? .1 : 0) + (wl >= 50 ? .15 : 0) + (wl >= 75 ? .2 : 0), hp = 50 + 4 * wl + 3 * ar;
  return { w, t: 0, k: 0, res: null, evs: [], fr, used: 0, tkind: 'n', me: { hp, max: hp, atk: W.d * (1 + wl * .12) * tech * t[1] * tr, iv: W.s, cd: W.s, crit: .05 + wl * .004 + (w === 'epee' ? .05 : 0), take: t[2] * (w === 'baton' ? .85 : 1), elan: 0, guard: 0, pg: 0, gcd: 0, dodge: 0, dcd: 0, hcd: 0, poison: 0, auto: Math.min(.4, wl / 250) }, en: { ...e, max: e.hp, cd: 1.3, tel: 0, stun: 0, brk: 0, rage: 0, iv: e.trait === 'fast' ? .8 : 1.3 } };
}
function fightOrder(s, k) {
  const m = s.me, e = s.en; if (s.res) return false;
  if (k === 'parry' && m.gcd <= 0) { m.guard = .5; m.pg = .25; m.gcd = 1.3; return true; }
  if (k === 'dodge' && m.dcd <= 0) { m.dodge = .4; m.dcd = 1.2; return true; }
  if (k === 'heal' && m.hcd <= 0 && s.fr - s.used > 0) { s.used++; const h = Math.round(m.max * .35); m.hp = Math.min(m.max, m.hp + h); m.poison = 0; m.hcd = 4; s.evs.push({ t: 'heal', d: h }); return true; }
  if (k === 'tech' && m.elan >= 50) {
    m.elan -= 50; const W = s.w; let d = m.atk * 3, n = 1; if (W === 'lance') d = m.atk * 3.4; if (W === 'fouet') { d = m.atk * 1; n = 4; } if (W === 'arc') { d = m.atk * 1.2; n = 3; } if (W === 'epee') d = m.atk * 2.2 * 2; if (W === 'marteau') d = m.atk * 3.2;
    const df = W === 'lance' ? 0 : e.def * .5, dd = Math.max(1, d - df); for (let i = 0; i < n; i++) e.hp -= dd; e.brk = 5;
    if (W === 'marteau') e.stun = 2; if (W === 'baton') m.hp = Math.min(m.max, m.hp + m.max * .15); s.evs.push({ t: 'tech', d: Math.round(dd * n) });
    if (e.hp <= 0) { e.hp = 0; s.res = 'win'; } return true;
  }
  return false;
}
function fightStep(s, dt, r = Math.random) {
  if (s.res) return; s.t += dt; const m = s.me, e = s.en; s.evs = []; s.ev = null;
  for (const k of ['guard', 'pg', 'gcd', 'dodge', 'dcd', 'hcd']) m[k] = Math.max(0, m[k] - dt); e.brk = Math.max(0, e.brk - dt);
  if (m.poison > 0) { m.poison -= dt; m.hp -= m.max * .02 * dt; if (m.hp <= 0) { m.hp = 0; s.res = 'lose'; return; } }
  if (!e.rage && e.boss && e.hp < e.max * .5) { e.rage = 1; e.atk *= 1.25; e.iv *= .8; s.evs.push({ t: 'rage' }); }
  m.cd -= dt; if (m.cd <= 0) { m.cd += m.iv; s.k++; const sh = e.trait === 'shield' && e.brk <= 0; let d = Math.max(1, m.atk - e.def * (s.w === 'lance' ? .75 : s.w === 'arc' ? .6 : 1)) * (sh ? .5 : 1), c = r() < m.crit; if (c) d *= 2; if (s.w === 'fouet' && s.k % 4 === 0) d *= 2; e.hp -= d; m.elan = Math.min(100, m.elan + (c ? 10 : 6)); s.evs.push({ t: c ? 'crit' : sh ? 'shield' : 'hit', d: Math.round(d) }); if (s.w === 'marteau' && r() < .25) e.stun = Math.max(e.stun, 1); if (e.hp <= 0) { e.hp = 0; s.res = 'win'; return; } }
  if (e.stun > 0) { e.stun -= dt; return; }
  if (e.tel > 0) {
    e.tel -= dt; if (e.tel <= 0) {
      const heavy = s.tkind === 'h'; let d = e.atk * m.take * (heavy ? 2 : 1); e.cd = e.iv;
      if (m.dodge > 0) { m.elan = Math.min(100, m.elan + 10); s.evs.push({ t: 'dodge' }); return; }
      if (m.guard > 0 && !heavy) { if (m.pg > 0) { m.elan = Math.min(100, m.elan + 25); e.stun = 1.2; e.brk = 5; const c = m.atk * 2; e.hp -= c; s.evs.push({ t: 'parry', d: Math.round(c) }); if (e.hp <= 0) { e.hp = 0; s.res = 'win'; } return; } d *= .2; s.evs.push({ t: 'block' }); }
      else if (r() < m.auto) { d *= .5; s.evs.push({ t: 'block' }); }
      m.hp -= Math.max(1, d); s.evs.push({ t: 'hurt', d: Math.round(Math.max(1, d)) }); if (e.trait === 'poison' || (e.boss && r() < .3)) m.poison = 4; if (m.hp <= 0) { m.hp = 0; s.res = 'lose'; }
    }
  } else { e.cd -= dt; if (e.cd <= 0) { const h = (e.trait === 'heavy' && r() < .5) || (e.boss && r() < .3); s.tkind = h ? 'h' : 'n'; e.tel = h ? 1.1 : .8; s.evs.push({ t: 'tel', h }); } }
  const q = s.evs.find(v => v.t === 'hit' || v.t === 'crit'); if (q) { s.ev = q.t; s.dmg = q.d; }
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
    b = `<p class="mut">Adversaire ${n}/50 : <b>${f.n}</b>${f.boss ? ' (chef !)' : ''}. Niveau d’arène ${lvl('arene')}. Plus ${esc(G.name)} a bien appris son arme, plus il frappe fort.</p><div class="row">${Object.keys(G.wl).map(k => `<button data-r="dw:${k}" class="${G.wpn === k ? 'on' : ''}">${WEAP[k].n} ${lvl(k)}</button>`).join('')}</div><div class="row">${Object.entries(TACT).map(([k, t]) => `<button data-r="dtac:${k}" class="${G.tac === k ? 'on' : ''}">${t[0]}</button>`).join('')}</div><button class="go" data-r="fight" ${G.arena >= 50 ? 'disabled' : ''}>${G.arena >= 50 ? 'Arène vaincue !' : 'Combattre'}</button>`;
  }
  sheet(`<div class="head"><h2>Dojo et arène</h2><span class="coin">${ic('piece')}<b>${G.coins}</b></span><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div>${tabs}${b}`);
}
function startDojo(w, m) { startScene('w_' + w, 'dojo'); mk(brain(cur).m.slice()); env.live = true; panel(); top(); }
function dojoHtml() { const d = G.dojo; return `<div class="head"><b>${WEAP[wk(cur)].n} · niveau ${lvl(cur)}</b></div>${lvBar(cur)}<p class="mut" id="dj">${d && d.w === wk(cur) ? (dojoDone() ? 'Séance terminée !' : 'Séance : ' + fmtDur(d.t1 - Date.now())) : 'Lumi s’exerce avec ce qu’il a appris.'}</p>${d && d.w === wk(cur) && dojoDone() ? `<button class="sun" data-r="dcol">Récupérer +${d.xp} XP</button>` : ''}`; }
function startFight() {
  if (G.energy < 8) { toast(`${G.name} est trop fatigué pour combattre.`); return; } if (G.food < 10) { toast(`${G.name} a trop faim pour combattre.`); return; }
  const n = Math.min(50, G.arena + 1), w = G.wpn; G.energy -= 8; G.food -= 6; startScene('duel', 'duel');
  env = new ENVS.duel(1, { w, tac: G.tac, wl: lvl(w), ar: lvl('arene'), n, tr: 1 + clamp(best('w_' + w) / 20, 0, 1) * .25, fr: G.fruits }); env.live = true; act = () => []; panel(); top();
}
function duelHtml() { const s = env.s, f = s.en; return `<div class="head"><b>${f.n}${f.trait ? ' · ' + TRN[f.trait] : ''}</b></div><div class="row duel"><button data-r="o:parry" id="o-parry">Parer <small>(1)</small></button><button data-r="o:dodge" id="o-dodge">Esquiver <small>(2)</small></button><button data-r="o:tech" id="o-tech">${TECH[G.wpn]} <small>(3)</small></button><button data-r="o:heal" id="o-heal">Soin <small>(4)</small></button></div><p class="mut">${f.trait === 'heavy' ? 'Les coups lourds (!!) ne se parent pas : esquive-les. ' : ''}Pare quand le « ! » est presque fini pour une parade parfaite. L'élan monte à chaque coup.</p>`; }
function duelTick() { if (phase !== 'duel' || !env || !env.s) return; const m = env.s.me, e = env.s.en, q = (id, f) => { const b = $('#' + id); if (b) f(b); };
  q('o-parry', b => { b.disabled = m.gcd > 0; b.classList.toggle('sun', e.tel > 0 && e.tel < .35 && env.s.tkind === 'n'); }); q('o-dodge', b => { b.disabled = m.dcd > 0; b.classList.toggle('sun', e.tel > 0 && e.tel < .45 && env.s.tkind === 'h'); });
  q('o-tech', b => { b.disabled = m.elan < 50; b.classList.toggle('sun', m.elan >= 50); b.firstChild.nodeValue = TECH[G.wpn] + ' ' + Math.floor(m.elan) + '% '; }); q('o-heal', b => { const k = env.s.fr - env.s.used; b.disabled = m.hcd > 0 || k <= 0; b.firstChild.nodeValue = 'Soin ×' + k + ' '; }); }
function duelOrder(k) { if (phase === 'duel' && env && env.order) env.order(k); duelTick(); }
function duelEnd() {
  const s = env.s, n = env.num, win = s.res === 'win', w = G.wpn; let c = 0; G.fruits = Math.max(0, G.fruits - s.used);
  if (win) { c = (4 + 2 * n) * (n % 10 ? 1 : 2); G.coins += c; G.arena = Math.max(G.arena, n); addXp(w, 20 + 4 * n); addXp('arene', 15 + 3 * n); G.joy = clamp(G.joy + 6, 0, 100); fan(); } else { addXp(w, 5); G.joy = clamp(G.joy - 3, 0, 100); }
  phase = ''; go('home'); dojoTab = 'arena'; sheet(`<div class="head"><h2>${win ? 'Victoire !' : 'Défaite…'}</h2></div><p>${win ? `+${c} pièces. Prochain adversaire : ${foe(Math.min(50, G.arena + 1)).n}.` : 'Entraîne encore ton arme ou change de tactique.'}</p><button class="go" data-r="dojo">Continuer</button>`); top(); save();
}
const RPG = {
  sow: i => { potSel = +i; potPick(); }, nosel: () => { potSel = null; $('#sheet').hidden = true; }, put: k => { const c = CROPS[k], i = potSel; if (i === null || G.coins < c.seed || lvl('pot') < c.lv) return; G.coins -= c.seed; G.pot.p[i] = { c: k, t0: Date.now(), w: 0 }; potSel = null; env.focus = i; env.watT = T; $('#sheet').hidden = true; snd(500, .1, 'sine', .05, 700); potBack(); top(); save(); },
  wat: i => { const p = G.pot.p[i]; if (!p || p.w >= 3) return; p.w++; env.focus = +i; env.watT = T; addXp('pot', 1); snd(500, .15, 'sine', .04, 800); potBack(); save(); },
  har: i => { const p = G.pot.p[i]; if (!p || potLeft(p) > 0) return; const c = CROPS[p.c], y = 1 + lvl('pot') * .02, co = Math.round(c.sell * y), fr = Math.round(c.fr * y), [x, yy] = potXY(+i); G.coins += co; G.fruits += fr; G.pot.p[i] = null; env.focus = +i; burst('conf', X(x), Y(yy + .8), 16); addXp('pot', Math.round(c.sell * .8) + 5); toast(`${c.e} ${c.n} : +${co} pièces, +${fr} fruits`, 2800); chirp(1.2); potBack(); dock(); top(); save(); },
  parcel: () => { const c = 30 * 2 ** (G.pot.n - 1); if (G.pot.n >= 8 || G.coins < c) return; G.coins -= c; G.pot.n++; G.pot.p.push(null); potBack(); top(); save(); },
  o: k => duelOrder(k), ia: k => interact(k), send: sendChat, chat: chatSheet, cares: caressSheet,
  dt: t => { dojoTab = t; dojoSheet(); }, dw: k => { G.wpn = k; dojoSheet(); }, dtac: k => { G.tac = k; dojoSheet(); }, dojo: () => { if (mode === 'train') { phase = ''; go('home'); } dojoSheet(); }, fight: startFight,
  dlearn: k => startSkill('w_' + k), dwatch: () => startDojo(G.dojo.w),
  dbuy: k => { if (G.coins < WEAP[k].p) return; G.coins -= WEAP[k].p; G.wl[k] = 0; chirp(1.1); dojoSheet(); top(); save(); },
  dtr: (k, m) => { if (G.dojo) return; if (G.energy < 10 || G.food < 12) { toast(`${G.name} est trop fatigué ou a faim.`); return; } G.energy -= 10; G.food -= 10; G.dojo = { w: k, t1: Date.now() + m * 6e4, xp: Math.round(m * 8) }; save(); startDojo(k); },
  dcol: () => { const d = G.dojo; if (!d || !dojoDone()) return; G.dojo = null; addXp(d.w, d.xp); chirp(1.2); burst('conf', W / 2, H * .4, 24); if (mode === 'train') { phase = ''; go('home'); } dojoSheet(); top(); save(); }
};
document.addEventListener('click', e => { const b = e.target.closest('button[data-r]'); if (!b) return; const [a, ...r] = b.dataset.r.split(':'); if (RPG[a]) RPG[a](...r); });
setInterval(() => { potTick(); duelTick(); const d = $('#dj'); if (d && phase === 'dojo' && G.dojo) { const t = dojoDone() ? 'Séance terminée !' : 'Séance : ' + fmtDur(G.dojo.t1 - Date.now()); if (d.textContent !== t) { d.textContent = t; if (dojoDone()) panel(); } } }, 1000);

addEventListener('keydown', e => { if (phase === 'duel' && mode === 'train' && e.target.tagName !== 'INPUT') { const k = { 1: 'parry', 2: 'dodge', 3: 'tech', 4: 'heal', p: 'parry', e: 'dodge', s: 'tech', h: 'heal' }[e.key]; if (k) duelOrder(k); } if (e.key === 'Enter' && e.target.id === 'chatin') sendChat(); });
setInterval(duelTick, 100);

/* ---- Câlins, bulles de dialogue ---- */
const pk = a => a[Math.random() * a.length | 0];
function say(txt, t = 3.4) { if (home) home.say = { txt, until: T + t }; }
function drawSay() {
  const h = home; if (!h || !h.say || T > h.say.until || mode !== 'home') return; const p = h.b.getPosition(), words = h.say.txt.split(' '), lines = []; let l = '';
  cx.font = '700 15px Grandstander,sans-serif'; for (const w of words) { if ((l + ' ' + w).length > 24 && l) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l);
  const w = Math.max(...lines.map(s => cx.measureText(s).width)) + 26, hh = lines.length * 20 + 16, x = clamp(X(p.x), w / 2 + 8, W - w / 2 - 8), y = Y(p.y) - S * 1.1 - hh;
  cx.save(); cx.globalAlpha = clamp((h.say.until - T) * 3, 0, 1); fill(cx, '#fffaf0', c => { rr(c, x - w / 2, y, w, hh, 14); c.moveTo(x - 8, y + hh); c.lineTo(clamp(X(p.x), x - w / 2 + 16, x + w / 2 - 16), y + hh + 12); c.lineTo(x + 8, y + hh); });
  cx.fillStyle = '#4a3a55'; cx.textAlign = 'center'; lines.forEach((s, i) => cx.fillText(s, x, y + 22 + i * 20)); cx.restore();
}
function caressSheet() {
  const B = [['pet', 'Caresser'], ['tickle', 'Chatouiller'], ['hug', 'Faire un câlin'], ['toss', 'Lancer en l’air'], ['dance', 'Danser'], ['brush', 'Brosser']];
  sheet(`<div class="head"><h2>Jouer avec ${esc(G.name)}</h2><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div><div class="grid">${B.map(([k, n]) => `<button class="sk" data-r="ia:${k}"><div><b>${n}</b></div></button>`).join('')}</div>`);
}
function interact(k) {
  if (mode !== 'home') return; $('#sheet').hidden = true; const h = home, b = h.b, p = b.getPosition(), px = X(p.x), py = Y(p.y) - S * .5; G.joy = clamp(G.joy, 0, 100);
  if (k === 'pet') { G.joy = Math.min(100, G.joy + 4); feel('love', 'smile', 2.2); burst('heart', px, py, 4); chirp(.9); say(pk(['Mmh, c’est doux…', 'Encore un peu !', 'J’adore les caresses.'])); }
  else if (k === 'tickle') { G.joy = Math.min(100, G.joy + 3); feel('happy', 'open', 1.8); h.sv += 3; b.setAngularVelocity(8); chirp(1.3); setTimeout(() => chirp(1.5), 150); say(pk(['Hihi ! Arrête !', 'Ha ha ! Pas là !', 'Ça chatouille !'])); }
  else if (k === 'hug') { G.joy = Math.min(100, G.joy + 6); feel('love', 'smile', 2.8); burst('heart', px, py, 9); h.sv += 2; fan(); say(pk(['Un gros câlin !', 'Je suis bien, là.', 'Reste encore un peu.'])); }
  else if (k === 'toss') { b.setLinearVelocity(V(0, 13)); b.setAngularVelocity(10); G.joy = Math.min(100, G.joy + 3); feel('wow', 'o', 1.4); say('Wouiiiii !', 1.6); setTimeout(() => { feel('dizzy', 'o', 1.6); say('Le monde tourne…', 2.2); }, 1700); }
  else if (k === 'dance') { if (G.energy < 5) { toast(`${G.name} est trop fatigué pour danser.`); return; } G.energy -= 3; G.joy = Math.min(100, G.joy + 5); h.dance = 7; h.dn = 0; feel('happy', 'open', 6); say('On danse !', 2.4); }
  else if (k === 'brush') { G.clean = Math.min(100, G.clean + 18); G.joy = Math.min(100, G.joy + 2); feel('happy', 'smile', 1.6); burst('bulle', px, py, 10); chirp(1.1); say(pk(['Tout propre !', 'Ça sent bon.', 'Merci, c’est agréable.'])); }
  dock(); top();
}
function danceStep() { const h = home; if (h.dance > 0 && mode === 'home') { h.dance -= DT; h.dn = (h.dn || 0) - DT; if (h.dn <= 0 && touching(h.b, o => o === h.g)) { h.dn = .42; h.b.setLinearVelocity(V(Math.sin(h.t * 2.5) * 1.4, 3.4)); h.b.setAngularVelocity(Math.sin(h.t * 5) * 5); h.sv -= 1; snd([392, 494, 587, 523][(h.t * 2.4 | 0) % 4], .12, 'triangle', .04); if (Math.random() < .4) burst('conf', X(h.b.getPosition().x), Y(h.b.getPosition().y) - S * .6, 2); } } }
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
function chatSheet() {
  G.chat = G.chat || []; if (!G.chat.length) G.chat.push(['l', `Coucou${G.pname ? ' ' + G.pname : ''} ! Écris-moi ce que tu veux.`]);
  sheet(`<div class="head"><h2>Discuter avec ${esc(G.name)}</h2><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div><div class="chat" id="chatlog">${G.chat.map(([w, x]) => `<p class="${w}">${esc(x)}</p>`).join('')}</div><div class="row chatrow"><input id="chatin" maxlength="140" placeholder="Écris à ${esc(G.name)}…" autocomplete="off"><button class="go" data-r="send">Envoyer</button></div>`);
  const l = $('#chatlog'); l.scrollTop = l.scrollHeight;
}
function sendChat() {
  const i = $('#chatin'); if (!i) return; const v = i.value.trim(); if (!v) return; i.value = ''; G.chat = G.chat || []; G.chat.push(['u', v]); const l = $('#chatlog');
  l.insertAdjacentHTML('beforeend', `<p class="u">${esc(v)}</p><p class="l" id="typ">…</p>`); l.scrollTop = l.scrollHeight;
  setTimeout(() => { const a = chatReply(v); G.chat.push(['l', a]); G.chat = G.chat.slice(-40); const t = $('#typ'); if (t) { t.id = ''; t.textContent = a; } if (l) l.scrollTop = l.scrollHeight; chirp(1.1); say(a.length > 90 ? a.slice(0, 87) + '…' : a, 4.5); feel('happy', 'open', 1.4); save(); top(); }, 450 + Math.random() * 500);
}
