export const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const approach = (v, to, d) => v < to ? Math.min(v + d, to) : Math.max(v - d, to);

/** Sorteio com semente: mesma semente, mesma fase. */
export class Rng {
  constructor(seed = Date.now()) { this.s = seed >>> 0; }
  next() { let t = this.s = this.s + 0x6d2b79f5 | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  range(a, b) { return a + this.next() * (b - a); }
  int(a, b) { return Math.floor(this.range(a, b + 1)); }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  chance(p) { return this.next() < p; }
}

/** Lista de entidades: objetos simples com {tag, x, y, w, h, z, update(), draw(tela), dead}. */
export class World {
  constructor() { this.items = []; this.scripts = []; }
  add(e) { e.world = this; this.items.push(e); return e; }
  all(tag) { return this.items.filter(e => !e.dead && e.tag === tag); }
  /** Primeira entidade com a etiqueta `tag` que encosta em `e`. */
  hit(e, tag) { return this.items.find(o => !o.dead && o !== e && o.tag === tag && overlap(e, o)); }
  /** Roteiro com pausas: run(function*(){ …; yield 60; … }) espera 60 quadros. */
  run(gen) { this.scripts.push({ it: gen(), wait: 0 }); }
  update() {
    this.scripts = this.scripts.filter(s => {
      if (s.wait-- > 0) return true;
      const r = s.it.next(); s.wait = (r.value || 1) - 1; return !r.done;
    });
    for (const e of [...this.items]) if (!e.dead) e.update?.();
    this.items = this.items.filter(e => !e.dead);
  }
  draw(s) { for (const e of [...this.items].sort((a, b) => (a.z || 0) - (b.z || 0))) e.draw?.(s); }
}

/** Câmera que segue um alvo dentro dos limites do mapa e treme quando pedem. */
export class Camera {
  constructor(w, h, bounds) { Object.assign(this, { w, h, bounds, x: 0, y: 0, power: 0, sx: 0, sy: 0 }); }
  follow(t, { ease = .12, ahead = 0, snap = false } = {}) {
    let x = t.x + t.w / 2 - this.w / 2 + ahead, y = t.y + t.h / 2 - this.h / 2;
    if (this.bounds) { x = clamp(x, 0, Math.max(0, this.bounds.w - this.w)); y = clamp(y, 0, Math.max(0, this.bounds.h - this.h)); }
    this.x = snap ? x : lerp(this.x, x, ease); this.y = snap ? y : lerp(this.y, y, ease);
    this.sx = (Math.random() * 2 - 1) * this.power; this.sy = (Math.random() * 2 - 1) * this.power;
    this.power = this.power < .3 ? 0 : this.power * .88;
  }
  shake(p = 4) { this.power = Math.max(this.power, p); }
  apply(s) { s.camera(this.x + this.sx, this.y + this.sy); }
}

/** Faíscas, poeira e estilhaços. colors vai da cor inicial à final. */
export class Particles {
  constructor(max = 400) { this.max = max; this.list = []; }
  emit(x, y, { n = 8, colors = [7, 13, 11], speed = 1.5, life = 24, gravity = 0, size = 1, angle = 0, spread = Math.PI * 2 } = {}) {
    for (let i = 0; i < n && this.list.length < this.max; i++) {
      const a = angle + (Math.random() - .5) * spread, v = speed * (.3 + Math.random() * .7), l = life * (.6 + Math.random() * .4);
      this.list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l, L: l, colors, gravity, size });
    }
  }
  update() { this.list = this.list.filter(p => { p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy = p.vy * .97 + p.gravity; return --p.l > 0; }); }
  draw(s) { for (const p of this.list) s.rect(p.x, p.y, p.size, p.size, p.colors[Math.min(p.colors.length - 1, Math.floor((1 - p.l / p.L) * p.colors.length))]); }
}
