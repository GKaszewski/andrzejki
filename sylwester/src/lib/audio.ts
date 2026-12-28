let ctx: AudioContext | null = null;

/** Must be called from a user gesture at least once (iOS). */
export const unlockAudio = () => {
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
};

const tone = (
  freq: number,
  { start = 0, duration = 1, gain = 0.2, type = "sine" as OscillatorType } = {}
) => {
  const ac = unlockAudio();
  if (!ac) return;
  const t = ac.currentTime + start;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + duration + 0.05);
};

/** A church-clock bell built from inharmonic partials. */
export const bell = (base = 220) => {
  const partials: [number, number, number][] = [
    [0.5, 0.25, 4],
    [1, 0.3, 3.2],
    [1.19, 0.12, 2.5],
    [1.5, 0.1, 2],
    [2, 0.12, 1.6],
    [2.74, 0.06, 1.2],
    [3.76, 0.04, 0.8],
  ];
  partials.forEach(([ratio, gain, duration]) => tone(base * ratio, { gain, duration }));
};

export const pop = () => {
  tone(520, { duration: 0.08, gain: 0.25, type: "triangle" });
  tone(880, { start: 0.04, duration: 0.1, gain: 0.15, type: "triangle" });
};

export const chime = () => {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
    tone(f, { start: i * 0.08, duration: 0.6, gain: 0.12 })
  );
};

export const crack = () => {
  const ac = unlockAudio();
  if (!ac) return;
  const len = 0.15 * ac.sampleRate;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const src = ac.createBufferSource();
  const g = ac.createGain();
  g.gain.value = 0.4;
  src.buffer = buffer;
  src.connect(g).connect(ac.destination);
  src.start();
};

export const vibrate = (pattern: number | number[]) => {
  if ("vibrate" in navigator) navigator.vibrate(pattern);
};
