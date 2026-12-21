// Tiny WebAudio sound effects, made on the spot. No audio files.
let ctx = null;
let enabled = true;

export function setSound(on) { enabled = on; }
export function soundOn() { return enabled; }

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  if (!enabled) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* sound is a bonus, never a blocker */ }
}

export const sfx = {
  click: () => tone(620, 0, 0.07, "triangle", 0.06),
  pick: () => { tone(740, 0, 0.1, "triangle"); tone(1108, 0.08, 0.16, "triangle"); },
  unlock: () => { tone(392, 0, 0.12, "square", 0.05); tone(587, 0.1, 0.2, "square", 0.05); },
  wrong: () => tone(164, 0, 0.28, "sawtooth", 0.06),
  tick: () => tone(980, 0, 0.05, "square", 0.035),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.14, 0.42, "triangle", 0.13)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.22, 0.5, "triangle", 0.11)),
};
