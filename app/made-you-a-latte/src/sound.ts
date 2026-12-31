// Made You a Latte's sound, made by the browser (Web Audio): no sound files, nothing
// downloaded. Milk is hissing air and small bubbles: one loop of noise behind three
// filters (the pour, the stick's wake, the sip), and short damped sines for a glug, a
// plip, a clink of cup on saucer and the three notes when the words come up. All of it is
// our own recipe (a bubble of radius r rings near 3/r Hz and rises as it shrinks). Quiet,
// off with one switch, and silent until the first touch.

const KEY = 'myl.sound';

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

interface Branch {
  filter: BiquadFilterNode;
  gain: GainNode;
}

export function createSound() {
  let ctx: AudioContext | null = null;
  let pourB: Branch | null = null;
  let pullB: Branch | null = null;
  let sipB: Branch | null = null;
  let glugs: ReturnType<typeof setInterval> | null = null;

  function branch(a: AudioContext, src: AudioNode, type: BiquadFilterType, freq: number, q: number): Branch {
    const filter = a.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = a.createGain();
    gain.gain.value = 0;
    src.connect(filter).connect(gain).connect(a.destination);
    return { filter, gain };
  }

  function audio(): AudioContext | null {
    if (!soundWanted()) return null;
    try {
      if (!ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return null;
        ctx = new Ctor();
        // Two seconds of noise, looped: the air in every sound of milk.
        const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        pourB = branch(ctx, src, 'bandpass', 1000, 0.9);
        pullB = branch(ctx, src, 'bandpass', 2600, 1.4);
        sipB = branch(ctx, src, 'bandpass', 400, 2.2);
        src.start();
      }
      if (ctx.state === 'suspended') void ctx.resume();
      return ctx;
    } catch {
      return null;
    }
  }

  /** A damped sine that slides from one pitch to another: a bubble, a tap, a note. */
  function ping(from: number, to: number, length: number, level: number, delay = 0, type: OscillatorType = 'sine') {
    const a = ctx;
    if (!a) return;
    const at = a.currentTime + delay;
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(level, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(a.destination);
    osc.start(at);
    osc.stop(at + length + 0.03);
  }

  function hush(b: Branch | null, over = 0.08) {
    if (!ctx || !b) return;
    b.gain.gain.cancelScheduledValues(ctx.currentTime);
    b.gain.gain.setTargetAtTime(0, ctx.currentTime, over);
  }

  function stopGlugs() {
    if (glugs) clearInterval(glugs);
    glugs = null;
  }

  return {
    /** The player looked away, or switched the sound off: silence at once. */
    rest() {
      stopGlugs();
      hush(pourB, 0.01);
      hush(pullB, 0.01);
      hush(sipB, 0.01);
      if (ctx?.state === 'running') void ctx.suspend();
    },
    /** Milk begins to pour: a hiss, and a soft glug every third of a second. */
    pourStart() {
      const a = audio();
      if (!a || !pourB) return;
      const now = a.currentTime;
      pourB.filter.frequency.setValueAtTime(1300, now);
      pourB.filter.frequency.exponentialRampToValueAtTime(850, now + 1.4);
      pourB.gain.gain.cancelScheduledValues(now);
      pourB.gain.gain.setTargetAtTime(0.085, now, 0.03);
      stopGlugs();
      glugs = setInterval(() => {
        const f = 300 + Math.random() * 200;
        ping(f, f * 1.5, 0.09, 0.05);
      }, 330);
    },
    /** The pour ends. A tap that was hardly a pour is one plip. */
    pourStop(tap = false) {
      stopGlugs();
      hush(pourB);
      if (tap && audio()) ping(520, 900, 0.1, 0.07);
    },
    /** The stick goes through the foam: a thin shh that follows the finger's speed (0..1). */
    pull(speed: number) {
      const a = audio();
      if (!a || !pullB) return;
      const now = a.currentTime;
      pullB.gain.gain.cancelScheduledValues(now);
      pullB.gain.gain.setTargetAtTime(Math.min(0.06, 0.012 + speed * 0.07), now, 0.02);
      pullB.gain.gain.setTargetAtTime(0, now + 0.07, 0.06);
    },
    /** Undo: the plip, backward. */
    undo() {
      if (audio()) ping(900, 480, 0.1, 0.05);
    },
    /** Cup on saucer: one clink. */
    clink(delay = 0) {
      if (!audio()) return;
      ping(2090, 2060, 0.28, 0.035, delay);
      ping(3140, 3100, 0.18, 0.02, delay);
      ping(140, 90, 0.08, 0.05, delay);
    },
    /** The cup slides off on its saucer, and the fresh one lands. */
    slide() {
      const a = audio();
      if (!a || !pullB) return;
      const now = a.currentTime;
      pullB.gain.gain.cancelScheduledValues(now);
      pullB.gain.gain.setTargetAtTime(0.04, now, 0.08);
      pullB.gain.gain.setTargetAtTime(0, now + 0.4, 0.08);
      this.clink(0.95);
    },
    /** A sip: air drawn through a narrowing gap, rising. */
    sipStart() {
      const a = audio();
      if (!a || !sipB) return;
      const now = a.currentTime;
      sipB.filter.frequency.cancelScheduledValues(now);
      sipB.filter.frequency.setValueAtTime(400, now);
      sipB.filter.frequency.exponentialRampToValueAtTime(1600, now + 1.1);
      sipB.gain.gain.cancelScheduledValues(now);
      sipB.gain.gain.setTargetAtTime(0.11, now, 0.05);
    },
    /** The sip ends; a whole one ends in a swallow. */
    sipStop(swallow = false) {
      hush(sipB, 0.04);
      if (swallow && audio()) ping(210, 95, 0.14, 0.09, 0.08);
    },
    /** The words come up: the cup set down, and three soft notes made like the bubbles. */
    reveal() {
      if (!audio()) return;
      ping(150, 80, 0.12, 0.07);
      [523.25, 659.25, 783.99].forEach((f, i) => {
        ping(f * 0.985, f, 0.7, 0.05, 0.25 + i * 0.16, 'triangle');
        ping(f * 2, f * 2, 0.3, 0.012, 0.25 + i * 0.16);
      });
    },
  };
}

export type LatteSound = ReturnType<typeof createSound>;
