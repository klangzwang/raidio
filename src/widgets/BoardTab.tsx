import React, { useState, useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, FolderOpen, Keyboard, Settings, ArrowLeft } from 'lucide-react';
import { ConfigManager, GridButtonConfig } from '../lib/ConfigManager';
import { AudioManager } from '../lib/AudioManager';
// import { listen } from '@tauri-apps/api/event';
import { OWAudioUtils } from '../lib/utils';
import { AnimatePresence, motion, Variants } from "framer-motion";

function GridCell({ level, index, currentLevel, selectedDeviceId, volume, pitch, openSettingsIndex, setOpenSettingsIndex }: { level: number, index: number, currentLevel: number, selectedDeviceId: string, volume: number, pitch: number | null, openSettingsIndex: number | null, setOpenSettingsIndex: (idx: number | null) => void }) {

    const [config, setConfig] = useState<GridButtonConfig>({ soundData: null, soundName: null, hotkey: `Numpad${index + 1}` });
    const [isAssigningHotkey, setIsAssigningHotkey] = useState(false);
    const isSettingsOpen = openSettingsIndex === index;
    const [objectUrl, setObjectUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!isSettingsOpen) {
            setIsAssigningHotkey(false);
        }
    }, [isSettingsOpen]);

    const loadConfig = () => {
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
    };

    useEffect(() => {
        loadConfig();
        
        const handleConfigUpdated = (e: Event) => {
            const customEvent = e as CustomEvent<{level: number, index: number}>;
            if (customEvent.detail.level === level && customEvent.detail.index === index) {
                loadConfig();
            }
        };
        
        window.addEventListener('cell-config-updated', handleConfigUpdated);

        return () => {
            window.removeEventListener('cell-config-updated', handleConfigUpdated);
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [level, index]);

    useEffect(() => {
        if (!isAssigningHotkey) return;

        const handleKeyDown = async (e: KeyboardEvent) => {
            e.preventDefault();
            e.stopImmediatePropagation();

            let isUsed = false;
            for (let i = 0; i < 9; i++) {
                if (i !== index) {
                    const cfg = await ConfigManager.loadButtonConfig(level, i);
                    if (cfg?.hotkey === e.code) {
                        isUsed = true;
                        break;
                    }
                }
            }

            if (!isUsed) {
                const newCfg = { ...config, hotkey: e.code };
                setConfig(newCfg);
                ConfigManager.saveButtonConfig(level, index, newCfg);
                setIsAssigningHotkey(false);
                setOpenSettingsIndex(null);
            }
        };

        window.addEventListener('keydown', handleKeyDown, true);

        return () => {
            window.removeEventListener('keydown', handleKeyDown, true);
        };
    }, [isAssigningHotkey, level, index, config, setOpenSettingsIndex]);

    const playSound = async () => {
        if (objectUrl && selectedDeviceId) {
            const audio = AudioManager.getInstance();
            await audio.playMp3(objectUrl, selectedDeviceId, volume * (config.volume ?? 1.0), pitch !== null ? pitch * (config.pitch ?? 1.0) : (config.pitch ?? 1.0));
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

    const handleConfigChange = (key: 'volume' | 'pitch', value: number) => {
        const newCfg = { ...config, [key]: value };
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
        ${config.soundData ? "bg-[#aaaaaa]" : "bg-[#555555]"} ${!isSettingsOpen ? "hover:bg-[#ffbc13]" : ""} transition-colors
        ${!isRightCol ? 'border-r-2 border-black' : ''}
        ${!isBottomRow ? 'border-b-2 border-black' : ''}
        [perspective:1000px]
      `}
        >
            <motion.div
                initial={false}
                animate={{ rotateX: isSettingsOpen ? 720 + 180 : 0 }}
                transition={{ duration: 0.6, type: "spring", stiffness: 100, damping: 15 }}
                className="w-full h-full [transform-style:preserve-3d] relative"
            >
                {/* Front Face */}
                <div className={`absolute inset-0 w-full h-full flex flex-col items-center justify-center [backface-visibility:hidden] group/cell ${isSettingsOpen ? 'pointer-events-none' : ''}`}>
                    <button
                        className={`absolute inset-0 w-full h-full flex flex-col items-center justify-center focus:outline-none outline-none z-0 active:bg-[#dca620] disabled:cursor-not-allowed`}
                        disabled={ConfigManager.loadFirstStartKey() || isSettingsOpen}
                        onClick={(ConfigManager.loadFirstStartKey() || isSettingsOpen) ? undefined : playSound}
                        onMouseEnter={(ConfigManager.loadFirstStartKey() || isSettingsOpen) ? undefined : playRandomSound}
                    >
                        <div className="flex items-center justify-center h-10 w-full relative">
                            <span className="font-black text-3xl text-[#1B1D22] font-sans group-hover/cell:hidden">{index + 1}</span>
                            <div 
                                className="hidden group-hover/cell:flex absolute inset-0 items-center justify-center text-[#1B1D22] hover:scale-110 transition-transform"
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpenSettingsIndex(index); }}
                            >
                                <Settings size={30} />
                            </div>
                        </div>
                        {config.soundName && (
                            <span className="text-[12px] text-center w-full px-1 truncate text-[#1B1D22] opacity-80 mt-1">
                                {config.soundName}
                            </span>
                        )}
                        <span className={`absolute bottom-1 left-1 text-[12px] font-bold opacity-50 ${config.soundData ? "text-[#030303]" : "text-[#ffffff]/80"}`}>
                            {config.hotkey}
                        </span>
                    </button>
                </div>

                {/* Back Face (Settings) */}
                <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center [backface-visibility:hidden] [transform:rotateX(180deg)] bg-[#2a2a2a] z-20 p-2">
                    <div className="absolute top-1 left-1 flex gap-1 z-10">
                        <button
                            onClick={(e) => { e.stopPropagation(); setOpenSettingsIndex(null); }}
                            className="text-[#ffffff] hover:text-[#ff0000] transition-colors shadow-sm focus:outline-none"
                            title="Zurück"
                        >
                            <ArrowLeft size={16} />
                        </button>
                    </div>

                    <div className="absolute top-1 right-1 flex gap-1 z-10">
                        <button
                            data-tour-step="assign-sound"
                            onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                            className="text-[#ffffff]/70 hover:text-[#ffffff] transition-colors shadow-sm focus:outline-none disabled:cursor-not-allowed"
                            disabled={ConfigManager.loadFirstStartKey()}
                            title="Sound zuweisen (Max 6s)"
                        >
                            <FolderOpen size={16} />
                        </button>
                        <button
                            data-tour-step="assign-hotkey"
                            onClick={(e) => { e.stopPropagation(); setIsAssigningHotkey(!isAssigningHotkey); }}
                            className={`transition-colors shadow-sm focus:outline-none hover:text-[#ffffff] disabled:cursor-not-allowed ${isAssigningHotkey ? 'text-[#ff0000]' : 'text-[#ffffff]/70'}`}
                            disabled={ConfigManager.loadFirstStartKey()}
                        >
                            <Keyboard size={16} />
                        </button>
                        <button
                            data-tour-step="reset-slot"
                            onClick={(e) => { e.stopPropagation(); handleReset(); setOpenSettingsIndex(null); }}
                            className="text-[#ffffff]/70 hover:text-[#ff0000] transition-colors shadow-sm focus:outline-none disabled:cursor-not-allowed"
                            disabled={ConfigManager.loadFirstStartKey()}
                        >
                            <X size={16} />
                        </button>
                    </div>

                    <div className="flex flex-col gap-3 w-full mt-4 px-2 h-[80px] justify-center items-center">
                        {isAssigningHotkey ? (
                            <span className="text-[#ff0000] text-sm font-bold animate-pulse text-center w-full">PRESS KEY...</span>
                        ) : (
                            <>
                                <div className="flex flex-col w-full">
                                    <span className="text-[#f9eedf] text-[10px] font-bold uppercase mb-1 text-center">Volume</span>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="1" 
                                        step="0.1" 
                                        value={config.volume ?? 1.0}
                                        onChange={(e) => handleConfigChange('volume', parseFloat(e.target.value))}
                                        className="w-full accent-amber-500"
                                    />
                                </div>
                                <div className="flex flex-col w-full">
                                    <span className="text-[#f9eedf] text-[10px] font-bold uppercase mb-1 text-center">Pitch</span>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="2" 
                                        step="0.1" 
                                        value={config.pitch ?? 1.0}
                                        onChange={(e) => handleConfigChange('pitch', parseFloat(e.target.value))}
                                        className="w-full accent-amber-500"
                                    />
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </motion.div>
            <input type="file" ref={fileInputRef} className="hidden" accept="audio/*" onChange={handleFileChange} />
        </div>
    );
}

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
    const [openSettingsIndex, setOpenSettingsIndex] = useState<number | null>(null);

    const [recordState, setRecordState] = useState<'idle' | 'awaiting_hotkey' | 'recording'>('idle');
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const recordStreamRef = useRef<MediaStream | null>(null);

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
        if (recordTimeoutRef.current) {
            clearTimeout(recordTimeoutRef.current);
            recordTimeoutRef.current = null;
        }
    };

    const startRecording = async (index: number) => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            recordStreamRef.current = stream;
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];
            setRecordState('recording');

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const file = new File([audioBlob], `recording_${Date.now()}.webm`, { type: 'audio/webm' });
                
                ConfigManager.loadButtonConfig(currentLevel, index).then(cfg => {
                    const newCfg = { ...(cfg || {}), soundData: file, soundName: 'Recording', hotkey: cfg?.hotkey || `Numpad${index + 1}` };
                    ConfigManager.saveButtonConfig(currentLevel, index, newCfg);
                    window.dispatchEvent(new CustomEvent('cell-config-updated', { detail: { level: currentLevel, index } }));
                });

                if (recordStreamRef.current) {
                    recordStreamRef.current.getTracks().forEach(track => track.stop());
                    recordStreamRef.current = null;
                }
                setRecordState('idle');
            };

            mediaRecorder.start();

            recordTimeoutRef.current = setTimeout(() => {
                stopRecording();
            }, 6000);

        } catch (err) {
            console.error("Failed to start recording", err);
            setRecordState('idle');
        }
    };

    const handleRecordClick = () => {
        if (recordState === 'idle') {
            setRecordState('awaiting_hotkey');
        } else {
            stopRecording();
            setRecordState('idle');
        }
    };

    useEffect(() => {
        if (recordState !== 'awaiting_hotkey') return;

        const handleKeyDown = async (e: KeyboardEvent) => {
            let matchedIndex = -1;
            for (let i = 0; i < 9; i++) {
                const cfg = await ConfigManager.loadButtonConfig(currentLevel, i);
                const hotkey = cfg?.hotkey || `Numpad${i + 1}`;
                if (hotkey === e.code) {
                    matchedIndex = i;
                    break;
                }
            }

            if (matchedIndex !== -1) {
                e.preventDefault();
                e.stopImmediatePropagation();
                startRecording(matchedIndex);
            }
        };

        window.addEventListener('keydown', handleKeyDown, true);
        return () => {
            window.removeEventListener('keydown', handleKeyDown, true);
        };
    }, [recordState, currentLevel]);

    useEffect(() => {
        const refresh = () => {
            setCurrentLevel(ConfigManager.loadCurrentLevel());
            setOpenSettingsIndex(null);
        };
        refresh();
        window.addEventListener('focus', refresh);
        window.addEventListener('level-changed', refresh);
        return () => {
            window.removeEventListener('focus', refresh);
            window.removeEventListener('level-changed', refresh);
        };
    }, []);

    useEffect(() => {
        if (openSettingsIndex === null) return;

        const handleInteraction = (e: MouseEvent | KeyboardEvent) => {
            if (e.type === 'mousedown') {
                const target = e.target as HTMLElement;
                if (!target.closest('#app-boardtab-grid')) {
                    setOpenSettingsIndex(null);
                }
            } else if (e.type === 'keydown') {
                setOpenSettingsIndex(null);
            }
        };

        window.addEventListener('mousedown', handleInteraction);
        window.addEventListener('keydown', handleInteraction);

        return () => {
            window.removeEventListener('mousedown', handleInteraction);
            window.removeEventListener('keydown', handleInteraction);
        };
    }, [openSettingsIndex]);

    return (
        <>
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
                                    <div id="app-boardtab-grid" className="flex w-full h-full rounded-lg bg-[#aaaaaa] border border-[#333333] overflow-hidden">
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
                                                                        openSettingsIndex={openSettingsIndex}
                                                                        setOpenSettingsIndex={setOpenSettingsIndex}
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

                            <div id="app-boardtab-nav" className="flex h-24 p-1.5 bg-neutral-200">
                                <button
                                    onClick={() => {
                                        setDirection(-1);
                                        setCurrentLevel(currentLevel - 1);
                                        ConfigManager.saveCurrentLevel(currentLevel - 1);
                                        OWAudioUtils.playSound("snd/ui/click1.mp3", 0.5);
                                    }}
                                    disabled={currentLevel === 1 || ConfigManager.loadFirstStartKey()}
                                    className="w-20 h-full bg-gradient-to-b from-amber-400 to-amber-500 rounded-l-lg flex items-center justify-center hover:brightness-110 active:brightness-90 disabled:opacity-50 disabled:grayscale transition-all shadow-[inset_0_2px_5px_rgba(255,255,255,0.4),0_2px_4px_rgba(0,0,0,0.4)] border-r border-amber-600 focus:outline-none disabled:cursor-not-allowed"
                                >
                                    <ChevronLeft size={36} strokeWidth={3} className="text-amber-950" />
                                </button>
                                
                                <div className="flex-1 h-full mx-1 flex flex-col items-center justify-center bg-gradient-to-b from-neutral-100 to-neutral-300 rounded shadow-inner border border-neutral-400">
                                    <span className="text-[10px] font-bold text-neutral-500 tracking-widest uppercase">Current</span>
                                    <span className="text-2xl font-black text-neutral-800 tracking-tighter">
                                        SET {currentLevel}
                                    </span>

                                    <button 
                                        className={`flex p-2 w-full justify-center z-10 text-[10px] font-bold rounded shadow-sm text-white transition-colors focus:outline-none ${recordState === 'recording' ? 'bg-red-600 hover:bg-red-500 animate-pulse' : recordState === 'awaiting_hotkey' ? 'bg-orange-500 hover:bg-orange-400' : 'bg-neutral-600 hover:bg-neutral-500'}`}
                                        onClick={handleRecordClick}
                                        disabled={ConfigManager.loadFirstStartKey()}
                                    >
                                        {recordState === 'idle' ? 'RECORD' : (recordState === 'awaiting_hotkey' ? 'PRESS HOTKEY' : 'STOP RECORD')}
                                    </button>
                                </div>
                                
                                <button
                                    onClick={() => {
                                        setDirection(1);
                                        setCurrentLevel(currentLevel + 1);
                                        ConfigManager.saveCurrentLevel(currentLevel + 1);
                                        OWAudioUtils.playSound("snd/ui/click2.mp3", 0.5);
                                    }}
                                    disabled={currentLevel === 9 || ConfigManager.loadFirstStartKey()}
                                    className="w-20 h-full bg-gradient-to-b from-amber-400 to-amber-500 rounded-r-lg flex items-center justify-center hover:brightness-110 active:brightness-90 disabled:opacity-50 disabled:grayscale transition-all shadow-[inset_0_2px_5px_rgba(255,255,255,0.4),0_2px_4px_rgba(0,0,0,0.4)] border-l border-amber-600 focus:outline-none disabled:cursor-not-allowed"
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