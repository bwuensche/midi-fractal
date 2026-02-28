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
  float luminance = dot(color, vec3(0.299, 0.587, 0.114));
  color += smoothstep(0.8, 1.0, luminance) * vec3(0.12, 0.08, 0.18);
  return color;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Convert to polar coordinates BEFORE zoom —
  // the kaleidoscope symmetry always fills the screen
  float radius = length(p);
  float angle = atan(p.y, p.x);

  // Number of kaleidoscope segments from maxIterations
  float segments = 3.0 + float(u_maxIterations) / 25.0;
  segments = floor(clamp(segments, 3.0, 16.0));

  // Angular folding: mirror within each segment
  float segmentAngle = 6.2831853 / segments;
  angle = mod(angle, segmentAngle);
  // Mirror fold
  if (angle > segmentAngle * 0.5) {
    angle = segmentAngle - angle;
  }

  // Convert back to Cartesian in folded space
  vec2 folded = vec2(cos(angle), sin(angle)) * radius;

  // Apply zoom and center to the TEXTURE coordinates (not the fold geometry).
  // This zooms into the pattern detail while keeping the kaleidoscope structure.
  vec2 texBase = folded * u_zoom + u_center;

  // Warp the texture lookup using noise, controlled by u_juliaC
  float warpAmount = length(u_juliaC) * 1.5 + 0.3;
  vec2 warpOffset = vec2(
    fbm(texBase * 3.0 + u_time * 0.05),
    fbm(texBase * 3.0 + vec2(5.2, 1.3) + u_time * 0.05)
  ) * warpAmount;

  vec2 texCoord = texBase + warpOffset;

  // Multi-layered noise texture in folded space
  float n1 = fbm(texCoord * 2.0);
  float n2 = fbm(texCoord * 4.0 + u_time * 0.02);
  float n3 = fbm(texCoord * 8.0 + u_time * 0.01);
  float pattern = n1 * 0.45 + n2 * 0.35 + n3 * 0.2;

  // Map through palette
  float t = u_colorShift + pattern * u_colorCycles * 2.0;
  t += angle / segmentAngle * 0.15; // angular color variation for segment definition
  vec3 color = palette(t);

  // Radial detail enhancement — use original radius so it's screen-relative
  float detail = fbm(texBase * 8.0 + vec2(u_time * 0.01));
  vec3 detailColor = palette(t + 0.3);
  color = mix(color, detailColor, detail * 0.3);

  // Segment edge highlight — emphasize the kaleidoscope mirror lines
  float edgeDist = min(angle, segmentAngle - angle) / segmentAngle;
  float edgeGlow = exp(-edgeDist * 18.0) * 0.35;
  color += u_glowColor * edgeGlow;

  // Center glow: exponential falloff tinted by glowColor, boosted by bass
  // Uses screen-space radius so it's always visible at center
  float centerGlow = exp(-radius * 4.0);
  float bassGlow = 1.0 + u_audioBass * 2.0;
  float glowPulse = 1.0 + 0.15 * sin(u_time * 0.3);
  color += u_glowColor * centerGlow * bassGlow * glowPulse * 0.7;

  // Radial gradient for depth — very subtle, uses screen-space radius
  float outerShade = smoothstep(0.1, 0.9, radius);
  color = mix(color, color * 0.7 + u_interiorColor * 0.3, outerShade * 0.3);

  // Energy-reactive brightness boost
  color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

  gl_FragColor = vec4(color, 1.0);
}
