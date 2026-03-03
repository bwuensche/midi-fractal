import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import {
  saveComposition,
  getComposition,
  listCompositions,
  deleteComposition,
  saveMoment,
  getMoment,
  listMoments,
} from './storage.js';
import type { PublishRequest, MomentSaveRequest, CompositionProvenance } from './types.js';

export const router = Router();

// --- Composition Endpoints ---

router.post('/api/compositions', async (req, res) => {
  try {
    const body = req.body as PublishRequest;

    if (!body.composition) {
      res.status(400).json({ error: 'Missing composition data' });
      return;
    }

    if (body.title && typeof body.title === 'string' && body.title.length > 200) {
      res.status(400).json({ error: 'Title must be 200 characters or fewer' });
      return;
    }

    const id = uuidv4();
    const publishedAt = new Date().toISOString();

    const data: Record<string, unknown> = {
      id,
      composition: body.composition,
      title: body.title ?? (body.composition as Record<string, unknown>).title ?? 'Untitled',
      author: body.author,
      thumbnail: body.thumbnail,
      publishedAt,
    };

    await saveComposition(id, data);
    res.status(201).json({ id, publishedAt });
  } catch (err) {
    console.error('Error saving composition:', err);
    res.status(500).json({ error: 'Failed to save composition' });
  }
});

router.get('/api/compositions', async (req, res) => {
  try {
    const limit = Math.max(1, Math.min(parseInt(req.query.limit as string) || 20, 100));
    const offset = Math.max(0, parseInt(req.query.offset as string) || 0);
    let search = req.query.search as string | undefined;
    if (search && search.length > 100) {
      search = search.slice(0, 100);
    }

    const result = await listCompositions({ limit, offset, search });
    res.json(result);
  } catch (err) {
    console.error('Error listing compositions:', err);
    res.status(500).json({ error: 'Failed to list compositions' });
  }
});

router.get('/api/compositions/:id', async (req, res) => {
  try {
    const data = await getComposition(req.params.id);
    if (!data) {
      res.status(404).json({ error: 'Composition not found' });
      return;
    }
    res.json(data);
  } catch (err) {
    console.error('Error getting composition:', err);
    res.status(500).json({ error: 'Failed to get composition' });
  }
});

router.delete('/api/compositions/:id', async (req, res) => {
  try {
    await deleteComposition(req.params.id);
    res.status(204).send();
  } catch (err) {
    console.error('Error deleting composition:', err);
    res.status(500).json({ error: 'Failed to delete composition' });
  }
});

// --- Fork Endpoint ---

router.post('/api/compositions/:id/fork', async (req, res) => {
  try {
    const original = await getComposition(req.params.id);
    if (!original) {
      res.status(404).json({ error: 'Original composition not found' });
      return;
    }

    const newId = uuidv4();
    const originalTitle = (original.title as string) ?? 'Untitled';
    const originalAuthor = original.author as string | undefined;
    const existingProvenance = original.provenance as CompositionProvenance | undefined;
    const generation = existingProvenance ? existingProvenance.generation + 1 : 1;

    const provenance: CompositionProvenance = {
      originalId: req.params.id,
      originalTitle,
      originalAuthor,
      forkDate: new Date().toISOString(),
      generation,
    };

    // Deep clone the original data
    const forked: Record<string, unknown> = JSON.parse(JSON.stringify(original));
    forked.id = newId;
    forked.title = `Fork of ${originalTitle}`;
    forked.provenance = provenance;
    forked.publishedAt = new Date().toISOString();

    await saveComposition(newId, forked);
    res.status(201).json(forked);
  } catch (err) {
    console.error('Error forking composition:', err);
    res.status(500).json({ error: 'Failed to fork composition' });
  }
});

// --- Moment Endpoints ---

router.post('/api/moments', async (req, res) => {
  try {
    const body = req.body as MomentSaveRequest;

    if (!body.videoData) {
      res.status(400).json({ error: 'Missing videoData' });
      return;
    }

    // 5MB limit on videoData string length (~5 million chars)
    if (typeof body.videoData === 'string' && body.videoData.length > 5 * 1024 * 1024) {
      res.status(413).json({ error: 'videoData exceeds 5MB limit' });
      return;
    }

    const id = uuidv4();
    const createdAt = new Date().toISOString();

    const data: Record<string, unknown> = {
      id,
      compositionId: body.compositionId,
      beat: body.beat,
      videoData: body.videoData,
      thumbnailData: body.thumbnailData,
      duration: body.duration,
      createdAt,
    };

    await saveMoment(id, data);
    res.status(201).json({ id });
  } catch (err) {
    console.error('Error saving moment:', err);
    res.status(500).json({ error: 'Failed to save moment' });
  }
});

router.get('/api/moments', async (req, res) => {
  try {
    const limit = Math.max(1, Math.min(parseInt(req.query.limit as string) || 20, 100));
    const offset = Math.max(0, parseInt(req.query.offset as string) || 0);
    const compositionId = req.query.compositionId as string | undefined;

    const result = await listMoments({ compositionId, limit, offset });
    res.json(result);
  } catch (err) {
    console.error('Error listing moments:', err);
    res.status(500).json({ error: 'Failed to list moments' });
  }
});

router.get('/api/moments/:id', async (req, res) => {
  try {
    const data = await getMoment(req.params.id);
    if (!data) {
      res.status(404).json({ error: 'Moment not found' });
      return;
    }
    res.json(data);
  } catch (err) {
    console.error('Error getting moment:', err);
    res.status(500).json({ error: 'Failed to get moment' });
  }
});
