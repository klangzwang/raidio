import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from "framer-motion";
import { fadeIn } from "lib/motion";

export function RaidioTab() {

    const [cards, setCards] = useState<any[]>([]);

    useEffect(() => {
        const fetchCards = async () => {
            try {
                const response = await fetch('https://raw.githubusercontent.com/klangzwang/VResources/refs/heads/main/cards.json');
                if (!response.ok) throw new Error('Netzwerk-Antwort war nicht ok');
                const data = await response.json();
                setCards(data);
            } catch (err) {
                console.error("[Raidio] Fehler beim Laden der Cards:", err);
            }
        };
        fetchCards();
    }, []);

    return (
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
                <div className="flex bg-[#777777]/20 w-full border-l border-r border-t border-[#444444] rounded-tl-lg rounded-tr-3xl justify-end">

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
                                WELCOME
                            </motion.div>
                        </div>

                        <div className="flex  scale-y-[1.3] translate-x-2 -translate-y-7">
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

                <div className="flex flex-col grow h-full bg-[#777777]/20 border-l border-r border-b border-[#444444] rounded-b-lg pl-4 pr-4 overflow-y-auto no-scrollbar">
                    {cards.map((card, index) => (
                        <motion.div
                            key={index}
                            variants={fadeIn("up", "spring", index * 0.5, 0.75)}
                        >
                            <section className="border-gradient bg-[#050713]/90 rounded-lg p-4 mb-4">
                                <div className="flex flex-col gap-4">
                                    <div className="rounded-[10px] overflow-hidden relative border border-slate-800/80">
                                        <img src={card.image} className="w-full h-40 object-cover" alt={card.name} />
                                        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/60 border border-white/10">
                                            <p className="text-[11px] font-medium text-slate-100 tracking-tight flex items-center gap-1.5">
                                                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                                                Release is Live
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-start gap-3 pb-3 border-b border-slate-800/70">
                                        <div className="space-y-1">
                                            <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-tight text-slate-50">
                                                {card.name}
                                            </h2>
                                            <p className="text-[13px] text-slate-400">
                                                {card.description}
                                            </p>
                                            <p className="text-[12px] text-slate-500">
                                                released at • {card.date}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </motion.div>
                    ))}
                </div>

            </motion.div>
        </AnimatePresence>
    )
}
