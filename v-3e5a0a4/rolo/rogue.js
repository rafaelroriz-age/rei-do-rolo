// Modo Nome Sujo: partida curta em que perder apaga tudo. Aqui ficam as regras; as telas estão em sujeira.js.
// Nove cobranças, uma a cada três dias. Depois de pagar: uma carta e a semana seguinte. A cada três, um chefe.
import { Rng } from '../motor/index.js';
import * as R from './regras.js';
import { CARTAS, ZICAS, SEMANAS, PERFIS, NIVEIS_ZICA, PACOTES, fx, temCarta } from './cartas.js';
import { MARCAS } from './marcas.js';

export const TOTAL = 9, DIAS = 3;
/** Quanto o cobrador quer em cada visita, antes das cartas. Passou da nona, cresce 45% por vez. */
export const BASE = [1400, 2600, 4500, 8000, 14500, 26000, 44000, 72000, 115000];
const red = (v, p = 50) => Math.round(v / p) * p, mist = (a, b) => (Math.imul(a ^ 0x9e3779b9, 2654435761) ^ Math.imul(b + 1, 1597334677)) >>> 0;
export const CHEFES = [
  [{ nome: 'Tonhão Cobrador', cara: 'golp_fuma', prova: 'arrancada', t: 'Do semáforo até a esquina. Ganhou, eu dou desconto.' }, { nome: 'Kátia Carnê', cara: 'mul_noitec', prova: 'touge', t: 'Desce a serra comigo. Se chegar na frente, rasgo uma folha do carnê.' }],
  [{ nome: 'Marreta', cara: 'golp_aponta', prova: 'touge', t: 'Eu quebro dedo ou quebro recorde. Hoje estou de bom humor.' }, { nome: 'Doutor Protesto', cara: 'golp_jaqueta', prova: 'arrancada', t: 'Seu nome está no meu cartório. Quer tirar? Corra.' }],
  [{ nome: 'O Agiota', cara: 'golp_dinheiro', prova: 'arrancada', t: 'Ninguém me pagou até o fim. Ninguém correu mais que eu, também.' }, { nome: 'Dona Serasa', cara: 'mul_execr', prova: 'touge', t: 'Eu conheço o seu histórico inteiro. Inclusive as curvas.' }],
];
/** Força do chefe: metade do ato em que está, metade do seu carro. Sempre dá para ganhar no braço. */
export const forcaChefe = (g, pot) => { const ato = Math.min(2, Math.floor((g.rogue.cob - 1) / 3)); return (pot * .72 + [3.6, 5.4, 7.6][ato] * .28) * [.95, 1, 1.03][ato] * fx(g, 'rival'); };

/* ---------- o que fica entre as partidas ---------- */
export const legadoNovo = () => ({ moral: 0, perfis: ['ze'], pacotes: [], zica: 0, partidas: 0, vitorias: 0, melhor: 0, longe: 0, album: {}, marcas: [], cartas: {}, dia: null });
export const arrumaLegado = l => ({ ...legadoNovo(), ...(l && typeof l === 'object' ? l : {}) });
export function compraPerfil(l, k) { const q = PERFIS[k]; if (l.perfis.includes(k) || l.moral < q.moral) return false; l.moral -= q.moral; l.perfis.push(k); return true; }
export function compraPacote(l, n) { const q = PACOTES[n]; if (l.pacotes.includes(n) || l.moral < q.moral) return false; l.moral -= q.moral; l.pacotes.push(n); return true; }
/** Figurinhas: todo modelo que já foi seu, em qualquer modo. Completar uma marca vale 3 de moral. Devolve a marca completada agora. */
export function cola(l, m) { if (l.album[m]) return null; l.album[m] = 1; for (const [k, q] of Object.entries(MARCAS)) if (!l.marcas.includes(k) && q.carros.every(c => l.album[c])) { l.marcas.push(k); l.moral += 3; return k; } return null; }

/* ---------- a partida ---------- */
/** Desafio do dia: mesma semente, mesmo personagem para todo mundo. */
export const doDia = (d = new Date()) => { const n = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); return { data: n, semente: mist(n, 77), perfil: Object.keys(PERFIS)[mist(n, 5) % Object.keys(PERFIS).length], t: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}` }; };
export function comeca({ perfil = 'ze', zica = 0, semente = 1, pacotes = [], data = null } = {}) {
  const P = PERFIS[perfil], r = new Rng(semente), g = R.novoJogo(r); Object.assign(g, { modo: 'rogue', dinheiro: P.dinheiro, vagas: P.vagas || 3 });
  g.rogue = { perfil, zica, semente, pacotes: data ? [1, 2] : pacotes, data, cob: 1, vence: DIAS, cartas: [], zicas: [], semana: null, marcas: {}, seq: 0, ult: null, vendeuSemana: false, duelo: 0, chefes: 0, pagas: 0, fase: null, venceu: false, infinito: false, desconto: 1 };
  const antes = R.jogador(g); g.anuncios = []; R.geraAnuncios(g, r); if (P.carro) { const c = R.criaCarro(g, r, P.carro, {}); c.uso = null; g.carros.push(c); g.usado = c.id; } R.jogador(antes); return g;
}
/** Sorteio de cada manhã preso à semente: recarregar a página não muda o dia. */
export const sementeDoDia = g => mist(g.rogue.semente, g.dia * 31);
export const chefe = g => g.rogue.cob % 3 ? null : CHEFES[Math.min(2, Math.floor((g.rogue.cob - 1) / 3))][mist(g.rogue.semente, g.rogue.cob) % 2];
export const base = n => n <= TOTAL ? BASE[n - 1] : BASE[TOTAL - 1] * 1.45 ** (n - TOTAL);
export const cobranca = (g, n = g.rogue.cob) => red(base(n) * fx(g, 'cobranca') * (n === g.rogue.cob ? g.rogue.desconto : 1));
export const vencendo = g => g.dia >= g.rogue.vence;
/** O duelo já entra perdido: quem fecha a página no meio fica com o acréscimo. */
export function apostaDuelo(g) { g.rogue.duelo = g.rogue.cob; g.rogue.desconto = 1.2; }
export function venceDuelo(g) { g.rogue.desconto = .6; g.rogue.chefes++; }
export const podeDuelar = g => !!chefe(g) && g.rogue.duelo !== g.rogue.cob;
/** Paga e prepara a próxima. Devolve quanto o cofrinho rendeu. */
export function paga(g) {
  const v = cobranca(g); if (g.dinheiro < v) return null; g.dinheiro -= v; return avanca(g);
}
function avanca(g) { const q = g.rogue; let juros = 0; if (temCarta(g, 'cofre')) { juros = Math.min(4000, red(g.dinheiro * .1)); g.dinheiro += juros; } q.pagas++; q.ganhouChefe = q.desconto < 1; q.desconto = 1; q.cob++; q.vence = g.dia + DIAS; q.vendeuSemana = false; q.fase = 'carta'; if (q.pagas === TOTAL) q.venceu = true; return juros; }
export const temVida = g => temCarta(g, 'vida');
export function usaVida(g) { const i = g.rogue.cartas.findIndex(k => CARTAS[k].vida); if (i < 0) return false; g.rogue.cartas.splice(i, 1); avanca(g); return true; }

const livre = g => Object.keys(CARTAS).filter(k => !g.rogue.cartas.includes(k) && (!CARTAS[k].pac || g.rogue.pacotes.includes(CARTAS[k].pac)));
/** Três cartas à escolha. Ganhar do chefe garante uma rara. gira: quantas vezes já trocou. */
export function oferece(g, gira = 0) {
  const q = g.rogue, r = new Rng(mist(q.semente + gira * 977, q.cob + 500)), l = [], junto = livre(g); for (let i = 0; i < 3; i++) { const s = r.next(), quer = i === 0 && q.ganhouChefe ? (s < .35 ? 3 : 2) : s < .08 + q.cob * .008 ? 3 : s < .45 ? 2 : 1, op = junto.filter(k => !l.includes(k) && CARTAS[k].r === quer), alt = op.length ? op : junto.filter(k => !l.includes(k)); if (alt.length) l.push(r.pick(alt)); } return l;
}
export const precoGira = g => red(cobranca(g) * .08 * (1 + (g.rogue.giros || 0)));
/** Pacto: uma lendária agora, uma zica até o fim. Aparece nas visitas de número par. */
export function pacto(g) { const q = g.rogue; if (q.cob % 2) return null; const r = new Rng(mist(q.semente, q.cob + 900)), a = livre(g).filter(k => CARTAS[k].r === 3 && !oferece(g, q.giros || 0).includes(k)), b = Object.keys(ZICAS).filter(k => !q.zicas.includes(k)); return a.length && b.length ? { carta: r.pick(a), zica: r.pick(b) } : null; }
export function pegaCarta(g, k, zica = null) { const q = g.rogue; if (k) { q.cartas.push(k); CARTAS[k].pega?.(g, cobranca(g)); } else g.dinheiro += red(cobranca(g) * .12); if (zica) q.zicas.push(zica); q.fase = 'semana'; q.giros = 0; q.ganhouChefe = false; }
export function ofereceSemanas(g) { const q = g.rogue, r = new Rng(mist(q.semente, q.cob + 1300)), l = Object.keys(SEMANAS).filter(k => k !== q.semana), a = r.pick(l); return [a, r.pick(l.filter(k => k !== a))]; }
export function pegaSemana(g, k) { g.rogue.semana = k; g.rogue.fase = null; }

/* ---------- fim ---------- */
export function pontuacao(g) { const q = g.rogue; return Math.round((q.pagas * 100 + q.chefes * 150 + g.vendas * 10 + g.provas * 8 + Math.max(0, g.lucro) / 1000 * 2 + (q.venceu ? 500 : 0)) * (1 + q.zica * .15)); }
/** Fecha a partida, soma no legado e devolve o resumo. */
export function encerra(g, l) {
  const q = g.rogue, pontos = pontuacao(g), moral = q.pagas + q.chefes * 2 + (q.venceu ? 6 + q.zica : 0), novaZica = q.venceu && !q.data && q.zica === l.zica && l.zica < NIVEIS_ZICA.length, recorde = pontos > l.melhor;
  l.partidas++; l.moral += moral; if (q.venceu) l.vitorias++; if (novaZica) l.zica++; l.melhor = Math.max(l.melhor, pontos); l.longe = Math.max(l.longe, q.pagas); for (const k of q.cartas) l.cartas[k] = 1; if (q.data && (l.dia?.data !== q.data || l.dia.pontos < pontos)) l.dia = { data: q.data, pontos, pagas: q.pagas };
  return { pontos, moral, novaZica, recorde, venceu: q.venceu, pagas: q.pagas, chefes: q.chefes };
}
/** Texto para mandar aos amigos. */
export const resumo = (g, f) => { const q = g.rogue, d = q.data ? String(q.data) : ''; return `REI DO ROLO - Nome Sujo${d ? ` (desafio de ${d.slice(6)}/${d.slice(4, 6)})` : ''}\n${PERFIS[q.perfil].t}${q.zica ? `, zica ${q.zica}` : ''}: ${f.pontos} pontos\n${'🟩'.repeat(Math.min(TOTAL, q.pagas))}${'⬛'.repeat(Math.max(0, TOTAL - q.pagas))} ${q.pagas} de ${TOTAL} cobranças${q.chefes ? `\n${q.chefes} chefe${q.chefes > 1 ? 's' : ''} no bolso` : ''}\nConsegue pagar mais que eu?`; };
