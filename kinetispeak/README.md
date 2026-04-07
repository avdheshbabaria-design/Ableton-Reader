# KinetiSpeak

Real-time kinetic typography generator from live microphone speech.

## Overview

KinetiSpeak is a single-purpose web application that takes live microphone speech input and instantly generates synchronized kinetic typography in the Apple Business Essentials style - clean, minimalist, high-impact text animations.

## Features

- **Live Speech-to-Text**: Real-time transcription using Web Speech API
- **Automatic Emphasis Detection**: Identifies important words, numbers, and keywords for dramatic scaling
- **Kinetic Typography Rendering**: Word-by-word revelation synchronized with audio pacing
- **Dynamic Layout Engine**: 
  - Normal speech builds sentences sequentially
  - Emphasis words trigger massive scale-up with gradient colors
  - Natural pauses clear the screen for visual reset
- **Video Export**: Download your creation as a WebM video file

## Visual Style

Following the "Apple Business Essentials" reference:

- **Typography**: Clean, bold, sans-serif (Inter, SF Pro, Helvetica Neue)
- **Color Palette**: 
  - Background: Solid Black
  - Text: Contrasting White
  - Accents: Purple-to-orange gradients on emphasis words
- **Animation**: Hard cuts, word-by-word revelation, dynamic scaling

## Installation

```bash
cd kinetispeak
npm install
```

## Development

```bash
npm run dev
```

The app will start on `http://localhost:3000`

## Build

```bash
npm run build
```

Production files will be in the `dist/` directory.

## Usage

1. Open the app in a modern browser (Chrome recommended for best Speech API support)
2. Click and hold the "Hold to Speak" button
3. Speak into your microphone
4. Watch as your words appear as kinetic typography in real-time
5. Click "Stop Recording" when finished
6. Download your video or create a new recording

## Technical Architecture

### Components

- **App.jsx**: Main application component managing state and orchestration
- **SpeechEngine.js**: Handles speech-to-text transcription with word-level timestamps
- **LayoutEngine.js**: Manages word layout, timing, emphasis detection, and rendering
- **RenderCanvas.jsx**: Full-screen canvas for typography rendering
- **Controls.jsx**: User interface for recording controls and export

### Key Technologies

- React 18
- Vite (build tool)
- Web Speech API (speech recognition)
- Canvas API (rendering)
- MediaRecorder API (video capture)

## Browser Requirements

- Modern browser with Web Speech API support (Chrome, Edge recommended)
- Microphone access permission
- HTTPS or localhost (required for microphone access)

## Limitations (V1)

As per the PRD, V1 intentionally excludes:

- Font selection
- Color palette customization
- Background music
- Post-recording text editing
- Pre-recorded audio file upload

## Success Metrics

- **Latency**: < 1.5 seconds from spoken word to screen appearance
- **Accuracy**: Dependent on browser's Speech Recognition engine
- **Style Fidelity**: Matches Apple Business Essentials kinetic typography aesthetic

## License

MIT
