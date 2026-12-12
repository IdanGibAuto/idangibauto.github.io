// The top of Pass the Card's home page and of each occasion page: the card being
// made, standing on the stage, beside the "Start a card" form. Choosing an
// occasion folds the card and opens it again as that occasion's pop-up; the
// title appears on it as it's typed.
import { useRef, useState } from 'react';
import { CreateCard, startDesign, type Design } from './CreateCard';
import { occasionOf } from './lib';
import { PopupStage } from './scene/PopupStage';
import { track } from './shared';

function calm(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function Maker({ occasion }: { occasion?: string }) {
  const [design, setDesign] = useState<Design>(() => startDesign(occasion));
  const [open, setOpen] = useState(false);
  const replaying = useRef(false);
  const chosen = occasionOf(design.occasion);
  const shown = design.title.trim() || chosen.example;

  // Plays the opening again: the card closes on the cloth, then opens with confetti.
  function replay(): void {
    if (replaying.current) return;
    track('pass-the-card/demo-open');
    if (calm()) return;
    replaying.current = true;
    setOpen(false);
    window.setTimeout(() => {
      setOpen(true);
      replaying.current = false;
    }, 1150);
  }

  return (
    <div className="maker grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
      <div className="maker-stage -mx-4 sm:mx-0 lg:sticky lg:top-6 lg:self-start">
        <PopupStage
          occasion={design.occasion}
          cover={design.cover}
          title={shown}
          open={open}
          burst
          onReady={() => setOpen(true)}
          label={`A pop-up ${chosen.label.toLowerCase()} card that says ${shown}`}
          className="maker-pop"
        >
          <div className="pop-over pop-corner maker-corner">
            <button type="button" className="pop-chip" onClick={replay}>
              Open it again
            </button>
          </div>
        </PopupStage>
      </div>
      <CreateCard design={design} onDesign={setDesign} />
    </div>
  );
}
