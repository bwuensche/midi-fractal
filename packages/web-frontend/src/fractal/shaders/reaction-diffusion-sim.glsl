precision highp float;

uniform sampler2D u_state;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_juliaC;  // .x = feed rate, .y = kill rate
uniform float u_audioBass;
uniform float u_audioEnergy;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 texel = 1.0 / u_resolution;

  // Read current state: R = chemical A, G = chemical B
  vec4 state = texture2D(u_state, uv);
  float A = state.r;
  float B = state.g;

  // 9-point Laplacian stencil for diffusion
  // Center weight = -1, adjacent = 0.2, diagonals = 0.05
  float lapA = 0.0;
  float lapB = 0.0;

  // Cardinal neighbors (weight 0.2 each)
  vec4 sT = texture2D(u_state, uv + vec2( 0.0,  1.0) * texel);
  vec4 sB = texture2D(u_state, uv + vec2( 0.0, -1.0) * texel);
  vec4 sL = texture2D(u_state, uv + vec2(-1.0,  0.0) * texel);
  vec4 sR = texture2D(u_state, uv + vec2( 1.0,  0.0) * texel);

  lapA += (sT.r + sB.r + sL.r + sR.r) * 0.2;
  lapB += (sT.g + sB.g + sL.g + sR.g) * 0.2;

  // Diagonal neighbors (weight 0.05 each)
  vec4 sTL = texture2D(u_state, uv + vec2(-1.0,  1.0) * texel);
  vec4 sTR = texture2D(u_state, uv + vec2( 1.0,  1.0) * texel);
  vec4 sBL = texture2D(u_state, uv + vec2(-1.0, -1.0) * texel);
  vec4 sBR = texture2D(u_state, uv + vec2( 1.0, -1.0) * texel);

  lapA += (sTL.r + sTR.r + sBL.r + sBR.r) * 0.05;
  lapB += (sTL.g + sTR.g + sBL.g + sBR.g) * 0.05;

  // Subtract center contribution: total neighbor weight = 4*0.2 + 4*0.05 = 1.0
  lapA -= A;
  lapB -= B;

  // Diffusion coefficients
  float Da = 1.0;
  float Db = 0.5;

  // Feed and kill rates from u_juliaC
  // Map to reasonable Gray-Scott parameter ranges
  float f = 0.02 + u_juliaC.x * 0.04; // feed rate ~0.02-0.06
  float k = 0.04 + u_juliaC.y * 0.02; // kill rate ~0.04-0.06

  // Audio energy modulates feed rate slightly for reactivity
  f += u_audioEnergy * 0.005;

  // Gray-Scott reaction-diffusion equations
  float ABB = A * B * B;
  float dA = Da * lapA - ABB + f * (1.0 - A);
  float dB = Db * lapB + ABB - (f + k) * B;

  // Euler integration step (dt=1.0 is unstable for Gray-Scott; use smaller step)
  float dt = 0.8;
  float newA = A + dA * dt;
  float newB = B + dB * dt;

  // Beat-triggered perturbation: inject chemical B scaled by bass strength
  float injectStrength = max(0.0, u_audioBass - 0.3) / 0.7;
  if (injectStrength > 0.0) {
    // Create injection points based on time
    float t = u_time * 0.5;
    vec2 injectPos1 = vec2(0.5 + 0.3 * sin(t), 0.5 + 0.3 * cos(t * 1.3));
    vec2 injectPos2 = vec2(0.5 + 0.25 * cos(t * 0.7), 0.5 + 0.25 * sin(t * 1.1));
    vec2 injectPos3 = vec2(0.5 + 0.2 * sin(t * 1.5 + 2.0), 0.5 + 0.2 * cos(t * 0.9 + 1.0));

    float injectRadius = 0.02;
    float inject1 = smoothstep(injectRadius, 0.0, length(uv - injectPos1));
    float inject2 = smoothstep(injectRadius, 0.0, length(uv - injectPos2));
    float inject3 = smoothstep(injectRadius, 0.0, length(uv - injectPos3));

    float inject = max(max(inject1, inject2), inject3);
    newB = max(newB, inject * injectStrength);
  }

  // Clamp to valid range
  newA = clamp(newA, 0.0, 1.0);
  newB = clamp(newB, 0.0, 1.0);

  gl_FragColor = vec4(newA, newB, 0.0, 1.0);
}
