import { listen } from '@tauri-apps/api/event';
import { invoke } from "@tauri-apps/api/core";
import type { VoiceMeeterState } from "types/types";

type RenderingCallback = (metrics: any) => void;

export class Listeners {

    // Ein Array, das alle angemeldeten "Zuhörer" speichert
    private listeners: RenderingCallback[] = [];

    constructor() {
        this.initTauriListener();
    }

    // Das ist dein Gegenstück zu overwolf.extensions.onAppLaunchTriggered.addListener
    public addOnRenderingStartedListener(callback: RenderingCallback) {
        this.listeners.push(callback);
    }

    private async initTauriListener() {
        await listen('game-rendering-started', (event) => {
            // Wenn Rust feuert, rufen wir alle registrierten Callbacks auf
            for (const callback of this.listeners) {
                callback(event.payload);
            }
        });
    }
}

export async function getVoiceMeeterState(): Promise<VoiceMeeterState> {
    return await invoke<VoiceMeeterState>("get_voicemeeter_state");
}

export async function setStripGain(index: number, gain: number): Promise<void> {
    return await invoke("set_strip_gain", { index, gain });
}

export async function setStripMute(index: number, mute: boolean): Promise<void> {
    return await invoke("set_strip_mute", { index, mute });
}

export async function setBusGain(index: number, gain: number): Promise<void> {
    return await invoke("set_bus_gain", { index, gain });
}

export async function setBusMute(index: number, mute: boolean): Promise<void> {
    return await invoke("set_bus_mute", { index, mute });
}

export async function restartAudioEngine(): Promise<void> {
    return await invoke("restart_audio_engine");
}

export async function loginVoiceMeeter(): Promise<void> {
    return await invoke("login_voicemeeter");
}

export async function logoutVoiceMeeter(): Promise<void> {
    return await invoke("logout_voicemeeter");
}