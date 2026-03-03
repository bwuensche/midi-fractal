const STORAGE_KEY = 'midi-fractal-help';

interface HelpData {
  welcomeSeen?: boolean;
  tourCompleted?: boolean;
  tourProgress?: number;
  hintsShown?: Record<string, boolean>;
  hintsDisabled?: boolean;
  featuresDiscovered?: Record<string, number>;
}

function load(): HelpData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function save(data: HelpData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch { /* localStorage unavailable */ }
}

export class HelpStateManager {
  isWelcomeSeen(): boolean {
    return !!load().welcomeSeen;
  }

  markWelcomeSeen(): void {
    const data = load();
    data.welcomeSeen = true;
    save(data);
  }

  isTourCompleted(): boolean {
    return !!load().tourCompleted;
  }

  markTourCompleted(): void {
    const data = load();
    data.tourCompleted = true;
    data.tourProgress = undefined;
    save(data);
  }

  getTourProgress(): number | null {
    const data = load();
    return data.tourProgress ?? null;
  }

  saveTourProgress(step: number): void {
    const data = load();
    data.tourProgress = step;
    save(data);
  }

  clearTourProgress(): void {
    const data = load();
    data.tourProgress = undefined;
    save(data);
  }

  isHintShown(hintId: string): boolean {
    const data = load();
    return !!data.hintsShown?.[hintId];
  }

  markHintShown(hintId: string): void {
    const data = load();
    if (!data.hintsShown) data.hintsShown = {};
    data.hintsShown[hintId] = true;
    save(data);
  }

  areHintsDisabled(): boolean {
    return !!load().hintsDisabled;
  }

  setHintsDisabled(disabled: boolean): void {
    const data = load();
    data.hintsDisabled = disabled;
    save(data);
  }

  isFeatureDiscovered(feature: string): boolean {
    return !!load().featuresDiscovered?.[feature];
  }

  markFeatureDiscovered(feature: string): void {
    const data = load();
    if (!data.featuresDiscovered) data.featuresDiscovered = {};
    if (!data.featuresDiscovered[feature]) {
      data.featuresDiscovered[feature] = Date.now();
      save(data);
    }
  }

  resetAll(): void {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* noop */ }
  }

  resetTour(): void {
    const data = load();
    data.tourCompleted = false;
    data.tourProgress = undefined;
    save(data);
  }
}
