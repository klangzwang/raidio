import { motion, AnimatePresence } from 'framer-motion';

interface TabTitleProps {
    name?: string;
    Content: React.ComponentType<{}>;
}
export function TabTitle({ name = "...", Content }: TabTitleProps) {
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
                    // x: {
                        // type: "spring",
                        // stiffness: 800,
                        // damping: 30
                    // },
                    duration: 0.4,
                    opacity: {
                        duration: 0.2
                    },
                    // ease: "easeInOut"
                }}
                className="absolute -left-[300px] top-[0px] [mask-image:linear-gradient(to_right,rgba(0,0,0,0)_50%,rgba(0,0,0,1)_100%)] pointer-events-none"
            >
                <motion.div
                    animate={{
                        rotate: 360,
                    }}
                    transition={{
                        duration: 60,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                    style={{
                        opacity: 0.05,
                    }}
                >
                    <img src="img/load.png" className="w-[600px] h-[600px]" />
                </motion.div>
            </motion.div>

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
                                {name}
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

                <div className="flex grow w-full h-full bg-[#777777]/20 border-l border-r border-[#444444]">
                    <div className="flex w-full h-full">
                    <Content />
                    </div>
                </div>

                <div className="flex h-6 bg-[#777777]/20 border-l border-r border-b border-[#444444] rounded-b-lg" />

            </motion.div>

        </AnimatePresence>
    );
}