#!/usr/bin/env node
/**
 * Seed script: imports compositions from /app/compositions into the
 * API server's data/compositions directory in gallery-compatible format.
 *
 * Usage: node docker/seed-compositions.mjs [source-dir] [target-dir]
 *   source-dir defaults to /app/compositions
 *   target-dir defaults to /app/data/compositions
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const SOURCE_DIR = process.argv[2] || '/app/compositions';
const TARGET_DIR = process.argv[3] || '/app/data/compositions';

async function seed() {
  await fs.mkdir(TARGET_DIR, { recursive: true });

  let files;
  try {
    files = (await fs.readdir(SOURCE_DIR)).filter(f => f.endsWith('.json'));
  } catch {
    console.log(`[seed] No compositions directory found at ${SOURCE_DIR}, skipping`);
    return;
  }

  if (files.length === 0) {
    console.log('[seed] No composition files found, skipping');
    return;
  }

  // Check how many already exist
  let existing;
  try {
    existing = (await fs.readdir(TARGET_DIR)).filter(f => f.endsWith('.json'));
  } catch {
    existing = [];
  }

  if (existing.length > 0) {
    console.log(`[seed] Gallery already has ${existing.length} compositions, skipping seed`);
    return;
  }

  console.log(`[seed] Importing ${files.length} compositions into gallery...`);

  for (const file of files) {
    try {
      const raw = await fs.readFile(path.join(SOURCE_DIR, file), 'utf-8');
      const composition = JSON.parse(raw);

      // Generate a stable ID from the filename (so re-running doesn't duplicate)
      const baseName = file.replace('.json', '');
      const id = crypto.createHash('md5').update(baseName).digest('hex').slice(0, 8)
        + '-' + baseName.replace(/[^a-zA-Z0-9_-]/g, '-').toLowerCase().slice(0, 30);

      // Extract metadata
      const title = composition.metadata?.title || baseName.replace(/-/g, ' ');
      const author = composition.metadata?.author || composition.blueprint?.agent || undefined;
      const genre = composition.blueprint?.genre || undefined;
      const tempo = composition.metadata?.tempo || undefined;

      // Wrap in gallery format
      const galleryItem = {
        id,
        composition,
        title,
        author,
        genre,
        tempo,
        publishedAt: new Date().toISOString(),
      };

      await fs.writeFile(
        path.join(TARGET_DIR, `${id}.json`),
        JSON.stringify(galleryItem, null, 2),
        'utf-8'
      );

      console.log(`[seed]   + ${title}`);
    } catch (err) {
      console.error(`[seed] Failed to import ${file}:`, err.message);
    }
  }

  console.log('[seed] Done!');
}

seed().catch(err => {
  console.error('[seed] Fatal error:', err);
  process.exit(1);
});
