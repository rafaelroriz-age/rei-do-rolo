import { Surface } from './superficie.js';

const EMPTY = {}, WALL = { solid: true }, E = .001;

/**
 * Mapa de tiles feito de texto. legend: { '#': {solid, oneway, img, draw, …}, … }
 * img pode ser uma Surface ou uma função (tx, ty, mapa) → Surface, para escolher bordas.
 */
export class TileMap {
  constructor({ rows, legend, size = 16, walls = true }) {
    this.w = Math.max(...rows.map(r => r.length)); this.h = rows.length; this.size = size; this.legend = legend; this.walls = walls;
    this.cells = rows.map(r => [...r.padEnd(this.w, '.')]);
    this.pixels = { w: this.w * size, h: this.h * size };
  }
  char(tx, ty) { return this.cells[ty]?.[tx] ?? '.'; }
  at(tx, ty) { return tx < 0 || tx >= this.w ? (this.walls ? WALL : EMPTY) : this.legend[this.char(tx, ty)] || EMPTY; }
  atPixel(x, y) { return this.at(Math.floor(x / this.size), Math.floor(y / this.size)); }
  set(tx, ty, ch) { if (this.cells[ty]?.[tx] !== undefined) this.cells[ty][tx] = ch; }
  /** Acha marcadores (jogador, inimigos…), troca por vazio e devolve a posição em pixels. */
  take(ch, leave = '.') {
    const out = [];
    this.cells.forEach((r, ty) => r.forEach((c, tx) => { if (c === ch) { r[tx] = leave; out.push({ x: tx * this.size, y: ty * this.size, tx, ty }); } }));
    return out;
  }
  draw(s) {
    const S = this.size, x0 = Math.floor(s.ox / S), y0 = Math.floor(s.oy / S);
    for (let ty = Math.max(0, y0); ty <= Math.min(this.h - 1, y0 + s.h / S + 1); ty++) for (let tx = Math.max(0, x0); tx <= Math.min(this.w - 1, x0 + s.w / S + 1); tx++) {
      const t = this.legend[this.cells[ty][tx]]; if (!t?.img) continue;
      const img = typeof t.img === 'function' ? t.img(tx, ty, this) : t.img;
      if (img) s.sprite(img, tx * S, ty * S);
    }
  }
  /** O mapa inteiro numa imagem só, para usar em s.floor(). */
  bake() { const s = new Surface(this.pixels.w, this.pixels.h, 0); this.draw(s); return s; }
  /** Move um corpo {x,y,w,h,vx,vy} parando nas paredes. Preenche b.ground, b.ceil e b.wall (-1, 0, 1). */
  move(b) {
    const S = this.size, fl = Math.floor, hit = (x0, x1, y0, y1) => {
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (this.at(tx, ty).solid) return true;
    };
    b.wall = 0; b.ground = false; b.ceil = false;
    let n = Math.max(1, Math.ceil(Math.max(Math.abs(b.vx), Math.abs(b.vy)) / (S - 1))); // corpos rápidos andam em fatias
    const dx = b.vx / n, dy = b.vy / n;
    while (n--) {
      if (dx && !b.wall) {
        b.x += dx; const y0 = fl(b.y / S), y1 = fl((b.y + b.h - E) / S), tx = fl((dx > 0 ? b.x + b.w - E : b.x) / S);
        if (hit(tx, tx, y0, y1)) { b.x = dx > 0 ? tx * S - b.w : (tx + 1) * S; b.wall = Math.sign(dx); }
      }
      if (dy && !b.ground && !b.ceil) {
        const feet = b.y + b.h; b.y += dy;
        const x0 = fl(b.x / S), x1 = fl((b.x + b.w - E) / S), ty = fl((dy > 0 ? b.y + b.h - E : b.y) / S);
        let stop = hit(x0, x1, ty, ty);
        if (!stop && dy > 0 && !b.drop && feet <= ty * S + E) for (let tx = x0; tx <= x1; tx++) if (this.at(tx, ty).oneway) stop = true;
        if (stop) { if (dy > 0) { b.y = ty * S - b.h; b.ground = true; } else { b.y = (ty + 1) * S; b.ceil = true; } }
      }
    }
    if (b.wall) b.vx = 0; if (b.ground || b.ceil) b.vy = 0;
  }
}
