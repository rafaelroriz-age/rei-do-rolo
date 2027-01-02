// Moi Chapa Pro Max: o modo bagunça com os amigos. Seis jogos curtos numa arena, cada um no seu aparelho, com robôs completando a turma.
// Cada aparelho move o próprio carro e conta o que acontece com ele (tomou tiro, caiu, explodiu) e avisa os outros por lances.
// O dono da sala é o juiz: move os robôs, cuida da bomba e diz quando acaba. Sozinho, o seu aparelho faz os dois papéis.
import { Rng, Particles } from '../motor/index.js';
import { Malha } from '../motor/cel.js';
import { Botoes, COR } from './botoes.js';
import { POR_PRECO, CORES } from './regras.js';
import { ensina } from './mapa.js';
import { FX } from '../jogos/comum.js';
import { Trilho, TINTA } from './turma.js';
import { codigo, NOVO } from './piloto.js';

const TAU = Math.PI * 2, lin = (a, b, t) => a + (b - a) * t, prende = (v, a, b) => Math.max(a, Math.min(b, v)), difA = (a, b) => ((a - b + Math.PI) % TAU + TAU) % TAU - Math.PI, VAZIO = -99, LARGA = 180;
/** Como cada modo funciona. tempo em segundos. acao: o botão amarelo. */
export const MODOS = {
  ma: { nome: 'Grau no Ar', acao: 'Nitro', tempo: 90, tema: 'dia', R: 24 },
  mv: { nome: 'Carro Voador', acao: 'Atira', tempo: 90, tema: 'poente', R: 36, armas: 1, voa: 1 },
  md: { nome: 'Lata Velha Wars', acao: 'Atira', tempo: 100, tema: 'diabo', R: 17, armas: 1, bate: 1 },
  mz: { nome: 'Empurra-Empurra', acao: 'Pancada', tempo: 75, tema: 'serrinha', bate: 1, vazio: 1 },
  mb: { nome: 'Batata Quente', acao: 'Turbo', tempo: 150, tema: 'tarde', R: 13, elimina: 1 },
  mc: { nome: 'Chão de Isopor', acao: 'Pulo', tempo: 150, tema: 'santa', elimina: 1, vazio: 1 },
};
export const TURMA = 6, ROBOS = ['Zé do Brique', 'Dona Neide Turbo', 'Cleitin Rebaixado', 'Paty do Escape', 'Rato do Viaduto', 'Careca da Turbina'];
const ID_ROBO = 10;
/** Os robôs da partida, iguais em todos os aparelhos: saem da semente. */
export function robosDe(semente, n) { const r = new Rng(semente * 7 + 3), nomes = [...ROBOS].sort(() => r.next() - .5), cores = CORES.filter(c => c); return Array.from({ length: Math.max(0, n) }, (_, i) => ({ id: ID_ROBO + i, nome: nomes[i % nomes.length], robo: true, carro: { m: r.pick(POR_PRECO.filter(m => m !== 'via')), cor: r.pick(cores), pecas: r.chance(.5) ? ['p_aerofolio'] : [], defeitos: [], sabe: [], swap: {} } })); }

/* ---------- arenas ---------- */
// rampa: [x, z, rumo de subida, meia largura, comprimento, altura]; morro: mesma coisa, sobe e desce; bloco: [x, z, meia largura, meia fundura, altura]
const ARENAS = {
  ma: { rampas: [[0, -17, 0, 2.6, 8, 3.6], [-15, 3, Math.PI / 2, 1.7, 4.5, 1.5], [15, -3, -Math.PI / 2, 1.7, 4.5, 1.5], [-18, 18, Math.PI * .75, 2.2, 6, 2.6], [18, 18, -Math.PI * .75, 2.2, 6, 2.6], [8, 20, Math.PI, 2, 5, 2]],
    morros: [[10, -6, 0, 2.6, 7, 1.2], [-9, -8, 0, 2.6, 7, 1.2], [0, 9, Math.PI / 2, 2.4, 8, 1]], blocos: [], alvos: [[0, 1], [-11, 11], [12, 9], [-14, -14], [13, -14], [-4, -4], [5, 14], [-19, -1]] },
  mv: { rampas: [], morros: [], blocos: [], pegas: [[-20, -20], [20, 20], [20, -20], [-20, 20], [0, 0], [0, -28], [0, 28], [-28, 0], [28, 0]] },
  md: { rampas: [], morros: [[0, 0, 0, 3, 8, 1.4], [-11, 0, Math.PI / 2, 2, 5, .9], [11, 0, Math.PI / 2, 2, 5, .9]], blocos: [[-6, -7, 1, 1, 1.3], [6, 7, 1, 1, 1.3], [6, -7, 1, 1, 1.3], [-6, 7, 1, 1, 1.3], [0, -13, 3, .7, 1.3], [0, 13, 3, .7, 1.3]], pegas: [[-13, -13], [13, 13], [13, -13], [-13, 13], [0, 0], [-14, 6], [14, -6]] },
  mz: { rampas: [], morros: [], blocos: [] },
  mb: { rampas: [], morros: [], blocos: [[-5, -5, .8, .8, 2], [5, 5, .8, .8, 2], [5, -5, .8, .8, 2], [-5, 5, .8, .8, 2]] },
  mc: { rampas: [], morros: [], blocos: [] },
};
const HEX = .95, PASSO_HEX = HEX * Math.sqrt(3), ANEIS = 7, CAI = 60, ANDARES = [0, -3.4, -6.8];
/** Os ladrilhos do Chão de Isopor: hexágonos em anéis, cada um com centro e vizinhos. São dois andares: o ladrilho i do andar n é n * LADRILHOS.length + i. */
export const andarDe = y => ANDARES.findIndex(h => y > h - 1.5);
export const LADRILHOS = (() => { const l = []; for (let q = -ANEIS; q <= ANEIS; q++) for (let r = Math.max(-ANEIS, -q - ANEIS); r <= Math.min(ANEIS, -q + ANEIS); r++) l.push({ q, r, x: PASSO_HEX * (q + r / 2), z: PASSO_HEX * r * Math.sqrt(3) / 2 }); for (const a of l) a.viz = l.map((b, i) => [b, i]).filter(([b]) => b !== a && Math.hypot(a.x - b.x, a.z - b.z) < PASSO_HEX * 1.1).map(([, i]) => i); return l; })();
export const hexEm = (x, z) => { const r = z / (PASSO_HEX * Math.sqrt(3) / 2), q = x / PASSO_HEX - r / 2; let rq = Math.round(q), rr = Math.round(r); const rs = Math.round(-q - r), dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs + q + r); if (dq > dr && dq > ds) rq = -rr - rs; else if (dr > ds) rr = -rq - rs; return LADRILHOS.findIndex(t => t.q === rq && t.r === rr); };
const emRampa = ([x0, z0, a, w, L, h], x, z, morro) => { const dx = x - x0, dz = z - z0, u = dx * Math.sin(a) + dz * Math.cos(a), v = dx * Math.cos(a) - dz * Math.sin(a); if (u < 0 || u > L || Math.abs(v) > w) return 0; return morro ? h * (1 - Math.abs(2 * u / L - 1)) * Math.min(1, (w - Math.abs(v)) / 1.1) : h * u / L; };
/** Raio da plataforma do Empurra-Empurra: encolhe com o tempo. */
export const raioDisco = k => lin(10, 4.4, prende((k - LARGA) / (MODOS.mz.tempo * 60), 0, 1));
/** Altura do chão. k: passo da prova. ok(i): o ladrilho i ainda está lá. y: onde o carro está (no chão de dois andares, vale o de baixo dele). Fora do chão: VAZIO. */
export function piso(modo, x, z, k = 0, ok = () => true, y = 99) {
  if (modo === 'mz') return Math.hypot(x, z) < raioDisco(k) ? 0 : VAZIO;
  if (modo === 'mc') { const i = hexEm(x, z); if (i < 0 || Math.hypot(x - LADRILHOS[i].x, z - LADRILHOS[i].z) >= HEX) return VAZIO; for (let n = 0; n < ANDARES.length; n++) if (ANDARES[n] <= y + .3 && ok(n * LADRILHOS.length + i)) return ANDARES[n]; return VAZIO; }
  const A = ARENAS[modo]; let h = 0; for (const r of A.rampas) h = Math.max(h, emRampa(r, x, z)); for (const r of A.morros) h = Math.max(h, emRampa(r, x, z, 1)); for (const [bx, bz, w, d, bh] of A.blocos) if (Math.abs(x - bx) < w && Math.abs(z - bz) < d) h = Math.max(h, bh); return h;
}
/** Onde cada um nasce: em roda, olhando para o meio. */
export const vaga = (modo, i, n) => { const r = modo === 'mz' ? 6 : modo === 'mc' ? 8 : modo === 'mv' ? 14 : modo === 'md' ? 11.5 : modo === 'mb' ? 9.5 : 0, a = i / Math.max(1, n) * TAU + .4; if (modo === 'ma') return { x: -20 + i * 3.2, z: -21, a: 0 }; return { x: Math.sin(a) * r, z: Math.cos(a) * r, a: a + Math.PI }; };

/* ---------- física ---------- */
const G = .0036, MAXV = .2, ACEL = .0042;
/** Um carro novo na vaga. */
export const novoCarro = (id, modo, i, n, extra = {}) => { const v = vaga(modo, i, n); return { id, x: v.x, y: MODOS[modo].voa ? 3.4 : 0, z: v.z, a: v.a, vx: 0, vy: 0, vz: 0, pit: 0, rol: 0, wp: 0, wr: 0, wa: 0, chao: true, nitro: 1, hp: 100, morto: 0, fora: false, fant: 0, ar: null, pts: 0, cool: 0, arma: null, cargas: 0, escudo: 0, ultimo: null, tranco: 0, rod: 0, giro: 0, i, ...extra }; };
/**
 * Um passo de um carro: k = { x: -1 a 1, gas, freio, acao (segurando), apertou (acabou de apertar) }.
 * mundo: { modo, k (passo da prova), ok(i) }. ao: avisos de manobra { pousou(c, manobra), capotou(c), caiu(c) }.
 */
export function anda(c, k, mundo, ao = {}) {
  const M = MODOS[mundo.modo], fw = [Math.sin(c.a), Math.cos(c.a)], sd = [Math.cos(c.a), -Math.sin(c.a)], y0 = c.y;
  if (c.fant > 0) c.fant--; if (c.cool > 0) c.cool--; if (c.tranco > 0) c.tranco--; if (c.escudo > 0) c.escudo--;
  let vf = c.vx * fw[0] + c.vz * fw[1], vs = c.vx * sd[0] + c.vz * sd[1];
  if (M.voa) { // carro voador: flutua numa altura só, inclina na curva
    vf += k.gas * ACEL * 1.1 - k.freio * ACEL * 1.4; vf = prende(vf * .994, .03, MAXV * 1.15); vs *= .9; c.a += k.x * .05; c.vx = Math.sin(c.a) * vf + Math.cos(c.a) * vs; c.vz = Math.cos(c.a) * vf - Math.sin(c.a) * vs; c.x += c.vx; c.z += c.vz;
    c.y = lin(c.y, 3.4 + Math.sin(mundo.k * .05 + c.id) * .18, .1); c.rol = lin(c.rol, -k.x * .55, .12); c.pit = lin(c.pit, (k.gas - k.freio) * -.08, .1); borda(c, M.R, .5); c.rod += vf; return; }
  if (c.chao) {
    const nit = M.acao === 'Nitro' && k.acao && c.nitro > 0, tb = M.acao === 'Turbo' && k.apertou && !c.tranco, pc = M.acao === 'Pancada' && k.apertou && !c.tranco;
    if (nit) c.nitro = Math.max(0, c.nitro - .009); else c.nitro = Math.min(1, c.nitro + .0025); if (tb) { c.tranco = 150; vf += .09; } if (pc) { c.tranco = 100; vf += .16; ao.pancada?.(c); }
    const max = MAXV * (nit ? 1.4 : 1) * (c.tranco > 120 ? 1.35 : 1) * (mundo.modo === 'mc' ? .42 : 1);
    vf += k.gas * ACEL * (nit ? 1.8 : 1) - k.freio * (vf > .01 ? ACEL * 2 : ACEL * .6); vf = prende(vf, -max * .45, Math.max(max, vf * .985)); vf *= k.gas || k.freio ? .996 : .985; vs *= mundo.modo === 'mz' ? .88 : .8;
    c.a += k.x * .046 * prende(vf / .07, -1, 1) * (1 - Math.min(.4, Math.abs(vf) * 1.6));
    c.vx = Math.sin(c.a) * vf + Math.cos(c.a) * vs; c.vz = Math.cos(c.a) * vf - Math.sin(c.a) * vs;
    if (M.acao === 'Pulo' && k.apertou && !c.tranco) { c.tranco = 50; c.vy = .062; c.chao = false; c.ar = { t: 0, p: 0, r: 0, s: 0, a0: c.a, pulo: 1 }; }
  } else {
    c.vy -= G; if (mundo.modo === 'ma') { c.wp += (k.freio - k.gas) * .0062; c.wr += k.x * .0062; if (k.acao) c.wa += .004 * (c.wa >= 0 ? 1 : -1) || .004; } else c.wp += (-c.pit * .02 - c.wp * .1); c.wp = prende(c.wp * .985, -.15, .15); c.wr = prende(c.wr * .985, -.15, .15); c.wa = prende(c.wa * .99, -.12, .12);
    c.pit += c.wp; c.rol += c.wr; c.a += c.wa; if (c.ar) { c.ar.t++; c.ar.p += c.wp; c.ar.r += c.wr; c.ar.s += c.wa; }
  }
  if (c.chao && piso(mundo.modo, c.x, c.z, mundo.k, mundo.ok, y0) > y0 + .45) { const d = Math.hypot(c.x, c.z) || 1; c.x -= c.x / d * .12; c.z -= c.z / d * .12; } // preso dentro de um bloco: sai andando para o meio
  const x0 = c.x, z0 = c.z; c.x += c.vx; c.z += c.vz; c.y += c.chao ? 0 : c.vy; if (M.R) borda(c, M.R, mundo.modo === 'md' ? .6 : .4, ao);
  // chão: sobe na rampa, bate no bloco, voa quando o chão some
  const h = piso(mundo.modo, c.x, c.z, mundo.k, mundo.ok, y0);
  if (c.chao) {
    if (h > y0 + .45) { c.x = x0; c.z = z0; const vn = c.vx * fw[0] + c.vz * fw[1]; ao.bateu?.(c, Math.abs(vn)); c.vx *= -.35; c.vz *= -.35; return; }
    if (h < y0 - .12) { c.chao = false; c.vy = c.vy || 0; c.ar = { t: 0, p: 0, r: 0, s: 0, a0: c.a }; }
    else { c.vy = h - y0; c.y = h; const l = .45, hf = piso(mundo.modo, c.x + fw[0] * l, c.z + fw[1] * l, mundo.k, mundo.ok, c.y), ht = piso(mundo.modo, c.x - fw[0] * l, c.z - fw[1] * l, mundo.k, mundo.ok, c.y); c.pit = hf > VAZIO && ht > VAZIO && Math.abs(hf - ht) < 1 ? Math.atan2(hf - ht, l * 2) : 0; c.rol = lin(c.rol, 0, .3); }
  } else if (c.y <= h && h > VAZIO) {
    if (h > y0 + .45) { c.x = x0; c.z = z0; c.vx *= -.3; c.vz *= -.3; }
    else { // pouso: de rodas para baixo vale, de lado ou de ponta-cabeça capota
      const up = Math.cos(c.pit) * Math.cos(c.rol), ar = c.ar; c.y = h; c.chao = true; c.vy = 0; c.wp = c.wr = c.wa = 0;
      if (up > .45) { c.pit = 0; c.rol = 0; if (ar && !ar.pulo) ao.pousou?.(c, manobra(ar)); } else { ao.capotou?.(c); }
      c.ar = null; }
  }
  if (c.y < (mundo.modo === 'mc' ? -12 : -7)) ao.caiu?.(c);
  c.rod += vf; c.giro = k.x;
}
const borda = (c, R, quica, ao) => { for (const e of ['x', 'z']) if (Math.abs(c[e]) > R) { const v = e === 'x' ? 'vx' : 'vz'; c[e] = Math.sign(c[e]) * R; if (Math.sign(c[v]) === Math.sign(c[e])) { ao?.bateu?.(c, Math.abs(c[v])); c[v] *= -quica; } } };
/** O que a pessoa fez no ar: voltas de mortal, de capotada e de giro, e quantos pontos vale. */
export function manobra(ar) {
  const n = q => Math.floor(Math.abs(q) / TAU + .22), p = n(ar.p), r = n(ar.r), s = n(ar.s), nomes = [], vez = ['', '', ' duplo', ' triplo', ' quádruplo'];
  if (p) nomes.push((ar.p < 0 ? 'Mortal' : 'Mortal de costas') + (vez[p] ?? ` ${p}x`)); if (r) nomes.push('Capotada' + (r > 1 ? ` ${r}x` : '')); if (s) nomes.push('Parafuso' + (s > 1 ? ` ${s}x` : ''));
  const v = Math.round(ar.t * 1.5) + p * 300 + r * 240 + s * 150 + (nomes.length > 1 ? 200 : 0); return { v: ar.t < 20 ? 0 : v, nome: nomes.join(' + ') || (ar.t > 50 ? 'Voou baixo' : '') };
}

/* ---------- robôs ---------- */
/** O que o robô aperta neste passo. vivos: todos os carros da arena. */
export function robo(c, vivos, mundo, extra = {}) {
  const k = { x: 0, gas: 1, freio: 0, acao: false, apertou: false }, M = MODOS[mundo.modo], mira = (x, z) => { const d = difA(Math.atan2(x - c.x, z - c.z), c.a); k.x = prende(d * 2.2, -1, 1); if (Math.abs(d) > 1.9 && !M.voa && !M.elimina) { k.gas = 0; k.freio = 1; k.x = -k.x; } return d; }, perto = l => l.reduce((m, o) => { const d = Math.hypot(o.x - c.x, o.z - c.z); return d < m[1] ? [o, d] : m; }, [null, 1e9]);
  const outros = vivos.filter(o => o !== c && !o.fora && !o.morto), seed = (c.id * 97 + (mundo.k >> 7)) % 7;
  if (!M.voa && c.chao) { c.lento = Math.hypot(c.vx, c.vz) < .012 ? (c.lento || 0) + 1 : 0; if (c.lento > 40) { c.re = 50; c.lento = 0; } } if (c.re > 0) { c.re--; return { x: c.id % 2 ? 1 : -1, gas: 0, freio: 1, acao: false, apertou: false }; }
  if (mundo.modo === 'ma') {
    if (!c.chao) { if (c.ar && !c.ar.plano) { const T = (c.vy + Math.sqrt(c.vy * c.vy + 2 * G * Math.max(0, c.y))) / G; c.ar.plano = { n: Math.min(2, Math.floor(T * .085 / TAU)), T, tipo: seed % 3 }; } const pl = c.ar?.plano; if (pl && pl.n) { const falta = Math.max(1, pl.T - c.ar.t), alvo = pl.n * TAU, acc = pl.tipo === 1 ? c.ar.r : -c.ar.p, quer = (alvo - acc) / falta; if (pl.tipo === 1) k.x = prende((quer - c.wr) * 60, -1, 1); else { const d = prende((quer - -c.wp) * 60, -1, 1); k.gas = Math.max(0, d); k.freio = Math.max(0, -d); } } else { k.gas = 0; } return k; }
    const A = ARENAS.ma, alvo = extra.alvo; if (alvo && Math.hypot(alvo[0] - c.x, alvo[1] - c.z) < 7 && seed > 3) { const d = Math.hypot(alvo[0] - c.x, alvo[1] - c.z); mira(alvo[0], alvo[1]); const vf = Math.hypot(c.vx, c.vz); if (d < 3 && vf > .03) { k.gas = 0; k.freio = 1; } return k; }
    const r = A.rampas[(c.id + (mundo.k / 600 | 0)) % A.rampas.length], [rx, rz, ra, , L] = r, ini = [rx - Math.sin(ra) * 5, rz - Math.cos(ra) * 5], topo = [rx + Math.sin(ra) * L, rz + Math.cos(ra) * L], dentro = Math.abs(difA(c.a, ra)) < .35 && Math.hypot(c.x - rx, c.z - rz) < L + 1;
    if (dentro || Math.hypot(c.x - ini[0], c.z - ini[1]) < 2.2 && Math.abs(difA(c.a, ra)) < .6) { mira(...topo); k.acao = true; } else mira(...ini); return k;
  }
  if (mundo.modo === 'mc') { // procura um pedaço de chão inteiro e cercado de chão inteiro, e troca de ideia de tempos em tempos
    const N = LADRILHOS.length * Math.max(0, andarDe(c.y)), bom = i => mundo.ok(N + i) && !mundo.rachou?.(N + i), fw = [Math.sin(c.a), Math.cos(c.a)], em = d => piso('mc', c.x + fw[0] * d, c.z + fw[1] * d, mundo.k, mundo.ok, c.y) > c.y - .5 ? 0 : VAZIO;
    if (!c.meta || mundo.k >= c.metaAte || !bom(c.meta)) { let m = null, v = -1e9; LADRILHOS.forEach((t, i) => { if (!bom(i)) return; const d = Math.hypot(t.x - c.x, t.z - c.z); if (d < 1.6 || d > 7) return; const q = t.viz.filter(bom).length * 1.4 - d * .35 - Math.hypot(t.x, t.z) * .35 + ((i * 31 + c.id * 17) % 7) * .1; if (q > v) { v = q; m = i; } }); c.meta = m; c.metaAte = mundo.k + 45; }
    const t = LADRILHOS[c.meta]; if (t) mira(t.x, t.z); k.gas = .7; const vf = Math.hypot(c.vx, c.vz); if (c.chao && (em(1) === VAZIO || em(2) === VAZIO && vf > .07)) { if (em(1) === VAZIO && em(2.4) === 0 && vf > .06) k.apertou = true; else { c.meta = null; mira(0, 0); k.x = k.x >= 0 ? 1 : -1; if (vf > .06) { k.gas = 0; k.freio = .6; } } } return k; }
  if (mundo.modo === 'mz') { const r = raioDisco(mundo.k), dc = Math.hypot(c.x, c.z); if (dc > r - 1.8) { mira(0, 0); return k; } const [o, d] = perto(outros); if (o) { const ang = mira(o.x, o.z); if (d < 3 && Math.abs(ang) < .3) k.apertou = true; } else mira(0, 0); k.gas = .85; return k; }
  if (mundo.modo === 'mb') { const dono = extra.bomba; if (dono === c.id) { const [o] = perto(outros); if (o) mira(o.x + o.vx * 14, o.z + o.vz * 14); k.apertou = mundo.k % 90 === c.id % 90; return k; } const b = vivos.find(o => o.id === dono); if (b && Math.hypot(b.x - c.x, b.z - c.z) < 6) { const fx = c.x + (c.x - b.x), fz = c.z + (c.z - b.z); mira(prende(fx, -10, 10), prende(fz, -10, 10)); } else mira(Math.sin(mundo.k * .01 + c.id) * 8, Math.cos(mundo.k * .013 + c.id) * 8); k.gas = .8; return k; }
  // armas: caça o mais perto, pega caixa quando está fraco, atira quando está na mira
  const caixa = extra.pegas && c.hp < 55 ? perto(extra.pegas.filter(p => p.on))[0] : null; if (caixa) { mira(caixa.x, caixa.z); return k; }
  const [o, d] = perto(outros); if (!o) return k; const ang = mira(o.x + o.vx * d * 2, o.z + o.vz * d * 2); if (Math.abs(ang) < (M.voa ? .35 : .28) && d < 15) k.acao = k.apertou = true; if (d < 2.5 && !M.bate) { k.gas = 0; k.freio = .5; } return k;
}

/* ---------- modelos ---------- */
const listras = (q, x0, z0, a, w, L, h, c1, c2, morro) => { const P = (u, v) => { const y = morro ? h * (1 - Math.abs(2 * u / L - 1)) : h * u / L; return [x0 + Math.sin(a) * u + Math.cos(a) * v, y, z0 + Math.cos(a) * u - Math.sin(a) * v]; }, n = morro ? 8 : 6; for (let i = 0; i < n; i++) { const u0 = L * i / n, u1 = L * (i + 1) / n; q.quad(P(u0, -w), P(u1, -w), P(u1, w), P(u0, w), i % 2 ? c1 : c2, 0); if (!morro || true) { for (const s of [-1, 1]) q.quad(P(u0, s * w).map((v, j) => j === 1 ? 0 : v), P(u0, s * w), P(u1, s * w), P(u1, s * w).map((v, j) => j === 1 ? 0 : v), '#3a3550', 0, null, [Math.cos(a) * s, 0, -Math.sin(a) * s]); } } if (!morro) q.quad(P(L, -w).map((v, j) => j === 1 ? 0 : v), P(L, -w), P(L, w), P(L, w).map((v, j) => j === 1 ? 0 : v), '#2b2740', 0, null, [Math.sin(a), 0, Math.cos(a)]); };
/** Morro: a malha segue a mesma altura que o carro sente, com as laterais em rampa. */
const morro = (q, r, c1, c2) => { const [x0, z0, a, w, L] = r, nu = 8, nv = 6, P = (i, j) => { const u = L * i / nu, v = -w + 2 * w * j / nv, x = x0 + Math.sin(a) * u + Math.cos(a) * v, z = z0 + Math.cos(a) * u - Math.sin(a) * v; return [x, emRampa(r, x + Math.sin(a) * 1e-4, z + Math.cos(a) * 1e-4, 1) + .01, z]; }; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) q.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), i % 2 ? c1 : c2, 0); };
const chao = (q, R, c1, c2, n = 8) => { const p = R * 2 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -R + i * p, z = -R + j * p; q.quad([x, 0, z], [x, 0, z + p], [x + p, 0, z + p], [x + p, 0, z], (i + j) % 2 ? c1 : c2, 0, null, [0, 1, 0]); } };
const muro = (q, R, c) => { for (const [x, z, w, d] of [[0, -R - .3, R + .6, .3], [0, R + .3, R + .6, .3], [-R - .3, 0, .3, R + .6], [R + .3, 0, .3, R + .6]]) q.caixa(x, 0, z, w * 2, .9, d * 2, c); for (let i = -R; i <= R; i += 4) for (const [x, z] of [[i, -R - .3], [i, R + .3], [-R - .3, i], [R + .3, i]]) q.caixa(x, .9, z, .7, .12, .7, '#ffcf4a', { tipo: 2 }); };
export function modelos(m) {
  ensina(m);
  m.modela('ch_ma', () => { const q = new Malha(), A = ARENAS.ma; chao(q, 24, '#8cc0e0', '#7db2d6', 12); muro(q, 24, '#4a4e6a'); for (const r of A.rampas) listras(q, ...r, '#f4c22f', '#242033'); for (const r of A.morros) morro(q, r, '#ff7a5c', '#f4f0f6'); return q; });
  m.modela('ch_md', () => { const q = new Malha(), A = ARENAS.md; chao(q, 17, '#6a5a64', '#5f5059', 10); muro(q, 17, '#3a3038'); for (const r of A.morros) morro(q, r, '#c9433f', '#2b2530'); for (const [x, z, w, d, h] of A.blocos) { q.caixa(x, 0, z, w * 2, h, d * 2, '#a8733f'); for (const s of [-1, 1]) q.caixa(x + s * w * .5, 0, z, .12, h + .02, d * 2 + .04, '#7a4f2a'); } for (const [x, z] of A.pegas) q.cone(x, 0, z, .9, .9, .02, 14, '#3a3038'); return q; });
  m.modela('ch_mb', () => { const q = new Malha(), A = ARENAS.mb; chao(q, 13, '#e8d9b8', '#dccaa4', 8); muro(q, 13, '#8a5a3a'); for (const [x, z, w, d, h] of A.blocos) { q.cone(x, 0, z, w, w * .85, h, 10, '#d8403a'); q.cone(x, h, z, w * .9, w * .9, .15, 10, '#f4f5f8'); } q.cone(0, 0, 0, 2.4, 2.4, .02, 20, '#c9433f'); q.cone(0, .02, 0, 1.8, 1.8, .01, 20, '#e8d9b8'); return q; });
  m.modela('ch_disco', () => { const q = new Malha(); q.cone(0, -.6, 0, .92, 1, .6, 40, '#5b6b88'); q.cone(0, 0, 0, 1, 1, .01, 40, '#eef0f4'); q.cone(0, .012, 0, .93, .93, .01, 40, '#e0503f', { tipo: 0 }); q.cone(0, .02, 0, .86, .86, .01, 40, '#f2f3f6'); q.cone(0, .025, 0, .12, .12, .01, 20, '#2f6fd0'); return q; });
  for (const [k, y] of [['ch_agua', -7.5], ['ch_agua2', -14]]) m.modela(k, () => { const q = new Malha(); q.quad([-200, y, -200], [-200, y, 200], [200, y, 200], [200, y, -200], '#2d7fb8', 0, null, [0, 1, 0]); return q; });
  const hexa = c => () => { const q = new Malha(), P = i => { const a = i / 6 * TAU + Math.PI / 6; return [Math.cos(a) * HEX * .96, 0, Math.sin(a) * HEX * .96]; }; for (let i = 0; i < 6; i++) { const a = P(i), b = P(i + 1); q.tri([0, 0, 0], b, a, c, 0, [0, 1, 0]); q.quad([a[0], -.35, a[2]], a, b, [b[0], -.35, b[2]], '#3b3550', 0); } return q; };
  m.modela('ch_hexa', hexa('#7fd3ff')); m.modela('ch_hexa4', hexa('#b48cff')); m.modela('ch_hexa5', hexa('#7dffb0')); m.modela('ch_hexa2', hexa('#ff9a5a')); m.modela('ch_hexa3', hexa('#c6f0ff'));
  m.modela('ch_anel', () => { const q = new Malha(), n = 24; for (let i = 0; i < n; i++) { const t = i / n * TAU, u = (i + 1) / n * TAU, P = (w, r, z) => [Math.cos(w) * r, Math.sin(w) * r + 1.3, z]; for (const [a, b, z] of [[1.15, 1.3, 0]]) { q.quad(P(t, a, z - .06), P(t, b, z - .06), P(u, b, z - .06), P(u, a, z - .06), '#ffcf4a', 2); q.quad(P(u, a, z + .06), P(u, b, z + .06), P(t, b, z + .06), P(t, a, z + .06), '#ffcf4a', 2); } } return q; });
  m.modela('ch_alvo', () => { const q = new Malha(); [[1.4, '#f2f3f6'], [1.15, '#e0503f'], [.8, '#f2f3f6'], [.45, '#e0503f']].forEach(([r, c], i) => q.cone(0, .02 + i * .004, 0, r, r, .004, 24, c, { tipo: 2 })); q.cone(0, 0, 0, .05, .05, 2.6, 6, '#f2f3f6').cone(0, 2.6, 0, .35, 0, .6, 4, '#ffcf4a', { tipo: 2 }); return q; });
  m.modela('ch_bala', () => new Malha().caixa(0, -.05, 0, .09, .09, .5, '#ffe27a', { tipo: 2 }));
  m.modela('ch_missil', () => { const q = new Malha(); q.cone(0, 0, -.3, .09, .09, .5, 6, '#e8ebf2'); q.caixa(0, -.06, -.35, .32, .03, .12, '#d8403a'); q.cone(0, -.12, -.42, .12, 0, .2, 6, '#ffb43c', { tipo: 2 }); return q; });
  m.modela('ch_mina', () => new Malha().bola(0, 0, 0, .32, .16, .32, '#33343e', { n: 10 }).bola(0, .14, 0, .09, .09, .09, '#ff3a30', { n: 6, tipo: 2 }));
  [['#ff5a4a', 'M'], ['#4fcf7a', '+'], ['#42a4ff', 'E'], ['#ffcf4a', 'X']].forEach(([c], i) => m.modela('ch_pega' + i, () => new Malha().caixa(0, .15, 0, .62, .62, .62, c, { tipo: 2 }).caixa(0, .14, 0, .66, .12, .66, '#1b1b26').caixa(0, .14, 0, .12, .66, .66, '#1b1b26')));
  m.modela('ch_bomba', () => new Malha().bola(0, .45, 0, .34, .34, .34, '#1f1f29', { n: 12 }).cone(0, .76, 0, .06, .06, .16, 6, '#c9ced9').bola(0, .95, 0, .1, .1, .1, '#ffcf4a', { n: 6, tipo: 2 }));
  m.modela('ch_jato', () => new Malha().cone(0, -.35, 0, .05, .34, .3, 10, '#5fd0ff', { tipo: 2 }).cone(0, -.42, 0, .2, .02, .12, 10, '#ffffff', { tipo: 2 }));
  m.modela('ch_bum', () => new Malha().bola(0, .4, 0, 1, .8, 1, '#ffb43c', { n: 10, tipo: 2, ruido: .35 }).bola(0, .6, 0, .6, .6, .6, '#fff3c2', { n: 8, tipo: 2 }));
}

/* ---------- a cena ---------- */
/**
 * x: { modo, semente, carro, turma, op, piloto, fim({ v, quadro }) }. turma (online): outros, passo, lance(e, solto), lances(), eu, ids, dono.
 * Devolve a cena. Ao acabar, fim recebe os pontos do seu aparelho e o quadro com todos.
 */
export function chapa(E, x) {
  const modo = x.modo, M = MODOS[modo], m = E.screen.mundo, tu = x.turma, online = !!tu?.aoVivo, juiz = !online || !!tu.dono, rng = new Rng(x.semente >>> 0), fx = new Particles(300), som = f => { try { E.sound.play(FX[f]); } catch { /* sem som */ } };
  if (m) modelos(m);
  const eu = online ? tu.eu : 0, ids = online ? [...tu.ids].sort((a, b) => a - b) : [0], robos = robosDe(x.semente, TURMA - ids.length), todosIds = [...ids, ...robos.map(r => r.id)], vagaDe = id => todosIds.indexOf(id), n = todosIds.length;
  const meuCarro = { ...x.carro, pecas: [...(x.carro.pecas || [])] }, me = novoCarro(eu, modo, vagaDe(eu), n, { nome: 'Você', carro: meuCarro, local: true, eu: true, quem: codigo(x.piloto?.() || NOVO()) });
  const bots = robos.map(r => novoCarro(r.id, modo, vagaDe(r.id), n, { nome: r.nome, carro: r.carro, robo: true, local: juiz, quem: true }));
  const remotos = (tu?.outros || []).map(o => ({ ...novoCarro(o.id, modo, vagaDe(o.id), n), nome: o.nome, cor: o.cor, carro: { ...meuCarro, cor: o.cor || null }, trilho: o.trilho, quem: true, rel: null }));
  const todos = () => [me, ...bots, ...remotos], daId = id => todos().find(c => c.id === id), nomeDe = id => daId(id)?.nome || '?';
  const quadro = Object.fromEntries(todosIds.map(id => [id, { pts: 0, abates: 0, mortes: 0, dano: 0, derrub: 0, quedas: 0, vivoAte: null }]));
  const bt = new Botoes(E, x.op || {}, L => { const y = L ? 216 : 366, w = L ? 512 : 256; return { esq: { x: 6, y, w: L ? 72 : 58, h: 66, seta: -1, tecla: ['left'] }, dir: { x: L ? 84 : 70, y, w: L ? 72 : 58, h: 66, seta: 1, tecla: ['right'] }, freio: { x: w - (L ? 146 : 122), y: y + 16, w: L ? 60 : 50, h: 50, t: M.voa ? 'Freia' : 'Freio\nRé', cor: COR.vermelho, tecla: ['down', 'b'] }, gas: { x: w - (L ? 80 : 66), y, w: L ? 74 : 60, h: 66, t: 'Acelera', cor: COR.verde, tecla: ['up'] }, acao: { x: w / 2 - (L ? 60 : 50), y: L ? 236 : 310, w: L ? 120 : 100, h: L ? 44 : 48, t: M.acao, cor: COR.amarelo, tecla: ['a', 'space'] } }; });
  let t = 0, fase = 'conta', fimT = 0, yaw = me.a, msg = [], feito = false, bomba = { dono: -1, fim: 0, desde: 0 }, proxBomba = 0, alvo = 0, aneisT = {}, pisos = new Map(), pegas = (ARENAS[modo].pegas || []).map(([a, b], i) => ({ i, x: a, z: b, on: true, volta: 0, tipo: i % (modo === 'md' ? 4 : 3) })), tiros = [], buns = [], nbala = 0;
  let vistos = 0;
  const diz = (a, cor = 13, d = 120) => { msg = [{ a, cor, d }, ...msg].slice(0, 3); };
  const mundo = { modo, get k() { return t; }, ok: i => { const q = pisos.get(i); return q === undefined || t - q < CAI; }, rachou: i => pisos.has(i) };
  const alvoDe = j => ARENAS.ma.alvos[(j * 5 + (x.semente % 7)) % ARENAS.ma.alvos.length];
  /* ---- lances: cada coisa que acontece passa por aqui, a sua e a dos outros ---- */
  const lanca = (e, solto) => { aplica(e, eu, true); if (online) tu.lance(e, solto); };
  const aplica = (e, de, meu) => {
    const [tipo, a, b, c, d, f, g, h] = e, Q = quadro[a], soJuiz = !meu && de !== 0; // o que só o dono decide
    if (tipo === 'b') { if (juiz || soJuiz) return; let r = bots.find(q => q.id === a); if (!r) return; (r.trilho ??= new Trilho(true)).poe(t, [b, c, d, f, g, h, e[8], e[9]]); return; }
    if (tipo === 'dano' && Q) { if (quadro[b]) quadro[b].dano += c; const v = daId(a); if (v?.local) v.hp -= c; if (v && (v === me || daId(b) === me)) som('hit'); return; }
    if (tipo === 'morre' && Q) { Q.mortes++; if (quadro[b] && b !== a) quadro[b].abates++; const v = daId(a); if (v) explode(v); if (v?.local) { v.morto = 150; v.hp = 0; } if (b === eu && a !== eu) diz(`Você derrubou ${nomeDe(a)}! +100`, 22); else if (a === eu) diz(quadro[b] && b !== a ? `${nomeDe(b)} te derrubou` : 'Você explodiu', 11); return; }
    if (tipo === 'pts' && Q) { Q.pts = b; return; }
    if (tipo === 'caiu' && Q) { Q.quedas++; if (quadro[b] && b !== a) { quadro[b].derrub++; if (b === eu) diz(`Derrubou ${nomeDe(a)}! +100`, 22); } const v = daId(a); if (M.elimina && v) { v.fora = true; Q.vivoAte = t; if (a !== eu) diz(`${nomeDe(a)} caiu fora`, 7, 90); } return; }
    if (tipo === 'piso') { if (!pisos.has(a) && a >= 0 && a < LADRILHOS.length * ANDARES.length && Number.isInteger(a)) pisos.set(a, t); return; }
    if (tipo === 'pega') { const p = pegas[a]; if (p) { p.on = false; p.volta = t + 600; } return; }
    if (tipo === 'tiro') { tiros.push({ de: a, tipo: b, x: c, y: d, z: f, a: g, alvo: h, vida: b === 2 ? 900 : b === 1 ? 160 : 34, id: nbala++ }); if (Math.hypot(c - me.x, f - me.z) < 14 && t % 3 === 0) som('zap'); return; }
    if (tipo === 'bomba') { if (soJuiz) return; bomba = { dono: a, fim: t + b, desde: t }; if (a === eu) diz('A BOMBA É SUA! Encosta em alguém!', 11, 150); return; }
    if (tipo === 'bum') { if (soJuiz) return; const v = daId(a); if (v) { explode(v); v.fora = true; } if (quadro[a]) quadro[a].vivoAte = t; bomba = { dono: -1, fim: 0, desde: t }; diz(a === eu ? 'A bomba estourou na sua mão!' : `Bum! ${nomeDe(a)} tá fora`, a === eu ? 11 : 13); return; }
    if (tipo === 'passa') { if (juiz && a === bomba.dono && t - bomba.desde > 40 && daId(b) && !daId(b).fora) lanca(['bomba', b, Math.max(60, bomba.fim - t)]); return; }
    if (tipo === 'acabou') { if (soJuiz) return; encerra(); }
  };
  const explode = c => { buns.push({ x: c.x, y: c.y, z: c.z, t: 0 }); if (Math.hypot(c.x - me.x, c.z - me.z) < 18) som('boom'); };
  /** Dano num carro deste aparelho: só quem é dono do carro decide. */
  const fere = (c, de, q) => { if (!c.local || c.morto || c.fora || c.fant > 0 || q <= 0) return; q = Math.round(q * (c.escudo > 0 ? .35 : 1)); if (!q) return; lanca(['dano', c.id, de, q]); if (c.hp <= 0) lanca(['morre', c.id, de]); };
  const renasce = c => { if (modo === 'ma') { Object.assign(c, { vx: 0, vy: 0, vz: 0, pit: 0, rol: 0, wp: 0, wr: 0, wa: 0, chao: true, ar: null, y: Math.max(0, piso(modo, c.x, c.z)), fant: 60 }); return; } const l = todosIds.map((_, i) => vaga(modo, i, n)), longe = l.sort((p, q) => Math.min(...todos().filter(o => o !== c).map(o => Math.hypot(o.x - q.x, o.z - q.z))) - Math.min(...todos().filter(o => o !== c).map(o => Math.hypot(o.x - p.x, o.z - p.z))))[0]; Object.assign(c, novoCarro(c.id, modo, c.i, n, { nome: c.nome, carro: c.carro, local: c.local, eu: c.eu, robo: c.robo, quem: c.quem, pts: c.pts, nitro: 1 }), { x: longe.x, z: longe.z, a: longe.a, fant: 120 }); if (modo === 'mz') { const k2 = Math.min(1, (raioDisco(t) - 1.6) / 6); c.x *= k2; c.z *= k2; } if (c === me) yaw = c.a; };
  const caiu = c => { if (!c.local || c.fora || c.morto) return; const u = c.ultimo && t - c.ultimo.t < 300 ? c.ultimo.id : -1; lanca(['caiu', c.id, u]); if (c === me) { diz(M.elimina ? 'Você caiu!' : 'Caiu! -60', 11); som('hurt'); } if (!M.elimina) c.morto = 110; };
  const avisos = c => ({
    pousou: (q, r) => { if (modo !== 'ma' || !r.v) return; q.pts += r.v; if (q.local) lanca(['pts', q.id, q.pts]); if (q === me) { diz(`${r.nome || 'Pousou'} +${r.v}`, 22); som('coin'); } },
    capotou: q => { if (modo !== 'ma') return; q.morto = 80; if (q === me) { diz('Capotou! Perdeu a manobra', 11); som('hurt'); } explode(q); },
    caiu, bateu: (q, v) => { if (M.bate && v > .09) fere(q, q.id, (v - .09) * 40); }, pancada: q => { if (q === me) som('roll'); },
  });
  /* ---- os outros jogadores: cada um do jeito que chegou pela rede ---- */
  const poeRemoto = o => {
    const T = o.trilho; if (!T || T.ultimo < 0) return; o.rel = o.rel === null ? T.ultimo - t : lin(o.rel, T.ultimo - t, .08); const v = T.em(t + o.rel - 8); if (!v) return; const px = o.x, pz = o.z;
    [o.x, o.y, o.z, o.a, o.pit, o.rol] = v; o.hp = v[6] ?? 100; const fl = v[7] | 0; o.morto = fl & 1 ? 1 : 0; o.fora = !!(fl & 2) || o.fora; o.fant = fl & 4 ? 1 : 0; o.escudo = fl & 8 ? 1 : 0; o.chao = !(fl & 16); o.vx = lin(o.vx, o.x - px, .5); o.vz = lin(o.vz, o.z - pz, .5); o.rod += Math.hypot(o.vx, o.vz);
  };
  const estado = c => [c.x, c.y, c.z, c.a, c.pit, c.rol, Math.max(0, c.hp), (c.morto ? 1 : 0) | (c.fora ? 2 : 0) | (c.fant ? 4 : 0) | (c.escudo ? 8 : 0) | (c.chao ? 0 : 16)];
  /* ---- encostar: cada aparelho empurra só os carros dele ---- */
  const encosta = () => {
    const l = todos().filter(c => !c.morto && !c.fora); for (const a of l) { if (!a.local) continue; for (const b of l) { if (a === b || (b.local && b.id < a.id)) continue; const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz); if (d > .72 || d < 1e-4 || Math.abs(a.y - b.y) > .7 || M.voa) continue;
      const nx = dx / d, nz = dz / d, sobra = .72 - d, ambos = b.local, forca = modo === 'mz' ? 1.55 : 1.05, rel = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
      a.x += nx * sobra * (ambos ? .5 : .9); a.z += nz * sobra * (ambos ? .5 : .9); if (ambos) { b.x -= nx * sobra * .5; b.z -= nz * sobra * .5; }
      if (rel > 0) { const j = rel * forca; a.vx += nx * j * (ambos ? .5 : 1); a.vz += nz * j * (ambos ? .5 : 1); if (ambos) { b.vx -= nx * j * .5; b.vz -= nz * j * .5; } if (M.bate) { fere(a, b.id, (rel - .05) * 260); if (ambos) fere(b, a.id, (rel - .05) * 260); } if (rel > .04 && (a === me || b === me)) som('hit'); }
      a.ultimo = { id: b.id, t }; if (ambos) b.ultimo = { id: a.id, t };
      if (modo === 'mb' && bomba.dono >= 0 && t - bomba.desde > 40) { const [de, para] = bomba.dono === a.id ? [a, b] : bomba.dono === b.id ? [b, a] : []; if (de?.local && !para.fora) { if (juiz) lanca(['bomba', para.id, Math.max(60, bomba.fim - t)]); else lanca(['passa', de.id, para.id]); bomba.desde = t + 20; } }
    } }
  };
  /* ---- tiros ---- */
  const atira = c => { if (!M.armas || c.cool > 0 || c.morto || c.fora) return; const fw = [Math.sin(c.a), Math.cos(c.a)]; if (c.arma && c.cargas > 0) { c.cargas--; c.cool = 24; const alvo = todos().filter(o => o !== c && !o.morto && !o.fora).sort((p, q) => Math.hypot(p.x - c.x, p.z - c.z) - Math.hypot(q.x - c.x, q.z - c.z))[0]; if (c.arma === 'mina') lanca(['tiro', c.id, 2, c.x - fw[0] * .9, c.y, c.z - fw[1] * .9, c.a, -1]); else lanca(['tiro', c.id, 1, c.x + fw[0] * .9, c.y + .35, c.z + fw[1] * .9, c.a, alvo ? alvo.id : -1]); if (!c.cargas) c.arma = null; if (c === me) som('power'); return; } c.cool = 7; lanca(['tiro', c.id, 0, c.x + fw[0] * .8, c.y + .35, c.z + fw[1] * .8, c.a + (Math.random() - .5) * .04, -1], true); };
  const voaTiros = () => {
    for (const p of tiros) { p.vida--; if (p.tipo === 2) { if (t % 20 === 0) p.pisca = !p.pisca; } else { if (p.tipo === 1) { const o = daId(p.alvo); if (o && !o.morto && !o.fora) { const d = difA(Math.atan2(o.x - p.x, o.z - p.z), p.a); p.a += prende(d, -.055, .055); } } const v = p.tipo === 1 ? .3 : .5; p.x += Math.sin(p.a) * v; p.z += Math.cos(p.a) * v; }
      if (M.R && (Math.abs(p.x) > M.R + 1 || Math.abs(p.z) > M.R + 1)) p.vida = 0; if (!M.voa && p.tipo !== 2 && piso(modo, p.x, p.z) > p.y) p.vida = 0;
      for (const c of todos()) { if (c.id === p.de || c.morto || c.fora || p.vida <= 0) continue; const r = p.tipo === 2 ? .75 : p.tipo === 1 ? .7 : M.voa ? .75 : .6; if (Math.hypot(c.x - p.x, c.z - p.z) < r && Math.abs(c.y + .3 - p.y) < .8) { if (c.local) fere(c, p.de, p.tipo === 2 ? 40 : p.tipo === 1 ? 34 : 7); if (p.tipo) explode(p); p.vida = 0; } } }
    tiros = tiros.filter(p => p.vida > 0);
  };
  const pegaCaixa = c => { for (const p of pegas) { if (!p.on) { if (t >= p.volta) p.on = true; continue; } if (!c.local || c.morto || Math.hypot(c.x - p.x, c.z - p.z) > .85) continue; lanca(['pega', p.i]); if (p.tipo === 0) { c.arma = 'missil'; c.cargas = 3; } else if (p.tipo === 1) c.hp = Math.min(100, c.hp + 45); else if (p.tipo === 2) c.escudo = 480; else { c.arma = 'mina'; c.cargas = 3; } if (c === me) { diz(['Míssil teleguiado! x3', 'Conserto +45', 'Escudo!', 'Minas! x3'][p.tipo], 14); som('coin'); } } };
  /* ---- o fim ---- */
  const vivos = () => todos().filter(c => !c.fora && (!c.trilho || c.robo || t - (c.visto ?? t) < 300));
  const pontos = id => { const q = quadro[id], c = daId(id); if (!q) return 0; if (modo === 'ma') return c?.local ? c.pts : q.pts; if (M.armas) return q.abates * 100 + q.dano; if (modo === 'mz') return Math.max(0, 500 + q.derrub * 100 - q.quedas * 60); const vivo = Math.max(0, (q.vivoAte ?? Math.min(t, fimT || t)) - LARGA); return Math.round(vivo / 6) + (q.vivoAte === null && fase === 'fim' ? 500 : 0); };
  const encerra = () => { if (fase === 'fim') return; fase = 'fim'; fimT = t; if (M.elimina) { for (const c of todos()) if (!c.fora && quadro[c.id] && quadro[c.id].vivoAte === null) diz(c === me ? 'Você sobreviveu! +500' : `${c.nome} sobreviveu`, c === me ? 22 : 7, 200); } som('start'); };
  const ordem = () => todosIds.map(id => ({ id, nome: id === eu ? 'Você' : nomeDe(id), v: pontos(id), robo: id >= ID_ROBO })).sort((a, b) => b.v - a.v);
  /* ---- câmera ---- */
  const larga = () => E.w > 300, camera = () => { const L = larga(), foco = L ? 220 : 170, dist = M.voa ? 4.2 : 3.5, alt = M.voa ? 2.2 : 1.6, c = me.fora ? vivos().find(q => q.y > -3) || me : me, vel = Math.hypot(c.vx, c.vz), rumo = !c.chao && vel > .03 ? Math.atan2(c.vx, c.vz) : c.a; if (!c.morto) yaw += difA(rumo, yaw) * (c.chao ? .1 : .05); const sa = Math.sin(yaw), ca = Math.cos(yaw), cy = Math.max(c.y, 0) + alt, yc = E.h * (L ? .56 : .5); return { x: c.x - sa * dist, y: cy, z: c.z - ca * dist, yaw, foco, hz: yc + (Math.max(c.y, 0) + .3 - cy) * foco / dist }; };
  const cena = {
    tipo: 'chapa', canPause: !online, chapa: modo, get me() { return me; }, get bots() { return bots; }, get fase() { return fase; }, get t() { return t; }, get quadro() { return quadro; }, get bomba() { return bomba; }, get tiros() { return tiros; }, get viuEventos() { return vistos; }, ordem, pontos, pisos,
    update() {
      t++; bt.update(); fx.update(); for (const q of msg) q.d--; msg = msg.filter(q => q.d > 0); for (const b of buns) b.t++; buns = buns.filter(b => b.t < 40);
      if (online) for (const { i, e } of tu.lances()) { vistos++; aplica(e, i, false); }
      for (const o of remotos) { const u = o.trilho?.ultimo ?? -1; if (u !== o.ult) { o.ult = u; o.visto = t; } poeRemoto(o); }
      if (!juiz) for (const r of bots) { const v = r.trilho?.em(t - 8); if (v) { const px = r.x, pz = r.z; [r.x, r.y, r.z, r.a, r.pit, r.rol] = v; r.hp = v[6]; const fl = v[7] | 0; r.morto = fl & 1; r.fora = !!(fl & 2) || r.fora; r.fant = fl & 4 ? 1 : 0; r.chao = !(fl & 16); r.vx = lin(r.vx, r.x - px, .5); r.vz = lin(r.vz, r.z - pz, .5); r.rod += Math.hypot(r.vx, r.vz); } }
      if (fase === 'conta') { if (t >= LARGA) { fase = 'vale'; som('start'); diz('VAI!', 22, 60); if (juiz && modo === 'mb') proxBomba = t + 90; } }
      const manda = fase === 'vale', fim = LARGA + M.tempo * 60;
      const meus = [me, ...(juiz ? bots : [])];
      for (const c of meus) {
        if (c.fora) continue; if (c.morto > 0) { if (--c.morto === 0) renasce(c); continue; }
        const ctl = !manda ? { x: 0, gas: 0, freio: 0, acao: false, apertou: false } : c === me ? { x: bt.x, gas: +bt.seguro('gas'), freio: +bt.seguro('freio'), acao: bt.seguro('acao'), apertou: bt.apertou('acao') } : robo(c, todos(), mundo, { alvo: alvoDe(c.alvos || 0), bomba: bomba.dono, pegas });
        anda(c, ctl, mundo, avisos(c)); if (M.armas && ctl.acao) atira(c); if (M.armas) pegaCaixa(c);
        if (c.hp <= 0 && !c.morto && M.armas) c.morto = 150;
        if (modo === 'mc' && c.chao && manda) { const i = hexEm(c.x, c.z), n2 = andarDe(c.y); if (i >= 0 && n2 >= 0) { const q = n2 * LADRILHOS.length + i; if (!pisos.has(q)) lanca(['piso', q]); } }
        if (modo === 'ma' && c.chao && manda) { const j = c.alvos || 0, [ax, az] = alvoDe(j); if (Math.hypot(c.x - ax, c.z - az) < 1.4 && Math.hypot(c.vx, c.vz) < .02) { c.alvos = j + 1; c.pts += 800; lanca(['pts', c.id, c.pts]); if (c === me) { diz('Parou no alvo! +800', 22); som('power'); } } }
        if (modo === 'ma' && !c.chao) ARENAS.ma.rampas.forEach((r, q) => { const [rx, rz, ra, , L, h] = r, ax2 = rx + Math.sin(ra) * (L + 5.5), az2 = rz + Math.cos(ra) * (L + 5.5), ay = h + 2.2, key = c.id + ':' + q; if ((aneisT[key] ?? -1e9) + 360 < t && Math.hypot(c.x - ax2, c.z - az2) < 1.6 && Math.abs(c.y + .3 - ay) < 1.3) { aneisT[key] = t; c.pts += 150; if (c.local) lanca(['pts', c.id, c.pts]); if (c === me) { diz('Passou no anel! +150', 14, 70); som('coin'); } } });
      }
      if (manda) { encosta(); if (M.armas) voaTiros(); }
      // o que só o juiz faz: robôs, bomba e o fim
      if (juiz && online && t % 3 === 0) for (const r of bots) tu.lance(['b', r.id, ...estado(r)].map((q, i) => i > 1 && i < 8 ? Math.round(q * 1000) / 1000 : q), true);
      if (juiz && manda && modo === 'mb') { if (bomba.dono < 0 && proxBomba && t >= proxBomba) { const l = vivos(); if (l.length > 1) { const q = l[rng.int(0, l.length - 1)]; lanca(['bomba', q.id, rng.int(540, 900)]); proxBomba = 0; } } else if (bomba.dono >= 0 && t >= bomba.fim) { lanca(['bum', bomba.dono]); proxBomba = t + 100; } }
      if (juiz && manda && (t >= fim || M.elimina && vivos().length <= 1 && t > LARGA + 60)) { if (online) lanca(['acabou']); else encerra(); }
      if (!juiz && manda && t >= fim + 600) encerra();
      if (fase === 'fim' && !feito && t - fimT > 170) { feito = true; const v = Math.max(0, Math.round(pontos(eu))); E.go(x.fim({ v, quadro: ordem() })); return; }
      if (online && fase !== 'fim') tu.passo(t, estado(me), fase === 'vale' ? (t - LARGA) / (fim - LARGA) : 0);
    },
    draw(s) {
      const w = s.w, h = s.h, L = larga(), cam = camera(), tm = ARENAS[modo];
      if (m?.livre) {
        const obj = [], objT = k => obj.push(k), carros = [];
        const fixas = modo === 'mv' ? ['cidadeChao'] : modo === 'mz' ? ['ch_agua'] : modo === 'mc' ? ['ch_agua2'] : ['ch_' + modo], inteiros = modo === 'mv' ? ['cidadeCasas'] : [];
        if (modo === 'mz') objT(['ch_disco', 0, 0, 0, 0, 1, raioDisco(t), raioDisco(t)]);
        if (modo === 'mc') ANDARES.forEach((y, n2) => LADRILHOS.forEach((q, i) => { const c = pisos.get(n2 * LADRILHOS.length + i); if (c === undefined) return objT([['ch_hexa', 'ch_hexa4', 'ch_hexa5'][n2], q.x, y, q.z, 0, 1]); const d = t - c; if (d < CAI) objT([d % 8 < 4 && d > CAI - 20 ? 'ch_hexa3' : 'ch_hexa2', q.x + (d > CAI - 15 ? Math.sin(d * 2.1) * .04 : 0), y, q.z, 0, 1]); else if (d < CAI + 50) objT(['ch_hexa2', q.x, y - ((d - CAI) ** 2) * .004, q.z, 0, 1]); }));
        if (modo === 'ma') { ARENAS.ma.rampas.forEach(([rx, rz, ra, , L2, h2]) => objT(['ch_anel', rx + Math.sin(ra) * (L2 + 5.5), h2 + .9, rz + Math.cos(ra) * (L2 + 5.5), ra, 1])); const [ax, az] = alvoDe(me.alvos || 0); objT(['ch_alvo', ax, 0, az, t * .02, 1]); }
        for (const p of pegas) if (p.on) objT(['ch_pega' + p.tipo, p.x, (M.voa ? 3.2 : .1) + Math.sin(t * .06 + p.i) * .1, p.z, t * .03, 1]);
        for (const p of tiros) objT([p.tipo === 2 ? 'ch_mina' : p.tipo === 1 ? 'ch_missil' : 'ch_bala', p.x, p.tipo === 2 ? piso(modo, p.x, p.z) + .05 : p.y, p.z, p.a, 1]);
        for (const b of buns) objT(['ch_bum', b.x, b.y, b.z, b.t * .1, .4 + b.t * .06]);
        for (const c of todos()) { if (c.y < (modo === 'mc' ? -11 : -6)) continue; if (c.morto && M.armas) continue; if (c.fora && modo === 'mb') continue; const pisca = c.fant > 0 && t % 8 < 3; if (pisca) continue; const ch = M.voa ? 0 : piso(modo, c.x, c.z, t, mundo.ok); carros.push({ c: c.carro, x: c.x, y: c.y, z: c.z, a: c.a, rx: c.pit, rz: c.rol, quem: c.quem, rod: c.rod / .14, est: (c.giro || 0) * .5, eu: c === me ? 1 : 0, tom: 1.6, chao: ch > VAZIO ? ch : null }); if (M.voa) for (const s2 of [-1, 1]) objT(['ch_jato', c.x + Math.cos(c.a) * s2 * .3, c.y + .1, c.z - Math.sin(c.a) * s2 * .3, 0, 1]); if (bomba.dono === c.id) objT(['ch_bomba', c.x, c.y + .95 + Math.sin(t * .2) * .05, c.z, t * .1, 1]); if (c.escudo > 0) objT(['ch_bum', c.x, c.y + .1, c.z, t * .05, .5]); }
        const na = m.livre(s, { cam, tema: M.tema, alcance: [40, 95], longe: 120, fixas, inteiros, objetos: obj, carros }) || null;
        if (na) for (const c of todos()) { if (c === me || c.fora || c.morto) continue; const [a, b, d] = na(c.x, c.y + 1.05, c.z); if (d > .5 && d < 40 && a > 0 && a < w) { const cor = c.robo ? 5 : TINTA[c.cor] ?? 7; s.text(c.nome.split(' ')[0] + (bomba.dono === c.id ? ' 💣' : ''), a, b, cor, { align: 'center', outline: 0 }); if (M.armas) { s.rect(a - 12, b + 9, 24, 3, 0); s.rect(a - 12, b + 9, 24 * prende(c.hp / 100, 0, 1), 3, c.hp > 40 ? 22 : 11); } } }
        if (na) for (const b of buns) if (b.t < 2) { const [a, b2, d] = na(b.x, b.y + .5, b.z); if (d > .5) fx.emit(a, b2, { n: 14, colors: [13, 14, 11, 5], speed: 3, life: 26 }); }
      } else plano(s);
      fx.draw(s);
      /* painel */
      s.rect(0, 0, w, 24, 1); s.rect(0, 24, w, 1, 3); const fim = LARGA + M.tempo * 60, resta = Math.max(0, Math.ceil((fim - Math.max(t, LARGA)) / 60));
      s.text(M.nome, 6, 8, 13); s.text(M.elimina ? `${vivos().length} em pé` : `${resta}s`, w / 2, 8, resta < 10 && !M.elimina ? 11 : 7, { align: 'center' }); s.text(`${Math.round(pontos(eu))} pts`, w - 6, 8, 22, { align: 'right' });
      const o = ordem(); o.slice(0, 4).forEach((q, i) => { const y = 30 + i * 11; s.rect(w - 92, y - 2, 88, 11, q.id === eu ? 3 : 1); s.text(`${i + 1}º ${q.nome.split(' ')[0]}`, w - 90, y, q.id === eu ? 13 : q.robo ? 5 : 7); s.text(String(q.v), w - 6, y, 7, { align: 'right' }); });
      if (M.armas) { s.rect(6, 30, 60, 6, 0); s.rect(6, 30, 60 * prende(me.hp / 100, 0, 1), 6, me.hp > 40 ? 22 : 11); if (me.arma) s.text(`${me.arma === 'mina' ? 'Mina' : 'Míssil'} x${me.cargas}`, 6, 40, 14); if (me.escudo > 0) s.text('Escudo', 6, me.arma ? 50 : 40, 25); }
      if (modo === 'ma') { s.rect(6, 30, 50, 5, 0); s.rect(6, 30, 50 * me.nitro, 5, 25); s.text('Nitro', 60, 29, 5); if (!me.chao && me.ar) { const r = manobra(me.ar); if (r.nome) s.text(r.nome, w / 2, L ? 60 : 92, 14, { align: 'center', outline: 0 }); } }
      if (modo === 'mb' && bomba.dono >= 0) { const q = Math.max(0, Math.ceil((bomba.fim - t) / 60)), meu = bomba.dono === eu; s.text(meu ? `BOMBA COM VOCÊ: ${q}s` : `Bomba com ${nomeDe(bomba.dono).split(' ')[0]}: ${q}s`, w / 2, 30, meu && t % 20 < 10 ? 11 : 13, { align: 'center', outline: 0 }); }
      if (modo === 'mz') s.text(`Plataforma ${raioDisco(t).toFixed(1)} m`, 6, 30, 5);
      if (me.morto && !me.fora) s.text(M.armas ? 'Voltando...' : '', w / 2, h * .4, 7, { align: 'center' });
      if (me.fora && fase !== 'fim') s.text('Você está fora. Assistindo...', w / 2, h * .34, 7, { align: 'center', outline: 0 });
      if (fase === 'conta') { const q = Math.ceil((LARGA - t) / 60); s.text(String(Math.max(1, q)), w / 2, L ? 80 : 120, 13, { align: 'center', scale: 6, outline: 0 }); s.text(M.nome, w / 2, L ? 60 : 96, 7, { align: 'center', scale: 2, outline: 0 }); }
      msg.forEach((q, i) => s.text(q.a, w / 2, (L ? 96 : 140) + i * 14, q.cor, { align: 'center', outline: 0, scale: i || q.a.length > 22 ? 1 : 2 }));
      if (fase === 'fim') { s.rect(20, h * .2, w - 40, 30 + o.length * 14, 1); s.text('ACABOU!', w / 2, h * .2 + 8, 13, { align: 'center', scale: 2, outline: 0 }); o.forEach((q, i) => { const y = h * .2 + 30 + i * 14; s.text(`${i + 1}º ${q.nome}`, 30, y, q.id === eu ? 13 : q.robo ? 5 : 7); s.text(String(q.v), w - 30, y, 7, { align: 'right' }); }); }
      else bt.draw(s);
    },
  };
  /** Sem 3D: a arena vista de cima, para celular sem placa de vídeo. */
  const plano = s => { const w = s.w, h = s.h, R = M.R || 11, k2 = Math.min(w, h - 120) / (R * 2.3), cx = w / 2, cy = 40 + (h - 160) / 2, P = (x2, z2) => [cx + (x2 - me.x * .3) * k2, cy - (z2 - me.z * .3) * k2]; s.clear(1); if (modo === 'mz') { const r = raioDisco(t) * k2, [a, b] = P(0, 0); s.rect(a - r, b - r, r * 2, r * 2, 3); } else if (modo === 'mc') LADRILHOS.forEach((q, i) => { const n2 = Math.max(0, andarDe(me.y)) * LADRILHOS.length; if (!mundo.ok(n2 + i)) return; const [a, b] = P(q.x, q.z); s.rect(a - 4, b - 4, 8, 8, pisos.has(n2 + i) ? 14 : 25); }); else { const [a, b] = P(-R, R); s.rect(a, b, R * 2 * k2, R * 2 * k2, 3); } for (const c of todos()) { if (c.fora || c.morto) continue; const [a, b] = P(c.x, c.z); s.rect(a - 3, b - 3, 6, 6, c === me ? 13 : c.robo ? 5 : TINTA[c.cor] ?? 7); s.rect(a + Math.sin(c.a) * 5 - 1, b - Math.cos(c.a) * 5 - 1, 2, 2, 7); } for (const p of tiros) { const [a, b] = P(p.x, p.z); s.rect(a, b, 2, 2, 14); } };
  return cena;
}
