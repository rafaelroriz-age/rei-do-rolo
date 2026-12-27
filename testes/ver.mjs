// Roda um jogo sem navegador e grava quadros como PPM, para conferência visual.
import { writeFileSync } from 'node:fs';
import { Engine } from '../motor/index.js';
export function mudo() { return { getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }) }; }
export function novo(jogo, onError) { return new Engine({ canvas: mudo(), onError }).load(jogo); }
export function foto(E, nome) {
  E.render(); const d = E.screen.image.data, b = Buffer.alloc(E.w * E.h * 3);
  for (let i = 0; i < E.w * E.h; i++) { b[i * 3] = d[i * 4]; b[i * 3 + 1] = d[i * 4 + 1]; b[i * 3 + 2] = d[i * 4 + 2]; }
  writeFileSync(nome, Buffer.concat([Buffer.from(`P6 ${E.w} ${E.h} 255\n`), b]));
}
