# design.md

## 1. Codebase Purpose & Scope
**Raidio** ist ein immersives Desktop-Audio-Utility-Tool für das PC-Spiel *Arc Raiders*, das als native Tauri-App (v2) mit einem React-Frontend umgesetzt ist. Die App dient als taktisches Kommunikations- und Sound-Management-Interface während des Gameplays. 

### Kern-Workflows & Seitenstruktur
Die native Struktur spiegelt ein kompaktes, taktiles Hardware-Mischpult wider und teilt sich in vier primäre Ansichten auf:
*   **CONNECT (Tab 0):** Steuert den Live-Verbindungsprozess und Mixer-Status zu VoiceMeeter (Input Strips / Output Buses).
*   **SOUNDBOARD (Tab 1):** Ein interaktives 3x3-Grid-Mischpult zum Zuweisen, Verwalten und Abspielen von Audio-Dateien (maximal 6 Sekunden Länge) mit individueller Volume- und Pitch-Anpassung via Knobs.
*   **SETTINGS (Tab 2):** Zentrale Schnittstelle für Audio-Output-Routing (Device Selection mit Testton) und Hotkey-Zuweisung für globale App-Aktionen.
*   **PRESETS (Tab 3):** Verwaltung von Mikrofon-Effektketten über Tone.js (Gate, Pitch Shift, Distortion, Reverb).

---

## 2. Visual Identity & Design System

Das Interface erbt eine brutalisierte, taktile Ästhetik, die Elemente eines professionellen Audiomischpults (Ableton Live / VoiceMeeter) mit dem industriellen, mechanischen Look von *Arc Raiders* verbindet.

### Farbpalette (Color Tokens)
Die Farben sind direkt in der `tailwind.config.js` sowie in der `raidio.css` über CSS-Variablen definiert:

*   **Zentrale App-Infrastruktur:**
    *   Hintergrund primär: `#090c19` (Deep Raider Blue, mit einer Transparenz von `/80` im Hauptfenster genutzt)
    *   Container-Borders / System-Striche: `#333333` / `#444444`
    *   Taktiler Text / Primär-Elemente (Hellbraun): `#f9eedf`
    *   Inaktive Buttons / Grid-Hintergrund (Leer): `#555555`
    *   Geladener Sound-Zustand: `#aaaaaa`

*   **Taktische Status- & Page-Indikatoren (`pageColors` / Raider-Identität):**
    *   Tab 0 (Raidio/Connect): `#ffbc13` (Ableton-Orange / Signature Accent)
    *   Tab 1 (Soundboard): `#3eccff` (Raider Blue / Cyan)
    *   Tab 2 (Settings): `#ff0021` (Raider Red)
    *   Tab 3 (Presets): `#4caf50` (Raider Green)
    *   Tab 4: `#6f00ff` (Raider Purple)

### Typografie & Skalierung
*   **Standard-Schriftart:** Arial (`font-[Arial]`), Fallback auf `"Inter"`, `"Segoe UI"`, sans-serif via CSS-Variablen.
*   **Titel & Badges:** `font-bold` oder `font-black`.
*   **Skalierungs-Tokens:**
    *   App-Titel (TitleBar): `text-[1.2rem]`, vertikal gestreckt über `scale-y-[1.1]`.
    *   Tab-Überschriften (TabTitle): `text-[2.1rem]`, eng zusammengezogen über `tracking-tighter`, vertikal gestreckt mit `scale-y-[1.1]`.
    *   Grid-Nummerierung: `text-3xl font-black`.

### Spacing & Layout-Strukturen
*   **Fenster-Layout:** Starres `w-screen h-screen flex flex-col` ohne Scrollbars (Ausnahme: dedizierte Listen-Inhalte).
*   **Header:** Fixe Höhe `h-8` mit Drag-Region (`data-tauri-drag-region`).
*   **Ecken-Radien:** Abgerundete Gehäuse-Kanten über `rounded-lg`, Header links oben `rounded-tl-lg`, rechts oben `rounded-tr-lg`. Navigationselemente nutzen `rounded-full` für fließende, pillenförmige Tastenstrukturen.

---

## 3. UI Components & Interaction Patterns

### TitleBar (`Raidio.tsx`)
*   **Struktur:** Zweigeteilt. Links ein farbiger Block (wechselt dynamisch basierend auf `activePage`), der den aktuellen Status-Icon (`Radio`, `Grid`, `Cog`, `RadioOff`) beherbergt. Rechts die helle Schlepp-Region im Farbton `#f9eedf` mit dem Branding-Schriftzug "RAIDIO" sowie den System-Schaltflächen (`ChevronDown` zum Minimieren, `X` zum Zerstören der App).
*   **Interaktions-Feedback:** Doppelklick auf das linke Status-Icon triggert die totale Zerstörung der App (`OWWinUtils.destroyRaidio`), untermalt mit einem Sound-Effekt (`/snd/ui/close.mp3`). Hover-Zustände spielen präzise UI-Klicks ab (`snd/ui/click3.mp3` / `click4.mp3`).

### Das Soundboard-Mischfeld (`BoardTab.tsx` / `GridCell`)
*   **Struktur:** Ein exakt quadratisches `grid-cols-3` Layout ohne Lücken, abgegrenzt durch scharfe, schwarze 2px-Linien (`border-r-2 border-b-2 border-black`).
*   **Zustände & Interaktionen:**
    *   *Leer:* Dunkelgrau (`bg-[#555555]`) mit der Grid-Ziffer in der Mitte.
    *   *Belegt:* Hellgrau (`bg-[#aaaaaa]`) mit dem abgekürzten Datei-Namen am unteren Rand.
    *   *Hover:* Schneller Wechsel auf das Signature-Orange (`hover:bg-[#ffbc13]`), gekoppelt mit einem zufällig rotierten UI-Klick (`click1.mp3` bis `click3.mp3`).
    *   *Active/Press:* Schnelles optisches Absacken über `active:bg-[#dca620]`.
    *   *Kontext-Overlay:* Beim Hovern über eine Grid-Zelle blendet sich oben rechts ein Aktions-Menü ein: Sound zuweisen (`FolderOpen`), Hotkey binden (`Keyboard`), Zelle löschen (`X`).

### Globale Tab-Navigation (Footer)
*   Die Navigation wird über zwei pillenförmige, breite Kontrollknöpfe gesteuert. 
*   Sie emulieren Hardware-Tasten: Links prangt ein simuliertes Tastatur-Inlay `ESC` gepaart mit dem Text `PREV`. Rechts sitzt ein `TAB` Inlay gepaart mit `NEXT`. Das Klicken spielt direkt die Navigations-Sounds `/snd/ui/bwd.mp3` bzw. `/snd/ui/fwd.mp3` ab.

### Visuelle Effekte & Motion-Design (Framer Motion)
*   **Seitenwechsel (`TabTitle.tsx`):** Jede Ansicht fliegt beim Aktivieren mit einem harten elastischen Stoß (`type: "spring", stiffness: 400, damping: 30`) von links aus dem Off (`x: "-400px"`) in das Zentrum ein. Beim Verlassen wird das Element rücksichtslos nach rechts herauskatapultiert (`exit: { x: '100%' }`).
*   **Die Taktische Kulisse:** Im Hintergrund rotiert permanent und extrem verlangsamt (`duration: 60`, `repeat: Infinity`) eine riesige, schemenhafte, weiße Vektorgrafik des Lade-Rades mit einer Deckkraft von gerade einmal 5 % (`opacity: 0.05`), maskiert durch einen weichen linearen Verlauf.
*   **Text-Ungenauigkeit:** Der Tab-Name wird beim Rendern durch einen scharfen Unschärfe-Filter gejagt, der sich innerhalb von 0.5 Sekunden von `blur(10px)` auf ein absolut klares Schriftbild einpendelt.

---

## 4. Native Shape & Constraints
Die Benutzeroberfläche folgt konsequent dem Prinzip **"Audio-Hardware im Spiel"**. Es gibt keine klassischen langen Web-Formulare oder Standard-Karten-Layouts. Die Anordnung wird diktiert durch:
1.  **Das 9-Tasten-Feld (Grid):** Nimmt den dominierenden Platz ein, da die Kernfunktion das blinde Abfeuern von Taktik-Sounds während des Gefechts ist.
2.  **Audio-Beschränkungen:** Hardcoded Sicherheits-Validierung. Audiodateien, die die magische Grenze von 6 Sekunden überschreiten, werden mit einer Systemwarnung blockiert.
3.  **Hotkey-Zustand:** Befindet sich eine Taste oder Funktion im Zuweisungs-Modus, friert der Zustand ein und wechselt den Text visuell auf `"PRESS KEY..."`, bis ein nativer Keyboard-Event den Registrierungsprozess abschließt.