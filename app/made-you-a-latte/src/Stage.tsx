// Made You a Latte: the whole experience. One cup on a table; a finger pours and pulls;
// Serve it, a few words for the bottom, and the link is the cup. Whoever opens the link
// watches it poured, sips twice, finds the words, and pours one back.
//
// The milk's rules are latte.ts (pure, tested); the picture is view.ts. This file is the
// hand: what a touch, a key or a button does, and what the page says.
import { useCallback, useEffect, useRef, useState } from 'react';
import { coreAction, track } from '../../src/shared/analytics';
import {
  MAX_PULLS,
  MAX_PULL_POINTS,
  TAP,
  aimPour,
  aimPull,
  cleanNote,
  cloneInks,
  countCup,
  decodeCup,
  encodeCup,
  grow,
  handToMoves,
  milkLeft,
  play,
  poursLeft,
  pour,
  pullSeg,
  pullsOf,
  q,
  radiusAt,
  replayer,
  specialOn,
  standIn,
  startPour,
  stepsOf,
  type Ink,
  type Move,
} from './latte';
import { usePortal } from '../../src/shared/portal';
import { createSound, setSoundWanted, soundWanted, type LatteSound } from './sound';
import { createCupView, type CupView } from './view';
import type { Words } from './words/en';

const APP = 'made-you-a-latte';
type Mode = 'make' | 'friend' | 'own';
type Phase = 'demo' | 'pour' | 'served' | 'sent' | 'replay' | 'sip' | 'note';

type Gesture =
  | { kind: 'pour'; x: number; y: number; r: number; held: number; snap: Ink[]; px: [number, number]; raw: [number, number]; key: boolean }
  | { kind: 'pull'; path: [number, number][]; s: number; snap: Ink[]; raw: [number, number] };

interface Engine {
  inks: Ink[];
  moves: Move[];
  snaps: Ink[][];
  gesture: Gesture | null;
  demoT: number;
  demoStep: ((n: number) => number) | null;
  demoDone: number;
  replay: ((n: number) => number) | null;
  replayT: number;
  replayTotal: number;
  replayDone: number;
  sip: number;
  sipping: boolean;
  sipGoal: number;
  heldAfter: number;
  rings: number[];
  letters: number;
  ghostT: number;
  slide: number;
  slideTo: number;
  turn: number;
  cursor: [number, number] | null;
  shift: boolean;
  dirty: boolean;
  /** The cup leans toward the one who sips (0..1), and the light that blooms with the note (0..1). */
  lean: number;
  glow: number;
  /** Steam drifts for a few seconds after a cup is served or poured in front of a friend. */
  steam: number;
  clock: number;
  /** Looking away: nothing runs on. */
  away: boolean;
}

const DEMO = handToMoves(standIn('tulip'));
const DEMO_STEPS = stepsOf(DEMO);
// The demo's clock, in seconds: three pours, a pull, a look, and it sinks away.
const DEMO_AT = [
  { from: 0.5, to: 1.3, steps: 14, at: [0.5, 0.43] as [number, number] },
  { from: 1.6, to: 2.3, steps: 14, at: [0.5, 0.52] as [number, number] },
  { from: 2.6, to: 3.2, steps: 14, at: [0.5, 0.6] as [number, number] },
  { from: 3.7, to: 4.9, steps: DEMO_STEPS - 42, at: null },
];
const DEMO_LOOK = 6.6;
const DEMO_END = 7.4;

const store = {
  get(kind: 'session' | 'local', key: string): string | null {
    try {
      return (kind === 'session' ? sessionStorage : localStorage).getItem(key);
    } catch {
      return null;
    }
  },
  set(kind: 'session' | 'local', key: string, value: string | null): void {
    try {
      const s = kind === 'session' ? sessionStorage : localStorage;
      if (value === null) s.removeItem(key);
      else s.setItem(key, value);
    } catch {
      // Private mode: the cup still works, it just isn't remembered.
    }
  },
};
const sentOnce = new Set<string>();
function once(event: string): void {
  if (sentOnce.has(event)) return;
  sentOnce.add(event);
  track(`${APP}/${event}`);
}

export function Stage({ t }: { t: Words }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef<CupView | null>(null);
  const eng = useRef<Engine>({
    inks: [],
    moves: [],
    snaps: [],
    gesture: null,
    demoT: 0,
    demoStep: null,
    demoDone: 0,
    replay: null,
    replayT: 0,
    replayTotal: 0,
    replayDone: 0,
    sip: 0,
    sipping: false,
    sipGoal: 0,
    heldAfter: 0,
    rings: [],
    letters: 0,
    ghostT: 0,
    slide: 0,
    slideTo: 0,
    turn: 0,
    cursor: null,
    shift: false,
    dirty: true,
    lean: 0,
    glow: 0,
    steam: 0,
    clock: 0,
    away: false,
  });
  const sound = useRef<LatteSound | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  // Inside a portal's frame there is no link to send: the note comes from the list, and the player drinks the cup.
  const portal = usePortal();
  const [mode, setMode] = useState<Mode>('make');
  const [phase, setPhase] = useState<Phase>('demo');
  const phaseRef = useRef<Phase>('demo');
  const modeRef = useRef<Mode>('make');
  const [special, setSpecial] = useState<number | null>(null);
  const specialRef = useRef(0);
  const [made, setMade] = useState({ pours: 0, pulls: 0, left: poursLeft([]) });
  const [note, setNote] = useState(t.readyNotes[0]);
  const noteRef = useRef(note);
  noteRef.current = note;
  const [typing, setTyping] = useState(false);
  const [hint, setHint] = useState(false);
  const [message, setMessage] = useState<'sent' | 'copied' | null>(null);
  const [spilt, setSpilt] = useState(false);
  const [said, setSaid] = useState('');
  const friendNote = useRef('');
  const answering = useRef(false);
  const calm = useRef(false);

  const go = useCallback((p: Phase, m?: Mode) => {
    phaseRef.current = p;
    setPhase(p);
    if (m) {
      modeRef.current = m;
      setMode(m);
    }
    eng.current.dirty = true;
  }, []);

  const sync = useCallback(() => {
    const e = eng.current;
    setMade({ pours: e.moves.filter((m) => m.t === 'p').length, pulls: pullsOf(e.moves), left: poursLeft(e.moves) });
    store.set('session', 'myl.cup', e.moves.length ? encodeCup({ special: specialRef.current, moves: e.moves, note: '' }) : null);
    e.dirty = true;
  }, []);

  // ── the hand ──

  const leaveDemo = useCallback(() => {
    const e = eng.current;
    if (phaseRef.current === 'demo' || phaseRef.current === 'sent') {
      if (phaseRef.current === 'demo') {
        e.inks = [];
        e.moves = [];
        e.snaps = [];
      }
      e.demoStep = null;
      setMessage(null);
      setSpilt(false);
      go('pour');
    }
  }, [go]);

  const beginPour = useCallback(
    (x: number, y: number, px: [number, number], key = false) => {
      const e = eng.current;
      leaveDemo();
      if (milkLeft(e.moves) < TAP * TAP * 0.5) return false;
      const [ax, ay] = aimPour(e.inks, x, y);
      const snap = cloneInks(e.inks);
      startPour(e.inks, ax, ay);
      e.gesture = { kind: 'pour', x: ax, y: ay, r: 0.004, held: 0, snap, px, raw: [x, y], key };
      e.dirty = true;
      sound.current?.pourStart();
      return true;
    },
    [leaveDemo],
  );

  const endGesture = useCallback(
    (cancel = false) => {
      const e = eng.current;
      const g = e.gesture;
      if (!g) return;
      e.gesture = null;
      if (g.kind === 'pour') {
        sound.current?.pourStop(!cancel && g.held < 0.12);
        // The pour as a link will carry it: rounded, then poured again from before it began.
        e.inks = g.snap;
        if (!cancel) {
          const r = q(Math.max(g.r, Math.min(TAP, Math.sqrt(milkLeft(e.moves)))));
          e.snaps.push(cloneInks(e.inks));
          pour(e.inks, g.x, g.y, r);
          e.moves.push({ t: 'p', x: g.x, y: g.y, r });
          once('start');
          setSaid(t.saidPour(poursLeft(e.moves)));
        }
      } else if (g.path.length >= 2 && !cancel) {
        e.snaps.push(g.snap);
        e.moves.push({ t: 'l', path: g.path });
        once('pull');
        setHint(false);
        setSaid(t.saidPull);
      } else {
        e.inks = g.snap;
      }
      sync();
    },
    [sync, t],
  );

  const beginPull = useCallback((x: number, y: number) => {
    const e = eng.current;
    if (!e.inks.length || pullsOf(e.moves) >= MAX_PULLS) return;
    e.gesture = { kind: 'pull', path: [aimPull(e.inks, null, x, y)], s: 0, snap: cloneInks(e.inks), raw: [x, y] };
  }, []);

  const movePull = useCallback((x: number, y: number) => {
    const e = eng.current;
    const g = e.gesture;
    if (!g || g.kind !== 'pull' || g.path.length >= MAX_PULL_POINTS) return;
    const last = g.path[g.path.length - 1];
    const p = aimPull(e.inks, last, x, y, g.raw);
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.012) return;
    g.s = pullSeg(e.inks, last, p, g.s);
    sound.current?.pull(Math.min(1, Math.hypot(p[0] - last[0], p[1] - last[1]) * 12));
    g.path.push(p);
    g.raw = [x, y];
    e.dirty = true;
  }, []);

  const undo = useCallback(() => {
    const e = eng.current;
    if (e.gesture || !e.moves.length) return;
    e.inks = e.snaps.pop() ?? [];
    e.moves.pop();
    sound.current?.undo();
    setSaid(t.saidUndo);
    sync();
  }, [sync, t]);

  const newCup = useCallback(() => {
    const e = eng.current;
    e.inks = [];
    e.moves = [];
    e.snaps = [];
    e.gesture = null;
    e.sip = 0;
    e.sipGoal = 0;
    e.sipping = false;
    e.rings = [];
    e.turn = 0;
    e.glow = 0;
    e.lean = 0;
    e.steam = 0;
    e.letters = 0;
    setHint(false);
    setMessage(null);
    setSpilt(false);
    setNote(t.readyNotes[0]);
    if (modeRef.current !== 'make') {
      // A friend pours one back: the page is theirs now, with today's cup.
      history.replaceState(null, '', location.pathname + location.search);
      specialRef.current = specialOn(Date.now());
      setSpecial(specialRef.current);
      viewRef.current?.setLook(isDark(), specialRef.current);
    }
    go('pour', 'make');
    sync();
  }, [go, sync, t]);

  const serve = useCallback(() => {
    const e = eng.current;
    if (e.gesture) endGesture();
    if (!e.moves.some((m) => m.t === 'p')) return;
    if (countCup(e.inks).send) once('lovely');
    e.turn = 0.0001;
    e.steam = 5;
    sound.current?.clink(0.3);
    setSaid(t.saidServed);
    go('served');
  }, [endGesture, go, t]);

  const linkOf = useCallback(() => {
    const e = eng.current;
    const code = encodeCup({ special: specialRef.current, moves: e.moves, note: noteRef.current });
    store.set('session', 'myl.mine', code);
    return `${location.origin}${location.pathname}#${code}`;
  }, []);

  const handed = useCallback(
    (how: 'sent' | 'copied') => {
      const e = eng.current;
      once('share');
      coreAction(APP);
      if (answering.current) once('back');
      store.set('local', 'myl.made', String((Number(store.get('local', 'myl.made')) || 0) + 1));
      store.set('session', 'myl.cup', null);
      setMessage(how);
      setTyping(false);
      e.away = false;
      // The cup slides off on its saucer, and a fresh one slides in.
      sound.current?.slide();
      e.steam = 0;
      e.slideTo = 1;
      go('sent');
    },
    [go],
  );

  const copyLink = useCallback(
    async (url: string, withWords: boolean) => {
      const text = withWords ? `${t.shareWords} ${url}` : url;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const box = document.createElement('textarea');
        box.value = text;
        box.setAttribute('readonly', '');
        box.style.position = 'fixed';
        box.style.opacity = '0';
        document.body.appendChild(box);
        box.select();
        document.execCommand('copy');
        box.remove();
      }
    },
    [t],
  );

  const send = useCallback(async () => {
    const url = linkOf();
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ text: t.shareWords, url });
        handed('sent');
      } catch (err) {
        // Closed the share sheet: the cup stays on the table. Anything else: copy instead.
        if ((err as Error)?.name !== 'AbortError') {
          await copyLink(url, true);
          handed('copied');
        }
      }
      return;
    }
    await copyLink(url, true);
    handed('copied');
  }, [copyLink, handed, linkOf, t]);

  const copy = useCallback(async () => {
    await copyLink(linkOf(), true);
    handed('copied');
  }, [copyLink, handed, linkOf]);

  // In a portal's frame there is nobody to send a link to: the cup turns round, and whoever
  // poured it (or sits beside them) drinks it down to the words.
  const drink = useCallback(() => {
    const e = eng.current;
    coreAction(APP);
    friendNote.current = noteRef.current;
    store.set('session', 'myl.cup', null);
    e.sip = 0;
    e.sipGoal = 0;
    e.rings = [];
    e.ghostT = 0;
    e.steam = 5;
    go('sip', 'friend');
  }, [go]);

  const toggleSound = () => {
    setSoundWanted(!soundOn);
    if (soundOn) {
      sound.current?.rest();
      once('sound-off');
    }
    setSoundOn(!soundOn);
  };

  // ── the page comes alive ──

  useEffect(() => {
    const canvas = canvasRef.current!;
    const e = eng.current;
    calm.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    sound.current = createSound();
    setSoundOn(soundWanted());
    let today = specialOn(Date.now());

    // What is in the address: a cup someone sent, the maker's own, or nothing.
    const hash = location.hash.replace(/^#/, '');
    if (hash) {
      const cup = decodeCup(hash);
      if (!cup) {
        setSpilt(true);
        history.replaceState(null, '', location.pathname + location.search);
        go('pour', 'make');
      } else {
        today = cup.special % 7;
        friendNote.current = cup.note;
        e.moves = cup.moves;
        if (store.get('session', 'myl.mine') === hash) {
          e.inks = play(cup.moves);
          go('served', 'own');
        } else {
          once('joined');
          answering.current = true;
          e.replay = replayer(e.inks, cup.moves);
          e.replayTotal = stepsOf(cup.moves);
          e.replayT = -0.5;
          go('replay', 'friend');
          if (calm.current) {
            e.replay(Infinity);
            e.replay = null;
            go('sip');
          }
        }
      }
    } else {
      const kept = store.get('session', 'myl.cup');
      const cup = kept ? decodeCup(kept) : null;
      if (cup) {
        // A reload in the middle of a cup: the cup as it was.
        for (const m of cup.moves) {
          e.snaps.push(cloneInks(e.inks));
          replayer(e.inks, [m])(Infinity);
          e.moves.push(m);
        }
        go('pour', 'make');
        setMade({ pours: e.moves.filter((m) => m.t === 'p').length, pulls: pullsOf(e.moves), left: poursLeft(e.moves) });
      } else if (calm.current) {
        // Reduced motion: no loop, a still tulip under the ghost finger.
        e.inks = play(DEMO);
      }
    }
    specialRef.current = today;
    setSpecial(today);

    const view = createCupView(canvas, { dark: isDark(), special: today });
    viewRef.current = view;
    view.resize();
    const ro = new ResizeObserver(() => {
      view.resize();
      e.dirty = true;
    });
    ro.observe(canvas);
    const scheme = matchMedia('(prefers-color-scheme: dark)');
    const onScheme = () => {
      view.setLook(isDark(), specialRef.current);
      e.dirty = true;
    };
    scheme.addEventListener('change', onScheme);
    document.fonts?.load("700 20px 'Caveat'").then(() => (e.dirty = true), () => undefined);

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      // (Never negative, never a leap: a frame after a long look away counts as one frame.)
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      const ph = phaseRef.current;
      let ghost: [number, number] | null = null;
      let down = 0;
      let fade = 0;
      // Looking away: the demo, the steam and the cup wait where they were.
      if (e.away) return;
      e.clock += dt;
      const leanTo = ph === 'sip' && e.sipping && !calm.current ? 1 : 0;
      if (e.lean !== leanTo) {
        e.lean += Math.sign(leanTo - e.lean) * Math.min(Math.abs(leanTo - e.lean), dt / 0.22);
        e.dirty = true;
      }
      if (ph === 'note' && e.glow < 1) {
        e.glow = Math.min(1, e.glow + dt / (calm.current ? 0.3 : 1.2));
        e.dirty = true;
      }
      if (e.steam > 0) {
        e.steam = Math.max(0, e.steam - dt);
        e.dirty = true;
      }

      if (ph === 'demo' && !calm.current) {
        // A ghost finger pours three times and pulls through: a tulip, which sinks away.
        e.demoT += dt;
        if (!e.demoStep || e.demoT >= DEMO_END) {
          e.inks = [];
          e.demoStep = replayer(e.inks, DEMO);
          e.demoDone = 0;
          e.demoT = e.demoT >= DEMO_END ? 0 : e.demoT;
        }
        let want = 0;
        for (const part of DEMO_AT) {
          const u = Math.min(1, Math.max(0, (e.demoT - part.from) / (part.to - part.from)));
          const eased = part.at ? 1 - (1 - u) ** 2 : u;
          want += Math.round(part.steps * eased);
          if (e.demoT >= part.from - 0.3 && e.demoT <= part.to + 0.12) {
            if (part.at) {
              ghost = part.at;
              down = u > 0 && u < 1 ? 1 : 0;
            } else {
              ghost = [0.5, 0.86 - 0.72 * Math.min(1, Math.max(0, u))];
              down = u > 0 && u < 1 ? 1 : 0;
            }
          }
        }
        if (want > e.demoDone) {
          e.demoStep(want - e.demoDone);
          e.demoDone = want;
        }
        if (e.demoT > DEMO_LOOK) fade = Math.min(1, (e.demoT - DEMO_LOOK) / (DEMO_END - DEMO_LOOK - 0.1));
        e.dirty = true;
      } else if (ph === 'demo') {
        ghost = [0.5, 0.2];
      }

      const g = e.gesture;
      if (g && g.kind === 'pour') {
        g.held += dt;
        const r = radiusAt(g.held, milkLeft(e.moves));
        if (r > g.r) {
          grow(e.inks, g.x, g.y, g.r, r);
          g.r = r;
          e.dirty = true;
        }
      }

      if (ph === 'replay' && e.replay) {
        // The cup is poured in front of the friend, in three seconds at most.
        e.replayT += dt;
        const length = Math.min(3, 0.9 + e.replayTotal * 0.02);
        const want = Math.round(e.replayTotal * Math.min(1, Math.max(0, e.replayT / length)));
        if (want > e.replayDone) {
          e.replay(want - e.replayDone);
          e.replayDone = want;
          e.dirty = true;
        }
        if (e.replayT >= length + 0.25) {
          e.replay(Infinity);
          e.replay = null;
          e.steam = 6;
          go('sip');
        }
      }

      if (ph === 'sip') {
        e.ghostT += dt;
        if (e.sipping && e.sip < e.sipGoal) {
          e.sip = Math.min(e.sipGoal, e.sip + (dt / 1.1) * 0.5);
          e.dirty = true;
          if (e.sip >= e.sipGoal) {
            e.rings.push(e.sipGoal - 0.5);
            e.heldAfter = 0;
            sound.current?.sipStop(true);
            if (e.sipGoal >= 1) {
              e.sipping = false;
              e.steam = 0;
              sound.current?.reveal();
              e.letters = calm.current ? Infinity : 0;
              once('note');
              coreAction(APP);
              setSaid(t.saidNote(friendNote.current || t.noNote));
              go('note');
            } else setSaid(t.saidSip(1));
          }
        } else if (e.sipping && e.sip < 1) {
          // Still holding after the first sip: the second begins by itself after a breath.
          e.heldAfter += dt;
          if (e.heldAfter > 0.5) {
            e.sipGoal = 1;
            sound.current?.sipStart();
          }
        } else if (!e.sipping) {
          // The ghost finger shows one hold.
          const u = (e.ghostT % 2.4) / 2.4;
          ghost = e.sip > 0 ? [0.6, 0.64] : [0.5, 0.56];
          down = u > 0.25 && u < 0.75 ? 1 : 0;
          e.dirty = true;
        }
      }
      if (ph === 'note' && e.letters < 200) {
        e.letters += dt / 0.04;
        e.dirty = true;
      }

      if (e.turn > 0 && e.turn < 1) {
        e.turn = Math.min(1, e.turn + dt / 0.5);
        e.dirty = true;
      }
      if (e.slide !== e.slideTo) {
        // Off to the right with the cup that was sent; a fresh one comes in from the left.
        const speed = calm.current ? 99 : 1 / 0.45;
        e.slide = Math.min(e.slideTo, e.slide + dt * speed);
        if (e.slide >= 1 && e.slideTo === 1) {
          e.inks = [];
          e.moves = [];
          e.snaps = [];
          e.turn = 0;
          e.slide = -1;
          e.slideTo = 0;
          setMade({ pours: 0, pulls: 0, left: poursLeft([]) });
        }
        e.dirty = true;
      }

      if (!e.dirty) return;
      e.dirty = false;
      const friendly = modeRef.current === 'friend';
      view.draw({
        inks: e.inks,
        sip: e.sip,
        rings: e.rings,
        note: friendly && e.sip > 0.85 ? friendNote.current : undefined,
        letters: e.letters,
        ghost,
        ghostDown: down,
        cursor: e.cursor,
        slide: e.slide,
        turn: e.turn,
        fade,
        lean: e.lean,
        glow: e.glow,
        steam: calm.current ? 0 : ph === 'demo' ? 0.7 : Math.min(1, e.steam),
        time: e.clock,
      });
    };
    raf = requestAnimationFrame(frame);

    // Looking away: whatever the hand was doing ends there, and nothing runs on.
    const onHide = (ev: Event) => {
      if (document.hidden || ev.type === 'blur') {
        endGesture();
        e.sipping = false;
        e.away = true;
        sound.current?.rest();
        canvas.dataset.away = '1';
      } else onBack();
    };
    const onBack = () => {
      e.away = false;
      e.dirty = true;
      delete canvas.dataset.away;
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('blur', onHide);
    window.addEventListener('focus', onBack);
    window.addEventListener('pointerdown', onBack, true);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      sound.current?.rest();
      scheme.removeEventListener('change', onScheme);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('blur', onHide);
      window.removeEventListener('focus', onBack);
      window.removeEventListener('pointerdown', onBack, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Four seconds after a first pour with no pull: say what the second gesture is.
  useEffect(() => {
    if (phase !== 'pour' || made.pours < 1 || made.pulls > 0) return;
    const id = setTimeout(() => setHint(true), 4000);
    return () => clearTimeout(id);
  }, [phase, made.pours, made.pulls]);

  // ── touches and keys ──

  const onDown = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const e = eng.current;
    const view = viewRef.current;
    if (!view || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    const canvas = ev.currentTarget;
    canvas.focus({ preventScroll: true });
    canvas.dataset.hand = '1';
    e.cursor = null;
    const ph = phaseRef.current;
    if (ph === 'replay') {
      // A touch while it is being poured finishes the pour at once.
      e.replay?.(Infinity);
      e.replay = null;
      go('sip');
      return;
    }
    if (ph === 'sip') {
      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch {
        // An old browser: the sip still works while the finger stays on the cup.
      }
      e.sipping = true;
      if (e.sip >= e.sipGoal) e.sipGoal = Math.min(1, e.sipGoal + 0.5);
      sound.current?.sipStart();
      return;
    }
    if (modeRef.current !== 'make' || ph === 'served' || ph === 'note') return;
    if (e.slide !== e.slideTo) return;
    const p = view.toCup(ev.clientX, ev.clientY);
    if (!p.on) return;
    try {
      canvas.setPointerCapture(ev.pointerId);
    } catch {
      // As above.
    }
    if (!beginPour(p.x, p.y, [ev.clientX, ev.clientY])) {
      // No milk left: the finger can still pull.
      beginPull(p.x, p.y);
    }
  };

  const onMove = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const e = eng.current;
    const view = viewRef.current;
    const g = e.gesture;
    if (!view || !g) return;
    const p = view.toCup(ev.clientX, ev.clientY);
    if (g.kind === 'pour') {
      if (g.key || Math.hypot(ev.clientX - g.px[0], ev.clientY - g.px[1]) < 12) return;
      // The finger moved: this is a pull. A pour that had barely begun is taken back;
      // one that was held stays, and the pull goes on from it in the same motion.
      const raw = g.raw;
      // (On black coffee even a barely begun pour stays: a drag is never nothing.)
      endGesture(g.held < 0.25 && g.snap.length > 0);
      beginPull(raw[0], raw[1]);
    }
    const events = ev.nativeEvent.getCoalescedEvents?.() ?? [];
    if (events.length > 1) {
      for (const c of events) {
        const at = view.toCup(c.clientX, c.clientY);
        movePull(at.x, at.y);
      }
    } else movePull(p.x, p.y);
  };

  const onUp = () => {
    const e = eng.current;
    if (e.sipping) sound.current?.sipStop();
    e.sipping = false;
    endGesture();
  };

  const onKeyDown = (ev: React.KeyboardEvent<HTMLCanvasElement>) => {
    const e = eng.current;
    const ph = phaseRef.current;
    delete ev.currentTarget.dataset.hand;
    if (ph === 'replay' && (ev.key === ' ' || ev.key === 'Enter')) {
      ev.preventDefault();
      e.replay?.(Infinity);
      e.replay = null;
      go('sip');
      return;
    }
    if (ph === 'sip') {
      if (ev.key === ' ') {
        ev.preventDefault();
        if (!e.sipping) {
          e.sipping = true;
          if (e.sip >= e.sipGoal) e.sipGoal = Math.min(1, e.sipGoal + 0.5);
          sound.current?.sipStart();
        }
      }
      return;
    }
    if (modeRef.current !== 'make' || ph === 'served' || ph === 'note') return;
    const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (arrows[ev.key]) {
      ev.preventDefault();
      const c = e.cursor ?? [0.5, 0.5];
      const step = 0.03;
      const nx = Math.min(0.9, Math.max(0.1, c[0] + arrows[ev.key][0] * step));
      const ny = Math.min(0.9, Math.max(0.1, c[1] + arrows[ev.key][1] * step));
      if (ev.shiftKey && e.inks.length && phaseRef.current === 'pour') {
        // Shift and arrows: the stick goes with the ring.
        if (!e.gesture) beginPull(c[0], c[1]);
        movePull(nx, ny);
      }
      e.cursor = [nx, ny];
      e.dirty = true;
    } else if (ev.key === ' ') {
      ev.preventDefault();
      if (ev.repeat || e.gesture) return;
      const c = e.cursor ?? [0.5, 0.5];
      e.cursor = c;
      beginPour(c[0], c[1], [0, 0], true);
    } else if (ev.key === 'z' || ev.key === 'Z') {
      undo();
    } else if (ev.key === 'Enter' && ph === 'pour') {
      ev.preventDefault();
      serve();
    }
  };

  const onKeyUp = (ev: React.KeyboardEvent<HTMLCanvasElement>) => {
    const e = eng.current;
    if (ev.key === ' ') {
      if (e.sipping) sound.current?.sipStop();
      e.sipping = false;
      if (e.gesture?.kind === 'pour') endGesture();
    }
    if (ev.key === 'Shift' && e.gesture?.kind === 'pull') endGesture();
  };

  // ── what the page says ──

  const cupName = special === null ? null : t.cups[special % t.cups.length];
  const nextName = special === null ? null : t.cups[(special + 1) % t.cups.length];
  const pouring = mode === 'make' && phase === 'pour';
  const empty = made.pours === 0;
  const pill =
    mode === 'friend'
      ? phase === 'note'
        ? t.atBottom
        : portal
          ? t.yours
          : t.forYou
      : mode === 'own'
        ? null
        : spilt
          ? t.spilt
          : pouring && !empty
            ? made.left > 0
              ? t.milkLeft(made.left)
              : t.full
            : null;

  return (
    <div className="myl" data-mode={mode} data-phase={phase} data-typing={typing ? '' : undefined}>
      <div className="myl-stage">
        <canvas
          ref={canvasRef}
          className="myl-canvas"
          tabIndex={0}
          role="application"
          aria-label={`${mode === 'friend' ? t.stageLabelFriend : t.stageLabel} ${mode === 'friend' ? '' : t.keys}`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
          onContextMenu={(ev) => ev.preventDefault()}
        />
        <h1 className={phase === 'demo' ? 'myl-title' : 'sr-only'}>{t.heading}</h1>
        {pill && (
          <p className="myl-pill">
            <span>{pill}</span>
          </p>
        )}
        <button type="button" className="myl-sound" onClick={toggleSound} aria-pressed={soundOn}>
          {soundOn ? t.soundOn : t.soundOff}
        </button>
      </div>

      <div className="myl-panel">
        {mode === 'make' && (phase === 'demo' || (phase === 'pour' && empty)) && (
          <>
            <p className="myl-line">{t.first}</p>
            <p className="myl-small">{cupName && nextName ? t.today(cupName, nextName) : ' '}</p>
          </>
        )}

        {pouring && !empty && (
          <>
            <div className="myl-row">
              <button type="button" className="btn btn-sm sm:btn-md" onClick={undo}>
                {t.undo}
              </button>
              <button type="button" className="btn btn-sm sm:btn-md" onClick={newCup}>
                {t.newCup}
              </button>
              <button type="button" className="btn btn-primary myl-serve" onClick={serve}>
                {t.serve}
              </button>
            </div>
            <p className="myl-small">{hint && made.pulls === 0 ? t.pullHint : cupName && nextName ? t.today(cupName, nextName) : ' '}</p>
          </>
        )}

        {mode === 'make' && phase === 'served' && (
          <form
            className="myl-note"
            onSubmit={(ev) => {
              ev.preventDefault();
              if (portal) drink();
              else void send();
            }}
          >
            <label htmlFor={portal ? undefined : 'myl-note'} className="myl-label">
              {t.noteLabel}
            </label>
            <div className="myl-field" hidden={!!portal}>
              <input
                id="myl-note"
                className="input w-full"
                dir="auto"
                maxLength={40}
                autoComplete="off"
                enterKeyHint="send"
                value={note}
                onChange={(ev) => setNote(cleanNote(ev.target.value))}
                onFocus={() => setTyping(true)}
                onBlur={() => setTyping(false)}
              />
              <span className="myl-count" aria-hidden="true">
                {Array.from(note).length} / 40
              </span>
            </div>
            <div className="myl-chips">
              {t.readyNotes.map((ready) => (
                <button
                  key={ready}
                  type="button"
                  className={`btn btn-xs sm:btn-sm rounded-full ${note === ready ? 'btn-primary btn-soft' : ''}`}
                  aria-pressed={note === ready}
                  onClick={() => setNote(ready)}
                >
                  {ready}
                </button>
              ))}
            </div>
            <button type="submit" className="btn btn-primary btn-block myl-send">
              {portal ? t.drink : t.send}
            </button>
            <div className="myl-row myl-row-quiet">
              {!portal && (
                <button type="button" className="btn btn-ghost btn-sm myl-copy" onClick={() => void copy()}>
                  {t.copy}
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  eng.current.turn = 0;
                  go('pour');
                }}
              >
                {t.keepPouring}
              </button>
            </div>
          </form>
        )}

        {mode === 'make' && phase === 'sent' && (
          <>
            <p className="myl-line" role="status">
              {message === 'copied' ? t.copied : t.sent}
            </p>
            <div className="myl-row">
              <button type="button" className="btn btn-primary myl-on" onClick={newCup}>
                {t.another}
              </button>
            </div>
            <p className="myl-small">{nextName ? t.tomorrow(nextName) : ' '}</p>
          </>
        )}

        {mode === 'friend' && phase !== 'note' && (
          <>
            <p className="myl-line">{t.sipHint}</p>
            <p className="myl-small">{t.sipSmall}</p>
          </>
        )}
        {mode === 'friend' && phase === 'note' && (
          <>
            <div className="myl-row">
              <button type="button" className="btn btn-primary myl-back myl-on" onClick={newCup}>
                {portal ? t.another : t.pourBack}
              </button>
            </div>
            <p className="myl-small">{nextName ? t.tomorrow(nextName) : ' '}</p>
          </>
        )}

        {mode === 'own' && (
          <>
            <p className="myl-line">{message === 'copied' ? t.copied : t.own}</p>
            <div className="myl-row">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  void copyLink(`${location.origin}${location.pathname}${location.hash}`, true);
                  setMessage('copied');
                }}
              >
                {t.copyAgain}
              </button>
              <button type="button" className="btn btn-primary" onClick={newCup}>
                {t.another}
              </button>
            </div>
          </>
        )}
        <p className="portal-only myl-small">{t.madeBy}</p>
        <p className="sr-only" aria-live="polite">
          {said}
        </p>
      </div>
    </div>
  );
}

function isDark(): boolean {
  const forced = document.documentElement.getAttribute('data-theme');
  if (forced) return forced.includes('dark');
  return matchMedia('(prefers-color-scheme: dark)').matches;
}
