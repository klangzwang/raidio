import { createRoot } from 'react-dom/client';
import { RadialMenu } from 'components/RadialMenu';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { ToastProvider, useToast } from 'lib/ToastManager';
import { useEffect } from 'react';
import { listen } from '@tauri-apps/api/event';

import '@css/raidio.css';

// Extend the global console type to include our custom toast method
declare global {
  interface Console {
    toast: (message: string) => void;
  }
}

/** Inner component — must live *inside* ToastProvider to use useToast */
function OverlayContent() {
  const { addToast } = useToast();

  useEffect(() => {
    // Wire addToast to console.toast so any code can call console.toast('...')
    console.toast = (message: string) => addToast(message);
    return () => {
      // Clean up on unmount
      console.toast = () => { };
    };
  }, [addToast]);

  return <RadialMenu />;
}

export function Overlay() {

  useEffect(() => {
    (async () => {
      await listen<string>('toast-message', (event) => {
        console.toast(event.payload);
      });
    })();
  }, []);

  // useEffect(() => {
  //   getCurrentWindow().show();
  // }, []);

  return (
    <ToastProvider>
      <OverlayContent />
    </ToastProvider>
  );
}

const container = document.getElementById('root')!;
const root = (container as any)._reactRoot || createRoot(container);
(container as any)._reactRoot = root;
root.render(<Overlay />);
