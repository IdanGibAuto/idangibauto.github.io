// Fuzz Cut's stage: the chair, the customer's card, the clock, the mirror, and the day's row.
// The rules are chair.ts, the canvas is view.ts, the day and its link play.ts.
//
// What travels in a link, after the #:
//   <seed>              a day of five customers to play
//   <seed>.<scores>     a day someone finished: the same five, and their scores to beat
// Nothing is stored on a server.
import { useCallback, useEffect, useRef, useState } from 'react';
import { CopyIcon, LANGUAGES, ShareIcon, ShuffleIcon, langHref, useOwnLanguage } from '../../src/ui';
import { coreAction, track } from '../../src/shared/analytics';
import { copyText, toast } from '../../src/shared/dom';
import { usePortal } from '../../src/shared/portal';
import { type Customer, decodeDay, encodeDay, mirror, moodOf, shapeOf, targetOf, tipFor } from './chair';
import { customersOf, dayLink, dayName, freshSeed, shareWords, todaySeed, total, versus } from './play';
import { createSound, setSoundWanted, soundWanted } from './sound';
import { COATS, createChairView, drawCard, type ChairView } from './view';
import type { Words } from './words/en';

const APP = 'fuzz-cut';
const MINE = 'fc.mine';

type Phase = 'seat' | 'cut' | 'mirror' | 'done';

interface Cut {
  percent: number;
  tip: number;
  words: string;
  portrait: string;
}

export function Stage({ t }: { t: Words }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLCanvasElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const viewRef = useRef<ChairView | null>(null);
  const soundRef = useRef<ReturnType<typeof createSound> | null>(null);
  const startedAt = useRef(0);
  const finished = useRef(false);
  /** Seconds of this customer's clock already used, so a pause costs nothing. */
  const spent = useRef(0);
  const sent = useRef<Record<string, boolean>>({});

  const [seed, setSeed] = useState<number | null>(null);
  const [day, setDay] = useState<Customer[]>([]);
  const [n, setN] = useState(0);
  const [phase, setPhase] = useState<Phase>('seat');
  const [left, setLeft] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cuts, setCuts] = useState<Cut[]>([]);
  const [rival, setRival] = useState<number[] | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [canShare, setCanShare] = useState(false);
  const [calm, setCalm] = useState(false);
  const portal = usePortal();
  const own = useOwnLanguage(t.lang);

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
    const cut: Cut = { percent: v.percent, tip, words: t.moods[moodOf(v)], portrait: view.portrait(160) };
    view.reveal(customer.shape, v.percent);
    setCuts((c) => [...c, cut]);
    setPhase('mirror');
    soundRef.current?.coins(tip);
    coreAction(APP);
  }, [customer, t]);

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
        setPaused(false);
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
    spent.current = 0;
    setPaused(false);
    if (cardRef.current) drawCard(cardRef.current, customer.shape, COATS[customer.coat].shade);
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && n > 0) canvas.focus({ preventScroll: true });
    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [customer, calm, n]);

  // Looking away (another tab, a click outside the frame) rests everything: silence, the clippers
  // let go, and in the middle of a cut the clock waits for the next one.
  useEffect(() => {
    const away = () => {
      soundRef.current?.rest();
      viewRef.current?.rest();
      if (phase === 'cut') setPaused(true);
    };
    const onVisibility = () => {
      if (document.hidden) away();
    };
    window.addEventListener('blur', away);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', away);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [phase]);

  // The clock runs from the first cut, on animation frames, and not while paused.
  useEffect(() => {
    if (phase !== 'cut' || paused || !customer) return;
    let raf = 0;
    let before = 0;
    let shown = -1;
    const loop = (t: number) => {
      // A long gap between two frames is the page being held up, not the player being slow.
      if (before) spent.current += Math.min(0.25, (t - before) / 1000);
      before = t;
      const rest = Math.max(0, customer.seconds - spent.current);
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
  }, [phase, paused, customer, finish]);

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
  const link = seed === null ? '' : dayLink(t, seed, percents);
  const words = shareWords(t, day, percents);

  const share = async () => {
    once('share');
    try {
      await navigator.share({ title: 'Fuzz Cut', text: words, url: link });
    } catch {
      if (await copyText(`${words} ${link}`)) toast(t.copied);
    }
  };
  const copy = async () => {
    once('share');
    if (await copyText(`${words} ${link}`)) toast(t.copied);
  };

  const toggleSound = () => {
    setSoundWanted(!soundOn);
    setSoundOn(!soundOn);
    if (soundOn) once('sound-off');
  };

  const last = cuts[n];
  const shape = customer ? t.shapes[customer.shape] : null;
  const who = (c: Customer) => t.names?.[c.name] ?? c.name;
  const seconds = Math.ceil(left);
  const vs = rival && phase === 'done' ? versus(percents, rival) : null;

  return (
    <div className="fc-stage" data-phase={phase}>
      <div className="fc-chair-wrap" ref={wrapRef}>
        <div className="fc-top">
          <span className="fc-day">
            {seed === null ? 'Fuzz Cut' : dayName(t, seed)}
            <span className="fc-dots" role="img" aria-label={phase === 'done' ? t.allDone : t.customer(n + 1, day.length || 5)}>
              {Array.from({ length: day.length || 5 }, (_, i) => (
                <i key={i} data-now={phase !== 'done' && i === n ? '' : undefined} data-done={cuts[i] ? '' : undefined} />
              ))}
            </span>
          </span>
          <button type="button" className="fc-sound" onClick={toggleSound} aria-pressed={soundOn}>
            {soundOn ? t.soundOn : t.soundOff}
          </button>
        </div>
        <canvas ref={canvasRef} className="fc-chair" aria-label={customer ? t.chair(who(customer)) : t.chairEmpty} />
        {/* Someone whose browser speaks another of our languages: offered until the first cut, with the day in the link. */}
        {own && !portal && phase === 'seat' && n === 0 && (
          <a className="fc-lang" href={langHref(APP, own) + location.hash} lang={own} hrefLang={own}>
            {LANGUAGES[own]} <span aria-hidden="true">→</span>
          </a>
        )}
        {phase === 'seat' && customer && (
          <p className="fc-hint" aria-hidden="true">
            {shape ? t.hint(shape.a) : t.hintPlain}
          </p>
        )}
        {phase === 'cut' && paused && (
          <p className="fc-hint" role="status">
            {t.paused}
          </p>
        )}
        {phase === 'done' && (
          <div className="fc-row" aria-label={t.yourDay}>
            {cuts.map((c, i) => (
              <figure key={i} className="fc-portrait">
                <img src={c.portrait} alt={t.portrait(who(day[i]), t.shapes[day[i].shape].a)} width={160} height={160} />
                <figcaption>
                  <strong>{c.percent}%</strong> {t.shapes[day[i].shape].name}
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
              <canvas ref={cardRef} width={240} height={240} className="fc-card" role="img" aria-label={shape ? t.card(shape.a) : t.cardPlain} />
              <div className="min-w-0">
                <p className="fc-who">{customer ? who(customer) : '…'}</p>
                <p className="text-base-content/80">{t.wants[0]}{shape ? <strong>{shape.a}</strong> : '…'}{t.wants[1]}</p>
                {rival && rival[n] !== undefined && phase !== 'mirror' && <p className="mt-1 text-sm text-base-content/70">{t.rival(rival[n])}</p>}
              </div>
            </div>

            {phase !== 'mirror' && (
              <div className="fc-clock" aria-live="off">
                <span className={`fc-seconds ${phase === 'cut' && seconds <= 5 ? 'fc-hurry' : ''}`}>{seconds}</span>
                <span className="text-sm text-base-content/70">
                  {t.clock.unit}<span className="fc-long">{phase === 'seat' ? t.clock.seat : t.clock.cut}</span>
                </span>
              </div>
            )}
            {phase !== 'mirror' && <progress className="fc-bar progress progress-primary w-full" value={left} max={customer?.seconds ?? 1} aria-hidden="true" />}

            {phase === 'seat' && <p className="fc-how text-sm text-base-content/80">{t.how}</p>}
            {phase === 'cut' && (
              <button type="button" className="fc-how fc-done btn btn-outline rounded-full" onClick={finish}>
                {t.done}
              </button>
            )}

            {phase === 'mirror' && last && shape && (
              <div className="fc-mirror" role="status">
                <p className="fc-percent">
                  {last.percent}% <span>{shape.name}</span>
                </p>
                <p className="fc-words">{t.quote[0]}{last.words}{t.quote[1]}</p>
                <p className="fc-coins" aria-label={t.tip(last.tip)}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <span key={i} className={i < last.tip ? 'fc-coin' : 'fc-coin fc-coin-none'} />
                  ))}
                  <span className="ml-2 text-sm text-base-content/70">{t.coins(last.tip)}</span>
                </p>
                {rival && rival[n] !== undefined && (
                  <p className="text-sm text-base-content/80">
                    {t.theirs(rival[n])} {last.percent > rival[n] ? t.better : last.percent < rival[n] ? t.worse : t.same}
                  </p>
                )}
                <button type="button" className="fc-next btn btn-primary rounded-full" onClick={next} ref={nextRef}>
                  {n + 1 >= day.length ? t.seeDay : t.next}
                </button>
              </div>
            )}
          </>
        )}

        {phase === 'done' && (
          <div className="fc-mirror fc-over">
            <p className="fc-percent">
              {total(percents)} <span>{t.of500}</span>
            </p>
            <p className="text-base-content/80">
              {t.tips(cuts.reduce((a, c) => a + c.tip, 0))}
            </p>
            {vs && (
              <p className="font-medium">
                {vs.verdict === 'win' ? t.beat(vs.theirs) : vs.verdict === 'lose' ? t.stands(vs.theirs) : t.tied(vs.theirs)}
              </p>
            )}
            {!portal && (
              <div className="flex flex-wrap gap-2">
                {canShare ? (
                  <button type="button" className="btn btn-primary rounded-full" onClick={share}>
                    <ShareIcon className="h-4 w-4" /> {t.send}
                  </button>
                ) : null}
                <button type="button" className={`btn rounded-full ${canShare ? 'btn-outline' : 'btn-primary'}`} onClick={copy}>
                  <CopyIcon className="h-4 w-4" /> {t.copy}
                </button>
              </div>
            )}
            {!portal && <p className="text-sm text-base-content/70">{t.whoever}</p>}
            {/* On a portal it is the only way on, so it is the main button there. */}
            <button type="button" className={`btn rounded-full ${portal ? 'btn-primary' : 'btn-ghost'}`} onClick={anotherDay}>
              <ShuffleIcon className="h-4 w-4" /> {t.another}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
