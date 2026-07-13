import { listen } from '@tauri-apps/api/event';
import { AudioManager } from './lib/AudioManager';
import { ConfigManager } from './lib/ConfigManager';
import { OWAudioUtils } from './lib/utils';
import { Listeners } from 'listener/Events';

export class Controller {
    private static instance: Controller;
    private listener: Listeners;
    private activePage: number;
    private isGameRunning: boolean;
    private hasKeyCooldown: boolean;

    public readonly maxPages: number;

    private constructor() {
        this.activePage = 0;
        this.maxPages = 3;
        this.isGameRunning = false;
        this.listener = new Listeners();
        this.hasKeyCooldown = false;
    };

    public static getInstance(): Controller {
        if (!Controller.instance) {
            Controller.instance = new Controller();
        }
        return Controller.instance;
    }

    public getActivePage() { return this.activePage; }
    public setActivePage(inActivePage: number) {

        if(inActivePage < this.activePage) {
            OWAudioUtils.playSound('/snd/ui/bwd.mp3', 0.5);
        } else if(inActivePage > this.activePage) {
            OWAudioUtils.playSound('/snd/ui/fwd.mp3', 0.5);
        }

        this.hasKeyCooldown = true;
        this.activePage = inActivePage;

        window.dispatchEvent(new CustomEvent('page-changed'));

        setTimeout(() => {
            this.hasKeyCooldown = false;
        }, 200);
    }

    public getIsGameRunning() { return this.isGameRunning; }
    public setIsGameRunning(inIsGameRunning: boolean) {
        this.isGameRunning = inIsGameRunning;
    }

    public async run() {

        this.listener.addOnRenderingStartedListener((metrics) => this.onGameRenderingStarted(metrics));

        this.setupLevelHotkeys();
        this.setupPageHotkeys();
        this.registerListeners();
    }

    private async registerListeners() {
        await listen<boolean>('window-opened', (event) => {
            this.setIsGameRunning(event.payload);
            window.dispatchEvent(new CustomEvent('winopen-changed'));
        });
    }

    private async setupPageHotkeys() {
        const handleKeyDown = (e: KeyboardEvent) => {
            const key = e.code as string;

            if (this.hasKeyCooldown)
                return;

            if (key === "Escape" && this.activePage !== 0) {
                this.setActivePage(this.activePage - 1);
            } else if (key === "Tab" && this.activePage !== this.maxPages - 1) {
                this.setActivePage(this.activePage + 1);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }

    private async setupLevelHotkeys() {
        let active = true;
        let unlisten: (() => void) | undefined;
        (async () => {
            const u = await listen<string>('global-key-press', (event) => {
                const audio = AudioManager.getInstance();
                const key = event.payload as string;

                if (this.hasKeyCooldown)
                    return;

                if (key === ConfigManager.loadNextSetKey() && ConfigManager.loadCurrentLevel() !== 9) {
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
                } else if (key === ConfigManager.loadMuteKey()) {
                    this.hasKeyCooldown = true;
                    audio.setMuted(!audio.getMuted());
                    window.dispatchEvent(new CustomEvent('mute-changed'));
                    OWAudioUtils.playSound(audio.getMuted() ? "snd/ui/beep1.mp3" : "snd/ui/beep2.mp3", 0.5)
                    setTimeout(() => {
                        this.hasKeyCooldown = false;
                    }, 200);
                }
            });
            if (!active) {
                u();
            } else {
                unlisten = u;
            }
        })();

        return () => {
            active = false;
            unlisten?.();
        };
    }

    private onGameRenderingStarted(metrics: any) {
        console.log('Getrennte UI-Klasse hat das Event über den Tracker erhalten!', metrics);
    }
}

Controller.getInstance().run();
