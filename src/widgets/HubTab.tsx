import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import { UploadButton } from "../components/hub/UploadButton";
import { Gallery } from "../components/hub/Gallery";
import { useUploadRateLimit } from "../hooks/useUploadRateLimit";
import { useGallery } from "../hooks/useGallery";
import type { RaidioboardEntry } from "../lib/supabase";
import { ConfigManager } from "../lib/ConfigManager";
import { DivColored } from "@/components/AnimatedBorder";

import '../css/hub.css';

function UploadAccord({
    children
}: any) {

    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative flex-col w-full overflow-visible bg-neutral-800 rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] border border-black mb-0">
            <div className="flex w-full items-stretch text-left transition-colors">

                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex-1 flex items-stretch text-left disabled:cursor-not-allowed"
                    disabled={ConfigManager.loadFirstStartKey()}
                >
                    <div className={`bg-gradient-to-b from-[#fff1df] to-[#aca595] px-5 py-4 font-black text-[1.1rem] tracking-wide text-[#090c19] flex-1 flex items-center ${isOpen ? "rounded-tl-lg" : "rounded-l-lg"} border-r-2 border-black`}>
                        UPLOAD BOARD
                    </div>
                </button>

                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-stretch disabled:cursor-not-allowed"
                    disabled={ConfigManager.loadFirstStartKey()}
                >
                    <div className={`${isOpen ? "rounded-tr-lg" : "rounded-r-lg"} bg-gradient-to-b from-amber-400 to-amber-500 w-14 flex items-center justify-center shrink-0 hover:brightness-110 focus:outline-none transition-colors border-r border-black`}>
                        {isOpen ? <ChevronUp size={24} strokeWidth={3} className="text-black" /> : <ChevronDown size={24} strokeWidth={3} className="text-black" />}
                    </div>
                </button>
            </div>

            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.section
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: "easeInOut" }}
                        className="overflow-hidden bg-[#e2dbcf] rounded-b-lg border-t-2 border-black"
                    >
                        <div className="p-2 space-y-2">
                            <ul className="space-y-1">
                                {children}
                            </ul>
                        </div>
                    </motion.section>
                )}
            </AnimatePresence>
        </div>
    );
}

export function HubTab() {

    const { isLocked, remainingLabel, registerUpload, devModeEnabled, setDevModeEnabled } = useUploadRateLimit();
    const { entries, isLoading, error, refresh, addOptimistic } = useGallery();
    const [raiderName, setRaiderName] = useState("");
    const [uploadTitle, setUploadTitle] = useState("");
    const [uploadDescription, setUploadDescription] = useState("");

    function handleUploadComplete(entry: RaidioboardEntry) {
        addOptimistic(entry);
        registerUpload();
        // Reconcile with the actual bucket state shortly after, in case another
        // user uploaded in the meantime.
        void refresh();
    }

    return (
        <div id="app-hub-account">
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
                                        HUB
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

                    <div className="flex flex-col grow h-full bg-[#777777]/20 border-l border-r border-b border-[#444444] rounded-b-lg overflow-y-auto no-scrollbar">

                        <div className="flex flex-col w-full p-4">

                            <div className="mb-4 shrink-0">

                                <DivColored roundedValue='rounded-xl'>
                                    <UploadAccord>
                                        <input
                                            type="text"
                                            placeholder="YourName (Required)"
                                            value={raiderName}
                                            onChange={(e) => setRaiderName(e.target.value)}
                                            className="w-full bg-neutral-900 border-2 border-neutral-700 rounded-lg p-3 text-neutral-300 placeholder:text-neutral-400 focus:outline-none focus:border-white transition-colors"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Title (Required)"
                                            value={uploadTitle}
                                            onChange={(e) => setUploadTitle(e.target.value)}
                                            className="w-full bg-neutral-800 border-2 border-neutral-700 rounded-lg p-3 text-neutral-300 placeholder:text-neutral-400 focus:outline-none focus:border-white transition-colors"
                                        />
                                        <textarea
                                            placeholder="Description (Required)"
                                            value={uploadDescription}
                                            onChange={(e) => setUploadDescription(e.target.value)}
                                            className="w-full h-24 resize-none bg-gradient-to-b from-neutral-800 to-neutral-600 border-2 border-neutral-700 rounded-lg p-3 text-neutral-300 placeholder:text-neutral-400 focus:outline-none focus:border-white transition-colors"
                                        />
                                        <UploadButton
                                            isLocked={isLocked}
                                            remainingLabel={remainingLabel}
                                            textfields={[raiderName, uploadTitle, uploadDescription]}
                                            onUploadComplete={handleUploadComplete}
                                        />
                                        {/* <DevModeToggle enabled={devModeEnabled} onChange={setDevModeEnabled} /> */}
                                    </UploadAccord>
                                </DivColored>

                                <div className="bg-neutral-900 border border-neutral-700 rounded-lg p-4 mb-1 mt-1 shadow-md">
                                    <p className="text-neutral-400 text-xs leading-relaxed">
                                        Discover and share soundboard presets with the community. You can download presets as JSON files or import them directly into your current soundboard.
                                    </p>
                                </div>

                                <Gallery entries={entries} isLoading={isLoading} error={error} onRetry={refresh} />

                                {/* <div className="relative flex-col w-full overflow-visible bg-neutral-800 rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.6)] border border-black mb-4">
                                    <div className="flex flex-col w-full items-stretch text-left transition-colors">
                                    </div>
                                </div> */}

                            </div>

                        </div>

                    </div>

                </motion.div>
            </AnimatePresence>

        </div>
    );
}
