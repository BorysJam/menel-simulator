/** Licznik pobytu w izbie. Stan jest zwykłym obiektem, więc zapisuje się razem z grą. */
interface DetentionState {
  left: number; total: number; hours: number; reason: Reason; pro0: number; fee: number;
  nr: number; noise: number; who: string[]; asked: string[]; done?: number;
}
class DetentionTimer {
  rate = 1;
  constructor(public s: DetentionState) {}
  static create(reason: Reason, promile: number, nr: number): DetentionState {
    const c = POLICE_CFG.detention, total = Math.round(polRnd2(c.seconds));
    return { left: total, total, hours: polRnd2(c.worldHours), reason, pro0: promile, fee: Math.min(c.feeMax, c.fee + c.feeRepeat * (nr - 1)), nr, noise: 0, who: [], asked: [] };
  }
  /** Zwraca, ile godzin świata minęło w tym kroku. */
  update(dt: number): number {
    const d = Math.min(this.s.left, dt * this.rate);
    this.s.left -= d;
    return this.s.hours * d / this.s.total;
  }
  penalty(sec: number): number {
    const p = Math.min(sec, POLICE_CFG.detention.noiseMax - this.s.noise);
    if (p <= 0) return 0;
    this.s.noise += p; this.s.left += p;
    return p;
  }
  get finished(): boolean { return this.s.left <= 0.01; }
  get text(): string { const s = Math.ceil(this.s.left); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  get progress(): number { return 1 - this.s.left / Math.max(1, this.s.total + this.s.noise); }
  /** Promile spadają płynnie do wartości końcowej. */
  get promile(): number { const e = POLICE_CFG.detention.promileAfter; return this.s.pro0 <= e ? this.s.pro0 : e + (this.s.pro0 - e) * Math.pow(1 - this.progress, 1.25); }
}
