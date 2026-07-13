import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, X, Radio, Grid, Cog, Tickets, RadioOff, Wifi } from 'lucide-react';
import { createRoot } from 'react-dom/client';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { OWWinUtils, OWAudioUtils } from './lib/utils';
import { AudioManager } from './lib/AudioManager';
import { Controller } from './controller';

import { BoardTab } from './widgets/BoardTab';
import { RaidioTab } from './widgets/RaidioTab';
import { SettingsTab } from './widgets/SettingsTab';

import './css/raidio.css';

const pageColors: Record<number, string> = {
    [0]: 'bg-[#ffbc13]',
    [1]: 'bg-[#3eccff]',
    [2]: 'bg-[#ff0021]',
    [3]: 'bg-[#4caf50]',
    [4]: 'bg-[#6f00ff]',
};

export function Raidio() {

    const [isMuted, setIsMuted] = useState<boolean>(AudioManager.getInstance().getMuted());
    const [activePage, setActivePage] = useState<number>(Controller.getInstance().getActivePage());

    useEffect(() => {
        const refresh = () => setIsMuted(AudioManager.getInstance().getMuted());
        refresh();
        window.addEventListener('mute-changed', refresh);
        return () => {
            window.removeEventListener('mute-changed', refresh);
        };
    }, []);

    useEffect(() => {
        const refresh = () => setActivePage(Controller.getInstance().getActivePage());
        refresh();
        window.addEventListener('page-changed', refresh);
        return () => {
            window.removeEventListener('page-changed', refresh);
        };
    }, []);

    const CurrentScreen = () => {
        switch (activePage) {
            case 0:
                return (
                    <RaidioTab />
                );
            case 1:
                return (
                    <BoardTab />
                );
            case 2:
                return (
                    <SettingsTab />
                );
        }
    };

    return (
        <div className="flex flex-col w-screen h-screen">

            {/* TitleBar */}
            <div className="flex flex-row w-full h-8 z-10">

                <div className={`flex ${pageColors[activePage]} bg-[#333333] items-center justify-center rounded-tl-lg px-2`}>
                    <motion.div
                        animate={{ scale: [1, 1.4, 1] }}
                        transition={{
                            type: "spring",
                            stiffness: 200,
                            damping: 30,
                            duration: 0.2,
                        }}
                        whileTap={{ scale: 0.80 }}
                        whileHover={{ scale: 1.25 }}
                        onDoubleClick={() => OWWinUtils.destroyRaidio("/snd/ui/close.mp3", 1500)}
                        onMouseEnter={() => OWAudioUtils.playSound("snd/ui/click3.mp3", 0.5)}
                        className={`${isMuted ? "text-[#ff0000]" : "text-[#000000]"}`}
                    >
                        {
                            activePage === 0 ? <Radio size={isMuted ? 0 : 22} /> :
                                activePage === 1 ? <Grid size={isMuted ? 0 : 22} /> :
                                    <Cog size={isMuted ? 0 : 22} />
                        }
                        {isMuted &&
                            <RadioOff size={22} />
                        }
                    </motion.div>
                </div>

                <div data-tauri-drag-region className="flex grow bg-[#f9eedf] w-full h-full items-center justify-between px-2 select-none rounded-tr-lg">

                    <div data-tauri-drag-region className="flex font-[Arial] font-bold text-[1.2rem] text-[#090c19] scale-y-[1.1] translate-y-[1px]">
                        RAIDIO
                    </div>
                    <div className="flex gap-1">
                        <ChevronDown size={20} className="text-[#090c19] hover:text-[#8e8e8e]" onMouseEnter={() => OWAudioUtils.playSound("snd/ui/click4.mp3", 0.5)} onClick={() => OWWinUtils.hideWindow(getCurrentWindow(), "snd/ui/debug.mp3")} />
                        <X size={20} className="text-[#090c19] hover:text-[#8e8e8e]" onMouseEnter={() => OWAudioUtils.playSound("snd/ui/click4.mp3", 0.5)} onClick={() => OWWinUtils.destroyRaidio("snd/ui/close.mp3", 1500)} />
                    </div>

                </div>

            </div>

            {/* CurrentPage */}
            <div className="flex grow w-full h-full bg-[#090c19]/80 border-l border-r border-[#333333] p-4 select-none overflow-hidden">
                <CurrentScreen />
            </div>

            <div className="flex w-full bg-[#090c19]/80 items-center justify-between border-l border-r border-b border-[#333333] select-none rounded-b-lg pl-8 pr-8 pb-4 gap-4 z-10">

                <button
                    disabled={activePage === 0}
                    className={`flex w-full rounded-full px-3 py-1.5 ${activePage === 0 ? 'bg-[#00000000]' : 'bg-[#f9eedf] active:scale-95 hover:bg-[#8f8f8f]'}`}
                    onClick={() => {
                        Controller.getInstance().setActivePage(activePage - 1);
                        OWAudioUtils.playSound("snd/ui/bwd.mp3", 0.5);
                    }
                }
                >
                    <div className={`flex rounded-lg items-center pl-2 pr-2 font-[Arial] font-bold ${activePage === 0 ? 'text-[#454244] bg-[#978B7C]' : 'text-[#f9eedf] bg-[#000000]'}`}>
                        ESC
                    </div>
                    <div className={`flex items-center pl-2 font-[Arial] font-bold ${activePage === 0 ? 'text-[#b6b6b6]' : 'text-[#000000]'}`}>
                        PREV
                    </div>
                </button>

                <button
                    disabled={activePage === Controller.getInstance().maxPages - 1}
                    className={`flex w-full rounded-full px-3 py-1.5 ${activePage === Controller.getInstance().maxPages - 1 ? 'bg-[#00000000]' : 'bg-[#f9eedf] active:scale-95 hover:bg-[#8f8f8f]'}`}
                    onClick={() => {
                        Controller.getInstance().setActivePage(activePage + 1);
                        OWAudioUtils.playSound("snd/ui/fwd.mp3", 0.5);
                    }
                }
                >
                    <div className={`flex rounded-lg items-center pl-2 pr-2 font-[Arial] font-bold ${activePage === Controller.getInstance().maxPages - 1 ? 'text-[#454244] bg-[#978B7C]' : 'text-[#f9eedf] bg-[#000000]'}`}>
                        TAB
                    </div>
                    <div className={`flex items-center pl-2 font-[Arial] font-bold ${activePage === Controller.getInstance().maxPages - 1 ? 'text-[#b6b6b6]' : 'text-[#000000]'}`}>
                        NEXT
                    </div>
                </button>

            </div>

        </div>
    );
}

const container = document.getElementById('root')!;
const root = (container as any)._reactRoot || createRoot(container);
(container as any)._reactRoot = root;
root.render(<Raidio />);