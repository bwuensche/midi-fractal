export const GENRE_WORD_SETS: Record<string, string[]> = {
  ambient: ['drift', 'glow', 'haze', 'vapor', 'echo', 'shimmer', 'dissolve', 'breath', 'space', 'void', 'mist', 'aether', 'silk', 'aurora', 'nebula', 'tide'],
  jazz: ['groove', 'swing', 'blue', 'soul', 'smooth', 'cool', 'riff', 'vibe', 'sway', 'brass', 'mellow', 'midnight', 'smoke', 'velvet', 'rhythm', 'pulse'],
  electronic: ['pulse', 'grid', 'wave', 'sync', 'beam', 'flux', 'neon', 'code', 'signal', 'surge', 'arc', 'spark', 'glitch', 'byte', 'volt', 'phase'],
  classical: ['grace', 'bloom', 'rise', 'fall', 'arch', 'throne', 'crown', 'light', 'shadow', 'dawn', 'dusk', 'silk', 'marble', 'golden', 'crystal', 'eternal'],
  'hip-hop': ['flow', 'beat', 'fire', 'gold', 'crown', 'rise', 'grind', 'shine', 'hustle', 'dream', 'power', 'street', 'anthem', 'legend', 'throne', 'glory'],
  rock: ['roar', 'thunder', 'flame', 'steel', 'storm', 'fury', 'crash', 'wild', 'rebel', 'rage', 'blaze', 'howl', 'shadow', 'edge', 'ignite', 'surge'],
  world: ['earth', 'sky', 'river', 'root', 'seed', 'wind', 'stone', 'fire', 'ocean', 'moon', 'sun', 'rain', 'desert', 'forest', 'spirit', 'dream'],
  default: ['sound', 'light', 'wave', 'flow', 'dream', 'echo', 'pulse', 'glow', 'drift', 'spark', 'rise', 'fall', 'bloom', 'fade', 'breathe', 'dance'],
};

export function getWordsForGenre(genre: string): string[] {
  const normalized = genre.toLowerCase();
  for (const key of Object.keys(GENRE_WORD_SETS)) {
    if (normalized.includes(key)) return GENRE_WORD_SETS[key];
  }
  return GENRE_WORD_SETS.default;
}
