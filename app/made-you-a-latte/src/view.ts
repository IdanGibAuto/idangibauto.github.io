// Made You a Latte: the picture. A real cup on a table by a window, seen from straight
// above (look A of the brief): linen in the light theme, walnut under a lamp in the dark.
//
// What never changes between frames (the table, the saucer, the cup, the crema) is baked
// once per size into two layers; a frame only draws the milk's outlines, the sip's rings
// and the note. No ctx.filter anywhere: a blur on every frame is what a phone can't
// afford, and Safari has none. Soft edges are wide faint strokes under the milk.
import { CUP, rng, type Ink } from './latte';

export interface Look {
  table: [string, string];
  pool: string;
  shade: string;
  sau: [string, string, string];
  sspeck: string;
  cer: [string, string, string];
  milk: string;
  seam: string;
  halo: string;
  note: string;
  grain: [number, number, number];
}

const LIGHT: Look = {
  table: ['#efe4d2', '#e2d3bb'],
  pool: 'rgba(255,250,235,.75)',
  shade: 'rgba(84,58,30,.34)',
  sau: ['#4a6f9c', '#2f4f78', '#1e3556'],
  sspeck: 'rgba(215,228,245,.55)',
  cer: ['#fffdf8', '#efe7da', '#d9cdbb'],
  milk: '#fff9ee',
  seam: 'rgba(140,88,44,.62)',
  halo: 'rgba(232,196,150,1)',
  note: '#6a4324',
  grain: [110, 80, 50],
};
const DARK: Look = {
  table: ['#2b211a', '#1b1410'],
  pool: 'rgba(255,196,120,.2)',
  shade: 'rgba(0,0,0,.6)',
  sau: ['#44689a', '#294872', '#172c49'],
  sspeck: 'rgba(205,220,240,.5)',
  cer: ['#f4eee3', '#d9cfbf', '#a99b86'],
  milk: '#fff6e6',
  seam: 'rgba(120,74,36,.66)',
  halo: 'rgba(224,186,140,1)',
  note: '#6a4324',
  grain: [255, 220, 180],
};

/** The crema of each cup of the week: middle, body, at the wall. Only the ground changes; the milk never does. */
export const CREMAS: [string, string, string][] = [
  ['#a8733f', '#85522a', '#5a3519'], // flat white
  ['#7d9b45', '#5c7a2c', '#3c5419'], // matcha
  ['#6b4130', '#4a2a1c', '#2e180f'], // cocoa
  ['#dd7f92', '#c9576e', '#96354b'], // strawberry milk
  ['#cf9440', '#b5721a', '#7e4c0c'], // chai
  ['#7c7a80', '#5b5a60', '#38373c'], // black sesame
  ['#cf9550', '#b8762e', '#7f4c15'], // caramel
];

export interface Frame {
  inks: Ink[];
  /** 0 a full cup … 1 drunk to the bottom. */
  sip?: number;
  /** Levels where a sip ended: each leaves a ring of foam on the wall. */
  rings?: number[];
  /** The note on the cup's floor, and how many of its letters are written (Infinity: all). */
  note?: string;
  letters?: number;
  /** The ghost finger, in cup units, and how firmly it presses (0..1). */
  ghost?: [number, number] | null;
  ghostDown?: number;
  /** A ring where the keyboard's cursor is. */
  cursor?: [number, number] | null;
  /** The cup slides off to the side: -1 off to the left … 0 in place … 1 off to the right. */
  slide?: number;
  /** The milk sinks away (the demo, before it starts again): 0 there … 1 gone. */
  fade?: number;
  /** A small turn on the saucer when served: 0..1. */
  turn?: number;
  /** The cup leans toward the one who sips: 0..1. */
  lean?: number;
  /** Warm light on the table when the note comes up: 0..1. */
  glow?: number;
  /** Steam over the cup, 0..1, and the clock it drifts by (seconds). Drawn only while it moves. */
  steam?: number;
  time?: number;
}

export interface CupView {
  /** Fits the canvas to its box; call when the box changes. */
  resize(): void;
  draw(f: Frame): void;
  /** A point on the page (client pixels) in cup units, and whether it is on the coffee. */
  toCup(clientX: number, clientY: number): { x: number; y: number; on: boolean };
  /** The cup's radius on the page, in CSS pixels. */
  radius(): number;
  setLook(dark: boolean, special: number): void;
}

function grain(w: number, h: number, seed: number, alpha: number, tone: [number, number, number]): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  const im = g.createImageData(w, h);
  const r = rng(seed);
  for (let i = 0; i < w * h; i++) {
    const v = r();
    im.data[i * 4] = tone[0];
    im.data[i * 4 + 1] = tone[1];
    im.data[i * 4 + 2] = tone[2];
    im.data[i * 4 + 3] = v * v * alpha;
  }
  g.putImageData(im, 0, 0);
  return c;
}

export function createCupView(canvas: HTMLCanvasElement, opts: { dark: boolean; special: number }): CupView {
  const g = canvas.getContext('2d')!;
  let dark = opts.dark;
  let special = opts.special;
  let W = 0;
  let H = 0;
  let dpr = 1;
  let R = 100;
  let cx = 0;
  let cy = 0;
  let back: HTMLCanvasElement | null = null; // the table (no cup): what is left when the cup slides off
  let cup: HTMLCanvasElement | null = null; // saucer, cup, the inside's wall and floor; square, 3.6 R wide
  let crema: HTMLCanvasElement | null = null; // the coffee's surface, 2 R wide
  let wisp: HTMLCanvasElement | null = null; // one soft blob of steam
  const L = () => (dark ? DARK : LIGHT);
  const circle = (q: CanvasRenderingContext2D, x: number, y: number, r: number) => {
    q.beginPath();
    q.arc(x, y, r, 0, Math.PI * 2);
  };
  const layer = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * dpr));
    c.height = Math.max(1, Math.round(h * dpr));
    const q = c.getContext('2d')!;
    q.setTransform(dpr, 0, 0, dpr, 0, 0);
    return [c, q];
  };

  function bake(): void {
    const k = L();
    // one wisp of steam: a soft white blob, baked once
    if (!wisp) {
      wisp = document.createElement('canvas');
      wisp.width = wisp.height = 96;
      const s = wisp.getContext('2d')!;
      const sg = s.createRadialGradient(48, 48, 0, 48, 48, 48);
      sg.addColorStop(0, 'rgba(255,255,255,.55)');
      sg.addColorStop(0.5, 'rgba(255,255,255,.2)');
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      s.fillStyle = sg;
      s.fillRect(0, 0, 96, 96);
    }
    // the table
    let q: CanvasRenderingContext2D;
    [back, q] = layer(W, H);
    const tg = q.createLinearGradient(0, 0, W, H);
    tg.addColorStop(0, k.table[0]);
    tg.addColorStop(1, k.table[1]);
    q.fillStyle = tg;
    q.fillRect(0, 0, W, H);
    const pg = q.createRadialGradient(cx - R * 1.1, cy - R * 1.5, 0, cx - R * 1.1, cy - R * 1.5, R * 3.4);
    pg.addColorStop(0, k.pool);
    pg.addColorStop(1, 'rgba(255,255,255,0)');
    q.fillStyle = pg;
    q.fillRect(0, 0, W, H);
    if (!dark) {
      // the window's bars, as a soft shadow across the linen
      q.save();
      q.globalAlpha = 0.1;
      q.fillStyle = '#6b4a2a';
      q.translate(cx + R * 2.2, cy - R * 2.6);
      q.rotate(0.5);
      for (let i = 0; i < 5; i++) q.fillRect(-R * 4, i * R * 0.5, R * 8, R * 0.16);
      q.restore();
    }
    q.drawImage(grain(Math.ceil(W), Math.ceil(H), 7, 26, k.grain), 0, 0, W, H);

    // the saucer and the cup, on a square of their own so they can slide and turn
    const S = R * 3.6;
    const o = S / 2;
    [cup, q] = layer(S, S);
    q.save();
    q.shadowColor = k.shade;
    q.shadowBlur = R * 0.32 * dpr;
    q.shadowOffsetX = R * 0.14 * dpr;
    q.shadowOffsetY = R * 0.2 * dpr;
    circle(q, o, o, R * 1.5);
    q.fillStyle = k.sau[1];
    q.fill();
    q.restore();
    let cg: CanvasGradient = q.createRadialGradient(o - R * 0.5, o - R * 0.6, R * 0.2, o, o, R * 1.5);
    cg.addColorStop(0, k.sau[0]);
    cg.addColorStop(0.8, k.sau[1]);
    cg.addColorStop(1, k.sau[2]);
    circle(q, o, o, R * 1.5);
    q.fillStyle = cg;
    q.fill();
    q.save();
    circle(q, o, o, R * 1.5);
    q.clip();
    const r0 = rng(11);
    q.fillStyle = k.sspeck;
    for (let i = 0; i < 150; i++) {
      const a = r0() * 7;
      const d = Math.sqrt(r0()) * R * 1.5;
      const z = 0.35 + r0() * 0.9;
      q.globalAlpha = 0.25 + r0() * 0.5;
      circle(q, o + Math.cos(a) * d, o + Math.sin(a) * d, z);
      q.fill();
    }
    q.restore();
    q.strokeStyle = 'rgba(10,20,40,.35)';
    q.lineWidth = 1;
    circle(q, o, o, R * 1.24);
    q.stroke();
    q.strokeStyle = 'rgba(190,215,245,.4)';
    circle(q, o - 0.6, o - 0.8, R * 1.245);
    q.stroke();
    q.strokeStyle = 'rgba(200,222,250,.5)';
    q.lineWidth = R * 0.014;
    q.beginPath();
    q.arc(o, o, R * 1.47, Math.PI * 1.02, Math.PI * 1.5);
    q.stroke();
    // the cup's shadow on the saucer, its handle, its rim
    q.save();
    q.shadowColor = k.shade;
    q.shadowBlur = R * 0.2 * dpr;
    q.shadowOffsetX = R * 0.1 * dpr;
    q.shadowOffsetY = R * 0.14 * dpr;
    circle(q, o, o, R * 1.06);
    q.fillStyle = k.cer[1];
    q.fill();
    q.restore();
    q.save();
    q.translate(o, o);
    q.rotate(0.62);
    q.shadowColor = k.shade;
    q.shadowBlur = R * 0.12 * dpr;
    q.shadowOffsetX = R * 0.05 * dpr;
    q.shadowOffsetY = R * 0.08 * dpr;
    const hg = q.createLinearGradient(0, -R * 0.2, 0, R * 0.2);
    hg.addColorStop(0, k.sau[0]);
    hg.addColorStop(1, k.sau[2]);
    q.fillStyle = hg;
    q.beginPath();
    q.roundRect(R * 0.92, -R * 0.16, R * 0.52, R * 0.32, R * 0.15);
    q.fill();
    q.restore();
    cg = q.createLinearGradient(o - R, o - R, o + R, o + R);
    cg.addColorStop(0, k.cer[0]);
    cg.addColorStop(0.55, k.cer[1]);
    cg.addColorStop(1, k.cer[2]);
    circle(q, o, o, R * 1.085);
    q.fillStyle = cg;
    q.fill();
    q.strokeStyle = 'rgba(255,255,255,.9)';
    q.lineWidth = R * 0.02;
    q.beginPath();
    q.arc(o, o, R * 1.06, Math.PI * 1.05, Math.PI * 1.55);
    q.stroke();
    // inside the cup: the wall and the floor, seen when the level drops
    cg = q.createRadialGradient(o + R * 0.25, o + R * 0.3, R * 0.1, o, o, R);
    cg.addColorStop(0, '#fbf6ec');
    cg.addColorStop(0.55, '#eee4d3');
    cg.addColorStop(1, '#cdbfa8');
    circle(q, o, o, R);
    q.fillStyle = cg;
    q.fill();
    q.strokeStyle = 'rgba(90,66,40,.35)';
    q.lineWidth = 1;
    circle(q, o, o, R);
    q.stroke();

    // the coffee's surface: crema, mottled, fine bubbles at the rim
    const c3 = CREMAS[special] ?? CREMAS[0];
    [crema, q] = layer(R * 2, R * 2);
    q.save();
    circle(q, R, R, R);
    q.clip();
    cg = q.createRadialGradient(R * 0.85, R * 0.8, R * 0.05, R, R, R);
    cg.addColorStop(0, c3[0]);
    cg.addColorStop(0.62, c3[1]);
    cg.addColorStop(1, c3[2]);
    q.fillStyle = cg;
    q.fillRect(0, 0, R * 2, R * 2);
    const r1 = rng(3);
    for (let i = 0; i < 60; i++) {
      const a = r1() * 7;
      const d = Math.sqrt(r1()) * R;
      const z = R * (0.06 + r1() * 0.16);
      const x = R + Math.cos(a) * d;
      const y = R + Math.sin(a) * d;
      const al = 0.05 + r1() * 0.07;
      const tone = r1() < 0.5 ? '255,214,160' : '40,20,8';
      const mg = q.createRadialGradient(x, y, 0, x, y, z);
      mg.addColorStop(0, `rgba(${tone},${al})`);
      mg.addColorStop(1, `rgba(${tone},0)`);
      q.fillStyle = mg;
      circle(q, x, y, z);
      q.fill();
    }
    for (let i = 0; i < 70; i++) {
      const a = r1() * 7;
      const d = R * (0.86 + r1() * 0.12);
      q.globalAlpha = 0.12 + r1() * 0.2;
      q.fillStyle = '#f1d3a8';
      circle(q, R + Math.cos(a) * d, R + Math.sin(a) * d, 0.4 + r1() * 0.9);
      q.fill();
    }
    q.globalAlpha = 1;
    q.strokeStyle = 'rgba(255,214,160,.3)';
    q.lineWidth = R * 0.05;
    circle(q, R, R, R * 0.965);
    q.stroke();
    q.restore();
  }

  function resize(): void {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (!w || !h) return;
    if (w === W && h === H && d === dpr && back) return;
    W = w;
    H = h;
    dpr = d;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    // On a phone the cup's radius is 30% of the stage's width; a low stage (the note's screen) is ruled by its height.
    R = Math.max(40, Math.min(W * 0.3, H * 0.318, 230));
    cx = W / 2;
    cy = H * 0.52;
    bake();
  }

  function draw(f: Frame): void {
    if (!back || !cup || !crema) resize();
    if (!back || !cup || !crema) return;
    const k = L();
    const sip = Math.min(1, Math.max(0, f.sip ?? 0));
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalAlpha = 1;
    g.drawImage(back, 0, 0, W, H);
    const slide = f.slide ?? 0;
    const ox = cx + slide * (W / 2 + R * 1.9);
    const S = R * 3.6;
    const glow = Math.min(1, Math.max(0, f.glow ?? 0));
    if (glow > 0) {
      // the note is found: warm light blooms on the table round the cup
      const e = 1 - (1 - glow) ** 3;
      const lg = g.createRadialGradient(ox, cy, R * 1.2, ox, cy, R * (1.9 + 1.5 * e));
      lg.addColorStop(0, `rgba(255,206,130,${(dark ? 0.5 : 0.6) * e})`);
      lg.addColorStop(1, 'rgba(255,206,130,0)');
      g.fillStyle = lg;
      g.fillRect(0, 0, W, H);
    }
    g.save();
    g.translate(ox, cy);
    // served: the cup turns a little on its saucer and settles
    if (f.turn) g.rotate(Math.sin(f.turn * Math.PI) * 0.3 * (1 - f.turn * 0.5));
    // sipped: the whole cup leans toward the lip it is drunk from, and comes a little nearer
    const lean = f.lean ?? 0;
    if (lean) {
      const le = lean * lean * (3 - 2 * lean);
      g.translate(R * 0.035 * le, R * 0.05 * le);
      g.scale(1 + 0.025 * le, 1 + 0.025 * le);
    }
    // the note is found: the cup rocks level
    if (glow > 0 && glow < 1) g.rotate(Math.sin(glow * Math.PI * 3) * 0.035 * (1 - glow));
    g.drawImage(cup, -S / 2, -S / 2, S, S);

    // the level drops as the friend sips: the surface shrinks down the wall and slides toward the lip they drink from
    const lv = (v: number) => ({ s: 1 - 0.46 * v, x: R * 0.2 * v, y: R * 0.26 * v });
    g.save();
    circle(g, 0, 0, R);
    g.clip();
    const rr = rng(5);
    for (const ring of f.rings ?? []) {
      const a = lv(ring);
      g.strokeStyle = 'rgba(255,250,240,.95)';
      g.lineCap = 'round';
      for (let t = 0; t < 6.283; t += 0.05) {
        const w = 1.2 + rr() * 3.2;
        const skip = rr() < 0.14;
        const inset = 1.5 + rr() * 2;
        if (skip) continue;
        g.lineWidth = w;
        g.beginPath();
        g.arc(a.x, a.y, Math.max(1, R * a.s - inset), t, t + 0.06);
        g.stroke();
      }
      g.strokeStyle = 'rgba(150,104,60,.3)';
      g.lineWidth = 1;
      circle(g, a.x, a.y, Math.max(1, R * a.s - 5));
      g.stroke();
    }
    const at = lv(sip);
    if (f.note !== undefined && sip > 0.85) {
      // the note, in coffee, on the floor of the cup
      const shown = Array.from(f.note || '♥').slice(0, Math.max(0, Math.floor(f.letters ?? Infinity))).join('');
      g.save();
      g.translate(at.x, at.y);
      g.rotate(-0.06);
      g.globalAlpha = Math.min(1, (sip - 0.85) / 0.15);
      g.fillStyle = 'rgba(122,78,40,.16)';
      circle(g, 0, 0, R * at.s * 0.9);
      g.fill();
      g.fillStyle = k.note;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const all = wrap(f.note || '♥');
      let fs = R * (all.length > 3 ? 0.15 : all.length > 2 ? 0.18 : 0.22);
      const face = `px Caveat, 'Gveret Levin', 'Segoe Print', 'Bradley Hand', cursive`;
      g.font = `700 ${fs}${face}`;
      // wide letters (Japanese, a fallback font) are made smaller until the widest line fits the cup
      const widest = Math.max(...all.map((l) => g.measureText(l.text).width));
      const room = R * at.s * 1.5;
      if (widest > room) {
        fs *= room / widest;
        g.font = `700 ${fs}${face}`;
      }
      let used = 0;
      const total = Array.from(shown).length;
      all.forEach((line, i) => {
        const n = Array.from(line.text).length;
        const part = Array.from(line.text).slice(0, Math.max(0, total - used)).join('');
        used += n + line.gap;
        if (!part) return;
        // each line is written from where the whole line will sit, so letters don't jump as they come;
        // Hebrew and Arabic are written from the right
        const full = g.measureText(line.text).width;
        const rtl = RTL.test(line.text);
        g.direction = rtl ? 'rtl' : 'ltr';
        g.textAlign = rtl ? 'right' : 'left';
        g.fillText(part, rtl ? full / 2 : -full / 2, (i - (all.length - 1) / 2) * fs * 0.95);
      });
      g.restore();
    }
    if (sip < 1) {
      g.save();
      g.globalAlpha = sip > 0.85 ? (1 - sip) / 0.15 : 1;
      circle(g, at.x, at.y, R * at.s);
      g.clip();
      g.drawImage(crema, at.x - R * at.s, at.y - R * at.s, R * 2 * at.s, R * 2 * at.s);
      // milk: a soft edge where it mixes with the crema, then each pour with its seam of crema
      g.save();
      g.translate(at.x, at.y);
      g.scale((R * at.s) / CUP, (R * at.s) / CUP);
      g.translate(-0.5, -0.5);
      g.lineJoin = 'round';
      g.globalAlpha *= 1 - Math.min(1, Math.max(0, f.fade ?? 0));
      // (A soft edge is one wide faint stroke over every third point: wide strokes are what a frame costs.)
      const path = (p: number[], every = 1) => {
        g.beginPath();
        g.moveTo(p[0], p[1]);
        for (let i = 2 * every; i < p.length; i += 2 * every) g.lineTo(p[i], p[i + 1]);
        g.closePath();
      };
      const alpha = g.globalAlpha;
      g.strokeStyle = k.halo;
      g.lineWidth = 0.036;
      g.globalAlpha = alpha * 0.26;
      for (const ink of f.inks) {
        if (ink.pts.length < 24) continue;
        path(ink.pts, 3);
        g.stroke();
      }
      g.globalAlpha = alpha;
      g.fillStyle = k.milk;
      g.strokeStyle = k.seam;
      g.lineWidth = 0.0085;
      for (const ink of f.inks) {
        if (ink.pts.length < 6) continue;
        path(ink.pts);
        g.fill();
        g.stroke();
      }
      g.restore();
      // a sheen across the foam, the wall's shadow on the surface
      const sh = g.createLinearGradient(at.x - R, at.y - R, at.x + R, at.y + R);
      sh.addColorStop(0, 'rgba(40,20,6,.42)');
      sh.addColorStop(0.3, 'rgba(40,20,6,0)');
      sh.addColorStop(0.72, 'rgba(255,240,215,0)');
      sh.addColorStop(1, 'rgba(255,236,205,.16)');
      g.fillStyle = sh;
      g.fillRect(-R, -R, 2 * R, 2 * R);
      g.restore();
      g.globalAlpha = sip > 0.85 ? (1 - sip) / 0.15 : 1;
      g.strokeStyle = 'rgba(60,34,14,.45)';
      g.lineWidth = 1.2;
      circle(g, at.x, at.y, R * at.s);
      g.stroke();
      g.globalAlpha = 1;
    }
    g.restore();

    const mark = (p: [number, number], down: number, ghost: boolean) => {
      const gx = ((p[0] - 0.5) / CUP) * R;
      const gy = ((p[1] - 0.5) / CUP) * R;
      const r = ghost ? 19 - down * 3 : 13;
      // its shadow is a darker ring a little lower: a blurred shadow costs a frame on a slow phone
      circle(g, gx, gy + 2.5, r + 1);
      g.lineWidth = 3;
      g.strokeStyle = 'rgba(0,0,0,.16)';
      g.stroke();
      circle(g, gx, gy, r);
      g.fillStyle = `rgba(255,255,255,${ghost ? 0.3 + down * 0.25 : 0.12})`;
      g.fill();
      circle(g, gx, gy, r);
      g.lineWidth = 2.5;
      g.strokeStyle = 'rgba(255,255,255,.95)';
      g.stroke();
      circle(g, gx, gy, r + 8 - down * 4);
      g.lineWidth = 1.2;
      g.strokeStyle = ghost ? 'rgba(255,255,255,.5)' : 'rgba(30,53,86,.8)';
      g.stroke();
    };
    const steam = Math.min(1, Math.max(0, f.steam ?? 0));
    if (steam > 0 && wisp && slide === 0) {
      // steam: a few soft wisps (one baked sprite) that rise off the cup, away from the light, and thin out
      const t = f.time ?? 0;
      for (let i = 0; i < 5; i++) {
        const u = (t * 0.11 + i * 0.2) % 1;
        const sway = Math.sin(t * 0.7 + i * 2.1) * R * 0.12;
        const x = R * (-0.25 + i * 0.13) + sway + u * R * 0.5;
        const y = R * (0.1 - u * 1.5);
        const z = R * (0.7 + u * 0.9);
        g.globalAlpha = steam * Math.sin(u * Math.PI) * (dark ? 0.2 : 0.3);
        g.drawImage(wisp, x - z / 2, y - z / 2, z, z * 1.3);
      }
      g.globalAlpha = 1;
    }
    if (f.cursor) mark(f.cursor, 0, false);
    if (f.ghost) mark(f.ghost, f.ghostDown ?? 0, true);
    g.restore();
  }

  return {
    resize,
    draw,
    radius: () => R,
    toCup(clientX, clientY) {
      const b = canvas.getBoundingClientRect();
      const x = 0.5 + ((clientX - b.left - cx) / R) * CUP;
      const y = 0.5 + ((clientY - b.top - cy) / R) * CUP;
      return { x, y, on: Math.hypot(x - 0.5, y - 0.5) <= CUP };
    },
    setLook(d, s) {
      if (d === dark && s === special) return;
      dark = d;
      special = s;
      if (W) bake();
    },
  };
}

const RTL = /[\u0590-\u08ff]/;
/** Letters of languages that don't put spaces between words: a line of them breaks anywhere. */
const SPACELESS = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/;
const LINE = 12;
const LINE_SPACELESS = 8;

/**
 * A note in lines that fit the bottom of a cup: at most 12 letters a line, broken at spaces;
 * a run of Japanese or Chinese, which has no spaces, in even pieces of at most 8.
 * `gap` is 1 where a space was dropped after the line (the reveal counts it as a letter).
 */
export function wrap(text: string): { text: string; gap: number }[] {
  const lines: { text: string; gap: number }[] = [];
  let cur = '';
  const push = (gap: number) => {
    if (cur) lines.push({ text: cur, gap });
    cur = '';
  };
  const words = text.split(' ');
  words.forEach((w, at) => {
    const letters = Array.from(w);
    if (SPACELESS.test(w) && letters.length > LINE_SPACELESS) {
      push(1);
      const pieces = Math.ceil(letters.length / LINE_SPACELESS);
      const size = Math.ceil(letters.length / pieces);
      for (let i = 0; i < pieces; i++) {
        cur = letters.slice(i * size, (i + 1) * size).join('');
        if (i < pieces - 1) push(0);
      }
      return;
    }
    if ((cur + ' ' + w).trim().length > LINE && cur) {
      push(1);
      cur = w;
    } else cur = (cur + ' ' + w).trim();
    void at;
  });
  push(0);
  if (!lines.length) lines.push({ text: '', gap: 0 });
  lines[lines.length - 1].gap = 0;
  return lines;
}
