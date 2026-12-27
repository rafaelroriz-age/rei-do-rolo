// Copas: três etapas, regra para entrar, cinco rivais fixos e tabela de pontos.
import { marcaDe } from './marcas.js';
export const PONTOS_COPA = [10, 7, 5, 4, 3, 2];
export const RIVAIS = ['Juninho do Grau', 'Tonhão Mil', 'Kelly Turbo', 'Seu Dirceu', 'Bia Freio de Mão', 'Marcinho Nave', 'Vandão do Som', 'Duda Drift'];
// pot: força dos rivais. nivel: qual versão da prova é usada. ok(carro, ficha, valor): quem pode entrar.
export const COPAS = {
  lenta: { nome: 'Copa Lenta', d: 'Quem tem pressa que vá a pé.', cor: [20, 21, 1, 7], regra: 'Potência até 3,5', ok: (c, f) => f.pot <= 3.5, etapas: ['arrancada', 'borrachao', 'circuito'], pot: 3, nivel: 0, entrada: 250, premios: [2800, 1100, 500] },
  postinho: { nome: 'Copa Postinho', d: 'Som, fumaça e energético morno.', cor: [9, 10, 8, 7], regra: 'Carro de até R$ 40 mil', ok: (c, f, v) => v <= 40000, etapas: ['som', 'borrachao', 'arrancada'], pot: 4.4, nivel: 0, entrada: 400, premios: [3900, 1500, 700] },
  veia: { nome: 'Copa Lata Véia', d: 'Se cair peça, continua.', cor: [15, 16, 9, 14], regra: 'Só Lata Véia e Rolimã', ok: c => ['lata', 'rolima'].includes(marcaDe(c.m)), etapas: ['circuito', 'touge', 'arrancada'], pot: 4.2, nivel: 0, entrada: 500, premios: [5200, 2000, 900] },
  turbo: { nome: 'Copa Turbo na Fé', d: 'Três puxadas e uma oração.', cor: [28, 29, 1, 7], regra: 'Precisa do Kit turbo', ok: c => c.pecas.includes('p_turbo'), etapas: ['arrancada', 'arrancada', 'arrancada'], pot: 6.4, nivel: 1, entrada: 1500, premios: [11000, 4200, 1800] },
  bracao: { nome: 'Copa Bração', d: 'Motor ajuda. Braço resolve.', cor: [24, 25, 2, 7], regra: 'Traseira, potência até 7,5', ok: (c, f) => f.tracao === 'traseira' && f.pot <= 7.5, etapas: ['touge', 'drift', 'touge'], pot: 6.6, nivel: 1, entrada: 2200, premios: [17000, 6500, 2800] },
  barro: { nome: 'Copa Atolou, Desce', d: 'Tração nas quatro ou empurra.', cor: [12, 13, 15, 0], regra: 'Tração integral', ok: (c, f) => f.tracao === 'integral', etapas: ['touge', 'circuito', 'borrachao'], pot: 7.2, nivel: 1, entrada: 2600, premios: [20000, 7800, 3200] },
  boleto: { nome: 'Copa Boleto Vencido', d: 'Aqui ninguém pergunta o preço.', cor: [1, 28, 0, 13], regra: 'Carro acima de R$ 200 mil', ok: (c, f, v) => v >= 200000, etapas: ['circuito', 'arrancada', 'touge'], pot: 10, nivel: 2, entrada: 9000, premios: [78000, 30000, 12000] },
};
export function comecaCopa(g, id, carro, rng) { const l = [...RIVAIS].sort(() => rng.next() - .5).slice(0, 5); g.copa = { id, carro, etapa: 0, eu: 0, rivais: l.map((n, i) => ({ n, p: 0, f: 1 - i * .16 })), lugares: [] }; return g.copa; }
/** Lança o resultado de uma etapa: você em `lugar` (1 a 6), os outros sorteados conforme a força. */
export function pontua(g, lugar, rng) {
  const c = g.copa, l = Math.max(1, Math.min(6, lugar)); c.eu += PONTOS_COPA[l - 1]; c.lugares.push(l); const resto = [0, 1, 2, 3, 4, 5].filter(i => i !== l - 1);
  [...c.rivais].sort((a, b) => b.f + rng.next() * .8 - a.f - rng.next() * .8).forEach((r, i) => { r.p += PONTOS_COPA[resto[i]]; }); c.etapa++; return c.etapa >= COPAS[c.id].etapas.length;
}
export const tabelaCopa = g => [{ n: 'Você', p: g.copa.eu, eu: true }, ...g.copa.rivais].sort((a, b) => b.p - a.p || (b.eu ? 1 : 0) - (a.eu ? 1 : 0));
/** Fecha a copa: devolve o lugar e o prêmio e guarda o melhor resultado. */
export function fechaCopa(g) { const q = COPAS[g.copa.id], lugar = tabelaCopa(g).findIndex(r => r.eu) + 1, id = g.copa.id; g.copas[id] = Math.min(g.copas[id] || 9, lugar); g.copa = null; return { id, lugar, premio: q.premios[lugar - 1] || 0 }; }
export const copasGanhas = g => Object.values(g.copas || {}).filter(l => l === 1).length;
