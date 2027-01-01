/** Quebra um texto em linhas de no máximo n letras. */
export function wrap(text, n) {
  return String(text).split('\n').flatMap(p => { const out = []; let l = ''; for (const w of p.split(' ')) { if (l && (l + ' ' + w).length > n) { out.push(l); l = w; } else l = l ? l + ' ' + w : w; } out.push(l); return out; });
}

/**
 * Botões e textos desenhados na tela do jogo. No draw: ui.begin(s) e depois ui.button(…). No update: ui.update().
 * Funciona com toque e mouse (input.attach) e também com direcional + A.
 */
export class UI {
  constructor(E) { this.E = E; this.zones = []; this.old = []; this.focus = null; this.keys = false; this.alvo = null; this.place = z => z; }
  begin(s) { this.s = s; this.zones = []; this.apontado = null; }
  zone(x, y, w, h, fn) { const z = { x, y, w, h, fn }; this.zones.push(z); return z; }
  isFocus(x, y) { return this.keys && this.focus && this.focus.x === x && this.focus.y === y; }
  text(t, x, y, w, c = 7, o = {}) { const l = wrap(t, Math.floor((w + 1) / 6 / (o.scale || 1))), k = (o.lead || 11) * (o.scale || 1); l.forEach((q, i) => this.s.text(q, o.align === 'center' ? x + w / 2 : x, y + i * k, c, o)); return l.length * k; }
  /** cor: [fundo, luz, sombra, texto] */
  button(x, y, w, h, label, fn, { cor = [13, 14, 17, 0], off = false, img, nome = label } = {}) {
    const s = this.s, [a, b, c, t] = off ? [3, 3, 2, 31] : cor; s.rect(x + 1, y, w - 2, h, c); s.rect(x, y + 1, w, h - 3, c); s.rect(x + 1, y, w - 2, h - 3, a); s.rect(x + 1, y, w - 2, 1, b);
    let tx = x + w / 2, tw = w - 6; if (img) { s.sprite(img, x + 4, y + (h - 3 - img.h) / 2); tx = x + 4 + img.w + (w - 4 - img.w) / 2; tw = w - img.w - 10; }
    const l = wrap(label, Math.max(3, Math.floor((tw + 1) / 6))), y0 = y + (h - 3 - l.length * 10 + 3) / 2; l.forEach((q, i) => s.text(q, tx, y0 + i * 10, t, { align: 'center' }));
    if (this.isFocus(x, y)) s.frame(x - 2, y - 2, w + 4, h + 3, 7);
    if (!off && this.alvo && nome.startsWith(this.alvo)) this.aponta(x, y, w, h);
    if (!off && fn) this.zone(x, y, w, h, fn).nome = nome;
  }
  /** Moldura piscando em volta do que o tutorial quer que a pessoa toque. */
  aponta(x, y, w, h) { this.apontado = { x, y, w, h }; const k = this.E.frame >> 3 & 1; this.s.frame(x - 1 - k, y - 1 - k, w + 2 + k * 2, h + 1 + k * 2, 14); this.s.frame(x - 2 - k, y - 2 - k, w + 4 + k * 2, h + 3 + k * 2, 10); }
  update() {
    const I = this.E.input, zs = this.zones, go = z => { this.zones = []; z.fn(); };
    for (const t of I.taps) { this.keys = false; for (let i = zs.length - 1; i >= 0; i--) { const z = zs[i]; if (t.x >= z.x && t.y >= z.y && t.x < z.x + z.w && t.y < z.y + z.h) return go(z); } }
    const dx = I.pressed('right') - I.pressed('left'), dy = I.pressed('down') - I.pressed('up');
    if (dx || dy || (I.pressed('a') && !I.taps.length)) {
      if (!zs.length) return; let f = this.focus && zs.find(z => z.x === this.focus.x && z.y === this.focus.y);
      if (!this.keys || !f) { this.keys = true; if (!f || dx || dy) { this.focus = zs[0]; return; } }
      if (I.pressed('a')) return go(f);
      const pf = this.place(f), cx = pf.x + f.w / 2, cy = pf.y + f.h / 2; let best = null, bd = 1e9;
      for (const z of zs) { const pz = this.place(z), a = pz.x + z.w / 2 - cx, b = pz.y + z.h / 2 - cy, along = a * dx + b * dy, side = Math.abs(a * dy) + Math.abs(b * dx); if (z === f || along < 3) continue; const d = along + side * 2.5; if (d < bd) { bd = d; best = z; } }
      if (best) this.focus = best;
    }
  }
}
