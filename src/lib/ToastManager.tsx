import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface Toast {
    id: string;
    message: string;
}

interface ToastContextType {
    addToast: (message: string) => void;
}

// Global bridge so console.toast can reach addToast without needing a hook call outside the tree
let _toastHandler: ((message: string) => void) | null = null;

export function setToastHandler(fn: ((message: string) => void) | null) {
    _toastHandler = fn;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
    const [queue, setQueue] = useState<Toast[]>([]);
    const [activeToast, setActiveToast] = useState<Toast | null>(null);

    const addToast = useCallback((message: string) => {
        const newToast = { id: Math.random().toString(36).substring(2, 9), message };
        setQueue((prev) => [...prev, newToast]);
    }, []);

    // Keep the global bridge in sync with the current addToast
    useEffect(() => {
        setToastHandler(addToast);
        return () => setToastHandler(null);
    }, [addToast]);

    useEffect(() => {
        if (!activeToast && queue.length > 0) {
            setActiveToast(queue[0]);
            setQueue((prev) => prev.slice(1));
        }
    }, [queue, activeToast]);

    useEffect(() => {
        if (activeToast) {
            const timer = setTimeout(() => {
                setActiveToast(null);
            }, 3000); // 3 seconds duration
            return () => clearTimeout(timer);
        }
    }, [activeToast]);

    return (
        <ToastContext.Provider value={{ addToast }
        }>
            {children}
            < div className="fixed right-8 top-1/2 -translate-y-1/2 pointer-events-none z-50 flex flex-col justify-center" >
                <AnimatePresence mode="wait" >
                    {activeToast && (
                        <motion.div
                            key={activeToast.id}
                            initial={{ x: 50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: 50, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                            className="text-white font-sans text-xl font-medium tracking-wide"
                            style={{
                                textShadow: '0 2px 8px rgba(0,0,0,0.6), 0 1px 3px rgba(0,0,0,0.8)'
                            }}
                        >
                            {activeToast.message}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
}
