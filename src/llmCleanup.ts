/**
 * AI-powered text cleanup using Groq API (free tier with Llama models)
 */

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export interface CleanupResult {
    success: boolean;
    text: string;
    error?: string;
}

export async function cleanupWithAI(text: string, apiKey: string): Promise<CleanupResult> {
    if (!text || !apiKey) {
        return { success: false, text, error: 'Missing text or API key' };
    }

    const prompt = `Clean up this transcript by:
1. Removing repeated words and phrases
2. Fixing punctuation and capitalization
3. Removing filler words (um, uh, like, you know)
4. Making it read naturally as complete sentences
5. DO NOT add or change the meaning, only clean up

Transcript:
"""
${text}
"""

Return ONLY the cleaned text, nothing else.`;

    try {
        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: 'llama-3.1-8b-instant',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.3,
                max_tokens: 4096,
            }),
        });

        if (!response.ok) {
            return { success: false, text, error: `API error: ${response.status}` };
        }

        const data = await response.json();
        const cleanedText = data.choices?.[0]?.message?.content?.trim();

        if (!cleanedText) {
            return { success: false, text, error: 'No response from model' };
        }

        return { success: true, text: cleanedText };
    } catch (err: any) {
        return { success: false, text, error: err.message || 'Unknown error' };
    }
}

export async function saveApiKey(key: string): Promise<void> {
    await chrome.storage.local.set({ groqApiKey: key });
}

export async function getApiKey(): Promise<string | null> {
    const result = await chrome.storage.local.get('groqApiKey');
    return (result.groqApiKey as string) || null;
}
