// One More Dog: the game on a canvas. It draws a round from game.ts and feeds it the pointer or
// the arrow keys. No library, no React: the page that mounts it (Stage.tsx) decides what happens
// between rounds and draws the count and the clock itself.
//
// The simulation runs at its own fixed tick (60 a second) whatever the screen's frame rate, so a
// run is the same run on every device, and a kept dog replays where it really was.
//
// The meadow is the app's own art: an evening field seen from above, long shadows, a wooden
// fold, and a ribbon behind every dog in its coat's colour. It looks the same in light and dark.

import { PATH_EVERY, TICKS_PER_SECOND, drover, pathAt, rng, type Vec } from './flock';
import { DEMO_FIELDS, createRound, nextPack, scoreOf, secondsLeft, tickRound, type Pack, type Round, type Score } from './game';

/** A coat for each dog of a pack, in the order they joined: body, patch, ribbon. */
export const COATS: { body: string; patch: string; ribbon: string; name: string }[] = [
  { body: '#1d1b1a', patch: '#f6f1e7', ribbon: '#fff3c4', name: 'black and white' },
  { body: '#a4532a', patch: '#f6e9d6', ribbon: '#ffb37a', name: 'russet' },
  { body: '#6f7f8f', patch: '#eef2f5', ribbon: '#bfe3ff', name: 'blue-grey' },
  { body: '#d9a441', patch: '#fff6dd', ribbon: '#ffe27a', name: 'golden' },
  { body: '#4a3328', patch: '#e9c9a6', ribbon: '#f4a6c0', name: 'chocolate' },
  { body: '#efe6d6', patch: '#b9a58c', ribbon: '#c8f7c5', name: 'cream' },
  { body: '#2f4858', patch: '#dfeaf0', ribbon: '#9be7e0', name: 'slate' },
];

const INK = '#17301c';
const WOOL = '#fbf7ec';
const WOOL_SHADE = '#e4dcc8';
const FACE = '#2b2622';

export interface GameViewOptions {
  pack: Pack;
  /** Reduced motion: no hopping, no dust, no ribbons that fade; the game itself still moves. */
  calm?: boolean;
  /** Called once when a round's clock starts (the first touch, click or arrow key). */
  onStart?: () => void;
  /** Called a few times a second while a round runs. */
  onProgress?: (score: Score, secondsLeft: number) => void;
  /** Called each time more sheep are home, with the new count. */
  onHome?: (home: number) => void;
  /** Called once when the round ends, with the pack that has this run in it. */
  onOver?: (score: Score, next: Pack) => void;
}

export interface GameView {
  /** Starts a new round with this pack (usually the one `onOver` handed back). */
  start(pack: Pack): void;
  round(): Round;
  destroy(): void;
}

/** Three times as fast as a round: long enough to see the whole idea in about eight seconds. */
const DEMO_SPEED = 3;
/** The demo's length in ticks (the flock is well on its way home by then), and the pause before each showing, in ms. */
const DEMO_TICKS = 1380;
const DEMO_PAUSE = 1100;

/** One tick of the demo: the stand-in runs at a steady dog's pace to the far side of the farthest sheep. */
export function demoTick(round: Round): void {
  if (!round.dog) return;
  const pace = 9;
  const to = drover(round.flock, round.dog, [0, 1], pace);
  const dx = to.x - round.dog.x;
  const dy = to.y - round.dog.y;
  const far = Math.hypot(dx, dy) || 1;
  const reach = pace * PATH_EVERY;
  tickRound(round, { x: round.dog.x + (dx / far) * reach, y: round.dog.y + (dy / far) * reach });
}

const KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  w: [0, -1],
  s: [0, 1],
  a: [-1, 0],
  d: [1, 0],
};

export function createGameView(canvas: HTMLCanvasElement, opts: GameViewOptions): GameView | null {
  const got = canvas.getContext('2d');
  if (!got) return null;
  const ctx: CanvasRenderingContext2D = got;
  const calm = !!opts.calm;

  let round = createRound(opts.pack);
  // The demo: on a first visit's field (DEMO_FIELDS), before the first touch, a stand-in dog works
  // that same field at DEMO_SPEED times the speed (never with reduced motion), so the page shows what to do instead of only saying it. The played round never sees it.
  let demo: Round | null = null;
  let waited = 0;
  let shown = round;
  let started = false;
  let pointer: Vec | null = null;
  let reported = false;
  let lastHome = 0;
  let raf = 0;
  let last = 0;
  let owed = 0;
  let alive = true;
  let scale = 1;
  const held = new Set<string>();
  /** Which way each dog faces (the pack's, then the live one), kept between frames. */
  let facing: number[] = [];
  let dust: { x: number; y: number; age: number }[] = [];
  let turf = makeTurf(opts.pack.seed);

  function makeTurf(seed: number) {
    // Tufts and flowers, the same for the same field.
    const next = rng(seed ^ 0x51ed);
    const out: { x: number; y: number; kind: number; r: number }[] = [];
    for (let i = 0; i < 150; i++) out.push({ x: next() * 1000, y: next() * 1000, kind: next() < 0.22 ? (next() < 0.5 ? 1 : 2) : 0, r: 2 + next() * 3 });
    return out;
  }

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    // The field is square and so is the canvas: it fills it.
    scale = Math.min(w / round.field.w, h / round.field.h);
  }

  function toField(e: PointerEvent): Vec {
    const box = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - box.left) / Math.max(1, box.width)) * round.field.w,
      y: ((e.clientY - box.top) / Math.max(1, box.height)) * round.field.h,
    };
  }

  function begin() {
    if (started || round.over) return;
    started = true;
    demo = null;
    shown = round;
    owed = 0;
    facing = [];
    dust = [];
    opts.onStart?.();
  }

  function onDown(e: PointerEvent) {
    pointer = toField(e);
    begin();
    canvas.setPointerCapture?.(e.pointerId);
    // preventDefault() below also keeps the focus away: without this, a game in a frame (itch.io) has no
    // keys after a click, and the arrows scroll the page around it.
    canvas.dataset.hand = '';
    canvas.focus({ preventScroll: true });
    e.preventDefault();
  }
  function onMove(e: PointerEvent) {
    // A mouse herds without a button held; a finger herds while it is down.
    if (e.pointerType === 'mouse' || e.buttons > 0 || e.pressure > 0) pointer = toField(e);
  }
  function onKeyDown(e: KeyboardEvent) {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!KEYS[key] || e.metaKey || e.ctrlKey || e.altKey) return;
    delete canvas.dataset.hand;
    held.add(key);
    begin();
    e.preventDefault();
  }
  function onKeyUp(e: KeyboardEvent) {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (held.delete(key) && held.size === 0 && round.dog) pointer = { ...round.dog };
  }
  function onBlur() {
    held.clear();
  }

  function steer() {
    if (held.size === 0 || !round.dog) return;
    let dx = 0;
    let dy = 0;
    for (const k of held) {
      dx += KEYS[k][0];
      dy += KEYS[k][1];
    }
    if (dx || dy) pointer = { x: round.dog.x + dx * 240, y: round.dog.y + dy * 240 };
  }

  function frame(now: number) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    resize();
    const dt = last ? Math.min(100, now - last) : 0;
    last = now;
    if (!calm && !started && !round.over && round.pack.paths.length === 0 && DEMO_FIELDS.includes(round.pack.seed)) {
      waited += dt;
      if (!demo && waited > DEMO_PAUSE) {
        demo = createRound(round.pack);
        shown = demo;
        facing = [];
        owed = 0;
      }
      if (demo) {
        owed += dt * DEMO_SPEED;
        const tickMs = 1000 / TICKS_PER_SECOND;
        for (let did = 0; owed >= tickMs && did < 12; did++) {
          demoTick(demo);
          owed -= tickMs;
        }
        if (owed > 200) owed = 0;
        if (demo.tick >= DEMO_TICKS) {
          demo = null;
          shown = round;
          waited = 0;
          owed = 0;
          facing = [];
          dust = [];
        }
      }
    }
    if (started && !round.over) {
      owed += dt;
      const tickMs = 1000 / TICKS_PER_SECOND;
      let did = 0;
      while (owed >= tickMs && did < 6 && !round.over) {
        steer();
        tickRound(round, pointer);
        owed -= tickMs;
        did++;
        if (round.tick % 12 === 0) opts.onProgress?.(scoreOf(round), secondsLeft(round));
      }
      if (did === 6) owed = 0; // a slow device plays slower instead of falling behind for good
      const home = scoreOf(round).home;
      if (home > lastHome) {
        lastHome = home;
        opts.onHome?.(home);
      }
    }
    if (round.over && !reported) {
      reported = true;
      opts.onProgress?.(scoreOf(round), 0);
      opts.onOver?.(scoreOf(round), nextPack(round));
    }
    draw(now);
  }

  function draw(now: number) {
    const running = started || demo !== null;
    const { field, flock } = shown;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    // The meadow: evening light from the top left, mown stripes so movement reads against it.
    const grass = ctx.createLinearGradient(0, 0, field.w, field.h);
    grass.addColorStop(0, '#7fb650');
    grass.addColorStop(0.55, '#5c9a45');
    grass.addColorStop(1, '#3f7a3c');
    ctx.fillStyle = grass;
    ctx.fillRect(0, 0, field.w, field.h);
    ctx.globalAlpha = 0.09;
    ctx.fillStyle = INK;
    for (let y = 40; y < field.h; y += 150) ctx.fillRect(0, y, field.w, 75);
    ctx.globalAlpha = 1;
    for (const t of turf) {
      if (t.kind === 0) {
        ctx.globalAlpha = 0.16;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(t.x - t.r, t.y);
        ctx.lineTo(t.x - t.r * 0.4, t.y - t.r * 1.6);
        ctx.moveTo(t.x, t.y);
        ctx.lineTo(t.x + t.r * 0.3, t.y - t.r * 2);
        ctx.moveTo(t.x + t.r, t.y);
        ctx.lineTo(t.x + t.r * 1.3, t.y - t.r * 1.4);
        ctx.stroke();
      } else {
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = t.kind === 1 ? '#fff7d6' : '#ffd166';
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    drawFold();
    // On a fresh field, before the first move: the way the flock should go, from below it up to
    // the fold. Someone who has never herded chases the sheep, and chasing scatters them.
    if (!started && !shown.over && shown.pack.paths.length === 0) drawWay(now);

    // When the round is over, every dog's whole run lies on the grass: the pack's drawing.
    if (shown.over) {
      for (let g = 0; g < shown.pack.paths.length; g++) ribbon(shown.pack.paths[g], 0, shown.tick, coat(g).ribbon, 0.5, 5);
      if (shown.dog) ribbon(shown.path, 0, shown.tick, coat(shown.pack.paths.length).ribbon, 0.85, 7);
    } else if (running) {
      // While it runs, a short ribbon behind each dog.
      const from = Math.max(0, shown.tick - (calm ? 30 : 80));
      for (let g = 0; g < shown.pack.paths.length; g++) ribbon(shown.pack.paths[g], from, shown.tick, coat(g).ribbon, 0.45, 5);
      if (shown.dog) ribbon(shown.path, from, shown.tick, coat(shown.pack.paths.length).ribbon, 0.8, 7);
    }

    // Dust behind sheep on the run.
    if (!calm) {
      if (running && !shown.over) {
        for (let i = 0; i < flock.count; i += 3) {
          const k = (i + ((now / 50) | 0)) % flock.count;
          if (!flock.home[k] && flock.fear[k] > 0.6 && dust.length < 90 && (k + shown.tick) % 9 === 0) {
            dust.push({ x: flock.pos[k * 2], y: flock.pos[k * 2 + 1] + 6, age: 0 });
          }
        }
      }
      ctx.fillStyle = '#f4ecd2';
      for (const d of dust) {
        d.age += 1;
        ctx.globalAlpha = Math.max(0, 0.32 * (1 - d.age / 34));
        ctx.beginPath();
        ctx.arc(d.x, d.y, 4 + d.age * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      dust = dust.filter((d) => d.age < 34);
      ctx.globalAlpha = 1;
    }

    // Shadows first, so no sheep stands on another's shadow.
    ctx.fillStyle = INK;
    ctx.globalAlpha = 0.2;
    for (let i = 0; i < flock.count; i++) {
      ctx.beginPath();
      ctx.ellipse(flock.pos[i * 2] + 7, flock.pos[i * 2 + 1] + 9, 13, 8, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (let i = 0; i < flock.count; i++) drawSheep(i, now);

    const dogs = shown.dog ? [...shown.ghosts, shown.dog] : shown.ghosts;
    if (facing.length !== dogs.length) facing = dogs.map(() => -Math.PI / 2);
    for (let g = 0; g < dogs.length; g++) {
      const liveDog = shown.dog !== null && g === dogs.length - 1;
      const ahead = liveDog
        ? pathAt(shown.path, shown.tick + 2, field)
        : pathAt(shown.pack.paths[g], shown.tick + 2, field);
      if (ahead && Math.hypot(ahead.x - dogs[g].x, ahead.y - dogs[g].y) > 1.2) {
        const want = Math.atan2(ahead.y - dogs[g].y, ahead.x - dogs[g].x);
        let turn = want - facing[g];
        while (turn > Math.PI) turn -= Math.PI * 2;
        while (turn < -Math.PI) turn += Math.PI * 2;
        facing[g] += turn * 0.35;
      }
      drawDog(dogs[g], facing[g], coat(g), liveDog, now + g * 370);
    }

    // A soft dusk at the edges.
    const shade = ctx.createRadialGradient(field.w / 2, field.h / 2, field.w * 0.45, field.w / 2, field.h / 2, field.w * 0.78);
    shade.addColorStop(0, 'rgba(20, 40, 24, 0)');
    shade.addColorStop(1, 'rgba(20, 40, 24, 0.3)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, field.w, field.h);
  }

  function coat(i: number) {
    return COATS[i % COATS.length];
  }

  /** Chevrons up the middle of the field toward the fold, drifting upward unless motion is reduced. */
  function drawWay(now: number) {
    const { pen } = shown.field;
    const top = pen.y + pen.r + 50;
    const bottom = shown.field.h - 110;
    const gap = 90;
    const drift = calm ? 0 : ((now / 22) % gap);
    ctx.save();
    ctx.strokeStyle = '#fff6da';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let y = bottom - drift; y > top; y -= gap) {
      // Brighter toward the fold, fading in at the bottom.
      const k = (bottom - y) / (bottom - top);
      ctx.globalAlpha = 0.18 + 0.32 * Math.min(1, k * 1.6) * (1 - Math.max(0, (k - 0.85) / 0.15));
      ctx.beginPath();
      ctx.moveTo(pen.x - 34, y + 20);
      ctx.lineTo(pen.x, y - 14);
      ctx.lineTo(pen.x + 34, y + 20);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFold() {
    const { pen } = shown.field;
    // Trodden earth, then a ring of fence posts with a gate toward the field.
    const earth = ctx.createRadialGradient(pen.x, pen.y, pen.r * 0.2, pen.x, pen.y, pen.r);
    earth.addColorStop(0, '#e9c98a');
    earth.addColorStop(1, '#c99a5b');
    ctx.fillStyle = earth;
    ctx.beginPath();
    ctx.arc(pen.x, pen.y, pen.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = '#fff6da';
    ctx.lineWidth = 3;
    ctx.setLineDash([3, 14]);
    ctx.beginPath();
    ctx.arc(pen.x, pen.y, pen.r * 0.82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    const posts = 26;
    for (let p = 0; p < posts; p++) {
      const a = (p / posts) * Math.PI * 2;
      // The gate: the quarter that faces down the field stays open.
      if (a > Math.PI * 0.22 && a < Math.PI * 0.78) continue;
      const x = pen.x + Math.cos(a) * pen.r;
      const y = pen.y + Math.sin(a) * pen.r;
      ctx.fillStyle = 'rgba(23, 48, 28, 0.25)';
      ctx.fillRect(x - 1, y + 1, 12, 9);
      ctx.fillStyle = p % 2 ? '#8a5a33' : '#9c6a3c';
      ctx.fillRect(x - 5, y - 6, 10, 12);
      ctx.fillStyle = '#c08a55';
      ctx.fillRect(x - 5, y - 6, 10, 3);
    }
    ctx.strokeStyle = '#7a4d2b';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(pen.x, pen.y, pen.r, Math.PI * 0.78, Math.PI * 2.22);
    ctx.stroke();
  }

  function drawSheep(i: number, now: number) {
    const { flock } = shown;
    const x = flock.pos[i * 2];
    const y = flock.pos[i * 2 + 1];
    const vx = flock.vel[i * 2];
    const vy = flock.vel[i * 2 + 1];
    const speed = Math.hypot(vx, vy);
    // A still sheep faces a way of its own, so a grazing flock isn't a parade.
    const heading = speed > 0.05 ? Math.atan2(vy, vx) : ((i * 2.399) % (Math.PI * 2)) - Math.PI;
    const hop = calm ? 0 : Math.min(1, speed / 2) * Math.abs(Math.sin(now * 0.022 + i)) * 2.6;
    ctx.save();
    ctx.translate(x, y - hop);
    ctx.rotate(heading);
    // Wool: three puffs and a body.
    ctx.fillStyle = WOOL_SHADE;
    ctx.beginPath();
    ctx.ellipse(-1, 1.5, 11.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = WOOL;
    ctx.beginPath();
    ctx.arc(-6, -2, 6, 0, Math.PI * 2);
    ctx.arc(0, -3.2, 6.4, 0, Math.PI * 2);
    ctx.arc(5, -1.5, 5.6, 0, Math.PI * 2);
    ctx.arc(-2, 2.6, 6.2, 0, Math.PI * 2);
    ctx.fill();
    // A dark face and two ears, toward where it is going.
    ctx.fillStyle = FACE;
    ctx.beginPath();
    ctx.ellipse(10, 0, 4.6, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(7.5, -4.4, 2.6, 1.5, -0.6, 0, Math.PI * 2);
    ctx.ellipse(7.5, 4.4, 2.6, 1.5, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDog(at: Vec, heading: number, c: (typeof COATS)[number], liveDog: boolean, now: number) {
    ctx.save();
    ctx.translate(at.x, at.y);
    if (liveDog && !shown.over) {
      // How far this dog is felt.
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = '#fff8dc';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, 150, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(8, 11, 20, 11, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = liveDog || shown.over ? 1 : 0.88;
    ctx.rotate(heading);
    const s = liveDog ? 1.12 : 1;
    ctx.scale(s, s);
    // Tail, wagging unless motion is reduced.
    const wag = calm ? 0 : Math.sin(now * 0.02) * 0.45;
    ctx.save();
    ctx.translate(-15, 0);
    ctx.rotate(wag);
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.ellipse(-8, 0, 9, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.patch;
    ctx.beginPath();
    ctx.ellipse(-14, 0, 3.6, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Body, with a collar of the patch colour.
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.ellipse(-2, 0, 17, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.patch;
    ctx.beginPath();
    ctx.ellipse(8, 0, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head, ears, a blaze down the muzzle.
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.ellipse(16, 0, 9, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(12, -8, 5, 3, -0.7, 0, Math.PI * 2);
    ctx.ellipse(12, 8, 5, 3, 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.patch;
    ctx.beginPath();
    ctx.ellipse(21, 0, 5.5, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = FACE;
    ctx.beginPath();
    ctx.arc(26, 0, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /** A dog's run between two ticks, as a ribbon that thins toward its older end. */
  function ribbon(path: ArrayLike<number>, from: number, to: number, colour: string, alpha: number, width: number) {
    if (to - from < 2) return;
    const { field } = shown;
    ctx.strokeStyle = colour;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const whole = shown.over;
    const stepTicks = whole ? 6 : 4;
    let prev = pathAt(path, from, field);
    if (!prev) return;
    for (let t = from + stepTicks; t <= to; t += stepTicks) {
      const at = pathAt(path, t, field);
      if (!at) break;
      const k = whole ? 1 : (t - from) / (to - from);
      ctx.globalAlpha = alpha * k;
      ctx.lineWidth = width * (whole ? 0.8 : 0.35 + 0.65 * k);
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(at.x, at.y);
      ctx.stroke();
      prev = at;
    }
    ctx.globalAlpha = 1;
  }

  function onVisibility() {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (alive && !raf) {
      last = 0;
      owed = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('blur', onBlur);
  document.addEventListener('visibilitychange', onVisibility);
  raf = requestAnimationFrame(frame);

  return {
    start(pack: Pack) {
      if (pack.seed !== round.pack.seed) turf = makeTurf(pack.seed);
      round = createRound(pack);
      demo = null;
      waited = 0;
      shown = round;
      started = false;
      reported = false;
      lastHome = 0;
      pointer = null;
      held.clear();
      facing = [];
      dust = [];
      owed = 0;
      last = 0;
    },
    round: () => round,
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
