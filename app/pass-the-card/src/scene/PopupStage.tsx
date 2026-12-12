// The stage the pop-up card stands on. At build time and while three.js loads,
// it shows a light card drawn in CSS on the same cloth; then the 3D card
// (popup.ts) fades in over it. Without WebGL the CSS card simply stays, and
// everything still works: the words of the card are always in the page as text.
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { confetti, snow } from '../confetti';
import { burstOf } from '../lib';
import { coverLook, skyOf } from './look';
import type { Popup } from './popup';

function calm(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function webgl(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export interface StageProps {
  occasion: string;
  cover: string;
  title: string;
  /** Closed on the cloth (false) or standing open (true). Changing it plays the move. */
  open: boolean;
  /** Throw paper confetti (or snow) when it opens. */
  burst?: boolean;
  /** Called when the card has finished opening. */
  onOpened?: () => void;
  /** Called once the stage can play: the 3D card is drawn, or the flat card will stand in for it. */
  onReady?: () => void;
  /** What the picture shows, for screen readers. */
  label: string;
  /** Pixels at the bottom of the stage that the page covers, so the card is framed above them. */
  inset?: number;
  className?: string;
  /** Things laid over the stage: a heading, a button. */
  children?: ReactNode;
}

export function PopupStage({
  occasion,
  cover,
  title,
  open,
  burst = false,
  onOpened,
  onReady,
  label,
  inset = 0,
  className = '',
  children,
}: StageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const popup = useRef<Popup | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const first = useRef({ occasion, cover, title, open, inset });
  const opened = useRef(onOpened);
  opened.current = onOpened;
  const readied = useRef(onReady);
  readied.current = onReady;
  const wasOpen = useRef(open);

  // Load the 3D card once the page is up.
  useEffect(() => {
    let gone = false;
    if (!webgl()) {
      setFailed(true);
      readied.current?.();
      return;
    }
    void import('./popup')
      .then(({ createPopup }) =>
        createPopup(canvas.current as HTMLCanvasElement, { ...first.current, calm: calm() }),
      )
      .then((p) => {
        if (gone) {
          p.dispose();
          return;
        }
        popup.current = p;
        setReady(true);
        readied.current?.();
      })
      .catch(() => {
        if (gone) return;
        setFailed(true);
        readied.current?.();
      });
    return () => {
      gone = true;
      popup.current?.dispose();
      popup.current = null;
    };
  }, []);

  // Keep it sized, and asleep while it's off screen or the tab is hidden.
  useEffect(() => {
    if (!ready || !box.current) return;
    const p = popup.current as Popup;
    const ro = new ResizeObserver(() => p.resize());
    ro.observe(box.current);
    let seen = true;
    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      p.pause(!seen || document.hidden);
    });
    io.observe(box.current);
    const onVis = () => p.pause(!seen || document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [ready]);

  // Open or close.
  useEffect(() => {
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    const p = popup.current;
    if (p) {
      void p.setOpen(open, { burst }).then(() => open && opened.current?.());
      return;
    }
    // Still loading: the 3D card will start in this state.
    first.current = { ...first.current, open };
    // No 3D card: the flat one opens at once, with paper confetti from the page.
    if (open) {
      if (burst && !calm() && box.current) {
        const r = box.current.getBoundingClientRect();
        (burstOf(occasion) === 'snow' ? snow : confetti)(r.left + r.width / 2, r.top + r.height * 0.4);
      }
      opened.current?.();
    }
  }, [open, burst, occasion]);

  // The page covers more or less of the stage's bottom.
  useEffect(() => {
    if (popup.current) popup.current.setInset(inset);
    else first.current = { ...first.current, inset };
  }, [inset, ready]);

  // A new occasion, colour or title.
  useEffect(() => {
    const p = popup.current;
    if (!p) {
      first.current = { ...first.current, occasion, cover, title };
      return;
    }
    const t = window.setTimeout(() => void p.setDesign({ occasion, cover, title }), 140);
    return () => clearTimeout(t);
  }, [occasion, cover, title, ready]);

  // The card turns a little towards a mouse, or with a finger dragged across it.
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  function move(e: PointerEvent<HTMLDivElement>): void {
    const p = popup.current;
    if (!p || calm()) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (e.pointerType === 'mouse' && !drag.current) {
      p.look(((e.clientX - r.left) / r.width - 0.5) * 1.1, -((e.clientY - r.top) / r.height - 0.5) * 0.9);
    } else if (drag.current && drag.current.id === e.pointerId) {
      p.look(((e.clientX - drag.current.x) / r.width) * 2.4, -((e.clientY - drag.current.y) / r.height) * 1.6);
    }
  }
  function down(e: PointerEvent<HTMLDivElement>): void {
    if (e.pointerType !== 'mouse') drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  }
  function up(): void {
    if (drag.current) {
      drag.current = null;
      popup.current?.look(0, 0);
    }
  }

  const look = coverLook(cover);
  const [skyTop, skyBottom] = skyOf(occasion);
  const style = {
    '--cloth': look.cloth,
    '--room': look.room,
    '--paper': look.paper,
    '--paper-deep': look.deep,
    '--paper-ink': look.ink,
    '--sky-top': skyTop,
    '--sky-bottom': skyBottom,
  } as CSSProperties;

  return (
    <div
      ref={box}
      className={`pop-stage ${ready ? 'is-ready' : ''} ${failed ? 'is-flat' : ''} ${className}`}
      style={style}
      onPointerMove={move}
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={() => {
        up();
        popup.current?.look(0, 0);
      }}
    >
      <div className={`pop-flat ${open ? 'is-open' : ''}`} aria-hidden="true">
        <div className="pop-flat-card">
          <p className="pop-flat-title" dir="auto">
            {title}
          </p>
        </div>
      </div>
      <canvas ref={canvas} className="pop-canvas" role="img" aria-label={label} />
      {children}
    </div>
  );
}
