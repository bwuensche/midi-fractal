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

    // Physics
    vel += u_gravity * u_dt;
    vel *= u_damping;

    // Curl noise turbulence (audio-reactive)
    vec2 curl = curlNoise(pos * 3.0 + u_time * 0.1);
    vel += curl * u_turbulence * u_dt;

    // Bass attraction toward center
    vec2 toCenter = vec2(0.5) - pos;
    vel += toCenter * u_audioBass * 0.5 * u_dt;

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
