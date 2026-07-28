import { useRef, useState } from 'react';
import { Download, Save, Upload } from 'lucide-react';
import { ExportManager } from '../lib/ExportManager';
import { ConfigManager } from '../lib/ConfigManager';
import { DivColored } from './AnimatedBorder';

function SetExporter() {
    const [status, setStatus] = useState<string | null>(null);
    const [isBusy, setIsBusy] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleExport = async () => {
        setIsBusy(true);
        setStatus(null);
        try {
            const savedPath = await ExportManager.exportBoard();
            if (savedPath) {
                setStatus(`Board exportiert: ${savedPath}`);
            }

        } catch (err) {
            console.error(err);
            setStatus('Export fehlgeschlagen.');
        } finally {
            setIsBusy(false);
        }
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsBusy(true);
        setStatus(null);
        try {
            await ExportManager.importBoard(file);
            setStatus('Board erfolgreich importiert. Bitte Board neu laden.');
        } catch (err) {
            console.error(err);
            setStatus(err instanceof Error ? err.message : 'Import fehlgeschlagen.');
        } finally {
            setIsBusy(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    return (
        <div id="app-settings-presets">
            <div className="flex flex-col w-full px-4">
                <h2 className="text-neutral-300 font-black uppercase tracking-widest text-sm flex items-center gap-2 w-full">
                    <Save size={22} className="shrink-0" />
                    <span className="shrink-0">Presets</span>
                    <span className="flex-grow h-[1px] bg-neutral-600/80 self-center ml-2" />
                </h2>
            </div>

            <div className="flex w-full p-2 pl-6">
                <DivColored roundedValue='rounded-lg'>
                    <div className="bg-neutral-900 border border-black rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] p-4 flex flex-col gap-4">
                        <div className="flex gap-3">
                            <button
                                onClick={handleImportClick}
                                disabled={isBusy || ConfigManager.loadFirstStartKey()}
                                className="flex-1 flex flex-col items-center justify-center gap-2 bg-neutral-800 border-2 border-black rounded-lg p-3 text-amber-400 hover:bg-neutral-700 hover:text-amber-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none"
                            >
                                <Upload size={24} />
                                <span className="font-bold tracking-wider">IMPORT</span>
                            </button>
                            <button
                                onClick={handleExport}
                                disabled={isBusy || ConfigManager.loadFirstStartKey()}
                                className="flex-1 flex flex-col items-center justify-center gap-2 bg-gradient-to-b from-amber-400 to-amber-500 border-2 border-black rounded-lg p-3 text-black hover:brightness-110 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none shadow-[inset_0_2px_5px_rgba(255,255,255,0.3)]"
                            >
                                <Download size={24} />
                                <span className="font-bold tracking-wider">EXPORT</span>
                            </button>
                        </div>

                        <p className="text-xs text-neutral-400 leading-relaxed text-center opacity-80 font-medium">
                            Save your entire soundboard configuration as a single preset file in a custom format.
                            The sounds are embedded directly in the file, allowing you to easily share your full soundboard over the internet!
                        </p>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".raidioboard,.zip"
                            className="hidden"
                            onChange={handleFileSelected}
                        />

                        {/* {status && (
                            <div className="mt-3 text-sm font-medium text-[#1B1D22]">
                                {status}
                            </div>
                        )} */}

                    </div>
                </DivColored>
            </div>
        </div>
    );
}

export { SetExporter };