
import { pipeline, env } from '@xenova/transformers';

// Skip local checks for now to rely on CDN/fetch
env.allowLocalModels = false;
env.useBrowserCache = true;

class AutomaticSpeechRecognitionPipeline {
    static task = 'automatic-speech-recognition';
    static model = 'Xenova/whisper-tiny.en';
    static instance: any = null;

    static async getInstance(progress_callback: any = null) {
        if (this.instance === null) {
            this.instance = await pipeline(this.task as any, this.model, { progress_callback });
        }
        return this.instance;
    }
}

self.addEventListener('message', async (event) => {
    const message = event.data;

    // Handle model loading
    if (message.type === 'load') {
        try {
            await AutomaticSpeechRecognitionPipeline.getInstance((x: any) => {
                self.postMessage(x);
            });
            self.postMessage({ status: 'ready' });
        } catch (err: any) {
            self.postMessage({ status: 'error', data: err.message });
        }
        return;
    }

    // Handle audio transcription
    if (message.type === 'generate') {
        const transcriber = await AutomaticSpeechRecognitionPipeline.getInstance();

        const { audio } = message;

        // Run inference
        try {
            const output = await transcriber(audio, {
                chunk_length_s: 30,
                stride_length_s: 5,
                callback_function: (item: any) => {
                    // Return partials
                    self.postMessage({
                        status: 'update',
                        text: item[0].text
                    });
                }
            });

            self.postMessage({
                status: 'complete',
                text: output.text
            });
        } catch (err: any) {
            self.postMessage({ status: 'error', data: err.message });
        }
    }
});
