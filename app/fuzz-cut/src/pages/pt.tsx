// /fuzz-cut/pt/ (see ../FuzzCutPage.tsx and ../words/pt.ts).
import { FuzzCutPage } from '../FuzzCutPage';
import { PT } from '../words/pt';

export default function Page() {
  return <FuzzCutPage t={PT} />;
}
