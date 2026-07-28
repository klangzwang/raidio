import { useEffect, useState } from "react";
import { createRoot } from 'react-dom/client';
import { RadialMenu } from 'components/RadialMenu';
import { GameChat } from "./components/GameChat";
import { listen } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';

import '@css/raidio.css';
import { OWAudioUtils } from "./lib/utils";

export function Overlay() {

  const [isGameActive, setIsGameActive] = useState(false);
  const [isChatVisible, setIsChatVisible] = useState(false);

  useEffect(() => {
    const handleGameActive = async () => {
      await listen<boolean>('game-active-state', (event) => {
        setIsGameActive(event.payload);
      });
    };
    handleGameActive();
  }, [isGameActive]);

  useEffect(() => {
    let unlisten: (() => void) | undefined;

    listen<string>('global-key-press', (e) => {
      const key = e.payload;

      if (!isGameActive)
        return;

      if (key === 'Enter') {
        setIsChatVisible(isChatVisible ? false : true);
        getCurrentWindow().setIgnoreCursorEvents(isChatVisible ? true : false);
        OWAudioUtils.playSound(isChatVisible ? "snd/ui/click1.mp3" : "snd/ui/click6.mp3", 0.5);
      }

    }).then((unlistenFn) => {
      unlisten = unlistenFn;
    });

    return () => {
      if (unlisten) unlisten();
    };
  });

  return (
    <div className="flex h-screen w-screen">

      {/* <div className="flex w-full h-full bg-[#ff0000]">
      </div> */}

      <RadialMenu />

      {isChatVisible &&
        // <div className="absolute bottom-[307px] right-[36px]">
        // </div>
        <GameChat
          maxMessages={5}
          inactivityTimeoutMs={30000}
          isInputVisible={isChatVisible}
          onClose={() => setIsChatVisible(false)}
        />
      }

    </div>
  );
}

const container = document.getElementById('root')!;
const root = (container as any)._reactRoot || createRoot(container);
(container as any)._reactRoot = root;
root.render(<Overlay />);
