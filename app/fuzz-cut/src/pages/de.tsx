// /fuzz-cut/de/ (see ../FuzzCutPage.tsx and ../words/de.ts).
import { FuzzCutPage } from '../FuzzCutPage';
import { DE } from '../words/de';

export default function Page() {
  return <FuzzCutPage t={DE} />;
}
