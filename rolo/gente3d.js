// O piloto em 3D cel-shading: um boneco montado com tubos e bolas, vestido com as peças do guarda-roupa.
// Olha para +z, pés no chão, cem "pontos" de altura.
import { Malha, cor3 } from '../motor/cel.js';

const ALTURA = .62, S = ALTURA / 100;
const PELE = ['#9a6a48', '#7a4e34', '#b07852', '#dca880', '#c68c66'], CABELO = ['#2a1d18', '#1d1512', '#4a2c1e', '#3a2a20', '#4a3020'];
export function esculpePessoa(p) {
  const m = new Malha(), V = q => [q[0] * S, q[1] * S, q[2] * S];
  const tri = (a, b, c, cor, n) => m.tri(V(a), V(b), V(c), cor3(cor), 0, n);
  const quad = (a, b, c, d, cor, n) => { tri(a, b, c, cor, n); tri(a, c, d, cor, n); };
  /** Tubo de a até b, com seção oval (rx de lado, rz de frente). */
  const tubo = (a, b, r0, r1, cor, { n = 10, f = 1, tampa = true } = {}) => {
    const C = cor3(cor), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1, e = d.map(v => v / L), ref = Math.abs(e[2]) > .9 ? [0, 1, 0] : [0, 0, 1];
    const cruz = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], nm = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
    const X = nm(cruz(e, ref)), Z = nm(cruz(X, e)), P = (o, r, t) => [o[0] + (X[0] * Math.cos(t) + Z[0] * Math.sin(t) * f) * r, o[1] + (X[1] * Math.cos(t) + Z[1] * Math.sin(t) * f) * r, o[2] + (X[2] * Math.cos(t) + Z[2] * Math.sin(t) * f) * r], N = t => nm([0, 1, 2].map(i => X[i] * Math.cos(t) + Z[i] * Math.sin(t) / f));
    for (let i = 0; i < n; i++) { const t = i / n * 6.2832, u = (i + 1) / n * 6.2832; for (const [q, w] of [[P(a, r0, t), t], [P(b, r1, t), t], [P(b, r1, u), u], [P(a, r0, t), t], [P(b, r1, u), u], [P(a, r0, u), u]]) m.vert(V(q), N(w), C, 0); if (tampa) { tri(b, P(b, r1, t), P(b, r1, u), cor, e); tri(a, P(a, r0, u), P(a, r0, t), cor, e.map(v => -v)); } }
  };
  const bola = (x, y, z, rx, ry, rz, cor, o = {}) => m.bola(x * S, y * S, z * S, rx * S, ry * S, rz * S, cor, { n: 12, ...o });
  const caixa = (x, y, z, w, h, d, cor, o) => m.caixa(x * S, y * S, z * S, w * S, h * S, d * S, cor, o);
  const fem = p.corpo === 'pilota' || p.corpo === 'carona', mec = p.corpo === 'mecanico', cab = p.cabeca | 0, pele = PELE[cab], cabelo = CABELO[cab], acc = new Set(p.acessorios || []);
  const omb = fem ? 10 : mec ? 13.5 : 12, jaq = p.jaqueta ?? { piloto: 0, pilota: 2, mecanico: null, carona: 1 }[p.corpo], cal = p.calca ?? { piloto: 0, pilota: 2, mecanico: null, carona: 2 }[p.corpo], sap = p.calcado ?? { piloto: 0, pilota: 1, mecanico: 2, carona: 1 }[p.corpo];
  /* pernas e pés */
  const CALCA = [['#23232d', '#eef0f4'], ['#7d6c50', '#5f5140'], ['#47689a', '#5c80b4']][cal] || ['#3f5c88', '#55749f'];
  for (const s of [-1, 1]) {
    const q = [s * (fem ? 6 : 6.5), 50, 0], j = [s * 8, 28, .4], t = [s * 9, 7, 0];
    tubo(q, j, fem ? 6 : 6.4, 4.6, CALCA[0]); tubo(j, t, 4.6, 3.6, CALCA[0]);
    if (cal === 0) { tubo([q[0] + s * 5.4, q[1] - 2, 0], [j[0] + s * 4, j[1], 0], 1, 1, CALCA[1], { n: 5 }); tubo([j[0] + s * 4, j[1], 0], [t[0] + s * 3.1, 10, 0], 1, 1, CALCA[1], { n: 5 }); }
    if (cal === 1) caixa(s * 13.2, 30, 0, 2.6, 9, 6, CALCA[1]);
    const x = s * 9.3;
    if (sap === 2) { caixa(x, 1.5, 2, 7.6, 8, 11, '#c98a34'); caixa(x, 0, 2.4, 8.2, 2, 12.4, '#4a3020'); }
    else if (sap === 1) { caixa(x, 1.6, 2.2, 7, 4.6, 11.4, '#23232d'); caixa(x, 0, 2.4, 7.4, 1.8, 12, '#eef0f4'); }
    else { caixa(x, .8, 2, 6.6, 8.6, 10.4, '#1f1f29'); caixa(x, 5, 2.2, 6.9, 1.6, 10.8, '#eef0f4'); caixa(x, 0, 2.2, 7, 1, 11, '#3a3b46'); }
  }
  /* quadril e tronco */
  tubo([0, 47, 0], [0, 56, 0], fem ? 11 : 10.6, fem ? 8.6 : 9.6, CALCA[0], { f: .66 });
  const ROUPA = [['#eef0f4', '#23232d'], ['#9aa0ac', '#7d838f'], ['#22222c', '#3a3a46'], ['#33466c', '#b9ab8c']][jaq] || ['#b9ab8c', '#a4967a'];
  tubo([0, 54, 0], [0, 68, 0], fem ? 8.4 : 9.8, fem ? 9.2 : 10.8, ROUPA[0], { f: .66 });
  tubo([0, 68, 0], [0, 78.5, 0], fem ? 9.2 : 10.8, omb - .6, ROUPA[0], { f: .62 });
  tubo([0, 78.5, 0], [0, 82, 0], omb - .6, 4.4, jaq === 3 ? ROUPA[1] : ROUPA[0], { f: .66 });
  const frente = (x0, x1, y0, y1, cor, z = 7.6) => quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], cor, [0, 0, 1]);
  const atras = (x0, x1, y0, y1, cor, z = -7.6) => quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], cor, [0, 0, -1]);
  if (jaq === 0) { frente(-8, 8, 55, 66, ROUPA[1]); atras(-8, 8, 55, 66, ROUPA[1]); frente(-.5, .5, 66, 80, ROUPA[1]); frente(3, 7, 71, 74, '#e2322e', 7.9); frente(-7, -3, 71, 74, '#f4c22f', 7.9); atras(-6, 6, 70, 75, '#e2322e'); }
  else if (jaq === 1) { frente(-6, 6, 57, 62, ROUPA[1]); frente(-1.6, -.9, 70, 79, '#eef0f4', 7.9); frente(.9, 1.6, 70, 79, '#eef0f4', 7.9); bola(0, 79, -6.5, 6.5, 4.5, 4, ROUPA[1]); }
  else if (jaq === 2) { frente(-2.6, 2.6, 56, 79, '#e9ebf0', 7.7); frente(-6, -2.6, 72, 80, ROUPA[1], 7.9); frente(2.6, 6, 72, 80, ROUPA[1], 7.9); frente(-7, -3.4, 60, 61.4, '#8d929e', 7.8); atras(-5, 5, 68, 76, '#f4c22f'); }
  else if (jaq === 3) { frente(-1.8, 1.8, 56, 80, ROUPA[1], 7.7); frente(-8, -3, 70, 75, '#23304c', 7.9); frente(3, 8, 70, 75, '#23304c', 7.9); frente(-8, -3, 58, 64, '#23304c', 7.9); frente(3, 8, 58, 64, '#23304c', 7.9); }
  else if (mec) { frente(-6.5, 6.5, 55, 72, CALCA[0], 7.8); frente(-2.6, 2.6, 62, 68, CALCA[1], 8); for (const s of [-1, 1]) { frente(s * 3.6, s * 6, 72, 80.5, CALCA[0], 7.6); atras(s * 2, s * 5, 58, 80, CALCA[0]); } }
  tubo([0, 53.6, 0], [0, 56.4, 0], fem ? 9.1 : 10.2, fem ? 9 : 10.1, '#1f1f29', { f: .68, tampa: false });
  if (p.corpo === 'carona') { caixa(0, 57, -10, 13, 20, 7, '#3a3f56'); caixa(0, 60, -13.8, 9, 9, 1.4, '#4c5270'); for (const s of [-1, 1]) frente(s * 5, s * 6.6, 62, 79, '#3a3f56', 7.9); }
  /* braços e mãos */
  const maos = [];
  for (const s of [-1, 1]) {
    const o = [s * omb, 77, 0], c = [s * (omb + 5), 63, 0], h = [s * (omb + 8.6), 50, 1.4];
    bola(o[0] * .96, o[1] - .4, 0, 4.4, 4.4, 4.4, ROUPA[0]);
    tubo(o, c, 4.2, 3.4, ROUPA[0]);
    const curta = jaq === 3 || jaq === null; if (curta) { tubo(c, [h[0], h[1] + .6, h[2]], 3, 2.2, pele); tubo([c[0] - s * .6, c[1] + 2, 0], [c[0] + s * .3, c[1] - 1.4, 0], 3.9, 3.8, ROUPA[jaq === 3 ? 1 : 0]); } else tubo(c, [h[0], h[1] + 2, h[2]], 3.4, 2.8, ROUPA[0]);
    if (jaq === 0) tubo([o[0] + s * 3.6, o[1] - 2, 0], [c[0] + s * 2.8, c[1], 0], 1.1, 1.1, ROUPA[1], { n: 5 });
    bola(h[0] + s * .5, h[1] - 1.6, h[2], 2.5, 3.4, 2.4, acc.has('luvas') ? '#1f1f29' : pele); if (acc.has('luvas')) tubo([h[0] - s * .2, h[1] + 2.4, h[2]], [h[0], h[1] + .6, h[2]], 3, 3, '#e2322e');
    maos.push([h[0] + s * .8, h[1] - 2.4, h[2]]);
  }
  /* pescoço e cabeça */
  tubo([0, 80, 0], [0, 85, 0], 3.4, 3.2, pele);
  const Y = 92, cap = p.capacete ?? null;
  const rosto = () => { for (const s of [-1, 1]) { caixa(s * 2.5, Y - .6, 6.5, 2.3, 1.9, 1, '#ffffff'); caixa(s * 2.4, Y - .6, 7, 1.2, 1.9, .6, '#1b1420'); caixa(s * 2.5, Y + 2, 6.7, 3.2, .9, .8, cabelo); } bola(0, Y - 2.4, 6.8, 1.1, 1.5, 1.3, pele); caixa(0, Y - 5.4, 6.1, 3.2, .8, .8, '#7a3a34'); };
  if (cap === null || cap === 1) {
    bola(0, Y, 0, 6.8, 8, 7, pele); rosto(); for (const s of [-1, 1]) bola(s * 6.8, Y - .6, 0, 1.2, 2, 1.4, pele);
    if (cab === 4) { bola(0, Y - 5.2, 2.6, 5.4, 3.8, 5, cabelo); caixa(0, Y - 5.2, 7.2, 3, .8, .6, '#7a3a34'); }
    if (acc.has('oculos')) { for (const s of [-1, 1]) caixa(s * 2.7, Y - 1.2, 7.4, 4, 2.6, .6, '#14141c'); caixa(0, Y + .4, 7.4, 1.6, .6, .5, '#14141c'); for (const s of [-1, 1]) caixa(s * 5.8, Y + .3, 4.4, .8, .8, 6, '#14141c'); }
  }
  if (cap === null) {
    const capa = (r, ry, y, z) => bola(0, Y + y, z, r, ry, r, cabelo);
    if (cab === 3) { bola(0, Y + 3.4, -.2, 7.4, 5.8, 7.6, '#eef0f4'); caixa(0, Y + 3.6, 7.8, 9, 1.2, 6, '#8d929e'); bola(0, Y - 1, -4, 5.8, 5.6, 4.4, cabelo); }
    else { capa(7.3, 5.6, 3.6, -1); bola(0, Y - .5, -3.2, 6.8, 6.6, 5, cabelo); }
    if (cab === 1) for (let i = 0; i < 13; i++) { const a = 2.5 + i / 12 * 4.4, x = Math.sin(a) * 7, z = Math.cos(a) * 7; tubo([x * .8, Y + 5, z * .8], [x * 1.16, Y - 8, z * 1.05], 1.4, 1.1, cabelo, { n: 5 }); }
    if (cab === 2) for (let i = 0; i < 11; i++) { const a = 1.25 + i / 10 * 3.78; bola(Math.sin(a) * 7, Y + 1 + (i % 2) * 2.6, Math.cos(a) * 6, 3.8, 4, 3.8, cabelo); }
    if (cab === 4) bola(0, Y + 6.5, -6.2, 3.4, 3.2, 3.4, cabelo);
    if (fem && cab !== 1 && cab !== 2) { tubo([0, Y + 3, -7], [0, Y - 9, -10], 3.2, 1.4, cabelo, { n: 7 }); }
    if (acc.has('fone')) { for (const s of [-1, 1]) { bola(s * 8, Y, 0, 2.2, 3.4, 3, '#1f1f29'); bola(s * 9.4, Y, 0, 1.2, 2, 1.8, '#e2322e'); tubo([s * 8, Y + 2, 0], [s * 5, Y + 9, 0], 1, 1, '#33343e', { n: 5 }); } tubo([-5, Y + 9, 0], [5, Y + 9, 0], 1, 1, '#33343e', { n: 5 }); }
  } else {
    const [casco, listra] = [['#eef0f4', '#c9ccd6'], ['#eef0f4', '#23232d'], ['#e2322e', '#2f6fd0'], ['#262732', '#3a3c4c']][cap];
    if (cap === 1) { bola(0, Y + 3.4, -.8, 9.4, 7.4, 9.4, casco); bola(0, Y - 1, -3.6, 8.6, 8, 6.4, casco); for (const s of [-1, 1]) bola(s * 7, Y - 2, -.5, 2.4, 5.4, 4, listra); }
    else { bola(0, Y + .6, 0, 9.6, 10, 9.8, casco); caixa(0, Y - 2.2, 8.6, 11.6, 5, 2.4, '#1b2233'); caixa(-2.4, Y - .2, 9.9, 2.2, 1.6, .4, '#8fb0c4'); caixa(0, Y - 7.4, 7.6, 7, 2, 2.6, listra); tubo([0, Y + 4, 8.6], [0, Y + 10.8, 0], 1.3, 1.3, listra, { n: 6 }); tubo([0, Y + 10.8, 0], [0, Y + 4, -9], 1.3, 1.3, listra, { n: 6 }); if (cap === 2) for (const s of [-1, 1]) bola(s * 8.6, Y + 1, -1, 1.6, 4, 5.4, '#f4c22f'); }
  }
  /* o resto dos acessórios */
  if (acc.has('cinto')) for (const s of [-1, 1]) { tubo([s * 6.5, 80, 5], [s * 2, 57, 8.2], 1.2, 1.2, '#c9433f', { n: 5 }); caixa(0, 58, 8.4, 5, 4, 1, '#b9bec9'); }
  if (acc.has('ferramentas')) { tubo([0, 49.5, 0], [0, 54, 0], 11.6, 11.2, '#8a5a32', { f: .72, tampa: false }); for (const x of [-9, -3.6, 8.4]) { caixa(x, 43, 7.4, 4.6, 8, 3, '#a8733f'); caixa(x, 50, 8, 1.2, 4, 1, '#b9bec9'); } }
  const [e, d] = maos;
  if (acc.has('chave')) { tubo([d[0], d[1] - 5, d[2] + 1], [d[0] + 1, d[1] + 7, d[2] + 1], 1.1, 1.1, '#b9bec9', { n: 6 }); bola(d[0] + 1.1, d[1] + 8.4, d[2] + 1, 2.6, 2.6, 1, '#b9bec9'); }
  if (acc.has('celular')) { caixa(e[0], e[1] - 1, e[2] + 2.6, 4, 7.6, 1.2, '#14141c'); caixa(e[0], e[1] - .2, e[2] + 3.3, 3, 6, .3, '#5fd0ff', { tipo: 2 }); }
  if (acc.has('prancheta')) { caixa(e[0] - 3, e[1] - 3, e[2] + 1.6, 8, 11, .8, '#a8733f'); caixa(e[0] - 3, e[1] - 2.2, e[2] + 2.1, 6.6, 8.8, .4, '#f4f5f8'); }
  if (acc.has('trofeu')) { const x = d[0] + (acc.has('chave') ? 5 : 1), y = d[1] - 2, z = d[2] + 3; caixa(x, y - 3, z, 5, 2.4, 5, '#6a4a32'); tubo([x, y - .6, z], [x, y + 3, z], 1, 1, '#f4c22f', { n: 6 }); tubo([x, y + 3, z], [x, y + 9, z], 1.6, 4.2, '#f4c22f'); }
  return m;
}
