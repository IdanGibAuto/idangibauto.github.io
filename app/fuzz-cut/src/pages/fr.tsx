// /fuzz-cut/fr/ (see ../FuzzCutPage.tsx and ../words/fr.ts).
import { FuzzCutPage } from '../FuzzCutPage';
import { FR } from '../words/fr';

export default function Page() {
  return <FuzzCutPage t={FR} />;
}
