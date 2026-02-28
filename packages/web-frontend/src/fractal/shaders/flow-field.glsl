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

// Scalar noise field with bass-driven turbulence and time animation
float scalarField(vec2 p) {
  float turbulence = u_audioBass * 0.5;
  vec2 warp = vec2(
    fbm(p + vec2(u_time * 0.05, 0.0)),
    fbm(p + vec2(0.0, u_time * 0.05))
  ) * turbulence;
  return fbm(p + warp + u_time * 0.03);
}

// Curl noise: perpendicular gradient of scalar field
vec2 curlNoise(vec2 p) {
  float eps = 0.01;
  float n  = scalarField(p);
  float nx = scalarField(p + vec2(eps, 0.0));
  float ny = scalarField(p + vec2(0.0, eps));

  // Curl = (-dF/dy, dF/dx)
  float dFdx = (nx - n) / eps;
  float dFdy = (ny - n) / eps;

  // Add directional bias from u_juliaC
  return vec2(-dFdy, dFdx) + u_juliaC * 0.3;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = u_center + (uv - 0.5) * vec2(aspect, 1.0) / u_zoom;

  // Number of streamline steps: min(40, maxIter/5)
  int maxSteps = 40;
  // We compute this as a clamped value
  // In WebGL 1.0 we must compare in the loop
  int iterDiv5 = u_maxIterations / 5;
  if (iterDiv5 < 1) iterDiv5 = 1;

  // Trace streamline from this pixel
  vec2 pos = p;
  float stepSize = 0.02 / u_zoom;
  float accumulatedVelocity = 0.0;
  float accumulatedField = 0.0;

  for (int i = 0; i < 40; i++) {
    if (i >= iterDiv5) break;

    vec2 vel = curlNoise(pos);
    float speed = length(vel);
    accumulatedVelocity += speed;

    // Sample the scalar field along the streamline
    accumulatedField += scalarField(pos);

    // Advance position along flow
    pos += normalize(vel + vec2(0.001)) * stepSize;
  }

  // Normalize accumulated values
  float steps = min(float(iterDiv5), 40.0);
  steps = max(steps, 1.0);
  float avgVelocity = accumulatedVelocity / steps;
  float avgField = accumulatedField / steps;

  // Map through palette
  float t = u_colorShift + avgField * u_colorCycles * 2.0;
  vec3 color = palette(t);

  // Velocity controls brightness/saturation
  float intensity = smoothstep(0.0, 2.0, avgVelocity);
  color *= 0.5 + intensity * 0.8;

  // Streamline convergence glow
  float convergence = abs(avgVelocity - scalarField(p) * 2.0);
  float glowPulse = 1.0 + 0.1 * sin(u_time * 0.2);
  float bassGlow = 1.0 + u_audioBass * 1.5;
  color += u_glowColor * smoothstep(0.5, 1.5, convergence) * 0.5 * glowPulse * bassGlow;

  // Low-velocity regions blend toward interior color
  float interiorBlend = smoothstep(0.5, 0.0, avgVelocity);
  color = mix(color, u_interiorColor, interiorBlend * 0.5);

  // Energy-reactive brightness boost
  color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

  gl_FragColor = vec4(color, 1.0);
}
