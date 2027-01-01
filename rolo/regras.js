// As regras do Rei do Rolo, sem desenho nenhum: carros, preços, golpes, vendedores, compradores.
import { TUNING, ENCAIXE, ICONES } from './tuning.js';
import { maoBoa, descontoOficina, NOVO as PILOTO_NOVO } from './piloto.js';
import * as M from './memes.js';

import { MARCAS, marcaDe, fregues } from './marcas.js';
import * as T from './talentos.js';
import { fx, fxSoma } from './cartas.js';
import { novoMercado, andaMercado, geraPedidos, PEDIDOS } from './eventos.js';
import { efeito, gastaMotor, valeSwap, OPCOES } from './swap.js';
export const MODELOS = {
  h1: { nome: 'Caixote 86', preco: 9000, pot: 2.4, ader: 2.5 }, c4: { nome: 'Contador 88', preco: 11500, pot: 3, ader: 2.6 },
  h3: { nome: 'Bolinha', preco: 12500, pot: 2.2, ader: 3.4 }, lig: { nome: 'Ligeiro Frete', preco: 15000, pot: 2.6, ader: 2.8, frete: 1.6 },
  alv: { nome: 'Alvorada 97', preco: 20000, pot: 4, ader: 3.8, foto: 'alvorada' }, h2: { nome: 'Pimenta GT', preco: 43000, pot: 5.4, ader: 5.4 },
  c5: { nome: 'Fagulha 78', preco: 42000, pot: 5.2, ader: 4.4 }, s4: { nome: 'Brisa', preco: 52000, pot: 5.5, ader: 6.4 }, h4: { nome: 'Poeira Rally', preco: 76000, pot: 6.3, ader: 7 },
  c2: { nome: 'Derrapa S', preco: 80000, pot: 6.8, ader: 5.8 }, c1: { nome: 'Touro V8', preco: 80000, pot: 7.2, ader: 4.6 }, h5: { nome: 'Neon', preco: 88000, pot: 6.6, ader: 6.8 },
  c3: { nome: 'Barão GT', preco: 140000, pot: 7.4, ader: 6.6 }, s2: { nome: 'Flecha GT', preco: 239000, pot: 8.5, ader: 8.2 }, s1: { nome: 'Cunha V12', preco: 260000, pot: 8.8, ader: 7.8 },
  s5: { nome: 'Lagarto 31', preco: 360000, pot: 9.2, ader: 9 }, s3: { nome: 'Vórtice', preco: 520000, pot: 10, ader: 9.4 },
  // montados em carrocerias.js a partir dos desenhos acima
  tax: { nome: 'Táxi Cansado', preco: 13500, pot: 2.9, ader: 2.7, frete: 1.4 }, per: { nome: 'Perua Família', preco: 13500, pot: 2.9, ader: 2.8, frete: 1.3 }, pic: { nome: 'Caçambinha', preco: 19000, pot: 3.2, ader: 2.9, frete: 1.7 }, van: { nome: 'Furgão Guerreiro', preco: 21000, pot: 2.7, ader: 2.4, frete: 2 },
  gts: { nome: 'Caixote GTS', preco: 26000, pot: 4.4, ader: 4 }, via: { nome: 'Viatura 05', preco: 33000, pot: 5, ader: 4.6 }, vol: { nome: 'Bolinha Volt', preco: 33000, pot: 4.8, ader: 4.2 }, jip: { nome: 'Trilheiro 4x4', preco: 47000, pot: 4.6, ader: 6.2, frete: 1.3 },
  // folha dos nacionais: cada um tem também a versão batida de leilão e a preparada
  k9: { nome: 'Kaquinho 97', preco: 12800, pot: 2.5, ader: 3.3 }, x8: { nome: 'Quadradão 84', preco: 11500, pot: 3, ader: 2.7 }, u8: { nome: 'Formigão 87', preco: 13500, pot: 2.6, ader: 2.5, frete: 1.7 }, p9: { nome: 'Palmito 98', preco: 14500, pot: 2.9, ader: 3 },
  x9: { nome: 'Bolha 96', preco: 15500, pot: 3.2, ader: 3.1 }, e9: { nome: 'Escorpião 95', preco: 20500, pot: 3.9, ader: 4 }, k0: { nome: 'Kaqui 08', preco: 21000, pot: 3.3, ader: 3.9 }, e8: { nome: 'Escorpião XR', preco: 23000, pot: 4.3, ader: 4.1 },
  x0: { nome: 'Zangado 04', preco: 24500, pot: 4.2, ader: 4.4 }, pa: { nome: 'Perua Barro', preco: 30000, pot: 3.9, ader: 4.8, frete: 1.5 }, p0: { nome: 'Palito Sport', preco: 34000, pot: 4.9, ader: 5.2 }, k1: { nome: 'Kaqui Turbo', preco: 36000, pot: 4.8, ader: 5.4 },
  // folhas JDM/Nordic (j, n) e clássicos (r): o preparado é o desenho de lado da própria folha
  j1: { nome: 'Samurai 4x4', preco: 172000, pot: 7.6, ader: 8.2 },
  j2: { nome: 'Dragão A80', preco: 240000, pot: 8.7, ader: 7.6 },
  j3: { nome: 'Pião Rotativo', preco: 185000, pot: 7.9, ader: 8.0 },
  j4: { nome: 'Besouro Central', preco: 295000, pot: 8.4, ader: 9.0 },
  j5: { nome: 'Barreiro WR', preco: 139000, pot: 7.1, ader: 8.4 },
  j6: { nome: 'Giro Alto R', preco: 86000, pot: 5.9, ader: 7.0 },
  n1: { nome: 'Perua Viking', preco: 145000, pot: 7.0, ader: 7.6 },
  n2: { nome: 'Fiorde SUV', preco: 120000, pot: 6.8, ader: 6.8 },
  n3: { nome: 'Geleira Sedã', preco: 160000, pot: 7.3, ader: 7.4 },
  n4: { nome: 'Alce Elétrico', preco: 100000, pot: 6.4, ader: 6.6 },
  n5: { nome: 'Aurora GT', preco: 380000, pot: 9.1, ader: 8.6 },
  n6: { nome: 'Rena Cross', preco: 120000, pot: 6.6, ader: 7.3 },
  r1: { nome: 'Tijolo Sueco', preco: 27000, pot: 3.6, ader: 3.2, frete: 1.5 },
  r2: { nome: 'Cupê Bacalhau', preco: 33000, pot: 4.3, ader: 4.4 },
  r3: { nome: 'Caixa de Rali', preco: 200000, pot: 7.4, ader: 8.8 },
  r4: { nome: 'Cunha de Rali', preco: 285000, pot: 8.3, ader: 8.7 },
  r5: { nome: 'Narigudo Z', preco: 59000, pot: 5.6, ader: 5.0 },
  r6: { nome: 'Marmita 510', preco: 26000, pot: 3.8, ader: 4.2 },
  r7: { nome: 'Brutamontes V8', preco: 139000, pot: 8.1, ader: 4.2 },
  r8: { nome: 'Pangaré V8', preco: 132000, pot: 7.7, ader: 4.8 },
  r9: { nome: 'Jamanta 4x4', preco: 145000, pot: 6.4, ader: 4.4, frete: 2.3 },
  r10: { nome: 'Calango do Deserto', preco: 270000, pot: 7.8, ader: 6.8, frete: 1.8 },
  r11: { nome: 'Fumaça S', preco: 98000, pot: 6.7, ader: 6.3 },
  r12: { nome: 'Tomada GT', preco: 340000, pot: 9.4, ader: 8.3 },
  // folhas dos ícones e drift (t) e dos hot hatches e lendas de rali (m)
  t1: { nome: 'Baguete 16V', preco: 25000, pot: 4.1, ader: 4.6 },
  t2: { nome: 'Alemão Parcelado', preco: 81000, pot: 6.4, ader: 6.2 },
  t3: { nome: 'Vovô de Lado', preco: 16500, pot: 3, ader: 3 },
  t4: { nome: 'Ventania IX', preco: 145000, pot: 7, ader: 8 },
  t5: { nome: 'Águia Preta V8', preco: 120000, pot: 7.6, ader: 4.5 },
  t6: { nome: 'Dona Quinze', preco: 83000, pot: 6.3, ader: 5.8 },
  t7: { nome: 'Sapinho 98', preco: 10000, pot: 2.3, ader: 3.2 },
  t8: { nome: 'Katana Central', preco: 210000, pot: 7.8, ader: 8.4 },
  t9: { nome: 'Trovão Nórdico', preco: 820000, pot: 10.8, ader: 9.4 },
  t10: { nome: 'Joia da Nonna', preco: 710000, pot: 10.4, ader: 9.5 },
  t11: { nome: 'Azulão Hatch', preco: 105000, pot: 6.5, ader: 7.8 },
  t12: { nome: 'Roda de Ouro', preco: 140000, pot: 6.9, ader: 8 },
  m1: { nome: 'Golaço Urbano', preco: 32000, pot: 4.4, ader: 5.2 },
  m2: { nome: 'Trintão N', preco: 69000, pot: 5.8, ader: 6.4 },
  m3: { nome: 'Foguete Branco', preco: 57000, pot: 5.6, ader: 6 },
  m4: { nome: 'Saudade 89', preco: 33000, pot: 4.5, ader: 4 },
  m5: { nome: 'Canário Luxo', preco: 32000, pot: 4.2, ader: 5 },
  m6: { nome: 'Cupê de Shopping', preco: 48000, pot: 4.8, ader: 5.6, frete: 1.2 },
  m7: { nome: 'Perua de Rico', preco: 97000, pot: 5.8, ader: 6.4, frete: 1.5 },
  m8: { nome: 'Monstro Grupo B', preco: 430000, pot: 9.3, ader: 8.8 },
  m9: { nome: 'Estratosfera', preco: 195000, pot: 7.6, ader: 8 },
  m10: { nome: 'Faixa Vermelha', preco: 180000, pot: 7.4, ader: 8.2 },
  m11: { nome: 'Inglesinho S', preco: 50000, pot: 4.9, ader: 6.2 },
  m12: { nome: 'Tricilíndrico', preco: 92000, pot: 6.2, ader: 7.4 },
  con: { nome: 'Touro Aberto', preco: 92000, pot: 7, ader: 4.8 }, dra: { nome: 'Touro Arrancador', preco: 130000, pot: 8.6, ader: 4 }, big: { nome: 'Pé Grande', preco: 135000, pot: 7.6, ader: 6.4 }, lim: { nome: 'Barão Limusine', preco: 115000, pot: 6.4, ader: 4.6, frete: 1.8 },
};
for (const [k, m] of Object.entries(MODELOS)) { m.foto ??= k + '_foto'; m.lado ??= k + '_lado'; m.tras ??= k + '_tras'; }
export const POR_PRECO = Object.keys(MODELOS).sort((a, b) => MODELOS[a].preco - MODELOS[b].preco);
// perda: quanto o defeito derruba o valor. custo: quanto sai o conserto (fração do preço + fixo). onde: ponto da vistoria.
export const DEFEITOS = {
  motor: { nome: 'Motor fumando', onde: 'motor', perda: .27, custo: .17, fixo: 500, dica: 'Fumaça escura no escapamento' }, cambio: { nome: 'Câmbio arranhando', onde: 'motor', perda: .17, custo: .11, fixo: 400, dica: 'Barulho ao engatar' },
  vaza: { nome: 'Vazando óleo', onde: 'baixo', perda: .09, custo: .055, fixo: 180, dica: 'Poça de óleo no chão' }, chassi: { nome: 'Longarina torta', onde: 'baixo', perda: .24, custo: .165, fixo: 600, dica: 'Solda recente embaixo' },
  pneu: { nome: 'Pneus carecas', onde: 'rodas', perda: .07, custo: .04, fixo: 250, dica: 'Pneu liso', facil: true }, freio: { nome: 'Freio gasto', onde: 'rodas', perda: .08, custo: .05, fixo: 200, dica: 'Disco riscado' },
  massa: { nome: 'Massa na lataria', onde: 'lata', perda: .16, custo: .1, fixo: 500, dica: 'Tinta com tom diferente' }, eletrica: { nome: 'Pane elétrica', onde: 'painel', perda: .1, custo: .06, fixo: 220, dica: 'Luz acesa no painel' },
  lataria: { nome: 'Lataria acabada', onde: 'lata', perda: .3, custo: .19, fixo: 700, dica: 'Dá para ver de longe', facil: true },
};
export const PONTOS = { motor: 'Motor', baixo: 'Embaixo', rodas: 'Rodas', lata: 'Lataria', painel: 'Painel' };
export const PECAS = {
  p_filtro: { nome: 'Filtro esportivo', preco: 800, pot: .3 }, p_escape: { nome: 'Escapamento', preco: 1500, pot: .4 }, p_ecu: { nome: 'Módulo ECU', preco: 2800, pot: .6 }, p_turbo: { nome: 'Kit turbo', preco: 7500, pot: 1.4 }, p_v8: { nome: 'Motor V8', preco: 19000, pot: 2.4 },
  p_nos: { nome: 'Nitro (NOS)', preco: 3500, nos: 3 }, p_amortecedor: { nome: 'Suspensão', preco: 2200, ader: 1 }, p_freio: { nome: 'Freio ventilado', preco: 1800, ader: .6 }, p_slick: { nome: 'Pneu slick', preco: 2600, ader: 1.2 }, p_aerofolio: { nome: 'Aerofólio', preco: 1600, ader: .6 }, p_rebaixa: { nome: 'Mola cortada', preco: 700, ader: .3, icone: 'p_molas', dica: 'Rebaixa o carro' },
  p_sub: { nome: 'Subwoofer', preco: 2400, som: 3 }, p_modulo: { nome: 'Módulo de som', preco: 3200, som: 3.5 }, p_corneta: { nome: 'Cornetas', preco: 1300, som: 2 }, p_bateria2: { nome: 'Bateria extra', preco: 900, som: .5, carga: 1, icone: 'p_bateria' },
};
for (const [k, ic] of Object.entries(ICONES)) PECAS[k].icone = ic;
for (const [k, s] of Object.entries(ENCAIXE)) PECAS[k].slot = s;
Object.assign(PECAS, TUNING);
/** A peça que sai para esta entrar (mesmo encaixe), se houver. */
export const noEncaixe = (c, k) => PECAS[k].slot ? c.pecas.find(o => o !== k && PECAS[o].slot === PECAS[k].slot) : undefined;
/** Peça usada volta para o balcão por menos da metade. */
export const revendaPeca = k => red(PECAS[k].preco * .4, 10);
/** Põe a peça no carro. Devolve o que o balcão paga pela que saiu. */
export function instala(c, k) { const v = noEncaixe(c, k); c.pecas = [...c.pecas.filter(o => o !== v && o !== k), k]; return v ? revendaPeca(v) : 0; }
export const NACIONAIS = ['x8', 'x9', 'x0', 'p9', 'p0', 'pa', 'k9', 'k0', 'k1', 'e8', 'e9', 'u8'];
export const NOVOS = [...Array.from({ length: 6 }, (_, i) => 'j' + (i + 1)), ...Array.from({ length: 6 }, (_, i) => 'n' + (i + 1)), ...Array.from({ length: 12 }, (_, i) => 'r' + (i + 1)), ...Array.from({ length: 12 }, (_, i) => 't' + (i + 1)), ...Array.from({ length: 12 }, (_, i) => 'm' + (i + 1))];
export const SUCATAS = { ferrugem: 'c4', batido: 'alv', celeiro: 'c1', carcaca: 'alv', ...Object.fromEntries([...NACIONAIS, ...NOVOS].map(m => [m + '_leilao', m])) };
const HONESTOS = ['vend_comum', 'vend_senhor', 'vend_aflito', 'mul_vo', 'mul_execr', 'mul_mae', 'mul_estud', 'mul_fone'], MALANDROS = ['golp_dinheiro', 'golp_aponta', 'golp_fuma', 'golp_jaqueta', 'mul_noitec', 'mul_tur'], ESPERTOS = ['golp_dinheiro', 'golp_aponta', 'vend_comum', 'vend_aflito', 'mul_noite', 'mul_exec'];
const NOMES = { vend_comum: ['Beto', 'Carlos', 'Davi'], vend_senhor: ['Seu Nelson', 'Seu Osmar'], vend_aflito: ['Marcos', 'Wagner'], golp_dinheiro: ['Rogério', 'Valmir'], golp_aponta: ['Jeferson', 'Kleber'], golp_fuma: ['Tonho', 'Gil'], golp_jaqueta: ['Ricardão', 'Zé Rolo'],
  mul_vo: ['Dona Neusa', 'Dona Lurdes'], mul_execr: ['Patrícia', 'Renata'], mul_mae: ['Camila', 'Vanessa'], mul_estud: ['Júlia', 'Bruna'], mul_fone: ['Aline', 'Tainá'], mul_noitec: ['Jéssica', 'Kelly'], mul_tur: ['Paloma', 'Sabrina'], mul_noite: ['Suelen', 'Kátia'], mul_exec: ['Sandra', 'Márcia'] };

export const reais = v => (v < 0 ? '-' : '') + 'R$ ' + String(Math.abs(Math.round(v))).replace(/\B(?=(\d{3})+$)/g, '.');
const red = (v, p = 100) => Math.max(p, Math.round(v / p) * p);

/** Quem está jogando. As habilidades só valem para os carros da garagem dele. */
let dono = null; export const jogador = g => { const a = dono; dono = g; return a; }; const meu = c => dono?.tal && dono.carros.includes(c) ? dono : null;
const marca = c => MARCAS[marcaDe(c.m)];
/** Quanto a oficina cobra a mais ou a menos neste carro. */
export const taxaOficina = c => { const g = meu(c); return marca(c).conserto * fx(g, 'conserto') * (g ? T.mix(g, 'g1', .88, 1) * T.mix(g, 'g3', .88, 1) * (T.temFama(g, 'alface') ? 1.1 : 1) * (fregues(g, c.m) ? .9 : 1) : 1); };
export const precoPeca = q => red(q.preco * T.mix(dono, 'g5', .84, 1) * fx(dono, 'peca'), 10);

export const CORES = ['vermelho', 'laranja', 'amarelo', 'verde', 'azul', 'roxo', 'branco', 'preto'];
export const pintura = c => red(MODELOS[c.m].preco * .015 + 600);

/* ---------- jogo salvo ---------- */
/** Aumente quando o formato mudar, e ensine migra() a completar os jogos antigos. */
export const VERSAO = 10;
export function migra(g) {
  if (!g || typeof g !== 'object' || !Array.isArray(g.carros)) return null; if ((g.v || 1) > VERSAO) return { futuro: true, v: g.v };
  const base = { dinheiro: 0, dia: 1, hora: 0, rep: 50, vagas: 3, anuncios: [], propostas: [], metas: {}, vitorias: { arrancada: 0, circuito: 0, touge: 0, borrachao: 0, som: 0, drift: 0 }, usado: null, prox: 1, vendas: 0, lucro: 0, escapou: 0, caiu: 0, tut: false, ...EXTRA() }; g = { ...base, ...g, v: VERSAO, vitorias: { ...base.vitorias, ...g.vitorias } };
  for (const c of [...g.carros, ...g.anuncios.map(a => a.carro)]) { c.pecas ??= []; c.sabe ??= []; c.defeitos ??= []; c.doc ??= { multas: 0, leilao: false, roubado: false }; c.venda ??= 0; } g.mercado ??= Object.fromEntries(Object.keys(MARCAS).map(k => [k, 1])); return g;
}

/** Campos do modo história, dos impostos e dos trabalhos. */
const EXTRA = () => ({ piloto: PILOTO_NOVO(), modo: 'livre', imposto: false, contas: [], hist: null, honra: 50, placas: 0, nota: 4.5, corridas: 0, trab: { dia: 0, n: {} }, servicos: 0, provas: 0, noite: { dia: 0, n: 0, procurado: 0, fugas: 0, vit: {} }, sono: 0, viradas: 0, copa: null, copas: {}, tal: T.novoTal(), marcas: {}, multado: 0, rogue: null, efeitos: [], evs: [], pedidos: [], mercado: null });
/** guiado: começa com um anúncio honesto e simples, para o tutorial. */
export function novoJogo(rng, guiado = false) { const g = { v: VERSAO, tut: guiado, dinheiro: 12000, dia: 1, hora: 0, rep: 50, carros: [], vagas: 3, anuncios: [], propostas: [], metas: {}, vitorias: { arrancada: 0, circuito: 0, touge: 0, borrachao: 0, som: 0, drift: 0 }, usado: null, prox: 1, vendas: 0, lucro: 0, escapou: 0, caiu: 0, ...EXTRA() }; g.mercado = novoMercado(rng); const de = dono; dono = g; if (guiado) g.anuncios.push(anuncioGuia(g, rng)); geraAnuncios(g, rng); dono = de; return g; }
/** Quanto a marca deste carro está valendo hoje: 1 é a tabela. */
export const mercadoDe = m => dono?.mercado?.[marcaDe(m)] ?? 1;
function anuncioGuia(g, rng) {
  const c = criaCarro(g, rng, 'h1', {}); c.km = 92000; c.defeitos = ['pneu']; c.cor = null; c.uso = null;
  return { id: g.prox++, guia: true, carro: c, tipo: 'honesto', cara: 'vend_senhor', nome: 'Seu Nelson', pede: 7000, minimo: 6200, paciencia: 6, dias: 30, chat: [], sinal: 0, texto: 'Vendo com dor no coração. Motor na bala. Detalhe: pneu mais careca que eu. Aceito mecânico.' };
}

export function criaCarro(g, rng, m, { defeitos = 0, sucata = null, doc = {} } = {}) {
  const c = { id: g.prox++, m, km: rng.int(30, 240) * 1000, defeitos: [], sabe: [], doc: { multas: 0, leilao: false, roubado: false, ...doc }, sucata, pecas: [], pago: 0, venda: 0, cor: !sucata && rng.chance(.6) ? rng.pick(CORES) : null };
  const l = Object.keys(DEFEITOS).filter(d => d !== 'lataria'); if (!sucata) { const u = usoDe(c); for (const k of ['pneu', 'freio', 'susp', 'motor']) u[k] = rng.int(0, 38); if (rng.chance(.35)) u[rng.pick(['f', 'l', 't'])] = rng.int(18, 70); } if (sucata) c.defeitos.push('lataria'); while (defeitos-- > 0) { const d = rng.pick(l); if (!c.defeitos.includes(d)) c.defeitos.push(d); } return c;
}
/* ---------- uso, batidas e manutenção ---------- */
// Cada parte vai de 0 (nova) a 100 (acabada). f, l, t: frente, lado e traseira da lataria. [nome, fração do preço, fixo, defeito quando chega a 100]
export const PARTES = { f: ['Frente amassada', .05, 250], l: ['Laterais riscadas', .035, 180], t: ['Traseira amassada', .045, 220], pneu: ['Pneus gastos', .022, 260, 'pneu'], freio: ['Pastilhas no fim', .016, 160, 'freio'], susp: ['Suspensão batendo', .03, 240, 'chassi'], motor: ['Revisão vencida', .014, 150, 'motor'] };
export const usoDe = c => c.uso ??= { f: 0, l: 0, t: 0, pneu: 0, freio: 0, susp: 0, motor: 0 };
const VAZIO = { f: 0, l: 0, t: 0, pneu: 0, freio: 0, susp: 0, motor: 0 };
/** Soma desgaste: {f: 12, pneu: 3}. O que chega a 100 vira defeito de verdade. Devolve os defeitos novos. */
export function desgasta(c, mais) { const u = usoDe(c), novos = [], g = meu(c), poupa = k => fx(g, 'gasta') * (!g ? 1 : (k === 'pneu' || k === 'freio') ? T.mix(g, 'v1', .76, 1) : 'flt'.includes(k) ? T.mix(g, 'v5', .64, 1) : (k === 'motor' || k === 'susp') ? T.mix(g, 'g6', .75, 1) : 1), usa = k => (k === 'motor' ? gastaMotor(c) : k === 'susp' && c.acerto?.susp > 0 ? 1.3 : k === 'pneu' && c.acerto?.pneu < 0 ? 1.25 : 1); for (const k in mais) { u[k] = Math.min(100, u[k] + Math.max(0, mais[k]) * poupa(k) * usa(k)); const d = PARTES[k][3]; if (d && u[k] >= 100 && !c.defeitos.includes(d)) { c.defeitos.push(d); c.sabe?.push(d); u[k] = 0; novos.push(d); } } return novos; }
/** Batida com força de 0 (encostou) a 3 (em cheio), pelo ângulo em que o golpe chegou: 0 = de frente, PI = por trás. */
export function batida(c, forca, angulo = 0) { const a = Math.abs(Math.atan2(Math.sin(angulo), Math.cos(angulo))), zona = a < .8 ? 'f' : a > 2.35 ? 't' : 'l', q = forca * forca * 2.8 + forca * 1.2; const novos = desgasta(c, { [zona]: q, ...(zona !== 't' && forca > 1.4 ? { susp: q * .35 } : {}), ...(zona === 'f' && forca > 2 ? { motor: q * .3 } : {}) }); return { zona, novos }; }
export const precoParte = (c, k) => { const u = (c.uso || VAZIO)[k]; return u < 1 ? 0 : red(Math.max(30, (MODELOS[c.m].preco * PARTES[k][1] + PARTES[k][2]) * u / 100 * taxaOficina(c)), 10); };
export const estado = c => { const u = c.uso || VAZIO; return Math.round(100 - Object.keys(PARTES).reduce((t, k) => t + u[k], 0) / 7); };
/** Compara o antes e o depois de um serviço: o que piorou e quanto sai para arrumar. */
export function relatorio(c, antes) { const u = usoDe(c), pior = Object.keys(PARTES).filter(k => u[k] - (antes?.[k] || 0) >= 4), custo = Object.keys(PARTES).reduce((t, k) => t + precoParte(c, k), 0); return { pior, custo }; }

/** Quanto o carro vale de verdade. oculto=true ignora os defeitos que o jogador ainda não descobriu. */
export function valor(c, soSabidos = false) {
  const p = MODELOS[c.m].preco, df = c.defeitos.filter(d => !soSabidos || c.sabe.includes(d)), k = Math.max(.12, 1 - df.reduce((t, d) => t + DEFEITOS[d].perda, 0)), doc = !soSabidos || c.sabe.includes('doc');
  const u = c.uso || VAZIO, gasto = 1 - (u.f + u.l + u.t) / 300 * .22 - (u.pneu + u.freio + u.susp + u.motor) / 400 * .12;
  return Math.max(500, p * mercadoDe(c.m) * (1.06 - (soSabidos ? c.km : c.kmReal || c.km) / 1.6e6) * (c.kmReal && !soSabidos ? .85 : 1) * gasto * k * (doc && c.doc.leilao ? .8 : 1) * (c.doc.rodar ? .5 : 1) * (c.reliquia ? 1.25 : 1) * (c.doc.alterado ? .9 : 1) + valeSwap(c) - (doc ? c.doc.multas : 0) + c.pecas.reduce((t, q) => t + PECAS[q].preco * .7, 0));
}
/** O carro do vô (modo história) sai pelo preço da peça. */
export const conserto = (c, d) => red((MODELOS[c.m].preco * DEFEITOS[d].custo + DEFEITOS[d].fixo) * taxaOficina(c) * (c.avo ? .35 : 1) * descontoOficina(dono?.piloto), 50);
/** cru = true: só o carro, sem a mão do dono. */
export function ficha(c, cru = false) {
  const m = MODELOS[c.m], sw = efeito(c, m.pot); let pot = sw.pot, ader = m.ader + sw.ader, nos = 0, som = 1, carga = 1; for (const q of c.pecas) { som += PECAS[q].som || 0; carga += PECAS[q].carga || 0; pot += PECAS[q].pot || 0; ader += PECAS[q].ader || 0; nos += PECAS[q].nos || 0; }
  const u = c.uso || VAZIO; pot *= 1 - u.motor * .0015 - u.f * .0005; ader *= 1 - u.pneu * .0022 - u.susp * .001 - u.freio * .0006; const d = c.defeitos; if (d.includes('motor')) pot *= .65; if (d.includes('cambio')) pot *= .85; if (d.includes('lataria')) pot *= .9; if (d.includes('pneu')) ader *= .7; if (d.includes('freio')) ader *= .85; if (d.includes('chassi')) ader *= .75; if (d.includes('eletrica')) carga *= .6; const g = cru ? null : meu(c); if (g) { const t = (k, v) => T.mix(g, k, v, 0); pot *= 1 + t('g6', .04) + t('v2', .06) + t('v6', .05); ader *= 1 + t('v3', .06) + t('v6', .06) - (T.temFama(g, 'rodadura') ? .06 : 0); pot *= fx(g, 'pot'); ader *= fx(g, 'ader') * maoBoa(g.piloto); } return { pot: Math.max(1, pot), ader: Math.max(1, ader), nos: sw.semNos ? 0 : nos, som, carga, tracao: sw.tracao, rel: sw.rel, auto: sw.auto };
}
export const anda = c => !c.preso && !c.sucata;
/** Com duas peças ou mais, estes modelos ganham o visual de carro preparado. */
export const preparado = c => c.pecas.filter(k => !TUNING[k]).length > 1 && (c.m === 'alv' || NACIONAIS.includes(c.m) || NOVOS.includes(c.m));
/** Nome do quadro da folha que mostra o carro como ele está. */
export const foto = c => c.sucata || (preparado(c) ? c.m === 'alv' ? 'tunado' : c.m + '_prep' : MODELOS[c.m].foto);

/* ---------- anúncios e vendedores ---------- */
export function geraAnuncio(g, rng) {
  const teto = Math.max(16000, g.dinheiro * 1.5 + g.carros.reduce((t, c) => t + valor(c), 0) * .4), ids = POR_PRECO, ok = ids.filter(m => MODELOS[m].preco < teto), m = rng.chance(.12) ? rng.pick(ids) : rng.pick(ok.slice(-26)), q = rng.next();
  // Quatro perfis. O golpe do sinal não tem carro; o do documento tem carro com problema na Justiça.
  const gp = dificuldade(g).golpe, tipo = q < .46 - gp ? 'honesto' : q < .74 - gp * .8 ? 'esperto' : q < .87 - gp * .4 ? 'sinal' : 'documento', c = criaCarro(g, rng, m, { defeitos: tipo === 'honesto' ? rng.int(0, 2) : tipo === 'esperto' ? rng.int(2, 3) : rng.int(0, 1) });
  if (tipo === 'documento') { if (rng.chance(.5)) c.doc.roubado = true; else { c.doc.multas = red(MODELOS[m].preco * rng.range(.12, .3)); c.doc.leilao = rng.chance(.6); } } else if (rng.chance(.12)) c.doc.multas = red(rng.range(200, 900));
  const selo = escolheSelo(tipo, c, rng); if (selo) aplicaSelo(selo, tipo, c, rng);
  const cara = tipo === 'honesto' ? rng.pick(HONESTOS) : tipo === 'esperto' ? rng.pick(ESPERTOS) : rng.pick([...MALANDROS, 'vend_comum']), pressa = cara === 'vend_aflito';
  const limpo = MODELOS[m].preco * mercadoDe(m) * (1.06 - c.km / 1.6e6), pede = red((tipo === 'honesto' ? valor(c) * rng.range(.95, 1.1) * (pressa ? .92 : 1) : tipo === 'esperto' ? limpo * rng.range(.82, .96) : limpo * rng.range(.48, .66)) * (tipo === 'honesto' && { oportunidade: .9, investimento: .96, falecido: .88, casar: 1.03 }[selo] || 1) * (1 + Math.min(.1, Math.max(0, Math.log10(MODELOS[m].preco / 35000)) * .1)) * fx(g, 'anuncio')), folga = { honesto: .08, esperto: .2, sinal: 0, documento: .15 }[tipo] + (pressa ? .05 : 0) + (tipo === 'honesto' && { investimento: .05, casar: -.06 }[selo] || 0);
  return { id: g.prox++, carro: c, tipo, selo, cara, nome: rng.pick(NOMES[cara]), pede, minimo: pede * (1 - folga), paciencia: pressa ? 4 : 3, dias: selo === 'oportunidade' ? 1 : rng.int(1, 3), chat: [], sinal: tipo === 'sinal' ? 500 : tipo === 'esperto' && rng.chance(.6) ? Math.max(300, Math.min(3000, red(pede * rng.range(.03, .07)))) : 0, texto: M.fala(descreve(tipo, c, pressa, rng, selo), cara) };
}
/** Selo do anúncio. Quem é honesto cumpre o que ele promete; os outros usam a palavra como isca. */
export const RELIQUIAS = new Set(['h1', 'gts', 'c4', 'c5', 'c1', 'x8', 'u8', 'e8', 'tax', 'per', 'r1', 'r2', 'r5', 'r6', 'r7', 'r8', 't3', 't5', 'm4', 'm8', 'm9', 'm10']);
function escolheSelo(tipo, c, rng) { if (!rng.chance(tipo === 'documento' ? .4 : .62)) return null; const l = { honesto: ['oportunidade', 'casar', 'file', 'falecido', 'investimento', 'rodar', 'rodar', 'reliquia', 'reliquia'], esperto: ['file', 'file', 'casar', 'oportunidade', 'reliquia', 'reliquia'], sinal: ['oportunidade', 'investimento', 'falecido'], documento: ['falecido', 'oportunidade'] }[tipo], s = rng.pick(l); return s === 'reliquia' && !RELIQUIAS.has(c.m) ? null : s; }
function aplicaSelo(selo, tipo, c, rng) {
  const u = usoDe(c), novo = k => { c.defeitos = []; c.doc.multas = 0; for (const q in u) u[q] = rng.int(0, k); };
  if (tipo === 'honesto') {
    if (selo === 'reliquia') { novo(6); c.km = rng.int(9, 38) * 1000; c.reliquia = true; }
    if (selo === 'casar') novo(7);
    if (selo === 'file') { c.defeitos = c.defeitos.filter(d => !['motor', 'cambio', 'vaza'].includes(d)); u.motor = 0; u[rng.pick(['f', 'l', 't'])] = rng.int(35, 65); }
    if (selo === 'falecido') { c.km = rng.int(18, 70) * 1000; c.defeitos = c.defeitos.slice(0, 1); c.doc.inventario = rng.int(3, 5); }
    if (selo === 'rodar') { c.doc.rodar = true; c.doc.multas = 0; c.sabe.push('doc'); }
  } else if (tipo === 'esperto') {
    if (selo === 'file' && !c.defeitos.includes('motor') && !c.defeitos.includes('cambio')) c.defeitos[0] = rng.pick(['motor', 'cambio']);
    if (selo === 'reliquia') { c.kmReal = c.km + rng.int(90, 180) * 1000; c.km = rng.int(14, 40) * 1000; }
  }
}
/** Quantos anúncios ficam no ar: cinco páginas de cinco. */
export const ANUNCIOS = 25;
export function geraAnuncios(g, rng) { g.anuncios = g.anuncios.filter(a => --a.dias > 0); while (g.anuncios.length < ANUNCIOS) { let a, n = 0; do a = geraAnuncio(g, rng); while (n++ < 14 && g.anuncios.some(o => o.carro.m === a.carro.m)); g.anuncios.push(a); } }

/** Monta o texto do anúncio com os memes. Honesto conta o defeito; esperto disfarça um deles (é a pista). */
function descreve(tipo, c, pressa, rng, selo) {
  const promessa = selo && rng.pick(M.SELOS[selo].abre);
  if (M.GOLPE[tipo]) return [promessa || rng.pick(M.QUALIDADES), rng.pick(M.GOLPE[tipo]), rng.pick(M.FECHA)].join('. ') + '.';
  const d = c.defeitos.filter(k => M.DETALHE[k]), l = [promessa || (pressa ? 'Vendo para sair das dívidas' : rng.pick(M.ABRE)), rng.pick(M.QUALIDADES)]; if (d.length) l.push(rng.pick(M.DETALHE[rng.pick(d)][tipo === 'honesto' ? 0 : 1])); l.push(rng.pick(M.FECHA)); return l.join('. ') + '.';
}
export const PERGUNTAS = { disponivel: 'Tá disponível?', defeito: 'Tem algum defeito?', motivo: 'Por que está vendendo?', doc: 'Documento em dia?', troca: 'Aceita troca?', ultimo: 'Qual o último preço?', fotos: 'Manda mais foto?' };
export const resposta = (a, p, rng) => M.fala(responde(a, p, rng), a.cara);
function responde(a, p, rng) {
  const df = a.carro.defeitos, conta = (d, i) => rng.pick(M.DETALHE[d]?.[i] || ['Só detalhes']).replace(/^Detalhe: /, '');
  if (M.CONVERSA[p]) return rng.pick(M.CONVERSA[p][a.tipo]);
  if (p === 'motivo' && a.selo) return rng.pick(M.SELOS[a.selo].motivo); const dc = a.carro.doc;
  if (p === 'doc' && a.tipo === 'honesto' && dc.rodar) return 'Documento? É só pra rodar, já falei. Pegou blitz, é com você.'; if (p === 'doc' && a.tipo === 'honesto' && dc.inventario) return `Está no inventário. Depois de comprar, uns ${dc.inventario} dias e você já pode revender.`;
  if (p === 'defeito') return a.tipo === 'honesto' ? (df.length ? rng.pick(['Tem sim: ', 'Aí tem resenha: ', 'Resenha tem, sim: ']) + df.map(d => DEFEITOS[d].nome.toLowerCase()).join(' e ') + '. Já está no preço.' : 'Que eu saiba, nenhum. Pode trazer mecânico.') : a.tipo === 'esperto' ? `Nada! ${conta(rng.pick(df), 1)}. Nem precisa de mecânico.` : a.tipo === 'sinal' ? 'Zero defeito, zero bala. Mas tem três pessoas querendo...' : 'Carro bom. Só vem com o dinheiro.';
  if (p === 'motivo') return a.tipo === 'honesto' ? (a.cara === 'vend_aflito' ? 'Estou apertado. Vendo com dor no coração.' : rng.pick(['Vou trocar por um maior, vem bebê aí.', 'A patroa mandou escolher: ela ou o carro.'])) : a.tipo === 'esperto' ? rng.pick(['Tenho sete na garagem, preciso de espaço.', 'Enjoei. Compro e vendo por esporte.']) : a.tipo === 'sinal' ? 'Fui transferido, já estou em outra cidade.' : 'Isso é assunto meu.';
  return a.tipo === 'honesto' || a.tipo === 'esperto' ? (a.carro.doc.multas ? 'Tem ' + reais(a.carro.doc.multas) + ' de multa.' : 'Tudo certo, pode consultar a placa.') : a.tipo === 'sinal' ? 'Mando foto depois do sinal, confia.' : 'Transfere depois, sem pressa. Está no nome do dono do dono.';
}
/** Vistoria de um ponto. Sozinho, o jogador não entende de motor nem do que há embaixo. */
export function vistoria(c, ponto, mecanico, rng) {
  const l = c.defeitos.filter(d => DEFEITOS[d].onde === ponto), achou = l.filter(d => mecanico || DEFEITOS[d].facil || rng.chance(ponto === 'motor' || ponto === 'baixo' ? .3 : .6) + T.mix(dono, 'g2', .3, 0)); for (const d of achou) if (!c.sabe.includes(d)) c.sabe.push(d);
  return { achou, texto: achou.length ? rng.pick(M.RESENHA.achou).replace(/[^!?.]$/, '$&.') + ' ' + achou.map(d => DEFEITOS[d].dica + ': ' + DEFEITOS[d].nome.toLowerCase() + '.').join(' ') : mecanico ? 'O mecânico garante: tudo certo aqui.' : 'Parece bom, mas você não tem certeza.' };
}
export function consultaPlaca(c) { if (!c.sabe.includes('doc')) c.sabe.push('doc'); const d = c.doc, t = []; if (c.kmReal) { t.push(`Velocímetro adulterado! O certo são ${Math.round(c.kmReal / 1000)} mil km.`); c.km = c.kmReal; delete c.kmReal; } if (d.rodar) t.push('Documento vencido há anos.'); if (d.inventario) t.push('Em inventário.'); if (d.roubado) t.push('ALERTA: registro de roubo!'); if (d.multas) t.push('Débitos de ' + reais(d.multas) + '.'); if (d.leilao) t.push('Passagem por leilão.'); return t.join(' ') || 'Nada consta. Documento limpo.'; }
/** Negociação: cada defeito que você provou dá argumento para baixar o preço. */
export function propoe(a, v, rng) {
  const arg = a.carro.sabe.filter(d => DEFEITOS[d] && a.tipo !== 'honesto').reduce((t, d) => t + DEFEITOS[d].perda, 0), min = a.minimo * (1 - Math.min(.45, arg * .8)) * T.mix(dono, 'l2', .94, 1) * (T.temFama(dono, 'trouxa') ? 1.05 : 1) * fx(dono, 'compra');
  if (v >= min) { a.pede = Math.min(a.pede, v); a.fechado = true; return { ok: true, texto: rng.pick(M.SIM) }; }
  a.paciencia--; if (a.paciencia <= 0) { a.irritado = true; return { fora: true, texto: rng.pick(M.CHEGA) }; }
  a.pede = red(Math.max(min, a.pede - (a.pede - min) * .45)); return { texto: rng.pick(v < min * .75 ? M.ABSURDO : M.NAO) + ' ' + 'Faço por ' + reais(a.pede) + '.' };
}
/** Quanto falta pagar: o sinal já pago só vale se a compra acontecer. */
export const falta = a => Math.max(0, a.pede - (a.reserva || 0));
export function pagaSinal(g, a) { if (g.dinheiro < a.sinal || a.reserva) return false; g.dinheiro -= a.sinal; a.reserva = a.sinal; return true; }
/** O vendedor some com o sinal. Devolve o valor perdido. */
export function perdeSinal(g, a) { const v = a.reserva || 0; if (v) { a.reserva = 0; g.caiu++; } return v; }
export function compra(g, a) {
  if (g.dinheiro < falta(a) || g.carros.length >= g.vagas) return false; const c = a.carro; g.dinheiro -= falta(a); c.pago = a.pede; g.carros.push(c); g.usado ??= c.id; g.anuncios = g.anuncios.filter(o => o !== a); if (c.doc.roubado) c.policia = 1; registra(g, c); g.metas.compra = true; return true;
}

/* ---------- impostos e contas ---------- */
/** Carro antigo não paga IPVA, só o licenciamento. */
export const ANTIGOS = new Set(['h1', 'gts', 'c4', 'tax', 'per', 'pic', 'c5', 'c1', 'con', 'dra', 't3', 't5', 'm4', 'm8', 'm9', 'm10']);
export const IPVA = .02, LICENCA = 90, TRANSFERENCIA = 250, PATIO = 350, CICLO = 14;
const conta = (g, c, t, v, prazo = 6) => { if (g.imposto && v > 0) g.contas.push({ id: g.prox++, carro: c.id, t, v: red(v, 10), vence: g.dia + prazo, atraso: false }); };
export const registra = (g, c) => conta(g, c, 'Transferência', TRANSFERENCIA);
export const ipvaDe = c => ANTIGOS.has(c.m) ? 0 : red(MODELOS[c.m].preco * (1.06 - c.km / 1.6e6) * IPVA, 10);
export function pagaConta(g, k) { if (g.dinheiro < k.v) return false; g.dinheiro -= k.v; g.contas = g.contas.filter(o => o !== k); return true; }
export const contasDe = (g, c) => g.contas.filter(k => k.carro === c.id);
/** Parou na blitz: com conta vencida, o carro vai para o pátio. */
/** Carro só pra rodar: chance de cair na blitz a cada saída, e quanto custa voltar para a lei. */
export const RODAR = .22, regulariza = c => red(MODELOS[c.m].preco * .32 + 700, 50);
export function blitz(g, c, rng) { if (c.doc.rodar && rng.chance(RODAR)) { c.preso = true; c.patio = g.dia; return 'rodar'; } if (g.imposto && c.doc.alterado && rng.chance(.1)) { c.preso = true; c.patio = g.dia; return 'swap'; } if (!g.imposto || !g.contas.some(k => k.carro === c.id && k.atraso) || !rng.chance(.4)) return false; c.preso = true; c.patio = g.dia; return true; }
/** Guincho, mais uma diária por dia parado (até 10), mais a multa que ficou devendo. */
export const DIARIA = 80, diaria = (g, c) => PATIO + DIARIA * Math.min(10, Math.max(0, g.dia - (c.patio ?? g.dia))) + (c.infracao || 0);
export const resgate = (g, c) => diaria(g, c) + (c.doc.rodar ? regulariza(c) : 0) + (c.doc.alterado ? homologa(c) : 0) + contasDe(g, c).filter(k => k.atraso).reduce((t, k) => t + k.v, 0);
export function resgata(g, c) { const v = resgate(g, c); if (g.dinheiro < v) return false; g.dinheiro -= v; g.contas = g.contas.filter(k => !(k.carro === c.id && k.atraso)); c.preso = false; delete c.doc.rodar; delete c.doc.alterado; delete c.patio; delete c.infracao; return true; }
function impostos(g, n) {
  if (!g.imposto) return; g.contas = g.contas.filter(k => g.carros.some(c => c.id === k.carro));
  for (const k of g.contas) if (!k.atraso && g.dia > k.vence) { k.atraso = true; k.v = red(k.v * 1.2, 10); n.push({ cara: 'policial', quadro: 'alerta', texto: `${k.t} do ${MODELOS[g.carros.find(c => c.id === k.carro).m].nome} venceu: agora são ${reais(k.v)}. Rodando assim, a blitz leva o carro.` }); }
  if (g.dia % CICLO === 0 && g.carros.length) { let t = 0; for (const c of g.carros) { const a = ipvaDe(c); conta(g, c, 'IPVA', a); conta(g, c, 'Licenciamento', LICENCA); t += a + LICENCA; } n.push({ cara: 'mec_prancheta', quadro: 'contrato', texto: `Chegaram os impostos dos carros: ${reais(t)} no total. Pague em Contas, no celular, em até 6 dias.` }); }
}

/* ---------- swap ---------- */
/** Monta o motor, câmbio ou tração. Com imposto, o carro fica com documento irregular até homologar. Relíquia mexida deixa de ser relíquia. */
export function trocaSwap(g, c, tipo, k) { (c.swap ??= {}); if (k) c.swap[tipo] = k; else delete c.swap[tipo]; if (tipo === 'motor' && usoDe(c)) { c.uso.motor = 0; c.defeitos = c.defeitos.filter(d => d !== 'motor' && d !== 'vaza'); } if (tipo === 'cambio') c.defeitos = c.defeitos.filter(d => d !== 'cambio'); if (g.imposto && tipo !== 'cambio') c.doc.alterado = true; if (!Object.keys(c.swap).length) delete c.doc.alterado; const perdeu = !!c.reliquia; delete c.reliquia; return perdeu; }
export const precoSwap = (c, tipo, k) => red((k ? OPCOES[tipo][k].preco : 1200) * T.mix(dono, 'g5', .84, 1) * fx(dono, 'peca'), 50);
export const homologa = c => red(MODELOS[c.m].preco * .03 + 600, 50);

/* ---------- dificuldade ---------- */
/** Com imposto: mais conta, mais golpe e rival melhor, mas os prêmios compensam. Sem imposto: mais tranquilo. */
export const dificuldade = g => { const d = g?.imposto ? { nome: 'Difícil', premio: 1.2, rival: 1.02, golpe: .04, parcela: 1 } : { nome: 'Normal', premio: 1, rival: .97, golpe: -.06, parcela: .8 }; return { ...d, premio: d.premio * fx(g, 'premio'), rival: d.rival * fx(g, 'rival'), golpe: Math.min(.2, d.golpe + fxSoma(g, 'golpe')) }; };

/* ---------- madrugada e polícia ---------- */
export const NOITE_MAX = 3, VIRADA = 2;
/** Quem vira a noite ganha saídas extras e a oficina aberta, e paga com sono de manhã. */
export const virou = g => g.noite.virou === g.dia, limiteNoite = g => NOITE_MAX + (virou(g) ? VIRADA : 0), viraNoite = g => { g.noite.virou = g.dia; g.hora = 3; };
export const CAFE = 15; export function cafe(g) { if (!g.sono || g.cafe === g.dia || g.dinheiro < CAFE) return false; g.dinheiro -= CAFE; g.cafe = g.dia; g.sono--; return true; }
export const corridasHoje = g => g.noite.dia === g.dia ? g.noite.n : 0;
/** Chance de a polícia aparecer. Cresce com a fama (procurado, 0 a 5) e com as corridas da mesma noite; o olheiro corta pela metade. */
export const risco = (g, base, olheiro = false) => Math.min(.85, (base + (g.carros.find(c => c.id === g.usado)?.doc.rodar ? .12 : 0) + g.noite.procurado * .08 + corridasHoje(g) * .08 + (T.temFama(g, 'chumbo') ? .1 : 0)) * T.mix(g, 'r5', .8, 1) * (olheiro ? .5 : 1) * fx(g, 'risco'));
export const multaRacha = (g, c, fugiu = false) => red((500 + MODELOS[c.m].preco * .025 + g.noite.procurado * 250) * (fugiu ? 2 : 1) * T.mix(g, 'r6', .7, 1), 50);
/** Quem para na abordagem só perde o carro se já é conhecido ou se o documento está enrolado. */
export const vaiProPatio = (g, c) => g.noite.procurado > 0 || !!c.doc.rodar || c.doc.multas > 0 || contasDe(g, c).some(k => k.atraso);
export const contaNoite = g => { if (g.noite.dia !== g.dia) { g.noite.dia = g.dia; g.noite.n = 0; } g.noite.n++; g.hora = 3; };
/** Aplica a multa. Sem dinheiro, ela fica no documento do carro ou na conta do pátio. */
export function autua(g, c, { fugiu = false, leva = vaiProPatio(g, c) } = {}) { const v = multaRacha(g, c, fugiu), paga = g.dinheiro >= v; if (paga) g.dinheiro -= v; else if (leva) c.infracao = (c.infracao || 0) + v; else c.doc.multas += v; if (leva) { c.preso = true; c.patio = g.dia; } if (!paga && !c.sabe.includes('doc')) c.sabe.push('doc'); g.noite.procurado = fugiu ? 1 : Math.max(0, g.noite.procurado - 1); return { v, paga, leva }; }
export const despistou = g => { g.noite.procurado = Math.min(5, g.noite.procurado + 1); g.noite.fugas++; g.metas.fuga = true; };
/** Rival de "valendo o documento": carro de valor parecido com o seu. */
export function rivalDocumento(g, rng, c) { const v = valor(c, true), l = POR_PRECO.filter(m => m !== c.m).sort((a, b) => Math.abs(MODELOS[a].preco - v) - Math.abs(MODELOS[b].preco - v)), r = criaCarro(g, rng, rng.pick(l.slice(0, 5))); r.pecas = rng.chance(.5) ? ['p_filtro'] : []; r.sabe.push('doc'); const f = ficha(c, true); return { carro: r, pot: Math.max(f.pot * .92, Math.min(f.pot * 1.06, ficha(r).pot)), ader: f.ader }; }

/* ---------- leilão ---------- */
/** Tempo do martelo, em passos (60 por segundo): na abertura do lote e depois de cada lance. */
export const MARTELO = { abre: 900, lance: 600 };
export function geraLotes(g, rng) {
  return [0, 1, 2].map(i => { const cabe = Object.keys(SUCATAS).filter(k => MODELOS[SUCATAS[k]].preco <= Math.max(45000, g.dinheiro * 4)), suc = rng.chance(.6) ? rng.pick(cabe) : null, ids = POR_PRECO, m = suc ? SUCATAS[suc] : rng.pick(ids.slice(0, Math.min(ids.length, 10 + Math.floor(g.dinheiro / 14000)))); const c = criaCarro(g, rng, m, { defeitos: rng.int(1, 3), sucata: suc, doc: { leilao: true } }); c.sabe.push('doc', ...(suc ? ['lataria'] : []));
    const v = valor(c); return { carro: c, lance: red(v * rng.range(.25, .4) * fx(g, 'leilao')), teto: v * rng.range(.62, 1.02) * fx(g, 'leilao'), passo: red(v * .05), dono: null }; });
}

/* ---------- venda ---------- */
/** Prometer o que o carro não é espanta comprador. */
export const sloganVale = (c, sl) => sl.se === 'motor' ? !c.defeitos.some(d => ['motor', 'cambio', 'vaza'].includes(d)) && (c.uso?.motor || 0) < 40 : sl.se === 'resenha' ? !c.defeitos.length : sl.se === 'casar' ? !c.defeitos.length && !c.doc.rodar && estado(c) >= 85 : sl.se === 'reliquia' ? RELIQUIAS.has(c.m) && !c.doc.rodar && estado(c) >= 75 : true;
/** Carro caro tem menos gente procurando: de 1 (barato) a .45 (meio milhão). */
const giro = m => Math.max(.45, 1 - Math.max(0, Math.log10(MODELOS[m].preco / 30000)) * .45);
/** Junta o efeito da frase com o da foto do anúncio. */
export const comFoto = (sl, f) => Object.fromEntries(['gente', 'mais', 'pechincha', 'curioso'].map(k => [k, (sl[k] ?? 1) * (f?.[k] ?? 1)]));
export function geraPropostas(g, rng) {
  for (const c of g.carros) { if (!c.venda) continue; const sl0 = M.SLOGANS[c.slogan || 0], sl = comFoto(sloganVale(c, sl0) ? sl0 : { gente: .7, mais: .94 }, M.FOTOS_DONO[c.foto || 0]), esconde = c.conta === false, real = valor(esconde ? { ...c, defeitos: c.defeitos.filter(d => !c.sabe.includes(d)) } : c, true) * (.9 + g.rep / 500) * (sl.mais || 1) * (1 + T.mix(g, 'l1', .06, 0) + T.mix(g, 'l6', .05, 0)) * fx(g, 'oferta', c), pede = c.venda, n = rng.chance(Math.min(.95, .75 * (real / pede) ** 3 * (sl.gente || 1) * marca(c).procura * giro(c.m) * (fregues(g, c.m) ? 1.1 : 1) * T.mix(g, 'l3', 1.18, 1) * (T.temFama(g, 'migue') ? .8 : 1) * fx(g, 'procura'))) ? rng.int(1, 2) : rng.chance(.3 * giro(c.m)) ? 1 : 0;
    for (let i = 0; i < n; i++) { const q = rng.next(), tipo = g.tut ? 'normal' : q < .15 * fx(g, 'falso') ? 'falso' : q < .15 + .22 * (sl.pechincha ?? 1) ? 'pechincha' : q > 1 - .18 * (sl.curioso ?? 1) * fx(g, 'curioso') ? 'curioso' : 'normal', v = red(tipo === 'falso' ? pede : tipo === 'pechincha' ? real * rng.range(.55, .72) : Math.min(pede * Math.max(1, fx(g, 'oferta', c)), real * rng.range(.9, 1.1)));
      g.propostas.push({ id: g.prox++, carro: c.id, tipo, valor: v, cara: rng.pick(tipo === 'falso' ? ['golp_fuma', 'golp_dinheiro', 'vend_comum', 'mul_noitec'] : ['comprador', 'comprador_dinheiro', 'vend_comum', 'comprador_anota', 'mul_exec', 'mul_execr', 'mul_estud', 'mul_urb', 'mul_mae', 'mul_festa', 'mul_vooc']), texto: rng.pick(M.COMPRADOR[tipo === 'normal' && c.doc.rodar ? 'rodar' : tipo]) }); { const q = g.propostas.at(-1); q.texto = M.fala(q.texto, q.cara); } } }
  g.propostas = g.propostas.filter(p => g.carros.some(c => c.id === p.carro)).slice(-6);
}
export function vende(g, c, v) { const dev = contasDe(g, c).reduce((t, k) => t + k.v, 0) + (c.preso ? diaria(g, c) : c.infracao || 0); g.contas = g.contas.filter(k => k.carro !== c.id); v -= dev; g.dinheiro += v; g.vendas++; { const k = marcaDe(c.m); g.marcas[k] = (g.marcas[k] || 0) + 1; const q = g.rogue; if (q) { q.seq = q.ult === k ? q.seq + 1 : 1; q.ult = k; q.marcas[k] = 1; q.vendeuSemana = true; } } g.lucro += v - c.pago; g.carros = g.carros.filter(o => o !== c); g.propostas = g.propostas.filter(p => p.carro !== c.id); if (g.usado === c.id) g.usado = g.carros[0]?.id ?? null; if (v > c.pago) g.metas.lucro = true; const pior = c.defeitos.filter(d => !c.sabe.includes(d)).length; const sabidos = c.defeitos.filter(d => c.sabe.includes(d)).length, mentiu = sabidos && c.conta === false; T.fama(g, 'migue', mentiu ? 50 : -50); g.honra = Math.max(0, Math.min(100, g.honra + (mentiu ? -9 : sabidos ? 6 : 2))); g.rep = Math.max(0, Math.min(100, g.rep + (mentiu ? -6 : pior ? -4 : 3))); return dev; }

/* ---------- encomendas ---------- */
/** Este carro atende a encomenda? Precisa andar, estar liberado e sem defeito conhecido. */
export const serve = (g, c, p) => anda(c) && !c.avo && !c.doc.inventario && !c.doc.rodar && !c.defeitos.some(d => c.sabe.includes(d)) && PEDIDOS[p.k].ok(c, { ...ficha(c, true), estado: estado(c) }, p);
/** O lojista paga na hora, bem abaixo do valor. */
export const lojista = (g, c) => red(valor(c) * T.mix(g, 'l5', .76, .68) * fx(g, 'lojista'), 100);
/** O cliente paga acima do valor de hoje. Encomenda não tem Pix falso nem pechincha. */
export const precoPedido = (g, c, p) => red(valor(c, true) * (1 + p.extra * fx(g, 'pedido')) * Math.max(1, fx(g, 'oferta', c)));
export const efeitoTrabalho = g => fx(g, 'trabalho');

/* ---------- tempo ---------- */
/** Passa a noite. Devolve as notícias da manhã. */
export function dorme(g, rng) {
  const n = [], semDormir = virou(g); if (g.noite.dia !== g.dia) T.fama(g, 'chumbo', -34); if (g.noite.dia !== g.dia) g.noite.procurado = Math.max(0, g.noite.procurado - 1); g.dia++; g.hora = 0; g.viradas = semDormir ? g.viradas + 1 : 0; g.sono = semDormir ? 2 : 0;
  if (g.viradas > 1) { g.viradas = 0; g.hora = 1; g.sono = 1; n.push({ cara: 'comprador', quadro: 'p_banco', titulo: 'Apagou!', cor: 11, texto: 'Duas noites sem dormir: você apagou no banco do carro e perdeu a manhã inteira.' }); }
  else if (semDormir) n.push({ cara: 'comprador', quadro: 'alerta', titulo: 'Que sono...', cor: 12, texto: 'Você virou a noite. O olho fecha sozinho, a vistoria rende menos e o trabalho paga menos. Um café ajuda.' });
  for (const c of g.carros) if (c.doc.inventario && --c.doc.inventario <= 0) { delete c.doc.inventario; n.push({ cara: 'mec_prancheta', quadro: 'contrato', texto: `Saiu o inventário do ${MODELOS[c.m].nome}. Agora ele pode ser vendido.` }); }
  for (const c of [...g.carros]) {
    if (c.policia && c.policia++ > 1) { g.carros = g.carros.filter(o => o !== c); if (g.usado === c.id) g.usado = g.carros[0]?.id ?? null; g.caiu++; n.push({ cara: 'policial', texto: `O ${MODELOS[c.m].nome} era roubado. A polícia levou o carro. Consulte a placa antes de comprar!` }); continue; }
    const oculto = c.defeitos.find(d => !c.sabe.includes(d)); if (oculto && rng.chance(.45)) { c.sabe.push(oculto); n.push({ cara: 'mec_dedo', texto: `Surpresa no ${MODELOS[c.m].nome}: ${DEFEITOS[oculto].nome.toLowerCase()}. ${DEFEITOS[oculto].dica}.` }); }
  }
  if (g.dia % 7 === 1 && !g.rogue) { const a = 400 + g.vagas * 100; g.dinheiro -= a; n.push({ cara: 'mec_prancheta', texto: `Dia do aluguel da garagem: ${reais(a)}.` }); }
  if (g.dinheiro < 0 && !g.carros.length && !g.ajuda && !g.rogue) { g.ajuda = true; g.dinheiro += 5000; n.push({ cara: 'vend_senhor', texto: 'Seu avô emprestou R$ 5.000 para recomeçar. Só desta vez!' }); }
  for (const a of g.anuncios) if (a.reserva && a.dias <= 1) { const v = perdeSinal(g, a); n.push({ cara: a.cara, texto: `${a.nome} vendeu o ${MODELOS[a.carro.m].nome} para outro e ficou com o seu sinal de ${reais(v)}.` }); }
  impostos(g, n); { const q = g.tut ? null : andaMercado(g, rng); if (q) n.push(q); } geraAnuncios(g, rng); if (!g.tut) geraPedidos(g, rng); g.propostas = g.propostas.filter(() => rng.chance(.6)); geraPropostas(g, rng);
  if (g.tut) { const c = g.carros.find(o => o.venda); if (c && !g.propostas.some(p => p.carro === c.id && p.valor >= c.pago + 900)) g.propostas = [{ id: g.prox++, carro: c.id, tipo: 'normal', valor: red(Math.max(c.pago + 900, Math.min(c.venda, valor(c, true)))), cara: 'comprador_dinheiro', texto: 'Tá disponível? Gostei, pago isso.' }]; }
  if (g.propostas.length) n.push({ cara: 'comprador_dinheiro', texto: `Você tem ${g.propostas.length} ${g.propostas.length > 1 ? 'propostas' : 'proposta'} de compra no celular.` }); return n;
}
export const METAS = [['compra', 'Comprar o primeiro carro'], ['lucro', 'Vender com lucro'], ['golpe', 'Escapar de um golpe'], ['sucata', 'Restaurar uma sucata do leilão'], ['arrancada', 'Vencer uma arrancada'], ['circuito', 'Vencer no circuito'], ['touge', 'Vencer um duelo na serra'], ['borrachao', 'Vencer um borrachão'], ['drift', 'Vencer uma competição de drift'], ['som', 'Vencer um campeonato de som'], ['racha', 'Vencer um racha da madrugada'], ['fuga', 'Despistar a polícia'], ['cem', 'Juntar R$ 100.000'], ['copa', 'Vencer uma copa'], ['swap', 'Fazer um swap'], ['gp', 'Vencer o Grande Prêmio']];
