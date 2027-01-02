// O menu do jogo é a cidade vista do alto: cada opção é um lugar. Toque no lugar, arraste para olhar em volta, ou use as setas e o A.
import { LUGARES, CIDADE, MEIO, Transito, malhaChao, malhaCasas } from './bairro.js';
import { Surface, Rng, clamp } from '../motor/index.js';
import { MODELOS } from './regras.js';

export const TEMA_HORA = ['cidade', 'poente', 'avenida', 'avenida'], HORAS = ['manhã', 'tarde', 'noite', 'madrugada'];
const COR_PLACA = { pista: [10, 7], viaduto: [28, 13], marcas: [24, 7], leilao: [9, 14], autoescola: [20, 7], posto: [10, 7], oficina: [24, 14], feirao: [24, 14], correio: [24, 13], corre: [0, 13], boteco: [20, 14], garagem: [15, 14] };
let letreiros = null;
/** Placas com o nome de cada lugar, presas na fachada. */
export const placas = () => letreiros ??= CIDADE.placas.map(([k, t, x, y, z]) => { const w = t.length * 6 + 5, img = Surface.bake(w, 13, s => { s.rect(0, 0, w, 13, 0); s.rect(1, 1, w - 2, 11, COR_PLACA[k][0]); s.text(t, 3, 3, COR_PLACA[k][1]); }); const W = Math.min(5.4, w * .062); return { img, x, y, z, w: W, h: W * 13 / w, giro: 0, preso: true, brilha: true }; });
/** Ensina a cidade ao mundo 3D. Só monta as malhas na primeira vez. */
export const ensina = m => { m.modela('cidadeChao', malhaChao); m.modela('cidadeCasas', malhaCasas); };
export const enfeites = [...CIDADE.enfeites.map(([k, x, z, e, a]) => [k, x, .05, z, a, e]), ...CIDADE.postes.map(([x, z, d]) => ['poste', x, .06, z, d ? Math.PI / 2 : 0, .8])];
export const focos = CIDADE.postes.map(([x, z, d]) => d ? [x, 0, z - .95, 2.6] : [x - .95, 0, z, 2.6]);
/** Carros parados nas vagas: mudam a cada dia. */
export const parados = dia => { const r = new Rng(dia * 977 + 5), ms = Object.keys(MODELOS).filter(m => m !== 'via' && m !== 'lim' && m !== 'big'); return CIDADE.vagas.map(([, x, z, a]) => ({ c: { m: r.pick(ms), pecas: [], cor: r.pick([null, null, 'azul', 'vermelho', 'preto', 'branco']), defeitos: [] }, x, z, a, y: .06 })); };
export const frota = (n, r) => Array.from({ length: n }, () => ({ m: r.pick(['h1', 'c4', 'h3', 'x8', 'k9', 'u8', 'p9', 'x9', 'tax', 'per', 'pic', 'van', 'r6', 'n1', 'n2', 'r9', 'k0', 'lig']), pecas: [], cor: r.pick([null, null, 'azul', 'vermelho', 'verde', 'branco', 'preto', 'amarelo']), defeitos: [] }));

/**
 * k: { E, ui, som, vai, cores }. x: { hora, dia, dinheiro, rep, sono, carro, onde, lugares(), faixa(), aviso(), barra(), guia() }.
 * lugares() → { id: { t, nome, sub, f, off, cor, aviso } }. barra() → botões de baixo [{ t, f, cor, off, nome }].
 */
export function mapa(k, x) {
  const { E, ui, som, vai, cores: { CINZA } } = k, m = E.screen.mundo, larga = () => E.w > 300, r = new Rng(x.dia() * 31 + 7), tr = new Transito(r, frota(16, r)); ensina(m);
  let recado = null, t = 0, px = 0, pz = 0, dedo = null, indo = null, na = null, parada = null, diaP = -1; for (let i = 0; i < 40; i++) tr.passo();
  const R = 190, lente = () => { const L = larga(), z = indo ? 1 + (indo.t / 20) ** 2 * 1.6 : 1, q = (L ? 2.4 : 3.72) * z, y0 = L ? 137 : 203, cy = R * (L ? .62 : .74), cx = px + Math.sin(t * .004) * .8, cz = pz + (L ? 1 : 0); return { q, cam: { x: cx, y: cy, z: cz - R, yaw: 0, foco: q * R, hz: y0 - cy * q } }; };
  const cena = {
    tipo: 'cidade', init() { E.screen.palette.reset(); E.sound.play(x.musica); }, resize() {}, get indo() { return !!indo; },
    update() {
      t++; tr.passo(); ui.place = z => z; if (x.sala?.()) return; if (indo) { const l = LUGARES[indo.id]; px += (l.x - px) * .16; pz += (l.z - pz) * .16; if (++indo.t > 20) { const f = indo.f; indo = null; vai(f()); } return; }
      const p = [...E.input.points.entries()][0]; if (!p) dedo = null; else if (!dedo || dedo.id !== p[0]) dedo = { id: p[0], x: p[1].x, y: p[1].y, arrasta: !ui.zones.some(z => p[1].x >= z.x && p[1].y >= z.y && p[1].x < z.x + z.w && p[1].y < z.y + z.h) }; else if (dedo.arrasta) { const { q } = lente(); px = clamp(px - (p[1].x - dedo.x) / q, -34, 34); pz = clamp(pz + (p[1].y - dedo.y) / q / (larga() ? .62 : .74), -30, 30); dedo.x = p[1].x; dedo.y = p[1].y; } ui.update();
    },
    draw(s) {
      const w = s.w, h = s.h, ajuda = x.guia(), hora = x.hora(), noite = hora > 1, { cam } = lente(); if (diaP !== x.dia()) parada = parados(diaP = x.dia()); ui.begin(s);
      const eu = x.carro(), o = x.onde(), l = x.lugares(); na = m.livre(s, { cam, tema: TEMA_HORA[hora], alcance: [900, 1400], longe: 900, perto: 40, claro: noite ? 1.3 : 0, sil: 14, fixas: ['cidadeChao'], inteiros: ['cidadeCasas'], objetos: enfeites, figuras: placas(), focos, carros: [...tr.l.map(c => ({ c: c.carro, x: c.x, z: c.z, a: c.a, e: 1.5, tom: 2 })), ...parada, ...(eu ? [{ c: eu, x: o.x, z: o.z, a: o.a, e: 1.8, tom: 2.4, eu: 1 }] : [])] }) || (() => [w / 2, h / 2, 1]);
      if (eu) { const [a, b] = na(o.x, 1.4, o.z), y = b - 7 + Math.sin(t * .12) * 1.5; s.poly([[a - 4, y - 5], [a + 4, y - 5], [a, y]], 0); s.poly([[a - 3, y - 5], [a + 3, y - 5], [a, y - 1]], 13); }
      const ids = Object.keys(l).sort((a, b) => LUGARES[b].z - LUGARES[a].z), lim = larga() ? 8 : 4, A = larga() ? 14 : 17; for (const id of ids) { const q = l[id], g = LUGARES[id], [sx, sy] = na(g.x, 2.2, g.z + 3), W = q.t.length * 6 + 9, X = Math.round(clamp(sx - W / 2, lim, w - W - lim)), Y = Math.round(sy - A); if (Y < 26 || Y > h - 52) continue; s.rect(Math.round(sx), Y + A - 3, 1, 8, 0); const pula = q.aviso && !q.off && t % 60 < 8 ? 2 : 0; ui.button(X, Y - pula, W, A, q.t, () => { som({ duty: .5, f: [520, 700], t: .05, v: .12 }); indo = { id, f: q.f, t: 0 }; }, { cor: q.cor || CINZA, off: q.off, nome: q.nome || q.t }); if (q.off) ui.zone(X, Y, W, A, () => { som('hurt'); recado = { t: `${q.t}: ${q.sub.toLowerCase()}`, d: 150 }; }); else if (q.aviso) s.text(q.sub, clamp(sx, q.sub.length * 3 + 2, w - q.sub.length * 3 - 2), Y + A + 1, 14, { align: 'center', outline: 0 }); }
      // topo
      if (ajuda) { s.rect(0, 0, w, 24, 13); s.rect(0, 24, w, 1, 10); ui.text(ajuda.texto, 5, 3, w - 70, 0, { lead: 10 }); s.text(x.dinheiro(), w - 5, 8, 9, { align: 'right' }); } else { s.rect(0, 0, w, 24, 1); s.rect(0, 24, w, 1, 3); s.text(x.dinheiro(), 6, 8, x.devendo() ? 11 : 13); s.text(`Dia ${x.dia()} ${HORAS[hora]}`, larga() ? w / 2 : 176, 8, 6, { align: 'center' }); if (x.sono()) s.text('Zz', 104, 8, E.frame >> 4 & 1 ? 13 : 14); s.text('♥' + x.rep(), w - 6, 8, x.rep() < 30 ? 11 : 22, { align: 'right' }); }
      const f = !ajuda && x.faixa(); if (f) { s.rect(0, 25, w, 13, f.fundo); s.text(f.t, w / 2, 28, f.cor, { align: 'center' }); } const av = !ajuda && x.aviso(); if (av) { s.rect(0, f ? 38 : 25, w, 13, av.fundo); s.text(av.t, w / 2, f ? 41 : 28, 7, { align: 'center' }); if (av.f) ui.zone(0, f ? 38 : 25, w, 13, () => vai(av.f())); }
      const b = x.barra(), y = h - 35, W = Math.min(110, (w - 8 - (b.length - 1) * 4) / b.length), x0 = (w - W * b.length - (b.length - 1) * 4) / 2; b.forEach((q, i) => ui.button(Math.round(x0 + i * (W + 4)), y, Math.floor(W), 31, q.t, q.f, { cor: q.cor || CINZA, off: q.off, nome: q.nome || q.t })); x.faixaSala?.(s); if (recado && --recado.d > 0) s.text(recado.t, w / 2, y - 11, 11, { align: 'center', outline: 0 }); else if (t < 260 && !ajuda) s.text(larga() || E.input.touched ? 'Toque num lugar. Arraste para olhar' : 'Escolha um lugar', w / 2, y - 11, 14, { align: 'center', outline: 0 });
    },
  }; return cena;
}
