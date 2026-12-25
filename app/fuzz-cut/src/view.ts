// The chair on a screen: the coat drawn from the grid with a soft, furry edge, a face that
// watches the clippers, tufts that drop when they are cut loose, and the clippers themselves.
// A 2D canvas and nothing else. All the rules are in chair.ts; this only draws and listens.
import { CLIPPERS, FACE, N, type Grid, type Tuft, coatOf, cutStroke, rng, shapeOf, shed, targetOf } from './chair';

/** A coat's colours: its body, its shade and its shine. Canvas art, so not theme colours. */
export const COATS = [
  { body: '#f2a541', shade: '#c9772b', shine: '#ffd58a' }, // marmalade
  { body: '#7fb7e6', shade: '#4f86bd', shine: '#c4e2fb' }, // sky
  { body: '#f08fb4', shade: '#c85f8a', shine: '#ffc9dd' }, // candyfloss
  { body: '#8ed081', shade: '#5a9f55', shine: '#c9f0bd' }, // moss
  { body: '#b79cf0', shade: '#8367c7', shine: '#ded0ff' }, // lilac
  { body: '#a97c5a', shade: '#7a5338', shine: '#dcb898' }, // cocoa (a cream coat vanished on the shop's cream wall)
];

/**
 * Fills a picture's alpha from cells that are fur (1) or not (0): each pixel gets the share of
 * fur in the 3 × 3 cells around it, which rounds the grid's stair-steps into a soft outline.
 */
export function feather(data: Uint8ClampedArray, w: number, h: number, fur: (i: number, j: number) => number) {
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      let sum = 0;
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          const x = i + di;
          const y = j + dj;
          if (x >= 0 && y >= 0 && x < w && y < h) sum += fur(x, y) ? 1 : 0;
        }
      }
      const k = (j * w + i) * 4;
      data[k] = data[k + 1] = data[k + 2] = 255;
      data[k + 3] = Math.round((sum / 9) * 255);
    }
  }
}

/** The card a customer holds up: their shape, soft-edged, in a colour, on a canvas of any size. */
export function drawCard(canvas: HTMLCanvasElement, shapeId: string, colour: string) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width;
  const target = targetOf(shapeOf(shapeId));
  const small = document.createElement('canvas');
  small.width = small.height = N;
  const sctx = small.getContext('2d')!;
  const data = sctx.createImageData(N, N);
  feather(data.data, N, N, (i, j) => target[j * N + i]);
  sctx.putImageData(data, 0, 0);
  ctx.clearRect(0, 0, W, W);
  ctx.globalCompositeOperation = 'source-over';
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // The shape fills the card: the middle 80% of the grid is where every shape lives.
  ctx.drawImage(small, -W * 0.06, -W * 0.06, W * 1.12, W * 1.12);
  for (let i = 0; i < 2; i++) ctx.drawImage(canvas, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, W, W);
  ctx.globalCompositeOperation = 'source-over';
}

/**
 * The card's shape as a line, the size of the chair's square: white with a dark edge, so it reads on
 * the fur and on the wall. The shape is drawn a little larger, then hollowed out by itself.
 */
function outlineOf(shapeId: string, px: number): HTMLCanvasElement {
  const { inside } = shapeOf(shapeId);
  const layer = () => {
    const c = document.createElement('canvas');
    c.width = c.height = px;
    return c;
  };
  const shape = layer();
  const s = shape.getContext('2d')!;
  const image = s.createImageData(px, px);
  for (let j = 0; j < px; j++) {
    for (let i = 0; i < px; i++) {
      if (inside((i + 0.5) / px - FACE.x, FACE.y - (j + 0.5) / px)) image.data[(j * px + i) * 4 + 3] = 255;
    }
  }
  s.putImageData(image, 0, 0);
  const line = (width: number, colour: string) => {
    const c = layer();
    const g = c.getContext('2d')!;
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      g.drawImage(shape, Math.cos(a) * width, Math.sin(a) * width);
    }
    g.globalCompositeOperation = 'destination-out';
    g.drawImage(shape, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = colour;
    g.fillRect(0, 0, px, px);
    return c;
  };
  const out = layer();
  const o = out.getContext('2d')!;
  o.drawImage(line(px * 0.012, 'rgba(29,27,46,0.55)'), 0, 0);
  o.drawImage(line(px * 0.0075, '#ffffff'), 0, 0);
  return out;
}

export interface ChairView {
  /** The fur as it is now. */
  grid: Grid;
  /** Stops listening and drawing. */
  destroy(): void;
  /** Stops the clippers (time is up); the coat stays on screen. */
  freeze(): void;
  /** Lets go of the clippers without ending the cut: the player looked away. */
  rest(): void;
  /** The mirror: the card's shape drawn over the coat, so the misses show, and a hop from a customer who likes it. */
  reveal(shapeId: string, percent: number): void;
  /** A small picture of the customer as they look now, without the clippers, for the day's row. */
  portrait(px?: number): string;
}

/** Where the chair sits in the canvas: a margin round it, more below, so a tuft can fall out of the coat before it fades. */
const K = 0.84;
const OX = (1 - K) / 2;
const OY = 0.03;

interface Falling {
  sprite: HTMLCanvasElement;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  spin: number;
  turn: number;
  age: number;
}

export function createChairView(
  canvas: HTMLCanvasElement,
  opts: { seed: number; coat: number; calm?: boolean; onCut?: (grid: Grid, tufts: Tuft[], cleared: number) => void },
): ChairView {
  const ctx = canvas.getContext('2d')!;
  const grid = coatOf(opts.seed);
  const colours = COATS[opts.coat % COATS.length];
  const random = rng(opts.seed ^ 0x9e3779b9);

  // The grid as a small picture, one pixel a cell, and the coat at the screen's size.
  const small = document.createElement('canvas');
  small.width = small.height = N;
  const smallCtx = small.getContext('2d')!;
  const pixels = smallCtx.createImageData(N, N);
  const coat = document.createElement('canvas');
  const coatCtx = coat.getContext('2d')!;
  // The whole fur with nothing cut away: drawn once a size, then only masked. Drawing its 1,500 strands
  // again on every cut took about 100 ms on a slow machine, and the clippers lagged behind the finger.
  const fur = document.createElement('canvas');

  // Strands of fur, laid once: each points away from the face, a little askew.
  const strands = Array.from({ length: 1500 }, () => {
    const a = random() * Math.PI * 2;
    const d = 0.1 + Math.sqrt(random()) * 0.4;
    const lean = a + (random() - 0.5) * 0.9;
    return { x: FACE.x + Math.cos(a) * d, y: FACE.y + Math.sin(a) * d, dx: Math.cos(lean), dy: Math.sin(lean), len: 0.02 + random() * 0.03, light: random() < 0.45 };
  });

  let size = 0;
  let dirty = true;
  let frozen = false;
  let pointer = { x: 0.5, y: 0.2, down: false, seen: false };
  let last: { x: number; y: number } | null = null;
  let falling: Falling[] = [];
  let raf = 0;
  let then = performance.now();
  let clock = 0;
  let flinch = 0;
  /** The card's outline over the coat once the mirror is up, when it went up, and how happy the customer is (0 to 1). */
  let outline: HTMLCanvasElement | null = null;
  let shownAt = 0;
  let joy = 0;

  function resize() {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const px = Math.max(64, Math.round(Math.min(box.width, box.height) * dpr));
    if (px === size) return;
    size = px;
    canvas.width = canvas.height = px;
    coat.width = coat.height = px;
    paintFur();
    dirty = true;
  }

  function soften(target: CanvasRenderingContext2D, source: HTMLCanvasElement, w: number, h: number) {
    // Scaled up with smoothing, a cell's edge becomes a soft slope; drawing the picture over
    // itself steepens the slope into a rounded, slightly fuzzy edge. Works in every browser.
    target.imageSmoothingEnabled = true;
    target.imageSmoothingQuality = 'high';
    target.globalCompositeOperation = 'source-over';
    target.drawImage(source, 0, 0, w, h);
    for (let i = 0; i < 2; i++) target.drawImage(target.canvas, 0, 0);
  }

  /** The body, lit from the upper left, and its strands. */
  function paintFur() {
    fur.width = fur.height = size;
    const c = fur.getContext('2d')!;
    const light = c.createRadialGradient(size * 0.38, size * 0.32, size * 0.05, size * 0.5, size * 0.5, size * 0.55);
    light.addColorStop(0, colours.shine);
    light.addColorStop(0.45, colours.body);
    light.addColorStop(1, colours.shade);
    c.fillStyle = light;
    c.fillRect(0, 0, size, size);
    c.lineCap = 'round';
    c.lineWidth = Math.max(1, size / 260);
    for (const s of strands) {
      c.strokeStyle = s.light ? colours.shine : colours.shade;
      c.globalAlpha = s.light ? 0.5 : 0.42;
      c.beginPath();
      c.moveTo(s.x * size, s.y * size);
      c.quadraticCurveTo((s.x + s.dx * s.len * 0.5 + s.dy * 0.008) * size, (s.y + s.dy * s.len * 0.5 - s.dx * 0.008) * size, (s.x + s.dx * s.len) * size, (s.y + s.dy * s.len) * size);
      c.stroke();
    }
  }

  /** The coat as it is now: the cells that are left, softened, with the fur showing only there. */
  function paintCoat() {
    feather(pixels.data, N, N, (i, j) => grid[j * N + i]);
    smallCtx.putImageData(pixels, 0, 0);
    coatCtx.clearRect(0, 0, size, size);
    soften(coatCtx, small, size, size);
    coatCtx.globalCompositeOperation = 'source-in';
    coatCtx.drawImage(fur, 0, 0);
    coatCtx.globalCompositeOperation = 'source-over';
    dirty = false;
  }

  /** A picture of the cells that just fell, to drop as one tuft. */
  function spriteOf(before: Grid, t: Tuft): Falling {
    const i0 = Math.max(0, Math.floor(t.left * N) - 1);
    const j0 = Math.max(0, Math.floor(t.top * N) - 1);
    const w = Math.min(N, Math.ceil(t.right * N) + 1) - i0;
    const h = Math.min(N, Math.ceil(t.bottom * N) + 1) - j0;
    const cells = document.createElement('canvas');
    cells.width = w;
    cells.height = h;
    const cctx = cells.getContext('2d')!;
    const data = cctx.createImageData(w, h);
    feather(data.data, w, h, (i, j) => {
      const k = (j0 + j) * N + i0 + i;
      return before[k] && !grid[k] ? 1 : 0;
    });
    cctx.putImageData(data, 0, 0);
    const scale = size / N;
    const sprite = document.createElement('canvas');
    sprite.width = Math.max(1, Math.round(w * scale));
    sprite.height = Math.max(1, Math.round(h * scale));
    const sctx = sprite.getContext('2d')!;
    soften(sctx, cells, sprite.width, sprite.height);
    sctx.globalCompositeOperation = 'source-in';
    const tint = sctx.createLinearGradient(0, 0, sprite.width, sprite.height);
    tint.addColorStop(0, colours.body);
    tint.addColorStop(1, colours.shade);
    sctx.fillStyle = tint;
    sctx.fillRect(0, 0, sprite.width, sprite.height);
    const away = Math.sign(t.x - FACE.x) || 1;
    return { sprite, x: (i0 + w / 2) / N, y: (j0 + h / 2) / N, w: w / N, h: h / N, vx: away * (0.03 + random() * 0.06), vy: -0.1 - random() * 0.08, spin: away * (0.4 + random() * 1.2), turn: 0, age: 0 };
  }

  function clip(x: number, y: number) {
    if (frozen) return;
    const from = last ?? { x, y };
    const before = grid.slice();
    const cleared = cutStroke(grid, from.x, from.y, x, y);
    last = { x, y };
    if (!cleared) return;
    const tufts = shed(grid);
    // Big tufts drop as pieces; the snippings under the clippers fly off as flecks.
    for (const t of tufts.slice(0, 8)) if (t.cells >= 6) falling.push(spriteOf(before, t));
    if (!opts.calm) {
      for (let i = 0; i < Math.min(4, Math.ceil(cleared / 6)); i++) {
        const fleck = document.createElement('canvas');
        fleck.width = fleck.height = Math.max(4, Math.round(size / 70));
        const f = fleck.getContext('2d')!;
        f.fillStyle = random() < 0.5 ? colours.body : colours.shade;
        f.beginPath();
        f.ellipse(fleck.width / 2, fleck.height / 2, fleck.width / 2, fleck.width / 4, 0, 0, Math.PI * 2);
        f.fill();
        falling.push({ sprite: fleck, x, y, w: 0.016, h: 0.016, vx: (random() - 0.5) * 0.5, vy: -0.25 - random() * 0.3, spin: (random() - 0.5) * 14, turn: random() * 6, age: 0 });
      }
    }
    if (tufts.length && tufts[0].cells > 60) flinch = 1;
    dirty = true;
    opts.onCut?.(grid, tufts, cleared);
  }

  const place = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width - OX) / K, y: ((e.clientY - box.top) / box.height - OY) / K };
  };
  // Keys: the arrows move the clippers, the space bar holds them down.
  const held = { x: 0, y: 0, space: false };
  const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const onKey = (e: KeyboardEvent) => {
    const down = e.type === 'keydown';
    delete canvas.dataset.hand;
    const arrow = ARROWS[e.key];
    if (arrow) {
      if (down) {
        if (arrow[0]) held.x = arrow[0];
        if (arrow[1]) held.y = arrow[1];
      } else {
        if (arrow[0] && held.x === arrow[0]) held.x = 0;
        if (arrow[1] && held.y === arrow[1]) held.y = 0;
      }
    } else if (e.key === ' ') {
      held.space = down;
      if (!down) last = null;
    } else return;
    if (!pointer.seen) pointer = { ...pointer, seen: true };
    e.preventDefault();
  };
  const onBlur = () => {
    held.x = held.y = 0;
    held.space = false;
  };
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', onKey);
  canvas.addEventListener('keyup', onKey);
  canvas.addEventListener('blur', onBlur);
  const onDown = (e: PointerEvent) => {
    canvas.setPointerCapture?.(e.pointerId);
    // preventDefault() below keeps the page still, but also keeps the focus away: take it here, or a game
    // in a frame has no keys and never hears that the player left (window blur).
    canvas.dataset.hand = '';
    canvas.focus({ preventScroll: true });
    const p = place(e);
    pointer = { ...p, down: true, seen: true };
    last = null;
    clip(p.x, p.y);
    e.preventDefault();
  };
  const onMove = (e: PointerEvent) => {
    const p = place(e);
    pointer = { ...pointer, ...p, seen: true };
    if (pointer.down) clip(p.x, p.y);
  };
  const onUp = () => {
    pointer.down = false;
    last = null;
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.style.touchAction = 'none';

  /** The face. `still` draws it looking out, smiling, for the day's row of portraits. */
  function face(c: CanvasRenderingContext2D, S: number, still = false) {
    const cx = FACE.x * S;
    const cy = FACE.y * S;
    const dx = still ? 0 : pointer.x - FACE.x;
    const dy = still ? 0.3 : pointer.y - FACE.y;
    const far = Math.hypot(dx, dy) || 1;
    const near = pointer.seen && !still && !frozen ? Math.max(0, 1 - (far - FACE.r) / 0.22) : 0; // 1 when the clippers are at the face
    const fl = still ? 0 : flinch;
    const blink = !still && !opts.calm && clock % 3.7 < 0.12;
    for (const side of [-1, 1]) {
      const ex = cx + side * 0.047 * S;
      const ey = cy - 0.018 * S;
      const r = (0.034 + near * 0.006 + fl * 0.006) * S;
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(ex, ey, r, blink ? r * 0.12 : r, 0, 0, Math.PI * 2);
      c.fill();
      if (!blink) {
        c.fillStyle = '#1d1b2e';
        c.beginPath();
        c.arc(ex + (dx / far) * r * 0.42, ey + (dy / far) * r * 0.42, r * (0.5 - near * 0.12), 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(ex + (dx / far) * r * 0.42 - r * 0.16, ey + (dy / far) * r * 0.42 - r * 0.18, r * 0.13, 0, Math.PI * 2);
        c.fill();
      }
    }
    // The mouth: a small smile that turns into an "o" as the clippers come near or a big tuft drops.
    const worry = Math.max(near, fl);
    c.strokeStyle = '#1d1b2e';
    c.fillStyle = '#1d1b2e';
    c.lineWidth = S * 0.008;
    c.lineCap = 'round';
    c.beginPath();
    if (worry > 0.55) {
      c.ellipse(cx, cy + 0.058 * S, 0.014 * S, (0.012 + worry * 0.012) * S, 0, 0, Math.PI * 2);
      c.fill();
    } else {
      c.arc(cx, cy + 0.035 * S, 0.03 * S, Math.PI * (0.2 + worry * 0.2), Math.PI * (0.8 - worry * 0.2));
      c.stroke();
    }
  }

  function clippers(S: number) {
    if (!pointer.seen || frozen) return;
    const x = pointer.x * S;
    const y = pointer.y * S;
    const r = CLIPPERS * S;
    const buzz = pointer.down && !opts.calm ? Math.sin(clock * 90) * S * 0.0025 : 0;
    ctx.save();
    ctx.translate(x + buzz, y);
    ctx.rotate(-0.5);
    // The handle, up and away from the blade, then the blade's ring: what it cuts is the ring.
    // roundRect is missing in Safari before 16: a plain rectangle there.
    const block = (x0: number, y0: number, w: number, h: number, corner: number) => {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x0, y0, w, h, corner);
      else ctx.rect(x0, y0, w, h);
      ctx.fill();
    };
    ctx.fillStyle = '#2b2d42';
    block(-r * 0.55, -r * 3.4, r * 1.1, r * 2.9, r * 0.45);
    ctx.fillStyle = '#ef476f';
    block(-r * 0.3, -r * 2.9, r * 0.6, r * 0.9, r * 0.25);
    ctx.restore();
    ctx.strokeStyle = pointer.down ? '#ffffff' : 'rgba(255,255,255,0.75)';
    ctx.lineWidth = S * 0.006;
    ctx.beginPath();
    ctx.arc(x + buzz, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(29,27,46,0.55)';
    ctx.lineWidth = S * 0.002;
    ctx.beginPath();
    ctx.arc(x + buzz, y, r + S * 0.004, 0, Math.PI * 2);
    ctx.stroke();
  }

  function frame(now: number) {
    const dt = Math.max(0, Math.min(0.05, (now - then) / 1000));
    then = now;
    clock += dt;
    flinch = Math.max(0, flinch - dt * 1.6);
    resize();
    if ((held.x || held.y || held.space) && !frozen) {
      const step = 0.55 * dt;
      const len = Math.hypot(held.x, held.y) || 1;
      pointer.x = Math.max(0, Math.min(1, pointer.x + (held.x / len) * step));
      pointer.y = Math.max(0, Math.min(1, pointer.y + (held.y / len) * step));
      if (held.space) clip(pointer.x, pointer.y);
    }
    if (dirty) paintCoat();
    const S = size;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, S, S);
    ctx.setTransform(K, 0, 0, K, OX * S, OY * S);
    // A soft shadow under the customer, then the coat, breathing a little.
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath();
    ctx.ellipse(S * 0.5, S * 0.93, S * 0.3, S * 0.035, 0, 0, Math.PI * 2);
    ctx.fill();
    // In the mirror: two hops from a happy customer, higher the better the cut, a sag from the others.
    const since = outline ? clock - shownAt : 0;
    const hopping = outline && joy > 0 && !opts.calm && since > 0.25 && since < 1.45;
    const hop = hopping ? Math.abs(Math.sin(((since - 0.25) / 0.6) * Math.PI)) * joy * 0.055 * (since < 0.85 ? 1 : 0.55) : 0;
    const sag = outline && joy === 0 && !opts.calm ? Math.min(1, since * 2) * 0.025 : 0;
    const breath = (opts.calm ? 1 : 1 + Math.sin(clock * 2.2) * 0.006 + flinch * 0.012) + sag - hop * 0.35;
    ctx.save();
    ctx.translate(S * 0.5, S * (0.5 - hop + sag * 0.8));
    ctx.scale(breath, 2 - breath);
    ctx.translate(-S * 0.5, -S * 0.5);
    ctx.drawImage(coat, 0, 0);
    face(ctx, S);
    if (outline) {
      ctx.globalAlpha = opts.calm ? 1 : Math.min(1, since / 0.3);
      ctx.drawImage(outline, 0, 0, S, S);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    falling = falling.filter((f) => f.age < 0.85);
    for (const f of falling) {
      f.age += dt;
      f.vy += 1.9 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.turn += f.spin * dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, 1.7 - f.age * 2));
      ctx.translate(f.x * S, f.y * S);
      ctx.rotate(opts.calm ? 0 : f.turn);
      ctx.drawImage(f.sprite, (-f.w / 2) * S, (-f.h / 2) * S, f.w * S, f.h * S);
      ctx.restore();
    }
    clippers(S);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  return {
    grid,
    freeze() {
      frozen = true;
      pointer.down = false;
      onBlur();
    },
    rest() {
      pointer.down = false;
      last = null;
      onBlur();
    },
    reveal(shapeId: string, percent: number) {
      outline = outlineOf(shapeId, Math.max(320, size));
      shownAt = clock;
      joy = percent >= 75 ? Math.min(1, 0.45 + (percent - 75) / 35) : 0;
    },
    portrait(px = 160) {
      // The coat and a smiling face, without the clippers or anything falling.
      if (!size) resize();
      if (dirty) paintCoat();
      const out = document.createElement('canvas');
      out.width = out.height = size;
      const o = out.getContext('2d')!;
      o.drawImage(coat, 0, 0);
      face(o, size, true);
      const small = document.createElement('canvas');
      small.width = small.height = px;
      const s = small.getContext('2d')!;
      s.imageSmoothingQuality = 'high';
      s.drawImage(out, 0, 0, px, px);
      return small.toDataURL('image/png');
    },
    destroy() {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('keydown', onKey);
      canvas.removeEventListener('keyup', onKey);
      canvas.removeEventListener('blur', onBlur);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    },
  };
}
