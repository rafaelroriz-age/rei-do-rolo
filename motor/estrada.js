import { BAYER } from './superficie.js';

/**
 * Estrada em falso 3D, feita de faixas: curvas, subidas e objetos na beira, como nos fliperamas de corrida.
 * z anda para a frente em unidades do mundo; x vai de -1 (borda esquerda) a 1 (borda direita).
 */
export class Road {
  constructor({ width = 2000, seg = 200, view = 130, camHeight = 1000, depth = .84, horizon = .46, lanes = 3, focal = 0, colors = {}, fog = null } = {}) {
    Object.assign(this, { width, seg, view, camHeight, depth, horizon, lanes, focal, fog, segs: [] });
    this.colors = { grass: [22, 21], road: [31, 31], edge: [7, 10], line: 7, ...colors };
  }
  get length() { return this.segs.length * this.seg; }
  /** Acrescenta n faixas. curve: negativo vira à esquerda. hill: quanto sobe (ou desce) até o fim do trecho. */
  add(n, { curve = 0, hill = 0, colors } = {}) {
    const y0 = this.segs.at(-1)?.y1 ?? 0, r = Math.max(1, n / 4);
    for (let i = 0; i < n; i++) {
      const e = t => y0 + hill * (.5 - Math.cos(Math.PI * t) / 2), k = Math.min(1, i / r, (n - i) / r);
      this.segs.push({ i: this.segs.length, y0: e(i / n), y1: e((i + 1) / n), curve: curve * (.5 - Math.cos(Math.PI * k) / 2), props: [], colors });
    }
    return this;
  }
  /** Coloca um objeto fixo na faixa i. size: largura no mundo. */
  prop(i, img, x, size, extra) { const s = this.segs[i]; if (s) s.props.push({ img, x, size, ...extra }); }
  at(z) { return this.segs[Math.max(0, Math.min(this.segs.length - 1, Math.floor(z / this.seg)))]; }
  height(z) { const s = this.at(z), t = z / this.seg - s.i; return s.y0 + (s.y1 - s.y0) * Math.max(0, Math.min(1, t)); }
  /**
   * cam = {x, z}: posição lateral e distância. things: objetos móveis [{img, x, z, size, lift, flipX, map, label, labelColor}].
   * z da câmera fica atrás do jogador por `road.back`.
   */
  /** Esta pista vai ser desenhada em 3D? */
  em3d(s) { return !!(this.tema && s.mundo?.ligado && s.mundo.cel.vivo); }
  get back() { return this.camHeight * this.depth; }
  draw(s, cam, things = []) {
    if (this.em3d(s) && s.mundo.estrada(this, s, cam, things)) return; // com tema e WebGL, a pista sai em 3D de verdade
    const { seg, view, width, colors: base, fog } = this, W = s.w, H = s.h, first = Math.max(0, Math.floor(cam.z / seg)), pct = cam.z / seg - first;
    const camY = this.height(cam.z + this.back) + this.camHeight, hz = H * this.horizon, foco = this.depth * (this.focal || W) / 2;
    const proj = (wy, z, off) => { const k = foco / Math.max(z, 1); return { x: W / 2 + (off - cam.x * width) * k, y: hz + (camY - wy) * k, w: width * k, k }; };
    let dx = -(this.segs[first]?.curve || 0) * pct, off = 0, maxY = H; const feitos = [];
    for (let n = 0; n < view; n++) {
      const g = this.segs[first + n]; if (!g) break; const z0 = g.i * seg - cam.z, z1 = z0 + seg;
      const a = proj(g.y0, Math.max(z0, 40), off), o1 = off + dx + g.curve, b = proj(g.y1, z1, o1); dx += g.curve;
      const f = fog ? Math.max(0, (n / view - .45) / .55) : 0;
      feitos.push({ g, off, o1, clip: maxY, f }); off = o1;
      if (b.y >= a.y || b.y >= maxY || z1 < 40) continue;
      const c = { ...base, ...g.colors }, par = Math.floor(g.i / 3) % 2, y0 = Math.max(0, Math.ceil(b.y)), y1 = Math.min(maxY, Math.ceil(a.y));
      for (let y = y0; y < y1; y++) {
        const t = (y - b.y) / (a.y - b.y), x = b.x + (a.x - b.x) * t, w = b.w + (a.w - b.w) * t, e = w * .13, R = (l, r, col) => { l = Math.max(0, Math.round(l)); r = Math.min(W, Math.round(r)); if (r > l) s.px.fill(col, y * W + l, y * W + r); };
        R(0, W, c.grass[par]); R(x - w - e, x + w + e, c.edge[par]); R(x - w, x + w, c.road[par]);
        if (g.start) for (let q = 0; q < 12; q++) R(x - w + q * w / 6, x - w + (q + 1) * w / 6, (q + g.i) % 2 ? 0 : 7);
        else if (par && c.line !== null) for (let l = 1; l < this.lanes; l++) { const lx = x - w + 2 * w * l / this.lanes; R(lx - w * .018, lx + w * .018 + .5, c.line); }
        if (f) for (let i = 0; i < W; i++) if (BAYER[(y & 3) * 4 + (i & 3)] < f) s.px[y * W + i] = fog;
      }
      maxY = Math.min(maxY, y0);
    }
    const por = new Map(); for (const t of things) { const i = Math.floor(t.z / seg); if (!por.has(i)) por.set(i, []); por.get(i).push(t); }
    for (let n = feitos.length - 1; n >= 0; n--) {
      const { g, off: o, o1, clip, f } = feitos[n], soltos = por.get(g.i) || []; if (!g.props.length && !soltos.length) continue;
      for (const p of [...g.props, ...soltos]) {
        const t = p.z !== undefined ? p.z / seg - g.i : 0, z = (g.i + t) * seg - cam.z; if (z < 60 || p.dead) continue;
        const q = proj(g.y0 + (g.y1 - g.y0) * t, z, o + (o1 - o) * t), w = p.size * q.k, h = w * p.img.h / p.img.w; if (w < 1) continue;
        s.stretch(p.img, q.x + p.x * q.w - w / 2, q.y - h - (p.lift || 0) * q.k, w, h, { flipX: p.flipX, map: p.map, clip, fog: f ? [fog, f] : undefined }); if (p.label && w > 9 && q.y - h - 2 < clip) s.text(p.label, q.x + p.x * q.w, Math.max(42, q.y - h - 10), p.labelColor ?? 7, { align: 'center', outline: 0 });
      }
    }
  }
}
