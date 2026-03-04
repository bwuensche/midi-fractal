import { HelpStateManager } from './help-state';
import { WelcomeOverlay } from './welcome-overlay';
import { GuidedTour } from './guided-tour';
import { VIEWER_TOUR } from './tour-steps';
import { SmartHints } from './smart-hints';
import { HelpMenu } from './help-menu';
import type { AppContext } from '../../wiring/app-context';

export interface HelpSystem {
  helpState: HelpStateManager;
  welcomeOverlay: WelcomeOverlay;
  guidedTour: GuidedTour;
  smartHints: SmartHints;
  helpMenu: HelpMenu;
}

export function wireHelp(ctx: AppContext): () => void {
  const helpState = new HelpStateManager();
  const welcomeOverlay = new WelcomeOverlay(helpState);
  const guidedTour = new GuidedTour(helpState, VIEWER_TOUR);
  const smartHints = new SmartHints(helpState);
  const helpMenu = new HelpMenu(helpState);

  // Wire help menu callbacks
  helpMenu.setOnTourStart(() => {
    const progress = helpState.getTourProgress();
    if (progress !== null && !helpState.isTourCompleted()) {
      guidedTour.start(progress);
    } else {
      guidedTour.start();
    }
  });
  helpMenu.setOnWelcomeShow(() => welcomeOverlay.forceShow());

  // Wire tour completion: auto-play on "Start Listening"
  guidedTour.onComplete(() => {
    if (!ctx.playback.playing) {
      ctx.player.play();
      ctx.playback.playing = true;
      ctx.startRenderLoop();
      ctx.controls.updatePlayButton(true);
    }
  });

  // Inject help button into controls nav group
  const navGroup = ctx.controls.getGroup?.('nav');
  if (navGroup) {
    navGroup.appendChild(helpMenu.getButton());
  }

  // Store on context
  ctx.helpSystem = { helpState, welcomeOverlay, guidedTour, smartHints, helpMenu };

  // Skip everything in OBS mode
  if (ctx.router.isOBSMode()) {
    return () => {
      smartHints.destroy();
      guidedTour.destroy();
    };
  }

  // Track feature discovery from UI interactions
  wireFeatureDiscovery(helpState);

  // Show welcome overlay on first visit (delay 1s for fractal to render)
  setTimeout(() => {
    welcomeOverlay.show().then((choice) => {
      if (choice === 'tour') {
        guidedTour.start();
      } else if (choice === 'listen') {
        // Auto-play if composition is loaded
        if (!ctx.playback.playing) {
          ctx.player.play();
          ctx.playback.playing = true;
          ctx.startRenderLoop();
          ctx.controls.updatePlayButton(true);
        }
      }
    });
  }, 1000);

  // Install idle hint listener
  smartHints.installIdleListener();

  // Canvas hover hint (triggers after 3s of hovering)
  const canvas = document.getElementById('fractal-canvas');
  if (canvas) {
    let hoverTimer: ReturnType<typeof setTimeout> | null = null;
    canvas.addEventListener('mouseenter', () => {
      hoverTimer = setTimeout(() => smartHints.trigger('canvas-hover'), 3000);
    });
    canvas.addEventListener('mouseleave', () => {
      if (hoverTimer) clearTimeout(hoverTimer);
    });
    // Track gravity well usage
    canvas.addEventListener('mousedown', () => {
      helpState.markFeatureDiscovered('gravity-well-used');
    });
  }

  return () => {
    smartHints.destroy();
    guidedTour.destroy();
    welcomeOverlay.destroy();
  };
}

function wireFeatureDiscovery(helpState: HelpStateManager): void {
  // Track visual panel opens
  const visualToggle = document.getElementById('visual-toggle');
  if (visualToggle) {
    visualToggle.addEventListener('click', () => {
      helpState.markFeatureDiscovered('visual-panel-opened');
    });
  }

  // Track mixer panel opens
  const mixerToggle = document.getElementById('mixer-toggle');
  if (mixerToggle) {
    mixerToggle.addEventListener('click', () => {
      helpState.markFeatureDiscovered('mixer-panel-opened');
    });
  }

  // Track mode cycling
  document.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
      helpState.markFeatureDiscovered('mode-cycled');
    }
  });

  // Track sound designer opens
  document.addEventListener('sound-designer-opened', () => {
    helpState.markFeatureDiscovered('sound-designer-opened');
  });

  // Track sound preset usage
  document.addEventListener('sound-preset-applied', () => {
    helpState.markFeatureDiscovered('sound-preset-applied');
  });
}
