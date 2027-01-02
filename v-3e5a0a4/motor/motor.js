import { Screen } from './tela.js';
import { Input } from './controles.js';
import { Sound } from './som.js';
import { Sheet } from './folha.js';

const STEP = 1000 / 60;

/**
 * O motor. Uma cena é um objeto {init(), update(), draw(tela)}; um jogo é uma função (motor) → primeira cena.
 * update roda sempre a 60 passos por segundo, qualquer que seja a tela do aparelho.
 */
export class Engine {
  constructor({ canvas, width = 256, height = 192, colors, onError } = {}) {
    this.screen = new Screen(canvas, width, height, colors); this.input = new Input(); this.sound = new Sound();
    this.w = width; this.h = height; this.onError = onError || (e => { throw e; });
    this.library = {}; this.frame = 0; this.paused = false; this.scene = null; this.next = null; this.stopFrames = 0; this.acc = 0; this.last = 0;
    this.loop = this.loop.bind(this);
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { this.input.release(); this.sound.sleep(document.hidden || this.idle); this.last = 0; });
  }
  /** Carrega um jogo e começa pela cena que ele devolver. */
  load(game) {
    this.sound.stop(); this.next = null; this.screen.fade = 0; this.paused = false; this.stopFrames = 0; this.screen.palette.free();
    const vez = this.vez = (this.vez || 0) + 1;       // se outro jogo entrar no meio do carregamento, este é descartado
    this.guard(() => {
      const r = game(this); if (!r?.then) return this.enter(r);
      this.enter({ draw: s => { s.clear(0); s.text('Carregando', s.w / 2, s.h / 2 - 4, 13, { align: 'center' }); } });
      r.then(c => { if (vez === this.vez) this.guard(() => this.enter(c)); }, e => { if (vez === this.vez) this.guard(() => { throw e; }); });
    });
    return this;
  }
  /**
   * Carrega uma folha de sprites: await E.sheet('heroi.png', { w: 16, h: 16 }).
   * Se o nome estiver em E.library (folhas importadas pela página), usa o que está lá.
   */
  async sheet(src, opts) {
    const lib = typeof src === 'string' && this.library[src]; const s = lib ? Sheet.from(lib.image, { ...lib.opts, ...opts }, this.screen.palette) : await Sheet.load(src, opts, this.screen.palette);
    return s;
  }
  start() { if (!this.running) { this.running = true; requestAnimationFrame(this.loop); } return this; }
  /** Dorme quando o jogo sai da vista: sem quadros, sem som, sem capturar o teclado. */
  sleep(on) { this.idle = on; this.input.enabled = !on; this.input.release(); this.sound.sleep(on); this.last = 0; }
  /** Novo tamanho de tela. A cena recebe resize(w, h) para refazer degradês e posições. */
  resize(w, h) { if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.screen.resize(w, h); this.input.release(); this.scene?.resize?.(w, h); }
  /** Troca de cena com escurecimento. */
  go(scene) { if (!this.next) this.next = { scene, t: 0 }; }
  enter(scene) {
    if (!scene) throw new Error('o jogo precisa devolver uma cena: { update() {…}, draw(s) {…} }'); this.screen.resetFx(); this.scene = scene; this.frame = 0; scene.init?.(); }
  /** Congela a ação por alguns quadros: dá peso às pancadas. */
  hitstop(n = 4) { this.stopFrames = Math.max(this.stopFrames, n); }
  sfx(d) { this.sound.sfx(d); }

  tick() {
    this.input.poll();
    if (this.next) {
      const n = this.next; n.t++; this.screen.fade = Math.min(1, n.t / 14);
      if (n.t >= 14) { this.next = null; this.enter(n.scene); }
      return;
    }
    if (this.screen.fade > 0) this.screen.fade = Math.max(0, this.screen.fade - 1 / 14);
    if (this.scene?.canPause && this.input.pressed('start')) this.paused = !this.paused;
    if (this.paused || this.stopFrames-- > 0) return;
    this.stopFrames = 0; this.frame++; this.scene?.update?.();
  }
  render() {
    const s = this.screen; s.camera(); this.scene?.draw?.(s); s.camera();
    if (this.paused) { s.dither(0, 0, s.w, s.h, 0, .5); s.text('Pausa', s.w / 2, s.h / 2 - 8, 14, { align: 'center', scale: 2, outline: 0 }); }
    s.present();
  }
  guard(fn) { try { fn(); } catch (e) { this.scene = null; this.next = null; this.onError(e); } }
  loop(t) {
    if (!this.running) return; requestAnimationFrame(this.loop); if (this.idle) return;
    if (!this.last) this.last = t;
    this.acc = Math.min(this.acc + t - this.last, STEP * 5); this.last = t;
    if (this.acc < STEP - 1) return;                 // telas de 120 Hz: espera o próximo passo
    this.guard(() => { while (this.acc >= STEP - 1) { this.tick(); this.acc = Math.max(0, this.acc - STEP); } this.render(); });
  }
  /** Recordes e progresso, guardados neste navegador. */
  save(key, v) { try { localStorage.setItem('goiaba:' + key, JSON.stringify(v)); } catch { /* sem armazenamento */ } }
  read(key, d) { try { return JSON.parse(localStorage.getItem('goiaba:' + key)) ?? d; } catch { return d; } }
}
