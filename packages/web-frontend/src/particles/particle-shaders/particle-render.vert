attribute float a_index;

uniform sampler2D u_particles;
uniform vec2 u_texSize;
uniform float u_pointScale;
uniform vec3 u_instrumentColors[38];
uniform float u_instrumentShapes[38];

varying float v_life;
varying float v_instrument;
varying float v_size;
varying vec3 v_color;
varying float v_shape;

void main() {
  // Calculate UV for this particle in the data texture
  float col = mod(a_index, u_texSize.x);
  float row = floor(a_index / u_texSize.x);
  vec2 posUV = vec2((col + 0.5) / u_texSize.x, (row + 0.5) / (u_texSize.y * 2.0));
  vec2 metaUV = vec2(posUV.x, posUV.y + 0.5);

  vec4 posData = texture2D(u_particles, posUV);
  vec4 metaData = texture2D(u_particles, metaUV);

  vec2 pos = posData.rg;
  float life = metaData.r;
  float initialLife = metaData.g;
  float instrument = metaData.b;
  float size = metaData.a;

  v_life = life / max(initialLife, 0.01);
  v_instrument = instrument;
  v_size = size;

  // Look up per-instrument color and shape (loop required for WebGL 1.0 compatibility)
  int instIdx = int(clamp(floor(instrument * 37.0 + 0.5), 0.0, 37.0));
  v_color = u_instrumentColors[0];
  v_shape = u_instrumentShapes[0];
  for (int i = 1; i < 38; i++) {
    if (i == instIdx) {
      v_color = u_instrumentColors[i];
      v_shape = u_instrumentShapes[i];
    }
  }

  // Convert 0-1 position to clip space (-1 to 1)
  vec2 clipPos = pos * 2.0 - 1.0;

  gl_Position = vec4(clipPos, 0.0, 1.0);
  gl_PointSize = size * u_pointScale * v_life; // Shrink as life fades

  // Hide dead particles
  if (life <= 0.0) {
    gl_Position = vec4(-2.0, -2.0, 0.0, 1.0);
    gl_PointSize = 0.0;
  }
}
