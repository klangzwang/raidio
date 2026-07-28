import { useState, useEffect, useRef } from 'react';
import { ChevronDown, X, Radio, Grid, Cog, RadioOff, HelpCircle } from 'lucide-react';
import { createRoot } from 'react-dom/client';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { OWWinUtils, OWAudioUtils } from './lib/utils';
import { AudioManager } from './lib/AudioManager';
import { Controller } from './controller';
import { motion } from "framer-motion";
import { ModularButton } from './components/AnimatedBorder';
import { ConfigManager } from './lib/ConfigManager';
import { InteractiveTour } from './lib/InteractiveTour';

// import { driver } from 'driver.js';
// import 'driver.js/dist/driver.css';

import { HubTab } from './widgets/HubTab';
import { RaidioTab } from './widgets/RaidioTab';
import { BoardTab } from './widgets/BoardTab';
import { SettingsTab } from './widgets/SettingsTab';

import './css/raidio.css';
import { VoiceTab } from './widgets/VoiceTab';

const CurrentPage = ({page}: any) => {
    switch (page) {
        case 0:
            return (
                <RaidioTab />
            );
        case 1:
            return (
                <BoardTab />
            );
        case 2:
            return (
                <HubTab />
            );
        case 3:
            return (
                <VoiceTab />
            );
        case 4:
            return (
                <SettingsTab />
            );
    }
};

const pageColors: Record<number, string> = {
    [0]: 'bg-[#ffbc13]',
    [1]: 'bg-[#3eccff]',
    [2]: 'bg-[#6f00ff]',
    [3]: 'bg-[#4caf50]',
    [4]: 'bg-[#ff0021]',
};

const vertexShaderSource = `
    attribute vec2 a_position;
    void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
    }
`;

const fragmentShaderSource = `
    precision highp float;
    
    uniform vec2 u_resolution;
    uniform float u_time;
    
    float getWidth(int i) {
        return 0.12;
    }
    
    vec3 getColor(int i) {
        if (i == 0) return vec3(0.0, 0.75, 1.0); // Cyan
        if (i == 1) return vec3(0.0, 0.95, 0.3); // Green
        if (i == 2) return vec3(1.0, 0.85, 0.0); // Yellow
        return vec3(1.0, 0.1, 0.15); // Red
    }
    
    float getDelay(int i) {
        return float(i) * 0.15;
    }
    
    float getLength(int i) {
        if (i == 0) return 12.0;
        if (i == 1) return 5.6;
        if (i == 2) return 8.0;
        return 4.0;
    }
    
    float getPathX(float y, int i) {
        if (i == 0) {
            return mix(0.2, -0.4, y) + 0.8 * y * (1.0 - y);
        } else {
            return mix(0.7, -0.1, y) + float(i - 1) * 0.16;
        }
    }

    float speed = 1.3;

    float getHeadY(float localT) {
        return 1.2 - localT * speed;
    }

    float getTailY(float localT, float L) {
        return 1.2 - localT * speed + L;
    }
    
    void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution.xy;
        float y = uv.y;
        
        float loopDuration = 18.0;
        float t = mod(u_time, loopDuration);
        
        vec3 finalColor = vec3(0.0);
        float finalAlpha = 0.0; // Startet komplett transparent statt Schwarz
        
        for (int i = 0; i < 4; i++) {
            float localT = t - getDelay(i);
            
            if (localT > 0.0) {
                float L = getLength(i);
                float y_head = getHeadY(localT);
                float y_tail = getTailY(localT, L);
                
                float edge = 0.015;
                float headAlpha = smoothstep(y_head - edge, y_head + edge, y);
                float tailAlpha = smoothstep(y_tail + edge, y_tail - edge, y);
                float lengthAlpha = headAlpha * tailAlpha;
                
                float targetX = getPathX(y, i);
                float signedDist = uv.x - targetX;
                float dist = abs(signedDist);
                float w = getWidth(i) / 2.0;
                
                float lineAlpha = smoothstep(w + 0.005, w - 0.005, dist);
                
                float glowWidth = getWidth(i) * 0.75;
                float glowBase = smoothstep(w + glowWidth, w, dist);
                float sideMultiplier = (signedDist > 0.0) ? 0.5 : 1.0;
                float glowStrength = (i == 0 || i == 1) ? 0.6 : 0.3;
                float glowAlpha = glowBase * sideMultiplier * glowStrength;
                
                float solidAlpha = lineAlpha * lengthAlpha;
                vec3 color = getColor(i);
                
                // Akkumulation der Farben und des Alphas für das Blending
                float currentEffectAlpha = max(solidAlpha, glowAlpha * lengthAlpha);
                
                finalColor = mix(finalColor, color, solidAlpha);
                finalColor += color * glowAlpha * lengthAlpha * (1.0 - solidAlpha);
                finalAlpha = max(finalAlpha, currentEffectAlpha);
            }
        }
        
        gl_FragColor = vec4(finalColor, finalAlpha);
    }
`;

export function Raidio() {

    const [isMuted, setIsMuted] = useState<boolean>(AudioManager.getInstance().getMuted());
    const [activePage, setActivePage] = useState<number>(Controller.getInstance().getActivePage());
    const [hasIntroPlayed, setHasIntroPlayed] = useState<boolean>(Controller.getInstance().getHasIntroPlayed());
    const [isFirstStart, setIsFirstStart] = useState<boolean>(ConfigManager.loadFirstStartKey());
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        InteractiveTour.getInstance().init(setIsFirstStart);
    }, []);

    useEffect(() => {
        const refresh = () => setIsMuted(AudioManager.getInstance().getMuted());
        refresh();
        window.addEventListener('mute-changed', refresh);
        return () => {
            window.removeEventListener('mute-changed', refresh);
        };
    }, []);

    useEffect(() => {
        const refresh = () => setActivePage(Controller.getInstance().getActivePage());
        refresh();
        window.addEventListener('page-changed', refresh);
        return () => {
            window.removeEventListener('page-changed', refresh);
        };
    }, []);

    useEffect(() => {
        const refreshIntroPlayed = () => setHasIntroPlayed(Controller.getInstance().getHasIntroPlayed());
        refreshIntroPlayed();
        const refreshFirstStart = () => setIsFirstStart(ConfigManager.loadFirstStartKey());
        refreshFirstStart();
        window.addEventListener('introplayed-changed', refreshIntroPlayed);
        window.addEventListener('firststart-changed', refreshFirstStart);
        return () => {
            window.removeEventListener('introplayed-changed', refreshIntroPlayed);
            window.removeEventListener('firststart-changed', refreshFirstStart);
        };
    }, []);

    useEffect(() => {
        if (hasIntroPlayed && isFirstStart) {
            InteractiveTour.getInstance().start();
        }
    }, [hasIntroPlayed, isFirstStart]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        
        const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
        if (!gl) return;

        const compileShader = (type: number, source: string) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error('Shader compilation error:', gl.getShaderInfoLog(shader));
            gl.deleteShader(shader);
            return null;
        }
        return shader;
        };

        const vertexShader = compileShader(gl.VERTEX_SHADER, vertexShaderSource);
        const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource);
        if (!vertexShader || !fragmentShader) return;

        const program = gl.createProgram();
        if (!program) return;
        gl.attachShader(program, vertexShader);
        gl.attachShader(program, fragmentShader);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
        gl.useProgram(program);

        const positionBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        const positions = new Float32Array([
            -1.0, -1.0,
            1.0, -1.0,
            -1.0,  1.0,
            -1.0,  1.0,
            1.0, -1.0,
            1.0,  1.0,
        ]);
        gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

        const positionAttributeLocation = gl.getAttribLocation(program, 'a_position');
        gl.enableVertexAttribArray(positionAttributeLocation);
        gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);

        const resolutionUniformLocation = gl.getUniformLocation(program, 'u_resolution');
        const timeUniformLocation = gl.getUniformLocation(program, 'u_time');

        let animationFrameId: number;
        const startTime = performance.now();

        const render = (time: number) => {
        const devicePixelRatio = window.devicePixelRatio || 1;
        canvas.width = 400 * devicePixelRatio;
        canvas.height = 720 * devicePixelRatio;
        
        gl.viewport(0, 0, canvas.width, canvas.height);
        
        gl.clearColor(0.0, 0.0, 0.0, 0.0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.uniform2f(resolutionUniformLocation, canvas.width, canvas.height);
        gl.uniform1f(timeUniformLocation, (time - startTime) / 1000.0);

        gl.drawArrays(gl.TRIANGLES, 0, 6);

        animationFrameId = requestAnimationFrame(render);
        };

        animationFrameId = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(animationFrameId);
            gl.deleteProgram(program);
            gl.deleteShader(vertexShader);
            gl.deleteShader(fragmentShader);
            gl.deleteBuffer(positionBuffer);
        };
    }, []);

    const handleStartTourClick = () => {
        ConfigManager.saveFirstStartKey(true);
        InteractiveTour.getInstance().start();
    };

    return (
        <div className="flex flex-col w-screen h-screen">

            <div className="absolute bottom-6 left-1/2 -translate-x-3 font-[Arial] text-[0.85rem] text-[#aaaaaa]">
                0.8.1
            </div>

            {/* TitleBar */}
            <div className="flex flex-row w-full h-8 z-10">

                <div className={`flex ${pageColors[activePage]} bg-[#333333] items-center justify-center rounded-tl-lg px-2`}>
                    <motion.div
                        animate={{ scale: [1, 1.4, 1] }}
                        transition={{
                            type: "spring",
                            stiffness: 200,
                            damping: 30,
                            duration: 0.2,
                        }}
                        whileTap={{ scale: 0.80 }}
                        whileHover={{ scale: 1.25 }}
                        onDoubleClick={() => OWWinUtils.destroyRaidio("/snd/ui/close.mp3", 1500)}
                        onMouseEnter={() => OWAudioUtils.playSound("snd/ui/click3.mp3", 0.5)}
                        className={`${isMuted ? "text-[#ff0000]" : "text-[#000000]"}`}
                    >
                        {
                            activePage === 0 ? <Radio size={isMuted ? 0 : 22} /> :
                                activePage === 1 ? <Grid size={isMuted ? 0 : 22} /> :
                                    <Cog size={isMuted ? 0 : 22} />
                        }
                        {isMuted &&
                            <RadioOff size={22} />
                        }
                    </motion.div>
                </div>

                <div data-tauri-drag-region className="flex grow bg-[#f9eedf] w-full h-full items-center justify-between px-2 select-none rounded-tr-lg">

                    <div data-tauri-drag-region className="flex font-[Arial] font-bold text-[1.2rem] text-[#090c19] scale-y-[1.1] translate-y-[1px]">
                        RAIDIO
                    </div>
                    <div className="flex gap-1">
                        <HelpCircle id="app-help-button" size={20}
                        className={`text-[#090c19] disabled:cursor-not-allowed ${ConfigManager.loadFirstStartKey() ? "" : "hover:text-[#8e8e8e]"}`}
                        onMouseEnter={
                            ConfigManager.loadFirstStartKey() ?
                            null
                            :
                            () => OWAudioUtils.playSound("snd/ui/click4.mp3", 0.5)
                        }
                        onClick={
                            ConfigManager.loadFirstStartKey() ?
                            null
                            :
                            handleStartTourClick
                        }
                        />
                        <ChevronDown size={20} className="text-[#090c19] hover:text-[#8e8e8e]" onMouseEnter={() => OWAudioUtils.playSound("snd/ui/click4.mp3", 0.5)} onClick={() => OWWinUtils.hideWindow(getCurrentWindow(), "snd/ui/debug.mp3")} />
                        <X size={20} className="text-[#090c19] hover:text-[#8e8e8e]" onMouseEnter={() => OWAudioUtils.playSound("snd/ui/click4.mp3", 0.5)} onClick={() => OWWinUtils.destroyRaidio("snd/ui/close.mp3", 1500)} />
                    </div>

                </div>

            </div>

            {/* CurrentPage */}
            <div id="app-current-page" className={`flex grow w-full h-full bg-[#090c19]/80 border-l border-r border-[#333333] p-4 select-none overflow-hidden ${hasIntroPlayed ? "z-10" : "z-0" } `}>
                {hasIntroPlayed &&
                    <CurrentPage page={activePage} />
                }
            </div>

            <canvas ref={canvasRef} className="block absolute inset-0 rounded-lg" />

            <div id="app-activepage-btns" className="flex w-full bg-[#090c19]/80 items-center justify-between border-l border-r border-b border-[#333333] select-none rounded-b-lg pl-8 pr-8 pb-4 gap-4 z-10">

                <ModularButton
                    onDisabled={activePage === 0 || isFirstStart}
                    onClick={() => {
                            Controller.getInstance().setActivePage(activePage - 1);
                            OWAudioUtils.playSound("snd/ui/bwd.mp3", 0.5);
                        }
                    }
                    roundedValue='rounded-full'
                >
                    <div className={`flex rounded-lg items-center pl-2 pr-2 font-[Arial] font-bold ${activePage === 0 || isFirstStart ? 'text-[#454244] bg-[#978B7C]' : 'text-[#f9eedf] bg-[#000000]'}`}>
                        ESC
                    </div>
                    <div className={`flex items-center pl-2 font-[Arial] font-bold ${activePage === 0 || isFirstStart ? 'text-[#b6b6b6]' : 'text-[#000000]'}`}>
                        PREV
                    </div>
                </ModularButton>

                <ModularButton
                    onDisabled={activePage === Controller.getInstance().maxPages - 1 || !hasIntroPlayed || isFirstStart}
                    onClick={() => {
                            Controller.getInstance().setActivePage(activePage + 1);
                            OWAudioUtils.playSound("snd/ui/fwd.mp3", 0.5);
                        }
                    }
                    roundedValue='rounded-full'
                >
                    <div className={`flex rounded-lg items-center pl-2 pr-2 font-[Arial] font-bold ${activePage === Controller.getInstance().maxPages - 1 || !hasIntroPlayed || isFirstStart ? 'text-[#454244] bg-[#978B7C]' : 'text-[#f9eedf] bg-[#000000]'}`}>
                        TAB
                    </div>
                    <div className={`flex items-center pl-2 font-[Arial] font-bold ${activePage === Controller.getInstance().maxPages - 1 || !hasIntroPlayed || isFirstStart ? 'text-[#b6b6b6]' : 'text-[#000000]'}`}>
                        NEXT
                    </div>
                </ModularButton>

            </div>
            
        </div>
    );
}

const container = document.getElementById('root')!;
const root = (container as any)._reactRoot || createRoot(container);
(container as any)._reactRoot = root;
root.render(<Raidio />);