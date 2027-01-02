// Corridas em falso 3D: circuito contra cinco rivais e entrega pela estrada.
import { COMPRIDO, PISTA, LADO, encosta, empurra } from './carros3d.js';
import { Road, Rng, Particles, Surface, approach, clamp } from '../motor/index.js';
import { POR_PRECO, ficha, reais } from './regras.js';
import { FX, hash, ridge, parallax } from '../jogos/comum.js';
import { farol } from './noite.js';
import { TINTA, tamanho } from './turma.js';

export const CORRIDA = { bpm: 160, tracks: [
  { wave: 'saw', v: .08, notes: 'E4 . E4 G4 . E4 A4 . G4 . E4 D4 . E4 . . | E4 . E4 G4 . E4 B4 . A4 . G4 A4 . G4 E4 .' }, { wave: 'pulse', duty: .25, v: .12, notes: 'E2 E2 E3 E2 E2 E3 E2 E2 | G2 G2 G3 G2 A2 A2 A3 A2' }, { wave: 'drum', v: .32, notes: 'k h s h k k s h' }] };
const cidade = ridge(512, 200, 3, [[2, 3, 0], [31, 5, 1], [57, 5, 2]], 26), mata = ridge(512, 200, 20, [[3, 5, 0], [9, 3, 1], [23, 1.5, 0]], 16), serra = ridge(512, 200, 4, [[2, 9, 0], [5, 6, 1], [11, 2, 2]], 24);
const poste = Surface.bake(40, 90, s => { s.rect(6, 6, 3, 84, 31); s.rect(6, 6, 1, 84, 5); s.rect(6, 6, 26, 2, 31); s.rect(26, 7, 9, 3, 14); }); poste.tres = 'poste';
const arvore = Surface.bake(60, 72, s => { s.rect(27, 44, 7, 28, 15); for (const [x, y, r] of [[18, 32, 15], [42, 32, 15], [30, 18, 17], [30, 40, 14]]) s.ball(x, y, r, r * .9, [19, 20, 20, 21, 22]); s.outline(19); }); arvore.tres = 'arvore';
const predio = [[3, 4, 13], [16, 17, 14], [9, 10, 13], [2, 3, 26]].map(([a, b, j], k) => Surface.bake(90, 130, s => { s.rect(1, 6, 88, 124, b); s.rect(1, 6, 20, 124, a); s.rect(0, 2, 90, 5, a); for (let y = 0; y < 9; y++) for (let x = 0; x < 5; x++) if (y < 8) s.rect(26 + x * 12, 13 + y * 12, 7, 7, hash(x + k * 9, y) > .45 ? j : 1); s.rect(24, 112, 60, 18, 1); s.rect(24, 108, 60, 5, [10, 21, 25, 12][k]); s.outline(0); })); for (const p of predio) p.tres = 'predio';
const NIVEIS = [
  { nome: 'Racha legal', entrada: 300, premios: [1800, 700, 300], pots: [2.4, 2.9, 3.4, 3.9, 4.5], ceu: [28, 29, 12], predios: 1, n: 2100 },
  { nome: 'Copa Regional', entrada: 1500, premios: [9000, 3500, 1500], pots: [5.6, 6.4, 7.2, 8, 8.8], ceu: [25, 26, 14], predios: 0, n: 2500 },
  { nome: 'Grande Prêmio', entrada: 8000, premios: [60000, 22000, 9000], pots: [9.4, 10.3, 11.2, 12, 12.8], ceu: [24, 25, 6], predios: 0, n: 2900 }];
export { NIVEIS };

export function estrada(rng, n, predios, get) {
  const r = new Road({ width: PISTA, fog: 14, view: 100, horizon: .33, colors: predios ? { grass: [3, 2], road: [31, 31], edge: [5, 4], line: 13 } : { grass: [22, 21], road: [31, 31], edge: [7, 10], line: 7 } }); r.tema = predios ? 'cidade' : 'dia'; r.relevo = predios ? 'plano' : 'campo'; r.add(70);
  while (r.segs.length < n - 120) { const c = rng.chance(.72) ? rng.range(2, 6) * rng.pick([-1, 1]) : 0; r.add(rng.int(50, 120), { curve: c, hill: rng.pick([0, 3500, -3500, 6000, -6000, 1500]) }); } r.add(120);
  for (let i = 10; i < r.segs.length; i += 4) {
    const lado = i % 8 ? 1 : -1; if (predios) { if (i % 12 === 2) for (const d of [-1, 1]) r.prop(i, rng.pick(predio), d * rng.range(2.05, 2.35), 2900); if (i % 24 === 0) r.prop(i, poste, lado * 1.4, 900, { flipX: lado > 0 }); }
    else { if (rng.chance(.6)) r.prop(i, arvore, lado * rng.range(1.8, 4), rng.range(1500, 2300)); if (rng.chance(.08)) r.prop(i, get(rng.pick(['feno', 'pneus_muro', 'concreto'])), lado * 1.45, 900); }
    const c = r.segs[Math.min(r.segs.length - 1, i + 22)].curve; if (Math.abs(c) > 3.2 && i % 12 === 2) r.prop(i, get(c > 0 ? 'curva' : 'setas'), c > 0 ? -1.35 : 1.35, 560, { flipX: c < 0 });
  }
  return r;
}

/** modo: 'circuito' (contra 5 rivais), 'racha' (madrugada, com trânsito; a prova vem em `prova`) ou 'entrega' (trânsito e relógio). fim(resultado) devolve a próxima cena. */
export function dirigir(E, { modo, carro, nivel = 0, semente, get, ui, op = {}, visual, final, prova, pots, turma, fim }) {
  const imagem = visual.imagem, rng = new Rng(semente), racha = modo === 'racha', L = racha ? prova : final ? { ...NIVEIS[nivel], pots: final.pots } : pots ? { ...NIVEIS[nivel], pots } : NIVEIS[nivel], circ = modo !== 'entrega', r = estrada(rng, circ ? L.n : 1900, circ ? L.predios : 1, get), seg = r.seg, chegada = (r.segs.length - 90) * seg, f = ficha(carro), CORES = [null, 'vermelho', 'amarelo', 'verde', 'azul', 'roxo', 'branco', 'preto', 'laranja'], sorteia = l => ({ m: rng.pick(l), pecas: [], cor: rng.pick(CORES) }), T = POR_PRECO;
  const larga = () => E.w > 300, CX = () => E.w / 2, CHAO = () => larga() ? 247 : 297; r.focal = 256; r.tema = circ ? L.noite ? 'avenida' : L.predios ? 'poente' : nivel === 1 ? 'dia' : 'tarde' : 'cidade';
  /** Onde ficam os botões de toque, em pé ou deitado, para destro ou canhoto. */
  const botoes = () => { const w = E.w, b = E.h - 74, m = q => op.canhoto ? { ...q, x: w - q.x - q.w } : q; return { esq: m(op.canhoto ? { x: 76, y: b, w: 62, h: 66 } : { x: 6, y: b, w: 62, h: 66 }), dir: m(op.canhoto ? { x: 6, y: b, w: 62, h: 66 } : { x: 76, y: b, w: 62, h: 66 }), freio: m({ x: w - 62, y: E.h - 40, w: 56, h: 32 }), nitro: m({ x: w - 62, y: E.h - 88, w: 56, h: 40 }) }; }, toca = q => E.input.touching(q.x - 5, q.y - 6, q.w + 10, q.h + 12);
  const VMAX = (132 + f.pot * 8.5) * (1 - f.rel * .025), ACEL = (.55 + f.pot * .14) * (1 + f.rel * .12) * (f.tracao === 'integral' ? 1.1 : 1), SAIDA = .0052 - f.ader * .00033, p = { x: 0, z: 22 * seg - 500, v: 0, nos: f.nos, gas: 0, treme: 0, roda: 0, giro: 0 }, fx = new Particles(); let t = circ ? -200 : -60, tempo = 0, acabou = 0, batidas = 0, gorjeta = 0, aviso = circ ? '' : 'Entregue rápido e sem bater!', avisoT = 130;
  const alvo = chegada / (132 + 3.2 * 8.5) / 60 * (op.facil ? 1.25 : 1.12), rivais = turma ? turma.outros.map(o => visual.naPista((o.carro || { ...carro, cor: o.cor }), 0, { o, x: 0, z: 22 * seg - 500, size: 800, q: 0, label: o.nome, labelColor: TINTA[o.cor] })) : circ ? L.pots.map((q, i) => visual.naPista(final && i === 4 ? final.carro : sorteia(T), 0, { x: [-.6, 0, .6][i % 3], alvo: [-.6, 0, .6][i % 3], z: 22 * seg + (i / 3 | 0) * 1700 + 1300, v: 0, max: (128 + q * 8.5) * (op.facil ? .92 : 1) * (op.rival || 1), size: 800, q })) : [], coisas = [];
  if (circ) { r.segs[40].start = r.segs[41].start = true; r.prop(40, get('semaforo'), -1.5, 1000); } for (let i = 0; i < 3; i++) r.segs[chegada / seg + i].start = true; r.prop(chegada / seg, get('faixa'), 0, 7000);
  for (let i = 120; i < chegada / seg - 40; i += rng.int(circ ? 26 : 13, circ ? 50 : 24)) {
    const x = rng.pick([-.62, 0, .62]), q = rng.next(), z = i * seg;
    if (racha && q < .62) { const vem = x < 0; coisas.push(visual.naPista(sorteia(T.slice(0, 22)), vem, { tag: 'carro', x, z, v: vem ? -rng.range(36, 56) : rng.range(56, 92), size: 800 })); }
    else if (racha) { if (q > .86) coisas.push({ tag: 'oleo', img: get('oleo'), x, z, size: 700 }); }
    else if (!circ && q < .55) coisas.push(visual.naPista(sorteia(T.slice(0, 14)), 0, { tag: 'carro', x, z, v: rng.range(52, 88), size: 800 }));
    else if (q < .72) for (let k = 0; k < 4; k++) coisas.push({ tag: 'moeda', img: get('moeda'), x, z: z + k * 500, size: 230, lift: 120 }); else { const o = rng.pick([['cone', 260], ['oleo', 700], ['barreira', 620], ['pedras', 600]]); coisas.push({ tag: o[0], img: get(o[0]), x, z, size: o[1] }); }
  }
  const fala = (m, d = 60) => { aviso = m; avisoT = d; }, bate = (k, m) => { p.v *= k; p.treme = op.tremor === false ? 1 : 14; if (op.vibra) globalThis.navigator?.vibrate?.(35); batidas++; E.sfx(FX.hit); E.hitstop(3); fala(m, 40); };
  const lugar = () => 1 + rivais.filter(o => (o.fim ?? 1e9) < (p.fim ?? 1e9) || (!p.fim && o.z > p.z)).length;
  return {
    canPause: true, p, r, coisas, rivais, get acabou() { return acabou; },
    init() { this.resize(); E.sound.play(CORRIDA); },
    resize() { const c = circ ? L.ceu : [25, 26, 14], k = larga() ? .67 : 1; E.screen.gradient(40, [[0, c[0]], [80 * k, c[1]], [150 * k, c[2]]]); },
    update() {
      t++; if (t < 0 && !r.em3d(E.screen)) visual.aquece(carro, 'tras', 12 + (t & 1 ? 1 : -1) * ((-t >> 1) % 9)); const I = E.input, vivo = t >= 0 && !acabou; if (circ && t < 0 && t % 60 === -20) E.sfx({ f: [440], t: .15, v: .25 }); if (t === 0) { E.sfx({ f: [880], t: .4, v: .3 }); fala('Já!', 40); }
      if (vivo) tempo++; if (avisoT) avisoT--; p.gas = Math.max(0, p.gas - 1); p.treme = Math.max(0, p.treme - 1); p.roda = Math.max(0, p.roda - 1);
      const B = botoes(), s = r.at(p.z), sobe = clamp((s.y1 - s.y0) / seg, -.4, .4), fora = Math.abs(p.x) > 1.08, dir = vivo ? clamp(I.x + toca(B.dir) - toca(B.esq), -1, 1) : 0, freio = I.held('b') || I.held('down') || toca(B.freio);
      if (vivo && p.nos && !p.gas && (I.pressed('a') || I.taps.some(q => q.x > B.nitro.x - 5 && q.x < B.nitro.x + 62 && q.y > B.nitro.y - 6 && q.y < B.nitro.y + 44))) { p.nos--; p.gas = 80; E.sfx({ wave: 'noise', f: [1200, 5000], t: .7, v: .4 }); fala('Nitro!', 40); }
      if (t >= 0) { const max = acabou ? 0 : (VMAX * (1 - sobe * .35) * (fora ? .45 : 1) + (p.gas ? 62 : 0)); p.v = p.v > max ? Math.max(max, p.v - (fora ? 3.4 : acabou ? 1.8 : 1)) : Math.min(max, p.v + (p.gas ? 4 : ACEL * (1.25 - p.v / VMAX * .7))); if (freio && vivo) p.v = Math.max(16, p.v - 4); }
      const k = p.v / 180; p.lat = (p.lat || 0) + ((p.roda ? Math.sin(p.roda * .4) * .5 : dir) * (.026 + f.ader * .0014) * Math.min(1, k * 1.7) - (p.lat || 0)) * .28; empurra(p); p.x = clamp(p.x + (p.lat - s.curve * k * k * SAIDA) * .66, -1.9, 1.9); p.z = Math.min(p.z + p.v, r.length - 40 * seg); p.giro += s.curve * k * 1.7; p.dir = dir; p.vira = approach(p.vira || 0, p.roda ? Math.sin(p.roda * .3) * .8 : dir * .24 + clamp(s.curve * .01, -.08, .08), .035);
      if (E.frame % 5 === 0 && p.v > 4) E.sfx({ wave: 'saw', f: [48 + p.v * .55 + (p.gas ? 30 : 0)], t: .09, v: .07 }); if (fora && p.v > 40) fx.emit(CX() + (rng.next() - .5) * 60, CHAO() - 5, { n: 2, colors: circ && !L.predios ? [22, 21, 17] : [5, 31, 4], angle: -1.57, spread: 1.5, speed: 2.5, gravity: .1, size: 2 });
      if (vivo && p.v > 80 && Math.abs(s.curve) > 4 && dir && E.frame % 9 === 0) { E.sfx({ wave: 'noise', f: [5200, 4200], t: .08, v: .07 }); for (const [i, d] of [-26, 26].entries()) fx.emit(...(r.em3d(E.screen) && E.screen.mundo.rodas?.[i] || [CX() + d, CHAO() - 3]), { n: 1, colors: [7, 6, 5], speed: .8, size: 3, life: 18 }); }
      for (const o of coisas) {
        if (o.dead || o.z < p.z - 3000) continue; if (o.v && t >= 0) o.z += o.v; const longe = o.z - p.z; if (!vivo || o.usado || longe > (o.v ? COMPRIDO : 650) || longe < -(o.v ? COMPRIDO : p.v * .6 + 70) || Math.abs(o.x - p.x) > (o.tag === 'moeda' ? 620 : 300 + o.size / 2) / r.width) continue;
        if (o.tag === 'moeda') { o.dead = true; gorjeta += 20; E.sfx(FX.coin); } else if (o.tag === 'carro') { if (o.z < p.z) continue; o.usado = true; bate(.35, o.vem ? 'Contramão!' : 'Bateu!'); p.emp = Math.sign(p.x - o.x || 1) * .16; o.v = Math.abs(o.v) + 30; }
        else { o.usado = true; if (o.tag === 'oleo') { p.roda = 40; E.sfx(FX.hurt); fala('Óleo na pista!', 40); } else { bate(o.tag === 'cone' ? .8 : .45, o.tag === 'cone' ? 'Cone!' : 'Cuidado!'); if (o.tag === 'cone') o.dead = true; } }
      }
      if (turma && t >= 0) { const z0 = 22 * seg - 500; if (vivo) turma.passo(t + 1, [p.z - z0, p.x], p.z / chegada); for (const o of rivais) { const q = o.o.trilho.em(t + 1); if (q) { o.z = Math.min(z0 + q[0], r.length - 42 * seg); o.x = clamp(q[1], -1.9, 1.9); } o.size = tamanho(o.z - p.z); o.fim = o.o.fim && !o.o.fim.fora && modo !== 'entrega' ? o.o.fim.v : o.z >= chegada ? t : undefined; } }
      for (const o of rivais) {
        if (t < 0 || turma) continue; const q = r.at(o.z), falta = o.z - p.z, el = clamp(-falta / 26000, -.1, .1); o.v = approach(o.v, o.fim ? 40 : o.max * (1 + el) * (1 - clamp((q.y1 - q.y0) / seg, -.3, .3) * .3), .7 + o.q * .08); o.z = Math.min(o.z + o.v, r.length - 42 * seg); if (rng.chance(.008)) { const x = rng.pick([-.66, 0, .66]); if (!coisas.some(c => !c.dead && c.tag !== 'moeda' && c.z > o.z && c.z - o.z < 7000 && Math.abs(c.x - x) < .3)) o.alvo = x; } o.x = approach(o.x, o.alvo, .012); if (o.z >= chegada && !o.fim) o.fim = tempo + (o.q / 1e3);
        // rival também enxerga obstáculo: quase sempre desvia, mas às vezes não dá tempo
        if (!o.fim) { const ve = x => coisas.find(c => !c.dead && !c.usado && c.tag !== 'moeda' && c.z > o.z + 300 && c.z - o.z < 7000 && Math.abs(c.x - x) < .3), ob = ve(o.alvo); o.viu ??= new Set(); if (ob && !o.viu.has(ob)) { o.viu.add(ob); if (rng.chance(Math.min(.92, .6 + o.q * .03))) { const l = [-.66, 0, .66].filter(x => !ve(x)).sort((a, b) => Math.abs(a - o.x) - Math.abs(b - o.x)); if (l.length) { o.alvo = l[0]; o.corre = 40; } } } } if (o.corre) { o.corre--; o.x = approach(o.x, o.alvo, .02); }
        if (o.roda) { o.roda--; o.x = clamp(o.x + Math.sin(o.roda * .4) * .03, -1, 1); o.v *= .985; }
        for (const c of coisas) { if (c.dead || c.tag === 'moeda' || Math.abs(c.z - o.z) > (c.tag === 'carro' ? COMPRIDO : o.v * .6 + 70) || Math.abs(c.x - o.x) > (300 + c.size / 2) / r.width || (o.bateu ??= new Set()).has(c)) continue; if (c.tag === 'carro' && c.z < o.z) continue; o.bateu.add(c);
          if (c.tag === 'carro') { o.v *= .4; c.v = Math.abs(c.v) + 30; } else if (c.tag === 'oleo') o.roda = 40; else { o.v *= c.tag === 'cone' ? .8 : .45; if (c.tag === 'cone') c.dead = true; } o.alvo = clamp(o.alvo + (rng.chance(.5) ? .66 : -.66), -.66, .66);
          const d = o.z - p.z; if (Math.abs(d) < 7000) { E.sfx({ ...(c.tag === 'oleo' ? FX.hurt : FX.hit), v: .12 }); if (!avisoT && d > 0) fala(c.tag === 'oleo' ? 'Rival rodou no óleo!' : 'Rival bateu!', 40); } }
        for (const c of rivais) if (c !== o && c.z > o.z && c.z - o.z < COMPRIDO + 150 && encosta(o, c) === 2) o.v = Math.min(o.v, c.v * .985);
        // chegando por trás, o rival abre para ultrapassar em vez de empurrar
        for (const c of [p, ...rivais]) if (c !== o && c.z > o.z && c.z - o.z < 3600 && o.v > c.v - 4 && Math.abs(c.x - o.x) < .28 && Math.abs(o.alvo - c.x) < .3) { o.alvo = clamp(c.x + (c.x > .1 || c.x > -.1 && o.q % 2 ? -.42 : .42), -.8, .8); o.corre = 30; }
        const toque = vivo && encosta(p, o); if (toque) { o.alvo = clamp(o.x - (Math.sign(p.x - o.x) || 1) * .2, -.8, .8); if (toque === 2) { p.v = Math.min(p.v, o.v * .97); o.v += 2; } else if (toque === 3) { p.v += 1; o.v = Math.min(o.v, p.v * .97); } if (!(p.rala >= t)) { p.treme = 7; batidas++; E.sfx(FX.hit); } p.rala = t + 50; }
      }
      if (!acabou && p.z >= chegada) { acabou = 1; p.fim = tempo; p.lugar = lugar(); turma?.fecha(tempo, [p.z - 22 * seg + 500, p.x]); E.sfx(FX.power); fala(circ ? (p.lugar === 1 ? 'Vitória!' : p.lugar + 'º lugar') : 'Entregue!', 150); }
      if (acabou && ++acabou > 130) E.go(fim({ lugar: p.lugar, passos: tempo, tempo: tempo / 60, alvo, batidas, gorjeta })); fx.update();
    },
    draw(s) {
      const vz = Math.max(0, p.z - r.back), h = clamp((r.height(vz + 6000) - r.height(vz + 800)) / 260, -20, 20), tr = p.treme && op.tremor !== false ? (E.frame & 2 ? 1 : -1) * Math.min(3, p.treme / 3) : 0, w = s.w, cx = CX(), base = CHAO(), dh = Math.round(s.h * r.horizon) - 145, lw = w - 16;
      const tres = r.em3d(s); r.quadro3d = { base: base - 3, jogador: { carro, giro: p.vira || 0, dy: tr } }; if (tres); else if (s.clear(40), circ && !L.predios) { parallax(s, serra, 104 + dh + h * .4, p.giro * .3); parallax(s, mata, 130 + dh + h * .7, p.giro * .6); } else { s.ball(w * .74 - p.giro * .02, 84 + dh, 15, 15, L.noite ? [5, 6, 7] : [13, 14, 7]); parallax(s, cidade, 112 + dh + h * .5, p.giro * .4); }
      r.draw(s, { x: p.x, z: vz }, [...coisas.filter(o => !o.dead && o.z > (tres ? p.z - 3000 : vz) && o.z < vz + (tres ? 27000 : 21000)), ...rivais.filter(o => o.z > (tres ? p.z - 3000 : turma ? p.z - 260 : vz + 150))]);
      if (L.noite) { if (!tres) farol(s, E.screen.palette, Math.round(s.h * r.horizon), base); for (const o of coisas) if (o.vem && !o.usado && o.z > p.z + 1200 && o.z < p.z + 5200 && Math.abs(o.x - p.x) < .32 && E.frame & 4) s.text('!', cx, base - 96, 13, { align: 'center', scale: 3, outline: 0 }); }
      if (!tres) { s.ellipse(cx, base - 3, 42, 5, f.nos && E.frame & 8 ? 24 : 1); const im = visual.atravessado(carro, p.vira || 0); s.sprite(im, cx - im.w / 2 + (p.dir || 0) * 2, base - im.h + tr); } if (p.gas) for (const [i, d] of [-16, 16].entries()) { const q = get('fogo_azul'), e = tres && E.screen.mundo.escape?.[i] || [cx + d, base - 11 + q.h / 2]; s.sprite(q, e[0] - q.w / 2, e[1] - q.h / 2 + (E.frame & 2), { angle: 1.57, scale: .6 }); }
      fx.draw(s); s.rect(0, 0, w, 34, 1); s.rect(0, 34, w, 1, 3); s.rect(8, 25, lw, 5, 0); s.rect(9, 26, (lw - 2) * clamp(p.z / chegada, 0, 1), 3, 22); for (const o of rivais) s.rect(8 + (lw - 2) * clamp(o.z / chegada, 0, 1), 24, 2, 5, o.labelColor ?? 11); s.rect(8 + (lw - 2) * clamp(p.z / chegada, 0, 1), 23, 3, 9, 13);
      if (circ) { const l = p.lugar || lugar(); s.text(l + 'º', 8, 5, l === 1 ? 13 : 7, { scale: 2 }); s.text(turma ? (tempo / 60).toFixed(1) + 's' : 'de ' + (rivais.length + 1), 38, 11, 5); } else { const q = alvo - tempo / 60; s.text(q >= 0 ? q.toFixed(1) + 's' : 'Atrasado', 8, 5, q < 8 ? 11 : 7, { scale: 2 }); } s.text(Math.round(p.v * 1.05) + ' km/h', w - 8, 5, 7, { align: 'right' }); if (gorjeta) s.text('+' + reais(gorjeta), w - 8, 14, 13, { align: 'right' });
      const B = botoes(), bt = (q, on, c) => { s.rect(q.x, q.y, q.w, q.h, on ? 13 : c); s.frame(q.x, q.y, q.w, q.h, 0); s.frame(q.x + 1, q.y + 1, q.w - 2, q.h - 2, on ? 14 : 4); }, seta = (q, d, on) => { const x = q.x + 31, y = q.y + 33; s.poly([[x + 13 * d, y], [x - 9 * d, y - 16], [x - 9 * d, y + 16]], on ? 0 : 7); };
      if (!larga() || E.input.touched) { bt(B.esq, p.dir < 0, 2); seta(B.esq, -1, p.dir < 0); bt(B.dir, p.dir > 0, 2); seta(B.dir, 1, p.dir > 0); bt(B.freio, toca(B.freio), 9); s.text('Freio', B.freio.x + 28, B.freio.y + 12, 7, { align: 'center' }); if (f.nos) { bt(B.nitro, p.gas, p.nos ? 25 : 3); s.text('Nitro\n' + p.nos, B.nitro.x + 28, B.nitro.y + 10, 7, { align: 'center' }); } } else if (f.nos) s.text('Nitro ' + p.nos, w - 8, s.h - 14, p.nos ? 26 : 31, { align: 'right', outline: 0 });
      ui.s = s; const my = larga() ? 104 : 170; if (t < 0 && circ && t > -200) s.text(Math.min(3, Math.max(1, Math.ceil((-t - 20) / 60))), cx, my, 13, { scale: 6, align: 'center', outline: 0 }); else if (avisoT) ui.text(aviso, cx - 118, my + 6, 236, 13, { align: 'center', scale: aviso.length > 16 ? 1 : 2, outline: 0 });
    },
  };
}
