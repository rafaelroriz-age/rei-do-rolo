// Pinta as fotos dos anúncios com o próprio carro do jogo. Cada foto é feita uma vez e guardada.
import { Surface, CLEAR } from '../motor/index.js';
import { hash } from '../jogos/comum.js';

const C = { align: 'center' };
/** cores de cada cenário: céu, fundo, chão, detalhe do chão */
const CENARIOS = { portao: [16, 15, 4, 3], rua: [25, 29, 2, 3], posto: [1, 9, 3, 2], grama: [26, 20, 21, 20], tarde: [12, 28, 2, 28], noite: [0, 1, 1, 0] };
export function criaFotos({ visual, get, pal }) {
  const cache = new Map(), perto = (r, g, b) => pal.nearest([r, g, b]), PELE = perto(214, 158, 118), SOMBRA = perto(170, 112, 82), noite = Uint8Array.from({ length: 256 }, (_, i) => { const q = pal.rgb[i]; return i === CLEAR || !q ? i : pal.nearest(q.map((v, k) => v * (k === 2 ? .5 : .34))); }), outroTom = Uint8Array.from({ length: 256 }, (_, i) => { const q = pal.rgb[i]; return i === CLEAR || !q ? i : pal.nearest(q.map(v => v * .62 + 52)); });
  const fundo = (s, cen, w, h, y) => {
    const [ceu, longe, chao, det] = CENARIOS[cen]; s.rect(0, 0, w, y, ceu);
    if (cen === 'portao') { for (let x = 0; x < w; x += 9) s.rect(x, 4, 1, y - 4, longe); s.rect(0, 3, w, 2, 17); s.rect(0, y >> 1, w, 1, longe); s.rect(w - 30, 0, 30, y, 5); s.rect(w - 30, 0, 1, y, 3); s.rect(w - 22, 10, 14, 12, 26); }
    if (cen === 'rua') { for (let i = 0, x = -4; x < w; i++) { const b = 20 + hash(i, 5) * 22 | 0, a = h * (.24 + hash(i, 6) * .3) | 0; s.rect(x, y - a, b, a, i & 1 ? longe : 28); for (let k = 0; k < a / 9 - 1; k++) for (let j = 0; j < b / 8 - 1; j++) s.rect(x + 3 + j * 8, y - a + 4 + k * 9, 3, 4, hash(i * 9 + j, k) > .5 ? 14 : 1); x += b + 2; } }
    if (cen === 'posto') { s.rect(0, 5, w, 12, longe); s.rect(0, 5, w, 2, 10); s.rect(0, 15, w, 2, 13); s.rect(w * .1, 17, 6, y - 17, 5); s.rect(w * .88, 17, 6, y - 17, 5); s.dither(0, 17, w, 14, 14, .3); const b = get('bomba'); if (b.h < y) s.sprite(b, w - b.w - 14, y - b.h + 4); }
    if (cen === 'grama') { s.dither(0, y - 14, w, 14, longe, .6); for (let x = 4; x < w; x += 34) { s.rect(x + 6, y - 14, 3, 14, 15); s.ball(x + 7, y - 20, 11, 10, [20, 21, 22]); } }
    if (cen === 'tarde') { s.dither(0, 0, w, y * .5, 28, .5); s.dither(0, y * .3, w, y * .5, 11, .35); s.ball(w * .74, y - 9, 13, 13, [13, 14, 7]); s.poly([[0, y], [w * .2, y - 15], [w * .42, y - 4], [w * .6, y - 12], [w, y - 3], [w, y]], longe); }
    s.rect(0, y, w, h - y, chao); s.dither(0, y, w, h - y, det, .3); s.rect(0, y, w, 1, det);
  };
  const cabe = (s, img, w, h, chao, o = {}) => { const k = Math.min(1, (w - 12) / img.w, (chao - 5) / img.h), a = img.w * k, b = img.h * k, x = Math.round((w - a) / 2), y = Math.round(chao - b); if (!o.semSombra) s.ellipse(w / 2, chao - 2, a * .47, 4, 0); if (k < 1 || o.map) s.stretch(img, x, y, a, b, o); else s.sprite(img, x, y, o); return [x, y, a, b]; };
  const dedo = (s, x, y) => { s.ball(x, y, 24, 17, [SOMBRA, PELE, PELE]); s.ball(x - 8, y - 6, 7, 5, [30, 7]); };
  const mao = (s, x, y) => { for (const i of [0, 1, 2]) { s.ball(x + 5 + (i & 1) * 2, y - 5 + i * 5, 13, 3.4, [SOMBRA, PELE, PELE]); s.rect(x - 6 + (i & 1) * 2, y - 6 + i * 5, 3, 2, 30); } };
  const farol = (s, x, y, cor) => { s.circle(x, y, 5, 0); s.circle(x, y, 4, cor); };
  function pinta(s, a, f, w, h) {
    const c = a.carro, chao = Math.round(h * .89), y = Math.round(h * .62), col = w / 3 * f.c + w / 6;
    if (f.v === 'frente' || f.v === 'lado' || f.v === 'tras' || f.v === 'catalogo') {
      const v = { catalogo: 'foto', frente: 'foto' }[f.v] || f.v, outro = f.p === 'outro' ? { ...c, cor: c.cor === 'vermelho' ? 'azul' : 'vermelho' } : c, img = visual.imagem(outro, v);
      if (f.v === 'catalogo') { s.clear(7); s.dither(0, y, w, h - y, 6, .5); } else fundo(s, f.cen, w, h, y);
      if (f.p === 'chassi') { s.ellipse(w / 2, chao - 2, img.w * .46, 4, 0); s.sprite(img, (w - img.w) / 2, chao - img.h - 1, { angle: .09 }); }
      else {
        if (f.p === 'vaza') { const o = get('oleo'); s.stretch(o, col - 30, chao - 9, 60, 17); }
        const [x, yy, a2, b] = cabe(s, img, w, h, chao); if (f.p === 'vaza') { s.ellipse(col, chao + 2, 26, 5, 0); s.ellipse(col - 6, chao + 1, 9, 2, 28); s.rect(col, chao - 7, 2, 4, 0); }
        if (f.p === 'massa') { const px = Math.round(Math.max(x + 14, Math.min(x + a2 - 48, col - 17))), py = Math.round(yy + b * .4); for (let j = py; j < yy + b * .78; j++) for (let i = px; i < px + 34; i++) { const q = img.pget(Math.round(i - x), Math.round(j - yy)); if (q !== CLEAR && pal.rgb[q] && Math.max(...pal.rgb[q]) > 60) s.pset(i, j, outroTom[q]); } }
        if (f.p === 'motor') for (const [i, q] of ['fumaca2', 'fumaca3', 'fumaca2'].entries()) { const m = get(q); s.sprite(m, 8 + i * 17, chao - m.h - i * 5 + 3, { solid: i === 1 ? 31 : 3 }); }
        if (f.p === 'placa') { s.rect(w / 2 - 15, chao - b * .42, 30, 11, 7); s.dither(w / 2 - 15, chao - b * .42, 30, 11, 4, .5); mao(s, w / 2 + 3, chao - b * .42 + 5); }
      }
      if (f.p === 'marca') s.text('CARROS DO JUCA.COM', w / 2, h - 27, 5, { ...C, scale: 2 }); if (f.v === 'catalogo') s.text('Imagem ilustrativa', w - 6, h - 9, 4, { align: 'right' });
    }
    if (f.v === 'painel') {
      s.clear(1); s.rect(0, 0, w, 14, 25); s.rect(0, 14, w, h, 31); s.rect(0, 14, w, 3, 3); s.ellipse(w / 2, h * .62, w * .41, h * .46, 0);
      for (const [x, k] of [[w * .28, .3], [w * .72, .62]]) { s.circle(x, h * .62, 27, 3); s.circle(x, h * .62, 25, 1); for (let i = 0; i <= 10; i++) { const q = 2.4 + i / 10 * 4.6; s.rect(x + Math.cos(q) * 21, h * .62 + Math.sin(q) * 21, 2, 2, i > 7 ? 11 : 6); } const q = 2.4 + k * 4.6; s.line(x, h * .62, x + Math.cos(q) * 18, h * .62 + Math.sin(q) * 18, 11); s.circle(x, h * .62, 3, 5); }
      const km = String(c.km / 1000 | 0).padStart(3, '0') + String(Math.floor(hash(a.id, 9) * 900) + 100), x0 = w / 2 - 24; s.rect(x0 - 3, h * .7 - 3, 54, 15, 3); [...km].forEach((n, i) => { const dy = f.p === 'km' ? [0, -3, 2, 0, 3, -2][i] : 0; s.rect(x0 + i * 8, h * .7 - 1, 7, 11, 0); s.text(n, x0 + 1 + i * 8, h * .7 + 1 + dy, f.p === 'km' && i < 2 ? 14 : 7); }); s.text('km', w / 2, h * .7 + 15, 5, C);
      const luz = f.p === 'eletrica'; farol(s, w / 2 - 18, h * .4, luz ? 13 : 2); farol(s, w / 2 - 6, h * .4, luz ? 11 : 2); farol(s, w / 2 + 6, h * .4, luz ? 13 : 2); farol(s, w / 2 + 18, h * .4, luz ? 12 : 20); if (luz && a.tipo !== 'honesto') { mao(s, w / 2 + 16, h * .36); }
    }
    if (f.v === 'banco') {
      s.clear(31); s.rect(0, 0, w, h * .3, 25); s.dither(0, h * .1, w, h * .2, 26, .4); s.rect(0, h * .3, w, 3, 2); s.rect(0, h * .84, w, h, 1); const b = get('p_banco'); s.stretch(b, w * .1, h * .12, 56, 70); s.stretch(b, w * .9 - 56, h * .12, 56, 70, { flipX: true });
      s.poly([[w / 2 - 16, h], [w / 2 - 10, h * .62], [w / 2 + 10, h * .62], [w / 2 + 16, h]], 2); s.line(w / 2, h * .8, w / 2 + 2, h * .46, 5); s.line(w / 2 + 1, h * .8, w / 2 + 3, h * .46, 4); s.circle(w / 2 + 2, h * .43, 5, 0); s.circle(w / 2 + 2, h * .43, 4, 3); if (f.p === 'cambio') { for (const q of [.5, .57, .64]) s.rect(w / 2 - 3, h * q, 10, 4, 13); s.rect(w / 2 - 3, h * .53, 10, 1, 17); }
      s.rect(w / 2 - 1, 0, 1, 12, 7); s.poly([[w / 2, 10], [w / 2 - 7, 24], [w / 2 + 7, 24]], 22);
    }
    if (f.v === 'roda') {
      fundo(s, f.cen, w, h, y); s.rect(0, 0, w, h * .34, 3); s.rect(0, h * .3, w, 3, 0); const freio = f.p === 'freio', img = get(f.p === 'pneu' ? 'p_careca' : freio ? 'p_freio' : 'p_roda'), z = Math.min(70, h * .8), x = (f.p ? col : w / 2) - z / 2; s.ellipse(x + z / 2, h - 5, z * .5, 5, 0); s.stretch(img, x, h - 5 - z, z, z * img.h / img.w);
      if (freio) for (let i = 0; i < 6; i++) s.line(x + z * .25 + i * 5, h - z * .75, x + z * .4 + i * 5, h - z * .35, 12); if (f.p === 'pneu') { s.dither(x + z * .15, h - z * .92, z * .28, z * .6, 5, .25); }
    }
    if (f.cen === 'noite') { for (let i = 0; i < s.px.length; i++) s.px[i] = noite[s.px[i]]; s.dither(0, 0, w, h, 0, .22); } if (f.dedo) dedo(s, w - 12, h - 8);
    if (f.letra) { s.text(f.letra, w / 2 + 1, h - (w > 160 ? 21 : 12) + 1, 0, { ...C, scale: w > 160 ? 2 : 1 }); s.text(f.letra, w / 2, h - (w > 160 ? 21 : 12), 11, { ...C, scale: w > 160 ? 2 : 1, outline: 7 }); }
    if (f.data) s.text('01/01/2009', w - 5, h - 11, 12, { align: 'right', outline: 0 });
  }
  const faz = (k, w, h, f) => { let q = cache.get(k); if (!q) { if (cache.size > 90) cache.clear(); cache.set(k, q = Surface.bake(w, h, f)); } return q; };
  return {
    foto: (a, f, w = 240, h = 88) => faz([a.id, a.carro.m, a.carro.cor, a.carro.km, f.v, f.p, f.cen, f.c, f.letra, w].join('|'), w, h, s => pinta(s, a, f, w, h)),
    dono: (c, o, w = 240, h = 88) => faz(['d', c.id, c.m, c.cor, c.pecas.join(), JSON.stringify(c.uso || 0), o.t, w].join('|'), w, h, s => pinta(s, { id: c.id, carro: c, tipo: 'dono' }, { v: 'frente', cen: o.cen || 'portao', c: 1, letra: o.letra }, w, h)),
  };
}
