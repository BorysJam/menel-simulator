/* Zachowanie pojedynczego policjanta: wysiadanie, dojście, obserwacja, pościg. Korzysta z istniejącego chodzenia NPC (goTo, step, animate). */
class PoliceOfficerAI {
  sees = false; dist = 99;
  private wait = 0; private goal: number[] | null = null; private exitT = 0;
  door: 'shut' | 'out' | 'in' = 'shut';
  constructor(public n: Npc, public idx: number, private e: Engine) {}
  get pos(): any { return this.n.g.position; }
  private toPlayer(): number { return Math.hypot(this.pos.x - this.e.P.x, this.pos.z - this.e.P.z); }
  show(on: boolean): void {
    this.n.on = on; this.n.g.visible = on;
    const ex: Npc[] = this.e.G.ex, i = ex.indexOf(this.n);
    if (on && i < 0) ex.push(this.n);
    if (!on && i >= 0) ex.splice(i, 1);
  }
  /** Wysiadanie: policjant siedzi w aucie, drzwi się otwierają, wstaje obok. */
  startExit(seat: number[], out: number[], yaw: number): void {
    this.show(true); this.door = 'out'; this.exitT = 0; this.goal = null; this.wait = 2;
    this.pos.set(seat[0], 0, seat[1]); this.n.g.rotation.y = yaw; this.n.g.pose = 'sit'; this.n.path = null;
    this.n.exit = [seat, out, yaw];
    for (let i = 0; i < 12; i++) animate(this.n.g, 0.05, 0, i * 0.05);
  }
  /** Zwraca stopień otwarcia drzwi 0..1. */
  doorTick(dt: number): number {
    if (this.door !== 'out') return 0;
    this.exitT += dt;
    const t = this.exitT, [a, b, yaw] = this.n.exit, k = Math.max(0, Math.min(1, (t - 0.55) / 1.0)), q = k * k * (3 - 2 * k);
    this.pos.set(a[0] + (b[0] - a[0]) * q, 0, a[1] + (b[1] - a[1]) * q);
    this.n.g.pose = k > 0.25 ? 'idle' : 'sit';
    this.e.turn(this.n.g, yaw, dt * 4);
    animate(this.n.g, dt, k > 0.2 && k < 1 ? 0.7 : 0, this.e.T());
    if (t > 2.3) this.door = 'shut';
    return Math.min(1, t / 0.5) * (t > 1.8 ? Math.max(0, (2.3 - t) / 0.5) : 1);
  }
  look(range: number, fight: boolean): void {
    const P = this.e.P, d = this.dist = this.toPlayer();
    let a = Math.atan2(P.x - this.pos.x, P.z - this.pos.z) - this.n.g.rotation.y;
    a = ((a + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI;
    this.sees = !P.in && d < range && (Math.abs(a) < 1.25 || d < 4 || fight) && this.e.life.los(this.pos.x, this.pos.z, P.x, P.z);
    this.n.g.look = d < 9 && Math.abs(a) < 1.3 ? a : null;
  }
  face(x: number, z: number, dt: number): void { this.e.turn(this.n.g, Math.atan2(x - this.pos.x, z - this.pos.z), dt * 6); }
  /** Idzie albo biegnie do punktu. Zwraca prędkość. */
  goTo(x: number, z: number, speed: number, dt: number, stop = 0.5, fight = 0): number {
    const d = Math.hypot(this.pos.x - x, this.pos.z - z);
    if (d < stop) this.n.path = null; else this.e.G.goTo(this.n, x, z, dt);
    return this.e.step(this.n, dt, d < stop ? 0 : speed, fight);
  }
  /** Idzie obok gracza, po jego lewej (−1) albo prawej (1) stronie. */
  flank(px: number, pz: number, yaw: number, side: number, dt: number, gap = 0.62, back = 0.25): number {
    const x = px + Math.cos(yaw) * side * gap + Math.sin(yaw) * back, z = pz - Math.sin(yaw) * side * gap + Math.cos(yaw) * back;
    const dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz), v = Math.min(3.4, d * 3.2), k = d > 0.001 ? Math.min(1, v * dt / d) : 0;
    this.pos.x += dx * k; this.pos.z += dz * k;
    const vis = d > 0.12 ? v : 0;
    if (vis > 0.5) this.e.turn(this.n.g, Math.atan2(dx, dz), dt * 7); else this.e.turn(this.n.g, yaw + Math.PI, dt * 6);
    return vis;
  }
  /** Spokojny patrol po placu. */
  patrol(dt: number): number {
    const p = W.places, i = this.idx;
    this.wait -= dt;
    if (this.wait < 0 && !this.goal) {
      this.wait = polRnd(6, 14);
      const l = [[2, 8 + i], [p.przed[0], p.przed[1] + i], [8, 3 + i], [p.tablica[0] + 1, p.tablica[1] - i], [9.6, 10 + i * 0.8], [12, -6 + i], [-1, -12 + i]];
      this.goal = l[Math.random() * l.length | 0];
    }
    let v = 0;
    if (this.goal) {
      v = this.goTo(this.goal[0], this.goal[1], 1.35, dt, 0.7);
      if (!this.n.path || this.wait < 0) { this.goal = null; this.n.path = null; }
    } else v = this.e.step(this.n, dt, 0);
    if (v < 0.1) this.n.g.pose = i ? 'cross' : 'hips';
    return v;
  }
  anim(dt: number, v: number): void { animate(this.n.g, dt, v, this.e.T()); }
}
