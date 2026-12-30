/* Części gry napisane wcześniej w JavaScripcie, z których korzysta policja. */
declare const THREE: any;
declare const W: any;
declare const ITEMS: Record<string, any>;
declare const CLS: Record<string, any>;
declare const UI: any;
declare const fun: any;
declare const alive: any;
declare const G3: any;
declare const JAZDA: any;
declare const WSP: any;
declare function human(look: object): any;
declare function animate(g: any, dt: number, speed: number, time: number): void;
declare function car(color: number, kind?: string): any;
declare function sign(text: string | string[], w: number, h: number, bg: string, fg: string, o?: object): any;
declare function offs(p: number[][], d: number): number[][];
declare function mergeGeo(list: any[]): any;
declare function M4(x: number, y: number, z: number, rx?: number, ry?: number, rz?: number, sx?: number, sy?: number, sz?: number): any;
declare function addSeg(ax: number, az: number, bx: number, bz: number, tag?: string): { off?: boolean };
declare function collide(x: number, z: number, r: number): [number, number];

/** Postać w świecie: istniejący system NPC, nie jego kopia. */
interface Npc {
  id: string; n: string; ro?: string; g: any; look: any;
  on: boolean; path: number[][] | null; v: number;
  cop?: number; foe?: number; [k: string]: any;
}
interface DlgOption { t: string; f: () => void; p?: number; ic?: string; art?: string; s?: string }

/** Dostęp do silnika gry, podawany przy starcie. */
interface Engine {
  G: any; P: any; K: any; life: any;
  scene: any; cam: any; snd: any; RM: boolean;
  beep(f: number, d: number, v: number, type?: string, at?: number, to?: number): void;
  puff(f: number, d: number, v: number, q?: number): void;
  hour(): number; zl(v: number): string; clamp(): void; newday(): void;
  tick(h: number, skip?: number, o?: object): void;
  save(quiet?: number): void;
  step(n: Npc, dt: number, speed: number, fight?: number): number;
  turn(g: any, angle: number, k: number): void;
  modal(): number; setModal(v: number): void; setTalk(n: Npc | null): void;
  me(): any; T(): number; env(): void; held(): any; drop(): void; input(): number;
}

declare const AUTA: any;
