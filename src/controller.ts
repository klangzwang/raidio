import { listen } from '@tauri-apps/api/event';
import { AudioManager } from './lib/AudioManager';
import { ConfigManager } from './lib/ConfigManager';
import { OWAudioUtils } from './lib/utils';

export type HotkeyAction = 'radial' | 'mute' | 'next' | 'prev';

export class Controller {
    private static instance: Controller;
    private activePage: number;
    private hasIntroPlayed: boolean;
    private hasKeyCooldown: boolean;
    private isAssigningHotkey: boolean;
    private assigningAction: HotkeyAction | null;

    public readonly maxPages: number;

    private constructor() {
        this.activePage = 0;
        this.maxPages = 3;
        this.hasIntroPlayed = false;
        this.hasKeyCooldown = false;
        this.isAssigningHotkey = false;
        this.assigningAction = null;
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
        
        // Cooldown auch beim Abbrechen, damit z.B. Escape nicht versehentlich das Menü blättert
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

                if (this.hasKeyCooldown)
                    return;
                if (this.isAssigningHotkey)
                    return;

                const audio = AudioManager.getInstance();
                const key = event.payload as string;

                if (key === ConfigManager.loadMuteKey()) {
                    this.hasKeyCooldown = true;
                    audio.setMuted(!audio.getMuted());
                    window.dispatchEvent(new CustomEvent('mute-changed'));
                    OWAudioUtils.playSound(audio.getMuted() ? "snd/ui/beep1.mp3" : "snd/ui/beep2.mp3", 0.5)
                    setTimeout(() => {
                        this.hasKeyCooldown = false;
                    }, 200);
                } else if (key === ConfigManager.loadRadialMenuKey()) {
                    window.dispatchEvent(new CustomEvent('radial-menu-open'));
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
                }
            });
            if (!active) {
                uPress();
            } else {
                unlistenPress = uPress;
            }
        })();

        (async () => {
            const uRelease = await listen<string>('global-key-release', (event) => {
                const key = event.payload as string;
                if (key === ConfigManager.loadRadialMenuKey()) {
                    window.dispatchEvent(new CustomEvent('radial-menu-close'));
                }
            });
            if (!active) {
                uRelease();
            } else {
                unlistenRelease = uRelease;
            }
        })();

        const handleKeyDown = (e: KeyboardEvent) => {
            
            if (e.code === 'Tab' || e.code === 'Escape') {
                e.preventDefault();
            }

            // Abfangen der Zuweisung, bevor normales Paging greift
            if (this.isAssigningHotkey && this.assigningAction) {
                e.preventDefault();
                
                if (e.code === 'Escape' || e.code === 'Tab' || !e.code) {
                    this.cancelAssigningHotkey();
                    return;
                }
                
                const allKeys = [
                    ConfigManager.loadRadialMenuKey(),
                    ConfigManager.loadMuteKey(),
                    ConfigManager.loadNextSetKey(),
                    ConfigManager.loadPrevSetKey()
                ].filter(Boolean);

                if (allKeys.includes(e.code)) {
                    alert(`The key "${e.code}" is already assigned!`);
                    this.cancelAssigningHotkey();
                    return;
                }

                if (this.assigningAction === 'radial') ConfigManager.saveRadialMenuKey(e.code);
                if (this.assigningAction === 'mute') ConfigManager.saveMuteKey(e.code);
                if (this.assigningAction === 'next') ConfigManager.saveNextSetKey(e.code);
                if (this.assigningAction === 'prev') ConfigManager.savePrevSetKey(e.code);
                
                window.dispatchEvent(new CustomEvent('hotkey-assigned', { 
                    detail: { action: this.assigningAction, key: e.code } 
                }));

                // FIX: Cooldown aktivieren, um nachlaufende Tauri-Events derselben Taste zu blockieren
                this.hasKeyCooldown = true;
                this.isAssigningHotkey = false;
                this.assigningAction = null;
                
                setTimeout(() => {
                    this.hasKeyCooldown = false;
                }, 300);

                return;
            }

            if (this.hasKeyCooldown) return;
            
            if (this.isAssigningHotkey) {
                this.cancelAssigningHotkey();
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