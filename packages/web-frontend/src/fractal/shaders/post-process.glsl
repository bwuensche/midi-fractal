precision mediump float;

varying vec2 v_uv;

uniform sampler2D u_scene;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_bloomIntensity;
uniform float u_vignetteStrength;
uniform float u_chromaticAmount;
uniform float u_audioBass;
uniform float u_audioEnergy;

// Visual transition uniforms
uniform vec3 u_flashColor;
uniform float u_flashIntensity;
uniform vec2 u_rippleCenter;
uniform float u_rippleAmount;

// Symmetry uniforms
uniform int u_symmetryMode;    // 0=off, 1=horiz, 2=vert, 3=radial-4, 4=radial-6, 5=radial-8
uniform float u_symmetryAmount; // 0-1 blend

// Gravity well uniforms (A1: Mouse/Touch Gravity Well)
uniform vec2 u_gravityPoint;    // Normalized 0-1 screen position
uniform float u_gravityStrength; // 0-1 displacement strength

// Beat shatter uniforms (A2: Beat Shatter)
uniform float u_shatterAmount;  // 0-1, exponentially decaying on beats

// Simple pseudo-random for film grain
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = v_uv;

  // ── Symmetry Mirror ────────────────────────────────────
  if (u_symmetryMode > 0 && u_symmetryAmount > 0.001) {
    vec2 sym_uv = uv;
    if (u_symmetryMode == 1) {
      // Horizontal mirror
      sym_uv.x = mix(uv.x, 1.0 - uv.x, step(0.5, uv.x));
    } else if (u_symmetryMode == 2) {
      // Vertical mirror
      sym_uv.y = mix(uv.y, 1.0 - uv.y, step(0.5, uv.y));
    } else if (u_symmetryMode >= 3) {
      // Radial symmetry: 4, 6, or 8 segments
      float segments = float(u_symmetryMode == 3 ? 4 : (u_symmetryMode == 4 ? 6 : 8));
      float angle = atan(uv.y - 0.5, uv.x - 0.5);
      float segAngle = 6.28318 / segments;
      angle = mod(angle + 3.14159, segAngle);
      if (angle > segAngle * 0.5) angle = segAngle - angle;
      float r = length(uv - 0.5);
      sym_uv = vec2(0.5) + r * vec2(cos(angle), sin(angle));
    }
    uv = mix(uv, sym_uv, u_symmetryAmount);
  }

  // ── Gravity Well Distortion ──────────────────────────
  // Pull UVs toward the pointer position, scaled by distance
  if (u_gravityStrength > 0.001) {
    vec2 toGravity = u_gravityPoint - uv;
    float gDist = length(toGravity);
    // Inverse-square falloff capped to avoid singularity
    float pull = u_gravityStrength * 0.15 / (gDist * gDist + 0.05);
    pull = min(pull, 0.08); // cap max displacement
    uv += normalize(toGravity + 0.0001) * pull;
  }

  // ── Beat Shatter ────────────────────────────────────
  // Voronoi-based screen fragmentation on beats
  if (u_shatterAmount > 0.002) {
    // Grid-based Voronoi for shard cells
    float cellScale = mix(4.0, 12.0, u_shatterAmount); // more shards at high values
    vec2 cell = floor(uv * cellScale);
    vec2 cellCenter = (cell + 0.5) / cellScale;
    // Pseudo-random offset per cell for irregular shards
    vec2 cellHash = fract(sin(vec2(
      dot(cell, vec2(127.1, 311.7)),
      dot(cell, vec2(269.5, 183.3))
    )) * 43758.5453);
    // Displace UV per-cell: each shard shifts slightly outward from center
    vec2 shardDir = cellCenter - 0.5;
    float shardMag = u_shatterAmount * 0.03 * (0.5 + cellHash.x);
    uv += shardDir * shardMag;
    // Thin edge lines between shards
    vec2 cellFract = fract(uv * cellScale);
    float edge = smoothstep(0.02, 0.05, min(cellFract.x, cellFract.y));
    edge = min(edge, smoothstep(0.02, 0.05, min(1.0 - cellFract.x, 1.0 - cellFract.y)));
    // Edge darkening is mixed in later after color sampling
  }

  // ── Ripple Distortion ─────────────────────────────────
  // Apply UV distortion before sampling to create ripple wave effect
  if (u_rippleAmount > 0.001) {
    vec2 rippleDir = uv - u_rippleCenter;
    float rippleDist = length(rippleDir);
    float wave = sin(rippleDist * 30.0 - u_time * 8.0) * u_rippleAmount * 0.02;
    wave *= exp(-rippleDist * 3.0); // fade with distance from center
    uv += normalize(rippleDir + 0.001) * wave;
  }

  vec2 texel = 1.0 / u_resolution;

  // ── Chromatic Aberration ──────────────────────────────
  // Radial RGB split scaled by distance from center + bass reactivity
  float chromatic = u_chromaticAmount * (1.0 + u_audioBass * 0.5);
  vec2 dir = uv - 0.5;
  float dist = length(dir);
  // Cap aberration offset to prevent excessive color separation at screen edges
  vec2 offset = dir * min(dist * chromatic, 0.003);

  float r = texture2D(u_scene, uv + offset).r;
  float g = texture2D(u_scene, uv).g;
  float b = texture2D(u_scene, uv - offset).b;
  vec3 color = vec3(r, g, b);

  // ── Bloom (9-tap bright pass blur) ────────────────────
  float bloom = u_bloomIntensity * (1.0 + u_audioEnergy * 0.3);
  if (bloom > 0.01) {
    vec3 blurred = vec3(0.0);
    float total = 0.0;
    // Sample in a 3x3 grid with larger step for cheap blur
    float step = 3.0;
    for (float x = -1.0; x <= 1.0; x += 1.0) {
      for (float y = -1.0; y <= 1.0; y += 1.0) {
        vec2 sampleUV = uv + vec2(x, y) * texel * step;
        vec3 s = texture2D(u_scene, sampleUV).rgb;
        // Bright pass: bloom areas above luminance threshold
        float lum = dot(s, vec3(0.299, 0.587, 0.114));
        float brightPass = smoothstep(0.35, 0.85, lum);
        float w = 1.0 - 0.3 * (abs(x) + abs(y)); // center-weighted
        blurred += s * brightPass * w;
        total += w;
      }
    }
    blurred /= total;
    color += blurred * bloom;
  }

  // ── Vignette ──────────────────────────────────────────
  float vignette = u_vignetteStrength;
  float vig = 1.0 - dist * dist * vignette * 2.0;
  vig = clamp(vig, 0.0, 1.0);
  color *= vig;

  // ── Film Grain ────────────────────────────────────────
  float grain = hash(uv * u_resolution + mod(u_time, 10.0) * 3.0) * 0.04 - 0.02;
  color += grain;

  // ── Beat Shatter Edge Lines ───────────────────────────
  if (u_shatterAmount > 0.002) {
    float cellScale2 = mix(4.0, 12.0, u_shatterAmount);
    vec2 cellFract2 = fract(uv * cellScale2);
    float edgeLine = smoothstep(0.02, 0.05, min(cellFract2.x, cellFract2.y));
    edgeLine = min(edgeLine, smoothstep(0.02, 0.05, min(1.0 - cellFract2.x, 1.0 - cellFract2.y)));
    // Dark crack lines between shards
    color *= mix(0.3, 1.0, edgeLine);
    // Bright edge glow
    color += vec3(0.8, 0.6, 0.3) * (1.0 - edgeLine) * u_shatterAmount * 0.5;
  }

  // ── Flash Overlay ─────────────────────────────────────
  // Mix toward flash color based on flash intensity
  if (u_flashIntensity > 0.001) {
    color = mix(color, u_flashColor, u_flashIntensity);
  }

  color = clamp(color, 0.0, 1.0);

  gl_FragColor = vec4(color, 1.0);
}
