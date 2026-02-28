export interface TextSet {
  texts: string[];
  fontFamily?: string;
}

const TEXT_SETS: Record<string, TextSet> = {
  cosmic: {
    texts: ['ॐ', 'अद्वैत', 'माया', 'शक्ति', 'अहं ब्रह्मास्मि', 'तत् त्वम् असि', 'सत्-चित्-आनन्द'],
  },
  jazz: {
    texts: ['GROOVE', 'Blue Note', 'SWING', 'Improv', 'Soul', 'Bebop', 'Vibe'],
    fontFamily: '"Georgia", serif',
  },
  electronic: {
    texts: ['∞ LOOP', 'SYNTH', 'PULSE', '>>> SIGNAL', 'DECODE', 'WAVEFORM', '01001'],
    fontFamily: '"Courier New", monospace',
  },
  world: {
    texts: ['RĀGA', 'Ritmo', 'Taal', 'ನಾದ', 'Mbira', '音', 'Duende'],
  },
  'hip-hop': {
    texts: ['FLOW', 'BARS', 'CYPHER', 'BEAT', 'REAL', 'GOLD', 'CROWN'],
    fontFamily: '"Impact", "Arial Black", sans-serif',
  },
  punk: {
    texts: ['RAW', 'NOISE', 'DIY', 'REBEL', 'THRASH', 'BURN', 'LOUD'],
    fontFamily: '"Courier New", monospace',
  },
  gospel: {
    texts: ['GLORY', 'Amen', 'GRACE', 'Hallelujah', 'LIGHT', 'Spirit', 'Praise'],
    fontFamily: '"Georgia", serif',
  },
  vaporwave: {
    texts: ['ドリーム', '美', 'リアル', '感覚', '永遠', 'カセット', '夢'],
  },
  metal: {
    texts: ['FORGE', 'STEEL', 'THUNDER', 'ABYSS', 'INFERNO', 'WRATH', 'VOID'],
    fontFamily: '"Impact", "Arial Black", sans-serif',
  },
  'dark-ambient': {
    texts: ['Θ', 'Void', 'Silence', '∞', 'Depth', 'Resonance', 'Eclipse'],
    fontFamily: '"Courier New", monospace',
  },
};

// Genre aliases map alternative genre names to text set keys
const GENRE_ALIASES: Record<string, string> = {
  synthwave: 'electronic',
  techno: 'electronic',
  'drum-and-bass': 'electronic',
  rap: 'hip-hop',
  trap: 'hip-hop',
  blues: 'jazz',
  soul: 'jazz',
  garage: 'punk',
  'noise-rock': 'punk',
  industrial: 'metal',
  choir: 'gospel',
  spiritual: 'gospel',
  'lo-fi': 'vaporwave',
  chillwave: 'vaporwave',
  folk: 'world',
  raga: 'world',
  latin: 'world',
  drone: 'dark-ambient',
  meditation: 'dark-ambient',
  minimal: 'dark-ambient',
  ambient: 'cosmic',
  classical: 'cosmic',
  'new-age': 'cosmic',
  downtempo: 'cosmic',
  experimental: 'cosmic',
  pop: 'cosmic',
};

export function getTextSetForGenres(genres: string[]): TextSet {
  // Direct match first
  for (const genre of genres) {
    if (TEXT_SETS[genre]) return TEXT_SETS[genre];
  }
  // Alias match
  for (const genre of genres) {
    const alias = GENRE_ALIASES[genre];
    if (alias && TEXT_SETS[alias]) return TEXT_SETS[alias];
  }
  // Fallback to cosmic
  return TEXT_SETS.cosmic;
}
