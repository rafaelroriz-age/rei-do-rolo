import { BAYER, CLEAR } from './superficie.js';

/**
 * Vista em primeira pessoa de um TileMap comum: a mesma fase 2D, vista de dentro.
 * Na legenda, cada bloco sólido leva `tex` (Surface quadrada); `door: true` faz uma porta que corre para o lado.
 */
export class Raycaster {
  constructor({ map, floor, ceil, fog = 9, fov = .66 }) { Object.assign(this, { map, floor, ceil, fog, fov, open: new Map(), depth: null }); }
  key(tx, ty) { return ty * this.map.w + tx; }
  /** Um ponto enxerga o outro? (em pixels do mapa) */
  sees(a, b) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4);
    for (let i = 1; i < n; i++) if (this.map.atPixel(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n).solid) return false;
    return true;
  }
  /** cam = {x, y, angle, bob}; sprites = [{x, y, img, size (altura, 1 = parede), lift, solid, map, ghost}] */
  draw(s, cam, sprites = [], shade = s.palette.shade) {
    const { map, fov, fog } = this, S = map.size, W = s.w, H = s.h, F = W / 2 / fov, hz = Math.round(H / 2 + (cam.bob || 0)), px = s.px;
    const X = cam.x / S, Y = cam.y / S, dX = Math.cos(cam.angle), dY = Math.sin(cam.angle), pX = -dY * fov, pY = dX * fov, z = this.depth ??= new Float32Array(W);
    const luz = d => 5 - d / fog * 5;
    // Chão e teto: cada linha da tela está a uma distância fixa.
    for (let y = 0; y < H; y++) {
      const baixo = y >= hz, tex = baixo ? this.floor : this.ceil; if (!tex) continue;
      const d = F * .5 / (baixo ? y - hz + .5 : hz - y - .5 || .5), l = luz(d), row = y * W;
      if (l < -.5) { px.fill(0, row, row + W); continue; }
      let u = X + d * (dX - pX), v = Y + d * (dY - pY); const su = 2 * d * pX / W, sv = 2 * d * pY / W, T = tex.w;
      for (let x = 0; x < W; x++, u += su, v += sv) {
        const c = tex.px[((v - Math.floor(v)) * T | 0) * T + ((u - Math.floor(u)) * T | 0)], k = l + BAYER[(y & 3) * 4 + (x & 3)] - .5;
        px[row + x] = k >= 4 ? c : shade[k < 0 ? 0 : k | 0][c];
      }
    }
    // Paredes: um raio por coluna.
    for (let x = 0; x < W; x++) {
      const k = 2 * (x + .5) / W - 1, rX = dX + pX * k, rY = dY + pY * k, aX = Math.abs(1 / (rX || 1e-9)), aY = Math.abs(1 / (rY || 1e-9)), stX = rX < 0 ? -1 : 1, stY = rY < 0 ? -1 : 1;
      let mx = Math.floor(X), my = Math.floor(Y), sX = (rX < 0 ? X - mx : mx + 1 - X) * aX, sY = (rY < 0 ? Y - my : my + 1 - Y) * aY, lado = 0, d = 99, tex = null, u = 0;
      for (let n = 0; n < 64; n++) {
        if (sX < sY) { sX += aX; mx += stX; lado = 0; } else { sY += aY; my += stY; lado = 1; }
        const t = map.at(mx, my); if (!t.tex) { if (t.solid) break; continue; }
        d = lado ? sY - aY : sX - aX;
        if (t.door) {
          const m = d + (lado ? aY : aX) / 2, hit = lado ? X + rX * m : Y + rY * m, ab = this.open.get(this.key(mx, my)) || 0;
          if (Math.floor(hit) !== (lado ? mx : my)) continue; const f = hit - Math.floor(hit); if (f < ab) continue;
          d = m; u = f - ab;
        } else { u = lado ? X + rX * d : Y + rY * d; u -= Math.floor(u); if (lado ? rY > 0 : rX < 0) u = 1 - u; }
        tex = typeof t.tex === 'function' ? t.tex(mx, my, map) : t.tex; break;
      }
      z[x] = tex ? d : 99; if (!tex) continue; d = Math.max(d, .05);
      const h = F / d, top = hz - h / 2, y0 = Math.max(0, Math.ceil(top - .5)), y1 = Math.min(H, Math.ceil(top + h - .5)), l = luz(d) - (lado ? .8 : 0), cu = Math.min(tex.w - 1, u * tex.w | 0);
      for (let y = y0; y < y1; y++) {
        const c = tex.px[Math.min(tex.h - 1, Math.max(0, (y + .5 - top) / h * tex.h | 0)) * tex.w + cu], q = l + BAYER[(y & 3) * 4 + (x & 3)] - .5;
        px[y * W + x] = q >= 4 ? c : shade[q < 0 ? 0 : q | 0][c];
      }
    }
    // Sprites, de longe para perto, escondidos pelas paredes.
    const inv = 1 / (pX * dY - dX * pY);
    const vis = sprites.map(o => { const a = o.x / S - X, b = o.y / S - Y; return { o, tx: inv * (dY * a - dX * b), d: inv * (-pY * a + pX * b) }; }).filter(v => v.d > .3 && v.d < fog * 1.2).sort((a, b) => b.d - a.d);
    for (const { o, tx, d } of vis) {
      const img = o.img, h = F / d * (o.size ?? img.h / 32), w = h * img.w / img.h, cx = W / 2 * (1 + tx / d), base = hz + F / d * (.5 - (o.lift || 0)), x0 = cx - w / 2, y0 = base - h, l = o.glow ? 9 : luz(d);
      for (let x = Math.max(0, Math.ceil(x0 - .5)); x < Math.min(W, x0 + w - .5); x++) {
        if (z[x] < d) continue; let u = Math.min(img.w - 1, Math.max(0, (x + .5 - x0) / w * img.w | 0)); if (o.flipX) u = img.w - 1 - u;
        for (let y = Math.max(0, Math.ceil(y0 - .5)); y < Math.min(H, base - .5); y++) {
          let c = img.px[Math.min(img.h - 1, Math.max(0, (y + .5 - y0) / h * img.h | 0)) * img.w + u]; if (c === CLEAR) continue; const b = BAYER[(y & 3) * 4 + (x & 3)]; if (o.ghost && b > o.ghost) continue;
          if (o.solid !== undefined) c = o.solid; else if (o.map) c = o.map[c]; const q = l + b - .5; px[y * W + x] = q >= 4 ? c : shade[q < 0 ? 0 : q | 0][c];
        }
      }
    }
  }
}
