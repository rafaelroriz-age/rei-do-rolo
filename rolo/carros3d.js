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

/** Esculpe o carro. c: { m, cor, pecas, uso }. preparado: carro com a preparação completa. longe: versão leve, para quem está pequeno na tela.
 * Devolve { malha, alto, larg, comp, raio, banco } nas medidas do mundo. banco: onde fica o topo da cabeça do motorista. */
const CARBONO = '#2e3040', RODAS3D = { 1: ['#dfe4ee', 5, .34], 2: ['#e6c27a', 14, .09], 3: ['#f4f5f8', 5, .2], 4: ['#c9ced9', 6, .24], 5: ['#565a68', 12, .1], 6: ['#3c404c', 8, .17] };
const TINTAS = new Map(), c3 = q => { if (typeof q !== 'string') return q; let v = TINTAS.get(q); if (!v) TINTAS.set(q, v = cor3(q)); return v; };
/** Altura do capô e da tampa em relação à borda, do meio (0) para o lado (1): cantos vivos nos quadrados, redondos nos outros. */
const DOMO_Q = [[0, 1.5], [.56, 1.35], [.62, .75], [.8, .62], [.92, .45], [1, 0]], DOMO_R = [[0, 3.1], [.3, 2.95], [.56, 2.6], [.62, 1.9], [.8, 1.65], [.92, 1.05], [1, 0]];
const CORTE_Q = [[0, .93], [.1, .985], [.44, 1], [.74, 1], [.79, .982], [1, .94]], CORTE_R = [[0, .9], [.1, .965], [.24, .985], [.44, 1], [.74, .995], [.79, .965], [.9, .925], [1, .855]];
const ALGARISMO = { 1: [[1, 0, 1, 4]], 2: [[0, 4, 2, 4], [2, 2, 2, 4], [0, 2, 2, 2], [0, 0, 0, 2], [0, 0, 2, 0]], 3: [[0, 4, 2, 4], [2, 0, 2, 4], [0, 2, 2, 2], [0, 0, 2, 0]], 5: [[0, 4, 2, 4], [0, 2, 0, 4], [0, 2, 2, 2], [2, 0, 2, 2], [0, 0, 2, 0]], 6: [[0, 4, 2, 4], [0, 0, 0, 4], [0, 2, 2, 2], [2, 0, 2, 2], [0, 0, 2, 0]], 7: [[0, 4, 2, 4], [2, 0, 2, 4]], 0: [[0, 4, 2, 4], [0, 0, 0, 4], [2, 0, 2, 4], [0, 0, 2, 0]] };
export function esculpe(c, preparado = false, { longe = false } = {}) {
  const m = c.m === 'alv' && preparado ? 'c2' : c.m, F = FICHA[m], { P, rodas } = perfil(m, F), pecas = c.pecas || [], kit = preparado && KIT[m] || {}, [L] = P.t, tv = {}, tem = k => pecas.includes(k), fino = !longe;
  const chao = Math.max(...rodas.map(q => q[1] + q[2])), Y = y => chao - y; // y do desenho → altura do chão
  for (const k of pecas) if (TUNING[k]?.v) tv[TUNING[k].slot] = TUNING[k].v;
  const sobe = (F.sobe || 0) - (tem('p_rebaixa') || tem('k_coil') || preparado ? 2.5 : 0), rR = F.roda || 0, quad = F.r < .3;
  const cor = (c.cor && TINTA3D[c.cor]) || F.cor, pinta = q => q === F.cor || q === 0 ? cor : q, meia = F.l || 26, aperta = F.t || (quad ? .84 : .79), red = F.r, dano = ['f', 'l', 't'].map(k => nivel(c.uso?.[k]));
  const teto = F.teto || F.cima || cor, cima = F.cima && !c.cor ? F.cima : cor, baixo = c.cor ? null : F.baixo, LATA = new Set([cor, cima, baixo, teto]), escura = escurece(cor, .42), sombria = escurece(cor, .72);
  LATA.delete(PRETO); LATA.delete(null);
  const mal = new Malha(), par = f => { for (const s of [-1, 1]) f(s); };
  /* ---- utilidades de malha ---- */
  const mundo = p => [p[2] * ESC, p[1] * ESC, (p[0] - L / 2) * ESC];
  /** Uma pele: grade de pontos com normais suaves, menos nas quinas. fora: para que lado ela olha. q: cor, ou função que dá cor ou { c, t } por célula.
   * vivo: linhas ({ i, j }) onde a dobra é sempre viva. uv: coordenadas do reflexo do vidro. */
  const pele = (g, q, fora, tipo = 0, quina = .8, vivo, uv) => {
    const n = g.length - 1, k = g[0].length - 1, fn = [], dir = typeof fora === 'function' ? fora : () => fora;
    for (let i = 0; i < n; i++) { const l = fn[i] = []; for (let j = 0; j < k; j++) { const a = g[i][j], b = g[i + 1][j], d = g[i + 1][j + 1], e = g[i][j + 1], ux = d[0] - a[0], uy = d[1] - a[1], uz = d[2] - a[2], wx = e[0] - b[0], wy = e[1] - b[1], wz = e[2] - b[2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx, h = Math.sqrt(x * x + y * y + z * z); if (h < 1e-5) { l[j] = null; continue; } const f = dir(a, d), s = (x * f[0] + y * f[1] + z * f[2] < 0 ? -1 : 1) / h; l[j] = [x * s, y * s, z * s]; } }
    const vi = vivo?.i, vj = vivo?.j, pts = g.map(l => l.map(mundo));
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) {
      const f = fn[i][j]; let cc = typeof q === 'function' ? q(i, j) : q, tp = tipo; if (!f || !cc) continue; if (cc.c) { tp = cc.t; cc = cc.c; } if (!tp && LATA.has(cc)) tp = 7; const C = c3(cc);
      const N = (y, x) => { let a = 0, b = 0, d = 0; for (let yy = y - 1; yy <= y; yy++) { if (yy !== i && vi?.has(y)) continue; const l = fn[yy]; if (l) for (let xx = x - 1; xx <= x; xx++) { if (xx !== j && vj?.has(x)) continue; const h = l[xx]; if (h && h[0] * f[0] + h[1] * f[1] + h[2] * f[2] > quina) { a += h[0]; b += h[1]; d += h[2]; } } } const h = Math.sqrt(a * a + b * b + d * d) || 1; return [d / h, b / h, a / h]; };
      const V = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([y, x]) => [pts[y][x], N(y, x), uv ? uv(y, x) : [0, 0]]), tri = (a, b, d) => { if (a[0] === b[0] || b[0] === d[0]) return; for (const v of [a, b, d]) mal.vert(v[0], v[1], C, tp, v[2][0], v[2][1]); };
      const igual = (a, b) => Math.abs(a[0][0] - b[0][0]) + Math.abs(a[0][1] - b[0][1]) + Math.abs(a[0][2] - b[0][2]) < 1e-6; if (!igual(V[0], V[1]) && !igual(V[1], V[2])) tri(V[0], V[1], V[2]); if (!igual(V[2], V[3]) && !igual(V[3], V[0])) tri(V[0], V[2], V[3]);
    }
  };
  const caixa = (x0, x1, y0, y1, z0, z1, q, { tipo = 0, topo } = {}) => mal.caixa((z0 + z1) / 2 * ESC, y0 * ESC, ((x0 + x1) / 2 - L / 2) * ESC, Math.abs(z1 - z0) * ESC, (y1 - y0) * ESC, (x1 - x0) * ESC, q, { tipo: tipo || (LATA.has(q) ? 7 : 0), topo });
  const bola = (x, y, z, rx, ry, rz, q, tipo = 0, n = 10) => mal.bola(z * ESC, y * ESC, (x - L / 2) * ESC, rz * ESC, ry * ESC, rx * ESC, c3(q), { n: fino ? n : 6, tipo: tipo || (LATA.has(q) ? 7 : 0) });
  /** Cano de a até b, com a boca escura se pedir. */
  const cano = (a, b, r, q, { tipo = 0, n = 10, boca } = {}) => {
    const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d) || 1, e = d.map(v => v / l), ref = Math.abs(e[1]) > .9 ? [1, 0, 0] : [0, 1, 0], x = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], nm = v => { const h = Math.hypot(...v) || 1; return v.map(z => z / h); }, A = nm(x(e, ref)), B = x(e, A); if (longe) n = 5;
    const anel = (o, r) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * 6.2832; return o.map((v, k) => v + (A[k] * Math.cos(t) + B[k] * Math.sin(t)) * r); }), meio = a.map((v, i) => (v + b[i]) / 2);
    pele([anel(a, r), anel(b, r)], q, (p, s) => { const g = p.map((v, i) => (v + s[i]) / 2 - meio[i]), h = g[0] * e[0] + g[1] * e[1] + g[2] * e[2]; return g.map((v, i) => v - e[i] * h); }, tipo, .3); pele([anel(b, r), anel(b, boca ? r * .72 : 0)], q, e, tipo); if (boca) pele([anel(b.map((v, i) => v - e[i] * .3), r * .74), anel(b.map((v, i) => v - e[i] * .3), 0)], boca, e, 4);
  };
  /** De a até b passando por todos os nós da malha de baixo, para o adesivo não afundar nem boiar. */
  const cortes = (a, b, nos) => { const x0 = Math.min(a, b), x1 = Math.max(a, b), l = [x0, ...nos.filter(x => x > x0 + .01 && x < x1 - .01), x1]; return a > b ? l.reverse() : l; };
  const passos = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lin(a, b, i / n)), ordena = l => [...new Set(l)].sort((a, b) => a - b).filter((x, i, q) => !i || x - q[i - 1] > .02);
  const linha = pts => x => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return lin(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0] || 1)); return pts.at(-1)[1]; };
  const reta = (nos, f) => u => { let i = 1; while (i < nos.length - 1 && nos[i] < u) i++; return lin(f(nos[i - 1]), f(nos[i]), (u - nos[i - 1]) / (nos[i] - nos[i - 1])); };

  /* ---- medidas da carroceria ---- */
  const ergue = l => l.map(([x, y]) => [x, Y(y) + sobe]), tras = ergue(P.tras), frente = ergue(P.frente), alto = ergue(P.alto), cinto = Y(P.cinto) + sobe, tb = tras.at(-1)[0], wb = frente[0][0], aberto = !!F.aberto;
  const topoPts = aberto ? [...tras.filter(q => q[0] < 40), [Math.max(41, tb), Math.min(cinto, tras.at(-1)[1])], [wb - 2, cinto], ...frente] : [...tras, ...(F.cacamba ? [[tb + .5, cinto]] : [[tb + 5, Math.max(cinto - 1, Math.min(cinto, tras.at(-1)[1]))]]), [wb - Math.max(6, (frente[0][1] - cinto) * 7), cinto], ...frente], topo = linha(topoPts);
  const arcos = rodas.map(([x, , r], i) => { const q = (rR || (F.pneuzao && !i ? 13 : r)); return { x, y: q, r: q, R: q + (F.sobe ? 2.5 : 1.5) + (preparado ? .2 : 0) }; }), sill = (F.sobe ? arcos[0].r * .85 : 6.5) + Math.max(sobe, -2.5) * (F.sobe ? .4 : 1);
  const piso = x => sill + (x < 14 ? (14 - x) * .22 : x > L - 10 ? (x - L + 10) * .12 : 0), arco = x => { let y = 0; for (const a of arcos) { const d = Math.abs(x - a.x); if (d < a.R) y = Math.max(y, a.y + Math.sqrt(a.R * a.R - d * d)); } return y; }, fundo = x => Math.max(piso(x), Math.min(arco(x), topo(x) - 2));
  /** Meia largura da lataria na posição x e na altura y: recolhida embaixo, reta na porta, com o vinco do ombro perto do vidro. */
  const corte = linha(quad ? CORTE_Q : CORTE_R), larg = (x, y) => { const a = piso(x), h = prende((y - a) / (topo(x) - a || 1), 0, 1); let an = 0; for (const q of arcos) { const d = (x - q.x) / (q.R * 1.5); an = Math.max(an, Math.max(0, 1 - d * d)); } return meia * corte(h) + ((F.anca || .6) + (tv.paralama ? 2.4 : 0)) * an * (h < .74 ? .75 + .25 * h / .74 : Math.max(0, 1 - (h - .74) / .26)); };
  const cT = prende(lin(2.2, 9, red), 1, arcos[0].x - arcos[0].R - 6.2), cF = prende(lin(2.2, 9, red), 1, L - arcos[1].x - arcos[1].R - 6.2), afina = lin(.965, .86, red), curva = u => Math.max(0, (Math.abs(u) - .45) / .55) ** 2.2, torto = (frentona, u, h) => { const n = dano[frentona ? 0 : 2]; return n ? n * 1.5 * Math.max(0, ruido(Math.round(u * 3 + 9), Math.round(h * 4) + (frentona ? 3 : 8)) - .15) : 0; };
  /** Frente e traseira: cantos arredondados, para-choque saltado embaixo e a ponta que recua em cima. */
  const salto = linha([[0, .2], [.06, 1.1], [.38, 1.5], [.42, 1.3], [.46, 0], [1, 0]]);
  const ponta = f => { const canto = f ? cF : cT, xe = f ? L - 1 : 1, s = f ? -1 : 1, yT = topo(f ? L - 3 : 3), yB = piso(xe) + (f ? 0 : 1); return { f, s: -s, yT, yB, em: (u, h) => { const y = lin(yB, yT, h), rec = canto * curva(u) + u * u * lin(.5, 1.3, red) + ((h > .79 ? (h - .79) / .21 * lin(1.2, 2.6, red) : 0) + (h < .1 ? (.1 - h) / .1 * 1.6 : 0)) * (1 - u ** 6) + torto(f, u, h) - (F.pc ? 0 : salto(h) * (1 - u ** 8)); const x = xe + s * (rec + .8), w = larg(f ? L - canto - 3 : canto + 3, y) * lin(1, afina, Math.min(1, Math.abs(u) * 1.2)); return [x, y, u * w]; } }; }, FR = ponta(true), TR = ponta(false);
  const U = fino ? [-1, -.95, -.87, -.76, -.62, -.4, 0, .4, .62, .76, .87, .95, 1] : [-1, -.86, -.6, 0, .6, .86, 1], ALT = fino ? [0, .1, .24, .38, .42, .46, .6, .74, .79, .9, 1] : [0, .1, .42, .46, .74, .79, 1];
  const corAlt = h => baixo && h < .5 ? baixo : F.cima && !c.cor && h > .5 ? F.cima : cor;
  for (const q of [FR, TR]) { q.g = ALT.map(h => U.map(u => q.em(u, h))); pele(q.g, i => corAlt((ALT[i] + ALT[i + 1]) / 2), [q.s, .1, 0], 0, .8, { i: new Set(F.pc ? [] : [ALT.indexOf(.42), ALT.indexOf(.46)]) }); }
  /** Ponto da frente ou da traseira como ela ficou na malha, afastado de fora. */
  const naFace = (q, u, h, fora = 0) => { let i = 1, j = 1; while (i < ALT.length - 1 && ALT[i] < h) i++; while (j < U.length - 1 && U[j] < u) j++; const t = (h - ALT[i - 1]) / (ALT[i] - ALT[i - 1]), v = (u - U[j - 1]) / (U[j] - U[j - 1]), g = q.g, p = k => lin(lin(g[i - 1][j - 1][k], g[i - 1][j][k], v), lin(g[i][j - 1][k], g[i][j][k], v), t), a = Math.abs(u); return [p(0) + q.s * fora * (a > .9 ? .5 : 1), p(1), p(2) + Math.sign(u) * fora * (a > .9 ? .9 : a * .5)]; };

  /* ---- laterais, com a caixa de roda recortada ---- */
  const xi = cT + 5, xf = L - cF - 5, DOBRAS = topoPts.map(q => q[0]).filter(x => x > xi && x < xf), xs = [xi, xf, tb, wb, ...DOBRAS]; for (let x = xi + 6; x < xf - 2; x += fino ? 7 : 16) if (!arcos.some(a => Math.abs(x - a.x) < a.R + 2)) xs.push(x); for (const a of arcos) for (const k of fino ? [1.03, .985, .92, .8, .62, .38, .13] : [1.03, .96, .7, .3]) xs.push(prende(a.x + a.R * k, xi, xf), prende(a.x - a.R * k, xi, xf)); const XS = [...xs].filter(x => x > xi - .01 && x < xf + .01).sort((a, b) => a - b).filter((x, i, l) => !i || x - l[i - 1] > .15);
  const lado = (x, y, s, fora = 0) => { const n = dano[1]; return [x, y, s * (larg(x, y) + fora - (n ? n * .9 * Math.max(0, ruido(Math.round(x / 9), Math.round(y / 7)) - .45) : 0))]; }, nT = ALT;
  const colunas = s => XS.map(x => { const a = piso(x), b = topo(x), f = fundo(x); return nT.map(k => lado(x, Math.max(f, lin(a, b, k)), s)); }), COL = { 1: colunas(1), '-1': colunas(-1) };
  /** Ponto da lateral como ela ficou na malha: liga reto entre as colunas e os níveis. */
  const naMalha = (x, y, s, fora) => { const C = COL[s]; x = prende(x, XS[0], XS.at(-1)); let i = 1; while (i < XS.length - 1 && XS[i] < x) i++; const z = c => { let j = 1; while (j < c.length - 1 && c[j][1] < y) j++; const [a, b] = [c[j - 1], c[j]]; return lin(a[2], b[2], prende((y - a[1]) / (b[1] - a[1] || 1), 0, 1)); }; return [x, y, lin(z(C[i - 1]), z(C[i]), (x - XS[i - 1]) / (XS[i] - XS[i - 1] || 1)) + s * fora]; };
  { const meioY = lin(sill, cinto, .5), vivo = { j: new Set([nT.indexOf(.1), nT.indexOf(.74), nT.indexOf(.79)]) }; par(s => { const fim = q => q.g.map(l => l[s < 0 ? 0 : U.length - 1]), g = [fim(TR), ...COL[s], fim(FR)]; pele(g, (i, j) => { const a = g[i][j][1] + g[i + 1][j + 1][1]; return corAlt((a / 2 - sill) / (meioY - sill) / 2); }, [0, 0, s], 0, .7, vivo); }); }

  /* ---- tampas: porta-malas, capô e, debaixo do vidro, o forro da cabine ---- */
  const tampaX = ordena([...XS.filter(x => !arcos.some(a => Math.abs(x - a.x) < a.R * .95)), ...DOBRAS, ...arcos.map(a => a.x), tb, tb + 1.4, wb - 1.4, wb].filter(x => x >= xi && x <= xf)), cx0 = xi + .5, cx1 = tb - 1.5, UC = fino ? [-1, -.92, -.8, -.62, -.56, -.3, 0, .3, .56, .62, .8, .92, 1] : [-1, -.92, -.56, 0, .56, .92, 1], domo = linha(quad ? DOMO_Q : DOMO_R), cupula = reta(UC, u => domo(Math.abs(u))), baixa = x => F.van || F.cacamba && x < wb ? .3 : x >= wb - .1 ? 1 : x <= tb + .1 ? .8 : .12;
  const topoM = x => { x = prende(x, tampaX[0], tampaX.at(-1)); let i = 1; while (i < tampaX.length - 1 && tampaX[i] < x) i++; const a = tampaX[i - 1], b = tampaX[i], t = (x - a) / (b - a || 1), l = q => larg(q, topo(q)); return [lin(topo(a), topo(b), t), lin(l(a), l(b), t), lin(baixa(a), baixa(b), t)]; };
  const tampa = (x, u, fora = 0) => { const [y, w, k] = topoM(x); return [prende(x, tampaX[0], tampaX.at(-1)), y + cupula(u) * k + fora, u * w]; };
  if (F.cacamba) { for (const x of [cx0, cx1]) tampaX.push(x); tampaX.sort((a, b) => a - b); }
  const CAPO = tv.capo === '1' ? CARBONO : F.capo || cima, FORRO = '#20212c';
  { const beira = q => UC.map(u => { const p = q.em(u, 1); return [p[0], p[1] + cupula(u) * .4, p[2]]; }), g = [beira(TR), ...tampaX.map(x => UC.map(u => tampa(x, u))), beira(FR)], n = g.length - 2;
    pele(g, (i, j) => { const x = (g[i][1][0] + g[i + 1][1][0]) / 2, u = Math.abs(UC[j] + UC[j + 1]) / 2; if (F.cacamba && x > cx0 && x < cx1 && u < .91) return null; return x > wb - .2 ? CAPO : x > tb && i && i < n && u < .79 ? { c: FORRO, t: 4 } : cima; }, [0, 1, 0], 0, .88); for (const [a, b] of [[TR, 0], [FR, g.length - 1]]) pele([UC.map(u => a.em(u, 1)), g[b]], cima, [b ? 1 : -1, .6, 0]); }
  if (F.cacamba) { const w = larg(20, topo(20)) * .9, y1 = topo(20) + .3, y0 = Math.max(arcos[0].y + arcos[0].R * .55, y1 - 13); pele([[[cx0, y0, -w], [cx0, y0, w]], [[cx1, y0, -w], [cx1, y0, w]]], PLAST, [0, 1, 0]); pele([[[cx0, y0, -w], [cx0, y0, w]], [[cx0, y1, -w], [cx0, y1, w]]], '#2c2d36', [1, 0, 0]); pele([[[cx1, y0, -w], [cx1, y0, w]], [[cx1, y1 + 3, -w], [cx1, y1 + 3, w]]], '#2c2d36', [-1, 0, 0]); for (const s of [-1, 1]) { pele([[[cx0, y0, s * w], [cx1, y0, s * w]], [[cx0, y1, s * w], [cx1, y1, s * w]]], '#2c2d36', [0, 0, -s]); caixa(arcos[0].x - 9, arcos[0].x + 9, y0, y0 + 4, s * w - (s > 0 ? 6 : 0), s * w + (s > 0 ? 0 : 6), '#33343e'); if (fino) { caixa(cx0, cx1, y1 + .6, y1 + 1.8, s * (w + 1) - .9, s * (w + 1) + .9, PRETO); for (let x = cx0 + 5; x < cx1 - 3; x += 7) caixa(x, x + .7, y0, y1, s * w - .5, s * w + .5, '#3c3d48'); } } if (fino) for (let z = -w + 4; z < w - 2; z += 4.4) caixa(cx0 + 1, cx1 - 1, y0, y0 + .5, z, z + 1.4, '#4a4b56'); }
  // assoalho e o escuro dentro da caixa de roda
  pele([xi, xf].map(x => [-1, 1].map(z => [x, sill + .5, z * meia * .85])), PRETO, [0, -1, 0], 4);
  for (const a of arcos) caixa(a.x - a.R - .4, a.x + a.R + .4, Math.min(sill, a.y * .7), Math.min(a.y + a.R + .5, topo(a.x) - 1.5), -meia * .8, meia * .8, '#14141c', { tipo: 4 });
  if (F.sobe) { caixa(arcos[0].x, arcos[1].x, arcos[0].y - 1, sill + 1, -7, 7, PLAST); for (const a of arcos) { cano([a.x, a.y, -meia + 6], [a.x, a.y, meia - 6], 1.8, '#6a6f7c'); if (fino) par(s => cano([a.x - 2, a.y, s * (meia - 9)], [a.x - 3, sill + 6, s * (meia - 10)], 1.5, '#ee3a30')); } }
  // beirada da caixa de roda: a dobra da lata para dentro e o friso em volta
  par(s => { for (const a of arcos) {
    const abas = F.abas && !tv.paralama, larga = tv.paralama ? 3.4 : abas ? 3.2 : 1.5, sai = tv.paralama ? 2 : abas ? 1.3 : .75, k = tv.paralama ? sombria : abas ? F.abas : corAlt(.3), n = fino ? 14 : 7, t0 = Math.asin(prende((piso(a.x) - a.y) / a.R, -.9, .9)), P2 = (r, fora) => passos(t0, Math.PI - t0, n).map(t => { const x = prende(a.x + Math.cos(t) * r, xi, xf), y = prende(a.y + Math.sin(t) * r, piso(x), topo(x) - .5), p = naMalha(x, Math.max(y, fundo(x)), s, fora); return [x, y, p[2]]; }), dentro = P2(a.R, -5.5), A = P2(a.R, sai), B = P2(a.R + larga * .55, sai), D = P2(a.R + larga, 0);
    pele([dentro, A], '#23232e', (p, q) => [a.x - (p[0] + q[0]) / 2, a.y - (p[1] + q[1]) / 2, 0], 0, .4); pele([A, B, D], tv.paralama || abas ? k : k, [0, .2, s], tv.paralama ? 7 : 0, .7, { i: new Set([1]) });
    if (tv.paralama && fino) for (const t of [.5, 1.05, 1.57, 2.09, 2.64]) { const x = a.x + Math.cos(t) * (a.R + 2.5), y = Math.min(a.y + Math.sin(t) * (a.R + 2.5), topo(x) - 1); if (x > xi && x < xf) bola(x, y, naMalha(x, y, s, 1)[2], .55, .55, .4, '#c9ced9', 0, 5); }
  } });

  /* ---- adesivos que seguem a superfície ---- */
  const val = (f, u) => typeof f === 'function' ? f(Math.abs(u)) : f;
  const naPonta = (q, u0, u1, h0, h1, k, fora = .5, tipo = 0) => { const us = cortes(u0, u1, U), fixo = typeof h0 !== 'function' && typeof h1 !== 'function', ts = fixo ? cortes(h0, h1, ALT).map(h => (h - h0) / (h1 - h0 || 1)) : [0, .25, .5, .75, 1]; pele(ts.map(t => us.map(u => naFace(q, u, lin(val(h0, u), val(h1, u), t), fora))), k, [q.s, 0, 0], tipo); };
  const redondo = (q, u, h, raio, k, fora = .8, tipo = 0, bojo = 0) => { const p = naFace(q, u, h), X = p[0] + q.s * (fora + .5), n = fino ? 14 : 8; pele((bojo && fino ? [1, .7, .35, 0] : [1, 0]).map(r => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2, e = r * raio; return [X + q.s * (bojo * (1 - r * r) - Math.abs(Math.cos(a) * e) * .1), p[1] + Math.sin(a) * e, p[2] + Math.cos(a) * e]; })), k, [q.s, 0, 0], tipo, .2); };
  const aroLuz = (q, u, h, raio, larg, k, fora, tipo = 0) => { const p = naFace(q, u, h), X = p[0] + q.s * (fora + .5), n = fino ? 14 : 8, a = (r, o) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * 6.2832; return [X + q.s * (o - Math.abs(Math.cos(t) * r) * .1), p[1] + Math.sin(t) * r, p[2] + Math.cos(t) * r]; }); pele([a(raio, -.9), a(raio, .3), a(raio - larg * .5, .6), a(raio - larg, .1)], k, [q.s, 0, 0], tipo, .3); };
  const noLado = (x0, x1, y0, y1, s, k, fora = .35, tipo = 0) => { const X = cortes(Math.max(x0, xi), Math.min(x1, xf), XS), f = (v, x) => typeof v === 'function' ? v(x) : v, alt = Math.max(...X.map(x => f(y1, x) - f(y0, x))), n = alt > 4 ? Math.min(8, Math.ceil(alt / 2)) : alt > 1.5 ? 2 : 1; pele(X.map(x => passos(0, 1, n).map(t => naMalha(x, Math.max(lin(f(y0, x), f(y1, x), t), fundo(x)), s, fora))), k, [0, 0, s], tipo); };
  const naTampa = (x0, x1, u0, u1, k, fora = .45, tipo = 0) => pele(cortes(Math.max(x0, xi), Math.min(x1, xf), tampaX).map(x => cortes(u0, u1, UC).map(u => tampa(x, u, fora))), k, [0, 1, 0], tipo);
  const hDe = (q, y) => prende((y - q.yB) / (q.yT - q.yB), 0, 1), vH = v => hDe(TR, (1 - v) * chao + sobe);
  /** A volta da ponta inteira numa altura: lateral, canto, frente, canto, lateral. Cada ponto sabe para onde é "fora". */
  const volta = (q, h) => { const a = arcos[q.f ? 1 : 0], x0 = q.f ? a.x + a.R + 1.6 : a.x - a.R - 1.6, fim = q.f ? xf : xi, lat = s => (q.f ? x0 < fim - .5 : x0 > fim + .5) ? [x0, fim].map(x => naMalha(x, Math.max(fundo(x), lin(piso(x), topo(x), h)), s, 0)) : [], l = [...lat(-1), ...U.map(u => naFace(q, u, h)), ...lat(1).reverse()]; return l.map((p, i) => { const A = l[Math.max(0, i - 1)], B = l[Math.min(l.length - 1, i + 1)], dx = B[0] - A[0], dz = B[2] - A[2], m = Math.hypot(dx, dz) || 1, v = [dz / m, -dx / m], g = v[0] * q.s + v[1] * Math.sign(p[2]) * .5 < 0 ? -1 : 1; return [p, [v[0] * g, v[1] * g]]; }); };
  /** Peça que abraça a ponta: perfil = [[altura, quanto sai]]. */
  const barra = (q, perfil, k, tipo = 0) => pele(perfil.map(([h, o, dy = 0]) => volta(q, h).map(([p, v]) => [p[0] + v[0] * o, p[1] + dy, p[2] + v[1] * o])), k, (a, d) => { const x = (a[0] + d[0]) / 2, z = (a[2] + d[2]) / 2; return [x > L * .5 ? .3 + (x > L - cF - 6 ? 1 : 0) : -.3 - (x < cT + 6 ? 1 : 0), .1, Math.sign(z) * (Math.abs(z) > meia * .7 ? 1 : 0)]; }, tipo, .75);

  /* ---- para-choques ---- */
  const cromado = F.pc === CROMO;
  if (F.pc) for (const q of [FR, TR]) { const [a, b] = cromado ? [.2, .36] : [.06, .4]; barra(q, cromado ? [[a, .3], [a, 2], [(a + b) / 2, 2.7], [b, 2], [b, .2]] : [[0, .2], [a, 1.7], [b - .06, 2.1], [b, 1.5], [b, .1]], F.pc, cromado ? 10 : 0); if (fino) { if (cromado) { par(s => { const p = naFace(q, s * .36, .28); caixa(p[0] + (q.f ? .5 : -3.4), p[0] + (q.f ? 3.4 : -.5), p[1] - 3, p[1] + 3.2, p[2] - 1, p[2] + 1, CROMO, { tipo: 10 }); }); } else barra(q, [[.25, 2.05], [.3, 2.15]], '#5b5d69'); } }
  else if (fino) { barra(TR, [[0, .2], [0, .9], [.13, .9], [.14, .1]], PRETO); barra(FR, [[0, 0], [0, 1.5], [.035, 1.5], [.04, .3]], PRETO); }

  /* ---- frente: grade, faróis, placa ---- */
  const quebra = s => dano[0] > 2 && s > 0, SETA = '#ff9a2e', placa = (q, h, fora) => { naPonta(q, -.215, .215, h, h + .15, PRETO, fora); naPonta(q, -.195, .195, h + .015, h + .135, PLACA, fora + .25); if (fino) { naPonta(q, -.195, .195, h + .105, h + .135, '#2b57a8', fora + .4); for (const [a, b] of [[-.15, -.03], [.01, .15]]) naPonta(q, a, b, h + .04, h + .085, '#4a4d5c', fora + .4); } };
  { const y = F.f, ripas = (u, hs, k, tipo = 0) => { if (fino) for (const h of hs) naPonta(FR, -u, u, h, h + .022, k, .75, tipo); }, emblema = (h, r = 1.5) => fino && redondo(FR, 0, h, r, CROMO, .9, 10);
    if (y === 'q') {
      naPonta(FR, -.97, .97, .5, .86, PRETO, .45); ripas(.47, [.56, .63, .7, .77], '#565866'); emblema(.68);
      par(s => { naPonta(FR, s * .5, s * .88, .53, .83, '#8d929e', .7, 10); naPonta(FR, s * .525, s * .69, .56, .8, quebra(s) ? PLAST : FAROL, 1, 2); naPonta(FR, s * .71, s * .86, .56, .8, quebra(s) ? PLAST : FAROL, 1, 2); if (fino && !quebra(s)) naPonta(FR, s * .56, s * .6, .6, .76, '#ffffff', 1.2, 2); naPonta(FR, s * .9, s * .995, .54, .82, SETA, .9, 2); });
    } else if (y === 'r') {
      naPonta(FR, -.93, .93, .48, .85, PRETO, .45); ripas(.52, [.53, .6, .67, .74, .81], '#aeb4c0', 10); emblema(.66, 1.8);
      par(s => { redondo(FR, s * .7, .665, 4.5, '#23242e', .3); aroLuz(FR, s * .7, .665, 4.5, 1.1, CROMO, .5, 10); redondo(FR, s * .7, .665, 3.5, quebra(s) ? PLAST : FAROL, .55, 2, 1.1); if (fino && !quebra(s)) { const p = naFace(FR, s * .7, .665); bola(p[0] + 2, p[1] + 1.2, p[2] + 1, .3, .8, .8, '#ffffff', 2, 6); } naPonta(FR, s * .9, s * .97, .46, .56, SETA, .9, 2); });
    } else if (y === 'o') {
      par(s => { redondo(FR, s * .72, .72, 4.9, cor, .1); aroLuz(FR, s * .72, .72, 4.9, 1, F.pc ? CROMO : PRETO, .4, F.pc ? 10 : 0); redondo(FR, s * .72, .72, 3.9, quebra(s) ? PLAST : FAROL, .5, 2, 1.5); if (fino && !quebra(s)) { const p = naFace(FR, s * .72, .72); bola(p[0] + 2.2, p[1] + 1.4, p[2] + 1, .3, .9, .9, '#ffffff', 2, 6); } redondo(FR, s * .72, .49, 1.5, SETA, .5, 2); });
      naPonta(FR, -.42, .42, .1, .3, PRETO, .5); ripas(.4, [.15, .22], '#565866'); naPonta(FR, -.3, .3, .735, .765, CROMO, .6, 10); emblema(.75, 1.7);
    } else {
      const b0 = u => .565 + .07 * Math.max(0, u - .46) / .54, b1 = u => .665 + .2 * (Math.max(0, u - .46) / .54) ** .7, me = (f, d) => u => f(u) + d;
      par(s => { naPonta(FR, s * .46, s, b0, b1, PRETO, .4); naPonta(FR, s * .5, s * .985, me(b0, .025), me(b1, -.025), quebra(s) ? PLAST : '#cfdfe8', .65, 2); if (fino && !quebra(s)) { naPonta(FR, s * .51, s * .97, me(b0, .025), me(b0, .055), '#ffffff', .95, 2); naPonta(FR, s * .93, s * .985, me(b0, .07), me(b1, -.03), SETA, .9, 2); } for (const u of [.66, .82]) { const h = (b0(u) + b1(u)) / 2 + .012, r = (b1(u) - b0(u) - .05) * (FR.yT - FR.yB) * .5; if (fino) redondo(FR, s * u, h, r, '#3a3f4d', .75); redondo(FR, s * u, h, r * .72, quebra(s) ? PLAST : FAROL, .95, 2); } });
      naPonta(FR, -.37, .37, .5, .7, PRETO, .45); ripas(.35, [.545, .6, .655], '#565866'); if (F.motor) naPonta(FR, -.37, .37, .5, .7, cor, .5); emblema(F.motor ? .8 : .61, 1.6);
      naPonta(FR, -.58, .58, .08, .32, PRETO, .4); ripas(.56, [.13, .2], '#454755');
      if (fino) par(s => { naPonta(FR, s * .66, s * .92, u => .1 + .05 * (u - .66), u => .3 - .2 * (u - .66), PRETO, .4); redondo(FR, s * .78, .2, 1.1, '#aebcc8', .6); });
    }
    placa(FR, .24, F.pc ? 2.6 : .9); if (F.labio) naPonta(FR, -1, 1, 0, .08, F.labio, 1.7); }

  /* ---- traseira: lanternas, placa, escapamento ---- */
  if (F.meio) { naPonta(TR, -.55, .55, vH(F.tr ? F.tr[3] : .58), vH(F.tr ? F.tr[2] : .42), F.meio, .45); if (fino && F.f !== 'q' && F.tr) naPonta(TR, -.5, .5, lin(vH(F.tr[3]), vH(F.tr[2]), .42), lin(vH(F.tr[3]), vH(F.tr[2]), .58), '#a8282a', .7, 2); }
  if (F.tr) { const [a, b, v0, v1] = F.tr, h1 = Math.min(.95, vH(v0)), h0 = Math.min(h1 - .12, vH(v1)), d = h1 - h0; par(s => { const ruim = dano[2] > 2 && s < 0; naPonta(TR, s * (a - .03), s * Math.min(1, b + .03), h0 - .03, h1 + .03, PRETO, .45);
    if (F.triplo) for (let i = 0; i < 3; i++) naPonta(TR, s * (a + i * .15), s * (a + i * .15 + .1), h0, h1, LANT, .8, 2);
    else { naPonta(TR, s * a, s * b, h0, h1, ruim ? '#5a2426' : LANT, .8, 2); if (b - a > .3) { naPonta(TR, s * a, s * (a + .09), h0 + .02, h1 - .02, '#ffe9c9', 1.05, 2); if (fino && !ruim) { naPonta(TR, s * (a + .12), s * (b - .1), h0 + d * .3, h0 + d * .7, '#ff7a5c', 1.05, 2); naPonta(TR, s * (b - .075), s * (b - .01), h0 + .02, h1 - .02, SETA, 1.05, 2); } } else { naPonta(TR, s * a, s * b, h0, lin(h0, h1, .26), '#ffb43c', 1.05, 2); if (fino && !ruim) { naPonta(TR, s * a, s * b, lin(h0, h1, .29), lin(h0, h1, .44), '#ffe9c9', 1.05, 2); naPonta(TR, s * lin(a, b, .25), s * lin(a, b, .75), lin(h0, h1, .58), lin(h0, h1, .88), '#ff7a5c', 1.05, 2); } } } }); }
  if (F.trr) par(s => { for (const u of F.trr) { const h = vH(.47), z = F.trr.length > 1 ? 3 : 5.2; aroLuz(TR, s * u, h, z + .9, 1.1, PRETO, .4); redondo(TR, s * u, h, z, LANT, .5, 2, .8); redondo(TR, s * u, h, z * .42, '#ff8a6a', 1.5, 2); } });
  placa(TR, F.pc && F.pc !== CROMO ? .46 : .4, F.pc ? 1 : .8);
  if (!tv.escape) par(s => { if (s > 0 || F.anca > 1 || preparado) { const p = TR.em(s * .55, 0), e = [p[0] - 2, p[1] + 1, p[2]]; cano([p[0] + 6, p[1] + 1, p[2]], e, 1.7, '#9aa0ad', { tipo: 10, boca: PRETO }); } });
  if (F.motor && fino) for (const h of [.1, .15, .2]) naPonta(TR, -.5, .5, h, h + .02, '#565866', .7);

  /* ---- vãos das tampas, das portas e outros detalhes de lata ---- */
  const ax = arcos.map(a => a.x), meioA = ax[0] + arcos[0].R + 1, meioB = ax[1] - arcos[1].R - 1, yM = lin(sill, cinto, .45);
  if (fino && !F.van) {
    const xh = Math.min(xf, L - cF - 3.5); par(s => naTampa(wb + 3, xh, s * .83, s * .852, escura, .16)); naPonta(FR, -.83, .83, .895, .915, escura, .25); naTampa(wb - .2, wb + 2.4, -.86, .86, PRETO, .5);
    if (!F.cacamba) { if (tb > 9 || aberto) par(s => naTampa(xi, tb - 1.5, s * .83, s * .852, escura, .16)); const hb = F.pc && F.pc !== CROMO ? .43 : .48; par(s => naPonta(TR, s * .835, s * .852, Math.max(hb, .5), .99, escura, .25)); }
    else { naPonta(TR, -.84, .84, .97, .99, escura, .3); par(s => naPonta(TR, s * .83, s * .85, .46, .98, escura, .3)); naPonta(TR, -.14, .14, .84, .9, PRETO, .6); }
    if (red >= .3) par(s => { const a = linha([[0, .7], [1, .5]]); naTampa(wb + 4, xh - 2, s * .565, s * .58, escurece(CAPO, .8), .12); });
  }
  par(s => {
    if (F.saia) { const h = F.saiaFina ? 2.4 : 6; noLado(xi, xf, x => piso(x), x => Math.max(piso(x) + h, arco(x) + (F.saiaFina ? 0 : 2.6)), s, F.saia, .45); }
    else if (fino && !tv.saia) noLado(meioA - .6, meioB + .6, x => piso(x) - .4, x => piso(x) + 1.1, s, PRETO, .5);
    if (F.friso) { noLado(xi, xf, yM - .2, yM + 2, s, PLAST, .7); if (fino) noLado(xi, xf, yM + .7, yM + 1.1, s, '#8d929e', .85); }
    if (F.xadrez) for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) noLado(14 + i * 4, 18 + i * 4, yM + 3 + j * 2.2, yM + 5.2 + j * 2.2, s, PRETO, .4);
    if (F.rali && !c.cor) { noLado(meioA - 2, meioA + 22, x => lin(sill + 1, yM, (x - meioA) / 40), x => cinto - 2 - Math.max(0, x - meioA - 4) * .5, s, F.rali[0], .4); noLado(meioA + 8, meioA + 15, sill + 1, cinto - 3, s, F.rali[1], .6); }
    if (F.linha) noLado(xi, xf, yM + 3, yM + 4.6, s, F.linha, .55); if (F.neon) noLado(meioA, meioB, sill, sill + 1.3, s, F.neon, .9, 2); if (F.porta) { noLado(meioA + 3, meioB - 2, sill + 2, cinto - 1.5, s, F.porta, .45); noLado(meioA + 8, meioB - 6, yM + 1.4, yM + 2.8, s, '#ffd97a', .8); } if (F.raio) { noLado(lin(meioA, meioB, .3), lin(meioA, meioB, .75), yM + 1.5, yM + 4, s, '#bfe26a', .45); noLado(lin(meioA, meioB, .45), lin(meioA, meioB, .6), yM - 3, yM + 7, s, F.raio, .75); } if (F.bau) noLado(48, 70, yM + 1, yM + 7, s, F.bau, .55);
    if (F.num || kit.num) { const x = lin(meioA, meioB, .6), y = lin(sill, cinto, .4); noLado(x - 7.5, x + 7.5, y - 6.5, y + 6.5, s, PRETO, .6); noLado(x - 6.6, x + 6.6, y - 5.6, y + 5.6, s, '#ffffff', .85); const tx = kit.num || (m === 's5' ? '31' : '7'); [...tx].forEach((n, i) => { const o = (i - (tx.length - 1) / 2) * 5.6; for (const [a, b, d, e] of ALGARISMO[n]) { const X = v => x + s * (o + (v - 1) * 1.5), xa = X(a), xb = X(d); noLado(Math.min(xa, xb) - .65, Math.max(xa, xb) + .65, y - 4 + b * 2 - .65, y - 4 + e * 2 + .65, s, PRETO, 1.15); } }); }
    if (kit.faixa) { const K = ['#1b1b26', '#e0503f', '#f4c22f', '#f2f3f6'], de = i => ({ 7: '#f2f3f6', 11: '#e0503f', 0: '#1b1b26' })[i] || K[3]; for (const [i, k] of kit.faixa.entries()) noLado(meioA + 2 + i * 5, meioA + 6 + i * 5, sill + 1, cinto - 2, s, de(k), .45); noLado(meioA, meioB, sill + .5, sill + 2.2, s, de(kit.faixa[1]), .6); }
    const pA = Math.max(meioA + 1.5, P.colunas.at(-1) ?? lin(meioA, meioB, .15)), pB = Math.min(meioB - .5, wb - 5), px = (P.colunas.at(-1) ?? lin(meioA, meioB, .15)) + 4, MAC = F.pc === CROMO ? CROMO : quad ? PRETO : cor;
    if (fino) { // vãos da porta, maçaneta com a concha, tampa do tanque
      for (const x of F.van ? [meioB - 20, meioB - 1] : [pA, pB]) noLado(x - .3, x + .3, sill + 1.4, cinto - .3, s, escura, .22); noLado(F.van ? meioB - 20 : pA, F.van ? meioB - 1 : pB, sill + 1.3, sill + 1.9, s, escura, .22);
      const yh = cinto - 4.3, z = naMalha(px + 2, yh, s, 0)[2]; noLado(px - .4, px + 5.4, yh - .9, yh + 1.3, s, escura, .25); caixa(px, px + 5, yh - .1, yh + .9, z + s * .2, z + s * 1.2, MAC, { tipo: MAC === CROMO ? 10 : 0 });
      if (s > 0 && !F.van) { const x = prende(ax[0] + 1, xi + 3, xf), y = lin(a0(x), topo(x), .62); noLado(x - 2.6, x + 2.6, y - 2.4, y + 2.4, s, escura, .22); noLado(x - 2.2, x + 2.2, y - 2, y + 2, s, cor, .36); }
      noLado(ax[1] + arcos[1].R * .2, ax[1] + arcos[1].R * .2 + 3, topo(ax[1]) - 4.6, topo(ax[1]) - 3.4, s, SETA, .5, 2);
    } else noLado(px, px + 5, cinto - 4.4, cinto - 3.1, s, PRETO, .6);
    if (F.ferrugem) for (const [x, y] of [[12, 40], [62, 18], [86, 15]]) noLado(x - 5, x + 5, y - 2.4, y + 2, s, '#b5784a', .5);
    const n = dano[1]; for (let i = 0; i < n * 2; i++) { const x = lin(meioA, meioB - 14, ruido(i, 5)), y = lin(sill + 3, cinto - 3, ruido(i, 6)); noLado(x, x + 8 + n * 4, y, y + 1, s, i % 2 ? '#7a7b84' : '#c9cbd2', .6); }
  });
  { const p = dano; if (p[2]) for (let i = 0; i < p[2] * 2; i++) { const u = ruido(i, 9) * 1.3 - .7; naPonta(TR, u, u + .3, .2 + ruido(i, 3) * .5, .24 + ruido(i, 3) * .5, i % 2 ? '#80522f' : '#a8aab0', .7); } if (p[0]) for (let i = 0; i < p[0] * 2; i++) { const u = ruido(i, 12) * 1.3 - .7; naPonta(FR, u, u + .25, .2 + ruido(i, 4) * .5, .25 + ruido(i, 4) * .5, i % 2 ? '#80522f' : '#a8aab0', .7); } }
  function a0(x) { return Math.max(piso(x), arco(x)); }

  /* ---- cabine ---- */
  const gw = larg((tb + wb) / 2, cinto) * (quad ? .94 : .97) * .97, yR = Math.max(...alto.map(q => q[1])), g = y => lin(gw, gw * aperta, prende((y - cinto) / (yR - cinto), -.3, 1)), teto3 = [tras.at(-1), ...alto, frente[0]], iR = Math.max(1, alto.findIndex(q => q[1] > yR - 2.6) + 1), iF = alto.length - [...alto].reverse().findIndex(q => q[1] > yR - 3.2);
  const UV = [-1, -.93, -.87, -.45, 0, .45, .87, .93, 1], UN0 = fino ? UV : [-1, -.93, -.87, 0, .87, .93, 1], canG = Math.max(0, xi + 1 - tb), bG = (x, u) => x < (tb + wb) / 2 ? canG * curva(u) - 1.2 * (1 - u * u) : 2.4 * (1 - u * u);
  const fita0 = (p, u) => { const k = 1 - prende((p[1] - cinto) / (yR - cinto), 0, 1), a = Math.abs(u), queda = quad ? 0 : 2.25 * Math.min(1, (1 - k) * 2.5); return [p[0] + bG(p[0], u) * (F.van ? 1 : .25 + .75 * k), p[1] + (1 - k) * 1.9 * (1 - u * u) - queda * (a > .93 ? .22 + (a - .93) * 11.2 : a > .87 ? (a - .87) * 3.7 : 0), u * g(p[1] - queda)]; }, fita = (p, u, fora = 0) => { const q = fita0(p, u); q[1] += fora; return q; };
  const banco = { x: prende((P.colunas.at(-1) ?? lin(tb, wb, .5)) + 1, tb + 12, wb - 20), z: gw * .45 }, VID = fino ? 6 : 11;
  if (!aberto) {
    /** Um vidro na fita de cima, com moldura e borracha na mesma chapa. Devolve a função que acha um ponto nele. */
    const caminho = l => { const d = [0]; for (let i = 1; i < l.length; i++) d.push(d[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); const nos = d.map(q => q / d.at(-1)); return { nos, em: t => { let i = 1; while (i < nos.length - 1 && nos[i] < t) i++; const k = (t - nos[i - 1]) / (nos[i] - nos[i - 1]); return [lin(l[i - 1][0], l[i][0], k), lin(l[i - 1][1], l[i][1], k)]; } }; };
    const vidraca = (l, dir, v0, v1, k, duas) => { const C = caminho(l), UN = duas ? [-1, -.78, -.72, -.14, -.08, 0, .08, .14, .72, .78, 1] : UN0, t = ordena([0, 1, ...C.nos, v0, v1, Math.max(0, v0 - .04), Math.min(1, v1 + .04)]), G = t.map(q => UN.map(u => fita(C.em(q), u)));
      pele(G, (i, j) => { const a = (t[i] + t[i + 1]) / 2, u = Math.abs(UN[j] + UN[j + 1]) / 2; if (a < v0 - .04 || a > v1 + .04 || u > (duas ? .78 : .93) || duas && u < .08) return k; return a > v0 && a < v1 && u < (duas ? .72 : .87) && !(duas && u < .14) ? { c: VIDRO, t: VID } : PRETO; }, [dir * .8, .7, 0], 0, .8, null, (i, j) => [UN[j], dir > 0 ? 1 - t[i] : t[i]]); return (q, u, fora = .6) => { const p = fita(C.em(q), u); return [p[0] + dir * fora * .6, p[1] + fora * .7, p[2]]; }; };
    const pts = teto3, R = pts.slice(iR, iF + 1); if (R.length > 1) pele(R.map(p => UN0.map(u => fita(p, u))), teto, [0, 1, 0], 0, .8);
    const noPB = vidraca(pts.slice(Math.min(iF, pts.length - 2)), 1, .06, .93, F.teto ? teto : cima), lT = pts.slice(0, iR + 1), dT = lT.at(-1)[0] - lT[0][0], noVT = vidraca(lT, -1, F.motor ? .12 : F.cacamba ? .3 : dT > 22 ? .2 : .17, .92, F.teto && F.f !== 'o' ? teto : cima, F.van);
    const risco = (no, a, b, w, k, f = .7) => pele([a, b].map(([t, u]) => [no(t, u - w, f), no(t, u + w, f)]), k, [0, 1, 0]);
    if (fino) { risco(noPB, [.9, -.5], [.72, .12], .018, PRETO); risco(noPB, [.9, .12], [.72, .7], .018, PRETO); if (!F.van && !F.cacamba && !F.motor && tb < 9) risco(noVT, [.19, 0], [.42, .38], .018, PRETO); if (!F.van && !F.cacamba) { const a = noVT(.95, -.16, .4), b = noVT(.95, .16, .4); pele([[a, b], [a, b].map(p => [p[0] + .3, p[1] + 1, p[2]])], LANT, [-1, 0, 0], 2); } }
    if (F.motor) { const l = linha(lT); for (let i = 0; i < 4; i++) { const t = .2 + i * .17, x = lin(lT[0][0], lT.at(-1)[0], t), y = l(x); caixa(x - 1.6, x + 1.6, y + 1.2, y + 2.4, -g(y) * .78, g(y) * .78, cima); } }
    // lado da cabine: uma chapa só, com as janelas recortadas nela
    const T = pts.map(p => [fita0(p, 1)[0], p[1], fita0(p, 1)[1]]), tetoS = linha(T.map(p => [p[0], p[2]])), tetoL = linha(T.map(p => [p[0], p[1]])); let fimJ = wb - 3; const ini = Math.max(P.janela, T[0][0] + 1), bordaA = x => Math.min(tetoL(x) - (quad ? 2.6 : 3.7), cinto + 1 + (x - ini) * 2.1); for (; fimJ > ini + 10 && tetoL(fimJ) - 3 < cinto + 2.2; fimJ -= .5);
    const cj = [ini, ...P.colunas.filter(x => x > ini + 3), fimJ], JAN = cj.slice(0, -1).map((x, i) => [x + (i ? 1.3 : 0), cj[i + 1] - (i + 2 < cj.length ? 1.3 : 0)]), w0 = cinto + 1;
    const X = ordena([...T.map(p => p[0]), ...JAN.flatMap(([a, b]) => [a - .9, a, lin(a, b, .12), lin(a, b, .3), ...(fino ? [lin(a, b, .5), lin(a, b, .7), lin(a, b, .88)] : []), b, b + .9])]).filter(x => x >= T[0][0] - .01 && x <= T.at(-1)[0] + .01);
    const nv = x => { const t = tetoS(x), a = Math.max(w0 + .05, bordaA(x)); return [Math.min(t, cinto - 1), w0 - .9, w0, a, a + .9, t].map((y, i, l) => i ? Math.min(t, y) : y); };
    par(s => { pele(X.map(x => nv(x).map(y => [x, y, s * g(y)])), (i, j) => { const x = (X[i] + X[i + 1]) / 2, w = JAN.findIndex(([a, b]) => x > a - .9 && x < b + .9), dentro = w >= 0 && x > JAN[w][0] && x < JAN[w][1], entre = JAN.some(([, b], k) => JAN[k + 1] && x > b && x < JAN[k + 1][0]); if (j === 2 && dentro) return { c: VIDRO, t: VID }; if (j > 0 && j < 4 && (w >= 0 || entre)) return PRETO; return F.teto && F.f !== 'o' ? teto : cima; }, [0, 0, s], 0, .8, null, (i, j) => { const x = X[i], w = JAN.find(([a, b]) => x >= a - .01 && x <= b + .01) || [x, x + 1], l = nv(x); return [((x - w[0]) / (w[1] - w[0]) * 2 - 1) * .8, prende((l[j] - w0) / (yR - 3 - w0), 0, 1)]; });
      if (F.van) { const y0 = Y(24), y1 = Y(10); pele([48, 67].map(x => [y0, y1].map(y => [x, y, s * (g(y) + .5)])), VIDRO, [0, 0, s], 11, .8, null, (i, j) => [i * 1.6 - .8, j]); } });
    // o que se vê por dentro: painel, volante e bancos
    if (fino) { const yB = Math.min(yR - 7.5, cinto + 9), BC = tem('k_banco') ? '#c4342f' : quad ? '#6b5a4c' : '#4a4d60', enc = (x, z) => { const w = gw * .3; pele([[x - 1.5, cinto - 1], [x - 4, yB], [x - 3.2, yB + .6], [x - 1.2, yB], [x + 1.4, cinto - 1]].map(([X, y], i) => [-w, -w * .7, w * .7, w].map((q, j) => [X, y - (i && i < 4 && (j === 0 || j === 3) ? 1.6 : 0), z + q])), BC, (a) => [a[0] < x - 3.4 ? -1 : 1, .4, 0], 0, .6); par(s => pele([[x - 1.5, cinto - 1], [x - 4, yB - 1.6], [x - 1.2, yB - 1.6], [x + 1.4, cinto - 1]].slice(0, 2).map(([X, y], i) => [[X, y, z + s * w], [i ? x - 1.2 : x + 1.4, y, z + s * w]]), BC, [0, 0, s])); caixa(x - 4.2, x - 2, yB + .9, Math.min(yR - 2.4, yB + 4.4), z - 2.8, z + 2.8, BC); };
      pele([[wb - 15, cinto + .6], [wb - 14, cinto + 2.8], [wb - 3, cinto + 2.2], [wb + 1, cinto + .6]].map(([x, y]) => [-gw * .9, gw * .9].map(z => [x, y, z])), '#2b2d3a', (a) => a[0] < wb - 14.5 ? [-1, .2, 0] : [0, 1, 0]); par(s => enc(banco.x, s * banco.z));
      { const x = banco.x - 23; if (x - 5 > T[0][0] && tetoL(x - 5) > yB + 5.5 && !F.motor && !F.cacamba && !F.van) par(s => enc(x, s * banco.z)); }
      const vx = Math.min(banco.x + 13, wb - 13), vy = cinto + 2.8, A = r => Array.from({ length: 13 }, (_, i) => { const t = i / 12 * 6.2832; return [vx - Math.sin(t) * r * .45, vy + Math.sin(t) * r * .9, -banco.z + Math.cos(t) * r]; }); pele([A(4), A(3.1)], PRETO, [-1, .5, 0], 4); const rx = lin(banco.x, wb, .55), ry = tetoL(Math.min(rx, pts[iF][0])) - 3.4; caixa(rx, rx + .6, ry, ry + 1.7, -3.4, 3.4, PRETO); }
    if (tem('k_gaiola')) par(s => { const t = yR - 2.6, zt = s * (g(t) - 2), zb = s * (gw - 2), x = banco.x - 7; cano([x, cinto - 1, zb], [x, t, zt], .8, '#e8ebf2', { n: 6 }); cano([x, cinto - 1, zb], [x, t, -zt], .7, '#e8ebf2', { n: 6 }); cano([x, t, zt], [pts[iF][0] - 2, t, zt], .8, '#e8ebf2', { n: 6 }); cano([pts[iF][0] - 2, t, zt], [wb - 8, cinto + 2, zb], .8, '#e8ebf2', { n: 6 }); if (s > 0) cano([x, t, zt], [x, t, -zt], .8, '#e8ebf2', { n: 6 }); });
    if (fino && !F.rack && !F.taxi && !F.giro && !F.caixas && !F.prancha && !F.van) { if (quad || F.f === 'r') cano([wb + 5, topo(wb + 5), gw * .9], [wb - 3, topo(wb + 5) + 17, gw * .9], .28, PRETO, { n: 4 }); else if (R.length > 1) { const p = R[0]; pele([[p[0] + 1, p[1] + 1.6], [p[0] + 1.6, p[1] + 4.2], [p[0] + 6, p[1] + 1.8]].map(([x, y], i) => [-.9, .9].map(z => [x, y, i === 1 ? z * .4 : z])), teto === PRETO ? PRETO : sombria, [0, 1, 0]); par(s => mal.tri(...[[p[0] + 1, p[1] + 1.4, s * .9], [p[0] + 1.6, p[1] + 4.2, s * .4], [p[0] + 6, p[1] + 1.8, s * .9]].map(mundo), c3(sombria), 0, [s, 0, 0])); } }
  } else {
    // conversível: habitáculo com bancos, volante e para-brisa solto
    const a = Math.max(38, tb), b = wb - 3, w = larg(55, cinto) * .8, yc = cinto + .9; pele([a - 4, b].map(x => [-w, w].map(z => [x, yc, z])), PRETO, [0, 1, 0]); pele([a - 3, b - 4].map(x => [-w + 2, w - 2].map(z => [x, yc + .3, z])), '#4a2c28', [0, 1, 0], 4); pele([[b - 9, yc], [b - 8, yc + 3.4], [b + 3, yc + 1]].map(([x, y]) => [-w, w].map(z => [x, y, z])), '#2b2d3a', [-.4, 1, 0]);
    par(s => { const e = (x, y, r) => [x, y, r]; pele([e(a + 7, yc, 6), e(a + 4.4, yc + 7.4, 5.6), e(a + 3.4, yc + 9.6, 4), e(a + 2, yc + 9.6, 4), e(a + 1.4, yc + 7, 5.6), e(a + 2.4, yc, 6)].map(([x, y, r]) => [-r, -r * .6, r * .6, r].map(z => [x, y, s * 9.8 + z])), '#7a4436', (p) => [p[0] > a + 3 ? 1 : -1, .5, 0], 0, .5); par(q => pele([[[a + 7, yc, s * 9.8 + q * 6], [a + 2.4, yc, s * 9.8 + q * 6]], [[a + 4.4, yc + 7.4, s * 9.8 + q * 5.6], [a + 1.4, yc + 7, s * 9.8 + q * 5.6]]], '#5f342a', [0, 0, q])); if (F.arco) { const z = s * 9.8, y = yc + 12; cano([a - 1.4, yc - 1, z - 5], [a - 1.4, y, z - 5], .9, '#b9bec9', { tipo: 10 }); cano([a - 1.4, yc - 1, z + 5], [a - 1.4, y, z + 5], .9, '#b9bec9', { tipo: 10 }); cano([a - 1.4, y, z - 5.6], [a - 1.4, y, z + 5.6], .9, '#b9bec9', { tipo: 10 }); } });
    banco.x = a + 6.5; banco.z = 9.8; { const A = r => Array.from({ length: 13 }, (_, i) => { const t = i / 12 * 6.2832; return [b - 10 - Math.sin(t) * r * .45, yc + 3.4 + Math.sin(t) * r * .9, -9.8 + Math.cos(t) * r]; }); pele([A(4), A(3.1)], PRETO, [-1, .5, 0], 4); }
    const y1 = Y(1) + sobe, A = [wb - 16, y1], B = [wb, cinto + 1], lat = [-1, -.92, -.5, 0, .5, .92, 1], tt = [0, .09, .94, 1]; pele(tt.map(t => lat.map(u => [lin(A[0], B[0], t) + 2 * (1 - u * u), lin(A[1], B[1], t), u * lin(gw * .82, gw * .96, t)])), (i, j) => i === 1 && j > 0 && j < 5 ? { c: VIDRO, t: VID } : PRETO, [1, .6, 0], 0, .8, null, (i, j) => [lat[j], 1 - tt[i]]);
  }
  // retrovisores: concha arredondada, haste e espelho
  par(s => { const xR = wb - (F.van ? 8 : 9), z = s * (g(cinto + 3) + 4.4), y = cinto + 3.4, K = F.pc && F.pc !== CROMO ? PRETO : F.pc === CROMO ? CROMO : cor, t = K === CROMO ? 10 : 0; caixa(xR - .6, xR + 1.4, cinto + .8, cinto + 2.4, s * (gw - .6), z, PRETO); { const e = v => Math.sign(v) * Math.abs(v) ** .55, n = fino ? 12 : 6; pele([[-1.5, .96], [-1.2, 1], [.5, .96], [1.5, .72], [1.9, 0]].map(([o, r]) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.2832; return [xR + .4 + o, y + e(Math.sin(a)) * 1.9 * r, z + e(Math.cos(a)) * 2.9 * r]; })), K, (p, q) => [(p[0] + q[0]) / 2 - xR > 1.4 ? 2 : 0, (p[1] + q[1]) / 2 - y, (p[2] + q[2]) / 2 - z], t, .5); } if (fino) pele([-1, 1].map(a => [-1, 1].map(b => [xR - 1.05, y + a * 1.45, z + b * 2.3])), '#a9c6d8', [-1, 0, 0], 10); });

  /* ---- listras, asas e o resto ---- */
  const deck = tb > 9 || aberto;
  if (F.faixas || kit.num) { const k = F.faixas && c.cor === 'branco' ? PRETO : F.faixas || '#1b1b26'; par(s => { naTampa(wb + 2.6, L - 5, s * .07, s * .27, k, .3); if (deck) naTampa(3, tb - 1, s * .07, s * .27, k, .3); naPonta(TR, s * .07, s * .27, .68, .99, k, .5); naPonta(FR, s * .07, s * .27, .87, .99, k, .4); if (!aberto) { const R = teto3.slice(iR, iF + 1); if (R.length > 1) pele(R.map(p => [.09, .3].map(u => fita(p, s * u, .35))), k, [0, 1, 0]); } }); }
  /** Asa com perfil de avião: barriga, bordo de fuga levantado, laterais e pés inclinados. */
  const asa = (x, y, corda, vao, k, pe) => { const w = meia * vao, c2 = corda / 2, perf = [[-c2, 1.9], [-c2 * .4, .9], [c2 * .4, .5], [c2, 0], [c2 * .96, -.7], [c2 * .2, -.9], [-c2 * .5, -.3], [-c2, 1.3]], zs = [-w, -w * .5, 0, w * .5, w], K2 = k === PRETO || k === CARBONO ? k : k; pele([...perf, perf[0]].map(([a, b]) => zs.map(z => [x + a, y + b + .5 * (1 - (z / w) ** 2), z])), K2, (p, q) => [(p[0] + q[0]) / 2 - x, ((p[1] + q[1]) / 2 - y - .6) * 6, 0], 0, .75);
    par(s => { const z = s * w, E = [[-c2 - 1, 3.4], [c2 * .5, 2], [c2 + .8, .4], [c2 + .4, -2.4], [-c2 - .6, -2.8]], pl = o => E.map(([a, b]) => [x + a, y + b, z + o]), kE = k === PRETO ? '#2c2c38' : k; for (const o of [-.45, .45]) { const q = pl(o); for (let i = 1; i < 4; i++) mal.tri(...[q[0], q[i], q[i + 1]].map(mundo), c3(kE), LATA.has(kE) ? 7 : 0, [Math.sign(o), 0, 0]); } pele([[...pl(-.45), pl(-.45)[0]], [...pl(.45), pl(.45)[0]]], kE, (p, q) => [(p[0] + q[0]) / 2 - x, (p[1] + q[1]) / 2 - y, 0], 0, .9); const zp = s * w * .56; pele([[x - 1.6 + 2, pe - .5], [x - 1.2, y]].map(([a, b]) => [[a - 1.4, b, zp - .45], [a + 1.8, b, zp - .45], [a + 1.8, b, zp + .45], [a - 1.4, b, zp + .45], [a - 1.4, b, zp - .45]]), PRETO, (p, q) => [((p[0] + q[0]) / 2 - x) * .2, 0, (p[2] + q[2]) / 2 - zp], 0, .9); }); };
  const quer = !tv.asa && (F.asa || kit.asa || tem('p_aerofolio') || preparado && !KIT[m] && m !== 'c2');
  if (quer && !F.cacamba && !F.van) { const [h, k, vao] = F.asa || [7, PRETO, .92]; if (deck) { const x = Math.min(9, tb * .55 + 2); asa(x, topo(x) + h + 1, 8, vao || 1.02, pinta(k), topo(x)); } else { const x = alto[1][0] - 3; asa(x, yR + 5.5, 8, .84, F.asa ? pinta(k) : PRETO, yR - 3); } }
  if (F.abinha && !kit.asa && !tv.asa) { const x = alto.find(q => q[1] > yR - 3)[0], n = 4 + F.abinha * 2.4, w = g(yR) * .97, K = teto === PRETO ? PRETO : cor, B = [-w, -w * .5, 0, w * .5, w], y = (z, a) => a + 1.5 * (1 - (z / w) ** 2); pele([[x + 3, yR + .7], [x - n * .5, yR + .6], [x - n, yR + .3 + F.abinha * .5]].map(([X, a]) => B.map(z => [X, y(z, a), z])), K, [0, 1, 0]); pele([[x - n, yR + .3 + F.abinha * .5], [x - n + .4, yR - 1.4]].map(([X, a]) => B.map(z => [X, y(z, a), z])), K === PRETO ? PRETO : sombria, [-1, 0, 0]); pele([[x + 1, yR - 1.3], [x - n + .4, yR - 1.4]].map(([X, a]) => B.map(z => [X, y(z, a), z])), PRETO, [0, -1, 0]); par(s => pele([[[x + 3, yR + .7, s * w], [x + 1, yR - 1.3, s * w]], [[x - n, yR + .3 + F.abinha * .5, s * w], [x - n + .4, yR - 1.4, s * w]]], K, [0, 0, s])); if (fino) pele([[x - n - .15, yR - .6], [x - n - .05, yR - 1.1]].map(([X, a]) => [-4, 4].map(z => [X, y(z, a), z])), LANT, [-1, 0, 0], 2); if (F.abinha > 2) par(s => caixa(x - n, x + 1, yR - 4, yR + 4, s * w - .6, s * w + .6, cor)); }
  if (F.rabo || tv.asa === '1') { const w = larg(4, topo(4)) * .95, h = 2 + (tv.asa === '1' ? 3 : F.rabo) * 1.4, B = [-w, -w * .5, 0, w * .5, w], o = z => 1.2 * (1 - (z / w) ** 2), y8 = topo(8) + 1; pele([[9, y8 - .2], [4.5, lin(y8, topo(2) + h + 1, .42)], [.6, topo(2) + h + 1]].map(([X, y]) => B.map(z => [X, y + o(z), z])), cor, [0, 1, 0]); pele([[.6, topo(2) + h + 1], [1.6, topo(2) - 1]].map(([X, y]) => B.map(z => [X, y + o(z), z])), sombria, [-1, 0, 0]); par(s => mal.tri(...[[9, y8 - .2, s * w], [.6, topo(2) + h + 1, s * w], [1.6, topo(2) - 1, s * w]].map(mundo), c3(cor), 7, [s, 0, 0])); }
  /* ---- peças de tuning ---- */
  if (tv.asa && tv.asa !== '1' && !F.cacamba && !F.van) {
    const x = deck ? Math.min(9, tb * .55 + 2) : alto[1][0] - 3, y0 = deck ? topo(x) : yR - 3, y1 = deck ? y0 : yR + 1, E = (h, corda, vao, k, fim = 0) => { asa(x, y1 + h, corda, vao, k, y0); if (fim) par(s => caixa(x - corda / 2 - 1.5, x + corda / 2 + 1.5, y1 + h - fim, y1 + h + 2.5, s * meia * vao - .7, s * meia * vao + .7, PRETO)); };
    if (tv.asa === '2') E(deck ? 2 : 3, 5, .86, PRETO); else if (tv.asa === '3') E(12, 10, 1.1, CARBONO, 5); else if (tv.asa === '4') E(9.5, 9, .98, cor, 6); else { E(5, 7, .94, cor, 3); E(9, 6, .9, PRETO); }
  }
  /** Entrada de ar no capô: corpo que cresce para a frente (ou para trás) e boca escura. */
  const tomada = (x0, x1, h, w, k, boca = PRETO) => { const t = x => tampa(x, 0)[1], pf = [[x0, .1], [lin(x0, x1, .35), h * .75], [lin(x0, x1, .75), h], [x1, h * .92]]; pele(pf.map(([x, y], i) => [-1, -.82, 0, .82, 1].map((u, j) => [x, t(x) - .5 + (j === 0 || j === 4 ? 0 : y + .5), u * w * (i ? 1 : .8)])), k, (a, d) => [0, 1, (a[2] + d[2]) / 2 * .15], LATA.has(k) ? 7 : 0, .7); pele([[[x1 - .2, t(x1) - .4, -w * .96], [x1 - .2, t(x1) - .4, w * .96]], [[x1 - .1, t(x1) + h * .85, -w * .8], [x1 - .1, t(x1) + h * .85, w * .8]]], boca, [1, 0, 0]); };
  if (tv.capo) { const y = tv.capo;
    if (y === '2') par(s => { naTampa(lin(wb, L, .25), lin(wb, L, .6), s * .22, s * .5, PRETO, .5); for (const t of [.29, .37, .45, .53]) naTampa(lin(wb, L, t), lin(wb, L, t + .03), s * .24, s * .48, '#8d929e', .8); });
    else if (y === '3') tomada(lin(wb, L, .12), lin(wb, L, .5), 5.4, 8.6, cor);
    else if (y === '4') { naTampa(lin(wb, L, .18), lin(wb, L, .72), -.5, .5, PRETO, .4); naTampa(lin(wb, L, .24), lin(wb, L, .66), -.42, .42, '#9fd0ee', .6); naTampa(lin(wb, L, .36), lin(wb, L, .54), -.24, .24, '#d8453a', .85); if (fino) for (const t of [.39, .44, .49]) naTampa(lin(wb, L, t), lin(wb, L, t + .02), -.2, .2, '#f2b8b0', 1); }
    else if (y === '5') tomada(lin(wb, L, .1), lin(wb, L, .62), 2.6, 8, cor);
    else if (y === '1') for (const u of [-.55, -.2, .15, .5]) naTampa(lin(wb, L, .1), lin(wb, L, .9), u, u + .04, '#4a4e66', .3);
  }
  if (tv.frente) { const y = tv.frente, cK = y === '1' ? sombria : PRETO, e = y === '1' ? 1.9 : 2.6;
    barra(FR, [[0, .2], [0, e], [.1, e], [y === '1' ? .14 : .2, .9]], cK); const p = FR.em(0, .04);
    if (y === '2') { naPonta(FR, -.66, .66, .08, .32, PRETO, 2.6); naPonta(FR, -.5, .5, .14, .22, '#8d929e', 2.9); if (fino) for (let u = -.45; u < .46; u += .1) naPonta(FR, u, u + .02, .14, .22, '#565866', 3.1); par(s => { naPonta(FR, s * .74, s, .24, .29, CARBONO, 3.4); naPonta(FR, s * .76, s, .36, .41, CARBONO, 3); }); }
    if (y === '3') { barra(FR, [[0, 0, -1.2], [0, 5.4, -1.2], [0, 5.6, -.4], [0, 0, 0]], CARBONO); par(s => { caixa(p[0] - 2, p[0] + 3, p[1] - .4, p[1] + 5, s * meia * .97 - .6, s * meia * .97 + .6, CARBONO); if (fino) cano([p[0] + 4, p[1] - .6, s * meia * .45], [p[0] - .5, p[1] + 5, s * meia * .45], .35, '#b9bec9', { n: 5 }); }); }
    if (y === '4') { const h = FR.em(0, .45)[1], z = meia * .55, X = p[0] + 3, K = '#b9bec9'; par(s => { cano([X, p[1], s * z], [X + 1, h + 3, s * z], 1.1, K, { tipo: 10 }); cano([X + 1, h + 3, s * z], [X - 1, h + 9, s * z * .8], 1.1, K, { tipo: 10 }); cano([X, h - 4, s * z], [X - 2, h - 3, s * meia * .95], 1.1, K, { tipo: 10 }); }); cano([X - 1, h + 9, -z * .8], [X - 1, h + 9, z * .8], 1.1, K, { tipo: 10 }); cano([X + 1, h + 2, -z], [X + 1, h + 2, z], 1.1, K, { tipo: 10 }); for (const s of [-.3, .3]) { const q = [X + 1, h + 6, s * meia]; cano([q[0] - 1, q[1], q[2]], [q[0] + 1.4, q[1], q[2]], 2.9, PRETO, { n: 12 }); cano([q[0], q[1], q[2]], [q[0] + 1.6, q[1], q[2]], 2.3, '#ffe9a0', { n: 12, tipo: 2 }); } }
  }
  if (tv.traseira) { const y = tv.traseira, p = TR.em(0, .05);
    if (y === '1') barra(TR, [[.34, .3], [.34, 1.4], [.39, 1.4], [.39, .3]], CROMO, 10);
    if (y === '2') { barra(TR, [[0, .2], [0, 2.2], [.2, 2.2], [.26, .8]], PRETO); par(s => naPonta(TR, s * .62, s * .9, .07, .18, '#8d929e', 2.6)); }
    if (y === '3') { barra(TR, [[0, .2], [0, 2], [.2, 2], [.26, .8]], CARBONO); for (const z of [-.55, -.2, .2, .55]) pele([-.45, .45].map(o => [[p[0] + 2, p[1] + 3.5, z * meia + o], [p[0] - 5, p[1] + 2.6, z * meia + o], [p[0] - 5, p[1] - 1.4, z * meia + o], [p[0] + 2, p[1] - 1.6, z * meia + o], [p[0] + 2, p[1] + 3.5, z * meia + o]]), PRETO, (a, b) => [(a[0] + b[0]) / 2 - p[0] + 1.5, (a[1] + b[1]) / 2 - p[1] - 1, 0]); for (const z of [-.55, -.2, .2, .55]) caixa(p[0] - 5, p[0] + 1, p[1] - 1.5, p[1] + 2.6, z * meia - .5, z * meia + .5, PRETO); }
    if (y === '4') { barra(TR, [[0, .2], [0, 1.8], [.16, 1.8], [.2, .6]], PRETO); cano([p[0] - 3.2, p[1] + 3, -meia * .8], [p[0] - 3.2, p[1] + 3, meia * .8], 1.1, '#b9bec9', { tipo: 10 }); par(s => { const a = []; caixa(p[0] - 5, p[0] - 2, p[1] - .6, p[1] + 2.2, s * meia * .5 - 1.4, s * meia * .5 + 1.4, '#ee3a30'); }); }
  }
  if (tv.escape) { const boca = (u, r, k, q = '#a9aebb') => { const p = naFace(TR, u, .1); cano([p[0] + 7, p[1], p[2]], [p[0] - 3.4, p[1] + .4, p[2]], r + .7, q, { tipo: 10, n: 12, boca: k }); };
    if (tv.escape === '1') par(s => boca(s * .52, 2.1, PRETO, '#8aa6f0')); else if (tv.escape === '2') par(s => { boca(s * .42, 1.3, PRETO); boca(s * .6, 1.3, PRETO); }); else if (tv.escape === '3') boca(.55, 3.1, PRETO);
    else par(s => { const a = meioA + 1, b = meioB - 6, z = x => naMalha(x, sill + 1, s, 1.4)[2]; cano([b, sill + .9, z(b)], [a, sill + .9, z(a)], 1.5, '#b9bec9', { tipo: 10 }); cano([a, sill + .9, z(a)], [a - 4, sill + .9, z(a) + s * 1.6], 1.8, '#b9bec9', { tipo: 10, boca: PRETO }); }); }
  if (tv.saia) par(s => { const a = arcos[0].x + arcos[0].R, b = arcos[1].x - arcos[1].R, k = tv.saia === '1' ? sombria : tv.saia === '2' ? PRETO : CARBONO, h = tv.saia === '1' ? 3.2 : 4, X = cortes(Math.max(a, xi), Math.min(b, xf), XS), o = tv.saia === '3' ? 2.8 : 1.6; pele([[-.9, .2], [-.9, o], [h * .5, o], [h, .3]].map(([y, f]) => X.map(x => { const q = naMalha(x, Math.max(fundo(x), piso(x) + y), s, f); return [x, piso(x) + y, q[2]]; })), k, [0, .2, s], tv.saia === '1' ? 7 : 0, .7); if (tv.saia === '3') noLado(b - 7, b - 3, x => piso(x), x => piso(x) + 8, s, CARBONO, 2); });
  if (tv.neon) { const k = tv.neon === '1' ? '#42e4ff' : '#ff4fd8', y = Math.max(1.4, sill - 2.6); par(s => pele([arcos[0].x + arcos[0].R - 1, arcos[1].x - arcos[1].R + 1].map(x => [y, y + 2.4].map(h => [x, h, s * (larg(x, sill + 1) + .6)])), k, [0, 0, s], 2)); for (const q of [FR, TR]) naPonta(q, -.9, .9, 0, .03, k, 2.9, 2); }

  if (F.scoop && !tv.capo) tomada(lin(wb, L, .1), lin(wb, L, .42), 3.6, 6.2, F.scoop === 1 ? cor : F.scoop);
  if (F.soprador) { const x = lin(wb, L, .25), y = topo(x) + 1; caixa(x - 7, x + 7, y, y + 5, -6, 6, '#a9b6d8', { tipo: 10 }); caixa(x - 8, x + 9, y + 5, y + 9, -7, 7, '#ffcf4a'); for (let i = -1; i < 2; i++) cano([x + 7, y + 7, i * 4], [x + 9.6, y + 7, i * 4], 1.7, '#ffcf4a', { boca: PRETO }); par(s => cano([x - 2, y - 1, s * 6], [x - 5, y - 2, s * 13], 1, '#b9bec9', { tipo: 10 })); }
  if (F.rack) { par(s => { const z = s * g(yR) * .78, a = alto[1][0] + 2, b = alto[3][0]; cano([a, yR + 2.8, z], [b, yR + 2.8, z], .75, PRETO, { n: 6 }); for (const x of [a + 1, lin(a, b, .5), b - 1]) caixa(x - .8, x + .8, yR + .4, yR + 2.8, z - .6, z + .6, PRETO); }); for (const t of [.2, .8]) { const x = lin(alto[1][0], alto[3][0], t); cano([x, yR + 3.2, -g(yR) * .8], [x, yR + 3.2, g(yR) * .8], .6, '#8d929e', { n: 6 }); } }
  if (F.prancha) { for (const z of [-10.3, 10.3]) cano([16, yR + 2.4, z], [60, yR + 2.4, z], .7, PRETO, { n: 6 }); const n = 12; for (const [o, k] of [[5, 1], [3.9, -1]]) pele(passos(4, 68, n).map((x, i) => { const w = 7 * Math.sqrt(Math.max(0, 1 - ((i / n) * 2 - 1) ** 4)), e = ((i / n) * 2 - 1) ** 4 * 1.6; return [-w, -w * .08, w * .08, w].map(z => [x, yR + o + e + .4 * (1 - (z / 7) ** 2), z]); }), (i, j) => k > 0 ? j === 1 ? '#8a5632' : '#e8b06a' : '#a06a34', [0, k, 0]); caixa(12, 14, yR + 5.4, yR + 8.4, -.3, .3, '#c9433f'); caixa(20, 21, yR + 2, yR + 6, -7, 7, '#33343e'); caixa(52, 53, yR + 2, yR + 6, -7, 7, '#33343e'); }
  if (F.caixas) { caixa(24, 62, yR + 1.8, yR + 2.8, -15, 15, PRETO); caixa(28, 48, yR + 2.8, yR + 13, -13, 10, '#b5784a', { topo: '#cf9460' }); caixa(27.8, 48.2, yR + 2.9, yR + 13.1, -3, -1, '#8a5632'); caixa(50, 61, yR + 2.8, yR + 9, -8, 8, '#ffd97a'); caixa(49.8, 61.2, yR + 2.9, yR + 9.1, -.8, .8, '#c98a3c'); caixa(51, 58, yR + 9, yR + 12, -5, 3, '#8fb0c4'); }
  if (F.taxi) { pele([[49.6, yR + 1.2], [50.6, yR + 7.6], [55.4, yR + 7.6], [56.4, yR + 1.2]].map(([x, y]) => [-9, 9].map(z => [x, y, z])), '#ffe08a', (a) => [a[0] < 50.5 ? -1 : a[0] > 55 ? 1 : 0, .4, 0], 2); par(s => pele([[[49.6, yR + 1.2, s * 9], [56.4, yR + 1.2, s * 9]], [[50.6, yR + 7.6, s * 9], [55.4, yR + 7.6, s * 9]]], '#ffe08a', [0, 0, s], 2)); caixa(49.7, 56.3, yR + 3.4, yR + 5.4, -6, 6, PRETO); }
  if (F.giro) { caixa(51, 58, yR + 1.2, yR + 2.6, -14, 14, PRETO); caixa(51.5, 57.5, yR + 2.6, yR + 5.6, -13.5, -3, '#e8364a', { tipo: 2 }); caixa(51.7, 57.3, yR + 2.6, yR + 5.2, -3, 3, '#d9dee8', { tipo: 10 }); caixa(51.5, 57.5, yR + 2.6, yR + 5.6, 3, 13.5, '#3a9cf0', { tipo: 2 }); }
  if (F.van && fino) { naPonta(TR, -.012, .012, .1, .98, PLAST, .6); for (const s of [-1, 1]) naPonta(TR, s * .03, s * .09, .62, .7, PRETO, .9); }

  /* ---- rodas: pneu com ombro, aro fundo, raios com volume, disco e pinça ---- */
  const R6 = tv.roda && RODAS3D[tv.roda], lama = tem('k_pneu_mud'), calota = !R6 && !kit.roda && !F.aro && !preparado && !pecas.includes('p_slick') && !F.sobe && F.f !== 'r' && (quad || F.f === 'o');
  const aro = R6 ? R6[0] : kit.roda ? { ouro: '#e0a63c', branca: '#f2f3f6', preta: '#33343e' }[kit.roda] : pecas.includes('p_slick') ? '#e8b03c' : preparado && !F.aro ? '#4a4e5a' : F.aro || PRATA, aroE = escurece(aro, .62), aroF = escurece(aro, .34);
  const roda3 = (a, i, s, x, y, zf, parada) => { // zf: face de fora. parada: o estepe, que não gira e olha para trás
    const n = fino ? 20 : 10, r = a.r, gordo = F.sobe ? (rR > 15 ? 13 : 10) : lama || F.pneuzao && !i ? 11 : 7.5, cy = y * ESC, cz = (x - L / 2) * ESC, T0 = parada ? 0 : (i ? 9 : 8) + prende(.5 + (zf - s * 3) * ESC * 1.25, .01, .99);
    const pt = (rr, o, t) => parada ? [x - o, y + Math.sin(t) * rr, zf + Math.cos(t) * rr] : [x + Math.cos(t) * rr, y + Math.sin(t) * rr, zf + s * o], nn = (nr, no, t) => parada ? [Math.cos(t) * nr, Math.sin(t) * nr, -no] : [s * no, Math.sin(t) * nr, Math.cos(t) * nr], ve = (rr, o, t, N, C, tp) => mal.vert(mundo(pt(rr, o, t)), N, C, tp, cy, cz);
    /** Perfil girado em volta do eixo: [[raio, para fora]]. */
    const torno = (pf, k, tp = T0, liso = true) => { const C = c3(k); for (let b = 0; b + 1 < pf.length; b++) { const [r0, o0] = pf[b], [r1, o1] = pf[b + 1], l = Math.hypot(r1 - r0, o1 - o0) || 1, nr = (o0 - o1) / l, no = (r0 - r1) / l, sg = -1; for (let q = 0; q < n; q++) { const t = q / n * 6.2832, u = (q + 1) / n * 6.2832, A = nn(nr * sg, no * sg * -1, t), B = nn(nr * sg, no * sg * -1, u); if (r0 > .01) { ve(r0, o0, t, A, C, tp); ve(r1, o1, t, A, C, tp); ve(r0, o0, u, B, C, tp); } if (r1 > .01) { ve(r1, o1, t, A, C, tp); ve(r1, o1, u, B, C, tp); ve(r0, o0, u, B, C, tp); } } } };
    const rl = r * (tv.roda === '4' ? .74 : .69);
    torno([[r * .6, -gordo], [r - .9, -gordo]], '#1d1d26'); torno([[r - .9, -gordo], [r, -gordo + .9], [r, -1]], BORRACHA); torno([[r, -1], [r - .8, 0], [r * .82, .2], [rl, -.1]], '#30303c');
    if (fino && !parada) { torno([[r * .9, .12], [r * .875, .17]], lama ? '#e9ebf0' : '#4b4c5a'); if (!lama) for (const o of [-gordo * .35, -gordo * .65]) torno([[r + .03, o - .25], [r + .03, o + .25]], '#15151d'); }
    if (lama || F.sobe) { const C = c3('#3a3a46'); for (let k = 0; k < n; k += 2) for (const [o0, o1, d] of [[-gordo, -gordo / 2, 0], [-gordo / 2, -.3, .5]]) { const t = (k + d) / n * 6.2832, u = (k + 1 + d) / n * 6.2832, A = nn(1, 0, (t + u) / 2), q = [[r + .9, o0, t], [r + .9, o1, t], [r + .9, o1, u], [r + .9, o0, u]]; for (const j of [0, 1, 2, 0, 2, 3]) ve(...q[j], A, C, T0); } }
    if (!fino) { torno([[rl, .1], [rl * .8, .1]], aro); torno([[rl * .82, -.2], [0, -.2]], '#23232d'); } else { torno([[rl, .05], [rl - .35, .45], [rl - 1, .1]], aro); torno([[rl - 1, .1], [rl - 1.2, -3.4]], aroF); torno([[rl - 1.1, -3.3], [0, -3.3]], '#17171f'); if (!parada) { torno([[r * .46, -2.9], [r * .46, -2.5], [r * .16, -2.5]], '#a4a9b5'); const q = tem('k_pinca') ? '#ee3a30' : preparado || F.anca >= 2 ? '#d8a23a' : '#6a6f7c'; for (const [r0, r1, o] of [[.26, .52, -1.9]]) { const C = c3(q), P4 = passos(.5, 1.5, 4); for (let k = 0; k < 4; k++) { const A = nn(0, 1, 0), v = [[r * r0, o, P4[k]], [r * r1, o, P4[k]], [r * r1, o, P4[k + 1]], [r * r0, o, P4[k + 1]]]; for (const j of [0, 1, 2, 0, 2, 3]) ve(...v[j], A, C, 0); } } } }
    const raio = (t, w0, w1, r0, r1, o0, o1, k) => { const C = c3(k), CE = c3(aroE), d = (rr, w) => Math.min(.9, w / rr), A = [r0, o0, t - d(r0, w0)], B = [r1, o1, t - d(r1, w1)], D = [r1, o1, t + d(r1, w1)], E = [r0, o0, t + d(r0, w0)], f = (q, N, K) => { for (const j of [0, 1, 2, 0, 2, 3]) ve(...q[j], N, K, T0); }; f([A, B, D, E], nn(.18, 1, t), C); if (fino) for (const [p, q, h] of [[A, B, -1], [E, D, 1]]) { const N = nn(.01, .2, t); const g = parada ? N : [s * .2, Math.cos(t) * h, -Math.sin(t) * h]; f([p, q, [q[0], q[1] - 1.5, q[2]], [p[0], p[1] - 1.5, p[2]]], g, CE); } };
    if (calota) { torno([[rl - .9, -.1], [r * .5, .35], [r * .16, .5], [0, .5]], aro); const N = F.f === 'o' ? 10 : 8; if (fino) for (let k = 0; k < N; k++) raio(k / N * 6.2832, .34, .5, r * .42, r * .58, .42, .32, '#2b2c38'); torno([[r * .2, .55], [r * .14, .95], [0, 1]], aroE); return; }
    const R = R6 ? R6[1] : F.sobe || parada ? 8 : F.f === 'r' ? 5 : F.motor || F.anca >= 2 ? 10 : F.anca >= 1 ? 6 : 7, W = (R6 ? R6[2] : F.sobe ? .15 : F.f === 'r' ? .24 : R > 8 ? .1 : .14) * r, duplo = !R6 && R === 10;
    for (let k = 0; k < (fino ? R : Math.min(R, 6)); k++) { const t = (duplo ? Math.floor(k / 2) / 5 * 6.2832 + (k % 2 ? .2 : -.2) : k / (fino ? R : Math.min(R, 6)) * 6.2832) + .3; raio(t, W * .9, W * .75, r * .12, rl - .8, fino ? -.2 : .15, fino ? -.5 : .15, aro); }
    torno([[r * .2, -.2], [r * .17, .35], [0, .45]], aro); if (fino) { torno([[r * .1, .46], [r * .08, .62], [0, .62]], aroE); if (tv.roda === '4') torno([[r * .82, .3], [rl, .45], [rl - .8, .6]], '#eef1f7'); if (tv.roda === '6') torno([[rl + .7, .5], [rl, .6]], '#e0a63c'); for (let k = 0; k < 5; k++) { const t = k / 5 * 6.2832; raio(t, .2, .2, r * .125, r * .155, .5, .48, '#2b2c38'); } } };
  arcos.forEach((a, i) => par(s => roda3(a, i, s, a.x, a.y, s * (F.sobe ? meia + 2 : larg(a.x, a.y + a.R * .8) + (tv.paralama ? 1.4 : .3)))));
  if (F.estepe) { const p = TR.em(0, .75); caixa(p[0] - 4, p[0] + 1, p[1] - 3, p[1] + 4, -4, 4, PRETO); roda3({ r: 9.5 }, 0, 1, p[0] - 7.4, p[1] + 1, 0, true); }
  const extra = F.caixas ? 13 : F.taxi ? 8 : F.giro ? 6 : F.asa?.[0] > 9 || F.prancha ? 5 : 1, yB = aberto ? cinto + 13.5 : yR - 1.4;
  return { malha: mal, alto: (Math.max(yR, aberto ? Y(0) : 0) + extra) * ESC, larg: meia * 2 * ESC, comp: L * ESC, raio: arcos[0].r * ESC, banco: [-banco.z * ESC, yB * ESC, (banco.x - L / 2) * ESC] };
}
export const temModelo = m => !!FICHA[m];
