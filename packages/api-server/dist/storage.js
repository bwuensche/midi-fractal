import fs from 'node:fs/promises';
import path from 'node:path';
const DATA_DIR = path.resolve('./data');
const COMPOSITIONS_DIR = path.join(DATA_DIR, 'compositions');
const MOMENTS_DIR = path.join(DATA_DIR, 'moments');
export async function initStorage() {
    await fs.mkdir(COMPOSITIONS_DIR, { recursive: true });
    await fs.mkdir(MOMENTS_DIR, { recursive: true });
}
// --- Compositions ---
export async function saveComposition(id, data) {
    validateId(id);
    const filePath = path.join(COMPOSITIONS_DIR, `${id}.json`);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}
export async function getComposition(id) {
    validateId(id);
    const filePath = path.join(COMPOSITIONS_DIR, `${id}.json`);
    try {
        const raw = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(raw);
    }
    catch (err) {
        if (isNodeError(err) && err.code === 'ENOENT') {
            return null;
        }
        throw err;
    }
}
export async function listCompositions(options) {
    const limit = options?.limit ?? 20;
    const offset = options?.offset ?? 0;
    const search = options?.search?.toLowerCase();
    let files;
    try {
        files = await fs.readdir(COMPOSITIONS_DIR);
    }
    catch {
        return { items: [], total: 0 };
    }
    const jsonFiles = files.filter((f) => f.endsWith('.json'));
    const items = [];
    for (const file of jsonFiles) {
        try {
            const raw = await fs.readFile(path.join(COMPOSITIONS_DIR, file), 'utf-8');
            const data = JSON.parse(raw);
            const composition = (data.composition ?? data);
            const tracks = Array.isArray(composition.tracks) ? composition.tracks : [];
            const item = {
                id: file.replace('.json', ''),
                title: data.title ?? composition.title ?? 'Untitled',
                author: data.author,
                genre: composition.blueprint?.genre,
                tempo: composition.tempo,
                trackCount: tracks.length,
                publishedAt: data.publishedAt ?? '',
                thumbnail: data.thumbnail,
                provenance: data.provenance,
            };
            if (search) {
                const searchTarget = `${item.title} ${item.author ?? ''} ${item.genre ?? ''}`.toLowerCase();
                if (!searchTarget.includes(search)) {
                    continue;
                }
            }
            items.push(item);
        }
        catch {
            // Skip files that can't be parsed
        }
    }
    // Sort by publishedAt descending (newest first)
    items.sort((a, b) => {
        if (!a.publishedAt)
            return 1;
        if (!b.publishedAt)
            return -1;
        return b.publishedAt.localeCompare(a.publishedAt);
    });
    const total = items.length;
    const paginated = items.slice(offset, offset + limit);
    return { items: paginated, total };
}
export async function deleteComposition(id) {
    validateId(id);
    const filePath = path.join(COMPOSITIONS_DIR, `${id}.json`);
    try {
        await fs.unlink(filePath);
        return true;
    }
    catch (err) {
        if (isNodeError(err) && err.code === 'ENOENT') {
            return false;
        }
        throw err;
    }
}
// --- Moments ---
export async function saveMoment(id, data) {
    validateId(id);
    const filePath = path.join(MOMENTS_DIR, `${id}.json`);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}
export async function getMoment(id) {
    validateId(id);
    const filePath = path.join(MOMENTS_DIR, `${id}.json`);
    try {
        const raw = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(raw);
    }
    catch (err) {
        if (isNodeError(err) && err.code === 'ENOENT') {
            return null;
        }
        throw err;
    }
}
export async function listMoments(options) {
    const limit = options?.limit ?? 20;
    const offset = options?.offset ?? 0;
    const compositionId = options?.compositionId;
    let files;
    try {
        files = await fs.readdir(MOMENTS_DIR);
    }
    catch {
        return { items: [], total: 0 };
    }
    const jsonFiles = files.filter((f) => f.endsWith('.json'));
    const items = [];
    for (const file of jsonFiles) {
        try {
            const raw = await fs.readFile(path.join(MOMENTS_DIR, file), 'utf-8');
            const data = JSON.parse(raw);
            if (compositionId && data.compositionId !== compositionId) {
                continue;
            }
            items.push({
                id: file.replace('.json', ''),
                compositionId: data.compositionId,
                beat: data.beat,
                duration: data.duration ?? 0,
                createdAt: data.createdAt ?? '',
            });
        }
        catch {
            // Skip files that can't be parsed
        }
    }
    // Sort by createdAt descending (newest first)
    items.sort((a, b) => {
        if (!a.createdAt)
            return 1;
        if (!b.createdAt)
            return -1;
        return b.createdAt.localeCompare(a.createdAt);
    });
    const total = items.length;
    const paginated = items.slice(offset, offset + limit);
    return { items: paginated, total };
}
// --- Helpers ---
const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
function validateId(id) {
    if (!SAFE_ID_PATTERN.test(id)) {
        throw new Error(`Invalid ID: contains disallowed characters`);
    }
}
function isNodeError(err) {
    return err instanceof Error && 'code' in err;
}
//# sourceMappingURL=storage.js.map