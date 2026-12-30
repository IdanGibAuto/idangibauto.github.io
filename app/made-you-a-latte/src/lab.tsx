// The workbench behind lab.html: the real page, mounted by the dev server only.
// Delete with lab.html once the page (index.html) is in the store.
import { createRoot } from 'react-dom/client';
import { LattePage } from './App';
import * as latte from './latte';

// For scripts/latte-lab.mjs: the stand-ins and the count, on the real page.
(window as unknown as { __latte: typeof latte }).__latte = latte;
createRoot(document.getElementById('lab')!).render(<LattePage listed={false} />);
