import pako from 'pako';
import type { Composition } from '../types';

const MAX_URL_LENGTH = 8000; // Safe limit for most browsers/servers

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  // Restore standard base64
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) base64 += '=';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/** Strip history and other non-essential fields to minimize size */
function stripComposition(comp: Composition): Partial<Composition> {
  return {
    metadata: comp.metadata,
    tracks: comp.tracks.map(t => ({
      ...t,
      notes: t.notes.map(n => ({
        pitch: n.pitch,
        startBeat: n.startBeat,
        duration: n.duration,
        velocity: n.velocity,
        trackId: n.trackId,
        ...(n.articulation && n.articulation !== 'normal' ? { articulation: n.articulation } : {}),
      })),
    })),
    ...(comp.sections?.length ? { sections: comp.sections } : {}),
    ...(comp.visualizationMode ? { visualizationMode: comp.visualizationMode } : {}),
    ...(comp.blueprint ? { blueprint: comp.blueprint } : {}),
    ...(comp.cameraPath ? { cameraPath: comp.cameraPath } : {}),
    ...(comp.automation?.length ? { automation: comp.automation } : {}),
    history: [],
  };
}

export function compressComposition(composition: Composition): string {
  const stripped = stripComposition(composition);
  const json = JSON.stringify(stripped);
  const compressed = pako.deflateRaw(json);
  return toBase64Url(compressed);
}

function stripDangerousKeys(obj: unknown): unknown {
  if (Array.isArray(obj)) {
    return obj.map(stripDangerousKeys);
  }
  if (obj !== null && typeof obj === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
      clean[key] = stripDangerousKeys(value);
    }
    return clean;
  }
  return obj;
}

export function decompressComposition(encoded: string): Composition | null {
  try {
    const bytes = fromBase64Url(encoded);
    const json = pako.inflateRaw(bytes, { to: 'string' });
    const parsed = JSON.parse(json);

    // Validate basic structure
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.metadata || typeof parsed.metadata !== 'object') return null;
    if (!Array.isArray(parsed.tracks)) return null;
    if (parsed.metadata.tempo !== undefined && typeof parsed.metadata.tempo !== 'number') return null;

    return stripDangerousKeys(parsed) as Composition;
  } catch {
    return null;
  }
}

export function generateShareUrl(composition: Composition): { url: string; fallbackJson: string | null } {
  const encoded = compressComposition(composition);
  const base = `${window.location.origin}${window.location.pathname}`;
  const hash = window.location.hash || '#/';
  const url = `${base}?c=${encoded}${hash}`;

  if (url.length > MAX_URL_LENGTH) {
    return {
      url: '',
      fallbackJson: JSON.stringify(stripComposition(composition), null, 2),
    };
  }

  return { url, fallbackJson: null };
}
