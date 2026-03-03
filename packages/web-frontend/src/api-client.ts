const API_BASE = (import.meta as any).env?.VITE_API_BASE ?? 'http://localhost:3001/api';
const FETCH_TIMEOUT = 10000;

async function fetchWithTimeout(url: string, options?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

export interface GalleryItem {
  id: string;
  title: string;
  author?: string;
  genre?: string;
  tempo?: number;
  trackCount: number;
  publishedAt: string;
  thumbnail?: string;  // base64 data URL for fractal thumbnail
  provenance?: {
    originalId: string;
    originalTitle: string;
    originalAuthor?: string;
    forkDate: string;
    generation: number;
  };
}

export interface GalleryResponse {
  items: GalleryItem[];
  total: number;
}

export async function fetchGallery(options?: {
  limit?: number;
  offset?: number;
  search?: string;
}): Promise<GalleryResponse> {
  const params = new URLSearchParams();
  if (options?.limit) params.set('limit', String(options.limit));
  if (options?.offset) params.set('offset', String(options.offset));
  if (options?.search) params.set('search', options.search);
  const res = await fetchWithTimeout(`${API_BASE}/compositions?${params}`);
  if (!res.ok) throw new Error(`Gallery fetch failed: ${res.status}`);
  return res.json();
}

export async function fetchComposition(id: string): Promise<any> {
  const res = await fetchWithTimeout(`${API_BASE}/compositions/${id}`);
  if (!res.ok) throw new Error(`Composition fetch failed: ${res.status}`);
  return res.json();
}

export async function publishComposition(composition: any, title?: string, author?: string, thumbnail?: string): Promise<{ id: string; publishedAt: string }> {
  const res = await fetchWithTimeout(`${API_BASE}/compositions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ composition, title, author, thumbnail }),
  });
  if (!res.ok) throw new Error(`Publish failed: ${res.status}`);
  return res.json();
}

export async function forkComposition(id: string): Promise<any> {
  const res = await fetchWithTimeout(`${API_BASE}/compositions/${id}/fork`, { method: 'POST' });
  if (!res.ok) throw new Error(`Fork failed: ${res.status}`);
  return res.json();
}

export async function saveMoment(data: {
  compositionId?: string;
  beat?: number;
  videoData: string;
  thumbnailData?: string;
  duration: number;
}): Promise<{ id: string }> {
  const res = await fetchWithTimeout(`${API_BASE}/moments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Moment save failed: ${res.status}`);
  return res.json();
}
