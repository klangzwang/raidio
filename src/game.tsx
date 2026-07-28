import { useEffect, useState } from "react";
import { createRoot } from 'react-dom/client';
import { getCurrentWindow, LogicalSize } from '@tauri-apps/api/window';
import { OWAudioUtils } from './lib/utils';

import '@css/raidio.css';

export function Game() {

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMainMenuOpened, setMainMenuOpened] = useState(false);

  const handleDoubleClick = async (event: React.MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    const appWindow = getCurrentWindow();
    const fullState = await appWindow.isFullscreen();
    await appWindow.setFullscreen(!fullState);
    setIsFullscreen(!fullState);
  };
  
  useEffect(() => {
    const appWindow = getCurrentWindow();
    appWindow.setIgnoreCursorEvents(false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.code === 'Escape') {
            e.preventDefault();
            OWAudioUtils.playSound('/snd/ui/bwd.mp3', 0.5);
            setMainMenuOpened((prev) => !prev);
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
        window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMainMenuOpened]);

  return (
    <div className="flex w-screen h-screen">
      <div
        className="flex w-full h-full bg-[#777777]"
        style={{
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        {/* <div className="flex w-full h-full items-center justify-center z-9999">
          <div className="flex w-full max-w-[400px] h-full max-h-[720px] rounded-lg bg-[#000000]">

          </div>
        </div> */}

        <img src="/img/test.png" onDoubleClick={handleDoubleClick} className="flex w-full h-full" />

        {isMainMenuOpened &&
          <div className="absolute left-1/2 top-1/2 -translate-x-[150px] -translate-y-[180px] flex w-[300px] h-[360px]">
            <div className="flex w-full max-w-[400px] h-full max-h-[720px] rounded-lg bg-[#090c19]/80 border border-[#777777]">

              <div className="flex flex-col w-full h-full p-4">
              
                <div className="flex justify-center font-[Arial] font-bold text-[#ffffff] text-[14pt]">
                  MAINMENU
                </div>

                <button
                  onClick={async () => {
                    const appWindow = getCurrentWindow();
                    const state = await appWindow.isFullscreen();
                    await appWindow.setFullscreen(!state);
                  }}
                  className="flex rounded-sm bg-[#090c19] justify-center mt-2 hover:bg-[#1a1d2a]"
                >
                  Fullscreen
                </button>

                <button
                  onClick={async () => {
                    const appWindow = getCurrentWindow();
                    const fullscreen = await appWindow.isFullscreen();
                    if(!fullscreen) {
                      await appWindow.setSize(new LogicalSize(1280, 720));
                    }
                  }}
                  className="flex rounded-sm bg-[#090c19] justify-center mt-2 hover:bg-[#1a1d2a]"
                >
                  1280x720
                </button>

                <button
                  onClick={async () => {
                    const appWindow = getCurrentWindow();
                    const fullscreen = await appWindow.isFullscreen();
                    if(!fullscreen) {
                      await appWindow.setSize(new LogicalSize(1600, 900));
                    }
                  }}
                  className="flex rounded-sm bg-[#090c19] justify-center mt-2 hover:bg-[#1a1d2a]"
                >
                  1660x900
                </button>

                <button
                  onClick={async () => {
                    const appWindow = getCurrentWindow();
                    const fullscreen = await appWindow.isFullscreen();
                    if(!fullscreen) {
                      await appWindow.setSize(new LogicalSize(1920, 1080));
                    }
                  }}
                  className="flex rounded-sm bg-[#090c19] justify-center mt-2 hover:bg-[#1a1d2a]"
                >
                  1920x1080
                </button>

                <div className="flex grow">
                </div>

              </div>

            </div>
          </div>
        }
      </div>
    </div>
  );
}

const container = document.getElementById('root')!;
const root = (container as any)._reactRoot || createRoot(container);
(container as any)._reactRoot = root;
root.render(<Game />);
