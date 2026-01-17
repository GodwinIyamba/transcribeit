/**
 * Cleans up transcribed text by removing repetitions and improving formatting.
 */
export function cleanupTranscript(text: string): string {
    if (!text) return text;

    let cleaned = text;

    // 1. Normalize whitespace
    cleaned = cleaned.replace(/\s+/g, ' ').trim();

    // 2. Remove repeated consecutive words (e.g., "the the" -> "the")
    cleaned = cleaned.replace(/\b(\w+)(\s+\1\b)+/gi, '$1');

    // 3. Remove repeated short phrases (2-4 words repeated consecutively)
    cleaned = cleaned.replace(/\b((\w+\s+){1,3}\w+)(\s+\1)+\b/gi, '$1');

    // 4. Fix common punctuation issues
    cleaned = cleaned
        .replace(/\s+([.,!?;:])/g, '$1')  // Remove space before punctuation
        .replace(/([.,!?;:])(\w)/g, '$1 $2')  // Add space after punctuation if missing
        .replace(/\s{2,}/g, ' ')  // Collapse multiple spaces
        .replace(/(\.\s*)+\./g, '.')  // Remove repeated periods
        .replace(/,\s*,/g, ',');  // Remove repeated commas

    // 5. Capitalize first letter of sentences
    cleaned = cleaned.replace(/(^|[.!?]\s+)([a-z])/g, (_match, p1, p2) => p1 + p2.toUpperCase());

    // 6. Ensure text starts with capital letter
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);

    // 7. Remove filler words that often appear in transcriptions
    const fillerPattern = /\b(um|uh|er|ah|like,?\s+you know|you know,?\s+like)\b/gi;
    cleaned = cleaned.replace(fillerPattern, '').replace(/\s{2,}/g, ' ').trim();

    return cleaned;
}
