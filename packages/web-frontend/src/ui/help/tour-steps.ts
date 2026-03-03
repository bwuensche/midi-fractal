export interface TourStep {
  id: string;
  target: string;
  title: string;
  description: string;
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
  onEnter?: () => void;
  onExit?: () => void;
}

export const VIEWER_TOUR: TourStep[] = [
  {
    id: 'canvas',
    target: '#fractal-canvas',
    title: 'The Fractal Canvas',
    description: 'This is your visual stage — fractals dance here in response to the music. Click and drag to create gravity wells that pull the visuals.',
    position: 'center',
  },
  {
    id: 'transport',
    target: '[data-group="transport"]',
    title: 'Play the Music',
    description: 'Press Play to start the composition. The fractal will pulse, bloom, and transform with every note.',
    position: 'top',
  },
  {
    id: 'mode',
    target: '[data-group="mode"]',
    title: 'Visual Modes',
    description: 'Cycle through 9 visualization modes — from classic fractals to aurora flows, stained glass, and starfields. Press M anytime.',
    position: 'top',
  },
  {
    id: 'visual-panel',
    target: '#visual-toggle',
    title: 'Visual Controls',
    description: 'Open the Visual panel to change color themes, mood presets, and audio reactivity. The fractal palette follows the music\'s genre.',
    position: 'right',
    onEnter() {
      const el = document.getElementById('visual-toggle');
      if (el) el.classList.add('help-pulse');
    },
    onExit() {
      const el = document.getElementById('visual-toggle');
      if (el) el.classList.remove('help-pulse');
    },
  },
  {
    id: 'mixer-panel',
    target: '#mixer-toggle',
    title: 'Mixer Panel',
    description: 'Open the Mixer to adjust instrument volumes and see which tracks are playing. Each instrument has its own particle style.',
    position: 'left',
    onEnter() {
      const el = document.getElementById('mixer-toggle');
      if (el) el.classList.add('help-pulse');
    },
    onExit() {
      const el = document.getElementById('mixer-toggle');
      if (el) el.classList.remove('help-pulse');
    },
  },
  {
    id: 'vibes',
    target: '[data-group="vibes"]',
    title: 'Quick Vibes',
    description: 'One-tap presets that instantly change the theme, mode, mood, and particle intensity. Each vibe is a complete aesthetic.',
    position: 'top',
  },
  {
    id: 'nav',
    target: '[data-group="nav"]',
    title: 'Explore More',
    description: 'Visit the Editor to compose music, the Playground for a step sequencer, or the Gallery for community creations.',
    position: 'top',
  },
];
