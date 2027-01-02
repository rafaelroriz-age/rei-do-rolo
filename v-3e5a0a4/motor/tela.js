import { Surface, BAYER } from './superficie.js';
import { Palette } from './paleta.js';
import { VAZIO } from './cel.js';

/** A tela: uma Surface que vira imagem no <canvas>, com os truques de vídeo dos consoles antigos. */
export class Screen extends Surface {
  constructor(canvas, w, h, colors) {
    super(w, h, 0);
    this.palette = new Palette(colors);
    this.canvas = canvas; this.ctx = canvas.getContext('2d');
    this.copper = new Map();             // cor → 1 tom por linha
    this.fade = 0;                       // 0 = normal, 1 = preto
    this.resize(w, h);
  }
  /** Troca o tamanho da tela (por exemplo, ao virar o aparelho). Os degradês precisam ser refeitos pela cena. */
  resize(w, h) {
    this.w = w; this.h = h; this.px = new Uint8Array(w * h); this.canvas.width = w; this.canvas.height = h;
    this.image = this.ctx.createImageData(w, h); this.out = new Uint32Array(this.image.data.buffer);
    this.copper.clear(); this.shift = new Int16Array(h); // deslocamento horizontal por linha
    this.lum = new Float32Array((w >> 1) * (h >> 1));
  }
  /** Volta todos os efeitos de vídeo ao normal (o motor chama ao trocar de cena). */
  resetFx() { this.copper.clear(); this.shift.fill(0); this.palette.reset(); this.camera(); }

  /** Degradê por linha: a cor `index` muda de tom ao descer a tela. stops: [[y, cor], …] */
  gradient(index, stops) {
    const t = new Uint32Array(this.h); let k = 0;
    for (let y = 0; y < this.h; y++) {
      while (k < stops.length - 2 && y >= stops[k + 1][0]) k++;
      const [y0, a] = stops[k], [y1, b] = stops[k + 1];
      t[y] = this.palette.mix(a, b, Math.round(Math.max(0, Math.min(1, (y - y0) / (y1 - y0))) * 12) / 12);
    }
    this.copper.set(index, t);
  }
  /** Reflexo na água: espelha o que está acima da linha y, escurecido e ondulando. */
  reflect(y, time, { level = 3, squash = 1.6, wave = 2 } = {}) {
    const m = this.palette.shade[level], { w, h, px } = this;
    for (let j = y; j < h; j++) {
      const d = j - y, src = Math.max(0, Math.round(y - 1 - d * squash)) * w, k = Math.round(Math.sin(d * .55 - time * .07) * wave * (.3 + d / (h - y)));
      for (let i = 0; i < w; i++) px[j * w + i] = m[px[src + Math.max(0, Math.min(w - 1, i + k))]];
    }
  }
  /** Escuridão com focos de luz: lights = [{x, y, r}], em coordenadas do mundo. */
  light(lights, ambient = 0) {
    const { w, h, px, lum, ox, oy } = this, W = w >> 1, H = h >> 1, sh = this.palette.shade;
    lum.fill(ambient);
    for (const { x, y, r } of lights) {
      const cx = (x - ox) / 2, cy = (y - oy) / 2, q = r / 2, q2 = q * q;
      for (let j = Math.max(0, Math.ceil(cy - q)); j < Math.min(H, cy + q); j++) for (let i = Math.max(0, Math.ceil(cx - q)); i < Math.min(W, cx + q); i++) {
        const d = (i - cx) ** 2 + (j - cy) ** 2; if (d < q2) lum[j * W + i] += 1.5 * (1 - d / q2);
      }
    }
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) {
      const b = BAYER[(y & 3) * 4 + (x & 3)], v = lum[(y >> 1) * W + (x >> 1)] * 4, l = v + b - .5, c = px[k];
      if (l < 4) px[k] = c > 31 && c < 64 ? (v / 4 < b ? 0 : c) : sh[l < 0 ? 0 : l | 0][c]; // degradês escurecem só no pontilhado
    }
  }
  present() {
    const { w, h, px, out, copper, shift } = this, pal = this.palette.now.slice();
    const f = 1 - Math.round(this.fade * 6) / 6;
    const dim = c => f === 1 ? c : (255 << 24 | (c >> 16 & 255) * f << 16 | (c >> 8 & 255) * f << 8 | (c & 255) * f) >>> 0;
    if (f !== 1) for (let i = 0; i < pal.length; i++) pal[i] = dim(pal[i]);
    if (this.mundo) { pal[VAZIO] = 0; this.mundo.fecha(); } // o mundo 3D aparece por trás desta cor
    for (let y = 0; y < h; y++) {
      for (const [i, t] of copper) pal[i] = dim(t[y]);
      const s = shift[y], r = y * w;
      if (s) for (let x = 0; x < w; x++) out[r + x] = pal[px[r + Math.max(0, Math.min(w - 1, x + s))]];
      else for (let x = 0; x < w; x++) out[r + x] = pal[px[r + x]];
    }
    this.ctx.putImageData(this.image, 0, 0);
  }
}
