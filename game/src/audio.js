// Synthesized sound effects via WebAudio. No audio files, no network.
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  // Must be called from a user gesture at least once.
  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol = 0.15, delay = 0) {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(gain).connect(this.ctx.destination);
    src.start(t0);
  }

  click() { this.tone(660, 0.06, 'triangle', 0.08); }
  jump() { this.tone(280, 0.16, 'sine', 0.12, 620); }
  land() { this.noise(0.06, 0.05); }
  pickup() { this.tone(880, 0.08, 'triangle', 0.1); this.tone(1320, 0.12, 'triangle', 0.09, null, 0.07); }
  feather() { this.tone(1046, 0.1, 'sine', 0.1); this.tone(1568, 0.16, 'sine', 0.09, null, 0.08); }
  feed() { this.tone(523, 0.1, 'square', 0.06); this.tone(784, 0.14, 'square', 0.06, null, 0.09); }
  hit() { this.noise(0.2, 0.2); this.tone(140, 0.25, 'sawtooth', 0.12, 60); }
  gobble() {
    // A turkey gobble: rapid low blips.
    for (let i = 0; i < 5; i++) this.tone(180 - i * 12, 0.07, 'square', 0.07, 120, i * 0.08);
  }
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.11, null, i * 0.12));
  }
  lose() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.28, 'sawtooth', 0.08, null, i * 0.16));
  }
}
