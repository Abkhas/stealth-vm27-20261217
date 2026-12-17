// Synthesized sound: snow footsteps, the veer chime, a sneeze
// when cedar smoke lands, and a soft bell at the gate.
let ctx = null;
function ensure() {
  if (!ctx && typeof AudioContext !== 'undefined') ctx = new AudioContext();
  return ctx;
}
function tone(freq, dur, type, gain) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}
export const sfx = {
  step() { tone(90 + Math.random() * 40, 0.07, 'triangle', 0.03); },
  veerWarn() { tone(880, 0.18, 'sine', 0.05); },
  veer() { tone(660, 0.25, 'sine', 0.05); },
  sneeze() { tone(420, 0.1, 'square', 0.04); setTimeout(() => tone(300, 0.14, 'square', 0.04), 90); },
  gate() { tone(1046, 0.4, 'sine', 0.06); },
  caught() { tone(196, 0.5, 'sawtooth', 0.05); },
};
