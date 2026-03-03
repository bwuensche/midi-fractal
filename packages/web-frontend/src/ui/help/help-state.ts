const STORAGE_KEY = 'midi-fractal-help';

interface HelpData {
  welcomeSeen?: boolean;
  tourCompleted?: boolean;
  hintsShown?: Record<string, boolean>;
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

  resetAll(): void {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* noop */ }
  }

  resetTour(): void {
    const data = load();
    data.tourCompleted = false;
    save(data);
  }
}
