// One More Dog's stage: the meadow, the count and the clock, and what happens between rounds.
// The game itself is view.ts (the canvas) on game.ts (the rules) on flock.ts (the sheep).
//
// What travels in a link, after the #:
//   <seed>.<run>.<run>…   a pack: the field and every dog's run so far. Whoever opens it adds a dog.
//   <seed>!<dogs>         a dare: the same field, empty, and how many dogs the sender needed.
// Nothing is stored on a server; the pack lives in the link.
import { useEffect, useRef, useState } from 'react';
import { CopyIcon, PlusIcon, ShareIcon, ShuffleIcon } from '../../src/ui';
import { coreAction, track } from '../../src/shared/analytics';
import { copyText, toast } from '../../src/shared/dom';
import { usePortal } from '../../src/shared/portal';
import { MAX_DOGS, ROUND_SECONDS, ROUND_TICKS, SHEEP, decodePack, encodePack, firstField, goalFor, kindField, newPack, replayScore, type Pack, type Score } from './game';
import { TICKS_PER_SECOND } from './flock';
import { createSound, setSoundWanted, soundWanted } from './sound';
import { COATS, createGameView, type GameView } from './view';

const APP = 'one-more-dog';
const PAGE = 'https://idangibauto.github.io/one-more-dog/';
const MINE = 'omd.mine';
/** Under this many home, the result says how herding works: chasing scatters a flock. */
const TIP_BELOW = 25;
const TIP = 'Chasing scatters them. Circle wide to get below the flock, then walk it up.';

/** A dare in a link: this field, and the number of dogs to beat. */
export function decodeDare(hash: string): { seed: number; dogs: number } | null {
  const m = /^#?([0-9a-z]{1,7})!([1-9])$/.exec(hash);
  if (!m) return null;
  const seed = parseInt(m[1], 36);
  if (seed > 0xffffffff) return null;
  return { seed, dogs: Number(m[2]) };
}

export function dareLink(seed: number, dogs: number): string {
  return `${PAGE}#${(seed >>> 0).toString(36)}!${dogs}`;
}

export function packLink(pack: Pack): string {
  return `${PAGE}#${encodePack(pack)}`;
}

/** The words that go with a link. */
export function shareWords(score: Score): string {
  if (score.home === score.sheep) {
    return score.dogs === 1
      ? `I got all ${score.sheep} sheep home with one dog. Your turn.`
      : `I got all ${score.sheep} sheep home with ${score.dogs} dogs. Can you do it with fewer?`;
  }
  const dogs = score.dogs === 1 ? 'One dog' : `${score.dogs} dogs`;
  return `${dogs}, ${score.home} of ${score.sheep} sheep home. This flock needs one more dog: yours.`;
}

function dogsText(n: number): string {
  return n === 1 ? '1 dog' : `${n} dogs`;
}

type Phase = 'ready' | 'running' | 'over';

interface Arrival {
  kind: 'pack' | 'dare';
  dogs: number;
  home?: number;
}

export function Stage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<GameView | null>(null);
  const soundRef = useRef<ReturnType<typeof createSound> | null>(null);
  const packRef = useRef<Pack>(newPack(1));
  const sent = useRef<Record<string, boolean>>({});
  const roundsRef = useRef(0);

  const [phase, setPhase] = useState<Phase>('ready');
  const [dogs, setDogs] = useState(1);
  const [home, setHome] = useState(0);
  const [left, setLeft] = useState(ROUND_SECONDS);
  const [result, setResult] = useState<{ score: Score; next: Pack } | null>(null);
  const [arrival, setArrival] = useState<Arrival | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [canShare, setCanShare] = useState(false);
  const [noCanvas, setNoCanvas] = useState(false);

  // Inside a game portal's frame (?portal=…): no links to the web version, so no share or copy.
  const portal = usePortal();

  const once = (name: string) => {
    if (sent.current[name]) return;
    sent.current[name] = true;
    track(`${APP}/${name}`);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSoundOn(soundWanted());
    setCanShare(typeof navigator.share === 'function');
    const sound = createSound();
    soundRef.current = sound;

    // The field: from the link, or a new one.
    const hash = location.hash;
    const dare = decodeDare(hash);
    const linked = dare ? null : decodePack(hash);
    let pack: Pack;
    if (dare) {
      pack = newPack(dare.seed);
      setArrival({ kind: 'dare', dogs: dare.dogs });
      once('joined');
    } else if (linked) {
      pack = linked;
      let mine = false;
      try {
        mine = sessionStorage.getItem(MINE) === encodePack(linked);
      } catch {
        // No session storage: treat the pack as someone else's.
      }
      if (linked.paths.length > 0 && !mine) {
        setArrival({ kind: 'pack', dogs: linked.paths.length });
        once('joined');
        // What the pack does by itself, worked out here, a moment after the first picture.
        setTimeout(() => {
          const alone = replayScore(linked);
          setArrival((a) => (a && a.kind === 'pack' ? { ...a, home: alone.home } : a));
        }, 60);
      }
    } else {
      // A new flock starts on a field that is kind to someone who has never herded.
      pack = newPack(firstField(Math.random()));
    }
    packRef.current = pack;
    setDogs(pack.paths.length + 1);

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const view = createGameView(canvas, {
      pack,
      calm,
      onStart() {
        setPhase('running');
        // Moved on the field at least once this visit: who never starts, against who finishes.
        once('start');
        sound.wake();
        sound.go();
      },
      onProgress(score, seconds) {
        setHome(score.home);
        setLeft(seconds);
      },
      onHome(count) {
        sound.home(count);
      },
      onOver(score, next) {
        roundsRef.current += 1;
        setHome(score.home);
        setLeft(0);
        setResult({ score, next });
        setPhase('over');
        sound.over(score.home === score.sheep);
        // The core action: a round played to its end.
        coreAction(APP);
        if (roundsRef.current === 2) once('second-run');
        if (score.home === score.sheep) once('all-home');
        if (score.home >= goalFor(score.dogs)) once('goal');
        if (sent.current.joined) once('added');
        // The address keeps the pack, so a reload or a copied address carries on from here.
        try {
          const text = encodePack(next);
          sessionStorage.setItem(MINE, text);
          history.replaceState(null, '', `${location.pathname}${location.search}#${text}`);
        } catch {
          // The game goes on without it.
        }
      },
    });
    if (!view) {
      setNoCanvas(true);
      return;
    }
    viewRef.current = view;
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) canvas.focus({ preventScroll: true });
    return () => {
      view.destroy();
      sound.close();
      viewRef.current = null;
    };
    // Mounted once: the view lives as long as the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const begin = (pack: Pack) => {
    fieldRef.current?.scrollIntoView({ block: 'nearest' });
    packRef.current = pack;
    viewRef.current?.start(pack);
    setDogs(Math.min(MAX_DOGS + 1, pack.paths.length + 1));
    setHome(0);
    setLeft(ROUND_SECONDS);
    setResult(null);
    setPhase('ready');
    setArrival(null);
    canvasRef.current?.focus({ preventScroll: true });
  };

  const newFlock = () => {
    const pack = newPack(kindField(Math.random()));
    try {
      history.replaceState(null, '', `${location.pathname}${location.search}`);
    } catch {
      // Fine without.
    }
    begin(pack);
  };

  const linkOf = (r: { score: Score; next: Pack }) =>
    r.score.home === r.score.sheep ? dareLink(r.next.seed, r.score.dogs) : packLink(r.next);

  const copy = async () => {
    if (!result) return;
    const ok = await copyText(`${shareWords(result.score)} ${linkOf(result)}`);
    toast(ok ? 'Copied. Paste it to a friend.' : 'Could not copy: copy the address of this page instead.');
    if (ok) once('share');
  };

  const share = async () => {
    if (!result) return;
    try {
      await navigator.share({ title: 'One More Dog', text: shareWords(result.score), url: linkOf(result) });
      once('share');
    } catch (e) {
      // Closed the share sheet: nothing to do. Refused (a frame on another site, such as itch.io's
      // player, may not open the share sheet): copy instead, so the button never does nothing.
      if (!(e instanceof DOMException && e.name === 'AbortError')) await copy();
    }
  };

  const toggleSound = () => {
    const on = !soundOn;
    setSoundOn(on);
    setSoundWanted(on);
    if (on) soundRef.current?.wake();
    else once('sound-off');
  };

  const score = result?.score;
  const allHome = !!score && score.home === score.sheep;
  const full = !!result && result.next.paths.length >= MAX_DOGS && packRef.current.paths.length >= MAX_DOGS;
  const spare = score?.allHomeAt != null ? Math.max(0, (ROUND_TICKS - score.allHomeAt) / TICKS_PER_SECOND) : 0;
  const clock = `0:${String(left).padStart(2, '0')}`;
  const goal = goalFor(score?.dogs ?? dogs);
  const met = home >= goal;
  const nextGoal = goalFor((score?.dogs ?? dogs) + 1);

  return (
    <div className="omd-stage" data-phase={phase}>
      <div className="omd-head">
        <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">Herd the sheep home. Every run adds one more dog.</h1>
        <div className="omd-hud mt-3" role="status" aria-live="off">
          <span className="omd-count">
            <strong>{home}</strong> / {SHEEP} home
          </span>
          <span className="omd-clock" aria-label={`${left} seconds left`}>
            {clock}
          </span>
          <span className={`omd-goal${met ? ' is-met' : ''}`} aria-label={met ? `Goal of ${goal} reached` : `Goal: ${goal} home`}>
            {met ? '✓ ' : ''}Goal {goal}
          </span>
          <span className="omd-pips" aria-label={dogsText(dogs)}>
            {Array.from({ length: dogs }, (_, i) => (
              <i key={i} style={{ background: COATS[i % COATS.length].body, borderColor: COATS[i % COATS.length].ribbon }} />
            ))}
            <span className="omd-dogs">{dogsText(dogs)}</span>
          </span>
        </div>
      </div>

      <div className="omd-field" ref={fieldRef}>
        <canvas
          ref={canvasRef}
          className="omd-canvas"
          tabIndex={0}
          role="application"
          aria-label="The meadow. You are the dog: move a finger or the mouse, or use the arrow keys, to drive the sheep into the fold at the top."
        />
        {noCanvas && <p className="omd-note">This browser can’t draw the meadow. Try another browser to play.</p>}
        {phase === 'ready' && !noCanvas && (
          <div className="omd-invite" aria-hidden="true">
            <p className="omd-invite-main">{dogs === 1 ? 'Touch the field. You are the dog.' : `Touch the field. You are dog ${dogs}.`}</p>
            <p className="omd-invite-sub">
              {arrival?.kind === 'dare'
                ? `A friend got this whole flock home with ${dogsText(arrival.dogs)}. Use fewer.`
                : arrival?.kind === 'pack'
                  ? `A pack of ${arrival.dogs} sent for you${arrival.home != null ? `: alone it gets ${arrival.home} of ${SHEEP} home` : ''}. Add your run.`
                  : dogs === 1
                    ? `Get below the sheep, push them up. Goal: ${goal}.`
                    : `Goal: ${goal} home. Your earlier runs replay beside you: work around them.`}
            </p>
          </div>
        )}
        <button type="button" className="omd-sound" onClick={toggleSound} aria-pressed={soundOn}>
          {soundOn ? 'Sound on' : 'Sound off'}
        </button>
      </div>

      <div className="omd-panel">
        {phase !== 'over' || !score ? (
          <div className="omd-how rounded-box border border-base-300 bg-base-100 p-4 sm:p-5">
            <p className="font-semibold">How it goes</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-base-content/75">
              <li>Sheep run from the dog. Get behind them and push them into the fold.</li>
              <li>After 30 seconds your run is kept. Next round it replays beside you: one more dog.</li>
              <li>Each round has a goal: {goalFor(1)} home with one dog, more with each dog, then all {SHEEP}{portal ? '.' : '. Or send the pack on for a friend’s dog.'}</li>
            </ol>
            <p className="mt-3 text-sm text-base-content/70">Finger, mouse or arrow keys.</p>
          </div>
        ) : (
          <div className={`omd-result rounded-box border p-4 sm:p-5 ${allHome ? 'border-success/30 bg-success/10' : 'border-primary/30 bg-primary/5'}`} role="status">
            <p className="omd-score font-display text-2xl font-bold sm:text-3xl">
              {allHome ? 'The whole flock is home!' : met ? `Goal reached: ${score.home} home` : `${score.home} of ${score.sheep} home`}
            </p>
            <p className="mt-1 text-base-content/75">
              {allHome
                ? `${score.dogs === 1 ? 'One dog' : `${score.dogs} dogs`}, ${spare.toFixed(1)} seconds to spare. ${portal ? (score.dogs > 1 ? 'Can you do it with fewer?' : 'Can you do it again?') : score.dogs > 1 ? 'Dare a friend to use fewer.' : 'Dare a friend to match it.'}`
                : full
                  ? `The pack is full at ${MAX_DOGS} dogs. Redo the last run, or start a new flock.`
                  : `${met ? `With ${dogsText(score.dogs)}.` : score.home > 0 ? `${goal - score.home} short of the goal.` : `The goal was ${goal}.`} Next round this run works beside you: goal ${nextGoal}.`}
            </p>
            {!allHome && score.home < TIP_BELOW && <p className="mt-2 text-sm font-medium">{TIP}</p>}
            <div className="omd-ways mt-4 flex flex-wrap gap-2">
              {!allHome && !full && (
                <button type="button" className="omd-again btn btn-primary btn-lg h-auto min-h-12 w-full rounded-full py-2 leading-tight" onClick={() => begin(result.next)}>
                  <PlusIcon className="size-5" /> Add one more dog
                </button>
              )}
              {allHome && portal && (
                <button type="button" className="omd-again btn btn-primary btn-lg h-auto min-h-12 w-full rounded-full py-2 leading-tight" onClick={() => begin(newPack(result.next.seed))}>
                  <ShuffleIcon className="size-5" /> Same flock, fewer dogs
                </button>
              )}
              {allHome && !portal && (
                <button type="button" className="omd-again btn btn-primary btn-lg h-auto min-h-12 w-full rounded-full py-2 leading-tight" onClick={canShare ? share : copy}>
                  <ShareIcon className="size-5" /> Send the dare
                </button>
              )}
              <button type="button" className="btn rounded-full" onClick={() => begin(packRef.current)}>
                Redo this run
              </button>
              {!allHome && canShare && !portal && (
                <button type="button" className="btn rounded-full" onClick={share}>
                  <ShareIcon className="size-4" /> Send the pack
                </button>
              )}
              {!portal && (
                <button type="button" className="btn rounded-full" onClick={copy}>
                  <CopyIcon className="size-4" /> Copy link
                </button>
              )}
              <button type="button" className="btn btn-ghost rounded-full" onClick={newFlock}>
                <ShuffleIcon className="size-4" /> New flock
              </button>
            </div>
            {!allHome && !portal && score.home >= TIP_BELOW && (
              <p className="mt-3 text-sm text-base-content/70">The link carries the pack: whoever opens it adds their dog.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
