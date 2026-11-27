# Operator Override

A single-screen, 60-second guided pattern-reset web application pairing behavioral loop reframing with selectable browser-synthesized Solfeggio healing frequencies (`396 Hz`, `432 Hz`, `528 Hz`, `639 Hz`) and a live harmonic resonance canvas.

## Features
- **4 Pattern Loops Mapped 1-to-1 to Healing Frequencies**:
  - `01 · HESITATION` -> `396 Hz Release`
  - `02 · NOISE` -> `432 Hz Ground`
  - `03 · CONTRACTION` -> `528 Hz Shift`
  - `04 · DISCONNECT` -> `639 Hz Align`
- **Procedural Crystal Singing-Bowl Audio Engine (`src/audio/overrideEngine.js`)**: Pure-sine stereo Solfeggio synthesis (`+/- 0.35 Hz` acoustic shimmer), soft lower octave, 4.2-second procedural low-pass hall reverb (`ConvolverNode`), breath-synced 12-second crystal-bowl blooms, and a filtered pink-air room bed with zero external MP3 dependencies.
- **60-Second Guided Pacing**: Live countdown synced to a 12-second breath rhythm (`Inhale 4s`, `Hold 2s`, `Exhale 6s`) and a glowing HTML5 Canvas wave (`src/components/ResonanceCanvas.jsx`).

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```
