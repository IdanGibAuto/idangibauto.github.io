// Prints the link code of a cup a stand-in pours, for pictures, clips and the friend's act:
//   node scripts/latte-cup.mjs [tulip|heart|rosetta|clumsy|clumsy2] [cup of the week 0..6] [the note]
// then open /made-you-a-latte/#<code> as a friend would.
import { createServer } from 'vite';

const [kind = 'tulip', special = '0', note = 'good luck today'] = process.argv.slice(2);
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
const L = await server.ssrLoadModule('/made-you-a-latte/src/latte.ts');
console.log(L.encodeCup({ special: Number(special), moves: L.handToMoves(L.standIn(kind)), note }));
await server.close();
