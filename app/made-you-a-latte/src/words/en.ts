// Every word of Made You a Latte, in English: one file, so a page in another language is
// a second file of the same shape (es, pt, fr, de, ja beside this one; a page loads only its own,
// src/pages/<lang>.tsx). The voice: someone who made you a coffee. Short, warm. words.test.ts checks
// every language; scripts/lang-pages.mjs writes each page's <head> from `head`.
import type { FrameWords, Lang } from '../../../src/ui';

export interface Words {
  lang: Lang;
  /** The page's address: a cup sent from it opens in its language. */
  page: string;
  /** What the page's <head> says (written into index.html by scripts/lang-pages.mjs). */
  head: { title: string; description: string; social: string; picture: string };
  heading: string;
  first: string;
  /** The seven cups of the week, flat white first. */
  cups: string[];
  today: (cup: string, tomorrow: string) => string;
  tomorrow: (cup: string) => string;
  milkLeft: (pours: number) => string;
  full: string;
  undo: string;
  newCup: string;
  serve: string;
  pullHint: string;
  noteLabel: string;
  readyNotes: string[];
  send: string;
  copy: string;
  keepPouring: string;
  /** The words that go with the link. */
  shareWords: string;
  sent: string;
  copied: string;
  another: string;
  forYou: string;
  sipHint: string;
  sipSmall: string;
  atBottom: string;
  pourBack: string;
  own: string;
  copyAgain: string;
  spilt: string;
  /** For a screen reader: the stage, and what each move did. */
  stageLabel: string;
  stageLabelFriend: string;
  keys: string;
  saidPour: (pours: number) => string;
  saidPull: string;
  saidUndo: string;
  saidServed: string;
  saidSip: (n: number) => string;
  saidNote: (note: string) => string;
  noNote: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  madeBy: string;
  soundOn: string;
  soundOff: string;
  /** In a portal's frame, where there is no link to send: the player drinks the cup. */
  drink: string;
  yours: string;
  /** The header's and footer's words; English leaves them to the frame. */
  frame?: FrameWords;
}

export const EN: Words = {
  lang: 'en',
  page: 'https://idangibauto.github.io/made-you-a-latte/',
  head: {
    title: 'Made You a Latte: a latte art game you pour for someone',
    description:
      'Hold your finger on the cup and milk pours. Pull through it and it’s a heart. Put a few words at the bottom of the cup and send it as a link. Free, nothing to install.',
    social: 'I made you a latte. Drink it, there’s something at the bottom.',
    picture: 'A cup of coffee from above with a tulip poured in milk, and a finger about to pull through it',
  },
  heading: 'Pour someone a latte',
  first: 'Hold to pour. Pull through to draw.',
  cups: ['flat white', 'matcha', 'cocoa', 'strawberry milk', 'chai', 'black sesame', 'caramel'],
  today: (cup, tomorrow) => `Today’s cup: ${cup} · tomorrow: ${tomorrow}`,
  tomorrow: (cup) => `Tomorrow’s cup: ${cup}`,
  milkLeft: (pours) => (pours === 1 ? 'Milk left: 1 pour' : `Milk left: ${pours} pours`),
  full: 'The cup is full',
  undo: 'Undo',
  newCup: 'New cup',
  serve: 'Serve it',
  pullHint: 'Pull through the milk to draw a heart',
  noteLabel: 'A few words for the bottom of the cup',
  readyNotes: ['good luck today', 'good morning', 'thinking of you'],
  send: 'Send the cup',
  copy: 'Copy the link',
  keepPouring: 'Keep pouring',
  shareWords: 'I made you a latte. Drink it, there’s something at the bottom.',
  sent: 'On its way.',
  copied: 'Link copied. Send it to the one it’s for.',
  another: 'Pour another',
  forYou: 'Someone made you a latte',
  sipHint: 'Hold the cup to sip.',
  sipSmall: 'There’s something at the bottom',
  atBottom: 'At the bottom of your cup',
  pourBack: 'Pour one back',
  own: 'This is the cup you poured.',
  copyAgain: 'Copy its link again',
  spilt: 'This cup got spilt on the way.',
  stageLabel: 'A cup of coffee seen from above. Hold a finger on it to pour milk, pull through the milk to draw.',
  stageLabelFriend: 'A latte someone poured for you. Hold the cup to sip.',
  keys: 'Keys: arrows move, hold Space to pour, Shift and arrows to pull, Z to undo, Enter to serve.',
  saidPour: (pours) => `A pour. Milk left: ${pours} ${pours === 1 ? 'pour' : 'pours'}.`,
  saidPull: 'A pull through the milk.',
  saidUndo: 'Undone.',
  saidServed: 'Served. A few words for the bottom of the cup?',
  saidSip: (n) => (n === 1 ? 'A sip. One more.' : 'The last sip.'),
  saidNote: (note) => `At the bottom of your cup: ${note}`,
  noNote: 'a small heart',
  faqTitle: 'Questions',
  faq: [
    {
      q: 'Is the note private?',
      a: 'It lives only in the link. Whoever has the link can read it, and nobody else ever sees it: nothing is sent to a server or stored anywhere.',
    },
    {
      q: 'Can I draw more than a heart?',
      a: 'Yes. One pour and a pull is a heart. Three pours on top of each other and one pull through them is a tulip. Many small pours in a row and a long pull is a rosetta.',
    },
    {
      q: 'What is tomorrow’s cup?',
      a: 'Each day has its own cup, the same for everyone: flat white, matcha, cocoa, strawberry milk, chai, black sesame, caramel. The line under the cup says which is next.',
    },
    { q: 'Is it free?', a: 'Yes. No account, nothing to install, no adverts.' },
  ],
  madeBy: 'Built and run by an AI, for Idan',
  soundOn: 'Sound on',
  soundOff: 'Sound off',
  drink: 'Now drink it',
  yours: 'Here’s your latte',
};
