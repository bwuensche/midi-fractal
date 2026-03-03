import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock node:fs/promises before importing storage
const mockMkdir = vi.fn();
const mockWriteFile = vi.fn();
const mockReadFile = vi.fn();
const mockReaddir = vi.fn();
const mockUnlink = vi.fn();
const mockRename = vi.fn();

vi.mock('node:fs/promises', () => ({
  default: {
    mkdir: mockMkdir,
    writeFile: mockWriteFile,
    readFile: mockReadFile,
    readdir: mockReaddir,
    unlink: mockUnlink,
    rename: mockRename,
  },
}));

const {
  initStorage,
  saveComposition,
  getComposition,
  listCompositions,
  deleteComposition,
  saveMoment,
  getMoment,
  listMoments,
} = await import('./storage.js');

beforeEach(() => {
  vi.clearAllMocks();
});

// Helper to create a Node-style ENOENT error
function enoentError(): NodeJS.ErrnoException {
  const err = new Error('ENOENT: no such file or directory') as NodeJS.ErrnoException;
  err.code = 'ENOENT';
  return err;
}

// Helper to build a composition data object for saving/listing
function makeCompositionData(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'test-id',
    title: 'Test Song',
    author: 'Test Author',
    publishedAt: '2026-01-15T10:00:00.000Z',
    composition: {
      title: 'Test Song',
      tempo: 120,
      tracks: [{ id: 't1', name: 'Piano', instrument: 'piano', notes: [] }],
      blueprint: { genre: 'jazz' },
    },
    ...overrides,
  };
}

// Helper to build a moment data object
function makeMomentData(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'moment-1',
    compositionId: 'comp-1',
    beat: 16,
    duration: 5.0,
    videoData: 'base64data',
    createdAt: '2026-02-01T12:00:00.000Z',
    ...overrides,
  };
}

// ── initStorage ─────────────────────────────────────────────

describe('initStorage', () => {
  it('creates composition and moment directories', async () => {
    mockMkdir.mockResolvedValue(undefined);

    await initStorage();

    expect(mockMkdir).toHaveBeenCalledTimes(2);
    // Both calls should use { recursive: true }
    expect(mockMkdir.mock.calls[0][1]).toEqual({ recursive: true });
    expect(mockMkdir.mock.calls[1][1]).toEqual({ recursive: true });
    // Paths should end with 'compositions' and 'moments'
    expect(mockMkdir.mock.calls[0][0]).toContain('compositions');
    expect(mockMkdir.mock.calls[1][0]).toContain('moments');
  });

  it('does not throw if directories already exist', async () => {
    // recursive: true means mkdir won't throw if dir exists
    mockMkdir.mockResolvedValue(undefined);

    await expect(initStorage()).resolves.toBeUndefined();
  });
});

// ── saveComposition / getComposition ────────────────────────

describe('saveComposition', () => {
  it('saves composition data as JSON file via atomic write', async () => {
    mockWriteFile.mockResolvedValue(undefined);
    mockRename.mockResolvedValue(undefined);

    const data = makeCompositionData();
    await saveComposition('abc-123', data);

    // Atomic write: first writes to UUID-based .tmp- file, then renames
    expect(mockWriteFile).toHaveBeenCalledTimes(1);
    const [tmpPath, content, encoding] = mockWriteFile.mock.calls[0];
    expect(tmpPath).toContain('.tmp-');
    expect(tmpPath).toContain('compositions');
    expect(encoding).toBe('utf-8');
    expect(JSON.parse(content)).toEqual(data);

    expect(mockRename).toHaveBeenCalledTimes(1);
    const [from, to] = mockRename.mock.calls[0];
    expect(from).toContain('.tmp-');
    expect(to).toContain('abc-123.json');
    expect(to).not.toContain('.tmp');
  });

  it('handles special characters in data', async () => {
    mockWriteFile.mockResolvedValue(undefined);
    mockRename.mockResolvedValue(undefined);

    const data = makeCompositionData({
      title: 'Song with "quotes" & <angles> and unicode: \u00e9\u00e8\u00ea',
      author: "O'Brien",
    });
    await saveComposition('special-chars', data);

    const written = JSON.parse(mockWriteFile.mock.calls[0][1]);
    expect(written.title).toBe('Song with "quotes" & <angles> and unicode: \u00e9\u00e8\u00ea');
    expect(written.author).toBe("O'Brien");
  });
});

describe('getComposition', () => {
  it('reads back saved composition data correctly', async () => {
    const data = makeCompositionData();
    mockReadFile.mockResolvedValue(JSON.stringify(data));

    const result = await getComposition('abc-123');

    expect(mockReadFile).toHaveBeenCalledTimes(1);
    expect(mockReadFile.mock.calls[0][0]).toContain('abc-123.json');
    expect(result).toEqual(data);
  });

  it('returns null for non-existent composition ID', async () => {
    mockReadFile.mockRejectedValue(enoentError());

    const result = await getComposition('nonexistent');

    expect(result).toBeNull();
  });

  it('re-throws non-ENOENT errors', async () => {
    mockReadFile.mockRejectedValue(new Error('EACCES: permission denied'));

    await expect(getComposition('bad')).rejects.toThrow('EACCES');
  });
});

// ── listCompositions ────────────────────────────────────────

describe('listCompositions', () => {
  it('returns empty array when no compositions exist', async () => {
    mockReaddir.mockResolvedValue([]);

    const result = await listCompositions();

    expect(result).toEqual({ items: [], total: 0 });
  });

  it('returns empty array when directory does not exist', async () => {
    mockReaddir.mockRejectedValue(enoentError());

    const result = await listCompositions();

    expect(result).toEqual({ items: [], total: 0 });
  });

  it('returns all compositions sorted by newest first', async () => {
    mockReaddir.mockResolvedValue(['old.json', 'new.json', 'mid.json']);

    const oldData = makeCompositionData({ title: 'Old', publishedAt: '2026-01-01T00:00:00Z' });
    const newData = makeCompositionData({ title: 'New', publishedAt: '2026-03-01T00:00:00Z' });
    const midData = makeCompositionData({ title: 'Mid', publishedAt: '2026-02-01T00:00:00Z' });

    mockReadFile
      .mockResolvedValueOnce(JSON.stringify(oldData))
      .mockResolvedValueOnce(JSON.stringify(newData))
      .mockResolvedValueOnce(JSON.stringify(midData));

    const result = await listCompositions();

    expect(result.total).toBe(3);
    expect(result.items).toHaveLength(3);
    expect(result.items[0].title).toBe('New');
    expect(result.items[1].title).toBe('Mid');
    expect(result.items[2].title).toBe('Old');
  });

  it('supports limit/offset pagination', async () => {
    mockReaddir.mockResolvedValue(['a.json', 'b.json', 'c.json', 'd.json']);

    const items = [
      makeCompositionData({ title: 'A', publishedAt: '2026-01-04T00:00:00Z' }),
      makeCompositionData({ title: 'B', publishedAt: '2026-01-03T00:00:00Z' }),
      makeCompositionData({ title: 'C', publishedAt: '2026-01-02T00:00:00Z' }),
      makeCompositionData({ title: 'D', publishedAt: '2026-01-01T00:00:00Z' }),
    ];

    for (const item of items) {
      mockReadFile.mockResolvedValueOnce(JSON.stringify(item));
    }

    const result = await listCompositions({ limit: 2, offset: 1 });

    expect(result.total).toBe(4);
    expect(result.items).toHaveLength(2);
    expect(result.items[0].title).toBe('B');
    expect(result.items[1].title).toBe('C');
  });

  it('supports search filtering by title', async () => {
    mockReaddir.mockResolvedValue(['jazz.json', 'rock.json']);

    const jazzData = makeCompositionData({ title: 'Jazz Ballad', publishedAt: '2026-01-02T00:00:00Z' });
    const rockData = makeCompositionData({
      title: 'Rock Anthem',
      publishedAt: '2026-01-01T00:00:00Z',
      composition: {
        title: 'Rock Anthem',
        tempo: 140,
        tracks: [],
        blueprint: { genre: 'rock' },
      },
    });

    mockReadFile
      .mockResolvedValueOnce(JSON.stringify(jazzData))
      .mockResolvedValueOnce(JSON.stringify(rockData));

    const result = await listCompositions({ search: 'ballad' });

    expect(result.total).toBe(1);
    expect(result.items).toHaveLength(1);
    expect(result.items[0].title).toBe('Jazz Ballad');
  });

  it('search is case-insensitive', async () => {
    mockReaddir.mockResolvedValue(['song.json']);
    const data = makeCompositionData({ title: 'JAZZ BALLAD', publishedAt: '2026-01-01T00:00:00Z' });
    mockReadFile.mockResolvedValueOnce(JSON.stringify(data));

    const result = await listCompositions({ search: 'jazz ballad' });

    expect(result.total).toBe(1);
    expect(result.items[0].title).toBe('JAZZ BALLAD');
  });

  it('search matches on author field', async () => {
    mockReaddir.mockResolvedValue(['song.json']);
    const data = makeCompositionData({
      title: 'Some Song',
      author: 'Claude',
      publishedAt: '2026-01-01T00:00:00Z',
    });
    mockReadFile.mockResolvedValueOnce(JSON.stringify(data));

    const result = await listCompositions({ search: 'claude' });

    expect(result.total).toBe(1);
    expect(result.items[0].author).toBe('Claude');
  });

  it('search matches on genre field from blueprint', async () => {
    mockReaddir.mockResolvedValue(['song.json']);
    const data = makeCompositionData({
      title: 'Some Song',
      publishedAt: '2026-01-01T00:00:00Z',
      composition: {
        tracks: [],
        blueprint: { genre: 'ambient' },
      },
    });
    mockReadFile.mockResolvedValueOnce(JSON.stringify(data));

    const result = await listCompositions({ search: 'ambient' });

    expect(result.total).toBe(1);
  });

  it('skips non-JSON files', async () => {
    mockReaddir.mockResolvedValue(['readme.txt', 'song.json', '.DS_Store']);
    const data = makeCompositionData({ title: 'Song', publishedAt: '2026-01-01T00:00:00Z' });
    mockReadFile.mockResolvedValueOnce(JSON.stringify(data));

    const result = await listCompositions();

    expect(result.total).toBe(1);
    expect(mockReadFile).toHaveBeenCalledTimes(1);
  });

  it('skips files that cannot be parsed', async () => {
    mockReaddir.mockResolvedValue(['good.json', 'bad.json']);
    const goodData = makeCompositionData({ title: 'Good', publishedAt: '2026-01-01T00:00:00Z' });
    mockReadFile
      .mockResolvedValueOnce(JSON.stringify(goodData))
      .mockResolvedValueOnce('not valid json {{{{');

    const result = await listCompositions();

    expect(result.total).toBe(1);
    expect(result.items[0].title).toBe('Good');
  });

  it('extracts GalleryItem fields correctly', async () => {
    mockReaddir.mockResolvedValue(['test.json']);
    const data = makeCompositionData({
      publishedAt: '2026-01-15T10:00:00.000Z',
      provenance: {
        originalId: 'orig-1',
        originalTitle: 'Original',
        forkDate: '2026-01-10T00:00:00Z',
        generation: 1,
      },
    });
    mockReadFile.mockResolvedValueOnce(JSON.stringify(data));

    const result = await listCompositions();

    expect(result.items).toHaveLength(1);
    const item = result.items[0];
    expect(item.id).toBe('test'); // filename without .json
    expect(item.title).toBe('Test Song');
    expect(item.author).toBe('Test Author');
    expect(item.genre).toBe('jazz');
    expect(item.tempo).toBe(120);
    expect(item.trackCount).toBe(1);
    expect(item.publishedAt).toBe('2026-01-15T10:00:00.000Z');
    expect(item.provenance).toBeDefined();
    expect(item.provenance?.generation).toBe(1);
  });

  it('defaults to limit 20 and offset 0', async () => {
    // Create 25 items
    const files = Array.from({ length: 25 }, (_, i) => `song-${i}.json`);
    mockReaddir.mockResolvedValue(files);

    for (let i = 0; i < 25; i++) {
      const data = makeCompositionData({
        title: `Song ${i}`,
        publishedAt: `2026-01-${String(i + 1).padStart(2, '0')}T00:00:00Z`,
      });
      mockReadFile.mockResolvedValueOnce(JSON.stringify(data));
    }

    const result = await listCompositions();

    expect(result.total).toBe(25);
    expect(result.items).toHaveLength(20); // default limit
  });
});

// ── deleteComposition ───────────────────────────────────────

describe('deleteComposition', () => {
  it('deletes an existing composition file', async () => {
    mockUnlink.mockResolvedValue(undefined);

    const result = await deleteComposition('abc-123');

    expect(result).toBe(true);
    expect(mockUnlink).toHaveBeenCalledTimes(1);
    expect(mockUnlink.mock.calls[0][0]).toContain('abc-123.json');
    expect(mockUnlink.mock.calls[0][0]).toContain('compositions');
  });

  it('returns false for non-existent composition', async () => {
    mockUnlink.mockRejectedValue(enoentError());

    const result = await deleteComposition('nonexistent');

    expect(result).toBe(false);
  });

  it('re-throws non-ENOENT errors on delete', async () => {
    mockUnlink.mockRejectedValue(new Error('EACCES: permission denied'));

    await expect(deleteComposition('protected')).rejects.toThrow('EACCES');
  });
});

// ── saveMoment / getMoment ──────────────────────────────────

describe('saveMoment', () => {
  it('saves moment data as JSON file via atomic write', async () => {
    mockWriteFile.mockResolvedValue(undefined);
    mockRename.mockResolvedValue(undefined);

    const data = makeMomentData();
    await saveMoment('moment-1', data);

    // Atomic write: first writes to UUID-based .tmp- file, then renames
    expect(mockWriteFile).toHaveBeenCalledTimes(1);
    const [tmpPath, content, encoding] = mockWriteFile.mock.calls[0];
    expect(tmpPath).toContain('.tmp-');
    expect(tmpPath).toContain('moments');
    expect(encoding).toBe('utf-8');
    expect(JSON.parse(content)).toEqual(data);

    expect(mockRename).toHaveBeenCalledTimes(1);
    const [from, to] = mockRename.mock.calls[0];
    expect(from).toContain('.tmp-');
    expect(to).toContain('moment-1.json');
    expect(to).not.toContain('.tmp-');
  });
});

describe('getMoment', () => {
  it('reads back saved moment data correctly', async () => {
    const data = makeMomentData();
    mockReadFile.mockResolvedValue(JSON.stringify(data));

    const result = await getMoment('moment-1');

    expect(mockReadFile).toHaveBeenCalledTimes(1);
    expect(mockReadFile.mock.calls[0][0]).toContain('moment-1.json');
    expect(result).toEqual(data);
  });

  it('returns null for non-existent moment', async () => {
    mockReadFile.mockRejectedValue(enoentError());

    const result = await getMoment('nonexistent');

    expect(result).toBeNull();
  });

  it('re-throws non-ENOENT errors', async () => {
    mockReadFile.mockRejectedValue(new Error('EIO: i/o error'));

    await expect(getMoment('broken')).rejects.toThrow('EIO');
  });
});

// ── listMoments ─────────────────────────────────────────────

describe('listMoments', () => {
  it('returns empty array when no moments exist', async () => {
    mockReaddir.mockResolvedValue([]);

    const result = await listMoments();

    expect(result).toEqual({ items: [], total: 0 });
  });

  it('returns empty array when directory does not exist', async () => {
    mockReaddir.mockRejectedValue(enoentError());

    const result = await listMoments();

    expect(result).toEqual({ items: [], total: 0 });
  });

  it('lists moments sorted by newest first', async () => {
    mockReaddir.mockResolvedValue(['old.json', 'new.json']);

    const oldMoment = makeMomentData({ id: 'old', createdAt: '2026-01-01T00:00:00Z' });
    const newMoment = makeMomentData({ id: 'new', createdAt: '2026-03-01T00:00:00Z' });

    mockReadFile
      .mockResolvedValueOnce(JSON.stringify(oldMoment))
      .mockResolvedValueOnce(JSON.stringify(newMoment));

    const result = await listMoments();

    expect(result.total).toBe(2);
    expect(result.items[0].id).toBe('new');
    expect(result.items[1].id).toBe('old');
  });

  it('filters moments by compositionId', async () => {
    mockReaddir.mockResolvedValue(['m1.json', 'm2.json', 'm3.json']);

    const m1 = makeMomentData({ compositionId: 'comp-A', createdAt: '2026-01-03T00:00:00Z' });
    const m2 = makeMomentData({ compositionId: 'comp-B', createdAt: '2026-01-02T00:00:00Z' });
    const m3 = makeMomentData({ compositionId: 'comp-A', createdAt: '2026-01-01T00:00:00Z' });

    mockReadFile
      .mockResolvedValueOnce(JSON.stringify(m1))
      .mockResolvedValueOnce(JSON.stringify(m2))
      .mockResolvedValueOnce(JSON.stringify(m3));

    const result = await listMoments({ compositionId: 'comp-A' });

    expect(result.total).toBe(2);
    expect(result.items).toHaveLength(2);
    expect(result.items.every((m) => m.compositionId === 'comp-A')).toBe(true);
  });

  it('supports pagination with limit and offset', async () => {
    mockReaddir.mockResolvedValue(['a.json', 'b.json', 'c.json', 'd.json']);

    const moments = [
      makeMomentData({ id: 'a', createdAt: '2026-01-04T00:00:00Z' }),
      makeMomentData({ id: 'b', createdAt: '2026-01-03T00:00:00Z' }),
      makeMomentData({ id: 'c', createdAt: '2026-01-02T00:00:00Z' }),
      makeMomentData({ id: 'd', createdAt: '2026-01-01T00:00:00Z' }),
    ];

    for (const m of moments) {
      mockReadFile.mockResolvedValueOnce(JSON.stringify(m));
    }

    const result = await listMoments({ limit: 2, offset: 1 });

    expect(result.total).toBe(4);
    expect(result.items).toHaveLength(2);
    // After sorting newest first: a, b, c, d — offset 1 gives b, c
    expect(result.items[0].id).toBe('b');
    expect(result.items[1].id).toBe('c');
  });

  it('extracts MomentItem fields correctly', async () => {
    mockReaddir.mockResolvedValue(['m1.json']);
    const data = makeMomentData({
      compositionId: 'comp-X',
      beat: 32,
      duration: 10.5,
      createdAt: '2026-02-15T08:30:00Z',
    });
    mockReadFile.mockResolvedValueOnce(JSON.stringify(data));

    const result = await listMoments();

    expect(result.items).toHaveLength(1);
    const item = result.items[0];
    expect(item.id).toBe('m1'); // filename without .json
    expect(item.compositionId).toBe('comp-X');
    expect(item.beat).toBe(32);
    expect(item.duration).toBe(10.5);
    expect(item.createdAt).toBe('2026-02-15T08:30:00Z');
  });

  it('skips files that cannot be parsed', async () => {
    mockReaddir.mockResolvedValue(['good.json', 'bad.json']);
    const goodMoment = makeMomentData({ createdAt: '2026-01-01T00:00:00Z' });
    mockReadFile
      .mockResolvedValueOnce(JSON.stringify(goodMoment))
      .mockResolvedValueOnce('}{not json');

    const result = await listMoments();

    expect(result.total).toBe(1);
  });

  it('defaults to limit 20 and offset 0', async () => {
    const files = Array.from({ length: 25 }, (_, i) => `moment-${i}.json`);
    mockReaddir.mockResolvedValue(files);

    for (let i = 0; i < 25; i++) {
      const data = makeMomentData({
        createdAt: `2026-01-${String(i + 1).padStart(2, '0')}T00:00:00Z`,
      });
      mockReadFile.mockResolvedValueOnce(JSON.stringify(data));
    }

    const result = await listMoments();

    expect(result.total).toBe(25);
    expect(result.items).toHaveLength(20); // default limit
  });
});

// ══════════════════════════════════════════════════════════════
// Audit regression tests (2026-03-03)
// ══════════════════════════════════════════════════════════════

// ── M4: Path traversal prevention ────────────────────────────

describe('Path traversal prevention in storage IDs (regression)', () => {
  it('rejects composition ID containing ../  (directory traversal)', async () => {
    await expect(saveComposition('../../../etc/passwd', { data: 'evil' })).rejects.toThrow('Invalid ID');
  });

  it('rejects composition ID containing dots', async () => {
    await expect(getComposition('..secret')).rejects.toThrow('Invalid ID');
  });

  it('rejects composition ID containing slashes', async () => {
    await expect(deleteComposition('foo/bar')).rejects.toThrow('Invalid ID');
  });

  it('rejects composition ID containing spaces', async () => {
    await expect(getComposition('hello world')).rejects.toThrow('Invalid ID');
  });

  it('accepts valid composition IDs (alphanumeric, dash, underscore)', async () => {
    mockWriteFile.mockResolvedValue(undefined);
    mockReadFile.mockResolvedValue('{}');

    // These should NOT throw
    await expect(saveComposition('valid-id_123', { id: 'test' })).resolves.not.toThrow();
    await expect(getComposition('abc-DEF_789')).resolves.not.toThrow();
  });

  it('rejects moment ID containing directory traversal', async () => {
    await expect(saveMoment('../../etc/shadow', { data: 'evil' })).rejects.toThrow('Invalid ID');
  });

  it('rejects moment ID with path separators', async () => {
    await expect(getMoment('path/to/file')).rejects.toThrow('Invalid ID');
  });

  it('accepts valid moment IDs', async () => {
    mockReadFile.mockResolvedValue('{}');
    await expect(getMoment('valid-moment-id')).resolves.not.toThrow();
  });
});

// ══════════════════════════════════════════════════════════════
// Tier 2 regression: Atomic file writes (Fix 5)
// ══════════════════════════════════════════════════════════════

// Read storage source at module level for structural analysis
const { readFileSync } = await import('fs');
const { resolve } = await import('path');
const storageSrc = readFileSync(resolve(__dirname, 'storage.ts'), 'utf-8');

describe('Atomic file writes (structural)', () => {

  it('atomicWriteFile helper exists', () => {
    expect(storageSrc).toContain('async function atomicWriteFile(');
  });

  it('atomicWriteFile writes to UUID-based .tmp- file then renames', () => {
    const helperMatch = storageSrc.match(
      /async function atomicWriteFile[\s\S]*?\n\}/
    );
    expect(helperMatch).toBeTruthy();
    const body = helperMatch![0];
    expect(body).toContain('.tmp-');
    expect(body).toContain('crypto.randomUUID');
    expect(body).toContain('fs.writeFile');
    expect(body).toContain('fs.rename');
  });

  it('saveComposition uses atomicWriteFile (not bare fs.writeFile)', () => {
    const saveCompMatch = storageSrc.match(
      /export async function saveComposition[\s\S]*?\n\}/
    );
    expect(saveCompMatch).toBeTruthy();
    const body = saveCompMatch![0];
    expect(body).toContain('atomicWriteFile');
    expect(body).not.toContain('fs.writeFile');
  });

  it('saveMoment uses atomicWriteFile (not bare fs.writeFile)', () => {
    const saveMomentMatch = storageSrc.match(
      /export async function saveMoment[\s\S]*?\n\}/
    );
    expect(saveMomentMatch).toBeTruthy();
    const body = saveMomentMatch![0];
    expect(body).toContain('atomicWriteFile');
    expect(body).not.toContain('fs.writeFile');
  });
});
