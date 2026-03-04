precision highp float;

uniform sampler2D u_particles;
uniform vec2 u_resolution;
uniform float u_dt;
uniform float u_time;
uniform float u_audioBass;
uniform float u_audioEnergy;
uniform vec2 u_gravity;
uniform float u_damping;
uniform float u_turbulence;

// Per-instrument physics (38 instruments)
// x = gravity multiplier, y = damping
uniform vec3 u_instPhysics[38];

// 8 bark-scale perceptual frequency bands
uniform vec4 u_bands;     // bands 0-3: sub-bass, bass, low-mid, mid
uniform vec4 u_bandsHigh; // bands 4-7: upper-mid, presence, brilliance, air

// Simple hash for noise
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec2 curlNoise(vec2 p) {
  float eps = 0.01;
  float n1 = hash(p + vec2(eps, 0.0));
  float n2 = hash(p - vec2(eps, 0.0));
  float n3 = hash(p + vec2(0.0, eps));
  float n4 = hash(p - vec2(0.0, eps));
  return vec2(n3 - n4, -(n1 - n2)) / (2.0 * eps);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;

  // Bottom half = position/velocity, top half = metadata
  if (uv.y < 0.5) {
    // Position/velocity row
    vec4 data = texture2D(u_particles, uv);
    vec2 pos = data.rg;
    vec2 vel = data.ba;

    // Read metadata from corresponding top half
    vec2 metaUV = vec2(uv.x, uv.y + 0.5);
    vec4 meta = texture2D(u_particles, metaUV);
    float life = meta.r;

    if (life <= 0.0) {
      gl_FragColor = data; // Dead particle, no update
      return;
    }

    // Per-instrument physics lookup (loop required for WebGL 1.0 compatibility)
    int instIdx = int(clamp(floor(meta.b * 37.0 + 0.5), 0.0, 37.0));
    vec3 physics = u_instPhysics[0];
    for (int i = 1; i < 38; i++) {
      if (i == instIdx) physics = u_instPhysics[i];
    }
    float instGravity = physics.x;
    float instDamping = physics.y;

    // Physics with per-instrument gravity and damping
    vel += vec2(0.0, -instGravity) * u_dt;
    vel *= instDamping;

    // Curl noise turbulence (audio-reactive via mid band)
    vec2 curl = curlNoise(pos * 3.0 + u_time * 0.1);
    vel += curl * u_turbulence * u_dt;

    // ── Per-frequency band forces ──
    vec2 toCenter = vec2(0.5) - pos;
    float distToCenter = length(toCenter);
    vec2 dirToCenter = distToCenter > 0.001 ? toCenter / distToCenter : vec2(0.0);

    // Sub-bass (band 0) → strong radial gravity toward center
    vel += dirToCenter * u_bands.x * 0.8 * u_dt;

    // Bass (band 1) → existing bass gravity (attraction)
    vel += toCenter * u_bands.y * 0.5 * u_dt;

    // Low-mid (band 2) → slow orbital force (perpendicular to center direction)
    vec2 orbital = vec2(-dirToCenter.y, dirToCenter.x);
    vel += orbital * u_bands.z * 0.4 * u_dt;

    // Mid (band 3) → additional turbulence
    vec2 curl2 = curlNoise(pos * 5.0 + u_time * 0.2);
    vel += curl2 * u_bands.w * 0.3 * u_dt;

    // Upper-mid (band 4) → fast turbulence at higher frequency
    vec2 curl3 = curlNoise(pos * 8.0 + u_time * 0.5);
    vel += curl3 * u_bandsHigh.x * 0.4 * u_dt;

    // Presence (band 5) → outward radial burst
    vel -= dirToCenter * u_bandsHigh.y * 0.6 * u_dt;

    // Brilliance (band 6) → sparkle (pseudo-random position jitter)
    float sparkle = hash(pos + u_time) * 2.0 - 1.0;
    float sparkle2 = hash(pos.yx + u_time * 1.3) * 2.0 - 1.0;
    vel += vec2(sparkle, sparkle2) * u_bandsHigh.z * 0.3 * u_dt;

    // Air (band 7) → upward drift
    vel += vec2(0.0, 1.0) * u_bandsHigh.w * 0.5 * u_dt;

    // Update position
    pos += vel * u_dt;

    // Wrap around
    pos = fract(pos);

    gl_FragColor = vec4(pos, vel);
  } else {
    // Metadata row: decay life
    vec4 meta = texture2D(u_particles, uv);
    float life = meta.r - u_dt / max(meta.g, 0.1);
    gl_FragColor = vec4(max(life, 0.0), meta.g, meta.b, meta.a);
  }
}
