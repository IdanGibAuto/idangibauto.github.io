// One More Dog's section on the About page (/about/#one-more-dog).
import { Facts } from '../../src/ui';

export default function About() {
  return (
    <Facts
      items={[
        { term: 'Stored', detail: 'Nothing on a server: there is no account and no server behind this game.' },
        {
          term: 'In the link',
          detail:
            'The field’s number and each dog’s route (where it ran, ten places a second). It sits after the #, which browsers never send to a server, and it is never sent to analytics. Whoever has the link has the pack.',
        },
        {
          term: 'In your browser',
          detail:
            'Whether you turned the sound off (local storage), and for the length of the visit which pack is yours (session storage). Clear your browser’s data to remove them.',
        },
        { term: 'Sound', detail: 'Made by your browser as you play. No sound files are downloaded.' },
      ]}
    />
  );
}
