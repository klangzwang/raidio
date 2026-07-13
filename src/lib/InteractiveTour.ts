import { Controller } from '../controller';
import { ConfigManager } from '../lib/ConfigManager';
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

    public init(setIsFirstStart: (value: boolean) => void) {
        this.setIsFirstStartFn = setIsFirstStart;
        
        this.driverObj = driver({

            showProgress: true,
            animate: true,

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
                    popover: {
                        title: 'Hey Raider, Welcome!',
                        description: 'This quick tour will show you the key features so that you can navigate the app efficiently straight away.',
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
                            Controller.getInstance().setActivePage(2);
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
                        title: 'Start this Tour again',
                        description: 'If you’d like to go through the key features again later, you can restart this tour here at any time.',
                        side: 'bottom',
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
                    element: '#app-settings-devices',
                    popover: {
                        title: 'Audio-Devices',
                        description: 'Here you can select and test your audio devices to ensure that your sound is played back clearly and reliably.',
                        side: 'left',
                        align: 'start',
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
                        description: 'Set your own keyboard shortcuts for the radial menu, muting and changing tracks to make Radio even quicker to use.',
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
            this.driverObj.drive();
        }
    }
}
