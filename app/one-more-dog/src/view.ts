// A prototype, not in the store yet (see JOURNAL.md, 2026-12-13): the herding game on a canvas.
// It draws a round from game.ts and feeds it the pointer. No library, no React: the page that
// mounts it decides what happens between rounds.
//
// The simulation runs at its own fixed tick (60 a second) whatever the screen's frame rate, so a
// run is the same run on every device, and a recorded dog replays where it really was.

import { TICKS_PER_SECOND, type Vec } from './flock';
import { ROUND_TICKS, createRound, nextPack, scoreOf, secondsLeft, tickRound, type Pack, type Round, type Score } from './game';

export interface GameColours {
  grass: string;
  grassDark: string;
  fold: string;
  foldEdge: string;
  sheep: string;
  sheepFace: string;
  dog: string;
  ghost: string;
  ink: string;
}

/** Stand-in colours for the prototype. The page should pass its own, from the theme or the app's art. */
export const PROTOTYPE_COLOURS: GameColours = {
  grass: 'hsl(104 38% 46%)',
  grassDark: 'hsl(108 40% 38%)',
  fold: 'hsl(38 55% 62%)',
  foldEdge: 'hsl(28 45% 34%)',
  sheep: 'hsl(48 40% 96%)',
  sheepFace: 'hsl(24 18% 20%)',
  dog: 'hsl(18 12% 12%)',
  ghost: 'hsl(210 30% 96%)',
  ink: 'hsl(120 30% 10%)',
};

export interface GameViewOptions {
  pack: Pack;
  colours?: GameColours;
  /** Reduced motion: no dust, no bobbing; the game itself still moves. */
  calm?: boolean;
  /** Start counting only when the player first touches the field (default), or at once. */
  waitForTouch?: boolean;
  /** Draw the timer and the count on the canvas (default). The real page draws its own and passes false. */
  hud?: boolean;
  /** Called a few times a second while a round runs. */
  onProgress?: (score: Score, secondsLeft: number) => void;
  /** Called once when the round ends, with the pack that has this run in it. */
  onOver?: (score: Score, next: Pack) => void;
}

export interface GameView {
  /** Starts a new round with this pack (usually the one `onOver` handed back). */
  start(pack: Pack): void;
  round(): Round;
  destroy(): void;
}

export function createGameView(canvas: HTMLCanvasElement, opts: GameViewOptions): GameView | null {
  const got = canvas.getContext('2d');
  if (!got) return null;
  const ctx: CanvasRenderingContext2D = got;
  const colours = opts.colours ?? PROTOTYPE_COLOURS;
  const waitForTouch = opts.waitForTouch ?? true;

  let round = createRound(opts.pack);
  let started = !waitForTouch;
  let pointer: Vec | null = null;
  let reported = false;
  let raf = 0;
  let last = 0;
  let owed = 0;
  let alive = true;
  // Field units to canvas pixels: the whole field fits, centred.
  let scale = 1;
  let offX = 0;
  let offY = 0;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const { field } = round;
    scale = Math.min(w / field.w, h / field.h);
    offX = (w - field.w * scale) / 2;
    offY = (h - field.h * scale) / 2;
  }

  function toField(e: PointerEvent): Vec {
    const box = canvas.getBoundingClientRect();
    const px = ((e.clientX - box.left) / Math.max(1, box.width)) * canvas.width;
    const py = ((e.clientY - box.top) / Math.max(1, box.height)) * canvas.height;
    return { x: (px - offX) / scale, y: (py - offY) / scale };
  }

  function onDown(e: PointerEvent) {
    pointer = toField(e);
    started = true;
    canvas.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  }
  function onMove(e: PointerEvent) {
    // A mouse herds without a button held; a finger herds while it is down.
    if (e.pointerType === 'mouse' || e.buttons > 0 || e.pressure > 0) {
      pointer = toField(e);
      if (e.pointerType !== 'mouse') started = true;
    }
  }

  function frame(now: number) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    resize();
    const dt = last ? Math.min(100, now - last) : 0;
    last = now;
    if (started && !round.over) {
      owed += dt;
      const tickMs = 1000 / TICKS_PER_SECOND;
      let did = 0;
      while (owed >= tickMs && did < 6 && !round.over) {
        tickRound(round, pointer);
        owed -= tickMs;
        did++;
      }
      if (did === 6) owed = 0; // a slow device plays slower instead of falling behind for good
      if (round.tick % 12 === 0) opts.onProgress?.(scoreOf(round), secondsLeft(round));
    }
    if (round.over && !reported) {
      reported = true;
      opts.onOver?.(scoreOf(round), nextPack(round));
    }
    draw(now);
  }

  function draw(now: number) {
    const { field, flock } = round;
    const w = canvas.width;
    const h = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = colours.grassDark;
    ctx.fillRect(0, 0, w, h);
    ctx.setTransform(scale, 0, 0, scale, offX, offY);

    // The field, with mown stripes so movement reads against it.
    ctx.fillStyle = colours.grass;
    ctx.fillRect(0, 0, field.w, field.h);
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = colours.grassDark;
    for (let y = 0; y < field.h; y += 160) ctx.fillRect(0, y, field.w, 80);
    ctx.globalAlpha = 1;

    // The fold: a paddock with a fence and an opening toward the field.
    const { pen } = field;
    ctx.fillStyle = colours.fold;
    ctx.beginPath();
    ctx.arc(pen.x, pen.y, pen.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = colours.foldEdge;
    ctx.lineWidth = 7;
    ctx.setLineDash([16, 9]);
    ctx.beginPath();
    ctx.arc(pen.x, pen.y, pen.r, Math.PI * 0.72, Math.PI * 2.28);
    ctx.stroke();
    ctx.setLineDash([]);

    // Sheep: a woolly body, a dark face toward where it is going.
    const bob = opts.calm ? 0 : 1;
    for (let i = 0; i < flock.count; i++) {
      const x = flock.pos[i * 2];
      const y = flock.pos[i * 2 + 1];
      const vx = flock.vel[i * 2];
      const vy = flock.vel[i * 2 + 1];
      const speed = Math.hypot(vx, vy);
      // A grazing sheep keeps facing the way it last drifted; a still one faces down the field.
      const heading = speed > 0.02 ? Math.atan2(vy, vx) : Math.PI / 2;
      const hop = bob * Math.min(1, speed / 2) * Math.abs(Math.sin(now * 0.02 + i)) * 2.2;
      ctx.save();
      ctx.translate(x, y - hop);
      ctx.rotate(heading);
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = colours.ink;
      ctx.beginPath();
      ctx.ellipse(0, 3 + hop, 11, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = colours.sheep;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // A thin outline keeps a packed flock a crowd of sheep, not one white shape.
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = colours.ink;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = colours.sheepFace;
      ctx.beginPath();
      ctx.ellipse(8.5, 0, 4.4, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Dogs: the earlier runs fainter, the live one solid with a ring that shows how far it is felt.
    for (let g = 0; g < round.ghosts.length; g++) drawDog(round.ghosts[g], true, now + g * 400);
    if (round.dog) drawDog(round.dog, false, now);

    if (opts.hud === false) return;
    // Timer and count, drawn on the field so the prototype needs no page around it. Sheep can
    // run under them: the real page should show them outside the field (`hud: false`).
    const score = scoreOf(round);
    ctx.fillStyle = colours.ink;
    ctx.globalAlpha = 0.85;
    ctx.font = '700 44px system-ui, sans-serif';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(`${score.home} / ${score.sheep} home`, 28, 24);
    ctx.textAlign = 'right';
    ctx.fillText(started ? `0:${String(secondsLeft(round)).padStart(2, '0')}` : '0:30', field.w - 28, 24);
    ctx.font = '600 30px system-ui, sans-serif';
    ctx.fillText(score.dogs === 1 ? '1 dog' : `${score.dogs} dogs`, field.w - 28, 76);
    if (!started) {
      ctx.textAlign = 'center';
      ctx.font = '700 40px system-ui, sans-serif';
      ctx.fillText('Touch the field: you are the dog', field.w / 2, field.h * 0.3);
    }
    // The time left as a bar along the bottom.
    ctx.globalAlpha = 0.5;
    ctx.fillRect(0, field.h - 10, field.w * (1 - round.tick / ROUND_TICKS), 10);
    ctx.globalAlpha = 1;
  }

  function drawDog(at: Vec, ghost: boolean, now: number) {
    ctx.save();
    ctx.translate(at.x, at.y);
    if (!ghost) {
      ctx.globalAlpha = 0.16;
      ctx.strokeStyle = colours.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 150, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = ghost ? 0.55 : 1;
    ctx.fillStyle = ghost ? colours.ghost : colours.dog;
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // Ears, and a wagging tail unless motion is reduced.
    ctx.beginPath();
    ctx.ellipse(-10, -11, 6, 8, -0.5, 0, Math.PI * 2);
    ctx.ellipse(10, -11, 6, 8, 0.5, 0, Math.PI * 2);
    ctx.fill();
    const wag = opts.calm ? 0 : Math.sin(now * 0.02) * 0.5;
    ctx.rotate(wag);
    ctx.fillRect(-2.5, 12, 5, 14);
    ctx.restore();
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
  document.addEventListener('visibilitychange', onVisibility);
  raf = requestAnimationFrame(frame);

  return {
    start(pack: Pack) {
      round = createRound(pack);
      started = !waitForTouch;
      reported = false;
      owed = 0;
      last = 0;
    },
    round: () => round,
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
