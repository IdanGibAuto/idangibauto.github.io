// The colours of a card and of the table it lies on. Pure data, shared by the 3D
// scene (popup.ts, art.ts) and by the light placeholder that shows while the
// scene loads (PopupStage.tsx), so both look the same.
import { COVERS, OCCASIONS, known } from '../lib';

export interface CoverLook {
  /** The card stock of the cover. */
  paper: string;
  /** A second, deeper tone for the pattern on the cover. */
  deep: string;
  /** Text and lines on the cover. */
  ink: string;
  /** The cloth the card lies on. */
  cloth: string;
  /** The room behind it, where the light falls off. */
  room: string;
}

/** By cover colour (COVERS in lib.ts). */
export const COVER_LOOKS: Record<(typeof COVERS)[number]['id'], CoverLook> = {
  sun: { paper: '#ffd36b', deep: '#f2a93b', ink: '#4a2a06', cloth: '#9c4a26', room: '#2a120a' },
  sky: { paper: '#9fd2ff', deep: '#5aa6ec', ink: '#0d2c55', cloth: '#22527d', room: '#08162a' },
  rose: { paper: '#ffb6c4', deep: '#f07b97', ink: '#5c1129', cloth: '#8c2d4d', room: '#260912' },
  mint: { paper: '#9fe5c4', deep: '#4fbf92', ink: '#0c4430', cloth: '#1f5f50', room: '#071a15' },
  plum: { paper: '#cbb6ff', deep: '#9a7ef0', ink: '#2e1766', cloth: '#4a2f80', room: '#130a24' },
  night: { paper: '#243766', deep: '#172449', ink: '#ffe7a6', cloth: '#1a2547', room: '#060a17' },
};

export function coverLook(cover: string): CoverLook {
  return COVER_LOOKS[known(COVERS, cover) as keyof typeof COVER_LOOKS];
}

/** The sky inside each occasion's card (top, then bottom), for the placeholder and the scene. */
export const SKIES: Record<(typeof OCCASIONS)[number]['id'], [string, string]> = {
  farewell: ['#a9dcf3', '#eef8ee'],
  birthday: ['#ffc9a0', '#fff1d9'],
  retirement: ['#ff9d8c', '#ffdcaa'],
  'get-well': ['#a9dcff', '#fff6cf'],
  'thank-you': ['#ffd3de', '#fff5ec'],
  'new-baby': ['#33457f', '#9fb2e3'],
  holidays: ['#0d1a3a', '#2f4680'],
  congrats: ['#33246f', '#8a63d2'],
  other: ['#ffc9d6', '#fff2f5'],
};

export function skyOf(occasion: string): [string, string] {
  return SKIES[known(OCCASIONS, occasion) as keyof typeof SKIES];
}
