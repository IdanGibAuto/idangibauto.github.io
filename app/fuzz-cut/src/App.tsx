// Fuzz Cut's page in English (/fuzz-cut/). The other languages are in pages/.
import { FuzzCutPage } from './FuzzCutPage';
import { EN } from './words/en';

export default function App() {
  return <FuzzCutPage t={EN} />;
}
