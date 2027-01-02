// A aposta entre amigos. O dinheiro é o do jogo salvo: sai quando a pessoa topa, fica na mesa (g.mesa) e volta como prêmio ou devolução.
export const APOSTAS = [0, 100, 500, 1000, 5000, 20000], TETO_APOSTA = 1e6;
/** Quem ganhou leva tudo; empate divide; se ninguém terminou, cada um recebe o seu de volta. Devolve { id: valor }. */
export function reparte(aposta, ids, ordem) { const um = ordem.filter(r => r.pos === 1 && !r.fora).map(r => r.id); if (!aposta) return {}; if (!um.length) return Object.fromEntries(ids.map(i => [i, aposta])); const v = Math.floor(aposta * ids.length / um.length); return Object.fromEntries(um.map(i => [i, v])); }
/**
 * Deixa a mesa do jogo salvo de acordo com a sala. S: a sala, ou null. Devolve null se nada mudou, ou { tipo: 'pos'|'ganhou'|'perdeu'|'volta', v }.
 * Quem fecha o jogo no meio da disputa perde a aposta; quem só tinha topado recebe de volta.
 */
export function acerta(g, S, caiu = false) {
  if (!g) return null; const q = g.mesa, tira = (tipo, v) => { delete g.mesa; if (tipo !== 'perdeu') g.dinheiro += v; if (g.dinheiro >= 1e5) g.metas.cem = true; return { tipo, v }; };
  if (!S || q && q.sala !== S.chave) return q ? q.foi && !caiu ? tira('perdeu', q.v) : tira('volta', q.v) : null; if (!S.conectado || S.eu < 0) return null; const r = S.s.rua;
  if (q) { const p = S.s.pagos.find(o => o.n === q.n); if (p) { const v = p.premio[S.eu] || 0; return v ? tira(v === q.v && !p.ordem.some(o => !o.fora) ? 'volta' : 'ganhou', v) : tira('perdeu', q.v); } if (r?.n === q.n && r.ids.includes(S.eu)) { if (r.fase === 'corre' && !q.foi) { q.foi = 1; return { tipo: 'foi', v: 0 }; } return null; } return tira('volta', q.v); }
  if (r?.aposta && r.ids.includes(S.eu)) { g.dinheiro -= r.aposta; g.mesa = { sala: S.chave, n: r.n, v: r.aposta }; if (r.fase === 'corre') g.mesa.foi = 1; return { tipo: 'pos', v: r.aposta }; } return null;
}
