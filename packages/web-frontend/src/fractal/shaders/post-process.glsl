precision mediump float;

varying vec2 v_uv;

uniform sampler2D u_scene;
uniform sampler2D u_bloom;     // Bloom level 1 (1/2 res) — tight glow
uniform sampler2D u_bloom2;    // Bloom level 2 (1/4 res) — medium spread
uniform sampler2D u_bloom3;    // Bloom level 3 (1/8 res) — wide halo
uniform sampler2D u_bloom4;    // Bloom level 4 (1/16 res) — ultra-wide atmospheric
uniform sampler2D u_feedback;  // Previous frame for motion trails
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_bloomIntensity;
uniform float u_vignetteStrength;
uniform float u_chromaticAmount;
uniform float u_audioBass;
uniform float u_audioEnergy;
uniform float u_trailAmount;       // 0=crisp, >0=dreamy motion trails
uniform float u_anamorphicStreak;  // 0=off, >0=horizontal bloom stretch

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

// Beat FX mode uniforms
uniform float u_beatPulseAmount; // 0-1, decaying brightness pulse on beats
uniform int u_beatFxMode;        // 0=none, 1=shatter, 2=pulse, 3=ripple

// Simple pseudo-random for film grain
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// ACES filmic tone mapping curve
// Maps HDR values to displayable range with natural highlight rolloff
vec3 acesToneMap(vec3 x) {
  float a = 2.51;
  float b = 0.03;
  float c = 2.43;
  float d = 0.59;
  float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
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

  // ── Beat Shatter (mode 1 only) ─────────────────────
  // Voronoi-based screen fragmentation on beats
  if (u_beatFxMode == 1 && u_shatterAmount > 0.002) {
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
  }

  // ── Beat Pulse UV (mode 2) ───────────────────────
  // Subtle zoom-from-center on beats
  if (u_beatFxMode == 2 && u_beatPulseAmount > 0.002) {
    vec2 pulseDir = uv - 0.5;
    uv -= pulseDir * u_beatPulseAmount * 0.015;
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

  // ── Motion Trails (Feedback Blending) ─────────────────
  // Blend with previous frame for dreamy persistence at low energy
  if (u_trailAmount > 0.001) {
    vec3 prev = texture2D(u_feedback, v_uv).rgb;
    color = mix(color, prev, u_trailAmount);
  }

  // ── Bloom (4-level weighted Kawase) ──────────────────────
  // Blend all 4 bloom levels for wide, cinematic glow
  float bloom = u_bloomIntensity * (1.0 + u_audioEnergy * 0.3);
  if (bloom > 0.01) {
    vec3 bloomColor = texture2D(u_bloom, uv).rgb  * 0.4
                    + texture2D(u_bloom2, uv).rgb * 0.3
                    + texture2D(u_bloom3, uv).rgb * 0.2
                    + texture2D(u_bloom4, uv).rgb * 0.1;
    color += bloomColor * bloom;
  }

  // ── Anamorphic Streak ─────────────────────────────────
  // Horizontal bloom stretch for cinematic light flares at high energy
  if (u_anamorphicStreak > 0.001) {
    vec3 streak = vec3(0.0);
    float totalWeight = 0.0;
    // Sample horizontally with exponential falloff
    for (float i = -4.0; i <= 4.0; i += 1.0) {
      float w = exp(-abs(i) * 0.5);
      vec2 sampleUV = uv + vec2(i * texel.x * 8.0, 0.0);
      vec3 s = texture2D(u_bloom, sampleUV).rgb;
      streak += s * w;
      totalWeight += w;
    }
    streak /= totalWeight;
    color += streak * u_anamorphicStreak;
  }

  // ── Vignette ──────────────────────────────────────────
  float vignette = u_vignetteStrength;
  float vig = 1.0 - dist * dist * vignette * 2.0;
  vig = clamp(vig, 0.0, 1.0);
  color *= vig;

  // ── Film Grain ────────────────────────────────────────
  float grain = hash(uv * u_resolution + mod(u_time, 10.0) * 3.0) * 0.04 - 0.02;
  color += grain;

  // ── Beat Shatter Voronoi Edge Lines (mode 1 only) ───
  if (u_beatFxMode == 1 && u_shatterAmount > 0.002) {
    float cellScale2 = mix(4.0, 12.0, u_shatterAmount);
    vec2 scaledUV = uv * cellScale2;
    vec2 baseCell = floor(scaledUV);

    // 3x3 Voronoi: find two closest cell centers for edge detection
    float d1 = 10.0; // nearest distance
    float d2 = 10.0; // second nearest
    for (int ox = -1; ox <= 1; ox++) {
      for (int oy = -1; oy <= 1; oy++) {
        vec2 neighbor = baseCell + vec2(float(ox), float(oy));
        // Pseudo-random jitter per cell for organic shapes
        vec2 jitter = fract(sin(vec2(
          dot(neighbor, vec2(127.1, 311.7)),
          dot(neighbor, vec2(269.5, 183.3))
        )) * 43758.5453) * 0.7;
        vec2 cellPt = neighbor + 0.15 + jitter;
        float d = length(scaledUV - cellPt);
        if (d < d1) { d2 = d1; d1 = d; }
        else if (d < d2) { d2 = d; }
      }
    }
    // Edge factor from difference between nearest two cells
    float voroEdge = smoothstep(0.0, 0.08, d2 - d1);
    // Dark crack lines between shards
    color *= mix(0.3, 1.0, voroEdge);
    // Bright edge glow
    color += vec3(0.8, 0.6, 0.3) * (1.0 - voroEdge) * u_shatterAmount * 0.5;
  }

  // ── Beat Pulse Brightness (mode 2) ──────────────────
  if (u_beatFxMode == 2 && u_beatPulseAmount > 0.002) {
    color += color * u_beatPulseAmount * 0.15;
  }

  // ── Flash Overlay ─────────────────────────────────────
  // Mix toward flash color based on flash intensity
  if (u_flashIntensity > 0.001) {
    color = mix(color, u_flashColor, u_flashIntensity);
  }

  // ── ACES Tone Mapping ─────────────────────────────────
  // Filmic response curve for natural HDR handling
  color = acesToneMap(color);

  gl_FragColor = vec4(color, 1.0);
}
