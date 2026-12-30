// O anúncio completo: fotos com pista, descrição que só conta a verdade no final, perfil do vendedor e comentários.
// Tudo sai do número do anúncio, então o mesmo anúncio é sempre igual e jogos salvos antigos também ganham.
import { Rng } from '../motor/index.js';
import * as M from './memes.js';
import * as R from './regras.js';
import * as T from './talentos.js';

const semente = (a, k) => new Rng(a.id * 7919 + (a.carro.id || 0) * 31 + k), tira = (l, n, r) => { const q = [...l], v = []; while (n-- > 0 && q.length) v.push(q.splice(r.int(0, q.length - 1), 1)[0]); return v; };
const CEN = ['portao', 'rua', 'posto', 'grama', 'tarde'], VISTA = { motor: 'tras', cambio: 'banco', vaza: 'lado', chassi: 'tras', pneu: 'roda', freio: 'roda', massa: 'lado', eletrica: 'painel', km: 'painel', marca: 'catalogo', outro: 'lado', placa: 'tras' };
/** Lupas por anúncio. */
export const LUPAS = 3;
/** Em que casa da foto (3 colunas por 2 linhas) a pista pode ser achada. */
export const casas = f => ({ painel: f.p === 'km' ? [4] : [1], banco: [1, 4], roda: [f.c, f.c + 3], catalogo: [3, 4, 5] })[f.v] || ({ motor: [3], vaza: [f.c + 3], massa: [f.c, f.c + 3], placa: [1, 4], chassi: [1, 4], outro: [1, 4] })[f.p] || [];

/** Fotos do anúncio: { v: vista, cen: cenário, l: legenda, p: pista, c: coluna da pista, x: enfeite }. */
export function fotos(a) {
  if (a.fotos) return a.fotos; const r = semente(a, 1), c = a.carro, df = c.defeitos.filter(d => VISTA[d]), cen = r.pick(CEN), uma = (v, mais = {}) => ({ v, cen, l: r.pick(M.LEGENDAS[v]), c: r.int(0, 2), ...mais }), com = (p, mais = {}) => uma(VISTA[p], { p, ...mais });
  let l = [uma('frente', { letra: a.tipo !== 'honesto' && r.chance(.45) ? r.pick(M.NAFOTO) : null })];
  if (a.tipo === 'honesto') { l.push(uma('lado'), uma('tras'), uma('painel'), uma('banco')); for (const d of df.slice(0, 2)) { const f = com(d, { l: r.pick(['Aí tem resenha', 'O defeito é esse', 'Mostrando a resenha']) }), i = l.findIndex(q => q.v === f.v && !q.p && q.v !== 'frente'); if (i > 0) l[i] = f; else l.push(f); } }
  if (a.tipo === 'esperto') { const d = c.kmReal && r.chance(.6) ? 'km' : df.length ? r.pick(df) : null; l.push(uma('lado'), uma('painel')); if (r.chance(.6)) l.push(uma('banco')); if (d) { const f = com(d), i = l.findIndex(q => q.v === f.v); if (i > 0) l[i] = f; else l.push(f); } l.push(uma('lado', { cen: 'noite', l: r.pick(M.LEGENDAS.noite), dedo: r.chance(.5) })); }
  if (a.tipo === 'sinal') { const p = r.chance(.6) ? 'marca' : 'outro'; l = p === 'marca' ? [uma('frente'), com('marca'), uma('banco')] : [uma('frente'), com('outro'), uma('painel')]; }
  if (a.tipo === 'documento') l.push(com('placa'), uma('lado', { cen: 'noite', l: r.pick(M.LEGENDAS.noite) }));
  { const q = l[r.int(1, l.length - 1)]; if (r.chance(.35) && q.v !== 'catalogo') q.data = true; } return a.fotos = l;
}

/** Linhas da descrição, sem quebra. A última é a que ninguém lê. */
export function descricao(a) {
  if (a.desc) return a.desc; const r = semente(a, 2), c = a.carro, nome = R.MODELOS[c.m].nome, df = c.defeitos.filter(d => M.CONFISSAO[d]);
  const k = a.tipo === 'sinal' ? 'sinal' : a.tipo === 'documento' ? (c.doc.roubado ? 'roubado' : 'leilao') : c.kmReal ? 'km' : df.length ? r.pick(df) : c.doc.rodar ? 'rodar' : c.doc.inventario ? 'inventario' : 'limpo', senha = a.tipo === 'honesto' && !a.guia ? r.pick(M.SENHAS) : null; if (senha) a.senha = senha;
  a.fim = k; return a.desc = [r.pick(M.TITULOS).replace('{n}', nome).toUpperCase(), a.texto, 'LEIA O ANÚNCIO ATÉ O FINAL!', ...tira(M.OPCIONAIS, 3, r).map(t => '- ' + t + '.'), r.pick(M.TROCAS) + '.', r.pick(M.AVISOS) + '.', '.', '.', '.', r.pick(M.CONFISSAO[k]) + (senha ? ` Para eu saber que você leu, fale "${senha}".` : '')].map(t => M.fala(t, a.cara));
}
/** Quem chega na última linha descobre o que ela conta. Devolve o que foi anotado, ou null. */
export function leuTudo(g, a) {
  if (a.leu) return null; a.leu = true; g.lidos = (g.lidos || 0) + 1; T.treina(g, 'rua', 3); const k = a.fim, c = a.carro;
  if (R.DEFEITOS[k]) { if (!c.sabe.includes(k)) c.sabe.push(k); return anota(a, R.DEFEITOS[k].nome); } if (k === 'km') return anota(a, 'Painel mexido'); if (k === 'sinal' || k === 'roubado') return anota(a, 'Cheiro de golpe'); if (k === 'leilao') return anota(a, 'Multa ou leilão'); return null;
}
const anota = (a, t) => { a.notas ??= []; if (!a.notas.includes(t)) a.notas.push(t); return t; };
/** Falar a palavra do final do anúncio: desconto e paciência com quem leu. */
export function falaSenha(a, rng) { if (!a.senha || !a.leu || a.usouSenha) return null; a.usouSenha = true; a.pede = Math.max(100, Math.round(a.pede * .97 / 100) * 100); a.minimo = Math.min(a.minimo * .98, a.pede); a.paciencia++; return M.fala(rng.pick(M.SENHA_OK).replace('{v}', R.reais(a.pede)), a.cara); }

/** Usa uma lupa na casa n (0 a 5) da foto i. */
export function lupa(g, a, i, n, rng) {
  a.lupas ??= LUPAS; const f = fotos(a)[i]; if (a.lupas < 1 || f.achou) return null; a.lupas--;
  if (!f.p || !casas(f).includes(n)) return { texto: rng.pick(M.RESENHA.nada) };
  f.achou = true; if (R.DEFEITOS[f.p] && !a.carro.sabe.includes(f.p)) { a.carro.sabe.push(f.p); T.treina(g, 'graxa', 5); } else T.treina(g, 'rua', 6);
  anota(a, R.DEFEITOS[f.p]?.nome || { km: 'Painel mexido', placa: 'Placa coberta' }[f.p] || 'Cheiro de golpe'); return { achou: f.p, texto: rng.pick(M.RESENHA.achou).replace(/[^!?.]$/, '$&:') + ' ' + M.PISTAS[f.p] };
}

/** Perfil do vendedor. Conta nova e nota estranha são pistas, mas golpista também compra conta velha. */
export function perfil(a) {
  const r = semente(a, 3), velha = r.chance(.25), t = a.tipo, n = t === 'honesto' ? r.int(0, 9) : t === 'esperto' ? r.int(14, 60) : velha ? r.int(3, 12) : 0;
  return { bairro: r.pick(M.BAIRROS), tempo: r.pick(M.TEMPOS), desde: t === 'honesto' ? `desde ${r.int(2012, 2021)}` : t === 'esperto' ? `desde ${r.int(2019, 2023)}` : velha ? 'desde 2013, trocou de nome ontem' : r.pick(['desde ontem', 'desde hoje cedo', 'desde semana passada']), vendas: n, nota: n ? (t === 'honesto' ? r.range(4.4, 5) : t === 'esperto' ? r.range(3.1, 4.3) : r.range(4.7, 5)).toFixed(1).replace('.', ',') : null, no_ar: t === 'esperto' ? r.int(5, 14) : t === 'sinal' ? r.int(2, 9) : 1, vistas: r.int(12, 990), salvos: r.int(0, 48) };
}
const GENTE = ['Wellington', 'Dona Cida', 'Juninho', 'Tati', 'Marcão', 'Geovana', 'Edmilson', 'Rayssa', 'Seu Zé', 'Leandro', 'Pri', 'Betão'];
export function comentarios(a) { const r = semente(a, 4), l = tira(M.COMENTARIOS.todos, 2, r); if (r.chance(.75)) l.splice(r.int(0, 2), 0, r.pick(M.COMENTARIOS[a.tipo])); const q = tira(GENTE, l.length, r); return l.map((t, i) => [q[i], t]); }

/** Filtros da lista. */
export const FILTROS = [['Tudo', () => true], ['No bolso', (a, g) => a.pede <= g.dinheiro], ['Achadinho', a => a.pede < R.MODELOS[a.carro.m].preco * .8], ['Salvos', a => a.salvo]];
