import type { CameraPath, CameraPathStyle, EnergyPoint, Section } from './types.js';
/**
 * Evaluate a camera path at a given beat position.
 * Returns { center, zoom } interpolated from keyframes.
 * Returns null if path has no keyframes or beat is before the first keyframe.
 */
export declare function evaluateCameraPath(path: CameraPath, beat: number): {
    center: [number, number];
    zoom: number;
} | null;
/**
 * Auto-generate a camera path from sections and energy curve.
 */
export declare function generateCameraPath(style: CameraPathStyle, sections: Section[], energyCurve: EnergyPoint[], totalBeats: number): CameraPath;
//# sourceMappingURL=camera.d.ts.map