// VAGA-LUME — nave de rolagem lateral. Mostra: roteiro de ondas com pausas, muitos objetos na tela, reflexo na água, ciclo de cores, chefe.
import { Surface, World, Particles, Camera, Rng, clamp, lerp, approach } from '../motor/index.js';
import { hearts, FX, logo, blink, hash, ridge, parallax } from './comum.js';

const vaga = [0, 1].map(f => Surface.bake(24, 20, s => {
  s.ellipse(11, f ? 4 : 13, 3, f ? 4 : 3, 5); s.ellipse(8, f ? 5 : 13, 2.6, f ? 3.4 : 2.6, 6);
  s.ball(7, 10, 5, 3.8, [21, 22, 23, 23, 14]); s.ball(13, 9, 3.6, 3.4, [8, 9, 10]); s.ball(18, 9, 2.8, 2.8, [15, 16, 17]);
  s.rect(18, 8, 2, 2, 7); s.pset(19, 8, 0); s.line(19, 6, 21, 3, 17); s.line(17, 6, 17, 3, 17); s.pset(21, 2, 13); s.pset(17, 2, 13); s.outline(0);
}));
const mari = [0, 1].map(f => Surface.bake(22, 20, s => {
  const o = f ? 3 : 0; s.poly([[11, 9], [4 + o, 1], [1 + o, 4], [5, 10]], 29); s.poly([[11, 10], [5, 11], [3 + o, 17], [9, 16]], 28); s.poly([[12, 9], [18 - o, 1], [20 - o, 5], [16, 10]], 30); s.poly([[12, 10], [16, 11], [18 - o, 16], [12, 16]], 29);
  s.rect(5 + o, 4, 2, 2, 14); s.rect(16 - o, 4, 2, 2, 14); s.ball(11, 10, 2.2, 5.5, [8, 16, 18]); s.rect(9, 7, 1, 2, 7); s.outline(0);
}));
const morc = [0, 1].map(f => Surface.bake(28, 18, s => {
  const y = f ? 3 : 12; s.poly([[12, 7], [5, y], [0, y + 2], [4, 10], [8, 11], [12, 12]], 3); s.poly([[16, 7], [22, y], [27, y + 2], [23, 10], [19, 11], [16, 12]], 3);
  s.line(12, 8, 5, y, 4); s.line(16, 8, 22, y, 4); s.ball(14, 9, 3.6, 4.4, [2, 3, 4]); s.poly([[11, 6], [11, 1], [14, 5]], 3); s.poly([[17, 6], [17, 1], [14, 5]], 3); s.rect(12, 7, 1, 2, 13); s.rect(15, 7, 1, 2, 13); s.pset(13, 11, 7); s.pset(15, 11, 7); s.outline(0);
}));
const besouro = [0, 1].map(f => Surface.bake(26, 22, s => {
  s.ellipse(15, f ? 4 : 6, 6, 3.4, 27); for (const x of [8, 13, 18]) s.line(x, 15, x + (f ? 1 : -1), 20, 1);
  s.ball(14, 12, 9, 6, [19, 20, 21, 22, 23]); s.line(7, 11, 22, 11, 19); s.ball(5, 13, 3, 3, [19, 20, 21]); s.rect(3, 12, 2, 2, 11); s.line(4, 10, 1, 5, 20); s.line(1, 5, 3, 4, 20); s.outline(0);
}));
const luz = Surface.bake(12, 12, s => { s.poly([[5.5, 0], [7.5, 4], [11, 5.5], [7.5, 7], [5.5, 11], [3.5, 7], [0, 5.5], [3.5, 4]], 22); s.circle(5.5, 5.5, 2.5, 23); s.circle(5.5, 5.5, 1.5, 7); });
const coruja = Surface.bake(76, 84, s => {
  s.poly([[14, 20], [10, 2], [28, 12]], 16); s.poly([[60, 20], [66, 2], [48, 12]], 15);
  s.ball(38, 50, 25, 31, [8, 15, 15, 16, 16, 17]); s.ball(38, 24, 25, 17, [15, 16, 16, 17]); s.ball(34, 58, 16, 21, [17, 18, 18, 14]);
  for (let y = 44; y < 78; y += 5) for (let x = 20; x < 50; x += 6) if (s.pget(x, y) === 18 || s.pget(x, y) === 14) { s.line(x, y, x + 2, y + 2, 16); s.line(x + 2, y + 2, x + 4, y, 16); }
  s.circle(26, 26, 11, 18); s.circle(49, 26, 10, 18); s.circle(26, 26, 9, 14); s.circle(49, 26, 8, 14);
  s.poly([[33, 30], [42, 30], [36, 42]], 12); s.poly([[33, 30], [37, 30], [36, 42]], 13);
  s.poly([[11, 14], [36, 22], [34, 25], [12, 19]], 8); s.poly([[64, 14], [40, 22], [41, 25], [63, 19]], 8);
  for (const x of [26, 44]) for (const d of [0, 4, 8]) s.rect(x + d, 78, 3, 5, 12);
  s.outline(0);
});
const asa = [-1, 0, 1].map(k => Surface.bake(48, 64, s => {
  const t = 30 + k * 24; for (let i = 0; i < 5; i++) { const x = 40 - i * 8, y = lerp(30, t, i / 4); s.poly([[x + 8, 26], [x - 1, y - 6], [x - 6, y + 10 + i], [x + 8, 38]], i % 2 ? 16 : 15); s.line(x - 5, y + 9 + i, x + 4, 34, 17); }
  s.poly([[47, 20], [6, t - 9], [2, t + 2], [47, 34]], 17); s.poly([[47, 20], [6, t - 9], [4, t - 5], [47, 24]], 18); s.outline(0);
}));

const MUSICA = { bpm: 138, tracks: [
  { wave: 'pulse', duty: .125, v: .13, notes: 'E4 . B4 . G4 . B4 . | E4 . C5 . B4 - G4 . | D4 . A4 . F#4 . A4 . | D4 . B4 . A4 - F#4 . | C4 . G4 . E4 . G4 . | C5 . B4 . G4 - E4 . | B3 . F#4 . D#4 . F#4 . | B4 - - . F#4 . D#4 .' },
  { wave: 'saw', v: .1, notes: 'E2 . E2 E3 . E2 E3 . | E2 . E2 E3 . E2 E3 . | D2 . D2 D3 . D2 D3 . | D2 . D2 D3 . D2 D3 . | C2 . C2 C3 . C2 C3 . | C2 . C2 C3 . C2 C3 . | B1 . B1 B2 . B1 B2 . | B1 . B1 B2 . B2 B1 .' },
  { wave: 'drum', v: .3, notes: 'k . h . s . h h k k h . s . h .' }] };
const CHEFE = { bpm: 156, tracks: [
  { wave: 'pulse', duty: .5, v: .1, notes: 'E4 E4 . E4 . F4 . E4 . . G4 . F4 . E4 . | E4 E4 . E4 . F4 . E4 . . Bb4 - A4 . G4 .' },
  { wave: 'saw', v: .12, notes: 'E2 . E2 . E2 E2 . F2 . F2 . F2 F2 . D#2 .' },
  { wave: 'drum', v: .36, notes: 'k h s h k k s h' }] };

const MAR = 146, serra = ridge(256, 60, 2, [[1, 10, 0], [4, 5, 1], [9, 2, 0]], 26), mata = Surface.bake(256, 34, s => {
  for (let x = 0; x < 256; x += 8) { const r = 7 + hash(x, 1) * 7; for (const o of [-256, 0, 256]) s.circle(x + o, 30 - r * .6, r, 1); } s.rect(0, 26, 256, 8, 1);
});
const nascente = E => E.screen.gradient(40, [[0, 1], [60, 2], [110, 24], [146, 25], [192, 2]]);
function noite(s, t, frame, lua = 40) {
  s.clear(40);
  for (let i = 0; i < 60; i++) { const x = (hash(i) * 256 - t * (.02 + hash(i, 2) * .05)) % 256; s.pset(x < 0 ? x + 256 : x, hash(i, 1) * 100, (frame + i * 13) % 90 < 8 ? 7 : 5); }
  s.ball(196, lua, 21, 21, [5, 6, 6, 14, 14]); s.circle(190, lua - 6, 4, 5); s.circle(204, lua + 6, 3, 5); s.circle(199, lua - 9, 2, 5);
  parallax(s, serra, 90, t * .15); parallax(s, mata, 114, t * .5);
}
const agua = (s, t, frame) => {
  s.reflect(MAR, frame, { level: 3, squash: 1.5, wave: 3 }); s.rect(0, MAR, 256, 1, 26);
  for (let i = 0; i < 14; i++) { const x = ((hash(i, 7) * 300 - t * (1 + i * .06)) % 300 + 300) % 300 - 20, y = MAR + 4 + i * 3; s.rect(x, y, 8 + i, 1, (frame >> 3) + i & 3 ? 25 : 27); }
};

export default function vagaLume(E) {
  const titulo = () => ({
    init() { nascente(E); E.sound.play(MUSICA); },
    update() { if (E.input.pressed('a') || E.input.pressed('start')) { E.sfx(FX.start); E.go(jogo()); } },
    draw(s) {
      const t = E.frame; noite(s, t, t, 92); s.sprite(vaga[t >> 1 & 1], 62 + Math.sin(t * .03) * 12, 104 + Math.sin(t * .06) * 8); s.sprite(morc[t >> 3 & 1], 140 + Math.sin(t * .04) * 10, 104 + Math.cos(t * .05) * 6);
      agua(s, t, t); logo(s, 'Vaga-lume', 24, 13, 9, 4); blink(E, s, 'Aperte A', 74);
    },
  });

  const jogo = () => {
    const world = new World(), fx = new Particles(500), cam = new Camera(E.w, E.h), rng = new Rng(7);
    let t = 0, pontos = 0, carga = 0, clarao = 0, aviso = '', avisoT = 0, volta = 1, acabou = false;
    const p = world.add({ tag: 'p', x: -20, y: 80, w: 9, h: 6, hp: 4, inv: 60, tiro: 0, z: 5, vx: 0, vy: 0 });
    const fala = (m, d = 110) => { aviso = m; avisoT = d; };
    const explode = (e, n = 14) => fx.emit(e.x + e.w / 2, e.y + e.h / 2, { n, colors: [7, 14, 13, 11, 9], speed: 2.6, size: 2, life: 30 });
    const bala = (x, y, a, v) => world.add({ tag: 'bala', x, y, w: 4, h: 4, z: 6, update() { this.x += Math.cos(a) * v; this.y += Math.sin(a) * v; if (this.x < -8 || this.x > 264 || this.y < -8 || this.y > MAR) this.dead = true; }, draw(s) { s.circle(this.x + 2, this.y + 2, 3, 10); s.circle(this.x + 2, this.y + 2, 2, E.frame & 4 ? 30 : 7); } });
    const mira = e => Math.atan2(p.y + 3 - e.y - e.h / 2, p.x + 4 - e.x - e.w / 2);
    const bicho = (img, x, y, w, h, hp, val, mexe) => world.add({
      tag: 'bicho', x, y, w, h, hp, val, t: 0, flash: 0, fase: rng.next() * 6, y0: y,
      update() { this.t++; this.flash = Math.max(0, this.flash - 1); mexe(this); if (this.x < -40) this.dead = true; },
      draw(s) { const m = img[(this.t >> 3) & 1]; s.sprite(m, this.x - (m.w - w) / 2, this.y - (m.h - h) / 2, { solid: this.flash ? 7 : undefined }); },
    });
    const TIPOS = {
      mari: y => bicho(mari, 262, y, 14, 14, 2, 50, e => { e.x -= 1.15; e.y = clamp(e.y0 + Math.sin(e.t * .06 + e.fase) * 20, 4, MAR - 18); }),
      morc: y => bicho(morc, 262, y, 18, 11, 2, 80, e => { e.x -= e.t < 40 ? 2 : e.t < 75 ? .1 : 3.1; if (e.t > 40 && e.t < 75) e.y = approach(e.y, clamp(p.y - 3, 4, MAR - 14), 1.6); }),
      besouro: y => bicho(besouro, 262, y, 20, 14, 7, 200, e => { e.x -= e.x > 190 ? 1 : .35; e.y = e.y0 + Math.sin(e.t * .03) * 8; if (e.t % 80 === 50 && e.x > 60) for (const d of [-.25, 0, .25]) bala(e.x, e.y + 6, mira(e) + d, 1.7); }),
    };
    const chefe = () => {
      const e = world.add({
        tag: 'bicho', chefe: true, x: 270, y: 30, w: 50, h: 66, hp: 130 * volta, max: 130 * volta, val: 5000, t: 0, flash: 0, z: 3,
        update() {
          this.t++; this.flash = Math.max(0, this.flash - 1); const T = this.t;
          this.x = approach(this.x, 178 + Math.sin(T * .02) * 10, 1); this.y = 34 + Math.sin(T * .025) * 26;
          if (T < 110) return; const raiva = this.hp < this.max / 2, k = T % 360;
          if (k < 120 && T % (raiva ? 26 : 38) === 0) for (let i = -2; i <= 2; i++) bala(this.x + 10, this.y + 26, Math.PI + i * .3, 1.7);
          if (k > 150 && k < 240 && T % 7 === 0) bala(this.x + 10, this.y + 26, Math.PI + Math.sin(T * .09) * .95, 2);
          if (k === 270) { TIPOS.mari(24); TIPOS.mari(100); if (raiva) TIPOS.morc(60); }
        },
        draw(s) {
          const o = { solid: this.flash > 1 ? 7 : undefined }, a = [0, 1, 2, 1][E.frame >> 3 & 3], X = this.x - 13, Y = this.y - 9;
          s.sprite(asa[a], X - 26, Y + 14, o); s.sprite(asa[a], X + 54, Y + 14, { ...o, flipX: true }); s.sprite(coruja, X, Y, o);
          if (this.flash < 2) for (const [ex, r] of [[26, 9], [49, 8]]) { const m = mira(this); if (E.frame % 170 < 6) s.circle(X + ex, Y + 26, r, 16); else { s.circle(X + ex + Math.cos(m) * 3, Y + 26 + Math.sin(m) * 3, 5, this.hp < this.max / 2 ? 10 : 0); s.rect(X + ex + Math.cos(m) * 3 - 2, Y + 23 + Math.sin(m) * 3, 2, 2, 7); } }
        },
      });
      return e;
    };
    world.run(function* () {
      yield 70;
      for (;;) {
        fala(volta > 1 ? `Noite ${volta}` : 'A atira  B clarão'); yield 60;
        for (const y of [30, 60, 90, 60, 30]) { TIPOS.mari(y); yield 26; } yield 90;
        for (let i = 0; i < 4; i++) { TIPOS.morc(20 + i * 30); yield 34; } yield 100;
        for (let i = 0; i < 7; i++) { TIPOS.mari(30 + i % 2 * 70); yield 18; } TIPOS.besouro(60); yield 210;
        TIPOS.besouro(24); TIPOS.besouro(104); yield 60; for (let i = 0; i < 5; i++) { TIPOS.morc(rng.range(10, 120)); yield 40; } yield 170;
        for (let i = 0; i < 12; i++) { TIPOS[rng.pick(['mari', 'mari', 'morc'])](rng.range(14, 122)); if (i % 5 === 4) TIPOS.besouro(rng.range(20, 110)); yield Math.max(12, 34 - volta * 5); } yield 200;
        fala('A coruja acordou!', 130); E.sound.play(CHEFE); E.sfx(FX.power); yield 90;
        const c = chefe(); while (!c.dead) yield 1;
        E.sound.play(MUSICA); for (const b of world.all('bala')) { b.dead = true; fx.emit(b.x, b.y, { n: 3, colors: [7, 13] }); }
        fala('A noite é sua!', 150); p.hp = Math.min(4, p.hp + 2); volta++; yield 220;
      }
    });
    const dano = (e, n) => {
      e.hp -= n; e.flash = 3; if (e.hp > 0) return;
      e.dead = true; pontos += e.val * volta; E.sfx(e.chefe ? { ...FX.boom, t: 1.4 } : FX.hit); explode(e, e.chefe ? 90 : 14); cam.shake(e.chefe ? 12 : 2); E.hitstop(e.chefe ? 20 : 2);
      for (let i = 0; i < (e.chefe ? 12 : e.val > 100 ? 3 : 1); i++) world.add({
        tag: 'luz', x: e.x + e.w / 2 - 5, y: e.y + e.h / 2 - 5, w: 10, h: 10, vx: rng.range(-1, 1.5), vy: rng.range(-1.5, 1), z: 4,
        update() { this.vx = lerp(this.vx, -.9, .03); this.vy *= .96; const d = Math.hypot(p.x - this.x, p.y - this.y); if (d < 46) { this.vx += (p.x - this.x) / d * .5; this.vy += (p.y - this.y) / d * .5; } this.x += this.vx; this.y = clamp(this.y + this.vy, 2, MAR - 12); if (this.x < -12) this.dead = true; },
        draw(s) { s.sprite(luz, this.x - 1, this.y - 1); },
      });
    };
    p.update = () => {
      const I = E.input; if (acabou) return; p.inv = Math.max(0, p.inv - 1); p.tiro = Math.max(0, p.tiro - 1);
      const d = I.x && I.y ? .71 : 1; p.vx = lerp(p.vx, I.x * 2.3 * d, .3); p.vy = lerp(p.vy, I.y * 2.3 * d, .3);
      p.x = t < 50 ? p.x + 1.3 : clamp(p.x + p.vx, 8, 236); p.y = clamp(p.y + p.vy, 8, MAR - 14);
      if (I.held('a') && !p.tiro) {
        p.tiro = 7; E.sfx(FX.zap);
        for (const v of carga >= 50 ? [-.09, 0, .09] : [0]) world.add({ tag: 'tiro', x: p.x + 12, y: p.y + 1, w: 10, h: 4, update() { this.x += 6; this.y += v * 6; if (this.x > 260) this.dead = true; const e = world.hit(this, 'bicho'); if (e) { this.dead = true; fx.emit(this.x + 8, this.y + 2, { n: 3, colors: [7, 13], speed: 1.4, life: 10 }); dano(e, 1); } }, draw(s) { s.rect(this.x, this.y, 10, 4, 12); s.rect(this.x + 2, this.y + 1, 8, 2, 14); } });
      }
      if (I.pressed('b') && carga >= 100) {
        carga = 0; clarao = 24; E.sfx(FX.boom); E.sfx(FX.power); cam.shake(7);
        for (const b of world.all('bala')) b.dead = true; for (const e of world.all('bicho')) dano(e, 12);
      }
      let l; while ((l = world.hit({ x: p.x - 4, y: p.y - 4, w: 17, h: 14 }, 'luz'))) { l.dead = true; if (carga < 100 && carga + 10 >= 100) { E.sfx(FX.power); fala('Clarão pronto: B', 80); } carga = Math.min(100, carga + 10); pontos += 10; E.sfx(FX.coin); }
      const h = !p.inv && (world.hit(p, 'bala') || world.hit(p, 'bicho'));
      if (h) {
        if (h.tag === 'bala') h.dead = true; p.hp--; p.inv = 110; E.sfx(FX.hurt); cam.shake(6); E.hitstop(8); explode(p, 10);
        if (p.hp <= 0) { acabou = true; explode(p, 60); E.sfx(FX.boom); E.sound.stop(); E.go(fim()); }
      }
      if (E.frame % 3 === 0) fx.emit(p.x - 5, p.y + 3, { n: 1, colors: [14, 23, 22, 20], speed: .8, angle: Math.PI, spread: .8, life: 22 });
    };
    p.draw = s => { if (acabou || p.inv & 4) return; s.sprite(vaga[E.frame >> 1 & 1], p.x - 9, p.y - 7); };
    const fim = () => ({
      init() { nascente(E); this.r = E.read('vaga', 0); if (pontos > this.r) E.save('vaga', pontos); },
      update() { if (E.frame > 30 && (E.input.pressed('a') || E.input.pressed('start'))) E.go(jogo()); },
      draw(s) { noite(s, t, E.frame); agua(s, E.frame, E.frame); logo(s, 'Apagou...', 36, 12, 9, 3); s.text(`${pontos} pontos`, 128, 76, 7, { align: 'center', outline: 0 }); s.text(pontos > this.r ? 'Novo recorde!' : `Recorde ${this.r}`, 128, 90, 13, { align: 'center', outline: 0 }); blink(E, s, 'A tenta de novo', 116); },
    });
    return {
      canPause: true, p, world, get pontos() { return pontos; }, get volta() { return volta; }, soma(n) { carga = n; },
      init() { nascente(E); E.sound.play(MUSICA); },
      update() { t++; if (avisoT) avisoT--; if (clarao) clarao--; world.update(); fx.update(); cam.follow({ x: 128, y: 96, w: 0, h: 0 }, { snap: true }); },
      draw(s) {
        noite(s, t * 1.6, t); cam.apply(s); world.draw(s); fx.draw(s); s.camera(); agua(s, t * 1.6, t);
        if (clarao) s.dither(0, 0, 256, 192, clarao > 16 ? 7 : 14, clarao / 24);
        hearts(s, p.hp, 4); s.text(pontos, 250, 7, 7, { align: 'right', outline: 0 });
        s.rect(58, 6, 52, 7, 0); s.rect(59, 7, carga / 2, 5, carga >= 100 ? [13, 14, 7, 14][t >> 2 & 3] : 12);
        const c = world.items.find(e => e.chefe); if (c) { s.rect(47, 180, 162, 6, 0); s.rect(48, 181, 160 * c.hp / c.max, 4, 10); s.rect(48, 181, 160 * c.hp / c.max, 1, 11); }
        if (avisoT) s.text(aviso, 128, 60, 14, { align: 'center', outline: 0 });
      },
    };
  };
  return titulo();
}
