// The pop-up card in 3D (three.js): a paper card on a cloth, lit by one warm lamp.
// Opening it lifts the back page, and the paper-cut layers glued between the
// pages stand up with it, each casting a real shadow on the ones behind. Paper
// confetti (or snow) flies out and settles on the cloth.
//
// Loaded with import() by PopupStage.tsx once the page is up, so the first
// screen doesn't wait for it. All art is drawn in code (art.ts).
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  CircleGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Fog,
  Group,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  Scene,
  SpotLight,
  Vector3,
  WebGLRenderer,
  type Material,
  type Texture,
} from 'three';
import { CARD, LAYER_Z, drawBackdrop, drawCover, drawGround, drawLayer, fontsReady, sceneOf } from './art';
import { coverLook } from './look';

export interface PopupOptions {
  occasion: string;
  cover: string;
  title: string;
  /** Start open (standing) rather than closed on the cloth. */
  open: boolean;
  /** No camera moves or flying paper: jumps straight to each state. */
  calm: boolean;
  /** Pixels at the bottom of the canvas that the page covers: the card is framed above them. */
  inset?: number;
}

export interface Popup {
  /** Opens (true) or closes the card. Resolves when the move ends. */
  setOpen(open: boolean, opts?: { burst?: boolean }): Promise<void>;
  /** Folds the card, changes its look and opens it again (when it was open). */
  setDesign(design: { occasion?: string; cover?: string; title?: string }): Promise<void>;
  /** Turns the view a little: x and y from -1 to 1. */
  look(x: number, y: number): void;
  /** Moves the card up to clear a strip the page now covers (see PopupOptions.inset). */
  setInset(px: number): void;
  resize(): void;
  /** Stops drawing while the card is off screen or the page is hidden. */
  pause(paused: boolean): void;
  dispose(): void;
}

const OPEN_ANGLE = (96 / 180) * Math.PI;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function texture(canvas: HTMLCanvasElement, renderer: WebGLRenderer): CanvasTexture {
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}

/** A cloth to lay the card on: a fine woven grain, made in code. */
function clothTexture(renderer: WebGLRenderer): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  const img = g.createImageData(256, 256);
  let seed = 9;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const weave = (x % 4 < 2 ? 6 : -6) * (y % 4 < 2 ? 1 : -1);
      const v = 200 + weave + rand() * 40;
      const i = (y * 256 + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(26, 26);
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}

export async function createPopup(canvas: HTMLCanvasElement, options: PopupOptions): Promise<Popup> {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const res = small ? 560 : 820; // texture pixels per card unit
  let design = { occasion: options.occasion, cover: options.cover, title: options.title };
  const calm = options.calm;

  await fontsReady(design.title);

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 60);

  // ---- Light: one warm lamp, a cool fill from the room ----
  const lamp = new SpotLight(0xfff0d8, 85, 0, 0.55, 0.8, 1.6);
  lamp.position.set(-1.9, 4.2, 3.1);
  lamp.target.position.set(0.05, 0.25, -0.2);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(2048, 2048);
  lamp.shadow.camera.near = 2;
  lamp.shadow.camera.far = 10;
  lamp.shadow.bias = -0.0004;
  lamp.shadow.normalBias = 0.01;
  lamp.shadow.radius = 3;
  lamp.shadow.intensity = 0.72;
  scene.add(lamp, lamp.target);
  const fill = new HemisphereLight(0xdfe8ff, 0x3a2a1c, 0.85);
  scene.add(fill);

  // ---- The cloth ----
  const clothMat = new MeshStandardMaterial({ roughness: 1, metalness: 0, map: clothTexture(renderer) });
  clothMat.map!.colorSpace = SRGBColorSpace;
  const cloth = new Mesh(new PlaneGeometry(30, 30), clothMat);
  cloth.rotation.x = -Math.PI / 2;
  cloth.receiveShadow = true;
  scene.add(cloth);

  // ---- The card ----
  // The floor (bottom page) lies on the cloth, its far edge at the fold (z = 0).
  // The back page is hinged at the fold; the layers are hinged across the floor.
  const card = new Group();
  scene.add(card);
  const stock = new MeshStandardMaterial({ color: 0xfbf6ea, roughness: 0.92 });
  const paper = (cut = false) => {
    const m = new MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
    if (cut) {
      m.side = DoubleSide;
      m.alphaTest = 0.5;
    }
    return m;
  };

  const t = CARD.t;
  const floorBody = new Mesh(new BoxGeometry(CARD.w, t, CARD.d), stock);
  floorBody.position.set(0, t / 2, CARD.d / 2);
  floorBody.castShadow = floorBody.receiveShadow = true;
  const groundCanvas = document.createElement('canvas');
  const groundMat = paper();
  const ground = new Mesh(new PlaneGeometry(CARD.w, CARD.d), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, t + 0.0006, CARD.d / 2);
  ground.receiveShadow = true;
  card.add(floorBody, ground);

  const back = new Group(); // hinged at the fold, on top of the floor
  back.position.set(0, t, 0);
  card.add(back);
  const backBody = new Mesh(new BoxGeometry(CARD.w, t, CARD.d), stock);
  // Lift it above the folded layers when closed.
  const stackGap = 0.0035;
  const layersCount = 4;
  const lift = t / 2 + stackGap * (layersCount + 1);
  backBody.position.set(0, lift, CARD.d / 2);
  backBody.castShadow = backBody.receiveShadow = true;
  const coverCanvas = document.createElement('canvas');
  const coverMat = paper();
  const coverFace = new Mesh(new PlaneGeometry(CARD.w, CARD.d), coverMat);
  coverFace.rotation.x = -Math.PI / 2;
  coverFace.position.set(0, lift + t / 2 + 0.0006, CARD.d / 2);
  coverFace.castShadow = true;
  const skyCanvas = document.createElement('canvas');
  const skyMat = paper();
  const skyFace = new Mesh(new PlaneGeometry(CARD.w, CARD.d), skyMat);
  skyFace.rotation.x = Math.PI / 2;
  skyFace.position.set(0, lift - t / 2 - 0.0006, CARD.d / 2);
  skyFace.receiveShadow = true;
  back.add(backBody, coverFace, skyFace);

  interface LayerMesh {
    hinge: Group;
    mesh: Mesh;
    canvas: HTMLCanvasElement;
    mat: MeshStandardMaterial;
  }
  const layers: LayerMesh[] = [];
  for (let i = 0; i < layersCount; i++) {
    const hinge = new Group();
    const canvasL = document.createElement('canvas');
    const mat = paper(true);
    const mesh = new Mesh(new PlaneGeometry(CARD.w, 1), mat);
    mesh.rotation.x = Math.PI / 2;
    mesh.castShadow = mesh.receiveShadow = true;
    hinge.add(mesh);
    card.add(hinge);
    layers.push({ hinge, mesh, canvas: canvasL, mat });
  }

  // ---- Confetti: little squares of paper, or snowflakes ----
  const COUNT = small ? 140 : 220;
  const makeBits = (round: boolean) => {
    const m = new InstancedMesh(
      round ? new CircleGeometry(0.5, 10) : new PlaneGeometry(1, 1),
      new MeshStandardMaterial({ roughness: 0.8, side: DoubleSide }),
      COUNT,
    );
    m.instanceMatrix.setUsage(DynamicDrawUsage);
    m.castShadow = true;
    m.frustumCulled = false;
    m.count = 0;
    scene.add(m);
    return m;
  };
  const squares = makeBits(false);
  const flakes = makeBits(true);
  let bits = squares;
  interface Bit {
    p: Vector3;
    v: Vector3;
    r: Vector3;
    w: Vector3;
    size: [number, number];
    landed: boolean;
    life: number;
  }
  let flying: Bit[] = [];
  let snowing = false;
  const dummy = new Object3D();

  // ---- Drawing the card's faces ----
  let textures: Texture[] = [];
  function paint(): void {
    for (const tex of textures) tex.dispose();
    textures = [];
    const art = sceneOf(design.occasion);
    const look = coverLook(design.cover);
    drawCover(coverCanvas, design.occasion, design.cover, design.title, res);
    drawBackdrop(skyCanvas, design.occasion, design.title, res);
    drawGround(groundCanvas, design.occasion, res * 0.7);
    const mk = (c: HTMLCanvasElement) => {
      const tex = texture(c, renderer);
      textures.push(tex);
      return tex;
    };
    coverMat.map = mk(coverCanvas);
    skyMat.map = mk(skyCanvas);
    groundMat.map = mk(groundCanvas);
    art.layers.forEach((spec, i) => {
      const L = layers[i];
      drawLayer(L.canvas, spec, res, 20 + i);
      L.mat.map = mk(L.canvas);
      L.mesh.scale.set(1, spec.h, 1);
      L.mesh.position.set(0, 0, spec.h / 2);
      L.hinge.position.set(0, t + stackGap * (i + 1), LAYER_Z[i]);
    });
    for (const m of [coverMat, skyMat, groundMat, ...layers.map((l) => l.mat)]) m.needsUpdate = true;
    clothMat.color.set(look.cloth);
    scene.background = new Color(look.room);
    scene.fog = new Fog(look.room, 5.5, 11);
    fill.groundColor.set(look.cloth).multiplyScalar(0.5);
    snowing = Boolean(art.snow);
    squares.count = flakes.count = 0;
    bits = snowing ? flakes : squares;
    const colors = art.confetti.map((c) => new Color(c));
    for (let i = 0; i < COUNT; i++) bits.setColorAt(i, colors[i % colors.length]);
    if (bits.instanceColor) bits.instanceColor.needsUpdate = true;
  }

  function titleOnly(): void {
    drawCover(coverCanvas, design.occasion, design.cover, design.title, res);
    drawBackdrop(skyCanvas, design.occasion, design.title, res);
    if (coverMat.map) coverMat.map.needsUpdate = true;
    if (skyMat.map) skyMat.map.needsUpdate = true;
  }

  paint();

  // ---- State and camera ----
  let angle = options.open ? OPEN_ANGLE : 0; // how open the card is
  let spin = options.open ? 0 : -0.18; // the card's turn on the cloth
  let viewX = 0;
  let viewY = 0;
  let targetX = 0;
  let targetY = 0;
  let width = 1;
  let height = 1;
  /** The height that shows the card: the canvas less what the page covers. */
  let seen = 1;

  function place(): void {
    const k = clamp(angle / OPEN_ANGLE, 0, 1);
    const e = ease(k);
    back.rotation.x = -angle;
    for (const L of layers) L.hinge.rotation.x = -angle;
    card.rotation.y = spin;
    card.position.set(0, 0, -CARD.d / 2 + Math.sin(spin) * 0.1);
    // The lamp follows the card: on the cover when it lies closed, on the scene when it stands.
    lamp.target.position.set(0.05, lerp(0.0, 0.25, e), lerp(0.05, -0.2, e));
    // A closed card lies flat, side-on to the lamp's cone: give it more light so the cover reads.
    lamp.intensity = lerp(140, 85, e);
    // The camera: high above the closed card, low in front of the open one.
    const aspect = width / seen;
    const elev = lerp(1.0, 0.4, e) + viewY * 0.14;
    const azim = lerp(0, 0.3, e) + viewX * 0.45;
    // Fit the card's width (and its height when standing) to the view.
    const vfov = (camera.fov * Math.PI) / 180;
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    const portrait = aspect < 1;
    const needW = lerp(portrait ? 2.35 : 2.15, portrait ? 2.12 : 1.95, e);
    const needH = lerp(1.6, 1.62, e);
    const dist = Math.max(needW / 2 / Math.tan(hfov / 2), needH / 2 / Math.tan(vfov / 2)) + 0.3;
    const target = new Vector3(lerp(0, -0.04, e), lerp(0.02, 0.5, e), lerp(0.05, -0.22, e));
    camera.position.set(
      target.x + Math.sin(azim) * Math.cos(elev) * dist,
      target.y + Math.sin(elev) * dist,
      target.z + Math.cos(azim) * Math.cos(elev) * dist,
    );
    camera.lookAt(target);
  }

  let inset = options.inset ?? 0;
  let insetTarget = inset;

  function frameView(): void {
    seen = Math.max(1, height - Math.min(inset, height * 0.3));
    camera.aspect = width / seen;
    // Frame the card in the part that shows; the covered strip below still draws the cloth.
    camera.setViewOffset(width, seen, 0, 0, width, height);
    camera.updateProjectionMatrix();
  }

  function resize(): void {
    const box = canvas.getBoundingClientRect();
    width = Math.max(1, box.width);
    height = Math.max(1, box.height);
    renderer.setSize(width, height, false);
    frameView();
    dirty = true;
  }

  // ---- Paper in the air ----
  function throwBits(from: Vector3): void {
    flying = [];
    for (let i = 0; i < COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const up = 1.6 + Math.random() * 1.6;
      const out = 0.4 + Math.random() * 1.1;
      flying.push({
        p: from.clone().add(new Vector3((Math.random() - 0.5) * 0.9, Math.random() * 0.2, (Math.random() - 0.5) * 0.3)),
        v: new Vector3(Math.cos(a) * out, up, Math.sin(a) * out * 0.6 + 0.35),
        r: new Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        w: new Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 8),
        size: [0.03 + Math.random() * 0.02, 0.016 + Math.random() * 0.01],
        landed: false,
        life: 0,
      });
    }
    bits.count = COUNT;
  }

  function startSnow(): void {
    flying = [];
    for (let i = 0; i < COUNT; i++) flying.push(flake(true));
    bits.count = COUNT;
  }

  function flake(anywhere: boolean): Bit {
    const s = 0.012 + Math.random() * 0.014;
    return {
      p: new Vector3((Math.random() - 0.5) * 4, anywhere ? Math.random() * 2.6 : 2.4 + Math.random() * 0.4, (Math.random() - 0.5) * 3 - 0.2),
      v: new Vector3(0, -(0.18 + Math.random() * 0.16), 0),
      r: new Vector3(Math.random() * 6, Math.random() * 6, 0),
      w: new Vector3(Math.random() * 2, Math.random() * 2, 0),
      size: [s, s],
      landed: false,
      life: Math.random() * 10,
    };
  }

  /** The height of whatever is under a point: the card's floor or the cloth. */
  function floorAt(p: Vector3): number {
    const local = p.clone();
    card.worldToLocal(local);
    if (Math.abs(local.x) < CARD.w / 2 && local.z > 0 && local.z < CARD.d) return t + 0.002;
    return 0.002;
  }

  function stepBits(dt: number): boolean {
    if (!flying.length) return false;
    let moving = false;
    for (let i = 0; i < flying.length; i++) {
      const b = flying[i];
      if (snowing) {
        b.life += dt;
        if (b.landed) {
          if (b.life > 7) flying[i] = flake(false);
        } else {
          b.p.x += Math.sin(b.life * 1.3 + i) * 0.12 * dt;
          b.p.y += b.v.y * dt;
          b.r.x += b.w.x * dt;
          const floor = floorAt(b.p);
          if (b.p.y <= floor) {
            b.p.y = floor;
            b.landed = true;
            b.life = Math.random() * 4;
          }
        }
        moving = true;
      } else if (!b.landed) {
        b.v.y -= 3.6 * dt;
        // Air: paper flutters down slowly once it has stopped rising.
        const drag = b.v.y < 0 ? 2.8 : 0.9;
        b.v.multiplyScalar(Math.exp(-drag * dt));
        b.p.addScaledVector(b.v, dt);
        b.r.addScaledVector(b.w, dt);
        b.p.x += Math.sin(b.r.y) * 0.08 * dt;
        const floor = floorAt(b.p);
        if (b.p.y <= floor && b.v.y < 0) {
          b.p.y = floor + (i % 7) * 0.0004;
          b.landed = true;
          b.r.set(-Math.PI / 2, 0, b.r.z);
        }
        moving = true;
      }
      dummy.position.copy(b.p);
      if (b.landed) dummy.rotation.set(-Math.PI / 2, 0, b.r.z);
      else dummy.rotation.set(b.r.x, b.r.y, b.r.z);
      dummy.scale.set(b.size[0], b.size[1], 1);
      dummy.updateMatrix();
      bits.setMatrixAt(i, dummy.matrix);
    }
    bits.instanceMatrix.needsUpdate = true;
    return moving;
  }

  // ---- The loop: draws only while something moves ----
  let dirty = true;
  let paused = false;
  let raf = 0;
  let last = performance.now();
  interface Tween {
    from: number;
    to: number;
    spinFrom: number;
    spinTo: number;
    start: number;
    dur: number;
    done: () => void;
    burstAt?: number;
  }
  let tween: Tween | null = null;

  function frame(now: number): void {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let busy = false;
    if (tween) {
      const k = clamp((now - tween.start) / tween.dur, 0, 1);
      const e = ease(k);
      angle = lerp(tween.from, tween.to, e);
      spin = lerp(tween.spinFrom, tween.spinTo, e);
      if (tween.burstAt !== undefined && k >= tween.burstAt) {
        tween.burstAt = undefined;
        if (!snowing) throwBits(new Vector3(0, 0.45, -0.1));
      }
      if (k >= 1) {
        const done = tween.done;
        tween = null;
        done();
      }
      busy = true;
    }
    const ex = targetX - viewX;
    const ey = targetY - viewY;
    if (Math.abs(ex) > 0.001 || Math.abs(ey) > 0.001) {
      viewX += ex * Math.min(1, dt * 6);
      viewY += ey * Math.min(1, dt * 6);
      busy = true;
    }
    if (Math.abs(insetTarget - inset) > 0.5) {
      inset += (insetTarget - inset) * Math.min(1, dt * 5);
      frameView();
      busy = true;
    }
    if (stepBits(dt)) busy = true;
    if (busy || dirty) {
      place();
      renderer.render(scene, camera);
      dirty = false;
    }
    if (busy && !paused) kick();
  }

  function kick(): void {
    if (!raf && !paused) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  function animate(to: number, spinTo: number, dur: number, burstAt?: number): Promise<void> {
    return new Promise((resolve) => {
      if (calm) {
        angle = to;
        spin = spinTo;
        tween = null;
        dirty = true;
        kick();
        resolve();
        return;
      }
      tween = { from: angle, to, spinFrom: spin, spinTo, start: performance.now(), dur, done: resolve, burstAt };
      kick();
    });
  }

  resize();
  if (snowing && !calm) startSnow();
  kick();

  const popup: Popup = {
    setOpen(open, opts = {}) {
      if (open) {
        if (snowing && !calm) startSnow();
        return animate(OPEN_ANGLE, 0, 2100, opts.burst ? 0.42 : undefined);
      }
      flying = [];
      bits.count = 0;
      return animate(0, -0.18, 900);
    },
    async setDesign(next) {
      const changesArt =
        (next.occasion !== undefined && next.occasion !== design.occasion) || (next.cover !== undefined && next.cover !== design.cover);
      const wasOpen = angle > 0.5;
      design = { ...design, ...next };
      if (!changesArt) {
        await fontsReady(design.title);
        titleOnly();
        dirty = true;
        kick();
        return;
      }
      if (wasOpen && !calm) await animate(0.05, 0, 520);
      paint();
      if (snowing && !calm) startSnow();
      else {
        flying = [];
        bits.count = 0;
      }
      dirty = true;
      if (wasOpen) await animate(OPEN_ANGLE, 0, 1100);
      else kick();
    },
    look(x, y) {
      targetX = clamp(x, -1, 1);
      targetY = clamp(y, -1, 1);
      kick();
    },
    setInset(px) {
      insetTarget = px;
      if (calm) {
        inset = px;
        frameView();
        dirty = true;
      }
      kick();
    },
    resize,
    pause(p) {
      paused = p;
      if (p && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (!p) {
        dirty = true;
        kick();
      }
    },
    dispose() {
      paused = true;
      if (raf) cancelAnimationFrame(raf);
      for (const tex of textures) tex.dispose();
      scene.traverse((o) => {
        const m = o as Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as Material | Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
    },
  };
  return popup;
}

/** Whether this browser can draw the 3D card. */
export function canDraw3d(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
