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
    description: 'Your visual stage \u2014 fractals dance here in response to the music. Click and drag anywhere to create glowing gravity wells that pull the visuals toward your cursor.',
    position: 'center',
  },
  {
    id: 'transport',
    target: '[data-group="transport"]',
    title: 'Play the Music',
    description: 'Press Play (or Space) to start the composition. The fractal will pulse, bloom, and transform with every note \u2014 each instrument adds its own color and particles.',
    position: 'top',
  },
  {
    id: 'mode',
    target: '[data-group="mode"]',
    title: 'Visual Modes',
    description: 'Switch between 9 visual styles: fractals, flowing waves, geometric patterns, starfields, and more. Press M anytime to cycle through them.',
    position: 'top',
  },
  {
    id: 'vibes',
    target: '[data-group="vibes"]',
    title: 'Quick Vibes',
    description: 'Tap a preset to instantly change everything: colors, visual style, energy, and particle effects. The fastest way to find a look you love.',
    position: 'top',
  },
  {
    id: 'visual-panel',
    target: '#visual-toggle',
    title: 'Visual Controls',
    description: 'Open the Visual panel to fine-tune color themes, mood presets, and how strongly the visuals react to the music. The palette automatically matches the genre.',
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
    description: 'Open the Mixer to adjust instrument volumes and see which tracks are playing. Each instrument creates its own unique particle style when notes play.',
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
    id: 'nav',
    target: '[data-group="nav"]',
    title: 'Explore More',
    description: 'Visit the Editor to compose songs with a piano roll, the Playground to make instant music by picking a genre and tapping pads, or the Gallery to hear and remix community creations.',
    position: 'top',
  },
];

export const EDITOR_TOUR: TourStep[] = [
  {
    id: 'editor-tracks',
    target: '.track-list',
    title: 'Your Tracks',
    description: 'Each track is an instrument. Click + Add Track to browse all 38 instruments by category, preview their sounds, and choose a groove style \u2014 or select an existing track to edit its notes.',
    position: 'right',
  },
  {
    id: 'editor-instrument-browser',
    target: '[data-tour="add-track"]',
    title: 'Instrument Browser',
    description: 'Browse instruments organized by category with sound previews. Pick a groove style and auto-generate starter notes, or start with a blank canvas.',
    position: 'right',
  },
  {
    id: 'editor-sound-designer',
    target: '[data-tour="sound-designer"]',
    title: 'Sound Designer',
    description: 'Shape each track\'s sound with presets, macro sliders, and groove feel. Try "Spacey" or "Lo-Fi" for instant character. Double-click any slider to reset it, or use Copy/Paste to share settings between tracks.',
    position: 'right',
  },
  {
    id: 'editor-pianoroll',
    target: '.piano-roll-canvas',
    title: 'Piano Roll',
    description: 'Click or drag to draw notes. Vertical position sets pitch, horizontal position sets timing. Drag note edges to change duration.',
    position: 'top',
  },
  {
    id: 'editor-sections',
    target: '.section-editor',
    title: 'Song Sections',
    description: 'Build your song structure with intro, verse, chorus, and more. Each section can have its own visual theme and energy level.',
    position: 'left',
  },
  {
    id: 'editor-play',
    target: '.editor-transport',
    title: 'Preview Your Song',
    description: 'Press Play to hear your composition with the fractal visuals running in the background. Switch to the Viewer for the full visual experience.',
    position: 'top',
  },
];
