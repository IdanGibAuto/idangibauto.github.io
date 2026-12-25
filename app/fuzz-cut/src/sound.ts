// Fuzz Cut's sound, made by the browser (Web Audio): no sound files, nothing downloaded.
// A short buzz of the clippers while they cut, a soft thump when a tuft drops, a little tune
// of coins for the tip. Quiet, and off with one switch.

const KEY = 'fc.sound';

export function soundWanted(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSoundWanted(on: boolean): void {
  try {
    if (on) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, 'off');
  } catch {
    // No storage: the switch still works for this visit.
  }
}

export function createSound() {
  let ctx: AudioContext | null = null;
  let buzzUntil = 0;
  let buzz: { osc: OscillatorNode; gain: GainNode } | null = null;
  let lastThump = 0;

  function audio(): AudioContext | null {
    if (!soundWanted()) return null;
    try {
      if (!ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return null;
        ctx = new Ctor();
      }
      if (ctx.state === 'suspended') void ctx.resume();
      return ctx;
    } catch {
      return null;
    }
  }

  function note(freq: number, at: number, length: number, level: number, type: OscillatorType = 'triangle') {
    const a = ctx;
    if (!a) return;
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(level, at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(a.destination);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  return {
    /** The player looked away: silence at once, until something sounds again. */
    rest() {
      if (ctx?.state === 'running') void ctx.suspend();
    },
    /** The clippers are cutting: keep the buzz going for a moment more. */
    snip() {
      const a = audio();
      if (!a) return;
      const now = a.currentTime;
      buzzUntil = now + 0.09;
      if (!buzz) {
        const osc = a.createOscillator();
        const gain = a.createGain();
        const filter = a.createBiquadFilter();
        osc.type = 'sawtooth';
        osc.frequency.value = 118;
        filter.type = 'lowpass';
        filter.frequency.value = 900;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
        osc.connect(filter).connect(gain).connect(a.destination);
        osc.start(now);
        buzz = { osc, gain };
        const watch = () => {
          if (!buzz || !ctx) return;
          if (ctx.currentTime < buzzUntil) {
            setTimeout(watch, 40);
            return;
          }
          const t = ctx.currentTime;
          buzz.gain.gain.cancelScheduledValues(t);
          buzz.gain.gain.setValueAtTime(buzz.gain.gain.value, t);
          buzz.gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
          buzz.osc.stop(t + 0.07);
          buzz = null;
        };
        setTimeout(watch, 60);
      }
    },
    /** A tuft dropped: bigger tufts, lower thumps. */
    thump(cells: number) {
      const a = audio();
      if (!a || a.currentTime - lastThump < 0.08) return;
      lastThump = a.currentTime;
      const f = Math.max(70, 260 - Math.sqrt(cells) * 6);
      note(f, a.currentTime, 0.18, 0.12, 'sine');
    },
    /** The customer pays: one rising note a coin, none for no tip. */
    coins(n: number) {
      const a = audio();
      if (!a) return;
      const steps = [0, 4, 7, 12, 16];
      for (let i = 0; i < n; i++) note(880 * Math.pow(2, steps[i] / 12), a.currentTime + 0.25 + i * 0.11, 0.25, 0.06, 'triangle');
      if (n === 0) note(220, a.currentTime + 0.2, 0.3, 0.05, 'sine');
    },
  };
}
