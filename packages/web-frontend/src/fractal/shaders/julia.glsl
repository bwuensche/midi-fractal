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

vec3 cosmicPalette(float t) {
  t = fract(t);
  vec3 c0 = vec3(0.035, 0.045, 0.16);
  vec3 c1 = vec3(0.08, 0.2, 0.6);
  vec3 c2 = vec3(0.35, 0.15, 0.55);
  vec3 c3 = vec3(0.85, 0.7, 0.22);
  vec3 c4 = vec3(1.0, 1.0, 1.0);
  vec3 c5 = vec3(0.035, 0.045, 0.16);

  vec3 color;
  if (t < 0.2) {
    color = mix(c0, c1, t / 0.2);
  } else if (t < 0.35) {
    color = mix(c1, c2, (t - 0.2) / 0.15);
  } else if (t < 0.55) {
    color = mix(c2, c3, (t - 0.35) / 0.2);
  } else if (t < 0.75) {
    color = mix(c3, c4, (t - 0.55) / 0.2);
  } else {
    color = mix(c4, c5, (t - 0.75) / 0.25);
  }

  float luminance = dot(color, vec3(0.299, 0.587, 0.114));
  color += smoothstep(0.8, 1.0, luminance) * vec3(0.12, 0.08, 0.18);

  return color;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 z = u_center + (uv - 0.5) * vec2(aspect, 1.0) / u_zoom;

  int iterations = 0;
  float minDist = 1000.0;

  for (int i = 0; i < 500; i++) {
    if (i >= u_maxIterations) break;
    float x = z.x * z.x - z.y * z.y + u_juliaC.x;
    float y = 2.0 * z.x * z.y + u_juliaC.y;
    z = vec2(x, y);
    float d = abs(length(z) - 1.0);
    minDist = min(minDist, d);
    if (dot(z, z) > 4.0) break;
    iterations++;
  }

  float timeShift = sin(u_time * 0.1) * 0.05;

  if (iterations >= u_maxIterations) {
    vec3 interior = vec3(
      0.02 + abs(z.x) * 0.01,
      0.03 + abs(z.y) * 0.01,
      0.08 + length(z) * 0.02
    );
    float pulse = 0.5 + 0.5 * sin(u_time * 0.15 + length(z) * 2.0);
    interior += vec3(0.005, 0.003, 0.015) * pulse;
    gl_FragColor = vec4(interior, 1.0);
  } else {
    float smoothIter = float(iterations) + 1.0 - log(log(length(z))) / log(2.0);
    float t = u_colorShift + smoothIter * u_colorCycles * 0.01 + timeShift;
    vec3 color = cosmicPalette(t);

    float trap = exp(-minDist * 4.0);
    vec3 trapColor = cosmicPalette(t + 0.3 + timeShift);
    color = mix(color, trapColor, trap * 0.35);

    float maxF = float(u_maxIterations);
    float edgeFactor = smoothstep(0.6, 0.95, smoothIter / maxF);
    float glowPulse = 1.0 + 0.08 * sin(u_time * 0.2 + smoothIter * 0.5);
    color += vec3(0.12, 0.08, 0.2) * edgeFactor * 0.7 * glowPulse;

    color *= 1.05;

    gl_FragColor = vec4(color, 1.0);
  }
}
