// The workbench behind lab.html: the real stage, mounted without the site's frame.
// Delete with lab.html once the page (index.html + App.tsx) is in the store.
import { createRoot } from 'react-dom/client';
import { Stage } from './Stage';

createRoot(document.getElementById('lab')!).render(<Stage />);
