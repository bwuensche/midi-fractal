precision highp float;

varying float v_life;
varying float v_instrument;
varying float v_size;
varying vec3 v_color;
varying float v_shape;

uniform float u_time;

void main() {
  vec2 center = gl_PointCoord - 0.5;
  float dist = length(center);

  float alpha;
  float shape = floor(v_shape + 0.5);

  if (shape < 0.5) {
    // Circle (0) — soft circle with glow
    alpha = smoothstep(0.5, 0.2, dist);
    alpha += exp(-dist * 4.0) * 0.5;
  } else if (shape < 1.5) {
    // Diamond (1) — L1 norm (Manhattan distance)
    float d = abs(center.x) + abs(center.y);
    alpha = smoothstep(0.5, 0.2, d);
    alpha += exp(-d * 4.0) * 0.5;
  } else if (shape < 2.5) {
    // Star (2) — 5-pointed star using polar coordinates
    float angle = atan(center.y, center.x);
    float r = length(center);
    float star = cos(angle * 5.0) * 0.12 + 0.32;
    alpha = smoothstep(star, star - 0.12, r);
    alpha += exp(-r * 5.0) * 0.6;
  } else {
    // Spark (3) — elongated vertical ellipse
    float ex = center.x * 2.5;
    float ey = center.y * 1.0;
    float ed = length(vec2(ex, ey));
    alpha = smoothstep(0.5, 0.15, ed);
    alpha += exp(-ed * 3.0) * 0.4;
  }

  alpha *= v_life; // Fade with life
  if (alpha < 0.01) discard;

  // Per-instrument color with life-based brightness
  vec3 color = v_color;
  color *= 0.7 + 0.3 * v_life; // Brighter when young

  gl_FragColor = vec4(color * alpha, alpha);
}
