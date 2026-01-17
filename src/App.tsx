
import { useState, useEffect } from 'react';
import { Mic, Square, Download, Copy, Loader2, Sparkles, Wand2, Settings, X, Check, Trash2 } from 'lucide-react';
import { useTranscriber } from './useTranscriber';
import { cleanupTranscript } from './cleanupUtils';
import { cleanupWithAI, getApiKey, saveApiKey } from './llmCleanup';

function App() {
  const {
    transcript,
    isModelLoading,
    progressItem,
    isRecording,
    startRecording,
    stopRecording,
    clearTranscript
  } = useTranscriber();

  const [displayText, setDisplayText] = useState<string | null>(null);
  const [isCleaned, setIsCleaned] = useState(false);
  const [isCleaningWithAI, setIsCleaningWithAI] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [hasApiKey, setHasApiKey] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    getApiKey().then((key) => {
      if (key) {
        setApiKey(key);
        setHasApiKey(true);
      }
    });
  }, []);

  const currentText = displayText ?? transcript;

  const handleCopy = () => navigator.clipboard.writeText(currentText);

  const handleQuickCleanup = () => {
    setDisplayText(cleanupTranscript(transcript));
    setIsCleaned(true);
  };

  const handleClear = () => {
    clearTranscript();
    setDisplayText(null);
    setIsCleaned(false);
  };

  const handleAICleanup = async () => {
    if (!apiKey) {
      setShowSettings(true);
      return;
    }
    setIsCleaningWithAI(true);
    const result = await cleanupWithAI(transcript, apiKey);
    setIsCleaningWithAI(false);
    if (result.success) {
      setDisplayText(result.text);
      setIsCleaned(true);
    }
  };

  const handleSaveApiKey = async () => {
    await saveApiKey(apiKey);
    setHasApiKey(true);
    setJustSaved(true);
    setTimeout(() => {
      setJustSaved(false);
      setShowSettings(false);
    }, 1000);
  };

  const handleDownload = () => {
    const blob = new Blob([currentText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript-${new Date().toISOString().slice(0, 19)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <div className="p-4 border-b border-slate-700 bg-slate-800/50 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-white" />
        <h1 className="text-lg font-bold text-white">TranscribeIt</h1>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs px-2 py-1 bg-slate-800 rounded border border-slate-700 text-slate-400">Local</span>
          <button onClick={() => setShowSettings(!showSettings)} className="p-1.5 hover:bg-slate-700 rounded text-slate-400 hover:text-white">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showSettings && (
        <div className="p-4 border-b border-slate-700 bg-slate-800/90 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Groq API Key</span>
            <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
          </div>
          <div className="flex gap-2">
            <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="gsk_..." className="flex-1 px-3 py-2 bg-slate-900 border border-slate-600 rounded text-sm focus:outline-none focus:border-white" />
            <button onClick={handleSaveApiKey} disabled={justSaved} className={`px-3 py-2 rounded text-sm font-medium transition-all ${justSaved ? 'bg-green-500 text-white' : 'bg-white text-black hover:bg-zinc-200'}`}>
              {justSaved ? <Check className="w-4 h-4" /> : 'Save'}
            </button>
          </div>
          <p className="text-xs text-slate-500">Free at <a href="https://console.groq.com" target="_blank" className="underline">console.groq.com</a></p>
        </div>
      )}

      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {isModelLoading && (
          <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
            <div className="flex items-center gap-2 mb-2">
              <Loader2 className="w-4 h-4 text-white animate-spin" />
              <span className="text-sm font-medium text-slate-300">Initializing AI Model...</span>
            </div>
            {progressItem && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>{progressItem.file}</span>
                  <span>{Math.round(progressItem.progress)}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-white transition-all" style={{ width: `${progressItem.progress}%` }} />
                </div>
              </div>
            )}
            <p className="text-xs text-slate-500 mt-2">Downloading Whisper model to your device.</p>
          </div>
        )}

        <div className="bg-slate-800/30 rounded-lg border border-slate-700 flex-1 overflow-y-auto p-4 font-mono text-sm text-slate-300 whitespace-pre-wrap relative">
          {currentText || <div className="absolute inset-0 flex items-center justify-center text-slate-600"><span className="italic">Transcript will appear here...</span></div>}
        </div>
      </div>

      <div className="p-4 border-t border-slate-700 bg-slate-800/80 space-y-3">
        <div className="flex gap-2 justify-end">
          <button onClick={handleQuickCleanup} disabled={!transcript || isCleaned} className="p-2 hover:bg-slate-700 rounded-md text-slate-400 hover:text-white disabled:opacity-50" title="Quick cleanup"><Wand2 className="w-4 h-4" /></button>
          <button onClick={handleAICleanup} disabled={!transcript || isCleaned || isCleaningWithAI} className={`px-3 py-1.5 rounded-md text-xs font-medium disabled:opacity-50 ${hasApiKey ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-slate-800 text-slate-400 border border-slate-600'}`} title="AI cleanup">
            {isCleaningWithAI ? <Loader2 className="w-3 h-3 animate-spin" /> : 'AI Clean'}
          </button>
          <button onClick={handleCopy} disabled={!currentText} className="p-2 hover:bg-slate-700 rounded-md text-slate-400 hover:text-white disabled:opacity-50" title="Copy"><Copy className="w-4 h-4" /></button>
          <button onClick={handleDownload} disabled={!currentText} className="p-2 hover:bg-slate-700 rounded-md text-slate-400 hover:text-white disabled:opacity-50" title="Download"><Download className="w-4 h-4" /></button>
          <button onClick={handleClear} disabled={!currentText} className="p-2 hover:bg-slate-700 rounded-md text-slate-400 hover:text-white disabled:opacity-50" title="Clear"><Trash2 className="w-4 h-4" /></button>
        </div>

        <button onClick={isRecording ? stopRecording : startRecording} disabled={isModelLoading} className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 ${isRecording ? 'bg-zinc-600 hover:bg-zinc-500 text-white' : 'bg-white text-black hover:bg-zinc-200'} ${isModelLoading ? 'opacity-50 cursor-not-allowed' : ''}`}>
          {isRecording ? <><Square className="w-5 h-5 fill-current" />Stop Recording</> : <><Mic className="w-5 h-5" />Start Transcription</>}
        </button>
      </div>
    </div>
  );
}

export default App;
