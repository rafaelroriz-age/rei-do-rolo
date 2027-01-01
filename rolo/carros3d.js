// Os carros das pistas em 3D: cada modelo é esculpido a partir do contorno medido no desenho de lado (rolo/perfis.js)
// e da ficha abaixo. Pintura, peças, preparação e batidas aparecem no modelo, como na garagem.
// Medidas em pixels do desenho: x da traseira para a frente, y do chão para cima, z do meio para o lado.
import { TUNING } from './tuning.js';
import { Malha, cor3 } from '../motor/cel.js';
import { PERFIS } from './perfis.js';
import { RODAS, KIT } from './carrocerias.js';

const ESC = 1 / 87, lin = (a, b, t) => a + (b - a) * t, prende = (v, a, b) => Math.max(a, Math.min(b, v));
/** Comprimento de um carro nas unidades da pista: é a distância em que dois para-choques se encostam. DO_LADO: abaixo disso os carros estão emparelhados. */
export const COMPRIDO = 1330, DO_LADO = 900;
/** Meia largura das pistas, nas unidades da estrada: cabem quatro carros lado a lado, com folga. LADO: distância lateral em que dois carros se tocam. */
export const PISTA = 2700, LADO = .245;
/** Dois carros se tocando: um afasta o outro aos poucos. Devolve 0 (nada), 1 (lado a lado), 2 (p bateu atrás de o) ou 3 (o bateu atrás de p). */
export const encosta = (p, o) => { const dz = o.z - p.z, dx = p.x - o.x, sobra = LADO - Math.abs(dx); if (Math.abs(dz) >= COMPRIDO || sobra <= 0) return 0; const s = Math.sign(dx) || 1, q = Math.min(.018, sobra * .3 + .002); p.x += s * q; o.x -= s * q; return Math.abs(dz) < DO_LADO || sobra < .06 ? 1 : dz > 0 ? 2 : 3; };
/** Empurrão que se espalha por alguns quadros, em vez de um pulo. */
export const empurra = p => { const q = (p.emp || 0) * .18; p.x += q; p.emp = Math.abs(p.emp || 0) < .004 ? 0 : p.emp - q; };
const TINTA3D = { vermelho: '#cf3530', laranja: '#f0862a', amarelo: '#f4c22f', verde: '#38a463', azul: '#2f6fc4', roxo: '#7a55b0', branco: '#f2f3f6', preto: '#383a44' };
const VIDRO = '#3d5166', BRILHO = '#8fb0c4', PRETO = '#1b1b26', BORRACHA = '#25252f', PRATA = '#c3c8d2', LANT = '#e2322e', FAROL = '#fff4cf', PLACA = '#e9ebf0', CROMO = '#d9dee8', PLAST = '#3a3b46';
/**
 * cor: tinta de fábrica. l: meia largura. r: cantos (0 caixote, 1 redondo). t: aperto do teto. tr: lanternas [de, até, topo, base] em fração da traseira;
 * trr: lanternas redondas. f: farol ('q' quadrado, 'a' afilado, 'r' redondo, 'o' oval). pc: para-choque. saia: plástico em volta. teto/capo: outra cor.
 * asa: [altura acima da tampa, cor]. abinha: defletor no teto. aro: cor da roda. faixas: par de listras no meio. anca: para-lama saltado.
 */
const FICHA = {
  h1: { cor: '#c9362f', r: .1, f: 'q', tr: [.58, .9, .5, .6], pc: PLAST, friso: 1 },
  c4: { cor: '#d3cabb', r: .1, f: 'q', tr: [.5, .97, .48, .6], pc: PLAST, friso: 1, meio: PRETO },
  h3: { cor: '#35a5b0', r: .9, f: 'o', tr: [.72, .95, .42, .56], teto: '#f1f3f6', l: 25 },
  h2: { cor: '#f2b72c', r: .7, f: 'a', tr: [.66, .97, .42, .6], abinha: 1, aro: '#3a3a46', anca: 1.5 },
  c5: { cor: '#c9322c', r: .4, f: 'q', tr: [.42, .88, .45, .54], meio: PRETO, rabo: 1 },
  s4: { cor: '#2f68b8', r: .8, f: 'a', tr: [.52, .92, .42, .51], aberto: 1, arco: 1, aro: '#6a6f7c', anca: 1.5 },
  h4: { cor: '#f1f2f5', r: .4, f: 'q', tr: [.66, .97, .42, .6], abinha: 2.4, rali: ['#2f62b8', '#d8382f'], num: 1, anca: 2 },
  c2: { cor: '#eef0f5', r: .6, f: 'a', tr: [.45, .97, .42, .56], capo: '#2d2e38', asa: [11, PRETO], aro: '#c98a3c', anca: 1 },
  alv: { de: 'c2', cor: '#eef0f5', r: .6, f: 'a', tr: [.45, .97, .42, .56], asa: [4, PRETO, .7], aro: '#b9bec9' },
  c1: { cor: '#24488f', r: .35, f: 'r', tr: [.4, .92, .47, .57], pc: CROMO, faixas: '#f2f3f6', scoop: PRATA, l: 27, anca: 1 },
  h5: { cor: '#4a5362', r: .7, f: 'a', tr: [.55, .99, .36, .5], abinha: 1.6, aro: '#58d468', anca: 3, neon: '#58d468' },
  c3: { cor: '#1f8a70', r: .8, f: 'a', tr: [.5, .97, .42, .57], anca: 2, l: 27 },
  s2: { cor: '#d33a2e', r: .8, f: 'a', trr: [.5, .78], meio: PRETO, asa: [9, '#d33a2e'], aro: '#33333e', anca: 3, l: 28, saia: PRATA, saiaFina: 1 },
  s1: { cor: '#ef6a28', r: .3, f: 'q', trr: [.56, .82], meio: PRETO, asa: [10, '#ef6a28'], anca: 2.5, l: 29, motor: 1, t: .72 },
  s5: { cor: '#8fbf30', r: .8, f: 'a', tr: [.42, .92, .48, .55], asa: [9, PRETO], aro: '#33333e', anca: 3, l: 28, num: 1, teto: PRETO, motor: 1, t: .72 },
  s3: { cor: '#41407a', r: .8, f: 'a', tr: [.42, .95, .44, .5], asa: [8, '#23222f'], aro: '#2c2c38', anca: 3, l: 28, teto: '#2a2946', motor: 1, neon: '#3fd0d8', t: .7 },
  k9: { cor: '#2f9fa8', r: .8, f: 'o', tr: [.72, .94, .45, .63], l: 23 }, x8: { cor: '#93b4c6', r: .05, f: 'q', tr: [.5, .92, .5, .62], pc: PLAST, friso: 1, meio: PLAST },
  u8: { cor: '#e9e0cc', r: .05, f: 'q', tr: [.76, .97, .5, .7], pc: PLAST, prancha: 1 }, p9: { cor: '#1f7050', r: .5, f: 'a', tr: [.62, .92, .47, .6] },
  x9: { cor: '#c92d2c', r: .8, f: 'o', tr: [.7, .95, .46, .62] }, e9: { cor: '#1d7050', r: .7, f: 'a', tr: [.46, .9, .49, .58], meio: PLAST, rabo: 1 },
  k0: { cor: '#c9ccd2', r: .7, f: 'a', tr: [.75, .98, .37, .6], abinha: 1 }, e8: { cor: '#cf2f2c', r: .4, f: 'q', tr: [.3, .92, .48, .58], rabo: 1 },
  x0: { cor: '#2a5cab', r: .7, f: 'a', tr: [.55, .95, .42, .55], abinha: 1 }, pa: { cor: '#d8b78c', r: .4, f: 'a', tr: [.74, .97, .48, .7], pc: PLAST, saia: PLAST, rack: 1 },
  p0: { cor: '#f4b72c', r: .7, f: 'a', tr: [.55, .95, .42, .55], abinha: 1, saia: PRETO, saiaFina: 1 }, k1: { cor: '#f0f1f4', r: .7, f: 'a', tr: [.5, .92, .46, .55], abinha: 1.4, saia: PRETO, saiaFina: 1 },
  j1: { cor: '#2f6ab5', r: .5, f: 'a', tr: [.35, .88, .41, .51], asa: [6, 0], anca: 1 }, j2: { cor: '#cf2e2a', r: .8, f: 'o', tr: [.35, .88, .44, .53], asa: [10, 0, .92], anca: 1.5 },
  j3: { cor: '#f2b824', r: .9, f: 'a', tr: [.3, .88, .4, .5], asa: [4, PRETO, .8], anca: 1.5, t: .74 }, j4: { cor: '#eceef2', cima: '#33353d', r: .5, f: 'a', tr: [.3, .88, .4, .49], meio: PRETO, asa: [4, '#33353d', .9], motor: 1 },
  j5: { cor: '#eef1f6', r: .4, f: 'o', tr: [.5, .94, .42, .56], asa: [10, 0], aro: '#c98a3c', rali: ['#2a62b8', '#2a62b8'], scoop: 1, anca: 1 }, j6: { cor: '#f1efe6', r: .5, f: 'a', tr: [.6, .96, .42, .57], abinha: 1.3, labio: LANT },
  n1: { cor: '#2f86bd', r: .6, f: 'a', tr: [.78, .97, .25, .6] }, n2: { cor: '#3c424e', r: .5, f: 'a', tr: [.78, .97, .25, .55], saia: '#25262e', rack: 1, l: 27 },
  n3: { cor: '#b5bcc6', r: .6, f: 'a', tr: [.55, .97, .42, .56], aro: '#4a4e5a' }, n4: { cor: '#93a98c', r: .5, f: 'a', tr: [.76, .96, .3, .57], saia: '#25262e', teto: '#25262e', l: 27 },
  n5: { cor: '#f0f2f5', r: .7, f: 'a', tr: [.5, .97, .4, .55], aro: '#33343e', meio: PLAST, anca: 1.5 }, n6: { cor: '#d2b28a', r: .6, f: 'a', tr: [.78, .97, .25, .58], saia: '#33343e', rack: 1, aro: '#4a4e5a' },
  r1: { cor: '#2a5596', r: 0, f: 'q', tr: [.8, .98, .35, .64], pc: PRETO, t: .9 }, r2: { cor: '#3a9cab', r: .7, f: 'r', tr: [.74, .92, .48, .6], pc: CROMO, l: 24 },
  r3: { cor: '#eff1f4', r: .1, f: 'r', tr: [.7, .96, .42, .62], anca: 1.5 }, r4: { cor: '#f3c42a', baixo: '#2f7d3c', r: .5, f: 'q', trr: [.7], motor: 1, aro: '#d9a83c', rabo: 1.6, anca: 1.5, t: .72, l: 27 },
  r5: { cor: '#d8472a', r: .5, f: 'r', tr: [.4, .88, .46, .57], pc: CROMO, l: 25, aro: '#4a4e5a', meio: PRETO }, r6: { cor: '#e0a030', r: .1, f: 'r', tr: [.45, .88, .5, .61], pc: CROMO, l: 24 },
  r7: { cor: '#2a5eb0', r: .4, f: 'r', tr: [.4, .9, .47, .56], pc: CROMO, faixas: '#f2f3f6', l: 27, anca: 1.5 }, r8: { cor: '#b0252a', r: .3, f: 'r', tr: [.42, .84, .45, .57], pc: CROMO, l: 26, triplo: 1 },
  r9: { cor: '#1f5e40', r: .1, f: 'q', tr: [.86, .99, .42, .64], pc: CROMO, cacamba: 1, l: 29, t: .86 }, r10: { cor: '#dc9440', r: .3, f: 'a', tr: [.84, .99, .4, .62], pc: PRETO, cacamba: 1, abas: PLAST, l: 28, t: .84, anca: 2.5, aro: '#5a4a3e' },
  r11: { cor: '#aab4c2', r: .9, f: 'a', tr: [.35, .92, .4, .51], asa: [7, 0], anca: 1.5, t: .74 }, r12: { cor: '#b8dc5a', baixo: '#3fa89a', r: .8, f: 'a', tr: [.3, .92, .41, .5], aro: '#33343e', teto: '#23242e' },
  // folhas dos ícones (t) e dos hot hatches e lendas de rali (m)
  t1: { cor: '#2a3f86', r: .8, f: 'a', tr: [.55, .95, .42, .55], abinha: 1 }, t2: { cor: '#1f5e40', r: .35, f: 'q', tr: [.4, .92, .46, .57], meio: PRETO },
  t3: { cor: '#d9932e', r: .15, f: 'r', tr: [.45, .9, .48, .6], pc: CROMO, l: 24 }, t4: { cor: '#f2f3f6', r: .6, f: 'a', tr: [.5, .95, .42, .55], asa: [9, 0], anca: 1.5, aro: '#9a9fac' },
  t5: { cor: '#2b2c34', r: .35, f: 'q', tr: [.15, .92, .48, .58], l: 27, scoop: '#1b1b26', anca: 1, rabo: 1 }, t6: { cor: '#aeb9c8', r: .8, f: 'a', tr: [.35, .92, .42, .53], asa: [4, 0, .8], anca: 1 },
  t7: { cor: '#56c2ae', r: .9, f: 'o', tr: [.72, .94, .42, .58], l: 23 }, t8: { cor: '#c9252a', r: .5, f: 'a', tr: [.2, .95, .42, .54], meio: PRETO, motor: 1, t: .72, l: 28 },
  t9: { cor: '#eef0f4', r: .8, f: 'a', tr: [.4, .95, .44, .52], asa: [10, PRETO], motor: 1, t: .7, l: 29, anca: 3, aro: '#2c2c38', teto: '#23222f' },
  t10: { cor: '#d9cbb0', baixo: '#3a3740', r: .8, f: 'o', trr: [.5, .78], motor: 1, t: .7, l: 29, anca: 3, aro: '#33343e', teto: '#2c2a30' },
  t11: { cor: '#2a63c0', r: .7, f: 'a', tr: [.55, .95, .4, .54], abinha: 1.8, aro: '#33343e', anca: 2 }, t12: { cor: '#2a63c0', r: .6, f: 'a', tr: [.5, .93, .42, .55], asa: [10, 0], scoop: 1, aro: '#d9a83c', anca: 1.5 },
  m1: { cor: '#c9322c', r: .7, f: 'a', tr: [.5, .95, .4, .52], abinha: 1 }, m2: { cor: '#2a63c0', r: .7, f: 'a', tr: [.5, .95, .4, .52], abinha: 1.4, aro: '#33343e', saia: PRETO, saiaFina: 1 },
  m3: { cor: '#f0f1f4', r: .7, f: 'a', tr: [.5, .95, .4, .52], abinha: 1.2, linha: '#e0503f' }, m4: { cor: '#c02a2a', r: .15, f: 'q', tr: [.5, .93, .46, .6], pc: PLAST, friso: 1 },
  m5: { cor: '#f4c22f', r: .85, f: 'a', tr: [.6, .95, .42, .55], teto: '#23242e' }, m6: { cor: '#a9744a', r: .75, f: 'a', tr: [.55, .97, .38, .5], saia: '#25262e', anca: 1 },
  m7: { cor: '#f0f2f5', r: .6, f: 'a', tr: [.6, .97, .36, .5], rack: 1 }, m8: { cor: '#eef0f3', r: .2, f: 'r', tr: [.6, .95, .4, .6], rali: ['#d8382f', '#d8382f'], num: 1, asa: [8, '#eef0f3'], anca: 2.5, l: 28 },
  m9: { cor: '#eef0f3', baixo: '#2f7d4c', r: .5, f: 'q', trr: [.7], motor: 1, aro: '#d9a83c', rabo: 1.4, anca: 1.5, t: .72, l: 27 },
  m10: { cor: '#f0f2f5', r: .3, f: 'q', tr: [.4, .92, .46, .58], rali: ['#d8382f', '#d8382f'], motor: 1, rabo: 1.5, anca: 1.5, t: .76 },
  m11: { cor: '#f4c22f', r: .85, f: 'o', tr: [.72, .95, .4, .6], teto: '#23242e', l: 25, saia: PLAST, saiaFina: 1 }, m12: { cor: '#8a8f99', r: .75, f: 'a', tr: [.55, .95, .38, .5], aro: '#33343e', anca: 2, abinha: 1 },
  // montados a partir de outros
  lig: { de: 'h2', cor: '#eeeff3', r: .7, f: 'a', tr: [.66, .97, .42, .6], aro: '#3a3a46', caixas: 1, bau: '#f5cf6a' }, tax: { de: 'c4', cor: '#f5bf35', r: .1, f: 'q', tr: [.5, .97, .48, .6], pc: PLAST, meio: PRETO, xadrez: 1, taxi: 1 },
  per: { de: 'c4', cor: '#cc2f33', r: .1, f: 'q', tr: [.5, .97, .48, .6], pc: PLAST, friso: 1, meio: PRETO, perua: 1, t: .88 }, pic: { de: 'c4', cor: '#3a70b8', r: .1, f: 'q', tr: [.7, .97, .5, .64], pc: PLAST, friso: 1, cacamba: 1, corta: 47, t: .86 },
  gts: { de: 'h1', cor: '#3a3a42', r: .1, f: 'q', tr: [.58, .9, .5, .6], pc: '#25252d', linha: '#f0654f', asa: [6, PRETO, .9], aro: '#f0a63c' }, vol: { de: 'h3', cor: '#2f66b5', r: .9, f: 'o', tr: [.72, .95, .42, .56], teto: '#cfe2f6', l: 25, raio: '#ffd97a' },
  via: { de: 'c2', cor: '#f1f3f7', r: .6, f: 'a', tr: [.45, .97, .42, .56], porta: '#1d1f2e', giro: 1, aro: '#8d929e' }, jip: { de: 'h1', cor: '#2f9a55', r: .1, f: 'q', tr: [.62, .92, .42, .54], pc: PLAST, saia: PLAST, sobe: 7, roda: 13.5, estepe: 1, rack: 1, l: 27 },
  con: { de: 'c1', cor: '#c3262c', r: .35, f: 'r', tr: [.4, .92, .47, .57], pc: CROMO, scoop: PRATA, faixas: '#f2f3f6', l: 27, aberto: 1 }, dra: { de: 'c1', cor: '#6a35a0', r: .35, f: 'r', tr: [.4, .92, .47, .57], pc: CROMO, faixas: '#f2f3f6', l: 27, asa: [11, '#ffcf4a'], soprador: 1, pneuzao: 1 },
  big: { de: 'c4', cor: '#ee7433', r: .1, f: 'q', tr: [.7, .97, .5, .64], pc: PLAST, cacamba: 1, corta: 47, sobe: 17, roda: 19, l: 27, t: .86 }, lim: { de: 'c3', cor: '#24262f', r: .8, f: 'a', tr: [.5, .97, .42, .57], estica: 38, l: 27 },
};
const VAN = { t: [126, 58], tras: [[1, 27], [3, 26]], alto: [[3.5, 10], [6, 3], [45, 1.5], [82, 2.5], [94, 13]], frente: [[104, 25], [110, 27], [116, 28], [121, 30], [123, 33], [125, 34]], cinto: 26, janela: 76, colunas: [] };
FICHA.van = { cor: '#e6e3da', r: .1, f: 'q', tr: [.85, .99, .47, .66], pc: PLAST, saia: '#a9adb6', t: .93, l: 27, van: 1, ferrugem: 1 };

/** O contorno de um modelo, com os cortes dos montados. */
function perfil(m, F) {
  if (m === 'van') return { P: VAN, rodas: [[26, 46, 11], [100, 46, 11]] };
  const b = F.de || m, P = structuredClone(PERFIS[b]); let R = RODAS[b].map(q => [...q]);
  if (F.perua) { P.tras = [[1, 21], [5, 18]]; P.alto = [[7, 9], [10, 1], [45, 0], P.alto[3], P.alto[4]]; P.janela = 11; P.colunas = [27, 49]; }
  if (F.corta) { P.tras = [[1, 21], [F.corta - 1, 21]]; P.alto = [[F.corta, 10], [F.corta + .6, 1], [60, 0], P.alto[3], P.alto[4]]; P.janela = F.corta + 3; P.colunas = []; }
  if (F.estica) { const n = F.estica, vai = l => l.map(([x, y]) => [x + n, y]); P.t[0] += n; P.alto = [P.alto[0], P.alto[1], ...vai(P.alto.slice(2))]; P.frente = vai(P.frente); P.colunas = [47, 67, 86]; R[1][0] += n; }
  return { P, rodas: R };
}
const ruido = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const nivel = v => !v || v < 12 ? 0 : v < 38 ? 1 : v < 70 ? 2 : 3;
const escurece = (c, k) => cor3(c).map(v => Math.min(1, v * k));

/** Esculpe o carro. c: { m, cor, pecas, uso }. preparado: carro com a preparação completa. Devolve { malha, alto, larg, comp } nas medidas do mundo. */
const CARBONO = '#2e3040', RODAS3D = { 1: ['#dfe4ee', 5, .34], 2: ['#e6c27a', 14, .06], 3: ['#f4f5f8', 5, .2], 4: ['#c9ced9', 6, .24], 5: ['#565a68', 12, .08], 6: ['#3c404c', 8, .17] };
export function esculpe(c, preparado = false) {
  const m = c.m === 'alv' && preparado ? 'c2' : c.m, F = FICHA[m], { P, rodas } = perfil(m, F), pecas = c.pecas || [], kit = preparado && KIT[m] || {}, [L, Hp] = P.t, tv = {}, tem = k => pecas.includes(k), H = Hp - (rodas[0][1] + rodas[0][2] - Hp > 0 ? 0 : 0);
  const chao = Math.max(...rodas.map(q => q[1] + q[2])), Y = y => chao - y; // y do desenho → altura do chão
  for (const k of pecas) if (TUNING[k]?.v) tv[TUNING[k].slot] = TUNING[k].v;
  const sobe = (F.sobe || 0) - (tem('p_rebaixa') || tem('k_coil') || preparado ? 2.5 : 0), rR = F.roda || 0;
  const cor = (c.cor && TINTA3D[c.cor]) || F.cor, pinta = q => q === F.cor || q === 0 ? cor : q, meia = F.l || 26, aperta = F.t || (F.r < .3 ? .84 : .79), red = F.r, dano = ['f', 'l', 't'].map(k => nivel(c.uso?.[k]));
  const teto = c.cor && F.teto && !['#f1f3f6', '#cfe2f6'].includes(F.teto) ? F.teto : F.teto || F.cima || cor, cima = F.cima && !c.cor ? F.cima : cor, baixo = c.cor ? null : F.baixo;
  const mal = new Malha();
  /* ---- utilidades de malha ---- */
  const mundo = p => [p[2] * ESC, p[1] * ESC, (p[0] - L / 2) * ESC];
  /** Uma pele: grade de pontos com normais suaves, menos nas quinas. fora: para que lado ela olha. */
  const pele = (g, q, fora, tipo = 0, quina = .8) => {
    const n = g.length - 1, k = g[0].length - 1, fn = Array.from({ length: n }, () => []), dir = typeof fora === 'function' ? fora : () => fora;
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = g[i][j], b = g[i + 1][j], d = g[i + 1][j + 1], e = g[i][j + 1], u = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], w = [e[0] - b[0], e[1] - b[1], e[2] - b[2]]; let v = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...v); if (l < 1e-5) { fn[i][j] = null; continue; } const f = dir(a, d), s = (v[0] * f[0] + v[1] * f[1] + v[2] * f[2] < 0 ? -1 : 1) / l; fn[i][j] = v.map(z => z * s); }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const f = fn[i][j], cc = typeof q === 'function' ? q(i, j) : q; if (!f || !cc) continue; const C = cor3(cc), N = (y, x) => { let s = [0, 0, 0]; for (const [a, b] of [[y - 1, x - 1], [y - 1, x], [y, x - 1], [y, x]]) { const h = fn[a]?.[b]; if (h && h[0] * f[0] + h[1] * f[1] + h[2] * f[2] > quina) s = [s[0] + h[0], s[1] + h[1], s[2] + h[2]]; } const l = Math.hypot(...s) || 1; return [s[2] / l, s[1] / l, s[0] / l]; };
      const V = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]; for (const t of [0, 1, 2, 0, 2, 3]) { const [y, x] = V[t]; mal.vert(mundo(g[y][x]), N(y, x), C, tipo); } }
  };
  const caixa = (x0, x1, y0, y1, z0, z1, q, { tipo = 0, topo } = {}) => { const e = ESC; mal.caixa((z0 + z1) / 2 * e, y0 * e, ((x0 + x1) / 2 - L / 2) * e, Math.abs(z1 - z0) * e, (y1 - y0) * e, (x1 - x0) * e, q, { tipo, topo }); };
  /** De a até b passando por todos os nós da malha de baixo, para o adesivo não afundar nem boiar. */
  const cortes = (a, b, nos) => { const x0 = Math.min(a, b), x1 = Math.max(a, b), l = [x0, ...nos.filter(x => x > x0 + .01 && x < x1 - .01), x1]; return a > b ? l.reverse() : l; };
  const passos = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lin(a, b, i / n));
  const linha = pts => x => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return lin(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0] || 1)); return pts.at(-1)[1]; };

  /* ---- medidas da carroceria ---- */
  const ergue = l => l.map(([x, y]) => [x, Y(y) + sobe]), tras = ergue(P.tras), frente = ergue(P.frente), alto = ergue(P.alto), cinto = Y(P.cinto) + sobe, tb = tras.at(-1)[0], wb = frente[0][0], aberto = !!F.aberto;
  const topoPts = aberto ? [...tras.filter(q => q[0] < 40), [Math.max(41, tb), Math.min(cinto, tras.at(-1)[1])], [wb - 2, cinto], ...frente] : [...tras, ...(F.cacamba ? [[tb + .5, cinto]] : [[tb + 5, Math.max(cinto - 1, Math.min(cinto, tras.at(-1)[1]))]]), [wb - 6, cinto], ...frente], topo = linha(topoPts);
  const arcos = rodas.map(([x, , r], i) => { const q = (rR || (F.pneuzao && !i ? 13 : r)); return { x, y: q, r: q, R: q + (F.sobe ? 2.5 : 1.7) + (preparado ? .3 : 0) }; }), sill = (F.sobe ? arcos[0].r * .85 : 6.5) + Math.max(sobe, -2.5) * (F.sobe ? .4 : 1);
  const piso = x => sill + (x < 14 ? (14 - x) * .22 : x > L - 10 ? (x - L + 10) * .12 : 0), arco = x => { let y = 0; for (const a of arcos) { const d = Math.abs(x - a.x); if (d < a.R) y = Math.max(y, a.y + Math.sqrt(a.R * a.R - d * d)); } return y; }, fundo = x => Math.max(piso(x), Math.min(arco(x), topo(x) - 2));
  /** Meia largura da lataria na posição x e na altura y. */
  const larg = (x, y) => { const a = piso(x), h = prende((y - a) / (topo(x) - a || 1), 0, 1), v = red < .3 ? [[0, .95], [.25, 1], [.7, .99], [1, .93]] : [[0, .93], [.35, 1], [.62, .985], [.85, .94], [1, .86]]; let k = linha(v)(h), an = 0; for (const q of arcos) { const d = (x - q.x) / (q.R * 1.35); an = Math.max(an, Math.max(0, 1 - d * d)); } return meia * k + ((F.anca || .6) + (tv.paralama ? 2.6 : 0)) * an * Math.sin(Math.min(1, h * 1.25) * Math.PI * .62 + .35); };
  // cantos arredondados na frente e atrás, e a ponta que recua em cima e embaixo
  const cT = prende(lin(2.2, 9, red), 1, arcos[0].x - arcos[0].R - 6.2), cF = prende(lin(2.2, 9, red), 1, L - arcos[1].x - arcos[1].R - 6.2), afina = lin(.965, .86, red), curva = u => Math.max(0, (Math.abs(u) - .45) / .55) ** 2.2, torto = (frentona, u, h) => { const n = dano[frentona ? 0 : 2]; return n ? n * 1.5 * Math.max(0, ruido(Math.round(u * 3 + 9), Math.round(h * 4) + (frentona ? 3 : 8)) - .15) : 0; };
  const ponta = f => { const canto = f ? cF : cT, xe = f ? L - 1 : 1, s = f ? -1 : 1, yT = topo(f ? L - 3 : 3), yB = piso(xe) + (f ? 0 : 1); return { yT, yB, em: (u, h) => { const y = lin(yB, yT, h), rec = canto * curva(u) + (h > .8 ? (h - .8) / .2 * lin(1.2, 2.6, red) : 0) + (h < .22 ? (.22 - h) / .22 * 2.2 : 0) + torto(f, u, h); const x = xe + s * rec, w = larg(f ? L - canto - 3 : canto + 3, y) * lin(1, afina, Math.min(1, Math.abs(u) * 1.2)); return [x, y, u * w]; } }; }, FR = ponta(true), TR = ponta(false);
  const U = [-1, -.86, -.7, -.45, 0, .45, .7, .86, 1], ALT = [0, .22, .42, .6, .8, 1];
  const corAlt = h => baixo && h < .5 ? baixo : F.cima && !c.cor && h > .5 ? F.cima : cor;
  for (const [q, d] of [[FR, 1], [TR, -1]]) pele(ALT.map(h => U.map(u => q.em(u, h))), i => corAlt((ALT[i] + ALT[i + 1]) / 2), [d, .1, 0], 0, .72);

  /* ---- laterais, com a caixa de roda recortada ---- */
  const xi = cT + 5, xf = L - cF - 5, xs = new Set([xi, xf, tb, wb]); for (let x = xi + 6; x < xf - 2; x += 8) xs.add(x); for (const a of arcos) for (const k of [-1.02, -.97, -.8, -.5, 0, .5, .8, .97, 1.02]) xs.add(prende(a.x + a.R * k, xi, xf)); const XS = [...xs].filter(x => x > xi - .01 && x < xf + .01).sort((a, b) => a - b).filter((x, i, l) => !i || x - l[i - 1] > .15);
  const lado = (x, y, s, fora = 0) => { const n = dano[1]; return [x, y, s * (larg(x, y) + fora - (n ? n * .9 * Math.max(0, ruido(Math.round(x / 9), Math.round(y / 7)) - .45) : 0))]; }, nT = [0, .2, .42, .64, .84, 1];
  const colunas = s => XS.map(x => nT.map(k => lado(x, lin(fundo(x), topo(x), k), s))), COL = { 1: colunas(1), '-1': colunas(-1) };
  /** Ponto da lateral como ela ficou na malha: liga reto entre as colunas e os níveis. */
  const naMalha = (x, y, s, fora) => { const C = COL[s]; x = prende(x, XS[0], XS.at(-1)); let i = 1; while (i < XS.length - 1 && XS[i] < x) i++; const z = c => { let j = 1; while (j < c.length - 1 && c[j][1] < y) j++; const [a, b] = [c[j - 1], c[j]]; return lin(a[2], b[2], prende((y - a[1]) / (b[1] - a[1] || 1), 0, 1)); }; return [x, y, lin(z(C[i - 1]), z(C[i]), (x - XS[i - 1]) / (XS[i] - XS[i - 1] || 1)) + s * fora]; };
  for (const s of [-1, 1]) { const col = colunas(s), fim = q => nT.map(k => q.em(s, k)), g = [fim(TR), ...col, fim(FR)]; const meioY = lin(sill, cinto, .5); pele(g, (i, j) => { const a = g[i][j][1] + g[i + 1][j + 1][1]; return corAlt((a / 2 - sill) / (meioY - sill) / 2); }, [0, 0, s], 0, .7); }

  /* ---- tampas: porta-malas, capô e o que sobra em volta da cabine ---- */
  const tampaX = [...new Set([...XS.filter(x => !arcos.some(a => Math.abs(x - a.x) < a.R && Math.abs(x - a.x) > .1 && Math.abs(Math.abs(x - a.x) - a.R * .5) > .1)), tb, wb])].filter(x => x >= xi && x <= xf).sort((a, b) => a - b), cx0 = xi + .5, cx1 = tb - 1.5, UC = [-1, -.9, -.45, 0, .45, .9, 1], bojo = lin(.8, 2, red), reta = (nos, f) => u => { let i = 1; while (i < nos.length - 1 && nos[i] < u) i++; return lin(f(nos[i - 1]), f(nos[i]), (u - nos[i - 1]) / (nos[i] - nos[i - 1])); }, cupula = reta(UC, u => 1 - u * u), topoM = x => { x = prende(x, tampaX[0], tampaX.at(-1)); let i = 1; while (i < tampaX.length - 1 && tampaX[i] < x) i++; const t = (x - tampaX[i - 1]) / (tampaX[i] - tampaX[i - 1] || 1), l = q => larg(q, topo(q)); return [lin(topo(tampaX[i - 1]), topo(tampaX[i]), t), lin(l(tampaX[i - 1]), l(tampaX[i]), t)]; };
  const tampa = (x, u, fora = 0) => { const [y, w] = topoM(x); return [prende(x, tampaX[0], tampaX.at(-1)), y + bojo * cupula(u) + fora, u * w]; };
  if (F.cacamba) { for (const x of [cx0, cx1]) tampaX.push(x); tampaX.sort((a, b) => a - b); }
  { const g = [UC.map(u => { const p = TR.em(u, 1); return [p[0], p[1] + bojo * (1 - u * u) * .3, p[2]]; }), ...tampaX.map(x => UC.map(u => tampa(x, u))), UC.map(u => { const p = FR.em(u, 1); return [p[0], p[1] + bojo * (1 - u * u) * .3, p[2]]; })]; const CP = tv.capo === '1' ? CARBONO : F.capo || cima; pele(g, (i, j) => { const x = (g[i][3][0] + g[i + 1][3][0]) / 2; if (F.cacamba && x > cx0 && x < cx1 && j > 0 && j < 5) return null; return x > wb - 1 ? CP : cima; }, [0, 1, 0], 0, .86); for (const [a, b] of [[TR, 0], [FR, g.length - 1]]) pele([UC.map(u => a.em(u, 1)), g[b]], cima, [b ? 1 : -1, .6, 0]); }
  if (F.cacamba) { const w = larg(20, topo(20)) * .9, y1 = topo(20) + .3, y0 = Math.max(arcos[0].y + arcos[0].R * .55, y1 - 13); pele([[[cx0, y0, -w], [cx0, y0, w]], [[cx1, y0, -w], [cx1, y0, w]]], PLAST, [0, 1, 0]); pele([[[cx0, y0, -w], [cx0, y0, w]], [[cx0, y1, -w], [cx0, y1, w]]], '#2c2d36', [1, 0, 0]); pele([[[cx1, y0, -w], [cx1, y0, w]], [[cx1, y1 + 3, -w], [cx1, y1 + 3, w]]], '#2c2d36', [-1, 0, 0]); for (const s of [-1, 1]) { pele([[[cx0, y0, s * w], [cx1, y0, s * w]], [[cx0, y1, s * w], [cx1, y1, s * w]]], '#2c2d36', [0, 0, -s]); caixa(arcos[0].x - 9, arcos[0].x + 9, y0, y0 + 4, s * w - (s > 0 ? 6 : 0), s * w + (s > 0 ? 0 : 6), '#33343e'); } }
  // assoalho e o escuro dentro da caixa de roda
  pele([xi, xf].map(x => [-1, 1].map(z => [x, sill + .5, z * meia * .85])), PRETO, [0, -1, 0], 4);
  for (const a of arcos) caixa(a.x - a.R - .4, a.x + a.R + .4, Math.min(sill, a.y * .7), Math.min(a.y + a.R + .5, topo(a.x) - 1.5), -meia * .86, meia * .86, '#14141c', { tipo: 4 });
  if (F.sobe) { caixa(arcos[0].x, arcos[1].x, arcos[0].y - 1, sill + 1, -7, 7, PLAST); for (const a of arcos) caixa(a.x - 2, a.x + 2, a.y - 2, a.y + 2, -meia + 6, meia - 6, '#6a6f7c'); }

  /* ---- cabine ---- */
  const gw = larg((tb + wb) / 2, cinto) * (red < .3 ? .94 : .97) * .97, yR = Math.max(...alto.map(q => q[1])), g = y => lin(gw, gw * aperta, prende((y - cinto) / (yR - cinto), -.3, 1)), teto3 = [tras.at(-1), ...alto, frente[0]], tetoL = linha(teto3), iR = [1, 2, 3].filter(i => teto3[i]).length && alto.findIndex(q => q[1] > yR - 2.6) + 1, iF = alto.length - [...alto].reverse().findIndex(q => q[1] > yR - 3.2);
  const UV = [-1, -.9, -.5, 0, .5, .9, 1], canG = Math.max(0, xi + 1 - tb), bG = (x, u) => x < (tb + wb) / 2 ? canG * curva(u) - 1.2 * (1 - u * u) : 2 * (1 - u * u), fita0 = (p, u) => { const k = 1 - prende((p[1] - cinto) / (yR - cinto), 0, 1); return [p[0] + bG(p[0], u) * (.25 + .75 * k), p[1] + (1 - u * u) * 1.6 * (1 - k), u * (g(p[1]))]; }, fita = (p, u, fora = 0) => { let i = 1; while (i < UV.length - 1 && UV[i] < u) i++; const a = fita0(p, UV[i - 1]), b = fita0(p, UV[i]), t = (u - UV[i - 1]) / (UV[i] - UV[i - 1]); return [lin(a[0], b[0], t), lin(a[1], b[1], t) + fora, lin(a[2], b[2], t)]; };
  /** Um vidro na fita de cima: segue a linha do teto pelos pontos da lista, com borracha em volta. */
  const vidraca = (l, dir, v0 = .07, v1 = .93) => { const d = [0]; for (let i = 1; i < l.length; i++) d.push(d[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); const T = d.at(-1), nos = d.map(q => q / T), no = (t, u, f) => { let i = 1; while (i < nos.length - 1 && nos[i] < t) i++; const k = (t - nos[i - 1]) / (nos[i] - nos[i - 1]), p = fita([lin(l[i - 1][0], l[i][0], k), lin(l[i - 1][1], l[i][1], k)], u); return [p[0] + dir * f * .75, p[1] + f * .65, p[2]]; };
    const folha = (a, b, k, f, q) => pele(cortes(a, b, nos).map(t => cortes(-k, k, UV).map(u => no(t, u, f))), q, [dir, .6, 0]), sobeV = l[0][1] < l.at(-1)[1] ? 1 : -1; folha(v0 - .035, v1 + .035, .93, .5, PRETO); folha(v0, v1, .87, .9, VIDRO); pele(cortes(v0 + .04, v1 - .04, nos).map(t => [-.62, -.32].map(u => no(t, u + (t - .5) * .2 * sobeV, 1.4))), BRILHO, [dir, .6, 0]); };
  if (!aberto) {
    const pts = teto3, tet = i => i >= iR && i < iF ? teto : cima; pele(pts.map(p => UV.map(u => fita(p, u))), i => F.teto && i + 1 >= iR && i <= iF ? teto : tet(i), (a, b) => [(a[0] + b[0]) / 2 < (tb + wb) / 2 ? -.5 : .5, 1, 0], 0, .8);
    for (const s of [-1, 1]) { const q = pts.map(p => { const e = fita0(p, s), b = Math.min(p[1], cinto - 1); return [0, .5, 1].map(t => { const y = lin(b, p[1], t); return [e[0], y, s * g(y)]; }); }); pele(q, F.teto && F.f !== 'o' ? teto : cima, [0, 0, s]); }
    // para-brisa e vidro de trás
    vidraca(pts.slice(Math.min(iF, pts.length - 2)), 1, .06, .9);
    if (!F.van) { const A = pts[0], B = pts[Math.max(1, iR)], l = pts.slice(0, Math.max(1, iR) + 1); vidraca(l, -1, F.motor ? .12 : F.cacamba ? .3 : B[0] - A[0] > 22 ? .2 : .16, .92); if (F.motor) for (let i = 0; i < 4; i++) { const t = .2 + i * .17, x = lin(A[0], B[0], t), y = linha(l)(x); caixa(x - 1.6, x + 1.6, y + 1.4, y + 2.8, -g(y) * .72, g(y) * .72, cima); } }
    else for (const s of [-1, 1]) for (const [e, k, f] of [[1, PRETO, .4], [0, VIDRO, .8]]) pele([Y(24) - e, Y(9) + e].map(y => [2.5 - e, 17 + e].map(u => { const x = lin(tb, alto[1][0], prende((y - tras.at(-1)[1]) / (yR - tras.at(-1)[1]), 0, 1)) - 1.4 - f; return [x, y, s * u]; })), k, [-1, 0, 0]);
    // janelas do lado
    const jan = (x0, x1, y0, y1, s) => { const n = 5, borda = (x, f) => Math.min(tetoL(x) - 2.4 + f, cinto + 1 + (x - P.janela) * 2.1 + f * 2, y1 ?? 99), faz = (a, b, f, z, q) => { const g2 = passos(a, b, n).map(x => { const t = Math.max(y0 - f + .1, borda(x, f)), lo = y0 - f; return [[x, lo, s * (g(lo) + z)], [x, t, s * (g(t) + z)]]; }); pele(g2, q, [0, 0, s]); }; faz(x0 - .9, x1 + .9, .9, .35, PRETO); faz(x0, x1, 0, .7, VIDRO); const mx = lin(x0, x1, .35), d = Math.min(5, (x1 - x0) * .22), t0 = borda(mx + d, 0) - 1; if (t0 > y0 + 4) pele([[[mx - d * .2, y0 + 1, s * (g(y0 + 1) + 1)], [mx + d * .5, y0 + 1, s * (g(y0 + 1) + 1)]], [[mx + d, t0, s * (g(t0) + 1)], [mx + d * 1.7, t0, s * (g(t0) + 1)]]], BRILHO, [0, 0, s]); };
    let fimJ = wb - 3; for (; fimJ > P.janela + 10 && tetoL(fimJ) - 2.4 < cinto + 2.2; fimJ -= .5); const cortes = [P.janela, ...P.colunas, fimJ];
    for (const s of [-1, 1]) { for (let i = 0; i + 1 < cortes.length; i++) jan(cortes[i] + (i ? 1.4 : 0), cortes[i + 1] - (i + 2 < cortes.length ? 1.4 : 0), cinto + 1, null, s); if (F.van) { const y0 = Y(24), y1 = Y(10); pele([[[48, y0, s * (g(y0) + .7)], [48, y1, s * (g(y1) + .7)]], [[67, y0, s * (g(y0) + .7)], [67, y1, s * (g(y1) + .7)]]], VIDRO, [0, 0, s]); } }
  } else {
    // conversível: buraco dos bancos, encostos e para-brisa solto
    const a = Math.max(38, tb), b = wb - 3, w = larg(55, cinto) * .8; pele([a - 4, b].map(x => [-w, w].map(z => [x, cinto + 2.3, z])), PRETO, [0, 1, 0]); pele([a - 3, b - 4].map(x => [-w + 2, w - 2].map(z => [x, cinto + 2.7, z])), '#4a2c28', [0, 1, 0]); for (const s of [-1, 1]) { caixa(a + 3, a + 7, cinto, cinto + 9, s * 3.5, s * 16, '#6a3a30'); if (F.arco) caixa(a - 2.4, a - .4, cinto, cinto + 11, s * 5, s * 15, '#b9bec9'); }
    const y1 = Y(1) + sobe, A = [wb - 16, y1], B = [wb, cinto + 1], lat = [-1, -.5, 0, .5, 1], q = (t, u, f) => [lin(A[0], B[0], t) + 2 * (1 - u * u) + f, lin(A[1], B[1], t) + f, u * lin(gw * .82, gw * .96, t)]; pele([0, 1].map(t => lat.map(u => q(t, u, 0))), PRETO, [1, .6, 0]); pele([.09, .94].map(t => lat.map(u => q(t, u * .92, .5))), VIDRO, [1, .6, 0]); pele([.09, .94].map(t => lat.map(u => q(t, u * .92, -.5))), '#6f8aa0', [-1, -.3, 0]);
  }

  /* ---- adesivos que seguem a superfície ---- */
  const naPonta = (q, u0, u1, h0, h1, k, fora = .5, tipo = 0) => { const s = q === FR ? 1 : -1; pele(cortes(h0, h1, ALT).map(h => cortes(u0, u1, U).map(u => { const p = q.em(u, h); return [p[0] + s * fora, p[1], p[2] + Math.sign(u) * fora * .5]; })), k, [s, 0, 0], tipo); }, par = f => { for (const s of [-1, 1]) f(s); };
  const redondo = (q, u, h, raio, k, fora = .8, tipo = 0) => { const s = q === FR ? 1 : -1, p = q.em(u, h), X = p[0] + s * (fora + .6), n = 12; pele([0, 1].map(r => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2, e = r ? raio : 0; return [X - s * Math.abs(Math.cos(a) * e) * .12, p[1] + Math.sin(a) * e, p[2] + Math.cos(a) * e]; })), k, [s, 0, 0], tipo); };
  const noLado = (x0, x1, y0, y1, s, k, fora = .35, tipo = 0) => pele(cortes(Math.max(x0, xi), Math.min(x1, xf), XS).map(x => passos(0, 1, 3).map(t => { const y = Math.max(lin(typeof y0 === 'function' ? y0(x) : y0, typeof y1 === 'function' ? y1(x) : y1, t), fundo(x)); return naMalha(x, y, s, fora); })), k, [0, 0, s], tipo);
  const naTampa = (x0, x1, u0, u1, k, fora = .45) => pele(cortes(Math.max(x0, xi), Math.min(x1, xf), tampaX).map(x => cortes(u0, u1, UC).map(u => tampa(x, u, fora))), k, [0, 1, 0]);
  const hDe = (q, y) => prende((y - q.yB) / (q.yT - q.yB), 0, 1), vH = v => hDe(TR, (1 - v) * chao + sobe);
  // para-choques
  if (F.pc) { const cromado = F.pc === CROMO, h0 = cromado ? .2 : .06, h1 = cromado ? .38 : .4; for (const q of [FR, TR]) { naPonta(q, -1, 1, h0, h1, F.pc, cromado ? 1.6 : 1); const f = q === FR; par(s => { noLado(f ? xf - 5 : xi, f ? xf : xi + 5, lin(q.yB, q.yT, h0), lin(q.yB, q.yT, h1), s, F.pc, .7); }); } }
  else { naPonta(TR, -.8, .8, .02, .14, PRETO, .4); }
  // frente: grade, faróis, placa
  { const y = F.f; if (y === 'q') { naPonta(FR, -.94, .94, .5, .84, PRETO, .5); par(s => naPonta(FR, s * .5, s * .9, .54, .8, dano[0] > 2 && s > 0 ? PLAST : FAROL, 1, 2)); } else if (y === 'r') { naPonta(FR, -.92, .92, .46, .84, PRETO, .5); par(s => { redondo(FR, s * .7, .65, 4.2, CROMO, .4); redondo(FR, s * .7, .65, 3.3, dano[0] > 2 && s > 0 ? PLAST : FAROL, .8, 2); }); } else if (y === 'o') { par(s => { redondo(FR, s * .74, .72, 4.6, PRETO, .3); redondo(FR, s * .74, .72, 3.8, dano[0] > 2 && s > 0 ? PLAST : FAROL, .7, 2); }); naPonta(FR, -.4, .4, .1, .3, PRETO, .5); } else { par(s => { naPonta(FR, s * .48, s * 1, .58, .82, PRETO, .4); naPonta(FR, s * .54, s * .97, .63, .78, dano[0] > 2 && s > 0 ? PLAST : FAROL, .8, 2); }); naPonta(FR, -.36, .36, .5, .7, PRETO, .5); naPonta(FR, -.7, .7, .08, .32, PRETO, .5); } naPonta(FR, -.2, .2, .26, .4, PLACA, F.pc ? 1.9 : 1); if (F.labio) naPonta(FR, -1, 1, 0, .08, F.labio, .6); }
  // traseira: lanternas, placa, escapamento
  if (F.meio) naPonta(TR, -.5, .5, vH(F.tr ? F.tr[3] : .58), vH(F.tr ? F.tr[2] : .42), F.meio, .5);
  if (F.tr) { const [a, b, v0, v1] = F.tr, h1 = Math.min(.95, vH(v0)), h0 = Math.min(h1 - .12, vH(v1)); par(s => { naPonta(TR, s * (a - .025), s * Math.min(1, b + .025), h0 - .025, h1 + .025, PRETO, .5); if (F.triplo) for (let i = 0; i < 3; i++) naPonta(TR, s * (a + i * .15), s * (a + i * .15 + .1), h0, h1, LANT, 1, 2); else { naPonta(TR, s * a, s * b, h0, h1, dano[2] > 2 && s < 0 ? '#5a2426' : LANT, 1, 2); if (b - a > .3) naPonta(TR, s * a, s * (a + .09), h0 + .02, h1 - .02, '#ffe9c9', 1.3, 2); else naPonta(TR, s * a, s * b, h0, lin(h0, h1, .26), '#ffb43c', 1.3, 2); } }); }
  if (F.trr) par(s => { for (const u of F.trr) { const h = vH(.47), z = F.trr.length > 1 ? 3 : 5.2; redondo(TR, s * u, h, z + .9, PRETO, .4); redondo(TR, s * u, h, z, LANT, .8, 2); redondo(TR, s * u, h, z * .4, '#ff8a6a', 1.1, 2); } });
  { const h = F.pc && F.pc !== CROMO ? .47 : .36; naPonta(TR, -.23, .23, h, h + .15, PRETO, .8); naPonta(TR, -.2, .2, h + .015, h + .135, PLACA, 1.2); }
  if (!tv.escape) par(s => { if (s > 0 || F.anca > 1 || preparado) { const p = TR.em(s * .55, 0); caixa(p[0] - 1.6, p[0] + 2, p[1] - .4, p[1] + 2.2, p[2] - 1.8, p[2] + 1.8, '#8d929e'); caixa(p[0] - 1.8, p[0] - 1.5, p[1] + .1, p[1] + 1.7, p[2] - 1.2, p[2] + 1.2, PRETO); } });
  // lateral: friso, saia, portas, maçaneta, retrovisor
  const ax = arcos.map(a => a.x), meioA = ax[0] + arcos[0].R + 1, meioB = ax[1] - arcos[1].R - 1, yM = lin(sill, cinto, .45);
  par(s => {
    if (F.saia) { const h = F.saiaFina ? 2.4 : 6; noLado(xi, xf, x => piso(x), x => Math.max(piso(x) + h, arco(x) + (F.saiaFina ? 0 : 2.6)), s, F.saia, .4); } if (F.abas) for (const a of arcos) noLado(a.x - a.R - 2.5, a.x + a.R + 2.5, x => fundo(x), x => Math.min(topo(x) - 1, a.y + Math.sqrt(Math.max(0, (a.R + 3) ** 2 - (x - a.x) ** 2))), s, F.abas, .9);
    if (F.friso) noLado(xi, xf, yM - .2, yM + 2, s, PLAST, .5);
    if (F.xadrez) for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) noLado(14 + i * 4, 18 + i * 4, yM + 3 + j * 2.2, yM + 5.2 + j * 2.2, s, PRETO, .4);
    if (F.rali && !c.cor) { noLado(meioA - 2, meioA + 22, x => lin(sill + 1, yM, (x - meioA) / 40), x => cinto - 2 - Math.max(0, x - meioA - 4) * .5, s, F.rali[0], .35); noLado(meioA + 8, meioA + 15, sill + 1, cinto - 3, s, F.rali[1], .5); }
    if (F.linha) noLado(xi, xf, yM + 3, yM + 4.6, s, F.linha, .5); if (F.neon) noLado(meioA, meioB, sill, sill + 1.3, s, F.neon, .7, 2); if (F.porta) { noLado(meioA + 3, meioB - 2, sill + 2, cinto - 1.5, s, F.porta, .4); noLado(meioA + 8, meioB - 6, yM + 1.4, yM + 2.8, s, '#ffd97a', .8); } if (F.raio) { noLado(lin(meioA, meioB, .3), lin(meioA, meioB, .75), yM + 1.5, yM + 4, s, '#bfe26a', .4); noLado(lin(meioA, meioB, .45), lin(meioA, meioB, .6), yM - 3, yM + 7, s, F.raio, .7); } if (F.bau) noLado(48, 70, yM + 1, yM + 7, s, F.bau, .5);
    if (F.num || kit.num) { const x = lin(meioA, meioB, .6), y = yM + 3; noLado(x - 7.5, x + 7.5, y - 6.5, y + 6.5, s, PRETO, .55); noLado(x - 6.6, x + 6.6, y - 5.6, y + 5.6, s, '#ffffff', .75); const D = { 1: [[1, 0, 1, 4]], 2: [[0, 4, 2, 4], [2, 2, 2, 4], [0, 2, 2, 2], [0, 0, 0, 2], [0, 0, 2, 0]], 3: [[0, 4, 2, 4], [2, 0, 2, 4], [0, 2, 2, 2], [0, 0, 2, 0]], 5: [[0, 4, 2, 4], [0, 2, 0, 4], [0, 2, 2, 2], [2, 0, 2, 2], [0, 0, 2, 0]], 6: [[0, 4, 2, 4], [0, 0, 0, 4], [0, 2, 2, 2], [2, 0, 2, 2], [0, 0, 2, 0]], 7: [[0, 4, 2, 4], [2, 0, 2, 4]], 0: [[0, 4, 2, 4], [0, 0, 0, 4], [2, 0, 2, 4], [0, 0, 2, 0]] }; const tx = kit.num || (m === 's5' ? '31' : '7'); [...tx].forEach((n, i) => { const o = (i - (tx.length - 1) / 2) * 5.6; for (const [a, b, d, e] of D[n]) { const X = v => x + s * (o + (v - 1) * 1.5), xa = X(a), xb = X(d); noLado(Math.min(xa, xb) - .65, Math.max(xa, xb) + .65, y - 4 + b * 2 - .65, y - 4 + e * 2 + .65, s, PRETO, 1); } }); }
    if (kit.faixa) { const K = ['#1b1b26', '#e0503f', '#f4c22f', '#f2f3f6'], de = i => ({ 7: '#f2f3f6', 11: '#e0503f', 0: '#1b1b26' })[i] || K[3]; for (const [i, k] of kit.faixa.entries()) noLado(meioA + 2 + i * 5, meioA + 6 + i * 5, sill + 1, cinto - 2, s, de(k), .4); noLado(meioA, meioB, sill + .5, sill + 2.2, s, de(kit.faixa[1]), .5); }
    if (!F.van) for (const x of [Math.max(meioA + 1.5, P.colunas.at(-1) ?? lin(meioA, meioB, .15)), Math.min(meioB - .5, wb - 5)]) noLado(x - .35, x + .35, sill + 1.5, cinto - .4, s, escurece(cor, .45), .3); noLado((P.colunas.at(-1) ?? lin(meioA, meioB, .15)) + 4, (P.colunas.at(-1) ?? lin(meioA, meioB, .15)) + 9, cinto - 4.4, cinto - 3.1, s, F.pc === CROMO ? CROMO : PRETO, .8);
    const xR = wb - (F.van ? 8 : 9), z = g(cinto) + 1; caixa(xR - 1.6, xR + 2.2, cinto + 1, cinto + 5, s * z, s * (z + 5.5), F.pc && F.pc !== CROMO ? PRETO : cor); caixa(xR - 1.9, xR - 1.5, cinto + 1.5, cinto + 4.5, s * (z + .8), s * (z + 5), BRILHO);
    if (F.ferrugem) for (const [x, y] of [[12, 40], [62, 18], [86, 15]]) noLado(x - 5, x + 5, y - 2.4, y + 2, s, '#b5784a', .5);
    const n = dano[1]; for (let i = 0; i < n * 2; i++) { const x = lin(meioA, meioB - 14, ruido(i, 5)), y = lin(sill + 3, cinto - 3, ruido(i, 6)); noLado(x, x + 8 + n * 4, y, y + 1, s, i % 2 ? '#7a7b84' : '#c9cbd2', .5); }
  });
  { const p = dano; if (p[2]) for (let i = 0; i < p[2] * 2; i++) { const u = ruido(i, 9) * 1.3 - .7; naPonta(TR, u, u + .3, .2 + ruido(i, 3) * .5, .24 + ruido(i, 3) * .5, i % 2 ? '#80522f' : '#a8aab0', .7); } if (p[0]) for (let i = 0; i < p[0] * 2; i++) { const u = ruido(i, 12) * 1.3 - .7; naPonta(FR, u, u + .25, .2 + ruido(i, 4) * .5, .25 + ruido(i, 4) * .5, i % 2 ? '#80522f' : '#a8aab0', .7); } }

  /* ---- listras, asas e o resto ---- */
  const deck = tb > 9 || aberto;
  if (F.faixas || kit.num) { const k = F.faixas && c.cor === 'branco' ? PRETO : F.faixas || '#1b1b26'; par(s => { naTampa(wb + 1, L - 5, s * .07, s * .27, k); if (deck) naTampa(3, tb - 1, s * .07, s * .27, k); naPonta(TR, s * .07, s * .27, .68, .99, k, .6); if (!aberto) { const R = teto3.slice(iR, iF + 1); if (R.length > 1) pele(R.map(p => [.09, .3].map(u => { const q = fita(p, s * u, .4); return q; })), k, [0, 1, 0]); } }); }
  const asa = (x, y, corda, vao, k, pe) => { const w = meia * vao; pele([[x - corda / 2, y + 1.6], [x + corda / 2, y]].map(([X, Yy]) => [-w, w].map(z => [X, Yy, z])), k, [0, 1, 0]); caixa(x - corda / 2, x + corda / 2, y - 1.4, y - .1, -w, w, k); pele([[x - corda / 2, y - 1.4], [x - corda / 2, y + 1.6]].map(([X, Yy]) => [-w, w].map(z => [X, Yy, z])), k, [-1, 0, 0]); par(s => { caixa(x - corda / 2 - .8, x + corda / 2 + .8, y - 3, y + 3, s * w - .6, s * w + .6, k === PRETO ? '#2c2c38' : k); caixa(x - 1.2, x + 1.4, pe, y - 1, s * w * .55 - .8, s * w * .55 + .8, PRETO); }); };
  const quer = !tv.asa && (F.asa || kit.asa || tem('p_aerofolio') || preparado && !KIT[m] && m !== 'c2');
  if (quer && !F.cacamba && !F.van) { const [h, k, vao] = F.asa || [7, PRETO, .92]; if (deck) { const x = Math.min(9, tb * .55 + 2); asa(x, topo(x) + h + 1, 8, vao || 1.02, pinta(k), topo(x)); } else { const x = alto[1][0] - 3; asa(x, yR + 5.5, 8, .84, F.asa ? pinta(k) : PRETO, yR - 3); } }
  if (F.abinha && !kit.asa && !tv.asa) { const x = alto.find(q => q[1] > yR - 3)[0], n = 4 + F.abinha * 2.4, w = g(yR) * .97; pele([[x + 3, yR + .9], [x - n, yR + .4 + F.abinha * .5]].map(([X, y]) => [-w, 0, w].map((z, i) => [X, y + (i === 1 ? 1.2 : 0), z])), teto === PRETO ? PRETO : cor, [0, 1, 0]); pele([[x - n, yR + .4 + F.abinha * .5], [x - n + .5, yR - 1.6]].map(([X, y]) => [-w, 0, w].map((z, i) => [X, y + (i === 1 ? 1.2 : 0), z])), escurece(cor, .8), [-1, 0, 0]); pele([[x + 1, yR - 1.5], [x - n + .5, yR - 1.6]].map(([X, y]) => [-w, 0, w].map(z => [X, y, z])), PRETO, [0, -1, 0]); if (F.abinha > 2) par(s => caixa(x - n, x + 1, yR - 4, yR + 4, s * w - .6, s * w + .6, cor)); }
  if (F.rabo || tv.asa === '1') { const w = larg(4, topo(4)) * .95, h = 2 + (tv.asa === '1' ? 3 : F.rabo) * 1.4; pele([[8, topo(8) + 1], [.6, topo(2) + h + 1]].map(([X, y]) => [-w, 0, w].map((z, i) => [X, y + (i === 1 ? .8 : 0), z])), cor, [0, 1, 0]); pele([[.6, topo(2) + h + 1], [1.6, topo(2) - 1]].map(([X, y]) => [-w, 0, w].map((z, i) => [X, y + (i === 1 ? .8 : 0), z])), escurece(cor, .85), [-1, 0, 0]); }
  /* ---- peças de tuning ---- */
  if (tv.asa && tv.asa !== '1' && !F.cacamba && !F.van) {
    const x = deck ? Math.min(9, tb * .55 + 2) : alto[1][0] - 3, y0 = deck ? topo(x) : yR - 3, y1 = deck ? y0 : yR + 1, E = (h, corda, vao, k, fim = 0) => { asa(x, y1 + h, corda, vao, k, y0); if (fim) par(s => caixa(x - corda / 2 - 1.5, x + corda / 2 + 1.5, y1 + h - fim, y1 + h + 2.5, s * meia * vao - .7, s * meia * vao + .7, PRETO)); };
    if (tv.asa === '2') E(deck ? 1.6 : 3, 5, .86, PRETO); else if (tv.asa === '3') E(12, 10, 1.1, CARBONO, 5); else if (tv.asa === '4') E(9.5, 9, .98, cor, 6); else { E(5, 7, .94, cor, 3); E(9, 6, .9, PRETO); }
  }
  if (tv.capo) { const y = tv.capo;
    if (y === '2') par(s => { naTampa(lin(wb, L, .25), lin(wb, L, .6), s * .22, s * .5, PRETO, .7); naTampa(lin(wb, L, .32), lin(wb, L, .38), s * .24, s * .48, '#8d929e', .9); });
    else if (y === '3') { const x = lin(wb, L, .32); caixa(x - 8, x + 7, topo(x), topo(x) + 6, -9, 9, cor); caixa(x + 6.6, x + 7.6, topo(x) + 1.2, topo(x) + 5, -7.5, 7.5, PRETO); }
    else if (y === '4') { naTampa(lin(wb, L, .18), lin(wb, L, .72), -.5, .5, PRETO, .6); naTampa(lin(wb, L, .24), lin(wb, L, .66), -.42, .42, '#9fd0ee', .8); naTampa(lin(wb, L, .36), lin(wb, L, .54), -.24, .24, '#d8453a', 1); }
    else if (y === '5') { const x = lin(wb, L, .35); caixa(x - 9, x + 8, topo(x), topo(x) + 2.4, -8, 8, cor, { topo: PRETO }); }
    else if (y === '1') for (const u of [-.55, -.2, .15, .5]) naTampa(lin(wb, L, .1), lin(wb, L, .9), u, u + .04, '#4a4e66', .6);
  }
  if (tv.frente) { const y = tv.frente, cK = y === '1' ? escurece(cor, .6) : PRETO;
    naPonta(FR, -1, 1, 0, y === '1' ? .14 : .22, cK, 1.2); par(s => { noLado(xf - 6, xf, piso(xf - 3), piso(xf - 3) + 4, s, cK, 1); });
    const p = FR.em(0, .04);
    if (y === '2') { naPonta(FR, -.66, .66, .05, .3, PRETO, 1.8); naPonta(FR, -.5, .5, .14, .2, '#8d929e', 2.1); par(s => { naPonta(FR, s * .74, s, .24, .3, CARBONO, 3); naPonta(FR, s * .76, s, .38, .43, CARBONO, 2.6); }); }
    if (y === '3') { caixa(p[0] - 2, p[0] + 5.5, p[1] - 1.2, p[1] + .6, -meia * .96, meia * .96, CARBONO); par(s => caixa(p[0] - 1, p[0] + 4, p[1] + .6, p[1] + 5, s * meia * .93 - .7, s * meia * .93 + .7, CARBONO)); }
    if (y === '4') { const yM = FR.em(0, .45)[1]; for (const z of [-.55, .55]) caixa(p[0] + 1.6, p[0] + 3.4, p[1], yM + 3, z * meia - 1, z * meia + 1, '#b9bec9'); caixa(p[0] + 1.6, p[0] + 3.4, yM + 1.4, yM + 3, -meia * .7, meia * .7, '#b9bec9'); for (const z of [-.3, .3]) { caixa(p[0] + 1.4, p[0] + 4, yM + 3, yM + 8, z * meia - 2.6, z * meia + 2.6, PRETO); caixa(p[0] + 4, p[0] + 4.5, yM + 3.8, yM + 7.2, z * meia - 1.9, z * meia + 1.9, '#ffe9a0', { tipo: 2 }); } }
  }
  if (tv.traseira) { const y = tv.traseira, p = TR.em(0, .05);
    if (y === '1') naPonta(TR, -.9, .9, .34, .38, CROMO, 1.3);
    if (y === '2') { naPonta(TR, -.95, .95, 0, .24, PRETO, 1.2); par(s => naPonta(TR, s * .62, s * .9, .07, .18, '#8d929e', 1.6)); }
    if (y === '3') { naPonta(TR, -.95, .95, 0, .26, CARBONO, 1.2); for (const z of [-.55, -.2, .2, .55]) caixa(p[0] - 5, p[0] + 1, p[1] - 1.6, p[1] + 3.5, z * meia - .6, z * meia + .6, PRETO); }
    if (y === '4') { naPonta(TR, -1, 1, 0, .2, PRETO, 1.4); caixa(p[0] - 4, p[0] - 2, p[1] + 2, p[1] + 4, -meia * .8, meia * .8, '#b9bec9'); par(s => caixa(p[0] - 4.5, p[0] - 2, p[1] - .5, p[1] + 2, s * meia * .5 - 1.4, s * meia * .5 + 1.4, '#ee3a30')); }
  }
  if (tv.escape) { const h = .14, tubo = (u, r, k) => { redondo(TR, u, h, r + .7, '#8d929e', 2.4); redondo(TR, u, h, r, k, 2.7); };
    if (tv.escape === '1') par(s => { tubo(s * .52, 2.4, '#5a7fe8'); }); else if (tv.escape === '2') par(s => { tubo(s * .42, 1.7, PRETO); tubo(s * .62, 1.7, PRETO); }); else if (tv.escape === '3') tubo(.55, 3.6, PRETO);
    else par(s => { noLado(meioA - 2, meioB - 6, sill - .6, sill + 2.4, s, '#b9bec9', 2); noLado(meioA - 2, meioA + 3, sill - 1, sill + 2.8, s, PRETO, 2.4); }); }
  if (tv.saia) par(s => { const a = arcos[0].x + arcos[0].R, b = arcos[1].x - arcos[1].R, k = tv.saia === '1' ? escurece(cor, .7) : tv.saia === '2' ? PRETO : CARBONO; noLado(a, b, x => piso(x) - .5, x => piso(x) + (tv.saia === '1' ? 3 : 4), s, k, 1.1); if (tv.saia === '3') { noLado(a + 2, b - 2, x => piso(x) - 1, x => piso(x) + .8, s, CARBONO, 3.4); noLado(b - 7, b - 3, x => piso(x), x => piso(x) + 8, s, CARBONO, 1.6); } });
  if (tv.paralama) par(s => { for (const a of arcos) noLado(a.x - a.R - 3, a.x + a.R + 3, x => fundo(x), x => Math.min(topo(x) - 1, a.y + Math.sqrt(Math.max(0, (a.R + 3.2) ** 2 - (x - a.x) ** 2))), s, escurece(cor, .72), 1.2); });
  if (tv.neon) { const k = tv.neon === '1' ? '#42e4ff' : '#ff4fd8', y = Math.max(1.4, sill - 2.6); par(s => pele([arcos[0].x + arcos[0].R - 1, arcos[1].x - arcos[1].R + 1].map(x => [y, y + 2.4].map(h => [x, h, s * (larg(x, sill + 1) + .6)])), k, [0, 0, s], 2)); for (const q of [FR, TR]) naPonta(q, -.9, .9, -.04, .03, k, 1.6, 2); }
  if (tem('k_gaiola') && !aberto) par(s => { const x = lin(tb, wb, .34), t = Math.min(tetoL(x + 7) - 3, yR - 4); pele([[[x - 6, cinto + 1.4, s * (g(cinto + 1.4) + 1.3)], [x - 4.4, cinto + 1.4, s * (g(cinto + 1.4) + 1.3)]], [[x + 5.4, t, s * (g(t) + 1.3)], [x + 7, t, s * (g(t) + 1.3)]]], '#e8ebf2', [0, 0, s]); });

  if (F.scoop && !tv.capo) { const x = lin(wb, L, .28); caixa(x - 6, x + 6, topo(x), topo(x) + 3.6, -6, 6, F.scoop === 1 ? cor : F.scoop); caixa(x + 5.5, x + 6.3, topo(x) + .8, topo(x) + 3, -5, 5, PRETO); }
  if (F.soprador) { const x = lin(wb, L, .25); caixa(x - 7, x + 7, topo(x), topo(x) + 6, -6, 6, '#a9b6d8'); caixa(x - 8, x + 9, topo(x) + 6, topo(x) + 10, -7, 7, '#ffcf4a'); for (let i = -1; i < 2; i++) caixa(x + 8.6, x + 9.4, topo(x) + 6.8, topo(x) + 9.2, i * 4 - 1.5, i * 4 + 1.5, PRETO); }
  if (F.rack) { par(s => caixa(alto[1][0] + 2, alto[3][0], yR + 1.6, yR + 2.8, s * g(yR) * .78 - .7, s * g(yR) * .78 + .7, PRETO)); for (const t of [.2, .8]) { const x = lin(alto[1][0], alto[3][0], t); caixa(x - .7, x + .7, yR + .8, yR + 2.6, -g(yR) * .78, g(yR) * .78, PRETO); } }
  if (F.prancha) { caixa(16, 60, yR + .8, yR + 2.6, -11, -9.6, PRETO); caixa(16, 60, yR + .8, yR + 2.6, 9.6, 11, PRETO); const n = 9; pele(passos(4, 68, n).map((x, i) => { const w = 7 * Math.sqrt(Math.max(0, 1 - ((i / n) * 2 - 1) ** 4)); return [[x, yR + 4.4, -w], [x, yR + 5, 0], [x, yR + 4.4, w]]; }), (i, j) => j ? '#c98a4a' : '#e0a860', [0, 1, 0]); caixa(6, 66, yR + 2.8, yR + 4.3, -5, 5, '#a06a34'); }
  if (F.caixas) { caixa(24, 62, yR + 1.6, yR + 2.8, -15, 15, PRETO); caixa(28, 48, yR + 2.8, yR + 13, -13, 10, '#b5784a', { topo: '#cf9460' }); caixa(27.8, 48.2, yR + 2.9, yR + 13.1, -3, -1, '#8a5632'); caixa(50, 61, yR + 2.8, yR + 9, -8, 8, '#ffd97a'); }
  if (F.taxi) { caixa(50, 56, yR + 1.4, yR + 7.6, -9, 9, '#ffe08a', { tipo: 2 }); caixa(49.7, 56.3, yR + 3.4, yR + 5.4, -6, 6, PRETO); }
  if (F.giro) { caixa(51, 58, yR + 1.2, yR + 2.6, -14, 14, PRETO); caixa(51.5, 57.5, yR + 2.6, yR + 5.6, -13.5, -.6, '#e8364a', { tipo: 2 }); caixa(51.5, 57.5, yR + 2.6, yR + 5.6, .6, 13.5, '#3a9cf0', { tipo: 2 }); }
  if (F.estepe) { const p = TR.em(0, .75), e = ESC, n = 14, X = p[0] - 5; for (const [r0, r1, k, x] of [[0, 9.5, BORRACHA, X], [0, 5.4, PRATA, X - .5], [0, 1.6, PRETO, X - .9]]) pele([r0, r1].map(r => Array.from({ length: n + 1 }, (_, i) => [x, p[1] + 1 + Math.sin(i / n * 6.2832) * r, Math.cos(i / n * 6.2832) * r])), k, [-1, 0, 0]); pele([X, X + 5].map(x => Array.from({ length: n + 1 }, (_, i) => [x, p[1] + 1 + Math.sin(i / n * 6.2832) * 9.5, Math.cos(i / n * 6.2832) * 9.5])), BORRACHA, (a, b) => [0, (a[1] + b[1]) / 2 - p[1] - 1, (a[2] + b[2]) / 2], 0, .5); }
  if (F.van) { naPonta(TR, -.012, .012, .1, .98, PLAST, .6); }

  /* ---- rodas ---- */
  const R6 = tv.roda && RODAS3D[tv.roda], lama = tem('k_pneu_mud');
  const aro = R6 ? R6[0] : kit.roda ? { ouro: '#e0a63c', branca: '#f2f3f6', preta: '#33343e' }[kit.roda] : pecas.includes('p_slick') ? '#e8b03c' : preparado && !F.aro ? '#4a4e5a' : F.aro || PRATA;
  arcos.forEach((a, i) => par(s => {
    const n = 18, gordo = F.sobe ? (rR > 15 ? 13 : 10) : lama || F.pneuzao && !i ? 11 : 7.5, z1 = s * (F.sobe ? meia + 2 : larg(a.x, a.y + a.R) + .1), z0 = z1 - s * gordo, P2 = (r, z, k) => { const t = k / n * Math.PI * 2; return [a.x + Math.cos(t) * r, a.y + Math.sin(t) * r, z]; }, anel = (r, z) => Array.from({ length: n + 1 }, (_, k) => P2(r, z, k)), fora = (p, q) => [(p[0] + q[0]) / 2 - a.x, (p[1] + q[1]) / 2 - a.y, 0];
    pele([anel(a.r, z0), anel(a.r, z1 - s * .8)], BORRACHA, fora, 0, .5); pele([anel(a.r, z1 - s * .8), anel(a.r - 1, z1)], BORRACHA, (p, q) => { const f = fora(p, q); return [f[0], f[1], s * 9]; }, 0, .5); pele([anel(a.r - 1, z1), anel(a.r * .66, z1)], '#30303c', [0, 0, s]); pele([anel(a.r, z0), anel(0, z0)], '#1d1d26', [0, 0, -s], 4);
    pele([anel(a.r * .68, z1 + s * .15), anel(a.r * .56, z1 + s * .15)], aro, [0, 0, s]); pele([anel(a.r * .57, z1 - s * .1), anel(0, z1 - s * .1)], '#23232d', [0, 0, s]);
    if (lama) for (let k = 0; k < n; k += 2) pele([P2(a.r + .9, z0, k), P2(a.r + .9, z0, k + 1)].map((q, j) => [q, P2(a.r + .9, z1 - s * .6, k + j)]), '#3a3a46', fora, 0, .3);
    if (tv.roda === '4') pele([anel(a.r * .8, z1 + s * .35), anel(a.r * .68, z1 + s * .35)], '#eef1f7', [0, 0, s]);
    if (tv.roda === '6') { pele([anel(a.r * .8, z1 + s * .3), anel(a.r * .7, z1 + s * .3)], '#e0a63c', [0, 0, s]); }
    if (tem('k_pinca')) pele([[P2(a.r * .56, z1 + s * .22, 1), P2(a.r * .26, z1 + s * .22, 1)], [P2(a.r * .56, z1 + s * .22, 4), P2(a.r * .26, z1 + s * .22, 4)], [P2(a.r * .56, z1 + s * .22, 6), P2(a.r * .26, z1 + s * .22, 6)]], '#ee3a30', [0, 0, s]);
    const raios = R6 ? R6[1] : F.sobe ? 8 : 5; for (let k = 0; k < raios; k++) { const t = k / raios * Math.PI * 2 + .3, w = R6 ? R6[2] : F.sobe ? .13 : .2, Q = (r, d) => [a.x + Math.cos(t + d) * r, a.y + Math.sin(t + d) * r, z1 + s * .3]; pele([[Q(a.r * .1, -.9), Q(a.r * .1, .9)], [Q(a.r * .6, -w), Q(a.r * .6, w)]], aro, [0, 0, s]); } pele([anel(a.r * .15, z1 + s * .5), anel(0, z1 + s * .5)], escurece(aro, .7), [0, 0, s]);
  }));
  const extra = F.caixas ? 13 : F.taxi ? 8 : F.giro ? 6 : F.asa?.[0] > 9 || F.prancha ? 5 : 1;
  return { malha: mal, alto: (Math.max(yR, aberto ? Y(0) : 0) + extra) * ESC, larg: meia * 2 * ESC, comp: L * ESC };
}
export const temModelo = m => !!FICHA[m];
