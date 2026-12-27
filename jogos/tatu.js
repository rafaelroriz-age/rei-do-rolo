// TATU BOLOTA — plataforma. Mostra: mapa de texto, colisão, câmera, paralaxe, degradê por linha, sprites girando.
import { Surface, TileMap, World, Camera, Particles, approach, clamp } from '../motor/index.js';
import { hearts, FX, logo, blink, hash, ridge, parallax } from './comum.js';

/* ---------- desenhos ---------- */
const tatu = [0, 1, 2, 3].map(f => Surface.bake(24, 18, s => {
  const bob = f % 2, a = [0, 2, 0, -2][f];
  s.line(1, 13, 5, 11 - bob, 17); s.line(1, 14, 5, 12 - bob, 16);
  s.rect(6 + a, 14, 3, 3, 16); s.rect(13 - a, 14, 3, 3, 16);
  s.ellipse(19, 10 - bob, 3.4, 2.8, 18); s.rect(17, 12 - bob, 4, 1, 17); s.rect(21, 10 - bob, 2, 2, 18); s.pset(22, 10 - bob, 8);
  s.rect(16, 5 - bob, 2, 4, 30); s.pset(16, 5 - bob, 18); s.rect(19, 9 - bob, 1, 2, 0);
  s.ball(10, 9 - bob, 7.6, 5.8, [15, 16, 16, 17, 17, 18], -.3, -.8);
  for (const x of [7, 10, 13]) for (let y = 4; y < 14; y++) if (s.pget(x, y - bob) !== 255) s.pset(x, y - bob, 15);
  s.outline(0);
}));
const pulo = Surface.bake(24, 18, s => { s.sprite(tatu[1], 0, 0); });
const bola = Surface.bake(16, 16, s => {
  s.ball(7.5, 7.5, 6.3, 6.3, [15, 16, 17, 17, 18]);
  for (const r of [2.5, 4.6]) for (let a = .4; a < 4.4; a += .12) s.pset(Math.round(7.5 + Math.cos(a) * r), Math.round(7.5 + Math.sin(a) * r), 15);
  s.rect(7, 7, 2, 2, 30); s.outline(0);
});
const formiga = [0, 1].map(f => Surface.bake(20, 14, s => {
  for (const x of [6, 9, 12]) s.line(x, 8, x + (f ? 2 : -2), 12, 8);
  s.ball(5, 6, 4, 3.6, [9, 10, 11]); s.ball(10, 8, 2.3, 2, [9, 10, 11]); s.ball(15, 6, 3.2, 3, [9, 10, 11]);
  s.rect(16, 5, 1, 2, 7); s.line(16, 3, 18, 1, 8); s.line(18, 8, 18, 9, 8); s.outline(0);
}));
const vespa = [0, 1].map(f => Surface.bake(20, 16, s => {
  s.ellipse(9, f ? 4 : 11, 2.4, 3.4, 6); s.ellipse(12, f ? 5 : 11, 2, 3, 5);
  s.ball(8, 8, 5.4, 3.2, [12, 13, 14]); for (const x of [5, 8]) s.rect(x, 6, 1, 5, 8); s.ball(14, 8, 2.8, 2.6, [12, 13]);
  s.rect(15, 7, 1, 2, 0); s.rect(1, 8, 2, 1, 8); s.outline(0);
}));
const pitanga = Surface.bake(12, 13, s => { s.ball(5.5, 7, 4.2, 4, [9, 10, 11, 12]); s.rect(5, 3, 1, 8, 9); s.line(5, 2, 8, 1, 21); s.rect(7, 1, 3, 1, 22); s.pset(3, 5, 14); s.outline(0); });
const cogu = [14, 10].map(h => Surface.bake(18, 16, s => {
  s.ball(8.5, 18 - h, 7.4, 4, [9, 10, 11]); s.rect(1, 19 - h, 15, 4, 255); s.rect(6, 19 - h, 6, h - 4, 14); s.rect(10, 19 - h, 2, h - 4, 18);
  s.rect(4, 16 - h, 2, 1, 14); s.rect(10, 15 - h + 1, 3, 1, 14); s.rect(2, 18 - h, 14, 1, 9); s.outline(0);
}));
const espinho = Surface.bake(16, 16, s => {
  s.rect(6, 4, 4, 12, 20); s.rect(6, 4, 2, 12, 21); s.rect(2, 7, 2, 5, 21); s.rect(2, 11, 5, 2, 20); s.rect(12, 6, 2, 5, 20); s.rect(9, 10, 5, 2, 20);
  s.rect(7, 3, 2, 1, 30); s.outline(0); for (const [x, y] of [[7, 6], [8, 9], [7, 13], [2, 8], [13, 7]]) s.pset(x, y, 14);
});
const toca = Surface.bake(48, 36, s => {
  s.ball(24, 30, 23, 27, [16, 17, 17, 18], -.5, -.7); s.rect(0, 35, 48, 1, 255); s.ellipse(24, 30, 12, 14, 8); s.ellipse(25, 32, 10, 12, 0);
  for (const x of [6, 14, 34, 41]) s.line(x, 14 + Math.abs(x - 24) * .3, x + 1, 9 + Math.abs(x - 24) * .3, 22); s.outline(0);
});
const placa = Surface.bake(16, 22, s => { s.rect(7, 9, 2, 13, 16); s.rect(1, 2, 14, 8, 17); s.rect(1, 2, 14, 1, 18); s.outline(0); s.poly([[5, 3], [12, 6], [5, 9]], 14); });
const placaOk = Surface.bake(16, 22, s => { s.sprite(placa, 0, 0); s.rect(1, 3, 14, 7, 22); s.poly([[5, 3], [12, 6], [5, 9]], 7); });
const ipe = Surface.bake(72, 74, s => {
  s.poly([[33, 74], [39, 74], [38, 44], [50, 30], [47, 28], [37, 38], [34, 26], [31, 27], [33, 40], [22, 30], [20, 33], [33, 47]], 8);
  for (const [x, y, r] of [[18, 28, 13], [54, 26, 14], [36, 18, 16], [28, 32, 10], [46, 34, 9]]) s.ball(x, y, r, r * .8, [17, 12, 12, 13, 13, 13, 13, 14]);
});
const capim = Surface.bake(12, 8, s => { for (const [x, d, c] of [[2, -2, 21], [5, 0, 22], [8, 2, 21], [6, 3, 23]]) s.line(x, 7, x + d, 1 + Math.abs(d), c); });

// Tiles: a terra ganha grama quando não há terra em cima, e pedrinhas sorteadas.
const terra = [0, 1, 2, 3].map(v => Surface.bake(16, 16, s => {
  s.rect(0, 0, 16, 16, 9); s.dither(0, 0, 16, 16, 16, .35);
  for (let i = 0; i < 4; i++) { const x = hash(i, v) * 13 | 0, y = hash(i, v + 9) * 13 | 0; s.rect(x, y, 3, 2, i % 2 ? 8 : 17); }
}));
const grama = terra.map((t, v) => Surface.bake(16, 16, s => {
  s.sprite(t, 0, 0); s.rect(0, 0, 16, 4, 21); s.rect(0, 0, 16, 2, 22);
  for (let x = 0; x < 16; x++) { const d = 4 + (hash(x, v) * 4 | 0); s.rect(x, 4, 1, d - 3, 21); s.pset(x, d + 1, 8); if (hash(x, v + 5) > .7) s.pset(x, 0, 23); }
}));
const cupim = Surface.bake(16, 16, s => { s.rect(0, 0, 16, 16, 17); s.rect(0, 0, 16, 2, 18); s.rect(0, 0, 2, 16, 18); s.rect(14, 0, 2, 16, 16); s.rect(0, 14, 16, 2, 16); s.dither(3, 3, 10, 10, 16, .2); s.ellipse(6, 6, 1.6, 1.6, 8); s.ellipse(11, 11, 1.3, 1.3, 8); });
const pedra = Surface.bake(16, 16, s => { s.rect(0, 0, 16, 16, 1); s.ball(7.5, 7.5, 9, 9, [3, 4, 31, 5]); s.frame(0, 0, 16, 16, 1); s.line(8, 1, 6, 6, 2); s.line(6, 6, 10, 9, 2); s.line(10, 9, 8, 14, 2); });
const tabua = Surface.bake(16, 16, s => { s.rect(0, 0, 16, 6, 17); s.rect(0, 0, 16, 1, 18); s.rect(0, 5, 16, 2, 15); s.rect(15, 0, 1, 6, 16); s.rect(4, 3, 5, 1, 16); });
const legend = {
  '#': { solid: true, img: (x, y, m) => (m.char(x, y - 1) === '#' ? terra : grama)[hash(x, y) * 4 | 0] },
  C: { solid: true, img: cupim }, B: { solid: true, rock: true, img: pedra }, '=': { oneway: true, img: tabua },
};

/* ---------- fase: P jogador, o pitanga, f formiga, v vespa, x mandacaru, M cogumelo, B pedra, K placa, T toca, i ipê ---------- */
const TRECHOS = [`
....................ooo.
...................=====
........................
...P..i...ooo.......f...
########################
########################`, `
...........ooo..........
..........=====.........
....................CC..
.i....f............CCC..
#######...##############
#######...##############`, `
...........v............
.....ooo................
....=====......ooo......
..............=====.....
.........xx.........i...
####..#########..#######
####..#########..#######`, `
..............BB........
..oo..........BB...ooo..
.====.........BBooooooo.
..............BBooooooo.
.K....i....f..BB........
########################
########################`, `
..................ooooo.
..................=====.
.........v..............
........ooo.............
........===......v......
........................
..i.M..........M...xx...
######....####################
######....##############`, `
.............o.o.o......
............=======.....
.......v................
......====.......====...
..........................
.K.i......f..f.......i..
####...#############...#
####...#############...#`, `
.......CC...............
......CCC..ooo....v.....
.....CCCC.====..........
....CCCCC...............
.x.CCCCCC...M.....f..f..
########################
########################`, `
........................
.....ooooo..............
......ooo...............
.......o................
..i.............T.......
########################
########################`];
function montaFase() {
  const alt = 12, rows = Array(alt).fill('');
  for (const t of TRECHOS) { const l = t.trim().split('\n'); for (let y = 0; y < alt; y++) rows[y] += (l[y - alt + l.length] || '').padEnd(24, '.').slice(0, 24); }
  return new TileMap({ rows, legend });
}

const MUSICA = { bpm: 118, tracks: [
  { wave: 'pulse', duty: .25, v: .13, notes: 'A4 . C5 . E5 - D5 C5 | D5 . C5 A4 - . G4 . | A4 . C5 . E5 - G5 E5 | D5 - - . C5 D5 . . | F5 . E5 . C5 - A4 C5 | D5 . E5 D5 - . C5 . | A4 . G4 . A4 - C5 . | A4 - - - . . . .' },
  { wave: 'tri', v: .42, notes: 'A2 . . A3 . . E3 . | G2 . . G3 . . D3 . | A2 . . A3 . . E3 . | D3 . . D3 . . F3 . | F2 . . F3 . . C3 . | G2 . . G3 . . D3 . | E2 . . E3 . . B2 . | A2 . . A3 . . E3 .' },
  { wave: 'drum', v: .3, notes: 'k . h h s . h k h . k h s . h .' }] };

/* ---------- cenário ---------- */
const longe = ridge(256, 90, 29, [[1, 9, 0], [3, 6, 1], [7, 2, 2]], 24), medio = ridge(256, 80, 28, [[2, 9, 2], [5, 4, 0], [11, 2, 1]], 22);
const perto = Surface.bake(256, 70, s => {
  s.sprite(ridge(256, 70, 8, [[1, 4, 1], [4, 3, 0]], 30), 0, 0);
  for (const [x, h] of [[30, 26], [92, 20], [150, 28], [214, 22]]) { s.line(x, 34, x, 34 - h + 8, 8); s.ellipse(x, 34 - h + 6, 11, 5, 8); s.ellipse(x + 6, 34 - h + 11, 8, 3, 8); }
});
function ceu(s) { s.gradient(40, [[0, 28], [50, 29], [96, 11], [128, 12], [165, 14]]); }
function fundo(s, cam) {
  s.clear(40); s.circle(212 - cam * .02, 100, 25, 13); s.circle(212 - cam * .02, 100, 22, 14);
  parallax(s, longe, 88, cam * .12); parallax(s, medio, 112, cam * .25); parallax(s, perto, 128, cam * .45);
}

/* ---------- cenas ---------- */
export default function tatuBolota(E) {
  const titulo = () => {
    let x = 0; const chao = new TileMap({ rows: ['#'.repeat(40), '#'.repeat(40)], legend });
    return {
      init() { ceu(E.screen); E.sound.play(MUSICA); },
      update() { x += 1.2; if (E.input.pressed('a') || E.input.pressed('start')) { E.sfx(FX.start); E.go(jogo()); } },
      draw(s) {
        fundo(s, x); s.camera(x % 64, -160); s.sprite(ipe, 40, -74); s.sprite(ipe, 104 + 128, -74); chao.draw(s); s.camera();
        s.sprite(bola, 60, 145 - Math.abs(Math.sin(E.frame * .07)) * 16, { angle: E.frame * .2 }); s.sprite(tatu[E.frame >> 3 & 3], 112, 144); s.sprite(formiga[E.frame >> 3 & 1], 164, 148);
        logo(s, 'Tatu', 26, 13, 9, 4); logo(s, 'Bolota', 62, 14, 9, 3); blink(E, s, 'Aperte A', 104);
      },
    };
  };

  const jogo = () => {
    const map = montaFase(), world = new World(), fx = new Particles(), cam = new Camera(E.w, E.h, map.pixels);
    const p0 = map.take('P')[0], ipes = map.take('i'), T = map.take('T')[0];
    const p = world.add({ tag: 'p', x: p0.x, y: p0.y + 2, w: 12, h: 13, vx: 0, vy: 0, dir: 1, hp: 3, inv: 0, coyote: 0, buf: 0, roll: 0, cool: 0, z: 5, spin: 0 });
    let volta = { x: p.x, y: p.y }, frutas = 0, fim = 0, tempo = 0; const total = map.take('o').map(o => world.add({ tag: 'fruta', x: o.x + 3, y: o.y + 2, w: 10, h: 12, i: o.tx, draw(s) { s.sprite(pitanga, this.x - 1, this.y + Math.sin(E.frame * .08 + this.i) * 1.5); } })).length;
    map.take('x').forEach(o => world.add({ tag: 'dor', x: o.x + 3, y: o.y + 4, w: 10, h: 12, draw(s) { s.sprite(espinho, this.x - 3, this.y - 4); } }));
    map.take('M').forEach(o => world.add({ tag: 'mola', x: o.x, y: o.y + 4, w: 16, h: 6, t: 0, update() { this.t = Math.max(0, this.t - 1); }, draw(s) { s.sprite(cogu[this.t > 0 ? 1 : 0], this.x - 1, this.y - 4); } }));
    map.take('K').forEach(o => world.add({ tag: 'placa', x: o.x, y: o.y - 6, w: 16, h: 22, draw(s) { s.sprite(this.on ? placaOk : placa, this.x, this.y); } }));
    map.take('f').forEach(o => world.add({
      tag: 'bicho', x: o.x, y: o.y + 4, w: 16, h: 12, vx: -.45, vy: 0, dir: -1,
      update() {
        this.vy += .2; this.vx = this.dir * .45; map.move(this);
        const pe = map.atPixel(this.dir > 0 ? this.x + this.w + 1 : this.x - 1, this.y + this.h + 3);
        if (this.wall || (this.ground && !pe.solid)) this.dir *= -1;
      },
      draw(s) { s.sprite(formiga[E.frame >> 3 & 1], this.x - 2, this.y - 1, { flipX: this.dir < 0 }); },
    }));
    map.take('v').forEach(o => world.add({
      tag: 'bicho', x: o.x, y: o.y, w: 14, h: 10, t: o.tx, x0: o.x, y0: o.y,
      update() { this.t += .03; const x = this.x0 + Math.sin(this.t) * 34; this.dir = x > this.x ? 1 : -1; this.x = x; this.y = this.y0 + Math.sin(this.t * 2.3) * 12; },
      draw(s) { s.sprite(vespa[E.frame >> 1 & 1], this.x - 3, this.y - 3, { flipX: this.dir < 0 }); },
    }));

    const machuca = () => {
      if (p.inv) return; p.inv = 90; p.hp--; E.sfx(FX.hurt); E.hitstop(6); cam.shake(5); p.vy = -3; p.vx = -p.dir * 2; p.roll = 0;
      if (p.hp <= 0) E.go(fimDeJogo(false));
    };
    const quebra = () => {
      const tx = Math.floor((p.dir > 0 ? p.x + p.w + 2 : p.x - 2) / 16), ty = Math.floor((p.y + 6) / 16), fila = [[tx, ty], [tx, ty + 1]]; let ok = false;
      while (fila.length) {                                            // derruba todas as pedras encostadas umas nas outras
        const [x, y] = fila.pop(); if (!map.at(x, y).rock) continue;
        map.set(x, y, '.'); ok = true; fila.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
        fx.emit(x * 16 + 8, y * 16 + 8, { n: 8, colors: [5, 31, 4, 3], speed: 3, gravity: .15, size: 3, life: 44 });
      }
      if (ok) { E.sfx(FX.boom); cam.shake(6); E.hitstop(4); }
      return ok;
    };
    p.update = () => {
      const I = E.input; p.inv = Math.max(0, p.inv - 1); p.cool = Math.max(0, p.cool - 1);
      if (fim) { p.vx = approach(p.vx, clamp((T.x + 2 - p.x) * .1, -1.2, 1.2), .2); } else {
        if (I.x) p.dir = I.x;
        if (I.pressed('b') && !p.roll && !p.cool) { p.roll = 38; E.sfx(FX.roll); fx.emit(p.x + 6, p.y + 13, { n: 6, colors: [14, 18, 17], angle: p.dir > 0 ? Math.PI : 0, spread: 1 }); }
        if (p.roll) { p.roll--; p.vx = p.dir * 2.9; p.spin += p.dir * .45; if (!p.roll) p.cool = 14; } else p.vx = approach(p.vx, I.x * 1.7, p.ground ? .18 : .12);
        p.buf = I.pressed('a') ? 7 : Math.max(0, p.buf - 1);           // apertou um pouco antes de pousar? ainda vale
        p.coyote = p.ground ? 6 : Math.max(0, p.coyote - 1);           // saiu da beirada agora há pouco? ainda pula
        if (p.buf && p.coyote) { p.vy = -4.75; p.buf = p.coyote = 0; E.sfx(FX.jump); fx.emit(p.x + 6, p.y + 13, { n: 5, colors: [14, 18], speed: 1 }); }
        if (I.released('a') && p.vy < -2 && !p.mola) p.vy = -2;                    // soltou cedo: pulo curto
      }
      p.vy = Math.min(p.vy + .21, 5); if (p.vy > 0) p.mola = false; p.drop = I.held('down') && p.ground;
      const caindo = p.vy, vx = p.vx; map.move(p); if (p.drop) p.y += 1;
      if (p.wall && p.roll && quebra()) p.vx = vx;
      if (p.ground && caindo > 3) { fx.emit(p.x + 6, p.y + 13, { n: 6, colors: [14, 18], speed: 1.2 }); E.sfx(FX.step); }
      let f; while ((f = world.hit(p, 'fruta'))) { f.dead = true; frutas++; E.sfx(FX.coin); fx.emit(f.x + 5, f.y + 6, { n: 8, colors: [7, 13, 10], speed: 1.6 }); }
      const m = world.hit(p, 'mola'); if (m && p.vy > .3) { p.vy = -6.6; p.mola = true; m.t = 10; E.sfx({ ...FX.jump, f: [200, 900], t: .25 }); }
      const k = world.hit(p, 'placa'); if (k && !k.on) { k.on = true; volta = { x: k.x, y: k.y + 8 }; p.hp = Math.min(3, p.hp + 1); E.sfx(FX.power); }
      const b = world.hit(p, 'bicho');
      if (b) if (p.roll || (caindo > .5 && p.y + p.h < b.y + b.h * .75)) {
        b.dead = true; E.sfx(FX.hit); E.hitstop(4); cam.shake(3); fx.emit(b.x + 8, b.y + 6, { n: 16, colors: [7, 13, 11, 9], speed: 2.4, size: 2 });
        if (!p.roll) p.vy = I.held('a') ? -4.6 : -3.2;
      } else if (!fim) machuca();
      if (world.hit(p, 'dor') && !fim) machuca();
      if (p.y > map.pixels.h + 20) { p.inv = 0; machuca(); Object.assign(p, volta, { vx: 0, vy: 0 }); cam.follow(p, { snap: true }); }
      if (!fim && p.x > T.x - 6) { fim = 1; E.sfx(FX.power); p.roll = 0; }
      if (fim && ++fim > 80) E.go(fimDeJogo(true));
    };
    p.draw = s => {
      if (p.inv & 4) return;
      if (p.roll) s.sprite(bola, p.x - 2, p.y - 2, { angle: p.spin });
      else s.sprite(!p.ground ? pulo : Math.abs(p.vx) > .3 ? tatu[E.frame >> 2 & 3] : tatu[0], p.x - 6, p.y - 4 - (!p.ground ? 1 : 0), { flipX: p.dir < 0 });
    };
    const fimDeJogo = venceu => ({
      init() { ceu(E.screen); this.r = E.read('tatu', 0); if (frutas > this.r) E.save('tatu', frutas); if (!venceu) E.sound.stop(); },
      update() { if (E.frame > 30 && (E.input.pressed('a') || E.input.pressed('start'))) E.go(venceu ? titulo() : jogo()); },
      draw(s) {
        fundo(s, 300); s.rect(0, 176, 256, 16, 9); s.rect(0, 174, 256, 3, 22);
        logo(s, venceu ? 'Em casa!' : 'Enrolou-se', 34, venceu ? 13 : 11, 9, venceu ? 4 : 3);
        s.sprite(venceu ? tatu[0] : bola, 118, venceu ? 158 : 162, { angle: 0 });
        s.text(`Pitangas ${frutas}/${total}`, 128, 82, 7, { align: 'center', outline: 0 });
        s.text(frutas > this.r ? 'Novo recorde!' : `Recorde ${this.r}`, 128, 96, 13, { align: 'center', outline: 0 });
        if (venceu) s.text(`Tempo ${(tempo / 60).toFixed(1)}s`, 128, 110, 7, { align: 'center', outline: 0 });
        blink(E, s, venceu ? 'A volta ao início' : 'A tenta de novo', 134);
      },
    });
    return {
      canPause: true, p, map, world, get fim() { return fim; },
      init() { ceu(E.screen); E.sound.play(MUSICA); cam.follow(p, { snap: true }); },
      update() { if (!fim) tempo++; world.update(); fx.update(); cam.follow(p, { ahead: p.dir * 24, ease: .09 }); },
      draw(s) {
        fundo(s, cam.x); cam.apply(s);
        for (const o of ipes) s.sprite(ipe, o.x - 28, o.y - 58);
        s.sprite(toca, T.x - 16, T.y - 19); map.draw(s);
        for (let x = Math.floor(cam.x / 16); x <= cam.x / 16 + 16; x++) if (hash(x, 3) > .6) for (let y = 1; y < 12; y++) if (map.char(x, y) === '#') { if (map.char(x, y - 1) === '.') s.sprite(capim, x * 16 + 2, y * 16 - 7); break; }
        world.draw(s); fx.draw(s); s.camera();
        hearts(s, p.hp, 3); s.sprite(pitanga, 216, 3); s.text(frutas, 230, 7, 7, { outline: 0 });
        if (E.frame < 200) s.text('A pula   B rola', 128, 40, 14, { align: 'center', outline: 0 });
        else if (Math.abs(p.x - 78 * 16) < 110 && map.at(86, 9).rock) s.text('Role com B\npara quebrar!', 128, 36, 14, { align: 'center', outline: 0 });
      },
    };
  };
  return titulo();
}
