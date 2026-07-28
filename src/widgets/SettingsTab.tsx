import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronDown, Play, Square, Check, Volume2, Mic, Keyboard, Info, X, User, LogOut, LogIn } from 'lucide-react';
import { invoke } from "@tauri-apps/api/core";
import { ConfigManager } from '../lib/ConfigManager';
import { AudioManager } from '../lib/AudioManager';
import { SetExporter } from '@/components/SetExporter';
import { Controller, HotkeyAction } from '../controller';
import { DivColored } from '../components/AnimatedBorder';
import { WebviewWindow } from '@tauri-apps/api/webviewWindow';
import {
    type RaidioUser,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    getCurrentSession,
    onAuthStateChange,
} from '../lib/supabase';

// import { PresetManager, VoicePreset } from '../lib/PresetManager';
// import * as Tone from 'tone';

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
        <div className="relative flex-col w-full overflow-visible bg-neutral-800 rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] border border-black mb-0">
            <div className="flex w-full items-stretch text-left transition-colors">

                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex-1 flex items-stretch text-left disabled:cursor-not-allowed"
                    disabled={ConfigManager.loadFirstStartKey()}
                >
                    <div className={`bg-gradient-to-b from-[#fff1df] to-[#aca595] px-5 py-4 font-black text-[1.1rem] tracking-wide text-[#090c19] flex-1 flex items-center ${isOpen ? "rounded-tl-lg" : "rounded-l-lg"} border-r-2 border-black`}>
                        {title}
                    </div>
                </button>

                <button
                    id="test-tone-btn"
                    onClick={onPlayTestTone}
                    title={isTestTonePlaying ? "Stop Test Tone" : "Play Test Tone"}
                    className={`w-14 ${isTestTonePlaying ? 'bg-amber-500' : 'bg-gradient-to-b from-amber-400 to-amber-500'} disabled:cursor-not-allowed hover:brightness-110 flex items-center justify-center shrink-0 transition-colors focus:outline-none border-r-2 border-black`}
                    disabled={ConfigManager.loadFirstStartKey()}
                >
                    {isTestTonePlaying ? (
                        <Square size={24} fill="currentColor" className="text-black" />
                    ) : (
                        <Play size={24} fill="currentColor" className="text-black" />
                    )}
                </button>

                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-stretch disabled:cursor-not-allowed"
                    disabled={ConfigManager.loadFirstStartKey()}
                >
                    <div className={`${isOpen ? "rounded-tr-lg" : "rounded-r-lg"} bg-gradient-to-b from-amber-400 to-amber-500 w-14 flex items-center justify-center shrink-0 hover:brightness-110 focus:outline-none transition-colors border-r border-black`}>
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
                        className="overflow-hidden bg-[#e2dbcf] rounded-b-lg border-t-2 border-black"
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
                                                className={`w-full flex items-center justify-between text-left px-3 py-3 rounded font-bold tracking-tight transition-colors ${isSelected ? 'bg-amber-500 text-black' : 'text-neutral-800 hover:bg-amber-400'}`}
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

// interface VoicePresetAccordionProps {
//     presets: VoicePreset[];
//     selectedPresetId: string | null;
//     onSelectPreset: (presetId: string) => void;
//     onEnabledPreset: () => void;
//     isPresetEnabled: boolean;
// }

// function VoicePresetAccordion({
//     presets,
//     selectedPresetId,
//     onSelectPreset,
//     onEnabledPreset,
//     isPresetEnabled,
// }: VoicePresetAccordionProps) {

//     const [isOpen, setIsOpen] = useState(false);

//     return (
//         <div className="w-full flex-col rounded-lg overflow-hidden bg-[#F3EBD8] shadow-[0_4px_0_0_rgba(0,0,0,0.5)] mb-4">
//             <div className="w-full flex items-stretch text-left transition-colors">
//                 <button
//                     onClick={() => setIsOpen(!isOpen)}
//                     className="flex-1 flex items-stretch text-left border-b-2 border-black"
//                 >
//                     <div className="bg-[#f9eedf] px-5 py-4 font-black text-[1.1rem] tracking-wide text-[#1B1D22] flex-1 font-sans flex items-center">
//                         VOICE-PRESETS
//                     </div>
//                     <div className="bg-[#F5B925] w-14 border-l-2 border-black flex items-center justify-center shrink-0 hover:bg-[#dca620] focus:outline-none transition-colors">
//                         {isOpen ? <ChevronUp size={24} strokeWidth={3} className="text-[#1B1D22]" /> : <ChevronDown size={24} strokeWidth={3} className="text-[#1B1D22]" />}
//                     </div>
//                 </button>
//                 <button
//                     id="voice-preset-btn"
//                     onClick={onEnabledPreset}
//                     title={isPresetEnabled ? "Disable VoicePreset" : "Enable VoicePreset"}
//                     className={`w-16 ${isPresetEnabled ? 'bg-[#dca620]' : 'bg-[#F5B925]'} hover:bg-[#dca620] border-l-2 border-b-2 border-black flex items-center justify-center shrink-0 transition-colors focus:outline-none`}
//                 >
//                     {isPresetEnabled ? (
//                         <div>ON</div>
//                     ) : (
//                         <div>OFF</div>
//                     )}
//                 </button>
//             </div>
//             <AnimatePresence initial={false}>
//                 {isOpen && (
//                     <motion.section
//                         initial={{ height: 0, opacity: 0 }}
//                         animate={{ height: "auto", opacity: 1 }}
//                         exit={{ height: 0, opacity: 0 }}
//                         transition={{ duration: 0.3, ease: "easeInOut" }}
//                         className="border-t-2 border-black overflow-hidden bg-[#F3EBD8]"
//                     >
//                         <div className="px-5 pb-6 pt-5 space-y-4">

//                             <ul className="space-y-2">
//                                 {presets.map((device) => {
//                                     const label = device.label || "Unknown Device";
//                                     const isSelected = device.presetId === selectedPresetId;

//                                     return (
//                                         <li key={device.presetId}>
//                                             <button
//                                                 onClick={() => onSelectPreset(device.presetId)}
//                                                 className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-md font-medium text-[0.95rem] tracking-tight transition-colors ${isSelected ? 'bg-[#1B1D22] text-[#F3EBD8]' : 'text-[#202428] hover:bg-[#e1d5be]'
//                                                     }`}
//                                             >
//                                                 <span className="truncate pr-4">{label}</span>
//                                                 {isSelected && <Check size={18} className="shrink-0" />}
//                                             </button>
//                                         </li>
//                                     );
//                                 })}
//                                 {presets.length === 0 && (
//                                     <div className="text-sm font-medium text-[#9A9B9F]">No presets found...</div>
//                                 )}
//                             </ul>
//                         </div>
//                     </motion.section>
//                 )}
//             </AnimatePresence>
//         </div>
//     );
// }

function HotkeySetting({ title, description, isAssigning, onStartAssign, onClear, currentValue, extraButton }: { title: string, description: string, isAssigning: boolean, onStartAssign: () => void, onClear: () => void, currentValue: string | null, extraButton: any }) {
    const [hovered, setHovered] = useState(false);

    return (
        <div className="flex items-center justify-between py-3 border-b border-neutral-800 last:border-0">
            <div className="flex flex-col pr-4">
                <span className="font-bold text-neutral-200 tracking-wide">{title}</span>
                <span className="text-[10px] text-neutral-500 leading-tight mt-0.5">{description}</span>
            </div>
            <div className="flex flex-col">
                <button
                    onMouseEnter={() => setHovered(true)}
                    onMouseLeave={() => setHovered(false)}
                    onClick={(e) => {
                        e.stopPropagation();
                        if (currentValue && !isAssigning) {
                            onClear();
                        } else if (!isAssigning) {
                            onStartAssign();
                        }
                    }}
                    className={`shrink-0 w-28 h-8 px-2 rounded flex items-center justify-center border-2 transition-all shadow-md focus:outline-none ${isAssigning ? 'bg-amber-500 border-amber-400 text-black animate-pulse' :
                        currentValue && hovered ? 'bg-red-500 border-red-400 text-white' :
                            'bg-neutral-800 border-black text-amber-400 hover:bg-neutral-700 disabled:cursor-not-allowed'
                        }`}
                    disabled={ConfigManager.loadFirstStartKey()}
                >
                    {isAssigning ? (
                        <span className="text-[10px] font-black truncate w-full text-center">PRESS KEY...</span>
                    ) : (
                        currentValue ? (
                            hovered ? <X size={16} strokeWidth={3} className="mx-auto" /> : <span className="text-[10px] font-black truncate w-full text-center">{currentValue}</span>
                        ) : (
                            <span className="text-[10px] font-black truncate w-full text-center">UNSET</span>
                        )
                    )}
                </button>

                {extraButton}

            </div>
        </div>
    );
}

// ─── Account Panel ────────────────────────────────────────────────────────────

type AuthMode = 'login' | 'register';

function AccountPanel() {
    const [user, setUser] = useState<RaidioUser | null>(null);
    const [mode, setMode] = useState<AuthMode>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);

    // Restore session on mount + subscribe to auth changes
    useEffect(() => {
        getCurrentSession().then((s) => {
            if (s?.user) setUser({ id: s.user.id, email: s.user.email });
        });
        return onAuthStateChange((_event, u) => setUser(u));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setInfo(null);
        setLoading(true);
        try {
            if (mode === 'login') {
                await signInWithEmail(email, password);
            } else {
                await signUpWithEmail(email, password);
                setInfo('Account erstellt! Bitte bestätige deine E-Mail.');
            }
            setEmail('');
            setPassword('');
        } catch (err: any) {
            setError(err.message ?? 'Unbekannter Fehler');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        setLoading(true);
        try { await signOut(); } catch { /* ignore */ } finally { setLoading(false); }
    };

    if (user) {
        return (
            <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 bg-neutral-800/60 border border-neutral-700 rounded-lg p-3">
                    <div className="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0">
                        <User size={18} className="text-amber-400" />
                    </div>
                    <div className="flex flex-col min-w-0">
                        <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">Eingeloggt als</span>
                        <span className="text-sm text-neutral-200 font-medium truncate">{user.email}</span>
                    </div>
                    <button
                        onClick={handleLogout}
                        disabled={loading}
                        className="ml-auto shrink-0 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-400 hover:text-red-400 transition-colors disabled:opacity-50"
                    >
                        <LogOut size={14} />
                        Logout
                    </button>
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {/* Mode toggle */}
            <div className="flex gap-1 bg-neutral-900 border border-black rounded-lg p-1">
                {(['login', 'register'] as AuthMode[]).map((m) => (
                    <button
                        key={m}
                        type="button"
                        onClick={() => { setMode(m); setError(null); setInfo(null); }}
                        className={`flex-1 py-1.5 rounded text-[11px] font-black uppercase tracking-widest transition-colors ${mode === m
                            ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-black'
                            : 'hover:bg-gradient-to-b from-[#222222] to-[#00000000] text-neutral-500 hover:text-neutral-300'
                            }`}
                    >
                        {m === 'login' ? 'Login' : 'Register'}
                    </button>
                ))}
            </div>

            {/* Fields */}
            <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-Mail"
                className="w-full bg-neutral-900 border border-black rounded-lg px-3 py-2 text-sm text-neutral-200 placeholder-neutral-600 outline-none focus:border-amber-500/60 transition-colors"
            />
            <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Passwort"
                className="w-full bg-neutral-900 border border-black rounded-lg px-3 py-2 text-sm text-neutral-200 placeholder-neutral-600 outline-none focus:border-amber-500/60 transition-colors"
            />

            {/* Feedback */}
            <AnimatePresence>
                {error && (
                    <motion.p
                        initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="text-[11px] text-red-400 font-medium"
                    >{error}</motion.p>
                )}
                {info && (
                    <motion.p
                        initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="text-[11px] text-green-400 font-medium"
                    >{info}</motion.p>
                )}
            </AnimatePresence>

            <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-gradient-to-b from-amber-400 to-amber-500 hover:brightness-110 active:bg-amber-600 text-black font-black text-[12px] uppercase tracking-widest transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
                {loading ? (
                    <span className="animate-pulse">Bitte warten…</span>
                ) : (
                    <><LogIn size={14} />{mode === 'login' ? 'Einloggen' : 'Account erstellen'}</>
                )}
            </button>
        </form>
    );
}

export function SettingsTab() {

    const [permissionDenied, setPermissionDenied] = useState(false);

    const [error, setError] = useState<string | null>(null);

    async function handleClick() {

        setError(null);
        try {
            // Ruft den Rust-Command "open_buymeacoffee" auf (src-tauri/src/main.rs).
            // Der eigentliche Öffnen-Vorgang läuft im Rust-Backend über den
            // offiziellen tauri-plugin-opener, nicht im Webview via window.open().
            await invoke("open_buymeacoffee");
        } catch (e) {
            setError(String(e));
        }
    }

    const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
    const [isTestTonePlaying, setIsTestTonePlaying] = useState(false);

    // const [presets, setPresets] = useState<VoicePreset[]>(PresetManager.getPresets());
    // const [selectedPresetId, setSelectedPresetId] = useState<string>("");
    // const [isPresetActive, setIsPresetActive] = useState<boolean>(false);
    // const micRef = useRef<Tone.UserMedia | null>(null);
    // const audioRef = useRef<HTMLAudioElement | null>(null);
    // const gateRef = useRef<Tone.Gate | null>(null);
    // const preset: VoicePreset = PresetManager.getPresetById(selectedPresetId)!;

    const [listeningFor, setListeningFor] = useState<HotkeyAction | null>(null);
    const [hotkeys, setHotkeys] = useState({
        radial: ConfigManager.loadRadialMenuKey(),
        mute: ConfigManager.loadMuteKey(),
        next: ConfigManager.loadNextSetKey(),
        prev: ConfigManager.loadPrevSetKey(),
        voice: ConfigManager.loadVoiceKey(),
    });

    const audioCtxRef = useRef<AudioContext | null>(null);
    const oscillatorRef = useRef<OscillatorNode | null>(null);

    useEffect(() => {
        const handleStarted = (e: Event) => setListeningFor((e as CustomEvent).detail);
        const handleCancelled = () => setListeningFor(null);
        const handleAssigned = (e: Event) => {
            const { action, key } = (e as CustomEvent).detail;
            setHotkeys(prev => ({ ...prev, [action]: key }));
            setListeningFor(null);
        };

        window.addEventListener('hotkey-assign-started', handleStarted);
        window.addEventListener('hotkey-assign-cancelled', handleCancelled);
        window.addEventListener('hotkey-assigned', handleAssigned);

        return () => {
            window.removeEventListener('hotkey-assign-started', handleStarted);
            window.removeEventListener('hotkey-assign-cancelled', handleCancelled);
            window.removeEventListener('hotkey-assigned', handleAssigned);
        };
    }, []);

    // useEffect(() => {
    //     const savedPresetId = ConfigManager.loadPreset();
    //     if (savedPresetId) {
    //         setSelectedPresetId(savedPresetId);
    //     }

    //     const initPresets = async () => {
    //         try {
    //             const preset = PresetManager.getInstance();
    //             setPresets(PresetManager.getPresets());
    //         } catch (err) {
    //             console.error("[Audio] Error initializing presets: ", err);
    //         }
    //     };
    //     initPresets();
    // }, []);

    // const handleSelectPreset = (presetId: string) => {
    //     setSelectedPresetId(presetId);
    //     ConfigManager.savePreset(presetId);
    // };

    // const togglePreset = async () => {
    //     setIsPresetActive(!isPresetActive);
    //     if (isPresetActive) {
    //         deactivatePreset();
    //     } else {
    //         activatePreset();
    //     }
    // };

    // const deactivatePreset = () => {
    //     setIsPresetActive(false);

    //     if (micRef.current) {
    //         micRef.current.close();
    //         micRef.current.disconnect();
    //     }
    //     if (gateRef.current) {
    //         gateRef.current.disconnect();
    //         gateRef.current.dispose();
    //         gateRef.current = null;
    //     }
    //     if (audioRef.current) {
    //         audioRef.current.pause();
    //         audioRef.current.srcObject = null;
    //         audioRef.current = null;
    //     }
    // };

    // const activatePreset = async () => {
    //     try {
    //         await Tone.start();

    //         const mic = new Tone.UserMedia();
    //         await mic.open();
    //         micRef.current = mic;

    //         const gate = new Tone.Gate({
    //             threshold: preset?.pitchEffectChain?.noiseGate ?? -40,
    //             smoothing: 0.1
    //         });
    //         gateRef.current = gate;

    //         const pitchShift = new Tone.PitchShift({
    //             pitch: preset?.pitchEffectChain?.pitch ?? 0,
    //             windowSize: 0.1
    //         });
    //         const distortion = new Tone.Distortion({
    //             distortion: preset?.pitchEffectChain?.distortion ?? 0,
    //             wet: 0.3
    //         });
    //         const reverb = new Tone.Reverb({
    //             decay: preset?.pitchEffectChain?.reverb ?? 0,
    //             preDelay: 0.01,
    //             wet: 0.25
    //         });

    //         const dest = Tone.getContext().createMediaStreamDestination();

    //         mic.connect(gate);
    //         gate.connect(pitchShift);
    //         pitchShift.connect(distortion);
    //         distortion.connect(reverb);
    //         reverb.connect(dest);

    //         const audio = new Audio();
    //         audio.autoplay = true;

    //         if (selectedDeviceId && 'setSinkId' in audio) {
    //             await (audio as any).setSinkId(selectedDeviceId);
    //         }

    //         audio.srcObject = dest.stream;
    //         audio.play().catch(err => console.error("Audio play error:", err));

    //         audioRef.current = audio;

    //         setIsPresetActive(true);
    //     } catch (err) {
    //         console.error("Fehler beim Zugriff auf das Mikrofon:", err);
    //     }
    // };

    useEffect(() => {
        const savedDeviceId = ConfigManager.loadAudioDevice();
        if (savedDeviceId) {
            setSelectedDeviceId(savedDeviceId);
        }

        const initAudio = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                stream.getTracks().forEach(t => t.stop());
                setPermissionDenied(false);

                const allDevices = await navigator.mediaDevices.enumerateDevices();
                const audioOutputs = allDevices.filter(d => d.kind === 'audiooutput');
                setDevices(audioOutputs);

                // if (!savedDeviceId && audioOutputs.length > 0) {
                //     const defaultDevice = audioOutputs.find(d => d.deviceId === 'default') || audioOutputs[0];
                //     handleSelectDevice(defaultDevice.deviceId);
                // }
            } catch (err) {
                console.error("[Audio] Error initializing devices: ", err);
                setPermissionDenied(true);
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
            console.error(err);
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
            if (isTestTonePlaying && e.code !== 'Escape') {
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

    const resetMuted = () => {
        AudioManager.getInstance().setMuted(false);
        window.dispatchEvent(new CustomEvent('mute-changed'));
    }

    const openGameWindow = async () => {

        const windowLabel = 'game';
        const existingWindow = await WebviewWindow.getByLabel(windowLabel);

        if (existingWindow) {
            await existingWindow.setFocus();
            return;
        }

        const newWindow = new WebviewWindow(windowLabel, {
            url: 'game.html',
            title: 'ARC Raiders',
            width: 1280,
            height: 720,
            resizable: true,
        });

        newWindow.once('tauri://created', () => {
            // console.log('');
        });

        newWindow.once('tauri://error', (e) => {
            // console.error('Error', e);
        });
    };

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

                    <div className="flex w-full p-2 pb-0 pl-6">
                        <div className="bg-neutral-900 border border-black rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] p-4 mb-8 flex flex-col gap-3 w-full">
                            <div className="flex flex-col">
                                <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">Active Audio Device</span>
                                <span className="text-sm text-neutral-300 font-medium">
                                    {devices.find(d => d.deviceId === selectedDeviceId)?.label || selectedDeviceId || "None"}
                                </span>
                            </div>
                            {/* <div className="flex flex-col">
                                <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">Active Voice Preset</span>
                                <span className="text-sm text-neutral-300 font-medium truncate">
                                    {presets.find(p => p.presetId === selectedPresetId)?.label || "None"}
                                </span>
                            </div> */}
                            <div className="flex flex-col">
                                <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">Hotkeys</span>
                                <span className="text-sm text-amber-500/80 font-mono tracking-tighter truncate">
                                    {hotkeys.radial || "UNSET"} • {hotkeys.mute || "UNSET"} • {hotkeys.next || "UNSET"} • {hotkeys.prev || "UNSET"}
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
                    {/* className="bg-neutral-900 border border-black rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] p-4 mb-8 flex items-center gap-4 hover:border-amber-500 transition-colors group" */}
                    <div className="flex w-full p-2 pt-0 pb-8 pl-6">
                        <DivColored roundedValue='rounded-lg' style="bg-neutral-900 border border-black shadow-[0_4px_10px_rgba(0,0,0,0.6)] p-4 mb-2 flex items-center gap-4 group">
                            <button
                                type="button"
                                onClick={handleClick}
                                className="shrink-0 text-[#FF424D] hover:scale-110 transition-transform disabled:cursor-not-allowed"
                            >
                                <img src="img/coffee.png" className="w-12 h-12" />
                            </button>
                            <div className="flex flex-col">
                                <span className="text-sm font-bold text-neutral-200 group-hover:text-amber-500 transition-colors">Buy me Coffee</span>
                                <span className="text-[11px] text-neutral-400">If you enjoy using this App, consider supporting the development. Your help keeps the updates coming and the project alive!</span>
                            </div>
                        </DivColored>
                    </div>

                    <div id="app-settings-devices">
                        <div className="flex flex-col w-full px-4">
                            <h2 className="text-neutral-300 font-black uppercase tracking-widest text-sm flex items-center gap-2 w-full">
                                <Volume2 size={22} className="shrink-0" />
                                <span className="shrink-0">Audio</span>
                                <span className="flex-grow h-[1px] bg-neutral-600/80 self-center ml-2" />
                            </h2>
                        </div>

                        <div className="flex flex-col w-full p-2 pl-6 pb-6">
                            <DivColored roundedValue='rounded-xl'>
                                <AudioDeviceAccordion
                                    title="AUDIO DEVICES"
                                    devices={devices}
                                    selectedDeviceId={selectedDeviceId}
                                    onSelectDevice={handleSelectDevice}
                                    onPlayTestTone={toggleTestTone}
                                    isTestTonePlaying={isTestTonePlaying}
                                    defaultOpen={false}
                                />
                            </DivColored>
                            {permissionDenied && (
                                <div className="p-4 bg-red-900/50 border border-red-500 rounded-lg mb-4 text-center">
                                    <p className="text-red-200 text-sm mb-2 font-bold">Microphone blocked!</p>
                                    <p className="text-[12px] mt-2 bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded transition-colors">
                                        You did not authorise the microphone during set-up. Close Raidio.
                                        In the folder /YOUR-USERNAME/AppData/Local, delete the folder ./com.valeart.raidio
                                        Then restart Raidio and click on ‘Authorise’.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* <div className="flex flex-col w-full px-4">
                            <h2 className="text-neutral-300 font-black uppercase tracking-widest text-sm flex items-center gap-2 w-full">
                                <Mic size={22} className="shrink-0" /> 
                                <span className="shrink-0">Voices</span>
                                <span className="flex-grow h-[1px] bg-neutral-600/80 self-center ml-2" />
                            </h2>
                        </div>

                        <div className="flex w-full p-2 pl-6 pb-6">
                            <VoicePresetAccordion
                                presets={presets}
                                selectedPresetId={selectedPresetId}
                                onSelectPreset={handleSelectPreset}
                                onEnabledPreset={togglePreset}
                                isPresetEnabled={isPresetActive}
                            />
                        </div> */}
                    </div>

                    <div id="app-settings-hotkeys">
                        <div className="flex flex-col w-full px-4">
                            <h2 className="text-neutral-300 font-black uppercase tracking-widest text-sm flex items-center gap-2 w-full">
                                <Keyboard size={22} className="shrink-0" />
                                <span className="shrink-0">Hotkeys</span>
                                <span className="flex-grow h-[1px] bg-neutral-600/80 self-center ml-2" />
                            </h2>
                        </div>

                        <div className="flex w-full p-2 pl-6 pb-6 flex-col">
                            <DivColored roundedValue='rounded-lg'>
                                <div className="bg-neutral-900 border border-black rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] px-4">
                                    <HotkeySetting
                                        title="Radial Menu"
                                        description="Open the quick selection ring."
                                        isAssigning={listeningFor === 'radial'}
                                        onStartAssign={() => Controller.getInstance().startAssigningHotkey('radial')}
                                        onClear={() => { ConfigManager.saveRadialMenuKey(''); setHotkeys({ ...hotkeys, radial: null }); }}
                                        currentValue={hotkeys.radial}
                                        extraButton={
                                            <button
                                                className={`text-[10px] font-black truncate text-center shrink-0 w-28 h-8 px-2 rounded flex items-center justify-center border-2 transition-all shadow-md focus:outline-none bg-neutral-800 border-black text-amber-400 hover:bg-neutral-700 disabled:cursor-not-allowed`}
                                                onClick={openGameWindow}
                                            >
                                                TEST
                                            </button>
                                        }
                                    />
                                    <HotkeySetting
                                        title="Mute All"
                                        description="Immediately stop all currently playing sounds."
                                        isAssigning={listeningFor === 'mute'}
                                        onStartAssign={() => Controller.getInstance().startAssigningHotkey('mute')}
                                        onClear={() => { ConfigManager.saveMuteKey(''); setHotkeys({ ...hotkeys, mute: null }); resetMuted(); }}
                                        currentValue={hotkeys.mute}
                                        extraButton={<></>}
                                    />
                                    <HotkeySetting
                                        title="Next Set"
                                        description="Switch to the next soundboard page."
                                        isAssigning={listeningFor === 'next'}
                                        onStartAssign={() => Controller.getInstance().startAssigningHotkey('next')}
                                        onClear={() => { ConfigManager.saveNextSetKey(''); setHotkeys({ ...hotkeys, next: null }); }}
                                        currentValue={hotkeys.next}
                                        extraButton={<></>}
                                    />
                                    <HotkeySetting
                                        title="Previous Set"
                                        description="Switch to the previous soundboard page."
                                        isAssigning={listeningFor === 'prev'}
                                        onStartAssign={() => Controller.getInstance().startAssigningHotkey('prev')}
                                        onClear={() => { ConfigManager.savePrevSetKey(''); setHotkeys({ ...hotkeys, prev: null }); }}
                                        currentValue={hotkeys.prev}
                                        extraButton={<></>}
                                    />
                                    <HotkeySetting
                                        title="Voice Effects"
                                        description="Toggle Voice Effects ON/OFF."
                                        isAssigning={listeningFor === 'voice'}
                                        onStartAssign={() => Controller.getInstance().startAssigningHotkey('voice')}
                                        onClear={() => { ConfigManager.saveVoiceKey(''); setHotkeys({ ...hotkeys, voice: null }); }}
                                        currentValue={hotkeys.voice}
                                        extraButton={<></>}
                                    />
                                </div>
                            </DivColored>
                        </div>
                    </div>

                    <div id="app-settings-account">
                        <div className="flex flex-col w-full px-4">
                            <h2 className="text-neutral-300 font-black uppercase tracking-widest text-sm flex items-center gap-2 w-full">
                                <User size={22} className="shrink-0" />
                                <span className="shrink-0">Account</span>
                                <span className="flex-grow h-[1px] bg-neutral-600/80 self-center ml-2" />
                            </h2>
                        </div>

                        <div className="flex flex-col w-full p-2 pl-6 pb-6">
                            <DivColored roundedValue='rounded-lg' style="w-full">
                                <div className="bg-neutral-900 border border-black rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] p-4 w-full">
                                    <AccountPanel />
                                </div>
                            </DivColored>
                        </div>
                    </div>

                    <SetExporter />


                </div>

            </motion.div>
        </AnimatePresence>
    );
}