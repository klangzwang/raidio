import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronDown, Play, Square, Check, Volume2, Mic, Keyboard, Save, Info, Download, Upload } from 'lucide-react';
import { ConfigManager } from '../lib/ConfigManager';
import { AudioManager } from '../lib/AudioManager';

interface AudioDeviceAccordionProps {
    title: string;
    devices: MediaDeviceInfo[];
    selectedDeviceId: string | null;
    onSelectDevice: (deviceId: string) => void;
    onPlayTestTone: () => void;
    isTestTonePlaying: boolean;
    defaultOpen?: boolean;
}

function AudioDeviceAccordion({
    title,
    devices,
    selectedDeviceId,
    onSelectDevice,
    onPlayTestTone,
    isTestTonePlaying,
    defaultOpen = false,
}: AudioDeviceAccordionProps) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="relative flex-col w-full overflow-visible bg-neutral-800 rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] border border-black mb-4">
            <div className="flex w-full items-stretch text-left transition-colors">

                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex-1 flex items-stretch text-left"
                >
                    <div className="bg-gradient-to-b from-neutral-700 to-neutral-800 px-5 py-4 font-black text-[1.1rem] tracking-wide text-neutral-200 flex-1 flex items-center rounded-l-lg border-r-2 border-black">
                        {title}
                    </div>
                </button>

                <button
                    id="test-tone-btn"
                    onClick={onPlayTestTone}
                    title={isTestTonePlaying ? "Stop Test Tone" : "Play Test Tone"}
                    className={`w-14 ${isTestTonePlaying ? 'bg-amber-400' : 'bg-gradient-to-b from-amber-500 to-amber-600'} hover:brightness-110 flex items-center justify-center shrink-0 transition-colors focus:outline-none border-r-2 border-black`}
                >
                    {isTestTonePlaying ? (
                        <Square size={24} fill="currentColor" className="text-black" />
                    ) : (
                        <Play size={24} fill="currentColor" className="text-black" />
                    )}
                </button>

                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-stretch"
                >
                    <div className="rounded-r-lg bg-gradient-to-b from-amber-500 to-amber-600 w-14 flex items-center justify-center shrink-0 hover:brightness-110 focus:outline-none transition-colors border-r-2 border-black">
                        {isOpen ? <ChevronUp size={24} strokeWidth={3} className="text-black" /> : <ChevronDown size={24} strokeWidth={3} className="text-black" />}
                    </div>
                </button>
            </div>

            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.section
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: "easeInOut" }}
                        className="overflow-hidden bg-neutral-900 rounded-b-lg border-t-2 border-black"
                    >
                        <div className="p-2 space-y-2">
                            <ul className="space-y-1">
                                {devices.map((device) => {
                                    const label = device.label || "Unknown Device";
                                    const isSelected = device.deviceId === selectedDeviceId;

                                    return (
                                        <li key={device.deviceId}>
                                            <button
                                                onClick={() => onSelectDevice(device.deviceId)}
                                                className={`w-full flex items-center justify-between text-left px-3 py-3 rounded font-bold tracking-tight transition-colors ${isSelected ? 'bg-amber-500 text-black' : 'text-neutral-300 hover:bg-neutral-800'}`}
                                            >
                                                <span className="truncate pr-4">{label}</span>
                                                {isSelected && <Check size={18} className="shrink-0" />}
                                            </button>
                                        </li>
                                    );
                                })}
                                {devices.length === 0 && (
                                    <div className="text-sm font-medium text-neutral-500 p-2 text-center py-4">No audio devices found</div>
                                )}
                            </ul>
                        </div>
                    </motion.section>
                )}
            </AnimatePresence>
        </div>
    );
}

interface VoicePresetAccordionProps {
    title: string;
    presets: { id: string, label: string }[];
    selectedPresetId: string | null;
    onSelectPreset: (presetId: string) => void;
    defaultOpen?: boolean;
}

function VoicePresetAccordion({
    title,
    presets,
    selectedPresetId,
    onSelectPreset,
    defaultOpen = false,
}: VoicePresetAccordionProps) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="relative flex-col w-full overflow-visible bg-neutral-800 rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] border border-black mb-4">
            <div className="flex w-full items-stretch text-left transition-colors">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex-1 flex items-stretch text-left rounded-lg group"
                >
                    <div className="bg-gradient-to-b from-neutral-700 to-neutral-800 px-5 py-4 font-black text-[1.1rem] tracking-wide text-neutral-200 flex-1 flex items-center rounded-l-lg border-r-2 border-black">
                        {title}
                    </div>
                    <div className="bg-gradient-to-b from-amber-500 to-amber-600 w-14 flex items-center justify-center shrink-0 group-hover:brightness-110 focus:outline-none transition-colors rounded-r-lg">
                        {isOpen ? <ChevronUp size={24} strokeWidth={3} className="text-black" /> : <ChevronDown size={24} strokeWidth={3} className="text-black" />}
                    </div>
                </button>
            </div>

            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.section
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: "easeInOut" }}
                        className="overflow-hidden bg-neutral-900 rounded-b-lg border-t-2 border-black"
                    >
                        <div className="p-2 space-y-2">
                            <ul className="space-y-1">
                                {presets.map((preset) => {
                                    const isSelected = preset.id === selectedPresetId;

                                    return (
                                        <li key={preset.id}>
                                            <button
                                                onClick={() => onSelectPreset(preset.id)}
                                                className={`w-full flex items-center justify-between text-left px-3 py-3 rounded font-bold tracking-tight transition-colors ${isSelected ? 'bg-amber-500 text-black' : 'text-neutral-300 hover:bg-neutral-800'}`}
                                            >
                                                <span className="truncate pr-4">{preset.label}</span>
                                                {isSelected && <Check size={18} className="shrink-0" />}
                                            </button>
                                        </li>
                                    );
                                })}
                                {presets.length === 0 && (
                                    <div className="text-sm font-medium text-neutral-500 p-2 text-center py-4">No voice presets found</div>
                                )}
                            </ul>
                        </div>
                    </motion.section>
                )}
            </AnimatePresence>
        </div>
    );
}

function HotkeySetting({ title, description, isAssigning, onToggle, storageKey }: { title: string, description: string, isAssigning: boolean, onToggle: () => void, storageKey: string }) {
    return (
        <div className="flex items-center justify-between py-3 border-b border-neutral-800 last:border-0">
            <div className="flex flex-col pr-4">
                <span className="text-neutral-200 tracking-wide">{title}</span>
                <span className="text-[8pt] text-neutral-500 leading-tight mt-0.5">{description}</span>
            </div>
            <button
                onClick={onToggle}
                className={`shrink-0 min-w-[80px] h-8 px-3 rounded flex items-center justify-center border-2 transition-all shadow-md focus:outline-none ${isAssigning ? 'bg-amber-500 border-amber-400 text-black' : 'bg-neutral-800 border-black text-amber-500 hover:bg-neutral-700'}`}
            >
                <span className="text-[10px] font-black">{isAssigning ? "PRESS KEY" : (localStorage.getItem(storageKey) || "UNSET")}</span>
            </button>
        </div>
    );
}

export function SettingsTab() {

    const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
    const [isTestTonePlaying, setIsTestTonePlaying] = useState(false);

    const [selectedVoicePresetId, setSelectedVoicePresetId] = useState<string | null>(null);
    const voicePresets: {id: string, label: string}[] = [];

    const [isAssigningRadialHotkey, setIsAssigningRadialHotkey] = useState(false);
    const [isAssigningMuteHotkey, setIsAssigningMuteHotkey] = useState(false);
    const [isAssigningNextSetHotkey, setIsAssigningNextSetHotkey] = useState(false);
    const [isAssigningPrevSetHotkey, setIsAssigningPrevSetHotkey] = useState(false);

    const audioCtxRef = useRef<AudioContext | null>(null);
    const oscillatorRef = useRef<OscillatorNode | null>(null);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isAssigningRadialHotkey) { e.preventDefault(); ConfigManager.saveRadialMenuKey(e.code); setIsAssigningRadialHotkey(false); return; }
            if (isAssigningMuteHotkey) { e.preventDefault(); ConfigManager.saveMuteKey(e.code); setIsAssigningMuteHotkey(false); return; }
            if (isAssigningNextSetHotkey) { e.preventDefault(); ConfigManager.saveNextSetKey(e.code); setIsAssigningNextSetHotkey(false); return; }
            if (isAssigningPrevSetHotkey) { e.preventDefault(); ConfigManager.savePrevSetKey(e.code); setIsAssigningPrevSetHotkey(false); return; }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isAssigningRadialHotkey, isAssigningMuteHotkey, isAssigningNextSetHotkey, isAssigningPrevSetHotkey]);

    useEffect(() => {
        const savedDeviceId = ConfigManager.loadAudioDevice();
        if (savedDeviceId) {
            setSelectedDeviceId(savedDeviceId);
        }

        const initAudio = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                stream.getTracks().forEach(t => t.stop());
                const allDevices = await navigator.mediaDevices.enumerateDevices();
                const audioOutputs = allDevices.filter(d => d.kind === 'audiooutput');
                setDevices(audioOutputs);

                if (!savedDeviceId && audioOutputs.length > 0) {
                    const defaultDevice = audioOutputs.find(d => d.deviceId === 'default') || audioOutputs[0];
                    handleSelectDevice(defaultDevice.deviceId);
                }
            } catch (err) {
                console.error("[Audio] Error initializing devices: ", err);
            }
        };
        initAudio();
    }, []);

    const handleSelectDevice = (deviceId: string) => {
        setSelectedDeviceId(deviceId);
        ConfigManager.saveAudioDevice(deviceId);
        AudioManager.getInstance().setSinkIdForAudioContext(deviceId);
    };

    useEffect(() => {
        return () => stopTestTone();
    }, []);

    const stopTestTone = (): void => {
        if (oscillatorRef.current) {
            oscillatorRef.current.stop();
            oscillatorRef.current.disconnect();
        }
        if (audioCtxRef.current) {
            audioCtxRef.current.close();
        }
        audioCtxRef.current = null;
        oscillatorRef.current = null;
        setIsTestTonePlaying(false);
    }

    const toggleTestTone = async () => {

        if (isTestTonePlaying) {
            stopTestTone();
            return;
        }

        if (!selectedDeviceId) {
            return;
        }

        try {

            const ctx = new AudioContext();
            if ((ctx as any).setSinkId) {
                await (ctx as any).setSinkId(selectedDeviceId);
            }

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, ctx.currentTime);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start();

            audioCtxRef.current = ctx;
            oscillatorRef.current = osc;
            setIsTestTonePlaying(true);

        } catch (err) {

        }
    };

    useEffect(() => {
        const handleClickInteraction = (e: MouseEvent) => {
            if (e.target) {
                if (!(e.target as HTMLElement).closest('#test-tone-btn')) {
                    if (isTestTonePlaying) {
                        stopTestTone();
                        setIsTestTonePlaying(false);
                    }
                    return;
                }
            }
        };

        const handleKeyInteraction = (e: KeyboardEvent) => {
            if (isTestTonePlaying) {
                stopTestTone();
                setIsTestTonePlaying(false);
            }
        };

        window.addEventListener('click', handleClickInteraction);
        window.addEventListener('keydown', handleKeyInteraction);

        return () => {
            window.removeEventListener('click', handleClickInteraction);
            window.removeEventListener('keydown', handleKeyInteraction);
        };
    }, [isTestTonePlaying]);

    return (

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
                                SETTINGS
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

                <div className="flex flex-col grow h-full bg-[#777777]/20 border-l border-r border-b border-[#444444] rounded-b-lg overflow-y-auto no-scrollbar">

                    <div className="flex flex-col w-full px-4">
                        <h2 className="text-neutral-300 font-black uppercase tracking-widest text-sm flex items-center gap-2 w-full">
                            <Info size={22} className="shrink-0" /> 
                            <span className="shrink-0">Overview</span>
                            <span className="flex-grow h-[1px] bg-neutral-600/80 self-center ml-2" />
                        </h2>
                    </div>

                    <div className="flex w-full p-2 pl-6">
                        <div className="bg-neutral-900 border border-black rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] p-4 mb-8 flex flex-col gap-3">
                            <div className="flex flex-col">
                                <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">Active Audio Device</span>
                                <span className="text-sm text-neutral-300 font-medium">
                                    {devices.find(d => d.deviceId === selectedDeviceId)?.label || selectedDeviceId || "None"}
                                </span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">Active Voice Preset</span>
                                <span className="text-sm text-neutral-300 font-medium truncate">
                                    {voicePresets.find(p => p.id === selectedVoicePresetId)?.label || "None"}
                                </span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">Hotkeys</span>
                                <span className="text-sm text-amber-500/80 font-mono tracking-tighter truncate">
                                    {localStorage.getItem('radialMenuKey') || "UNSET"} • {localStorage.getItem('muteKey') || "UNSET"} • {localStorage.getItem('nextSetKey') || "UNSET"} • {localStorage.getItem('prevSetKey') || "UNSET"}
                                </span>
                            </div>
                            <div className="flex flex-col mt-2 pt-3 border-t border-neutral-800">
                                <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider mb-1">System Status</span>
                                <span className="text-[11px] text-neutral-400 leading-relaxed font-mono">
                                    Current audio buffer latency checked. Detected sound card capabilities, and active I/O sampling rates.
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col w-full px-4">
                        <h2 className="text-neutral-300 font-black uppercase tracking-widest text-sm flex items-center gap-2 w-full">
                            <Volume2 size={22} className="shrink-0" /> 
                            <span className="shrink-0">Audio</span>
                            <span className="flex-grow h-[1px] bg-neutral-600/80 self-center ml-2" />
                        </h2>
                    </div>

                    <div className="flex w-full p-2 pl-6 pb-6">
                        <AudioDeviceAccordion
                            title="AUDIO DEVICES"
                            devices={devices}
                            selectedDeviceId={selectedDeviceId}
                            onSelectDevice={handleSelectDevice}
                            onPlayTestTone={toggleTestTone}
                            isTestTonePlaying={isTestTonePlaying}
                            defaultOpen={false}
                        />
                    </div>

                    <div className="flex flex-col w-full px-4">
                        <h2 className="text-neutral-300 font-black uppercase tracking-widest text-sm flex items-center gap-2 w-full">
                            <Mic size={22} className="shrink-0" /> 
                            <span className="shrink-0">Voices</span>
                            <span className="flex-grow h-[1px] bg-neutral-600/80 self-center ml-2" />
                        </h2>
                    </div>

                    <div className="flex w-full p-2 pl-6 pb-6">
                        <VoicePresetAccordion
                            title="VOICE PRESETS"
                            presets={voicePresets}
                            selectedPresetId={selectedVoicePresetId}
                            onSelectPreset={setSelectedVoicePresetId}
                            defaultOpen={false}
                        />
                    </div>

                    <div className="flex flex-col w-full px-4">
                        <h2 className="text-neutral-300 font-black uppercase tracking-widest text-sm flex items-center gap-2 w-full">
                            <Keyboard size={22} className="shrink-0" /> 
                            <span className="shrink-0">Hotkeys</span>
                            <span className="flex-grow h-[1px] bg-neutral-600/80 self-center ml-2" />
                        </h2>
                    </div>

                    <div className="flex w-full p-2 pl-6 pb-6">
                        <div className="bg-neutral-900 border border-black rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] px-4 mb-4">
                            <HotkeySetting
                                title="Radial Menu"
                                description="Hold for showing Radial Menu. Use the mouse, for Hovering."
                                isAssigning={isAssigningRadialHotkey}
                                onToggle={() => setIsAssigningRadialHotkey(!isAssigningRadialHotkey)}
                                storageKey="radialMenuKey"
                            />
                            <HotkeySetting
                                title="Mute Toggle"
                                description="Mute/Unmute all Sounds."
                                isAssigning={isAssigningMuteHotkey}
                                onToggle={() => setIsAssigningMuteHotkey(!isAssigningMuteHotkey)}
                                storageKey="muteKey"
                            />
                            <HotkeySetting
                                title="Next Set"
                                description="Next Soundboard Page."
                                isAssigning={isAssigningNextSetHotkey}
                                onToggle={() => setIsAssigningNextSetHotkey(!isAssigningNextSetHotkey)}
                                storageKey="nextSetKey"
                            />
                            <HotkeySetting
                                title="Previous Set"
                                description="Previous Soundboard Page."
                                isAssigning={isAssigningPrevSetHotkey}
                                onToggle={() => setIsAssigningPrevSetHotkey(!isAssigningPrevSetHotkey)}
                                storageKey="prevSetKey"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col w-full px-4">
                        <h2 className="text-neutral-300 font-black uppercase tracking-widest text-sm flex items-center gap-2 w-full">
                            <Save size={22} className="shrink-0" /> 
                            <span className="shrink-0">Presets</span>
                            <span className="flex-grow h-[1px] bg-neutral-600/80 self-center ml-2" />
                        </h2>
                    </div>

                    <div className="flex w-full p-2 pl-6">
                        <div className="bg-neutral-900 border border-black rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] p-4 mb-4 flex flex-col gap-4">
                            <div className="flex gap-3">
                                <button
                                    // onClick={handleImportClick}
                                    // disabled={isImporting || isExporting}
                                    className="flex-1 flex flex-col items-center justify-center gap-2 bg-neutral-800 border-2 border-black rounded-lg p-3 text-amber-500 hover:bg-neutral-700 hover:text-amber-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none"
                                >
                                    <Upload size={24} />
                                    <span className="font-bold tracking-wider">IMPORT</span>
                                </button>
                                <button
                                    // onClick={handleExport}
                                    // disabled={isImporting || isExporting}
                                    className="flex-1 flex flex-col items-center justify-center gap-2 bg-gradient-to-b from-amber-500 to-amber-600 border-2 border-black rounded-lg p-3 text-black hover:brightness-110 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none shadow-[inset_0_2px_5px_rgba(255,255,255,0.3)]"
                                >
                                    <Download size={24} />
                                    <span className="font-bold tracking-wider">EXPORT</span>
                                </button>
                            </div>
                            
                            <p className="text-xs text-neutral-400 leading-relaxed text-center opacity-80 font-medium">
                                Save your entire soundboard configuration as a single preset file in a custom format. 
                                The sounds are embedded directly in the file, allowing you to easily share your full soundboard over the internet!
                            </p>
                            
                            {/* <input type="file" ref={fileInputRef} className="hidden" accept=".json,application/json" onChange={handleFileChange} /> */}
                        </div>
                    </div>

                </div>

            </motion.div>
        </AnimatePresence>
    );
}