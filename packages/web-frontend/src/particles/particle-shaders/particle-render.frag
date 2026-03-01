precision highp float;

varying float v_life;
varying float v_instrument;
varying float v_size;

uniform vec3 u_baseColor;
uniform float u_time;

void main() {
  vec2 center = gl_PointCoord - 0.5;
  float dist = length(center);

  // Soft circle with glow
  float alpha = smoothstep(0.5, 0.2, dist);
  alpha *= v_life; // Fade with life

  // Add inner glow
  float glow = exp(-dist * 4.0) * 0.5;
  alpha += glow * v_life;

  if (alpha < 0.01) discard;

  // Color varies slightly with instrument and life
  vec3 color = u_baseColor;
  color += 0.2 * sin(v_instrument * 2.399 + u_time);
  color *= 0.7 + 0.3 * v_life; // Brighter when young

  gl_FragColor = vec4(color * alpha, alpha);
}
