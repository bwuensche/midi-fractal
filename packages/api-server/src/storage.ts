import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import type { GalleryItem, MomentItem } from './types.js';

const DATA_DIR = path.resolve('./data');
const COMPOSITIONS_DIR = path.join(DATA_DIR, 'compositions');
const MOMENTS_DIR = path.join(DATA_DIR, 'moments');

export async function initStorage(): Promise<void> {
  await fs.mkdir(COMPOSITIONS_DIR, { recursive: true });
  await fs.mkdir(MOMENTS_DIR, { recursive: true });
}

// --- Compositions ---

export async function saveComposition(id: string, data: Record<string, unknown>): Promise<void> {
  validateId(id);
  const filePath = path.join(COMPOSITIONS_DIR, `${id}.json`);
  await atomicWriteFile(filePath, JSON.stringify(data, null, 2));
}

export async function getComposition(id: string): Promise<Record<string, unknown> | null> {
  validateId(id);
  const filePath = path.join(COMPOSITIONS_DIR, `${id}.json`);
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw) as Record<string, unknown>;
  } catch (err: unknown) {
    if (isNodeError(err) && err.code === 'ENOENT') {
      return null;
    }
    throw err;
  }
}

export async function listCompositions(options?: {
  limit?: number;
  offset?: number;
  search?: string;
}): Promise<{ items: GalleryItem[]; total: number }> {
  const limit = options?.limit ?? 20;
  const offset = options?.offset ?? 0;
  const search = options?.search?.toLowerCase();

  let files: string[];
  try {
    files = await fs.readdir(COMPOSITIONS_DIR);
  } catch {
    return { items: [], total: 0 };
  }

  const jsonFiles = files.filter((f) => f.endsWith('.json'));

  const items: GalleryItem[] = [];
  for (const file of jsonFiles) {
    try {
      const raw = await fs.readFile(path.join(COMPOSITIONS_DIR, file), 'utf-8');
      const data = JSON.parse(raw) as Record<string, unknown>;
      const composition = (data.composition ?? data) as Record<string, unknown>;
      const tracks = Array.isArray(composition.tracks) ? composition.tracks : [];

      const item: GalleryItem = {
        id: file.replace('.json', ''),
        title: (data.title as string) ?? (composition.title as string) ?? 'Untitled',
        author: data.author as string | undefined,
        genre: (composition.blueprint as Record<string, unknown> | undefined)?.genre as string | undefined,
        tempo: composition.tempo as number | undefined,
        trackCount: tracks.length,
        publishedAt: (data.publishedAt as string) ?? '',
        thumbnail: data.thumbnail as string | undefined,
        provenance: data.provenance as GalleryItem['provenance'],
      };

      if (search) {
        const searchTarget = `${item.title} ${item.author ?? ''} ${item.genre ?? ''}`.toLowerCase();
        if (!searchTarget.includes(search)) {
          continue;
        }
      }

      items.push(item);
    } catch {
      // Skip files that can't be parsed
    }
  }

  // Sort by publishedAt descending (newest first)
  items.sort((a, b) => {
    if (!a.publishedAt) return 1;
    if (!b.publishedAt) return -1;
    return b.publishedAt.localeCompare(a.publishedAt);
  });

  const total = items.length;
  const paginated = items.slice(offset, offset + limit);

  return { items: paginated, total };
}

export async function deleteComposition(id: string): Promise<boolean> {
  validateId(id);
  const filePath = path.join(COMPOSITIONS_DIR, `${id}.json`);
  try {
    await fs.unlink(filePath);
    return true;
  } catch (err: unknown) {
    if (isNodeError(err) && err.code === 'ENOENT') {
      return false;
    }
    throw err;
  }
}

// --- Moments ---

export async function saveMoment(id: string, data: Record<string, unknown>): Promise<void> {
  validateId(id);
  const filePath = path.join(MOMENTS_DIR, `${id}.json`);
  await atomicWriteFile(filePath, JSON.stringify(data, null, 2));
}

export async function getMoment(id: string): Promise<Record<string, unknown> | null> {
  validateId(id);
  const filePath = path.join(MOMENTS_DIR, `${id}.json`);
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw) as Record<string, unknown>;
  } catch (err: unknown) {
    if (isNodeError(err) && err.code === 'ENOENT') {
      return null;
    }
    throw err;
  }
}

export async function listMoments(options?: {
  compositionId?: string;
  limit?: number;
  offset?: number;
}): Promise<{ items: MomentItem[]; total: number }> {
  const limit = options?.limit ?? 20;
  const offset = options?.offset ?? 0;
  const compositionId = options?.compositionId;

  let files: string[];
  try {
    files = await fs.readdir(MOMENTS_DIR);
  } catch {
    return { items: [], total: 0 };
  }

  const jsonFiles = files.filter((f) => f.endsWith('.json'));

  const items: MomentItem[] = [];
  for (const file of jsonFiles) {
    try {
      const raw = await fs.readFile(path.join(MOMENTS_DIR, file), 'utf-8');
      const data = JSON.parse(raw) as Record<string, unknown>;

      if (compositionId && data.compositionId !== compositionId) {
        continue;
      }

      items.push({
        id: file.replace('.json', ''),
        compositionId: data.compositionId as string | undefined,
        beat: data.beat as number | undefined,
        duration: (data.duration as number) ?? 0,
        createdAt: (data.createdAt as string) ?? '',
      });
    } catch {
      // Skip files that can't be parsed
    }
  }

  // Sort by createdAt descending (newest first)
  items.sort((a, b) => {
    if (!a.createdAt) return 1;
    if (!b.createdAt) return -1;
    return b.createdAt.localeCompare(a.createdAt);
  });

  const total = items.length;
  const paginated = items.slice(offset, offset + limit);

  return { items: paginated, total };
}

// --- Helpers ---

async function atomicWriteFile(filePath: string, data: string): Promise<void> {
  const dir = path.dirname(filePath);
  const tmpPath = path.join(dir, `.tmp-${crypto.randomUUID()}`);
  await fs.writeFile(tmpPath, data, 'utf-8');
  await fs.rename(tmpPath, filePath);
}

const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

function validateId(id: string): void {
  if (!SAFE_ID_PATTERN.test(id)) {
    throw new Error(`Invalid ID: contains disallowed characters`);
  }
}

function isNodeError(err: unknown): err is NodeJS.ErrnoException {
  return err instanceof Error && 'code' in err;
}
