// Códigos que abrem na oficina. Cada um é o corpo de uma função async (E, G) → cena, então pode usar await:
// E é o motor ligado, G traz as peças (Surface, TileMap, World, Camera, Particles…).
export const EXEMPLOS = [
  { id: 'folha', nome: 'Folha de sprites', codigo: `// Usa uma folha importada na página, pelo nome.
// No seu projeto, troque pelo arquivo: await E.sheet('heroi.png', { w: 16, h: 16 })
const folha = await E.sheet('exploradora');

const nomes = Object.keys(folha.anims);   // animações que a folha tem
const heroi = folha.play(nomes[0]);
let x = 128, y = 140, vira = false, qual = 0, zoom = folha.h < 48 ? 2 : 1;

return {
  init() { E.screen.gradient(40, [[0, 25], [96, 27], [192, 14]]); },
  update() {
    x = G.clamp(x + E.input.x * 1.5, 10, 246);
    y = G.clamp(y + E.input.y * 1.2, 100, 184);
    if (E.input.x) vira = E.input.x < 0;
    if (E.input.pressed('a')) { qual = (qual + 1) % nomes.length; heroi.play(nomes[qual]); E.sfx({ f: [520, 780], t: 0.1 }); }
    if (E.input.pressed('b')) zoom = zoom % 3 + 1;
    heroi.update();
  },
  draw(s) {
    s.clear(40);
    s.rect(0, 92, 256, 100, 21);
    s.dither(0, 92, 256, 100, 22, 0.3);
    s.ellipse(x, y, folha.w * zoom * 0.35, 3 * zoom, 20);
    const w = folha.w * zoom, h = folha.h * zoom;
    s.stretch(heroi.img, x - w / 2, y - h, w, h, { flipX: vira });
    s.text(heroi.name + ' (' + heroi.def.frames.length + ' quadros)', 128, 8, 7, { align: 'center', outline: 0 });
    s.text('A animação   B zoom', 128, 20, 14, { align: 'center', outline: 0 });
  },
};` },
  { id: 'chao', nome: 'Chão giratório (falso 3D)', codigo: `// Um mapa comum de texto vira chão em perspectiva. Esquerda e direita giram.
const cor = (a, b) => G.Surface.bake(16, 16, s => { s.rect(0, 0, 16, 16, a); s.dither(0, 0, 16, 16, b, 0.25); });
const mapa = new G.TileMap({ rows: [
  'gggggggggggggggggggg',
  'gggttttttttggggggggg',
  'ggttttttttttgggaaagg',
  'ggttggggggttggaaaaag',
  'ggttgaaaagtttggaaagg',
  'ggttgaaaaggttttttggg',
  'ggttggaaggggttttttgg',
  'ggttggggggggggggttgg',
  'gggttttttttttttttggg',
  'ggggttttttttttttgggg',
  'gggggggggggggggggggg'],
  legend: { g: { img: cor(22, 21) }, t: { img: cor(17, 16) }, a: { img: cor(25, 26) } } });
const chao = mapa.bake();
const folha = await E.sheet('exploradora'), heroi = folha.play();
const arvore = G.Surface.bake(40, 48, s => { s.rect(17, 28, 6, 20, 15); s.ball(20, 17, 17, 16, [19, 20, 21, 22]); s.outline(19); });
const arvores = Array.from({ length: 26 }, (_, i) => ({ x: (i * 73) % 320, y: (i * 47) % 176 })).filter(a => mapa.char(a.x >> 4, a.y >> 4) === 'g');
const cam = { x: 160, y: 140, angle: -1.5, height: 30, horizon: 70 };

return {
  init() { E.screen.gradient(40, [[0, 25], [70, 14]]); },
  update() {
    cam.angle += E.input.x * 0.035;
    const v = -E.input.y * 1.3;
    cam.x += Math.cos(cam.angle) * v; cam.y += Math.sin(cam.angle) * v;
    if (v) heroi.update();
  },
  draw(s) {
    s.clear(40);
    s.rect(0, 66, 256, 6, 20);
    s.floor(chao, cam, { outside: 21, fog: [14, 420] });
    arvores.map(a => s.onFloor(cam, a.x, a.y)).filter(Boolean).sort((a, b) => b.depth - a.depth)
      .forEach(p => { const w = 26 * p.scale; if (p.depth > 14) s.stretch(arvore, p.x - w / 2, p.y - w * 1.2, w, w * 1.2); });
    s.stretch(heroi.img, 104, 122, 48, 48 * folha.h / folha.w);
  },
};` },
  { id: 'mangas', nome: 'Chuva de mangas', codigo: `// E é o motor, G traz as peças. Mude os números e rode de novo.
const VELOCIDADE = 2.6, POR_SEGUNDO = 1.4;

const manga = G.Surface.bake(14, 15, s => {
  s.ball(6.5, 8, 5, 5.5, [10, 11, 12, 13]); // da sombra para a luz
  s.line(7, 2, 10, 1, 22);
  s.outline(0);
});
// Sprite em texto: cada caractere é uma cor (0-9, a-v).
const cesta = G.Surface.art(\`
  .gg....................gg.
  ghiihhiihhiihhiihhiihhiihg
  .ghhgghhgghhgghhgghhgghhg.
  .giigiigiigiigiigiigiigig.
  ..ghhgghhgghhgghhgghhggg..
  ..giigiigiigiigiigiigig...
  ...gggggggggggggggggggg...\`);

const mundo = new G.World(), brilho = new G.Particles();
let x = 115, pontos = 0, vidas = 3;

return {
  init() { E.screen.gradient(40, [[0, 25], [120, 27], [192, 14]]); },
  update() {
    x = G.clamp(x + E.input.x * VELOCIDADE, 0, 230);
    if (Math.random() < POR_SEGUNDO / 60) mundo.add({
      tag: 'manga', x: 10 + Math.random() * 220, y: -16, w: 13, h: 14, vy: 0.6 + pontos * 0.02,
      update() {
        this.y += this.vy;
        if (G.overlap(this, { x, y: 164, w: 26, h: 6 })) {
          this.dead = true; pontos++;
          E.sfx({ f: [660, 990], arp: 0.06, t: 0.18 });
          brilho.emit(this.x + 6, 164, { colors: [7, 13, 12], gravity: 0.1 });
        } else if (this.y > 180) {
          this.dead = true; vidas--;
          E.sfx({ wave: 'noise', f: [900, 200], t: 0.2 });
          if (!vidas) { vidas = 3; pontos = 0; }
        }
      },
      draw(s) { s.sprite(manga, this.x, this.y); },
    });
    mundo.update(); brilho.update();
  },
  draw(s) {
    s.clear(40);                      // 40 é a cor do degradê
    s.rect(0, 172, 256, 20, 21);
    s.rect(0, 172, 256, 2, 22);
    mundo.draw(s); brilho.draw(s);
    s.sprite(cesta, x, 164);
    s.text('Mangas ' + pontos, 6, 8, 7, { outline: 0 });
    s.text('Vidas ' + vidas, 250, 8, 7, { align: 'right', outline: 0 });
  },
};` },
  { id: 'fase', nome: 'Fase de plataforma', codigo: `// Desenhe a fase com texto: # chão, = tábua, o moeda, P jogador.
const FASE = [
  '................................',
  '................................',
  '................................',
  '......................o.o.......',
  '.....................=====......',
  '...............oo...............',
  '..............====..............',
  '........oo................o.....',
  '.......====..............###....',
  '..P...............#.....####....',
  '##########...###############..##',
  '##########...###############..##'];

const terra = G.Surface.bake(16, 16, s => { s.rect(0, 0, 16, 16, 16); s.dither(0, 0, 16, 16, 15, 0.3); });
const grama = G.Surface.bake(16, 16, s => { s.sprite(terra, 0, 0); s.rect(0, 0, 16, 3, 22); });
const tabua = G.Surface.bake(16, 16, s => { s.rect(0, 0, 16, 5, 17); s.rect(0, 0, 16, 1, 18); });

const mapa = new G.TileMap({ rows: FASE, legend: {
  // Com terra em cima é terra; sem nada em cima é grama.
  '#': { solid: true, img: (x, y, m) => m.char(x, y - 1) === '#' ? terra : grama },
  '=': { oneway: true, img: tabua },
} });
const inicio = mapa.take('P')[0];
const p = { x: inicio.x, y: inicio.y, w: 10, h: 14, vx: 0, vy: 0 };
let moedas = mapa.take('o').map(o => ({ x: o.x + 4, y: o.y + 4, w: 8, h: 8 }));
const cam = new G.Camera(E.w, E.h, mapa.pixels);

return {
  init() { E.screen.gradient(40, [[0, 24], [192, 26]]); cam.follow(p, { snap: true }); },
  update() {
    p.vx = G.approach(p.vx, E.input.x * 1.7, 0.2);
    if (p.ground && E.input.pressed('a')) { p.vy = -4.8; E.sfx({ f: [260, 560], t: 0.14 }); }
    p.vy += 0.21;                     // gravidade
    mapa.move(p);                     // anda e para nas paredes
    if (p.y > 220) Object.assign(p, { x: inicio.x, y: 0, vy: 0 });
    moedas = moedas.filter(m => {
      if (!G.overlap(p, m)) return true;
      E.sfx({ f: [988, 1319], arp: 0.06, t: 0.2 });
    });
    cam.follow(p);
  },
  draw(s) {
    s.clear(40);
    cam.apply(s);
    mapa.draw(s);
    for (const m of moedas) s.ball(m.x + 4, m.y + 4, 4, 4, [12, 13, 14]);
    s.rect(p.x, p.y, p.w, p.h, 10);
    s.rect(p.x + (p.vx < 0 ? 2 : 6), p.y + 3, 2, 3, 7);
    s.camera();
    s.text(moedas.length ? 'Faltam ' + moedas.length : 'Pegou todas!', 128, 10, 7, { align: 'center', outline: 0 });
  },
};` },
  { id: 'efeitos', nome: 'Efeitos e música', codigo: `// Lago à noite: degradê, reflexo, luz com o direcional e música.
const MUSICA = { bpm: 100, tracks: [
  { wave: 'pulse', duty: 0.25, v: 0.12, notes: 'E4 - G4 - B4 - A4 G4 | A4 - - - . . . . | D4 - F#4 - A4 - G4 F#4 | G4 - - - . . . .' },
  { wave: 'tri', v: 0.4, notes: 'E2 - - . B2 - - . | A2 - - . E2 - - . | D2 - - . A2 - - . | G2 - - . B2 - - .' },
  { wave: 'drum', v: 0.2, notes: 'k . h . s . h h' },
] };
const AGUA = 120;
let x = 128, y = 80;

return {
  init() {
    E.screen.gradient(40, [[0, 28], [AGUA, 30], [192, 2]]);
    E.sound.play(MUSICA);
  },
  update() {
    x = G.clamp(x + E.input.x * 2, 0, 256);
    y = G.clamp(y + E.input.y * 2, 0, 192);
    if (E.input.pressed('a')) E.sfx({ wave: 'saw', f: [880, 110], t: 0.3, v: 0.2 });
  },
  draw(s) {
    s.clear(40);
    s.ball(70, 60, 22, 22, [30, 14, 7]);
    s.poly([[90, AGUA], [160, 50], [230, AGUA]], 28);
    s.poly([[160, 50], [230, AGUA], [170, AGUA]], 8);
    s.text('Goiaba', 160, 88, 13, { scale: 2, align: 'center', outline: 0 });
    s.reflect(AGUA, E.frame, { wave: 4 });
    if (E.input.held('b')) s.light([{ x, y, r: 70 }], 0.1);  // segure B
    s.circle(x, y, 2 + E.frame % 20 / 10, 7);
  },
};` },
];
