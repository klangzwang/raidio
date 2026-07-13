import { createRoot } from 'react-dom/client';
import { RadialMenu } from 'components/RadialMenu';

import '@css/raidio.css';

export function Overlay() {
  return <RadialMenu />;
}

const container = document.getElementById('root')!;
const root = (container as any)._reactRoot || createRoot(container);
(container as any)._reactRoot = root;
root.render(<Overlay />);
