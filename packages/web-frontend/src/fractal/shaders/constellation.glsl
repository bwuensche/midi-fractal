precision highp float;

varying vec2 v_uv;

uniform vec2 u_resolution;
uniform vec2 u_center;
uniform float u_zoom;
uniform int u_maxIterations;
uniform float u_colorShift;
uniform float u_colorCycles;
uniform float u_time;
uniform vec2 u_juliaC;
uniform vec3 u_palette[6];
uniform vec3 u_interiorColor;
uniform vec3 u_glowColor;
uniform float u_audioBass;
uniform float u_audioEnergy;

#include "noise-common.glsl"

vec3 palette(float t) {
  t = fract(t);
  vec3 color;
  if (t < 0.2) {
    color = mix(u_palette[0], u_palette[1], t / 0.2);
  } else if (t < 0.35) {
    color = mix(u_palette[1], u_palette[2], (t - 0.2) / 0.15);
  } else if (t < 0.55) {
    color = mix(u_palette[2], u_palette[3], (t - 0.35) / 0.2);
  } else if (t < 0.75) {
    color = mix(u_palette[3], u_palette[4], (t - 0.55) / 0.2);
  } else {
    color = mix(u_palette[4], u_palette[5], (t - 0.75) / 0.25);
  }
  return color;
}

// Pseudo-random star field using layered hashes
float starField(vec2 p, float scale, float threshold) {
  vec2 cell = floor(p * scale);
  vec2 frac = fract(p * scale);

  float h = hash21(cell);
  vec2 offset = hash22(cell);

  // Star position within cell
  vec2 starPos = offset;
  float dist = length(frac - starPos);

  // Only show star if hash exceeds threshold (controls density)
  float star = 0.0;
  if (h > threshold) {
    // Star brightness varies
    float brightness = smoothstep(0.05, 0.0, dist) * (0.5 + 0.5 * h);
    // Twinkle based on time + position
    float twinkle = 0.7 + 0.3 * sin(u_time * (1.0 + h * 3.0) + h * 6.28);
    star = brightness * twinkle;
  }
  return star;
}

// Constellation line between two points with soft glow
float constellationLine(vec2 p, vec2 a, vec2 b, float width) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float t = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  float dist = length(pa - ba * t);
  return smoothstep(width, 0.0, dist);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = u_center + (uv - 0.5) * vec2(aspect, 1.0) / u_zoom;

  // Slow camera orbit
  float orbitAngle = u_time * 0.02 + u_juliaC.x * 0.5;
  float ca = cos(orbitAngle);
  float sa = sin(orbitAngle);
  p = vec2(p.x * ca - p.y * sa, p.x * sa + p.y * ca);

  // Deep space background gradient
  vec3 bg = u_interiorColor * (0.8 + 0.2 * (1.0 - length(uv - 0.5)));
  // Nebula clouds using FBM
  float nebula1 = fbm(p * 2.0 + u_time * 0.01);
  float nebula2 = fbm(p * 3.0 - u_time * 0.015 + 3.14);
  vec3 nebulaColor1 = palette(u_colorShift + nebula1 * 0.3) * 0.15;
  vec3 nebulaColor2 = palette(u_colorShift + 0.5 + nebula2 * 0.3) * 0.08;
  bg += nebulaColor1 * smoothstep(0.3, 0.7, nebula1);
  bg += nebulaColor2 * smoothstep(0.4, 0.8, nebula2);

  vec3 color = bg;

  // Multi-layer star field (different scales = different star densities)
  float stars = 0.0;
  stars += starField(p, 8.0, 0.92) * 0.6;   // Sparse bright stars
  stars += starField(p, 16.0, 0.88) * 0.4;  // Medium density
  stars += starField(p, 32.0, 0.85) * 0.25; // Dense dim stars
  stars += starField(p, 64.0, 0.82) * 0.15; // Very fine star dust

  // Audio energy makes stars brighter
  stars *= 1.0 + u_audioEnergy * 1.5;

  // Star color from palette
  vec3 starColor = mix(vec3(1.0), palette(u_colorShift + hash21(floor(p * 8.0)) * u_colorCycles), 0.3);
  color += starColor * stars;

  // Constellation lines connecting nearby bright stars
  float lineGlow = 0.0;
  float gridScale = 4.0;
  vec2 cellId = floor(p * gridScale);

  // Check current cell and neighbors for constellation connections
  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      vec2 cell1 = cellId + vec2(float(dx), float(dy));
      float h1 = hash21(cell1);
      if (h1 < 0.7) continue; // Only bright stars form constellations

      vec2 starPos1 = (cell1 + hash22(cell1)) / gridScale;

      // Connect to nearby stars
      for (int ny = -1; ny <= 1; ny++) {
        for (int nx = -1; nx <= 1; nx++) {
          if (dx == 0 && dy == 0 && nx == 0 && ny == 0) continue;
          vec2 cell2 = cell1 + vec2(float(nx), float(ny));
          float h2 = hash21(cell2);
          if (h2 < 0.7) continue;

          // Connection probability based on hash
          float connHash = hash21(cell1 * 13.37 + cell2 * 7.13);
          if (connHash < 0.55) continue;

          vec2 starPos2 = (cell2 + hash22(cell2)) / gridScale;

          // Line width pulses with audio
          float lineWidth = 0.003 / u_zoom * (1.0 + u_audioBass * 0.5);
          float line = constellationLine(p, starPos1, starPos2, lineWidth);

          // Line color from palette, fading with distance
          float dist = length(starPos2 - starPos1);
          line *= smoothstep(0.8, 0.2, dist); // Fade long lines
          lineGlow += line * 0.3;
        }
      }
    }
  }

  // Constellation line color - subtle glow using palette
  vec3 lineColor = u_glowColor * 1.5 + palette(u_colorShift) * 0.3;
  color += lineColor * lineGlow * (0.6 + u_audioBass * 0.4);

  // Bright star halos at grid points
  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      vec2 cell = cellId + vec2(float(dx), float(dy));
      float h = hash21(cell);
      if (h < 0.7) continue;

      vec2 starPos = (cell + hash22(cell)) / gridScale;
      float dist = length(p - starPos);

      // Star halo with audio-reactive size
      float haloSize = 0.02 / u_zoom * (1.0 + u_audioEnergy * 2.0);
      float halo = smoothstep(haloSize, 0.0, dist);
      float coreGlow = exp(-dist * dist * 8000.0 * u_zoom * u_zoom);

      vec3 haloColor = palette(u_colorShift + h * u_colorCycles);
      color += haloColor * halo * 0.4;
      color += vec3(1.0, 0.95, 0.9) * coreGlow * (0.8 + u_audioEnergy);
    }
  }

  // Bass-reactive overall glow
  color += u_glowColor * u_audioBass * 0.08;

  // Clamp to prevent bloom overflow
  color = clamp(color, vec3(0.0), vec3(1.5));

  gl_FragColor = vec4(color, 1.0);
}
