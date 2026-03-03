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

// Terrain height function: FBM noise + audio-reactive ridges
float terrainHeight(vec2 p) {
  // Base terrain from FBM
  float h = fbm(p * 0.8 + u_center * 0.5) * 0.6;

  // Add ridges influenced by juliaC (driven by audio bands)
  float ridge1 = abs(sin(p.x * 2.0 + u_time * 0.1 + u_juliaC.x * 3.0));
  float ridge2 = abs(sin(p.x * 4.0 - u_time * 0.15 + u_juliaC.y * 2.0));
  h += ridge1 * 0.2 * (0.5 + u_audioBass * 1.5);
  h += ridge2 * 0.1 * (0.5 + u_audioEnergy * 1.0);

  // Sharp peaks at high energy
  float peaks = noise2d(p * 3.0 + u_time * 0.05);
  h += pow(peaks, 3.0) * 0.4 * u_audioEnergy;

  return h;
}

// Simple 2D raymarching against terrain heightfield
// Returns: x = distance, y = height at hit point
vec2 raymarchTerrain(vec2 origin, vec2 dir, float maxDist) {
  float t = 0.0;
  float lastH = 0.0;
  float lastY = 0.0;

  for (int i = 0; i < 80; i++) {
    if (t > maxDist) break;

    vec2 pos = origin + dir * t;
    float h = terrainHeight(vec2(pos.x, t * 0.5));

    // pos.y represents the ray height at this depth
    float rayY = origin.y + dir.y * t;

    if (rayY < h) {
      // Intersection found — refine with linear interpolation
      float ratio = (lastY - lastH) / ((lastY - lastH) - (rayY - h));
      float tHit = t - (1.0 - ratio) * 0.5;
      return vec2(tHit, h);
    }

    lastH = h;
    lastY = rayY;
    // Adaptive step size: larger steps in clear sky
    t += max(0.5, (rayY - h) * 0.4);
  }

  return vec2(-1.0, 0.0); // No hit
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;

  // Camera setup: perspective view looking at mountain range horizon
  float camHeight = 1.2 + u_center.y * 0.3;
  float camPitch = -0.15 + (uv.y - 0.5) * 0.8;
  float camYaw = (uv.x - 0.5) * aspect * 0.8 + u_center.x * 0.5;

  // Ray direction (perspective projection)
  vec2 rayOrigin = vec2(u_time * 0.03, camHeight);
  vec2 rayDir = normalize(vec2(camYaw, camPitch));

  // Sky gradient
  float skyGrad = smoothstep(-0.1, 0.5, uv.y);
  vec3 skyBottom = u_interiorColor * 1.5;
  vec3 skyTop = palette(u_colorShift) * 0.3 + vec3(0.02, 0.01, 0.05);
  vec3 color = mix(skyBottom, skyTop, skyGrad);

  // Horizon glow
  float horizonGlow = exp(-abs(uv.y - 0.4) * 8.0);
  color += u_glowColor * horizonGlow * 0.6 * (1.0 + u_audioBass * 0.5);

  // Stars in upper sky
  if (uv.y > 0.45) {
    vec2 starUV = uv * vec2(aspect, 1.0) * 20.0;
    float starHash = hash21(floor(starUV));
    vec2 starFrac = fract(starUV);
    vec2 starPos = hash22(floor(starUV));
    float starDist = length(starFrac - starPos);
    if (starHash > 0.92) {
      float twinkle = 0.6 + 0.4 * sin(u_time * 2.0 + starHash * 6.28);
      color += vec3(1.0) * smoothstep(0.08, 0.0, starDist) * twinkle * (uv.y - 0.45) * 3.0;
    }
  }

  // Mountain range layers (parallax depth)
  for (int layer = 0; layer < 4; layer++) {
    float depth = float(layer) + 1.0;
    float layerScale = 1.0 / depth;

    // Mountain silhouette from noise
    float xCoord = uv.x * aspect * (2.0 + depth * 0.5) + u_time * 0.01 * layerScale + u_center.x * depth * 0.1;

    // Audio-reactive mountain height per layer (bass = left/close, treble = right/far)
    float audioMod = 0.0;
    if (layer == 0) audioMod = u_audioBass * 0.3;
    else if (layer == 1) audioMod = u_audioEnergy * 0.2;
    else audioMod = u_audioEnergy * 0.1;

    // Mountain profile: layered noise for naturalistic ridges
    float mountainH = 0.0;
    mountainH += noise2d(vec2(xCoord * 0.5, depth)) * 0.5;
    mountainH += noise2d(vec2(xCoord * 1.0, depth + 3.14)) * 0.25;
    mountainH += noise2d(vec2(xCoord * 2.0, depth + 6.28)) * 0.125;
    // Audio modulation creates eruptions/pulses
    mountainH += audioMod;

    // Map height to screen Y position
    float baseY = 0.15 + float(layer) * 0.06; // Mountains stack upward
    float mountainY = baseY + mountainH * (0.2 + layerScale * 0.1);

    // Below mountain line = mountain surface
    if (uv.y < mountainY) {
      // Mountain color darkens with depth (foreground = brightest)
      float brightness = 1.0 - float(layer) * 0.2;
      vec3 mountainColor = palette(u_colorShift + float(layer) * 0.15 * u_colorCycles) * brightness * 0.6;

      // Ridge highlight at the silhouette edge
      float edgeDist = mountainY - uv.y;
      float edgeGlow = exp(-edgeDist * 30.0) * 0.5;
      vec3 edgeColor = u_glowColor * (1.0 + u_audioBass * 2.0);

      // Vertical gradient within mountain body
      float bodyGrad = smoothstep(0.0, 0.3, edgeDist);
      mountainColor = mix(mountainColor * 1.3, u_interiorColor * 0.5, bodyGrad);

      // Apply with edge highlight
      color = mountainColor + edgeColor * edgeGlow;

      // Pulsing glow lines on beat (eruption effect)
      float lineFreq = 40.0 + float(layer) * 10.0;
      float lines = sin(uv.y * lineFreq + u_time * 2.0) * 0.5 + 0.5;
      lines = pow(lines, 8.0);
      color += palette(u_colorShift + 0.3) * lines * audioMod * 0.5;
    }
  }

  // Foreground EQ bars (abstract equalizer at bottom)
  float barRegion = smoothstep(0.15, 0.0, uv.y);
  if (barRegion > 0.0) {
    // 8 vertical bars spread across width
    float barX = uv.x * 8.0;
    float barIdx = floor(barX);
    float barFrac = fract(barX);

    // Bar width with gap
    float barWidth = smoothstep(0.0, 0.05, barFrac) * smoothstep(1.0, 0.95, barFrac);

    // Simulated band heights using audio + noise
    float bandHash = hash21(vec2(barIdx, 0.0));
    float bandHeight = 0.03 + bandHash * 0.05;
    // Bass-heavy bars on left, treble on right
    float bassInfluence = max(0.0, 1.0 - barIdx / 4.0);
    float trebleInfluence = max(0.0, (barIdx - 3.0) / 4.0);
    bandHeight += u_audioBass * 0.08 * bassInfluence;
    bandHeight += u_audioEnergy * 0.05 * trebleInfluence;
    // Pulse
    bandHeight += sin(u_time * 3.0 + barIdx * 0.7) * 0.01;

    if (uv.y < bandHeight) {
      float barGrad = uv.y / bandHeight;
      vec3 barColor = palette(u_colorShift + barIdx / 8.0 * u_colorCycles);
      barColor *= (0.5 + barGrad * 0.8);
      // Glow at bar top
      float topGlow = exp(-abs(uv.y - bandHeight) * 80.0);
      barColor += u_glowColor * topGlow * 2.0;

      color = mix(color, barColor, barWidth * 0.8);
    }
  }

  // Global audio-reactive brightness
  color *= 1.0 + u_audioEnergy * 0.2;

  gl_FragColor = vec4(color, 1.0);
}
