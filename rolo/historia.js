// Modo história: cinco capítulos. Cada um tem tarefas (conferidas sozinhas) e um confronto que fecha o capítulo.
// Para mexer no enredo, edite as falas; para mexer no ritmo, edite as tarefas e os valores.
import { ficha, valor, criaCarro, reais, dificuldade } from './regras.js';
import { copasGanhas } from './copas.js';

const V = 'Você', M = 'Mecânico', R = 'Ricardão', f = (quem, cara, texto, x = {}) => ({ quem, cara, texto, ...x });
const mec = (t, x) => f(M, 'mec_dedo', t, x), ric = (t, x) => f(R, 'golp_jaqueta', t, x), eu = (t, x) => f(V, 'comprador', t, x);
const desde = (g, k) => (g[k] || 0) - (g.hist.ini[k] || 0), doVo = g => g.carros.find(c => c.avo);
export const patrimonio = g => g.dinheiro + g.carros.reduce((t, c) => t + valor(c, true), 0);

export const CAPITULOS = [
  { nome: 'Herança', resumo: 'O vô deixou a garagem e uma dívida com o Ricardão. Compre, conserte e venda para pagar.',
    abre: [f('Carta do vô', 'vend_senhor', 'Meu neto, a garagem agora é sua. Ela vem com um cheiro de óleo, um rádio que só pega AM... e uma dívida.', { titulo: 'A carta', quadro: 'contrato' }), ric('Seu avô me devia. Agora quem deve é você. A primeira parcela é para ontem, e atrasou tem juros.', { titulo: 'Visita ruim', cor: 11, quadro: 'golp_jaqueta' }), eu('Tenho R$ 12.000 e uma garagem vazia. Dá para comprar barato, arrumar, vender e pagar esse sujeito.', { titulo: 'O plano', quadro: 'comprador' })],
    tarefas: [['Comprar o primeiro carro', g => g.metas.compra], ['Vender um carro com lucro', g => g.metas.lucro], ['Fazer 2 trabalhos', g => desde(g, 'servicos') >= 2, g => `${Math.min(2, desde(g, 'servicos'))} de 2`]],
    final: { t: 'Pagar o Ricardão', tipo: 'paga', valor: 5000 },
    fecha: [ric('Pagou? Olha só. Achei que ia ter que ficar com a garagem. A próxima parcela é o dobro. A gente se vê.', { titulo: 'Primeira parcela', cor: 22, quadro: 'dinheiro' })] },
  { nome: 'Nome na praça', resumo: 'O Touro do vô está de volta. Falta fazer ele roncar e fazer a cidade confiar em você.',
    abre: [mec('Vem ver o que achei embaixo da lona. O Touro V8 do seu avô! Ele parou de andar com ele no dia em que perdeu uma aposta.', { titulo: 'Debaixo da lona', quadro: 'celeiro' }), mec('Eu viro seu sócio nesse aqui: cobro só a peça. E abri mais uma vaga na garagem.', { titulo: 'Sócios', quadro: 'aperto_mao', cor: 22 })],
    ganha(g, rng) { const c = criaCarro(g, rng, 'c1', { sucata: 'celeiro' }); c.defeitos = ['lataria', 'motor', 'pneu']; c.sabe = ['lataria', 'motor', 'pneu', 'doc']; c.uso = null; c.avo = true; c.cor = null; g.vagas = Math.max(g.vagas + 1, g.carros.length + 2); g.carros.push(c); g.usado ??= c.id; },
    tarefas: [['Consertar o Touro do vô', g => { const c = doVo(g); return c && !c.defeitos.length; }], ['Chegar a 60 de reputação', g => g.rep >= 60, g => `${Math.round(g.rep)}`], ['Vencer uma disputa na pista', g => desde(g, 'provas') >= 1]],
    final: { t: 'Pagar a segunda parcela', tipo: 'paga', valor: 10000 },
    fecha: [ric('O Touro voltou a roncar? Bonito. Pena que carro bonito some... Falta a última parte da dívida, e essa não é em dinheiro.', { titulo: 'Segunda parcela', cor: 22, quadro: 'dinheiro' })] },
  { nome: 'Feira de domingo', resumo: 'Alguém aplica golpes na vizinhança. Junte prova: placas, golpes evitados e nome limpo.',
    abre: [f('Dona Lurdes', 'vend_aflito', 'Paguei o sinal de um carro que nem existia! E não fui só eu, foi metade da rua.', { titulo: 'Tem golpe na praça', cor: 11, quadro: 'alerta' }), mec('Todos os anúncios têm o mesmo jeito de escrever. Tem alguém por trás. Vamos juntar prova.', { titulo: 'A mesma mão', quadro: 'doc_lupa' })],
    tarefas: [['Escapar de 2 golpes', g => desde(g, 'escapou') >= 2, g => `${Math.min(2, desde(g, 'escapou'))} de 2`], ['Consultar 3 placas', g => desde(g, 'placas') >= 3, g => `${Math.min(3, desde(g, 'placas'))} de 3`], ['Vender 2 carros', g => desde(g, 'vendas') >= 2, g => `${Math.min(2, desde(g, 'vendas'))} de 2`]],
    final: { t: 'Desmascarar a quadrilha', tipo: 'investiga' },
    fecha: [f('Delegado', 'policial', 'Bom trabalho. Peguei três. Todos dizem o mesmo nome: um tal de jaqueta de couro.', { titulo: 'Quadrilha caiu', cor: 22, quadro: 'policial' }), ric('Você mexeu no meu bolso, garoto. Vamos resolver isso no asfalto.', { titulo: 'Ele sabe', cor: 11, quadro: 'golp_aponta' })] },
  { nome: 'Asfalto', resumo: 'O Ricardão apostou a garagem na serra. Prepare um carro e aprenda a descer.',
    abre: [ric('Uma descida de serra. Se eu ganhar, a garagem é minha. Se você ganhar, eu conto por que seu avô parou de correr.', { titulo: 'A aposta', cor: 11, quadro: 'golp_jaqueta' }), mec('Ele corre sujo e corre bem. Prepara um carro com motor e treina a derrapagem antes.', { titulo: 'Preparação', quadro: 'mec_chave' })],
    tarefas: [['Ter um carro com potência 6', g => g.carros.some(c => ficha(c).pot >= 6), g => `${Math.max(0, ...g.carros.map(c => ficha(c).pot)).toFixed(1)}`], ['Vencer um duelo na serra', g => g.vitorias.touge >= 1], ['Vencer 2 disputas na pista', g => desde(g, 'provas') >= 2, g => `${Math.min(2, desde(g, 'provas'))} de 2`]],
    final: { t: 'Descer a serra contra o Ricardão', tipo: 'touge' }, perdeu: ric('Vou te dar outra chance porque hoje estou bonzinho. Volta quando souber fazer curva.', { titulo: 'Ainda não', cor: 11, quadro: 'golp_jaqueta' }),
    fecha: [ric('...Tá bom. Seu avô ganhou de mim naquela noite. Eu soltei óleo na pista na revanche. Foi por isso que ele parou.', { titulo: 'A verdade', quadro: 'oleo' }), eu('Então a dívida nunca existiu.', { titulo: 'Agora faz sentido', quadro: 'recibo' })] },
  { nome: 'Rei do Rolo', resumo: 'A última corrida vale o título e a garagem do vô. Chegue lá com dinheiro, taça e respeito.',
    abre: [f('Locutor', 'locutor', 'Atenção, cidade! No Grande Prêmio deste ano, Ricardão aposta o título de Rei do Rolo contra a garagem do vô!', { titulo: 'A última corrida', quadro: 'trofeu' }), mec('A cidade inteira vai assistir. E vai lembrar de como você tratou cada um que comprou carro seu.', { titulo: 'Quem é você?', quadro: 'multidao' })], lembra: true,
    tarefas: [['Somar R$ 100.000 em dinheiro e carros', g => patrimonio(g) >= 1e5, g => reais(Math.min(1e5, patrimonio(g)))], ['Vencer a Copa Regional', g => g.vitorias.circuito >= 2], ['Ganhar uma copa em Copas', g => copasGanhas(g) >= 1], ['Fazer 5 trabalhos', g => desde(g, 'servicos') >= 5, g => `${Math.min(5, desde(g, 'servicos'))} de 5`]],
    final: { t: 'Correr o Grande Prêmio', tipo: 'gp' }, perdeu: f('Locutor', 'locutor', 'Foi por pouco! Ricardão aceita a revanche. A garagem ainda é sua, por enquanto.', { titulo: 'Quase', cor: 11, quadro: 'bandeira' }), fecha: [] },
];
export const FINAIS = {
  honesto: [f('Locutor', 'locutor', 'VITÓRIA! E olha quem veio para a pista: todo mundo que já comprou carro na garagem do vô!', { titulo: 'Campeão!', cor: 13, quadro: 'trofeu' }), f('Dona Lurdes', 'vend_aflito', 'Você contou até o risco do para-choque. Aqui ninguém mais compra carro sem falar com você primeiro.', { titulo: 'Gente de confiança', cor: 22, quadro: 'multidao' }), f('Carta do vô', 'vend_senhor', 'Se você está lendo o fim desta carta, é porque fez do jeito certo. O Rei do Rolo não é quem engana melhor. É em quem confiam.', { titulo: 'Rei do Rolo', cor: 13, quadro: 'coracao' })],
  malandro: [f('Locutor', 'locutor', 'VITÓRIA! O novo Rei do Rolo é... bom, contem as moedas antes de apertar a mão dele!', { titulo: 'Campeão!', cor: 13, quadro: 'trofeu' }), ric('Aprendeu rápido, hein? Vendeu carro bichado sem piscar. Vou te deixar minha jaqueta. Combina com você.', { titulo: 'O herdeiro', cor: 11, quadro: 'golp_jaqueta' }), mec('Ganhou o título, sócio. Só não sei se ganhou a cidade. Ainda dá para mudar isso.', { titulo: 'Rei do Rolo', cor: 13, quadro: 'maleta' })],
};
const marcos = g => ({ servicos: g.servicos, provas: g.provas || 0, escapou: g.escapou, placas: g.placas, vendas: g.vendas });
export function comecaHistoria(g) { g.modo = 'historia'; g.hist = { vistas: {}, fez: {}, cap: 0, ini: marcos(g), dia: g.dia, fim: null }; }
export const capitulo = g => g.hist && !g.hist.fim ? CAPITULOS[g.hist.cap] : null;
export const tarefas = g => (capitulo(g)?.tarefas || []).map(([t, ok, n]) => ({ t, ok: !!ok(g), n: n?.(g) }));
export const pronto = g => tarefas(g).every(q => q.ok);
export const proxima = g => { const c = capitulo(g); return c ? tarefas(g).find(q => !q.ok)?.t || c.final.t : null; };
/** A parcela sobe 5% por semana de atraso no capítulo, até 50%. */
export const parcela = g => { const c = capitulo(g); return Math.round(c.final.valor * dificuldade(g).parcela * (1 + Math.min(.5, Math.floor((g.dia - g.hist.dia) / 7) * .05)) / 50) * 50; };
/** Passa para o próximo capítulo. Devolve as falas de encerramento e de abertura. */
export function avanca(g, rng) {
  const c = capitulo(g), falas = [...c.fecha]; if (g.hist.cap === CAPITULOS.length - 1) { g.hist.fim = g.honra >= 50 ? 'honesto' : 'malandro'; const v = doVo(g); if (v) v.avo = false; return [...falas, ...FINAIS[g.hist.fim]]; }
  g.hist.cap++; g.hist.ini = marcos(g); g.hist.dia = g.dia; const n = CAPITULOS[g.hist.cap]; n.ganha?.(g, rng); return [...falas, ...[...n.abre, ...(n.lembra ? lembrancas(g) : [])].map((q, i) => i ? q : { ...q, cap: `Capítulo ${g.hist.cap + 1}: ${n.nome}` })];
}

/* ---------- cenas no meio dos capítulos ---------- */
const lurdes = (t, x) => f('Dona Lurdes', 'vend_aflito', t, x), juca = (t, x) => f('Juca', 'comprador_anota', t, x), dias = g => g.dia - g.hist.dia;
/** Aparecem de manhã, uma vez cada, quando `se` for verdade. A escolha muda dinheiro, honra e reputação, e volta no capítulo 5. */
export const CENAS = [
  { id: 'juca', cap: 0, se: g => dias(g) >= 1 && g.metas.compra, falas: [juca('Oi. Eu lavava os carros do seu avô. Terminei a escola e quero ser mecânico.', { titulo: 'O Juca', quadro: 'mec_sujo' })],
    escolha: { cara: 'comprador_anota', quem: 'Juca', titulo: 'Precisa de ajudante?', texto: 'Tenho 18 e carteira nova. Trezentos adiantados e o lanche, e eu começo hoje.', saidas: [{ t: 'Contratar por R$ 300', custa: 300, honra: 5, rep: 4, k: 'juca', r: juca('Sério? Vou avisar a rua toda que a garagem do vô abriu de novo!', { titulo: 'Contratado', cor: 22 }) }, { t: 'Agora não dá, Juca', r: juca('Tá bom... Se mudar de ideia, eu moro ali na esquina.', { titulo: 'Fica para depois' }) }] } },
  { id: 'cobra1', cap: 0, se: g => dias(g) >= 8, falas: [ric('Passei só para ver se a garagem ainda está de pé. Bonita porta. Seria uma pena vender ela por quilo.', { titulo: 'Visita do Ricardão', cor: 11, quadro: 'golp_fuma' })] },
  { id: 'foto', cap: 1, se: g => { const c = doVo(g); return c && !c.sucata; }, falas: [mec('Olha o que caiu do porta-luvas do Touro. Uma foto. Seu avô, eu... e o Ricardão. Abraçados.', { titulo: 'A foto', quadro: 'maleta' }), eu('Eles eram amigos?', { titulo: 'Amigos?' }), mec('Eram sócios. Um dia eu conto. Hoje não.', { titulo: 'Hoje não' })] },
  { id: 'colecionador', cap: 1, se: g => { const c = doVo(g); return c && !c.defeitos.length; }, falas: [],
    escolha: { cara: 'golp_dinheiro', quem: 'Colecionador', titulo: 'Oferta pelo Touro', texto: 'Dou R$ 8.000 agora só pela placa original e pela plaqueta do motor. Ninguém vai notar.', saidas: [{ t: 'Não. É do meu avô', honra: 8, rep: 3, k: 'touro', r: mec('Ele teria feito igualzinho. Deixa eu te pagar um café.', { titulo: 'Fica inteiro', cor: 22 }) }, { t: 'Vender a plaqueta', dinheiro: 8000, honra: -14, k: 'vendeu', ruim: true, r: mec('...Eu vi. Não vou falar nada. Mas eu vi.', { titulo: '+ R$ 8.000', cor: 11 }) }] } },
  { id: 'cala', cap: 2, se: g => desde(g, 'escapou') >= 1, falas: [f('Número oculto', 'golp_fuma', 'Você anda fazendo muita pergunta. Tem gente que paga bem por silêncio.', { titulo: 'Mensagem anônima', cor: 11, quadro: 'cel_chat' })],
    escolha: { cara: 'golp_fuma', quem: 'Número oculto', titulo: 'Preço do silêncio', texto: 'Três mil no Pix. É só parar de denunciar anúncio. Combinado?', saidas: [{ t: 'Mandar o print ao delegado', honra: 10, rep: 5, k: 'print', r: f('Delegado', 'policial', 'Esse número é a peça que faltava. Fica esperto na rua, eles já sabem quem é você.', { titulo: 'Prova na mão', cor: 22 }) }, { t: 'Aceitar os R$ 3.000', dinheiro: 3000, honra: -18, k: 'calou', ruim: true, r: eu('O dinheiro caiu. A Dona Lurdes me deu bom dia hoje. Não consegui responder.', { titulo: '+ R$ 3.000', cor: 11 }) }] } },
  { id: 'verdade', cap: 3, se: g => g.vitorias.touge >= 1, falas: [mec('Chegou a hora daquela história. A garagem era dos dois. Seu avô, na honestidade. O Ricardão, no golpe.', { titulo: 'Os dois sócios', quadro: 'aperto_mao' }), mec('Quando o vô descobriu, mandou ele embora. A corrida na serra decidiu quem ficava com a garagem.', { titulo: 'Os dois sócios', quadro: 'bandeira' })] },
  { id: 'oleo', cap: 3, se: g => g.hist.vistas.verdade && desde(g, 'provas') >= 1, falas: [],
    escolha: { cara: 'golp_aponta', quem: 'Ajudante do Ricardão', titulo: 'Um jeito fácil', texto: 'Ele me deve salário. Por mil e quinhentos, afrouxo a roda dele antes da descida. Que tal?', saidas: [{ t: 'Não. Quero ganhar limpo', honra: 10, k: 'limpo', r: f('Ajudante', 'golp_aponta', 'Hum. Seu avô respondeu a mesma coisa, sabia?', { titulo: 'Limpo', cor: 22 }) }, { t: 'Pagar R$ 1.500', custa: 1500, honra: -20, k: 'sujo', ruim: true, r: eu('Paguei. Se eu ganhar assim, o que foi que eu ganhei?', { titulo: 'Sujou a mão', cor: 11 }) }] } },
  { id: 'lurdes', cap: 4, se: g => dias(g) >= 1, falas: [],
    escolha: { cara: 'vend_aflito', quem: 'Dona Lurdes', titulo: 'Um favor', texto: 'Meu neto passou na faculdade, longe daqui. Faltam dois mil para o carrinho dele. Eu pago aos poucos...', saidas: [{ t: 'Emprestar R$ 2.000', custa: 2000, honra: 10, rep: 6, k: 'neto', r: lurdes('Você é igualzinho ao seu avô. Vou estar na primeira fila domingo!', { titulo: 'Igual ao vô', cor: 22 }) }, { t: 'Infelizmente não posso', r: lurdes('Eu entendo, meu filho. Dinheiro está difícil para todo mundo.', { titulo: 'Entendo' }) }] } },
  { id: 'vespera', cap: 4, se: g => tarefas(g).filter(q => !q.ok).length <= 1, falas: [ric('Sabe por que eu quero tanto essa garagem? Foi o único lugar em que alguém confiou em mim.', { titulo: 'Véspera', quadro: 'golp_jaqueta' }), eu('Então era só não ter estragado.', { titulo: 'Véspera' }), ric('...Te vejo na largada.', { titulo: 'Véspera', quadro: 'golp_jaqueta' })] },
];
/** Próxima cena que pode acontecer agora. Marca como vista. */
export function cena(g) { if (!capitulo(g)) return null; g.hist.vistas ??= {}; g.hist.fez ??= {}; const c = CENAS.find(q => q.cap === g.hist.cap && !g.hist.vistas[q.id] && q.se(g)); if (!c) return null; g.hist.vistas[c.id] = 1; return c; }
const lim = v => Math.max(0, Math.min(100, v));
export function decide(g, c, i) { const o = c.escolha.saidas[i]; g.dinheiro += (o.dinheiro || 0) - (o.custa || 0); g.honra = lim(g.honra + (o.honra || 0)); g.rep = lim(g.rep + (o.rep || 0)); if (o.k) g.hist.fez[o.k] = 1; return { quadro: o.ruim ? 'alerta' : 'coracao', ...o.r }; }
/** O que você fez antes volta na abertura do último capítulo. */
function lembrancas(g) { const z = g.hist.fez || {}, l = []; if (z.juca) l.push(juca('Lavei o carro três vezes. Hoje eu fico no box com você!', { titulo: 'O Juca', quadro: 'mec_sujo' })); if (z.vendeu || z.calou || z.sujo) l.push(ric(z.sujo ? 'Achou que eu não ia saber da roda? Você joga igual a mim, garoto.' : z.calou ? 'Os três mil fui eu que mandei. Você aceitou rápido.' : 'Comprei uma plaqueta de motor esses dias. Reconhece?', { titulo: 'Ele sabe de tudo', cor: 11, quadro: 'golp_jaqueta' })); else if (z.touro || z.print || z.limpo) l.push(f('Delegado', 'policial', 'A cidade sabe quem não se vendeu. Corre tranquilo, que da arquibancada cuido eu.', { titulo: 'Quem não se vendeu', cor: 22, quadro: 'policial' })); return l; }
