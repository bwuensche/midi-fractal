export interface GalleryItem {
  id: string;
  title: string;
  author?: string;
  genre?: string;
  tempo?: number;
  trackCount: number;
  publishedAt: string;
  thumbnail?: string;  // base64 data URL for fractal thumbnail
  provenance?: CompositionProvenance;
}

export interface CompositionProvenance {
  originalId: string;
  originalTitle: string;
  originalAuthor?: string;
  forkDate: string;
  generation: number;
}

export interface MomentItem {
  id: string;
  compositionId?: string;
  beat?: number;
  duration: number;
  createdAt: string;
}

export interface PublishRequest {
  composition: Record<string, unknown>;
  title?: string;
  author?: string;
  thumbnail?: string;  // base64 data URL for fractal thumbnail
}

export interface MomentSaveRequest {
  compositionId?: string;
  beat?: number;
  videoData: string; // base64
  thumbnailData?: string; // base64
  duration: number;
}
