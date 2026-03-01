import { getEnergyAtBeat } from './music-theory.js';
// ── Camera Path Evaluation ──────────────────────────────────
function interpolateValue(a, b, t, curve) {
    switch (curve) {
        case 'step':
            return a;
        case 'linear':
            return a + (b - a) * t;
        case 'exponential': {
            const safeA = Math.max(0.001, a);
            const safeB = Math.max(0.001, b);
            return safeA * Math.pow(safeB / safeA, t);
        }
        case 'smooth': {
            const s = t * t * (3 - 2 * t);
            return a + (b - a) * s;
        }
        default:
            return a + (b - a) * t;
    }
}
/**
 * Evaluate a camera path at a given beat position.
 * Returns { center, zoom } interpolated from keyframes.
 * Returns null if path has no keyframes or beat is before the first keyframe.
 */
export function evaluateCameraPath(path, beat) {
    const { keyframes } = path;
    if (keyframes.length === 0)
        return null;
    // Handle loop modes
    let effectiveBeat = beat;
    if (keyframes.length >= 2 && path.loopMode && path.loopMode !== 'none') {
        const firstBeat = keyframes[0].beat;
        const lastBeat = keyframes[keyframes.length - 1].beat;
        const duration = lastBeat - firstBeat;
        if (duration > 0 && beat > lastBeat) {
            const elapsed = beat - firstBeat;
            if (path.loopMode === 'loop') {
                effectiveBeat = firstBeat + (elapsed % duration);
            }
            else if (path.loopMode === 'pingpong') {
                const cycles = elapsed / duration;
                const isReverse = Math.floor(cycles) % 2 === 1;
                const phase = elapsed % duration;
                effectiveBeat = isReverse ? lastBeat - phase : firstBeat + phase;
            }
        }
    }
    // Before the first keyframe
    if (effectiveBeat <= keyframes[0].beat) {
        return {
            center: [...keyframes[0].center],
            zoom: keyframes[0].zoom,
        };
    }
    // After or at the last keyframe
    if (effectiveBeat >= keyframes[keyframes.length - 1].beat) {
        const last = keyframes[keyframes.length - 1];
        return {
            center: [...last.center],
            zoom: last.zoom,
        };
    }
    // Binary search for the interval containing 'beat'
    let lo = 0;
    let hi = keyframes.length - 1;
    while (lo < hi - 1) {
        const mid = (lo + hi) >> 1;
        if (keyframes[mid].beat <= effectiveBeat) {
            lo = mid;
        }
        else {
            hi = mid;
        }
    }
    const k0 = keyframes[lo];
    const k1 = keyframes[hi];
    const span = k1.beat - k0.beat;
    if (span <= 0) {
        return { center: [...k0.center], zoom: k0.zoom };
    }
    const t = (effectiveBeat - k0.beat) / span;
    return {
        center: [
            interpolateValue(k0.center[0], k1.center[0], t, k1.curve),
            interpolateValue(k0.center[1], k1.center[1], t, k1.curve),
        ],
        zoom: interpolateValue(k0.zoom, k1.zoom, t, k1.curve),
    };
}
// ── Camera Path Auto-Generation ─────────────────────────────
// Known interesting Mandelbrot coordinates for deep dives
const MANDELBROT_LANDMARKS = [
    [-0.7436447860, 0.1318252536], // Seahorse Valley
    [-0.1011, 0.9563], // Spiral arm
    [-1.7497, 0.0], // Bulb junction
    [0.2501, 0.0], // Main cardioid cusp
    [-0.1592, -1.0340], // Elephant Valley
];
const JULIA_LANDMARKS = [
    [0.0, 0.0],
    [-0.3, 0.2],
    [0.2, -0.3],
    [-0.1, 0.1],
    [0.15, 0.25],
];
/**
 * Auto-generate a camera path from sections and energy curve.
 */
export function generateCameraPath(style, sections, energyCurve, totalBeats) {
    const keyframes = [];
    switch (style) {
        case 'deep-dive': {
            // Start wide, zoom deep into a landmark at high energy
            const landmark = MANDELBROT_LANDMARKS[Math.floor(Math.random() * MANDELBROT_LANDMARKS.length)];
            keyframes.push({
                beat: 1,
                center: [0, 0],
                zoom: 0.5,
                curve: 'smooth',
            });
            // Find the highest energy beat
            let peakBeat = totalBeats / 2;
            let peakEnergy = 0;
            for (let b = 1; b <= totalBeats; b += 4) {
                const e = getEnergyAtBeat(energyCurve, b);
                if (e > peakEnergy) {
                    peakEnergy = e;
                    peakBeat = b;
                }
            }
            keyframes.push({
                beat: peakBeat,
                center: landmark,
                zoom: 0.0001,
                curve: 'smooth',
            });
            keyframes.push({
                beat: totalBeats,
                center: [0, 0],
                zoom: 0.3,
                curve: 'smooth',
            });
            break;
        }
        case 'panoramic': {
            // Sweep across the fractal plane
            const steps = Math.max(4, Math.floor(totalBeats / 16));
            for (let i = 0; i <= steps; i++) {
                const t = i / steps;
                const beat = 1 + t * (totalBeats - 1);
                const energy = getEnergyAtBeat(energyCurve, beat);
                const angle = t * Math.PI * 2;
                keyframes.push({
                    beat,
                    center: [
                        0.3 * Math.cos(angle),
                        0.3 * Math.sin(angle),
                    ],
                    zoom: 0.2 + energy * 0.3,
                    curve: 'smooth',
                });
            }
            break;
        }
        case 'orbit': {
            // Circular orbit, zoom tracks energy
            const orbitalSteps = Math.max(8, Math.floor(totalBeats / 8));
            for (let i = 0; i <= orbitalSteps; i++) {
                const t = i / orbitalSteps;
                const beat = 1 + t * (totalBeats - 1);
                const energy = getEnergyAtBeat(energyCurve, beat);
                const angle = t * Math.PI * 4; // 2 full orbits
                const radius = 0.2 + energy * 0.2;
                keyframes.push({
                    beat,
                    center: [radius * Math.cos(angle), radius * Math.sin(angle)],
                    zoom: 0.1 + (1 - energy) * 0.4,
                    curve: 'smooth',
                });
            }
            break;
        }
        case 'zoom-breathe': {
            // Zoom in and out rhythmically, following energy
            for (const section of sections) {
                const energy = section.energyLevel;
                keyframes.push({
                    beat: section.startBeat,
                    center: [0, 0],
                    zoom: 0.5 - energy * 0.45,
                    curve: 'smooth',
                });
            }
            if (keyframes.length === 0) {
                keyframes.push({ beat: 1, center: [0, 0], zoom: 0.35, curve: 'smooth' });
            }
            break;
        }
        case 'static':
        default: {
            keyframes.push({
                beat: 1,
                center: [0, 0],
                zoom: 0.35,
                curve: 'linear',
            });
            break;
        }
    }
    return {
        id: crypto.randomUUID(),
        keyframes,
        loopMode: style === 'orbit' ? 'loop' : 'none',
        audioModulation: {
            bassSway: style === 'static' ? 0 : 0.3,
            centroidDrift: style === 'static' ? 0 : 0.2,
            beatPulseZoom: style === 'static' ? 0 : 0.15,
        },
    };
}
//# sourceMappingURL=camera.js.map