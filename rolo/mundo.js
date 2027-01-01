// As pistas do Rei do Rolo em 3D cel-shading: terreno, prédios, árvores e placas saem daqui; os carros, de rolo/carros3d.js.
// A física não muda: x vai de -1 a 1 na largura e z anda pela pista. Aqui isso vira curva, morro e distância de verdade.
import { criaCel, Malha, cor3, VAZIO } from '../motor/cel.js';
import { hash } from '../jogos/comum.js';
import { esculpe, temModelo, PISTA } from './carros3d.js';
import { esculpePessoa, motoristaDe } from './gente3d.js';
import { doCodigo } from './piloto.js';

const K = 1 / 1000, LARG = PISTA / 1000, VISTA = 150, CURVA = .5, H = cor3;
const tema = o => ({ noite: false, nuvens: .7, cidade: false, janelas: false, faixa: H('#ffd97a'), asfalto: H('#5b5f7a'), vias: 3, alcance: [11, 27], tinta: H('#15122b'), sombra: [.56, .55, .74], frio: [.6, .62, .86], quente: [1.13, 1.1, 1.02], astro: [.45, .36, .055, 0], astroCor: H('#fff6cf'), nuvem: H('#ffffff'), ...o, ceu: o.ceu.map(H), montes: o.montes.map(H), neb: H(o.neb), sol: (v => { const m = Math.hypot(...v); return v.map(q => q / m); })(o.sol || [-.55, .75, -.45]), chao: o.chao.map(H) });
/** chao: [mato claro, mato escuro, meio-fio claro, meio-fio escuro, barranco, calçada]. */
export const TEMAS = {
  poente: tema({ ceu: ['#4b2f86', '#c4568f', '#ffb572'], montes: ['#8d4b8c', '#6d3a80', '#4d2d6c'], neb: '#f0a383', chao: ['#7a6f8f', '#716687', '#e8e2ee', '#d5566a', '#7a6f8f', '#b9aebd'], cidade: true, janelas: true, nuvem: H('#ffc9a3'), astro: [.35, .2, .085, 0], astroCor: H('#ffe9a8'), frio: [.62, .5, .78], quente: [1.2, 1.02, .88], sombra: [.6, .5, .72], sol: [-.7, .55, -.5], nuvens: .5 }),
  dia: tema({ ceu: ['#2d7fd0', '#6cb9ec', '#dff3f2'], montes: ['#9cc4dc', '#6fa7b8', '#4f8f86'], neb: '#cfe8ea', chao: ['#77c55a', '#6ab84f', '#f4f6fb', '#e0503f', '#9a7a52', '#c9ccd6'] }),
  tarde: tema({ ceu: ['#1f5fae', '#59a5df', '#fdf0cf'], montes: ['#b3c5d6', '#8aa9ad', '#5d8f6d'], neb: '#e9ead6', chao: ['#8fc653', '#80b747', '#f4f6fb', '#2f6fd0', '#a3834f', '#c9ccd6'], quente: [1.18, 1.1, .94] }),
  cidade: tema({ ceu: ['#3a86cf', '#83c3ea', '#eef3df'], montes: ['#b9d2df', '#94b6cb', '#7298b4'], neb: '#d9e6e4', chao: ['#a7a5b5', '#9f9dae', '#eef0f6', '#b9bccb', '#a7a5b5', '#c6c5d0'], cidade: true }),
  avenida: tema({ noite: true, ceu: ['#080a20', '#151a45', '#3b2a6b'], montes: ['#231f55', '#1a1745', '#121033'], neb: '#1d1a45', chao: ['#4d4b62', '#47455c', '#a9aabd', '#6d6c88', '#4d4b62', '#6f6d86'], cidade: true, asfalto: H('#565a75'), nuvens: .3, nuvem: H('#2b2a5c'), astro: [.5, .36, .05, 0], astroCor: H('#f1f4ff'), alcance: [9, 24], tinta: H('#070713') }),
  serrinha: tema({ ceu: ['#5a3a8e', '#ea7b62', '#ffd98f'], montes: ['#b2607c', '#7e466f', '#4b3560'], neb: '#f0ad84', chao: ['#5f9c4c', '#549044', '#dfe0ea', '#b9bace', '#96663f', '#c9ccd6'], vias: 2, asfalto: H('#54577a'), nuvem: H('#ffd6b0'), astro: [.3, .19, .08, 0], astroCor: H('#fff0b8'), frio: [.56, .5, .78], quente: [1.2, 1.04, .86], sombra: [.55, .48, .7], sol: [-.65, .6, -.5] }),
  santa: tema({ ceu: ['#0c1440', '#1f3f86', '#5f8fc9'], montes: ['#33589a', '#24407c', '#182a5c'], neb: '#4a74b0', chao: ['#2f6f68', '#29645f', '#b7c6e6', '#7c8cc0', '#54506f', '#c9ccd6'], vias: 2, asfalto: H('#3f4a78'), nuvem: H('#6b8fce'), nuvens: .45, astro: [.4, .36, .06, 0], astroCor: H('#f4f8ff'), frio: [.5, .56, .86], quente: [1.12, 1.16, 1.22], sombra: [.52, .55, .76] }),
  diabo: tema({ ceu: ['#1d0f33', '#7a1f3d', '#f0654f'], montes: ['#7d2747', '#541a3c', '#33122e'], neb: '#b04650', chao: ['#5d5a48', '#524f42', '#e8c9b8', '#a8485a', '#6e3f3a', '#c9ccd6'], vias: 2, asfalto: H('#4b4260'), nuvem: H('#b5434f'), nuvens: .8, astro: [.3, .27, .09, 0], astroCor: H('#ffb08a'), frio: [.55, .42, .62], quente: [1.2, .98, .88], sombra: [.52, .42, .58] }),
  madruga: tema({ noite: true, ceu: ['#060818', '#101638', '#24305f'], montes: ['#1c2650', '#141c40', '#0d132e'], neb: '#151c3f', chao: ['#3f7058', '#38664f', '#aeb6cc', '#7a83a4', '#5e5063', '#6f6d86'], vias: 2, asfalto: H('#525a7c'), nuvens: .4, nuvem: H('#222b58'), astro: [.5, .36, .055, 0], astroCor: H('#eef3ff'), alcance: [8, 22], tinta: H('#05060f') }),
};

/* ---------- objetos ---------- */
const M = {
  arvore: () => new Malha().cone(0, 0, 0, .085, .06, .75, 7, '#7d4a30').bola(0, 1.15, 0, .55, .5, .55, '#4fae55', { n: 11, ruido: .16, semente: 3 }).bola(.32, .95, .12, .36, .32, .36, '#46a04e', { n: 9, ruido: .18, semente: 5 }).bola(-.34, .98, -.08, .38, .34, .38, '#5bbb5c', { n: 9, ruido: .18, semente: 7 }),
  pinheiro: () => { const m = new Malha().cone(0, 0, 0, .08, .06, .4, 6, '#6b4230'); [[.3, .62, .75], [.72, .5, .68], [1.12, .37, .6], [1.48, .24, .52]].forEach(([y, r, h], i) => m.cone(0, y, 0, r, .02, h, 9, i % 2 ? '#2f8f57' : '#277a50', { tampa: false }).cone(0, y - .02, 0, r * .3, r, .02, 9, '#1d5c4f', { tampa: false })); return m; },
  cerejeira: () => new Malha().cone(0, 0, 0, .09, .06, .8, 7, '#5a3630').bola(0, 1.12, 0, .58, .44, .58, '#ee79b9', { n: 11, ruido: .18, semente: 2 }).bola(.38, .96, .1, .34, .28, .34, '#e064ac', { n: 9, ruido: .2, semente: 9 }).bola(-.36, 1, -.1, .38, .3, .38, '#f79acb', { n: 9, ruido: .2, semente: 4 }),
  pedra: () => new Malha().bola(0, .13, 0, .3, .22, .26, '#8a8798', { n: 7, ruido: .5, semente: 2, faces: true }).bola(.24, .07, .1, .16, .13, .16, '#a09db0', { n: 6, ruido: .5, semente: 5, faces: true }),
  moita: () => new Malha().bola(0, .12, 0, .3, .2, .26, '#5bb052', { n: 8, ruido: .25, semente: 6 }).bola(.24, .09, .08, .18, .14, .18, '#4a9d49', { n: 7, ruido: .25, semente: 8 }),
  // a lâmpada fica do lado x negativo: quem está à esquerda da pista gira meia volta
  poste: () => new Malha().cone(0, 0, 0, .05, .032, 2.5, 7, '#7e8499').cone(0, 0, 0, .1, .08, .16, 7, '#5d6278').caixa(-.42, 2.46, 0, .86, .045, .05, '#7e8499').caixa(-.78, 2.38, 0, .3, .07, .13, '#5d6278').caixa(-.78, 2.35, 0, .24, .035, .1, '#fff3c2', { tipo: 2 }),
  lampiao: () => new Malha().cone(0, 0, 0, .045, .03, 1.7, 7, '#4a4a6c').caixa(-.2, 1.68, 0, .42, .04, .04, '#4a4a6c').bola(-.38, 1.58, 0, .09, .1, .09, '#fff0b8', { n: 8, tipo: 2 }).cone(-.38, 1.64, 0, .13, .03, .09, 8, '#3b3b5c'),
  grade: () => new Malha().caixa(0, 0, 0, .06, .34, .06, '#8a8fa6').caixa(-.045, .17, 0, .035, .15, .86, '#dfe5f2').caixa(-.066, .215, 0, .012, .05, .86, '#aab2c8').caixa(-.075, .2, 0, .02, .07, .05, '#f0654f', { tipo: 2 }),
  concreto: () => { const m = new Malha(), c = '#c3c6d2', f = [[-.16, 0], [-.16, .08], [-.06, .2], [-.05, .42], [.05, .42], [.06, .2], [.16, .08], [.16, 0]]; for (let i = 0; i < 7; i++) m.quad([-.45, f[i][1], f[i][0]], [-.45, f[i + 1][1], f[i + 1][0]], [.45, f[i + 1][1], f[i + 1][0]], [.45, f[i][1], f[i][0]], c); for (const x of [-.45, .45]) for (let i = 1; i < 6; i++) m.tri([x, 0, 0], [x, f[i][1], f[i][0]], [x, f[i + 1][1], f[i + 1][0]], c, 0, [Math.sign(x), 0, 0]); return m.caixa(0, .24, -.062, .5, .07, .01, '#e0503f'); },
  feno: () => new Malha().caixa(0, 0, 0, .85, .42, .42, '#e6b84f').caixa(-.22, -.001, 0, .035, .43, .43, '#b5784a').caixa(.22, -.001, 0, .035, .43, .43, '#b5784a'),
  pneus: () => { const m = new Malha(); for (let i = -2; i < 3; i++) for (let j = 0; j < 3; j++) m.cone(i * .2, j * .115, 0, .1, .1, .1, 9, i % 2 ? '#f3f4fa' : j % 2 ? '#e0503f' : '#d5414a'); return m; },
  cone: () => new Malha().caixa(0, 0, 0, .3, .035, .3, '#d9542e').cone(0, .03, 0, .105, .072, .13, 10, '#f3743a').cone(0, .16, 0, .072, .045, .11, 10, '#ffffff').cone(0, .27, 0, .045, .018, .11, 10, '#f3743a'),
  barreira: () => { const m = new Malha(); for (const x of [-.25, .25]) m.caixa(x, 0, 0, .05, .42, .05, '#8a8fa6').caixa(x, 0, 0, .06, .03, .32, '#5d6278'); for (const y of [.18, .34]) for (let i = 0; i < 6; i++) m.caixa(-.26 + i * .104, y, -.03, .104, .11, .03, i % 2 ? '#ffffff' : '#e0503f'); for (const x of [-.25, .25]) m.bola(x, .47, 0, .04, .045, .04, '#ffcf4a', { n: 7, tipo: 2 }); return m; },
  moeda: () => { const m = new Malha(), n = 14, c = H('#ffcf4a'), e = H('#f3a23a'); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, P = (t, r, z) => [Math.cos(t) * r, .13 + Math.sin(t) * r, z]; for (const z of [-.02, .02]) { m.tri([0, .13, z], P(a, .12, z), P(b, .12, z), c, 0, [0, 0, Math.sign(z)]); m.quad(P(a, .055, z * 1.2), P(a, .075, z * 1.2), P(b, .075, z * 1.2), P(b, .055, z * 1.2), e, 0, null, [0, 0, Math.sign(z)]); } m.quad(P(a, .12, -.02), P(a, .12, .02), P(b, .12, .02), P(b, .12, -.02), e); } return m; },
  oleo: () => { const m = new Malha(), n = 18, r = i => .3 + .06 * Math.sin(i * 2.1) + .04 * Math.sin(i * 5); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) % n / n * 6.2832, j = (i + 1) % n; m.tri([0, .02, 0], [Math.cos(a) * r(i), .02, Math.sin(a) * r(i)], [Math.cos(b) * r(j), .02, Math.sin(b) * r(j)], '#17152c', 4, [0, 1, 0]); m.tri([-.05, .025, .06], [-.05 + Math.cos(a) * r(i) * .38, .025, .06 + Math.sin(a) * r(i) * .3], [-.05 + Math.cos(b) * r(j) * .38, .025, .06 + Math.sin(b) * r(j) * .3], '#4a4a9c', 4, [0, 1, 0]); } return m; },
  placa: () => new Malha().cone(0, 0, .02, .025, .025, .5, 6, '#7e8499'), portico: () => { const m = new Malha(); for (const x of [-2.5, 2.5]) m.caixa(x, 0, 0, .16, 2.1, .16, '#5d6278').caixa(x, 0, 0, .34, .12, .34, '#454a60'); m.caixa(0, 1.62, 0, 5.2, .5, .14, '#23223f'); for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) m.caixa(-2.5 + i * .2, 1.67 + j * .2, -.075, .2, .2, .01, (i + j) % 2 ? '#ffffff' : '#15122b', { tipo: 4 }); return m; },
  semaforo: () => { const m = new Malha().caixa(0, 0, 0, .1, 1.5, .1, '#454a60').caixa(0, .95, -.06, .34, .82, .16, '#23223f'); ['#ff5a4a', '#ffcf4a', '#6ee06a'].forEach((c, i) => m.bola(0, 1.63 - i * .25, -.14, .09, .09, .03, c, { n: 9, tipo: 2 })); return m; },
  caixa_dagua: () => new Malha().caixa(0, 0, 0, .06, .3, .06, '#7e8499').cone(0, .28, 0, .2, .2, .32, 10, '#4c86c6').cone(0, .6, 0, .22, .02, .1, 10, '#3a6aa6'),
};
const PREDIOS = [['#5d8fd0', '#4a74b0', 5, 6, 4.2], ['#e59a6a', '#c97a50', 4, 4, 2.8], ['#c9566e', '#a03d58', 4, 5, 3.4], ['#6a7fb8', '#54659a', 6, 9, 6.4], ['#e8d3a0', '#cfb27a', 4, 3, 2.2], ['#58a79b', '#43887f', 5, 7, 5], ['#8f86b8', '#746b9e', 4, 8, 5.6]];
PREDIOS.forEach(([c, t, col, and, h], i) => { M['predio' + i] = () => { const m = new Malha().caixa(0, 0, 0, 2.6, h, 2.4, c, { janelas: [col, and + 1], topo: t }).caixa(0, h, 0, 2.72, .1, 2.52, t).caixa(0, h * 1 / (and + 1) - .04, 0, 2.74, .07, 2.54, t); if (i % 2) m.caixa(-.6, h + .1, .3, .7, .45, .6, t); else m.caixa(.5, h + .1, -.2, .5, .28, .5, t).cone(-.7, h + .1, .2, .02, .02, .9, 5, '#5d6278'); m.caixa(-.5, h / (and + 1) * .62, -1.4, 1.1, .07, .42, ['#e0503f', '#2f8f57', '#ffcf4a', '#3a86cf'][i % 4]); return m; }; });

/** Cria o mundo, ou null onde não dá (sem WebGL2, nos testes). get: sprites da folha. */
export function criaMundo(E, get, visual) {
  // celular costuma tomar a placa de volta ao trocar de app: quando devolve, o mundo é refeito do zero
  const renasce = () => { const novo = criaCel(E.screen.canvas, renasce); if (!novo) return; cel.canvas.remove(); cel = novo; malhas.clear(); frota.clear(); leves.clear(); turma.clear(); vivos.clear(); mapa = new WeakMap(); };
  let cel = criaCel(E.screen.canvas, renasce); if (!cel) return null; const pal = E.screen.palette, malhas = new Map(), pega = k => { let m = malhas.get(k); if (!m) malhas.set(k, m = cel.sobe(M[k]())); return m; };
  // quem é cada sprite que as pistas usam
  const nomes = new Map([['feno', 'feno'], ['pneus_muro', 'pneus'], ['concreto', 'concreto'], ['semaforo', 'semaforo'], ['faixa', 'portico'], ['cone', 'cone'], ['barreira', 'barreira'], ['pedras', 'pedra'], ['moeda', 'moeda'], ['oleo', 'oleo']].map(([a, b]) => [get(a), b])), placas = new Set(['curva', 'setas', 'pare'].map(get)), REF = { feno: 900, pneus: 900, concreto: 900, semaforo: 1000, portico: 7000, cone: 260, barreira: 620, pedra: 600, moeda: 230, oleo: 700, arvore: 1700, pinheiro: 1500, cerejeira: 1500, poste: 900, lampiao: 620, grade: 760 };
  let escala = 2, tempos = [], antes = 0, usado = false, quadros = 0; const luzes = new Float32Array(32);
  /* ---- frota: um modelo por carro diferente, feito quando ele aparece e guardado. Cada carro tem a versão de perto e a leve, de longe ---- */
  const frota = new Map(), leves = new Map(), turma = new Map(), passo = new WeakMap(), acha = (mp, k) => { const q = mp.get(k); if (q) { mp.delete(k); mp.set(k, q); } return q; }, guarda = (mp, k, q, max) => { mp.set(k, q); if (mp.size > max) { const [v, velho] = mp.entries().next().value; cel.solta(velho.m); mp.delete(v); } return q; };
  /** orc: quantos modelos dá para esculpir neste quadro, para ninguém travar a corrida. */
  const carro3d = (c, orc, longe) => {
    if (!temModelo(c.m)) return null; const k = visual.chave(c), q = acha(longe ? leves : frota, k); if (q) return q; if (orc.n < 1) return (longe ? frota : leves).get(k) || null; orc.n--;
    const outro = !longe && !orc.eu && !leves.has(k), { malha, ...m } = esculpe(c, visual.preparado(c), { longe: longe || outro }); return guarda(longe || outro ? leves : frota, k, { ...m, m: cel.sobe(malha), leve: longe || outro }, longe || outro ? 90 : 44); };
  /** Quem dirige: o código de um piloto, ou alguém do elenco escolhido pelo carro. */
  const motorista = (q, orc) => { let v = acha(turma, q); if (v) return v.m; if (orc.n < 1 && !orc.eu) return null; orc.n--; const p = doCodigo(q); return guarda(turma, q, { m: Object.assign(cel.sobe(esculpePessoa(p || q, { sentado: true })), { semSombra: true }) }, 16).m; }, quem = new WeakMap(), sorteia = c => { let v = quem.get(c); if (!v) { let h = 7; for (const q of c.m + (c.cor || '') + quantos++) h = h * 31 + q.charCodeAt(0) | 0; quem.set(c, v = motoristaDe(Math.abs(h))); } return v; }; let quantos = 0;
  /** Põe o motorista no banco. a: direção do carro, d: inclinação da pista. */
  const senta = (grupos, v, q, orc, x, y, z, a, e, d, t) => { if (!q || v.leve) return; const m = motorista(q, orc); if (!m) return; const [bx, by, bz] = v.banco, c = Math.cos(a), s = Math.sin(a); let l = grupos.get(m); if (!l) grupos.set(m, l = []); l.push(x + (bx * c + bz * s) * e, y + by * e + bz * d * e, z + (bz * c - bx * s) * e, a, e, e, e, d, t, 0, 0, .61); };
  let mapa = new WeakMap();
  /** Traça a pista no espaço uma vez: direção, posição e altura de cada faixa, e o terreno em volta. */
  const traca = r => {
    let q = mapa.get(r); if (q) return q; const n = r.segs.length, T = TEMAS[r.tema], S = r.seg * K, a = new Float32Array(n + 1), X = new Float32Array(n + 1), Z = new Float32Array(n + 1), Y = new Float32Array(n + 1), kv = new Float32Array(n + 1);
    for (let i = 0; i < n; i++) { const g = r.segs[i], d = g.curve / r.seg * CURVA; kv[i] = d * (1 - Math.min(.85, Math.max(0, a[i] * Math.sign(d)) / 2.4)); a[i + 1] = a[i] + kv[i]; X[i + 1] = X[i] + Math.sin(a[i] + kv[i] / 2) * S; Z[i + 1] = Z[i] + Math.cos(a[i] + kv[i] / 2) * S; Y[i] = g.y0 * K; Y[i + 1] = g.y1 * K; }
    const serra = r.relevo === 'serra', plano = r.relevo === 'plano', sm = (i, w, f) => Math.sin(i * w + f), lado = i => sm(i, .021, 1) + sm(i, .0083, 4) * .6;
    /** Altura do terreno em relação à pista, a u meias-larguras do centro. */
    const relevo = (i, u) => { const d = Math.max(0, Math.abs(u) - 1.95); if (!d || plano) return 0; const s = Math.sign(u); if (serra) { const k = Math.max(-1, Math.min(1, lado(i) * s * 2.2)); return k > 0 ? k * (d ** .8 * 1.15 + sm(i, .13, u) * .12 * d) : k * d * .75; } return (sm(i, .043, s * 2) + .55 + sm(i, .11, s) * .35) * Math.min(1.7, d * .34); };
    const lim = (i, s) => { const k = kv[Math.min(n, i)] * s; return k > 1e-5 ? Math.max(1.3, S / k / LARG * .9) : 99; }, ponto = (i, u, h) => [X[i] + Math.cos(a[i]) * u * LARG, Y[i] + h, Z[i] - Math.sin(a[i]) * u * LARG];
    const est = [1.12, 1.95, 2.5, 3.3, 4.6, 6.6, 9.5, 14], BRANCO = [1, 1, 1], POR = 6 * (1 + 2 * 2 + 2 * (est.length - 1)), v = new Float32Array(n * POR * 12); let o = 0; const cam = { v: null }, [c1, c2, z1, z2, bar, calc] = T.chao;
    const vert = (p, nn, c, t, u, w) => { v[o++] = p[0]; v[o++] = p[1]; v[o++] = p[2]; v[o++] = nn[0]; v[o++] = nn[1]; v[o++] = nn[2]; v[o++] = c[0]; v[o++] = c[1]; v[o++] = c[2]; v[o++] = t; v[o++] = u; v[o++] = w; };
    const norma = (i, u, h) => { const e = .25, dx = (relevo(i, u + e) - relevo(i, u - e)) / (2 * e * LARG), j = Math.min(n, i + 1), dz = (Y[j] - Y[Math.max(0, i - 1)]) / (2 * S) + (relevo(i + 1, u) - relevo(i - 1, u)) / (2 * S), m = Math.hypot(dx, 1, dz), c = Math.cos(a[i]), s = Math.sin(a[i]), x = -dx / m, z = -dz / m; return [x * c + z * s, 1 / m, z * c - x * s]; };
    for (let i = 0; i < n; i++) {
      const g = r.segs[i], par = Math.floor(i / 3) % 2, pl = [ponto(i, -1, 0), ponto(i + 1, -1, 0), ponto(i + 1, 1, 0), ponto(i, 1, 0)], up = [0, 1, 0], uv = [[-1, i], [-1, i + 1], [1, i + 1], [1, i]]; for (const k of [0, 1, 2, 0, 2, 3]) vert(pl[k], up, BRANCO, g.start ? 5 : 1, ...uv[k]);
      for (const s of [-1, 1]) {
        const h = plano ? .07 : .025, cz = plano ? par ? z1 : z2 : par ? z1 : z2, A = ponto(i, s, 0), B = ponto(i + 1, s, 0), Ah = ponto(i, s, h), Bh = ponto(i + 1, s, h), C = ponto(i, s * 1.12, h), D = ponto(i + 1, s * 1.12, h), nl = [-s * Math.cos(a[i]), 0, s * Math.sin(a[i])]; for (const p of [A, B, Bh, A, Bh, Ah]) vert(p, nl, cz, 0, 0, 0); for (const p of [Ah, Bh, D, Ah, D, C]) vert(p, up, cz, 0, 0, 0);
        const L0 = lim(i, s), L1 = lim(i + 1, s); for (let e = 0; e + 1 < est.length; e++) { const u0 = est[e] * s, u1 = est[e + 1] * s, f = (j, u, l) => { const q = Math.min(Math.abs(u), l) * s, hh = (e === 0 && plano ? h : 0) + relevo(j, q); return [ponto(j, q, hh + (Math.abs(u) > l ? -.02 * (Math.abs(u) - l) : 0)), norma(j, q)]; }, a0 = f(i, u0, L0), a1 = f(i + 1, u0, L1), b1 = f(i + 1, u1, L1), b0 = f(i, u1, L0); const alt = Math.abs(relevo(i, u0) - relevo(i, u1)) / ((est[e + 1] - est[e]) * LARG), cc = plano && e === 0 ? calc : alt > .55 ? bar : (par + e) % 2 ? c1 : c2; for (const p of [a0, a1, b1, a0, b1, b0]) vert(p[0], p[1], cc, 0, 0, 0); }
      }
    }
    // enfeites: moitas e pedras espalhadas, sem efeito na corrida
    const extra = []; if (!plano) for (let i = 8; i < n; i += 2) { const h = hash(i, 91); if (h > .62) { const s = hash(i, 17) > .5 ? 1 : -1, u = s * (2 + hash(i, 5) * 3.4); if (Math.abs(u) < lim(i, s) * .92) extra.push({ i, k: h > .94 ? 'pedra' : 'moita', u, e: .8 + hash(i, 7) * 1.1 }); } } const porI = new Map(); for (const e of extra) { if (!porI.has(e.i)) porI.set(e.i, []); porI.get(e.i).push(e); }
    q = { a, X, Z, Y, n, S, kv, relevo, lim, m: cel.sobe(v.subarray(0, o)), POR, porI }; mapa.set(r, q); vivos.add(new WeakRef(q)); limpa(q); return q;
  };
  // só a pista em uso fica na memória da placa de vídeo
  const vivos = new Set(), limpa = atual => { for (const w of vivos) { const q = w.deref(); if (q !== atual) { if (q?.m) { cel.solta(q.m); q.m = null; } vivos.delete(w); } } };
  const em = (q, z, u, h = 0) => { const f = Math.max(0, Math.min(q.n - 1.001, z / (q.S / K))), i = Math.floor(f), t = f - i, a = q.a[i] + (q.a[i + 1] - q.a[i]) * t, x = q.X[i] + (q.X[i + 1] - q.X[i]) * t, zz = q.Z[i] + (q.Z[i + 1] - q.Z[i]) * t, y = q.Y[i] + (q.Y[i + 1] - q.Y[i]) * t; return { x: x + Math.cos(a) * u * LARG, y: y + h + q.relevo(f, u), z: zz - Math.sin(a) * u * LARG, a, i, d: (q.Y[i + 1] - q.Y[i]) / q.S }; };

  /** Quadros demorando? A resolução do mundo cai sozinha. */
  const ritmo = () => { const agora = performance.now(), dt = agora - antes; antes = agora; if (dt > 4 && dt < 120) tempos.push(dt); if (tempos.length >= 100) { const m = tempos.sort((a, b) => a - b)[60]; tempos = []; if (m > 21 && escala > 1) escala = Math.max(1, escala * .78); } };
  const nitidez = h => Math.min(E.screen.canvas.clientHeight * (globalThis.devicePixelRatio || 1) / h || 2, escala);
  /** Chamado por Road.draw quando a pista tem tema. r.quadro3d: { base, jogador: { carro, giro, dy } }. */
  const estrada = (r, s, cam, things) => {
    if (!cel.vivo) return false; const q = traca(r); if (!q.m) { mapa.delete(r); return estrada(r, s, cam, things); } usado = true; quadros++;
    ritmo();
    const T = TEMAS[r.tema], w = s.w, h = s.h, larga = w > 300, foco = larga ? 212 : 168, PX = 84, D = foco / PX, op = r.quadro3d || {}, base = op.base ?? h * .67, pz = cam.z + r.back, j = em(q, pz, cam.x), frente = em(q, pz + 1500, 0), dir = j.a + (frente.a - j.a) * .4;
    const morro = Math.max(-70, Math.min(56, j.d * foco * .5)), hz = h * r.horizon + morro, alt = (base - hz) / PX, Dc = D + .69, C = [j.x - Math.sin(dir) * Dc, j.y + alt, j.z - Math.cos(dir) * Dc]; // o carro fica centrado em j; a traseira dele cai na linha `base`
    const grupos = new Map(), poe = (k, x, y, z, a, e, d, t = 0, ex = e, ez = e) => { const m = pega(k); let l = grupos.get(m); if (!l) grupos.set(m, l = []); const c = t ? .9 + hash(t, 3) * .2 : 1; l.push(x, y, z, a, ex, e, ez, d, c, 0, 0, hash(t, 11)); }, chapas = [], focos = [];
    const i0 = Math.max(0, Math.floor(pz / r.seg) - 14), i1 = Math.min(q.n - 1, i0 + VISTA + 14);
    const manchas = [], orc = { n: 1 }, nome = (p, o, v) => {
      if (p.label) { const c = Math.cos(dir), sn = Math.sin(dir), dx = o.x - C[0], dz = o.z - C[2], zz = dx * sn + dz * c; if (zz > .4 && zz < 16) { const kk = foco / zz; s.text(p.label, w / 2 + (dx * c - dz * sn) * kk, Math.max(42, hz - (o.y + v.alto - C[1]) * kk - 10), p.labelColor ?? 7, { align: 'center', outline: 0 }); } }
    };
    /** Um carro de verdade na pista, apontado para onde a pista vai, mais o giro dele. */
    const coloca = (c, o, giro, tom, { dy = 0, longe = false, anda = 0, vira = 0, quem: q } = {}) => { const v = carro3d(c, orc, longe); if (!v) return null; const k = T.noite ? tom : 1, a = o.a + giro; let l = grupos.get(v.m); if (!l) grupos.set(v.m, l = []); l.push(o.x, o.y + dy, o.z, a, 1, 1, 1, o.d * Math.cos(giro), k, anda / v.raio % 6.2832, Math.max(-.5, Math.min(.5, vira)), l.length * .37 % 1); senta(grupos, v, q, orc, o.x, o.y + dy, o.z, a, 1, o.d * Math.cos(giro), k); manchas.push([o, v.larg * 1.2, v.comp * .95, a]); return v; };
    let fantasma = 0; const carroNaPista = (p, z) => {
      let u = p.x; const dz = (z - pz) * K; if (p.label) { // amigo no mesmo lugar que você: aparece ao lado, sem um carro entrar no outro
        const du = u - cam.x, f = Math.max(0, 1 - Math.max(0, Math.abs(dz) - 1.3) / 1.3) * Math.max(0, 1 - Math.max(0, Math.abs(du) - .2) / .3); u += f * [-.28, .28, -.56, .56, -.84][fantasma++ % 5]; }
      const o = em(q, z, u); let vira = p.giro || 0; if (p.giro === undefined && p.v) { const m = passo.get(p) || { x: p.x, g: 0 }; m.g += (Math.max(-.15, Math.min(.15, Math.atan2((p.x - m.x) * LARG, Math.abs(p.v) * K || .1))) * Math.sign(p.v) - m.g) * .2; m.x = p.x; passo.set(p, m); vira = m.g; }
      if (dz < 7) orc.n = Math.max(orc.n, 1); const v = coloca(p.carro, o, vira + (p.vem ? Math.PI : 0), 1.5, { longe: dz > 6.2, anda: z * K * (p.vem ? -1 : 1), vira: vira * 1.6, quem: p.v === undefined && !p.label && !p.vem ? null : p.carro.quem || sorteia(p.carro) }); if (v) nome(p, o, v);
    };
    const objeto = (p, z, solto) => {
      if (p.carro) { carroNaPista(p, z); return; } const u = p.x, tipo = p.img.tres || nomes.get(p.img), o = em(q, z, u, (p.lift || 0) * K); if (Math.abs(u) > q.lim(o.i, Math.sign(u)) * .97 && !solto) return; const e = (p.size || 800) / (REF[tipo] || 1000), t = solto ? 0 : Math.floor(z);
      if (tipo === 'predio') { const k = Math.floor(hash(o.i, u > 0 ? 3 : 8) * PREDIOS.length), f = Math.sign(u); poe('predio' + k, o.x + Math.cos(o.a) * f * .6, o.y, o.z - Math.sin(o.a) * f * .6, o.a + (hash(o.i, 5) > .5 ? 0 : Math.PI), .85 + hash(o.i, 6) * .4, o.d, t, 1, 1); return; }
      if (tipo === 'poste' || tipo === 'lampiao') { const f = u > 0 ? 0 : Math.PI, L = tipo === 'poste' ? .78 : .38; poe(tipo, o.x, o.y, o.z, o.a + f, e, f ? -o.d : o.d, 0); if (T.noite) focos.push([o.x - Math.cos(o.a) * Math.sign(u) * L * 1.6, o.y, o.z + Math.sin(o.a) * Math.sign(u) * L * 1.6, tipo === 'poste' ? 2.5 : 1.9]); return; }
      if (tipo === 'grade') { poe(tipo, o.x, o.y, o.z, o.a + (u > 0 ? 0 : Math.PI), 1, u > 0 ? o.d : -o.d, 0); return; } if (tipo === 'moeda') { poe(tipo, o.x, o.y + .06, o.z, E.frame * .08 + z * .001, e, o.d); return; }
      if (tipo === 'portico') { poe(tipo, o.x, o.y, o.z, o.a, 1, o.d, t, LARG / 2, 1); return; }
      if (tipo) { const v = !solto && hash(t, 2) > .5; poe(tipo, o.x, o.y, o.z, o.a + (v ? Math.PI : 0), e, v ? -o.d : o.d, solto ? 0 : t); return; }
      if (placas.has(p.img)) { const W = p.size * K * 1.15, H = W * p.img.h / p.img.w; for (const x of W > .5 ? [-.36, .36] : [0]) poe('placa', o.x + Math.cos(o.a) * x * W, o.y, o.z - Math.sin(o.a) * x * W, o.a, 1, o.d); chapas.push({ img: p.img, x: o.x, y: o.y + .3, z: o.z, w: W, h: H, giro: o.a, vira: true, flipX: p.flipX }); return; }
      // o que não tem modelo fica como sprite em pé
      const W = p.size * K; chapas.push({ img: p.img, x: o.x, y: o.y - .012, z: o.z, w: W, h: W * p.img.h / p.img.w, giro: 0 }); manchas.push([o, W * 1.02, W * .44, o.a]);
    };
    s.px.fill(VAZIO); const eu = op.jogador; if (eu) { orc.n = 2; orc.eu = 1; const v = coloca(eu.carro, j, eu.giro, 1.75, { dy: (eu.dy || 0) / 140, anda: pz * K, vira: eu.giro * 1.5, quem: m3.piloto?.() || 'comprador' }); orc.n = 1; orc.eu = 0; if (v) { // onde as rodas de trás e o escapamento caem na tela: fumaça e nitro saem dali
      const a = j.a + eu.giro, c = Math.cos(a), sn = Math.sin(a), cd = Math.cos(dir), sd = Math.sin(dir), na = (lx, lz, ly) => { const dx = j.x + lx * c + lz * sn - C[0], dz = j.z + lz * c - lx * sn - C[2], k = foco / Math.max(.3, dx * sd + dz * cd); return [w / 2 + (dx * cd - dz * sd) * k, hz - (j.y + ly + lz * j.d - C[1]) * k]; }; m3.rodas = [-1, 1].map(q => na(q * v.larg * .4, -v.comp * .33, .02)); m3.escape = [-1, 1].map(q => na(q * v.larg * .26, -v.comp * .5, .1)); m3.topo = na(0, 0, v.alto)[1]; } } for (let i = i0; i <= i1; i++) { for (const p of r.segs[i].props) objeto(p, i * r.seg, false); for (const e of q.porI.get(i) || []) { const o = em(q, i * r.seg, e.u); poe(e.k, o.x, o.y, o.z, o.a, e.e, o.d, i); } }
    for (const p of things) if (p.z < (i1 - 1) * r.seg && !p.dead) objeto(p, p.z, true);
    for (const [o, w, c, a] of manchas) poe('mancha', o.x, o.y, o.z, a, 1, o.d * Math.cos(a - o.a), 0, w, c);
    // sobrou folga? adianta o modelo de perto de quem ainda vai aparecer
    if (orc.n > 0) for (const p of things) if (p.carro && !p.dead && p.z > pz && temModelo(p.carro.m) && !frota.has(visual.chave(p.carro))) { carro3d(p.carro, orc, false); break; }
    const rumo = j.a + (eu?.giro || 0); luzes.fill(0); if (T.noite) focos.map(f => [f, Math.hypot(f[0] - j.x, f[2] - j.z) - ((f[0] - j.x) * Math.sin(dir) + (f[2] - j.z) * Math.cos(dir)) * .4]).sort((a, b) => a[1] - b[1]).slice(0, 8).forEach(([f], i) => luzes.set(f, i * 4));
    const n = q.POR;
    const ok = cel.quadro({ w, h, escala: nitidez(h), cam: { pos: C, yaw: dir, foco, hz }, tema: T, fixas: [{ m: q.m, de: i0 * n, n: (i1 - i0) * n }], grupos, chapas, luzes, jogador: { pos: [j.x + Math.sin(rumo) * .42, j.y, j.z + Math.cos(rumo) * .42], dir: [Math.sin(rumo), 0, Math.cos(rumo)] }, tempo: E.frame, pal, fade: s.fade }); return ok;
  };
  M.mancha ??= () => { const m = new Malha(), n = 16; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; m.tri([0, .008, 0], [Math.cos(a) * .5, .008, Math.sin(a) * .5], [Math.cos(b) * .5, .008, Math.sin(b) * .5], '#1b1934', 4, [0, 1, 0]); } return m; };
  /**
   * Câmera solta, para a cidade. cam: { x, y, z, yaw, foco, hz }. fixas: modelos sem sombra. inteiros: modelos com sombra, uma cópia no lugar de origem.
   * objetos: [[modelo, x, y, z, ângulo, escala]]. carros: [{ c, x, z, a, y, tom, e }]. figuras: [{ img, x, y, z, w, h, preso }]. Devolve na(x, y, z) → [x, y, distância] na tela, ou null.
   */
  const variantes = new Map(), livre = (s, { cam, tema, alcance, longe = 90, perto = .15, claro = 0, sil = 1, fixas = [], inteiros = [], objetos = [], carros = [], figuras = [], focos = [], farol, sombra = true, corta = 0 }) => {
    if (!cel.vivo) return null; usado = true; quadros++; ritmo(); const kt = tema + alcance + sombra; let T = variantes.get(kt); if (!T) variantes.set(kt, T = { ...TEMAS[tema], alcance, vias: 2, ...(sombra ? {} : { sombra: null }) }); const w = s.w, h = s.h, cd = Math.cos(cam.yaw), sd = Math.sin(cam.yaw);
    const na = (x, y, z) => { const dx = x - cam.x, dz = z - cam.z, zz = dx * sd + dz * cd, k = cam.foco / Math.max(.01, zz); return [w / 2 + (dx * cd - dz * sd) * k, cam.hz - (y - cam.y) * k, zz]; };
    const grupos = new Map(), bota = (m, x, y, z, a, e, t = 1, id = 0, ex = e, ez = e, rod = 0, est = 0) => { let l = grupos.get(m); if (!l) grupos.set(m, l = []); l.push(x, y, z, a, ex, e, ez, 0, t, rod, est, id); }; for (const k of inteiros) bota(pega(k), 0, 0, 0, 0, 1);
    const vis = (x, z, r) => { const dx = x - cam.x, dz = z - cam.z, zz = dx * sd + dz * cd; return zz > -r && zz < alcance[1] + r && Math.abs(dx * cd - dz * sd) < (w / 2 / cam.foco) * Math.max(zz, 0) + r; };
    for (const [k, x, y, z, a, e] of objetos) if (vis(x, z, 2)) bota(pega(k), x, y, z, a, e, 1, (x * 7.3 + z * 3.1) % 1); const orc = { n: 1 }; for (const q of carros) { if (!vis(q.x, q.z, 2)) continue; const e = q.e || 1, px = 1.3 * e * cam.foco / Math.max(.3, Math.hypot(q.x - cam.x, q.z - cam.z, cam.y)), eu = q.eu && px > 20; orc.eu = eu; if (eu) orc.n = 2; const v = carro3d(q.c, orc, px < 44 && !eu); if (!v) continue; q.alto = v.alto; q.larg = v.larg; q.comp = v.comp; const tm = T.noite ? q.tom || 1.5 : 1; bota(v.m, q.x, q.y || 0, q.z, q.a, e, tm, grupos.get(v.m)?.length * .37 % 1 || 0, e, e, (q.rod ?? q.x * Math.sin(q.a) + q.z * Math.cos(q.a)) / v.raio % 6.2832, q.est || 0); if (q.quem) senta(grupos, v, q.quem === true ? sorteia(q.c) : q.quem, orc, q.x, q.y || 0, q.z, q.a, e, 0, tm); orc.eu = 0; bota(pega('mancha'), q.x, .004, q.z, q.a, 1, 1, 0, v.larg * 1.2 * e, v.comp * .95 * e); }
    s.px.fill(VAZIO); luzes.fill(0); if (T.noite) focos.map(f => [f, Math.hypot(f[0] - (farol?.x ?? cam.x), f[2] - (farol?.z ?? cam.z))]).sort((a, b) => a[1] - b[1]).slice(0, 8).forEach(([f], i) => luzes.set(f, i * 4)); const fa = farol?.a || 0;
    cel.quadro({ w, h, escala: nitidez(h), cam: { pos: [cam.x, cam.y, cam.z], yaw: cam.yaw, foco: cam.foco, hz: cam.hz }, tema: T, fixas: fixas.map(k => ({ m: pega(k) })), grupos, chapas: figuras.map(f => ({ img: f.img, x: f.x, y: f.y, z: f.z, w: f.w, h: f.h, giro: f.giro || 0, vira: !!f.preso, flipX: f.flipX, proprio: f.brilha ? .5 : 0 })), luzes, jogador: farol ? { pos: [farol.x + Math.sin(fa) * .42, 0, farol.z + Math.cos(fa) * .42], dir: [Math.sin(fa), 0, Math.cos(fa)] } : { pos: [0, 0, -9e3], dir: [0, 0, -1] }, tempo: E.frame, pal, fade: s.fade, perto, longe, claro, sil, corta }); return na;
  };
  /** Registra um modelo novo pelo nome. */
  const modela = (k, f) => { M[k] ??= f; };
  const m3 = { estrada, livre, modela, rodas: null, escape: null, topo: 0, get cel() { return cel; }, get escala() { return escala; }, set escala(v) { escala = v; tempos = []; }, ligado: true,
    /** Fim do quadro: some com o mundo se nenhuma pista foi desenhada. */
    fecha() { if (!usado) cel.esconde(); usado = false; } }; return m3;
}
