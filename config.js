export const GAME_CONFIG = {
    MAX_LIFE_MS: 30 * 60 * 60 * 1000, // 30 heures
    FEED_BONUS_MS: 60 * 60 * 1000,    // 1 heure
    POTION_PRICE: 120
};

export const DysEngine = {
    syllabify: (word) => {
        if(!word) return [];
        const w = word.toLowerCase();
        const r = /[^aeiouyéèêëàâîïôùûü]*[aeiouyéèêëàâîïôùûü]+(?:[^aeiouyéèêëàâîïôùûü](?![aeiouyéèêëàâîïôùûü]))?|.+/gi;
        const m = w.match(r);
        return (!m || m.join('').length !== w.length) ? [w] : m;
    },
    colorizeHTML: (word) => {
        return DysEngine.syllabify(word).map((s, i) => 
            `<span class="${i % 2 === 0 ? 'text-red-600' : 'text-blue-600'} syllable-highlight">${s}</span>`
        ).join('');
    },
    shuffle: (array) => {
        const arr = [...array];
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    },
    getRandomChar: (exclude = []) => {
        const a = "abcdefghijklmnopqrstuvwxyz";
        let c;
        do { c = a[Math.floor(Math.random() * a.length)]; } while (exclude.includes(c));
        return c;
    }
};