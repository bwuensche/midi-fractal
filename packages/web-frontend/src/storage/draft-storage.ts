import type { Composition } from '../types';

const DB_NAME = 'midi-fractal';
const DB_VERSION = 1;
const STORE_NAME = 'drafts';
const CURRENT_KEY = 'current-draft';
const DEBOUNCE_MS = 2000;
const MAX_INTERVAL_MS = 30000;

interface DraftRecord {
  key: string;
  composition: Composition;
  timestamp: number;
}

export class DraftStorage {
  private db: IDBDatabase | null = null;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private lastSaveTime = 0;
  private pending: Composition | null = null;

  async open(): Promise<void> {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => {
        this.db = req.result;
        resolve();
      };
      req.onerror = () => reject(req.error);
    });
  }

  /** Schedule a debounced save. Flushes immediately if MAX_INTERVAL_MS passed. */
  scheduleSave(composition: Composition): void {
    this.pending = composition;
    const elapsed = Date.now() - this.lastSaveTime;

    if (elapsed >= MAX_INTERVAL_MS) {
      this.flush();
      return;
    }

    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => this.flush(), DEBOUNCE_MS);
  }

  private async flush(): Promise<void> {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    if (!this.pending || !this.db) return;

    const comp = this.pending;
    this.pending = null;
    this.lastSaveTime = Date.now();

    try {
      await this.put({
        key: CURRENT_KEY,
        composition: comp,
        timestamp: Date.now(),
      });
    } catch (err) {
      console.warn('[draft-storage] Save failed:', err);
    }
  }

  async getDraft(): Promise<DraftRecord | null> {
    if (!this.db) return null;
    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(CURRENT_KEY);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => reject(req.error);
    });
  }

  async clearDraft(): Promise<void> {
    if (!this.db) return;
    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(CURRENT_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  private put(record: DraftRecord): Promise<void> {
    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }
}
