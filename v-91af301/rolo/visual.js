// Pintura e peças visíveis dos carros: tudo é feito uma vez sobre o sprite original e guardado.
import { Surface, CLEAR } from '../motor/index.js';
import { MODELOS, NACIONAIS, NOVOS, foto, preparado } from './regras.js';
import { codigoVisual, TUNING } from './tuning.js';
import { volume, gira, CAMERA } from './volume.js';
import { FEITOS, KIT, usaPaleta, rodasDe } from './carrocerias.js';

/** Cores da oficina: [nome, matiz, saturação, ajuste de brilho]. Matiz null = sem cor. */
export const TINTAS = {
  vermelho: ['Vermelho', 2, .72, 0], laranja: ['Laranja', 26, .88, .04], amarelo: ['Amarelo', 45, .9, .06], verde: ['Verde', 145, .55, -.04], azul: ['Azul', 214, .62, 0], roxo: ['Roxo', 266, .42, -.06], branco: ['Branco', null, .03, .34], preto: ['Preto', null, .06, -.26],
};
// Lataria que a contagem de cores não acerta sozinha.
const CORPO = { x8: 'claro', k0: 'claro', k1: 'claro', p9: 150, e9: 150, pa: 'bege', u8: 'bege', h5: 'cinza', s3: 262, c4: 'bege', c1: 214, j6: 'claro', n2: 'cinza', n3: 'claro', n4: 'claro', n5: 'claro', n6: 'bege', t2: 145, t4: 'claro', t5: 'escuro', t6: 'claro', t7: 172, t9: 'claro', t10: 'bege', m3: 'claro', m6: 25, m7: 'claro', m8: 2, m9: 150, m10: 2, m12: 'cinza' };
// Carros vermelhos: a lanterna de trás tem a cor da lataria e não pode ser pintada junto. [x, y, largura, altura] em fração.
const LANTERNA = { x9_tras: [.045, .45, .13, .17], e8_tras: [.05, .47, .30, .11] };
const JA_TEM_ASA = new Set(['s1', 's2', 's3', 's5', 'c2', 'h2', 'h4', 'h5', 'gts', 'dra', 't4', 't6', 't9', 't12', 'm8', 'm9', 'm10']);

const hsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const a = Math.max(r, g, b), i = Math.min(r, g, b), l = (a + i) / 2, d = a - i; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)), h = a === r ? ((g - b) / d + 6) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
const rgb = (h, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(h / 60 % 2 - 1)), m = l - c / 2, q = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60) % 6]; return q.map(v => (v + m) * 255); };
const perto = (a, b) => Math.abs((a - b + 540) % 360 - 180);

export function criaVisual(folha, pal) {
  usaPaleta(pal); const prontos = new Map();
  // Os carros montados em carrocerias.js nascem aqui, na primeira vez que alguém pede o desenho deles.
  const get = nome => { const [m, v] = nome.split('_'); return FEITOS[m] && (v === 'lado' || v === 'tras') ? montado(m, v, FEITOS[m].cor) : folha(nome); };
  /** Desenho de um carro montado, já saindo da cor pedida: primeiro a tinta no carro de origem, depois os cortes. */
  const montado = (m, v, tinta) => { const k = m + v + tinta; if (prontos.has(k)) return prontos.get(k); const q = FEITOS[m]; let b = q.de && folha(q.de + '_' + v); if (b && tinta) b = pinta(q.de + '_' + v, b, tinta); const img = q[v] ? q[v](b, folha) : b; prontos.set(k, img); return img; };
  // nestes a tinta vem por último, porque partes do desenho original mudam de cor na montagem
  const PINTA_DEPOIS = new Set(['alv', 'via', 'van']);
  /** Foto de anúncio tirada do próprio volume, para os carros que não têm uma na folha. */
  const daFrente = c => { const { incl, a, k } = cameraDe(c.m); return apara(gira(volumeDe(c), a, { pal, incl, escala: k })); };
  const apara = i => { let a = i.w, b = 0, c = i.h, d = 0; for (let y = 0; y < i.h; y++) for (let x = 0; x < i.w; x++) if (i.px[y * i.w + x] !== CLEAR) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return Surface.bake(b - a + 1, d - c + 1, s => s.sprite(i, -a, -c)); };
  const cameraDe = m => { const c = CAMERA[FEITOS[m]?.de || m]; return c ? { a: c[0], incl: c[1], k: Math.min(c[2], 108 / (get(m + '_lado').w * Math.cos(c[0]) + 40 * Math.sin(c[0]) * 1.4)) } : { a: .8, incl: .18, k: .82 }; };
  const vols = new Map(), espelha = i => Surface.bake(i.w, i.h, s => s.sprite(i, 0, 0, { flipX: true }));
  /** Foto do carro preparado virada para a direita, como as outras. */
  const fotoPrep = c => { const n = c.m + '_prep', k = n + '|dir|' + (c.cor || ''); if (!prontos.has(k)) prontos.set(k, espelha(c.cor ? pinta(n, get(n), c.cor) : get(n))); return prontos.get(k); };
  /** Volume do carro com a pintura e as peças dele; a frente e o capô vêm da foto do carro de origem. */
  const volumeDe = c => {
    const k = chave(c); if (vols.has(k)) return vols.get(k); const m = c.m, q = FEITOS[m], tinta = c.cor || q?.cor, kit = c.m !== 'alv' && !NOVOS.includes(c.m) && preparado(c), sem = { ...c, semAsa: true, pecas: c.pecas.filter(p => p !== 'p_aerofolio') }, lado = imagem(sem, 'lado', c), tras = imagem(sem, 'tras', c); let b = q ? q.de : m, tex = null, cam = null;
    if (m === 'alv') { const n = c.pecas.length > 1 ? 'tunado' : 'alvorada', o = folha(n); tex = Surface.bake(o.w, o.h, s => s.sprite(o, 0, 0, { flipX: true })); if (tinta) tex = pinta(n, tex, tinta); cam = [...CAMERA[n], folha('c2_lado').w, 0]; }
    else if (kit) { tex = fotoPrep(c); cam = [...CAMERA[m + '_prep'], folha(m + '_lado').w, 0]; }
    else if (b) { tex = folha(b + '_foto'); if (tinta) tex = pinta(b + '_foto', tex, tinta); cam = [...CAMERA[b], folha(b + '_lado').w, q?.sobe || 0]; }
    if (cam && c.pecas.includes('p_rebaixa') && !kit) cam[7] -= 3; const v = volume(lado, tras, pal, tex, cam, kit && !!KIT[m].asa || c.pecas.includes('p_aerofolio') && !JA_TEM_ASA.has(m) && m !== 'alv'); if (vols.size > 24) vols.delete(vols.keys().next().value); vols.set(k, v); return v;
  };
  const chave = c => c.m + '|' + (c.cor || '') + '|' + ['p_aerofolio', 'p_slick', 'p_rebaixa'].map(p => +c.pecas.includes(p)).join('') + codigoVisual(c.pecas) + (preparado(c) ? 't' : '') + (c.semAsa ? 's' : '') + marcas(c).join('');
  const H = pal.rgb.map(c => c && hsl(c)), cache = new Map(), corpos = new Map();
  /** Qual é a cor da lataria neste sprite: um matiz, ou null para carro branco, prata ou bege. */
  const corpo = (nome, img) => {
    if (corpos.has(nome)) return corpos.get(nome); const id = nome.split('_')[0], fixo = FEITOS[id] ? null : CORPO[id]; if (fixo) { corpos.set(nome, fixo); return fixo; } const n = new Float32Array(36); let tot = 0;
    for (const c of img.px) if (c !== CLEAR) { tot++; const [h, s, l] = H[c]; if (s > .34 && l > .14 && l < .85) n[h / 10 | 0]++; }
    let b = 0, bv = 0; for (let i = 0; i < 36; i++) { const v = n[i] + n[(i + 1) % 36] + n[(i + 35) % 36]; if (v > bv) { bv = v; b = i; } } const r = bv / tot > .16 ? b * 10 + 5 : null; corpos.set(nome, r); return r;
  };
  const pinta = (nome, img, tinta) => {
    const m = corpo(nome, img), [, h, s, k] = TINTAS[tinta], tabela = vidro => Uint8Array.from({ length: 256 }, (_, c) => {
      const q = H[c]; if (!q || c === CLEAR) return c; const [ch, cs, cl] = q, croma = cs * (1 - Math.abs(2 * cl - 1)); let l;
      if (m === 'claro') { if (cl < .7 ? croma > .3 || croma > .05 && Math.abs(ch - 215) > 50 : croma > (Math.abs(ch - 215) < 50 ? .6 : .16)) return c; if (cl < (!vidro ? .4 : nome.endsWith('tras') ? .52 : .62)) return c; l = h === null ? cl + (k > 0 ? .08 : -.5) : .1 + cl * .5 + k; } else if (m === 'cinza') { if (croma > .13 || cl < .24 || cl > .62) return c; l = h === null ? cl + (k > 0 ? .4 : -.14) : cl * 1.15 + .04 + k; } else if (m === 'escuro') { if (cl < .07 || cl > .34 || croma > .12) return c; l = h === null ? cl + (k > 0 ? .55 : -.04) : cl * 1.5 + .13 + k; } else if (m === 'bege') { const [r, , b] = pal.rgb[c]; if (r - b < (cl > .6 ? 1 : 7) || cl < .2 || croma > .3) return c; l = h === null ? cl + (k > 0 ? .1 : -.45) : cl * .85 + k; } else if (m === null) { if (croma > .15 || cl < .47) return c; l = h === null ? cl + (k > 0 ? .05 : -.52) : .2 + (cl - .47) * .95 + k; } else { if (perto(ch, m) > (m === 262 ? 34 : 24) || cs < (m === 262 ? .1 : .24) || cl < .08) return c; l = cl + (m === 150 && cl > .14 ? .1 : 0) + k * (h === null && k > 0 ? 1 : .9) + (m === 262 ? .12 : 0); }
      return pal.nearest(rgb(h ?? 220, s, Math.max(.05, Math.min(.96, l))));
    }), map = tabela(false);
    const alto = m === 'claro' ? tabela(true) : m === 'bege' ? Uint8Array.from({ length: 256 }, (_, c) => { const q = H[c]; return q && c !== CLEAR && map[c] === c && q[2] > .66 ? pal.nearest(rgb(h ?? 220, s, Math.max(.05, Math.min(.94, h === null ? q[2] + (k > 0 ? .1 : -.5) : q[2] * .85 + k)))) : map[c]; }) : null;
    return Surface.bake(img.w, img.h, d => { d.sprite(img, 0, 0, { map }); if (alto) for (let o = 0, n = Math.round(img.h * (m !== 'claro' ? .5 : nome.endsWith('tras') ? .37 : .46)) * img.w; o < n; o++) { const c = img.px[o]; if (c !== CLEAR) d.px[o] = alto[c]; }
      if (m === 'escuro') for (let o = Math.round(img.h * .74) * img.w; o < img.px.length; o++) d.px[o] = img.px[o];
      const z = LANTERNA[nome]; if (z) for (const lado of [0, 1]) for (let y = Math.round(z[1] * img.h) - 1; y <= (z[1] + z[3]) * img.h + 1; y++) for (let x = Math.round(z[0] * img.w); x <= (z[0] + z[2]) * img.w; x++) { const X = lado ? img.w - 1 - x : x; d.pset(X, y, img.pget(X, y)); }
      // carro claro: o aro tem a cor da lataria, então volta ao que era
      const v = nome.slice(3); if ((m === 'claro' || m === 'escuro') && v !== 'tras') for (const [cx, cy, rx, ry] of rodas(nome.split('_')[0], img, v === 'lado' ? v : 'foto', nome)) for (let y = -ry | 0; y <= ry; y++) for (let x = -rx | 0; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 < .8) { const X = Math.round(v === 'prep' ? img.w - 1 - cx : cx) + x, Y = Math.round(cy) + y; if (img.pget(X, Y) !== CLEAR) d.pset(X, Y, img.pget(X, Y)); } });
  };
  /** Rodas na imagem: [cx, cy, rx, ry]. Na foto, a posição vem da câmera medida. */
  const rodas = (m, img, vista, cam = m) => { const rs = rodasDe(m); if (vista === 'lado') return rs.map(([x, y, r]) => [x, y, r, r]); const L0 = get(m + '_lado'), [a, inc, kx, ky, x0, y0] = CAMERA[cam] || CAMERA[m], ca = Math.cos(a), sa = Math.sin(a), z = get(m + '_tras').w * L0.h / get(m + '_tras').h / 2 - 5; const recua = NACIONAIS.includes(m) ? 7 : 0; return rs.map(([x, y, r]) => { const u = x - L0.w / 2; return [((u * ca - z * sa) - x0) * kx - recua, ((u * sa + z * ca) * Math.sin(inc) - (L0.h - 1 - y) * Math.cos(inc) - y0) * ky, r * ca * kx, r * ky]; }); };
  const frio = c => { const q = pal.rgb[c]; return q && q[0] - q[2] < 9; };
  /** Ajusta o centro calculado para o aro de verdade: onde há mais cinza claro. */
  const centra = (img, [cx, cy, rx, ry]) => { let b = -1, m = [cx, cy]; for (let v = -4; v <= 4; v++) for (let u = -7; u <= 7; u++) { let n = 0; for (let y = -ry * .6 | 0; y <= ry * .6; y++) for (let x = -rx * .6 | 0; x <= rx * .6; x++) { const c = img.pget(Math.round(cx + u + x), Math.round(cy + v + y)), q = H[c]; if (q && q[1] < .25 && q[2] > .3 && frio(c)) n++; } n -= (Math.abs(u) + Math.abs(v)) * .4; if (n > b) { b = n; m = [cx + u, cy + v]; } } return m; };
  const OURO = [15, 17, 12, 13, 14], veste = (img, c, vista) => {
    const asa = c.pecas.some(k => k === 'p_aerofolio' || TUNING[k]?.slot === 'asa') && !JA_TEM_ASA.has(c.m), dourada = c.pecas.includes('p_slick') && !preparado(c) && vista !== 'tras' && c.m !== 'c2' && c.m !== 'via', sobe = asa ? 9 : 0; if (!asa && !dourada) return img; const dx = asa ? 4 : 0;
    return Surface.bake(img.w + dx, img.h + sobe, s => {
      s.sprite(img, dx, sobe);
      if (dourada) for (const r0 of rodas(c.m, img, vista)) { const [rx, ry] = r0.slice(2), [cx, cy] = vista === 'foto' ? centra(img, r0) : r0; for (let y = -ry | 0; y <= ry; y++) for (let x = -rx - 1 | 0; x <= rx + 1; x++) if ((x / rx) ** 2 + (y / ry) ** 2 < .62) { const X = Math.round(cx) + x + dx, Y = Math.round(cy) + y + sobe, v = s.pget(X, Y); if (v === CLEAR || !H[v]) continue; const [, cs, l] = H[v]; if (cs < .3 && l > .2 && frio(v)) s.pset(X, Y, OURO[Math.min(4, Math.floor((l - .2) * 6) + 1)]); } }
      if (asa) {
        const topo = x => { for (let y = 0; y < img.h; y++) if (img.pget(x, y) !== CLEAR) return y + sobe; return img.h; };
        if (vista === 'tras') { const y = sobe + Math.round(img.h * .3) - 6, x0 = Math.round(img.w * .08), w = Math.round(img.w * .84); s.rect(x0 + w * .2 + dx, y + 3, 3, 8, 0); s.rect(x0 + w * .8 - 3 + dx, y + 3, 3, 8, 0); s.rect(x0 + dx, y, w, 4, 0); s.rect(x0 + 1 + dx, y + 1, w - 2, 1, 31); s.rect(x0 + dx, y - 2, 2, 7, 0); s.rect(x0 + w - 2 + dx, y - 2, 2, 7, 0); }
        else { const a = Math.round(img.w * .07), b = Math.round(img.w * .15), y = Math.min(topo(a), topo(b)) - 5; s.rect(a + dx, y + 3, 2, topo(a) - y, 0); s.rect(b + dx, y + 3, 2, topo(b) - y, 0); s.poly([[0, y + 1], [b + dx + 6, y - 1], [b + dx + 6, y + 2], [0, y + 5]], 0); s.line(2, y + 2, b + dx + 4, y, 31); }
      }
    });
  };
  /** Rebaixado: a carroceria desce sobre as rodas, que ficam onde estavam. */
  const baixa = (img, c, vista, dx) => Surface.bake(img.w, img.h, s => { s.sprite(img, 0, 3); if (vista === 'tras') { for (let o = (img.h - 7) * img.w; o < img.px.length; o++) s.px[o] = img.px[o]; return; } for (const [cx, cy, rx, ry] of rodas(c.m, img, vista)) { const X = cx + dx, Y = cy + img.h - (get(vista === 'foto' ? foto(c) : c.m + '_' + vista).h); for (let y = Math.floor(Y - ry * .55); y <= Y + ry + 1; y++) for (let x = Math.floor(X - rx - 1); x <= X + rx + 1; x++) if (((x - X) / (rx + .8)) ** 2 + ((y - Y) / (ry + .8)) ** 2 <= 1) { const q = img.pget(x, y); if (q !== CLEAR) s.pset(x, y, q); } } });
  /** Preparação dos nacionais: rodas, adesivos e aerofólio iguais aos da foto, no desenho de lado e no de costas. */
  const AROS = { ouro: OURO, branca: [150, 178, 204, 226, 244].map(v => pal.nearest([v, v, v])), preta: [20, 32, 44, 58, 84].map(v => pal.nearest([v, v, v + 4])) }, CANO = pal.nearest([150, 152, 156]);
  const prepara = (img0, c, vista, asa) => { const K = KIT[c.m], img = baixa(img0, { ...c }, vista, 0), dx = asa ? 5 : 0, sobe = asa ? 8 : 0; return Surface.bake(img.w + dx, img.h + sobe, s => {
    s.sprite(img, dx, sobe); const w = img.w, h = img.h, preto = 0;
    if (vista === 'lado') {
      if (K.roda) for (const [cx, cy, r] of rodasDe(c.m)) for (let y = -r | 0; y <= r; y++) for (let x = -r | 0; x <= r; x++) if (x * x + y * y < r * r * .62) { const X = Math.round(cx) + x + dx, Y = Math.round(cy) + y + sobe, v = s.pget(X, Y), q = H[v]; if (v !== CLEAR && q && q[2] > .2) s.pset(X, Y, AROS[K.roda][Math.min(4, Math.floor((q[2] - .2) * 6.2))]); }
      const cola = (x, y, k) => { const X = Math.round(x) + dx, Y = Math.round(y) + sobe, v = s.pget(X, Y); if (v !== CLEAR && H[v] && H[v][2] > .2) s.pset(X, Y, k); };
      if (K.faixa) for (let y = h * .42; y < h * .8; y++) { const x0 = w * .36 - (y - h * .42) * 1.1; for (let i = 0; i < 12; i++) if (i !== 6) cola(x0 + i, y, K.faixa[i > 6 ? 1 : 0]); }
      if (K.faixa) for (let x = w * .3; x < w * .76; x++) cola(x, h * .8, K.faixa[1]);
      if (K.num) { const x = Math.round(w * .47) + dx, y = Math.round(h * .46) + sobe; s.rect(x, y, 15, 12, preto); s.rect(x + 1, y + 1, 13, 10, 7); s.text(K.num, x + 8, y + 2, 0, { align: 'center' }); }
      if (asa) { const topo = x => { for (let y = 0; y < h; y++) if (img.pget(x, y) !== CLEAR) return y + sobe; return h; }, a = Math.round(w * .06), b = Math.round(w * .13), y = Math.min(topo(a), topo(b)) - 6; s.rect(a + dx, y + 2, 2, topo(a) - y, preto); s.rect(b + dx, y + 2, 2, topo(b) - y, preto); s.poly([[0, y], [b + dx + 7, y - 1], [b + dx + 7, y + 2], [0, y + 4]], preto); s.line(2, y + 1, b + dx + 5, y, 4); s.rect(0, y - 2, 2, 7, preto); }
    } else {
      if (K.num) for (const u of [-3, 1]) for (let y = 0; y < h * .36; y++) { const X = Math.round(w / 2) + u + dx, v = s.pget(X, y + sobe); if (v !== CLEAR && H[v] && (y < h * .1 || y > h * .3) && H[v][2] > .2) s.rect(X, y + sobe, 2, 1, K.faixa[1]); }
      if (asa) { const y = 3, x0 = Math.round(w * .06) + dx, n = Math.round(w * .88); for (const u of [.24, .72]) s.rect(x0 + n * u, y + 2, 3, sobe + h * .12 - y, preto); s.rect(x0, y, n, 4, preto); s.rect(x0 + 1, y + 1, n - 2, 1, 4); s.rect(x0, y - 2, 2, 8, preto); s.rect(x0 + n - 2, y - 2, 2, 8, preto); }
      s.circle(w * .24 + dx, h * .86 + sobe, 3, CANO); s.circle(w * .24 + dx, h * .86 + sobe, 2, preto);
    } }); };
  /* ---- amassados e riscos: o estado da lataria aparece em qualquer ângulo ---- */
  const nivel = v => !v || v < 12 ? 0 : v < 38 ? 1 : v < 70 ? 2 : 3, marcas = c => c.uso ? [nivel(c.uso.f), nivel(c.uso.l), nivel(c.uso.t)] : [0, 0, 0], ruido = (a, b) => { let h = Math.imul(a + 71, 374761393) ^ Math.imul(b + 13, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const tons = new Map(), tom = (c, k) => { const q = pal.rgb[c]; if (!q) return c; const i = Math.round(k * 12), key = c * 32 + i; let v = tons.get(key); if (v === undefined) tons.set(key, v = pal.nearest(q.map(z => Math.min(255, z * i / 12)))); return v; };
  const amassa = (img, vista, [f, l, t], espelho) => { if (!f && !l && !t) return img; return Surface.bake(img.w, img.h, s => {
    s.sprite(img, 0, 0); const W = img.w, H0 = img.h, cinza = pal.nearest([168, 170, 176]), ferro = pal.nearest([92, 88, 92]), ferrugem = pal.nearest([128, 78, 52]), X = x => espelho ? W - 1 - x : x;
    const mossa = (cx, cy, rx, ry) => { for (let y = -ry | 0; y <= ry; y++) for (let x = -rx | 0; x <= rx; x++) { const q = (x / rx) ** 2 + (y / ry) ** 2; if (q > 1) continue; const px = X(Math.round(cx + x)), py = Math.round(cy + y), c = s.pget(px, py); if (c === CLEAR) continue; const n = (x / rx * .5 + y / ry) ; s.pset(px, py, tom(c, q > .6 ? (n < -.25 ? .55 : n > .35 ? 1.35 : .8) : .74 + n * .22)); } };
    const risco = (x, y, n, inc, k) => { for (let i = 0; i < n; i++) { const px = X(Math.round(x + i)), py = Math.round(y + i * inc); if (s.pget(px, py) !== CLEAR && s.pget(px, py) !== 0) s.pset(px, py, i % 5 === 4 ? ferro : k); } };
    // ponta amassada para dentro: as colunas da beirada encolhem conforme a altura
    const encolhe = (frente, n, y0, y1) => { for (let y = Math.round(H0 * y0); y < H0 * y1; y++) { const d = Math.round(n * (1 + ruido(y >> 1, frente ? 3 : 8) * 1.8)), linha = Array.from({ length: W }, (_, x) => s.pget(X(x), y)); let b = frente ? W - 1 : 0; while (b >= 0 && b < W && linha[b] === CLEAR) b += frente ? -1 : 1; for (let k = 0; k < 16; k++) { const x = frente ? b - k : b + k; if (x < 0 || x >= W) continue; s.px[y * W + X(x)] = k < d ? CLEAR : k < d + 2 ? (ruido(y, k) > .5 ? ferro : 0) : linha[x]; } } };
    if (vista === 'lado') { if (f) { encolhe(true, f * 1.3, .38, .84); for (let i = 0; i < f; i++) mossa(W * (.9 - i * .035), H0 * (.5 + ruido(i, 1) * .16), 4 + f * 1.4, 3 + f); } if (t) { encolhe(false, t * 1.2, .38, .84); for (let i = 0; i < t; i++) mossa(W * (.08 + i * .035), H0 * (.48 + ruido(i, 4) * .16), 4 + t * 1.3, 3 + t); } for (let i = 0; i < l * 3; i++) risco(W * (.3 + ruido(i, 5) * .22), H0 * (.5 + ruido(i, 6) * .2), 10 + l * 7, (ruido(i, 7) - .5) * .12, cinza); for (let i = 0; i < l; i++) mossa(W * (.42 + i * .12), H0 * (.6 + ruido(i, 8) * .06), 5 + l * 1.5, 3 + l); if (l > 2) mossa(W * .36, H0 * .7, 4, 3); }
    else if (vista === 'tras') { for (let i = 0; i < t; i++) mossa(W * [.3, .68, .5][i], H0 * (.64 + ruido(i, 2) * .1), 7 + t * 2, 3 + t); for (let i = 0; i < t * 2; i++) risco(W * (.2 + ruido(i, 9) * .4), H0 * (.56 + ruido(i, 10) * .2), 8 + t * 4, 0, i % 3 ? cinza : ferrugem); if (l > 1) for (const x of [.09, .88]) risco(W * x, H0 * .6, 5, .3, cinza); }
    else { for (let i = 0; i < f; i++) mossa(W * (.76 + i * .07), H0 * (.55 + ruido(i, 11) * .16), 6 + f * 1.8, 4 + f); for (let i = 0; i < f * 2; i++) risco(W * (.66 + ruido(i, 12) * .2), H0 * (.5 + ruido(i, 13) * .24), 6 + f * 3, .12, i % 3 ? cinza : ferrugem); for (let i = 0; i < l * 3; i++) risco(W * (.2 + ruido(i, 14) * .18), H0 * (.42 + ruido(i, 15) * .12), 8 + l * 4, .22, cinza); for (let i = 0; i < l; i++) mossa(W * (.27 + i * .09), H0 * (.5 + i * .03), 4 + l * 1.4, 3 + l); if (t) mossa(W * .05, H0 * .46, 3 + t, 3 + t); }
  }); };
  /** Imagem do carro c na vista 'foto', 'lado' ou 'tras', com a pintura e as peças dele. */
  const imagem = (c, vista = 'foto', dono = c) => {
    if (vista === 'foto' && c.sucata) return folha(foto(c)); const novo = NOVOS.includes(c.m) && preparado(dono), kit = c.m !== 'alv' && !NOVOS.includes(c.m) && preparado(dono), tun = c.m === 'alv' && preparado(dono), k = vista + '|' + chave(c) + tun + kit + novo; if (cache.has(k)) return cache.get(k); let img;
    if (kit) { const K = KIT[c.m], quer = dono.pecas.includes('p_aerofolio') && !K.asa && !c.semAsa; if (vista === 'foto') { img = K.num ? espelha(fotoPrep(dono)) : fotoPrep(dono); if (quer) img = veste(img, dono, 'foto'); } else { const n = c.m + '_' + vista; img = prepara(c.cor ? pinta(n, get(n), c.cor) : get(n), c, vista, (K.asa || quer) && !c.semAsa); } }
    else if (novo && vista !== 'tras') { const n = c.m + '_prep'; img = c.cor ? pinta(n, get(n), c.cor) : get(n); if (c.pecas.includes('p_rebaixa')) img = baixa(img, c, 'lado', 0); }
    else if (vista === 'foto' && FEITOS[c.m] && c.m !== 'alv') img = daFrente(c);
    else {
      // A Alvorada com duas peças ou mais fica igual ao carro tunado da folha, em todos os lados.
      const nome = vista === 'foto' ? foto(c) : tun ? 'c2_' + vista : MODELOS[c.m][vista]; img = FEITOS[c.m] && !tun && !PINTA_DEPOIS.has(c.m) ? montado(c.m, vista, c.cor || FEITOS[c.m].cor) : c.cor ? pinta(nome, get(nome), c.cor) : get(nome);
      if (c.m !== 'alv') { img = veste(img, c, vista); if (c.pecas.includes('p_rebaixa')) img = baixa(img, c, vista, c.pecas.includes('p_aerofolio') && !JA_TEM_ASA.has(c.m) ? 4 : 0); }
    }
    if (!(vista === 'foto' && FEITOS[c.m] && c.m !== 'alv')) img = amassa(img, vista, marcas(c), vista === 'foto' && (c.m === 'alv' || kit && !!KIT[c.m].num)); if (cache.size > 500) cache.clear(); cache.set(k, img); return img;
  };
  const giros = new Map(), guarda = (k, f) => { let v = giros.get(k); if (!v) { if (giros.size > 700) giros.clear(); giros.set(k, v = f()); } return v; };
  const DIRS = 32, tun = c => c.m === 'alv' && preparado(c) ? 'c2' : c.m;
  /** O carro visto de cima, em uma de 32 direções. a = 0 aponta para a direita da tela e cresce no sentido do relógio. */
  const deCima = (c, a, escala = .42) => { const i = ((Math.round(a / Math.PI / 2 * DIRS) % DIRS) + DIRS) % DIRS; return guarda(`${chave(c)}|${escala}|${i}`, () => gira(volumeDe(c), i / DIRS * Math.PI * 2, { pal, escala })); };
  /** O carro visto de trás e atravessado `g` radianos (derrapando). g = 0 é o próprio desenho da traseira. */
  const atravessado = (c, g) => { const i = Math.max(-12, Math.min(12, Math.round(g / .09))); if (!i) return imagem(c, 'tras'); return guarda(`${chave(c)}|d${i}`, () => { const v = volumeDe(c); const alto = v.H - (v.asa ? 8 : 0); return apara(gira(v, -Math.PI / 2 + i * .09, { pal, incl: .13, escala: get(tun(c) + '_tras').h / alto })); }); };
  /** O carro vindo na sua direção. */
  const deFrente = (c, g = 0) => { const i = Math.max(-12, Math.min(12, Math.round(g / .09))); return guarda(`${chave(c)}|f${i}`, () => { const v = volumeDe(c); return apara(gira(v, Math.PI / 2 + i * .09, { pal, incl: .13, escala: get(tun(c) + '_tras').h / (v.H - (v.asa ? 8 : 0)) })); }); };
  const pintado = (nome, cor) => { const k = nome + '|' + cor; if (!cor) return get(nome); if (!cache.has(k)) cache.set(k, pinta(nome, get(nome), cor)); return cache.get(k); };
  /** Prepara um ângulo por vez (n = 0, 1, 2…) durante a contagem, para o jogo não engasgar na primeira curva. */
  const aquece = (c, vista, n) => { if (vista === 'cima') { if (n < DIRS) deCima(c, n / DIRS * Math.PI * 2); } else if (n < 25) atravessado(c, (n - 12) * .09); };
  /** Um carro na pista: o mundo 3D usa `carro`; o desenho só é fabricado se a pista for a de falso 3D. */
  const naPista = (c, vem, resto = {}) => Object.defineProperty({ carro: c, vem: !!vem, ...resto }, 'img', { get: () => vem ? deFrente(c) : imagem(c, 'tras'), enumerable: false, configurable: true });
  return { naPista, chave, preparado, imagem, pintado, deCima, atravessado, deFrente, aquece, DIRS };
}
