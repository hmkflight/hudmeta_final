/** Plucked strings, made in the browser. Off until the visitor turns it on; no audio context exists before that. */
let ac: AudioContext | null = null, out: GainNode | null = null;
const notes = new Map<number, AudioBuffer>(), live = new Set<AudioBufferSourceNode>();
/** two octaves and a half of a pentatonic scale from C3, so any order of notes sits well together */
const STEP = [0, 2, 4, 7, 9], hz = (k: number) => 130.81 * 2 ** ((STEP[k % 5] + 12 * Math.floor(k / 5)) / 12);

/** Karplus-Strong: a burst of soft noise goes round a delay line and loses its edge on each pass */
function pluckBuffer(a: AudioContext, f: number) {
  const sr = a.sampleRate, len = Math.floor(sr * 2.6), buf = a.createBuffer(1, len, sr), d = buf.getChannelData(0), period = sr / f - .5, n = Math.floor(period), frac = period - n;
  const line = new Float32Array(n + 1); let seed = 7, last = 0;
  for (let i = 0; i <= n; i++) { seed = (seed * 16807) % 2147483647; const w = seed / 1073741824 - 1; last += .42 * (w - last); line[i] = last; }
  // plucked a fifth of the way along: that harmonic goes missing, as on a real string
  const comb = Math.max(1, Math.floor(n / 5)), dry = line.slice(); for (let i = 0; i <= n; i++) line[i] = dry[i] - .8 * dry[(i + comb) % (n + 1)];
  let mean = 0; for (const x of line) mean += x / (n + 1); for (let i = 0; i <= n; i++) line[i] -= mean;
  const keep = .9965 - .0016 * Math.min(1, f / 800); let p = 0, prev = 0, peak = 1e-4;
  for (let i = 0; i < len; i++) { const q = (p + 1) % (n + 1), x = line[p] * (1 - frac) + line[q] * frac, y = keep * .5 * (x + prev); prev = x; d[i] = line[p]; line[p] = y; p = q; peak = Math.max(peak, Math.abs(d[i])); }
  const fade = Math.floor(sr * .4), up = Math.floor(sr * .003); for (let i = 0; i < len; i++) d[i] *= .8 / peak * Math.min(1, i / up) * Math.min(1, (len - i) / fade);
  return buf;
}
function ring(k: number, when: number, vol: number) {
  if (!ac || !out) return; let b = notes.get(k); if (!b) notes.set(k, b = pluckBuffer(ac, hz(k)));
  const s = ac.createBufferSource(), g = ac.createGain(), pan = ac.createStereoPanner(); s.buffer = b; g.gain.value = vol; pan.pan.value = Math.max(-.6, Math.min(.6, (k - 7) / 14));
  s.connect(g).connect(pan).connect(out); s.start(ac.currentTime + when); live.add(s); s.onended = () => { live.delete(s); s.disconnect(); g.disconnect(); pan.disconnect(); };
  if (live.size > 28) { const old = live.values().next().value; old?.stop(); }
}
export const sound = {
  on: false,
  /** turn it on or off; must run inside a click so the browser allows it */
  toggle(): boolean {
    if (!sound.on && !ac) {
      try { ac = new AudioContext(); } catch { return false; }
      const lp = ac.createBiquadFilter(), comp = ac.createDynamicsCompressor(); lp.type = 'lowpass'; lp.frequency.value = 3600; out = ac.createGain(); out.gain.value = .34; out.connect(lp).connect(comp).connect(ac.destination);
    }
    sound.on = !sound.on; if (sound.on) void ac?.resume(); else sound.stop(); return sound.on;
  },
  /** string i of n, 0 = longest and lowest */
  pluck(i: number, n: number) { if (sound.on) ring(Math.round(i / Math.max(1, n - 1) * 14), 0, .8); },
  strum() { if (sound.on) for (let k = 0; k < 15; k++) ring(k, k * .042, .5); },
  /** silence what is ringing; the switch keeps its state */
  stop() { for (const s of live) { try { s.stop(); } catch { /* not started */ } } live.clear(); if (!sound.on) void ac?.suspend(); },
};
