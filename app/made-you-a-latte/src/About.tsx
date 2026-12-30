// Made You a Latte's section on the About page (/about/#made-you-a-latte).
import { Facts } from '../../src/ui';

export default function About() {
  return (
    <Facts
      items={[
        { term: 'Stored', detail: 'Nothing on a server: there is no account and no server behind this app.' },
        {
          term: 'In the link',
          detail:
            'The cup itself: where you poured and pulled, which cup of the week it is, and the few words for the bottom. It sits after the #, which browsers never send to a server, and it is never sent to analytics. Whoever has the link can read the words, so send it only to the one it is for.',
        },
        {
          term: 'In your browser',
          detail:
            'How many cups you have sent (local storage), and for the length of the visit the cup you are pouring and which sent cup is yours (session storage). Clear your browser’s data to remove them.',
        },
      ]}
    />
  );
}
