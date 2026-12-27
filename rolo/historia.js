// Modo história: cinco capítulos. Cada um tem tarefas (conferidas sozinhas) e um confronto que fecha o capítulo.
// Para mexer no enredo, edite as falas; para mexer no ritmo, edite as tarefas e os valores.
import { ficha, valor, criaCarro, reais } from './regras.js';

const V = 'Você', M = 'Mecânico', R = 'Ricardão', f = (quem, cara, texto, x = {}) => ({ quem, cara, texto, ...x });
const mec = (t, x) => f(M, 'mec_dedo', t, x), ric = (t, x) => f(R, 'golp_jaqueta', t, x), eu = (t, x) => f(V, 'comprador', t, x);
const desde = (g, k) => (g[k] || 0) - (g.hist.ini[k] || 0), doVo = g => g.carros.find(c => c.avo);
export const patrimonio = g => g.dinheiro + g.carros.reduce((t, c) => t + valor(c, true), 0);

export const CAPITULOS = [
  { nome: 'Herança',
    abre: [f('Carta do vô', 'vend_senhor', 'Meu neto, a garagem agora é sua. Ela vem com um cheiro de óleo, um rádio que só pega AM... e uma dívida.', { titulo: 'A carta', quadro: 'contrato' }), ric('Seu avô me devia. Agora quem deve é você. Cinco mil para começar, e não demora que tem juros.', { titulo: 'Visita ruim', cor: 11, quadro: 'golp_jaqueta' }), eu('Tenho R$ 12.000 e uma garagem vazia. Dá para comprar barato, arrumar, vender e pagar esse sujeito.', { titulo: 'O plano', quadro: 'comprador' })],
    tarefas: [['Comprar o primeiro carro', g => g.metas.compra], ['Vender um carro com lucro', g => g.metas.lucro], ['Fazer 2 trabalhos', g => desde(g, 'servicos') >= 2, g => `${Math.min(2, desde(g, 'servicos'))} de 2`]],
    final: { t: 'Pagar o Ricardão', tipo: 'paga', valor: 5000 },
    fecha: [ric('Pagou? Olha só. Achei que ia ter que ficar com a garagem. Faltam dez mil. A gente se vê.', { titulo: 'Primeira parcela', cor: 22, quadro: 'dinheiro' })] },
  { nome: 'Nome na praça',
    abre: [mec('Vem ver o que achei embaixo da lona. O Touro V8 do seu avô! Ele parou de andar com ele no dia em que perdeu uma aposta.', { titulo: 'Debaixo da lona', quadro: 'celeiro' }), mec('Eu viro seu sócio nesse aqui: cobro só a peça. E abri mais uma vaga na garagem.', { titulo: 'Sócios', quadro: 'aperto_mao', cor: 22 })],
    ganha(g, rng) { const c = criaCarro(g, rng, 'c1', { sucata: 'celeiro' }); c.defeitos = ['lataria', 'motor', 'pneu']; c.sabe = ['lataria', 'motor', 'pneu', 'doc']; c.uso = null; c.avo = true; c.cor = null; g.vagas = Math.max(g.vagas + 1, g.carros.length + 2); g.carros.push(c); g.usado ??= c.id; },
    tarefas: [['Consertar o Touro do vô', g => { const c = doVo(g); return c && !c.defeitos.length; }], ['Chegar a 60 de reputação', g => g.rep >= 60, g => `${Math.round(g.rep)}`], ['Vencer uma disputa na pista', g => desde(g, 'provas') >= 1]],
    final: { t: 'Pagar a segunda parcela', tipo: 'paga', valor: 10000 },
    fecha: [ric('O Touro voltou a roncar? Bonito. Pena que carro bonito some... Falta a última parte da dívida, e essa não é em dinheiro.', { titulo: 'Segunda parcela', cor: 22, quadro: 'dinheiro' })] },
  { nome: 'Feira de domingo',
    abre: [f('Dona Lurdes', 'vend_aflito', 'Paguei o sinal de um carro que nem existia! E não fui só eu, foi metade da rua.', { titulo: 'Tem golpe na praça', cor: 11, quadro: 'alerta' }), mec('Todos os anúncios têm o mesmo jeito de escrever. Tem alguém por trás. Vamos juntar prova.', { titulo: 'A mesma mão', quadro: 'doc_lupa' })],
    tarefas: [['Escapar de 2 golpes', g => desde(g, 'escapou') >= 2, g => `${Math.min(2, desde(g, 'escapou'))} de 2`], ['Consultar 3 placas', g => desde(g, 'placas') >= 3, g => `${Math.min(3, desde(g, 'placas'))} de 3`], ['Vender 2 carros', g => desde(g, 'vendas') >= 2, g => `${Math.min(2, desde(g, 'vendas'))} de 2`]],
    final: { t: 'Desmascarar a quadrilha', tipo: 'investiga' },
    fecha: [f('Delegado', 'policial', 'Bom trabalho. Peguei três. Todos dizem o mesmo nome: um tal de jaqueta de couro.', { titulo: 'Quadrilha caiu', cor: 22, quadro: 'policial' }), ric('Você mexeu no meu bolso, garoto. Vamos resolver isso no asfalto.', { titulo: 'Ele sabe', cor: 11, quadro: 'golp_aponta' })] },
  { nome: 'Asfalto',
    abre: [ric('Uma descida de serra. Se eu ganhar, a garagem é minha. Se você ganhar, eu conto por que seu avô parou de correr.', { titulo: 'A aposta', cor: 11, quadro: 'golp_jaqueta' }), mec('Ele corre sujo e corre bem. Prepara um carro com motor e treina a derrapagem antes.', { titulo: 'Preparação', quadro: 'mec_chave' })],
    tarefas: [['Ter um carro com potência 6', g => g.carros.some(c => ficha(c).pot >= 6), g => `${Math.max(0, ...g.carros.map(c => ficha(c).pot)).toFixed(1)}`], ['Vencer um duelo na serra', g => g.vitorias.touge >= 1], ['Vencer 2 disputas na pista', g => desde(g, 'provas') >= 2, g => `${Math.min(2, desde(g, 'provas'))} de 2`]],
    final: { t: 'Descer a serra contra o Ricardão', tipo: 'touge' }, perdeu: ric('Vou te dar outra chance porque hoje estou bonzinho. Volta quando souber fazer curva.', { titulo: 'Ainda não', cor: 11, quadro: 'golp_jaqueta' }),
    fecha: [ric('...Tá bom. Seu avô ganhou de mim naquela noite. Eu soltei óleo na pista na revanche. Foi por isso que ele parou.', { titulo: 'A verdade', quadro: 'oleo' }), eu('Então a dívida nunca existiu.', { titulo: 'Agora faz sentido', quadro: 'recibo' })] },
  { nome: 'Rei do Rolo',
    abre: [f('Locutor', 'locutor', 'Atenção, cidade! No Grande Prêmio deste ano, Ricardão aposta o título de Rei do Rolo contra a garagem do vô!', { titulo: 'A última corrida', quadro: 'trofeu' }), mec('A cidade inteira vai assistir. E vai lembrar de como você tratou cada um que comprou carro seu.', { titulo: 'Quem é você?', quadro: 'multidao' })],
    tarefas: [['Somar R$ 100.000 em dinheiro e carros', g => patrimonio(g) >= 1e5, g => reais(Math.min(1e5, patrimonio(g)))], ['Vencer a Copa Regional', g => g.vitorias.circuito >= 2], ['Fazer 5 trabalhos', g => desde(g, 'servicos') >= 5, g => `${Math.min(5, desde(g, 'servicos'))} de 5`]],
    final: { t: 'Correr o Grande Prêmio', tipo: 'gp' }, perdeu: f('Locutor', 'locutor', 'Foi por pouco! Ricardão aceita a revanche. A garagem ainda é sua, por enquanto.', { titulo: 'Quase', cor: 11, quadro: 'bandeira' }), fecha: [] },
];
export const FINAIS = {
  honesto: [f('Locutor', 'locutor', 'VITÓRIA! E olha quem veio para a pista: todo mundo que já comprou carro na garagem do vô!', { titulo: 'Campeão!', cor: 13, quadro: 'trofeu' }), f('Dona Lurdes', 'vend_aflito', 'Você contou até o risco do para-choque. Aqui ninguém mais compra carro sem falar com você primeiro.', { titulo: 'Gente de confiança', cor: 22, quadro: 'multidao' }), f('Carta do vô', 'vend_senhor', 'Se você está lendo o fim desta carta, é porque fez do jeito certo. O Rei do Rolo não é quem engana melhor. É em quem confiam.', { titulo: 'Rei do Rolo', cor: 13, quadro: 'coracao' })],
  malandro: [f('Locutor', 'locutor', 'VITÓRIA! O novo Rei do Rolo é... bom, contem as moedas antes de apertar a mão dele!', { titulo: 'Campeão!', cor: 13, quadro: 'trofeu' }), ric('Aprendeu rápido, hein? Vendeu carro bichado sem piscar. Vou te deixar minha jaqueta. Combina com você.', { titulo: 'O herdeiro', cor: 11, quadro: 'golp_jaqueta' }), mec('Ganhou o título, sócio. Só não sei se ganhou a cidade. Ainda dá para mudar isso.', { titulo: 'Rei do Rolo', cor: 13, quadro: 'maleta' })],
};
const marcos = g => ({ servicos: g.servicos, provas: g.provas || 0, escapou: g.escapou, placas: g.placas, vendas: g.vendas });
export function comecaHistoria(g) { g.modo = 'historia'; g.hist = { cap: 0, ini: marcos(g), dia: g.dia, fim: null }; }
export const capitulo = g => g.hist && !g.hist.fim ? CAPITULOS[g.hist.cap] : null;
export const tarefas = g => (capitulo(g)?.tarefas || []).map(([t, ok, n]) => ({ t, ok: !!ok(g), n: n?.(g) }));
export const pronto = g => tarefas(g).every(q => q.ok);
export const proxima = g => { const c = capitulo(g); return c ? tarefas(g).find(q => !q.ok)?.t || c.final.t : null; };
/** A parcela sobe 5% por semana de atraso no capítulo, até 50%. */
export const parcela = g => { const c = capitulo(g); return Math.round(c.final.valor * (1 + Math.min(.5, Math.floor((g.dia - g.hist.dia) / 7) * .05)) / 50) * 50; };
/** Passa para o próximo capítulo. Devolve as falas de encerramento e de abertura. */
export function avanca(g, rng) {
  const c = capitulo(g), falas = [...c.fecha]; if (g.hist.cap === CAPITULOS.length - 1) { g.hist.fim = g.honra >= 50 ? 'honesto' : 'malandro'; const v = doVo(g); if (v) v.avo = false; return [...falas, ...FINAIS[g.hist.fim]]; }
  g.hist.cap++; g.hist.ini = marcos(g); g.hist.dia = g.dia; const n = CAPITULOS[g.hist.cap]; n.ganha?.(g, rng); return [...falas, ...n.abre.map((q, i) => i ? q : { ...q, cap: `Capítulo ${g.hist.cap + 1}: ${n.nome}` })];
}
