import { useState, useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, FolderOpen, Keyboard } from 'lucide-react';
import { ConfigManager, GridButtonConfig } from '../lib/ConfigManager';
import { AudioManager } from '../lib/AudioManager';
import { listen } from '@tauri-apps/api/event';
import { OWAudioUtils } from '../lib/utils';
import { Controller } from '../controller';
import { Knob } from "components/controls/Knob";
import { AnimatePresence, motion, Variants } from "framer-motion";

function GridCell({ level, index, currentLevel, selectedDeviceId, volume, pitch }: { level: number, index: number, currentLevel: number, selectedDeviceId: string, volume: number, pitch: number | null }) {

    const [config, setConfig] = useState<GridButtonConfig>({ soundData: null, soundName: null, hotkey: `Numpad${index + 1}` });
    const [isAssigningHotkey, setIsAssigningHotkey] = useState(false);
    const [objectUrl, setObjectUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        ConfigManager.loadButtonConfig(level, index).then(cfg => {
            if (cfg) {
                if (cfg.soundData instanceof Blob) {
                    const url = URL.createObjectURL(cfg.soundData);
                    setObjectUrl(url);
                }
                setConfig(cfg);
            } else {
                setConfig({ soundData: null, soundName: null, hotkey: `Numpad${index + 1}` });
                setObjectUrl(null);
            }
        });

        return () => {
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [level, index]);

    useEffect(() => {
        let active = true;
        let unlisten: (() => void) | undefined;
        (async () => {
            const u = await listen<string>('global-key-press', (event) => {
                if (level === currentLevel && event.payload === config.hotkey) {
                    playSound();
                }
            });
            if (!active) {
                u();
            } else {
                unlisten = u;
            }
        })();

        const handleKeyDown = (e: KeyboardEvent) => {
            if (isAssigningHotkey) {
                e.preventDefault();
                const newCfg = { ...config, hotkey: e.code };
                setConfig(newCfg);
                ConfigManager.saveButtonConfig(level, index, newCfg);
                setIsAssigningHotkey(false);
                return;
            }

            if (level === currentLevel && e.code === config.hotkey) {
                playSound();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            active = false;
            unlisten?.();
            window.removeEventListener('keydown', handleKeyDown);
        };

    }, [config, level, currentLevel, isAssigningHotkey, selectedDeviceId, objectUrl]);

    const playSound = async () => {
        if (objectUrl && selectedDeviceId) {
            const audio = AudioManager.getInstance();
            await audio.playMp3(objectUrl, selectedDeviceId, volume, pitch);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const tempUrl = URL.createObjectURL(file);
            const audio = new Audio(tempUrl);

            audio.onloadedmetadata = () => {
                if (audio.duration > 6) {
                    alert("Die Audiodatei darf maximal 6 Sekunden lang sein.");
                    URL.revokeObjectURL(tempUrl);
                } else {
                    if (objectUrl) URL.revokeObjectURL(objectUrl);

                    const newUrl = URL.createObjectURL(file);
                    setObjectUrl(newUrl);

                    const newCfg = { soundData: file, soundName: file.name, hotkey: config.hotkey };
                    setConfig(newCfg);
                    ConfigManager.saveButtonConfig(level, index, newCfg);
                }
            };
        }
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleReset = () => {
        if (objectUrl) {
            URL.revokeObjectURL(objectUrl);
            setObjectUrl(null);
        }
        const newCfg = { soundData: null, soundName: null, hotkey: `Numpad${index + 1}` };
        setConfig(newCfg);
        ConfigManager.saveButtonConfig(level, index, newCfg);
    };

    const isRightCol = index % 3 === 2;
    const isBottomRow = index >= 6;

    const getRandomClickSound = (): string => {
        const randomNumber = Math.floor(Math.random() * 3) + 1;
        return `click${randomNumber}.mp3`;
    };

    const playRandomSound = () => {
        const soundFile = getRandomClickSound();
        const audio = new Audio(`/snd/ui/${soundFile}`);
        audio.play().catch(error => console.error("Audio konnte nicht abgespielt werden:", error));
    };

    return (
        <div
            className={`relative group flex flex-col items-center justify-center w-full h-full
        ${config.soundData ? "bg-[#aaaaaa]" : "bg-[#555555]"} hover:bg-[#ffbc13] transition-colors
        ${!isRightCol ? 'border-r-2 border-black' : ''}
        ${!isBottomRow ? 'border-b-2 border-black' : ''}
      `}
        >
            <button
                // className={`absolute inset-0 w-full h-full flex flex-col items-center justify-center focus:outline-none outline-none z-0 active:bg-[#dca620] ${config.soundData ? 'bg-gradient-to-b from-neutral-100 to-neutral-300 rounded shadow-inner border border-neutral-400' : ''} `}
                className={`absolute inset-0 w-full h-full flex flex-col items-center justify-center focus:outline-none outline-none z-0 active:bg-[#dca620] `}
                onClick={playSound}
                onMouseEnter={playRandomSound}
            >
                <span className="font-black text-3xl text-[#1B1D22] font-sans">{index + 1}</span>
                {config.soundName && (
                    <span className="text-[12px] text-center w-full px-1 truncate text-[#1B1D22] opacity-80 mt-1">
                        {config.soundName}
                    </span>
                )}
                <span className={`absolute bottom-1 left-1 text-[12px] font-bold opacity-50 ${config.soundData ? "text-[#030303]" : "text-[#ffffff]/80"}`}>
                    {isAssigningHotkey ? "PRESS KEY..." : config.hotkey}
                </span>
            </button>

            <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 z-10">
                <button
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    className="text-[#000000] hover:text-[#ffffff] transition-colors shadow-sm focus:outline-none"
                    title="Sound zuweisen (Max 6s)"
                >
                    <FolderOpen size={16} />
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); setIsAssigningHotkey(!isAssigningHotkey); }}
                    className={`transition-colors shadow-sm focus:outline-none hover:text-[#ffffff] ${isAssigningHotkey ? 'text-[#ff0000]' : 'text-[#000000]'}`}
                >
                    <Keyboard size={16} />
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); handleReset(); }}
                    className="text-[#000000] hover:text-[#ff0000] transition-colors shadow-sm focus:outline-none"
                >
                    <X size={16} />
                </button>
            </div>
            <input type="file" ref={fileInputRef} className="hidden" accept="audio/*" onChange={handleFileChange} />
        </div>
    );
}

// Slot Machine Animation Variants mit korrektem TypeScript Interface
const slotVariants: Variants = {
    enter: (custom: { direction: number; colIndex: number }) => ({
        rotateX: custom.direction > 0 ? -80 : 80,
        y: custom.direction > 0 ? "-50%" : "50%",
        z: -150,
        opacity: 0,
        filter: "blur(6px)",
    }),
    center: (custom: { direction: number; colIndex: number }) => ({
        rotateX: 0,
        y: "0%",
        z: 0,
        opacity: 1,
        filter: "blur(0px)",
        transition: {
            delay: custom.colIndex * 0.1,
            duration: 0.5,
            type: "spring",
            bounce: 0.35
        }
    }),
    exit: (custom: { direction: number; colIndex: number }) => ({
        rotateX: custom.direction > 0 ? 80 : -80,
        y: custom.direction > 0 ? "50%" : "-50%",
        z: -150,
        opacity: 0,
        filter: "blur(6px)",
        transition: {
            delay: custom.colIndex * 0.1,
            duration: 0.4,
            ease: "backIn"
        }
    })
};

export function BoardTab() {

    const [knobVolumeVal, setKnobVolumeVal] = useState(1.0);
    const [knobPitchVal, setKnobPitchVal] = useState(1.0);
    const [currentLevel, setCurrentLevel] = useState<number>(ConfigManager.loadCurrentLevel());
    const [direction, setDirection] = useState<number>(1); // 1 = Next, -1 = Prev

    useEffect(() => {
        const refresh = () => setCurrentLevel(ConfigManager.loadCurrentLevel());
        refresh();
        window.addEventListener('focus', refresh);
        window.addEventListener('level-changed', refresh);
        return () => {
            window.removeEventListener('focus', refresh);
            window.removeEventListener('level-changed', refresh);
        };
    }, []);

    const [isGameRunning, setIsGameRunning] = useState<boolean>(Controller.getInstance().getIsGameRunning());

    useEffect(() => {
        const refresh = () => setIsGameRunning(Controller.getInstance().getIsGameRunning());
        refresh();
        window.addEventListener('winopen-changed', refresh);
        return () => {
            window.removeEventListener('winopen-changed', refresh);
        };
    }, []);

    return (
        <>
            {/* <div className="absolute w-full h-full left-0 top-20 px-8 pointer-events-none z-20">
                <div className="flex w-full h-6 bg-[#888888]/80 [mask-image:linear-gradient(to_top,rgba(0,0,0,1)_40%,rgba(0,0,0,0)_100%)]" />
                <div className="flex w-full h-6 bg-[#888888]/40 [mask-image:linear-gradient(to_bottom,rgba(0,0,0,1)_40%,rgba(0,0,0,0)_100%)] mt-auto" />
            </div> */}

            <AnimatePresence>
                <motion.div
                    initial={{
                        x: "-400px",
                        opacity: 0,
                    }}
                    animate={{
                        x: 0,
                        opacity: 1,
                    }}
                    exit={{
                        x: '100%',
                        opacity: 0,
                    }}
                    transition={{
                        // x: {
                            // type: "spring",
                            // stiffness: 800,
                            // damping: 30
                        // },
                        duration: 0.4,
                        opacity: {
                            duration: 0.2
                        },
                        // ease: "easeInOut"
                    }}
                    className="absolute -left-[300px] top-[0px] [mask-image:linear-gradient(to_right,rgba(0,0,0,0)_50%,rgba(0,0,0,1)_100%)] pointer-events-none"
                >
                    <motion.div
                        animate={{
                            rotate: 360,
                        }}
                        transition={{
                            duration: 60,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                        style={{
                            opacity: 0.05,
                        }}
                    >
                        <img src="img/load.png" className="w-[600px] h-[600px]" />
                    </motion.div>
                </motion.div>

                <motion.div
                    initial={{
                        x: "-400px",
                        opacity: 0,
                    }}
                    animate={{
                        x: 0,
                        opacity: 1,
                    }}
                    exit={{
                        x: '100%',
                        opacity: 0,
                    }}
                    transition={{
                        x: {
                            type: "spring",
                            stiffness: 400,
                            damping: 30,
                        },
                        duration: 1.45,
                        opacity: {
                            duration: 1.0
                        },
                        ease: "easeInOut"
                    }}
                    className="flex flex-col w-full h-full"
                >
                    <div className="flex bg-[#777777]/20 w-full border-l border-r border-t border-[#444444] rounded-tl-lg rounded-tr-3xl justify-end">

                        <div className="flex flex-row">

                            <div className="flex grow font-black text-[2.1rem] tracking-tighter text-[#f9eedf] scale-y-[1.1] translate-x-5 -translate-y-5">
                                <motion.div
                                    initial={{ 
                                        filter: 'blur(10px)' 
                                    }}
                                    animate={{ 
                                        opacity: [0, 0.5, 1], 
                                        filter: 'blur(0px)' 
                                    }}
                                    transition={{
                                        duration: 0.5,
                                        ease: "easeInOut"
                                    }}
                                >
                                    SOUNDBOARD
                                </motion.div>
                            </div>

                            <div className="flex  scale-y-[1.3] translate-x-2 -translate-y-7">
                                <motion.div
                                    animate={{ scale: 1 }}
                                    transition={{
                                        duration: 1,
                                        ease: "linear",
                                    }}
                                    style={{
                                        width: 60,
                                        height: 60,
                                    }}
                                >
                                    <img src="img/lines.png" className="[mask-image:linear-gradient(to_bottom,rgba(0,0,0,1)_40%,rgba(0,0,0,0)_100%)]" />
                                </motion.div>
                            </div>

                        </div>

                    </div>

                    <div className="flex grow h-full bg-[#777777]/20 border-l border-r border-b border-[#444444] rounded-b-lg overflow-y-auto no-scrollbar">

                        <div className="flex flex-col w-full h-full px-4 pb-4">
                            <div className="flex w-full h-6 bg-[#aaaaaa]/80 bg-gradient-to-t from-[#aaaaaa] to-transparent [mask-image:linear-gradient(to_top,rgba(0,0,0,1)_0%,rgba(0,0,0,0)_100%)]" />

                            <div className="flex grow w-full bg-[#aaaaaa]/80 bg-gradient-to-b from-[#aaaaaa] to-neutral-300">
                                <div className="flex w-full aspect-square px-0.5 pt-8 overflow-hidden" style={{ perspective: "1200px" }}>
                                    <div className="flex w-full h-full rounded-lg bg-[#aaaaaa] border border-[#333333] overflow-hidden">
                                        {[0, 1, 2].map((colIndex) => (
                                            <div key={`col-${colIndex}`} className="relative flex flex-col w-1/3 h-full">
                                                <AnimatePresence mode="popLayout" custom={{ direction, colIndex }}>
                                                    <motion.div
                                                        key={currentLevel}
                                                        custom={{ direction, colIndex }}
                                                        variants={slotVariants}
                                                        initial="enter"
                                                        animate="center"
                                                        exit="exit"
                                                        className="absolute inset-0 w-full h-full flex flex-col"
                                                        style={{ 
                                                            transformStyle: "preserve-3d", 
                                                            transformOrigin: "50% 50% -120px" // Verschiebt den Drehpunkt nach hinten für den Carousel-Look
                                                        }}
                                                    >
                                                        {[0, 1, 2].map((rowIndex) => {
                                                            const index = rowIndex * 3 + colIndex;
                                                            return (
                                                                <div key={`cell-${index}`} className="w-full h-1/3">
                                                                    <GridCell
                                                                        level={currentLevel}
                                                                        index={index}
                                                                        currentLevel={currentLevel}
                                                                        selectedDeviceId={ConfigManager.loadAudioDevice()}
                                                                        volume={knobVolumeVal}
                                                                        pitch={knobPitchVal}
                                                                    />
                                                                </div>
                                                            );
                                                        })}
                                                    </motion.div>
                                                </AnimatePresence>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* p-1.5 shadow-[inset_0_4px_8px_rgba(0,0,0,0.4)] border-b-4 border-white/50 */}
                            <div className="flex h-24 p-1.5 bg-neutral-200">
                                <button
                                    onClick={() => {
                                        setDirection(-1);
                                        setCurrentLevel(currentLevel - 1);
                                        ConfigManager.saveCurrentLevel(currentLevel - 1);
                                        OWAudioUtils.playSound("snd/ui/click1.mp3", 0.5);
                                    }}
                                    disabled={currentLevel === 1}
                                    className="w-20 h-full bg-gradient-to-b from-amber-400 to-amber-500 rounded-l-lg flex items-center justify-center hover:brightness-110 active:brightness-90 disabled:opacity-50 disabled:grayscale transition-all shadow-[inset_0_2px_5px_rgba(255,255,255,0.4),0_2px_4px_rgba(0,0,0,0.4)] border-r border-amber-600 focus:outline-none"
                                >
                                    <ChevronLeft size={36} strokeWidth={3} className="text-amber-950" />
                                </button>
                                
                                <div className="flex-1 h-full mx-1 flex flex-col items-center justify-center bg-gradient-to-b from-neutral-100 to-neutral-300 rounded shadow-inner border border-neutral-400">
                                    <span className="text-[10px] font-bold text-neutral-500 tracking-widest uppercase">Current</span>
                                    <span className="text-2xl font-black text-neutral-800 tracking-tighter">
                                        SET {currentLevel}
                                    </span>
                                </div>
                                
                                <button
                                    onClick={() => {
                                        setDirection(1);
                                        setCurrentLevel(currentLevel + 1);
                                        ConfigManager.saveCurrentLevel(currentLevel + 1);
                                        OWAudioUtils.playSound("snd/ui/click2.mp3", 0.5);
                                    }}
                                    disabled={currentLevel === 9}
                                    className="w-20 h-full bg-gradient-to-b from-amber-400 to-amber-500 rounded-r-lg flex items-center justify-center hover:brightness-110 active:brightness-90 disabled:opacity-50 disabled:grayscale transition-all shadow-[inset_0_2px_5px_rgba(255,255,255,0.4),0_2px_4px_rgba(0,0,0,0.4)] border-l border-amber-600 focus:outline-none"
                                >
                                    <ChevronRight size={36} strokeWidth={3} className="text-amber-950" />
                                </button>
                            </div>

                            <div className="flex w-full h-12 bg-[#ffffff]/80 bg-gradient-to-b from-neutral-300 to-transparent [mask-image:linear-gradient(to_bottom,rgba(0,0,0,1)_0%,rgba(0,0,0,0)_100%)]" />

                        </div>

                    </div>

                </motion.div>
            </AnimatePresence>
        </>
    );
}