/* ===== Jeu ===== */
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const I = {
  fruit: 'M12 7c5-3 9 0 9 5 0 6-4 10-7 10-1 0-1-.6-2-.6S11 22 10 22c-3 0-7-4-7-10 0-5 4-8 9-5zM12 6c0-3 2-5 5-5 0 3-2 5-5 5z', eau: 'M12 2c4 5 7 8.5 7 12.500a7 7 0 0 1-14 0C5 10.500 8 7 12 2z', coeur: 'M12 21C5 16 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 8-10 13z', eclair: 'M13 1 4 14h7l-1 9 10-14h-7z', balle: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3 4 3-1.500 5h-5L8 8z', lune: 'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z', pousse: 'M11 22v-8C5 14 2 11 2 5c6 0 9 2 10 6 1-4 4-7 10-7 0 7-3 9-9 9.500V22z', piece: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4.500a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11zm-1 2.500v1.500h-1V12h1v1.500h2V12h1v-1.500h-1V9z', mallette: 'M9 3h6a2 2 0 0 1 2 2v2h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4V5a2 2 0 0 1 2-2zm0 2v2h6V5z', retour: 'M14 4 6 12l8 8 2.500-2.500L11 12l5.500-5.500z', croix: 'm6 3.500 6 6 6-6L20.500 6l-6 6 6 6-2.500 2.500-6-6-6 6L3.500 18l6-6-6-6z', menu: 'M3 5h18v3H3zm0 6h18v3H3zm0 6h18v3H3z', star: 'm12 1 3.300 7 7.700.900-5.700 5.200L18.800 22 12 18.200 5.200 22l1.500-7.900L1 8.900 8.700 8z', g: 'M16 4v16L4 12z', d: 'M8 4v16l12-8z', haut: 'M4 16h16L12 4z', bas: 'M4 8h16l-8 12z'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const SK = {
  walk: { n: 'Marcher', u: ' m', st: [5, 18, 32], need: 0, but: 'Aller le plus loin possible sans tomber.', show: 'Alterne vite gauche, droite, gauche, droite : c’est le rythme qui la fait avancer.', pads: [['l', 'Patte gauche', '←', 'g'], ['r', 'Patte droite', '→', 'd']], act: k => [k.l ? 1 : -1, k.r ? 1 : -1] },
  catch: { n: 'Attraper', u: ' fruits', st: [5, 9, 13], need: 0, but: 'Attraper les fruits, éviter les piments.', show: 'Déplace-la sous les fruits.', pads: [['l', '', '←', 'g'], ['r', '', '→', 'd']], act: k => [(k.r ? 1 : 0) - (k.l ? 1 : 0)] },
  jump: { n: 'Sauter', u: ' obstacles', st: [3, 10, 20], need: 1, but: 'Franchir les souches et les flaques.', show: 'Appuie pour sauter, maintiens pour sauter plus haut.', pads: [null, ['a', 'Sauter', 'Espace', 'haut']], act: k => [k.a ? 1 : -1] },
  ball: { n: 'Jouer au ballon', u: ' buts', st: [2, 6, 10], need: 2, but: 'Pousser le ballon dans le but.', show: 'Passe derrière le ballon, puis pousse-le vers la droite.', pads: [['l', '', '←', 'g'], ['r', '', '→', 'd'], ['a', 'Sauter', 'Espace', 'haut']], act: k => [(k.r ? 1 : 0) - (k.l ? 1 : 0), k.a ? 1 : -1] },
  field: { n: 'Cultiver', u: ' plantes mûres', st: [1, 3, 5], need: 3, but: 'Garder les six jauges au vert jusqu’à la récolte.', show: 'Arrose les jauges orange. Recharge l’eau au puits, à gauche.', pads: [['l', '', '←', 'g'], ['r', '', '→', 'd'], ['a', 'Arroser', 'Espace', 'eau']], act: k => [(k.r ? 1 : 0) - (k.l ? 1 : 0), k.a ? 1 : -1] },
  house: { n: 'Bâtir sa maison', u: ' pièces posées', st: [2, 4, 6.5], need: 4, but: 'Empiler les sept pièces sans rien renverser.', show: 'Place la pièce sur le pointillé, attends qu’elle se calme, puis lâche.', pads: [['l', '', '←', 'g'], ['r', '', '→', 'd'], ['a', 'Lâcher', 'Espace', 'bas']], act: k => [(k.r ? 1 : 0) - (k.l ? 1 : 0), k.a ? 1 : -1] },
  car: { n: 'Fabriquer sa voiture', u: ' m', st: [30, 70, 105], need: 5, but: 'Trouver les réglages qui passent les bosses, plein gaz.', show: 'Règle la voiture, puis essaie-la.' },
  drive: { n: 'Conduire', u: ' m', st: [40, 90, 120], need: 6, but: 'Rejoindre le drapeau sans se retourner, avec sa voiture.', show: 'Dose les gaz. En l’air, ils font pivoter la voiture.', pads: [['l', 'Frein', '←', 'g'], ['r', 'Gaz', '→', 'd']], act: k => [(k.r ? 1 : 0) - (k.l ? 1 : 0)] }
};
const unit = (id, v) => v < 2 ? SK[id].u.replace(/s( |$)/g, '$1') : SK[id].u;
Object.assign(SK, {
  fish: { n: 'Pêcher', u: ' poissons', st: [6, 14, 24], need: 4, but: 'Attraper des poissons : l’hameçon doit rester calme près d’eux.', show: 'Gauche et droite déplacent la canne. Maintiens la touche du bas pour descendre la ligne, relâche pour la remonter.', pads: [['l', '', '←', 'g'], ['r', '', '→', 'd'], ['a', 'Descendre', 'Espace', 'bas']], act: k => [(k.r ? 1 : 0) - (k.l ? 1 : 0), k.a ? 1 : -1] },
  swing: { n: 'Balançoire', u: ' m', st: [3, 5, 7], need: 6, but: 'Se balancer de plus en plus haut, puis lâcher pour voler le plus loin.', show: 'Étire les jambes quand tu descends, plie-les quand tu montes. Lâche au bon moment !', pads: [['l', 'Plier', '←', 'g'], ['r', 'Étirer', '→', 'd'], ['a', 'Lâcher', 'Espace', 'haut']], act: k => [(k.r ? 1 : 0) - (k.l ? 1 : 0), k.a ? 1 : -1] },
  xylo: { n: 'Xylophone', u: ' notes', st: [2, 4, 5], need: 8, but: 'Faire tomber la bille sur la note indiquée, malgré le vent.', show: 'Déplace le nuage au-dessus de la lame marquée, puis lâche la bille. Le vent la pousse !', pads: [['l', '', '←', 'g'], ['r', '', '→', 'd'], ['a', 'Lâcher', 'Espace', 'bas']], act: k => [(k.r ? 1 : 0) - (k.l ? 1 : 0), k.a ? 1 : -1] },
  rocket: { n: 'Fusée', u: ' atterrissages', st: [1, 2, 3], need: 10, but: 'Se poser en douceur sur la plateforme, trois fois de suite.', show: 'Appuie pour allumer le moteur, incline avec gauche et droite. Doucement à l’arrivée !', pads: [['l', '', '←', 'g'], ['r', '', '→', 'd'], ['a', 'Moteur', 'Espace', 'haut']], act: k => [k.a ? 1 : -1, (k.r ? 1 : 0) - (k.l ? 1 : 0)] },
  bridge: { n: 'Pont', u: ' pts', st: [6, 10.5, 12], need: 12, but: 'Faire traverser la rivière à la bille lourde avec le moins de matériaux.', show: 'Place les piliers et règle la solidité, puis essaie.' }
});
Object.assign(SK, {
  crepe: { n: 'Crêpes', u: ' crêpes', st: [2, 4, 5.5], need: 6, but: 'Lancer la crêpe, la retourner et la rattraper dans la poêle, six fois.', show: 'Déplace la poêle sous la crêpe. Appuie sur Lancer pour la faire sauter !', pads: [['l', '', '←', 'g'], ['r', '', '→', 'd'], ['a', 'Lancer', 'Espace', 'haut']], act: k => [(k.r ? 1 : 0) - (k.l ? 1 : 0), k.a ? .1 : -1] },
  garden: { n: 'Arrosage', u: ' pts', st: [3, 5.5, 8], need: 7, but: 'Arroser les fleurs qui ont soif, sans gaspiller l’eau.', show: 'Place l’arrosoir au-dessus d’une fleur assoiffée et maintiens Arroser.', pads: [['l', '', '←', 'g'], ['r', '', '→', 'd'], ['a', 'Arroser', 'Espace', 'bas']], act: k => [(k.r ? 1 : 0) - (k.l ? 1 : 0), k.a ? 1 : -1] },
  juggle: { n: 'Jonglage', u: ' pts', st: [8, 16, 24], need: 9, but: 'Garder la balle en l’air à la hauteur de l’étoile.', show: 'Suis la balle avec le plateau et frappe-la au bon moment.', pads: [['l', '', '←', 'g'], ['r', '', '→', 'd'], ['a', 'Frapper', 'Espace', 'haut']], act: k => [(k.r ? 1 : 0) - (k.l ? 1 : 0), k.a ? 1 : 0] },
  mail: { n: 'Courrier', u: ' lettres', st: [1, 2.5, 4], need: 10, but: 'Lancer chaque lettre dans la boîte, malgré le vent.', show: 'Maintiens Doux ou Fort et Haut avant le lancer : il part tout seul.', pads: [['l', 'Doux', '←', 'g'], ['r', 'Fort', '→', 'd'], ['a', 'Haut', 'Espace', 'haut']], act: k => [(k.r ? 1 : 0) - (k.l ? 1 : 0), k.a ? 1 : -.3] },
  fire: { n: 'Pompier', u: ' flammes', st: [1, 2, 3], need: 11, but: 'Éteindre les flammes avec la lance, sans vider le réservoir.', show: 'Monte ou baisse la lance, appuie sur Eau pour arroser.', pads: [['l', 'Bas', '←', 'g'], ['r', 'Haut', '→', 'd'], ['a', 'Eau', 'Espace', 'bas']], act: k => [(k.r ? 1 : 0) - (k.l ? 1 : 0), k.a ? 1 : -1] }
});
Object.assign(SK.jump, { need: 1 }); Object.assign(SK.field, { need: 3 }); Object.assign(SK.house, { need: 5 }); Object.assign(SK.car, { need: 7 });
const IDS = Object.keys(ENVS).filter(id => SK[id]); Object.assign(SK, wSk(), SK_EXTRA); const fmt = v => (Math.round(v * 10) / 10).toLocaleString('fr-FR');
let G = { name: 'Lumi', col: 'peche', born: 0, food: 70, clean: 80, joy: 75, energy: 100, fruits: 6, coins: 15, inv: {}, known: {}, jobs: {}, season: 'auto', sk: {}, seen: {}, recent: [], mute: false, last: Date.now(), crop: 0 };
rpInit();
const L = {}; // cerveaux
const KEY = 'pousse-sauvegarde-1';
function brain(id) { return L[id] || (L[id] = new Learner(id, G.sk[id])); }
function save() { for (const id in L) G.sk[id] = L[id].save(); G.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) { } }
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (!d || !d.born) return false; Object.assign(G, d); G.inv = G.inv || {}; G.jobs = G.jobs || {}; G.known = G.known || {}; G.coins = G.coins ?? 15; G.season = G.season || 'auto'; rpInit(); rpLegacy(d); G.chat = G.chat || []; } catch (e) { return false; }
  const h = clamp((Date.now() - G.last) / 36e5, 0, 48); for (const [k, v] of [['food', 8], ['clean', 5], ['joy', 5]]) G[k] = Math.max(Math.min(G[k], 15), G[k] - h * v); G.energy = Math.min(100, G.energy + h * 25); G.fruits = Math.min(Math.max(G.fruits, 12), G.fruits + Math.floor(h * 2)); return true;
}
const best = id => (L[id] || G.sk[id] || {}).best || 0;
const stars = id => Math.min(SK[id].st.filter(s => best(id) >= s).length, starCap(lvl(id)));
const total = () => IDS.reduce((a, id) => a + stars(id), 0);
const stage = () => { const t = total(); return t >= 26 ? 3 : t >= 14 ? 2 : t >= 5 ? 1 : 0; };
const FOODS = { onigiri: { n: 'Onigiri', p: 6, f: 30 }, cookie: { n: 'Biscuit', p: 4, f: 18 }, carotte: { n: 'Carotte', p: 3, f: 15 }, donut: { n: 'Donut', p: 8, f: 24 }, soupe: { n: 'Soupe', p: 10, f: 38 }, fromage: { n: 'Fromage', p: 9, f: 28 }, glace: { n: 'Glace', p: 12, f: 22 }, gateau: { n: 'Gâteau', p: 20, f: 40 }, champignon: { n: 'Champignon', p: 5, f: 16 }, poisson: { n: 'Poisson grillé', p: 14, f: 36 }, miel: { n: 'Miel', p: 11, f: 30 }, flan: { n: 'Flan', p: 13, f: 34 }, pizza: { n: 'Pizza', p: 15, f: 40 }, sushi: { n: 'Sushi', p: 16, f: 34 }, crepe: { n: 'Crêpe', p: 7, f: 26 }, pomme: { n: 'Pomme', p: 3, f: 14 }, banane: { n: 'Banane', p: 3, f: 16 }, fraise: { n: 'Fraise', p: 6, f: 16 }, brochette: { n: 'Brochette', p: 12, f: 32 }, ramen: { n: 'Ramen', p: 15, f: 42 }, croissant: { n: 'Croissant', p: 7, f: 24 }, popcorn: { n: 'Pop-corn', p: 5, f: 18 }, muffin: { n: 'Muffin', p: 9, f: 26 }, pasteque: { n: 'Pastèque', p: 8, f: 22 }, cacao: { n: 'Chocolat chaud', p: 8, f: 20 } };
const TW = ['Pas aimé', 'Bof', 'Bon', 'Coup de cœur'], taste = id => { const h = hash(Object.keys(FOODS).indexOf(id) * 7.31 + (G.born % 977) * .13); return h < .2 ? 2 : h < .55 ? 1 : h < .8 ? 0 : -1; };
const JOBS = { walk: { n: 'Livreur de colis', r: .35, e: 10 }, catch: { n: 'Cueilleur de fruits', r: 1.5, e: 10 }, jump: { n: 'Coureur de relais', r: 1.2, e: 12 }, fish: { n: 'Pêcheur du port', r: 2.5, e: 10 }, ball: { n: 'Joueur de ballon', r: 3, e: 12 }, field: { n: 'Maraîcher', r: 4, e: 12 }, swing: { n: 'Acrobate de cirque', r: 1.5, e: 10 }, xylo: { n: 'Musicien de rue', r: 3, e: 8 }, house: { n: 'Maçon', r: 3.5, e: 14 }, rocket: { n: 'Pilote de fusée', r: 7, e: 14 }, drive: { n: 'Chauffeur de taxi', r: .1, e: 12 }, bridge: { n: 'Ingénieur des ponts', r: 1, e: 8 }, crepe: { n: 'Cuisinier crêpier', r: 3.5, e: 9 }, garden: { n: 'Jardinier fleuriste', r: 2, e: 9 }, juggle: { n: 'Artiste de rue', r: .9, e: 10 }, mail: { n: 'Facteur', r: 3.5, e: 10 }, fire: { n: 'Pompier', r: 4, e: 14 } };
const RANKS = [['Stagiaire', .25, ''], ['Junior', .6, '★ + 4 services'], ['Confirmé', 1, '★★ + 4 services'], ['Expert', 1.6, '★★★ + 10 services'], ['Maître', 2.4, '★★★ + 25 services']];
const rank = id => { const st = stars(id), n = G.jobs[id] || 0; return st < 1 ? 0 : st >= 3 && n >= 25 ? 4 : st >= 3 && n >= 10 ? 3 : st >= 2 && n >= 4 ? 2 : 1; };
const nextRank = id => { const st = stars(id), n = G.jobs[id] || 0, r = rank(id); if (r >= 4) return 'Grade maximum !'; const need = [['1 étoile', 0], ['★★ et 4 services', 0], ['★★ et 4 services', 0], ['★★★ et 10 services', 0], ['★★★ et 25 services', 0]]; return 'Prochain grade (' + RANKS[r + 1][0] + ') : ' + [`1 étoile`, `${n}/4 services + ★★`, `${n}/10 services + ★★★`, `${n}/25 services + ★★★`][Math.min(r, 3)]; };
const pay = (id, sc) => { const v = Math.round(sc * JOBS[id].r * RANKS[rank(id)][1] * (1 + lvl(id) * .02)); return sc > 0 ? Math.max(1, v) : 0; };
const SEA_ORDER = ['auto', 'printemps', 'ete', 'automne', 'hiver'], SEA_N = { auto: 'Auto', printemps: 'Printemps', ete: 'Été', automne: 'Automne', hiver: 'Hiver' };
const AGE = ['Petite pousse', 'En bouton', 'En fleur', 'Fleur dorée'];
const open = id => id === 'drive' ? stars('car') > 0 : total() >= SK[id].need;
const ctxOf = id => id === 'drive' ? (L.car || G.sk.car ? brain('car').m : CAR0) : undefined;
const isNight = () => { const h = new Date().getHours(); return h >= 21 || h < 7; };
const homePal = () => { const h = new Date().getHours(); return mode === 'sleep' || isNight() ? 'nuit' : h >= 18 || h < 9 ? 'soir' : 'jour'; };
const starHtml = n => `<span class="stars" role="img" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < n ? 'y' : ''}"><path d="${I.star}"/></svg>`).join('')}</span>`;
function toast(t, ms = 2800) { const d = document.createElement('div'); d.textContent = t; const b = $('#toast'); while (b.children.length > 1) b.firstChild.remove(); b.append(d); setTimeout(() => d.remove(), ms); }

/* Sons */
let AC;
function snd(f, d = .12, type = 'sine', v = .07, to = f) { if (G.mute || !AC) return; try { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(AC.destination); o.start(); o.stop(t + d); } catch (e) { } }
const chirp = (k = 1) => { snd(620 * k, .09, 'sine', .08, 900 * k); setTimeout(() => snd(820 * k, .12, 'sine', .07, 1150 * k), 90); };
const fan = () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => snd(f, .2, 'triangle', .08), i * 95));
const EV = { hit: (x, y) => { burst('conf', x, y, 5); snd(200, .08, 'square', .05, 90); }, crit: (x, y) => { burst('conf', x, y, 14); snd(420, .12, 'square', .06, 180); }, jump: () => snd(320, .12, 'sine', .05, 560), yum: (x, y) => { burst('conf', x, y, 5); snd(700, .1, 'sine', .07, 1000); }, yuck: (x, y) => { burst('terre', x, y, 6); snd(220, .25, 'sawtooth', .03, 120); env.yuck = env.t + .8; }, goal: (x, y) => { burst('conf', x, y, 22); fan(); }, ok: () => snd(880, .08, 'sine', .045, 1180), splash: (x, y) => { burst('eau', x, y, 16); snd(500, .25, 'sine', .06, 120); }, bump: (x, y) => { burst('terre', x, y, 10); snd(160, .2, 'triangle', .1, 70); }, fall: (x, y) => { burst('terre', x, y, 8); snd(260, .25, 'triangle', .08, 110); }, ripe: (x, y) => { burst('conf', x, y, 10); chirp(1.2); }, drop2: () => snd(420, .1, 'sine', .05, 260), poof: (x, y) => burst('terre', x, y, 4) };

/* ===== Prairie ===== */
let mode = 'egg', home, tool = null, hot = null; // tool: 'wash'
const ptr = { x: 0, y: 0, d: false };
function mkHome() {
  const w = new P.World({ gravity: V(0, -14) }), g = w.createBody(); g.createFixture({ shape: new P.Edge(V(-40, 0), V(40, 0)), friction: .7 });
  const wl = [-1, 1].map(s => { const b = w.createBody({ type: 'kinematic', position: V(s * 4, 0) }); b.createFixture({ shape: new P.Box(.2, 30), friction: 0, restitution: .4 }); return b; });
  const b = w.createBody({ type: 'dynamic', position: V(0, 3), angularDamping: 3 }); b.createFixture({ shape: new P.Circle(.6), density: 1, friction: .7, restitution: .25 });
  home = { idle: 4, w, g, wl, b, foods: [], ball: null, t: 0, next: 1, eye: 'open', eyeT: 0, mouth: 'smile', sq: 0, sv: 0, face: 0, acc: 0 };
}
const feel = (eye, mouth, t = 1.2) => { home.eye = eye; home.mouth = mouth; home.eyeT = t; };
function eat(id, q) {
  const h = home, px = X(q.x), py = Y(q.y);
  if (id === 'fruit') { G.food = Math.min(100, G.food + 22); G.joy = Math.min(100, G.joy + 4); G.clean = Math.max(0, G.clean - 4); feel('happy', 'chew', 1.3); h.sv += 1.6; burst('conf', px, py, 7);[0, 130, 260].forEach(t => setTimeout(() => snd(360, .06, 'square', .03, 240), t)); return; }
  const F = FOODS[id], t = taste(id), first = !G.known[id]; G.known[id] = 1;
  G.food = Math.min(100, G.food + F.f * (t < 0 ? .6 : 1)); G.joy = clamp(G.joy + [-12, 0, 7, 16][t + 1], 0, 100); G.clean = Math.max(0, G.clean - 4); h.sv += 1.6;
  if (t === 2) { feel('love', 'chew', 2.4); burst('heart', px, py - S * .5, 6); burst('conf', px, py, 10); chirp(1.25); fan(); }
  else if (t === 1) { feel('happy', 'chew', 1.6); burst('heart', px, py - S * .5, 2); chirp(1.05); }
  else if (t === 0) { feel('half', 'pout', 1.6); snd(260, .2, 'sine', .04, 220); }
  else { feel('cry', 'bleh', 2.4); burst('terre', px, py, 8); snd(200, .35, 'sawtooth', .04, 90); }
  if (first) toast(`Nouveau goût — ${F.n} : ${TW[t + 1]} !`, 3600); dock();
}
function homeStep() {
  const h = home, b = h.b, p = b.getPosition(), v = b.getLinearVelocity(), half = W / S / 2; h.wl[0].setPosition(V(-half - .15, 0)); h.wl[1].setPosition(V(half + .15, 0));
  h.t += DT; h.eyeT -= DT; h.idle -= DT;
  if (h.eyeT < 0) {
    h.eye = 'open'; h.mouth = G.joy < 20 ? 'pout' : G.food < 20 ? 'sad' : 'smile'; if (G.food < 20 || G.joy < 20 || G.clean < 15) h.eye = 'sad';
    if (h.idle < 0 && mode === 'home' && !h.drag) {
      h.idle = 5 + Math.random() * 8; const r = Math.random(), p0 = h.b.getPosition();
      if (G.energy < 30) { feel('half', 'yawn', 1.8); snd(250, .5, 'sine', .03, 170); }
      else if (wx.kind === 'neige' && r < .4) { feel('half', 'o', .7); setTimeout(() => { burst('bulle', X(p0.x), Y(p0.y) - S * .3, 5); snd(700, .12, 'square', .04, 300); }, 500); }
      else if (r < .28) { feel('wink', 'cat', 1.1); chirp(1.1); } else if (r < .5) feel('happy', 'tongue', 1.2);
      else if (r < .68 && G.joy > 55) { burst('heart', X(p0.x), Y(p0.y) - S * .8, 2); feel('love', 'smile', 1.6); } else if (r < .8) feel('star', 'open', 1.3);
    }
  }
  const on = touching(b, o => o === h.g);
  if (h.drag) { b.applyForceToCenter(V(((ptr.x - CX) / S - p.x) * 90 * b.getMass() - v.x * 14, ((GY - ptr.y) / S - p.y) * 90 * b.getMass() - v.y * 14), true); feel('wow', 'o', .2); }
  else {
    b.applyTorque(-b.getAngle() * 14 - b.getAngularVelocity() * 1.5, true);
    if (on && !h.was && h.pv < -6) { h.sv += 2.6; snd(190, .12, 'triangle', .06, 110); if (h.pv < -11) feel('dizzy', 'o', 1.6); }
    if (on && mode === 'home' && !(h.dance > 0)) {
      h.next -= DT; const f = h.foods[0], skill = clamp(best('walk') / 32, 0, 1), hop = (dx, k = 1) => { b.setLinearVelocity(V(clamp(dx * 1.6, -1 - 2.4 * skill, 1 + 2.4 * skill), 2.6 * k + skill)); h.sv -= 1; h.face = Math.sign(dx); h.next = .75 - skill * .35; snd(300, .07, 'sine', .025, 420); if (skill < .1 && Math.random() < .25) b.setAngularVelocity((Math.random() - .5) * 14); };
      if (f && G.food < 99) { if (h.next < 0) hop(f.b.getPosition().x - p.x); }
      else if (h.ball && G.energy > 5) { if (h.next < 0) hop((h.ball.getPosition().x - p.x) * 1.3 || .5, 1.25); }
      else if (h.next < -2.5 - hash(h.t) * 3) { hop((Math.random() - .5) * 3 - p.x * .3); h.next = 1; }
    }
  }
  danceStep(); autoSay(DT); h.pv = v.y; h.was = on; h.sv += (-h.sq * 260 - h.sv * 13) * DT; h.sq = clamp(h.sq + h.sv * DT, -.3, .35);
  for (const f of h.foods) {
    const q = f.b.getPosition(); f.age += DT;
    if (G.food >= 99 && f.age > 30) { f.dead = 1; h.w.destroyBody(f.b); if (f.id === 'fruit') G.fruits++; else G.inv[f.id] = (G.inv[f.id] || 0) + 1; dock(); continue; }
    if (mode === 'home' && Math.hypot(q.x - p.x, q.y - p.y) < .95 && f.age > .5) { if (G.food >= 99) { if (!h.full) { h.full = 1; toast(`${G.name} n’a plus faim.`); } continue; } f.dead = 1; h.w.destroyBody(f.b); eat(f.id, q); }
  }
  h.foods = h.foods.filter(f => !f.dead);
  if (h.ball) { h.bt -= DT; const q = h.ball.getPosition(); if (touching(h.ball, o => o === b) && !h.hit) { h.hit = .35; h.ball.applyLinearImpulse(V((q.x - p.x) * .35, .5), q, true); G.joy = Math.min(100, G.joy + 2.5); G.energy = Math.max(0, G.energy - .3); feel('happy', 'open', .7); burst('heart', X(q.x), Y(q.y), 1); EV.jump(); } h.hit = Math.max(0, (h.hit || 0) - DT); if (h.bt < 0) { burst('conf', X(q.x), Y(q.y), 10); h.w.destroyBody(h.ball); h.ball = null; dock(); } }
  h.w.step(DT, 6, 3);
}
function drawHome() {
  const wide = W > H, vw = wide ? 11 : 5.7; S = Math.min(W / vw, H / 7, 105); CX = W / 2; GY = H * (wide ? .74 : .7); CAMX = CAMY = 0; if (H < 440) GY = H * .66; land(homePal(), 0);
  const half = W / S / 2, n = Math.floor(best('house') + .01), hx = -half * (wide ? .62 : .5), cxr = half * (wide ? .64 : .56);
  const kb = wide ? .75 : .5, bk = (x, f) => at(cx, x, .2, 0, f, kb);
  if (stars('xylo')) bk(-half * (wide ? .9 : .78), c => { for (let k = 0; k < 7; k++) { fill(c, '#a97850', c => rr(c, k * .3 - .95, -.62 - k * .05, .05, .6 + k * .05, .02)); fill(c, NOTE[k], c => rr(c, k * .3 - 1.05, -.66 - k * .05, .26, .14, .05)); } });
  if (stars('swing')) bk(half * (wide ? -.15 : .1), c => { fill(c, '#a97850', c => { rr(c, -.9, -2.6, .2, 2.6, .06); rr(c, .7, -2.6, .2, 2.6, .06); rr(c, -1, -2.72, 2, .16, .05); }); fill(c, '#79c267', c => { ell(c, -.8, -2.9, .7, .5); ell(c, .8, -2.9, .7, .5); }); c.save(); c.translate(0, -2.6); c.rotate(Math.sin(T * 1.3) * .2); line(c, '#8d6b4f', .04, c => { c.moveTo(-.25, 0); c.lineTo(-.3, 1.8); c.moveTo(.25, 0); c.lineTo(.3, 1.8); }); fill(c, '#e0a96d', c => rr(c, -.42, 1.78, .84, .1, .04)); c.restore(); });
  if (stars('fish')) bk(half * (wide ? .3 : .42), c => { fill(c, '#74d3e6', c => ell(c, 0, -.05, 1, .26)); fill(c, 'rgba(255,255,255,.5)', c => ell(c, -.3, -.08, .3, .05)); fill(c, '#86cf74', c => ell(c, .4, -.05, .2, .08)); fill(c, '#ffc4cf', c => ell(c, .46, -.1, .07, .05)); if (stars('bridge')) { line(c, '#c98f5f', .12, c => { c.moveTo(-1.1, 0); c.quadraticCurveTo(0, -.85, 1.1, 0); }); line(c, '#e0b185', .04, c => { c.moveTo(-1.05, -.06); c.quadraticCurveTo(0, -.9, 1.05, -.06); }); } else { c.save(); c.translate(.2 + Math.sin(T * 2) * .1, -.15 - Math.abs(Math.sin(T * 1.6)) * .15); fishArt(c, false); c.restore(); } });
  if (stars('rocket')) bk(half * (wide ? .93 : .85), c => { c.translate(0, -.58); rocketArt(c, false); });
  if (n) at(cx, hx, 0, 0, c => houseBits(c, n), wide ? 1 : .62);
  if (stars('car')) { const s = carSpec(brain('car').m), k = wide ? .9 : .55; at(cx, cxr, 0, 0, c => { c.save(); c.translate(0, -(Math.max(s.rr, s.rf) + .25 + s.h * .6)); chassis(c, s); c.restore(); for (const [x, r] of [[-s.base / 2, s.rr], [s.base / 2, s.rf]]) { c.save(); c.translate(x, -r); wheel(c, r); c.restore(); } }, k); }
  if (stars('field')) { const m = Math.min(6, Math.round(best('field'))); for (let i = 0; i < 6; i++) { const x = (i - 2.5) * Math.min(1.5, half * .3); at(cx, x, -.95, 0, c => { fill(c, '#8a6143', c => rr(c, -.36, -.06, .72, .2, .1)); if (i < m) { c.translate(0, -.04); plant(c, i % 3, .95); } }, .85); } }
  const h = home, p = h.b.getPosition(), q0 = [clamp((ptr.x - X(p.x)) / 160, -1, 1), clamp((ptr.y - Y(p.y)) / 160, -1, 1)];
  shadow(p.x, 0, .6, Math.max(0, p.y - .6));
  for (const f of h.foods) { const q = f.b.getPosition(); shadow(q.x, 0, .24, q.y * .4); at(cx, q.x, q.y, f.b.getAngle(), c => f.id === 'fruit' ? fruit(c, f.k, .24) : foodArt(c, f.id, .26)); }
  if (h.ball) { const q = h.ball.getPosition(); shadow(q.x, 0, .3, q.y * .4); at(cx, q.x, q.y, h.ball.getAngle(), c => ballArt(c, .32)); }
  const v = h.b.getLinearVelocity(), sl = mode === 'sleep', f = h.foods[0], look = f ? [clamp(f.b.getPosition().x - p.x, -1, 1), clamp(p.y - f.b.getPosition().y, -1, 1)] : ptr.seen > T - 3 ? q0 : [Math.sin(T * .5) * .7, 0];
  at(cx, p.x, p.y, h.b.getAngle(), c => mochi(c, me({ r: .64, sq: h.sq + Math.sin(T * (sl ? 1.4 : 2.4)) * (sl ? .035 : .014) - clamp(Math.abs(v.y) * .012, 0, .1), look: sl ? [0, .5] : look, eye: sl ? 'sleep' : h.eye, mouth: sl ? 'smile' : h.mouth, home: true, snore: sl, dirt: clamp((55 - G.clean) / 50, 0, 1), sway: clamp(-v.x * .06 - v.y * .02, -.6, .6), arm: h.drag || v.y > 1 ? 1 : 0 })));
  drawSay(); if (tool === 'wash') { cx.save(); cx.translate(ptr.seen > T - 3 ? ptr.x : W / 2 + 90, ptr.seen > T - 3 ? ptr.y : GY - 130); cx.rotate(-.25); fill(cx, '#f5a93b', c => rr(c, -27, -17, 54, 36, 11)); fill(cx, '#ffd35c', c => rr(c, -27, -19, 54, 30, 11)); fill(cx, '#f2b93f', c => { ell(c, -12, -7, 4, 3); ell(c, 6, -10, 3, 3); ell(c, 13, 0, 4, 3); ell(c, -3, 2, 3, 2); }); cx.restore(); }
}
function need(k, v, icon, c, lab) { return `<div class="need ${v < 20 ? 'low' : ''}" style="--v:${Math.round(v)};--c:${v < 20 ? '#ff7d6b' : c}" role="img" aria-label="${lab} : ${Math.round(v)} %" title="${lab}"><i>${ic(icon)}</i></div>`; }
let topSig = '';
function top() {
  side(); if (mode === 'home' && G.loc === undefined && !locAsked && $('#sheet').hidden) { locAsked = 1; setTimeout(() => { if (mode === 'home' && $('#sheet').hidden) locSheet(); }, 900); }
  if (mode === 'egg') { $('#top').innerHTML = ''; return; } let s;
  if (mode === 'home' || mode === 'sleep') s = `<div class="who"><b>${esc(G.name)}</b><span>${AGE[stage()]} · ${REAL.on ? Math.round(REAL.temp) + '° ' + esc(G.loc.city || '') : SEA_N[season()]}</span></div><div class="needs">${need('food', G.food, 'fruit', '#ff9f5a', 'Faim')}${need('clean', G.clean, 'eau', '#5bbfd6', 'Propreté')}${need('joy', G.joy, 'coeur', '#ff85a1', 'Joie')}${need('energy', G.energy, 'eclair', '#f5c02f', 'Énergie')}</div><button class="round" data-a="menu" aria-label="Réglages">${ic('menu')}</button>`;
  else s = `<button class="round" data-a="back" aria-label="Retour">${ic('retour')}</button><div class="who"><b>${phase === 'work' ? JOBS[cur].n : SK[cur].n}</b><span>${phase === 'work' ? '' : starHtml(stars(cur))} <span id="score"></span></span></div><div class="needs">${need('energy', G.energy, 'eclair', '#f5c02f', 'Énergie')}</div>`;
  if (s !== topSig) { topSig = s; $('#top').innerHTML = s; }
}
let locAsked = 0, lastW = 0;
const WCODE = c => c >= 95 || (c >= 51 && c <= 67) || (c >= 80 && c <= 82) ? 'pluie' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'neige' : c === 45 || c === 48 ? 'brouillard' : 'clair';
async function getJSON(u) { const ac = new AbortController(), t = setTimeout(() => ac.abort(), 8000); try { const r = await fetch(u, { signal: ac.signal }); if (!r.ok) throw 0; return await r.json(); } finally { clearTimeout(t); } }
async function refreshWeather(force) {
  const L = G.loc; if (!L || !L.lat) { REAL.on = REAL.ok = false; return; } if (!force && Date.now() - lastW < 9e5) return; lastW = Date.now();
  try { const j = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${L.lat}&longitude=${L.lon}&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto`), q = j.current; REAL.temp = q.temperature_2m; REAL.wind = q.wind_speed_10m; let k = WCODE(q.weather_code); if (k === 'clair' && q.wind_speed_10m >= 35) k = 'vent'; REAL.kind = k; REAL.ok = true; REAL.on = G.season === 'auto'; topSig = ''; top(); } catch (e) { REAL.ok = REAL.on = false; }
}
function locSheet(msg = '') {
  const L = G.loc;
  sheet(`<div class="head"><h2>Météo de chez toi</h2><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div><p class="mut">${esc(G.name)} s’habille selon le temps qu’il fait vraiment chez toi : k-way, bonnet, écharpe, lunettes de soleil, éventail… Rien n’est enregistré hors de cet appareil.</p><div style="display:grid;gap:8px"><button class="sun" data-a="geo">Utiliser ma position</button><div style="display:flex;gap:8px"><input id="city" maxlength="40" placeholder="Ou ta ville (ex. Paris)" autocomplete="off" style="flex:1" value="${L && L.city ? esc(L.city) : ''}"><button data-a="city">OK</button></div><button data-a="noloc">${L ? 'Revenir aux saisons' : 'Plus tard : saisons et date'}</button></div><p class="mut" id="locmsg">${msg || (REAL.on ? `Actuellement : ${Math.round(REAL.temp)}° — ${REAL.kind}` : '')}</p>`);
}
const setLoc = (lat, lon, city) => { G.loc = { lat: +lat.toFixed(2), lon: +lon.toFixed(2), city }; save(); refreshWeather(true).then(() => { if (REAL.ok) { $('#sheet').hidden = true; toast(`Météo : ${Math.round(REAL.temp)}° — ${city || 'ta position'}`, 3200); } else { const m = $('#locmsg'); if (m) m.textContent = 'Impossible de joindre la météo pour l’instant. Saisons utilisées.'; } }); };
let sideSig = '';
function side() {
  const el = $('#side'), show = mode === 'home'; el.hidden = !show; if (!show) return; const sg = G.coins + ':' + potRipe() + (dojoDone() ? 'd' : ''); if (sg === sideSig) return; sideSig = sg;
  el.innerHTML = `<button class="pill" data-a="shop" aria-label="Boutique, ${G.coins} pièces">${ic('piece')}<b>${G.coins}</b></button><button class="pill" data-a="job">${ic('mallette')}Travail</button><button class="pill" data-a="pot">${ic('pousse')}Potager${potRipe() ? ' (' + potRipe() + ')' : ''}</button><button class="pill" data-a="dojo">${ic('balle')}Dojo${dojoDone() ? ' !' : ''}</button><button class="pill" data-r="chat">${ic('coeur')}Discuter</button><button class="pill" data-r="cares">${ic('pousse')}Câlins</button><button class="pill" data-a="mast">${ic('coeur')}Maîtrises</button>`;
}
function dropFood(id) {
  if (home.foods.length > 4) { toast('Laisse-lui finir ce qu’il y a par terre.'); return; }
  if (id === 'fruit') { if (!G.fruits) return; G.fruits--; } else { if (!(G.inv[id] > 0)) return; G.inv[id]--; }
  home.full = 0; const b = home.w.createBody({ type: 'dynamic', position: V((Math.random() - .5) * Math.min(4, W / S * .6), 5), angularVelocity: 3 }); b.createFixture({ shape: new P.Circle(.22), density: .3, restitution: .4, friction: .6 });
  home.foods.push({ b, id, k: Math.random() * 4 | 0, age: 0 }); snd(500, .1, 'sine', .05, 380); dock(); $('#sheet').hidden = true;
}
function icons() { for (const c of document.querySelectorAll('canvas[data-food]')) { const k = c.getContext('2d'); k.save(); k.translate(c.width / 2, c.height / 2 + 2); if (c.dataset.food === 'fruit') fruit(k, 0, 30); else foodArt(k, c.dataset.food, 34); k.restore(); } }
function foodSheet(tab = 'pantry') {
  const old = $('#sheet .card'), sc = old && old.dataset.tab === tab ? old.scrollTop : 0;
  const tabs = `<div class="tabs"><button data-a="tabp" class="${tab === 'pantry' ? 'on' : ''}">Garde-manger</button><button data-a="tabs" class="${tab === 'shop' ? 'on' : ''}">Boutique</button></div>`; let body;
  if (tab === 'pantry') { const it = [['fruit', 'Fruit', G.fruits], ...Object.keys(FOODS).filter(k => G.inv[k] > 0).map(k => [k, FOODS[k].n, G.inv[k]])];
    body = `<div class="grid">${it.map(([k, n, q]) => `<button class="sk food" data-f="${k}" ${q ? '' : 'disabled'}><canvas data-food="${k}" width="140" height="100"></canvas><div><b>${n} ×${q}</b><span>${k === 'fruit' ? 'Toujours bon' : G.known[k] ? TW[taste(k) + 1] : 'Goût inconnu'}</span></div></button>`).join('')}</div>${it.length < 2 ? '<p class="mut" style="margin-top:10px">Rien d’autre en réserve : la boutique a de quoi faire plaisir !</p>' : ''}`; }
  else body = `<p class="mut">Chaque aliment a un goût secret. Fais-le goûter pour savoir s’il est aimé !</p><div class="grid">${Object.entries(FOODS).map(([k, F]) => `<div class="sk food"><canvas data-food="${k}" width="140" height="100"></canvas><div><b>${F.n}${G.inv[k] ? ' ×' + G.inv[k] : ''}</b><span>${G.known[k] ? TW[taste(k) + 1] : 'Goût inconnu'} · +${F.f}</span></div><button class="buy ${G.coins >= F.p ? 'sun' : ''}" data-b="${k}" ${G.coins >= F.p ? '' : 'disabled'}>${ic('piece')} ${F.p}</button></div>`).join('')}</div>`;
  sheet(`<div class="head"><h2>${tab === 'pantry' ? 'Nourrir' : 'Boutique'}</h2><span class="coin">${ic('piece')}<b>${G.coins}</b></span><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div>${tabs}${body}`);
  const c = $('#sheet .card'); c.dataset.tab = tab; c.scrollTop = sc; icons();
}
function buy(k) { const F = FOODS[k]; if (G.coins < F.p) return; G.coins -= F.p; G.inv[k] = (G.inv[k] || 0) + 1; snd(880, .07, 'square', .04, 1320); dock(); top(); foodSheet('shop'); }
function jobSheet() {
  const js = IDS.filter(id => JOBS[id] && open(id));
  sheet(`<div class="head"><h2>Travailler</h2><span class="coin">${ic('piece')}<b>${G.coins}</b></span><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div>` + (js.length ? `<p class="mut">Choisis un métier. ${esc(G.name)} est stagiaire tant qu’il apprend, puis son grade — et son salaire — montent avec l’entraînement et les services effectués. Il continue d’apprendre sur le tas.</p><div class="grid">${js.map(id => { const l = brain(id).hist.at(-1) || best(id), r = rank(id); return `<button class="sk" data-w="${id}"><canvas data-id="${id}"></canvas><div><b>${JOBS[id].n}</b><span>${RANKS[r][0]} · ${G.jobs[id] || 0} services</span><span>≈ ${Math.max(0, pay(id, l))} pièces · −${JOBS[id].e} énergie</span><span class="mut">${nextRank(id)}</span></div></button>`; }).join('')}</div>` : `<p>Apprends d’abord une activité : ${esc(G.name)} pourra s’en servir pour gagner des pièces.</p>`)); thumbs();
}
function startWork(id) {
  if (G.energy < JOBS[id].e) { toast(`${G.name} est trop fatigué pour travailler.`); return; } if (G.food < 15) { toast(`${G.name} a trop faim pour travailler.`); return; }
  cur = id; $('#sheet').hidden = true; go('train'); phase = 'work'; waitT = 0; genDone = 0; ev2 = null; $('#panel').hidden = true; mk(brain(id).m.slice()); topSig = ''; top();
}
function bgLearn(ms) { const l = brain(cur); if (genDone === 0) { if (l.work(ms, ctxOf(cur))) { genDone = 1; ev2 = new Evaluator(ENVS[cur], l.m.slice(), ctxOf(cur)); } } else if (genDone === 1 && ev2.work(ms)) { reward(cur, ev2.res); genDone = 0; ev2 = null; } }
function finishWork() {
  const a = rank(cur), p = pay(cur, env.score), l = brain(cur); l.pop = l.env = null; genDone = 0; ev2 = null; G.jobs[cur] = (G.jobs[cur] || 0) + 1; addXp(cur, 12); const b = rank(cur);
  phase = ''; G.coins += p; G.energy = Math.max(0, G.energy - JOBS[cur].e); G.food = Math.max(0, G.food - 6); G.clean = Math.max(0, G.clean - 4); G.joy = clamp(G.joy + (p > 0 ? 2 : -3), 0, 100); const id = cur; go('home');
  if (p) { chirp(1.2); burst('conf', W / 2, H * .4, 26); toast(`${JOBS[id].n} (${RANKS[b][0]}) : +${p} pièces`, 3400); } else toast('Rien gagné cette fois. Entraîne-le encore !');
  if (b > a) setTimeout(() => { fan(); toast(`Promotion ! ${RANKS[b][0]} — ${JOBS[id].n}`, 4200); }, 1800);
}
function dock() {
  const d = $('#dock'); d.hidden = !(mode === 'home' || mode === 'sleep'); if (d.hidden) return;
  d.innerHTML = mode === 'sleep' ? `<button class="sun" style="background:var(--jaune);min-height:52px;font-size:16px;font-weight:800" data-a="wake">Réveiller ${esc(G.name)}</button>` :
    `<button data-a="feed">${ic('fruit')}Nourrir<span class="badge">${G.fruits + Object.values(G.inv).reduce((a, b) => a + b, 0)}</span></button><button data-a="wash" class="${tool === 'wash' ? 'on' : ''}" aria-pressed="${tool === 'wash'}">${ic('eau')}Laver</button><button data-a="learn" class="main">${ic('pousse')}Apprendre</button><button data-a="play" class="${home.ball ? 'on' : ''}">${ic('balle')}Jouer</button><button data-a="sleep">${ic('lune')}Dormir</button>`;
}
function go(m) { mode = m; topSig = ''; $('#panel').hidden = m !== 'train'; $('#pads').hidden = true; parts = []; if (m !== 'home') tool = null; top(); dock(); save(); }

/* ===== Apprentissage ===== */
let cur = 'walk', env = null, act = null, phase = '', speed = 1, demo = [], tried = null, keep = {}, voted = 0, genDone = 0, waitT = 0, ev2 = null, im = null, cmp = null, myCar = null, myCarId = '', acc = 0, bump = null;
const keys = {};
function startSkill(id) { cur = id; G.recent = [id, ...G.recent.filter(i => i !== id)].slice(0, 3); demo = []; speed = 1; $('#sheet').hidden = true; $('#toast').innerHTML = ''; go('train'); tab('solo'); }
function tab(t) { im = ev2 = cmp = null; $('#pads').hidden = true; $('#panel').hidden = false; if (t === 'solo') { phase = 'solo'; attempt(); } else if (SK[cur].pads) { phase = 'intro'; env = new ENVS[cur](Math.random() * 1e6 | 0, ctxOf(cur)); act = null; } else { phase = 'shop'; myCar = myCarId === cur && myCar ? myCar : brain(cur).m.slice(); myCarId = cur; shop(); } panel(); }
function mk(th, seed) { const E = ENVS[cur]; env = new E(seed ?? (Math.random() * 1e6 | 0), E.design ? th : ctxOf(cur)); env.live = true; keep = {}; act = policy(th, E, keep); acc = 0; }
function attempt() {
  if (G.energy < 3) { phase = 'tired'; env = env || new ENVS[cur](1, ctxOf(cur)); panel(); return; }
  if (G.food < 8 && cur !== 'catch') { phase = 'hungry'; env = env || new ENVS[cur](1, ctxOf(cur)); panel(); return; }
  const l = brain(cur); tried = l.sample(ENVS[cur].design ? .3 : .22).th; voted = 0; genDone = 0; waitT = 0; mk(tried); status();
}
function reward(id, score) { // note sur 3 parcours inédits
  const l = brain(id), a = stars(id); l.hist.push(+score.toFixed(2)); if (l.hist.length > 80) l.hist.shift(); l.best = Math.max(l.best, score); const b = stars(id);
  if (b > a) { G.joy = Math.min(100, G.joy + 12); fan(); burst('conf', W / 2, H * .3, 40); toast(`${'★'.repeat(b)} ${SK[id].n} : ${fmt(score)}${unit(id, score)} en moyenne !`, 3600); checkOpen(); topSig = ''; }
  addXp(id, 1);
  if (id === 'field') G.fruits = Math.min(99, G.fruits + Math.floor(score / 2)); return b > a;
}
function status() {
  const l = brain(cur), s = $('#st'); if (!s) return; const last = l.hist.at(-1);
  s.innerHTML = `<span>Essai <b>${l.gen + 1}</b></span><span>Niveau <b>${last == null ? '–' : fmt(last) + unit(cur, last)}</b></span><span>Record <b>${l.best ? fmt(l.best) : '–'}</b></span>`; curve();
  const g = $('#good'), b = $('#bad'); if (g) { g.disabled = b.disabled = !!voted; }
}
function curve() {
  const c = $('.curve'); if (!c) return; const r = devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight; if (!w) return; c.width = w * r; c.height = h * r; const k = c.getContext('2d'), q = brain(cur).hist, st = SK[cur].st, mx = Math.max(st[2] * 1.1, ...q); k.scale(r, r);
  const y = v => h - 5 - v / mx * (h - 12); k.font = '600 13px Grandstander,sans-serif';
  st.forEach((s, i) => { k.strokeStyle = '#e6d6bd'; k.lineWidth = 1.5; k.setLineDash([3, 5]); k.beginPath(); k.moveTo(0, y(s)); k.lineTo(w, y(s)); k.stroke(); }); k.setLineDash([]);
  if (!q.length) { k.fillStyle = '#75627f'; k.fillText('Sa courbe de progrès apparaîtra ici.', 4, h / 2 + 4); return; }
  const x = i => 5 + i * (w - 12) / Math.max(12, q.length - 1); k.beginPath(); q.forEach((v, i) => k.lineTo(x(i), y(v))); k.strokeStyle = '#ff7d6b'; k.lineWidth = 3; k.lineJoin = k.lineCap = 'round'; k.stroke(); k.fillStyle = '#ff7d6b'; k.beginPath(); k.arc(x(q.length - 1), y(q.at(-1)), 4.5, 0, TAU); k.fill();
}
function panel() {
  if (phase === 'pot') { $('#panel').innerHTML = potHtml(); return; } if (phase === 'duel') { $('#panel').innerHTML = duelHtml(); return; } if (phase === 'dojo') { $('#panel').innerHTML = dojoHtml(); return; }
  const p = $('#panel'), k = SK[cur], car = !!ENVS[cur].design, n = esc(G.name); let h = `<div class="tabs"><button data-a="solo" class="${['solo', 'tired', 'hungry'].includes(phase) ? 'on' : ''}">Elle apprend seule</button><button data-a="demo" class="${['solo', 'tired', 'hungry'].includes(phase) ? '' : 'on'}">${car ? 'Je construis' : 'Je lui montre'}</button></div>`;
  if (phase === 'solo') h += `<div class="stat" id="st"></div><canvas class="curve" role="img" aria-label="Courbe de progrès"></canvas><div class="row"><button class="leaf" id="good" data-a="good">Bravo !</button><button id="bad" data-a="bad">Pas ça</button><button data-a="speed" style="flex:0 0 76px" aria-label="Vitesse">×${speed}</button></div><p class="mut" id="hint" style="margin:8px 0 0">${car ? `À chaque essai, ${n} imagine 16 ${cur === 'car' ? 'voitures et garde les idées qui roulent le plus loin' : 'ponts et garde ceux qui tiennent avec le moins de matériaux'}.` : `${k.but} À chaque essai, ${n} imagine 16 variantes et garde ce qui marche.`}</p>`;
  if (phase === 'tired') h += `<p><b>${n} est épuisée.</b> En dormant, elle reprend des forces et s’entraîne en rêve.</p><div class="row"><button class="go" data-a="sleep">La coucher</button></div>`;
  if (phase === 'hungry') h += `<p><b>${n} a trop faim pour se concentrer.</b> Nourris-la d’abord.</p><div class="row"><button class="go" data-a="back">La nourrir</button></div>`;
  if (phase === 'intro') h += `<p>${k.show}</p><div class="row"><button class="go" data-a="rec">Prendre les commandes</button></div>`;
  if (phase === 'after') h += `<p><b>Tu as fait ${fmt(env.score)}${unit(cur, env.score)}.</b> ${demo.length > 60 ? `${n} a retenu ${demo.length} de tes gestes.` : 'C’est un peu court pour apprendre : montre-lui encore.'}</p><div class="row"><button data-a="rec">Montrer encore</button><button class="go" data-a="imit" ${demo.length > 60 ? '' : 'disabled'}>Qu’elle m’imite</button></div>`;
  if (phase === 'imit') h += `<p><b>${n} répète tes gestes dans sa tête…</b></p>`;
  if (phase === 'cmp') h += `<p>${car ? 'Ton réglage ou le sien ?' : `Elle reproduit tes gestes à ${Math.round(im.match * 100)} %.`} Moyenne sur 3 parcours inédits :</p><div class="vs"><button class="${cmp[0] >= cmp[1] ? 'sun' : ''}" data-a="mine"><b>${fmt(cmp[0])}</b>Garder ${car ? 'la mienne' : 'ma méthode'}</button><button class="${cmp[1] > cmp[0] ? 'sun' : ''}" data-a="hers"><b>${fmt(cmp[1])}</b>Garder la sienne</button></div>`;
  if (phase === 'shop') h += `<div class="sl">${ENVS[cur].labels.map((c, i) => `<label>${c}<input type="range" min="-1" max="1" step=".05" value="${myCar[i]}" data-i="${i}"></label>`).join('')}</div><div class="row"><button class="go" data-a="test">Essayer</button></div>`;
  if (phase === 'shoptest') h += `<p>${k.but}</p><div class="row"><button data-a="reshop">Régler</button><button class="go" data-a="propose">Lui proposer</button></div>`;
  p.innerHTML = h; if (phase === 'solo') status();
}
function shop() { env = new ENVS[cur](1, myCar); env.preview = true; env.max = 1e9; act = () => []; }
function rec() {
  phase = 'count'; mk(brain(cur).m); act = null; waitT = 1.6; $('#panel').hidden = true; for (const k in keys) delete keys[k];
  const p = SK[cur].pads, b = q => q ? `<button data-k="${q[0]}" class="${q[0] === 'a' ? 'big' : ''}" aria-label="${q[1] || (q[0] === 'l' ? 'Gauche' : 'Droite')}">${ic(q[3])}${q[1]}<kbd>${q[2]}</kbd></button>` : '<span></span>', three = p.length > 2 || !p[0];
  $('#pads').innerHTML = three ? `<div>${p.slice(0, -1).map(b).join('')}</div><div>${b(p.at(-1))}</div>` : p.map(q => `<div>${b(q)}</div>`).join(''); $('#pads').hidden = false; toast(SK[cur].show, 2600);
}
function skillFrame(dt, ms) {
  if (phase === 'pot') return; const l = phase === 'duel' ? null : brain(cur);
  if (phase === 'count') { waitT -= dt; if (waitT <= 0) { phase = 'rec'; act = o => { const a = SK[cur].act(keys); demo.push([o, a]); if (demo.length > 4000) demo.shift(); return a; }; } return; }
  if (phase === 'solo' || phase === 'rec' || phase === 'shop' || phase === 'shoptest' || phase === 'work' || phase === 'duel' || phase === 'dojo') {
    acc += dt * (phase === 'solo' ? speed : phase === 'work' ? 2.2 : 1); const t0 = now(); while (acc > DT) { acc -= DT; if (!env.done && act) env.step(act); if (now() - t0 > 12) { acc = 0; break; } }
    for (const e of env.events) if (EV[e.type]) EV[e.type](X(e.x), Y(e.y)); env.events.length = 0;
  }
  if (phase === 'duel' && env.done) { waitT += dt; if (waitT > 1.8) duelEnd(); }
  if (phase === 'dojo' && env.done) { mk(brain(cur).m.slice()); env.live = true; }
  if (phase === 'work') { if (env.done) { waitT += dt; bgLearn(ms * .6); if (waitT > 2.4) finishWork(); } }
  if (phase === 'solo') {
    if (genDone === 0) { if (l.work(ms, ctxOf(cur))) { genDone = 1; ev2 = new Evaluator(ENVS[cur], l.m.slice(), ctxOf(cur)); } }
    else if (genDone === 1 && ev2.work(ms)) { genDone = 2; reward(cur, ev2.res); G.energy = Math.max(0, G.energy - 2.2); G.food = Math.max(0, G.food - .5); G.clean = Math.max(0, G.clean - .5); if (cur === 'catch' && l.gen % 2 === 0) G.fruits = Math.min(99, G.fruits + 1); status(); top(); }
    if (env.done) { waitT += dt; if (waitT > .9 / Math.sqrt(speed) && genDone === 2) attempt(); }
  }
  if (phase === 'rec' && env.done) { waitT += dt; if (waitT > .9) { phase = 'after'; $('#pads').hidden = true; $('#panel').hidden = false; panel(); } }
  if (phase === 'imit') {
    if (im && !im.ok) im.ok = im.work(ms + 4);
    else { const a = ENVS[cur].design ? myCar : im.th; if (!ev2) ev2 = [new Evaluator(ENVS[cur], a, ctxOf(cur)), new Evaluator(ENVS[cur], l.m.slice(), ctxOf(cur))]; if (ev2[0].work(ms) && ev2[1].work(ms)) { cmp = [ev2[0].res, ev2[1].res]; phase = 'cmp'; ev2 = null; chirp(); panel(); } }
  }
}
function brainView() { // petit schéma du réseau, en direct
  if (!keep.h || !ENVS[cur] || ENVS[cur].design || phase !== 'solo') return; const w = 112, h = 92, x0 = 14, y0 = 74; cx.save(); cx.translate(x0, y0); cx.globalAlpha = .9; fill(cx, '#fffaf0', c => rr(c, 0, 0, w, h, 18)); cx.globalAlpha = 1;
  const l = [keep.x, keep.h, keep.y].map((a, i) => a.map((v, j) => [18 + i * 38, h / 2 + (j - (a.length - 1) / 2) * Math.min(10, 72 / a.length) * (i === 2 ? 2.2 : 1), clamp(v, -1, 1)]));
  for (const [A, B] of [[l[0], l[1]], [l[1], l[2]]]) for (const a of A) for (const b of B) { const s = Math.abs(a[2] * b[2]); if (s > .25) { cx.globalAlpha = s * .6; line(cx, a[2] * b[2] > 0 ? '#f2a91f' : '#8f7ad0', 1.3, c => { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }); } }
  cx.globalAlpha = 1; l.flat().forEach(a => fill(cx, a[2] > .1 ? '#f2a91f' : a[2] < -.1 ? '#8f7ad0' : '#dccbb3', c => ell(c, a[0], a[1], 2.4 + Math.abs(a[2]) * 1.8, 2.4 + Math.abs(a[2]) * 1.8))); cx.restore();
}
function drawTrain() {
  const pn = $('#panel'), r = pn.getBoundingClientRect(), pd = !$('#pads').hidden, side = !pn.hidden && W >= H;
  const box = { x: 0, y: 66, w: side ? r.left : W, h: 0 }; box.h = (pn.hidden ? (pd ? H - (W > H ? 30 : 118) : H) : side ? H - 20 : r.top + 8) - box.y;
  paint(cur, env, box); brainView(); const s = $('#score'); if (s) { const t = fmt(env.score) + unit(cur, env.score) + (phase === 'work' ? ' → +' + pay(cur, env.score) + ' pièces' : ''); if (s.textContent !== t) s.textContent = t; }
  if (phase === 'imit') { const t = T * 2; cx.save(); cx.globalAlpha = .9; for (let i = 0; i < 3; i++) fill(cx, '#fffaf0', c => ell(c, box.w / 2 + (i - 1) * 26, box.y + box.h * .3 + Math.sin(t * 2 - i) * 7, 9, 9)); cx.restore(); }
}

/* ===== Sommeil : elle s'entraîne vraiment en rêvant ===== */
let dream = null;
function sleep() { const ids = G.recent.filter(open); go('sleep'); $('#toast').innerHTML = ''; dream = { ids, i: 0, n: 0, from: Object.fromEntries(ids.map(i => [i, brain(i).hist.at(-1) || 0])), gens: 0, st: 0, t: 0 }; cur = ids[0] || 'walk'; if (ids.length) nextDream(); home.b.setLinearVelocity(V(0, 0)); }
function nextDream() { const d = dream; cur = d.ids[d.i % d.ids.length]; mk(brain(cur).m.slice()); env.live = false; d.st = 0; d.ev = null; }
function sleepFrame(dt, ms) {
  const d = dream; G.energy = Math.min(100, G.energy + dt * 2.2); d.t += dt; if (Math.random() < dt * .9) { const p = home.b.getPosition(); burst('zzz', X(p.x) + 34, Y(p.y) - 34, 1); }
  if (d.ids.length) { const l = brain(cur); acc += dt * 2; while (acc > DT) { acc -= DT; if (!env.done) env.step(act); } if (d.st === 0) { if (l.work(ms, ctxOf(cur))) { d.st = 1; d.gens++; d.ev = new Evaluator(ENVS[cur], l.m.slice(), ctxOf(cur)); } } else if (d.st === 1 && d.ev.work(ms)) { d.st = 2; reward(cur, d.ev.res); } if (d.st === 2 && (env.done || env.t > 7)) { d.i += (++d.n % 2 === 0) ? 1 : 0; nextDream(); } }
  if (G.energy >= 100 && d.t > 8) wake();
}
function wake() {
  const d = dream; if (!d) return; dream = null; for (const i of d.ids) { const l = brain(i); l.pop = null; l.env = null; } go('home'); feel('happy', 'open', 2); home.sv -= 2; chirp(1.1);
  if (d.gens) sheet(`<div class="head"><h2>Bien dormi !</h2><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div><p>${esc(G.name)} a fait ${d.gens} rêve${d.gens > 1 ? 's' : ''} d’entraînement.</p>${d.ids.map(i => `<p class="stat" style="font-size:16px"><span>${SK[i].n}</span><b>${fmt(d.from[i])} → ${fmt(brain(i).hist.at(-1) || 0)}${unit(i, brain(i).hist.at(-1) || 0)}</b></p>`).join('')}`);
}
function drawDream() { if (!dream || !dream.ids.length) return; // la bulle
  const w = Math.min(W * .84, 380), h = Math.min(w * .62, H * .42), x = W / 2 - w / 2, y = Math.max(74, GY - S * 2.1 - h), o = [S, GY, CX, CAMX, CAMY], px = X(home.b.getPosition().x), py = Y(home.b.getPosition().y);
  for (let i = 0; i < 3; i++) { const k = i / 3; fill(cx, '#fffaf0', c => ell(c, px + 26 + (W / 2 - px) * k * .4, py - S * .95 - k * (py - S * .95 - y - h), 5 + i * 4, 5 + i * 4)); }
  cx.save(); fill(cx, '#fffaf0', c => rr(c, x - 5, y - 5, w + 10, h + 10, 46)); cx.beginPath(); cx.roundRect(x, y, w, h, 41); cx.clip(); cx.translate(x, y); const a = [W, H]; W = w; H = h; paint(cur, env, { x: 0, y: 4, w, h: h - 4 }); [W, H] = a; cx.restore();
  cx.fillStyle = '#fff6dc'; cx.font = '700 16px Grandstander,sans-serif'; cx.textAlign = 'center'; cx.fillText('Elle rêve de : ' + SK[cur].n.toLowerCase(), W / 2, y - 14); [S, GY, CX, CAMX, CAMY] = o;
}

/* ===== Feuilles ===== */
function sheet(h) { $('#toast').innerHTML = ''; const s = $('#sheet'); s.innerHTML = `<div class="card" role="dialog" aria-modal="true">${h}</div>`; s.hidden = false; }
function learnSheet() {
  sheet(`<div class="head"><h2>Que va-t-elle apprendre ?</h2><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div><div class="grid">${IDS.map(id => { const o = open(id); return `<button class="sk ${o ? '' : 'lock'}" data-s="${id}" ${o ? '' : 'disabled'}><canvas data-id="${id}"></canvas><div><b>${SK[id].n}</b><span>${o ? starHtml(stars(id)) + (best(id) ? ' ' + fmt(best(id)) + unit(id, best(id)) : '') + ' · Niv. ' + lvl(id) : id === 'drive' ? 'Fabrique d’abord une voiture' : `Encore ${SK[id].need - total()} étoile${SK[id].need - total() > 1 ? 's' : ''}`}</span></div></button>`; }).join('')}</div>`);
  thumbs();
}
function thumbs() {
  const o = [W, H]; for (const c of document.querySelectorAll('canvas[data-id]')) { // vignettes tirées des vraies scènes
    const id = c.dataset.id, w = 320, h = 200; c.width = w; c.height = h; const e = new ENVS[id](4, id === 'drive' ? ctxOf('drive') : ENVS[id].design ? brain(id).m : undefined), a = id === 'house' ? o => [-Math.sign(o[4]) * (Math.abs(o[4]) > .06 ? 1 : 0), Math.abs(o[0]) < .08 && Math.abs(o[2]) < .15 ? 1 : -1] : id === 'car' || id === 'drive' ? () => [.7] : id === 'field' ? () => [.3, 1] : id === 'jump' ? q => [q[0] < .4 ? 1 : -1] : id === 'catch' ? q => [q[0]] : id === 'rocket' ? () => [-1, 0] : id === 'crepe' ? () => [0, -1] : id === 'garden' ? () => [.3, 1] : id === 'juggle' ? () => [0, 0] : id === 'mail' ? () => [0, 0] : id === 'fire' ? () => [.2, 1] : id === 'bridge' ? () => [] : id === 'xylo' ? () => [.2, -1] : id === 'swing' ? () => [0, -1] : () => [.3, -.3];
    const N = { house: 1900, car: 250, drive: 260, catch: 170, jump: 150, ball: 45, walk: 30, field: 130, fish: 70, rocket: 70, xylo: 60, bridge: 140, swing: 40, crepe: 40, garden: 90, juggle: 70, mail: 140, fire: 120 }[id]; for (let i = 0; i < N && !e.done; i++) e.step(a); if (id === 'field') e.plots.forEach((p, i) => { p.g = .35 + hash(i) * .65; p.m = .6; });
    cx.save(); const r = cv.width / o[0]; cx.setTransform(1, 0, 0, 1, 0, 0); W = w; H = h; cx.clearRect(0, 0, w, h); cx.beginPath(); cx.rect(0, 0, w, h); cx.clip(); const T0 = T; paint(id, e, { x: 0, y: 0, w, h }); cx.restore(); c.getContext('2d').drawImage(cv, 0, 0, w, h, 0, 0, w, h);
  } [W, H] = o; resize();
}
function menuSheet(ask) {
  sheet(`<div class="head"><h2>Réglages</h2><button class="round" data-a="close" aria-label="Fermer">${ic('croix')}</button></div><p>${esc(G.name)} a ${Math.max(0, Math.floor((Date.now() - G.born) / 864e5))} jour(s) et ${total()} étoiles sur ${IDS.length * 3}.</p><div style="display:grid;gap:8px"><button data-a="mute">Son : ${G.mute ? 'coupé' : 'activé'}</button><button data-a="loc">Météo : ${REAL.on ? esc(G.loc.city || 'ma position') + ' · ' + Math.round(REAL.temp) + '°' : 'saisons'}</button><button data-a="season">Saison : ${SEA_N[G.season || 'auto']}${G.season === 'auto' ? ' (' + SEA_N[season()] + ')' : ''}</button>${ask ? `<p style="margin:6px 0 0"><b>Effacer ${esc(G.name)} et tout ce qu’elle sait ?</b> C’est définitif.</p><div class="row"><button data-a="close">Non, la garder</button><button class="go" data-a="reset">Effacer</button></div>` : '<button data-a="ask">Recommencer avec un nouvel œuf</button>'}</div><p class="mut">La partie est sauvegardée dans ce navigateur, sur cet appareil.</p>`);
}
function eggSheet() {
  sheet(`<div id="egg"><h2>Un œuf t’attend</h2><label class="mut" for="nm">Son nom</label><input id="nm" maxlength="12" value="Lumi" autocomplete="off"><div class="cols" role="group" aria-label="Sa couleur">${Object.entries(COLS).map(([k, c]) => `<button data-c="${k}" class="${k === G.col ? 'on' : ''}" style="--c:${c[0]}" aria-label="${k}"></button>`).join('')}</div><button class="go" data-a="hatch">Faire éclore</button></div>`);
}
let crack = 0;
function drawEgg() { S = Math.min(W / 5.7, H / 7, 105); CX = W / 2; GY = H * (W > H ? .5 : .46); CAMX = CAMY = 0; land('soir', 0); shadow(0, 0, .7); at(cx, 0, .85, Math.sin(T * 3) * .05 + (crack ? Math.sin(T * 40) * .09 : 0), c => { const [a, b] = COLS[G.col]; fill(c, '#fffaf0', c => { c.moveTo(0, -1); c.bezierCurveTo(.6, -1, .8, -.1, .8, .25); c.bezierCurveTo(.8, .7, .4, .88, 0, .88); c.bezierCurveTo(-.4, .88, -.8, .7, -.8, .25); c.bezierCurveTo(-.8, -.1, -.6, -1, 0, -1); }); fill(c, a, c => { ell(c, -.35, -.2, .17, .17); ell(c, .3, -.5, .13, .13); ell(c, .4, .2, .2, .2); ell(c, -.2, .5, .16, .16); }); if (crack) line(c, INK, .04, c => { c.moveTo(-.7, 0); [-.4, -.1, .2, .5, .72].forEach((x, i) => c.lineTo(x, i % 2 ? -.12 : .14)); }); }); }

/* ===== Commandes ===== */
const ACT = {
  menu: () => menuSheet(), loc: () => locSheet(),
  geo: () => { const m = $('#locmsg'); if (!navigator.geolocation) { m.textContent = 'Position indisponible : entre ta ville.'; return; } m.textContent = 'Recherche…'; navigator.geolocation.getCurrentPosition(q => setLoc(q.coords.latitude, q.coords.longitude, ''), () => { const m2 = $('#locmsg'); if (m2) m2.textContent = 'Position refusée : entre le nom de ta ville.'; }, { timeout: 9000, maximumAge: 6e5 }); },
  city: async () => { const v = $('#city').value.trim(), m = $('#locmsg'); if (!v) return; m.textContent = 'Recherche…'; try { const j = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(v)}&count=1&language=fr&format=json`), r = j.results && j.results[0]; if (!r) { m.textContent = 'Ville introuvable.'; return; } setLoc(r.latitude, r.longitude, r.name); } catch (e) { m.textContent = 'Recherche impossible pour l’instant.'; } },
  noloc: () => { G.loc = false; REAL.on = REAL.ok = false; topSig = ''; $('#sheet').hidden = true; save(); top(); }, shop: () => foodSheet('shop'), job: jobSheet, pot: startPot, dojo: () => dojoSheet(), mast: masterySheet, tabp: () => foodSheet('pantry'), tabs: () => foodSheet('shop'),
  season: () => { G.season = SEA_ORDER[(SEA_ORDER.indexOf(G.season) + 1) % 5]; REAL.on = REAL.ok && G.season === 'auto'; wx.kind = REAL.on ? REAL.kind : 'clair'; wx.t = 0; wp = []; menuSheet(); save(); }, ask: () => menuSheet(1), close: () => { $('#sheet').hidden = true; }, mute: () => { G.mute = !G.mute; menuSheet(); save(); },
  reset: () => { try { localStorage.removeItem(KEY); } catch (e) { } for (const k in L) delete L[k]; G = { ...G, born: 0, food: 70, clean: 80, joy: 75, energy: 100, fruits: 6, coins: 15, inv: {}, known: {}, jobs: {}, sk: {}, seen: {}, recent: [], ms: undefined, chat: [], pname: undefined, wl: undefined, dd: undefined, pot: undefined, dojo: null, arena: 0 }; rpInit(); mode = 'egg'; top(); dock(); eggSheet(); },
  hatch: () => { if (crack) return; G.name = ($('#nm').value.trim() || 'Lumi').slice(0, 12); crack = 1; chirp(.7); $('#sheet').hidden = true; setTimeout(() => { crack = 0; G.born = Date.now(); IDS.filter(open).forEach(i => G.seen[i] = 1); mkHome(); go('home'); home.b.setPosition(V(0, .8)); home.b.setLinearVelocity(V(0, 6)); feel('happy', 'open', 2.5); burst('conf', W / 2, GY - 80, 36); fan(); setTimeout(() => toast(`${G.name} ne sait encore rien faire. Appuie sur Apprendre !`, 4500), 1400); }, calm ? 100 : 1100); },
  feed: () => foodSheet('pantry'),
  wash: () => { tool = tool === 'wash' ? null : 'wash'; if (tool) toast('Frotte-la avec l’éponge.'); dock(); },
  play: () => { if (home.ball) { home.bt = 0; return; } if (G.energy < 5) { toast(`${G.name} est trop fatiguée pour jouer.`); return; } const b = home.ball = home.w.createBody({ type: 'dynamic', position: V(1, 4), angularDamping: .5 }); b.createFixture({ shape: new P.Circle(.32), density: .25, restitution: .75, friction: .4 }); home.bt = 25; dock(); },
  learn: learnSheet, sleep, wake, back: () => { if (ENVS[cur]) { const l = brain(cur); l.pop = l.env = null; } ev2 = im = null; go('home'); }, solo: () => tab('solo'), demo: () => { const l = brain(cur); l.pop = l.env = null; tab('demo'); },
  speed: () => { speed = speed === 1 ? 3 : speed === 3 ? 8 : 1; $('[data-a=speed]').textContent = '×' + speed; },
  good: () => vote(1), bad: () => vote(-1), rec, imit: () => { if (G.energy < 3) { phase = 'tired'; panel(); return; } G.energy -= 2; phase = 'imit'; im = new Imitator(ENVS[cur], demo); ev2 = null; panel(); top(); },
  mine: () => { const l = brain(cur); l.m = (ENVS[cur].design ? myCar : im.th).slice(); l.reset(ENVS[cur].design ? .1 : .12); reward(cur, cmp[0]); done(); }, hers: () => done(),
  test: () => { phase = 'shoptest'; mk(myCar, 1); panel(); }, reshop: () => { phase = 'shop'; shop(); panel(); }, propose: () => { phase = 'imit'; im = null; ev2 = null; panel(); }
};
function done() { demo = []; im = cmp = null; tab('solo'); }
function vote(s) { if (voted || !tried) return; voted = s; brain(cur).praise(tried, s); if (genDone === 0) brain(cur).begin(); G.joy = clamp(G.joy + (s > 0 ? 2 : -1), 0, 100); const p = cur === 'walk' ? env.body.getPosition() : (env.b || env.c || { getPosition: () => V(env.x || 0, env.y || .8) }).getPosition(); if (s > 0) { burst('heart', X(p.x), Y(p.y) - 30, 6); chirp(1.15); } else snd(300, .2, 'sine', .06, 200); status(); $('#hint').textContent = s > 0 ? 'Elle se rapproche de ce qu’elle vient de faire.' : 'Elle s’éloigne de ce qu’elle vient de faire.'; }
document.addEventListener('click', e => {
  if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (x) { } if (AC && AC.state === 'suspended') AC.resume();
  const b = e.target.closest('button'); if (!b) { if (e.target.id === 'sheet' && mode !== 'egg') ACT.close(); return; }
  if (b.dataset.b) { buy(b.dataset.b); return; } if (b.dataset.f) { dropFood(b.dataset.f); return; } if (b.dataset.w) { startWork(b.dataset.w); return; }
  if (b.dataset.c) { G.col = b.dataset.c; document.querySelectorAll('.cols button').forEach(q => q.classList.toggle('on', q === b)); } else if (b.dataset.s) startSkill(b.dataset.s); else if (ACT[b.dataset.a]) ACT[b.dataset.a]();
});
document.addEventListener('input', e => { if (e.target.dataset.i) { myCar[+e.target.dataset.i] = +e.target.value; shop(); } });
const padOf = e => e.target.closest && e.target.closest('[data-k]'), held = new Map();
$('#pads').addEventListener('pointerdown', e => { const b = padOf(e); if (!b) return; e.preventDefault(); keys[b.dataset.k] = 1; b.classList.add('dn'); held.set(e.pointerId, b); });
const up = e => { const b = held.get(e.pointerId); if (b) { delete keys[b.dataset.k]; b.classList.remove('dn'); held.delete(e.pointerId); } if (home) home.drag = false; ptr.d = false; };
addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', e => e.preventDefault());
const KM = { ArrowLeft: 'l', a: 'l', q: 'l', ArrowRight: 'r', d: 'r', ' ': 'a', ArrowUp: 'a' };
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'Escape') { if (!$('#sheet').hidden && mode !== 'egg') ACT.close(); else if (mode === 'train') ACT.back(); } const k = KM[e.key]; if (k && mode === 'train' && (phase === 'rec' || phase === 'count')) { e.preventDefault(); keys[k] = 1; const b = $(`#pads [data-k=${k}]`); if (b) b.classList.add('dn'); } });
addEventListener('keyup', e => { const k = KM[e.key]; if (k) { delete keys[k]; const b = $(`#pads [data-k=${k}]`); if (b) b.classList.remove('dn'); } });
addEventListener('blur', () => { for (const k in keys) delete keys[k]; });
cv.addEventListener('pointerdown', e => {
  Object.assign(ptr, { x: e.clientX, y: e.clientY, d: true, seen: T }); if (mode === 'train' && phase === 'rec' && cur === 'jump') { const b = $('#pads [data-k=a]'); keys.a = 1; held.set(e.pointerId, b); b.classList.add('dn'); return; }
  if (mode !== 'home') return; const p = home.b.getPosition(); if (tool !== 'wash' && Math.hypot(e.clientX - X(p.x), e.clientY - Y(p.y)) < S * .95) { home.drag = true; home.sv += 2; G.joy = Math.min(100, G.joy + .6); feel('happy', 'smile', 1); burst('heart', X(p.x), Y(p.y) - S * .6, 2); chirp(.9 + Math.random() * .3); }
});
addEventListener('pointermove', e => { const d = Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y); Object.assign(ptr, { x: e.clientX, y: e.clientY, seen: T }); if (mode === 'home' && tool === 'wash' && (ptr.d || e.pointerType === 'mouse' && e.buttons)) { const p = home.b.getPosition(); if (Math.hypot(ptr.x - X(p.x), ptr.y - Y(p.y)) < S) { G.clean = Math.min(100, G.clean + d * .045); feel('happy', 'smile', .6); if (Math.random() < d * .04) burst('bulle', ptr.x, ptr.y, 1); if (G.clean >= 100) { tool = null; toast('Toute propre !'); chirp(1.2); burst('bulle', X(p.x), Y(p.y), 14); G.joy = Math.min(100, G.joy + 6); dock(); } } } });
function resize() { const r = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); if (mode === 'train') curve(); }
addEventListener('resize', resize);

/* ===== Boucle ===== */
let lastT = 0, sec = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (t - lastT) / 1000 || 0); lastT = t; T += dt; sec += dt;
  const ms = 8;
  if (mode === 'egg') drawEgg();
  else {
    if (mode === 'home' || mode === 'sleep') { home.acc += dt; drawHome(); weatherFx(dt, homePal()); while (home.acc > DT) { home.acc -= DT; homeStep(); } if (mode === 'sleep') { drawDream(); sleepFrame(dt, ms); } }
    else { if ($('#sheet').hidden) skillFrame(dt, ms); drawTrain(); if (cur !== 'rocket') weatherFx(dt, 'jour'); }
    if (sec > 1) { const k = mode === 'sleep' ? .4 : 1; G.food = Math.max(0, G.food - sec * .022 * k); G.clean = Math.max(0, G.clean - sec * .014 * k); G.joy = Math.max(0, G.joy - sec * .018 * k); if (mode === 'home') G.energy = Math.min(100, G.energy + sec * .05); if (G.fruits < 3 && Math.random() < sec / 45) { G.fruits++; dock(); } sec = 0; top(); if (Math.random() < .2) save(); }
  }
  drawParts(dt);
}
addEventListener('pagehide', () => G.born && save()); document.addEventListener('visibilitychange', () => { if (document.hidden && G.born) save(); });
resize(); if (load()) { mkHome(); go('home'); refreshWeather(true); potNotice(); } else { top(); dock(); eggSheet(); }
setInterval(() => refreshWeather(), 6e4); document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshWeather(); });
requestAnimationFrame(frame);
