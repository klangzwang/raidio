import { useState, useEffect, useCallback } from 'react';
import { AudioVisualizer } from '../components/voice/AudioVisualizer';
import { EffectToggleButton } from '../components/voice/EffectToggleButton';
import { EffectControls } from '../components/voice/EffectControls';
import { MicSettingsPanel } from '../components/voice/MicSettingsPanel';
import { AUDIO_EFFECTS } from '../lib/effectsData';
import { audioEngine } from '../lib/audioEngine';
import { AudioEffect, EffectCategory } from '../types/types';
import { Sparkles, Mic, SlidersHorizontal, Info, Search, ShieldAlert, Volume2, MicOff } from 'lucide-react';
import { motion, AnimatePresence } from "framer-motion";

export function VoiceTab() {

    const [isMicActive, setIsMicActive] = useState(false);
    const [activeEffectId, setActiveEffectId] = useState<string>('bypass');
    const [isMonitoring, setIsMonitoring] = useState(false);
    const [inputGain, setInputGain] = useState(1.0);
    const [outputVolume, setOutputVolume] = useState(1.0);
    const [selectedCategory, setSelectedCategory] = useState<EffectCategory | 'all'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [micError, setMicError] = useState<string | null>(null);

    const [faustStatus, setFaustStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('ready');
    const [, setParamUpdateTick] = useState(0);

    // Initialize and check Faust status on mount
    useEffect(() => {
        const status = audioEngine.getFaustStatus();
        setFaustStatus(status.status);
    }, []);

    // Handle Microphone Start / Stop Toggle
    const handleToggleMic = async () => {
        setMicError(null);
        if (isMicActive) {
            audioEngine.stopMicrophone();
            setIsMicActive(false);
        } else {
            try {
                await audioEngine.startMicrophone();
                setIsMicActive(true);
            } catch (err: unknown) {
                console.error('Mikrofon Fehler:', err);
                const msg = err instanceof Error ? err.message : String(err);
                setMicError('Mikrofonzugriff fehlgeschlagen. Bitte erlaube den Mikrofonzugriff im Browser: ' + msg);
                setIsMicActive(false);
            }
        }
    };

    // Select active toggle effect (Single-selection logic: Only ONE active at a time)
    const handleSelectEffect = useCallback((effectId: string) => {
        setActiveEffectId(effectId);
        audioEngine.applyEffect(effectId);
    }, []);

    // Handle Direct Monitoring Toggle
    const handleToggleMonitoring = () => {
        const next = !isMonitoring;
        setIsMonitoring(next);
        audioEngine.setMonitoring(next);
    };

    // Handle Gain / Volume Adjustments
    const handleInputGainChange = (gain: number) => {
        setInputGain(gain);
        audioEngine.setInputGain(gain);
    };

    const handleOutputVolumeChange = (vol: number) => {
        setOutputVolume(vol);
        audioEngine.setOutputVolume(vol);
    };

    // Handle Parameter Adjustments for active effect
    const handleParamChange = (effectId: string, paramKey: string, value: number) => {
        audioEngine.setParamValue(effectId, paramKey, value);
        setParamUpdateTick((prev) => prev + 1);
    };

    const activeEffect = AUDIO_EFFECTS.find((eff) => eff.id === activeEffectId) || AUDIO_EFFECTS[0];

    // Filter effects based on Category and Search Query
    const filteredEffects = AUDIO_EFFECTS.filter((eff) => {
        const matchesCategory = selectedCategory === 'all' || eff.category === selectedCategory;
        const matchesQuery =
            eff.germanName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            eff.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesQuery;
    });

    return (
        <div id="app-voice-account" className="w-full h-full flex flex-col">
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
                    <div className="flex bg-[#777777]/20 w-full border-l border-r border-t border-[#444444] rounded-tl-lg rounded-tr-3xl">

                        <div className={`flex w-full justify-end`}>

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
                                        VOICES
                                    </motion.div>
                                </div>

                                <div className="flex scale-y-[1.3] translate-x-2 -translate-y-7">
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

                    </div>

                    <div className="flex flex-col h-full bg-[#777777]/20 border-l border-r border-b border-[#444444] rounded-b-lg overflow-y-auto no-scrollbar">
                        <div className="flex flex-col w-full p-4">

                            <div className="mb-4 shrink-0">

                                <button
                                    onClick={handleToggleMonitoring}
                                    title={isMonitoring ? 'Mithören auf Lautsprecher AKTIV (Kopfhörer empfohlen)' : 'Mithören DEAKTIVIERT'}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 border ${isMonitoring
                                        ? 'bg-indigo-950/70 text-indigo-300 border-indigo-700/80 shadow-sm'
                                        : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
                                    }`}
                                >
                                    <Volume2 className={`w-4 h-4 ${isMonitoring ? 'text-indigo-400 animate-pulse' : 'text-zinc-500'}`} />
                                    <span className="hidden md:inline">
                                    {isMonitoring ? 'Mithören An' : 'Mithören Aus'}
                                    </span>
                                </button>

                                <button
                                    onClick={handleToggleMic}
                                    className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 shadow-md ${isMicActive
                                        ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/40 ring-2 ring-rose-500/30'
                                        : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/40'
                                    }`}
                                >
                                    {isMicActive ? (
                                    <>
                                        <MicOff className="w-4 h-4" />
                                        <span>Mikrofon Stoppen</span>
                                    </>
                                    ) : (
                                    <>
                                        <Mic className="w-4 h-4" />
                                        <span>Mikrofon Starten</span>
                                    </>
                                    )}
                                </button>

                                <AudioVisualizer
                                analyserNode={audioEngine.getAnalyserNode()}
                                isMicActive={isMicActive}
                                activeEffectName={activeEffect.germanName}
                                />

                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                {filteredEffects.map((effect) => (
                                    <EffectToggleButton
                                    key={effect.id}
                                    effect={effect}
                                    isActive={activeEffectId === effect.id}
                                    onSelect={handleSelectEffect}
                                    />
                                ))}
                                </div>

                                {filteredEffects.length === 0 && (
                                <div className="p-8 text-center bg-zinc-900/40 rounded-2xl border border-zinc-800 text-zinc-400 text-sm">
                                    Keine Effekte für "{searchQuery}" gefunden.
                                </div>
                                )}

                                {/* Fine-Tuning Slider Panel for Currently Active Effect */}
                                <EffectControls effect={activeEffect} onParamChange={handleParamChange} />

                            </div>

                        </div>

                    </div>

                </motion.div>
            </AnimatePresence>

        </div>
    );
}
