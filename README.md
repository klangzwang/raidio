# Raidio

Raidio is a desktop audio utility for ArcRaiders-style gameplay setups, built as a Tauri app with a React front end. It connects to VoiceMeeter, exposes live mixer state, and lets you trigger soundboard actions from a custom radial/board workflow.

## What Raidio does

Raidio combines three main workflows:

- Connect to VoiceMeeter and inspect input strips and output buses in real time.
- Run a soundboard experience with hotkeys, assigned audio files, volume, and pitch controls.
- Manage presets, audio output device selection, and board exports for reuse.

The app is organized around a small set of screens:

- Connect: establishes the VoiceMeeter connection and shows the current session state.
- Soundboard: assigns sounds to buttons, sets hotkeys, and plays them through the selected output device.
- Settings: chooses the audio output device and configures hotkeys for the radial menu and mute/next/previous actions.
- Presets: manages voice presets and their audio effects chain.

## Core product ideas

Raidio is built around a fast, keyboard-driven audio workflow:

- Sound triggers are bound to hotkeys such as Numpad keys.
- Audio files can be assigned per button and are limited to 6 seconds.
- The app supports output device switching so sounds can route to a chosen audio endpoint.
- Presets can activate a microphone pipeline with Tone.js effects such as gate, pitch shift, distortion, and reverb.
- Boards can be exported as .raidioboard files and re-imported later.

## Key files

- [package.json](package.json) — frontend dependencies, scripts, and app metadata.
- [src-tauri/Cargo.toml](src-tauri/Cargo.toml) — Rust/Tauri backend dependencies and app metadata.
- [src/raidio.tsx](src/raidio.tsx) — main shell, page switching, title bar, and app navigation.
- [src/widgets/ConnectTab.tsx](src/widgets/ConnectTab.tsx) — VoiceMeeter connection flow and live state handling.
- [src/widgets/BoardTab.tsx](src/widgets/BoardTab.tsx) — soundboard configuration surface.
- [src/widgets/PresetsTab.tsx](src/widgets/PresetsTab.tsx) — voice preset selection and audio effect activation.
- [src/widgets/SettingsTab.tsx](src/widgets/SettingsTab.tsx) — audio device selection and hotkey configuration.
- [src/lib/ConfigManager.ts](src/lib/ConfigManager.ts) — local persistence for device, preset, level, and button settings.
- [src/lib/ExportManager.ts](src/lib/ExportManager.ts) — board export/import implementation.
- [src-tauri/src/process.rs](src-tauri/src/process.rs) — Rust bridge to VoiceMeeter and Tauri commands.
- [src-tauri/src/window.rs](src-tauri/src/window.rs) — window/overlay behavior and app window management.

## Technology stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Framer Motion.
- Desktop shell: Tauri 2.
- Audio: Web Audio API, Tone.js, Howler, and VoiceMeeter integration.
- Persistence: IndexedDB for soundboard button config and localStorage for app settings.

## Development goals

The current codebase is aimed at delivering a lightweight, immersive desktop audio tool for live use:

1. Keep the experience fast and keyboard-driven.
2. Make audio routing and device selection predictable.
3. Support rapid soundboard setup with reusable boards and presets.
4. Integrate closely with VoiceMeeter for live mixer control.
5. Keep the UI compact, tactile, and game-friendly.

## Run locally

Install dependencies:

```bash
npm install
```

Run the frontend in development mode:

```bash
npm run dev
```

Run the Tauri app:

```bash
npm run tauri dev
```

Build the app:

```bash
npm run build
```

## Notes

The project currently uses the product name “Raidio”, the app description “Raidio - ArcRaiders App”, and the underlying VoiceMeeter integration as its primary functional anchor. The repository is still evolving, and some screens contain commented-out or partially implemented UI, but the core soundboard and mixer workflows are present in the current codebase.
