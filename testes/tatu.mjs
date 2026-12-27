// Um robô atrapalhado joga Tatu Bolota até o fim: garante que a fase tem saída.
import { novo } from './ver.mjs';
import { Rng } from '../motor/index.js';
import jogo from '../jogos/tatu.js';
export function jogaTatu(semente, foto) {
  const E = novo(jogo), rng = new Rng(semente), I = E.input; const passo = n => { while (n--) E.tick(); };
  passo(5); I.press('a', true); passo(1); I.press('a', false); passo(40);
  const g = E.scene, p = g.p, m = g.map; let mortes = 0, foe = 26, x0 = p.x; I.press('right', true);
  for (let t = 0; t < 30000; t++) {
    if (g.fim) return { ok: true, t, mortes, E };
    const fx = p.x + p.w, tx = d => Math.floor((fx + d) / 16), pe = Math.floor((p.y + p.h + 2) / 16), chao = m.at(tx(4), pe);
    const parede = m.at(tx(12), Math.floor((p.y + 8) / 16)), perto = g.world.items.some(e => (e.tag === 'bicho' || e.tag === 'dor') && e.x > p.x && e.x - fx < foe && Math.abs(e.y - p.y) < 22);
    I.touch.delete('b'); if (parede.rock) I.press('b', true);
    if (p.ground && ((!chao.solid && !chao.oneway) || (parede.solid && !parede.rock) || perto)) I.press('a', true); else if (p.vy > 0) I.press('a', false);
    E.tick(); p.hp = 3; if (p.x < x0 - 40) { mortes++; foe = rng.range(8, 60); } x0 = p.x; foto?.(E, t);
  }
  return { ok: false, x: p.x / 16, mortes };
}
