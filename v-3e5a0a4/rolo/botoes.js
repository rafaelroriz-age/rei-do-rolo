// Botões de segurar das corridas: servem para toque, mouse, teclado e controle. Cada modalidade diz onde ficam em pé e deitado.
export class Botoes {
  /** mapa(larga) → { nome: {x, y, w, h, t: texto, cor: [fundo, luz, sombra, letra], tecla: [ações], seta, off, some} } */
  constructor(E, op, mapa) { Object.assign(this, { E, op, mapa, antes: new Set(), agora: new Set(), novos: new Set() }); }
  get larga() { return this.E.w > 300; }
  lista() { const m = this.mapa(this.larga), w = this.E.w; if (this.op.canhoto) for (const k in m) m[k].x = w - m[k].x - m[k].w; if (this.op.canhoto && m.esq && m.dir) [m.esq.x, m.dir.x] = [m.dir.x, m.esq.x]; return m; }
  update() {
    const I = this.E.input, m = this.lista(); this.antes = this.agora; this.agora = new Set(); this.novos = new Set();
    for (const k in m) { const b = m[k]; if (b.off || b.some) continue; const tq = I.taps.some(t => t.x >= b.x - 4 && t.y >= b.y - 5 && t.x < b.x + b.w + 4 && t.y < b.y + b.h + 5); if (tq || I.touching(b.x - 4, b.y - 5, b.w + 8, b.h + 10) || (b.tecla || []).some(a => I.held(a))) this.agora.add(k); if (tq || (b.tecla || []).some(a => I.pressed(a))) this.novos.add(k); }
  }
  seguro(k) { return this.agora.has(k); }
  apertou(k) { return this.novos.has(k); }
  soltou(k) { return this.antes.has(k) && !this.agora.has(k); }
  get x() { return this.seguro('dir') - this.seguro('esq'); }
  draw(s) {
    const m = this.lista(); for (const k in m) {
      const b = m[k], on = this.seguro(k); if (b.some) continue; const [f, l, d, t] = b.off ? [3, 3, 2, 31] : b.cor || [2, 3, 1, 7], y = b.y + (on ? 2 : 0);
      s.rect(b.x, b.y + 1, b.w, b.h, 0); s.rect(b.x + 1, b.y + 3, b.w - 2, b.h - 3, d); s.rect(b.x + 1, y + 1, b.w - 2, b.h - 5, on ? l : f); s.rect(b.x + 1, y + 1, b.w - 2, 1, l);
      const cx = b.x + b.w / 2, cy = y + b.h / 2 - 2; if (b.seta) { const q = b.seta; s.poly([[cx + 12 * q, cy], [cx - 8 * q, cy - 14], [cx - 8 * q, cy + 14]], t); } else { const ls = b.t.split('\n'); ls.forEach((q, i) => s.text(q, cx, cy - ls.length * 5 + i * 11 + 1, t, { align: 'center' })); }
    }
  }
}
export const COR = { verde: [21, 22, 20, 7], azul: [25, 26, 24, 7], vermelho: [10, 11, 9, 7], amarelo: [13, 14, 17, 0], cinza: [3, 4, 2, 7], escuro: [2, 3, 1, 7] };
export const SETAS = (y, h = 66) => ({ esq: { x: 6, y, w: 62, h, seta: -1, tecla: ['left'] }, dir: { x: 74, y, w: 62, h, seta: 1, tecla: ['right'] } });
