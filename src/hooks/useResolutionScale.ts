import { useState, useEffect } from 'react';

export const useResolutionScale = (baseWidth = 1920) => {
    const [scale, setScale] = useState(1);

    useEffect(() => {
        const handleResize = () => {
            const currentWidth = window.innerWidth;
            const newScale = currentWidth / baseWidth;
            setScale(newScale);
        };

        handleResize();
        window.addEventListener('resize', handleResize);

        return () => window.removeEventListener('resize', handleResize);
    }, [baseWidth]);

    return scale;
};