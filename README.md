# TranscribeIt - Free Video Transcriber

A free, privacy-focused Chrome extension that transcribes video/audio content directly in your browser using AI. No data leaves your device for transcription.

![TranscribeIt Screenshot](./screenshot.png)

## Features

- 🎙️ **Local Transcription** - Uses Whisper AI model running entirely in your browser
- 🔒 **Privacy First** - Audio never leaves your device
- ✨ **AI Cleanup** - Optional LLM-powered text cleanup (via Groq API)
- 📋 **Copy & Download** - Export transcripts as text files
- 🎨 **Clean UI** - Minimal, dark-themed side panel

## Installation

### From Source
1. Clone this repository
2. Install dependencies: `npm install`
3. Build: `npm run build`
4. Open Chrome → `chrome://extensions`
5. Enable "Developer mode"
6. Click "Load unpacked" → Select the `dist` folder

### Usage
1. Click the TranscribeIt icon in your toolbar
2. Click "Start Transcription"
3. Select a tab to capture audio (check "Share audio")
4. Transcription appears in real-time
5. Optionally use "AI Clean" to polish the text (requires free Groq API key)

## AI Cleanup (Optional)

For intelligent text cleanup using Llama 3.1:
1. Get a free API key at [console.groq.com](https://console.groq.com)
2. Click the ⚙️ icon in the extension
3. Paste your key and save
4. Use the "AI Clean" button after transcription

## Tech Stack

- **React + TypeScript** - UI framework
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Transformers.js** - Local Whisper model
- **Groq API** - LLM cleanup (optional)

## Development

```bash
npm install
npm run dev    # Development server
npm run build  # Production build
```

## License

MIT License - see [LICENSE](LICENSE)

## Contributing

Contributions welcome! Please open an issue first to discuss changes.
