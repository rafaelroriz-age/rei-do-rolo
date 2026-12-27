import { Surface, CLEAR } from './superficie.js';

/** Lê PNG, GIF, WebP ou JPEG (endereço, File ou Blob) e devolve {width, height, data} em RGBA. */
export async function readImage(src) {
  const url = typeof src === 'string' ? src : URL.createObjectURL(src), img = new Image();
  try {
    await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error(typeof src === 'string' ? `Não achei a imagem “${src}”` : 'Não consegui ler essa imagem')); img.src = url; });
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height);
  } finally { if (url !== src) URL.revokeObjectURL(url); }
}

/** Reduz uma lista de [r, g, b, quantos] a no máximo n cores (corte mediano). */
function reduceColors(list, n) {
  const boxes = [list];
  while (boxes.length < n) {
    let bi = -1, bs = 0, ch = 0;
    boxes.forEach((b, i) => { if (b.length > 1) for (let k = 0; k < 3; k++) { let lo = 255, hi = 0; for (const c of b) { if (c[k] < lo) lo = c[k]; if (c[k] > hi) hi = c[k]; } const s = (hi - lo) * Math.log2(b.length + 1); if (s > bs) { bs = s; bi = i; ch = k; } } });
    if (bi < 0) break;
    const b = boxes[bi].sort((p, q) => p[ch] - q[ch]), half = b.reduce((t, c) => t + c[3], 0) / 2; let i = 0, t = 0;
    while (i < b.length - 1 && (t += b[i][3]) < half) i++;
    i = Math.max(1, Math.min(b.length - 1, i)); boxes.splice(bi, 1, b.slice(0, i), b.slice(i));
  }
  return boxes.map(b => { const t = b.reduce((s, c) => s + c[3], 0); return [0, 1, 2].map(k => Math.round(b.reduce((s, c) => s + c[k] * c[3], 0) / t)); });
}

/** '0-3, 7, 5-4' → [0, 1, 2, 3, 7, 5, 4] */
export function parseFrames(text) {
  if (Array.isArray(text)) return text;
  return String(text).split(/[\s,]+/).filter(Boolean).flatMap(p => {
    const m = /^(\d+)(?:-(\d+))?$/.exec(p); if (!m) return []; const a = +m[1], b = m[2] === undefined ? a : +m[2];
    return Array.from({ length: Math.min(512, Math.abs(b - a) + 1) }, (_, i) => a + i * Math.sign(b - a || 1));
  });
}

/**
 * Folha de sprites feita em outro programa. Os quadros são Surfaces comuns: servem em s.sprite, em tiles, na estrada e no raycaster.
 *
 * Opções de recorte (a primeira que existir vale):
 *   json              exportado do Aseprite ou do TexturePacker (quadros, tempos e animações)
 *   w, h              grade, em pixels do arquivo original; margin = borda da folha, spacing = espaço entre quadros
 *   (nenhuma)         automático: acha os desenhos separados por espaço vazio; gap = vão tolerado dentro de um desenho
 * Outras:
 *   key               cor de fundo a remover: '#ff00ff' ou 'corner' (cor do canto); tolerance = folga (0 a 255)
 *   reduce            2 = metade do tamanho, 4 = um quarto… (para arte grande ou pixel art ampliada)
 *   colors            máximo de cores (padrão 96), ou 'goiaba' para usar só as 32 do motor
 *   anims             { andar: '0-3' } ou { andar: { frames: '0-3', fps: 10, loop: true } }
 */
export class Sheet {
  static async load(src, opts = {}, palette) {
    let { json } = opts;
    if (typeof json === 'string' && !json.trim().startsWith('{')) { const r = await fetch(json); if (!r.ok) throw new Error(`Não achei “${json}”`); json = await r.json(); }
    return Sheet.from(await readImage(src), { ...opts, json }, palette);
  }

  static from(image, opts = {}, palette) {
    const s = new Sheet(), k = Math.max(1, opts.reduce | 0 || 1);
    s.image = Sheet.#index(image, opts, palette, s, k);
    const json = typeof opts.json === 'string' ? JSON.parse(opts.json) : opts.json;
    s.frames = []; s.boxes = []; s.rows = []; s.anims = {}; s.names = {};
    if (json) s.#fromJson(json, k); else if (opts.w && opts.h) s.#grid(opts, k); else s.#auto(opts.gap ?? 0, opts.gap ?? 1);
    if (!s.frames.length) throw new Error('Nenhum quadro encontrado na folha: confira o tamanho e a cor de fundo');
    s.w = Math.max(...s.frames.map(f => f.w)); s.h = Math.max(...s.frames.map(f => f.h));
    for (const [n, a] of Object.entries(opts.anims || {})) {
      const o = typeof a === 'object' && !Array.isArray(a) ? a : { frames: a }, frames = parseFrames(o.frames).filter(i => s.frames[i]);
      if (frames.length) s.anims[n] = { fps: 8, loop: true, ...o, frames };
    }
    s.rows.forEach((r, i) => { s.anims['linha' + (i + 1)] ??= { frames: r, fps: 8, loop: true }; });
    return s;
  }

  static #index({ width, height, data }, { key, tolerance = 0, colors = 96 }, pal, out, k) {
    const w = Math.max(1, Math.floor(width / k)), h = Math.max(1, Math.floor(height / k)), img = new Surface(w, h), m = k >> 1, count = new Map(), raw = new Int32Array(w * h).fill(-1);
    let kc = null; if (key === 'corner') kc = data[3] < 128 ? null : [data[0], data[1], data[2]]; else if (key) kc = [1, 3, 5].map(i => parseInt(key.slice(i, i + 2), 16));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = ((y * k + m) * width + x * k + m) * 4, r = data[i], g = data[i + 1], b = data[i + 2];
      if (data[i + 3] < 128 || (kc && Math.max(Math.abs(r - kc[0]), Math.abs(g - kc[1]), Math.abs(b - kc[2])) <= tolerance)) continue;
      const c = r << 16 | g << 8 | b; raw[y * w + x] = c; count.set(c, (count.get(c) || 0) + 1);
    }
    const un = c => [c >> 16, c >> 8 & 255, c & 255], to = new Map(); out.originalColors = count.size;
    if (colors === 'goiaba') for (const c of count.keys()) to.set(c, pal.nearest(un(c), 31));
    else {
      const max = Math.max(1, Math.min(colors, pal.room)), novas = [...count.keys()].filter(c => !pal.extra.has(c));
      if (novas.length > max) { // cores demais: escolhe as que melhor representam a folha
        const idx = reduceColors(novas.map(c => [...un(c), count.get(c)]), max).map(c => [c, pal.alloc(...c)]).filter(e => e[1] >= 0);
        for (const c of novas) { const [r, g, b] = un(c); let bd = 1e9, bi = 0; for (const [[R, G, B], i] of idx) { const d = 3 * (r - R) ** 2 + 5 * (g - G) ** 2 + 2 * (b - B) ** 2; if (d < bd) { bd = d; bi = i; } } to.set(c, idx.length ? bi : pal.nearest([r, g, b])); }
      }
      for (const c of count.keys()) if (!to.has(c)) to.set(c, pal.alloc(...un(c)));
      pal.commit();
    }
    out.colors = new Set(to.values()).size;
    for (let i = 0; i < raw.length; i++) if (raw[i] >= 0) img.px[i] = to.get(raw[i]);
    return img;
  }

  #cut(x, y, w, h, W = w, H = h, dx = 0, dy = 0) {
    const f = new Surface(W, H); f.sprite({ w: this.image.w, h: this.image.h, px: this.image.px }, dx - x, dy - y);
    if (W !== w || H !== h) for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (i < dx || j < dy || i >= dx + w || j >= dy + h) f.px[j * W + i] = CLEAR;
    this.boxes.push({ x, y, w, h }); return this.frames.push(f) - 1;
  }
  #grid({ w, h, margin = 0, spacing = 0 }, k) {
    const q = v => Math.round(v / k), L = (this.image.w + .99) * k, A = (this.image.h + .99) * k; w = Math.max(k, w | 0); h = Math.max(k, h | 0);
    for (let y = margin; y + h <= A; y += h + spacing) {
      const row = [], vazio = [];
      for (let x = margin; x + w <= L; x += w + spacing) { const i = this.#cut(q(x), q(y), q(w), q(h)); row.push(i); vazio.push(this.frames[i].px.every(c => c === CLEAR)); }
      while (vazio.at(-1)) { vazio.pop(); row.pop(); }   // sobra vazia no fim da linha não entra na animação
      if (row.length) this.rows.push(row);
    }
    if (!this.rows.length) this.frames = [];
  }
  #auto(gapY, gapX) {
    const { w, h, px } = this.image, faixas = (n, gap, cheio) => {
      const out = []; let a = -1, fim = -9;
      for (let i = 0; i < n; i++) if (cheio(i)) { if (a < 0 || i - fim - 1 > gap) { if (a >= 0) out.push([a, fim]); a = i; } fim = i; }
      if (a >= 0) out.push([a, fim]); return out;
    };
    const linhas = faixas(h, gapY, y => { for (let x = 0; x < w; x++) if (px[y * w + x] !== CLEAR) return true; return false; });
    const caixas = linhas.map(([y0, y1]) => faixas(w, gapX, x => { for (let y = y0; y <= y1; y++) if (px[y * w + x] !== CLEAR) return true; return false; }).map(([x0, x1]) => ({ x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 })));
    const W = Math.max(1, ...caixas.flat().map(c => c.w)), H = Math.max(1, ...caixas.flat().map(c => c.h));  // todos do mesmo tamanho, com os pés alinhados
    for (const l of caixas) this.rows.push(l.map(c => this.#cut(c.x, c.y, c.w, c.h, W, H, (W - c.w) >> 1, H - c.h)));
  }
  #fromJson(json, k) {
    const list = Array.isArray(json.frames) ? json.frames.map(f => [f.filename || '', f]) : Object.entries(json.frames || {}), q = v => Math.round(v / k), tempos = [], grupos = {};
    for (const [nome, f] of list) {
      const r = f.frame || f, s = f.sourceSize || { w: r.w, h: r.h }, o = f.trimmed ? f.spriteSourceSize : { x: 0, y: 0 }; let i;
      if (f.rotated) { // o TexturePacker guarda alguns quadros deitados
        const t = new Surface(q(r.h), q(r.w)); t.sprite(this.image, -q(r.x), -q(r.y)); const c = new Surface(q(s.w), q(s.h));
        for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) { const v = t.px[y * t.w + x]; if (v !== CLEAR) c.pset(q(o.x) + y, q(o.y) + t.w - 1 - x, v); }
        this.boxes.push({ x: q(r.x), y: q(r.y), w: t.w, h: t.h }); i = this.frames.push(c) - 1;
      } else i = this.#cut(q(r.x), q(r.y), q(r.w), q(r.h), q(s.w), q(s.h), q(o.x), q(o.y));
      if (nome) this.names[nome.replace(/\.png$/i, '')] = i; tempos[i] = f.duration || 125; const g = nome.replace(/\.(png|aseprite|ase|gif|webp)$/i, '').replace(/[\s_\-/.]*\d+$/, ''); if (g) (grupos[g] ??= []).push(i);
    }
    const tags = json.meta?.frameTags || [];
    for (const t of tags) {
      let fr = Array.from({ length: t.to - t.from + 1 }, (_, i) => t.from + i); if (/reverse/.test(t.direction)) fr.reverse(); if (/pingpong/.test(t.direction)) fr = [...fr, ...fr.slice(1, -1).reverse()];
      fr = fr.filter(i => this.frames[i]); if (fr.length) this.anims[t.name] = { frames: fr, fps: 1000 / (fr.reduce((s, i) => s + tempos[i], 0) / fr.length), loop: !(+t.repeat > 0) };
    }
    if (!tags.length) for (const g in grupos) this.anims[g] = { frames: grupos[g], fps: 8, loop: true };
  }
  /** Quadro pelo nome que tem no JSON: folha.get('carro_azul'). */
  get(name) { const f = this.frames[this.names[name]]; if (!f) throw new Error(`A folha não tem o quadro “${name}”`); return f; }
  /** Um tocador de animação: const a = folha.play('andar'); a.update(); s.sprite(a.img, x, y). */
  play(name) { return new Anim(this, name); }
}

export class Anim {
  constructor(sheet, name) { this.sheet = sheet; this.name = null; this.play(name ?? Object.keys(sheet.anims)[0]); }
  /** Troca de animação; pedir a que já está tocando não reinicia. */
  play(name) {
    if (name === this.name) return this; const a = this.sheet.anims[name];
    if (!a) throw new Error(`A folha não tem a animação “${name}”. Existem: ${Object.keys(this.sheet.anims).join(', ')}`);
    this.name = name; this.def = a; this.t = 0; return this;
  }
  update() { this.t += this.def.fps / 60; }
  get step() { const n = this.def.frames.length, i = Math.floor(this.t); return this.def.loop === false ? Math.min(i, n - 1) : i % n; }
  get done() { return this.def.loop === false && this.t >= this.def.frames.length; }
  get img() { return this.sheet.frames[this.def.frames[this.step]]; }
}
