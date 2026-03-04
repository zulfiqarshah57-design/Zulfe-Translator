/**
 * Utility for translation using a public API.
 * In a production environment, this should use a secure backend or an official API key.
 */
const TranslationEngine = {
    async translate(text, targetLang) {
        if (!text || text.trim().length === 0) return text;

        // Simple cache to avoid redundant calls
        if (this.cache.has(text + targetLang)) {
            return this.cache.get(text + targetLang);
        }

        try {
            const response = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`);
            const data = await response.json();

            if (data && data[0]) {
                const translated = data[0].map(s => s[0]).join('');
                this.cache.set(text + targetLang, translated);
                return translated;
            }
        } catch (error) {
            console.error('Translation error:', error);
            return text; // Return original text on failure
        }
        return text;
    },
    cache: new Map()
};
