
import { useEffect, useRef, useState, useCallback } from 'react';

export interface TranscriberState {
    isBusy: boolean;
    isModelLoading: boolean;
    progressItem: { file: string; progress: number; name: string; status: string } | null;
    transcript: string;
    isRecording: boolean;
}

export function useTranscriber() {
    const [committedText, setCommittedText] = useState(''); // Finalized chunks
    const [partialText, setPartialText] = useState('');     // Current chunk in progress
    const [isBusy, setIsBusy] = useState(false);
    const [isModelLoading, setIsModelLoading] = useState(false);
    const [progressItem, setProgressItem] = useState<any>(null);
    const [isRecording, setIsRecording] = useState(false);

    const worker = useRef<Worker | null>(null);
    const audioContext = useRef<AudioContext | null>(null);
    const mediaStream = useRef<MediaStream | null>(null);
    const scriptProcessor = useRef<ScriptProcessorNode | null>(null);
    const source = useRef<MediaStreamAudioSourceNode | null>(null);

    useEffect(() => {
        if (!worker.current) {
            worker.current = new Worker(new URL('./worker.ts', import.meta.url), {
                type: 'module',
            });
        }

        const onMessage = (event: MessageEvent) => {
            const message = event.data;

            // Progress updates for model loading
            if (message.status === 'progress' || (message.file && message.progress)) {
                setIsModelLoading(true);
                setProgressItem(message);
                return;
            }

            if (message.status === 'ready') {
                setIsModelLoading(false);
                setIsBusy(false);
                console.log('Model ready');
                return;
            }

            if (message.status === 'update') {
                // Show partial text as it's being recognized
                setPartialText(message.text || '');
            }

            if (message.status === 'complete') {
                // Move partial to committed, clear partial
                setCommittedText((t) => t + (t ? ' ' : '') + message.text);
                setPartialText('');
            }
        };

        worker.current.addEventListener('message', onMessage);

        // Send load message immediately
        worker.current.postMessage({ type: 'load' });
        setIsModelLoading(true);

        return () => {
            worker.current?.removeEventListener('message', onMessage);
        };
    }, []);

    const startRecording = useCallback(async () => {
        try {
            // Use getDisplayMedia to capture tab audio (works from side panels)
            // User needs to select a tab and check "Share audio"
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: true, // Required, but we only use audio
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false,
                }
            } as any);

            // Stop video track immediately - we only need audio
            stream.getVideoTracks().forEach(track => track.stop());

            mediaStream.current = stream;
            audioContext.current = new AudioContext({ sampleRate: 16000 });
            source.current = audioContext.current.createMediaStreamSource(stream);
            scriptProcessor.current = audioContext.current.createScriptProcessor(4096, 1, 1);

            let audioBuffer: number[] = [];
            const CHUNK_SIZE = 16000 * 5; // 5 seconds of audio

            scriptProcessor.current.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                // Push to buffer
                for (let i = 0; i < inputData.length; i++) {
                    audioBuffer.push(inputData[i]);
                }

                if (audioBuffer.length >= CHUNK_SIZE) {
                    const chunk = new Float32Array(audioBuffer);
                    worker.current?.postMessage({
                        type: 'generate',
                        audio: chunk
                    });
                    audioBuffer = []; // Reset buffer
                }
            };

            source.current.connect(scriptProcessor.current);
            scriptProcessor.current.connect(audioContext.current.destination); // Needed to keep processor alive

            setIsRecording(true);

        } catch (error) {
            console.error('Error starting recording:', error);
        }
    }, []);

    const stopRecording = useCallback(() => {
        if (scriptProcessor.current) {
            scriptProcessor.current.disconnect();
            scriptProcessor.current = null;
        }
        if (source.current) {
            source.current.disconnect();
            source.current = null;
        }
        if (mediaStream.current) {
            mediaStream.current.getTracks().forEach((track) => track.stop());
            mediaStream.current = null;
        }
        if (audioContext.current) {
            audioContext.current.close();
            audioContext.current = null;
        }
        setIsRecording(false);
    }, []);

    const clearTranscript = useCallback(() => {
        setCommittedText('');
        setPartialText('');
    }, []);

    // Combine committed and partial for display, but committedText is the final result
    const transcript = committedText + (partialText ? ' ' + partialText : '');

    return {
        transcript,
        committedText,
        partialText,
        isBusy,
        isModelLoading,
        progressItem,
        isRecording,
        startRecording,
        stopRecording,
        clearTranscript
    };
}
