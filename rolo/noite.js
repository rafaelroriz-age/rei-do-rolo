// A madrugada: corridas ilegais, a luz do farol, a sirene e a fuga da polícia.
import { COMPRIDO, DO_LADO } from './carros3d.js';
import { Rng, Particles, Surface, approach, clamp } from '../motor/index.js';
import { BAYER } from '../motor/superficie.js';
import { MODELOS, CORES, POR_PRECO, ficha } from './regras.js';
import { FX, hash, ridge, parallax } from '../jogos/comum.js';
import { Botoes, COR, SETAS } from './botoes.js';
import { estrada, CORRIDA } from './corridas.js';
import { TINTA, tamanho } from './turma.js';

/** risco: chance de a polícia aparecer, antes de contar a fama e quantas corridas você já fez na noite. */
export const MADRUGADA = {
  avenida: { t: 'Racha na avenida', d: 'Três rivais, trânsito aberto', risco: .3, cor: [10, 11, 9, 7], usa: 'Potência', como: 'O trânsito não parou para a corrida. Quem chega primeiro leva tudo.', niveis: [
    { nome: 'Avenida Beira-Rio', entrada: 500, premio: 2000, pots: [2.8, 3.4, 4], n: 1700 }, { nome: 'Marginal', entrada: 3000, premio: 12000, pots: [5.6, 6.2, 6.8], n: 2000 }, { nome: 'Ponte Nova', entrada: 12000, premio: 48000, pots: [8, 8.8, 9.5], n: 2300 }].map(q => ({ ...q, ceu: [0, 1, 28], predios: 1, noite: true })) },
  serra: { t: 'Touge da madrugada', d: 'Farol, curva e contramão', risco: .2, cor: [28, 29, 1, 7], usa: 'Aderência', como: 'Só o farol ilumina. Vem carro pela esquerda: fuja quando piscar o aviso.', niveis: [
    { nome: 'Estrada Velha', entrada: 600, premio: 2600, pot: 3.4, curva: [6, 9], n: 1700 }, { nome: 'Serra da Neblina', entrada: 3500, premio: 15000, pot: 6.8, curva: [7, 10.5], n: 2000 }, { nome: 'Curva da Caveira', entrada: 12000, premio: 52000, pot: 9.9, curva: [8, 12], n: 2300 }].map(q => ({ ...q, ceu: [0, 1, 2], mata: [19, 0], noite: true })) },
  viaduto: { t: 'Arrancada no viaduto', d: '402 metros, sem licença', risco: .25, cor: [13, 14, 17, 0], usa: 'Potência', como: 'As mesmas regras da pista, com rival mais forte e prêmio maior.', niveis: [{ nome: 'Viaduto do Centro', entrada: 800, premio: 2000 }, { nome: 'Pista do aeroporto', entrada: 4000, premio: 10000 }, { nome: 'Túnel Norte', entrada: 15000, premio: 38000 }] },
  documento: { t: 'Valendo o documento', d: 'Quem perde entrega o carro', risco: .3, cor: [3, 4, 2, 7], usa: 'Potência', como: 'Arrancada única. Ganhou, leva o carro do rival. Perdeu, volta a pé.', niveis: [] },
};

/* ---------- luz ---------- */
const mascaras = new Map();
/** Escurece a estrada fora do farol. hz: linha do horizonte. base: pé do carro. */
export function farol(s, pal, hz, base, cx = s.w / 2) {
  const k = `${s.w}|${s.h}|${hz}|${base}|${cx | 0}`; let m = mascaras.get(k);
  if (!m) { m = new Uint8Array(s.w * base); for (let y = 0; y < base; y++) { const v = clamp((y - hz) / (base - hz), 0, 1), larg = 26 + v * s.w * .4; for (let x = 0; x < s.w; x++) { const d = (Math.abs(x - cx) - larg) / 26, alto = clamp((hz - 26 - y) / 30, 0, 1), l = 4 - clamp(d * 1.6 + 1, 0, 2.4) - alto * .4; m[y * s.w + x] = clamp(Math.floor((y < hz - 30 ? Math.max(3, l) : l) + BAYER[(y & 3) * 4 + (x & 3)]), 1, 4); } } if (mascaras.size > 6) mascaras.clear(); mascaras.set(k, m); }
  const sh = pal.shade, px = s.px; for (let o = 0; o < m.length; o++) { const l = m[o], c = px[o]; if (l < 4 && (c < 32 || c > 63)) px[o] = sh[l][c]; }
}
/** O mesmo para a cidade vista de cima: claro em volta do carro e no facho do farol. */
export function farolCima(s, pal, x0, y0, a) {
  const ca = Math.cos(a), sa = Math.sin(a), sh = pal.shade, px = s.px; for (let y = 0, o = 0; y < s.h; y++) for (let x = 0; x < s.w; x++, o++) { const dx = x - x0, dy = (y - y0) * 2, f = dx * ca + dy * sa, l = Math.abs(dy * ca - dx * sa), r = dx * dx + dy * dy, b = BAYER[(y & 3) * 4 + (x & 3)]; let n = 2; if (f > 0 && f < 170 && l < 14 + f * .4) n = f > 120 && b > (170 - f) / 50 ? 3 : 4; else if (r < 2600) n = 4; else if (r < 7000 && b > (r - 2600) / 4400) n = 3; if (n < 4) px[o] = sh[n][px[o]]; }
}
/** Luz da sirene nas beiradas da tela. */
export function giroflex(s, frame, forca = 1) { const v = frame >> 3 & 1, n = Math.round(14 * forca); for (let i = 0; i < n; i++) { const d = (1 - i / n) * .7; s.dither(i, 40, 1, s.h - 40, v ? 10 : 25, d); s.dither(s.w - 1 - i, 40, 1, s.h - 40, v ? 25 : 10, d); } }
export const sirene = E => { if (E.frame % 24 === 0) E.sfx({ duty: .5, f: E.frame % 48 ? [620, 900] : [900, 620], t: .38, v: .13 }); };
/** Liga a sirene no fim de uma corrida, sem mexer na cena dela. perto(cena) diz quando. */
export function comSirene(E, cena, perto) { const u = cena.update, d = cena.draw; let on = 0; cena.update = function () { u.call(this); if (on || perto(this)) { if (!on) E.sfx(FX.hurt); on++; sirene(E); } }; cena.draw = function (s) { d.call(this, s); if (on) { giroflex(s, E.frame, Math.min(1, on / 60)); if (on < 130 && on & 16) s.text('Sujou! Polícia!', s.w / 2, s.h * .32, 11, { align: 'center', scale: 2, outline: 0 }); } }; return cena; }

/** Quem virou a noite pisca demorado no meio do jogo. nivel: 1 (já melhorou) ou 2. */
export function comSono(E, cena, nivel = 1, leve = false) {
  const u = cena.update, d = cena.draw, D = leve ? 34 : 34 + nivel * 12; let t = 0, prox = 260 + Math.random() * 120, k = 0; cena.sono = nivel;
  cena.update = function () { u.call(this); if (this.acabou) { k = 0; return; } if (k) { if (--k === 0) prox = t + (nivel > 1 ? 300 : 520) + Math.random() * 220; } else if (++t > prox) { k = D; E.sfx({ wave: 'tri', f: [190, 90], t: .5, v: .16 }); } };
  cena.draw = function (s) { d.call(this, s); if (!k) return; const f = Math.sin((1 - k / D) * Math.PI) ** .7 * (nivel > 1 ? 1 : .8), w = s.w, y0 = 41, h = s.h - y0; for (let x = 0; x < w; x++) { const q = ((x - w / 2) / (w / 2)) ** 2, a = Math.round(h * .5 * f * (.92 + q * .2)); s.rect(x, y0, 1, Math.min(h, a), 0); s.rect(x, s.h - a, 1, a, 0); s.rect(x, y0 + a, 1, 2, 15); s.rect(x, s.h - a - 2, 1, 2, 15); } if (f > .5) s.text('Zzz', w / 2, y0 + 30, 6, { align: 'center', scale: 3 }); };
  return cena;
}

/* ---------- fuga ---------- */
const skyline = ridge(512, 200, 7, [[2, 3, 0], [31, 5, 1], [57, 6, 2]], 28);
const VIATURA = { m: 'via', pecas: [], cor: null, defeitos: [], sabe: [] };
/** Fuga pela cidade. Encheu o cerco, já era. Chegou ao fim da avenida ou sumiu do retrovisor, escapou. */
export function fuga(E, { carro, procurado = 0, semente, get, ui, op = {}, visual, turma, fim }) {
  const outs = turma?.outros.map(o => visual.naPista({ ...carro, cor: o.cor }, 0, { o, x: 0, z: -1e7, size: 800, label: o.nome, labelColor: TINTA[o.cor] })) || [], rng = new Rng(semente), r = estrada(rng, 1900, 1, get), seg = r.seg, f = ficha(carro), FIM = (r.segs.length - 90) * seg, VMAX = 132 + f.pot * 8.5, ACEL = .6 + f.pot * .14, SAIDA = .0052 - f.ader * .00033, fx = new Particles(); r.focal = 256; r.tema = 'avenida';
  const p = { x: 0, z: 26 * seg, v: VMAX * .82, nos: f.nos, gas: 0, treme: 0, roda: 0, giro: 0, dir: 0, vira: 0 }, larga = () => E.w > 300, CHAO = () => larga() ? 247 : 297, HZ = () => Math.round(E.h * r.horizon);
  const pm = [], n0 = 1 + Math.min(2, procurado >> 1), entra = (z, x) => pm.push({ x, z, v: p.v, alvo: x, g: 0 }), KP = (op.facil ? .92 : .95) + Math.min(5, procurado) * .007; for (let i = 0; i < n0; i++) entra(p.z - 1900 - i * 900, i % 2 ? .5 : -.5);
  const coisas = [], comum = () => ({ m: rng.pick(POR_PRECO.slice(0, 22)), pecas: [], cor: rng.pick([null, ...CORES]), defeitos: [] });
  const bloqueios = [.34, .7].map(k => ({ i: Math.floor(FIM / seg * k), livre: rng.pick([-1, 0, 1]) })), beco = Math.floor(FIM / seg * .53), viaLado = visual.imagem(VIATURA, 'lado');
  for (const b of bloqueios) { for (const l of [-1, 0, 1]) if (l !== b.livre) coisas.push({ tag: 'bloqueio', img: viaLado, carro: VIATURA, giro: 1.05, x: l * .64, z: b.i * seg, size: 1150 }); for (const l of [-1, 0, 1]) if (l !== b.livre) for (const k of [14, 8]) coisas.push({ tag: 'cone', img: get('cone'), x: l * .64, z: (b.i - k) * seg, size: 260 }); }
  for (let k = -3; k < 4; k += 3) r.prop(beco + k, get('setas'), 1.32, 620);
  for (let i = 60; i < FIM / seg - 30; i += rng.int(20, 36)) { if (bloqueios.some(b => Math.abs(i - b.i) < 34)) continue; const l = rng.pick([-1, -1, 0, 1]), c = comum(), vem = l < 0; coisas.push(visual.naPista(c, vem, { tag: 'carro', x: l * .62, z: i * seg, v: vem ? -rng.range(40, 60) : rng.range(55, 90), size: 800 })); if (rng.chance(.16)) coisas.push({ tag: 'oleo', img: get('oleo'), x: rng.pick([-.62, 0, .62]), z: (i + 10) * seg, size: 700 }); }
  let t = 0, tFim = 0, cerco = 0, batidas = 0, acabou = 0, escapou = false, aviso = 'Suma do retrovisor!', avisoT = 110, longe = 0; const diz = (m, d = 60) => { aviso = m; avisoT = d; }, frenteVia = visual.deFrente(VIATURA), trasVia = visual.imagem(VIATURA, 'tras');
  const bt = new Botoes(E, op, () => { const b = E.h - 74, m = { ...SETAS(b), freio: { x: E.w - 78, y: b + 34, w: 72, h: 32, t: 'Freio', cor: COR.vermelho, tecla: ['b', 'down'] } }; if (f.nos) m.nitro = { x: E.w - 78, y: b - 10, w: 72, h: 38, t: 'Nitro ' + p.nos, cor: COR.azul, off: !p.nos, tecla: ['a'] }; return m; });
  const bate = (k, m, c = 0) => { p.v *= k; p.treme = op.tremor === false ? 1 : 13; cerco += c; batidas++; if (op.vibra) globalThis.navigator?.vibrate?.(35); E.sfx(FX.hit); E.hitstop(3); diz(m, 40); }, perto = () => Math.min(...pm.map(q => p.z - q.z)), acaba = ok => { acabou = 1; tFim = t; turma?.fecha(t, [p.z - 26 * seg, p.x]); escapou = ok; E.sfx(ok ? FX.power : FX.hurt); diz(ok ? 'Despistou!' : 'Cercado! Fim da linha', 150); };
  return {
    canPause: true, fuga: true, p, pm, coisas, bloqueios, bt, FIM, beco, seg, get cerco() { return cerco; }, get acabou() { return acabou; }, get escapou() { return escapou; },
    init() { this.resize(); E.sound.play(CORRIDA); }, resize() { const k = larga() ? .67 : 1; E.screen.gradient(40, [[0, 0], [90 * k, 1], [150 * k, 28]]); },
    update() {
      t++; bt.update(); sirene(E); if (turma) { if (!acabou) turma.passo(t, [p.z - 26 * seg, p.x], p.z / FIM); for (const o of outs) { const q = o.o.trilho.em(t); if (q) { o.z = 26 * seg + q[0]; o.x = clamp(q[1], -1.7, 1.7); } o.size = tamanho(o.z - p.z); if (o.o.fim && q && t > o.o.trilho.ultimo + 60) o.z = -1e7; } } if (avisoT) avisoT--; for (const k of ['gas', 'treme', 'roda']) if (p[k]) p[k]--; const vivo = !acabou, s = r.at(p.z), fora = Math.abs(p.x) > 1.08, dir = vivo ? clamp(bt.x, -1, 1) : 0;
      if (vivo && p.nos && !p.gas && bt.apertou('nitro')) { p.nos--; p.gas = 80; E.sfx({ wave: 'noise', f: [1200, 5000], t: .7, v: .4 }); diz('Nitro!', 40); }
      const max = acabou ? escapou ? VMAX : 0 : VMAX * (fora ? .5 : 1) + (p.gas ? 62 : 0); p.v = p.v > max ? Math.max(max, p.v - (fora ? 3 : acabou ? 2.4 : 1)) : Math.min(max, p.v + (p.gas ? 4 : ACEL * (1.25 - p.v / VMAX * .7))); if (vivo && bt.seguro('freio')) p.v = Math.max(16, p.v - 4);
      const k = p.v / 180; p.x = clamp(p.x + (p.roda ? Math.sin(p.roda * .4) * .5 : dir) * (.026 + f.ader * .0014) * Math.min(1, k * 1.7) - s.curve * k * k * SAIDA, -1.7, 1.7); p.z = Math.min(p.z + p.v, r.length - 40 * seg); p.giro += s.curve * k * 1.7; p.dir = dir; p.vira = approach(p.vira, p.roda ? Math.sin(p.roda * .3) * .8 : dir * .22, .06); if (E.frame % 5 === 0) E.sfx({ wave: 'saw', f: [48 + p.v * .55 + (p.gas ? 30 : 0)], t: .09, v: .07 });
      for (const b of bloqueios) if (vivo && !b.viu && b.i * seg - p.z < 11000) { b.viu = 1; diz('Bloqueio! Vá pel' + ['a esquerda', 'o meio', 'a direita'][b.livre + 1], 95); E.sfx({ duty: .5, f: [900, 500], t: .3, v: .2 }); }
      if (vivo && beco * seg - p.z < 9000 && beco * seg > p.z && !this.avisou) { this.avisou = 1; diz('Beco à direita! Encoste lá', 90); } if (vivo && !this.entrou && Math.abs(p.z - beco * seg) < 3.5 * seg && p.x > .8) { this.entrou = 1; for (const q of pm) q.z -= 4200; cerco = Math.max(0, cerco - 40); diz('Cortou pelo beco!', 80); E.sfx(FX.coin); }
      for (const o of coisas) {
        if (o.dead || o.z < p.z - 3000) continue; if (o.v) o.z += o.v; const dz = o.z - p.z; if (!vivo || o.usado || dz > (o.v ? COMPRIDO : o.tag === 'bloqueio' ? 1100 : 650) || dz < -(o.v ? COMPRIDO : p.v * .6 + 90) || Math.abs(o.x - p.x) > (360 + o.size / 2) / r.width) continue; if (o.tag === 'carro' && !o.vem && o.z < p.z) continue; o.usado = true;
        if (o.tag === 'oleo') { p.roda = 40; diz('Óleo!', 40); E.sfx(FX.hurt); } else if (o.tag === 'cone') { o.dead = true; bate(.86, 'Cone!'); } else if (o.tag === 'bloqueio') { bate(.25, 'Bateu no bloqueio!', 26); p.x += (o.x > p.x ? -1 : 1) * .3; } else { bate(o.vem ? .4 : .5, o.vem ? 'Contramão!' : 'Bateu!', 12); p.x += Math.sign(p.x - o.x || 1) * .2; o.v = Math.abs(o.v) + 30; }
      }
      // cada viatura corre atrás, se alinha e joga o carro em cima
      let junto = 0; for (const [i, q] of pm.entries()) { const falta = p.z - q.z; q.v = approach(q.v, acabou ? escapou ? VMAX * .6 : Math.max(0, p.v + falta * .01) : VMAX * KP * (1 + clamp(falta / 60000, -.12, .05)), 1.1 + f.pot * .14); q.z += q.v; if (falta < 2400) { q.alvo = p.x + (i % 2 ? .32 : -.32) * (Math.sin(t * .03 + i) > .2 ? 0 : 1.4); } else q.alvo = [-.55, .55, 0][i % 3]; q.x = approach(q.x, clamp(q.alvo, -1, 1), .014); if (vivo && Math.abs(falta) < COMPRIDO + 150) junto++; if (vivo && Math.abs(falta) < COMPRIDO && Math.abs(q.x - p.x) < .36) { const d = Math.sign(p.x - q.x) || 1; p.x += d * .06; q.x -= d * .1; if (Math.abs(falta) < DO_LADO) q.v *= .985; else if (falta > 0) q.v *= .93; else { p.v *= .982; q.v += 2; } if (!p.treme) { p.treme = 8; if (!(p.rala > t)) { cerco += 4.5; batidas++; } p.rala = t + 40; E.sfx(FX.hit); } } }
      if (vivo) { cerco = clamp(cerco + (junto ? .07 + .05 * junto + (p.v < 60 ? .5 : 0) : -.14), 0, 100); if (perto() > 10500) longe++; else longe = 0; if (cerco >= 100) acaba(false); else if (p.z >= FIM || longe > 60) acaba(true); } if (acabou && ++acabou > 140) E.go(fim({ escapou, batidas, tempo: t / 60, passos: tFim, caminho: clamp(Math.round(p.z / FIM * 100), 0, 99) })); fx.update();
    },
    draw(s) {
      const vz = Math.max(0, p.z - r.back), w = s.w, cx = w / 2, base = CHAO(), hz = HZ(), h = clamp((r.height(vz + 6000) - r.height(vz + 800)) / 260, -20, 20), tr = p.treme && op.tremor !== false ? (E.frame & 2 ? 2 : -2) : 0, tres = r.em3d(s); r.quadro3d = { base: base - 3, jogador: { carro, giro: p.vira, dy: tr } }; if (!tres) { s.clear(40); for (let i = 0; i < 30; i++) s.pset(hash(i) * w, 42 + hash(i, 1) * 60, i % 3 ? 4 : 6); parallax(s, skyline, hz - 33 + h * .5, p.giro * .4); }
      r.draw(s, { x: p.x, z: vz }, [...coisas.filter(o => !o.dead && o.z > (tres ? p.z - 3000 : vz) && o.z < vz + 21000), ...outs.filter(o => o.z > p.z - (tres ? 3000 : 260)), ...pm.filter(q => q.z > (tres ? p.z - 3000 : vz + 150)).map(q => { q.img = trasVia; q.carro = VIATURA; q.size = 800; return q; })]); if (!tres) farol(s, E.screen.palette, hz, base);
      for (const o of coisas) if (o.vem && !o.dead && o.z > p.z + 1200 && o.z < p.z + 5200 && Math.abs(o.x - p.x) < .5 && E.frame & 4) s.text('!', cx, base - 96, 13, { align: 'center', scale: 3, outline: 0 });
      if (!tres) { s.ellipse(cx, base - 3, 42, 5, 1); const im = visual.atravessado(carro, p.vira); s.sprite(im, cx - im.w / 2 + p.dir * 2, base - im.h + tr); } if (p.gas) for (const [i, d] of [-16, 16].entries()) { const q = get('fogo_azul'), e = tres && E.screen.mundo.escape?.[i] || [cx + d, base - 11 + q.h / 2]; s.sprite(q, e[0] - q.w / 2, e[1] - q.h / 2 + (E.frame & 2), { angle: 1.57, scale: .6 }); } fx.draw(s); giroflex(s, E.frame, clamp(1.2 - perto() / 7000, .15, 1));
      s.rect(0, 0, w, 40, 1); s.rect(0, 40, w, 1, 3); s.text('Cerco', 8, 7, cerco > 65 ? 11 : 7); s.rect(44, 6, 84, 9, 0); s.rect(45, 7, 82 * cerco / 100, 7, cerco > 65 ? 11 : cerco > 35 ? 12 : 13); s.text(Math.round(p.v * 1.05) + ' km/h', 8, 21, 6); s.rect(8, 34, w - 16, 4, 0); s.rect(9, 35, (w - 18) * clamp(p.z / FIM, 0, 1), 2, 22);
      // retrovisor
      const mx = w - 108, my = 4, mw = 100, mh = 28; s.rect(mx - 2, my - 1, mw + 4, mh + 2, 0); s.rect(mx, my, mw, mh, 1); s.poly([[mx + 40, my + 9], [mx + 60, my + 9], [mx + mw, my + mh], [mx, my + mh]], 2); for (const q of [...pm].sort((a, b) => a.z - b.z)) { const d = p.z - q.z; if (d < 250 || d > 12000) continue; const e = clamp(620 / (d + 480), .08, .62), W = frenteVia.w * e, H = frenteVia.h * e, X = clamp(mx + mw / 2 - (q.x - p.x) * 46 * (e + .25) - W / 2, mx, mx + mw - W), Y = Math.min(my + mh - H, my + 9 + e * 24 - H * .4); s.stretch(frenteVia, X, Y, W, H); s.rect(X + W / 2 - W * .3, Y - 1, W * .3, 2, E.frame & 8 ? 10 : 2); s.rect(X + W / 2, Y - 1, W * .3, 2, E.frame & 8 ? 2 : 26); } s.frame(mx - 1, my - 1, mw + 2, mh + 2, 5);
      ui.s = s; if (avisoT) ui.text(aviso, cx - 118, larga() ? 88 : 158, 236, 13, { align: 'center', scale: aviso.length > 18 ? 1 : 2, outline: 0 }); if (!larga() || E.input.touched) bt.draw(s); else if (f.nos) s.text('Nitro ' + p.nos, w - 8, s.h - 14, p.nos ? 26 : 31, { align: 'right', outline: 0 });
    },
  };
}
