/* Zatrzymanie jako wydarzenie w grze: podejście, kajdanki, krótka rozmowa, odprowadzenie do radiowozu, odjazd, ściemnienie. */
type ArrestPhase = 'idle' | 'come' | 'cuff' | 'talk' | 'walk' | 'enter' | 'drive';
class ArrestSystem {
  phase: ArrestPhase = 'idle';
  private t = 0; private yaw = 0; private walker: Npc | null = null; private cuffs: any[] = []; private camA = 0.7; private camP: number[] | null = null; private seat: number[] = [0, 0]; private reason: Reason = 'pijany'; private said = 0;
  constructor(private e: Engine, private sys: PoliceSystem) {}
  get active(): boolean { return this.phase !== 'idle'; }
  private sub(text: string): void { const c = document.getElementById('cin') as HTMLElement; c.textContent = text ? '„' + this.e.G.cz(text) + '”' : ''; }
  private set(p: ArrestPhase): void { this.phase = p; this.t = 0; }

  start(reason: Reason): void {
    if (this.active) return;
    const { G, P, life } = this.e;
    if (life.fol) { fun.say(life.fol, 'Ej, no co wy… Dobra, ja pójdę przodem. To znaczy do domu.'); G.unfollow(); }
    G.close(); this.e.drop();
    this.reason = reason; this.yaw = P.yaw; this.camP = null; this.camA = 0.75; this.said = 0; P.block = false; P.vx = P.vz = P.v = 0;
    this.set('come'); this.e.setModal(1); document.body.classList.add('cin', 'arr'); this.sub('');
    this.e.me().visible = true; this.e.me().pose = 'idle'; this.e.me().guard = 0; this.e.me().block = 0;
    // zapis od razu, żeby odświeżenie strony niczego nie anulowało
    this.sys.detox.book(reason); this.e.save(1);
  }
  private cuffsOn(on: boolean): void {
    const me = this.e.me();
    this.cuffs.forEach(c => c.parent && c.parent.remove(c)); this.cuffs = [];
    if (!on) return;
    for (const k of ['fL', 'fR']) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.037, 0.0075, 8, 20), new THREE.MeshStandardMaterial({ color: 0xc9ced4, metalness: 0.9, roughness: 0.25 }));
      m.rotation.x = Math.PI / 2; m.position.y = -0.245; me.J[k].add(m); this.cuffs.push(m);
    }
  }
  update(dt: number): void {
    if (!this.active) return;
    const { G, P } = this.e, me = this.e.me(), c = this.sys.cops, dl = document.getElementById('dl') as HTMLElement;
    this.t += dt;
    if (dl.hidden) this.e.setModal(1);
    let mv = 0;
    if (this.phase === 'come') {
      const v = c.map(o => o.dist = Math.hypot(o.pos.x - P.x, o.pos.z - P.z)).map((d, i) => d > 2.2 ? c[i].goTo(P.x, P.z, 3, dt, 1.2, 1) : c[i].flank(P.x, P.z, this.yaw, i ? 1 : -1, dt));
      c.forEach((o, i) => o.anim(dt, v[i]));
      if (c.every(o => o.dist < 1.15) || this.t > 5) {
        c.forEach((o, i) => { if (o.dist > 3) { const s = i ? 1 : -1; o.show(true); o.pos.set(P.x + Math.cos(this.yaw) * s * 0.62, 0, P.z - Math.sin(this.yaw) * s * 0.62); } });
        this.set('cuff');
      }
    } else if (this.phase === 'cuff') {
      me.pose = 'cuffed';
      c.forEach((o, i) => { o.n.g.pose = 'hold'; o.anim(dt, o.flank(P.x, P.z, this.yaw, i ? 1 : -1, dt, 0.52, 0.32)); });
      if (this.t > 0.9 && !this.cuffs.length) { this.cuffsOn(true); for (let i = 0; i < 4; i++) this.e.beep(2600 - i * 140, 0.03, 0.09, 'square', i * 0.07); this.e.puff(3000, 0.06, 0.25); }
      if (this.t > 1.9) {
        this.set('talk');
        const key = this.reason === 'napasc' ? 'arrestFight' : this.reason === 'prosba' ? 'arrestAsk' : this.reason === 'ucieczka' ? 'arrestRun' : 'arrest', n = c[0].n, tx = PoliceDialogue.pick(key);
        const go = () => { G.close(); this.set('walk'); this.e.setModal(1); };
        G.voice(n, tx);
        G.dlg(n, tx, [
          { t: this.reason === 'prosba' ? 'Byle było ciepło.' : 'Dobra. Idę sam, nie trzeba ciągnąć.', f: () => { G.rel(n.id, 2); go(); } },
          { t: 'Kajdanki trochę cisną. Ma pan rozmiar XL?', f: () => { this.e.G.S.st.nas += 3; go(); } },
          { t: 'Zadzwońcie do Bożeny, niech schowa moją bułkę!', f: () => { G.rel('bozena', 1); go(); } }
        ]);
      }
    } else if (this.phase === 'talk') {
      c.forEach((o, i) => { o.n.g.pose = i ? 'hold' : 'talk'; o.anim(dt, o.flank(P.x, P.z, this.yaw, i ? 1 : -1, dt, 0.6, 0.1)); });
      if (dl.hidden && this.t > 0.6) this.set('walk');
    } else if (this.phase === 'walk') {
      const d = this.sys.rearDoor(), far = Math.hypot(d[0] - P.x, d[1] - P.z);
      if (!this.walker) { this.walker = { id: 'ja', n: 'Ty', g: me, look: {}, on: true, path: null, v: 1.3, cop: 1 }; G.crowd2('crowdArrest'); }
      const w = this.walker;
      if (far > 0.55) G.goTo(w, d[0], d[1], dt); else w.path = null;
      const x0 = P.x, z0 = P.z; me.position.set(P.x, 0, P.z);
      mv = this.e.step(w, dt, 1.35);
      P.x = me.position.x; P.z = me.position.z;
      if (Math.hypot(P.x - x0, P.z - z0) > 0.002) { const a = Math.atan2(P.x - x0, P.z - z0) - Math.PI; let q = a - this.yaw; q = ((q + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; this.yaw += q * Math.min(1, dt * 5); }
      c.forEach((o, i) => { const v = o.flank(P.x, P.z, this.yaw, i ? 1 : -1, dt, 0.58, 0.18); o.n.g.pose = 'hold'; o.anim(dt, v); });
      if (this.t > 1.2 && this.said === 0) { this.said = 1; const s = PoliceDialogue.pick('escort'); this.sub(s); G.voice(c[0].n, s); }
      if (this.t > 5.2) this.sub('');
      if (far < 0.75) this.set('enter'); else if (this.t > 12) return this.finish();
    } else if (this.phase === 'enter') {
      if (this.t < dt * 1.5) { this.seat = [P.x, P.z]; this.sub(''); this.e.puff(300, 0.18, 0.3); }
      const s = this.sys.seatPoint(), k = Math.max(0, Math.min(1, (this.t - 0.6) / 1)), q = k * k * (3 - 2 * k);
      this.sys.rear = Math.min(1, this.t / 0.5) * (this.t > 1.9 ? Math.max(0, (2.4 - this.t) / 0.5) : 1);
      P.x = this.seat[0] + (s[0] - this.seat[0]) * q; P.z = this.seat[1] + (s[1] - this.seat[1]) * q;
      me.pose = k > 0.3 ? 'sit' : 'cuffed'; if (k >= 1) me.visible = false;
      c.forEach((o, i) => { const d = this.sys.frontDoor(i), v = o.goTo(d[0], d[1], 2.2, dt, 0.7); o.anim(dt, v); if (Math.hypot(o.pos.x - d[0], o.pos.z - d[1]) < 0.95 && this.t > 1.6) o.show(false); });
      if (this.t > 2.4 && this.t - dt <= 2.4) this.e.puff(180, 0.16, 0.55);
      if (this.t > 2.6 && (c.every(o => !o.n.on) || this.t > 6)) { c.forEach(o => o.show(false)); this.set('drive'); this.sys.departWith(); }
    } else if (this.phase === 'drive') {
      if (this.t > 3.4) return this.finish();
    }
    if (me.visible) { me.position.set(P.x, 0, P.z); this.e.turn(me, this.yaw + Math.PI, dt * 8); animate(me, dt, mv, this.e.T()); }
  }
  private hid: Npc[] = [];
  /** Kamera zza ramienia, która krąży wokół sceny i odjeżdża za radiowozem. */
  camera(dt: number, cam: any): void {
    const P = this.e.P, drive = this.phase === 'drive', car = this.sys.car.position;
    const talk = this.phase === 'talk' && innerWidth > innerHeight, R = this.phase === 'walk' || this.phase === 'enter' ? 3.6 : 2.7;
    if (this.phase !== 'enter' && !drive) this.camA += dt * 0.09;
    const a = this.yaw + Math.PI + this.camA;
    let x = P.x + Math.sin(a) * R, z = P.z + Math.cos(a) * R;
    for (let q = 0.5; q <= R; q += 0.25) { const X = P.x + Math.sin(a) * q, Z = P.z + Math.cos(a) * q, c = collide(X, Z, 0.2); if (Math.hypot(c[0] - X, c[1] - Z) > 0.03) { x = P.x + Math.sin(a) * Math.max(1.1, q - 0.3); z = P.z + Math.cos(a) * Math.max(1.1, q - 0.3); break; } }
    if (drive && this.camP) { x = this.camP[0]; z = this.camP[2]; }
    const y = drive ? 1.75 : 1.62, rx = Math.cos(a), rz = -Math.sin(a), s = talk ? 0.95 : 0;
    const T = [x, y, z, drive ? car.x : P.x + rx * s, drive ? 0.7 : 1.12, drive ? car.z : P.z + rz * s];
    if (!this.camP) this.camP = [cam.position.x, 1.66, cam.position.z, P.x, 1.2, P.z];
    const k = this.e.RM ? 1 : Math.min(1, dt * 3.4);
    this.camP = this.camP.map((v, i) => v + (T[i] - v) * k);
    cam.position.set(this.camP[0], this.camP[1], this.camP[2]); cam.lookAt(this.camP[3], this.camP[4], this.camP[5]);
    // przechodzień, który wlazł w kadr, znika na chwilę
    this.hid.forEach(n => n.g.visible = n.on); this.hid = this.e.G.all().filter((n: Npc) => n.g.visible && !n.cop && Math.hypot(n.g.position.x - this.camP![0], n.g.position.z - this.camP![2]) < 2.1); this.hid.forEach(n => n.g.visible = false);
    const f = innerWidth < innerHeight ? 70 : 52; if (Math.abs(cam.fov - f) > 0.1) { cam.fov += (f - cam.fov) * k; cam.updateProjectionMatrix(); }
  }
  private finish(): void {
    this.set('idle'); this.walker = null; this.cuffsOn(false); this.sub('');
    const me = this.e.me(); me.visible = false; me.pose = 'idle';
    this.hid.forEach(n => n.g.visible = n.on); this.hid = []; this.sys.cops.forEach(o => o.show(false));
    this.sys.detox.transport();
  }
  reset(): void { this.phase = 'idle'; this.walker = null; this.cuffsOn(false); document.body.classList.remove('arr'); this.sub(''); }
}
