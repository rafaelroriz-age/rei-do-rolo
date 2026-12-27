// Habilidades (o que você aprende fazendo) e famas ruins (o que o povo fala de você). Só dados e contas, sem desenho.
// Cada árvore: seis nós. de: precisa de um destes antes. Os efeitos são aplicados em regras.js e jogo.js, pelo código do nó.
export const ARVORES = {
  graxa: { nome: 'Graxa', cor: [15, 16, 9, 7], ganha: 'Conserte, instale peças, vistorie e trabalhe de mecânico.', nos: {
    g1: { t: 'Chave de Boca', d: 'Todo conserto sai 8% mais barato.' },
    g2: { t: 'Olho de Mecânico', d: 'Sozinho, você acha bem mais defeitos na vistoria.', de: ['g1'] },
    g3: { t: 'Gambiarra Certificada', d: 'Conserto mais 10% barato. Não pergunte como.', de: ['g1'] },
    g4: { t: 'Ouvido de Cachorro', d: 'Um toque a mais em toda vistoria.', de: ['g2'] },
    g5: { t: 'Peguei no Desmanche', d: 'Peças da oficina 15% mais baratas.', de: ['g3'] },
    g6: { t: 'Doutor da Graxa', d: 'Seus carros têm 4% mais potência, e motor e suspensão gastam 25% menos.', de: ['g4', 'g5'] } } },
  volante: { nome: 'Volante', cor: [24, 25, 2, 7], ganha: 'Vença corridas e faça trabalhos dirigindo.', nos: {
    v1: { t: 'Carteira Quente', d: 'Pneu e freio gastam 20% menos.' },
    v2: { t: 'Pé de Botina', d: 'Você tira 4% mais potência do carro.', de: ['v1'] },
    v3: { t: 'Mão de Fada', d: 'Você tira 5% mais aderência do carro.', de: ['v1'] },
    v4: { t: 'Queridinho da Torcida', d: 'Prêmio das provas da pista 10% maior.', de: ['v2'] },
    v5: { t: 'Só Encostou', d: 'Batida amassa 35% menos.', de: ['v3'] },
    v6: { t: 'É Braço!', d: 'O melhor do bairro: mais 5% de potência e 6% de aderência.', de: ['v4', 'v5'] } } },
  labia: { nome: 'Lábia', cor: [20, 21, 1, 7], ganha: 'Negocie, compre e venda.', nos: {
    l1: { t: 'Papo de Vendedor', d: 'As propostas de compra vêm 4% maiores.' },
    l2: { t: 'Chorão Profissional', d: 'O vendedor aceita 4% a menos.', de: ['l1'] },
    l3: { t: 'Foto no Pôr do Sol', d: 'Mais 15% de chance de aparecer comprador.', de: ['l1'] },
    l4: { t: 'Paciência de Jó', d: 'O vendedor aguenta uma proposta ruim a mais.', de: ['l2'] },
    l5: { t: 'Compadre do Lojista', d: 'O lojista paga 75% do valor, e não 68%.', de: ['l3'] },
    l6: { t: 'Vende Gelo no Polo', d: 'As propostas de compra sobem mais 5%.', de: ['l4', 'l5'] } } },
  rua: { nome: 'Rua', cor: [28, 29, 1, 7], ganha: 'Escape de golpes, consulte placas e corra de madrugada.', nos: {
    r1: { t: 'Primo no Detran', d: 'Consultar a placa custa metade.' },
    r2: { t: 'Faro de Golpe', d: 'Parte dos anúncios de golpe aparece com um aviso.', de: ['r1'] },
    r3: { t: 'Olheiro Camarada', d: 'O olheiro da madrugada cobra metade.', de: ['r1'] },
    r4: { t: 'Vacinado', d: 'Você percebe na hora quando o Pix é falso.', de: ['r2'] },
    r5: { t: 'Fantasma da Avenida', d: 'Risco de polícia 20% menor.', de: ['r3'] },
    r6: { t: 'Dono da Rua', d: 'Multa de corrida 30% menor.', de: ['r4', 'r5'] } } },
};
export const NO = Object.fromEntries(Object.entries(ARVORES).flatMap(([a, q]) => Object.entries(q.nos).map(([k, n]) => [k, { ...n, arvore: a }])));
/** Famas ruins: enchem de 0 a 100 com o que você apronta. Cheia, pega; só sai quando volta a zero. */
export const FAMAS = {
  rodadura: { t: 'Roda Dura', d: 'Aderência 6% menor.', causa: 'Bater 3 vezes ou mais na mesma saída.', cura: 'Corra ou entregue sem bater.' },
  alface: { t: 'Mão de Alface', d: 'Conserto 10% mais caro.', causa: 'Deixar serviço pela metade na oficina do Zé.', cura: 'Faça um dia sem erro como mecânico.' },
  trouxa: { t: 'Trouxa do Bairro', d: 'Os vendedores dão menos desconto.', causa: 'Cair em golpe.', cura: 'Escape de golpes.' },
  migue: { t: 'Zé Migué', d: 'Aparecem 20% menos compradores.', causa: 'Vender escondendo defeito.', cura: 'Venda contando a verdade.' },
  chumbo: { t: 'Figurinha Carimbada', d: 'Mais 10 pontos de risco de polícia.', causa: 'Ser autuado de madrugada.', cura: 'Passe noites sem correr na rua.' },
};
/** Pontos de experiência para o 1º, 2º... ponto de cada árvore. */
export const NIVEL = [30, 70, 120, 180, 250, 330];
export const novoTal = () => ({ xp: { graxa: 0, volante: 0, labia: 0, rua: 0 }, tem: {}, fama: {}, pegou: {}, avisos: [], visto: null });
export const tem = (g, k) => !!g?.tal?.tem[k], temFama = (g, k) => !!g?.tal?.pegou[k];
const ganhos = xp => NIVEL.filter(n => xp >= n).length, gastos = (g, a) => Object.keys(ARVORES[a].nos).filter(k => g.tal.tem[k]).length;
export const pontos = (g, a) => ganhos(g.tal.xp[a]) - gastos(g, a), pontosTotal = g => Object.keys(ARVORES).reduce((t, a) => t + pontos(g, a), 0);
export const proximoNivel = (g, a) => NIVEL.find(n => g.tal.xp[a] < n) || null;
export const liberado = k => g => !NO[k].de || NO[k].de.some(q => g.tal.tem[q]);
export function aprende(g, k) { if (g.tal.tem[k] || !liberado(k)(g) || pontos(g, NO[k].arvore) < 1) return false; g.tal.tem[k] = 1; return true; }
const avisa = (g, a) => { g.tal.avisos.push(a); g.tal.avisos = g.tal.avisos.slice(-3); };
export function treina(g, a, n) { if (!g?.tal) return; const antes = ganhos(g.tal.xp[a]); g.tal.xp[a] += n; if (ganhos(g.tal.xp[a]) > antes) avisa(g, { bom: true, aba: a, t: `Ponto novo de ${ARVORES[a].nome}! Toque aqui` }); }
/** n > 0 apronta, n < 0 melhora. */
export function fama(g, k, n) {
  if (!g?.tal) return; const v = g.tal.fama[k] = Math.max(0, Math.min(100, (g.tal.fama[k] || 0) + n));
  if (v >= 100 && !g.tal.pegou[k]) { g.tal.pegou[k] = 1; avisa(g, { aba: 'famas', t: `Pegou fama: ${FAMAS[k].t}` }); } else if (v <= 0 && g.tal.pegou[k]) { delete g.tal.pegou[k]; avisa(g, { bom: true, aba: 'famas', t: `Perdeu a fama: ${FAMAS[k].t}` }); }
}
/** Compara os contadores do jogo com os da última vez e distribui experiência e fama. Chamado a cada salvamento. */
export function observa(g) {
  const v = { escapou: g.escapou, golpe: g.caiu - (g.multado || 0), multado: g.multado || 0, vendas: g.vendas, provas: g.provas, fugas: g.noite.fugas, placas: g.placas, servicos: g.servicos }, a = g.tal.visto; g.tal.visto = v; if (!a) return;
  const d = k => Math.max(0, v[k] - (a[k] || 0)); treina(g, 'rua', d('escapou') * 15 + d('fugas') * 20 + d('placas') * 4); treina(g, 'labia', d('vendas') * 18); treina(g, 'volante', d('provas') * 18);
  if (d('escapou')) fama(g, 'trouxa', -50 * d('escapou')); if (d('golpe')) fama(g, 'trouxa', 50 * d('golpe')); if (d('multado')) fama(g, 'chumbo', 50 * d('multado'));
}
