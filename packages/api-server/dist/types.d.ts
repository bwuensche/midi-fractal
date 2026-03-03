export interface GalleryItem {
    id: string;
    title: string;
    author?: string;
    genre?: string;
    tempo?: number;
    trackCount: number;
    publishedAt: string;
    thumbnail?: string;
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
    thumbnail?: string;
}
export interface MomentSaveRequest {
    compositionId?: string;
    beat?: number;
    videoData: string;
    thumbnailData?: string;
    duration: number;
}
//# sourceMappingURL=types.d.ts.map