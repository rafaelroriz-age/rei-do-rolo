// Robôs que jogam os jogos em falso 3D do começo ao fim.
import { novo } from './ver.mjs';
import rolima from '../jogos/rolima.js';
import casarao from '../jogos/casarao.js';
const comeca = jogo => { const E = novo(jogo), I = E.input; for (let i = 0; i < 5; i++) E.tick(); I.press('a', true); E.tick(); I.press('a', false); for (let i = 0; i < 40; i++) E.tick(); return E; };
export function correRolima(foto) {
  const E = comeca(rolima), g = E.scene, p = g.p, I = E.input;
  for (let t = 0; t < 12000; t++) {
    const o = g.coisas.find(o => !o.dead && !o.usado && o.z > p.z && o.z < p.z + 1500 && Math.abs(o.x - p.x) < .5), alvo = 0; I.press('left', p.x > alvo + .08); I.press('right', p.x < alvo - .08); I.press('a', !!o && (o.tag === 'buraco' || o.tag === 'galinha') && !p.alt && t % 2 === 0);
    E.tick(); foto?.(E, t); if (g.acabou) return { ok: true, lugar: g.lugar, tempo: g.tempo / 60, E };
  }
  return { ok: false, z: p.z };
}
export function saiDoCasarao(foto) {
  const E = comeca(casarao), g = E.scene, p = g.p, I = E.input, m = g.map;
  const rota = (a, b) => { const q = [a], v = new Map([[a + '', null]]); for (const c of q) { if (c[0] === b[0] && c[1] === b[1]) { let r = c; while (v.get(r + '') && v.get(v.get(r + '') + '')) r = v.get(r + ''); return r; } for (const [d, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const z = [c[0] + d, c[1] + e], t = m.at(...z); if ((!t.solid || t.door || t.exit) && !v.has(z + '')) { v.set(z + '', c); q.push(z); } } } };
  for (let t = 0; t < 20000; t++) {
    const v = g.world.items.find(o => o.tag === 'vela' && !o.on), alvo = v ? [v.x >> 4, v.y >> 4] : [0, 8], r = rota([p.x + 3 >> 4, p.y + 3 >> 4], alvo); if (!r) return { ok: false, onde: 'sem rota' };
    const b = g.world.items.find(o => o.tag === 'bicho' && Math.hypot(o.x - p.x, o.y - p.y) < 60 && g.ray.sees(o, p)), to = b ? [b.x + 3, b.y + 3] : [r[0] * 16 + 8, r[1] * 16 + 8];
    let d = Math.atan2(to[1] - p.y - 3, to[0] - p.x - 3) - p.a; d = Math.atan2(Math.sin(d), Math.cos(d)); I.press('left', d < -.08); I.press('right', d > .08); I.press('up', Math.abs(d) < .3 && !b); I.press('a', !!b && Math.abs(d) < .15 && t % 3 === 0);
    p.hp = Math.max(p.hp, 2); E.tick(); foto?.(E, t); if (g.saiu) return { ok: g.acesas === 3, t: t / 60, E };
  }
  return { ok: false, x: p.x / 16, y: p.y / 16, acesas: g.acesas };
}
