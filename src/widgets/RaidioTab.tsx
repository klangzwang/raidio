import { useState, useEffect } from 'react';
import { AnimatePresence, motion, useAnimation } from "framer-motion";
import { fadeIn } from "lib/motion";
 
/**
 * MineLevelAnimation
 * ------------------
 * Einmalige Kamerafahrt entlang der Y-Achse durch eine vertikale Abfolge
 * von 10 "Minen-Ebenen"-Bildern. Zwischen den Bildern liegen 9 schwarze
 * Blur-Balken, die sich leicht zeitversetzt bewegen, um einen Parallax-
 * Effekt zu erzeugen.
 *
 * - Bilder-Layer und Balken-Layer werden unabhängig voneinander animiert
 *   (unterschiedliche Y-Offsets / Timings), das erzeugt die Tiefenwirkung.
 * - Die Kamerafahrt läuft einmalig beim Mount, kein repeat.
 */

export interface MineLayerImage {
  /** Optionale echte Bild-URL. Wenn nicht gesetzt, wird ein Platzhalter-Gradient gerendert. */
  src?: string;
  /** Optionaler alt-Text, falls src gesetzt ist. */
  alt?: string;
}

export interface MineLevelAnimationProps {

  children: React.ReactNode;

  /** Genau 10 Bilder (bzw. Platzhalter), von oben (Ebene 1) nach unten (Ebene 10). */
  images?: MineLayerImage[];
  /** Gesamtdauer der Kamerafahrt in Sekunden. */
  duration?: number;
  /** Höhe eines einzelnen Bild-Segments in Pixel (bestimmt die Gesamtfahrstrecke). */
  segmentHeight?: number;
  /** Verzögerung in Sekunden, bevor die Kamerafahrt startet. */
  delay?: number;
  /** Easing-Curve für die Kamerafahrt (Standard: ease-in-out, beschleunigt/bremst ab). */
  ease?: [number, number, number, number];
  /** Blur-Intensität der Trennbalken in Pixel. */
  barBlur?: number;
  /** Zusätzliche Klassen für den äußeren Container. */
  className?: string;
  /** Callback, sobald die Kamerafahrt abgeschlossen ist. */
  onComplete?: () => void;
}

const IMAGE_COUNT = 10;
const BAR_COUNT = IMAGE_COUNT - 1; // genau 9 Balken zwischen den 10 Bildern
 
// Fallback-Gradienten für die Platzhalter-Ebenen (leicht variierend für visuelle Tiefe)
const PLACEHOLDER_GRADIENTS = [
  "from-gray-700 to-gray-900",
  "from-gray-800 to-gray-950",
  "from-zinc-700 to-zinc-900",
  "from-neutral-800 to-neutral-950",
  "from-stone-700 to-stone-900",
  "from-gray-900 to-black",
  "from-zinc-800 to-black",
  "from-neutral-700 to-neutral-950",
  "from-stone-800 to-black",
  "from-gray-950 to-black",
];

export function MineLevelAnimation({
  images,
  duration = 6,
  segmentHeight = 800,
  delay = 0.3,
  ease = [0.65, 0, 0.35, 1], // beschleunigt am Anfang, bremst am Ende ab
  barBlur = 6,
  className = "",
  onComplete,
}: MineLevelAnimationProps) {

  const cameraControls = useAnimation();
  const barsControls = useAnimation();
  const [hasStarted, setHasStarted] = useState(false);
 
  // Gesamte Fahrstrecke: von Ebene 1 (oben) bis Ebene 10 (unten)
  const totalTravelDistance = segmentHeight * (IMAGE_COUNT - 1);
 
  const resolvedImages: MineLayerImage[] = Array.from(
    { length: IMAGE_COUNT },
    (_, i) => images?.[i] ?? {}
  );
 
  useEffect(() => {
    if (hasStarted) return;
    setHasStarted(true);
 
    // Kamera-Layer: fährt einmalig von y=0 nach y=-totalTravelDistance
    cameraControls.start({
      y: -totalTravelDistance,
      transition: {
        duration,
        delay,
        ease,
        repeat: 0,
      },
    });
 
    // Balken-Layer: leicht zeitversetzte, geringfügig abweichende Bewegung
    // für den Parallax-Effekt (fährt etwas langsamer/schneller als die Bilder),
    // plus sanftes Einblenden (opacity) im selben Animations-Aufruf.
    barsControls.start((i: number) => ({
      y: -totalTravelDistance * 1.03, // minimal andere Distanz -> Parallax-Drift
      opacity: 1,
      transition: {
        y: { duration, delay: delay + i * 0.015, ease, repeat: 0 },
        opacity: { duration: 0.6, delay: delay * 0.5 + i * 0.05 },
      },
    }));
 
    if (onComplete) {
      const timeout = setTimeout(
        () => onComplete(),
        (duration + delay) * 1000
      );
      return () => clearTimeout(timeout);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasStarted]);
 
  return (
    <div
      className={`relative w-full h-screen overflow-hidden bg-black ${className}`}
    >
      {/* ---------------------------------------------------------------- */}
      {/* Bild-Layer: die 10 Minen-Ebenen, vertikal gestapelt              */}
      {/* ---------------------------------------------------------------- */}
      <motion.div
        className="absolute top-0 left-0 w-full flex flex-col"
        animate={cameraControls}
        initial={{ y: 0 }}
        style={{ willChange: "transform" }}
      >
        {resolvedImages.map((img, i) => (
          <div
            key={`layer-${i}`}
            className="relative w-full flex-shrink-0"
            style={{ height: segmentHeight }}
          >
            {img.src ? (
              // Hier wird das echte Bild eingefügt, sobald eine src per Prop übergeben wird
              <img
                src={img.src}
                alt={img.alt ?? `Mine-Ebene ${i + 1}`}
                className="w-full h-full object-cover select-none"
                draggable={false}
              />
            ) : (
              <div
                className={`w-full h-full bg-gradient-to-b ${PLACEHOLDER_GRADIENTS[i % PLACEHOLDER_GRADIENTS.length]}`}
              >
                <span className="absolute bottom-4 left-4 text-gray-400/60 text-sm font-mono">
                  Ebene {i + 1} / {IMAGE_COUNT}
                </span>
              </div>
            )}
          </div>
        ))}
      </motion.div>
 
      {/* ---------------------------------------------------------------- */}
      {/* Balken-Layer: 9 schwarze Blur-Balken zwischen den Bildern         */}
      {/* Eigene Schicht, unabhängig vom Bild-Layer animiert -> Parallax    */}
      {/* ---------------------------------------------------------------- */}
      <motion.div
        className="absolute top-0 left-0 w-full flex flex-col pointer-events-none"
        style={{ willChange: "transform" }}
      >
        {Array.from({ length: BAR_COUNT }).map((_, i) => (
          <motion.div
            key={`bar-${i}`}
            custom={i}
            initial={{ opacity: 0, y: 0 }}
            animate={barsControls}
            className="absolute w-full"
            style={{
              top: segmentHeight * (i + 1) - 24, // Positionierung zwischen Bild i und i+1
              height: 48,
              backgroundColor: "rgba(0, 0, 0, 0.55)",
              backdropFilter: `blur(${barBlur}px)`,
              WebkitBackdropFilter: `blur(${barBlur}px)`,
            }}
          />
        ))}
      </motion.div>

      {/* Optionale Vignette für zusätzliche Tiefe am oberen/unteren Rand */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/40" />
    </div>
  );
};

export function Cards() {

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
        <div className="pt-4 pl-4 pr-4 overflow-y-auto no-scrollbar">
            <div className="">
                {cards.map((card, index) => (
                    <motion.div
                        key={index}
                        variants={fadeIn("up", "spring", index * 0.5, 0.75)}
                    >
                        <section className="border-gradient bg-[#050713]/90 rounded-lg p-4 mb-4">
                            <div className="flex flex-col gap-4">
                                <div className="rounded-[10px] overflow-hidden relative border border-slate-800/80">
                                    <img src={card.image} className="w-full h-40 object-cover" />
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
        </div>
    );
};

export function RaidioTab() {

    return (
        <AnimatePresence>

            <motion.div
                initial={{
                    x: '-100%',
                    opacity: 0,
                }}
                animate={{
                    x: 0,
                    opacity: 1,
                }}
                exit={{
                    x: '-100%',
                    opacity: 0,
                }}
                transition={{
                    x: {
                        type: "spring",
                        stiffness: 800,
                        damping: 30
                    },
                    opacity: {
                        duration: 0.2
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
    );
}
