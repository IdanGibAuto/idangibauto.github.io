// /fuzz-cut/ja/ (see ../FuzzCutPage.tsx and ../words/ja.ts).
import { FuzzCutPage } from '../FuzzCutPage';
import { JA } from '../words/ja';

export default function Page() {
  return <FuzzCutPage t={JA} />;
}
