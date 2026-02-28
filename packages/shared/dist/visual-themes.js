const ALL_THEMES = [
    {
        id: 'cosmic',
        name: 'Cosmic',
        description: 'Deep blues, purples, and golds. The default cosmic palette.',
        palette: [
            { position: 0.0, color: [0.035, 0.045, 0.16] },
            { position: 0.2, color: [0.08, 0.2, 0.6] },
            { position: 0.35, color: [0.35, 0.15, 0.55] },
            { position: 0.55, color: [0.85, 0.7, 0.22] },
            { position: 0.75, color: [1.0, 1.0, 1.0] },
            { position: 1.0, color: [0.035, 0.045, 0.16] },
        ],
        interiorColor: [0.02, 0.03, 0.08],
        glowColor: [0.12, 0.08, 0.2],
        suggestedGenres: ['classical', 'ambient', 'electronic'],
        suggestedInstruments: ['piano', 'strings', 'synth', 'pad'],
        suggestedModes: ['major', 'minor'],
        tempoRange: [60, 180],
    },
    {
        id: 'warm-jazz',
        name: 'Warm Jazz',
        description: 'Ambers, deep reds, and warm golds. Rich warm tones for intimate performances.',
        palette: [
            { position: 0.0, color: [0.12, 0.04, 0.02] },
            { position: 0.2, color: [0.45, 0.12, 0.05] },
            { position: 0.35, color: [0.7, 0.25, 0.08] },
            { position: 0.55, color: [0.9, 0.6, 0.15] },
            { position: 0.75, color: [1.0, 0.85, 0.4] },
            { position: 1.0, color: [0.12, 0.04, 0.02] },
        ],
        interiorColor: [0.06, 0.02, 0.01],
        glowColor: [0.25, 0.1, 0.04],
        suggestedGenres: ['jazz', 'blues', 'soul'],
        suggestedInstruments: ['piano', 'bass', 'brass', 'woodwind'],
        suggestedModes: ['major', 'minor'],
        tempoRange: [60, 100],
    },
    {
        id: 'neon-electric',
        name: 'Neon Electric',
        description: 'Hot pinks, electric blues, and cyber greens. Bright saturated energy.',
        palette: [
            { position: 0.0, color: [0.02, 0.01, 0.08] },
            { position: 0.2, color: [0.9, 0.05, 0.5] },
            { position: 0.35, color: [0.1, 0.4, 0.95] },
            { position: 0.55, color: [0.0, 0.9, 0.5] },
            { position: 0.75, color: [1.0, 1.0, 0.2] },
            { position: 1.0, color: [0.02, 0.01, 0.08] },
        ],
        interiorColor: [0.01, 0.005, 0.04],
        glowColor: [0.3, 0.05, 0.2],
        suggestedGenres: ['electronic', 'synthwave', 'techno'],
        suggestedInstruments: ['synth', 'lead', 'drums', 'bass'],
        suggestedModes: ['minor'],
        tempoRange: [120, 180],
    },
    {
        id: 'earth-ambient',
        name: 'Earth Ambient',
        description: 'Forest greens, clay browns, and misty grays. Natural and grounding.',
        palette: [
            { position: 0.0, color: [0.05, 0.06, 0.04] },
            { position: 0.2, color: [0.15, 0.25, 0.1] },
            { position: 0.35, color: [0.35, 0.3, 0.15] },
            { position: 0.55, color: [0.2, 0.45, 0.18] },
            { position: 0.75, color: [0.6, 0.55, 0.45] },
            { position: 1.0, color: [0.05, 0.06, 0.04] },
        ],
        interiorColor: [0.03, 0.03, 0.02],
        glowColor: [0.08, 0.12, 0.05],
        suggestedGenres: ['ambient', 'new-age', 'folk'],
        suggestedInstruments: ['pad', 'strings', 'harp', 'woodwind'],
        suggestedModes: ['major'],
        tempoRange: [50, 90],
    },
    {
        id: 'ocean-deep',
        name: 'Ocean Deep',
        description: 'Teals, deep navy, and bioluminescent greens. Mysterious underwater depths.',
        palette: [
            { position: 0.0, color: [0.01, 0.03, 0.08] },
            { position: 0.2, color: [0.02, 0.1, 0.25] },
            { position: 0.35, color: [0.0, 0.3, 0.35] },
            { position: 0.55, color: [0.05, 0.55, 0.45] },
            { position: 0.75, color: [0.2, 0.8, 0.6] },
            { position: 1.0, color: [0.01, 0.03, 0.08] },
        ],
        interiorColor: [0.005, 0.015, 0.04],
        glowColor: [0.02, 0.15, 0.12],
        suggestedGenres: ['ambient', 'downtempo', 'experimental'],
        suggestedInstruments: ['bass', 'pad', 'synth', 'strings'],
        suggestedModes: ['minor'],
        tempoRange: [50, 100],
    },
    {
        id: 'fire-forge',
        name: 'Fire Forge',
        description: 'Reds, oranges, black, and white-hot. Intense volcanic energy.',
        palette: [
            { position: 0.0, color: [0.05, 0.01, 0.0] },
            { position: 0.2, color: [0.6, 0.05, 0.0] },
            { position: 0.35, color: [0.9, 0.3, 0.0] },
            { position: 0.55, color: [1.0, 0.6, 0.1] },
            { position: 0.75, color: [1.0, 0.95, 0.8] },
            { position: 1.0, color: [0.05, 0.01, 0.0] },
        ],
        interiorColor: [0.03, 0.005, 0.0],
        glowColor: [0.25, 0.05, 0.0],
        suggestedGenres: ['metal', 'industrial', 'drum-and-bass'],
        suggestedInstruments: ['drums', 'brass', 'lead', 'synth'],
        suggestedModes: ['minor'],
        tempoRange: [110, 200],
    },
    {
        id: 'aurora',
        name: 'Aurora',
        description: 'Greens, purples, soft pinks, and icy blues. Ethereal northern lights.',
        palette: [
            { position: 0.0, color: [0.02, 0.03, 0.06] },
            { position: 0.2, color: [0.1, 0.5, 0.3] },
            { position: 0.35, color: [0.3, 0.2, 0.6] },
            { position: 0.55, color: [0.7, 0.4, 0.6] },
            { position: 0.75, color: [0.5, 0.8, 0.9] },
            { position: 1.0, color: [0.02, 0.03, 0.06] },
        ],
        interiorColor: [0.01, 0.015, 0.03],
        glowColor: [0.06, 0.15, 0.1],
        suggestedGenres: ['ambient', 'classical', 'new-age'],
        suggestedInstruments: ['bells', 'harp', 'strings', 'pad'],
        suggestedModes: ['major'],
        tempoRange: [60, 120],
    },
    {
        id: 'midnight',
        name: 'Midnight',
        description: 'Near-blacks, deep indigos, and silver. Minimal dark palette.',
        palette: [
            { position: 0.0, color: [0.01, 0.01, 0.02] },
            { position: 0.2, color: [0.03, 0.03, 0.08] },
            { position: 0.35, color: [0.06, 0.05, 0.15] },
            { position: 0.55, color: [0.12, 0.1, 0.25] },
            { position: 0.75, color: [0.6, 0.6, 0.7] },
            { position: 1.0, color: [0.01, 0.01, 0.02] },
        ],
        interiorColor: [0.005, 0.005, 0.01],
        glowColor: [0.04, 0.03, 0.08],
        suggestedGenres: ['ambient', 'dark-ambient', 'minimal'],
        suggestedInstruments: ['woodwind', 'pad', 'strings', 'piano'],
        suggestedModes: ['minor'],
        tempoRange: [50, 80],
    },
    {
        id: 'sunrise',
        name: 'Sunrise',
        description: 'Soft pinks, peach, gold, and sky blue. Warm and optimistic dawn.',
        palette: [
            { position: 0.0, color: [0.08, 0.04, 0.06] },
            { position: 0.2, color: [0.6, 0.25, 0.3] },
            { position: 0.35, color: [0.9, 0.5, 0.3] },
            { position: 0.55, color: [1.0, 0.8, 0.35] },
            { position: 0.75, color: [0.5, 0.7, 0.9] },
            { position: 1.0, color: [0.08, 0.04, 0.06] },
        ],
        interiorColor: [0.04, 0.02, 0.03],
        glowColor: [0.2, 0.1, 0.08],
        suggestedGenres: ['classical', 'folk', 'pop'],
        suggestedInstruments: ['piano', 'harp', 'strings', 'bells'],
        suggestedModes: ['major'],
        tempoRange: [80, 120],
    },
    {
        id: 'crystal',
        name: 'Crystal',
        description: 'Ice whites, light blues, and prismatic rainbows. Bright and clean.',
        palette: [
            { position: 0.0, color: [0.7, 0.75, 0.85] },
            { position: 0.2, color: [0.4, 0.6, 0.9] },
            { position: 0.35, color: [0.6, 0.3, 0.8] },
            { position: 0.55, color: [0.3, 0.8, 0.7] },
            { position: 0.75, color: [0.95, 0.95, 1.0] },
            { position: 1.0, color: [0.7, 0.75, 0.85] },
        ],
        interiorColor: [0.15, 0.16, 0.2],
        glowColor: [0.1, 0.12, 0.2],
        suggestedGenres: ['classical', 'electronic', 'new-age'],
        suggestedInstruments: ['bells', 'pluck', 'harp', 'piano'],
        suggestedModes: ['major'],
        tempoRange: [80, 140],
    },
];
export const VISUAL_THEMES = new Map(ALL_THEMES.map(t => [t.id, t]));
export function getThemeForComposition(instruments, mode, tempo) {
    let bestTheme = ALL_THEMES[0]; // cosmic default
    let bestScore = -1;
    for (const theme of ALL_THEMES) {
        let score = 0;
        // Instrument overlap: count how many composition instruments match suggested
        const instrumentOverlap = instruments.filter(i => theme.suggestedInstruments.includes(i)).length;
        score += instrumentOverlap * 3;
        // Mode match
        if (theme.suggestedModes.includes(mode)) {
            score += 2;
        }
        // Tempo range match
        const [minTempo, maxTempo] = theme.tempoRange;
        if (tempo >= minTempo && tempo <= maxTempo) {
            score += 2;
        }
        else {
            // Partial credit for being close
            const distance = tempo < minTempo ? minTempo - tempo : tempo - maxTempo;
            if (distance < 30) {
                score += 1;
            }
        }
        if (score > bestScore) {
            bestScore = score;
            bestTheme = theme;
        }
    }
    return bestTheme;
}
//# sourceMappingURL=visual-themes.js.map