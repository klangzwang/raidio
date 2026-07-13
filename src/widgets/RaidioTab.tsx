import { Controller } from "../controller";
import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useAnimation } from "framer-motion";
import { fadeIn } from "lib/motion";
import { ConfigManager } from "lib/ConfigManager";

export function Cards() {
    const [cards, setCards] = useState<any[]>([]);
    const outerRef = useRef<HTMLDivElement>(null);
    const innerRef = useRef<HTMLDivElement>(null);
    const controls = useAnimation();
    const [isScrollable, setIsScrollable] = useState(false);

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

    useEffect(() => {
        if (cards.length > 0) {
            const timer = setTimeout(() => {
                if (outerRef.current && innerRef.current) {
                    const outerHeight = outerRef.current.clientHeight;
                    const innerHeight = innerRef.current.scrollHeight;
                    const maxScroll = innerHeight - outerHeight;
                    const offset = maxScroll > 0 ? maxScroll : 0;

                    controls.set({ y: -offset, opacity: 0 });
                    controls.start({
                        y: 0,
                        opacity: 1,
                        transition: {
                            duration: cards.length * 0.2,
                            ease: "easeInOut"
                        }
                    }).then(() => {
                        setIsScrollable(true);
                    });
                }
            }, 50);

            return () => clearTimeout(timer);
        }
    }, [cards, controls]);

    return (
        <div 
            ref={outerRef} 
            className={`w-full h-full pt-4 pl-4 pr-4 relative ${isScrollable ? 'overflow-y-auto no-scrollbar' : 'overflow-hidden'}`}
        >
            <motion.div
                ref={innerRef}
                className="flex flex-col"
                animate={controls}
            >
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
            </motion.div>
        </div>
    );
}

export function RaidioTab() {

    const [hasIntroPlayed, setHasIntroPlayed] = useState<boolean>(Controller.getInstance().getHasIntroPlayed());

    if(!hasIntroPlayed) return null;
    if(ConfigManager.loadFirstStartKey()) return null;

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
                className="flex w-full h-full overflow-y-auto"
            >
                <div
                    className="flex w-full h-full rounded-lg overflow-hidden border border-[#333333]"
                    style={{
                        backgroundImage: 'url("img/bg.png")',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat',
                        overflow: 'hidden'
                    }}
                >
                    <Cards />
                </div>
            </motion.div>
        </AnimatePresence>
    )
}