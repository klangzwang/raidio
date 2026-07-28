import { listen, emit } from '@tauri-apps/api/event';
import { invoke } from '@tauri-apps/api/core';
import { AudioManager } from './lib/AudioManager';
import { ConfigManager } from './lib/ConfigManager';
import { OWAudioUtils } from './lib/utils';

export type HotkeyAction = 'radial' | 'mute' | 'voice' | 'next' | 'prev';

export enum WorkingMode {
    None = "None",
    MoveToLocation = "MoveToLocation",
    MoveToAABB = "MoveToAABB",
    MoveToLocations = "MoveToLocations"
}

export interface AABB {
    min_x: number;
    max_x: number;
    min_y: number;
    max_y: number;
}

export interface MoveStation {
    aabb: AABB;
    click_press: boolean;
    click_release: boolean;
}

export class Controller {
    private static instance: Controller;
    private activePage: number;
    private hasIntroPlayed: boolean;
    private hasKeyCooldown: boolean;
    private isAssigningHotkey: boolean;
    private assigningAction: HotkeyAction | null;
    private allHotkeysMuted: boolean;

    public readonly maxPages: number;

    private constructor() {
        this.activePage = 0;
        this.maxPages = 5;
        this.hasIntroPlayed = false;
        this.hasKeyCooldown = false;
        this.isAssigningHotkey = false;
        this.assigningAction = null;
        this.allHotkeysMuted = true;
    };

    public static getInstance(): Controller {
        if (!Controller.instance) {
            Controller.instance = new Controller();
        }
        return Controller.instance;
    }

    public getActivePage() { return this.activePage; }
    public setActivePage(inActivePage: number) {
        this.activePage = inActivePage;
        window.dispatchEvent(new CustomEvent('page-changed'));
    }

    public getIsAssigningHotkey() { return this.isAssigningHotkey; }

    public startAssigningHotkey(action: HotkeyAction) {
        this.isAssigningHotkey = true;
        this.assigningAction = action;
        window.dispatchEvent(new CustomEvent('hotkey-assign-started', { detail: action }));
    }

    public cancelAssigningHotkey() {
        this.hasKeyCooldown = true;
        this.isAssigningHotkey = false;
        this.assigningAction = null;
        window.dispatchEvent(new CustomEvent('hotkey-assign-cancelled'));

        setTimeout(() => {
            this.hasKeyCooldown = false;
        }, 300);
    }

    public getHasIntroPlayed() { return this.hasIntroPlayed; }

    public async run() {
        setTimeout(() => {
            this.hasIntroPlayed = true;
            window.dispatchEvent(new CustomEvent('introplayed-changed'));
            this.setupHotkeys();
        }, 2000);
    }

    private async setupHotkeys() {

        let active = true;
        let unlistenPress: (() => void) | undefined;
        let unlistenRelease: (() => void) | undefined;

        (async () => {
            const uPress = await listen<string>('global-key-press', (event) => {

                const key = event.payload as string;

                console.log(`Global key pressed: ${key}`);

                // 1. Abfangen der Tasten beim Binden ÜBER DEN GLOBALEN HOOK!
                if (this.isAssigningHotkey && this.assigningAction) {
                    if (key === 'Escape' || key === 'Tab' || !key) {
                        this.cancelAssigningHotkey();
                        return;
                    }

                    const allKeys = [
                        ConfigManager.loadRadialMenuKey(),
                        ConfigManager.loadMuteKey(),
                        ConfigManager.loadNextSetKey(),
                        ConfigManager.loadPrevSetKey(),
                        ConfigManager.loadVoiceKey()
                    ].filter(Boolean);

                    if (allKeys.includes(key)) {
                        alert(`The key "${key}" is already assigned!`);
                        this.cancelAssigningHotkey();
                        return;
                    }

                    if (this.assigningAction === 'radial') ConfigManager.saveRadialMenuKey(key);
                    if (this.assigningAction === 'mute') ConfigManager.saveMuteKey(key);
                    if (this.assigningAction === 'next') ConfigManager.saveNextSetKey(key);
                    if (this.assigningAction === 'prev') ConfigManager.savePrevSetKey(key);
                    if (this.assigningAction === 'voice') ConfigManager.saveVoiceKey(key);

                    window.dispatchEvent(new CustomEvent('hotkey-assigned', {
                        detail: { action: this.assigningAction, key: key }
                    }));

                    this.hasKeyCooldown = true;
                    this.isAssigningHotkey = false;
                    this.assigningAction = null;

                    setTimeout(() => {
                        this.hasKeyCooldown = false;
                    }, 300);

                    return;
                }

                if (this.allHotkeysMuted)
                    return;

                if (this.hasKeyCooldown)
                    return;

                // 2. Normale Hotkey Aktionen
                const audio = AudioManager.getInstance();

                if (key === ConfigManager.loadMuteKey()) {
                    this.hasKeyCooldown = true;
                    audio.setMuted(!audio.getMuted());
                    window.dispatchEvent(new CustomEvent('mute-changed'));
                    OWAudioUtils.playSound(audio.getMuted() ? "snd/ui/beep1.mp3" : "snd/ui/beep2.mp3", 0.5)
                    setTimeout(() => {
                        this.hasKeyCooldown = false;
                    }, 200);
                } else if (key === ConfigManager.loadNextSetKey() && ConfigManager.loadCurrentLevel() !== 9) {
                    this.hasKeyCooldown = true;
                    ConfigManager.saveCurrentLevel(ConfigManager.loadCurrentLevel() + 1);
                    window.dispatchEvent(new CustomEvent('level-changed'));
                    OWAudioUtils.playSound("snd/ui/click2.mp3", 0.5);
                    setTimeout(() => {
                        this.hasKeyCooldown = false;
                    }, 200);
                } else if (key === ConfigManager.loadPrevSetKey() && ConfigManager.loadCurrentLevel() !== 1) {
                    this.hasKeyCooldown = true;
                    ConfigManager.saveCurrentLevel(ConfigManager.loadCurrentLevel() - 1);
                    window.dispatchEvent(new CustomEvent('level-changed'));
                    OWAudioUtils.playSound("snd/ui/click1.mp3", 0.5);
                    setTimeout(() => {
                        this.hasKeyCooldown = false;
                    }, 200);
                } else if (key === ConfigManager.loadRadialMenuKey()) {
                    this.hasKeyCooldown = true;
                    emit('radial-changed');
                    OWAudioUtils.playSound("snd/ui/click1.mp3", 0.5);
                    setTimeout(() => {
                        this.hasKeyCooldown = false;
                    }, 200);
                } else if (key === ConfigManager.loadVoiceKey()) {
                    this.hasKeyCooldown = true;
                    emit('voice-changed');
                    OWAudioUtils.playSound("snd/ui/click1.mp3", 0.5);
                    setTimeout(() => {
                        this.hasKeyCooldown = false;
                    }, 200);
                } else if (key === 'KeyU') {

                    this.hasKeyCooldown = true;
                    invoke('set_mouse_command', {
                        cmd: {
                            mode: WorkingMode.MoveToAABB,
                            aabb: { min_x: 1488, max_x: 1856, min_y: 880, max_y: 952 },
                            stations: null
                        }
                    }).then(() => {
                        console.log("Command MoveToAABB Backend.");
                    }).catch(console.error);
                    setTimeout(() => { this.hasKeyCooldown = false; }, 300);

                } else if (key === 'KeyI') {

                    this.hasKeyCooldown = true;
                    const myStations: MoveStation[] = [
                        { aabb: { min_x: 693, max_x: 996, min_y: 609, max_y: 808 }, click_press: true, click_release: false },
                        { aabb: { min_x: 1359, max_x: 1451, min_y: 275, max_y: 367 }, click_press: false, click_release: true },
                        { aabb: { min_x: 1505, max_x: 1599, min_y: 273, max_y: 369 }, click_press: true, click_release: false },
                        { aabb: { min_x: 1358, max_x: 1451, min_y: 484, max_y: 576 }, click_press: false, click_release: true },
                    ];
                    invoke('set_mouse_command', {
                        cmd: {
                            mode: WorkingMode.MoveToLocations,
                            aabb: null,
                            stations: myStations
                        }
                    }).then(() => {
                        console.log("Command MoveToLocations (Route via AABBs) Backend.");
                    }).catch(console.error);
                    setTimeout(() => { this.hasKeyCooldown = false; }, 300);

                } else if (key === 'KeyO') {

                    this.hasKeyCooldown = true;
                    invoke('set_mouse_command', {
                        cmd: {
                            mode: WorkingMode.MoveToLocation,
                            aabb: { min_x: 320, max_x: 340, min_y: 980, max_y: 1000 },
                            stations: null
                        }
                    }).then(() => {
                        console.log("Command MoveToLocation (Single via AABB) Backend.");
                    }).catch(console.error);
                    setTimeout(() => { this.hasKeyCooldown = false; }, 300);

                }
            });

            if (!active) {
                uPress();
            } else {
                unlistenPress = uPress;
            }
        })();

        const handleKeyDown = (e: KeyboardEvent) => {

            if (e.code === 'Tab' || e.code === 'Escape') {
                e.preventDefault();
            }

            if (this.hasKeyCooldown) return;

            // Wenn wir binden, feuert der globale Hook. Wir blockieren hier nur das DOM ab.
            if (this.isAssigningHotkey) {
                return;
            }

            const key = e.code as string;

            if (key === "Escape" && this.activePage !== 0) {
                this.hasKeyCooldown = true;
                this.setActivePage(this.activePage - 1);
                OWAudioUtils.playSound('/snd/ui/bwd.mp3', 0.5);
                setTimeout(() => {
                    this.hasKeyCooldown = false;
                }, 300);
            } else if (key === "Tab" && this.activePage !== this.maxPages - 1) {
                this.hasKeyCooldown = true;
                this.setActivePage(this.activePage + 1);
                OWAudioUtils.playSound('/snd/ui/fwd.mp3', 0.5);
                setTimeout(() => {
                    this.hasKeyCooldown = false;
                }, 300);
            }
        };

        const handleMouseDown = () => {
            if (this.isAssigningHotkey) {
                this.cancelAssigningHotkey();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('mousedown', handleMouseDown);

        return () => {
            active = false;
            unlistenPress?.();
            unlistenRelease?.();
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('mousedown', handleMouseDown);
        };
    }
}

Controller.getInstance().run();