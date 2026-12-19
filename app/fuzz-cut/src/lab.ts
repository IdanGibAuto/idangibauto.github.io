// The workbench behind lab.html: one customer after another, with the percent shown live
// (the game itself will show it only in the mirror, at the end). `?day=<seed>&n=<0 to 4>` picks one.
import { N, dayOf, mirror, shapeOf, targetOf, tipFor, wordsFor } from './chair';
import { COATS, createChairView, feather, type ChairView } from './view';

const params = new URLSearchParams(location.search);
const day = dayOf(Number(params.get('day') ?? 7));
let n = Number(params.get('n') ?? 0) % day.length;
let view: ChairView | null = null;

const $ = (id: string) => document.getElementById(id)!;

function card(shapeId: string, colour: string) {
  const canvas = $('card') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const target = targetOf(shapeOf(shapeId));
  const small = document.createElement('canvas');
  small.width = small.height = N;
  const sctx = small.getContext('2d')!;
  const data = sctx.createImageData(N, N);
  feather(data.data, N, N, (i, j) => target[j * N + i]);
  sctx.putImageData(data, 0, 0);
  ctx.clearRect(0, 0, 300, 300);
  ctx.globalCompositeOperation = 'source-over';
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(small, 0, 0, 300, 300);
  for (let i = 0; i < 2; i++) ctx.drawImage(canvas, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, 300, 300);
  ctx.globalCompositeOperation = 'source-over';
}

function seat() {
  view?.destroy();
  const c = day[n];
  const shape = shapeOf(c.shape);
  const target = targetOf(shape);
  $('who').textContent = `${c.name} would like: ${shape.name} (${c.seconds} s)`;
  card(c.shape, COATS[c.coat].shade);
  const say = (grid: Uint8Array) => {
    const v = mirror(grid, target);
    $('percent').textContent = `${v.percent}% ${shape.name}`;
    $('words').textContent = `${wordsFor(v)} (${tipFor(v.percent)} coins)`;
  };
  view = createChairView($('chair') as HTMLCanvasElement, { seed: c.seed, coat: c.coat, calm: params.has('calm'), onCut: say });
  say(view.grid);
}

$('next').addEventListener('click', () => {
  n = (n + 1) % day.length;
  seat();
});
seat();
