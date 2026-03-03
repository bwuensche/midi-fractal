import type { GalleryItem, MomentItem } from './types.js';
export declare function initStorage(): Promise<void>;
export declare function saveComposition(id: string, data: Record<string, unknown>): Promise<void>;
export declare function getComposition(id: string): Promise<Record<string, unknown> | null>;
export declare function listCompositions(options?: {
    limit?: number;
    offset?: number;
    search?: string;
}): Promise<{
    items: GalleryItem[];
    total: number;
}>;
export declare function deleteComposition(id: string): Promise<boolean>;
export declare function saveMoment(id: string, data: Record<string, unknown>): Promise<void>;
export declare function getMoment(id: string): Promise<Record<string, unknown> | null>;
export declare function listMoments(options?: {
    compositionId?: string;
    limit?: number;
    offset?: number;
}): Promise<{
    items: MomentItem[];
    total: number;
}>;
//# sourceMappingURL=storage.d.ts.map