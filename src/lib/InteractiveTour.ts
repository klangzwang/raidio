import { Controller } from '../controller';
import { ConfigManager } from '../lib/ConfigManager';
import { invoke } from "@tauri-apps/api/core";
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

export class InteractiveTour {

    private static instance: InteractiveTour | null = null;
    private driverObj: ReturnType<typeof driver> | null = null;
    private setIsFirstStartFn: ((value: boolean) => void) | null = null;

    private constructor() {}

    public static getInstance(): InteractiveTour {
        if (!InteractiveTour.instance) {
            InteractiveTour.instance = new InteractiveTour();
        }
        return InteractiveTour.instance;
    }

    private async handleClick() {
        try {
            await invoke("open_voicemeeterpage");
        } catch (e) {
        }
    }

    public init(setIsFirstStart: (value: boolean) => void) {
        this.setIsFirstStartFn = setIsFirstStart;
        
        this.driverObj = driver({

            showProgress: true,
            animate: true,
            popoverClass: 'raidio-custom-tour-theme',
            stagePadding: 2,
            stageRadius: 4,
            // allowClose: false,

            onDestroyStarted: () => {
                if (this.driverObj && (this.driverObj.hasNextStep() || this.driverObj.hasPreviousStep())) {
                    this.driverObj.destroy();
                }
            },

            onDestroyed: () => {
                ConfigManager.saveFirstStartKey(false);
                if (this.setIsFirstStartFn) this.setIsFirstStartFn(false);
                Controller.getInstance().setActivePage(0);
            },
            steps: [
                {
                    // 2. HTML IM TITEL / DESCRIPTION
                    popover: {
                        title: 'Hey Raider, Welcome! 🚀', 
                        description: 'This quick tour will show you the key features so that you can navigate the app efficiently straight away. <br><br><i>Let\'s gear up!</i>',
                        onNextClick: () => {
                            setTimeout(() => this.driverObj?.moveNext(), 100);
                        },
                        onCloseClick: () => {
                            setTimeout(() => this.driverObj?.destroy(), 100);
                        },
                    }
                },
                {
                    element: '#app-activepage-btns',
                    popover: {
                        title: 'Change Pages',
                        description: 'You can switch between pages here. Use the buttons or simply the Escape and Tab keys to navigate quickly.',
                        side: 'top',
                        align: 'center',
                        onPrevClick: () => {
                            setTimeout(() => this.driverObj?.movePrevious(), 100);
                        },
                        onNextClick: () => {
                            setTimeout(() => this.driverObj?.moveNext(), 100);
                        },
                        onCloseClick: () => {
                            setTimeout(() => this.driverObj?.destroy(), 100);
                        },
                    }
                },
                {
                    element: '#app-help-button',
                    popover: {
                        title: 'Start Tour again',
                        description: 'If you’d like to go through the key features again later, you can restart this tour here at any time.',
                        side: 'bottom',
                        align: 'center',
                        onPrevClick: () => {
                            setTimeout(() => this.driverObj?.movePrevious(), 100);
                        },
                        onNextClick: () => {
                            Controller.getInstance().setActivePage(2);
                            setTimeout(() => this.driverObj?.moveNext(), 100);
                        },
                        onCloseClick: () => {
                            setTimeout(() => this.driverObj?.destroy(), 100);
                        },
                    }
                },
                {
                    element: '#app-settings-devices',
                    popover: {
                        title: 'Audio-Devices',
                        description: 'Very important!<br> Select the VIRTUAL Audio Device here that will be used to transmit the sounds. For example and best use with Raidio, get Voicemeeter. <br><br><button id="tour-custom-test-btn" class="bg-amber-500 hover:bg-amber-700 text-white font-bold py-1 px-2 rounded text-sm">Download</button>',
                        side: 'left',
                        align: 'start',
                        onPopoverRender: () => {
                            setTimeout(() => {
                                const customBtn = document.getElementById('tour-custom-test-btn');
                                if (customBtn) {
                                    customBtn.onclick = () => {
                                        this.handleClick();
                                    };
                                }
                            }, 50);
                        },
                        onPrevClick: () => {
                            Controller.getInstance().setActivePage(0);
                            setTimeout(() => this.driverObj?.movePrevious(), 100);
                        },
                        onNextClick: () => {
                            setTimeout(() => this.driverObj?.moveNext(), 100);
                        },
                        onCloseClick: () => {
                            setTimeout(() => this.driverObj?.destroy(), 100);
                        },
                    }
                },
                {
                    element: '#app-settings-hotkeys',
                    popover: {
                        title: 'Bind Hotkey',
                        description: 'Set your own keyboard shortcuts for the radial menu, muting and changing the Sets.',
                        side: 'left',
                        align: 'start',
                        onPrevClick: () => {
                            setTimeout(() => this.driverObj?.movePrevious(), 100);
                        },
                        onNextClick: () => {
                            setTimeout(() => this.driverObj?.moveNext(), 100);
                        },
                        onCloseClick: () => {
                            setTimeout(() => this.driverObj?.destroy(), 100);
                        },
                    }
                },
                {
                    element: '#app-settings-presets',
                    popover: {
                        title: 'Sets and Export',
                        description: 'Here you can manage, save and export your sets so that you can find your favourite combinations again at any time.',
                        side: 'left',
                        align: 'start',
                        onPrevClick: () => {
                            setTimeout(() => this.driverObj?.movePrevious(), 100);
                        },
                        onNextClick: () => {
                            Controller.getInstance().setActivePage(1);
                            setTimeout(() => this.driverObj?.moveNext(), 100);
                        },
                        onCloseClick: () => {
                            setTimeout(() => this.driverObj?.destroy(), 100);
                        },
                    }
                },
                {
                    element: '#app-boardtab-grid',
                    popover: {
                        title: 'Soundboard-Grid',
                        description: 'Each slot in the grid is a separate button. Click on a slot to play the assigned sound straight away.',
                        side: 'top',
                        align: 'center',
                        onPrevClick: () => {
                            Controller.getInstance().setActivePage(2);
                            setTimeout(() => this.driverObj?.movePrevious(), 100);
                        },
                        onNextClick: () => {
                            setTimeout(() => this.driverObj?.moveNext(), 100);
                        },
                        onCloseClick: () => {
                            setTimeout(() => this.driverObj?.destroy(), 100);
                        },
                    }
                },
                {
                    element: 'button[data-tour-step="assign-sound"]',
                    popover: {
                        title: 'Bind Sound',
                        description: 'You can use this icon to assign an audio file to a slot. The file must be no longer than six seconds.',
                        side: 'right',
                        align: 'center',
                        onPrevClick: () => {
                            setTimeout(() => this.driverObj?.movePrevious(), 100);
                        },
                        onNextClick: () => {
                            setTimeout(() => this.driverObj?.moveNext(), 100);
                        },
                        onCloseClick: () => {
                            setTimeout(() => this.driverObj?.destroy(), 100);
                        },
                    }
                },
                {
                    element: 'button[data-tour-step="assign-hotkey"]',
                    popover: {
                        title: 'Bin Slot Hotkey',
                        description: 'Here you can assign a keyboard shortcut to a slot so that you can quickly play the sound using the keyboard.',
                        side: 'right',
                        align: 'center',
                        onPrevClick: () => {
                            setTimeout(() => this.driverObj?.movePrevious(), 100);
                        },
                        onNextClick: () => {
                            setTimeout(() => this.driverObj?.moveNext(), 100);
                        },
                        onCloseClick: () => {
                            setTimeout(() => this.driverObj?.destroy(), 100);
                        },
                    }
                },
                {
                    element: 'button[data-tour-step="reset-slot"]',
                    popover: {
                        title: 'Reset Slot',
                        description: 'Use this icon to remove the current assignment from a slot and reset it to its default state.',
                        side: 'right',
                        align: 'center',
                        onPrevClick: () => {
                            setTimeout(() => this.driverObj?.movePrevious(), 100);
                        },
                        onNextClick: () => {
                            setTimeout(() => this.driverObj?.moveNext(), 100);
                        },
                        onCloseClick: () => {
                            setTimeout(() => this.driverObj?.destroy(), 100);
                        },
                    }
                },
                {
                    element: '#app-boardtab-nav',
                    popover: {
                        title: 'Change Sets',
                        description: 'Use these arrow keys to switch between sets and navigate through the soundboard carousel.',
                        side: 'top',
                        align: 'center',
                        onPrevClick: () => {
                            setTimeout(() => this.driverObj?.movePrevious(), 100);
                        },
                        onCloseClick: () => {
                            setTimeout(() => this.driverObj?.destroy(), 100);
                        },
                        onDoneClick: () => {
                            setTimeout(() => this.driverObj?.destroy(), 100);
                        },
                    }
                }
            ]
        });
    }

    public start() {

        if (!this.driverObj)
            return;

        if (this.setIsFirstStartFn)
            this.setIsFirstStartFn(true);
        
        if (this.driverObj.isActive()) {
            this.driverObj.destroy();
        }
        
        if (!this.driverObj.isActive()) {
            Controller.getInstance().setActivePage(0);
            this.driverObj.drive();
        }
    }
}