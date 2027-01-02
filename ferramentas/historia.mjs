// Mede em que dia um jogador chega a cada capítulo. O robô compra, conserta, vende e trabalha (economia.mjs); corridas e missões entram com um ritmo fixo.
// Uso: node ferramentas/historia.mjs [partidas]
import * as R from '../rolo/regras.js'; import * as H from '../rolo/historia.js'; import * as M from '../rolo/missoes.js'; import { Rng } from '../motor/index.js'; import { umDia } from './economia.mjs';
const N = +process.argv[2] || 60, meio = (l, q = .5) => { l.sort((a, b) => a - b); return l[Math.floor(l.length * q)]; };
for (const [nome, imp, x] of [['SEM IMPOSTO, jogador bom', false, 1], ['SEM IMPOSTO, jogador devagar', false, .45], ['COM IMPOSTO, jogador bom', true, 1], ['COM IMPOSTO, jogador devagar', true, .45]]) {
  const dias = H.CAPITULOS.map(() => []), sobra = H.CAPITULOS.map(() => []); let preso = 0;
  for (let s = 1; s <= N; s++) {
    const r = new Rng(s), g = R.novoJogo(new Rng(s * 7)); g.imposto = imp; R.jogador(g); H.comecaHistoria(g); let cap = 0;
    for (let d = 1; d <= 160 && !g.hist.fim; d++) {
      // jogador devagar: só negocia em parte dos dias; nos outros faz um trabalho e dorme
      if (r.chance(x)) umDia(g, r, { trab: 0, reserva: H.capitulo(g).final.tipo === 'paga' ? H.parcela(g) * .6 : 800 }); g.dinheiro += Math.round(300 * r.range(.7, 1.2)); g.servicos++; g.metas.compra ||= g.carros.length > 0 || g.vendas > 0; g.metas.lucro ||= g.lucro > 0; if (r.chance(.5)) g.placas++; if (r.chance(.25)) g.escapou++; if (r.chance(.4 + .3 * x)) { g.provas++; if (r.chance(.25)) g.vitorias.touge = 1; if (g.hist.cap > 5 && r.chance(.25)) { g.vitorias.circuito = 2; g.copas.lenta = 1; } }
      const vo = g.carros.find(c => c.avo); for (const k of vo ? [...vo.defeitos] : []) { const v = R.conserto(vo, k); if (g.dinheiro > v + 500) { g.dinheiro -= v; vo.defeitos = vo.defeitos.filter(q => q !== k); vo.sucata = null; } }
      // missões: um passo a cada dia e meio, sempre pela saída honesta
      const ce = H.cena(g); if (ce?.escolha) { const o = ce.escolha.saidas[0]; if (!o.custa || g.dinheiro > o.custa * 3) H.decide(g, ce, 0); } const l = M.livres(g)[0]; if (l) M.aceita(g, l.id); if (r.chance(.65)) { const m = M.ativas(g)[0]; if (m) M.segue(g, m); }
      if (g.hist.cap > 4 && g.dinheiro > 40000 && !g.forte) { g.forte = 1; g.dinheiro -= 20000; } const ok = H.tarefas(g).every(q => q.ok || /potência/.test(q.t) && g.forte), f = H.capitulo(g).final;
      if (ok && (f.tipo !== 'paga' || g.dinheiro >= H.parcela(g) + 2500)) { if (f.tipo === 'paga') g.dinheiro -= H.parcela(g); dias[cap].push(g.dia); sobra[cap].push(H.patrimonio(g)); H.avanca(g, r); cap++; } R.dorme(g, r);
    } if (!g.hist.fim) preso++;
  }
  R.jogador(null); console.log(`${nome} (não terminou em 160 dias: ${preso} de ${N})`); H.CAPITULOS.forEach((c, i) => dias[i].length && console.log(`  cap. ${i + 1} ${c.nome.padEnd(22)} dia ${String(meio(dias[i])).padStart(3)} (${meio(dias[i], .2)} a ${meio(dias[i], .8)})  com ${R.reais(meio(sobra[i]))}`));
}
