// Habilidades (o que você aprende fazendo) e famas ruins (o que o povo fala de você). Só dados e contas, sem desenho.
// Cada árvore: seis nós com níveis (max). de: precisa de um destes antes. Os efeitos são aplicados em regras.js e jogo.js, pelo código do nó.
import { fx } from './cartas.js';
export const ARVORES = {
  graxa: { nome: 'Graxa', cor: [15, 16, 9, 7], ganha: 'Conserte, instale peças, vistorie e trabalhe de mecânico.', nos: {
    g1: { t: 'Chave de Boca', max: 3, d: 'Conserto 4% mais barato por nível.' },
    g2: { t: 'Olho de Mecânico', max: 3, d: 'Sozinho, você acha mais defeitos na vistoria a cada nível.', de: ['g1'] },
    g3: { t: 'Gambiarra Certificada', max: 3, d: 'Conserto mais 4% barato por nível. Não pergunte como.', de: ['g1'] },
    g4: { t: 'Ouvido de Cachorro', max: 2, d: 'Um toque a mais na vistoria por nível.', de: ['g2'] },
    g5: { t: 'Peguei no Desmanche', max: 2, d: 'Peças e swaps 8% mais baratos por nível.', de: ['g3'] },
    g6: { t: 'Doutor da Graxa', max: 1, d: 'Seus carros têm 4% mais potência, e motor e suspensão gastam 25% menos.', de: ['g4', 'g5'] } } },
  volante: { nome: 'Volante', cor: [24, 25, 2, 7], ganha: 'Vença corridas e faça trabalhos dirigindo.', nos: {
    v1: { t: 'Carteira Quente', max: 3, d: 'Pneu e freio gastam 8% menos por nível.' },
    v2: { t: 'Pé de Botina', max: 3, d: 'Você tira 2% mais potência do carro por nível.', de: ['v1'] },
    v3: { t: 'Mão de Fada', max: 3, d: 'Você tira 2% mais aderência do carro por nível.', de: ['v1'] },
    v4: { t: 'Queridinho da Torcida', max: 2, d: 'Prêmio das provas e copas 6% maior por nível.', de: ['v2'] },
    v5: { t: 'Só Encostou', max: 2, d: 'Batida amassa 18% menos por nível.', de: ['v3'] },
    v6: { t: 'É Braço!', max: 1, d: 'O melhor do bairro: mais 5% de potência e 6% de aderência.', de: ['v4', 'v5'] } } },
  labia: { nome: 'Lábia', cor: [20, 21, 1, 7], ganha: 'Negocie, compre e venda.', nos: {
    l1: { t: 'Papo de Vendedor', max: 3, d: 'Propostas de compra 2% maiores por nível.' },
    l2: { t: 'Chorão Profissional', max: 3, d: 'O vendedor aceita 2% a menos por nível.', de: ['l1'] },
    l3: { t: 'Foto no Pôr do Sol', max: 3, d: 'Mais 6% de chance de aparecer comprador por nível.', de: ['l1'] },
    l4: { t: 'Paciência de Jó', max: 2, d: 'O vendedor aguenta uma proposta ruim a mais por nível.', de: ['l2'] },
    l5: { t: 'Compadre do Lojista', max: 2, d: 'O lojista paga 72% do valor, e 76% no nível 2. Sem isso, 68%.', de: ['l3'] },
    l6: { t: 'Vende Gelo no Polo', max: 1, d: 'As propostas de compra sobem mais 5%.', de: ['l4', 'l5'] } } },
  rua: { nome: 'Rua', cor: [28, 29, 1, 7], ganha: 'Escape de golpes, consulte placas e corra de madrugada.', nos: {
    r1: { t: 'Primo no Detran', max: 3, d: 'Consulta de placa mais barata a cada nível: R$ 33, 27 e 20.' },
    r2: { t: 'Faro de Golpe', max: 3, d: 'Um aviso aparece em 20% dos golpes por nível.', de: ['r1'] },
    r3: { t: 'Olheiro Camarada', max: 3, d: 'O olheiro cobra menos a cada nível: R$ 170, 135 e 100.', de: ['r1'] },
    r4: { t: 'Vacinado', max: 1, d: 'Você percebe na hora quando o Pix é falso.', de: ['r2'] },
    r5: { t: 'Fantasma da Avenida', max: 2, d: 'Risco de polícia 10% menor por nível.', de: ['r3'] },
    r6: { t: 'Dono da Rua', max: 1, d: 'Multa de corrida 30% menor.', de: ['r4', 'r5'] } } },
};
export const NO = Object.fromEntries(Object.entries(ARVORES).flatMap(([a, q]) => Object.entries(q.nos).map(([k, n]) => [k, Object.assign(n, { arvore: a })])));
/** Famas ruins: enchem de 0 a 100 com o que você apronta. Cheia, pega; só sai quando volta a zero. */
export const FAMAS = {
  rodadura: { t: 'Roda Dura', d: 'Aderência 6% menor.', causa: 'Bater 3 vezes ou mais na mesma saída.', cura: 'Corra ou entregue sem bater.' },
  alface: { t: 'Mão de Alface', d: 'Conserto 10% mais caro.', causa: 'Deixar serviço pela metade na oficina do Zé.', cura: 'Faça um dia sem erro como mecânico.' },
  trouxa: { t: 'Trouxa do Bairro', d: 'Os vendedores dão menos desconto.', causa: 'Cair em golpe.', cura: 'Escape de golpes.' },
  migue: { t: 'Zé Migué', d: 'Aparecem 20% menos compradores.', causa: 'Vender escondendo defeito.', cura: 'Venda contando a verdade.' },
  chumbo: { t: 'Figurinha Carimbada', d: 'Mais 10 pontos de risco de polícia.', causa: 'Ser autuado de madrugada.', cura: 'Passe noites sem correr na rua.' },
};
/** Pontos de experiência para o 1º, 2º... ponto de cada árvore. */
/** Experiência acumulada para cada nível da árvore: cada nível pede mais que o anterior. Cada nível dá um ponto. */
export const NIVEL = Array.from({ length: 25 }, (_, i) => 20 * (i + 1) + 8 * (i + 1) ** 2);
/** Fileira de cada nó (1 a 4): custo por nível e pontos já gastos na árvore para abrir a fileira. */
const FILEIRA = [1, 2, 2, 3, 3, 4], CUSTO = [0, 1, 1, 2, 3], ABRE = [0, 0, 2, 6, 12];
for (const a of Object.values(ARVORES)) Object.values(a.nos).forEach((n, i) => { n.fileira = FILEIRA[i]; n.custo = CUSTO[n.fileira]; n.abre = ABRE[n.fileira]; });
export const novoTal = () => ({ xp: { graxa: 0, volante: 0, labia: 0, rua: 0 }, tem: {}, fama: {}, pegou: {}, avisos: [], visto: null });
/** Nível do nó (0 se não tem). */
export const nivel = (g, k) => g?.tal?.tem[k] || 0;
/** Fração aprendida, de 0 a 1. Use para escalar efeitos. */
export const tem = (g, k) => nivel(g, k) / NO[k].max, temFama = (g, k) => !!g?.tal?.pegou[k];
/** De `nada` (sem o nó) até `cheio` (nó no máximo), proporcional ao nível. */
export const mix = (g, k, cheio, nada) => nada + (cheio - nada) * tem(g, k);
export const nivelArvore = (g, a) => NIVEL.filter(n => g.tal.xp[a] >= n).length;
export const gastos = (g, a) => Object.entries(ARVORES[a].nos).reduce((t, [k, n]) => t + nivel(g, k) * n.custo, 0);
export const pontos = (g, a) => Math.max(0, nivelArvore(g, a) - gastos(g, a)), pontosTotal = g => Object.keys(ARVORES).reduce((t, a) => t + pontos(g, a), 0);
export const proximoNivel = (g, a) => NIVEL.find(n => g.tal.xp[a] < n) || null;
/** Já dá para pôr ponto aqui (sem contar se há pontos)? */
export const liberado = k => g => { const n = NO[k]; return (!n.de || n.de.some(q => nivel(g, q) > 0)) && gastos(g, n.arvore) >= n.abre; };
export const cheio = (g, k) => nivel(g, k) >= NO[k].max;
export function aprende(g, k) { if (cheio(g, k) || !liberado(k)(g) || pontos(g, NO[k].arvore) < NO[k].custo) return false; g.tal.tem[k] = nivel(g, k) + 1; return true; }
const ganhos = xp => NIVEL.filter(n => xp >= n).length;
const avisa = (g, a) => { g.tal.avisos.push(a); g.tal.avisos = g.tal.avisos.slice(-3); };
export function treina(g, a, n) { if (!g?.tal) return; n *= (g.rogue ? 2.5 : 1) * fx(g, 'xp'); n = Math.round(n); const antes = ganhos(g.tal.xp[a]); g.tal.xp[a] += n; if (ganhos(g.tal.xp[a]) > antes) avisa(g, { bom: true, aba: a, t: `${ARVORES[a].nome} nível ${ganhos(g.tal.xp[a])}! Toque aqui` }); }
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
