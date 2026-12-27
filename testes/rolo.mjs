// Abre o Rei do Rolo sem navegador, com a arte de verdade (lida de um RGBA cru), e toca em qualquer botão pelo nome da zona.
import { readFileSync } from 'node:fs';
import { Engine, Sheet } from '../motor/index.js';
import { mudo } from './ver.mjs';
import { reiDoRolo } from '../rolo/jogo.js';
const json = JSON.parse(readFileSync(new URL('../rolo/carros.json', import.meta.url)));
/** Sem a arte, cada quadro vira um bloco liso do tamanho certo: basta para testar as regras e as telas. */
export function abre(raw, { w: W = 256, h: H = 440, disco = {} } = {}) {
  const { w, h } = json.meta.size, data = raw || new Uint8ClampedArray(w * h * 4).fill(200), E = new Engine({ canvas: mudo(), width: W, height: H }); E.read = (k, d) => disco[k] === undefined ? d : JSON.parse(disco[k]) ?? d; E.save = (k, v) => { disco[k] = JSON.stringify(v); };
  const f = Sheet.from({ width: w, height: h, data }, { json, colors: 191 }, E.screen.palette); let ini; E.enter(ini = reiDoRolo(f)(E)); return { E, d: ini.dep };
}
export const passa = (E, n) => { while (n--) E.tick(); };
export const toca = (E, x, y) => { E.render(); E.input.newTaps.push({ x, y }); E.tick(); passa(E, 34); };

/** Toca no botão que o tutorial faz piscar, até o fim. Devolve quantos toques levou. */
export function segueGuia(E, d, foto) {
  for (let n = 0; n < 200; n++) {
    E.render(); foto?.(E, n); if (d.jogo && !d.jogo.tut) return n; const z = d.ui.apontado || d.ui.zones[0]; if (!z) { passa(E, 10); continue; }
    const p = d.ui.place(z); E.input.newTaps.push({ x: p.x + z.w / 2, y: p.y + z.h / 2 }); E.tick(); passa(E, 34);
  }
  return -1;
}
