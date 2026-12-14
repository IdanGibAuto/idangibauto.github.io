// One More Dog's sound: a soft pluck for each sheep that gets home, climbing as the fold fills,
// and a small chord when the round ends. Made by the browser (Web Audio): no sound files,
// nothing downloaded. Quiet, and off with one switch.

const KEY = 'omd.sound';
/** A five-note scale, so any run of plucks sounds like a tune. */
const SCALE = [0, 2, 4, 7, 9];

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

/** The pitch for the n-th sheep home, in Hz: up the scale, an octave every five sheep, three octaves, then round again. */
export function pitchOf(home: number): number {
  const step = Math.max(0, home - 1) % 15;
  const semis = SCALE[step % 5] + 12 * Math.floor(step / 5);
  return 196 * Math.pow(2, semis / 12);
}

export function createSound() {
  let ctx: AudioContext | null = null;
  let lastAt = 0;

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
    gain.gain.exponentialRampToValueAtTime(level, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(a.destination);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  return {
    /** Call from a touch, click or key press, so the browser lets sound start. */
    wake() {
      audio();
    },
    /** A dog sets off: two short low notes. */
    go() {
      const a = audio();
      if (!a) return;
      note(147, a.currentTime, 0.12, 0.07, 'square');
      note(196, a.currentTime + 0.1, 0.16, 0.07, 'square');
    },
    /** One more sheep is home. */
    home(count: number) {
      const a = audio();
      if (!a) return;
      // A crowd arriving at once plays as a quick run, not a chord of every note.
      const at = Math.max(a.currentTime, lastAt + 0.045);
      if (at > a.currentTime + 0.5) return;
      lastAt = at;
      note(pitchOf(count), at, 0.28, 0.09);
    },
    /** The round is over: a chord, fuller when everyone is home. */
    over(allHome: boolean) {
      const a = audio();
      if (!a) return;
      const notes = allHome ? [392, 494, 587, 784, 988] : [294, 392, 494];
      notes.forEach((f, i) => note(f, a.currentTime + i * (allHome ? 0.09 : 0.06), allHome ? 1.4 : 0.7, 0.07));
    },
    close() {
      void ctx?.close();
      ctx = null;
    },
  };
}
