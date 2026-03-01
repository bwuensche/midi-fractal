precision mediump float;
varying vec2 v_uv;
uniform sampler2D u_texture;
uniform vec2 u_texelSize;
uniform float u_offset; // Kawase offset (increases per pass)

void main() {
  vec2 uv = v_uv;
  float off = u_offset;

  // Kawase blur: sample 4 corners offset from center
  vec3 color = vec3(0.0);
  color += texture2D(u_texture, uv + vec2(-off, -off) * u_texelSize).rgb;
  color += texture2D(u_texture, uv + vec2( off, -off) * u_texelSize).rgb;
  color += texture2D(u_texture, uv + vec2(-off,  off) * u_texelSize).rgb;
  color += texture2D(u_texture, uv + vec2( off,  off) * u_texelSize).rgb;
  color *= 0.25;

  gl_FragColor = vec4(color, 1.0);
}
