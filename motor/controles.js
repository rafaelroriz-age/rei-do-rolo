const KEYS = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
  a: ['KeyZ', 'Space', 'KeyK'], b: ['KeyX', 'KeyJ', 'ShiftLeft'], start: ['Enter', 'KeyP'],
};
const PAD = { a: [0], b: [1, 2], start: [9], up: [12], down: [13], left: [14], right: [15] };

/** Teclado, controle USB/Bluetooth e toque, lidos do mesmo jeito: input.held('left'), input.pressed('a'). */
export class Input {
  constructor(keys = KEYS) {
    this.setKeys(keys);
    this.enabled = true;
    this.keys = new Set(); this.touch = new Set(); this.tapped = new Set(); // tapped: toque rápido entre dois quadros
    this.now = new Set(); this.prev = new Set();
    this.points = new Map(); this.taps = []; this.newTaps = []; // dedos na tela do jogo, em pixels do jogo
    if (typeof window === 'undefined') return;
    const typing = e => !this.enabled || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY)$/.test(e.target.tagName);
    window.addEventListener('keydown', e => {
      if (this.capture) { const f = this.capture; this.capture = null; e.preventDefault(); return f(e.code); }
      const act = this.byKey[e.code]; if (!act || typing(e)) return;
      e.preventDefault(); if (!e.repeat) { this.keys.add(e.code); this.tapped.add(act); }
    });
    window.addEventListener('keyup', e => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.release());
  }
  /** Troca as teclas: {left: ['ArrowLeft'], a: ['KeyZ'], …}. Para perguntar uma tecla: input.capture = codigo => … */
  setKeys(keys = KEYS) { this.map = keys; this.byKey = Object.fromEntries(Object.entries(keys).flatMap(([act, codes]) => codes.map(c => [c, act]))); }
  static get KEYS() { return KEYS; }
  /** Botões virtuais da página: press('a', true) ao tocar, press('a', false) ao soltar. */
  press(act, on) { if (on) { this.touch.add(act); this.tapped.add(act); } else this.touch.delete(act); }
  /** Liga o toque (e o mouse) direto na tela do jogo: input.points tem os dedos apoiados; input.taps, os toques deste passo. */
  attach(canvas) {
    const at = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * canvas.width, y: (e.clientY - r.top) / r.height * canvas.height }; };
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', e => { if (!this.enabled) return; if (e.pointerType === 'touch') this.touched = true; const p = at(e); this.points.set(e.pointerId, p); this.newTaps.push(p); try { canvas.setPointerCapture(e.pointerId); } catch { /* ponteiro já solto */ } });
    canvas.addEventListener('pointermove', e => { if (this.points.has(e.pointerId)) this.points.set(e.pointerId, at(e)); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(ev, e => this.points.delete(e.pointerId));
  }
  touching(x, y, w, h) { for (const p of this.points.values()) if (p.x >= x && p.y >= y && p.x < x + w && p.y < y + h) return true; return false; }
  release() { this.points.clear(); this.newTaps = []; this.keys.clear(); this.touch.clear(); this.tapped.clear(); }
  poll() {
    this.taps = this.newTaps; this.newTaps = [];
    this.prev = this.now; const n = this.now = new Set([...this.touch, ...this.tapped]);
    for (const k of this.keys) n.add(this.byKey[k]);
    this.tapped.clear();
    for (const p of globalThis.navigator?.getGamepads?.() || []) if (p) {
      for (const act in PAD) if (PAD[act].some(i => p.buttons[i]?.pressed)) n.add(act);
      if (p.axes[0] < -.4) n.add('left'); if (p.axes[0] > .4) n.add('right');
      if (p.axes[1] < -.4) n.add('up'); if (p.axes[1] > .4) n.add('down');
    }
  }
  held(a) { return this.now.has(a); }
  pressed(a) { return this.now.has(a) && !this.prev.has(a); }
  released(a) { return !this.now.has(a) && this.prev.has(a); }
  get x() { return this.held('right') - this.held('left'); }
  get y() { return this.held('down') - this.held('up'); }
}
