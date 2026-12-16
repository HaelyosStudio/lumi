/* ===== Physique (planck) + activités + apprentissage ===== */
const P = typeof planck !== 'undefined' ? planck : require('planck');
const V = (x, y) => new P.Vec2(x, y);
const DT = 1 / 60, TICK = 3; // une décision toutes les 3 images
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function rng(seed) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function gauss(r = Math.random) { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185 * r()); }
function touching(body, pred) {
  for (let ce = body.getContactList(); ce; ce = ce.next)
    if (ce.contact.isTouching() && (!pred || pred(ce.other))) return true;
  return false;
}
class Base {
  constructor(seed) { this.r = rng(seed + 1); this.t = 0; this.n = 0; this.done = false; this.score = 0; this.fit = 0; this.events = []; this.a = []; }
  world(g = -10) { this.w = new P.World({ gravity: V(0, g) }); this.ground = this.w.createBody(); return this.w; }
  ev(type, x, y) { if (this.live) this.events.push({ type, x, y }); }
  // avance d'un pas physique ; act() fournit la décision
  step(act) {
    if (this.done) return;
    if (this.n % TICK === 0) { this.o = this.obs(); this.a = act(this.o) || this.a; }
    if (!this.preview) this.tick(this.a); if (this.w) this.w.step(DT, 6, 3);
    this.n++; this.t += DT; if (!this.preview) this.after();
    if (this.t >= this.max) this.done = true;
  }
  after() {}
  mochi(x, y, r = .45) {
    const b = this.w.createBody({ type: 'dynamic', position: V(x, y), fixedRotation: true });
    b.createFixture({ shape: new P.Circle(r), density: 1, friction: .3, restitution: 0 }); b.R = r; return b;
  }
  run(b, axis, speed, acc) { // pousse la créature vers une vitesse
    const v = b.getLinearVelocity().x, m = b.getMass();
    b.applyForceToCenter(V(clamp((axis * speed - v) * 12, -acc, acc) * m, 0), true);
  }
}

/* 1 — Marcher : deux pattes motorisées, une décision par patte */
class Walk extends Base {
  static inp = 10; static out = 2; static bin = [1, 1];
  constructor(seed) {
    super(seed); this.max = 20; const w = this.world();
    this.ground.createFixture({ shape: new P.Edge(V(-30, 0), V(400, 0)), friction: 1 });
    const y0 = 1.02, b = this.body = w.createBody({ type: 'dynamic', position: V(0, y0), angularDamping: .6 });
    b.createFixture({ shape: new P.Circle(V(0, 0), .45), density: 1.3, friction: .4, filterGroupIndex: -1 });
    b.createFixture({ shape: new P.Box(.18, .1, V(0, -.4), 0), density: 4, filterGroupIndex: -1 });
    this.legs = [-.13, .13].map((dx, i) => {
      const up = w.createBody({ type: 'dynamic', position: V(dx, y0 - .45) });
      up.createFixture({ shape: new P.Box(.06, .1), density: 2, filterGroupIndex: -1 });
      const ft = w.createBody({ type: 'dynamic', position: V(dx, y0 - .85) });
      ft.createFixture({ shape: new P.Box(.21, .07, V(.04, -.02), 0), density: 2, friction: 1.2, filterGroupIndex: -1 });
      const hip = w.createJoint(new P.RevoluteJoint({ enableMotor: true, maxMotorTorque: 40, enableLimit: true, lowerAngle: -.75, upperAngle: .75 }, b, up, V(dx, y0 - .38)));
      const ext = w.createJoint(new P.PrismaticJoint({ enableMotor: true, maxMotorForce: 90, enableLimit: true, lowerTranslation: -.18, upperTranslation: .02 }, up, ft, V(dx, y0 - .6), V(0, -1)));
      return { up, ft, hip, ext };
    });
    const j = (this.r() - .5) * .25; b.setAngularVelocity(j);
    this.x0 = 0; this.still = 0; this.best = 0;
  }
  obs() {
    const b = this.body, v = b.getLinearVelocity(), L = this.legs, g = o => o === this.ground;
    return [b.getAngle() * 2, b.getAngularVelocity() * .4, v.x * .6, (b.getPosition().y - 1) * 4,
      L[0].hip.getJointAngle() * 1.5, L[1].hip.getJointAngle() * 1.5,
      touching(L[0].ft, g) ? 1 : -1, touching(L[1].ft, g) ? 1 : -1, Math.sin(this.t * 7.5), Math.cos(this.t * 7.5)];
  }
  tick(a) {
    const b = this.body; b.applyTorque(-9 * b.getAngle() - 1.8 * b.getAngularVelocity(), true); // oreille interne : un petit réflexe d'équilibre
    this.legs.forEach((l, i) => {
      const u = clamp(a[i] || 0, -1, 1), ang = l.hip.getJointAngle(), want = .08 + .5 * u, e = want - ang;
      l.hip.setMotorSpeed(clamp(e * 9, -3.6, 3.6));
      l.ext.setMotorSpeed(e > .14 ? -2 : 1.1); // réflexe : plie la patte quand elle avance
    });
  }
  after() {
    const p = this.body.getPosition(), ang = this.body.getAngle();
    this.x = p.x; this.score = Math.max(0, this.x);
    if (p.x > this.best + .15) { this.best = p.x; this.still = 0; } else this.still += DT;
    const fell = Math.abs(ang) > 1 || touching(this.body, o => o === this.ground);
    if (fell) { this.done = true; this.fell = true; this.ev('fall', p.x, p.y); }
    if (this.still > 5) this.done = true;
    this.fit = p.x + Math.min(this.t, 4) * .25 - (fell ? .5 : 0);
  }
}

/* 2 — Sauter */
class Jump extends Base {
  static inp = 8; static out = 1; static bin = [1];
  constructor(seed) {
    super(seed); this.max = 60; const w = this.world(-18), r = this.r;
    this.obst = []; let x = 8; const edges = []; let gx = -20;
    for (let i = 0; i < 24; i++) {
      const pud = r() < .35, h = pud ? 0 : .35 + r() * .75, wd = pud ? 1 + r() * 1.2 : .3 + r() * .5;
      this.obst.push({ x, w: wd, h, pud }); x += 4.2 + r() * 3.5 + i * .04;
    }
    this.end = x;
    this.ground.createFixture({ shape: new P.Edge(V(-20, 0), V(x + 40, 0)), friction: .2 });
    for (const o of this.obst) if (!o.pud) this.ground.createFixture({ shape: new P.Box(o.w / 2, o.h / 2, V(o.x + o.w / 2, o.h / 2), 0), friction: 0 });
    this.b = this.mochi(0, .45); this.k = 0; this.stuck = 0; this.air = 0;
  }
  obs() {
    const p = this.b.getPosition(), v = this.b.getLinearVelocity(), o = this.obst[this.k] || { x: 99, w: 0, h: 0 }, q = this.obst[this.k + 1] || { x: 99 };
    return [clamp((o.x - p.x) / 2, -2, 3), o.h * 1.5, o.w, clamp((q.x - p.x) / 4, 0, 3), v.y * .2, (p.y - .45), this.on ? 1 : -1, v.x * .2];
  }
  tick(a) {
    const b = this.b, v = b.getLinearVelocity(), press = a[0] > 0;
    this.on = touching(b) && v.y < .5;
    this.run(b, 1, 4.2 + this.k * .05, 30);
    if (press && this.on && !this.lock) { b.setLinearVelocity(V(v.x, 5.6)); this.air = .22; this.lock = 1; this.ev('jump', b.getPosition().x, 0); }
    else if (press && this.air > 0) { b.applyForceToCenter(V(0, 17 * b.getMass()), true); this.air -= DT; }
    if (!press) { this.air = 0; this.lock = 0; }
  }
  after() {
    const p = this.b.getPosition(), v = this.b.getLinearVelocity(), o = this.obst[this.k];
    if (!o) { this.done = true; return; }
    if (o.pud && p.y < .5 && p.x > o.x + .1 && p.x < o.x + o.w - .1) { this.done = this.fell = true; this.ev('splash', p.x, 0); }
    if (v.x < .6 && this.t > 1) this.stuck += DT; else this.stuck = 0;
    if (this.stuck > .25) { this.done = this.fell = true; this.ev('bump', p.x + .4, p.y); }
    if (p.x - .4 > o.x + o.w) { this.k++; this.ev('ok', p.x, p.y + .8); }
    this.score = this.k; this.fit = this.k + clamp(1 - (o.x - p.x) / 6, 0, 1) * .5;
  }
}

/* 3 — Attraper la nourriture */
class Catch extends Base {
  static inp = 8; static out = 1; static bin = [0];
  constructor(seed) {
    super(seed); this.max = 30; const w = this.world(-6);
    this.ground.createFixture({ shape: new P.Edge(V(-20, 0), V(20, 0)), friction: .3 });
    for (const s of [-1, 1]) this.ground.createFixture({ shape: new P.Edge(V(3.3 * s, 0), V(3.3 * s, 12)), friction: 0, restitution: .5 });
    this.b = this.mochi(0, .5, .5); this.items = []; this.next = .3; this.good = this.tot = this.bad = 0; this.sh = 0;
  }
  pick(kind) { let m = null; for (const i of this.items) if (i.bad === kind && !i.dead && (!m || i.b.getPosition().y < m.b.getPosition().y)) m = i; return m; }
  obs() {
    const p = this.b.getPosition(), v = this.b.getLinearVelocity(), g = this.pick(false), c = this.pick(true);
    const f = i => { if (!i) return [0, 1.5, 0]; const q = i.b.getPosition(); return [clamp((q.x - p.x) * .8, -2.5, 2.5), q.y / 4, i.b.getLinearVelocity().x * .5]; };
    const G = f(g), C = f(c); return [G[0], G[1], G[2], c ? C[0] : 0, C[1], c ? 1 : -1, v.x * .25, p.x * .3];
  }
  tick(a) {
    this.run(this.b, clamp(a[0], -1, 1), 5.5, 26);
    this.next -= DT;
    if (this.next <= 0 && this.t < this.max - 3) {
      this.next = 1.15 + this.r() * .4; const bad = this.r() < .28;
      const b = this.w.createBody({ type: 'dynamic', position: V((this.r() - .5) * 5.6, 7), linearVelocity: V((this.r() - .5) * 2.4, 0), angularVelocity: (this.r() - .5) * 6, linearDamping: .25 });
      b.createFixture({ shape: new P.Circle(.22), density: .2, restitution: .45, filterGroupIndex: -2 });
      this.items.push({ b, bad, k: Math.floor(this.r() * 4), age: 0 }); if (!bad) this.tot++;
    }
  }
  after() {
    const p = this.b.getPosition();
    for (const i of this.items) {
      const q = i.b.getPosition(), d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d < .5 + .22 + .04) { i.dead = true; if (i.bad) { this.bad++; this.ev('yuck', q.x, q.y); } else { this.good++; this.sh += 0; this.ev('yum', q.x, q.y); } }
      else if (touching(i.b, o => o === this.ground) && q.y < .3) { i.dead = true; this.sh -= Math.min(1, Math.abs(q.x - p.x) / 4) * (i.bad ? 0 : .6); this.ev('poof', q.x, q.y); }
      if (i.dead) this.w.destroyBody(i.b);
    }
    this.items = this.items.filter(i => !i.dead);
    this.score = Math.max(0, this.good - this.bad); this.fit = this.good - this.bad + this.sh;
  }
}

/* 4 — Ballon */
class Ball extends Base {
  static inp = 10; static out = 2; static bin = [0, 1];
  constructor(seed) {
    super(seed); this.max = 30; const w = this.world(-14);
    const pts = [V(-6.2, 12), V(-6.2, 1.6), V(-5.8, .7), V(-5, .15), V(-4.2, 0), V(1.6, 0), V(2.6, .28), V(3.2, .28), V(4.2, 0), V(7.4, 0), V(7.4, 12)];
    this.pts = pts; this.ground.createFixture({ shape: new P.Chain(pts, false), friction: .4 });
    this.ground.createFixture({ shape: new P.Box(.7, .06, V(6.7, 2.1), 0), friction: .2, restitution: .5 });
    this.b = this.mochi(-2, .5); this.b.getFixtureList().setFriction(.1);
    this.ball = w.createBody({ type: 'dynamic', position: V(0, 1), angularDamping: .6, linearDamping: .15 });
    this.ball.createFixture({ shape: new P.Circle(.33), density: .28, friction: .4, restitution: .62 });
    this.goals = 0; this.sh = 0; this.serve();
  }
  serve() {
    this.b.setTransform(V(-1 + (this.r() - .5) * 3, .5), 0); this.b.setLinearVelocity(V(0, 0));
    const bx = -3.5 + this.r() * 5; this.ball.setTransform(V(Math.abs(bx - this.b.getPosition().x) < 1 ? bx + 1.5 : bx, 2 + this.r()), 0);
    this.ball.setLinearVelocity(V((this.r() - .5) * 2, 0)); this.ball.setAngularVelocity(0); this.px = this.ball.getPosition().x; this.since = 0;
  }
  obs() {
    const p = this.b.getPosition(), v = this.b.getLinearVelocity(), q = this.ball.getPosition(), u = this.ball.getLinearVelocity();
    const dx = q.x - p.x;
    return [clamp(dx * .6, -2.5, 2.5), clamp(dx * 2.5, -1, 1), (q.y - p.y) * .7, u.x * .2, u.y * .2, v.x * .2, v.y * .2, this.on ? 1 : -1, p.x * .2, q.x * .2];
  }
  tick(a) {
    const b = this.b, v = b.getLinearVelocity(); this.on = touching(b, o => o === this.ground) && v.y < 1;
    this.run(b, clamp(a[0], -1, 1), 4.6, 24);
    if (a[1] > 0 && this.on) { b.setLinearVelocity(V(v.x, 6.6)); this.on = false; this.ev('jump', b.getPosition().x, 0); }
  }
  after() {
    const q = this.ball.getPosition(); this.since += DT;
    this.sh += (q.x - this.px) * .09; this.px = q.x;
    this.sh -= DT * .02 * Math.abs(q.x - this.b.getPosition().x);
    if (q.x > 6.1 && q.y < 2.05) { this.goals++; this.ev('goal', q.x, 1.2); this.sh += (0 - q.x) * .09 + .5; this.serve(); }
    else if (this.since > 12) this.serve();
    this.score = this.goals; this.fit = this.goals * 1.2 + this.sh;
  }
}

/* 5 — Cultiver : arroser ni trop, ni trop peu */
class Field extends Base {
  static inp = 9; static out = 2; static bin = [0, 1];
  constructor(seed) {
    super(seed); this.max = 45; this.x = -2; this.v = 0; this.tank = 1; this.drops = [];
    this.plots = Array.from({ length: 6 }, (_, i) => ({ x: -1.6 + i * 1.25, m: .25 + this.r() * .3, g: 0, dry: .035 + this.r() * .035, k: i % 3 })); this.well = -3.4; this.cool = 0;
  }
  near(x) { let b = this.plots[0]; for (const p of this.plots) if (Math.abs(p.x - x) < Math.abs(b.x - x)) b = p; return b; }
  need() { let b = null; for (const p of this.plots) if (p.g < 1 && (!b || p.m < b.m)) b = p; return b || this.plots[0]; }
  obs() {
    const s = this.x + .55, d = this.need(), n = this.near(s);
    return [clamp((d.x - s) * .5, -2, 2), clamp((d.x - s) * 2.5, -1, 1), d.m * 3 - 1, (n.x - s) * 2, n.m * 3 - 1, this.tank * 2 - 1, (this.well - this.x) * .3, this.v * .3, this.tank < .12 ? 1 : -1];
  }
  tick(a) {
    this.v += clamp(clamp(a[0], -1, 1) * 4 - this.v, -14 * DT, 14 * DT); this.x += this.v * DT;
    if (this.x < -3.8) { this.x = -3.8; this.v = 0; } if (this.x > 5) { this.x = 5; this.v = 0; }
    this.pour = a[1] > 0 && this.tank > 0; this.cool -= DT;
    if (this.pour && this.cool <= 0) { this.cool = .06; this.tank = Math.max(0, this.tank - .011); this.drops.push({ x: this.x + .55, y: 1, vx: this.v * .6 + (this.r() - .5) * .5, vy: .3 }); this.used = (this.used || 0) + 1; }
    if (Math.abs(this.x - this.well) < .45) { if (this.tank < .98) this.ev('fill', this.well, 1); this.tank = Math.min(1, this.tank + 1.4 * DT); }
  }
  after() {
    for (const d of this.drops) { d.vy -= 10 * DT; d.x += d.vx * DT; d.y += d.vy * DT; if (d.y < .1) { d.dead = 1; const p = this.near(d.x); if (Math.abs(p.x - d.x) < .5) p.m = Math.min(1.2, p.m + .045); this.ev('drop', d.x, .1); } }
    this.drops = this.drops.filter(d => !d.dead); let s = 0, rip = 0;
    for (const p of this.plots) {
      const was = p.g; if (p.g < 1) p.m = Math.max(0, p.m - p.dry * DT);
      p.ok = p.m > .3 && p.m < .85; if (p.ok) p.g = Math.min(1, p.g + DT / 22); else if (p.g < 1 && p.m < .05) p.g = Math.max(0, p.g - DT / 60);
      if (was < 1 && p.g >= 1) this.ev('ripe', p.x, .9); s += p.g; if (p.g >= 1) rip++;
    }
    this.score = rip; this.fit = s + rip * .3; if (rip === 6) { this.done = true; this.fit += (this.max - this.t) * .03; }
  }
}

/* 6 — Construire la maison : poser les pièces depuis un ballon */
const PIECES = [ // x, largeur, hauteur, niveau bas, type
  [-1, .42, .9, 0, 'mur'], [1, .42, .9, 0, 'mur'], [0, 2.9, .24, .9, 'poutre'], [-.8, .42, .9, 1.14, 'mur'], [.8, .42, .9, 1.14, 'mur'], [0, 2.5, .24, 2.04, 'poutre'], [0, 2.7, 1.05, 2.28, 'toit']];
class House extends Base {
  static inp = 7; static out = 2; static bin = [0, 1];
  constructor(seed) {
    super(seed); this.max = 80; this.world(); this.mir = seed % 2 ? -1 : 1; // une fois sur deux, plan en miroir
    this.ground.createFixture({ shape: new P.Edge(V(-30, 0), V(30, 0)), friction: .9 });
    this.placed = []; this.k = -1; this.state = 'wait'; this.wait = 0; this.sh = 0; this.x = 0; this.v = 0; this.y = 3; this.spawn();
  }
  spawn() {
    this.k++; if (!PIECES[this.k]) { this.done = true; return; } const d = PIECES[this.k].slice(); d[0] *= this.mir;
    this.d = d; const side = d[0] ? Math.sign(d[0]) : this.r() < .5 ? -1 : 1; this.x = d[0] + side * (1.6 + this.r() * 1.2); this.v = 0; const gap = d[1] > 1 ? .34 : .12; this.y = d[3] + d[2] + 1.15 + gap;
    const c = this.car = this.w.createBody({ type: 'kinematic', position: V(this.x, this.y) });
    const py = d[3] + d[2] / 2 + gap, b = this.p = this.w.createBody({ type: 'dynamic', position: V(this.x, py), angularDamping: 5, linearDamping: .5 });
    const sh = d[4] === 'toit' ? new P.Polygon([V(-d[1] / 2, -d[2] / 2), V(d[1] / 2, -d[2] / 2), V(.12, d[2] / 2), V(-.12, d[2] / 2)]) : new P.Box(d[1] / 2, d[2] / 2);
    b.createFixture({ shape: sh, density: .8, friction: .9, restitution: 0 });
    this.j = this.w.createJoint(new P.RevoluteJoint({}, c, b, V(this.x, this.y))); b.setLinearVelocity(V((this.r() - .5) * 1.2, 0));
    this.state = 'hold'; this.wait = 0;
  }
  obs() {
    const d = this.d || PIECES[6], p = this.p.getPosition(), v = this.p.getLinearVelocity();
    return [clamp((p.x - d[0]) * .8, -2.5, 2.5), clamp((p.x - d[0]) * 5, -1, 1), v.x, this.p.getAngle() * 4, (this.x - d[0]) * .8, this.v * .5, this.state === 'hold' ? 1 : -1];
  }
  tick(a) {
    if (this.done) return;
    this.v += clamp(clamp(a[0], -1, 1) * 2.2 - this.v, -5 * DT, 5 * DT);
    if (Math.abs(this.x + this.v * DT) > 4.5) this.v = 0; this.x += this.v * DT; this.car.setLinearVelocity(V(this.v, 0)); this.wait += DT;
    if (this.state === 'hold' && this.wait > .4 && (a[1] > 0 || this.wait > 9)) {
      this.late = this.wait > 9; this.w.destroyJoint(this.j); this.state = 'drop'; this.wait = 0; this.ev('drop2', this.x, this.y);
      this.dx = Math.abs(this.p.getPosition().x - this.d[0]);
    }
  }
  good(b, d) { const p = b.getPosition(); return Math.abs(p.x - d[0]) < .42 && Math.abs(p.y - d[3] - d[2] / 2) < .25 && Math.abs(b.getAngle()) < .3; }
  after() {
    if (this.state === 'hold') this.sh += -DT * .01;
    if (this.state === 'drop' && this.wait > 1.3) {
      const all = [...this.placed, [this.p, this.d]], ok = all.every(([b, d]) => this.good(b, d));
      this.sh += .8 * Math.exp(-this.dx * 1.4) - (this.late ? .4 : 0);
      this.w.destroyBody(this.car);
      if (ok) { this.placed = all; this.ev('ok', this.d[0], this.d[3] + this.d[2] + .3); this.score = this.placed.length; this.p = null; this.spawnNext(); }
      else { this.done = this.fell = true; this.ev('bump', this.p.getPosition().x, .6); }
    }
    this.fit = this.score + this.sh;
  }
  spawnNext() { const last = this.placed.at(-1)[0]; this.spawn(); if (!this.p) this.p = last; }
}

/* Voiture : 7 réglages -> un engin */
const CARP = ['Roue arrière', 'Roue avant', 'Empattement', 'Hauteur', 'Moteur', 'Ressorts', 'Répartition du poids'];
function carSpec(g) {
  const q = i => clamp((g[i] || 0) * .5 + .5, 0, 1);
  return { rr: .18 + q(0) * .42, rf: .18 + q(1) * .42, base: 1 + q(2) * 1.5, h: .1 + q(3) * .5, gear: q(4), k: 1.8 + q(5) * 5, bal: q(6) * 2 - 1 };
}
const CAR0 = [-.75, .5, -.7, .7, -.5, -.5, -.7];
function hills(r, n, amp) { // amp(x) -> relief
  const f = Array.from({ length: 5 }, (_, i) => [.22 + i * .19 + r() * .08, r() * 6.28, 1 / (1 + i * .75)]);
  return Array.from({ length: n }, (_, i) => { const x = -12 + i * .6; let y = 0; for (const [w, p, a] of f) y += Math.sin(x * w + p) * a; const e = x < 4 ? 0 : Math.min(1, (x - 4) / 8); return V(x, x < 4 ? 0 : y * amp(x) * e); });
}
class CarBase extends Base {
  build(g, pts) {
    const w = this.world(), s = this.s = carSpec(g), h = s.base / 2; this.pts = pts;
    this.ground.createFixture({ shape: new P.Chain(pts, false), friction: .95 });
    const wy = Math.max(s.rr, s.rf) + .05, y = wy + .25 + s.h;
    const c = this.c = w.createBody({ type: 'dynamic', position: V(0, y) });
    c.createFixture({ shape: new P.Box(h + .18, .17), density: .9, friction: .3, filterGroupIndex: -1 });
    c.createFixture({ shape: new P.Box(.22, .12, V(s.bal * h * .8, -.05), 0), density: 7, filterGroupIndex: -1 });
    this.head = c.createFixture({ shape: new P.Circle(V(-.05, .5), .34), density: .25, filterGroupIndex: -1 });
    const mk = (x, r) => { const b = w.createBody({ type: 'dynamic', position: V(x, r + .05) }); b.createFixture({ shape: new P.Circle(r), density: .9, friction: 1.1, filterGroupIndex: -1 }); b.R = r; return b; };
    this.wr = mk(-h, s.rr); this.wf = mk(h, s.rf);
    const sp = { frequencyHz: s.k, dampingRatio: .55, enableMotor: true };
    const top = 9 + s.gear * 24; this.top = top; const tq = 17 - s.gear * 11.5;
    this.jr = w.createJoint(new P.WheelJoint({ ...sp, maxMotorTorque: tq }, c, this.wr, this.wr.getPosition(), V(0, 1)));
    this.jf = w.createJoint(new P.WheelJoint({ ...sp, maxMotorTorque: tq * .45 }, c, this.wf, this.wf.getPosition(), V(0, 1)));
    this.best = 0; this.still = 0;
  }
  yAt(x) { const f = (x + 12) / .6, i = clamp(Math.floor(f), 0, this.pts.length - 2), a = this.pts[i], b = this.pts[i + 1]; return a.y + (b.y - a.y) * clamp(f - i, 0, 1); }
  gas(u) { this.jr.setMotorSpeed(-this.top * u); this.jf.setMotorSpeed(-this.top * u); this.u = u; }
  headHit() { for (let ce = this.c.getContactList(); ce; ce = ce.next) if (ce.contact.isTouching() && (ce.contact.getFixtureA() === this.head || ce.contact.getFixtureB() === this.head)) return true; return false; }
  after() {
    const p = this.c.getPosition(); this.score = Math.max(0, p.x);
    if (p.x > this.best + .3) { this.best = p.x; this.still = 0; } else this.still += DT;
    if (this.headHit()) { this.done = this.fell = true; this.ev('bump', p.x, p.y + .6); }
    if (this.still > this.lim) this.done = true;
    if (p.x >= this.end) { this.done = true; this.win = true; this.score = this.end; this.ev('goal', p.x, p.y + 1); }
    this.fit = this.score + (this.win ? (this.max - this.t) * .5 : 0) - (this.fell ? 8 : 0);
  }
}
class Car extends CarBase { // atelier : le « cerveau » est la voiture elle-même
  static design = true; static inp = 7; static bin = []; static labels = CARP; static init = CAR0;
  constructor(seed, g) { super(seed); this.max = 30; this.lim = 2.5; this.end = 120; this.build(g || CAR0, hills(rng(77 + seed % 3), 220, x => .3 + x * .015)); }
  obs() { return []; }
  tick() { this.gas(this.t < .4 ? 0 : 1); }
}
class Drive extends CarBase {
  static inp = 10; static out = 1; static bin = [0];
  constructor(seed, g) { super(seed); this.max = 45; this.lim = 4; this.end = 150; this.build(g || CAR0, hills(this.r, 300, x => .55 + Math.min(x, 130) * .01)); }
  obs() {
    const p = this.c.getPosition(), v = this.c.getLinearVelocity(), s = d => clamp((this.yAt(p.x + d) - this.yAt(p.x)) * .7, -2, 2), g = o => o === this.ground;
    return [this.c.getAngle() * 1.5, this.c.getAngularVelocity() * .4, v.x * .15, v.y * .2, touching(this.wr, g) ? 1 : -1, touching(this.wf, g) ? 1 : -1, s(1.5), s(3.5), s(6), clamp((p.y - this.yAt(p.x)) * .6 - .6, -2, 2)];
  }
  tick(a) { const u = clamp(a[0], -1, 1); this.gas(u); if (!touching(this.wr) && !touching(this.wf)) this.c.applyTorque(u * 2.2, true); }
}


/* 9 — Pêcher : une ligne qui se balance, des poissons qui se méfient d'un hameçon trop vif */
class Fish extends Base {
  static inp = 9; static out = 2; static bin = [0, 0];
  constructor(seed) {
    super(seed); this.max = 40; const w = this.world(-9); this.tx = 0; this.L = 1.2; this.caught = 0; this.sh = 0; this.fishes = [];
    this.tip = w.createBody({ type: 'kinematic', position: V(0, 1.6) });
    this.hook = w.createBody({ type: 'dynamic', position: V(0, .4) }); this.hook.createFixture({ shape: new P.Circle(.1), density: 1 });
    this.rope = w.createJoint(new P.DistanceJoint({ length: 1.2, frequencyHz: 0, dampingRatio: 0 }, this.tip, this.hook, V(0, 1.6), V(0, .4)));
    for (let i = 0; i < 4; i++) this.fishes.push(this.newFish());
  }
  newFish() { const r = this.r; return { cx: .8 + r() * 3.4, A: .6 + r() * 1.1, w: .5 + r() * .7, ph: r() * 6.3, d: .9 + r() * 2.5, gold: r() < .18, x: 0, y: 0, vx: 0, dead: 0 }; }
  place(f) { const x = f.cx + f.A * Math.sin(f.w * this.t + f.ph); f.vx = f.A * f.w * Math.cos(f.w * this.t + f.ph); f.x = x; f.y = -f.d + .12 * Math.sin(1.7 * this.t + f.ph); }
  near() { let b = null, bd = 1e9; const h = this.hook.getPosition(); for (const f of this.fishes) if (!f.dead) { const d = Math.hypot(f.x - h.x, f.y - h.y); if (d < bd) { bd = d; b = f; } } return [b, bd]; }
  obs() {
    for (const f of this.fishes) this.place(f); const [f, d] = this.near(), h = this.hook.getPosition(), v = this.hook.getLinearVelocity();
    return [f ? clamp((f.x - h.x) / 3, -2, 2) : 0, f ? clamp((f.y - h.y) / 2, -2, 2) : 0, f ? f.vx : 0, h.y / 3, v.x * .3, v.y * .3, this.L / 3 - 1, this.tx / 3, Math.hypot(v.x, v.y) * .3];
  }
  tick(a) {
    const u = clamp(a[0], -1, 1), k = clamp(a[1], -1, 1); let vx = u * 2.6; if ((this.tx >= 4.8 && vx > 0) || (this.tx <= -.5 && vx < 0)) vx = 0; this.tip.setLinearVelocity(V(vx, 0)); this.tx = this.tip.getPosition().x;
    this.L = clamp(this.L + k * 1.9 * DT, .4, 5); this.rope.setLength(this.L);
    const h = this.hook, wet = h.getPosition().y < 0; h.setLinearDamping(wet ? 3.2 : .25); if (wet) h.applyForceToCenter(V(0, h.getMass() * 9 * .78), true);
  }
  after() {
    for (const f of this.fishes) this.place(f); const h = this.hook.getPosition(), sp = this.hook.getLinearVelocity().length();
    for (let i = 0; i < this.fishes.length; i++) { const f = this.fishes[i]; if (f.dead) { f.dead -= DT; if (f.dead <= 0) this.fishes[i] = this.newFish(); continue; } const d = Math.hypot(f.x - h.x, f.y - h.y);
      if (d < .34 && sp < 2.4) { f.dead = 1.4; this.caught += f.gold ? 3 : 1; this.lastc = this.t; this.ev('catch', f.x, f.y); } }
    const [f, d] = this.near(); this.sh += Math.exp(-d * 1.1) * DT * .12 * (h.y < -.3 ? 1 : .3); this.score = this.caught; this.fit = this.caught * 2 + this.sh;
  }
}

/* 10 — Fusée : poussée, gravité, carburant, atterrir sur la plateforme */
class Rocket extends Base {
  static inp = 8; static out = 2; static bin = [1, 0];
  constructor(seed) {
    super(seed); this.max = 60; const w = this.world(-2.6); this.ground.createFixture({ shape: new P.Edge(V(-30, 0), V(30, 0)), friction: 1 });
    const b = this.b = w.createBody({ type: 'dynamic', position: V(0, 6), angularDamping: .3 });
    b.createFixture({ shape: new P.Box(.17, .42), density: 1.2, friction: .9 });
    for (const s of [-1, 1]) b.createFixture({ shape: new P.Box(.03, .2, V(s * .24, -.45), s * .4), density: .3, friction: 1 });
    this.landed = 0; this.k = 0; this.sh = 0; this.state = 'fly'; this.wait = 0; this.flight(); this.T = b.getMass() * 2.6 * 2.3;
  }
  flight() {
    const r = this.r, b = this.b; this.padx = (r() - .5) * 3.2; this.fuel = 1; this.ft = 0; this.touch = 0; this.state = 'fly'; this.on = false;
    b.setTransform(V((r() - .5) * 5, 4.6 + r() * 1.2), (r() - .5) * .3); b.setLinearVelocity(V((r() - .5) * .8, 0)); b.setAngularVelocity(0); this.pv = V(0, 0); this.flame = 0;
  }
  obs() { const p = this.b.getPosition(), v = this.b.getLinearVelocity(); return [this.b.getAngle() * 1.5, this.b.getAngularVelocity() * .5, v.x * .4, v.y * .4, clamp((p.x - this.padx) * .3, -2, 2), p.y * .25, this.fuel * 2 - 1, this.on ? 1 : -1]; }
  tick(a) {
    const b = this.b; this.flame = 0; if (this.state !== 'fly') return;
    if (a[0] > 0 && this.fuel > 0) { const d = b.getWorldVector(V(0, 1)); b.applyForceToCenter(V(d.x * this.T, d.y * this.T), true); this.fuel = Math.max(0, this.fuel - DT / 15); this.flame = 1; }
    b.applyTorque(b.getInertia() * (-16 * (b.getAngle() + clamp(a[1], -1, 1) * .45) - 4.5 * b.getAngularVelocity()), true); // gyroscope : l'ordre est une inclinaison visée this.pv = b.getLinearVelocity().clone(); const q = b.getPosition(); if (q.y < 3.2) this.sh += DT * .05 * Math.exp(-Math.abs(q.x - this.padx) * .5) * Math.exp(-this.pv.length() * .5);
  }
  end(ok, why) {
    const p = this.b.getPosition(), dx = Math.abs(p.x - this.padx);
    if (ok) { this.landed++; this.sh += 1 + this.fuel; this.ev('ok', p.x, 1.2); } else { this.sh += 1.4 * Math.exp(-dx * .5) * Math.exp(-this.pv.length() * .25); this.ev('bump', p.x, .5); }
    this.state = 'wait'; this.wait = 1.1; this.k++;
  }
  after() {
    const b = this.b, p = b.getPosition(), a = b.getAngle(); this.on = touching(b, o => o === this.ground); this.score = this.landed; this.fit = this.landed * 3 + this.sh;
    if (this.state === 'wait') { this.wait -= DT; if (this.wait <= 0) { if (this.k >= 3) this.done = true; else this.flight(); } return; }
    this.ft += DT; if (this.on) this.touch += DT; else this.touch = 0;
    if (this.on && this.touch < DT * 1.5) { const v = this.pv; if (Math.abs(v.y) > 2.5 || Math.abs(v.x) > 1.8 || Math.abs(a) > .5 || Math.abs(p.x - this.padx) > 1.1) { this.end(false); return; } }
    if (this.touch > .8 && Math.abs(a) < .3 && b.getLinearVelocity().length() < .4) this.end(Math.abs(p.x - this.padx) < 1.1);
    else if (this.touch > 1.5 || this.ft > 22 || Math.abs(p.x) > 5 || p.y > 8) this.end(false);
  }
}

/* 11 — Xylophone : faire tomber la bille sur la bonne lame malgré le vent */
const NB = 7;
class Xylo extends Base {
  static inp = 7; static out = 2; static bin = [0, 1];
  constructor(seed) {
    super(seed); this.max = 50; const w = this.world(-10); this.ground.createFixture({ shape: new P.Edge(V(-9, 0), V(9, 0)), friction: .5 });
    this.bars = Array.from({ length: NB }, (_, k) => { const x = (k - 3) * 1.05, b = w.createBody({ position: V(x, .9 + k * .08) }); b.createFixture({ shape: new P.Box(.46, .07), friction: .3, restitution: .55 }); b.k = k; b.x = x; return b; });
    this.mel = Array.from({ length: 5 }, () => Math.floor(this.r() * NB)); this.idx = 0; this.cx = 0; this.ball = null; this.cool = .3; this.balls = 0; this.sh = 0; this.wind = 0; this.nw = (this.r() - .5) * 2.6;
  }
  obs() { const tk = this.mel[Math.min(this.idx, 4)], tx = this.bars[tk].x, b = this.ball && this.ball.getPosition(); return [clamp((tx - this.cx) / 2, -2.5, 2.5), this.nw * .6, this.ball ? 1 : -1, b ? clamp((b.x - tx) / 2, -2, 2) : 0, b ? b.y / 5 : 0, this.idx / 5 - .5, this.cx / 4]; }
  tick(a) {
    this.cx = clamp(this.cx + clamp(a[0], -1, 1) * 3.4 * DT, -4, 4); this.cool -= DT;
    if (this.ball) { this.ball.applyForceToCenter(V(this.nw * this.ball.getMass() * 1.1, 0), true); return; }
    if (a[1] > 0 && this.cool <= 0 && this.idx < 5) { this.ball = this.w.createBody({ type: 'dynamic', position: V(this.cx, 5.2), bullet: true }); this.ball.createFixture({ shape: new P.Circle(.15), density: 1, restitution: .6, friction: .3 }); this.hit = false; this.age = 0; this.balls++; this.ev('drop2', this.cx, 5); }
  }
  after() {
    const tk = this.mel[Math.min(this.idx, 4)], tx = this.bars[tk].x; if (!this.ball) { this.sh += Math.exp(-Math.abs(this.cx - tx)) * DT * .02; this.fit = this.idx * 2 + this.sh; if (this.idx >= 5) this.done = true; return; }
    const b = this.ball, p = b.getPosition(); this.age += DT;
    if (!this.hit) for (let ce = b.getContactList(); ce; ce = ce.next) { const o = ce.other; if (ce.contact.isTouching() && o.k !== undefined) { this.hit = true; this.sh += .7 * Math.exp(-Math.abs(o.k - tk)); if (o.k === tk) { this.idx++; this.ev('note', o.x, 1.3 + o.k * .08); this.nk = o.k; } else this.ev('wrong', o.x, 1.3); break; } }
    if (p.y < .2 || this.age > 4 || Math.abs(p.x) > 6) { this.w.destroyBody(b); this.ball = null; this.cool = .35; this.nw = (this.r() - .5) * 2.6; if (this.balls >= 12 && this.idx < 5) this.done = true; }
    this.score = this.idx; this.fit = this.idx * 2 + this.sh; if (this.idx >= 5) this.done = true;
  }
}

/* 12 — Pont (conception) : placer les piliers et régler la solidité pour faire passer la bille lourde */
const BG = 9, BN = 12;
class Bridge extends Base {
  static design = true; static inp = 4; static bin = []; static labels = ['Pilier gauche', 'Pilier droit', 'Solidité', 'Épaisseur']; static init = [-.9, .9, 0, 0];
  constructor(seed, g) {
    super(seed); this.max = 28; const w = this.world(-10), q = i => clamp((g[i] || 0) * .5 + .5, 0, 1), th = this.th = .1 + q(3) * .22, K = this.K = .3 + q(2) ** 2 * 50, L = BG / BN;
    this.cost = q(2) * .6 + q(3) * .4; this.pxs = [BG * (.12 + .38 * q(0)), BG * (.5 + .38 * q(1))];
    this.ground.createFixture({ shape: new P.Box(8, 2, V(-8, -2), 0), friction: .9 }); this.ground.createFixture({ shape: new P.Box(8, 2, V(BG + 8, -2), 0), friction: .9 });
    this.pil = this.pxs.map(x => { const b = w.createBody({ position: V(x, -th - 1.5) }); b.createFixture({ shape: new P.Box(.16, 1.5), friction: .9 }); return b; });
    this.pl = []; let prev = this.ground;
    for (let i = 0; i < BN; i++) { const b = w.createBody({ type: 'dynamic', position: V(L * (i + .5), -th / 2), linearDamping: .1, angularDamping: .3 }); b.createFixture({ shape: new P.Box(L / 2 - .01, th / 2), density: 1.4, friction: .9 }); b.createFixture({ shape: new P.Box(L / 2 - .05, th / 2 + .05, V(0, th * .4), 0), isSensor: true, density: 0 });
      w.createJoint(new P.RevoluteJoint({ enableMotor: true, motorSpeed: 0, maxMotorTorque: K }, prev, b, V(L * i, -th / 2))); this.pl.push(b); prev = b; }
    w.createJoint(new P.RevoluteJoint({ enableMotor: true, motorSpeed: 0, maxMotorTorque: K }, prev, this.ground, V(BG, -th / 2)));
    const c = this.c = w.createBody({ type: 'dynamic', position: V(-2.2, .4) }); c.createFixture({ shape: new P.Circle(.38), density: 16, friction: .9 }); c.R = .38; this.xmax = -2.2; this.still = 0;
  }
  obs() { return []; }
  tick() { if (this.t > .8) this.run(this.c, 1, 2.2, 20); }
  after() {
    const p = this.c.getPosition(); if (p.x > this.xmax + .2) { this.xmax = p.x; this.still = 0; } else if (this.t > 1) this.still += DT;
    if (p.y < -.5) { this.done = this.fell = true; this.ev("splash", p.x, -.5); }
    if (this.still > 3) this.done = true; if (p.x > BG + 1) { this.done = this.win = true; this.ev('goal', p.x, 1); }
    const prog = clamp((this.xmax - 0) / BG, 0, 1); this.score = this.win ? 10 + 3 * (1 - this.cost) : prog * 9; this.fit = this.score;
  }
}

/* 13 — Balançoire : pomper en allongeant ses jambes, puis lâcher pour voler le plus loin */
class Swing extends Base {
  static inp = 6; static out = 2; static bin = [0, 1];
  constructor(seed) {
    super(seed); this.max = 30; const w = this.world(-10); this.ground.createFixture({ shape: new P.Edge(V(-30, 0), V(30, 0)), friction: .9 });
    this.px = 0; this.py = 5; this.L = 3; const th = .22 + this.r() * .1;
    this.b = w.createBody({ type: 'dynamic', position: V(this.px + 3 * Math.sin(th), this.py - 3 * Math.cos(th)), linearDamping: .02 }); this.b.createFixture({ shape: new P.Circle(.3), density: 1 });
    this.j = w.createJoint(new P.DistanceJoint({ length: 3, frequencyHz: 0, dampingRatio: 0 }, this.ground, this.b, V(this.px, this.py), this.b.getPosition())); this.rel = false; this.amp = 0; this.x = 0;
  }
  ang() { const p = this.b.getPosition(); return Math.atan2(p.x - this.px, this.py - p.y); }
  obs() { const th = this.ang(), v = this.b.getLinearVelocity(); return [th * 1.5, (v.x * Math.cos(th) + v.y * Math.sin(th)) / this.L * .35, (this.L - 3) * 1.5, this.t / 30, this.rel ? 1 : -1, 0].map((x, i) => i === 5 ? clamp(th * (v.x * Math.cos(th) + v.y * Math.sin(th)) / this.L * 2.2, -1.5, 1.5) : x); }
  tick(a) {
    if (this.rel) return; this.L = clamp(this.L + clamp(a[0], -1, 1) * 2.8 * DT, 2.3, 3.7); this.j.setLength(this.L);
    if ((a[1] > 0 && this.t > 2) || this.t > this.max - 1) { this.w.destroyJoint(this.j); this.rel = true; this.ev('jump', this.b.getPosition().x, this.b.getPosition().y); }
  }
  after() {
    const p = this.b.getPosition(); if (!this.rel) { this.amp = Math.max(this.amp, Math.abs(this.ang())); this.fit = this.amp * 1.2; return; }
    this.x = Math.max(this.x, p.x - this.px); this.score = this.x;
    if (p.y < .34) { this.done = true; this.ev('poof', p.x, .3); } this.fit = this.score + this.amp * 1.2;
  }
}
/* 14 — Crêpes (cuisinier) : lancer la crêpe, la retourner, la rattraper dans la poêle */
class Crepe extends Base {
  static inp = 7; static out = 2; static bin = [0, 0];
  constructor(seed) { super(seed); this.max = 45; this.px = 0; this.yp = .8; this.air = false; this.x = 0; this.y = this.yp + .06; this.vy = 0; this.vx = 0; this.th = 0; this.om = 0; this.cool = .5; this.nt = 0; this.ok = 0; this.sh = 0; this.last = 0; }
  land() { const t = (this.vy + Math.sqrt(Math.max(0, this.vy * this.vy + 20 * (this.y - this.yp - .06)))) / 10; return this.x + this.vx * t; }
  obs() { const a = this.air; return [a ? clamp((this.land() - this.px) / 2, -2.5, 2.5) : 0, a ? 1 : -1, this.vy / 6, Math.sin(this.th), Math.cos(this.th), this.om / 8, this.vx / 2]; }
  tick(a) {
    this.px = clamp(this.px + clamp(a[0], -1, 1) * 3.6 * DT, -3, 3);
    if (!this.air) { this.x = this.px; if (this.cool > 0) this.cool -= DT; else if (a[1] > 0) { this.air = true; this.vy = 6; this.om = 2 + 6.5 * clamp(a[1], 0, 1); this.vx = (this.r() - .5) * 2.4; this.th = 0; this.ev('jump', this.x, this.yp); } return; }
    this.vy -= 10 * DT; this.y += this.vy * DT; this.x += this.vx * DT; this.th += this.om * DT;
    if (this.y <= this.yp + .06 && this.vy < 0) {
      const dx = Math.abs(this.x - this.px), m = this.th / Math.PI, k = Math.round(m), err = Math.abs(m - k) * Math.PI, odd = ((k % 2) + 2) % 2 === 1;
      this.sh += .5 * Math.exp(-dx * 1.5) + (odd ? .4 * Math.exp(-err) : 0);
      if (dx < .62) { this.nt++; if (odd && err < .7) { this.ok++; this.score += 1; this.ev('goal', this.x, this.yp + .5); } else { this.score += .15; this.ev('ok', this.x, this.yp); } this.air = false; this.y = this.yp + .06; this.th = 0; this.x = this.px; this.cool = .5; if (this.nt >= 6) this.done = true; }
      else { this.ev('splash', this.x, this.yp); this.done = true; }
    }
    this.fit = this.score * 3 + this.sh;
  }
  after() { if (!this.air) this.fit = this.score * 3 + this.sh; }
}

/* 15 — Arrosage (jardinier) : arroser les fleurs qui ont soif sans gaspiller */
class Garden extends Base {
  static inp = 6; static out = 2; static bin = [0, 1];
  constructor(seed) { super(seed); this.max = 30; this.cx = 0; this.drops = []; this.tank = 110; this.waste = 0; this.acc = 0; this.pour = false; this.fl = Array.from({ length: 5 }, (_, k) => ({ x: (k - 2) * 1.6, w: 0, th: 0 })); const idx = [0, 1, 2, 3, 4].sort(() => this.r() - .5); for (const i of idx.slice(0, 3)) this.fl[i].th = 1; this.sh = 0; }
  need() { let b = null; for (const f of this.fl) if (f.th && f.w < 6 && (!b || Math.abs(f.x - this.cx) < Math.abs(b.x - this.cx))) b = f; return b; }
  obs() { const f = this.need(); return [f ? clamp((f.x - this.cx - .5) / 2, -3, 3) : 0, f ? f.w / 6 : 1, this.pour ? 1 : -1, this.tank / 110, this.fl.filter(f => f.th && f.w < 6).length / 3, f ? 1 : -1]; }
  tick(a) {
    this.cx = clamp(this.cx + clamp(a[0], -1, 1) * 3 * DT, -4, 4); this.pour = a[1] > 0 && this.tank > 0;
    if (this.pour) { this.acc += DT * 30; while (this.acc >= 1) { this.acc--; this.tank--; this.drops.push({ x: this.cx + .55, y: 1.9, vx: .9 + (this.r() - .5) * .6, vy: 0 }); } }
    for (const d of this.drops) { d.vy -= 10 * DT; d.x += d.vx * DT; d.y += d.vy * DT; if (d.y < .35) { d.dead = 1; let hit = null; for (const f of this.fl) if (Math.abs(f.x - d.x) < .42) hit = f; if (hit && hit.th && hit.w < 6) { hit.w++; this.sh += .15; if (hit.w >= 6) this.ev('goal', hit.x, .8); } else { this.waste++; } } }
    this.drops = this.drops.filter(d => !d.dead);
    this.score = this.fl.reduce((s, f) => s + (f.th ? Math.min(f.w, 6) / 2 : 0), 0) - this.waste * .03; this.fit = this.score + this.sh * .3;
    if (this.fl.every(f => !f.th || f.w >= 6)) this.done = true;
  }
}

/* 16 — Jonglage (artiste de rue) : garder la balle en l'air à la hauteur demandée */
class Juggle extends Base {
  static inp = 6; static out = 2; static bin = [0, 0];
  constructor(seed) { super(seed); this.max = 30; this.px = 0; this.bx = (this.r() - .5) * 2; this.by = 3; this.vx = 0; this.vy = 0; this.tgt = 3 + this.r() * 2; this.nb = 0; this.sh = 0; this.py = 1; this.swing = 0; }
  obs() { return [clamp((this.bx - this.px) / 2, -2.5, 2.5), this.by / 5, this.vy / 6, this.vx / 3, this.tgt / 5, this.vy < 0 ? 1 : -1]; }
  tick(a) {
    this.px = clamp(this.px + clamp(a[0], -1, 1) * 5 * DT, -3.5, 3.5); this.swing = Math.max(0, this.swing - DT * 4);
    this.vy -= 10 * DT; this.bx += this.vx * DT; this.by += this.vy * DT;
    if (this.by < this.py + .2 && this.vy < 0 && Math.abs(this.bx - this.px) < .7) {
      const hit = clamp(a[1], 0, 1); this.by = this.py + .2; const v0 = Math.sqrt(2 * 10 * (this.tgt - this.py)); this.vy = 3.5 + hit * (v0 * 1.25 - 3.5) * 1; this.vx = clamp(this.vx * .3 + (this.bx - this.px) * 4, -3, 3); this.swing = 1;
      const pk = this.py + this.vy * this.vy / 20; const q = Math.exp(-Math.abs(pk - this.tgt) * .9); this.nb++; this.score += .4 + 1.2 * q; this.sh += q; this.tgt = 2.6 + this.r() * 2.4; this.ev('ok', this.bx, this.py);
    }
    if (this.bx < -4.2 || this.bx > 4.2) this.vx = -this.vx * .8, this.bx = clamp(this.bx, -4.2, 4.2);
    if (this.by < .3) { this.done = true; this.ev('splash', this.bx, 0); }
    this.fit = this.score + this.t * .02;
  }
}

/* 17 — Courrier (facteur) : lancer la lettre dans la boîte, avec du vent */
class Mail extends Base {
  static inp = 5; static out = 2; static bin = [0, 0];
  constructor(seed) { super(seed); this.max = 40; this.k = 0; this.newBox(); this.st = 0; this.lt = 0; this.err = 0; this.sh = 0; this.pos = null; this.res = 0; }
  newBox() { this.d = 3 + this.r() * 5; this.wnd = (this.r() - .5) * 3; this.k++; }
  obs() { return [this.d / 8 * 2 - 1, this.wnd / 1.5, clamp(this.err / 2, -1.5, 1.5), this.st === 0 ? 1 : -1, 1]; }
  tick(a) {
    if (this.st === 0) { this.lt += DT; if (this.lt < 1) return; const v = 6 + 8 * clamp((a[0] + 1) / 2, 0, 1), an = (.3 + .9 * clamp((a[1] + 1) / 2, 0, 1)); this.pos = { x: 0, y: 1.2, vx: v * Math.cos(an), vy: v * Math.sin(an) }; this.st = 1; this.ev('jump', 0, 1.2); return; }
    if (this.st === 1) { const p = this.pos; p.vx += (this.wnd - p.vx * .15) * DT; p.vy -= 10 * DT; p.vy -= p.vy * .05 * DT; p.x += p.vx * DT; p.y += p.vy * DT;
      if (p.y < .95 && p.vy < 0) { this.err = p.x - this.d; const e = Math.abs(this.err); this.sh += Math.exp(-e); if (e < .42) { this.score++; this.ev('goal', this.d, 1); this.res = 1; } else { this.ev('splash', p.x, .3); this.res = -1; } this.st = 2; this.lt = 0; } return; }
    this.lt += DT; if (this.lt > .8) { if (this.k >= 6) { this.done = true; return; } this.newBox(); this.st = 0; this.lt = 0; this.pos = null; this.res = 0; }
  }
  after() { this.fit = this.score * 2 + this.sh; }
}

/* 18 — Lance à eau (pompier) : viser les flammes, économiser l'eau */
class Fire extends Base {
  static inp = 6; static out = 2; static bin = [0, 1];
  constructor(seed) { super(seed); this.max = 28; this.ang = .5; this.drops = []; this.tank = 170; this.acc = 0; this.spray = false; this.sh = 0; this.fl = Array.from({ length: 3 }, (_, k) => ({ x: 2 + this.r() * 2.2 + k * .2, y: .5 + k * 1.1 + this.r() * .7, hp: 1, out: 0 })); this.nx = -2.6; this.ny = 1.1; }
  tgt() { let b = null; for (const f of this.fl) if (!f.out && (!b || f.x < b.x)) b = f; return b; }
  obs() { const f = this.tgt(); return [f ? (f.x - this.nx) / 4 : 0, f ? (f.y - this.ny) / 3 : 0, this.ang, this.spray ? 1 : -1, this.tank / 170, f ? 1 : -1]; }
  tick(a) {
    this.ang = clamp(this.ang + clamp(a[0], -1, 1) * 1.1 * DT, .05, 1.35); this.spray = a[1] > 0 && this.tank > 0;
    if (this.spray) { this.acc += DT * 40; while (this.acc >= 1) { this.acc--; this.tank--; const v = 9.5 + (this.r() - .5) * .6; this.drops.push({ x: this.nx + .5, y: this.ny + .2, vx: v * Math.cos(this.ang), vy: v * Math.sin(this.ang) }); } }
    for (const d of this.drops) { d.vy -= 10 * DT; d.x += d.vx * DT; d.y += d.vy * DT; if (d.y < 0 || d.x > 6.5) { d.dead = 1; continue; } for (const f of this.fl) if (!f.out && Math.hypot(f.x - d.x, f.y - d.y) < .42) { f.hp -= .07; d.dead = 1; this.sh += .02; if (f.hp <= 0) { f.out = 1; this.score++; this.ev('goal', f.x, f.y); } break; } }
    this.drops = this.drops.filter(d => !d.dead);
    for (const f of this.fl) if (!f.out) f.hp = Math.min(1, f.hp + .015 * DT);
    const f = this.tgt(); this.sh2 = f ? Math.exp(-Math.hypot(f.x - this.nx - 3 * Math.cos(this.ang) * 1.4, f.y - this.ny - 3 * Math.sin(this.ang)) * .35) * DT * .05 : 0; this.sh += this.sh2;
    this.fit = this.score * 3 + this.sh; if (this.fl.every(f => f.out)) this.done = true;
  }
}

const ENVS = { walk: Walk, catch: Catch, jump: Jump, fish: Fish, ball: Ball, field: Field, swing: Swing, xylo: Xylo, house: House, rocket: Rocket, car: Car, bridge: Bridge, drive: Drive, crepe: Crepe, garden: Garden, juggle: Juggle, mail: Mail, fire: Fire };

/* ===== Cerveau : petit réseau de neurones ===== */

/* Armes : s'entraîner sur un mannequin qui bouge et qui riposte */
class Strike extends Base {
  static inp = 6; static out = 2; static bin = [0, 1];
  constructor(seed) { super(seed); this.max = 26; this.cfg = this.constructor.cfg; this.px = -1.5; this.dx = 2; this.t0 = this.r() * 6; this.cd = 0; this.hits = 0; this.sh = 0; this.hurt = 0; this.tel = 0; this.lunge = 0; this.dvx = 0; this.nexta = 2 + this.r() * 2; this.sw = 0; this.flash = 0; this.face = 1; }
  obs() { return [clamp((this.dx - this.px) / 4, -1.5, 1.5), clamp(this.dvx / 2, -1.5, 1.5), this.tel > 0 ? 1 : -1, this.cd <= 0 ? 1 : -1, this.cfg.reach / 4, this.px / 4]; }
  tick(a) {
    const c = this.cfg, ox = this.dx; this.dx = 1.5 + 1.8 * Math.sin(this.t * .9 + this.t0); this.dvx = (this.dx - ox) / DT;
    this.px = clamp(this.px + clamp(a[0], -1, 1) * 4 * DT, -4, 4); this.cd -= DT; this.sw = Math.max(0, this.sw - DT * 4); this.flash = Math.max(0, this.flash - DT * 4); this.hurt = Math.max(0, this.hurt - DT * 3);
    const dist = Math.abs(this.dx - this.px); this.face = Math.sign(this.dx - this.px) || 1;
    this.nexta -= DT; if (this.nexta <= 0 && this.tel <= 0 && this.lunge <= 0) { this.tel = .7; this.nexta = 3 + this.r() * 2; }
    if (this.tel > 0) { this.tel -= DT; if (this.tel <= 0) { this.lunge = .25; if (dist < 1.3) { this.hurt = 1; this.score = Math.max(0, this.score - .8); this.ev('splash', this.px, .5); } } }
    if (this.lunge > 0) this.lunge -= DT;
    if (a[1] > 0 && this.cd <= 0) { this.cd = c.cd; this.sw = 1; if (dist <= c.reach + .25) { this.hits++; this.score += c.cd * (c.k || 1) * (this.tel > 0 ? 1.5 : 1); this.flash = 1; this.ev('hit', this.dx, .8); } }
    this.sh += Math.exp(-Math.abs(dist - c.reach * .8) * 1.2) * DT * .08; this.fit = this.score + this.sh;
  }
}
class SBaton extends Strike { static cfg = { reach: 1.1, cd: .5 }; }
class SEpee extends Strike { static cfg = { reach: 1.3, cd: .7 }; }
class SLance extends Strike { static cfg = { reach: 2.1, cd: .9 }; }
class SArc extends Strike { static cfg = { reach: 4.2, cd: 1, k: .8 }; }
class SMarteau extends Strike { static cfg = { reach: 1.1, cd: 1.6 }; }
class SFouet extends Strike { static cfg = { reach: 1.9, cd: .35 }; }
/* Combat à l'écran : tout est calculé par fightStep (rpg.js), le joueur donne des ordres */
class Duel extends Base {
  constructor(seed, o) { super(seed); this.cfg = o; this.s = fightInit(o.w, o.tac, o.wl, o.ar, o.n, o.tr, o.fr); this.max = 150; this.lsw = 0; this.esw = 0; this.pops = []; this.lh = 0; this.eh = 0; this.num = o.n; this.dg = 0; this.tl = 0; this.fl = 0; }
  obs() { return []; }
  order(k) { const ok = fightOrder(this.s, k); if (ok && k === 'dodge') this.dg = .4; if (ok && k === 'tech') { this.lsw = 1; this.eh = 1; this.fl = 1; } this.flush(); return ok; }
  pop(x, txt, c, col) { this.pops.push({ x, y: 1.4, t: 0, txt, c, col }); }
  flush() {
    for (const v of this.s.evs) {
      if (v.t === 'hit' || v.t === 'crit') { this.lsw = 1; this.eh = 1; this.pop(2.4, (v.t === 'crit' ? '!' : '') + '-' + v.d, v.t === 'crit'); this.ev(v.t, 2.4, .8); }
      else if (v.t === 'shield') { this.lsw = 1; this.pop(2.4, 'Bouclier ' + v.d, 0, '#9aa6b2'); this.ev('ok', 2.4, .8); }
      else if (v.t === 'tech') { this.pop(2.4, 'TECHNIQUE -' + v.d, 1); this.ev('crit', 2.4, .8); }
      else if (v.t === 'hurt') { this.esw = 1; this.lh = 1; this.pop(-2.2, '-' + v.d, 0, '#ff9a8a'); this.ev('splash', -2.2, .6); }
      else if (v.t === 'parry') { this.lsw = 1; this.eh = 1; this.fl = 1; this.pop(-1, 'PARADE PARFAITE ! -' + v.d, 1, '#8fd6ea'); this.ev('crit', 2.4, .8); }
      else if (v.t === 'block') { this.pop(-1.4, 'Paré', 0, '#8fd6ea'); this.ev('ok', -2, .8); }
      else if (v.t === 'dodge') { this.pop(-1.4, 'Esquive !', 0, '#b8f0a8'); this.ev('ok', -2, .8); }
      else if (v.t === 'heal') { this.pop(-2.2, '+' + v.d, 0, '#79c267'); this.ev('ok', -2.2, .8); }
      else if (v.t === 'rage') { this.pop(2.4, 'Furie !', 1, '#ff7d6b'); }
      else if (v.t === 'tel') this.tl = this.s.tkind === 'h' ? 1.1 : .8;
    }
  }
  tick() {
    const s = this.s; fightStep(s, DT); this.lsw = Math.max(0, this.lsw - DT * 4); this.esw = Math.max(0, this.esw - DT * 4); this.lh = Math.max(0, this.lh - DT * 3); this.eh = Math.max(0, this.eh - DT * 3); this.dg = Math.max(0, this.dg - DT); this.fl = Math.max(0, this.fl - DT * 3); this.tl = Math.max(0, this.tl - DT);
    this.flush(); for (const p of this.pops) p.t += DT; this.pops = this.pops.filter(p => p.t < 1.1); if (s.res) this.done = true; this.score = s.res === 'win' ? 1 : 0;
  }
}
Object.assign(ENVS, { w_baton: SBaton, w_epee: SEpee, w_lance: SLance, w_arc: SArc, w_marteau: SMarteau, w_fouet: SFouet, duel: Duel });
const HID = 8;
const nParams = E => E.design ? E.inp : (E.inp + 1) * HID + (HID + 1) * E.out;
function forward(th, E, x, keep) {
  const h = new Array(HID), y = []; let k = 0;
  for (let j = 0; j < HID; j++) { let s = th[k++]; for (let i = 0; i < E.inp; i++) s += th[k++] * x[i]; h[j] = Math.tanh(s); }
  for (let o = 0; o < E.out; o++) { let s = th[k++]; for (let j = 0; j < HID; j++) s += th[k++] * h[j]; y.push(Math.tanh(s)); }
  if (keep) { keep.x = x; keep.h = h; keep.y = y; }
  return y;
}
const policy = (th, E, keep) => E.design ? () => [] : x => forward(th, E, x, keep);

/* Évolution (sep-CMA-ES) : elle essaie des variantes et garde ce qui marche */
class Learner {
  constructor(id, saved) {
    this.id = id; this.E = ENVS[id]; const n = this.n = nParams(this.E);
    this.gen = 0; this.hist = []; this.best = 0; this.m = Array.from({ length: n }, () => this.E.design ? 0 : gauss() * .25);
    if (this.E.design) this.m = (this.E.init || CAR0).slice();
    this.reset(this.E.design ? .2 : .5);
    if (saved) { Object.assign(this, saved); }
  }
  reset(s) { const n = this.n; this.s = s; this.C = Array(n).fill(1); this.pc = Array(n).fill(0); this.ps = Array(n).fill(0); this.g0 = this.gen; }
  save() { const f = a => a.map(v => +v.toFixed(4)); return { gen: this.gen, g0: this.g0, hist: this.hist.slice(-80), best: this.best, m: f(this.m), s: this.s, C: f(this.C), pc: f(this.pc), ps: f(this.ps) }; }
  static lambda = 16;
  sample(k = 1) { const z = this.m.map(() => gauss()); return { z, th: this.m.map((v, i) => v + this.s * k * Math.sqrt(this.C[i]) * z[i]) }; }
  begin(seed) { this.pop = Array.from({ length: Learner.lambda }, () => this.sample()); this.seed = seed ?? (Math.random() * 1e9 | 0); this.i = 0; this.e = 0; this.env = null; }
  // avance la génération pendant `ms` ; renvoie true quand elle est finie
  work(ms, ctx) {
    const t0 = now(); if (!this.pop) this.begin();
    const reps = this.E.design ? 1 : this.id === 'field' ? 2 : 2;
    while (true) {
      const c = this.pop[this.i];
      if (!this.env) { this.env = new this.E(this.seed + this.e * 7919, this.E.design ? c.th : ctx); this.act = policy(c.th, this.E); }
      for (let k = 0; k < 40 && !this.env.done; k++) this.env.step(this.act);
      if (this.env.done) { c.f = (c.f || 0) + this.env.fit / reps; this.env = null; if (++this.e >= reps) { this.e = 0; this.i++; } if (this.i >= this.pop.length) { this.update(); return true; } }
      if (now() - t0 > ms) return false;
    }
  }
  update() {
    const n = this.n, L = Learner.lambda, mu = L / 2, pop = this.pop.sort((a, b) => b.f - a.f);
    let w = Array.from({ length: mu }, (_, i) => Math.log(mu + .5) - Math.log(i + 1)); const sw = w.reduce((a, b) => a + b); w = w.map(v => v / sw);
    const me = 1 / w.reduce((a, b) => a + b * b, 0), cs = (me + 2) / (n + me + 5), ds = 1 + cs, cc = (4 + me / n) / (n + 4 + 2 * me / n);
    const c1 = 2 / ((n + 1.3) ** 2 + me) * (n + 2) / 3, cm = Math.min(1 - c1, 2 * (me - 2 + 1 / me) / ((n + 2) ** 2 + me) * (n + 2) / 3), chi = Math.sqrt(n) * (1 - 1 / (4 * n));
    const zm = Array(n).fill(0); for (let i = 0; i < mu; i++) for (let j = 0; j < n; j++) zm[j] += w[i] * pop[i].z[j];
    let norm = 0;
    for (let j = 0; j < n; j++) { const y = Math.sqrt(this.C[j]) * zm[j]; this.m[j] += this.s * y; this.ps[j] = (1 - cs) * this.ps[j] + Math.sqrt(cs * (2 - cs) * me) * zm[j]; norm += this.ps[j] ** 2; }
    norm = Math.sqrt(norm); const hs = norm / Math.sqrt(1 - (1 - cs) ** (2 * (this.gen - this.g0 + 1))) < (1.4 + 2 / (n + 1)) * chi ? 1 : 0;
    for (let j = 0; j < n; j++) {
      const sc = Math.sqrt(this.C[j]); this.pc[j] = (1 - cc) * this.pc[j] + hs * Math.sqrt(cc * (2 - cc) * me) * sc * zm[j];
      let r = 0; for (let i = 0; i < mu; i++) r += w[i] * (sc * pop[i].z[j]) ** 2;
      this.C[j] = (1 - c1 - cm) * this.C[j] + c1 * this.pc[j] ** 2 + cm * r;
      if (this.E.design) this.m[j] = clamp(this.m[j], -1.1, 1.1);
    }
    this.s = clamp(this.s * Math.exp(Math.min(.6, cs / ds * (norm / chi - 1))), .05, this.E.design ? .5 : 1.2);
    this.gen++; this.pop = null;
  }
  // note moyenne honnête, sur des parcours jamais utilisés pour apprendre
  static eval(E, th, ctx, seeds = [11, 22, 33]) { let s = 0; for (const q of seeds) { const e = new E(q, E.design ? th : ctx), a = policy(th, E); while (!e.done) e.step(a); s += e.score; } return s / seeds.length; }
  praise(th, sign) { const k = sign > 0 ? .5 : -.3; this.m = this.m.map((v, i) => v + k * (th[i] - v)); this.pop = null; this.env = null; }
}
const now = () => performance.now();

/* Imitation : descente de gradient (Adam) sur les gestes montrés */
class Imitator {
  constructor(E, data) {
    this.E = E; this.d = data; const n = nParams(E); this.th = Array.from({ length: n }, () => gauss() * .35); this.mm = Array(n).fill(0); this.vv = Array(n).fill(0); this.t = 0; this.max = 2600;
    this.w = E.bin.map((b, o) => { if (!b) return [1, 1]; const p = data.filter(s => s[1][o] > 0).length / data.length; return [clamp(.5 / Math.max(.02, 1 - p), .5, 6), clamp(.5 / Math.max(.02, p), .5, 6)]; });
  }
  work(ms) {
    const t0 = now(), E = this.E, I = E.inp, n = this.th.length, g = new Float64Array(n);
    while (this.t < this.max) {
      g.fill(0); const B = 24;
      for (let b = 0; b < B; b++) {
        const [x, a] = this.d[Math.random() * this.d.length | 0], kp = {}; forward(this.th, E, x, kp); const dh = Array(HID).fill(0); let k = (I + 1) * HID;
        for (let o = 0; o < E.out; o++) { const t = clamp(a[o], -.9, .9), y = kp.y[o], e = (y - t) * (1 - y * y + .05) * this.w[o][t > 0 ? 1 : 0] / B; g[k] += e; for (let j = 0; j < HID; j++) { g[k + 1 + j] += e * kp.h[j]; dh[j] += e * this.th[k + 1 + j]; } k += HID + 1; }
        for (let j = 0; j < HID; j++) { const e = dh[j] * (1 - kp.h[j] ** 2), q = j * (I + 1); g[q] += e; for (let i = 0; i < I; i++) g[q + 1 + i] += e * x[i]; }
      }
      this.t++; const lr = .02 * (1 - .8 * this.t / this.max), c1 = 1 - .9 ** this.t, c2 = 1 - .999 ** this.t;
      for (let i = 0; i < n; i++) { const G = g[i] + 1e-4 * this.th[i]; this.mm[i] = .9 * this.mm[i] + .1 * G; this.vv[i] = .999 * this.vv[i] + .001 * G * G; this.th[i] -= lr * this.mm[i] / c1 / (Math.sqrt(this.vv[i] / c2) + 1e-8); }
      if (now() - t0 > ms) return false;
    }
    let ok = 0, c = 0; for (const [x, a] of this.d) { const y = forward(this.th, E, x); for (let o = 0; o < E.out; o++) { c++; if (E.bin[o] ? (y[o] > 0) === (a[o] > 0) : Math.abs(y[o] - a[o]) < .5) ok++; } }
    this.match = ok / c; return true;
  }
}
if (typeof module !== 'undefined') module.exports = { ENVS, Learner, Imitator, policy, CAR0, Base, nParams };
class Evaluator { // même note que Learner.eval, mais étalée dans le temps
  constructor(E, th, ctx, seeds = [11, 22, 33]) { Object.assign(this, { E, th, ctx, seeds, i: 0, s: 0, act: policy(th, E) }); }
  work(ms) {
    const t0 = now();
    while (this.i < this.seeds.length) {
      this.env = this.env || new this.E(this.seeds[this.i], this.E.design ? this.th : this.ctx);
      for (let k = 0; k < 40 && !this.env.done; k++) this.env.step(this.act);
      if (this.env.done) { this.s += this.env.score; this.env = null; this.i++; }
      if (now() - t0 > ms && this.i < this.seeds.length) return false;
    }
    this.res = this.s / this.seeds.length; return true;
  }
}
