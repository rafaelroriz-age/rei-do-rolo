// As marcas do Rei do Rolo. Todas inventadas: cada uma junta carros parecidos e muda o conserto e a procura.
// cor: [fundo, letra]. conserto: multiplica o preço da oficina. procura: multiplica a chance de aparecer comprador.
export const MARCAS = {
  lata: { nome: 'Lata Véia', cor: [16, 14], lema: 'Peça tem até na padaria.', conserto: .8, procura: 1, carros: ['h1', 'h3', 'c4', 'tax', 'per', 'pic', 'gts', 'vol', 't3', 'm4'] },
  rolima: { nome: 'Rolimã', cor: [24, 7], lema: 'Todo mundo já teve um. Ou o tio teve.', conserto: .85, procura: 1.2, carros: ['x8', 'x9', 'x0', 'p9', 'p0', 'pa', 't7', 'm1'] },
  quebra: { nome: 'Quebra-Galho', cor: [20, 7], lema: 'Carrega geladeira, sogra e o time inteiro.', conserto: .9, procura: 1.1, carros: ['k9', 'k0', 'k1', 'u8', 'lig', 'van'] },
  ferroada: { nome: 'Ferroada', cor: [9, 14], lema: 'Pequeno, invocado e com adesivo.', conserto: 1, procura: 1.15, carros: ['e8', 'e9', 'h2', 'c5', 'c2', 'alv', 'via', 't1', 'm2', 'm3', 'm11', 'm12'] },
  mugido: { nome: 'Mugido', cor: [10, 7], lema: 'Bebe mais que o dono.', conserto: 1.1, procura: .95, carros: ['c1', 'con', 'dra', 'r7', 'r8', 't5'] },
  atola: { nome: 'Atola Mas Vai', cor: [15, 14], lema: 'Nunca viu barro, mas tem snorkel.', conserto: 1.1, procura: 1.05, carros: ['jip', 'big', 'r9', 'r10'] },
  fumace: { nome: 'Fumacê', cor: [28, 7], lema: 'Pneu é item de consumo diário.', conserto: 1.15, procura: 1.15, carros: ['j1', 'j2', 'j3', 'j4', 'j5', 'j6', 'r5', 'r6', 'r11', 'h5', 't6', 't8'] },
  poeirao: { nome: 'Poeirão', cor: [12, 0], lema: 'Asfalto é para os fracos.', conserto: 1.2, procura: .95, carros: ['h4', 's4', 'r3', 'r4', 't4', 't11', 't12', 'm8', 'm9', 'm10'] },
  fiordao: { nome: 'Fiordão', cor: [26, 0], lema: 'Aguenta alce. Buraco, nem sempre.', conserto: 1.3, procura: .85, carros: ['n1', 'n2', 'n3', 'n6', 'r1', 'r2', 'm6'] },
  tomadao: { nome: 'Tomadão', cor: [22, 0], lema: 'Carrega em casa. Se a luz não cair.', conserto: 1.4, procura: .85, carros: ['n4', 'n5', 'r12'] },
  boletao: { nome: 'Boletão', cor: [1, 13], lema: 'Em 72 vezes, com o nome da avó.', conserto: 1.35, procura: .8, carros: ['c3', 'lim', 's1', 's2', 's3', 's5', 't2', 't9', 't10', 'm5', 'm7'] },
};
const DE = Object.fromEntries(Object.entries(MARCAS).flatMap(([k, q]) => q.carros.map(m => [m, k])));
/** Código da marca de um modelo. */
export const marcaDe = m => DE[m];
/** Quem vende 3 carros da mesma marca vira freguês da casa: conserto 10% mais barato e mais comprador. */
export const FREGUES = 3, fregues = (g, m) => (g?.marcas?.[DE[m]] || 0) >= FREGUES;
