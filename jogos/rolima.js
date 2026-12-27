// ROLIMÃ — corrida ladeira abaixo. Mostra: estrada em falso 3D com curvas e morros, objetos que crescem ao chegar perto, adversários.
import { Surface, Road, Rng, Particles, approach, clamp, lerp } from '../motor/index.js';
import { FX, logo, blink, hash, ridge, parallax } from './comum.js';

/* ---------- desenhos ---------- */
const carrinho = [-1, 0, 1].map(v => Surface.bake(64, 58, s => {      // visto de trás; v: inclinação na curva
  const i = v * 4;
  for (const x of [11, 52]) { s.ball(x, 49, 6, 7, [0, 1, 31, 5]); s.circle(x, 49, 2, 31); }
  s.rect(9, 45, 46, 4, 15); s.rect(9, 45, 46, 1, 17); s.poly([[14, 40], [50, 40], [53, 46], [11, 46]], 17); s.rect(14, 40, 36, 1, 18); for (const x of [22, 31, 40]) s.line(x, 41, x + (x - 31) * .1, 45, 16);
  s.poly([[21 + i * .4, 42], [43 + i * .4, 42], [41 + i, 24], [23 + i, 24]], 25); s.poly([[21 + i * .4, 42], [27 + i * .4, 42], [28 + i, 24], [23 + i, 24]], 26); s.rect(22 + i * .5, 34, 20, 3, 7);
  s.line(23 + i, 27, 13, 38, 26); s.line(22 + i, 27, 12, 38, 26); s.line(24 + i, 28, 14, 39, 25); s.line(41 + i, 27, 51, 38, 25); s.line(42 + i, 27, 52, 38, 25); s.line(40 + i, 28, 50, 39, 24);
  s.circle(13, 39, 2.4, 18); s.circle(51, 39, 2.4, 17); s.rect(29 + i, 21, 6, 4, 17);
  s.ball(32 + i * 1.4, 13, 11, 10.5, [9, 10, 10, 11, 12]); s.rect(21 + i * 1.4, 15, 23, 2, 14); s.rect(27 + i * 1.4, 20, 11, 3, 15); s.outline(0);
}));
const pintura = (casco, camisa) => Uint8Array.from({ length: 256 }, (_, c) => ({ 9: casco[0], 10: casco[1], 11: casco[2], 12: casco[3], 24: camisa[0], 25: camisa[1], 26: camisa[2] })[c] ?? c);
const PINTURAS = [pintura([20, 21, 22, 23], [9, 10, 11]), pintura([24, 25, 26, 27], [16, 12, 13]), pintura([28, 29, 30, 6], [20, 21, 22]), pintura([16, 12, 13, 14], [28, 29, 30]), pintura([1, 3, 4, 5], [9, 10, 12])];
const galinha = [0, 1].map(f => Surface.bake(26, 26, s => {
  s.poly([[3, 9], [9, 13], [6, 18], [1, 14]], 6); s.ball(12, 15, 8, 6.4, [31, 5, 6, 7]); s.ball(18, 8, 4, 4.4, [5, 6, 7]); s.rect(16, 2, 4, 3, 10); s.poly([[21, 7], [25, 9], [21, 10]], 12); s.rect(20, 11, 2, 3, 10); s.rect(18, 7, 2, 2, 0);
  s.line(10, 20, 10 - (f ? 3 : -1), 24, 12); s.line(14, 20, 14 + (f ? 3 : -1), 24, 12); s.outline(0);
}));
const buraco = Surface.bake(48, 11, s => { s.ellipse(23.5, 5, 22, 4.6, 1); s.ellipse(23.5, 6, 18, 3.2, 0); });
const rampa = Surface.bake(60, 18, s => { s.poly([[6, 1], [54, 1], [59, 17], [1, 17]], 17); s.rect(6, 1, 48, 2, 18); for (let i = 0; i < 4; i++) s.poly([[9 + i * 12, 14], [15 + i * 12, 5], [21 + i * 12, 14], [15 + i * 12, 10]], 13); s.outline(0); });
const garapa = Surface.bake(20, 28, s => { s.rect(4, 7, 12, 18, 22); s.rect(4, 7, 3, 18, 23); s.rect(13, 7, 3, 18, 21); s.rect(4, 7, 12, 3, 7); s.line(11, 8, 14, 1, 10); s.line(12, 8, 15, 1, 11); s.rect(6, 14, 8, 5, 14); s.outline(0); });
const fardo = Surface.bake(40, 28, s => { s.rect(2, 3, 36, 23, 12); s.rect(2, 3, 36, 4, 13); s.dither(2, 7, 36, 19, 17, .35); s.rect(10, 3, 2, 23, 16); s.rect(28, 3, 2, 23, 16); s.outline(0); });
const ipe = Surface.bake(72, 84, s => {
  s.poly([[32, 84], [40, 84], [38, 46], [50, 32], [47, 30], [37, 40], [34, 28], [31, 29], [33, 42], [22, 32], [20, 35], [32, 49]], 15);
  for (const [x, y, r] of [[18, 30, 15], [54, 28, 15], [36, 19, 17], [28, 36, 11], [46, 37, 10]]) s.ball(x, y, r, r * .82, [17, 12, 12, 13, 13, 13, 14]); s.outline(16);
});
const mangueira = Surface.bake(80, 84, s => { s.rect(35, 52, 9, 32, 15); s.rect(35, 52, 3, 32, 16); for (const [x, y, r] of [[20, 38, 18], [58, 38, 19], [40, 24, 21], [40, 44, 19]]) s.ball(x, y, r, r * .9, [19, 20, 20, 21, 21, 22]); for (const [x, y] of [[18, 44], [33, 52], [52, 47], [64, 40], [40, 34]]) s.ball(x, y, 3, 3.4, [10, 11, 12, 13]); s.outline(19); });
const casa = [[10, 11, 25], [25, 26, 13], [13, 14, 10], [29, 30, 26]].map(([a, b, p]) => Surface.bake(96, 72, s => {
  s.poly([[4, 30], [16, 8], [82, 8], [92, 30]], 9); s.poly([[4, 30], [16, 8], [82, 8], [91, 27]], 11); for (let x = 8; x < 92; x += 6) s.line(x, 29, 16 + (x - 4) * .75, 9, 9);
  s.rect(8, 30, 80, 41, b); s.rect(8, 30, 80, 3, a); s.rect(8, 62, 80, 9, a); s.rect(40, 38, 16, 33, 7); s.rect(42, 40, 12, 31, p); s.rect(47, 40, 1, 31, 0); s.pset(45, 56, 14);
  for (const x of [15, 65]) { s.rect(x, 39, 17, 17, 7); s.rect(x + 2, 41, 13, 13, p); s.rect(x + 8, 41, 1, 13, 7); s.rect(x + 2, 47, 13, 1, 7); } s.outline(0);
}));
const poste = Surface.bake(30, 90, s => { s.rect(12, 8, 5, 82, 16); s.rect(12, 8, 2, 82, 17); s.rect(3, 14, 23, 3, 15); for (const x of [4, 13, 22]) s.rect(x, 10, 3, 4, 26); });
const placa = [-1, 1].map(d => Surface.bake(34, 44, s => { s.rect(15, 28, 4, 16, 31); s.poly([[17, 1], [33, 16], [17, 31], [1, 16]], 0); s.poly([[17, 3], [31, 16], [17, 29], [3, 16]], 13); const X = x => d > 0 ? x : 34 - x; s.poly([[X(24), 16], [X(16), 9], [X(16), 23]], 0); s.poly([[X(10), 14], [X(17), 14], [X(17), 18], [X(10), 18]], 0); }));
const portico = Surface.bake(120, 60, s => { s.rect(2, 6, 5, 54, 10); s.rect(113, 6, 5, 54, 10); s.rect(2, 4, 116, 22, 7); s.frame(2, 4, 116, 22, 0); s.text('Chegada', 60, 8, 10, { scale: 2, align: 'center' }); });
const bandeira = Array.from({ length: 5 }, (_, i) => [10, 13, 22, 26, 30][i]);
const bandeirinhas = Surface.bake(120, 60, s => { s.rect(1, 2, 3, 58, 16); s.rect(116, 2, 3, 58, 16); for (let x = 4; x < 116; x++) s.pset(x, 4 + Math.sin((x - 4) / 112 * 3.14) * 9, 7); for (let i = 0; i < 11; i++) { const x = 7 + i * 10, y = 5 + Math.sin((x - 4) / 112 * 3.14) * 9 | 0; s.poly([[x, y], [x + 7, y], [x + 7, y + 10], [x + 3.5, y + 7], [x, y + 10]], bandeira[i % 5]); } });

const MUSICA = { bpm: 150, tracks: [
  { wave: 'pulse', duty: .25, v: .12, notes: 'G4 . B4 D5 . B4 G4 . | A4 . C5 E5 . C5 A4 . | B4 . D5 G5 . D5 B4 . | A4 G4 F#4 . D4 . . . | G4 . B4 D5 . B4 G4 . | C5 . E5 G5 . E5 C5 . | D5 . C5 B4 . A4 F#4 . | G4 - - . G4 . . .' },
  { wave: 'tri', v: .42, notes: 'G2 . D3 . G2 . D3 . | A2 . E3 . A2 . E3 . | G2 . D3 . B2 . D3 . | D3 . A2 . D3 . F#2 . | G2 . D3 . G2 . D3 . | C3 . G2 . C3 . E3 . | D3 . A2 . D3 . F#2 . | G2 . D3 . G2 . . .' },
  { wave: 'drum', v: .28, notes: 'k h s h k k s h' }] };

/* ---------- cenário ---------- */
const serra = ridge(512, 70, 4, [[2, 9, 0], [5, 6, 1], [11, 2, 2]], 24), mata = ridge(512, 120, 20, [[3, 5, 0], [9, 3, 1], [23, 1.5, 0]], 16);
const nuvens = Surface.bake(512, 40, s => { for (const [x, y, r] of [[60, 22, 13], [80, 18, 16], [102, 24, 11], [250, 16, 9], [264, 13, 11], [280, 17, 8], [400, 24, 14], [424, 20, 17], [448, 26, 11]]) s.ball(x, y, r * 1.5, r * .62, [5, 6, 7, 7]); });
const ceu = E => E.screen.gradient(40, [[0, 25], [60, 26], [100, 14]]);
function fundo(s, giro, y) { s.clear(40); s.ball(200 - giro * .02, 30, 13, 13, [13, 14, 7]); parallax(s, nuvens, 14, giro * .15); parallax(s, serra, 44 + y * .4, giro * .3); parallax(s, mata, 74 + y * .7, giro * .6); }

export function pista() {
  const r = new Road({ fog: 14, view: 110, colors: { grass: [22, 21], road: [31, 31], edge: [7, 10], line: 7 } }), rng = new Rng(11), terra = { grass: [22, 21], road: [17, 17], edge: [16, 18], line: null };
  r.add(60).add(110, { hill: -6000 });
  for (const k of [1, -1]) r.add(120, { curve: 3 * k, hill: -3500 }).add(70, { hill: 3600 }).add(130, { curve: -4 * k, hill: -8500 }).add(90, { hill: 3000, curve: 2 * k })
    .add(160, { curve: 5 * k, hill: -6500, colors: terra }).add(130, { curve: -5 * k, hill: -5000, colors: terra }).add(60, { hill: 3600, colors: terra }).add(140, { hill: -11000 }).add(120, { curve: 6 * k, hill: -2000 }).add(120, { curve: -6 * k, hill: -3500 })
    .add(80, { hill: 4500 }).add(150, { curve: 3 * k, hill: -10000 }).add(110, { curve: -3 * k, hill: 2400 });
  r.add(150, { hill: -9500 }).add(130, { curve: 4 }).add(150, { hill: -2500 }).add(90);
  const n = r.segs.length, fim = n - 80, coisas = [];
  for (let i = 8; i < n; i += 4) {
    const vila = (i > 20 && i < 170) || (i > 1050 && i < 1190) || i > fim - 130, lado = i % 8 ? 1 : -1;
    if (vila && i % 20 === 8) for (const d of [-1, 1]) r.prop(i, rng.pick(casa), d * 2.5, 3000); else if (!vila && rng.chance(.62)) r.prop(i, rng.chance(.5) ? ipe : mangueira, lado * rng.range(1.7, 4.2), rng.range(1700, 2600));
    if (i % 28 === 0) r.prop(i, poste, -1.45, 420); if (rng.chance(.05) && !vila) r.prop(i, fardo, lado * 1.4, 700);
    const c = r.segs[Math.min(n - 1, i + 26)].curve; if (Math.abs(c) > 2.5 && i % 12 === 0) r.prop(i, placa[c > 0 ? 1 : 0], c > 0 ? -1.35 : 1.35, 520);
  }
  for (const i of [30, 90, 150, 1070, 1130]) r.prop(i, bandeirinhas, 0, 5200);
  r.segs[24].start = r.segs[25].start = true; for (let i = 0; i < 3; i++) r.segs[fim + i].start = true; r.prop(fim, portico, 0, 5400);
  const z = i => i * r.seg;
  for (let i = 130; i < fim - 30; i += rng.int(16, 30)) {
    const x = rng.pick([-.62, 0, .62]), q = rng.next();
    if (q < .34) coisas.push({ tag: 'buraco', img: buraco, x, z: z(i), size: 760 }); else if (q < .56) coisas.push({ tag: 'galinha', img: galinha[0], x, z: z(i), size: 420, v: rng.pick([-1, 1]) * .008 });
    else if (q < .74) coisas.push({ tag: 'rampa', img: rampa, x, z: z(i), size: 900 }); else for (let k = 0; k < 3; k++) coisas.push({ tag: 'garapa', img: garapa, x, z: z(i + k * 3), size: 300 });
  }
  return { r, coisas, fim: z(fim), largada: z(22) };
}

export default function rolima(E) {
  const titulo = () => {
    const { r } = pista(); let z = 0;
    return {
      init() { ceu(E); E.sound.play(MUSICA); }, update() { z = (z + 90) % (r.length - 30000); if (E.input.pressed('a') || E.input.pressed('start')) { E.sfx(FX.start); E.go(corrida()); } },
      draw(s) { fundo(s, z * .004, 0); r.draw(s, { x: Math.sin(z * .0002) * .3, z }, [{ img: carrinho[1], map: PINTURAS[1], x: -.4, z: z + 1700, size: 900 }, { img: carrinho[1], x: .35, z: z + 1300, size: 900 }]); logo(s, 'Rolimã', 26, 13, 9, 4); blink(E, s, 'Aperte A', 76); },
    };
  };
  const corrida = () => {
    const { r, coisas, fim, largada } = pista(), MAX = 182, fx = new Particles(), rng = new Rng(3);
    const p = { x: 0, z: largada - 900, v: 0, alt: 0, va: 0, turbo: 0, roda: 0, giro: 0, treme: 0 }; let t = -200, tempo = 0, acabou = 0, lugar = 6, aviso = '', avisoT = 0, garapas = 0;
    const rivais = PINTURAS.map((map, i) => ({ tag: 'rival', map, img: carrinho[1], size: 900, x: [-.6, 0, .6][i % 3], alvo: [-.6, 0, .6][i % 3], z: largada - 500 + (i / 3 | 0) * 700 + 200, v: 0, max: 158 + i * 8, i }));
    const fala = (m, d = 80) => { aviso = m; avisoT = d; }, bate = (k, m) => { p.v *= k; p.treme = 14; p.roda = 24; E.sfx(FX.hit); E.hitstop(4); fala(m, 50); };
    return {
      canPause: true, p, rivais, coisas, get lugar() { return lugar; }, get acabou() { return acabou; }, get tempo() { return tempo; },
      init() { ceu(E); E.sound.play(MUSICA); },
      update() {
        t++; const I = E.input, vivo = t >= 0 && !acabou; if (t < 0 && t % 60 === -20) E.sfx({ f: [440], t: .15, v: .25 }); if (t === 0) { E.sfx({ f: [880], t: .4, v: .3 }); fala('Já!', 50); }
        if (vivo) tempo++; if (avisoT) avisoT--; p.turbo = Math.max(0, p.turbo - 1); p.treme = Math.max(0, p.treme - 1); p.roda = Math.max(0, p.roda - 1);
        const s = r.at(p.z), desce = clamp((s.y0 - s.y1) / r.seg, -.4, .4), fora = Math.abs(p.x) > 1.05, k = p.v / MAX;
        if (t >= 0) {
          const max = (acabou ? 0 : MAX) * (1 + desce * .5) * (fora ? .45 : 1) + (p.turbo ? 60 : 0);
          p.v = p.v > max ? Math.max(max, p.v - (fora ? 3.4 : acabou ? 1.6 : 1)) : Math.min(max, p.v + (p.turbo ? 4 : 1.1)); if (I.held('b') && vivo) p.v = Math.max(20, p.v - 4);
        }
        const dir = vivo ? I.x : 0; if (!p.alt) p.x += dir * .034 * Math.min(1, k * 1.6); else p.x += dir * .012;
        if (!p.alt && !acabou) p.x -= s.curve * k * k * .0044; p.x = clamp(p.x, -1.9, 1.9); p.z = Math.min(p.z + p.v, r.length - 30 * r.seg); p.giro += s.curve * k * 1.7; p.dir = dir;
        if (I.pressed('a') && !p.alt && vivo) { p.va = 62; p.alt = 1; E.sfx(FX.jump); }
        if (p.alt) { p.alt += p.va; p.va -= 4.2; if (p.alt <= 0) { p.alt = 0; p.treme = 5; E.sfx(FX.step); } }
        if (E.frame % 9 === 0 && p.v > 30 && !p.alt) E.sfx({ wave: 'noise', f: [fora ? 700 : 1500 + p.v * 8, 900], t: .07, v: .05 });
        if (fora && p.v > 40) fx.emit(128 + (rng.next() - .5) * 60, 182, { n: 2, colors: [22, 21, 17], angle: -1.57, spread: 1.5, speed: 2.5, gravity: .1, size: 2 });
        const aqui = p.z;                                      // o carrinho do jogador está em p.z; a câmera fica atrás
        for (const o of coisas) {
          if (o.dead || o.z < aqui - 400 || o.z > aqui + 24000) continue;
          if (o.tag === 'galinha') { if (!o.voa) { o.x += o.v; if (Math.abs(o.x) > 1.2) o.v *= -1; o.flipX = o.v < 0; o.img = galinha[E.frame >> 3 & 1]; } else { o.lift = (o.lift || 0) + 60; o.x += o.v * 4; o.img = galinha[E.frame >> 1 & 1]; if (o.lift > 3000) o.dead = true; } }
          if (o.usado || !vivo || o.z > aqui + p.v * .6 + 60 || o.z < aqui - p.v * .6 - 60) continue; const perto = Math.abs(o.x - p.x) < (450 * .8 + o.size / 2) / r.width;
          if (!perto) continue;
          if (o.tag === 'garapa' && p.alt < 700) { o.dead = true; garapas++; p.turbo = Math.max(p.turbo, 55); E.sfx(FX.coin); fala('Garapa!', 30); }
          else if (o.tag === 'rampa' && p.alt < 100) { o.usado = true; p.va = 105; p.alt = 1; E.sfx({ ...FX.jump, f: [200, 900], t: .3 }); fala('Voou!', 50); }
          else if (o.tag === 'buraco' && p.alt < 60) { o.usado = true; bate(.45, 'Buraco!'); } else if (o.tag === 'galinha' && p.alt < 500) { o.usado = o.voa = true; bate(.7, 'Có!'); }
        }
        for (const o of rivais) {
          if (t < 0) continue; const q = r.at(o.z), falta = o.z - p.z, elast = clamp(-falta / 20000, -.12, .14);        // elástico: quem dispara espera um pouco
          o.v = approach(o.v, o.z > fim + 4000 ? 0 : o.max * (1 + elast) * (1 + clamp((q.y0 - q.y1) / r.seg, -.3, .3) * .4), .95); o.z = Math.min(o.z + o.v, r.length - 32 * r.seg);
          if (rng.chance(.008)) o.alvo = rng.pick([-.66, 0, .66]); o.x = approach(o.x, o.alvo, .012); o.img = carrinho[q.curve > 2 ? 2 : q.curve < -2 ? 0 : 1];
          if (o.z >= fim && !o.fim) o.fim = tempo;
          if (vivo && Math.abs(falta) < 420 && Math.abs(o.x - p.x) < .42 && p.alt < 500) { const d = Math.sign(p.x - o.x) || 1; p.x += d * .1; o.x -= d * .08; o.alvo = clamp(o.x - d * .3, -.8, .8); if (falta > 0) { p.v = Math.min(p.v, o.v * .92); o.v += 14; } else { p.v += 5; o.v *= .9; } if (!p.treme) { p.treme = 8; E.sfx(FX.hit); } }
        }
        if (!acabou) lugar = 1 + rivais.filter(o => o.z > p.z).length;
        if (!acabou && p.z >= fim) { acabou = 1; E.sfx(FX.power); fala(lugar === 1 ? 'Campeão!' : `${lugar}º lugar`, 200); }
        if (acabou && ++acabou > 170) { E.go(resultado(lugar, tempo)); } fx.update();
      },
      draw(s) {
        const vz = Math.max(0, p.z - r.back), h = clamp((r.height(vz + 6000) - r.height(vz + 800)) / 260, -16, 16), tr = p.treme ? (E.frame & 2 ? 1 : -1) * Math.min(3, p.treme / 3) : 0;
        fundo(s, p.giro, h); r.draw(s, { x: p.x, z: vz }, [...coisas.filter(o => !o.dead && o.z > vz && o.z < vz + 23000), ...rivais.filter(o => o.z > vz + 200)]);
        const q = r.at(p.z), i = p.dir || (q.curve > 3 ? 1 : q.curve < -3 ? -1 : 0), y = 128 + tr + (p.v > 60 && E.frame & 4 ? 1 : 0) - p.alt * .05;
        s.ellipse(128, 182, 27 - Math.min(12, p.alt * .008), 4, 1); s.sprite(carrinho[i + 1], 96, y, { angle: p.roda ? Math.sin(p.roda * .5) * .22 : 0 });
        if (p.turbo) for (let k = 0; k < 12; k++) { const a = hash(k, E.frame >> 1) * 6.28, d = 70 + hash(k, E.frame) * 50; s.line(128 + Math.cos(a) * d * 1.3, 96 + Math.sin(a) * d, 128 + Math.cos(a) * (d + 24) * 1.3, 96 + Math.sin(a) * (d + 24), 7); }
        fx.draw(s); s.text(`${lugar}º`, 8, 10, lugar === 1 ? 13 : 7, { scale: 3, outline: 0 }); s.text('de 6', 46, 24, 7, { outline: 0 }); s.text((tempo / 60).toFixed(1), 248, 10, 7, { align: 'right', outline: 0, scale: 2 });
        s.rect(70, 8, 90, 5, 0); s.rect(71, 9, 88 * clamp(p.z / fim, 0, 1), 3, 22); for (const o of rivais) s.rect(70 + 88 * clamp(o.z / fim, 0, 1), 7, 2, 3, o.map[10]); s.rect(70 + 88 * clamp(p.z / fim, 0, 1), 9, 3, 6, 10);
        s.text(Math.round(p.v * .33) + ' km/h', 248, 178, 7, { align: 'right', outline: 0 });
        if (t < 0) { logo(s, t > -200 && t <= -20 ? String(Math.min(3, Math.ceil((-t - 20) / 60))) : '', 66, 13, 9, 5); s.text('A pula   B freia', 128, 114, 14, { align: 'center', outline: 0 }); } else if (avisoT) s.text(aviso, 128, 66, 13, { align: 'center', scale: 2, outline: 0 });
      },
    };
  };
  const resultado = (lugar, tempo) => ({
    init() { ceu(E); this.r = E.read('rolima', 0); this.novo = !this.r || tempo < this.r; if (this.novo) E.save('rolima', tempo); }, update() { if (E.frame > 30 && (E.input.pressed('a') || E.input.pressed('start'))) E.go(corrida()); },
    draw(s) {
      fundo(s, 90, 10); s.rect(0, 118, 256, 74, 21); s.rect(0, 118, 256, 2, 22); s.rect(98, 140, 60, 52, 7); s.rect(98, 140, 60, 4, 6); s.text(lugar, 128, 152, 10, { scale: 4, align: 'center', outline: 0 }); s.sprite(carrinho[1], 96, 84);
      logo(s, lugar === 1 ? 'Campeão!' : `${lugar}º lugar`, 22, 13, 9, 3); s.text(`Tempo ${(tempo / 60).toFixed(1)}s`, 128, 56, 7, { align: 'center', outline: 0 }); s.text(this.novo ? 'Novo recorde!' : `Recorde ${(this.r / 60).toFixed(1)}s`, 128, 70, 13, { align: 'center', outline: 0 }); if (E.frame % 60 < 40) s.text('A corre de novo', 128, 126, 7, { align: 'center', outline: 0 });
    },
  });
  return titulo();
}
