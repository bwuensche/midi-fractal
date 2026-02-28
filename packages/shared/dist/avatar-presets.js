// ── Sacred Geometry ──────────────────────────────────────────
const yantra = {
    id: 'yantra',
    name: 'Yantra',
    category: 'sacred-geometry',
    description: 'Nested squares rotated 45 degrees inside concentric circles — a classical Hindu meditation diagram.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['piano'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <circle cx="100" cy="100" r="90"/>
  <circle cx="100" cy="100" r="70"/>
  <circle cx="100" cy="100" r="50"/>
  <rect x="35" y="35" width="130" height="130" stroke="currentColor"/>
  <rect x="100" y="8.58" width="129.3" height="129.3" transform="rotate(45 100 100)" stroke="currentColor"/>
  <rect x="55" y="55" width="90" height="90" stroke="currentColor"/>
  <rect x="100" y="36.18" width="90.3" height="90.3" transform="rotate(45 100 100)" stroke="currentColor"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`,
};
const lotusMandala = {
    id: 'lotus-mandala',
    name: 'Lotus Mandala',
    category: 'sacred-geometry',
    description: 'Concentric rings of lotus petals — 8 outer and 8 inner petals radiating from center.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['strings'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90"/>
  <circle cx="100" cy="100" r="55"/>
  <circle cx="100" cy="100" r="20"/>
  ${(() => {
        const outer = [];
        const inner = [];
        for (let i = 0; i < 8; i++) {
            const a = (i * 45) * Math.PI / 180;
            const a1 = ((i * 45) - 20) * Math.PI / 180;
            const a2 = ((i * 45) + 20) * Math.PI / 180;
            const tx = 100 + 88 * Math.cos(a);
            const ty = 100 + 88 * Math.sin(a);
            const bx = 100 + 55 * Math.cos(a1);
            const by = 100 + 55 * Math.sin(a1);
            const cx = 100 + 55 * Math.cos(a2);
            const cy = 100 + 55 * Math.sin(a2);
            outer.push(`<path d="M${bx.toFixed(1)},${by.toFixed(1)} Q${tx.toFixed(1)},${ty.toFixed(1)} ${cx.toFixed(1)},${cy.toFixed(1)}"/>`);
        }
        for (let i = 0; i < 8; i++) {
            const a = ((i * 45) + 22.5) * Math.PI / 180;
            const a1 = ((i * 45) + 22.5 - 15) * Math.PI / 180;
            const a2 = ((i * 45) + 22.5 + 15) * Math.PI / 180;
            const tx = 100 + 53 * Math.cos(a);
            const ty = 100 + 53 * Math.sin(a);
            const bx = 100 + 20 * Math.cos(a1);
            const by = 100 + 20 * Math.sin(a1);
            const cx = 100 + 20 * Math.cos(a2);
            const cy = 100 + 20 * Math.sin(a2);
            inner.push(`<path d="M${bx.toFixed(1)},${by.toFixed(1)} Q${tx.toFixed(1)},${ty.toFixed(1)} ${cx.toFixed(1)},${cy.toFixed(1)}"/>`);
        }
        return [...outer, ...inner].join('\n  ');
    })()}
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`,
};
const sriYantra = {
    id: 'sri-yantra',
    name: 'Sri Yantra',
    category: 'sacred-geometry',
    description: 'Nine interlocking triangles — 5 pointing down, 4 pointing up — within concentric circles.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['synth'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="92"/>
  <circle cx="100" cy="100" r="85"/>
  <polygon points="100,18 178,150 22,150"/>
  <polygon points="100,182 22,50 178,50"/>
  <polygon points="100,30 168,142 32,142"/>
  <polygon points="100,170 32,58 168,58"/>
  <polygon points="100,42 158,134 42,134"/>
  <polygon points="100,158 42,66 158,66"/>
  <polygon points="100,54 148,126 52,126"/>
  <polygon points="100,146 52,74 148,74"/>
  <polygon points="100,66 138,118 62,118"/>
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`,
};
const metatronsCube = {
    id: 'metatrons-cube',
    name: "Metatron's Cube",
    category: 'sacred-geometry',
    description: '13 circles with interconnecting lines forming the sacred geometry of Metatron\'s Cube.',
    suggestedAnimation: 'spin',
    suggestedInstruments: ['synth', 'organ'],
    svgContent: (() => {
        const cx = 100, cy = 100, r1 = 70, r2 = 35, cr = 12;
        const centers = [[cx, cy]];
        for (let i = 0; i < 6; i++) {
            const a = (i * 60 - 90) * Math.PI / 180;
            centers.push([cx + r2 * Math.cos(a), cy + r2 * Math.sin(a)]);
        }
        for (let i = 0; i < 6; i++) {
            const a = (i * 60 - 90) * Math.PI / 180;
            centers.push([cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)]);
        }
        const circles = centers.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${cr}"/>`).join('\n  ');
        const lines = [];
        for (let i = 0; i < centers.length; i++) {
            for (let j = i + 1; j < centers.length; j++) {
                lines.push(`<line x1="${centers[i][0].toFixed(1)}" y1="${centers[i][1].toFixed(1)}" x2="${centers[j][0].toFixed(1)}" y2="${centers[j][1].toFixed(1)}" opacity="0.3"/>`);
            }
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  ${lines.join('\n  ')}
  ${circles}
</svg>`;
    })(),
};
const flowerOfLife = {
    id: 'flower-of-life',
    name: 'Flower of Life',
    category: 'sacred-geometry',
    description: 'Seven overlapping circles in hexagonal arrangement forming the Flower of Life pattern.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['piano', 'bells'],
    svgContent: (() => {
        const cx = 100, cy = 100, r = 30;
        const circles = [`<circle cx="${cx}" cy="${cy}" r="${r}"/>`];
        // Ring 1: 6 circles
        for (let i = 0; i < 6; i++) {
            const a = (i * 60) * Math.PI / 180;
            circles.push(`<circle cx="${(cx + r * Math.cos(a)).toFixed(1)}" cy="${(cy + r * Math.sin(a)).toFixed(1)}" r="${r}"/>`);
        }
        // Ring 2: 12 circles
        for (let i = 0; i < 6; i++) {
            const a = (i * 60) * Math.PI / 180;
            circles.push(`<circle cx="${(cx + 2 * r * Math.cos(a)).toFixed(1)}" cy="${(cy + 2 * r * Math.sin(a)).toFixed(1)}" r="${r}"/>`);
            const a2 = ((i * 60) + 30) * Math.PI / 180;
            const dist = r * Math.sqrt(3);
            circles.push(`<circle cx="${(cx + dist * Math.cos(a2)).toFixed(1)}" cy="${(cy + dist * Math.sin(a2)).toFixed(1)}" r="${r}"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  ${circles.join('\n  ')}
</svg>`;
    })(),
};
const seedOfLife = {
    id: 'seed-of-life',
    name: 'Seed of Life',
    category: 'sacred-geometry',
    description: 'Seven circles: one center and six surrounding — the genesis pattern of sacred geometry.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['organ'],
    svgContent: (() => {
        const cx = 100, cy = 100, r = 35;
        const circles = [`<circle cx="${cx}" cy="${cy}" r="${r}"/>`];
        for (let i = 0; i < 6; i++) {
            const a = (i * 60) * Math.PI / 180;
            circles.push(`<circle cx="${(cx + r * Math.cos(a)).toFixed(1)}" cy="${(cy + r * Math.sin(a)).toFixed(1)}" r="${r}"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90"/>
  ${circles.join('\n  ')}
</svg>`;
    })(),
};
const vesicaPiscis = {
    id: 'vesica-piscis',
    name: 'Vesica Piscis',
    category: 'sacred-geometry',
    description: 'Two overlapping circles creating the almond-shaped vesica piscis — symbol of duality and creation.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['strings', 'pad'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <circle cx="75" cy="100" r="60"/>
  <circle cx="125" cy="100" r="60"/>
  <line x1="100" y1="48" x2="100" y2="152" stroke-width="0.5" stroke-dasharray="3,3"/>
  <line x1="15" y1="100" x2="185" y2="100" stroke-width="0.5" stroke-dasharray="3,3"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`,
};
const torusKnot = {
    id: 'torus-knot',
    name: 'Torus Knot',
    category: 'sacred-geometry',
    description: 'A toroidal knot wireframe — a continuous curve looping through a torus shape.',
    suggestedAnimation: 'spin',
    suggestedInstruments: ['synth', 'lead'],
    svgContent: (() => {
        const pts = [];
        const cx = 100, cy = 100, R = 60, rr = 25;
        const p = 2, q = 3;
        const steps = 200;
        for (let i = 0; i <= steps; i++) {
            const t = (i / steps) * 2 * Math.PI;
            const r2 = R + rr * Math.cos(q * t);
            const x = cx + r2 * Math.cos(p * t);
            const y = cy + r2 * Math.sin(p * t);
            pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <polyline points="${pts.join(' ')}" stroke-linejoin="round"/>
</svg>`;
    })(),
};
// ── Nature ───────────────────────────────────────────────────
const treeOfLife = {
    id: 'tree-of-life',
    name: 'Tree of Life',
    category: 'nature',
    description: 'A branching tree with roots mirrored below — symbolizing growth above and below.',
    suggestedAnimation: 'float',
    suggestedInstruments: ['woodwind'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <line x1="100" y1="100" x2="100" y2="40"/>
  <line x1="100" y1="70" x2="70" y2="30"/>
  <line x1="100" y1="70" x2="130" y2="30"/>
  <line x1="100" y1="55" x2="60" y2="20"/>
  <line x1="100" y1="55" x2="140" y2="20"/>
  <line x1="70" y1="30" x2="50" y2="15"/>
  <line x1="70" y1="30" x2="75" y2="12"/>
  <line x1="130" y1="30" x2="150" y2="15"/>
  <line x1="130" y1="30" x2="125" y2="12"/>
  <line x1="100" y1="100" x2="100" y2="160"/>
  <line x1="100" y1="130" x2="70" y2="170"/>
  <line x1="100" y1="130" x2="130" y2="170"/>
  <line x1="100" y1="145" x2="60" y2="180"/>
  <line x1="100" y1="145" x2="140" y2="180"/>
  <line x1="70" y1="170" x2="50" y2="185"/>
  <line x1="70" y1="170" x2="75" y2="188"/>
  <line x1="130" y1="170" x2="150" y2="185"/>
  <line x1="130" y1="170" x2="125" y2="188"/>
  <circle cx="100" cy="100" r="85" stroke-width="0.8" stroke-dasharray="4,4"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`,
};
const nautilusSpiral = {
    id: 'nautilus-spiral',
    name: 'Nautilus Spiral',
    category: 'nature',
    description: 'A golden ratio spiral — the mathematical beauty found in nautilus shells.',
    suggestedAnimation: 'spin',
    suggestedInstruments: ['harp'],
    svgContent: (() => {
        const cx = 105, cy = 105;
        const pts = [];
        const phi = (1 + Math.sqrt(5)) / 2;
        const steps = 300;
        for (let i = 0; i <= steps; i++) {
            const t = (i / steps) * 4 * Math.PI;
            const r = 3 * Math.pow(phi, t / (2 * Math.PI));
            if (r > 90)
                break;
            const x = cx + r * Math.cos(t);
            const y = cy + r * Math.sin(t);
            pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <polyline points="${pts.join(' ')}" stroke-linejoin="round"/>
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
</svg>`;
    })(),
};
const snowflake = {
    id: 'snowflake',
    name: 'Snowflake',
    category: 'nature',
    description: 'A six-fold symmetry crystal pattern — the fractal beauty of ice.',
    suggestedAnimation: 'float',
    suggestedInstruments: ['bells'],
    svgContent: (() => {
        const cx = 100, cy = 100;
        const lines = [];
        for (let i = 0; i < 6; i++) {
            const a = (i * 60 - 90) * Math.PI / 180;
            const ex = cx + 80 * Math.cos(a);
            const ey = cy + 80 * Math.sin(a);
            lines.push(`<line x1="${cx}" y1="${cy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}"/>`);
            // Side branches
            for (const frac of [0.35, 0.6, 0.8]) {
                const bx = cx + 80 * frac * Math.cos(a);
                const by = cy + 80 * frac * Math.sin(a);
                const brLen = 22 * (1 - frac + 0.2);
                for (const side of [-1, 1]) {
                    const ba = a + side * (Math.PI / 3);
                    const bex = bx + brLen * Math.cos(ba);
                    const bey = by + brLen * Math.sin(ba);
                    lines.push(`<line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${bex.toFixed(1)}" y2="${bey.toFixed(1)}"/>`);
                }
            }
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${lines.join('\n  ')}
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`;
    })(),
};
const waveForm = {
    id: 'wave-form',
    name: 'Wave Form',
    category: 'nature',
    description: 'Undulating wave pattern enclosed within a circle — the rhythm of water and sound.',
    suggestedAnimation: 'float',
    suggestedInstruments: ['pad', 'strings'],
    svgContent: (() => {
        const waves = [];
        for (let w = -3; w <= 3; w++) {
            const pts = [];
            const yOff = 100 + w * 18;
            for (let x = 10; x <= 190; x += 2) {
                const y = yOff + 8 * Math.sin((x - 10) * Math.PI / 30);
                pts.push(`${x},${y.toFixed(1)}`);
            }
            waves.push(`<polyline points="${pts.join(' ')}" opacity="${1 - Math.abs(w) * 0.15}"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <clipPath id="wc"><circle cx="100" cy="100" r="88"/></clipPath>
  <g clip-path="url(#wc)">
    ${waves.join('\n    ')}
  </g>
  <circle cx="100" cy="100" r="88" stroke-width="1.5"/>
</svg>`;
    })(),
};
const mountainEcho = {
    id: 'mountain-echo',
    name: 'Mountain Echo',
    category: 'nature',
    description: 'Layered mountain ridges — receding peaks creating depth and perspective.',
    suggestedAnimation: 'float',
    suggestedInstruments: ['pad', 'woodwind'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
  <polyline points="15,160 50,90 75,120 100,60 125,110 155,75 185,160" opacity="1"/>
  <polyline points="15,165 45,110 70,135 100,85 130,125 160,100 185,165" opacity="0.7"/>
  <polyline points="15,170 55,125 80,145 100,110 125,140 150,120 185,170" opacity="0.5"/>
  <polyline points="15,175 60,140 85,155 100,135 120,150 145,140 185,175" opacity="0.35"/>
  <polyline points="15,180 65,155 90,165 100,155 115,162 140,155 185,180" opacity="0.2"/>
</svg>`,
};
// ── Abstract ─────────────────────────────────────────────────
const concentricRings = {
    id: 'concentric-rings',
    name: 'Concentric Rings',
    category: 'abstract',
    description: 'Evenly spaced ripple rings emanating from center — pure vibration.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['bass'],
    svgContent: (() => {
        const circles = [];
        for (let i = 1; i <= 10; i++) {
            const r = i * 9;
            circles.push(`<circle cx="100" cy="100" r="${r}" opacity="${1 - (i - 1) * 0.08}"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${circles.join('\n  ')}
</svg>`;
    })(),
};
const spiralGalaxy = {
    id: 'spiral-galaxy',
    name: 'Spiral Galaxy',
    category: 'abstract',
    description: 'Logarithmic spiral arms — the mathematical curves found in galaxies.',
    suggestedAnimation: 'spin',
    suggestedInstruments: ['synth', 'pad'],
    svgContent: (() => {
        const arms = [];
        for (let arm = 0; arm < 4; arm++) {
            const pts = [];
            const offset = arm * Math.PI / 2;
            for (let i = 0; i <= 100; i++) {
                const t = (i / 100) * 3 * Math.PI;
                const r = 5 + 25 * (t / Math.PI);
                if (r > 88)
                    break;
                const x = 100 + r * Math.cos(t + offset);
                const y = 100 + r * Math.sin(t + offset);
                pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
            }
            arms.push(`<polyline points="${pts.join(' ')}"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${arms.join('\n  ')}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`;
    })(),
};
const tessellation = {
    id: 'tessellation',
    name: 'Tessellation',
    category: 'abstract',
    description: 'Interlocking hexagonal shapes — the perfect tiling of a plane.',
    suggestedAnimation: 'none',
    suggestedInstruments: ['pluck', 'marimba'],
    svgContent: (() => {
        const hexes = [];
        const r = 20;
        const dx = r * 1.5;
        const dy = r * Math.sqrt(3);
        for (let row = -3; row <= 3; row++) {
            for (let col = -3; col <= 3; col++) {
                const cx = 100 + col * dx;
                const cy = 100 + row * dy + (col % 2 !== 0 ? dy / 2 : 0);
                if (Math.hypot(cx - 100, cy - 100) > 95)
                    continue;
                const pts = [];
                for (let i = 0; i < 6; i++) {
                    const a = (i * 60 + 30) * Math.PI / 180;
                    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
                }
                hexes.push(`<polygon points="${pts.join(' ')}"/>`);
            }
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <clipPath id="tc"><circle cx="100" cy="100" r="90"/></clipPath>
  <g clip-path="url(#tc)">
    ${hexes.join('\n    ')}
  </g>
  <circle cx="100" cy="100" r="90" stroke-width="1.2"/>
</svg>`;
    })(),
};
const moirePattern = {
    id: 'moire-pattern',
    name: 'Moire Pattern',
    category: 'abstract',
    description: 'Overlapping rotated line grids creating an optical interference pattern.',
    suggestedAnimation: 'spin',
    suggestedInstruments: ['synth', 'lead'],
    svgContent: (() => {
        const lines = [];
        // Grid 1: vertical lines
        for (let x = 10; x <= 190; x += 8) {
            lines.push(`<line x1="${x}" y1="10" x2="${x}" y2="190" opacity="0.5"/>`);
        }
        // Grid 2: rotated 30 degrees
        const cos30 = Math.cos(30 * Math.PI / 180);
        const sin30 = Math.sin(30 * Math.PI / 180);
        for (let i = -15; i <= 15; i++) {
            const ox = i * 8;
            const x1 = 100 + ox * cos30 - (-90) * sin30;
            const y1 = 100 + ox * sin30 + (-90) * cos30;
            const x2 = 100 + ox * cos30 - 90 * sin30;
            const y2 = 100 + ox * sin30 + 90 * cos30;
            lines.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" opacity="0.5"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.6">
  <clipPath id="mc"><circle cx="100" cy="100" r="88"/></clipPath>
  <g clip-path="url(#mc)">
    ${lines.join('\n    ')}
  </g>
  <circle cx="100" cy="100" r="88" stroke-width="1.2"/>
</svg>`;
    })(),
};
const voronoiCells = {
    id: 'voronoi-cells',
    name: 'Voronoi Cells',
    category: 'abstract',
    description: 'Organic cell-like boundaries — the natural partitioning pattern of space.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['pad', 'pluck'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  <path d="M45,55 L80,30 L120,35 L145,60 L140,95 L155,130 L135,160 L100,170 L65,155 L40,125 L50,90 Z"/>
  <path d="M80,30 L100,65 L120,35"/>
  <path d="M100,65 L140,95 L145,60 L120,35"/>
  <path d="M100,65 L80,30 L45,55 L50,90"/>
  <path d="M100,65 L50,90 L40,125 L65,155 L100,130"/>
  <path d="M100,65 L100,130 L140,95"/>
  <path d="M100,130 L135,160 L155,130 L140,95"/>
  <path d="M100,130 L65,155 L100,170 L135,160"/>
  <circle cx="65" cy="48" r="2" fill="currentColor"/>
  <circle cx="120" cy="45" r="2" fill="currentColor"/>
  <circle cx="145" cy="85" r="2" fill="currentColor"/>
  <circle cx="70" cy="100" r="2" fill="currentColor"/>
  <circle cx="115" cy="98" r="2" fill="currentColor"/>
  <circle cx="85" cy="150" r="2" fill="currentColor"/>
  <circle cx="130" cy="145" r="2" fill="currentColor"/>
  <circle cx="100" cy="100" r="2" fill="currentColor"/>
</svg>`,
};
// ── Cosmic ───────────────────────────────────────────────────
const supernova = {
    id: 'supernova',
    name: 'Supernova',
    category: 'cosmic',
    description: 'Radiating lines with central burst — the explosive death and rebirth of a star.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['lead'],
    svgContent: (() => {
        const rays = [];
        for (let i = 0; i < 24; i++) {
            const a = (i * 15) * Math.PI / 180;
            const len = (i % 3 === 0) ? 85 : (i % 3 === 1) ? 65 : 50;
            const x = 100 + len * Math.cos(a);
            const y = 100 + len * Math.sin(a);
            rays.push(`<line x1="100" y1="100" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" opacity="${i % 3 === 0 ? 1 : 0.6}"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${rays.join('\n  ')}
  <circle cx="100" cy="100" r="15" stroke-width="1.5"/>
  <circle cx="100" cy="100" r="8" fill="currentColor" opacity="0.7"/>
  <circle cx="100" cy="100" r="25" stroke-width="0.6" stroke-dasharray="2,3"/>
</svg>`;
    })(),
};
const nebulaCloud = {
    id: 'nebula-cloud',
    name: 'Nebula Cloud',
    category: 'cosmic',
    description: 'Wispy curved forms — the ethereal clouds of gas and dust between stars.',
    suggestedAnimation: 'float',
    suggestedInstruments: ['pad', 'strings'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <path d="M30,100 Q50,60 80,75 Q100,30 130,65 Q160,40 170,80 Q190,100 170,125 Q180,160 140,150 Q120,180 90,155 Q60,175 45,140 Q15,140 30,100 Z" stroke-width="1.2"/>
  <path d="M50,100 Q65,80 85,88 Q95,60 115,78 Q135,55 148,85 Q165,95 150,115 Q160,140 130,132 Q115,155 95,138 Q75,152 60,128 Q38,125 50,100 Z" opacity="0.6"/>
  <path d="M70,100 Q80,88 95,92 Q100,78 112,88 Q125,75 132,95 Q145,100 135,112 Q140,128 122,122 Q112,138 98,125 Q85,135 78,118 Q65,115 70,100 Z" opacity="0.35"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`,
};
const orbitalPaths = {
    id: 'orbital-paths',
    name: 'Orbital Paths',
    category: 'cosmic',
    description: 'Nested elliptical orbits — planetary paths dancing around a central star.',
    suggestedAnimation: 'orbit',
    suggestedInstruments: ['pad'],
    svgContent: (() => {
        const ellipses = [];
        const rotations = [0, 30, 60, 90, 120, 150];
        const sizes = [
            [85, 40], [72, 35], [60, 30], [48, 24], [36, 18], [24, 12],
        ];
        for (let i = 0; i < 6; i++) {
            ellipses.push(`<ellipse cx="100" cy="100" rx="${sizes[i][0]}" ry="${sizes[i][1]}" transform="rotate(${rotations[i]} 100 100)" opacity="${1 - i * 0.1}"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${ellipses.join('\n  ')}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`;
    })(),
};
const constellation = {
    id: 'constellation',
    name: 'Constellation',
    category: 'cosmic',
    description: 'Dots connected by lines — stars linked into mythical patterns across the sky.',
    suggestedAnimation: 'float',
    suggestedInstruments: ['bells', 'harp'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <line x1="40" y1="50" x2="80" y2="35"/>
  <line x1="80" y1="35" x2="110" y2="55"/>
  <line x1="110" y1="55" x2="150" y2="40"/>
  <line x1="150" y1="40" x2="170" y2="65"/>
  <line x1="110" y1="55" x2="100" y2="90"/>
  <line x1="100" y1="90" x2="65" y2="100"/>
  <line x1="65" y1="100" x2="50" y2="135"/>
  <line x1="100" y1="90" x2="130" y2="110"/>
  <line x1="130" y1="110" x2="160" y2="130"/>
  <line x1="130" y1="110" x2="120" y2="150"/>
  <line x1="120" y1="150" x2="80" y2="165"/>
  <line x1="80" y1="165" x2="50" y2="135"/>
  <circle cx="40" cy="50" r="3.5" fill="currentColor"/>
  <circle cx="80" cy="35" r="2.5" fill="currentColor"/>
  <circle cx="110" cy="55" r="4" fill="currentColor"/>
  <circle cx="150" cy="40" r="2.5" fill="currentColor"/>
  <circle cx="170" cy="65" r="3" fill="currentColor"/>
  <circle cx="100" cy="90" r="3.5" fill="currentColor"/>
  <circle cx="65" cy="100" r="2.5" fill="currentColor"/>
  <circle cx="50" cy="135" r="3" fill="currentColor"/>
  <circle cx="130" cy="110" r="3" fill="currentColor"/>
  <circle cx="160" cy="130" r="2.5" fill="currentColor"/>
  <circle cx="120" cy="150" r="3.5" fill="currentColor"/>
  <circle cx="80" cy="165" r="2.5" fill="currentColor"/>
</svg>`,
};
// ── Musical ──────────────────────────────────────────────────
const soundWave = {
    id: 'sound-wave',
    name: 'Sound Wave',
    category: 'musical',
    description: 'Audio waveform arranged in a circle — sound made visible.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['synth', 'lead', 'brass'],
    svgContent: (() => {
        const bars = [];
        const n = 64;
        for (let i = 0; i < n; i++) {
            const a = (i / n) * 2 * Math.PI - Math.PI / 2;
            const amp = 12 + 18 * Math.abs(Math.sin(i * 0.4)) * Math.abs(Math.cos(i * 0.15));
            const r1 = 45 - amp / 2;
            const r2 = 45 + amp / 2;
            const x1 = 100 + r1 * Math.cos(a);
            const y1 = 100 + r1 * Math.sin(a);
            const x2 = 100 + r2 * Math.cos(a);
            const y2 = 100 + r2 * Math.sin(a);
            bars.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  ${bars.join('\n  ')}
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
</svg>`;
    })(),
};
const vinylGrooves = {
    id: 'vinyl-grooves',
    name: 'Vinyl Grooves',
    category: 'musical',
    description: 'Concentric record grooves with a tonearm line — music etched in vinyl.',
    suggestedAnimation: 'spin',
    suggestedInstruments: ['bass', 'pluck'],
    svgContent: (() => {
        const grooves = [];
        for (let i = 1; i <= 12; i++) {
            const r = 15 + i * 6;
            grooves.push(`<circle cx="100" cy="100" r="${r}" opacity="${0.3 + (i / 12) * 0.5}"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  ${grooves.join('\n  ')}
  <circle cx="100" cy="100" r="10" stroke-width="1.2"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
  <line x1="100" y1="100" x2="170" y2="30" stroke-width="1.5" opacity="0.7"/>
  <circle cx="170" cy="30" r="4" fill="currentColor" opacity="0.7"/>
</svg>`;
    })(),
};
const geometricFlames = {
    id: 'geometric-flames',
    name: 'Geometric Flames',
    category: 'musical',
    description: 'A ring of stylized flame shapes — rhythm and fire intertwined.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['drums'],
    svgContent: (() => {
        const flames = [];
        const n = 12;
        for (let i = 0; i < n; i++) {
            const a = (i / n) * 2 * Math.PI - Math.PI / 2;
            const da = (1 / n) * Math.PI * 0.6;
            // Base points on inner circle
            const r1 = 40;
            const r2 = 82;
            const bx1 = 100 + r1 * Math.cos(a - da);
            const by1 = 100 + r1 * Math.sin(a - da);
            const bx2 = 100 + r1 * Math.cos(a + da);
            const by2 = 100 + r1 * Math.sin(a + da);
            // Tip on outer circle
            const tx = 100 + r2 * Math.cos(a);
            const ty = 100 + r2 * Math.sin(a);
            // Control points for curves
            const crm = (r1 + r2) / 2;
            const c1x = 100 + crm * Math.cos(a - da * 0.5);
            const c1y = 100 + crm * Math.sin(a - da * 0.5);
            const c2x = 100 + crm * Math.cos(a + da * 0.5);
            const c2y = 100 + crm * Math.sin(a + da * 0.5);
            flames.push(`<path d="M${bx1.toFixed(1)},${by1.toFixed(1)} Q${c1x.toFixed(1)},${c1y.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)} Q${c2x.toFixed(1)},${c2y.toFixed(1)} ${bx2.toFixed(1)},${by2.toFixed(1)}"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="40" stroke-width="0.8"/>
  ${flames.join('\n  ')}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`;
    })(),
};
const frequencySpectrum = {
    id: 'frequency-spectrum',
    name: 'Frequency Spectrum',
    category: 'musical',
    description: 'Radial frequency analysis bars — the visual fingerprint of sound.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['marimba'],
    svgContent: (() => {
        const bars = [];
        const n = 48;
        const innerR = 30;
        for (let i = 0; i < n; i++) {
            const a = (i / n) * 2 * Math.PI - Math.PI / 2;
            // Pseudo-random bar heights using sin combination
            const h = 15 + 40 * Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.3) + 0.3 * Math.sin(i * 1.5));
            const outerR = innerR + Math.min(h, 55);
            const x1 = 100 + innerR * Math.cos(a);
            const y1 = 100 + innerR * Math.sin(a);
            const x2 = 100 + outerR * Math.cos(a);
            const y2 = 100 + outerR * Math.sin(a);
            bars.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2">
  ${bars.join('\n  ')}
  <circle cx="100" cy="100" r="${innerR}" stroke-width="1" fill="none"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`;
    })(),
};
// ── Electronic ─────────────────────────────────────────────
const circuitBoard = {
    id: 'circuit-board',
    name: 'Circuit Board',
    category: 'electronic',
    description: 'Grid lines with right-angle connections and junction dots — digital circuitry.',
    suggestedAnimation: 'none',
    suggestedInstruments: ['synth', 'bass'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="88" stroke-width="0.6" opacity="0.3"/>
  <line x1="30" y1="50" x2="80" y2="50"/>
  <line x1="80" y1="50" x2="80" y2="30"/>
  <line x1="80" y1="50" x2="130" y2="50"/>
  <line x1="130" y1="50" x2="130" y2="80"/>
  <line x1="130" y1="80" x2="170" y2="80"/>
  <line x1="50" y1="80" x2="50" y2="120"/>
  <line x1="50" y1="120" x2="90" y2="120"/>
  <line x1="90" y1="120" x2="90" y2="100"/>
  <line x1="90" y1="100" x2="130" y2="100"/>
  <line x1="130" y1="100" x2="130" y2="140"/>
  <line x1="130" y1="140" x2="160" y2="140"/>
  <line x1="40" y1="150" x2="80" y2="150"/>
  <line x1="80" y1="150" x2="80" y2="170"/>
  <line x1="100" y1="140" x2="100" y2="170"/>
  <line x1="60" y1="80" x2="90" y2="80"/>
  <circle cx="80" cy="50" r="3" fill="currentColor"/>
  <circle cx="130" cy="80" r="3" fill="currentColor"/>
  <circle cx="50" cy="120" r="3" fill="currentColor"/>
  <circle cx="90" cy="100" r="3" fill="currentColor"/>
  <circle cx="130" cy="140" r="3" fill="currentColor"/>
  <circle cx="80" cy="150" r="3" fill="currentColor"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
  <rect x="94" y="94" width="12" height="12" stroke-width="1.5"/>
</svg>`,
};
const waveformOscilloscope = {
    id: 'waveform-oscilloscope',
    name: 'Waveform Oscilloscope',
    category: 'electronic',
    description: 'Overlapping sine, square, and sawtooth waves in a rounded display — oscilloscope readout.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['lead', 'synth'],
    svgContent: (() => {
        const waves = [];
        // Sine wave
        const sinePts = [];
        for (let x = 20; x <= 180; x += 2) {
            const y = 80 + 25 * Math.sin((x - 20) * Math.PI / 40);
            sinePts.push(`${x},${y.toFixed(1)}`);
        }
        waves.push(`<polyline points="${sinePts.join(' ')}" opacity="0.9"/>`);
        // Square wave
        const sqPts = [];
        for (let x = 20; x <= 180; x++) {
            const phase = ((x - 20) / 40) * Math.PI;
            const y = 100 + 20 * (Math.sin(phase) >= 0 ? 1 : -1);
            sqPts.push(`${x},${y}`);
        }
        waves.push(`<polyline points="${sqPts.join(' ')}" opacity="0.6"/>`);
        // Sawtooth wave
        const sawPts = [];
        for (let x = 20; x <= 180; x++) {
            const t = ((x - 20) % 40) / 40;
            const y = 120 + 20 * (2 * t - 1);
            sawPts.push(`${x},${y.toFixed(1)}`);
        }
        waves.push(`<polyline points="${sawPts.join(' ')}" opacity="0.45"/>`);
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <rect x="15" y="25" width="170" height="150" rx="12" stroke-width="1.5"/>
  ${waves.join('\n  ')}
</svg>`;
    })(),
};
const djTurntable = {
    id: 'dj-turntable',
    name: 'DJ Turntable',
    category: 'electronic',
    description: 'Concentric circles with a tonearm line — vinyl DJ platter.',
    suggestedAnimation: 'spin',
    suggestedInstruments: ['drums', 'bass'],
    svgContent: (() => {
        const circles = [];
        for (let i = 1; i <= 8; i++) {
            circles.push(`<circle cx="95" cy="100" r="${i * 10}" opacity="${0.2 + i * 0.07}"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="95" cy="100" r="88" stroke-width="1.5"/>
  ${circles.join('\n  ')}
  <circle cx="95" cy="100" r="8" stroke-width="1.2"/>
  <circle cx="95" cy="100" r="2.5" fill="currentColor"/>
  <line x1="95" y1="100" x2="172" y2="35" stroke-width="2"/>
  <line x1="172" y1="35" x2="180" y2="25" stroke-width="2.5"/>
  <circle cx="180" cy="25" r="4" fill="currentColor" opacity="0.7"/>
</svg>`;
    })(),
};
const equalizerBars = {
    id: 'equalizer-bars',
    name: 'Equalizer Bars',
    category: 'electronic',
    description: 'Vertical bars of varying heights in an arc — graphic equalizer display.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['drums', 'synth'],
    svgContent: (() => {
        const bars = [];
        const n = 16;
        const heights = [30, 50, 70, 85, 95, 80, 65, 90, 75, 60, 85, 70, 55, 45, 35, 25];
        for (let i = 0; i < n; i++) {
            const x = 25 + i * 10;
            const h = heights[i];
            const y = 160 - h;
            bars.push(`<rect x="${x}" y="${y}" width="6" height="${h}" rx="1" opacity="${0.5 + (h / 95) * 0.5}"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="currentColor" stroke="none">
  <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" stroke-width="0.6" opacity="0.3"/>
  ${bars.join('\n  ')}
</svg>`;
    })(),
};
// ── World Music ───────────────────────────────────────────────
const celticKnot = {
    id: 'celtic-knot',
    name: 'Celtic Knot',
    category: 'world',
    description: 'Interlocking braided loop with no beginning or end — eternal Celtic knotwork.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['harp', 'woodwind'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2.5">
  <path d="M100,30 C140,30 170,55 170,85 C170,115 145,130 120,115 C95,100 85,80 100,60 C115,40 140,50 140,70 C140,90 120,100 100,90 C80,80 75,55 100,40" stroke-width="2"/>
  <path d="M100,170 C60,170 30,145 30,115 C30,85 55,70 80,85 C105,100 115,120 100,140 C85,160 60,150 60,130 C60,110 80,100 100,110 C120,120 125,145 100,160" stroke-width="2"/>
  <path d="M100,30 C60,30 30,55 30,85 C30,100 40,112 55,115"/>
  <path d="M100,170 C140,170 170,145 170,115 C170,100 160,88 145,85"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`,
};
const zenEnso = {
    id: 'zen-enso',
    name: 'Zen Enso',
    category: 'world',
    description: 'Single incomplete brushstroke circle — the Zen symbol of enlightenment and the void.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['bells', 'pad'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor">
  <path d="M155,60 C185,90 185,140 150,165 C115,190 65,185 40,155 C15,125 15,75 45,45 C75,15 125,15 150,40" stroke-width="8" stroke-linecap="round" opacity="0.85"/>
  <path d="M150,40 C152,42 154,45 155,48" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
  <circle cx="100" cy="100" r="2" fill="currentColor" opacity="0.4"/>
</svg>`,
};
const africanMask = {
    id: 'african-mask',
    name: 'African Mask',
    category: 'world',
    description: 'Geometric symmetric face pattern — stylized traditional African mask.',
    suggestedAnimation: 'float',
    suggestedInstruments: ['drums', 'marimba'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <ellipse cx="100" cy="95" rx="55" ry="75"/>
  <ellipse cx="100" cy="95" rx="48" ry="68" stroke-dasharray="4,3" opacity="0.5"/>
  <ellipse cx="78" cy="78" rx="14" ry="10"/>
  <ellipse cx="122" cy="78" rx="14" ry="10"/>
  <circle cx="78" cy="78" r="5" fill="currentColor"/>
  <circle cx="122" cy="78" r="5" fill="currentColor"/>
  <line x1="100" y1="88" x2="100" y2="112" stroke-width="2"/>
  <ellipse cx="100" cy="118" rx="8" ry="4" stroke-width="1.5"/>
  <line x1="68" y1="60" x2="55" y2="42"/>
  <line x1="132" y1="60" x2="145" y2="42"/>
  <path d="M75,140 Q100,160 125,140" stroke-width="1"/>
  <line x1="100" y1="20" x2="100" y2="35" stroke-width="2"/>
  <line x1="90" y1="22" x2="90" y2="32"/>
  <line x1="110" y1="22" x2="110" y2="32"/>
</svg>`,
};
const mandalaLotusEight = {
    id: 'mandala-lotus-eight',
    name: 'Eight-Fold Lotus',
    category: 'world',
    description: 'Eight-fold symmetric mandala — distinct from lotus-mandala with sharper pointed petals.',
    suggestedAnimation: 'spin',
    suggestedInstruments: ['strings', 'bells'],
    svgContent: (() => {
        const petals = [];
        for (let i = 0; i < 8; i++) {
            const a = (i * 45) * Math.PI / 180;
            const tipR = 80;
            const baseW = 18;
            const aLeft = a - baseW * Math.PI / 180 / 2;
            const aRight = a + baseW * Math.PI / 180 / 2;
            const bx1 = 100 + 25 * Math.cos(aLeft);
            const by1 = 100 + 25 * Math.sin(aLeft);
            const bx2 = 100 + 25 * Math.cos(aRight);
            const by2 = 100 + 25 * Math.sin(aRight);
            const tx = 100 + tipR * Math.cos(a);
            const ty = 100 + tipR * Math.sin(a);
            const cx1 = 100 + 55 * Math.cos(a - 0.15);
            const cy1 = 100 + 55 * Math.sin(a - 0.15);
            const cx2 = 100 + 55 * Math.cos(a + 0.15);
            const cy2 = 100 + 55 * Math.sin(a + 0.15);
            petals.push(`<path d="M${bx1.toFixed(1)},${by1.toFixed(1)} Q${cx1.toFixed(1)},${cy1.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)} Q${cx2.toFixed(1)},${cy2.toFixed(1)} ${bx2.toFixed(1)},${by2.toFixed(1)}"/>`);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
  <circle cx="100" cy="100" r="25"/>
  ${petals.join('\n  ')}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`;
    })(),
};
// ── Minimalist ────────────────────────────────────────────────
const singleCircle = {
    id: 'single-circle',
    name: 'Single Circle',
    category: 'minimalist',
    description: 'One circle and a center dot — pure minimal form.',
    suggestedAnimation: 'breathe',
    suggestedInstruments: ['piano'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2">
  <circle cx="100" cy="100" r="70"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`,
};
const threeLines = {
    id: 'three-lines',
    name: 'Three Lines',
    category: 'minimalist',
    description: 'Three parallel horizontal lines — minimal and grounded.',
    suggestedAnimation: 'float',
    suggestedInstruments: ['bass'],
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2.5">
  <line x1="40" y1="80" x2="160" y2="80"/>
  <line x1="40" y1="100" x2="160" y2="100"/>
  <line x1="40" y1="120" x2="160" y2="120"/>
</svg>`,
};
const dotMatrix = {
    id: 'dot-matrix',
    name: 'Dot Matrix',
    category: 'minimalist',
    description: '5x5 grid of dots — digital minimalism.',
    suggestedAnimation: 'none',
    suggestedInstruments: ['pluck', 'marimba'],
    svgContent: (() => {
        const dots = [];
        for (let row = 0; row < 5; row++) {
            for (let col = 0; col < 5; col++) {
                const cx = 55 + col * 22.5;
                const cy = 55 + row * 22.5;
                const r = (row === 2 && col === 2) ? 5 : 3.5;
                dots.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>`);
            }
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${dots.join('\n  ')}
</svg>`;
    })(),
};
// ── Collect all presets ──────────────────────────────────────
const ALL_PRESETS = [
    // Sacred Geometry
    yantra,
    lotusMandala,
    sriYantra,
    metatronsCube,
    flowerOfLife,
    seedOfLife,
    vesicaPiscis,
    torusKnot,
    // Nature
    treeOfLife,
    nautilusSpiral,
    snowflake,
    waveForm,
    mountainEcho,
    // Abstract
    concentricRings,
    spiralGalaxy,
    tessellation,
    moirePattern,
    voronoiCells,
    // Cosmic
    supernova,
    nebulaCloud,
    orbitalPaths,
    constellation,
    // Musical
    soundWave,
    vinylGrooves,
    geometricFlames,
    frequencySpectrum,
    // Electronic
    circuitBoard,
    waveformOscilloscope,
    djTurntable,
    equalizerBars,
    // World Music
    celticKnot,
    zenEnso,
    africanMask,
    mandalaLotusEight,
    // Minimalist
    singleCircle,
    threeLines,
    dotMatrix,
];
export const AVATAR_PRESETS = new Map(ALL_PRESETS.map(p => [p.id, p]));
export function getPresetsByCategory(category) {
    return ALL_PRESETS.filter(p => p.category === category);
}
export function getPresetsForInstrument(instrument) {
    return ALL_PRESETS.filter(p => p.suggestedInstruments.includes(instrument));
}
export function getDefaultPresetForInstrument(instrument) {
    return ALL_PRESETS.find(p => p.suggestedInstruments[0] === instrument);
}
//# sourceMappingURL=avatar-presets.js.map