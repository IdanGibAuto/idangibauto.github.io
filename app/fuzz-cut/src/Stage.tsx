// Fuzz Cut's stage: the chair, the customer's card, the clock, the mirror, and the day's row.
// The rules are chair.ts, the canvas is view.ts, the day and its link play.ts.
//
// What travels in a link, after the #:
//   <seed>              a day of five customers to play
//   <seed>.<scores>     a day someone finished: the same five, and their scores to beat
// Nothing is stored on a server.
import { useCallback, useEffect, useRef, useState } from 'react';
import { CopyIcon, ShareIcon, ShuffleIcon } from '../../src/ui';
import { coreAction, track } from '../../src/shared/analytics';
import { copyText, toast } from '../../src/shared/dom';
import { usePortal } from '../../src/shared/portal';
import { type Customer, decodeDay, encodeDay, mirror, shapeOf, targetOf, tipFor, wordsFor } from './chair';
import { customersOf, dayLink, dayName, freshSeed, shareWords, todaySeed, total, versus } from './play';
import { createSound, setSoundWanted, soundWanted } from './sound';
import { COATS, createChairView, drawCard, type ChairView } from './view';

const APP = 'fuzz-cut';
const MINE = 'fc.mine';

type Phase = 'seat' | 'cut' | 'mirror' | 'done';

interface Cut {
  percent: number;
  tip: number;
  words: string;
  portrait: string;
}

const article = (name: string) => (/^[aeiou]/.test(name) ? `an ${name}` : `a ${name}`);

export function Stage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLCanvasElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const viewRef = useRef<ChairView | null>(null);
  const soundRef = useRef<ReturnType<typeof createSound> | null>(null);
  const startedAt = useRef(0);
  const finished = useRef(false);
  const sent = useRef<Record<string, boolean>>({});

  const [seed, setSeed] = useState<number | null>(null);
  const [day, setDay] = useState<Customer[]>([]);
  const [n, setN] = useState(0);
  const [phase, setPhase] = useState<Phase>('seat');
  const [left, setLeft] = useState(0);
  const [cuts, setCuts] = useState<Cut[]>([]);
  const [rival, setRival] = useState<number[] | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [canShare, setCanShare] = useState(false);
  const [calm, setCalm] = useState(false);
  const portal = usePortal();

  const once = (event: string) => {
    if (sent.current[event]) return;
    sent.current[event] = true;
    track(`${APP}/${event}`);
  };

  // The day: from the link, or today's five.
  useEffect(() => {
    setSoundOn(soundWanted());
    setCanShare(typeof navigator.share === 'function');
    setCalm(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    soundRef.current = createSound();
    const fromLink = decodeDay(location.hash);
    let mine = false;
    try {
      mine = sessionStorage.getItem(MINE) === location.hash;
    } catch {
      // No session storage: treat the link as someone else's.
    }
    const s = fromLink ? fromLink.seed : todaySeed();
    if (fromLink?.percents.length && !mine) {
      setRival(fromLink.percents);
      once('joined');
    }
    setSeed(s);
    setDay(customersOf(s));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const customer = day[n];

  // The customer in the mirror, and the next one, are the point: never leave them above the screen.
  const backToChair = () => {
    const wrap = wrapRef.current;
    if (wrap && wrap.getBoundingClientRect().top < 0) wrap.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  const finish = useCallback(() => {
    const view = viewRef.current;
    if (!view || !customer || finished.current) return;
    finished.current = true;
    view.freeze();
    backToChair();
    const v = mirror(view.grid, targetOf(shapeOf(customer.shape)));
    const tip = tipFor(v.percent);
    const cut: Cut = { percent: v.percent, tip, words: wordsFor(v), portrait: view.portrait(160) };
    view.reveal(customer.shape, v.percent);
    setCuts((c) => [...c, cut]);
    setPhase('mirror');
    soundRef.current?.coins(tip);
    coreAction(APP);
  }, [customer]);

  // A customer in the chair: a fresh coat on the canvas, their card beside it.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !customer) return;
    setPhase('seat');
    setLeft(customer.seconds);
    const view = createChairView(canvas, {
      seed: customer.seed,
      coat: customer.coat,
      calm,
      onCut: (_grid, tufts, cleared) => {
        if (cleared) soundRef.current?.snip();
        if (tufts.length && tufts[0].cells >= 6) soundRef.current?.thump(tufts[0].cells);
        if (!startedAt.current) {
          startedAt.current = 1;
          setPhase('cut');
          once('start');
        }
      },
    });
    viewRef.current = view;
    startedAt.current = 0;
    finished.current = false;
    if (cardRef.current) drawCard(cardRef.current, customer.shape, COATS[customer.coat].shade);
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && n > 0) canvas.focus({ preventScroll: true });
    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [customer, calm, n]);

  // The clock runs from the first cut, on animation frames: it stops while the tab is hidden.
  useEffect(() => {
    if (phase !== 'cut' || !customer) return;
    let raf = 0;
    let start = 0;
    let shown = -1;
    const loop = (t: number) => {
      if (!start) start = t;
      const rest = Math.max(0, customer.seconds - (t - start) / 1000);
      const tenth = Math.ceil(rest * 10);
      if (tenth !== shown) {
        shown = tenth;
        setLeft(rest);
      }
      if (rest <= 0) finish();
      else raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, customer, finish]);

  // The day is done: the link carries it.
  useEffect(() => {
    if (phase !== 'done' || seed === null) return;
    const percents = cuts.map((c) => c.percent);
    const hash = '#' + encodeDay(seed, percents);
    try {
      history.replaceState(null, '', hash);
      sessionStorage.setItem(MINE, hash);
    } catch {
      // A frame may refuse; the buttons still carry the link.
    }
    once('day');
    if (rival && versus(percents, rival).verdict === 'win') once('beat');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // The way on has the focus (Enter goes on), without the page jumping to it.
  useEffect(() => {
    if (phase === 'mirror') nextRef.current?.focus({ preventScroll: true });
  }, [phase]);

  const next = () => {
    backToChair();
    if (n + 1 >= day.length) {
      setPhase('done');
      return;
    }
    setN(n + 1);
  };

  const anotherDay = () => {
    const s = freshSeed();
    setRival(null);
    setCuts([]);
    setSeed(s);
    setDay(customersOf(s));
    setN(0);
    try {
      history.replaceState(null, '', '#' + encodeDay(s));
    } catch {
      // Fine without.
    }
  };

  const percents = cuts.map((c) => c.percent);
  const link = seed === null ? '' : dayLink(seed, percents);
  const words = shareWords(day, percents);

  const share = async () => {
    once('share');
    try {
      await navigator.share({ title: 'Fuzz Cut', text: words, url: link });
    } catch {
      if (await copyText(`${words} ${link}`)) toast('Copied: paste it to a friend');
    }
  };
  const copy = async () => {
    once('share');
    if (await copyText(`${words} ${link}`)) toast('Copied: paste it to a friend');
  };

  const toggleSound = () => {
    setSoundWanted(!soundOn);
    setSoundOn(!soundOn);
    if (soundOn) once('sound-off');
  };

  const last = cuts[n];
  const shape = customer ? shapeOf(customer.shape) : null;
  const seconds = Math.ceil(left);
  const vs = rival && phase === 'done' ? versus(percents, rival) : null;

  return (
    <div className="fc-stage" data-phase={phase}>
      <div className="fc-chair-wrap" ref={wrapRef}>
        <div className="fc-top">
          <span className="fc-day">
            {seed === null ? 'Fuzz Cut' : dayName(seed)}
            <span className="fc-dots" role="img" aria-label={phase === 'done' ? 'All five done' : `Customer ${n + 1} of ${day.length || 5}`}>
              {Array.from({ length: day.length || 5 }, (_, i) => (
                <i key={i} data-now={phase !== 'done' && i === n ? '' : undefined} data-done={cuts[i] ? '' : undefined} />
              ))}
            </span>
          </span>
          <button type="button" className="fc-sound" onClick={toggleSound} aria-pressed={soundOn}>
            Sound {soundOn ? 'on' : 'off'}
          </button>
        </div>
        <canvas ref={canvasRef} className="fc-chair" aria-label={customer && shape ? `${customer.name}, a fuzzy customer, in the chair. Drag across the fur to cut it, or use the arrow keys and hold the space bar.` : 'The chair'} />
        {phase === 'seat' && customer && (
          <p className="fc-hint" aria-hidden="true">
            {shape ? `Press and drag: cut ${article(shape.name)}` : 'Press and drag to cut'}
          </p>
        )}
        {phase === 'done' && (
          <div className="fc-row" aria-label="Your day">
            {cuts.map((c, i) => (
              <figure key={i} className="fc-portrait">
                <img src={c.portrait} alt={`${day[i].name}, cut into ${article(shapeOf(day[i].shape).name)}`} width={160} height={160} />
                <figcaption>
                  <strong>{c.percent}%</strong> {shapeOf(day[i].shape).name}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>

      <div className="fc-side">
        {phase !== 'done' && (
          <>
            <div className="fc-order">
              <canvas ref={cardRef} width={240} height={240} className="fc-card" role="img" aria-label={shape ? `The card: ${article(shape.name)}` : 'The card'} />
              <div className="min-w-0">
                <p className="fc-who">{customer ? customer.name : '…'}</p>
                <p className="text-base-content/80">would like {shape ? <strong>{article(shape.name)}</strong> : '…'}</p>
                {rival && rival[n] !== undefined && phase !== 'mirror' && <p className="mt-1 text-sm text-base-content/70">The one who sent you got {rival[n]}%</p>}
              </div>
            </div>

            {phase !== 'mirror' && (
              <div className="fc-clock" aria-live="off">
                <span className={`fc-seconds ${phase === 'cut' && seconds <= 5 ? 'fc-hurry' : ''}`}>{seconds}</span>
                <span className="text-sm text-base-content/70">
                  seconds<span className="fc-long">{phase === 'seat' ? ', from your first cut' : ' left'}</span>
                </span>
              </div>
            )}
            {phase !== 'mirror' && <progress className="fc-bar progress progress-primary w-full" value={left} max={customer?.seconds ?? 1} aria-hidden="true" />}

            {phase === 'seat' && <p className="fc-how text-sm text-base-content/80">Cut round the shape on the card. Fur cut loose falls off in one piece. The face can’t be cut.</p>}
            {phase === 'cut' && (
              <button type="button" className="fc-how btn btn-outline rounded-full" onClick={finish}>
                Done, show the mirror
              </button>
            )}

            {phase === 'mirror' && last && shape && (
              <div className="fc-mirror" role="status">
                <p className="fc-percent">
                  {last.percent}% <span>{shape.name}</span>
                </p>
                <p className="fc-words">“{last.words}”</p>
                <p className="fc-coins" aria-label={`${last.tip} coins tip`}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <span key={i} className={i < last.tip ? 'fc-coin' : 'fc-coin fc-coin-none'} />
                  ))}
                  <span className="ml-2 text-sm text-base-content/70">{last.tip === 1 ? '1 coin' : `${last.tip} coins`}</span>
                </p>
                {rival && rival[n] !== undefined && (
                  <p className="text-sm text-base-content/80">
                    Theirs: {rival[n]}%. {last.percent > rival[n] ? 'You cut it better.' : last.percent < rival[n] ? 'They cut it better.' : 'A tie.'}
                  </p>
                )}
                <button type="button" className="fc-next btn btn-primary rounded-full" onClick={next} ref={nextRef}>
                  {n + 1 >= day.length ? 'See your day' : 'Next customer'}
                </button>
              </div>
            )}
          </>
        )}

        {phase === 'done' && (
          <div className="fc-mirror fc-over">
            <p className="fc-percent">
              {total(percents)} <span>of 500</span>
            </p>
            <p className="text-base-content/80">
              {cuts.reduce((a, c) => a + c.tip, 0)} coins in tips from five customers.
            </p>
            {vs && (
              <p className="font-medium">
                {vs.verdict === 'win' ? `You beat their ${vs.theirs}.` : vs.verdict === 'lose' ? `Their ${vs.theirs} stands. So close.` : `A tie at ${vs.theirs}.`}
              </p>
            )}
            {!portal && (
              <div className="flex flex-wrap gap-2">
                {canShare ? (
                  <button type="button" className="btn btn-primary rounded-full" onClick={share}>
                    <ShareIcon className="h-4 w-4" /> Send this day
                  </button>
                ) : null}
                <button type="button" className={`btn rounded-full ${canShare ? 'btn-outline' : 'btn-primary'}`} onClick={copy}>
                  <CopyIcon className="h-4 w-4" /> Copy link
                </button>
              </div>
            )}
            {!portal && <p className="text-sm text-base-content/70">Whoever opens it gets the same five and your scores to beat. Five new customers sit down tomorrow.</p>}
            <button type="button" className="btn btn-ghost rounded-full" onClick={anotherDay}>
              <ShuffleIcon className="h-4 w-4" /> Another five customers
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
