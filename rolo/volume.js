// Transforma os desenhos de lado e de traseira de um carro em um modelo de volume, para vê-lo de qualquer ângulo.
// O carro da visão de cima e o da derrapagem saem dos MESMOS sprites (com a pintura e as peças) da garagem.
import { Surface, CLEAR } from '../motor/index.js';

const abre = (v, r) => { const f = (a, op) => a.map((_, i) => op(...a.slice(Math.max(0, i - r), i + r + 1))); return f(f(v, Math.min), Math.max); };

/** Câmera de cada foto (ângulo, inclinação, escala x e y), medida uma vez comparando silhuetas: ferramentas/mede_fotos.mjs. */
export const CAMERA = { h1: [.89, .175, .845, .838, -60.9, -54.5], h2: [.89, .175, .852, .846, -60.6, -54.5], h3: [.942, .175, .839, .845, -53.3, -55], h4: [.733, .209, .799, .805, -65.3, -58.3], h5: [.838, .175, .818, .812, -63.9, -54.2], s1: [.785, .209, .797, .797, -68.9, -50], s2: [.838, .175, .848, .835, -64.8, -50.7], s3: [.838, .175, .871, .874, -63.3, -46.3], s4: [.995, .175, .854, .903, -60.6, -46.5], s5: [.733, .209, .825, .824, -68.7, -51.8], c1: [.628, .279, .782, .793, -71.6, -49.9], c2: [.942, .14, .866, .867, -63.2, -50], c3: [.995, .175, .897, .898, -60.5, -47.3], c4: [.995, .14, .905, .904, -61.1, -49.1], c5: [.89, .209, .812, .809, -65.6, -49.1], alvorada: [.733, .035, .987, .981, -68.4, -45.8], tunado: [.628, .105, .904, .904, -70.4, -47.2],
  x8:[0.838,0.105,0.865,0.868,-59.544,-46.169], x9:[0.89,0.105,0.903,0.906,-57.35,-46.813], x0:[0.89,0.105,0.898,0.903,-57.655,-46.269], p9:[0.838,0.105,0.917,0.915,-56.793,-43.617], p0:[0.628,0.14,0.837,0.851,-64.678,-48.044], pa:[0.995,0.07,0.955,0.992,-55.762,-47.201], k9:[0.942,0.105,0.896,0.907,-48.859,-45.678], k0:[0.785,0.14,0.871,0.895,-57.541,-45.481], k1:[0.89,0.105,0.903,0.9,-56.853,-45.533], e8:[0.89,0.105,0.918,0.915,-62.462,-43.737], e9:[0.733,0.14,0.863,0.856,-65.17,-44.278], u8:[0.838,0.105,0.856,0.856,-61.339,-50.85], x8_prep:[0.733,0.07,0.914,0.916,-61.912,-45.037], x9_prep:[0.576,0.105,0.908,0.909,-62.658,-46.184], x0_prep:[0.785,0.07,0.951,0.941,-60.26,-44.773], p9_prep:[0.785,0.07,0.985,0.97,-57.983,-42.39], p0_prep:[0.628,0.105,0.906,0.896,-64.678,-46.867], pa_prep:[0.89,0.07,0.986,0.975,-59.15,-47.091], k9_prep:[0.576,0.105,0.976,0.962,-53.712,-45.116], k0_prep:[0.628,0.14,0.906,0.908,-59.778,-45.107], k1_prep:[0.681,0.07,0.938,0.934,-61.154,-44.195], e8_prep:[0.733,0.105,0.913,0.924,-66.764,-43.62], e9_prep:[0.733,0.105,0.902,0.901,-65.17,-43.287], u8_prep:[0.628,0.105,0.89,0.886,-64.742,-50.325],
  j1:[0.733,0.175,0.835,0.834,-62.321,-41.522], j2:[0.785,0.14,0.855,0.854,-61.518,-41.893], j3:[0.785,0.14,0.847,0.858,-61.165,-39.395], j4:[0.838,0.14,0.873,0.868,-59.544,-37.941], j5:[0.89,0.105,0.884,0.888,-59.131,-43.857], j6:[0.89,0.105,0.888,0.9,-57.169,-43.436], n1:[0.785,0.14,0.858,0.865,-61.165,-43.092], n2:[0.838,0.14,0.87,0.86,-60.25,-48.084], n3:[0.838,0.14,0.878,0.874,-59.209,-41.582], n4:[0.838,0.14,0.868,0.859,-57.945,-46.473], n5:[0.838,0.14,0.854,0.848,-60.993,-40.873], n6:[0.89,0.105,0.889,0.901,-58.816,-45.133], r1:[0.524,0.14,0.801,0.801,-64.095,-41.978], r2:[0.89,0.105,0.909,0.91,-54.985,-38.179], r3:[0.838,0.105,0.859,0.863,-54.488,-43.366], r4:[0.576,0.14,0.799,0.815,-60.456,-35.692], r5:[0.942,0.105,0.889,0.882,-55.126,-38.819], r6:[0.89,0.105,0.884,0.892,-55.762,-42.398], r7:[0.524,0.209,0.782,0.787,-68.243,-39.539], r8:[0.838,0.14,0.836,0.836,-60.176,-39.017], r9:[0.942,0.105,0.883,0.884,-59.756,-44.298], r10:[0.942,0.105,0.881,0.877,-58.397,-44.049], r11:[0.89,0.105,0.874,0.879,-56.392,-35.456], r12:[0.89,0.105,0.869,0.877,-57.021,-38.551] };
/** lado: carro visto de lado, frente para a direita. tras: visto por trás. Devolve a lista de pontos da superfície. */
export function volume(lado, tras, pal, foto, cam, asa) {
  const L = lado.w, H = lado.h, k = H / tras.h, rgb = c => pal.rgb[c], esc = c => { const q = rgb(c); return !q || q[0] + q[1] + q[2] < 110; };
  const cheio = (x, y) => x >= 0 && y >= 0 && x < L && y < H && lado.px[y * L + x] !== CLEAR;
  // meia largura em cada altura, sem os retrovisores
  let meia = Array.from({ length: H }, (_, y) => { const j = Math.min(tras.h - 1, Math.round((y + .5) / k - .5)); let a = 0, b = tras.w - 1; while (a < b && tras.pget(a, j) === CLEAR) a++; while (b > a && tras.pget(b, j) === CLEAR) b--; return (b - a + 1) * k / 2; });
  const corte = Math.round(H * .2), liso = abre(meia, 6); meia = meia.map((m, y) => y < corte ? m : Math.min(m, liso[y] + .5));
  const M = Math.ceil(Math.max(...meia)), topo = Array.from({ length: L }, (_, x) => { for (let y = 0; y < H; y++) if (cheio(x, y) && cheio(x, y + 3) && cheio(x, y + 8)) return y; return H; });
  const inclina = x => (topo[Math.min(L - 1, x + 4)] - topo[Math.max(0, x - 4)]) / 8, cinto = Math.round(H * .46);
  const deTras = (y, z) => tras.pget(Math.round(tras.w / 2 + z / k - .5), Math.min(tras.h - 1, Math.round((y + .5) / k - .5)));
  // cor de cima: a primeira que não é contorno, descendo a partir do teto ou do capô
  const cima = topo.map((t, x) => { for (let y = t + 1; y < t + 6; y++) if (cheio(x, y) && !esc(lado.px[y * L + x])) return lado.px[y * L + x]; return lado.pget(x, Math.min(H - 1, t + 2)); });
  // cor de cima sem listras: a mais comum entre as vizinhas
  const plano = cima.map((c, x) => { const n = new Map(); let b = c, bv = 0; for (let i = Math.max(0, x - 7); i <= Math.min(L - 1, x + 7); i++) if (Math.abs(topo[i] - topo[x]) < 5) { const v = (n.get(cima[i]) || 0) + 1; n.set(cima[i], v); if (v > bv) { bv = v; b = cima[i]; } } return b; });
  const capo = plano[Math.round(L * .86)], farol = (y, z) => { const u = Math.abs(z) / meia[y], v = y / H; if (y < cinto) return deTras(y, z); if (v > .84) return deTras(y, z); if (v > .54 && v < .68) { if (u > .56 && u < .9) return 7; if (u < .5) return 1; } if (v > .72 && u < .22) return 5; return capo; };
  // a foto do anúncio mostra a frente e o capô: cada ponto é procurado nela com a câmera medida
  const daFoto = (x, y, z) => { const [a, inc, kx, ky, x0, y0, L0 = L, sobe = 0] = cam, ca = Math.cos(a), sa = Math.sin(a), u = x - L + L0 / 2, X = u * ca - z * sa, Y = (u * sa + z * ca) * Math.sin(inc) - (H - 1 - y - sobe) * Math.cos(inc); return foto.pget(Math.floor((X - x0) * kx), Math.floor((Y - y0) * ky)); };
  const frente = (y, z, x) => { if (!foto) return farol(y, z); const c = daFoto(x, y, z); return c === CLEAR ? farol(y, z) : c; }, teto = (x, y, z) => { if (!foto || x < L * .55 || topo[x] < H * .28) return plano[x]; const c = daFoto(x, y + 1, z); return c === CLEAR || esc(c) && Math.abs(z) > meia[y] - 6 ? plano[x] : c; };
  const p = []; const poe = (x, y, z, c, luz) => { if (c === CLEAR) c = lado.pget(x, y); const q = rgb(c); if (q) p.push(x - L / 2, z, H - 1 - y, q[0] * luz, q[1] * luz, q[2] * luz); };
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) if (cheio(x, y)) {
    const m = meia[y], sobe = y === 0 || !cheio(x, y - 1), pt = !cheio(x - 1, y), pf = !cheio(x + 1, y), c = lado.px[y * L + x], m0 = Math.max(0, y ? meia[y - 1] : 0);
    for (const s of [-1, 1]) for (let z = sobe ? Math.max(0, m - 1) : Math.min(m, Math.max(0, m0 - 1)); z <= m; z++) poe(x, y, s * z, c, s < 0 ? .82 : 1);
    if (sobe || pt || pf) { const sl = inclina(x); for (let z = -Math.floor(m) + 1; z < m; z++) { if (pt && !sobe) poe(x, y, z, deTras(y, z), .95); else if (pf && !sobe) poe(x, y, z, frente(y, z, x), .97); else if (sl < -.42 && x < L * .5) poe(x, y, z, deTras(y, z), 1); else if (sl > .42 && x > L * .4 && (y < cinto || foto)) poe(x, y, z, frente(y, z, x), 1); else if (sobe && y <= topo[x] + 1) poe(x, y, z, Math.abs(z) > m - 2 ? c : teto(x, y, z), 1.05); else poe(x, y, z, pt ? deTras(y, z) : c, .9); } }
  }
  // aerofólio: uma prancha sobre dois pés, por cima da traseira
  if (asa) { const a = Math.round(L * .07), alt = H - 1 - Math.min(topo[a], topo[a + 6], topo[a + 12]), larg = Math.round(M * .86); for (let z = -larg; z <= larg; z++) for (let x = -3; x < 10; x++) for (let h = 5; h < 8; h++) if (x < -1 || x > 7 || h === 5 || h === 7 || Math.abs(z) === larg) p.push(x - L / 2, z, alt + h + (x < 0 ? 1 : 0), ...(h === 7 ? [138, 135, 152] : [22, 22, 30])); for (const z of [-larg >> 1, larg >> 1]) for (let h = 0; h < 5; h++) for (let x = 2; x < 6; x++) for (let k = 0; k < 2; k++) p.push(x - L / 2, z + k, alt + h, 22, 22, 30); for (const z of [-larg, larg]) for (let h = 2; h < 11; h++) for (let x = -4; x < 11; x++) p.push(x - L / 2, z, alt + h, 22, 22, 30); }
  return { p: Float32Array.from(p), L, H: H + (asa ? 8 : 0), M, asa };
}

/** Tira o chuvisco que sobra ao girar: pixel escuro ou claro sozinho no meio da lataria pega a cor da vizinhança. */
function alisa(s, pal) {
  const { w, h } = s, L = pal.lumas ??= pal.rgb.map(q => q ? q[0] * .3 + q[1] * .59 + q[2] * .11 : 0), v = [];
  { const o = s.px.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, c = o[i]; if (c === CLEAR) continue; v.length = 0; for (const d of [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]) if (o[i + d] !== CLEAR) v.push(o[i + d]); if (v.length < 6) continue; v.sort((a, b) => L[a] - L[b]); const m = v[v.length >> 1], parecidos = v.filter(q => Math.abs(L[q] - L[c]) < 20).length; if (Math.abs(L[m] - L[c]) > 22 && parecidos < 2) s.px[i] = m; } }
}
/** Desenha o volume com a frente apontada para o ângulo `a` (0 = direita, 90° = para baixo). incl: inclinação da câmera em radianos. */
export function gira(vol, a, { incl = Math.PI / 6, escala = .42, pal, contorno = true } = {}) {
  const { p, L, H, M } = vol, ca = Math.cos(a), sa = Math.sin(a), si = Math.sin(incl), ci = Math.cos(incl), R = Math.hypot(L / 2, M) * escala, w = Math.ceil(R * 2) + 4, h = Math.ceil(R * 2 * si + H * ci * escala) + 6, cx = w / 2, cy = h - 3 - R * si, n = w * h;
  const zb = new Float32Array(n).fill(-1e9), acc = new Float32Array(n * 4), g = escala > .62 ? 2 : 1;
  for (let passo = 0; passo < 2; passo++) for (let i = 0; i < p.length; i += 6) {
    const X = p[i] * ca - p[i + 1] * sa, Y = p[i] * sa + p[i + 1] * ca, x0 = Math.floor(cx + X * escala), y0 = Math.floor(cy + (Y * si - p[i + 2] * ci) * escala), d = Y * ci + p[i + 2] * si;
    for (let v = 0; v < g; v++) for (let u = 0; u < g; u++) { const x = x0 + u, y = y0 + v; if (x < 0 || y < 0 || x >= w || y >= h) continue; const o = y * w + x; if (!passo) { if (d > zb[o]) zb[o] = d; } else if (d > zb[o] - (g > 1 ? .6 : 1.6)) { acc[o * 4] += p[i + 3]; acc[o * 4 + 1] += p[i + 4]; acc[o * 4 + 2] += p[i + 5]; acc[o * 4 + 3]++; } }
  }
  const s = new Surface(w, h), memo = pal.memoVolume ??= new Map(); for (let o = 0; o < n; o++) { const q = acc[o * 4 + 3]; if (!q) continue; const r = Math.min(255, acc[o * 4] / q) >> 3, gg = Math.min(255, acc[o * 4 + 1] / q) >> 3, b = Math.min(255, acc[o * 4 + 2] / q) >> 3, key = r << 10 | gg << 5 | b; let c = memo.get(key); if (c === undefined) memo.set(key, c = pal.nearest([r * 8 + 4, gg * 8 + 4, b * 8 + 4])); s.px[o] = c; }
  if (escala > .62) alisa(s, pal); if (contorno) s.outline(0); s.ax = cx; s.ay = cy; return s;
}
