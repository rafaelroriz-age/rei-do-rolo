// O rolo entre dois jogadores: o que pode ir, o que chega e como a garagem muda. Só contas; a tela fica em role.js.
// Carro que vem de fora é refeito só com o que o jogo conhece.
import { MODELOS, CORES, DEFEITOS, PARTES, PECAS, SUCATAS, contasDe, registra, valor } from './regras.js';
import { OPCOES, ACERTOS } from './swap.js';
export const CABEM = 3, TETO = 1e7;
const num = (v, a, b, p = 0) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : p, lista = (l, tem, n = 20) => Array.isArray(l) ? [...new Set(l.filter(q => typeof q === 'string' && tem(q)))].slice(0, n) : [];
/** Refaz um carro recebido. Devolve null se não for um carro. */
export function limpaCarro(c) {
  if (!c || typeof c !== 'object' || !Object.hasOwn(MODELOS, c.m)) return null; const d = c.doc || {}, km = num(c.km, 0, 2e6), o = { id: num(c.id, 0, 1e9), m: c.m, km, defeitos: lista(c.defeitos, q => Object.hasOwn(DEFEITOS, q)), sabe: lista(c.sabe, q => q === 'doc' || Object.hasOwn(DEFEITOS, q)), doc: { multas: num(d.multas, 0, 1e6), leilao: !!d.leilao, roubado: !!d.roubado }, sucata: typeof c.sucata === 'string' && Object.hasOwn(SUCATAS, c.sucata) ? c.sucata : null, pecas: lista(c.pecas, q => Object.hasOwn(PECAS, q)), pago: 0, venda: 0, cor: CORES.includes(c.cor) ? c.cor : null, uso: {} };
  for (const k in PARTES) o.uso[k] = num(c.uso?.[k], 0, 100); for (const k of ['rodar', 'alterado']) if (d[k]) o.doc[k] = true; if (Number.isFinite(c.kmReal) && c.kmReal > km) o.kmReal = num(c.kmReal, km, 3e6); if (c.reliquia) o.reliquia = true; if (c.policia) o.policia = 1;
  for (const k in OPCOES) if (typeof c.swap?.[k] === 'string' && Object.hasOwn(OPCOES[k], c.swap[k])) (o.swap ??= {})[k] = c.swap[k]; for (const k in ACERTOS) if ([-1, 0, 1].includes(c.acerto?.[k])) (o.acerto ??= {})[k] = c.acerto[k]; return o;
}
/** Confere uma oferta: { c: [carros], d: dinheiro }. Devolve a oferta limpa ou null. */
export function limpaOferta(o) { if (!o || !Array.isArray(o.c) || o.c.length > CABEM || !Number.isInteger(o.d) || o.d < 0 || o.d > TETO) return null; const c = o.c.map(limpaCarro); return c.includes(null) || new Set(c.map(q => q.id)).size !== c.length ? null : { c, d: o.d }; }
/** Por que este carro não pode sair da garagem, ou null. */
export function preso(g, c) { return c.avo ? 'É do vô' : c.preso ? 'Está no pátio' : c.doc.inventario ? 'Está em inventário' : contasDe(g, c).length ? 'Tem conta a pagar' : c.infracao ? 'Tem multa a pagar' : g.copa && (g.copa.carro === c.id || g.copa.carro?.id === c.id) ? 'Está na copa' : null; }
/** O que falta para você poder fechar, ou null. */
export function falta(g, dou, recebo) { const sai = dou.c.map(c => g.carros.find(o => o.id === c.id)); if (sai.some(c => !c || preso(g, c))) return 'Esse carro não pode sair'; if (dou.d > g.dinheiro) return 'Falta dinheiro'; if (g.carros.length - sai.length + recebo.c.length > g.vagas) return 'Não cabe na sua garagem'; if (!dou.c.length && !dou.d && !recebo.c.length && !recebo.d) return 'Ninguém ofereceu nada'; return null; }
/** Aplica a troca no jogo salvo. */
export function aplica(g, dou, recebo) {
  const ids = new Set(dou.c.map(c => c.id)); g.carros = g.carros.filter(c => !ids.has(c.id)); g.propostas = g.propostas.filter(p => !ids.has(p.carro)); g.dinheiro += recebo.d - dou.d;
  for (const q of recebo.c) { const c = limpaCarro(q); c.id = g.prox++; c.pago = Math.round(valor(c, true)); if (c.doc.roubado) c.policia = 1; g.carros.push(c); registra(g, c); }
  if (!g.carros.some(c => c.id === g.usado)) g.usado = g.carros[0]?.id ?? null; if (recebo.c.length) g.metas.compra = true; if (g.dinheiro >= 1e5) g.metas.cem = true;
}
