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
  helpMenu.setOnTourStart(() => guidedTour.start());
  helpMenu.setOnWelcomeShow(() => welcomeOverlay.forceShow());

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

  return () => {
    smartHints.destroy();
    guidedTour.destroy();
    welcomeOverlay.destroy();
  };
}
