// Tudo o que muda as contas por um tempo: cartas, personagens, semanas e zicas do modo Nome Sujo, e efeitos de eventos. Só dados.
// fx: multiplicadores fixos. din(g, chave, carro): multiplicador que depende da situação. `golpe` soma em vez de multiplicar.
// Chaves: conserto, peca, procura, oferta, lojista, compra, premio, trabalho, pot, ader, gasta, risco, leilao, xp, anuncio, cobranca, pedido, falso, curioso, rival, golpe.
import { MODELOS } from './regras.js';
const oferta = f => (g, k, c) => k === 'oferta' && c ? f(g, c) : 1;
/** r: 1 comum, 2 rara, 3 lendária. pega(g): efeito na hora em que a carta entra. pac: pacote que libera. */
export const CARTAS = {
  zap: { t: 'Zap da Família', r: 1, d: 'Tia compartilhou: 25% mais compradores.', fx: { procura: 1.25 } },
  lavou: { t: 'Lavou, Tá Novo', r: 1, d: 'Ofertas 5% maiores.', fx: { oferta: 1.05 } },
  primo: { t: 'Primo Mecânico', r: 1, d: 'Conserto 25% mais barato.', fx: { conserto: .75 } },
  desmanche: { t: 'Sócio do Desmanche', r: 1, d: 'Peças e swaps 30% mais baratos.', fx: { peca: .7 } },
  cochicho: { t: 'Cochicho do Leiloeiro', r: 1, d: 'Lances do leilão começam 20% mais baixos.', fx: { leilao: .8 } },
  chumbo: { t: 'Pé de Chumbo', r: 1, d: 'Seus carros têm 6% mais potência.', fx: { pot: 1.06 } },
  chiclete: { t: 'Pneu Chiclete', r: 1, d: '6% mais aderência, e tudo gasta 20% menos.', fx: { ader: 1.06, gasta: .8 } },
  clt: { t: 'Carteira Assinada', r: 1, d: 'Trabalhos pagam 40% a mais.', fx: { trabalho: 1.4 } },
  torcida: { t: 'Torcida Organizada', r: 1, d: 'Prêmios de corrida 30% maiores.', fx: { premio: 1.3 } },
  calca: { t: 'Achei na Calça', r: 1, d: 'Ganha agora metade da próxima cobrança.', pega: (g, v) => { g.dinheiro += Math.round(v * .5 / 50) * 50; } },
  fila: { t: 'Primeiro da Fila', r: 1, d: 'Anúncios novos saem 5% mais baratos.', fx: { anuncio: .95 } },
  curiosos: { t: 'Dispenso Curiosos', r: 1, d: 'Nenhum curioso, e 10% mais compradores.', fx: { curioso: 0, procura: 1.1 } },
  supletivo: { t: 'Supletivo da Rua', r: 1, d: 'Experiência 60% maior.', fx: { xp: 1.6 } },
  lojista: { t: 'Cunhado Lojista', r: 1, d: 'O lojista paga 15% a mais.', fx: { lojista: 1.15 } },
  galo: { t: 'Acordou com o Galo', r: 2, d: 'A primeira saída de cada dia não gasta tempo.', galo: true },
  puxadinho: { t: 'Puxadinho', r: 2, d: 'Mais uma vaga, e 10% mais compradores.', fx: { procura: 1.1 }, pega: g => { g.vagas++; } },
  lata: { t: 'Amor de Lata', r: 2, d: 'Carro de tabela até R$ 25 mil: oferta 14% maior.', din: oferta((g, c) => MODELOS[c.m].preco <= 25000 ? 1.14 : 1) },
  boy: { t: 'Boy de Prédio', r: 2, d: 'Carro de tabela acima de R$ 60 mil: oferta 12% maior.', din: oferta((g, c) => MODELOS[c.m].preco > 60000 ? 1.12 : 1) },
  recicla: { t: 'Reciclagem', r: 2, d: 'Carro de leilão: oferta 22% maior.', din: oferta((g, c) => c.doc.leilao ? 1.22 : 1) },
  fiel: { t: 'Fiel à Marca', r: 2, d: 'Cada venda seguida da mesma marca: oferta +5%, até 30%. Trocou de marca, zera.', din: oferta(g => 1 + Math.min(6, g.rogue?.seq || 0) * .05), conta: g => `+${Math.min(6, g.rogue.seq) * 5}%` },
  salada: { t: 'Salada Mista', r: 2, d: 'Cada marca diferente vendida: oferta +2,5%.', din: oferta(g => 1 + Object.keys(g.rogue?.marcas || {}).length * .025), conta: g => `+${Object.keys(g.rogue.marcas).length * 2.5}%`.replace('.', ',') },
  unico: { t: 'Um de Cada Vez', r: 2, d: 'Com um carro só na garagem: oferta 16% maior.', din: oferta(g => g.carros.length === 1 ? 1.16 : 1) },
  feirao: { t: 'Feirão do Rolo', r: 2, d: 'Com 3 carros ou mais à venda: 40% mais compradores.', din: (g, k) => k === 'procura' && g.carros.filter(c => c.venda).length > 2 ? 1.4 : 1 },
  km: { t: 'Só Ia à Missa', r: 2, d: 'Carro com até 80 mil km: oferta 12% maior.', din: oferta((g, c) => c.km <= 80000 ? 1.12 : 1) },
  estado: { t: 'Vendo no Estado', r: 2, d: 'Carro com defeito conhecido: oferta 18% maior.', din: oferta((g, c) => c.defeitos.some(d => c.sabe.includes(d)) ? 1.18 : 1) },
  desespero: { t: 'Desespero Vende', r: 2, d: 'Na manhã do dia da cobrança: ofertas 15% maiores.', din: oferta(g => g.rogue && g.dia === g.rogue.vence ? 1.15 : 1) },
  poupanca: { t: 'Cofrinho', r: 2, d: 'Depois de pagar, rende 10% do que sobrou, até R$ 4.000.', cofre: true },
  coruja: { t: 'Coruja', r: 2, d: 'Risco de polícia 40% menor, e prêmios 10% maiores.', fx: { risco: .6, premio: 1.1 } },
  vip: { t: 'Cliente VIP', r: 2, d: 'As encomendas pagam o dobro do extra.', fx: { pedido: 2 }, pac: 1 },
  embalo: { t: 'No Embalo', r: 2, d: 'Cada corrida vencida nesta partida: prêmio +4% e potência +0,5%, até 10 vitórias.', din: (g, k) => { const n = Math.min(10, (g.provas || 0)); return k === 'premio' ? 1 + n * .04 : k === 'pot' ? 1 + n * .005 : 1; }, conta: g => `${Math.min(10, g.provas)} de 10`, pac: 1 },
  relampago: { t: 'Venda Relâmpago', r: 2, d: 'A primeira venda de cada semana sai 18% maior.', din: oferta(g => g.rogue && !g.rogue.vendeuSemana ? 1.18 : 1), pac: 1 },
  pix: { t: 'Só Dinheiro Vivo', r: 2, d: 'Ninguém tenta Pix falso, e ofertas 4% maiores.', fx: { falso: 0, oferta: 1.04 }, pac: 1 },
  amigo: { t: 'Amigo do Cobrador', r: 3, d: 'Cobranças 12% menores.', fx: { cobranca: .88 } },
  limpo: { t: 'Nome Limpo', r: 3, d: 'Perdoa uma cobrança que você não puder pagar. Depois some.', vida: true },
  midas: { t: 'Mão de Midas', r: 3, d: 'Ofertas 12% maiores.', fx: { oferta: 1.12 } },
  genio: { t: 'Gênio do Rolo', r: 3, d: 'Compra 6% mais barato e vende 6% mais caro.', fx: { compra: .94, oferta: 1.06 }, pac: 2 },
  nave: { t: 'Nave Espacial', r: 3, d: '12% mais potência e aderência, e prêmios 25% maiores.', fx: { pot: 1.12, ader: 1.12, premio: 1.25 }, pac: 2 },
  fenix: { t: 'Fênix da Funilaria', r: 3, d: 'Conserto e peças pela metade do preço.', fx: { conserto: .5, peca: .5 }, pac: 2 },
};
/** Vêm junto de um pacto: carta lendária hoje, dor de cabeça até o fim. */
export const ZICAS = {
  gordo: { t: 'Olho Gordo', d: '15% menos compradores.', fx: { procura: .85 } },
  zicado: { t: 'Carro Zicado', d: 'Tudo gasta 40% mais rápido.', fx: { gasta: 1.4 } },
  caloteiro: { t: 'Fama de Caloteiro', d: 'Cobranças 10% maiores.', fx: { cobranca: 1.1 } },
  furada: { t: 'Mão Furada', d: 'Conserto 25% mais caro.', fx: { conserto: 1.25 } },
  nuvem: { t: 'Nuvem Preta', d: 'Mais polícia, e prêmios 15% menores.', fx: { risco: 1.4, premio: .85 } },
  ima: { t: 'Ímã de Golpista', d: 'Bem mais anúncio de golpe.', fx: { golpe: .12 } },
};
/** Escolhidas depois de cada cobrança. b: o lado bom. r: o lado ruim. */
export const SEMANAS = {
  feirao: { t: 'Semana do feirão', b: '35% mais compradores', r: 'Cobrança 8% maior', fx: { procura: 1.35, cobranca: 1.08 } },
  blitz: { t: 'Operação na avenida', b: 'Prêmios 35% maiores', r: 'Bem mais polícia de madrugada', fx: { premio: 1.35, risco: 1.6 } },
  chuva: { t: 'Semana de chuva', b: 'Trabalhos pagam 45% a mais', r: '8% menos aderência', fx: { trabalho: 1.45, ader: .92 } },
  crise: { t: 'Crise no país', b: 'Anúncios 14% mais baratos', r: 'Ofertas 6% menores', fx: { anuncio: .86, oferta: .94 } },
  gasolina: { t: 'Gasolina subiu', b: 'Ofertas 6% maiores', r: 'Trabalhos pagam 25% menos', fx: { oferta: 1.06, trabalho: .75 } },
  golpistas: { t: 'Onda de golpes', b: 'Anúncios 10% mais baratos', r: 'Bem mais golpe no celular', fx: { anuncio: .9, golpe: .15 } },
  dolar: { t: 'Dólar nas alturas', b: '30% mais compradores', r: 'Conserto e peças 25% mais caros', fx: { procura: 1.3, conserto: 1.25, peca: 1.25 } },
  feriado: { t: 'Feriadão', b: 'Cobrança 8% menor', r: '15% menos compradores', fx: { cobranca: .92, procura: .85 } },
  festival: { t: 'Festival de velocidade', b: 'Prêmios 60% maiores', r: 'Rivais 4% mais fortes', fx: { premio: 1.6, rival: 1.04 } },
  receita: { t: 'Leilão da Receita', b: 'Lances 25% mais baixos', r: 'Anúncios 6% mais caros', fx: { leilao: .75, anuncio: 1.06 } },
};
/** Quem você é na partida. moral: preço para liberar. */
export const PERFIS = {
  ze: { t: 'Zé Ninguém', cara: 'comprador', moral: 0, d: 'Começa com R$ 12.000 e mais nada. Aprende 15% mais rápido.', dinheiro: 12000, fx: { xp: 1.15 } },
  graxa: { t: 'Tião da Graxa', cara: 'mec_chave', moral: 6, d: 'Conserto 35% mais barato. Começa com R$ 9.500, e vende 2% mais barato.', dinheiro: 9500, fx: { conserto: .65, oferta: .98 } },
  bia: { t: 'Bia Bração', cara: 'mul_urb', moral: 10, d: 'começa com um Escorpião XR e R$ 1.000. Prêmios 25% maiores, cobranças 25% também.', dinheiro: 1000, carro: 'e8', fx: { premio: 1.25, cobranca: 1.25 } },
  kleber: { t: 'Kleber da Lábia', cara: 'golp_jaqueta', moral: 14, d: 'Compra 5% mais barato, vende 4% mais caro. Cobranças 8% maiores.', dinheiro: 11000, fx: { compra: .95, oferta: 1.04, cobranca: 1.08 } },
  sucata: { t: 'Seu Ferrugem', cara: 'vend_senhor', moral: 18, d: 'Lances 25% mais baixos, conserto 15% mais barato. Anúncios 5% mais caros.', dinheiro: 11000, fx: { leilao: .75, conserto: .85, anuncio: 1.05 } },
  rica: { t: 'Herdeira Falida', cara: 'mul_execr', moral: 26, d: 'Começa com R$ 30.000 e 4 vagas. Cobranças 80% maiores.', dinheiro: 30000, vagas: 4, fx: { cobranca: 1.8 } },
};
/** Nível de zica: cada vitória libera o próximo, e eles se somam. */
export const NIVEIS_ZICA = [
  { t: 'Cobranças 8% maiores', fx: { cobranca: 1.08 } }, { t: '7% menos compradores', fx: { procura: .93 } }, { t: 'Mais golpe no celular', fx: { golpe: .06 } }, { t: 'Conserto 15% mais caro', fx: { conserto: 1.15 } },
  { t: 'Cobranças mais 10% maiores', fx: { cobranca: 1.1 } }, { t: 'Trabalhos pagam 20% menos', fx: { trabalho: .8 } }, { t: 'Mais polícia e mais desgaste', fx: { risco: 1.3, gasta: 1.2 } }, { t: 'Ofertas 4% menores', fx: { oferta: .96 } },
];
export const PACOTES = [null, { t: 'Pacote Embalado', n: 4, moral: 8 }, { t: 'Pacote Lendário', n: 3, moral: 16 }];
const fontes = r => [...r.cartas.map(k => CARTAS[k]), ...r.zicas.map(k => ZICAS[k]), PERFIS[r.perfil], SEMANAS[r.semana], ...NIVEIS_ZICA.slice(0, r.zica)].filter(Boolean);
/** Multiplicador total de uma chave para este jogo. Sem efeito nenhum, devolve 1. */
export function fx(g, k, c) { let v = 1; if (!g) return v; for (const e of g.efeitos || []) if (e.k === k && g.dia <= e.ate) v *= e.v; if (g.rogue) for (const f of fontes(g.rogue)) v *= (f.fx?.[k] ?? 1) * (f.din ? f.din(g, k, c) : 1); return v; }
/** O mesmo para chaves que somam (golpe). */
export function fxSoma(g, k) { let v = 0; if (!g) return v; for (const e of g.efeitos || []) if (e.k === k && g.dia <= e.ate) v += e.v; if (g.rogue) for (const f of fontes(g.rogue)) v += f.fx?.[k] || 0; return v; }
export const temCarta = (g, marca) => !!g?.rogue?.cartas.some(k => CARTAS[k][marca]);
