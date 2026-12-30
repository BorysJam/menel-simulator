/* Serce systemu: skargi sąsiadów, telefon, przyjazd radiowozu, interwencja z trzema poziomami, mandaty, pościg i przekazanie do izby. */
type PoliceState = 'off' | 'call' | 'dispatch' | 'arrive' | 'patrol' | 'approach' | 'contact' | 'watch' | 'chase' | 'fight' | 'arrest' | 'leave' | 'depart' | 'poscig' | 'pobici';
interface PoliceRecord { n: number; fines: number; arrests: number; paid: number; fled: number; cd: number }

class PoliceSystem {
  state: PoliceState = 'off'; car: any; private cars: any[] = []; cops: PoliceOfficerAI[] = []; rear = 0;
  detox: DetoxCenter; arrest: ArrestSystem;
  /** Poziom eskalacji bieżącej interwencji: 0 rozmowa, 1 ostrzeżenie, 2 mandat, 3 zatrzymanie. */
  level = 0;
  private heat = 0; private t = 0; private stay = 0; private reason: Reason = 'rutyna'; private caller: Npc | null = null; private sus = 0; private imm = 0; private unseen = 0; private lure = 0;
  private route: { p: number[][]; c: number[]; L: number; s: number; v: number; stop: number; stuck: number } | null = null;
  private lamps: any[] = []; private doors: any[] = []; private pad: any; private siren = 0; private repT = 0; private writing = 0; private onWritten: (() => void) | null = null; private watched: Record<string, number> = {};

  constructor(private e: Engine) { this.detox = new DetoxCenter(e, this); this.arrest = new ArrestSystem(e, this); }
  get S(): any { return this.e.G.S; }
  get rec(): PoliceRecord { const s = this.S; return s.pol || (s.pol = { n: 0, fines: 0, arrests: 0, paid: 0, fled: 0, cd: 0 }); }

  // ---------- budowa ----------
  private build(): void {
    this.cars = [AUTA.policja('dyliz'), AUTA.policja('busos')];
    this.cars.forEach(g => { this.e.scene.add(g); g.visible = false; });
    this.pick(0);
    const look = { coat: '#1f2d4d', pants: '#1a2540', hat: 'police', sho: 'but', shoe: '#0c0c0e', duty: 1, back: 'POLICJA' };
    const mk = (id: string, n: string, o: object, i: number) => new PoliceOfficerAI(this.e.G.mk({ ...look, ...o }, { id, n, ro: 'policja z Piły', cop: 1, v: 1.45 }), i, this.e);
    this.cops = [mk('glina1', 'Sierżant Bączek', { tache: '#5a4636', fat: 0.8, skin: '#dba98c', h: 1.02 }, 0), mk('glina2', 'Posterunkowa Wróbel', { f: 1, hs: 'tail', hair: '#8a4a26', skin: '#e6b89c', h: 0.97 }, 1)];
    // bloczek mandatowy z długopisem
    this.pad = new THREE.Mesh(mergeGeo([{ g: new THREE.BoxGeometry(0.11, 0.008, 0.16), c: '#f4f1e4', m: M4(0, -0.32, 0.05, 0.5) }, { g: new THREE.BoxGeometry(0.115, 0.012, 0.03), c: '#22345e', m: M4(0, -0.285, 0.0, 0.5) }]), G3.mats.cloth);
    this.pad.visible = false; this.cops[0].n.g.J.fL.add(this.pad);
  }
  /** Zwykły patrol jeździ kombi, do bójek przyjeżdża bus. */
  pick(i: number): void { if (this.car) this.car.visible = false; this.car = this.cars[i]; this.lamps = this.car.lamps; this.doors = this.car.doors; }
  begin(): void {
    if (!this.car) this.build();
    WSP.reset(1); this.reset(); this.heat = 0; this.imm = 0; this.sus = 0; this.watched = {};
    this.S.polT = null;
    if (this.S.det) this.detox.resume(); else this.detox.leave();
  }
  private reset(): void {
    this.state = 'off'; this.level = 0; this.car.visible = false; this.route = null; this.caller = null; this.writing = 0; this.onWritten = null; this.pad.visible = false; this.rear = 0;
    this.cops.forEach(c => { c.show(false); c.n.foe = 0; c.n.g.down = 0; c.n.g.guard = 0; c.door = 'shut'; });
    this.arrest.reset();
  }

  // ---------- skargi i telefon ----------
  /** Zgłoszenie z innych części gry: bójka, śpiew, gest, rzut. */
  report(kind: Reason, amount?: number): void {
    if (this.S.det || this.state === 'pobici' || WSP.on() || WSP.spokoj()) return;
    const c = POLICE_CFG.complaint as unknown as Record<string, number>, w = amount ?? c[kind === 'bojka' ? 'fight' : kind] ?? 20;
    if (this.present) { this.onOffence(kind); return; }
    if ((this.state === 'dispatch' || this.state === 'arrive') && this.reason === 'rutyna' && this.witness()) { this.reason = kind; return; }
    if (this.state !== 'off' || this.S.t < this.rec.cd) return;
    if (!this.witness()) return;
    this.heat += w; this.reason = kind;
    if (this.heat >= 100) this.startCall();
  }
  /** Ktoś zadzwonił sam z siebie: nie trzeba już świadka obok gracza. */
  zglos(kind: Reason): void {
    if (this.S.det) return;
    if (this.present) { this.onOffence(kind); return; }
    this.dispatch(kind, 7);
  }
  private witness(): Npc | null {
    const r = POLICE_CFG.complaint.witnessRange, P = this.e.P;
    if (P.in) return null;
    const l: Npc[] = this.e.G.all().filter((n: Npc) => !n.cop && !n.gang && !n.foe && !n.g.down && !n.fol && n.id !== 'krasnal' && n.id !== 'slawek' && Math.hypot(n.g.position.x - P.x, n.g.position.z - P.z) < r);
    return l.sort((a, b) => (this.S.rel[a.id] || 0) - (this.S.rel[b.id] || 0))[0] || null;
  }
  private startCall(): void {
    const n = this.witness(); this.heat = 0;
    if (!n) return;
    if ((this.S.rel[n.id] || 0) >= 45 && Math.random() < 0.7) { fun.say(n, PoliceDialogue.pick('witnessWarn')); this.rec.cd = this.S.t + 25; this.e.G.toast(n.n + ' prosi, żebyś odpuścił', 'chat'); return; }
    this.caller = n; this.state = 'call'; this.t = POLICE_CFG.callTime; fun.say(n, PoliceDialogue.pick('witnessCall'), 4.4); n.g.pose = 'phone';
    this.e.G.toast(n.n + ' dzwoni na policję', 'siren');
  }
  get present(): boolean { return ['patrol', 'approach', 'contact', 'watch', 'chase', 'fight'].includes(this.state); }
  /** Stare wejście: patrol albo zlecenie z fabuły. */
  dispatch(reason: Reason = 'rutyna', delay = 0): void { if (WSP.spokoj() || WSP.on()) return; if (this.state === 'off' && !this.S.det) { this.reason = reason; this.state = 'dispatch'; this.t = delay; } }

  // ---------- radiowóz ----------
  makeRoute(): void {
    this.pick(['bojka', 'napasc', 'awantura', 'pobicie', 'rozboj'].includes(this.reason) ? 1 : 0);
    const P = this.e.P, K = W.roads.find((r: any) => r.n === 'Kościuszkowców');
    const near = (p: number[][]) => { let b = 1e9, i = 0; p.forEach((q, j) => { const d = Math.hypot(q[0] - P.x, q[1] - P.z); if (d < b) { b = d; i = j; } }); return { d: b, i }; };
    const cum = (p: number[][]) => { let L = 0; return p.map((q, i) => i ? L += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0); };
    let p: number[][] = K.p, tgt = near(K.p);
    if (tgt.d > 45) { // dalej od głównej: droga przez wieś od jej końca do najbliższej ulicy
      const r = W.roads.filter((r: any) => r.k === 'u' || r.k === 'a').map((r: any) => ({ r, n: near(r.p) })).sort((a: any, b: any) => a.n.d - b.n.d)[0], q = r.r.p[r.n.i], e0 = K.p[0], e1 = K.p[K.p.length - 1];
      const st = Math.hypot(e0[0] - q[0], e0[1] - q[1]) > Math.hypot(e1[0] - q[0], e1[1] - q[1]) ? e0 : e1, g: number[][] = [st, ...W.path(st[0], st[1], q[0], q[1]), q], o: number[][] = [];
      g.forEach((a, i) => { if (!i) { o.push(a); return; } const b = g[i - 1], n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 5)); for (let k = 1; k <= n; k++) o.push([b[0] + (a[0] - b[0]) * k / n, b[1] + (a[1] - b[1]) * k / n]); });
      for (let k = 0; k < 3; k++) for (let i = 1; i < o.length - 1; i++) o[i] = [(o[i - 1][0] + o[i][0] * 2 + o[i + 1][0]) / 4, (o[i - 1][1] + o[i][1] * 2 + o[i + 1][1]) / 4];
      p = o; tgt = { d: r.n.d, i: o.length - 1 };
    } else if (cum(K.p)[tgt.i] < 90) { p = [...K.p].reverse(); tgt = near(p); }
    p = offs(p, 1.7);
    const c = cum(p), L = c[c.length - 1];
    let stop = c[tgt.i], b = 1e9;
    for (let s = 0; s < L; s += 2) { const q = PoliceSystem.at(p, c, s), d = Math.hypot(q[0] - P.x, q[1] - P.z); if (d < b) { b = d; stop = s; } }
    stop = Math.max(8, Math.min(L - 3, stop - 3));
    this.route = { p, c, L, s: Math.max(0, stop - POLICE_CFG.carStart), v: POLICE_CFG.carSpeed, stop, stuck: 0 };
  }
  static at(p: number[][], c: number[], s: number): [number, number, number] {
    let i = 1; while (i < c.length - 1 && c[i] < s) i++;
    const t = Math.max(0, Math.min(1, (s - c[i - 1]) / (c[i] - c[i - 1] || 1))), A = p[i - 1], B = p[i];
    return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, Math.atan2(B[1] - A[1], B[0] - A[0])];
  }
  private carTick(dt: number, going: 'in' | 'out'): boolean {
    const r = this.route; if (!r) return true;
    const g = this.car, x = g.position.x, z = g.position.z, f = [Math.cos(g.rotation.y), -Math.sin(g.rotation.y)], P = this.e.P;
    let block = false;
    const chk = (px: number, pz: number) => { const dx = px - x, dz = pz - z, a = dx * f[0] + dz * f[1], b = Math.abs(-dx * f[1] + dz * f[0]); if (a > 1 && a < 3.4 + r.v * 0.7 && b < 1.25) block = true; };
    if (g.visible) { if (!this.arrest.active) chk(P.x, P.z); this.e.G.all().forEach((n: Npc) => chk(n.g.position.x, n.g.position.z)); }
    const rest = going === 'in' ? r.stop - r.s : 99, want = block ? 0 : rest < 26 ? Math.max(1.2, rest * 0.55) : POLICE_CFG.carSpeed;
    r.v += (want - r.v) * Math.min(1, dt * (block ? 5 : 2)); r.stuck = block ? r.stuck + dt : 0; r.s = Math.min(r.L, r.s + r.v * dt);
    const q = PoliceSystem.at(r.p, r.c, r.s); g.visible = true; g.position.set(q[0], 0.03, q[1]);
    let d = -q[2] - g.rotation.y; d = ((d + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; g.rotation.y = Math.abs(d) > 1.6 ? -q[2] : g.rotation.y + d * Math.min(1, dt * 5);
    g.wh.forEach((w: any) => w.rotation.z -= r.v * dt / 0.32); g.tl.emissiveIntensity = want < r.v - 1 ? 3 : 0.8; g.hl.emissiveIntensity = 1.6;
    return going === 'in' ? rest < 0.8 || (r.stuck > 7 && rest < 45) : r.s >= r.L - 1;
  }
  private carFrame(x: number, z: number): number[] { const g = this.car.position, a = -this.car.rotation.y; return [g.x + Math.cos(a) * x - Math.sin(a) * z, g.z + Math.sin(a) * x + Math.cos(a) * z]; }
  rearDoor(): number[] { return this.carFrame(-0.75, 1.45); }
  seatPoint(): number[] { return this.carFrame(-0.75, 0.45); }
  frontDoor(i: number): number[] { return this.carFrame(0.2, i ? -1.55 : 1.55); }
  departWith(): void { this.state = 'depart'; if (this.route) this.route.v = 0; }
  doorsTick(front: [number, number]): void {
    this.doors.forEach(d => { const k = d.front ? front[d.z > 0 ? 0 : 1] : d.z > 0 ? this.rear : 0, on = k > 0.01; d.pv.visible = d.h.visible = on; d.pv.rotation.y = d.z * -1.15 * k * -1; });
  }
  lightsTick(dt: number, on: boolean): void {
    const t = this.e.T() * 5; this.lamps.forEach((l, i) => l.material.emissiveIntensity = on && (t + i) % 2 < 1 ? 7 : 0);
    if (!on || this.state !== 'arrive' && this.state !== 'poscig') return;
    this.siren -= dt; const d = Math.hypot(this.car.position.x - this.e.P.x, this.car.position.z - this.e.P.z);
    if (this.siren < 0) { this.siren = 0.62; const v = Math.max(0.012, 0.09 * (1 - d / 170)); this.e.beep(d % 2 < 1 ? 640 : 480, 0.6, v, 'triangle'); this.hi = !this.hi; this.e.beep(this.hi ? 720 : 540, 0.58, v * 0.8, 'sawtooth', 0, this.hi ? 740 : 530); }
  }
  private hi = false;

  // ---------- co widzi policja ----------
  private offence(): Reason | null {
    const s = this.S, l = this.e.life, P = this.e.P;
    if (l.F()) return 'bojka'; if (l.pee > 0) return 'sika'; if (l.open > 0) return 'pije'; if (l.hit > 0) return 'awantura'; if (l.noise > 0) return 'halas'; if (P.crime > 0) return 'glupi'; if (s.trp) return 'dziwny'; if (s.pro > 1.2) return 'pijany';
    return null;
  }
  /** Coś przeskrobane, gdy policja już tu jest. */
  onOffence(kind: Reason): void {
    if (kind === 'napasc') { this.assault(); return; }
    if ((CIEZKIE.includes(kind) || kind === 'pobicie') && ['patrol', 'watch', 'approach'].includes(this.state) && this.cops.some(c => c.n.on && c.dist < 45)) { this.reason = kind; this.state = 'approach'; this.t = 0; this.lure = 0; fun.say(this.cops[0].n, 'Ej! Wszystko widzieliśmy! Stać!'); return; }
    const near = this.cops.some(c => c.n.on && (c.sees || c.dist < 9 || kind === 'bojka' && c.dist < 40));
    if (!near) return;
    if (this.state === 'watch' && (this.watched[kind] || 0) < this.e.T()) { this.watched[kind] = this.e.T() + 6; this.reason = kind; this.state = 'approach'; this.t = 0; this.lure = 1; fun.say(this.cops[0].n, PoliceDialogue.warn(kind)); }
  }
  assault(): void {
    if (this.S.det || this.arrest.active) return;
    this.level = 3; this.reason = 'napasc';
    if (!this.e.life.F()) this.fightCops();
  }
  private fightCops(): void {
    this.state = 'fight'; this.t = 0; this.cops.forEach(c => { c.show(true); c.n.path = null; });
    this.e.G.fight(this.cops.map(c => c.n)); fun.say(this.cops[0].n, PoliceDialogue.pick('copFight')); this.e.life.F().cops = 1;
  }
  /** Wywoływane przez system walki, gdy kończy się bójka z policją. */
  afterFight(w: string): void {
    this.cops.forEach(c => { c.n.foe = 0; c.n.g.guard = 0; c.n.g.block = 0; c.n.g.down = 0; c.n.lie = 0; });
    if (WSP.on()) { if (WSP.po(w)) return; this.reason = 'napasc'; this.poddany(); return; }
    if (w === 'win') { // patrol leży i nikogo już nie zatrzyma; przez radio jedzie wsparcie
      this.state = 'pobici'; this.level = 0; this.cops.forEach(c => { c.n.g.down = 1; c.n.path = null; }); fun.say(this.cops[0].n, 'Centrala… potrzebujemy… kogoś większego…');
      this.e.G.xp(80); this.e.G.rep(3); this.e.G.toast('Patrol leży. Nikt cię nie aresztuje… na razie', 'fist'); WSP.start(); return;
    }
    if (w === 'flee') { this.startChase(); return; }
    this.reason = 'napasc'; this.take('napasc');
  }

  /** Gracz poddał się wsparciu albo z nim przegrał: patrol wstaje i dokańcza robotę. */
  poddany(): void {
    const P = this.e.P; this.cops.forEach((c, i) => { c.n.g.down = 0; c.n.foe = 0; c.n.path = null; c.show(true); if (Math.hypot(c.pos.x - P.x, c.pos.z - P.z) > 9) { const q = collide(P.x + (i ? 2.2 : -2), P.z + 1.6, 0.3); c.pos.set(q[0], 0, q[1]); } });
    WSP.przerwij(); this.take('napasc');
  }
  /** Po wszystkim pobity patrol podnosi się i wraca do auta. */
  wstaja(): void { this.cops.forEach(c => { c.n.g.down = 0; }); this.state = 'leave'; this.t = 24; }

  // ---------- główna pętla ----------
  update(dt: number): void {
    const s = this.S; if (!s || !this.car) return;
    if (JAZDA.policja(dt, this)) return;
    if (s.det && !this.arrest.active && this.detox.built && this.detox.inside) { this.detox.update(dt); return; }
    if (this.arrest.active) { this.arrest.update(dt); this.lightsTick(dt, true); this.doorsTick([0, 0]); if (this.state === 'depart') this.carTick(dt, 'out'); return; }
    const m = this.e.modal(), T = this.e.T();
    if (!m && this.state === 'off') this.calmWorld(dt);
    if (s.polT == null) s.polT = s.t + polRnd(150, 270);
    this.t -= dt;
    if (this.state === 'call') { if (this.caller) this.caller.g.pose = 'phone'; if (this.t < 0) { if (this.caller) this.caller.g.pose = 'cross'; this.state = 'dispatch'; this.t = polRnd2(POLICE_CFG.dispatch); } }
    else if (this.state === 'dispatch') { if (this.t < 0 && !this.e.P.in) { this.makeRoute(); this.state = 'arrive'; this.siren = 0; } }
    else if (this.state === 'arrive') { if (this.carTick(dt, 'in')) this.stepOut(); }
    else if (this.state === 'leave' || this.state === 'depart') { if (this.state === 'leave') this.leaveTick(dt); else if (this.carTick(dt, 'out')) this.reset(); }
    this.lightsTick(dt, this.state === 'arrive' && this.reason !== 'rutyna' || this.state === 'chase' || this.state === 'fight');
    if (!this.present) { this.doorsTick([0, 0]); return; }
    const door = this.cops.map(c => c.doorTick(dt)) as [number, number]; this.doorsTick(door);
    if (this.state === 'fight') { this.fightTick(dt); return; }
    if (this.cops.some(c => c.door === 'out')) return;
    this.officers(dt, m, T);
  }
  private calmWorld(dt: number): void {
    const s = this.S, c = POLICE_CFG.complaint;
    this.heat = Math.max(0, this.heat - c.decayPerSec * dt);
    if ((this.repT -= dt) < 0) { this.repT = 0.5; const o = this.offence(); if (o === 'pijany' && s.pro > c.drunkFrom) this.report('pijany', c.drunkPerSec * 0.5 + c.decayPerSec * 0.5); }
    if (s.t > s.polT) { s.polT = s.t + polRnd2(POLICE_CFG.patrolEvery); this.dispatch('rutyna'); }
  }
  stepOut(): void {
    const a = -this.car.rotation.y, n = [-Math.sin(a), Math.cos(a)];
    this.cops.forEach((c, i) => c.startExit(this.carFrame(0.2, i ? -0.42 : 0.42), this.frontDoor(i), Math.atan2(n[0] * (i ? -1 : 1), n[1] * (i ? -1 : 1))));
    this.e.puff(250, 0.14, 0.4); this.e.G.crowd2('crowdCops'); if (this.e.life.fol) fun.say(this.e.life.fol, 'Policja. Schowaj butelkę, szybko.');
    this.stay = polRnd2(POLICE_CFG.patrolStay); this.level = this.rec.fled ? 1 : 0; this.lure = 0;
    this.state = this.reason === 'rutyna' ? 'patrol' : 'approach'; this.t = 0;
    if (this.state === 'approach') this.e.G.toast('Policja przyjechała do ciebie. Poczekaj spokojnie albo uciekaj', 'siren');
  }
  private officers(dt: number, m: number, T: number): void {
    const { P, G, life } = this.e, c0 = this.cops[0], of = this.offence(), run = this.state === 'chase', F = life.F();
    this.cops.forEach(c => c.look(run ? 34 : of === 'bojka' ? 32 : 17, of === 'bojka'));
    const see = this.cops.some(c => c.sees), v = [0, 0];
    this.pad.visible = this.writing > 0;
    if (this.writing > 0) { // wypisywanie mandatu
      c0.n.g.pose = 'write'; this.cops[1].n.g.pose = 'cross'; this.cops.forEach(c => { c.face(P.x, P.z, dt); c.anim(dt, 0); });
      this.writing -= dt; UI.busy('Sierżant Bączek wypisuje mandat', 1 - this.writing / 3.4); if (Math.random() < dt * 9) this.e.puff(5200, 0.03, 0.1, 3);
      if (this.writing <= 0) { this.pad.visible = false; c0.n.g.pose = 'idle'; const f = this.onWritten; this.onWritten = null; f && f(); }
      return;
    }
    if (m) { this.cops.forEach((c, i) => { if (this.state === 'contact') { c.face(P.x, P.z, dt); c.n.g.pose = i ? 'cross' : 'talk'; } c.anim(dt, 0); }); return; }
    if (this.state === 'contact') { // rozmowa zamknięta bez decyzji
      this.state = 'watch'; this.t = POLICE_CFG.watch; }
    if (this.state === 'approach') {
      this.lure += dt;
      this.cops.forEach((c, i) => { v[i] = c.goTo(P.x, P.z, F ? 4.2 : i ? 2.2 : 2.7, dt, i ? 2.5 : 1.9, 1); if (c.dist < 3) c.face(P.x, P.z, dt); });
      if (c0.dist < 2.3) {
        if (F) { life.stopFight(); G.toast('Policja rozdziela walczących', 'siren'); if (this.level >= 1 || this.watched.bojka) { this.take('bojka'); return; } this.reason = 'bojka'; }
        if (this.level >= 1 && this.reason !== 'bojka' && this.lure < 60 && this.watched[this.reason]) this.escalate(this.reason); else this.contact(this.reason);
      } else if (c0.dist > 3.2 && c0.dist < 12 && P.run && P.v > 4 && see && !F) this.startChase();
      else if (this.lure > 16 && this.lure < 100 && c0.dist > 3 && !P.in && see) { this.lure = 100; fun.say(c0.n, PoliceDialogue.pick('warnIgnor')); this.level = Math.max(1, this.level); }
      else if (this.lure > 130 || (this.lure > 45 && this.lure < 100 && !see)) { this.state = 'patrol'; this.stay = 25; }
    } else if (run) {
      this.t += dt * 2; this.unseen = see ? 0 : this.unseen + dt; this.S.st.ener -= dt * 0.8;
      this.cops.forEach((c, i) => v[i] = c.goTo(P.x, P.z, this.t < 1.1 ? 0 : 4.75 - i * 0.35, dt, 0.8, 1));
      if (Math.random() < dt * 0.12) fun.say(this.cops[Math.random() * 2 | 0].n, PoliceDialogue.pick('chase'));
      if (this.t > 1.3 && this.cops.some(c => c.dist < 1.35)) { this.take('ucieczka'); return; }
      if (this.unseen > 5.5 || Math.min(...this.cops.map(c => c.dist)) > 38) this.escaped();
    } else {
      const w = this.state === 'watch';
      this.cops.forEach((c, i) => {
        if (w && c.dist < 14) { v[i] = c.goTo(P.x, P.z, 1.3, dt, 5.2 + i); c.face(P.x, P.z, dt); if (v[i] < 0.1) c.n.g.pose = i ? 'cross' : 'hips'; } else v[i] = c.patrol(dt);
        if (Math.random() < dt * 0.035 && c.dist < 16) fun.say(c.n, PoliceDialogue.pick(w ? 'watch' : 'patrol'));
      });
      if (see && this.imm < T && of) {
        this.sus += dt * (of === 'bojka' ? 3 : 1);
        if (this.sus > 1.1 && (!w || of !== 'pijany' && of !== 'dziwny')) { this.sus = 0; this.reason = of; this.lure = 0; if (w) this.watched[of] = T + 6; this.state = 'approach'; fun.say(c0.n, w ? PoliceDialogue.warn(of) : of === 'bojka' ? 'Rozdzielić się! Natychmiast!' : 'Halo, proszę pana! Chwileczkę!'); G.toast('Policja idzie do ciebie', 'siren'); }
      } else this.sus = 0;
      this.stay -= dt;
      const key = 'ruty' + this.S.day;
      if (!w && !this.S.f[key] && see && c0.dist < 12 && Math.random() < dt * 0.03) { this.S.f[key] = 1; this.reason = 'rutyna'; this.state = 'approach'; this.lure = 0; fun.say(c0.n, 'Dzień dobry! Rutynowa kontrola, momencik.'); }
      if (w && (this.t < 0 || Math.min(...this.cops.map(c => c.dist)) > 32)) { this.level = 0; this.state = 'leave'; this.t = 40; }
      if (!w && this.stay < 0) { this.state = 'leave'; this.t = 40; }
    }
    this.cops.forEach((c, i) => c.anim(dt, v[i]));
  }
  private fightTick(dt: number): void {
    const F = this.e.life.F(); this.t += dt * 2;
    if (!F) { if (this.state === 'fight') this.take('napasc'); return; }
    if (this.t > POLICE_CFG.fightTime && !this.e.modal()) { // paralizator: boli i zabiera oddech, ale nie kończy bójki; unik go mija
      this.t = -POLICE_CFG.fightTime * 0.6; for (let i = 0; i < 9; i++) this.e.beep(90 + (i % 2) * 60, 0.05, 0.16, 'square', i * 0.055);
      if (F.dg) this.e.G.toast('Paralizator przeleciał obok. Ładny unik', 'storm');
      else { this.e.life.shk = 1.4; F.hp = Math.max(1, F.hp - 14); F.st = Math.max(0, F.st - 45); F.cd = Math.max(F.cd, 0.9); this.e.G.toast('Paralizator! Zatrzęsło tobą, ale stoisz', 'storm'); }
    }
  }
  private leaveTick(dt: number): void {
    let left = 0;
    this.cops.forEach((c, i) => {
      if (!c.n.on) return; c.look(9, false);
      const d = this.frontDoor(i), v = c.goTo(d[0], d[1], 1.6, dt, 0.7); c.anim(dt, v);
      if (Math.hypot(c.pos.x - d[0], c.pos.z - d[1]) < 1.1 || (this.t < 0 && c.dist > 12)) { c.show(false); this.e.puff(180, 0.14, 0.35); } else left++;
    });
    if (!left) { this.state = 'depart'; if (this.route) this.route.v = 0; this.rec.fled = 0; }
  }

  // ---------- rozmowa i eskalacja ----------
  private say(text: string, o: DlgOption[]): void { const n = this.cops[0].n; this.state = 'contact'; this.e.setTalk(n); this.e.G.voice(n, text); this.e.G.dlg(n, text, o); }
  private runOpt(): DlgOption { return { t: '(Uciekaj)', ic: 'run', f: () => { this.e.G.close(); this.startChase(); } }; }
  private insultOpt(more: boolean): DlgOption { const t = PoliceDialogue.pick(more ? 'insultMore' : 'insult'); return { t, ic: 'mic', f: () => this.escalate('obelga') }; }
  /** Pierwszy kontakt. */
  contact(reason: Reason): void {
    const { G } = this.e, s = this.S, me = s.cls, r = this.rec; r.n++; s.f.byl = 1; this.reason = reason;
    const smooth = G.chance(0.34 + s.rep / 220 + (s.kol && s.kol.whisky ? 0.1 : 0) - Math.min(0.2, r.fines * 0.04));
    const line = ({ zul: 'Panie sierżancie, ja tu jestem zabytek. Mnie nie wolno ruszać.', lump: 'Władzo, znam brata pana szwagra. Ten od przyczepki.', szczoch: '(Pokaż kamizelkę) Kontrola wewnętrzna. Proszę panów o dokumenty.' } as Record<string, string>)[me];
    const ok = ({ zul: 'Zabytek. Wróbel, sprawdź w rejestrze. Nie ma? To wpisz. Proszę stać dalej, tylko ładniej.', lump: 'Ten od przyczepki?! On mi jeszcze wisi hak. Dobra, nie widziałem pana, a pan niech mu przypomni.', szczoch: 'O kurwa. Przepraszam. Wróbel, chowaj kanapkę! Wszystko zgodnie z procedurą, panie… panie kamizelka!' } as Record<string, string>)[me];
    if (CIEZKIE.includes(reason)) {
      this.say(PoliceDialogue.greet(reason, r.n), [
        { t: 'Dobra. Jedźmy. Przynajmniej podwieziecie.', ic: 'siren', f: () => this.take(reason) },
        { t: ({ auto: 'To nie ja, ono samo ruszyło. Z górki.', potracenie: 'Sam wbiegł! Ja tylko jechałem po chodniku!', rozboj: 'On mi ten portfel dał. Na pamiątkę.' } as Record<string, string>)[reason], p: 0.12 + s.rep / 500, f: () => { if (Math.random() < 0.12 + s.rep / 500) { this.level = 2; this.say('Wie pan co… nie mam dziś siły na tyle papierów. Mandat i nie chcę pana widzieć do niedzieli.', [{ t: 'Pan jest człowiekiem.', f: () => this.fine(reason) }]); } else this.say('Zapisałem to dosłownie. Sędzia lubi się pośmiać. Zapraszam do radiowozu.', [{ t: 'Zapraszam, zapraszam…', f: () => this.take(reason) }, this.runOpt()]); } },
        this.runOpt()
      ]);
      return;
    }
    const pre = r.fled ? 'To pan nam wtedy uciekł. Mam dobrą pamięć i złe kolana. ' : ''; r.fled = 0;
    this.say(pre + PoliceDialogue.greet(reason, r.n), [
      { t: PoliceDialogue.pick('calmMe'), ic: 'hand', f: () => this.breath() },
      { t: line, p: smooth, f: () => { if (Math.random() < smooth) { G.xp(30); s.st.nas += 12; this.goodbye(ok); } else this.say('Ładne. Zapiszę w pamiętniku. A teraz dmuchamy.', [{ t: 'Dobra, dmucham.', f: () => this.breath() }, this.insultOpt(false)]); } },
      this.insultOpt(false),
      { t: 'Chyba panu wypadło 50 zł, panie sierżancie…', p: 0.12, f: () => this.bribe() },
      this.runOpt(),
      { t: '(Popchnij sierżanta)', ic: 'fist', f: () => { G.close(); this.assault(); } }
    ]);
  }
  private bribe(): void {
    const { G, zl } = this.e, s = this.S; G.ach('lapowka');
    if (s.money < 50) { this.say('Pan mnie próbuje przekupić bez pieniędzy? To jest nowość. To jest teatr.', [{ t: 'Sztuka kosztuje. Dmucham.', f: () => this.breath() }, this.insultOpt(false)]); return; }
    s.money -= 50; UI.pop(-50);
    if (Math.random() < 0.12) { this.goodbye('To nie moje. Ale zaopiekuję się. Proszę iść, zanim sumienie wróci z przerwy.'); return; }
    s.st.nas -= 6; G.rep(-3); this.level = Math.max(1, this.level);
    this.say('Wróbel, notuj: obywatel zwrócił znalezione 50 zł na schronisko. Uczciwy z pana człowiek. I głupi. Tego drugiego nie ma w druku, więc wpiszę coś innego.', [{ t: 'To była pomyłka, przepraszam.', f: () => this.fine('glupi', 'fineIntro') }, this.insultOpt(true)]); void zl;
  }
  /** Alkomat i to, co z niego wynika. Kto współpracuje, zwykle kończy na pouczeniu. */
  private breath(): void {
    const { G, beep } = this.e, s = this.S, p: number = s.pro || 0, v = p.toFixed(2).replace('.', ','), why = this.reason;
    if (p > 2.5) G.ach('alkomat'); if (p < 0.05) G.ach('czysto'); G.adv(4); beep(700, 0.7, 0.05); beep(p > 0.2 ? 420 : 980, 0.3, 0.06, 'triangle', 0.75);
    this.search(() => {
      if (p >= POLICE_CFG.detoxPromile) {
        const o: DlgOption[] = [{ t: 'Jadę. Przynajmniej będzie ciepło.', ic: 'bed', f: () => this.take('prosba') }];
        if (this.e.life.fol) o.push({ t: 'Kolega mnie odprowadzi. Prawda, kolego?', p: 0.6, f: () => { if (Math.random() < 0.6) this.goodbye('Dobrze. Kolega bierze odpowiedzialność i pana pod rękę. Do domu, prosto.'); else this.take('rekord'); } });
        o.push({ t: 'Nigdzie nie jadę, puśćcie mnie, kurwa!', ic: 'mic', f: () => this.escalate('obelga') }, this.runOpt());
        this.say(PoliceDialogue.pick('tooDrunk', v), o); return;
      }
      if (p < 0.2 && ['rutyna', 'pijany', 'pije', 'dziwny'].includes(why)) { G.rep(2); s.st.nas += 8; this.goodbye(PoliceDialogue.pick('outcomeSober')); return; }
      if (['bojka', 'sika', 'kradziez', 'pobicie', 'jazda', 'zniszczenie'].includes(why) || this.level >= 1) { this.say(PoliceDialogue.pick('outcomeFine', v), [{ t: 'Trudno. Niech pan pisze.', f: () => this.fine(why === 'rutyna' ? 'pijany' : why) }, this.insultOpt(this.level > 0), this.runOpt()]); return; }
      this.level = 1; this.goodbye(PoliceDialogue.pick('outcomeWarn', v));
    });
  }
  private search(next: () => void): void {
    const { G } = this.e, s = this.S, k = ['ziolo', 'kometa', 'krasnale', 'torba'].filter(i => G.has(i));
    if (!k.length || Math.random() > 0.55) { next(); return; }
    this.say(`A co to? ${ITEMS[k[0]].n}. „Na własny użytek”? Każdy użytek jest czyjś.`, [
      { t: 'To kolegi.', f: () => this.take('towar') },
      { t: '(Zjedz dowody i uciekaj)', p: 0.4, f: () => { if (Math.random() < 0.4) { k.forEach(x => x !== 'torba' && G.take(x, s.inv[x])); G.close(); this.startChase(); fun.say(this.cops[0].n, 'ON TO ZJADŁ! WRÓBEL, ON TO, KURWA, ZJADŁ!'); } else this.take('towar'); } }
    ]);
  }
  /** Każde kolejne wykroczenie w trakcie interwencji podnosi poziom o jeden. */
  escalate(kind: Reason): void {
    this.level++; this.reason = kind; this.e.G.rep(-1); this.cops.forEach(c => this.e.G.rel(c.n.id, -4));
    if (kind === 'obelga') this.e.G.crowd('hi', 8);
    if (this.level >= POLICE_CFG.arrestLevel) { this.take(kind); return; }
    if (this.level === 1) {
      this.say(PoliceDialogue.warn(kind), [
        { t: PoliceDialogue.pick('calmMe2'), ic: 'hand', f: () => { if (this.S.pro > 0.2) this.breath1(); else this.goodbye(PoliceDialogue.pick('calmDown')); } },
        this.insultOpt(true), { t: PoliceDialogue.pick('noise'), ic: 'mic', f: () => this.escalate('halas') }, this.runOpt()
      ]); return;
    }
    this.fine(kind, 'fineIntro');
  }
  /** Po ostrzeżeniu, ale z przeprosinami: kończy się bez mandatu, jeśli nie ma nic więcej na sumieniu. */
  private breath1(): void { if ((this.S.pro || 0) >= POLICE_CFG.detoxPromile || ['bojka', 'sika', 'awantura'].includes(this.reason)) this.breath(); else this.goodbye(PoliceDialogue.pick('calmDown')); }

  /** Mandat: rozmowa, wypisywanie w świecie gry, druczek na ekranie i decyzja gracza. */
  fine(kind: Reason, intro = 'fineIntro'): void {
    const { G } = this.e, n = this.cops[0].n; this.level = Math.max(2, this.level);
    const go = () => {
      G.close(); this.state = 'contact'; this.e.setModal(1); this.e.setTalk(n); this.writing = 3.4;
      setTimeout(() => this.writing > 0 && fun.say(n, PoliceDialogue.pick('fineWriting'), 2.4), 700);
      this.onWritten = () => this.ticket(kind);
    };
    this.say(PoliceDialogue.pick(intro), [{ t: '(Czekaj, aż wypisze)', ic: 'receipt', f: go }, { t: 'Niech pan od razu weźmie dwa, przyda się na rozpałkę!', ic: 'mic', f: () => { this.level = 3; this.take('obelga'); } }]);
  }
  private ticket(kind: Reason): void {
    const { G, zl } = this.e, r = this.rec, sum = POLICE_CFG.fines[kind], n = this.cops[0].n;
    this.e.setTalk(n); this.e.puff(3400, 0.12, 0.2);
    UI.ticket({ sum, why: REASON_TEXT[kind], nr: 'ŁB ' + String(1000 + r.n * 37 + r.fines * 113).padStart(6, '0'), day: this.S.day + 1, hour: this.e.hour() }, [
      { t: `Przyjmuję mandat (${zl(sum)})`, ic: 'coin', f: () => { this.pay(sum, 'Mandat'); r.fines++; G.crowd2('crowdFine'); this.goodbye(PoliceDialogue.pick('fineOk')); } },
      { t: `Odmawiam. Niech sąd zdecyduje (dług ${zl(Math.round(sum * POLICE_CFG.courtFactor))})`, ic: 'scales', f: () => { this.S.debt = (this.S.debt || 0) + Math.round(sum * POLICE_CFG.courtFactor); r.fines++; this.goodbye(PoliceDialogue.pick('fineCourt')); } },
      { t: '(Zjedz mandat)', ic: 'glod', f: () => { this.S.st.glod += 2; this.S.st.nas += 6; this.level = 3; this.say(PoliceDialogue.pick('fineEat'), [{ t: 'Trochę suchy.', f: () => this.take('obelga') }]); } }
    ]);
  }
  /** Zabiera pieniądze, a brakującą część zapisuje jako dług do odpracowania. */
  pay(v: number, what: string): void {
    const s = this.S, got = Math.min(s.money, v); s.money = Math.round((s.money - got) * 100) / 100; this.rec.paid += got; if (got) UI.pop(-got);
    if (got < v) { s.debt = (s.debt || 0) + Math.round((v - got) * 100) / 100; this.e.G.toast(`${what}: zapłacone ${this.e.zl(got)}, reszta to dług u sołtysa`, 'receipt'); } else this.e.G.toast(`${what} ${this.e.zl(v)} zapłacony`, 'receipt');
    this.e.clamp();
  }
  private goodbye(text: string): void {
    this.say(text, [{ t: polRnd(0, 1) < 0.5 ? 'Dziękuję, panie władzo. Spokojnej służby.' : 'Tak jest. Już mnie nie ma.', f: () => {
      this.e.G.close(); this.state = 'watch'; this.t = POLICE_CFG.watch; this.imm = this.e.T() + 7; this.e.life.open = 0; this.e.P.crime = 0; this.watched = {}; this.rec.cd = this.S.t + 90; this.e.save(1);
    } }]);
  }

  // ---------- pościg i zatrzymanie ----------
  private startChase(): void { this.state = 'chase'; this.t = 0; this.unseen = 0; fun.say(this.cops[0].n, PoliceDialogue.pick('chase')); this.e.G.toast('Uciekaj! Zniknij im z oczu na kilka sekund', 'run'); }
  escaped(): void {
    const { G } = this.e; this.level = 0; this.rec.fled = 1; this.state = 'leave'; this.t = 40; G.ach('ucieczka'); G.xp(40); this.S.st.nas += 16; this.S.polT = this.S.t + 200; this.rec.cd = this.S.t + 60;
    fun.say(this.cops[0].n, PoliceDialogue.pick('lost')); G.log('Policja szukała podejrzanego przez godzinę. Podejrzany pomagał szukać'); G.toast('Zgubiłeś ich. Zapamiętali twarz', 'run');
  }
  take(reason: Reason): void {
    if (this.arrest.active) return;
    const { G } = this.e; G.close(); if (this.e.life.F()) this.e.life.stopFight();
    this.level = 3; this.state = 'arrest'; this.cops.forEach(c => { c.n.foe = 0; c.n.g.guard = 0; c.n.g.down = 0; }); this.e.life.open = 0; this.rec.arrests++;
    if (['napasc', 'ucieczka', 'towar', 'bojka', 'pobicie', 'rozboj', 'auto', 'jazda', 'potracenie', 'zniszczenie'].includes(reason)) this.S.debt = (this.S.debt || 0) + POLICE_CFG.fines[reason];
    this.arrest.start(reason);
  }
  camera(dt: number, cam: any): boolean { if (this.arrest.active) { this.arrest.camera(dt, cam); return true; } return this.detox.camera(dt, cam); }
  status(): string {
    const s = this.S, l = ['', 'ostrzeżenie', 'mandat', 'zatrzymanie'][this.level];
    if (WSP.on()) return WSP.status();
    return this.state === 'pobici' ? 'Patrol leży' : this.state === 'poscig' ? 'Pościg! Zgub radiowóz' : this.state === 'chase' ? 'Pościg! Zniknij policji z oczu' : this.state === 'fight' ? 'Bijesz się z policją' : this.state === 'call' ? 'Ktoś dzwoni na policję' : this.state === 'dispatch' && this.reason !== 'rutyna' ? 'Radiowóz w drodze' : this.state === 'arrive' ? 'Nadjeżdża radiowóz' : this.state === 'approach' ? 'Policja idzie do ciebie' : this.state === 'watch' ? 'Policja cię obserwuje' + (l ? ': ' + l : '') : this.state === 'patrol' ? 'Policja w okolicy' : s.debt > 0 ? 'Mandaty: ' + this.e.zl(s.debt) : '';
  }
}

/** Jedyny punkt styku z resztą gry. */
let POL: PoliceSystem | null = null;
function policeInit(e: Engine): PoliceSystem { POL = new PoliceSystem(e); return POL; }
