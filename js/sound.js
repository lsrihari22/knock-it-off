const Snd = {
  ctx: null, on: true, next: 0, step: 0,
  start() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = this.ctx = new C(), n = c.sampleRate, b = this.noise = c.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.out = c.createGain(); this.out.gain.value = this.on ? .8 : 0; const l = c.createDynamicsCompressor(); l.threshold.value = -14; this.out.connect(l).connect(c.destination);
    this.tune = c.createGain(); this.tune.gain.value = .55; this.tune.connect(this.out);
  },
  mute(m) { this.on = !m; this.out?.gain.setTargetAtTime(m ? 0 : .8, this.ctx.currentTime, .03); },
  tone(f, at, dur, vel, type = 'sine', to = f, out = this.out) { const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02); },
  hiss(at, dur, f, vel, q = 1, type = 'bandpass') { const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur); s.connect(b).connect(g).connect(this.out); s.start(t, Math.random() * .5); s.stop(t + dur + .02); },
  smash(kind) {
    if (!this.ctx) return;
    const ping = (n, lo, hi, dur, vel) => { for (let i = 0; i < n; i++) this.tone(rnd(hi, lo), i < 3 ? 0 : rnd(.32), rnd(dur, dur * .3), vel * rnd(1, .4)); };
    if (kind === 'glass') { this.hiss(0, .28, 5200, .55, .5, 'highpass'); ping(13, 2300, 7200, .34, .07); }
    if (kind === 'china') { this.hiss(0, .14, 1500, .8, .7); this.tone(210, 0, .1, .4, 'triangle', 90); ping(9, 900, 3400, .17, .11); }
    if (kind === 'crack') { this.hiss(0, .07, 2500, .9, .8); this.tone(160, 0, .12, .5, 'square', 60); ping(4, 1500, 3000, .1, .07); this.tone(880, .16, .5, .06, 'square', 90); }
    if (kind === 'metal') { for (const f of [523, 811, 1290, 1873]) this.tone(f * rnd(1.02, .98), 0, .9, .12, 'triangle'); for (const a of [.17, .29, .37]) this.tone(811, a, .24, .07, 'triangle'); }
    if (kind === 'splat') { this.hiss(0, .2, 420, 1, .8); this.tone(260, 0, .15, .35, 'sine', 70); }
    if (kind === 'flap') for (let i = 0; i < 6; i++) this.hiss(i * .06, .06, 1900 + i * 200, .16, .7);
  },
  tap(v) { if (this.ctx) this.hiss(0, .035, 1300, Math.min(.3, v * .05), 2); },
  meow() { if (!this.ctx) return; const c = this.ctx, t = c.currentTime, k = rnd(1.1, .92), o = c.createOscillator(), f = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g = c.createGain(), v = c.createOscillator(), vg = c.createGain(); o.type = 'sawtooth'; [[0, 430], [.12, 700], [.32, 660], [.62, 370]].forEach(([a, h], i) => i ? o.frequency.linearRampToValueAtTime(h * k, t + a) : o.frequency.setValueAtTime(h * k, t)); f.type = f2.type = 'bandpass'; f.Q.value = 5; f2.Q.value = 7; f.frequency.setValueAtTime(600, t); f.frequency.linearRampToValueAtTime(1250, t + .22); f.frequency.linearRampToValueAtTime(560, t + .62); f2.frequency.value = 2500; v.frequency.value = 17; vg.gain.value = 9; v.connect(vg).connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.7, t + .07); g.gain.setValueAtTime(.65, t + .36); g.gain.linearRampToValueAtTime(0, t + .66); o.connect(f).connect(g); o.connect(f2).connect(g); g.connect(this.out); for (const x of [o, v]) { x.start(t); x.stop(t + .7); } },
  hm() { if (!this.ctx) return; for (const [f, v] of [[165, .16], [330, .05]]) this.tone(f, 0, .3, v, 'triangle', f * 1.45); },
  hey() { if (!this.ctx) return; this.tone(230, 0, .34, .32, 'sawtooth', 150); this.tone(460, 0, .3, .16, 'square', 310); for (let i = 0; i < 3; i++) this.hiss(.3 + i * .19, .15, 4800, .45, .5, 'highpass'); },
  coin(n = 1) { if (!this.ctx) return; for (let i = 0; i < Math.min(5, n) + 1; i++) this.tone(880 * 1.26 ** i, i * .07, .22, .08, 'triangle'); },
  bell() { if (!this.ctx) return; for (let i = 0; i < 4; i++) for (const f of [1046, 1568, 2637]) this.tone(f, i * .16, .5, .07); },
  boom() { if (!this.ctx) return; this.tone(95, 0, .8, .45, 'sine', 32); this.hiss(0, .7, 260, .5, .5, 'lowpass'); },
  tick() { if (this.ctx) this.tone(1900, 0, .04, .1, 'square'); },
  // Sneaking music: plucked notes that stop dead when the human looks round.
  sneak(playing, pace) {
    const c = this.ctx; if (!c || c.state !== 'running') return;
    if (this.next < c.currentTime - .3) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .1) {
      const i = this.step % 32, at = this.next - c.currentTime, low = [45, 0, 52, 0, 45, 0, 51, 52, 43, 0, 50, 0, 43, 0, 49, 50, 41, 0, 48, 0, 41, 0, 47, 48, 40, 0, 47, 0, 44, 0, 47, 52][i], hi = [0, 0, 0, 69, 0, 72, 0, 71, 0, 0, 0, 67, 0, 71, 0, 70, 0, 0, 0, 65, 69, 0, 68, 0, 0, 64, 0, 68, 0, 71, 0, 0][i], hz = m => 440 * 2 ** ((m - 69) / 12);
      if (playing) { if (low) this.tone(hz(low), at, .26, .3, 'triangle', hz(low), this.tune); if (hi) { this.tone(hz(hi), at, .16, .11, 'triangle', hz(hi), this.tune); this.tone(hz(hi) * 2, at, .07, .05, 'sine', hz(hi) * 2, this.tune); } if (i % 4 === 2) this.hiss(at, .03, 6000, .06, 1, 'highpass'); this.step++; }
      this.next += .215 / pace;
    }
  },
};
