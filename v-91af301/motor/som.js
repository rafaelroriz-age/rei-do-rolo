const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** 'A4' → 440, 'C#5', 'Bb3' … */
export const freq = n => { const [, l, acc, o] = /^([A-G])([#b]?)(\d)$/.exec(n); return 440 * 2 ** ((SEMI[l] + (acc === '#') - (acc === 'b') + o * 12 - 57) / 12); };

/** Transforma 'C4 - E4 .' em notas {at, len, n}, contadas em passos ('-' segura, '.' silencia). */
export function parseTrack(text) {
  const out = []; let last = null; const toks = text.trim().split(/\s+/).filter(t => t !== '|');
  toks.forEach((t, at) => { if (t === '-') { if (last) last.len++; } else if (t === '.') last = null; else out.push(last = { at, len: 1, n: t }); });
  return { notes: out, steps: toks.length };
}
const DRUM = { k: { wave: 'tri', f: [150, 40], t: .12, v: 1 }, s: { wave: 'noise', f: [3200, 1500], t: .11, v: .5 }, h: { wave: 'noise', f: [9000, 9000], t: .035, v: .25 } };

/** Sintetizador de chip: ondas pulse/tri/saw/noise, efeitos curtos e músicas em loop. */
export class Sound {
  constructor() { this.muted = false; this.vol = { music: 1, fx: 1 }; this.song = null; this.waves = {}; }
  /** O navegador só libera som depois de um toque ou tecla. */
  unlock() {
    if (!this.ctx) {
      const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return;
      const c = this.ctx = new C();
      this.master = c.createGain(); this.master.gain.value = this.muted ? 0 : .5; this.master.connect(c.destination);
      this.bus = {}; for (const k of ['music', 'fx']) { this.bus[k] = c.createGain(); this.bus[k].gain.value = this.vol[k]; this.bus[k].connect(this.master); }
      this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = this.noise.getChannelData(0); let r = 1;
      for (let i = 0, v = 0; i < d.length; i++) { if (i % 4 === 0) { r = r >> 1 | ((r ^ r >> 1) & 1) << 14; v = (r & 1) * 2 - 1; } d[i] = v; }
      if (this.song) this.#begin();
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }
  /** Volumes separados, de 0 a 1. */
  volume(music, fx) { this.vol = { music, fx }; if (this.ctx) { this.bus.music.gain.value = music; this.bus.fx.gain.value = fx; } }
  mute(on) { this.muted = on; if (this.ctx) this.master.gain.value = on ? 0 : .5; }
  sleep(on) { if (this.ctx) (on ? this.ctx.suspend() : this.ctx.resume()).catch(() => {}); }

  /** Efeito: {wave, duty, f:[início, fim] ou [notas] com arp, t: segundos, v: volume}. */
  sfx(d) { if (this.ctx?.state === 'running') this.#voice(d, this.ctx.currentTime, this.bus.fx); }

  #voice({ wave = 'pulse', duty = .5, f = [440], t = .15, v = .3, arp = 0, hold = 0 }, at, saida = this.bus.music) {
    const c = this.ctx, g = c.createGain(); let o;
    if (wave === 'noise') { o = c.createBufferSource(); o.buffer = this.noise; o.loop = true; } else {
      o = c.createOscillator();
      if (wave === 'pulse') o.setPeriodicWave(this.#pulse(duty)); else o.type = wave === 'tri' ? 'triangle' : 'sawtooth';
    }
    const p = wave === 'noise' ? o.playbackRate : o.frequency, k = wave === 'noise' ? 1 / 6000 : 1;
    p.setValueAtTime(f[0] * k, at);
    if (arp) f.forEach((x, i) => p.setValueAtTime(x * k, at + i * arp));
    else if (f.length > 1) p.exponentialRampToValueAtTime(f[1] * k, at + t);
    g.gain.setValueAtTime(v * .5, at); g.gain.setValueAtTime(v * .5, at + t * hold); g.gain.linearRampToValueAtTime(0, at + t);
    o.connect(g).connect(saida); o.start(at); o.stop(at + t + .02);
    o.onended = () => g.disconnect();
  }
  #pulse(d) {
    if (this.waves[d]) return this.waves[d];
    const n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (let i = 1; i < n; i++) re[i] = 4 / (i * Math.PI) * Math.sin(i * Math.PI * d);
    return this.waves[d] = this.ctx.createPeriodicWave(re, im);
  }

  /** Música: {bpm, tracks: [{wave, duty, v, notes: 'C4 - E4 .'}]}. Um passo = 1/16. wave 'drum' usa k, s e h. */
  play(song) {
    if (song === this.song) return; this.stop(); if (!song) return;
    this.song = song; this.parsed = song.tracks.map(t => ({ ...t, ...parseTrack(t.notes) }));
    if (this.ctx) this.#begin();
  }
  stop() { clearInterval(this.timer); this.song = null; }
  #begin() {
    clearInterval(this.timer); const len = 60 / this.song.bpm / 4; let step = 0, at = this.ctx.currentTime + .08;
    this.timer = setInterval(() => {
      if (this.ctx.state !== 'running') return;
      while (at < this.ctx.currentTime + .18) {
        for (const tr of this.parsed) for (const n of tr.notes) if (n.at === step % tr.steps) {
          if (tr.wave === 'drum') this.#voice({ ...DRUM[n.n], v: DRUM[n.n].v * (tr.v ?? .3) }, at);
          else this.#voice({ wave: tr.wave, duty: tr.duty, f: [freq(n.n)], t: n.len * len * .95, v: tr.v ?? .2, hold: .35 }, at);
        }
        step++; at += len;
      }
    }, 40);
  }
}
