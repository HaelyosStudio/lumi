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
const xpOf = k => k in WEAP ? (G.wl[k] || 0) : (G.ms[k] || 0), lvl = k => lvlOf(xpOf(k));
function addXp(k, n) {
  const key = k, old = lvl(k); if (G.dd[key] !== rpDay()) { G.dd[key] = rpDay(); n += 40; if (G.born) setTimeout(() => toast('Bonus du jour : +40 XP de maîtrise !', 2400), 400); }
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

/* ---- Potager (temps réel, continue hors ligne) ---- */
const potDur = (c, w) => CROPS[c].t * 6e4 * (1 - Math.min(.3, lvl('pot') * .003)) * (1 - .08 * w);
const potLeft = p => p.t0 + potDur(p.c, p.w) - Date.now(), potRipe = () => G.pot ? G.pot.p.filter(p => p && potLeft(p) <= 0).length : 0;
let potSel = null;
function potSheet() {
  const P = G.pot, lv = lvl('pot'), n = P.n;
  const plots = P.p.map((p, i) => { if (!p) return `<div class="plot"><b>Libre</b><button data-r="sow:${i}">Planter</button></div>`; const c = CROPS[p.c], left = potLeft(p), ripe = left <= 0;
    return `<div class="plot ${ripe ? 'ripe' : ''}"><span class="em">${ripe ? c.e : p.w || left < potDur(p.c, p.w) * .5 ? '🌿' : '🌱'}</span><b>${c.n}</b><div class="xp"><i data-pt="${i}" style="width:${Math.min(100, (1 - left / potDur(p.c, p.w)) * 100)}%"></i></div>` + (ripe ? `<button class="sun" data-r="har:${i}">Récolter</button>` : `<span data-pl="${i}">${fmtDur(left)}</span><button data-r="wat:${i}" ${p.w >= 3 ? 'disabled' : ''}>Arroser ${p.w}/3</button>`) + '</div>'; }).join('');
  const sel = potSel === null ? '' : `<div class="pick"><p><b>Quelle graine ?</b></p><div class="grid">${Object.entries(CROPS).map(([k, c]) => { const ok = lv >= c.lv && G.coins >= c.seed; return `<button class="sk" data-r="put:${k}" ${ok ? '' : 'disabled'}><div><b>${c.e} ${c.n}</b><span>${lv < c.lv ? 'Niveau ' + c.lv : `${c.seed} pièces · ${fmtDur(c.t * 6e4 * (1 - Math.min(.3, lv * .003)))} · +${c.sell}`}</span></div></button>`; }).join('')}</div><button data-r="nosel">Annuler</button></div>`;
  sheet(`<div class="head"><h2>Potager</h2><span class="coin">${ic('piece')}<b>${G.coins}</b></span><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div><p class="mut">Les cultures poussent même quand tu n’es pas là. Niveau ${lv} · ${TIT[Math.floor(lv / 10)]}${lvBar('pot')}</p><div class="plots" id="pot">${plots}</div>${n < 8 ? `<button class="buy ${G.coins >= 30 * 2 ** (n - 1) ? 'sun' : ''}" data-r="parcel" ${G.coins >= 30 * 2 ** (n - 1) ? '' : 'disabled'}>Nouvelle parcelle · ${30 * 2 ** (n - 1)} ${ic('piece')}</button>` : ''}${sel}`);
}
function potTick() { const el = $('#pot'); if (!el || $('#sheet').hidden) return; G.pot.p.forEach((p, i) => { if (!p) return; const l = potLeft(p); if (l <= 0) { if (!el.querySelector('.ripe') || !el.children[i].classList.contains('ripe')) potSheet(); return; } const b = el.querySelector(`[data-pt="${i}"]`), t = el.querySelector(`[data-pl="${i}"]`); if (b) b.style.width = Math.min(100, (1 - l / potDur(p.c, p.w)) * 100) + '%'; if (t) t.textContent = fmtDur(l); }); }
function potNotice() { const r = potRipe(); if (r) setTimeout(() => toast(`Ton potager a ${r} culture${r > 1 ? 's' : ''} mûre${r > 1 ? 's' : ''} !`, 4200), 1200); }

/* ---- Combat (pur : testable) ---- */
function foe(n) { const b = n % 10 === 0; return { n: (b ? 'Chef ' : '') + FOES[(n - 1) % 10], hp: Math.round(30 * 1.07 ** (n - 1) * (b ? 1.8 : 1)), atk: 3 * 1.065 ** (n - 1) * (b ? 1.4 : 1), def: (n - 1) * .25, boss: b }; }
function fightInit(w, tac, wl, ar, n) {
  const W = WEAP[w], e = foe(n), t = TACT[tac], tech = 1 + (wl >= 25 ? .1 : 0) + (wl >= 50 ? .15 : 0) + (wl >= 75 ? .2 : 0), hp = 50 + 4 * wl + 3 * ar;
  return { w, t: 0, k: 0, res: null, me: { hp, max: hp, atk: W.d * (1 + wl * .12) * tech * t[1], iv: W.s, cd: W.s, crit: .05 + wl * .004 + (w === 'epee' ? .05 : 0), take: t[2] * (w === 'baton' ? .85 : 1) }, en: { ...e, max: e.hp, cd: 1.1, stun: 0 } };
}
function fightStep(s, dt, r = Math.random) {
  if (s.res) return; s.t += dt; const m = s.me, e = s.en; s.ev = null;
  m.cd -= dt; if (m.cd <= 0) { m.cd += m.iv; s.k++; let d = Math.max(1, m.atk - e.def * (s.w === 'lance' ? .75 : s.w === 'arc' ? .6 : 1)), c = r() < m.crit; if (c) d *= 2; if (s.w === 'fouet' && s.k % 4 === 0) d *= 2; e.hp -= d; s.ev = c ? 'crit' : 'hit'; s.dmg = Math.round(d); if (s.w === 'marteau' && r() < .25) e.cd += 1; if (e.hp <= 0) { e.hp = 0; s.res = 'win'; return; } }
  e.cd -= dt; if (e.cd <= 0) { e.cd += 1.1; m.hp -= Math.max(1, e.atk * m.take); if (m.hp <= 0) { m.hp = 0; s.res = 'lose'; } }
}
if (typeof module !== 'undefined') module.exports = { foe, fightInit, fightStep, WEAP, lvlOf, xpAt };

/* ---- Dojo et arène ---- */
const DUR = [[15, '15 min'], [60, '1 h'], [240, '4 h']];
let dojoTab = 'train', fight = null, fightTimer = 0;
const dojoDone = () => G.dojo && Date.now() >= G.dojo.t1;
function dojoSheet() {
  clearInterval(fightTimer); fight = null; const d = G.dojo;
  const tabs = `<div class="tabs"><button data-r="dt:train" class="${dojoTab === 'train' ? 'on' : ''}">Dojo</button><button data-r="dt:arena" class="${dojoTab === 'arena' ? 'on' : ''}">Arène</button></div>`; let b;
  if (dojoTab === 'train') {
    const run = d ? `<div class="plot ${dojoDone() ? 'ripe' : ''}"><b>${WEAP[d.w].n} · ${dojoDone() ? 'terminé !' : fmtDur(d.t1 - Date.now())}</b>${dojoDone() ? `<button class="sun" data-r="dcol">Récupérer +${d.xp} XP</button>` : '<span>Continue même hors ligne.</span>'}</div>` : '<p class="mut">Choisis une arme et une durée : ' + esc(G.name) + ' s’entraîne en vrai temps, même si tu fermes le jeu. Coûte un peu d’énergie.</p>';
    b = run + Object.entries(WEAP).map(([k, W]) => k in G.wl ? `<div class="ms"><b>${W.n}</b><span>Niv. ${lvl(k)} · ${W.x}</span>${lvBar(k)}<div class="row">${DUR.map(([m, t]) => `<button data-r="dtr:${k}:${m}" ${d ? 'disabled' : ''}>${t}</button>`).join('')}</div></div>` : `<div class="ms"><b>${W.n}</b><span>${W.x}</span><button class="buy ${G.coins >= W.p ? 'sun' : ''}" data-r="dbuy:${k}" ${G.coins >= W.p ? '' : 'disabled'}>Acheter · ${W.p} ${ic('piece')}</button></div>`).join('');
  } else {
    const n = Math.min(50, G.arena + 1), f = foe(n);
    b = `<p class="mut">Adversaire ${n}/50 : <b>${f.n}</b>${f.boss ? ' (chef !)' : ''}. Niveau d’arène ${lvl('arene')}.</p><div class="row">${Object.keys(G.wl).map(k => `<button data-r="dw:${k}" class="${G.wpn === k ? 'on' : ''}">${WEAP[k].n} ${lvl(k)}</button>`).join('')}</div><div class="row">${Object.entries(TACT).map(([k, t]) => `<button data-r="dtac:${k}" class="${G.tac === k ? 'on' : ''}">${t[0]}</button>`).join('')}</div><button class="go" data-r="fight" ${G.arena >= 50 ? 'disabled' : ''}>${G.arena >= 50 ? 'Arène vaincue !' : 'Combattre'}</button>`;
  }
  sheet(`<div class="head"><h2>Dojo et arène</h2><span class="coin">${ic('piece')}<b>${G.coins}</b></span><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div>${tabs}${b}`);
}
function fightView() {
  const s = fight, m = s.me, e = s.en, bar = (v, mx, c) => `<div class="xp hp"><i style="width:${Math.max(0, v / mx * 100)}%;background:${c}"></i></div>`;
  const el = $('#fv'); if (!el) return; el.innerHTML = `<div class="duel"><div><b>${esc(G.name)}</b>${bar(m.hp, m.max, '#79c267')}<span>${Math.ceil(m.hp)}/${m.max}</span></div><div><b>${e.n}</b>${bar(e.hp, e.max, '#ff7d6b')}<span>${Math.ceil(e.hp)}/${e.max}</span></div></div><p class="mut" id="fl">${s.ev ? (s.ev === 'crit' ? 'Coup critique ! ' : '') + '−' + s.dmg : '…'}</p>`;
}
function startFight() {
  if (G.energy < 8) { toast(`${G.name} est trop fatigué pour combattre.`); return; } if (G.food < 10) { toast(`${G.name} a trop faim pour combattre.`); return; }
  const n = G.arena + 1; G.energy -= 8; G.food -= 6; fight = fightInit(G.wpn, G.tac, lvl(G.wpn), lvl('arene'), n); fight.n = n; if (G.dojo && dojoDone()) { }
  sheet(`<div class="head"><h2>Combat ${n}</h2></div><div id="fv"></div>`); fightView(); let last = Date.now();
  fightTimer = setInterval(() => { const now = Date.now(), dt = Math.min(.5, (now - last) / 1e3); last = now; for (let i = 0; i < 4 && !fight.res; i++) fightStep(fight, dt / 4); fightView(); if (fight.res) { clearInterval(fightTimer); endFight(); } }, 100);
}
function endFight() {
  const s = fight, n = s.n, win = s.res === 'win'; let c = 0; if (win) { c = (4 + 2 * n) * (n % 10 ? 1 : 2); G.coins += c; G.arena = Math.max(G.arena, n); addXp(s.w, 20 + 4 * n); addXp('arene', 15 + 3 * n); G.joy = clamp(G.joy + 6, 0, 100); fan(); } else { addXp(s.w, 5); G.joy = clamp(G.joy - 3, 0, 100); }
  setTimeout(() => { const el = $('#fv'); if (el) el.insertAdjacentHTML('beforeend', `<p><b>${win ? `Victoire ! +${c} pièces` : 'Défaite… Entraîne-toi encore ou change de tactique.'}</b></p><button class="go" data-r="dojo">Continuer</button>`); }, 300); top(); save();
}
const RPG = {
  sow: i => { potSel = +i; potSheet(); }, nosel: () => { potSel = null; potSheet(); }, put: k => { const c = CROPS[k], i = potSel; if (i === null || G.coins < c.seed || lvl('pot') < c.lv) return; G.coins -= c.seed; G.pot.p[i] = { c: k, t0: Date.now(), w: 0 }; potSel = null; snd(500, .1, 'sine', .05, 700); potSheet(); top(); save(); },
  wat: i => { const p = G.pot.p[i]; if (!p || p.w >= 3) return; p.w++; addXp('pot', 1); EV.splash && snd(500, .15, 'sine', .04, 800); potSheet(); save(); },
  har: i => { const p = G.pot.p[i]; if (!p || potLeft(p) > 0) return; const c = CROPS[p.c], y = 1 + lvl('pot') * .02, co = Math.round(c.sell * y), fr = Math.round(c.fr * y); G.coins += co; G.fruits += fr; G.pot.p[i] = null; addXp('pot', Math.round(c.sell * .8) + 5); toast(`${c.e} ${c.n} : +${co} pièces, +${fr} fruits`, 2800); chirp(1.2); potSheet(); dock(); top(); save(); },
  parcel: () => { const c = 30 * 2 ** (G.pot.n - 1); if (G.pot.n >= 8 || G.coins < c) return; G.coins -= c; G.pot.n++; G.pot.p.push(null); potSheet(); top(); save(); },
  dt: t => { dojoTab = t; dojoSheet(); }, dw: k => { G.wpn = k; dojoSheet(); }, dtac: k => { G.tac = k; dojoSheet(); }, dojo: () => dojoSheet(), fight: startFight,
  dbuy: k => { if (G.coins < WEAP[k].p) return; G.coins -= WEAP[k].p; G.wl[k] = 0; chirp(1.1); dojoSheet(); top(); save(); },
  dtr: (k, m) => { if (G.dojo) return; if (G.energy < 10 || G.food < 12) { toast(`${G.name} est trop fatigué ou a faim.`); return; } G.energy -= 10; G.food -= 10; G.dojo = { w: k, t1: Date.now() + m * 6e4, xp: Math.round(m * 8) }; dojoSheet(); save(); },
  dcol: () => { const d = G.dojo; if (!d || !dojoDone()) return; G.dojo = null; addXp(d.w, d.xp); chirp(1.2); dojoSheet(); top(); save(); }
};
document.addEventListener('click', e => { const b = e.target.closest('button[data-r]'); if (!b) return; const [a, ...r] = b.dataset.r.split(':'); if (RPG[a]) RPG[a](...r); });
setInterval(potTick, 1000);
