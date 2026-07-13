import { zip, unzip, Zippable } from 'fflate';
import { save } from '@tauri-apps/plugin-dialog';
import { writeFile } from '@tauri-apps/plugin-fs';
import { ConfigManager, GridButtonConfig } from './ConfigManager';

const LEVELS = 4;
const CELLS_PER_LEVEL = 9;

const MANIFEST_NAME = 'manifest.json';
const RAIDIO_BOARD_VERSION = 1;

interface BoardManifestEntry {
    level: number;
    index: number;
    hotkey: string;
    soundName: string | null;
    soundFile: string | null;
}

interface BoardManifest {
    version: number;
    exportedAt: string;
    entries: BoardManifestEntry[];
}

export class ExportManager {

    public static async exportBoard(defaultFileName = 'raidio-board.raidioboard'): Promise<string | null> {

        const targetPath = await save({
            defaultPath: defaultFileName,
            filters: [
                { name: 'Raidio Board', extensions: ['raidioboard'] },
            ],
        });

        if (!targetPath) {
            return null;
        }

        const manifest: BoardManifest = {
            version: RAIDIO_BOARD_VERSION,
            exportedAt: new Date().toISOString(),
            entries: [],
        };

        const zipInput: Zippable = {};

        for (let level = 0; level < LEVELS; level++) {
            for (let index = 0; index < CELLS_PER_LEVEL; index++) {
                const config = await ConfigManager.loadButtonConfig(level, index);

                if (!config || !config.soundData) {
                    manifest.entries.push({
                        level,
                        index,
                        hotkey: config?.hotkey ?? `Numpad${index + 1}`,
                        soundName: null,
                        soundFile: null,
                    });
                    continue;
                }

                const ext = this.guessExtension(config.soundName);
                const archiveFileName = `sounds/level${level}_btn${index}${ext}`;

                const arrayBuffer = await config.soundData.arrayBuffer();
                zipInput[archiveFileName] = new Uint8Array(arrayBuffer);

                manifest.entries.push({
                    level,
                    index,
                    hotkey: config.hotkey,
                    soundName: config.soundName,
                    soundFile: archiveFileName,
                });
            }
        }

        zipInput[MANIFEST_NAME] = this.textToUint8(JSON.stringify(manifest, null, 2));

        const zipped: Uint8Array = await new Promise((resolve, reject) => {
            zip(zipInput, { level: 6 }, (err, data) => {
                if (err) reject(err);
                else resolve(data);
            });
        });

        await writeFile(targetPath, zipped);

        return targetPath;
    }

    public static async importBoard(file: File): Promise<void> {
        const buffer = new Uint8Array(await file.arrayBuffer());

        const unzipped: Record<string, Uint8Array> = await new Promise((resolve, reject) => {
            unzip(buffer, (err, data) => {
                if (err) reject(err);
                else resolve(data);
            });
        });

        const manifestRaw = unzipped[MANIFEST_NAME];
        if (!manifestRaw) {
            throw new Error('Ungültige Datei: manifest.json fehlt im Archiv.');
        }

        const manifest: BoardManifest = JSON.parse(this.uint8ToText(manifestRaw));

        if (manifest.version > RAIDIO_BOARD_VERSION) {
            throw new Error(
                `Diese Datei wurde mit einer neueren Raidio-Version exportiert (v${manifest.version}). Bitte Raidio aktualisieren.`
            );
        }

        for (const entry of manifest.entries) {
            if (entry.soundFile) {
                const fileBytes = unzipped[entry.soundFile];
                if (!fileBytes) {
                    console.warn(`[Import] Sound-Datei fehlt im Archiv: ${entry.soundFile}`);
                    continue;
                }

                const blob = new Blob([fileBytes.slice()], { type: this.guessMimeType(entry.soundFile) });

                const config: GridButtonConfig = {
                    soundData: blob,
                    soundName: entry.soundName,
                    hotkey: entry.hotkey,
                };
                await ConfigManager.saveButtonConfig(entry.level, entry.index, config);
            } else {
                const config: GridButtonConfig = {
                    soundData: null,
                    soundName: null,
                    hotkey: entry.hotkey,
                };
                await ConfigManager.saveButtonConfig(entry.level, entry.index, config);
            }
        }
    }

    private static guessExtension(soundName: string | null): string {
        if (!soundName) return '.bin';
        const dot = soundName.lastIndexOf('.');
        return dot >= 0 ? soundName.slice(dot) : '.bin';
    }

    private static guessMimeType(fileName: string): string {
        if (fileName.endsWith('.mp3')) return 'audio/mpeg';
        if (fileName.endsWith('.wav')) return 'audio/wav';
        if (fileName.endsWith('.ogg')) return 'audio/ogg';
        return 'application/octet-stream';
    }

    private static textToUint8(text: string): Uint8Array {
        return new TextEncoder().encode(text);
    }

    private static uint8ToText(data: Uint8Array): string {
        return new TextDecoder().decode(data);
    }
}
