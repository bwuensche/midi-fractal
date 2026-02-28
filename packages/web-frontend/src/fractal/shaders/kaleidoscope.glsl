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

  // Apply center offset and zoom
  p = p / u_zoom + u_center;

  // Convert to polar coordinates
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

  // Warp the texture lookup using noise, controlled by u_juliaC
  float warpAmount = length(u_juliaC) * 1.5 + 0.3;
  vec2 warpOffset = vec2(
    fbm(folded * 3.0 + u_time * 0.05),
    fbm(folded * 3.0 + vec2(5.2, 1.3) + u_time * 0.05)
  ) * warpAmount;

  vec2 texCoord = folded + warpOffset;

  // Multi-layered noise texture in folded space
  float n1 = fbm(texCoord * 2.0);
  float n2 = fbm(texCoord * 4.0 + u_time * 0.02);
  float pattern = n1 * 0.6 + n2 * 0.4;

  // Map through palette
  float t = u_colorShift + pattern * u_colorCycles * 2.0;
  t += angle / segmentAngle * 0.1; // subtle angular color variation
  vec3 color = palette(t);

  // Radial detail enhancement
  float detail = fbm(folded * 8.0 + vec2(u_time * 0.01));
  vec3 detailColor = palette(t + 0.3);
  color = mix(color, detailColor, detail * 0.25);

  // Center glow: exponential falloff tinted by glowColor, boosted by bass
  float centerGlow = exp(-radius * 3.0);
  float bassGlow = 1.0 + u_audioBass * 2.0;
  float glowPulse = 1.0 + 0.15 * sin(u_time * 0.3);
  color += u_glowColor * centerGlow * bassGlow * glowPulse * 0.8;

  // Outer fade toward interior color
  float outerFade = smoothstep(0.3, 1.5, radius);
  color = mix(color, u_interiorColor, outerFade * 0.6);

  // Energy-reactive brightness boost
  color *= 1.05 + u_audioEnergy * 0.3;

  gl_FragColor = vec4(color, 1.0);
}
