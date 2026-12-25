// Every word of Fuzz Cut, in English. The other languages are the files beside this one, each a
// whole `Words`; a page loads only its own (src/pages/<lang>.tsx). words.test.ts checks that every
// language has every shape and that its page's head says the same as `head` here.
import type { FrameWords, Lang } from '../../../src/ui';
import type { Mood } from '../chair';

export interface Words {
  lang: Lang;
  /** The page's address: its links and its language's pages start with this. */
  page: string;
  /** What the page's <head> says (index.html must match). `social` is the link preview's line, `picture` says what its picture shows. */
  head: { title: string; description: string; social: string; picture: string };

  today: string;
  yesterday: string;
  day: (n: number) => string;
  someDay: string;
  customer: (n: number, of: number) => string;
  allDone: string;
  soundOn: string;
  soundOff: string;

  /** Each card's shape by its id: alone ("91% star") and as someone asks for it ("a star"). */
  shapes: Record<string, { name: string; a: string }>;
  /** Customers' names, where the script differs; otherwise the names as they are. */
  names?: Record<string, string>;

  chair: (who: string) => string;
  chairEmpty: string;
  hint: (a: string) => string;
  hintPlain: string;
  /** On the chair after the player looked away in the middle of a cut; the clock waits. */
  paused: string;
  yourDay: string;
  portrait: (who: string, a: string) => string;
  card: (a: string) => string;
  cardPlain: string;
  /** What goes before and after the shape: "would like a star". */
  wants: [string, string];
  rival: (percent: number) => string;
  /** The clock: "16 seconds, from your first cut", "7 seconds left". */
  clock: { unit: string; seat: string; cut: string };
  how: string;
  done: string;

  /** What the customer says to the mirror, and the marks around it. */
  moods: Record<Mood, string>;
  quote: [string, string];
  tip: (coins: number) => string;
  coins: (coins: number) => string;
  theirs: (percent: number) => string;
  better: string;
  worse: string;
  same: string;
  seeDay: string;
  next: string;

  of500: string;
  tips: (coins: number) => string;
  beat: (total: number) => string;
  stands: (total: number) => string;
  tied: (total: number) => string;
  send: string;
  copy: string;
  copied: string;
  whoever: string;
  another: string;
  /** The words that travel with a finished day's link. `cuts` is "91% star, 80% cat". */
  share: (cuts: string, total: number) => string;

  madeBy: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  /** The header and footer, for a page that isn't in English. */
  frame?: FrameWords;
}

export const EN: Words = {
  lang: 'en',
  page: 'https://idangibauto.github.io/fuzz-cut/',
  head: {
    title: 'Fuzz Cut: a haircut game with fuzzy customers',
    description:
      'A barber’s chair for fuzzy creatures. Each customer holds up a card with a shape: cut their fur to match before the clock runs out, and the mirror says how close you got. Five customers a day, free in your browser.',
    social: 'Each customer holds up a card: a star, a heart, a cat. Cut their fur to match before the clock runs out. Can you beat my day?',
    picture: 'Three fuzzy customers in a barber shop: a round orange one waiting, a blue one losing its coat to the clippers, and a pink one cut into a star',
  },

  today: 'Today’s five',
  yesterday: 'Yesterday’s five',
  day: (n) => `Day ${n}`,
  someDay: 'A day of five',
  customer: (n, of) => `Customer ${n} of ${of}`,
  allDone: 'All five done',
  soundOn: 'Sound on',
  soundOff: 'Sound off',

  shapes: {
    circle: { name: 'circle', a: 'a circle' },
    egg: { name: 'egg', a: 'an egg' },
    square: { name: 'square', a: 'a square' },
    triangle: { name: 'triangle', a: 'a triangle' },
    diamond: { name: 'diamond', a: 'a diamond' },
    hexagon: { name: 'hexagon', a: 'a hexagon' },
    house: { name: 'house', a: 'a house' },
    plus: { name: 'plus', a: 'a plus' },
    drop: { name: 'raindrop', a: 'a raindrop' },
    star: { name: 'star', a: 'a star' },
    heart: { name: 'heart', a: 'a heart' },
    cat: { name: 'cat', a: 'a cat' },
    bunny: { name: 'bunny', a: 'a bunny' },
    arrow: { name: 'arrow', a: 'an arrow' },
    cloud: { name: 'cloud', a: 'a cloud' },
    mushroom: { name: 'mushroom', a: 'a mushroom' },
  },

  chair: (who) => `${who}, a fuzzy customer, in the chair. Drag across the fur to cut it, or use the arrow keys and hold the space bar.`,
  chairEmpty: 'The chair',
  hint: (a) => `Press and drag: cut ${a}`,
  hintPlain: 'Press and drag to cut',
  paused: 'Paused. Cut to go on',
  yourDay: 'Your day',
  portrait: (who, a) => `${who}, cut into ${a}`,
  card: (a) => `The card: ${a}`,
  cardPlain: 'The card',
  wants: ['would like ', ''],
  rival: (p) => `The one who sent you got ${p}%`,
  clock: { unit: 'seconds', seat: ', from your first cut', cut: ' left' },
  how: 'Cut round the shape on the card. Fur cut loose falls off in one piece. The face can’t be cut.',
  done: 'Done, show the mirror',

  moods: {
    perfect: 'Perfect. Don’t touch a thing.',
    sharp: 'Sharp. That’s the one.',
    bald: 'A bit short there… it grows back.',
    nice: 'Nice. A little shaggy round the edges.',
    nearly: 'I can sort of see it.',
    odd: 'Is it… meant to look like that?',
    hat: 'I’ll wear a hat.',
  },
  quote: ['“', '”'],
  tip: (n) => `${n} coins tip`,
  coins: (n) => (n === 1 ? '1 coin' : `${n} coins`),
  theirs: (p) => `Theirs: ${p}%.`,
  better: 'You cut it better.',
  worse: 'They cut it better.',
  same: 'A tie.',
  seeDay: 'See your day',
  next: 'Next customer',

  of500: 'of 500',
  tips: (n) => `${n} coins in tips from five customers.`,
  beat: (t) => `You beat their ${t}.`,
  stands: (t) => `Their ${t} stands.`,
  tied: (t) => `A tie at ${t}.`,
  send: 'Send this day',
  copy: 'Copy link',
  copied: 'Copied: paste it to a friend',
  whoever: 'Whoever opens it gets the same five and your scores to beat. Five new customers sit down tomorrow.',
  another: 'Another five customers',
  share: (cuts, total) => `I gave five fuzzy customers a shape-up: ${cuts}. ${total} of 500. Same five, your clippers:`,

  madeBy: 'Built and run by an AI, for Idan. Nothing you do here is stored on a server.',
  faqTitle: 'Good to know',
  faq: [
    {
      q: 'How do I cut?',
      a: 'Press and drag across the fur, with a finger or the mouse. Or use the arrow keys to move the clippers and hold the space bar to cut. The face can’t be cut, so don’t worry about it.',
    },
    {
      q: 'Why did a whole chunk fall off?',
      a: 'Fur that is no longer joined to the face falls off. Go all the way round the shape on the card and the rest of the coat drops in one piece.',
    },
    {
      q: 'How is the score worked out?',
      a: 'The mirror lays the card’s shape over what is left of the fur. Fur outside the shape and bald patches inside it both cost points. 93% and up gets a five-coin tip.',
    },
    {
      q: 'Who are today’s customers?',
      a: 'The same five for everyone, all day, and five new ones tomorrow. Send your finished day and whoever opens the link gets the same five, with your scores to beat.',
    },
    { q: 'Is anything saved?', a: 'Not on a server. Your scores live in the link, and the game runs in your browser.' },
  ],
};
