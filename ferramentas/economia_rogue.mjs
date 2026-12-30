// Mede quantas partidas do modo Nome Sujo um robô ganha, em cada personagem e zica. Uso: node ferramentas/economia_rogue.mjs [partidas]
import * as R from '../rolo/regras.js'; import * as Q from '../rolo/rogue.js'; import * as Ev from '../rolo/eventos.js'; import { CARTAS, PERFIS, SEMANAS } from '../rolo/cartas.js'; import { Rng } from '../motor/index.js'; import { umDia, patrimonio } from './economia.mjs';
const N = +process.argv[2] || 60;
/** bom: chance de ganhar o duelo e quantos trabalhos por dia. */
function parte(s, o, { duelo = .5, trab = 1, esperto = true } = {}) {
  const r = new Rng(s), g = Q.comeca({ ...o, semente: s * 911 }); R.jogador(g); const q = g.rogue; for (let k = 0; k < 40; k++) {
    umDia(g, r, { trab, reserva: 300 }); if (Q.vencendo(g)) { if (Q.podeDuelar(g) && g.carros.length && duelo) { Q.apostaDuelo(g); if (r.chance(duelo)) Q.venceDuelo(g); }
      while (g.dinheiro < Q.cobranca(g) && g.carros.some(c => !c.doc.inventario)) { const c = g.carros.filter(c => !c.doc.inventario).sort((a, b) => a.pago - b.pago)[0]; R.vende(g, c, R.lojista(g, c)); }
      if (Q.paga(g) === null && !Q.usaVida(g)) break; if (q.venceu) break; const l = Q.oferece(g).sort((a, b) => CARTAS[b].r - CARTAS[a].r); Q.pegaCarta(g, esperto ? l[0] : r.pick(l)); Q.pegaSemana(g, r.pick(Q.ofereceSemanas(g))); }
    const ev = Ev.sorteia(g, r); if (ev && !ev.saidas) ev.f(g, r); r.s = Q.sementeDoDia(g); R.dorme(g, r); } const v = { pagas: q.pagas, venceu: q.venceu, dinheiro: patrimonio(g) }; R.jogador(null); return v;
}
const mede = (t, o, b) => { const l = Array.from({ length: N }, (_, i) => parte(i + 1, o, b)), h = Array.from({ length: 10 }, (_, n) => l.filter(x => x.pagas === n).length); console.log(t.padEnd(30), 'vence', String(Math.round(l.filter(x => x.venceu).length / N * 100)).padStart(3) + '%', ' parou em', h.join(' '), ' sobra', R.reais(l.map(x => x.dinheiro).sort((a, b) => a - b)[N >> 1])); };
mede('Zé, robô caprichado', {}); mede('Zé, sem trabalhar nem duelar', {}, { trab: 0, duelo: 0 }); mede('Zé, dois trabalhos por dia', {}, { trab: 2, duelo: .5 }); mede('Zé, cartas ao acaso', {}, { esperto: false, duelo: .4 });
for (const k of Object.keys(PERFIS).slice(1)) mede(PERFIS[k].t, { perfil: k }); for (const z of [2, 4, 6, 8]) mede('Zé, zica ' + z, { zica: z, pacotes: [1, 2] });
