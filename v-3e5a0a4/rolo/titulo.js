// O nome do jogo em letra de grafite: inclinada, com pontas de lâmina, branco chapado, contorno preto e filete branco por fora.
// As letras são nossas, em polígonos numa caixa de 100 x 100. f: contorno, o: miolo vazado, w: avanço.
import { Surface } from '../motor/index.js';

/** Estrela de cinco pontas no meio do último O, na mesma caixa de 100 x 100. */
const estrela = r => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .46 : r; return [49 + Math.cos(a) * k, 52 + Math.sin(a) * k]; }).flat();

const L = {
  R: { w: 92, f: [-24, 10, 30, 4, 66, -4, 98, 18, 84, 44, 60, 55, 82, 82, 126, 118, 70, 99, 37, 62, 33, 92, 10, 126, 8, 88, 18, 28, 2, 24], o: [43, 23, 70, 20, 60, 36, 39, 42] },
  E: { w: 92, f: [-16, 10, 66, 2, 98, -8, 84, 28, 43, 31, 40, 42, 88, 36, 64, 60, 37, 62, 35, 74, 74, 70, 112, 56, 86, 99, 24, 101, -6, 116, 10, 66, -2, 54, 13, 46, 16, 30] },
  I: { w: 46, f: [-2, 12, 24, -2, 56, -22, 42, 28, 36, 74, 48, 90, 14, 124, 8, 98, 7, 72, 11, 28] },
  D: { w: 92, f: [-26, 10, 56, -2, 98, 30, 88, 72, 44, 101, -16, 114, 9, 82, 17, 28, 0, 24], o: [44, 26, 66, 40, 56, 68, 36, 78] },
  O: { w: 94, f: [56, -20, 80, 6, 104, 42, 84, 84, 36, 118, 14, 90, -8, 52, 16, 12], o: [54, 22, 66, 44, 44, 80, 32, 54] },
  '*': { w: 98, f: [60, -20, 90, 4, 112, 46, 94, 88, 40, 120, 10, 94, -12, 54, 12, 12] },
  L: { w: 86, f: [0, 10, 34, -26, 46, 4, 36, 68, 76, 62, 122, 38, 94, 97, 26, 100, -8, 118, 9, 78, 15, 32, -14, 30] },
};
const dentro = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > y !== p[j + 1] > y && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r; };

/** pal: paleta da tela. Devolve a imagem pronta (256 x 104). */
export const tituloGrafite = pal => Surface.bake(256, 104, s => {
  const W = s.w, H = s.h, branco = pal.nearest([255, 255, 255]), pecas = [];
  const poe = (p, o, x, y, lx, ly, giro, cor) => {
    const c = Math.cos(giro), n = Math.sin(giro), mx = x + lx / 2, my = y + ly / 2, m = new Uint8Array(W * H), furo = [];
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) { const a = px + .5 - mx, b = py + .5 - my, v = ((b * c - a * n) / ly + .5) * 100, u = ((a * c + b * n) / lx + .5) * 100 - (50 - v) * .22; if (o && dentro(o, u, v)) furo.push([px, py]); else if (dentro(p, u, v)) m[py * W + px] = 1; }
    pecas.push({ m, cor, furo });
  };
  const escreve = (txt, x, y, alt, esp, giros) => [...txt].forEach((l, i) => { if (l === ' ') { x += alt * .58; return; } const q = L[l], larg = alt * esp; const cy = y + (giros[i] > 0 ? 1 : 0); poe(q.f, q.o, x, cy, larg, alt, giros[i], branco); if (l === '*') { poe(estrela(44), null, x, cy, larg, alt, giros[i], 0); poe(estrela(23), null, x, cy, larg, alt, giros[i], branco); }; x += q.w / 100 * larg + alt * .1; });
  escreve('REI DO', 58, 11, 22, 1.16, [-.05, .03, -.03, 0, .04, -.04]);
  escreve('ROL*', 44, 50, 38, 1.14, [-.05, .04, -.04, .03]);
  const pinta = (cor, r, prof) => { for (const { m } of pecas) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x]) for (let k = 0; k <= prof; k++) for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (u * u + v * v <= r * r + 1) s.pset(x + u + k, y + v + k, cor); };
  pinta(branco, 3, 4); pinta(0, 2, 4);      // filete de fora, depois contorno e profundidade
  for (const { furo } of pecas) for (const [x, y] of furo) s.pset(x, y, 0);      // miolo sempre preto
  for (const p of pecas) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (p.m[y * W + x]) for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) s.pset(x + u, y + v, 0); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (p.m[y * W + x]) s.pset(x, y, p.cor); }
});
