// O que é comum a toda prova com mais de um jogador: a gravação de cada um, os modos, a classificação e os pontos.
// A mesma gravação serve para passar o aparelho, para o código de desafio e para o online ao vivo.

/** Posições de um jogador ao longo da prova: poe(passo, [números]) guarda, em(passo) devolve o ponto daquele instante. */
export class Trilho {
  constructor(vivo = false) { this.vivo = vivo; this.a = []; this.i = 0; this.agora = 0; this.erro = null; this.erroT = 0; }
  get ultimo() { return this.a.at(-1)?.[0] ?? -1; }
  poe(t, v) {
    if (t <= this.ultimo) return; const antes = this.vivo && this.a.length > 1 ? this.em(this.agora) : null; this.a.push([t, [...v]]);
    // ao vivo, o palpite nunca bate certinho com a verdade: a diferença some aos poucos, sem o carro pular
    if (antes) { const d = this.cru(this.agora); this.erro = antes.map((q, i) => q - (d[i] ?? q)); this.erroT = this.agora; }
  }
  cru(t) {
    const a = this.a, n = a.length; if (!n) return null; if (n === 1 || t <= a[0][0]) return [...a[0][1]]; if (this.i > n - 2 || a[this.i][0] > t) this.i = 0; while (this.i < n - 2 && a[this.i + 1][0] <= t) this.i++;
    const [t0, p] = a[this.i], [t1, q] = a[this.i + 1], k = Math.min(t, t1 + (this.vivo ? 45 : 0)); return q.map((v, i) => p[i] + (v - p[i]) * (k - t0) / (t1 - t0));
  }
  em(t) { this.agora = t; const v = this.cru(t); if (!v || !this.erro) return v; const k = .88 ** Math.max(0, t - this.erroT); if (k < .01) { this.erro = null; return v; } return v.map((q, i) => q + (this.erro[i] || 0) * k); }
}

/** Junta os outros jogadores para a cena da prova. outros: [{ nome, cor, trilho, fim }]. manda(passo, valores, quanto falta de 0 a 1): só no ao vivo. */
export function criaTurma(outros, manda, cada = 6) { const meu = new Trilho(); return { outros, meu, aoVivo: !!manda, passo(t, v, pct) { if (t < 0) return; if (t % 10 === 0) meu.poe(t, v); if (manda && t % cada === 0) manda(t, v, Math.max(0, Math.min(1, pct))); }, fecha(t, v) { meu.poe(t, v); } }; }

/** tipo 'tempo': menor ganha. 'pontos': maior ganha. codigo: cabe num código de desafio. novo: só existe com os amigos. */
export const PROVAS = {
  a: { t: 'Arrancada', d: '402 metros, um do lado do outro. Pneu no verde e troca na hora.', tipo: 'tempo', codigo: 1, espera: 20 },
  t: { t: 'Serra', d: 'Descida com derrapagem. Direção mais Derrapar na curva.', tipo: 'tempo', codigo: 1 },
  c: { t: 'Circuito', d: 'Todo mundo na pista, com cone, óleo e nitro na reta.', tipo: 'tempo', codigo: 1 },
  d: { t: 'Drift', d: 'Passada solo e batalha. Os três juízes dão a nota.', tipo: 'pontos', codigo: 1 },
  b: { t: 'Borrachão', d: '45 segundos de fumaça. Dê a volta nos tambores.', tipo: 'pontos', codigo: 1 },
  s: { t: 'Som', d: 'Mesma música para todos. Toque na hora em que a nota chega.', tipo: 'pontos', codigo: 1 },
  v: { t: 'Avenida', d: 'Racha de noite com o trânsito aberto.', tipo: 'tempo', codigo: 1 },
  n: { t: 'Serra noite', d: 'Só o farol ilumina, e vem carro na contramão.', tipo: 'tempo', codigo: 1 },
  f: { t: 'Fuga', d: 'A polícia atrás de todos. Ganha quem escapa primeiro ou vai mais longe.', tipo: 'pontos', novo: 1 },
  e: { t: 'Delivery', d: 'Entrega no trânsito. Batida soma 2 segundos, moeda tira 0,2.', tipo: 'tempo', novo: 1 },
  l: { t: 'Leilão', d: 'Cinco carros e um envelope. O maior lance leva; ganha quem lucrar mais.', tipo: 'pontos', novo: 1, festa: 1, espera: 100 },
  r: { t: 'Tem resenha?', d: 'Cinco anúncios: limpo, com resenha ou golpe? Rápido vale mais.', tipo: 'pontos', novo: 1, festa: 1 },
  // Moi Chapa Pro Max: todo mundo junto na mesma arena, com robôs completando a turma
  ma: { t: 'Grau no Ar', d: 'Rampa, mortal e capotada no ar. Cai de rodas para baixo para valer, e pare no alvo para ganhar bônus.', tipo: 'pontos', chapa: 1, espera: 12 },
  mv: { t: 'Carro Voador', d: 'Todo mundo voando por cima da cidade, no tiro. Pegue as caixas: míssil, escudo e conserto.', tipo: 'pontos', chapa: 1, espera: 12 },
  md: { t: 'Lata Velha Wars', d: 'Arena de destruição: metralhadora, míssil, mina e pancada. Cada lata derrubada vale 100.', tipo: 'pontos', chapa: 1, espera: 12 },
  mz: { t: 'Empurra-Empurra', d: 'Empurre todo mundo para fora da plataforma, que vai encolhendo. Pancada dá um tranco.', tipo: 'pontos', chapa: 1, espera: 12 },
  mb: { t: 'Batata Quente', d: 'Quem está com a bomba encosta em alguém para passar. Quando ela estoura, o dono sai do jogo.', tipo: 'pontos', chapa: 1, espera: 12 },
  mc: { t: 'Chão de Isopor', d: 'O chão racha e cai onde alguém passa. Não pare, pule os buracos e seja o último em pé.', tipo: 'pontos', chapa: 1, espera: 12 },
};
/** Disputas de rua, dentro do Postinho: cada um com o seu carro. */
export const RUAS = {
  rua: { t: 'Racha', d: 'Oito quadras, seguindo os portais. Chega antes quem conhece a rua.', tipo: 'tempo' },
  vol: { t: 'Volta', d: 'Uma volta no quarteirão grande, contra o relógio.', tipo: 'tempo' },
  zer: { t: 'Zerinho', d: 'Quinze segundos no pátio. Mais voltas ganha.', tipo: 'pontos' },
  mar: { t: 'Marmita', d: 'Todos levam para o mesmo endereço. Chega quente quem chega antes.', tipo: 'tempo' },
  rad: { t: 'Radar', d: 'Quarenta segundos para passar num radar o mais rápido que der.', tipo: 'pontos' },
};
export const provaDe = m => Object.hasOwn(PROVAS, m) ? PROVAS[m] : Object.hasOwn(RUAS, m) ? RUAS[m] : undefined;
export const MAX = 6, GANHO = [10, 7, 5, 3, 2, 1], CORES_SALA = ['vermelho', 'azul', 'amarelo', 'verde', 'branco', 'roxo'];
export const TINTA = { vermelho: 11, azul: 26, amarelo: 13, verde: 22, branco: 7, roxo: 29 };
export const COPAS_SALA = [['Copa Asfalto', ['a', 'c', 'v']], ['Copa Fumaça', ['b', 'd', 't']], ['Copa Resenha', ['r', 'l', 's']], ['Copa Sorteada', 5], ['Moi Chapa Pro Max', ['ma', 'mv', 'md', 'mz', 'mb', 'mc'], 1]];
/** Só os modos do Moi Chapa Pro Max, na ordem da playlist. */
export const CHAPA = COPAS_SALA[4][1];
export const segundos = t => (t / 60).toFixed(2).replace('.', ',') + 's';
const milhar = v => String(Math.abs(Math.round(v))).replace(/\B(?=(\d{3})+$)/g, '.');
/** O resultado escrito do jeito de cada prova. */
export function escreve(modo, r) {
  if (!r || r.fora || r.v === null || r.v === undefined) return modo === 'a' ? 'Queimou' : 'Não terminou';
  if (modo === 'zer') return (r.v / 100).toFixed(1).replace('.', ',') + ' voltas'; if (modo === 'rad') return r.v + ' km/h';
  if (modo === 'f') return r.v >= 1000 ? 'Escapou ' + segundos(FUGIU - r.v) : `Preso aos ${r.v}%`;
  if (modo === 'l') return (r.v < 0 ? '-' : '+') + 'R$ ' + milhar(r.v); return provaDe(modo).tipo === 'tempo' ? segundos(r.v) : milhar(r.v) + ' pts';
}
/** Na fuga, quem escapa vale 100000 menos os passos que levou; quem é pego vale a porcentagem do caminho. */
export const FUGIU = 1e5;
/** Põe em ordem. l: [{ id, v, fora }]. Empate divide a posição. Devolve [{ id, v, fora, pos, ganho }]. */
export function classifica(modo, l) {
  const s = provaDe(modo).tipo === 'tempo' ? 1 : -1, fora = r => r.fora || !Number.isFinite(r.v), o = l.map(r => ({ id: r.id, v: fora(r) ? null : r.v, fora: fora(r) })).sort((a, b) => a.fora - b.fora || (a.fora ? 0 : (a.v - b.v) * s));
  o.forEach((r, i) => { const a = o[i - 1]; r.pos = a && a.fora === r.fora && a.v === r.v ? a.pos : i + 1; r.ganho = r.fora ? 0 : GANHO[r.pos - 1] || 0; }); return o;
}
/** Tamanho do carro do amigo na estrada: do lado do seu, fica do tamanho do seu; longe, segue a perspectiva. */
export const tamanho = d => 800 * (.66 + .34 * Math.max(0, Math.min(1, d / 3000)));
/** Pontos dos outros neste instante, para o placar das provas de nota. Sem gravação, cresce junto com a prova até a nota final. */
export const parciais = (turma, t, k) => turma.outros.map(o => { const q = o.trilho.em(t); return [o.nome, Math.max(0, Math.round(o.fim && !o.fim.fora && (k >= 1 || !q) ? o.fim.v * Math.min(1, k) : q?.[0] || 0))]; });
