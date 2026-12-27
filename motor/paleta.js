// Paleta de 32 cores. Nos sprites cada cor é um caractere: 0-9 e a-v ('.' = transparente).
export const GOIABA = [
  '#0b0a1a', '#1d1a3a', '#2f2b63', '#4a4a9c', '#6f83d6', '#a4c4f4', '#e2efff', '#ffffff', //  0-7  noite → branco
  '#3b1230', '#7a1f3d', '#c5324a', '#f0654f', '#f9a35c', '#ffd97a', '#fff3c2', '#4a2a22', //  8-15 vinho → creme, marrom
  '#7d4a30', '#b5784a', '#deb083', '#12343b', '#1d5c4f', '#2f8f57', '#77c55a', '#c8ea82', // 16-23 terra, verdes
  '#17406e', '#1c86b0', '#42c6d8', '#a6f0e6', '#5a2673', '#a13d9e', '#ee79b9', '#8a8798', // 24-31 águas, roxos, cinza
];

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const pack = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0; // ABGR (little-endian)

export class Palette {
  constructor(hexes = GOIABA) {
    this.rgb = hexes.map(rgb); this.extra = new Map();
    this.base = new Uint32Array(256);    // 0-31 fixas · 32-63 degradês · 64-254 folhas importadas · 255 transparente
    this.base.set(this.rgb.map(pack));
    this.now = this.base.slice();
    // Tabela de sombra: shade[nível][cor] → cor da própria paleta. Nível 0 = breu, 4 = luz plena.
    this.shade = [0, 1, 2, 3, 4].map(l => Uint8Array.from({ length: 256 }, (_, c) =>
      c >= hexes.length || l === 4 ? c : l === 0 ? 0 : this.nearest(this.rgb[c].map((v, i) => v * (l / 4) ** 1.2 + [2, 2, 12][i]))));
  }
  nearest([r, g, b], max = 255) {
    let best = 0, d = Infinity;
    this.rgb.forEach(([R, G, B], i) => {
      if (i > max) return;
      const e = 3 * (r - R) ** 2 + 5 * (g - G) ** 2 + 2 * (b - B) ** 2;
      if (e < d) { d = e; best = i; }
    });
    return best;
  }
  /** Reserva um lugar para uma cor de fora (repetida, devolve o mesmo). -1 quando não cabe mais. */
  alloc(r, g, b) {
    const k = r << 16 | g << 8 | b, had = this.extra.get(k); if (had !== undefined) return had;
    if (this.extra.size >= 191) return -1;
    const i = 64 + this.extra.size; this.extra.set(k, i); this.rgb[i] = [r, g, b]; this.base[i] = this.now[i] = pack([r, g, b]);
    return i;
  }
  get room() { return 191 - this.extra.size; }
  /** Refaz as sombras das cores importadas: elas também escurecem com luz e neblina. */
  commit() {
    for (const i of this.extra.values()) for (let l = 1; l < 4; l++) this.shade[l][i] = this.nearest(this.rgb[i].map((v, k) => v * (l / 4) ** 1.2 + [2, 2, 12][k]));
    for (const i of this.extra.values()) this.shade[0][i] = 0;
  }
  /** Esquece as cores importadas (o motor chama ao carregar outro jogo). */
  free() { this.extra.clear(); this.rgb.length = 32; this.shade.forEach(t => { for (let i = 64; i < 255; i++) t[i] = i; }); }
  /** Troca a cor exibida por um índice, sem redesenhar nada. */
  swap(i, j) { this.now[i] = this.base[j]; }
  reset() { this.now.set(this.base); }
  /** Mistura duas cores da paleta (t de 0 a 1) e devolve a cor pronta para a tela. */
  mix(i, j, t) { return pack(this.rgb[i].map((v, k) => Math.round(v + (this.rgb[j][k] - v) * t))); }
}
