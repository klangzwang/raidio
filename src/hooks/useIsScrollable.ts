import { useState, useEffect, RefObject } from 'react';

export function useIsScrollable(ref: RefObject<HTMLElement>) {
    const [isScrollable, setIsScrollable] = useState(false);

    useEffect(() => {
        const checkScrollable = () => {
            if (ref.current) {
                // Vergleiche die tatsächliche Höhe des Inhalts mit der sichtbaren Höhe
                const { scrollHeight, clientHeight } = ref.current;
                setIsScrollable(scrollHeight > clientHeight);
            }
        };

        // 1. Initiale Prüfung beim ersten Rendern
        checkScrollable();

        // 2. ResizeObserver überwacht den Container auf Größenänderungen (z.B. wenn neue Sounds geladen werden)
        const observer = new ResizeObserver(() => checkScrollable());
        
        if (ref.current) {
            observer.observe(ref.current);
        }

        // Cleanup, wenn die Komponente zerstört wird (wichtig gegen Memory Leaks!)
        return () => {
            observer.disconnect();
        };
    }, [ref]);

    return isScrollable;
}