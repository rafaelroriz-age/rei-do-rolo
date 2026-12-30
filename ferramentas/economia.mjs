// Mede o ritmo do dinheiro com um robô que joga como gente: pechincha, conserta, trabalha e atende encomenda. Não corre.
// Uso: node ferramentas/economia.mjs [partidas]
import * as R from '../rolo/regras.js'; import * as Ev from '../rolo/eventos.js'; import { Rng } from '../motor/index.js';
export const patrimonio = g => g.dinheiro + g.carros.reduce((t, c) => t + R.valor(c) * .9, 0);
/** Um dia de compra e venda. trab: quantos trabalhos por dia. Devolve os lucros das vendas. */
export function umDia(g, r, { trab = 1, paga = 370, reserva = 800 } = {}) {
  const lucros = [], vende = (c, v) => { lucros.push([c.pago, v - c.custo - c.pago]); R.vende(g, c, v); };
  const olha = c => { for (const d of c.defeitos) if (r.chance(.75) && !c.sabe.includes(d)) c.sabe.push(d); };
  for (const p of [...g.propostas]) { const c = g.carros.find(o => o.id === p.carro); if (!c || p.tipo === 'falso' || p.tipo === 'curioso') continue; if (p.valor > (c.pago + c.custo) * (g.dia - c.dia > 4 ? .93 : 1.03)) vende(c, p.valor); }
  for (const p of [...(g.pedidos || [])]) { const c = g.carros.find(o => R.serve(g, o, p)); if (c) { const v = R.precoPedido(g, c, p); g.pedidos = g.pedidos.filter(o => o !== p); vende(c, v); } }
  for (let i = 0; i < trab; i++) g.dinheiro += Math.round(paga * r.range(.7, 1.2) * R.efeitoTrabalho(g));
  const nota = []; for (const a of g.anuncios) { if (a.tipo === 'sinal' || a.tipo === 'documento' && r.chance(.9)) continue; const c = a.carro; if (c.doc.inventario) continue; const v = r.range(a.minimo, a.pede) * (a.tipo === 'esperto' ? .92 : 1); olha(c); const q = c.defeitos.filter(d => c.sabe.includes(d)), custo = q.reduce((t, d) => t + R.conserto(c, d), 0) + (c.doc.rodar ? R.regulariza(c) : 0) + (c.doc.multas || 0), limpo = R.valor({ ...c, defeitos: c.defeitos.filter(d => !q.includes(d)), doc: { ...c.doc, rodar: false, multas: 0 } }, true); nota.push([limpo - custo - v, a, v, custo]); }
  nota.sort((a, b) => b[0] / (b[2] + b[3]) - a[0] / (a[2] + a[3])); for (const [l, a, v, custo] of nota) { if (g.carros.length >= g.vagas) break; if (l < Math.max(350, v * .06) || v + custo + reserva > g.dinheiro) continue; a.pede = Math.round(v / 100) * 100; if (!R.compra(g, a)) continue; const c = a.carro; c.custo = 0; c.dia = g.dia; }
  for (const c of g.carros) { c.custo ??= 0; c.dia ??= g.dia; for (const d of c.defeitos.filter(d => c.sabe.includes(d))) { const v = R.conserto(c, d); if (g.dinheiro > v) { g.dinheiro -= v; c.custo += v; c.defeitos = c.defeitos.filter(o => o !== d); } } if (c.doc.rodar && g.dinheiro > R.regulariza(c)) { const v = R.regulariza(c); g.dinheiro -= v; c.custo += v; delete c.doc.rodar; } if (c.sucata) continue; c.venda = c.doc.inventario ? 0 : Math.round(R.valor(c, true) * (g.dia - c.dia > 3 ? .98 : 1.05)); }
  if (g.vagas < 5 && !g.rogue && g.dinheiro > g.vagas * 2500 * 6) { g.dinheiro -= g.vagas * 2500; g.vagas++; } for (const k of [...g.contas]) R.pagaConta(g, k); return lucros;
}
if (process.argv[1]?.endsWith('economia.mjs')) for (const imp of [false, true]) {
  const N = +process.argv[2] || 80, marcos = { 5: [], 10: [], 20: [], 30: [], 45: [], 60: [] }, faixas = {}; let quebrou = 0;
  for (let s = 1; s <= N; s++) { const r = new Rng(s), g = R.novoJogo(new Rng(s * 7)); g.imposto = imp; R.jogador(g); for (let d = 1; d <= 60; d++) { for (const [p, l] of umDia(g, r)) { const f = p < 15000 ? 'até 15 mil' : p < 40000 ? '15 a 40 mil' : p < 100000 ? '40 a 100 mil' : 'acima de 100 mil'; (faixas[f] ??= []).push(l / p); } const ev = Ev.sorteia(g, r); if (ev && !ev.saidas) ev.f(g, r); R.dorme(g, r); if (marcos[d]) marcos[d].push(patrimonio(g)); } if (patrimonio(g) < 5000) quebrou++; }
  R.jogador(null); const m = (l, q = .5) => l.sort((a, b) => a - b)[Math.floor(l.length * q)]; console.log(imp ? 'COM IMPOSTO' : 'SEM IMPOSTO', 'quebrou', quebrou); for (const [d, l] of Object.entries(marcos)) console.log(' dia', d.padStart(2), 'pior quarto', R.reais(m(l, .25)), ' meio', R.reais(m(l)), ' melhor quarto', R.reais(m(l, .75))); for (const [f, l] of Object.entries(faixas)) console.log('  margem', f, Math.round(m(l) * 100) + '%', 'em', l.length, 'vendas');
}
