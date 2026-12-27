// GRUTA FUNDA — exploração vista de cima. Mostra: fases sorteadas por semente, luz e escuridão, mapa que se quebra, troca de cores.
import { Surface, TileMap, World, Camera, Particles, Rng, approach } from '../motor/index.js';
import { hearts, FX, logo, blink, hash } from './comum.js';

/* ---------- desenhos ---------- */
const corpo = (s, f, lado) => {                       // lado: 0 frente, 1 costas, 2 perfil (direita)
  const b = f % 2, passo = [0, 1, 0, -1][f];
  s.rect(5 + (lado === 2 ? passo * 2 : 0), 17 - (passo > 0 ? 1 : 0), 3, 3, 15); s.rect(10 - (lado === 2 ? passo * 2 : 0), 17 - (passo < 0 ? 1 : 0), 3, 3, 15);
  s.rect(4, 11 + b, 10, 6, 25); s.rect(4, 11 + b, 10, 1, 26); s.rect(4, 15 + b, 10, 1, 24);
  if (lado === 1) { s.rect(5, 11 + b, 8, 5, 17); s.rect(5, 11 + b, 8, 1, 18); s.rect(8, 11 + b, 2, 5, 16); }
  s.ball(9, 7.5 + b, 5.4, 4.6, lado === 1 ? [8, 15] : [17, 18, 18]);
  if (lado !== 1) { s.rect(4, 7 + b, 1, 5, 15); if (lado === 0) s.rect(13, 7 + b, 1, 5, 15); s.rect(lado ? 11 : 6, 8 + b, 1, 2, 0); s.rect(lado ? 14 : 11, 8 + b, 1, 2, 0); s.pset(lado ? 13 : 8, 11 + b, 11); } else s.rect(5, 9 + b, 8, 3, 15);
  s.ball(9, 4.5 + b, 5.8, 3.8, [9, 10, 11, 11, 12]); s.rect(3, 6 + b, 12, 1, 10);
  if (lado === 0) { s.circle(9, 4 + b, 1.6, 7); } if (lado === 2) s.rect(14, 4 + b, 2, 3, 7);
  s.outline(0);
};
const ana = [0, 1, 2].map(l => [0, 1, 2, 3].map(f => Surface.bake(18, 22, s => corpo(s, f, l))));
const picareta = Surface.bake(18, 18, s => { s.line(3, 15, 12, 6, 16); s.line(4, 15, 13, 6, 17); s.line(7, 3, 12, 4, 5); s.line(7, 4, 13, 5, 31); s.line(13, 5, 15, 11, 31); s.line(14, 5, 16, 11, 5); s.outline(0); });
const gosma = [0, 1, 2].map(f => Surface.bake(20, 16, s => {
  const [rx, ry, y] = [[7, 5, 10], [8.4, 3.8, 11], [5.8, 6, 8]][f]; s.ball(9.5, y, rx, ry, [20, 21, 22, 23]); s.rect(6, y - 1, 2, 3, 0); s.rect(11, y - 1, 2, 3, 0); s.pset(6, y - 1, 7); s.pset(11, y - 1, 7); s.outline(0);
}));
const morc = [0, 1].map(f => Surface.bake(22, 14, s => {
  const y = f ? 2 : 10; s.poly([[10, 5], [4, y], [0, y + 1], [4, 8], [10, 9]], 28); s.poly([[12, 5], [17, y], [21, y + 1], [17, 8], [12, 9]], 28); s.ball(11, 7, 3, 3.6, [28, 29]); s.rect(9, 6, 1, 1, 13); s.rect(12, 6, 1, 1, 13); s.pset(9, 2, 29); s.pset(12, 2, 29); s.outline(0);
}));
const tocha = [0, 1, 2].map(f => Surface.bake(12, 20, s => { s.rect(5, 9, 2, 9, 16); s.rect(4, 9, 4, 2, 15); s.ellipse(5.5, 6, 2.6, 3 + f % 2, 11); s.ellipse(5.5 + f % 2 * .4, 6.6, 1.8, 2, 13); s.pset(5 + f - 1, 2, 12); s.outline(0); }));
const oleo = Surface.bake(12, 15, s => { s.rect(2, 5, 8, 8, 10); s.rect(2, 5, 2, 8, 11); s.rect(4, 2, 4, 3, 31); s.rect(3, 7, 6, 4, 14); s.rect(5, 8, 2, 2, 12); s.outline(0); });
const cristal = Surface.bake(12, 14, s => { s.poly([[5, 1], [9, 5], [8, 12], [3, 12], [2, 5]], 26); s.poly([[5, 1], [5, 12], [3, 12], [2, 5]], 27); s.line(5, 2, 5, 11, 6); s.outline(24); });
const escada = Surface.bake(16, 16, s => { s.rect(0, 0, 16, 16, 0); s.frame(0, 0, 16, 16, 16); s.rect(3, 0, 2, 15, 17); s.rect(11, 0, 2, 15, 17); for (const y of [2, 6, 10]) s.rect(3, y, 10, 2, 18); s.rect(1, 12, 14, 3, 0); });

const chao = [0, 1, 2, 3].map(v => Surface.bake(16, 16, s => { s.rect(0, 0, 16, 16, 16); s.dither(0, 0, 16, 16, 15, .28); for (let i = 0; i < 3; i++) { const x = hash(i, v) * 12 | 0, y = hash(i, v + 7) * 13 | 0; s.rect(x, y, 2 + i, 1, 17); s.rect(x, y + 1, 2 + i, 1, 15); } }));
const chaoSombra = chao.map(c => Surface.bake(16, 16, s => { s.sprite(c, 0, 0); s.rect(0, 0, 16, 3, 8); s.dither(0, 3, 16, 3, 8, .5); }));
const topo = Array.from({ length: 16 }, (_, m) => Surface.bake(16, 16, s => { // m: quais vizinhos são chão (1 cima, 2 direita, 4 baixo, 8 esquerda)
  s.rect(0, 0, 16, 16, 2); s.dither(0, 0, 16, 16, 1, .4); if (m & 1) { s.rect(0, 0, 16, 2, 4); s.rect(0, 2, 16, 1, 3); } if (m & 2) s.rect(14, 0, 2, 16, 3); if (m & 8) s.rect(0, 0, 2, 16, 4);
}));
const face = [0, 1, 2].map(v => Surface.bake(16, 16, s => {
  s.rect(0, 0, 16, 16, 3); s.rect(0, 0, 16, 2, 5); s.rect(0, 2, 16, 1, 4); s.dither(0, 11, 16, 5, 2, .6); s.rect(0, 15, 16, 1, 1);
  for (let i = 0; i < 4; i++) { const x = hash(i, v + 20) * 12 | 0, y = 4 + hash(i, v + 30) * 8 | 0; s.rect(x, y, 4, 2, 4); s.rect(x, y + 2, 4, 1, 2); }
}));
const trinca = Surface.bake(16, 16, s => { s.line(8, 2, 6, 7, 0); s.line(6, 7, 11, 10, 0); s.line(11, 10, 8, 14, 0); s.line(6, 7, 2, 9, 0); s.line(9, 2, 7, 7, 5); });
const parede = (x, y, m) => {
  const v = (a, b) => m.char(x + a, y + b); const livre = c => c !== '#' && c !== '*';
  return livre(v(0, 1)) && y < m.h - 1 ? face[hash(x, y) * 3 | 0] : topo[(livre(v(0, -1)) ? 1 : 0) | (livre(v(1, 0)) ? 2 : 0) | (livre(v(-1, 0)) ? 8 : 0)];
};
const comGema = new Map(), gema = (x, y, m) => { const b = parede(x, y, m); if (!comGema.has(b)) comGema.set(b, Surface.bake(16, 16, s => { s.sprite(b, 0, 0); s.sprite(cristal, 2, 1); })); return comGema.get(b); };
const piso = (x, y, m) => ('#*'.includes(m.char(x, y - 1)) ? chaoSombra : chao)[hash(x, y) * 4 | 0];
const legend = { '#': { solid: true, rocha: true, img: parede }, '*': { solid: true, rocha: true, gema: true, img: gema }, '.': { img: piso }, E: { img: escada } };

/** Cava a gruta com um bêbado: anda ao acaso abrindo caminho. A escada fica no ponto mais distante. */
export function cava(nivel) {
  const r = new Rng(nivel * 7919 + 13), w = 30 + nivel * 2, h = 22 + nivel, g = Array.from({ length: h }, () => Array(w).fill('#'));
  let x = w >> 1, y = h >> 1, livre = 0; const p0 = { tx: x, ty: y }; let dx = 1, dy = 0;
  while (livre < w * h * .36) {
    for (const [a, b] of [[0, 0], [1, 0], [0, 1]]) if (g[y + b][x + a] === '#' && x + a < w - 2 && y + b < h - 2) { g[y + b][x + a] = '.'; livre++; }
    if (r.chance(.3)) [dx, dy] = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    x = Math.max(2, Math.min(w - 4, x + dx)); y = Math.max(2, Math.min(h - 4, y + dy));
  }
  const dist = g.map(l => l.map(() => -1)), fila = [[p0.tx, p0.ty]]; dist[p0.ty][p0.tx] = 0; let longe = fila[0];
  for (let i = 0; i < fila.length; i++) { const [a, b] = fila[i]; longe = fila[i]; for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (g[b + d][a + c] === '.' && dist[b + d][a + c] < 0) { dist[b + d][a + c] = dist[b][a] + 1; fila.push([a + c, b + d]); } }
  g[longe[1]][longe[0]] = 'E';
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) if (g[j][i] === '#' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g[j + b][i + a] === '.') && r.chance(.07)) g[j][i] = '*';
  const vagas = fila.filter(([a, b]) => dist[b][a] > 6 && g[b][a] === '.');
  return { rows: g.map(l => l.join('')), p0, saida: { tx: longe[0], ty: longe[1] }, sorteia: () => { const [a, b] = vagas.splice(r.int(0, vagas.length - 1), 1)[0]; return { x: a * 16, y: b * 16 }; }, passos: dist[longe[1]][longe[0]] };
}

const MUSICA = { bpm: 92, tracks: [
  { wave: 'pulse', duty: .5, v: .07, notes: 'D4 - - . F4 - . . A4 - - - G4 - . . | Bb4 - - . A4 - . . F4 - - - - - . . | D4 - - . F4 - . . C5 - - - A4 - . . | G4 - - . E4 - . . D4 - - - - - . .' },
  { wave: 'tri', v: .4, notes: 'D2 - - . . . D2 . A2 - - . . . . . | Bb2 - - . . . Bb2 . F2 - - . . . . . | F2 - - . . . F2 . C2 - - . . . . . | G2 - - . . . A2 . D2 - - . . . . .' },
  { wave: 'drum', v: .16, notes: 'k . . . h . . . s . . h . . h .' }] };

export default function grutaFunda(E) {
  const titulo = () => {
    const g = cava(3), map = new TileMap({ rows: g.rows, legend });
    return {
      init() { E.sound.play(MUSICA); }, update() { if (E.input.pressed('a') || E.input.pressed('start')) { E.sfx(FX.start); E.go(jogo(1, { hp: 5, gemas: 0, tochas: 3, oleo: 100 })); } },
      draw(s) {
        const t = E.frame, x = g.p0.tx * 16 - 120, y = g.p0.ty * 16 - 118, px = 128 + Math.sin(t * .012) * 60; s.camera(x, y); map.draw(s);
        const vx = Math.cos(t * .012); s.sprite(ana[2][t >> 3 & 3], x + px - 9, y + 116, { flipX: vx < 0 });
        s.light([{ x: x + px, y: y + 124, r: 84 + Math.sin(t * .3) * 2 }], .1); s.camera(); logo(s, 'Gruta', 22, 13, 9, 4); logo(s, 'Funda', 58, 12, 9, 3); blink(E, s, 'Aperte A', 172);
      },
    };
  };

  const jogo = (nivel, est) => {
    const g = cava(nivel), map = new TileMap({ rows: g.rows, legend }), world = new World(), fx = new Particles(), cam = new Camera(E.w, E.h, map.pixels), rng = new Rng(nivel);
    const luzes = [], trincas = new Map(); let aviso = `Andar ${nivel}`, avisoT = 110, saiu = false;
    const p = world.add({ tag: 'p', x: g.p0.tx * 16 + 3, y: g.p0.ty * 16 + 4, w: 10, h: 9, vx: 0, vy: 0, dx: 0, dy: 1, golpe: 0, inv: 0 });
    const fala = (m, d = 90) => { aviso = m; avisoT = d; };
    const feridas = (e, n) => {
      e.hp -= n; e.flash = 6; E.sfx(FX.hit); E.hitstop(4); cam.shake(2); const d = Math.hypot(e.x - p.x, e.y - p.y) || 1; e.kx = (e.x - p.x) / d * 3; e.ky = (e.y - p.y) / d * 3;
      if (e.hp <= 0) { e.dead = true; fx.emit(e.x + 6, e.y + 4, { n: 16, colors: e.cores, speed: 2.2, size: 2 }); if (rng.chance(.35)) item('oleo', e.x, e.y); }
    };
    const item = (tag, x, y) => world.add({ tag, x: x + 2, y: y + 2, w: 11, h: 11, vy: 0, draw(s) { s.sprite(tag === 'oleo' ? oleo : cristal, this.x, this.y - 3 + Math.sin(E.frame * .08 + x) * 1.5); } });
    const inimigo = (o, extra) => world.add({
      tag: 'bicho', x: o.x + 2, y: o.y + 4, w: 12, h: 9, vx: 0, vy: 0, kx: 0, ky: 0, hp: 2, flash: 0, t: rng.int(0, 60), ...extra,
      update() { this.t++; this.flash = Math.max(0, this.flash - 1); this.pensa(Math.hypot(p.x - this.x, p.y - this.y)); const { vx, vy } = this; this.vx += this.kx; this.vy += this.ky; this.kx *= .8; this.ky *= .8; map.move(this); this.vx = vx; this.vy = vy; },
    });
    for (let i = 0; i < 4 + nivel * 2; i++) inimigo(g.sorteia(), {
      cores: [23, 22, 21, 20],
      pensa(d) { const k = this.t % 70; if (k === 40) { const a = d < 110 ? Math.atan2(p.y - this.y, p.x - this.x) : rng.range(0, 6.28); this.vx = Math.cos(a) * 1.25; this.vy = Math.sin(a) * 1.25; } if (k === 62) this.vx = this.vy = 0; },
      draw(s) { const k = this.t % 70; s.sprite(gosma[k > 28 && k < 40 ? 1 : k >= 40 && k < 62 ? 2 : 0], this.x - 4, this.y - 6 - (k >= 40 && k < 62 ? Math.sin((k - 40) / 22 * 3.14) * 6 : 0), { solid: this.flash > 2 ? 7 : undefined }); },
    });
    for (let i = 0; i < 1 + nivel; i++) inimigo(g.sorteia(), {
      hp: 1, cores: [30, 29, 28],
      pensa(d) { if (d < 95) this.acorda = true; if (!this.acorda) return; const a = Math.atan2(p.y - this.y, p.x - this.x) + Math.sin(this.t * .07) * 1.1; this.vx = approach(this.vx, Math.cos(a) * 1.15, .06); this.vy = approach(this.vy, Math.sin(a) * 1.15, .06); },
      draw(s) { s.sprite(morc[this.acorda ? this.t >> 2 & 1 : 1], this.x - 5, this.y - 8 + Math.sin(this.t * .2) * 2, { solid: this.flash > 2 ? 7 : undefined }); },
    });
    for (let i = 0; i < 3 + (nivel >> 1); i++) { const o = g.sorteia(); item('oleo', o.x, o.y); }

    const golpeia = () => {
      p.golpe = 16; E.sfx({ wave: 'noise', f: [2000, 5000], t: .08, v: .15 }); const cx = p.x + 5 + p.dx * 13, cy = p.y + 4 + p.dy * 13, area = { x: cx - 9, y: cy - 9, w: 18, h: 18 };
      let e; const ja = new Set(); for (e of world.all('bicho')) if (!ja.has(e) && e.x < area.x + 18 && e.x + e.w > area.x && e.y < area.y + 18 && e.y + e.h > area.y) { ja.add(e); feridas(e, 1); }
      const tx = Math.floor((p.x + 5 + p.dx * 11) / 16), ty = Math.floor((p.y + 5 + p.dy * 11) / 16), t = map.at(tx, ty);
      if (!t.rocha || tx < 1 || ty < 1 || tx > map.w - 2 || ty > map.h - 2) return;
      const k = ty * map.w + tx, n = (trincas.get(k) || 0) + 1; trincas.set(k, n); fx.emit(tx * 16 + 8, ty * 16 + 8, { n: 6, colors: [5, 4, 3], speed: 1.6, size: 2 }); E.sfx({ ...FX.hit, f: [1800, 500], t: .1 }); cam.shake(1.5);
      if (n >= 2) { trincas.delete(k); map.set(tx, ty, '.'); fx.emit(tx * 16 + 8, ty * 16 + 8, { n: 14, colors: [5, 4, 3, 2], speed: 2.2, size: 3 }); E.sfx({ ...FX.boom, t: .25, v: .4 }); if (t.gema) item('gema', tx * 16, ty * 16); }
    };
    p.update = () => {
      const I = E.input; if (saiu) return; p.inv = Math.max(0, p.inv - 1); p.golpe = Math.max(0, p.golpe - 1);
      const v = p.golpe > 6 ? .35 : I.x && I.y ? .95 : 1.3; p.vx = I.x * v + (p.kx || 0); p.vy = I.y * v + (p.ky || 0); p.kx = (p.kx || 0) * .8; p.ky = (p.ky || 0) * .8;
      if ((I.x || I.y) && !p.golpe) { if (I.x && !(I.y && p.dy)) { p.dx = I.x; p.dy = 0; } else if (I.y) { p.dy = I.y; p.dx = 0; } }
      p.anda = I.x || I.y; map.move(p); if (I.pressed('a') && p.golpe < 5) golpeia();
      if (I.pressed('b')) if (est.tochas > 0) { est.tochas--; const o = { x: p.x + 5, y: p.y + 6 }; luzes.push(o); world.add({ tag: 'tocha', x: p.x, y: p.y + 2, w: 10, h: 8, draw(s) { s.sprite(tocha[E.frame >> 3 & 1], this.x - 1, this.y - 11); } }); E.sfx(FX.power); } else fala('Sem tochas');
      est.oleo = Math.max(0, est.oleo - .017); if (est.oleo < 20 && E.frame % 60 === 0) E.sfx({ ...FX.zap, f: [300, 200] });
      let o; while ((o = world.hit(p, 'oleo'))) { o.dead = true; est.oleo = Math.min(100, est.oleo + 30); E.sfx(FX.power); fala('Óleo +30', 50); }
      while ((o = world.hit(p, 'gema'))) { o.dead = true; est.gemas++; E.sfx(FX.coin); fx.emit(o.x + 5, o.y + 4, { n: 10, colors: [7, 27, 26, 25] }); if (est.gemas % 10 === 0) { est.tochas++; fala('Tocha extra!'); } }
      const b = !p.inv && world.hit(p, 'bicho');
      if (b) { est.hp--; p.inv = 80; E.sfx(FX.hurt); E.hitstop(6); cam.shake(5); const d = Math.hypot(p.x - b.x, p.y - b.y) || 1; p.kx = (p.x - b.x) / d * 4; p.ky = (p.y - b.y) / d * 4; if (est.hp <= 0) { saiu = true; E.go(fim()); } }
      if (map.char(Math.floor((p.x + 5) / 16), Math.floor((p.y + 5) / 16)) === 'E') { saiu = true; E.sfx({ duty: .5, f: [523, 392, 294, 196], arp: .09, t: .4, v: .22 }); est.hp = Math.min(5, est.hp + 1); est.tochas++; E.go(jogo(nivel + 1, est)); }
    };
    p.draw = s => {
      if (p.inv & 4) return; const l = p.dx ? 2 : p.dy < 0 ? 1 : 0, f = p.anda ? E.frame >> 3 & 3 : 0;
      const k = 1 - p.golpe / 16, a = Math.atan2(p.dy, p.dx) + (p.golpe ? (k - .5) * 2.4 : 0) + .8, pic = () => { if (p.golpe) s.sprite(picareta, p.x + 5 + Math.cos(a - .8) * 13 - 9, p.y + 1 + Math.sin(a - .8) * 13 - 9, { angle: a }); };
      if (p.dy < 0) pic(); s.sprite(ana[l][f], p.x - 4, p.y - 12, { flipX: p.dx < 0 }); if (p.dy >= 0) pic();
    };
    const fim = () => ({
      init() { E.sound.stop(); this.r = E.read('gruta', 0); if (nivel > this.r) E.save('gruta', nivel); }, update() { if (E.frame > 30 && (E.input.pressed('a') || E.input.pressed('start'))) { E.sound.play(MUSICA); E.go(jogo(1, { hp: 5, gemas: 0, tochas: 3, oleo: 100 })); } },
      draw(s) { s.clear(16); s.dither(0, 0, 256, 192, 15, .3); s.sprite(ana[0][0], 119, 108); s.light([{ x: 128, y: 120, r: 60 + Math.sin(E.frame * .2) * 3 }], .05); logo(s, 'Escuridão', 30, 12, 9, 3); s.text(`Andar ${nivel}   Cristais ${est.gemas}`, 128, 70, 7, { align: 'center', outline: 0 }); s.text(nivel > this.r ? 'Novo recorde!' : `Recorde: andar ${this.r}`, 128, 84, 13, { align: 'center', outline: 0 }); blink(E, s, 'A tenta de novo', 160); },
    });
    return {
      canPause: true, p, map, world, g, nivel, est,
      init() { cam.follow(p, { snap: true }); E.sound.play(MUSICA); },
      update() { if (avisoT) avisoT--; world.update(); for (const e of world.items) e.z = e.y; fx.update(); cam.follow(p, { ease: .12 }); if (E.frame === 130 && nivel === 1) fala('A picareta  B tocha', 170); },
      draw(s) {
        s.clear(0); cam.apply(s); map.draw(s); for (const [k, n] of trincas) if (n) s.sprite(trinca, k % map.w * 16, Math.floor(k / map.w) * 16);
        world.draw(s); fx.draw(s);
        const tr = Math.sin(E.frame * .31) + Math.sin(E.frame * .17), L = [{ x: p.x + 5, y: p.y, r: 26 + est.oleo ** .6 * 4.6 + tr }];
        for (const l of luzes) L.push({ x: l.x, y: l.y - 8, r: 62 + tr * 1.5 }); L.push({ x: g.saida.tx * 16 + 8, y: g.saida.ty * 16 + 8, r: 30 + tr });
        for (const o of world.items) if (o.tag === 'oleo' || o.tag === 'gema') L.push({ x: o.x + 5, y: o.y + 3, r: 18 });
        s.light(L.filter(l => l.x > s.ox - l.r && l.x < s.ox + 256 + l.r && l.y > s.oy - l.r && l.y < s.oy + 192 + l.r), .06); s.camera();
        hearts(s, est.hp, 5); s.sprite(oleo, 70, 3); s.rect(84, 7, 42, 7, 0); s.rect(85, 8, est.oleo * .4, 5, est.oleo < 20 && E.frame & 8 ? 11 : 12);
        s.sprite(tocha[0], 134, 0); s.text(est.tochas, 147, 7, 7, { outline: 0 }); s.sprite(cristal, 216, 3); s.text(est.gemas, 230, 7, 7, { outline: 0 });
        if (avisoT) s.text(aviso, 128, 44, 14, { align: 'center', outline: 0 });
      },
    };
  };
  return titulo();
}
