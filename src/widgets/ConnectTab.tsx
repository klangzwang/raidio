import { useState, useEffect, useCallback } from 'react';
import type { VoiceMeeterState } from "types/types";
import { getVoiceMeeterState, loginVoiceMeeter, logoutVoiceMeeter, restartAudioEngine } from "listener/Events";
import StripCard from "components/cards/StripCard";
import BusCard from "components/cards/BusCard";
import { motion, AnimatePresence } from 'framer-motion';
import { TabTitle } from "components/TabTitle";

const POLL_INTERVAL_MS = 500;

export function ConnectTab() {

    const [state, setState] = useState<VoiceMeeterState | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [connecting, setConnecting] = useState(false);
    const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

    const fetchState = useCallback(async () => {
        try {
            const data = await getVoiceMeeterState();
            setState(data);
            setError(null);
            setLastUpdate(new Date());
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err);
            setError(msg);
            setState(null);
        }
    }, []);

    const handleConnect = async () => {
        try {
            setConnecting(true);
            setError(null);
            await loginVoiceMeeter();
            await fetchState();
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err);
            setError(msg);
        } finally {
            setConnecting(false);
        }
    };

    const handleDisconnect = async () => {
        try {
            await logoutVoiceMeeter();
            setState(null);
            setError(null);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err);
            setError(msg);
        }
    };

    const handleRestartAudio = async () => {
        try {
            await restartAudioEngine();
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err);
            setError(msg);
        }
    };

    // Auto-poll when connected
    useEffect(() => {
        if (!state?.connected) return;
        const interval = setInterval(fetchState, POLL_INTERVAL_MS);
        return () => clearInterval(interval);
    }, [state?.connected, fetchState]);

    // Try connecting on mount
    useEffect(() => {
        handleConnect();
    }, []);

    return (
        <TabTitle
            name='CONNECT'
            Content={() => {
                return (
                    <div className="flex w-full h-full">

                        {state?.connected && (
                            <p>CONNECTED</p>
                        )}
                        {!state?.connected && (
                            <p>DISCONNECTED</p>
                        )}

                {/* <section className="relative w-full max-w-2xl mx-auto pt-8">
                <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-700 -translate-y-1/2 z-0"></div>
                
                <div className="flex justify-between items-center w-full px-12 md:px-24 relative z-10">
                    <div className="w-20 h-20 rounded-full flex items-center justify-center text-[2.5rem] font-extrabold font-heading bg-[#ff0000] text-[#1e293b] border-4 border-[#0f111a] shadow-[0_0_0_4px_#fef08a]">
                    1
                    </div>
                    
                    <div className="w-20 h-20 rounded-full flex items-center justify-center text-[2.5rem] font-extrabold font-heading bg-[#fbbf24] text-[#1e293b] border-4 border-[#0f111a] shadow-[0_0_0_4px_#475569]">
                    2
                    </div>
                </div>
                </section>

                <section className="max-w-2xl text-slate-300 text-lg leading-relaxed">
                <p>Undertaking an Expedition means your Raid when it departs, much of your progress resets.</p>
                </section>

                <div className="flex flex-col gap-10 max-w-2xl">
                    
                    <section>
                        <div className="flex items-baseline gap-4 mb-4">
                        <h2 className="font-heading text-3xl font-bold text-white tracking-wide uppercase">
                            Temporary Buffs
                        </h2>
                        <span className="text-slate-400 text-sm">Available until the...</span>
                        </div>
                        
                        <ul className="space-y-2 text-slate-200 text-lg">
                        <li className="flex items-center gap-3">
                            <span className="text-emerald-400 font-bold">+</span>
                            <span>+5% XP Boost</span>
                        </li>
                        <li className="flex items-center gap-3">
                            <span className="text-emerald-400 font-bold">+</span>
                            <span>+10% Repair</span>
                        </li>
                        <li className="flex items-center gap-3">
                            <span className="text-emerald-400 font-bold">+</span>
                            <span>+6% Scrappy Basic Haul</span>
                        </li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="font-heading text-3xl font-bold text-amber-400 tracking-wide uppercase mb-4">
                        Permanent Rewards
                        </h2>
                        
                        <ul className="space-y-2 text-slate-200 text-lg mb-6">
                        <li>Bonus Rewards</li>
                        <li>Extra Stash Space</li>
                        </ul>
                    </section>
                    
                    </div>*/}

                </div> 
            );
        }}
        />
    );

            {/* <header className="">
                <div className="">
                    {state?.connected && (
                        <div className="">
                            {state.voicemeeter_type.name} · v{state.version}
                        </div>
                    )}
                </div>
                <div className="">
                    {lastUpdate && (
                        <span className="">
                            Updated {lastUpdate.toLocaleTimeString("de-DE")}
                        </span>
                    )}
                    {state?.connected ? (
                        <>
                            <button onClick={handleRestartAudio} className="">
                                ↻ Neustart Audio
                            </button>
                            <button onClick={handleDisconnect} className="">
                                Trennen
                            </button>
                        </>
                    ) : (
                        <button onClick={handleConnect} className="" disabled={connecting}>
                            {connecting ? "Verbinde…" : "Verbinden"}
                        </button>
                    )}
                </div>
            </header> */}

            {/* {error && (
                <div className="error-banner">
                    <span className="error-icon">⚠️</span>
                    <div className="error-content">
                        <strong>Verbindungsfehler</strong>
                        <p>{error}</p>
                        <small>Stelle sicher, dass VoiceMeeter läuft und die DLL installiert ist.</small>
                    </div>
                    <button onClick={handleConnect} className="btn btn-sm btn-primary">
                        Erneut verbinden
                    </button>
                </div>
            )} */}

            {/* Not connected placeholder */}
            {/* {!state?.connected && !error && (
                <div className="placeholder">
                    <div className="placeholder-icon">🎚️</div>
                    <h2>Kein VoiceMeeter gefunden</h2>
                    <p>Starte VoiceMeeter und klicke auf Verbinden.</p>
                </div>
            )} */}

            {/* Main content */}
            {/* {state?.connected && (
                <main className="main-content"> */}
                    {/* Input Strips */}
                    {/* <section className="section">
                        <div className="section-header">
                            <h2 className="section-title">
                                <span className="section-dot dot-input" />
                                Eingänge
                                <span className="section-count">{state.strips.length}</span>
                            </h2>
                        </div>
                        <div className="cards-grid">
                            {state.strips.map((strip) => (
                                <StripCard key={strip.index} strip={strip} onUpdate={fetchState} />
                            ))}
                        </div>
                    </section> */}

                    {/* Output Buses */}
                    {/* <section className="section">
                        <div className="section-header">
                            <h2 className="section-title">
                                <span className="section-dot dot-output" />
                                Ausgänge (Busse)
                                <span className="section-count">{state.buses.length}</span>
                            </h2>
                        </div>
                        <div className="cards-grid">
                            {state.buses.map((bus) => (
                                <BusCard key={bus.index} bus={bus} onUpdate={fetchState} />
                            ))}
                        </div>
                    </section> */}

                    {/* Status bar */}
                    {/* <div className="status-bar">
                        <div className={`status-dot ${state.is_dirty ? "dirty" : "clean"}`} />
                        <span>{state.is_dirty ? "Änderungen ausstehend…" : "Synchronisiert"}</span>
                    </div> */}
                {/* </main>
            )} */}
}