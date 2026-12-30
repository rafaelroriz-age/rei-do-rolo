// Os dois jogos de festa: Leilão de envelope e "Aí tem resenha?". Tudo sai da semente, então todo aparelho vê os mesmos carros.
import { Rng } from '../motor/index.js';
import * as R from './regras.js';
import * as M from './memes.js';
import * as An from './anuncio.js';
import { criaFotos } from './fotos.js';
import { FX } from '../jogos/comum.js';
import { parciais, TINTA } from './turma.js';

export const VERBA = 60000, LOTES = 5, RODADAS = 5, PRAZO = 20 * 60, PRAZO_LEILAO = 90 * 60;
const base = semente => { const rng = new Rng(semente), g = R.novoJogo(rng); g.dinheiro = 24000; return { rng, g }; };
/** Os cinco lotes: um anúncio cada, mais o valor de verdade, que só aparece no fim. */
export function lotes(semente) {
  const { rng, g } = base(semente), l = []; for (let n = 0; l.length < LOTES && n < 900; n++) { const a = R.geraAnuncio(g, rng), m = R.MODELOS[a.carro.m]; if (a.tipo === 'sinal' || a.tipo === 'documento' || m.preco < 9000 || m.preco > 52000 || l.some(o => o.a.carro.m === a.carro.m)) continue; l.push({ a, m: a.carro.m, valor: Math.round(R.valor(a.carro) / 100) * 100 }); } return l;
}
/** lances: uma lista de cinco por jogador, ou null. Lance igual não leva ninguém. Devolve o lucro de cada um e quem ficou com o quê. */
export function apuraLeilao(semente, lances) {
  const lucros = lances.map(() => 0), l = lotes(semente).map((o, i) => { const v = lances.map(q => q && q.reduce((t, x) => t + x, 0) <= VERBA ? q[i] : 0), top = Math.max(0, ...v), quem = v.flatMap((x, j) => x === top ? [j] : []), dono = top > 0 && quem.length === 1 ? quem[0] : null; if (dono !== null) lucros[dono] += o.valor - top; return { m: o.m, dono, lance: top, valor: o.valor }; }); return { lucros, lotes: l };
}
/** limpo, resenha ou golpe. */
export const classe = a => a.tipo === 'sinal' || a.tipo === 'documento' ? 'golpe' : a.carro.defeitos.length || a.carro.kmReal ? 'resenha' : 'limpo';
export function anuncios(semente) { const { rng, g } = base(semente), l = []; while (l.length < RODADAS) { const quer = rng.pick(['limpo', 'resenha', 'golpe']); let a, n = 0; do a = R.geraAnuncio(g, rng); while (n++ < 400 && (classe(a) !== quer || quer === 'limpo' && (a.tipo !== 'honesto' || a.carro.doc.rodar || a.carro.doc.inventario) || l.some(o => o.carro.m === a.carro.m))); l.push(a); } return l; }

const RESP = [['limpo', 'Tá limpo'], ['resenha', 'Aí tem resenha'], ['golpe', 'É golpe']];
export function criaFesta({ E, cena, ui, titulo, painel, som, get, visual, cores: { VERDE, AMARELO, VERM, CINZA, AZUL, C } }) {
  const F = criaFotos({ visual, get, pal: E.screen.palette });
  /** Foto com setas para ver as outras. */
  const album = (s, a, i, muda) => { const fs = An.fotos(a), f = fs[i % fs.length]; s.sprite(F.foto(a, f), 8, 51); s.rect(8, 128, 240, 11, 1); s.text(`${i % fs.length + 1}/${fs.length} ${f.l || ''}`, 128, 130, 7, C); ui.button(10, 82, 24, 34, '<', () => muda((i + fs.length - 1) % fs.length), { cor: CINZA, nome: 'Foto anterior' }); ui.button(222, 82, 24, 34, '>', () => muda((i + 1) % fs.length), { cor: CINZA, nome: 'Próxima foto' }); };
  const relogio = (s, k) => { s.rect(8, 142, 240, 4, 0); s.rect(9, 143, 238 * Math.max(0, k), 2, k < .25 ? 11 : 13); };

  const resenha = ({ semente, turma, fim }) => {
    const l = anuncios(semente); let i = 0, foto = 0, t = 0, geral = 0, pontos = 0, acertos = 0, mostra = 0, sua = null, foi = false; const a = () => l[i];
    const responde = r => { if (mostra) return; const certo = classe(a()) === r; sua = r; if (certo) { acertos++; pontos += 100 + Math.round(50 * (1 - t / PRAZO)); } mostra = 1; E.sfx(certo ? FX.coin : FX.hurt); };
    const cn = cena(s => {
      s.clear(1); titulo(s, `Anúncio ${i + 1} de ${RODADAS}`); const q = a(), certo = classe(q), pf = An.perfil(q); album(s, q, foto, n => { foto = n; som('step'); }); relogio(s, 1 - t / PRAZO); s.text(R.MODELOS[q.carro.m].nome, 10, 152, 7); s.text(R.reais(q.pede), 246, 152, 22, { align: 'right' }); s.text(`${q.carro.km / 1000 | 0} mil km`, 10, 164, 5); s.text('Tabela ' + R.reais(R.MODELOS[q.carro.m].preco), 246, 164, 5, { align: 'right' }); ui.text(q.texto, 10, 178, 236, 6); s.text(`${q.nome}, ${pf.desde}`.slice(0, 40), 10, 226, 5); s.text(pf.nota ? `Nota ${pf.nota} em ${pf.vendas} venda${pf.vendas > 1 ? 's' : ''}` : 'Sem nota nenhuma', 10, 238, 5);
      if (!mostra) RESP.forEach(([k, n], j) => ui.button(6, 256 + j * 40, 244, 36, n, () => responde(k), { cor: [VERDE, AMARELO, VERM][j] }));
      else { const ok = sua === certo; painel(s, 6, 256, 244, 116, ok ? 20 : 9, ok ? 22 : 11); s.text(ok ? 'Acertou!' : sua ? 'Errou!' : 'Dormiu no ponto!', 128, 264, 7, { ...C, scale: 2, outline: 0 }); s.text('Era: ' + RESP.find(o => o[0] === certo)[1], 128, 286, 14, C); ui.text(certo === 'limpo' ? 'Carro sem defeito nenhum. Existe!' : An.descricao(q).at(-1), 14, 300, 228, 7, { ...C, lead: 10 }); }
      s.text(`${pontos} pontos`, 8, 384, 13); s.text(`${acertos} certo${acertos === 1 ? '' : 's'}`, 248, 384, 6, { align: 'right' }); parciais(turma, geral, 0.5).slice(0, 5).forEach(([n, v], j) => s.text(`${n} ${v}`, 8 + j % 2 * 124, 398 + (j >> 1) * 12, TINTA[turma.outros[j].cor] ?? 6));
    }, { tipo: 'resenha', corte: 252, update() { geral++; if (foi) return; turma.passo(geral, [pontos], (i + (mostra ? 1 : 0)) / RODADAS); if (mostra) { if (++mostra > 170) { mostra = 0; sua = null; t = 0; foto = 0; if (++i >= RODADAS) { i = RODADAS - 1; mostra = 1; foi = true; turma.fecha(geral, [pontos]); E.go(fim({ v: pontos })); } } } else if (++t >= PRAZO) { t = PRAZO; responde(null); } } }); cn.dep = { responde, get certo() { return classe(a()); }, get livre() { return !mostra; } }; return cn;
  };

  const leilao = ({ semente, turma, fim }) => {
    const l = lotes(semente), lances = l.map(() => 0); let i = 0, foto = 0, t = 0, foi = false; const gasto = () => lances.reduce((a, b) => a + b, 0), poe = v => { lances[i] = Math.max(0, Math.min(lances[i] + v, VERBA - gasto() + lances[i])); som('step'); }, fecha = () => { if (foi) return; foi = true; E.sfx(FX.power); E.go(fim({ l: [...lances] })); };
    const cn = cena(s => {
      const { a } = l[i], c = a.carro; s.clear(1); titulo(s, `Lote ${i + 1} de ${LOTES}: ${R.MODELOS[c.m].nome}`); album(s, a, foto, n => { foto = n; som('step'); }); relogio(s, 1 - t / PRAZO_LEILAO); s.text('Tabela ' + R.reais(R.MODELOS[c.m].preco), 10, 152, 7); s.text(`${c.km / 1000 | 0} mil km`, 246, 152, 5, { align: 'right' }); ui.text(a.texto, 10, 166, 236, 6);
      l.forEach((o, j) => { const x = 6 + j * 49; ui.button(x, 212, 47, 34, `${j + 1}\n${lances[j] ? (lances[j] / 1000).toString().replace('.', ',') + ' mil' : '-'}`, () => { i = j; foto = 0; som('step'); }, { cor: j === i ? AMARELO : lances[j] ? VERDE : CINZA, nome: 'Lote ' + (j + 1) }); });
      s.text('Seu lance secreto', 128, 256, 5, C); s.text(R.reais(lances[i]), 128, 268, 13, { ...C, scale: 2, outline: 0 }); [['+500', 500], ['+2 mil', 2000], ['+5 mil', 5000]].forEach(([n, v], j) => ui.button(6 + j * 82, 290, 80, 30, n, () => poe(v), { cor: VERDE, off: gasto() + 500 > VERBA })); ui.button(6, 324, 121, 26, '-500', () => poe(-500), { cor: CINZA, off: !lances[i] }); ui.button(129, 324, 121, 26, 'Zerar', () => poe(-1e6), { cor: CINZA, off: !lances[i] });
      s.text('Verba livre ' + R.reais(VERBA - gasto()), 128, 358, 22, C); ui.text('O maior lance leva e empate não leva. Lucro é o valor real menos o lance.', 8, 371, 240, 5, C); ui.button(6, 400, 244, 34, 'Entregar o envelope', fecha, { cor: AZUL });
    }, { tipo: 'envelope', corte: 250, update() { t++; if (foi) return; turma.passo(t, [0], t / PRAZO_LEILAO); if (t >= PRAZO_LEILAO) fecha(); } }); cn.dep = { lances, fecha }; return cn;
  };
  return { resenha, leilao };
}
