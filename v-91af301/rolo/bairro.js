// A cidade do Rei do Rolo: uma grade de ruas com lugares, prédios e trânsito. Vista do alto, é o menu; de dentro do carro, é o Postinho.
// Mesma medida das pistas 3D: um carro tem cerca de 1,4 de comprimento. x cresce para o leste, z para o norte, ângulo 0 aponta para o norte.
import { Malha } from '../motor/cel.js';
import { hash } from '../jogos/comum.js';

export const N = 8, PASSO = 16, MEIO = N * PASSO / 2, RUA = 2.1, FAIXA = 1.05, LIVRE = PASSO / 2 - RUA, BORDA = MEIO + 7;
/** Coordenada da rua número i (0 a N) e do centro do quarteirão b (0 a N-1). */
export const ruaEm = i => i * PASSO - MEIO, centro = b => ruaEm(b) + PASSO / 2;
const giraA = v => Math.atan2(Math.sin(v), Math.cos(v));
export const difA = (a, b) => giraA(a - b);

/** Cada lugar ocupa um quarteirão, com a frente para o sul. ordem: do que mais se usa para o que menos se usa. */
export const LUGARES = {
  pista: { q: [2, 7], t: 'Autódromo' }, viaduto: { q: [5, 7], t: 'Viaduto' }, marcas: { q: [4, 6], t: 'Concessionária' }, leilao: { q: [2, 5], t: 'Leilão' }, autoescola: { q: [5, 5], t: 'Autoescola' },
  posto: { q: [3, 4], t: 'Postinho' }, oficina: { q: [2, 3], t: 'Oficina' }, feirao: { q: [5, 3], t: 'Rolo Fácil' }, correio: { q: [3, 2], t: 'Encomendas' }, corre: { q: [2, 1], t: 'Central do Corre' }, boteco: { q: [5, 1], t: 'Boteco' },
  garagem: { q: [3, 0], t: 'Garagem' }, casa: { q: [4, 0], t: 'Sua casa' },
};
for (const l of Object.values(LUGARES)) { l.x = centro(l.q[0]); l.z = centro(l.q[1]); l.porta = [l.x, ruaEm(l.q[1]) + FAIXA]; }
/** Pátio aberto ao lado do posto, onde rola o zerinho. */
export const PATIO = { x: centro(4), z: centro(4), r: 4.4 };
export const lugarEm = (bx, bz) => Object.keys(LUGARES).find(k => LUGARES[k].q[0] === bx && LUGARES[k].q[1] === bz);

/* ---------- o que existe em cada quarteirão ---------- */
const CORES = ['#5d8fd0', '#e59a6a', '#c9566e', '#6a7fb8', '#e8d3a0', '#58a79b', '#8f86b8', '#d98f8f', '#7fb0c9', '#cbb58a'], TELHA = ['#b5533f', '#9c4a3c', '#8a5a48', '#b86a45'];
/** Lista tudo uma vez: paredes (colisão), enfeites que se repetem e placas. É a mesma cidade para todo mundo. */
function planta() {
  const caixas = [], enfeites = [], predios = [], placas = [], postes = [], vagas = [];
  const cx = (x, z, w, d) => caixas.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
  for (let bx = 0; bx < N; bx++) for (let bz = 0; bz < N; bz++) {
    const X = centro(bx), Z = centro(bz), h = hash(bx * 13 + bz, 41), k = lugarEm(bx, bz), centroCid = bx > 1 && bx < 6; if (k || bx === 4 && bz === 4) continue;
    if (h < .16) { for (let i = 0; i < 9; i++) enfeites.push([hash(i, bx + bz * 9) > .3 ? 'arvore' : 'moita', X + (hash(i + bx * 7, bz) - .5) * 9, Z + (hash(i + bz * 5, bx + 3) - .5) * 9, .8 + hash(i, bx) * .35, hash(i, 2) * 6]); predios.push({ t: 'praca', x: X, z: Z }); continue; }
    if (h < .46) { for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const x = X - 3.3 + i * 3.3, z = Z + s * 2.7, n = bx * 50 + bz * 7 + i * 3 + s; predios.push({ t: 'casa', x, z, w: 2.5, d: 2.9, h: 1 + hash(n, 1) * .35, c: ['#f0e6d2', '#e8c9a0', '#c9dbe0', '#e6b8a8', '#d5dfb8'][Math.floor(hash(n, 4) * 5)], r: TELHA[Math.floor(hash(n, 6) * 4)] }); cx(x, z, 2.5, 2.9); if (hash(n, 9) > .55) enfeites.push(['moita', x + 1.62, z + s * 1.6, .7, 0]); } continue; }
    // prédios: baixos no miolo, para não esconder as ruas; altos nas beiradas
    const teto = centroCid ? 1.9 : 3.4; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const n = bx * 31 + bz * 17 + sx + sz * 3, w = 3.7 + hash(n, 2) * .9, d = 3.7 + hash(n, 3) * .9, a = teto * (.7 + hash(n, 5) * .9) + (centroCid ? 0 : hash(n, 8) > .7 ? 2.6 : 0), x = X + sx * 2.5, z = Z + sz * 2.5; predios.push({ t: 'predio', x, z, w, d, h: a, c: CORES[Math.floor(hash(n, 7) * CORES.length)], n }); cx(x, z, w, d); }
  }
  for (let i = 0; i <= N; i++) for (let j = 0; j < N; j++) { if ((i + j) % 2) { postes.push([ruaEm(i) + RUA + .25, centro(j) + 4.8, 0]); postes.push([centro(j) + 4.8, ruaEm(i) + RUA + .25, 1]); } }
  const L = LUGARES; // paredes dos lugares, no mesmo desenho das malhas de baixo
  cx(L.posto.x + 1.2, L.posto.z + 3.5, 6.4, 2.6); for (const s of [-1.5, 1.5]) cx(L.posto.x - .6 + s, L.posto.z - .4, .5, 1.5); cx(L.posto.x - 4.6, L.posto.z + 3, 1.1, 3.2);
  cx(L.garagem.x, L.garagem.z + 1.6, 7, 5.6); cx(L.casa.x, L.casa.z + 1.6, 5, 4); cx(L.oficina.x, L.oficina.z + 2, 8, 5); cx(L.leilao.x, L.leilao.z + 2.2, 8.6, 5); cx(L.corre.x, L.corre.z + 1.8, 7.6, 5.4); cx(L.correio.x, L.correio.z + 1.6, 6.4, 5); cx(L.feirao.x + 3, L.feirao.z + 3.4, 3, 2.4); cx(L.autoescola.x, L.autoescola.z + 2, 6, 4.6); cx(L.marcas.x, L.marcas.z + 1.8, 8.4, 5.4); cx(L.boteco.x, L.boteco.z + 2, 6.4, 4.4); cx(L.pista.x, L.pista.z + 3.4, 9.4, 2.8); for (const [a, b] of [[-3.6, -2.6], [3.6, -2.6], [-3.6, 2.6], [3.6, 2.6]]) cx(L.viaduto.x + a, L.viaduto.z + b, 1, 1);
  for (const [k, l] of [['casa', [[-3.6, 3.4], [3.7, 3], [3.6, -2.4]]], ['garagem', [[-4.4, -3.6]]], ['correio', [[4.2, -3.4], [-4.2, -3.4]]], ['autoescola', [[4.2, 3.6], [-4.2, 3.4]]], ['marcas', [[-4.4, -4], [4.4, -4]]]]) for (const [a, b] of l) enfeites.push(['arvore', L[k].x + a, L[k].z + b, .85, a]);
  for (let i = 0; i < 5; i++) enfeites.push(['cone', L.autoescola.x - 3 + i * 1.5, L.autoescola.z - 3 + (i % 2) * .9, .9, 0]); for (const a of [-2.4, 2.4]) enfeites.push(['pneus', L.oficina.x + a * 1.7, L.oficina.z - 1.4, 1, 0]); for (const a of [-4.3, 4.3]) enfeites.push(['pneus', L.pista.x + a, L.pista.z - 4.2, 1, 0]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; enfeites.push(['cone', PATIO.x + Math.cos(a) * 4.75, PATIO.z + Math.sin(a) * 4.75, .9, 0]); }
  // carros parados: [lugar, x, z, ângulo]
  for (let i = 0; i < 4; i++) vagas.push(['feirao', L.feirao.x - 3.6 + i * 1.7, L.feirao.z + .6, .35]); for (let i = 0; i < 4; i++) vagas.push(['leilao', L.leilao.x - 3.3 + i * 2.2, L.leilao.z - 2.4, 0]); vagas.push(['posto', L.posto.x - 3.6, L.posto.z - 2.9, 2.2], ['posto', L.posto.x + 3.6, L.posto.z + .3, -1.9], ['oficina', L.oficina.x + 2, L.oficina.z - 1.9, 3.1], ['marcas', L.marcas.x - 2.6, L.marcas.z - 2.7, .6], ['marcas', L.marcas.x + 2.6, L.marcas.z - 2.7, -.6]);
  for (const [, x, z] of vagas) cx(x, z, 1, 1.1);
  for (const [k, t, y, dz] of [['pista', 'AUTODROMO', 2.55, 1.9], ['viaduto', 'VIADUTO', 2.35, -3.05], ['marcas', 'CONCESSIONARIA', 1.75, -.95], ['leilao', 'LEILAO', 2.05, -.36], ['autoescola', 'AUTOESCOLA', 1.55, -.36], ['posto', 'POSTINHO', 2.05, -2.25], ['oficina', 'OFICINA', 1.85, -.56], ['feirao', 'ROLO FACIL', 2.1, 4.5], ['correio', 'ENCOMENDAS', 1.65, -.96], ['corre', 'CORRE', 1.75, -.96], ['boteco', 'BOTECO', 1.5, -.26], ['garagem', 'GARAGEM', 1.75, -1.26], ['casa', '', 0, 0]]) if (t) placas.push([k, t, L[k].x + (k === 'posto' ? -.6 : 0), y, L[k].z + dz - .06]);
  for (let i = 0; i < 90; i++) { const lado = i % 4, a = (hash(i, 3) - .5) * 2 * (MEIO + 10), b = MEIO + 9 + hash(i, 4) * 12; enfeites.push([hash(i, 5) > .4 ? 'arvore' : 'pinheiro', lado < 2 ? a : (lado === 2 ? b : -b), lado < 2 ? (lado ? b : -b) : a, .9 + hash(i, 6) * .5, i]); }
  return { caixas, enfeites, predios, placas, postes, vagas };
}
export const CIDADE = planta();
/* Grade para achar rápido as paredes perto de um ponto. */
const gavetas = new Map(), gav = (x, z) => Math.floor((x + 100) / 8) * 64 + Math.floor((z + 100) / 8); for (const c of CIDADE.caixas) for (let x = Math.floor((c[0] + 99) / 8); x <= Math.floor((c[2] + 101) / 8); x++) for (let z = Math.floor((c[1] + 99) / 8); z <= Math.floor((c[3] + 101) / 8); z++) { const k = x * 64 + z; if (!gavetas.has(k)) gavetas.set(k, []); gavetas.get(k).push(c); }
/** Tira um círculo de dentro das paredes. Devolve [empurrão x, empurrão z] ou null. */
export function parede(x, z, r) {
  let px = 0, pz = 0, tocou = false; for (const c of gavetas.get(gav(x, z)) || []) { const X = x + px, Z = z + pz, nx = Math.max(c[0], Math.min(c[2], X)), nz = Math.max(c[1], Math.min(c[3], Z)), dx = X - nx, dz = Z - nz, d = Math.hypot(dx, dz); if (d >= r) continue; tocou = true; if (d > 1e-6) { px += dx / d * (r - d); pz += dz / d * (r - d); } else { const l = [X - c[0], c[2] - X, Z - c[1], c[3] - Z], m = Math.min(...l), i = l.indexOf(m); if (i === 0) px -= m + r; else if (i === 1) px += m + r; else if (i === 2) pz -= m + r; else pz += m + r; } }
  if (Math.abs(x + px) > BORDA - r) { px = Math.sign(x) * (BORDA - r) - x; tocou = true; } if (Math.abs(z + pz) > BORDA - r) { pz = Math.sign(z) * (BORDA - r) - z; tocou = true; } return tocou ? [px, pz] : null;
}
/** Está na rua (e não na calçada ou na grama)? */
export const naRua = (x, z) => [x, z].some((v, i) => { const o = i ? x : z, d = Math.abs(((v + MEIO) % PASSO + PASSO) % PASSO); return Math.min(d, PASSO - d) < RUA + .05 && Math.abs(v) < MEIO + 3 && Math.abs(o) < MEIO + 3; });

/* ---------- rotas e trânsito ---------- */
export const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // norte, leste, sul, oeste
const dentro = (i, j) => i >= 0 && j >= 0 && i <= N && j <= N;
/** Pontos da faixa da direita entre dois cruzamentos, na direção d: saída de um e chegada no outro. */
export const trecho = ([i, j], d) => { const [dx, dz] = DIRS[d], x = ruaEm(i), z = ruaEm(j), rx = dz * FAIXA, rz = -dx * FAIXA; return [[x + dx * 2.7 + rx, z + dz * 2.7 + rz], [x + dx * (PASSO - 2.7) + rx, z + dz * (PASSO - 2.7) + rz]]; };
/** Leva um carro até o ponto alvo virando aos poucos. */
export function persegue(c, alvo, v, giro = .5) { const a = Math.atan2(alvo[0] - c.x, alvo[1] - c.z), d = difA(a, c.a), g = Math.min(.16, giro * v); c.a += Math.max(-g, Math.min(g, d)); c.x += Math.sin(c.a) * v; c.z += Math.cos(c.a) * v; return Math.hypot(alvo[0] - c.x, alvo[1] - c.z); }
/** Trânsito: cada carro anda pela mão certa, escolhe um lado em cada esquina e freia para quem está na frente. */
export class Transito {
  constructor(rng, carros) { this.rng = rng; this.l = carros.map(carro => { const d = rng.int(0, 3), i = d === 1 ? rng.int(0, N - 1) : d === 3 ? rng.int(1, N) : rng.int(0, N), j = d === 0 ? rng.int(0, N - 1) : d === 2 ? rng.int(1, N) : rng.int(0, N), [a, b] = trecho([i, j], d), k = rng.next(); return { carro, no: [i, j], d, fila: [b], x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, a: d * Math.PI / 2, v: 0, max: rng.range(.055, .085), preso: 0, fala: null }; }); }
  passo(outros = []) {
    for (const c of this.l) {
      let livre = 9; for (const o of [...this.l, ...outros]) { if (o === c) continue; const dx = o.x - c.x, dz = o.z - c.z, f = dx * Math.sin(c.a) + dz * Math.cos(c.a), l = Math.abs(dx * Math.cos(c.a) - dz * Math.sin(c.a)); if (f > 0 && f < 5 && l < .75) livre = Math.min(livre, f - 1.55); }
      const [ax, az] = c.fila[0], perto = Math.hypot(ax - c.x, az - c.z), curva = Math.abs(difA(Math.atan2(ax - c.x, az - c.z), c.a)) > .35, quer = Math.min(curva ? .045 : c.max, c.preso > 200 ? .03 : Math.max(0, livre * .045)); c.v += Math.max(-.006, Math.min(.0016, quer - c.v)); if (c.empurra) { c.x += c.empurra[0]; c.z += c.empurra[1]; c.empurra = c.empurra.map(q => q * .85); if (Math.hypot(...c.empurra) < .002) c.empurra = null; } c.preso = c.v < .004 ? c.preso + 1 : Math.max(0, c.preso - 3);
      if (persegue(c, c.fila[0], c.v, .75) < .5 || perto < .5) { c.fila.shift(); if (!c.fila.length) { const [dx, dz] = DIRS[c.d]; c.no = [c.no[0] + dx, c.no[1] + dz]; const ops = [c.d, c.d, (c.d + 1) % 4, (c.d + 3) % 4].filter(d => dentro(c.no[0] + DIRS[d][0], c.no[1] + DIRS[d][1])); c.d = ops[this.rng.int(0, ops.length - 1)]; c.fila = trecho(c.no, c.d); } }
    }
  }
}
/** Sorteia um caminho de n esquinas sem voltar por onde veio. Começa em `de` na direção d. Devolve [{ no, d }] de cada trecho. */
export function rota(rng, de, n, d0) { let no = [...de], d = d0; const l = []; for (let k = 0; k < n; k++) { const ops = [d, (d + 1) % 4, (d + 3) % 4].filter(q => dentro(no[0] + DIRS[q][0], no[1] + DIRS[q][1])); if (k) { const v = ops.filter(q => q !== d); d = v.length && rng.chance(.62) ? v[rng.int(0, v.length - 1)] : ops[0]; } l.push({ no, d }); no = [no[0] + DIRS[d][0], no[1] + DIRS[d][1]]; } return l; }
/** Volta fechada de quarteirões: w por h, saindo do cruzamento de baixo à esquerda. */
export const volta = ([i, j], w, h) => { const l = []; let no = [i, j]; for (const [d, n] of [[0, h], [1, w], [2, h], [3, w]]) for (let k = 0; k < n; k++) { l.push({ no, d }); no = [no[0] + DIRS[d][0], no[1] + DIRS[d][1]]; } return l; };
/** Marcos por onde a corrida passa: o cruzamento no fim de cada trecho. */
export const marcos = r => r.map(({ no, d }) => [ruaEm(no[0] + DIRS[d][0]), ruaEm(no[1] + DIRS[d][1])]);

/* ---------- malhas ---------- */
const gable = (m, x, y, z, w, d, h, c) => { const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2; m.quad([a, y, e], [x, y + h, e], [x, y + h, f], [a, y, f], c).quad([x, y + h, e], [b, y, e], [b, y, f], [x, y + h, f], c, 0, null, [h / Math.hypot(h, w / 2), w / 2 / Math.hypot(h, w / 2), 0]); m.tri([a, y, e], [x, y + h, e], [b, y, e], '#efe4d0', 0, [0, 0, -1]).tri([a, y, f], [x, y + h, f], [b, y, f], '#efe4d0', 0, [0, 0, 1]); m.quad([a, y, e], [x, y + h, e], [x, y + h, f], [a, y, f], c, 0, null, [-h / Math.hypot(h, w / 2), w / 2 / Math.hypot(h, w / 2), 0]); };
/** Chão: grama, ruas com faixa, calçadas e faixas de pedestre. */
export function malhaChao() {
  const m = new Malha(), G = 260, up = [0, 1, 0], chapa = (x0, z0, x1, z1, y, c, t = 0) => m.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c, t, t === 1 ? [[.7, .2], [.7, .2], [.7, .2], [.7, .2]] : null, up);
  chapa(-G, -G, G, G, -.06, '#7dbb63'); chapa(-MEIO - 7, -MEIO - 7, MEIO + 7, MEIO + 7, -.03, '#8cc46e'); chapa(-G, MEIO + 26, G, MEIO + 31, -.04, '#f0dcae'); chapa(-G, MEIO + 31, G, G, -.05, '#4fa3d8'); chapa(-G, MEIO + 31, G, MEIO + 32.2, -.03, '#d8f1fb');
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const x = ruaEm(i), z = ruaEm(j); chapa(x - RUA, z - RUA, x + RUA, z + RUA, 0, '#ffffff', 1); const w = PASSO - RUA * 2;
    if (j < N) m.quad([x - RUA, 0, z + RUA], [x - RUA, 0, z + RUA + w], [x + RUA, 0, z + RUA + w], [x + RUA, 0, z + RUA], '#ffffff', 1, [[-1, 0], [-1, 60], [1, 60], [1, 0]], up); if (i < N) m.quad([x + RUA, 0, z + RUA], [x + RUA + w, 0, z + RUA], [x + RUA + w, 0, z - RUA], [x + RUA, 0, z - RUA], '#ffffff', 1, [[-1, 0], [-1, 60], [1, 60], [1, 0]], up);
    for (let k = -3; k <= 3; k++) { const o = k * .52; if (j < N) chapa(x + o - .15, z + RUA + .15, x + o + .15, z + RUA + .85, .012, '#e9ebf3', 4); if (i < N) chapa(x + RUA + .15, z + o - .15, x + RUA + .85, z + o + .15, .012, '#e9ebf3', 4); } }
  for (let bx = 0; bx < N; bx++) for (let bz = 0; bz < N; bz++) { const x = centro(bx), z = centro(bz), k = lugarEm(bx, bz), pat = bx === 4 && bz === 4, praca = CIDADE.predios.some(p => p.t === 'praca' && p.x === x && p.z === z), L = LIVRE; m.caixa(x, -.02, z, L * 2, .08, L * 2, '#d5d3de', { topo: '#c9c7d3' }); chapa(x - L + .95, z - L + (k || pat ? .1 : .95), x + L - .95, z + L - .95, .068, praca ? '#74b85c' : pat ? '#565a70' : ['posto', 'leilao', 'pista', 'feirao', 'viaduto'].includes(k) ? '#70748a' : k === 'casa' ? '#7dbf62' : k ? '#a9a7b8' : '#a3a1b1'); if (k) chapa(x - 2, z - L - .02, x + 2, z - L + .5, .074, '#8f92a6'); }
  { const n = 36, { x, z } = PATIO; for (const [r0, r1, c] of [[4.25, 4.4, '#ffd97a'], [.0, .5, '#ffd97a']]) for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, P = (t, r) => [x + Math.cos(t) * r, .08, z + Math.sin(t) * r]; m.quad(P(a, r0), P(a, r1), P(b, r1), P(b, r0), c, 4, null, up); } }
  return m;
}
/** Tudo que fica em pé e faz sombra. */
export function malhaCasas() {
  const m = new Malha(), B = '#f2f3f6', E = '#2b2c3a', V = '#3d5166', L = LUGARES;
  const listrado = (x, y, z, w, a, b, n, d = .8) => { for (let i = 0; i < n; i++) { const e = w / n, X = x - w / 2 + e * (i + .5); m.quad([X - e / 2, y, z], [X - e / 2, y - .28, z - d], [X + e / 2, y - .28, z - d], [X + e / 2, y, z], i % 2 ? a : b, 0, null, [0, .94, -.34]); m.quad([X - e / 2, y - .28, z - d], [X - e / 2, y - .42, z - d], [X + e / 2, y - .42, z - d], [X + e / 2, y - .28, z - d], i % 2 ? a : b, 0, null, [0, 0, -1]); } }, vitrine = (x, y, z, w, h, c = V) => m.caixa(x, y - .04, z - .02, w + .12, h + .08, .06, E).caixa(x, y, z - .05, w, h, .06, c);
  for (const p of CIDADE.predios) { if (p.t === 'casa') { m.caixa(p.x, 0, p.z, p.w, p.h, p.d, p.c); gable(m, p.x, p.h, p.z, p.w + .3, p.d + .3, .75, p.r); vitrine(p.x - .6, .45, p.z - p.d / 2, .55, .45); m.caixa(p.x + .5, 0, p.z - p.d / 2 - .02, .5, .8, .05, '#7d4a30'); } else if (p.t === 'predio') { const col = 4, and = Math.max(2, Math.round(p.h / .72)); m.caixa(p.x, 0, p.z, p.w, p.h, p.d, p.c, { janelas: [col, and, Math.floor(p.n * 7)], topo: '#b9b7c6' }); m.caixa(p.x, p.h, p.z, p.w + .12, .09, p.d + .12, p.c); if (p.n % 2) m.caixa(p.x - .8, p.h + .09, p.z + .6, .9, .4, .8, '#8b8ea3'); else m.cone(p.x + .9, p.h + .09, p.z, .34, .34, .5, 9, '#4c86c6'); } else m.cone(p.x, 0, p.z, 1.1, 1.1, .22, 14, '#d5d3de').cone(p.x, .2, p.z, .9, .9, .05, 14, '#5fb6e0').cone(p.x, .2, p.z, .12, .06, .8, 8, '#e9ebf3'); }
  { const { x, z } = L.posto; m.caixa(x + 1.2, 0, z + 3.5, 6.4, 1.5, 2.6, B, { topo: '#c9ccd6' }); vitrine(x + 1.2, .2, z + 2.2, 5, .9); m.caixa(x + 1.2, 1.5, z + 3.5, 6.5, .22, 2.7, '#e0503f'); for (const s of [-1.5, 1.5]) { for (const q of [-1.1, 1.1]) m.caixa(x - .6 + s, 0, z - .4 + q, .16, 1.75, .16, '#c3c8d2'); m.caixa(x - .6 + s, 0, z - .4, .6, .12, 1.7, '#d5d3de').caixa(x - .6 + s, .12, z - .4, .36, .75, .55, '#e0503f').caixa(x - .6 + s, .5, z - .69, .24, .22, .03, '#d8f0ff', { tipo: 2 }); } m.caixa(x - .6, 1.75, z - .4, 5.4, .34, 3.6, B).caixa(x - .6, 1.85, z - .4, 5.46, .14, 3.66, '#e0503f').caixa(x - .6, 1.735, z - .4, 4.4, .02, 2.6, '#fff6d8', { tipo: 2 }); m.caixa(x - 4.6, 0, z + 3, 1.1, 1.3, 3.2, '#3a86cf').caixa(x - 4.6, .06, z + 1.38, .8, 1, .05, '#1b1b26').caixa(x - 4.7, 0, z - 4.7, .14, 3, .14, '#8b8ea3').caixa(x - 4.7, 2.2, z - 4.7, 1.1, 1, .2, '#e0503f').caixa(x - 4.7, 2.36, z - 4.82, .7, .66, .04, '#ffd97a', { tipo: 2 }); }
  { const { x, z } = L.garagem; m.caixa(x, 0, z + 1.6, 7, 1.7, 5.6, '#b5684a', { topo: '#8b8ea3' }).caixa(x, 1.7, z + 1.6, 7.2, .16, 5.8, '#8a4a38'); for (const s of [-1.75, 1.75]) { m.caixa(x + s, 0, z - 1.22, 2.6, 1.25, .06, E); for (let i = 0; i < 4; i++) m.caixa(x + s, .08 + i * .3, z - 1.27, 2.4, .2, .04, '#c3c8d2'); } }
  { const { x, z } = L.casa; m.caixa(x, 0, z + 1.6, 5, 1.35, 4, '#f3dfb4'); gable(m, x, 1.35, z + 1.6, 5.5, 4.5, 1.15, '#b5533f'); vitrine(x - 1.4, .45, z - .4, .9, .55, '#ffe08a'); vitrine(x + 1.5, .45, z - .4, .9, .55, '#ffe08a'); m.caixa(x, 0, z - .42, .7, .95, .06, '#3a6ab0').caixa(x, 1.02, z - .8, 1.5, .08, .9, '#8a4a38'); for (const s of [-.65, .65]) m.caixa(x + s, 0, z - 1.15, .08, 1.02, .08, B); for (let i = -6; i <= 6; i++) if (Math.abs(i) > 1) m.caixa(x + i * .72, .05, z - 4.4, .12, .42, .08, B); m.caixa(x + 1.6, 1.6, z + 2.6, .4, 1.2, .4, '#9c4a3c'); }
  { const { x, z } = L.oficina; m.caixa(x, 0, z + 2, 8, 1.8, 5, '#3f7fb5', { topo: '#8b8ea3' }).caixa(x, 1.55, z - .52, 8.05, .3, .1, '#f0862a'); for (const s of [-2.6, 0, 2.6]) m.caixa(x + s, 0, z - .52, 2, 1.35, .06, '#1b1b26').caixa(x + s, .02, z - .56, 1.5, .5, .03, '#4a4e5a').caixa(x + s, .95, z - .57, .5, .2, .03, '#fff6d8', { tipo: 2 }); m.cone(x + 3.2, 1.8, z + 3, .3, .3, .9, 9, '#c3c8d2'); }
  { const { x, z } = L.leilao; m.caixa(x, 0, z + 2.2, 8.6, 2, 5, '#8e2f3a', { topo: '#6e6a80' }); listrado(x, 1.7, z - .3, 8.6, '#e0503f', B, 12); for (const s of [-2.8, 0, 2.8]) vitrine(x + s, .15, z - .3, 1.9, 1); }
  { const { x, z } = L.corre; m.caixa(x, 0, z + 1.8, 7.6, 1.7, 5.4, '#f0b93c', { topo: '#c9ccd6' }).caixa(x, 1.7, z + 1.8, 7.7, .14, 5.5, E); vitrine(x - 2, .15, z - .9, 2.6, 1); m.caixa(x + 1.9, 0, z - .92, 2.6, 1.3, .06, '#1b1b26'); for (const [a, c] of [[-3.2, '#e0503f'], [-2.5, '#58a79b'], [.2, '#e0503f']]) m.caixa(x + a, 0, z - 3, .5, .5, .5, c).caixa(x + a, .5, z - 3, .54, .06, .54, B); }
  { const { x, z } = L.correio; m.caixa(x, 0, z + 1.6, 6.4, 1.6, 5, '#ffd34d', { topo: '#c9ccd6' }).caixa(x, .02, z - .92, 6.42, .3, .05, '#2f62b8'); vitrine(x - 1.4, .4, z - .9, 2.2, .7); m.caixa(x + 1.6, 0, z - .92, 1, 1.15, .06, '#2f62b8'); for (const [a, b, w] of [[2.6, -2.4, .7], [2.1, -3, .5], [2.8, -3.1, .45]]) m.caixa(x + a, 0, z + b, w, w * .8, w, '#b5784a', { topo: '#cf9460' }); }
  { const { x, z } = L.feirao; m.caixa(x + 3, 0, z + 3.4, 3, 1.3, 2.4, '#3a86cf', { topo: '#c9ccd6' }); vitrine(x + 3, .3, z + 2.2, 2.2, .7); for (const s of [-1.6, 1.6]) m.caixa(x + s, 0, z + 4.6, .12, 1.7, .12, '#8b8ea3'); m.caixa(x, 1.6, z + 4.62, 5, 1.2, .16, '#1d4f8e'); for (let j = 0; j < 2; j++) for (let i = 0; i < 12; i++) { const X = x - 4.5 + i * .82, Z = z - 1.6 + j * 4; m.tri([X, 1.35, Z], [X + .5, 1.35, Z], [X + .25, .98, Z], ['#e0503f', '#ffd34d', '#4fae55', '#3a86cf'][i % 4], 0, [0, 0, -1]); if (i % 11 === 0) m.caixa(X, 0, Z, .07, 1.4, .07, '#8b8ea3'); } }
  { const { x, z } = L.autoescola; m.caixa(x, 0, z + 2, 6, 1.5, 4.6, B, { topo: '#c9ccd6' }).caixa(x, 1.5, z + 2, 6.1, .18, 4.7, '#2f9a55'); vitrine(x - 1.5, .35, z - .3, 2.2, .75); m.caixa(x + 1.5, 0, z - .32, .9, 1.1, .06, '#2f9a55'); }
  { const { x, z } = L.marcas; m.caixa(x, 0, z + 1.8, 8.4, 1.5, 5.4, '#6a7fb8', { topo: '#c9ccd6' }).caixa(x, 1.5, z + 1.6, 8.8, .22, 6, B); vitrine(x, .12, z - .9, 7.6, 1.15, '#7fb2d0'); for (const s of [-1.9, 0, 1.9]) m.caixa(x + s, .1, z - .98, .08, 1.2, .05, B); }
  { const { x, z } = L.boteco; m.caixa(x, 0, z + 2, 6.4, 1.45, 4.4, '#4fae8b', { topo: '#b9b7c6' }); listrado(x, 1.3, z - .2, 6.4, '#ffd34d', B, 10, 1); m.caixa(x, 0, z - .22, 5.6, .85, .06, '#1b1b26').caixa(x, 0, z - .4, 4.6, .42, .3, '#8a5632'); for (const [a, b] of [[-2.6, -2.2], [-.6, -2.6], [1.6, -2.1]]) { m.cone(x + a, 0, z + b, .05, .05, .32, 6, '#8b8ea3').cone(x + a, .32, z + b, .34, .34, .04, 10, '#ffd34d'); for (const s of [-.5, .5]) m.caixa(x + a + s, 0, z + b, .2, .2, .2, '#e0503f'); } }
  { const { x, z } = L.pista; for (let i = 0; i < 4; i++) m.caixa(x, 0, z + 2.3 + i * .72, 9.4, .5 + i * .5, .72, i % 2 ? '#3a86cf' : '#e9ebf3'); for (const s of [-4.4, 0, 4.4]) m.caixa(x + s, 0, z + 4.7, .14, 3.3, .14, '#8b8ea3'); m.caixa(x, 3.2, z + 3.5, 9.8, .12, 3, '#e0503f'); for (let i = 0; i < 40; i++) m.caixa(x - 4.3 + (i % 20) * .45, .5 + Math.floor(i / 20) * 1, z + 2.35 + Math.floor(i / 20) * 1.44, .16, .28, .16, ['#e0503f', '#ffd34d', '#f2f3f6', '#4fae55', '#5d3a8e'][Math.floor(hash(i, 8) * 5)]); for (let i = 0; i < 18; i++) m.caixa(x - 4.25 + i * .5, .07, z - 2.6, .5, .02, 1, i % 2 ? '#15122b' : '#ffffff', { tipo: 4 }); }
  { const { x, z } = L.viaduto; for (const [a, b] of [[-3.6, -2.6], [3.6, -2.6], [-3.6, 2.6], [3.6, 2.6]]) m.caixa(x + a, 0, z + b, 1, 2, 1, '#9a98aa').caixa(x + a, .3, z + b - .52, .8, .8, .03, ['#ee79b9', '#58d468', '#3fd0d8', '#ffd34d'][a > 0 ? (b > 0 ? 0 : 1) : b > 0 ? 2 : 3]); m.caixa(x, 2, z - 2.6, 11.8, .3, 1.2, '#8b8ea3').caixa(x, 2, z + 2.6, 11.8, .3, 1.2, '#8b8ea3').caixa(x, 2.3, z, 11.8, .2, 6.6, '#a9a7b8', { topo: '#5b5f7a' }); for (const s of [-3.2, 3.2]) m.caixa(x, 2.5, z + s, 11.8, .35, .14, '#c9c7d3'); for (let i = 0; i < 6; i++) m.caixa(x - 5 + i * 2, 2.5, z, 1, .012, .1, '#ffd97a', { tipo: 4 }); m.cone(x + 1, 0, z + .6, .26, .3, .6, 10, '#4a4e5a').bola(x + 1, .74, z + .6, .22, .22, .22, '#ff9a3c', { n: 7, tipo: 2 }); }
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const o = -BORDA + (i + .5) * BORDA / 13; m.caixa(s * (BORDA + .3), 0, o, .3, .5, BORDA / 13 - .3, i % 2 ? '#e0503f' : B).caixa(o, 0, s * (BORDA + .3), BORDA / 13 - .3, .5, .3, i % 2 ? '#e0503f' : B); }
  return m;
}
