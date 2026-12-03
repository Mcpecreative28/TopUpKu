// Audio sepenuhnya dibangkitkan di browser (Web Audio): tanpa file, tanpa lisensi. Tidak pernah autoplay sebelum ada klik.
type Bus = { ctx: AudioContext; master: GainNode; music: GainNode; analyser: AnalyserNode; lp: BiquadFilterNode };
const chords = [[130.81, 196, 246.94, 329.63], [110, 164.81, 220, 261.63], [87.31, 130.81, 174.61, 220], [98, 146.83, 196, 246.94]];
let b: Bus | null = null, timer = 0, sfxOn = false, musicOn = false, ci = 0;

function bus(): Bus {
  if (b) return b;
  const ctx = new AudioContext();
  const master = ctx.createGain(); master.gain.value = 0.9;
  const analyser = ctx.createAnalyser(); analyser.fftSize = 128;
  const music = ctx.createGain(); music.gain.value = 0;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
  const len = ctx.sampleRate * 3, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  const conv = ctx.createConvolver(); conv.buffer = ir;
  const wet = ctx.createGain(); wet.gain.value = 0.6;
  lp.connect(music); lp.connect(conv); conv.connect(wet); wet.connect(music);
  music.connect(analyser); analyser.connect(master); master.connect(ctx.destination);
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lg = ctx.createGain(); lg.gain.value = 300; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
  b = { ctx, master, music, analyser, lp };
  return b;
}

function chord() {
  const { ctx, lp } = bus(), t = ctx.currentTime;
  chords[ci++ % chords.length].forEach((f, k) => {
    const o = ctx.createOscillator(); o.type = k % 2 ? "triangle" : "sine"; o.frequency.value = f;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 2.5); g.gain.linearRampToValueAtTime(0, t + 7.5);
    o.connect(g); g.connect(lp); o.start(t); o.stop(t + 8);
  });
}

export function startMusic() {
  const { ctx, music } = bus(); ctx.resume();
  music.gain.cancelScheduledValues(ctx.currentTime); music.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 3);
  if (!timer) { chord(); timer = window.setInterval(chord, 6000); }
  musicOn = true;
}
export function stopMusic() {
  if (!b) return;
  b.music.gain.cancelScheduledValues(b.ctx.currentTime); b.music.gain.linearRampToValueAtTime(0, b.ctx.currentTime + 1);
  clearInterval(timer); timer = 0; musicOn = false;
}
export function setSfx(on: boolean) { sfxOn = on; if (on) bus().ctx.resume(); }
export function duck(on: boolean) { if (!b) return; b.music.gain.linearRampToValueAtTime(on ? 0.08 : musicOn ? 0.3 : 0, b.ctx.currentTime + 0.4); }
export const getAnalyser = () => b?.analyser;

function tone(f: number, t0: number, d: number, type: OscillatorType, v: number, f2?: number) {
  const { ctx, master } = bus();
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + d + 0.05);
}
export function sfx(name: "click" | "select" | "coin" | "open" | "error" | "success") {
  if (!sfxOn) return;
  const t = bus().ctx.currentTime;
  if (name === "click") tone(520, t, 0.06, "triangle", 0.1, 380);
  else if (name === "select") { tone(660, t, 0.08, "sine", 0.12); tone(990, t + 0.06, 0.1, "sine", 0.1); }
  else if (name === "coin") { tone(988, t, 0.08, "square", 0.05); tone(1319, t + 0.07, 0.22, "square", 0.05); }
  else if (name === "open") tone(300, t, 0.25, "sine", 0.1, 700);
  else if (name === "error") tone(200, t, 0.28, "sawtooth", 0.07, 120);
  else [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.09, 0.25, "triangle", 0.12));
}
