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
uniform sampler2D u_state;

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

  // Read simulation state
  vec4 state = texture2D(u_state, uv);
  float A = state.r;
  float B = state.g;

  // Map chemical concentrations through palette
  float concentration = clamp(B - A * 0.5, 0.0, 1.0);
  float t = u_colorShift + concentration * u_colorCycles * 2.0;
  vec3 color = palette(t);

  // Gradient-based edge detection for structural glow
  vec2 texel = 1.0 / u_resolution;
  float bRight = texture2D(u_state, uv + vec2(texel.x, 0.0)).g;
  float bUp    = texture2D(u_state, uv + vec2(0.0, texel.y)).g;
  float gradient = length(vec2(bRight - B, bUp - B)) / texel.x;

  // Glow at pattern edges
  float edgeFactor = smoothstep(0.5, 3.0, gradient);
  float glowPulse = 1.0 + 0.08 * sin(u_time * 0.2 + B * 5.0);
  float bassGlow = 1.0 + u_audioBass * 1.5;
  color += u_glowColor * edgeFactor * 0.7 * glowPulse * bassGlow;

  // Low-B regions blend toward interior color
  float interiorBlend = smoothstep(0.3, 0.0, B);
  color = mix(color, u_interiorColor, interiorBlend * 0.5);

  // Energy-reactive brightness boost
  color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

  gl_FragColor = vec4(color, 1.0);
}
