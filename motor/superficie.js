import { GLYPHS, MARKS } from './fonte.js';

export const CLEAR = 255;
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);

/** Imagem de cores indexadas. A tela, os sprites e os tiles são todos Surfaces. */
export class Surface {
  constructor(w, h, fill = CLEAR) {
    this.w = w; this.h = h; this.px = new Uint8Array(w * h).fill(fill);
    this.ox = 0; this.oy = 0; // deslocamento da câmera
  }

  /** Sprite a partir de texto: uma linha por linha, um caractere (0-9a-v) por pixel. */
  static art(text) {
    const rows = text.trim().split('\n').map(r => r.trim());
    const s = new Surface(Math.max(...rows.map(r => r.length)), rows.length);
    rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') s.px[y * s.w + x] = parseInt(c, 32); }));
    return s;
  }
  /** Sprite desenhado por código uma única vez. */
  static bake(w, h, draw) { const s = new Surface(w, h); draw(s); return s; }

  camera(x = 0, y = 0) { this.ox = Math.round(x); this.oy = Math.round(y); return this; }
  clear(c = 0) { this.px.fill(c); return this; }
  pget(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? CLEAR : this.px[y * this.w + x]; }
  pset(x, y, c) {
    x = Math.floor(x) - this.ox; y = Math.floor(y) - this.oy;
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c;
  }
  rect(x, y, w, h, c) {
    x = Math.floor(x) - this.ox; y = Math.floor(y) - this.oy;
    const x0 = Math.max(0, x), x1 = Math.min(this.w, x + Math.round(w)), y1 = Math.min(this.h, y + Math.round(h));
    if (x1 > x0) for (let j = Math.max(0, y); j < y1; j++) this.px.fill(c, j * this.w + x0, j * this.w + x1);
  }
  frame(x, y, w, h, c) {
    this.rect(x, y, w, 1, c); this.rect(x, y + h - 1, w, 1, c);
    this.rect(x, y, 1, h, c); this.rect(x + w - 1, y, 1, h, c);
  }
  /** Retângulo pontilhado: `d` (0 a 1) é a fração de pixels pintados. */
  dither(x, y, w, h, c, d = .5) {
    x = Math.floor(x); y = Math.floor(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (BAYER[(j & 3) * 4 + (i & 3)] < d) this.pset(i, j, c);
  }
  line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) this.pset(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  ellipse(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const k = 1 - ((y - cy) / ry) ** 2; if (k < 0) continue;
      const w = rx * Math.sqrt(k), a = Math.ceil(cx - w), b = Math.floor(cx + w);
      if (b >= a) this.rect(a, y, b - a + 1, 1, c);
    }
  }
  circle(cx, cy, r, c) { this.ellipse(cx, cy, r, r, c); }
  ring(cx, cy, r, c) {
    const n = Math.max(8, Math.ceil(r * 6.3));
    for (let i = 0; i < n; i++) this.pset(Math.round(cx + Math.cos(i / n * 6.2832) * r), Math.round(cy + Math.sin(i / n * 6.2832) * r), c);
  }
  /** Volume iluminado: aplica uma rampa [sombra … luz] sobre uma elipse, com pontilhado. */
  ball(cx, cy, rx, ry, ramp, lx = -.5, ly = -.65) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v; if (q > 1) continue;
      const l = (u * lx + v * ly + Math.sqrt(1 - q) * .57) * .5 + .5, k = l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] - .5) * .7;
      this.pset(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(k)))]);
    }
  }
  poly(pts, c) {
    const ys = pts.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = [], Y = y + .5;
      pts.forEach(([ax, ay], i) => {
        const [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= Y) !== (by <= Y)) xs.push(ax + (Y - ay) / (by - ay) * (bx - ax));
      });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) this.rect(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1, c);
    }
  }
  /** Contorna tudo que não é transparente (a imagem precisa de 1 px de folga). */
  outline(c = 0) {
    const src = this.px.slice(), { w, h } = this, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[y * w + x] !== CLEAR;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) this.px[y * w + x] = c;
    return this;
  }

  /**
   * Desenha um sprite. x,y é o canto superior esquerdo; com angle ou scale, continua sendo o canto da imagem sem giro.
   * opts: flipX, flipY, solid (cor única, para piscar), map (Uint8Array de troca de cores), angle, scale.
   */
  sprite(img, x, y, o = {}) {
    if (o.angle || (o.scale && o.scale !== 1)) return this.#spin(img, x, y, o);
    x = Math.round(x) - this.ox; y = Math.round(y) - this.oy;
    const { w, h, px } = img, { flipX, flipY, solid, map } = o;
    const x0 = Math.max(0, -x), x1 = Math.min(w, this.w - x), y0 = Math.max(0, -y), y1 = Math.min(h, this.h - y);
    for (let j = y0; j < y1; j++) {
      const row = (flipY ? h - 1 - j : j) * w; let d = (y + j) * this.w + x + x0;
      for (let i = x0; i < x1; i++, d++) {
        const c = px[row + (flipX ? w - 1 - i : i)];
        if (c !== CLEAR) this.px[d] = solid !== undefined ? solid : map ? map[c] : c;
      }
    }
  }
  #spin(img, x, y, { angle = 0, scale = 1, flipX, solid, map }) {
    const { w, h, px } = img, cx = Math.round(x + w / 2) - this.ox, cy = Math.round(y + h / 2) - this.oy;
    const co = Math.cos(angle) / scale, si = Math.sin(angle) / scale, r = Math.ceil(Math.hypot(w, h) / 2 * scale) + 1;
    for (let j = Math.max(-r, -cy); j <= r && cy + j < this.h; j++) for (let i = Math.max(-r, -cx); i <= r && cx + i < this.w; i++) {
      let u = Math.floor((i + .5) * co + (j + .5) * si + w / 2); const v = Math.floor(-(i + .5) * si + (j + .5) * co + h / 2);
      if (u < 0 || v < 0 || u >= w || v >= h) continue;
      if (flipX) u = w - 1 - u;
      const c = px[v * w + u];
      if (c !== CLEAR) this.px[(cy + j) * this.w + cx + i] = solid !== undefined ? solid : map ? map[c] : c;
    }
  }

  /** Estica um sprite para w×h pixels. clip: não desenha dessa linha da tela para baixo (some atrás do morro). fog: [cor, 0 a 1]. */
  stretch(img, x, y, w, h, { flipX, solid, map, clip = this.h, fog } = {}) {
    x -= this.ox; y -= this.oy; const x0 = Math.max(0, Math.round(x)), x1 = Math.min(this.w, Math.round(x + w)), y0 = Math.max(0, Math.round(y)), y1 = Math.min(this.h, clip, Math.round(y + h));
    const { px } = img, kx = img.w / w, ky = img.h / h;
    for (let j = y0; j < y1; j++) {
      const row = Math.min(img.h - 1, Math.max(0, (j + .5 - y) * ky | 0)) * img.w;
      for (let i = x0; i < x1; i++) {
        let u = Math.min(img.w - 1, Math.max(0, (i + .5 - x) * kx | 0)); if (flipX) u = img.w - 1 - u;
        const c = px[row + u]; if (c === CLEAR) continue;
        this.px[j * this.w + i] = fog && BAYER[(j & 3) * 4 + (i & 3)] < fog[1] ? fog[0] : solid !== undefined ? solid : map ? map[c] : c;
      }
    }
  }
  /**
   * Chão em perspectiva que gira: `tex` é qualquer Surface (um mapa inteiro, por exemplo) vista por uma câmera
   * cam = {x, y, angle, height, horizon}. outside: cor fora da textura, ou 'repeat'. fog: [cor, distância].
   */
  floor(tex, cam, { outside = 'repeat', fog } = {}) {
    const { x, y, angle = 0, height = 32, horizon = this.h * .4 } = cam, F = this.w * .75, co = Math.cos(angle), si = Math.sin(angle), rep = outside === 'repeat';
    for (let j = Math.max(0, Math.floor(horizon) + 1); j < this.h; j++) {
      const d = height * F / (j - horizon), st = d / F; let u = x + co * d + si * st * this.w / 2, v = y + si * d - co * st * this.w / 2;
      const f = fog ? d / fog[1] - .5 : 0;
      for (let i = 0, k = j * this.w; i < this.w; i++, k++, u -= si * st, v += co * st) {
        if (f > 0 && BAYER[(j & 3) * 4 + (i & 3)] < f * 2) { this.px[k] = fog[0]; continue; }
        let a = Math.floor(u), b = Math.floor(v);
        if (rep) { a = (a % tex.w + tex.w) % tex.w; b = (b % tex.h + tex.h) % tex.h; } else if (a < 0 || b < 0 || a >= tex.w || b >= tex.h) { this.px[k] = outside; continue; }
        const c = tex.px[b * tex.w + a]; if (c !== CLEAR) this.px[k] = c;
      }
    }
  }
  /** Onde um ponto do chão aparece na tela: {x, y, scale, depth}, ou null se está atrás da câmera. */
  onFloor(cam, wx, wy) {
    const { x, y, angle = 0, height = 32, horizon = this.h * .4 } = cam, F = this.w * .75, dx = wx - x, dy = wy - y, depth = dx * Math.cos(angle) + dy * Math.sin(angle);
    if (depth < 4) return null; const scale = F / depth;
    return { x: this.w / 2 + (dy * Math.cos(angle) - dx * Math.sin(angle)) * scale, y: horizon + height * scale, scale, depth };
  }

  /** Texto (sem caixa-baixa, com acentos). opts: scale, align ('left'|'center'|'right'), outline, shadow. */
  text(str, x, y, c = 7, { scale = 1, align = 'left', outline, shadow } = {}) {
    str = String(str);
    if (str.includes('\n')) return str.split('\n').forEach((l, i) => this.text(l, x, y + i * 11 * scale, c, { scale, align, outline, shadow }));
    const s = str.toUpperCase().normalize('NFD'), n = [...s].filter(ch => !MARKS[ch]).length, W = (n * 6 - 1) * scale;
    x = Math.round(align === 'center' ? x - W / 2 : align === 'right' ? x - W : x); y = Math.round(y);
    const put = (dx, dy, col) => {
      let i = -1;
      for (const ch of s) {
        const mark = MARKS[ch], rows = mark || (i++, (GLYPHS[ch] || []).map((b, r) => [r, b]));
        for (const [r, bits] of rows) for (let k = 0; k < 5; k++)
          if (bits >> (4 - k) & 1) this.rect(x + dx + (i * 6 + k) * scale, y + dy + r * scale, scale, scale, col);
      }
    };
    if (shadow !== undefined) { if (outline !== undefined) for (const d of [-1, 0, 1]) put(d, scale + 1, shadow); put(0, scale, shadow); }
    if (outline !== undefined) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) put(a, b, outline);
    put(0, 0, c);
  }
}
