import type { Composition } from './types.js';
/**
 * Generate a randomized variation of a Composition.
 * The original composition is never mutated.
 *
 * @param composition - The source composition to remix.
 * @param seed - Optional seed for reproducible results.
 * @returns A new Composition with randomized variations applied.
 */
export declare function generateRemix(composition: Composition, seed?: number): Composition;
/**
 * Generate a human-readable summary of differences between an original
 * composition and its remix.
 *
 * @param original - The source composition.
 * @param remixed - The remixed composition.
 * @returns An array of strings describing the changes.
 */
export declare function generateRemixSummary(original: Composition, remixed: Composition): string[];
//# sourceMappingURL=remix.d.ts.map