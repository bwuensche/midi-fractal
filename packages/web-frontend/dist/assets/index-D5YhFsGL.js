var Va=Object.defineProperty;var qa=(r,t,e)=>t in r?Va(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e;var v=(r,t,e)=>qa(r,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const i of s)if(i.type==="childList")for(const o of i.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function e(s){const i={};return s.integrity&&(i.integrity=s.integrity),s.referrerPolicy&&(i.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?i.credentials="include":s.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function n(s){if(s.ep)return;s.ep=!0;const i=e(s);fetch(s.href,i)}})();var kn=`attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`,Ua=`precision highp float;

varying vec2 v_uv;

uniform vec2 u_resolution;
uniform vec2 u_center;
uniform float u_zoom;
uniform int u_maxIterations;
uniform float u_colorShift;
uniform float u_colorCycles;
uniform float u_time;
uniform vec3 u_palette[6];
uniform vec3 u_interiorColor;
uniform vec3 u_glowColor;
uniform float u_audioBass;
uniform float u_audioEnergy;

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
  float aspect = u_resolution.x / u_resolution.y;
  vec2 c = u_center + (uv - 0.5) * vec2(aspect, 1.0) / u_zoom;

  vec2 z = vec2(0.0);
  int iterations = 0;
  float minDist = 1000.0;

  for (int i = 0; i < 300; i++) {
    if (i >= u_maxIterations) break;
    float x = z.x * z.x - z.y * z.y + c.x;
    float y = 2.0 * z.x * z.y + c.y;
    z = vec2(x, y);
    float d = abs(length(z) - 1.0);
    minDist = min(minDist, d);
    if (dot(z, z) > 4.0) break;
    iterations++;
  }

  float timeShift = sin(u_time * 0.1) * 0.05;

  if (iterations >= u_maxIterations) {
    vec3 interior = vec3(
      u_interiorColor.r + abs(z.x) * 0.01,
      u_interiorColor.g + abs(z.y) * 0.01,
      u_interiorColor.b + length(z) * 0.02
    );
    float pulse = 0.5 + 0.5 * sin(u_time * 0.15 + length(z) * 2.0);
    interior += vec3(0.005, 0.003, 0.015) * pulse;
    
    interior += u_interiorColor * u_audioEnergy * 0.4 * (0.5 + 0.5 * sin(u_time * 2.0 + length(z) * 3.0));
    gl_FragColor = vec4(clamp(interior, vec3(0.0), vec3(1.0)), 1.0);
  } else {
    
    float len = max(length(z), 1.001);
    float smoothIter = float(iterations) + 1.0 - log(log(len)) / log(2.0);
    float t = u_colorShift + smoothIter * u_colorCycles * 0.01 + timeShift;
    vec3 color = palette(t);

    float trap = exp(-minDist * 4.0);
    vec3 trapColor = palette(t + 0.3 + timeShift);
    color = mix(color, trapColor, trap * 0.35);

    float maxF = float(u_maxIterations);
    float edgeFactor = smoothstep(0.6, 0.95, clamp(smoothIter / maxF, 0.0, 1.0));
    float glowPulse = 1.0 + 0.08 * sin(u_time * 0.2 + smoothIter * 0.5);
    
    float bassGlow = 1.0 + u_audioBass * 1.5;
    color += u_glowColor * edgeFactor * 0.7 * glowPulse * bassGlow;

    
    color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

    gl_FragColor = vec4(color, 1.0);
  }
}`,za=`precision highp float;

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
  float aspect = u_resolution.x / u_resolution.y;
  vec2 z = u_center + (uv - 0.5) * vec2(aspect, 1.0) / u_zoom;

  int iterations = 0;
  float minDist = 1000.0;

  for (int i = 0; i < 300; i++) {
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
      u_interiorColor.r + abs(z.x) * 0.01,
      u_interiorColor.g + abs(z.y) * 0.01,
      u_interiorColor.b + length(z) * 0.02
    );
    float pulse = 0.5 + 0.5 * sin(u_time * 0.15 + length(z) * 2.0);
    interior += vec3(0.005, 0.003, 0.015) * pulse;
    
    interior += u_interiorColor * u_audioEnergy * 0.4 * (0.5 + 0.5 * sin(u_time * 2.0 + length(z) * 3.0));
    gl_FragColor = vec4(clamp(interior, vec3(0.0), vec3(1.0)), 1.0);
  } else {
    
    float len = max(length(z), 1.001);
    float smoothIter = float(iterations) + 1.0 - log(log(len)) / log(2.0);
    float t = u_colorShift + smoothIter * u_colorCycles * 0.01 + timeShift;
    vec3 color = palette(t);

    float trap = exp(-minDist * 4.0);
    vec3 trapColor = palette(t + 0.3 + timeShift);
    color = mix(color, trapColor, trap * 0.35);

    float maxF = float(u_maxIterations);
    float edgeFactor = smoothstep(0.6, 0.95, clamp(smoothIter / maxF, 0.0, 1.0));
    float glowPulse = 1.0 + 0.08 * sin(u_time * 0.2 + smoothIter * 0.5);
    
    float bassGlow = 1.0 + u_audioBass * 1.5;
    color += u_glowColor * edgeFactor * 0.7 * glowPulse * bassGlow;

    
    color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

    gl_FragColor = vec4(color, 1.0);
  }
}`,ja=`precision highp float;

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

#ifndef NOISE_COMMON
#define NOISE_COMMON

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 hash22(vec2 p) {
  vec3 q = fract(p.xyx * vec3(123.34, 234.34, 345.65));
  q += dot(q, q.yzx + 45.32);
  return fract(vec2(q.x * q.y, q.y * q.z));
}

float noise2d(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  float a = hash21(i + vec2(0.0, 0.0));
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise2d(p * frequency);
    frequency *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

#endif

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

float fbmOctaves(vec2 p, int octaves) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 6; i++) {
    if (i >= octaves) break;
    value += amplitude * noise2d(p * frequency);
    frequency *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = u_center + (uv - 0.5) * vec2(aspect, 1.0) / u_zoom;

  
  int octaves = 2;
  for (int i = 3; i <= 6; i++) {
    if (u_maxIterations >= i * 50) octaves = i;
  }

  
  float warpStrength = length(u_juliaC) * 2.0 + 0.5;

  
  warpStrength += u_audioBass * 1.5;

  float t1 = u_time * 0.08;

  
  vec2 q = vec2(
    fbmOctaves(p + vec2(0.0, 0.0) + t1, octaves),
    fbmOctaves(p + vec2(5.2, 1.3) + t1, octaves)
  );

  
  vec2 r = vec2(
    fbmOctaves(p + warpStrength * q + vec2(1.7, 9.2) + t1 * 0.7, octaves),
    fbmOctaves(p + warpStrength * q + vec2(8.3, 2.8) + t1 * 0.7, octaves)
  );

  
  float n = fbmOctaves(p + warpStrength * r, octaves);

  
  float t = u_colorShift + n * u_colorCycles;
  vec3 color = palette(t);

  
  float eps = max(0.01 / u_zoom, 1e-5);
  float nx = fbmOctaves(p + warpStrength * r + vec2(eps, 0.0), octaves);
  float ny = fbmOctaves(p + warpStrength * r + vec2(0.0, eps), octaves);
  float ridge = clamp(length(vec2(nx - n, ny - n)) / eps, 0.0, 4.0);

  
  float glowPulse = 1.0 + 0.1 * sin(u_time * 0.2);
  float bassGlow = 1.0 + u_audioBass * 1.5;
  float ridgeGlow = smoothstep(0.5, 2.0, ridge);
  color += u_glowColor * ridgeGlow * 0.6 * glowPulse * bassGlow;

  
  float interiorBlend = smoothstep(0.2, 0.6, length(r - q));
  color = mix(color, u_interiorColor, interiorBlend * 0.3);

  
  color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

  gl_FragColor = vec4(color, 1.0);
}`,Wa=`precision highp float;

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

#ifndef NOISE_COMMON
#define NOISE_COMMON

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 hash22(vec2 p) {
  vec3 q = fract(p.xyx * vec3(123.34, 234.34, 345.65));
  q += dot(q, q.yzx + 45.32);
  return fract(vec2(q.x * q.y, q.y * q.z));
}

float noise2d(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  float a = hash21(i + vec2(0.0, 0.0));
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise2d(p * frequency);
    frequency *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

#endif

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
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = u_center + (uv - 0.5) * vec2(aspect, 1.0) / u_zoom;

  
  vec2 scaledP = p * 4.0;
  vec2 cellI = floor(scaledP);
  vec2 cellF = fract(scaledP);

  float d1 = 100.0; 
  float d2 = 100.0; 
  float cellHash = 0.0; 

  
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 neighbor = vec2(float(x), float(y));
      vec2 offset = hash22(cellI + neighbor);

      
      offset = 0.5 + 0.5 * sin(u_time * 0.3 + offset * 6.2831853 + u_juliaC.x * 2.0);

      vec2 diff = neighbor + offset - cellF;
      float dist = length(diff);

      if (dist < d1) {
        d2 = d1;
        d1 = dist;
        cellHash = hash21(cellI + neighbor);
      } else if (dist < d2) {
        d2 = dist;
      }
    }
  }

  
  float edge = d2 - d1;

  
  float t = u_colorShift + cellHash * u_colorCycles;
  vec3 cellColor = palette(t);

  
  float interiorFade = smoothstep(0.0, 0.5, d1);
  cellColor = mix(cellColor, u_interiorColor, interiorFade * 0.4);

  
  float edgeGlow = smoothstep(0.15, 0.0, edge);
  float bassGlow = 1.0 + u_audioBass * 2.0;
  float glowPulse = 1.0 + 0.1 * sin(u_time * 0.25 + cellHash * 6.28);
  cellColor += u_glowColor * edgeGlow * bassGlow * glowPulse * 0.8;

  
  cellColor = clamp(cellColor * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

  gl_FragColor = vec4(cellColor, 1.0);
}`,$a=`precision highp float;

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

#ifndef NOISE_COMMON
#define NOISE_COMMON

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 hash22(vec2 p) {
  vec3 q = fract(p.xyx * vec3(123.34, 234.34, 345.65));
  q += dot(q, q.yzx + 45.32);
  return fract(vec2(q.x * q.y, q.y * q.z));
}

float noise2d(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  float a = hash21(i + vec2(0.0, 0.0));
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise2d(p * frequency);
    frequency *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

#endif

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

float scalarField(vec2 p) {
  float turbulence = u_audioBass * 0.5;
  vec2 warp = vec2(
    fbm(p + vec2(u_time * 0.05, 0.0)),
    fbm(p + vec2(0.0, u_time * 0.05))
  ) * turbulence;
  return fbm(p + warp + u_time * 0.03);
}

vec2 curlNoise(vec2 p) {
  float eps = 0.01;
  float n  = scalarField(p);
  float nx = scalarField(p + vec2(eps, 0.0));
  float ny = scalarField(p + vec2(0.0, eps));

  
  float dFdx = (nx - n) / eps;
  float dFdy = (ny - n) / eps;

  
  return vec2(-dFdy, dFdx) + u_juliaC * 0.3;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = u_center + (uv - 0.5) * vec2(aspect, 1.0) / u_zoom;

  
  int maxSteps = 40;
  
  
  int iterDiv5 = u_maxIterations / 5;
  if (iterDiv5 < 1) iterDiv5 = 1;

  
  vec2 pos = p;
  float stepSize = 0.02 / u_zoom;
  float accumulatedVelocity = 0.0;
  float accumulatedField = 0.0;

  for (int i = 0; i < 40; i++) {
    if (i >= iterDiv5) break;

    vec2 vel = curlNoise(pos);
    float speed = length(vel);
    accumulatedVelocity += speed;

    
    accumulatedField += scalarField(pos);

    
    pos += normalize(vel + vec2(0.001)) * stepSize;
  }

  
  float steps = min(float(iterDiv5), 40.0);
  steps = max(steps, 1.0);
  float avgVelocity = accumulatedVelocity / steps;
  float avgField = accumulatedField / steps;

  
  float t = u_colorShift + avgField * u_colorCycles * 2.0;
  vec3 color = palette(t);

  
  float intensity = smoothstep(0.0, 2.0, avgVelocity);
  color *= 0.5 + intensity * 0.8;

  
  float convergence = abs(avgVelocity - scalarField(p) * 2.0);
  float glowPulse = 1.0 + 0.1 * sin(u_time * 0.2);
  float bassGlow = 1.0 + u_audioBass * 1.5;
  color += u_glowColor * smoothstep(0.5, 1.5, convergence) * 0.5 * glowPulse * bassGlow;

  
  float interiorBlend = smoothstep(0.5, 0.0, avgVelocity);
  color = mix(color, u_interiorColor, interiorBlend * 0.5);

  
  color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

  gl_FragColor = vec4(color, 1.0);
}`,Ga=`precision highp float;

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

#ifndef NOISE_COMMON
#define NOISE_COMMON

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 hash22(vec2 p) {
  vec3 q = fract(p.xyx * vec3(123.34, 234.34, 345.65));
  q += dot(q, q.yzx + 45.32);
  return fract(vec2(q.x * q.y, q.y * q.z));
}

float noise2d(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  float a = hash21(i + vec2(0.0, 0.0));
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise2d(p * frequency);
    frequency *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

#endif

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
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  
  
  float radius = length(p);
  float angle = atan(p.y, p.x);

  
  float segments = 3.0 + float(u_maxIterations) / 25.0;
  segments = floor(clamp(segments, 3.0, 16.0));

  
  float segmentAngle = 6.2831853 / segments;
  angle = mod(angle, segmentAngle);
  
  if (angle > segmentAngle * 0.5) {
    angle = segmentAngle - angle;
  }

  
  vec2 folded = vec2(cos(angle), sin(angle)) * radius;

  
  
  vec2 texBase = folded * u_zoom + u_center;

  
  float warpAmount = length(u_juliaC) * 1.5 + 0.3;
  vec2 warpOffset = vec2(
    fbm(texBase * 3.0 + u_time * 0.05),
    fbm(texBase * 3.0 + vec2(5.2, 1.3) + u_time * 0.05)
  ) * warpAmount;

  vec2 texCoord = texBase + warpOffset;

  
  float n1 = fbm(texCoord * 2.0);
  float n2 = fbm(texCoord * 4.0 + u_time * 0.02);
  float n3 = fbm(texCoord * 8.0 + u_time * 0.01);
  float pattern = n1 * 0.45 + n2 * 0.35 + n3 * 0.2;

  
  float t = u_colorShift + pattern * u_colorCycles * 2.0;
  t += angle / segmentAngle * 0.15; 
  vec3 color = palette(t);

  
  float detail = fbm(texBase * 8.0 + vec2(u_time * 0.01));
  vec3 detailColor = palette(t + 0.3);
  color = mix(color, detailColor, detail * 0.3);

  
  float edgeDist = min(angle, segmentAngle - angle) / segmentAngle;
  float edgeGlow = exp(-edgeDist * 18.0) * 0.35;
  color += u_glowColor * edgeGlow;

  
  
  float centerGlow = exp(-radius * 4.0);
  float bassGlow = 1.0 + u_audioBass * 2.0;
  float glowPulse = 1.0 + 0.15 * sin(u_time * 0.3);
  color += u_glowColor * centerGlow * bassGlow * glowPulse * 0.7;

  
  float outerShade = smoothstep(0.1, 0.9, radius);
  color = mix(color, color * 0.7 + u_interiorColor * 0.3, outerShade * 0.3);

  
  color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

  gl_FragColor = vec4(color, 1.0);
}`,Xa=`precision highp float;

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

  
  vec4 state = texture2D(u_state, uv);
  float A = state.r;
  float B = state.g;

  
  float concentration = clamp(B - A * 0.5, 0.0, 1.0);
  float t = u_colorShift + concentration * u_colorCycles * 2.0;
  vec3 color = palette(t);

  
  vec2 texel = 1.0 / u_resolution;
  float bRight = texture2D(u_state, uv + vec2(texel.x, 0.0)).g;
  float bUp    = texture2D(u_state, uv + vec2(0.0, texel.y)).g;
  float gradient = length(vec2(bRight - B, bUp - B)) / texel.x;

  
  float edgeFactor = smoothstep(0.5, 3.0, gradient);
  float glowPulse = 1.0 + 0.08 * sin(u_time * 0.2 + B * 5.0);
  float bassGlow = 1.0 + u_audioBass * 1.5;
  color += u_glowColor * edgeFactor * 0.7 * glowPulse * bassGlow;

  
  float interiorBlend = smoothstep(0.3, 0.0, B);
  color = mix(color, u_interiorColor, interiorBlend * 0.5);

  
  color = clamp(color * (1.05 + u_audioEnergy * 0.3), vec3(0.0), vec3(1.0));

  gl_FragColor = vec4(color, 1.0);
}`,Ha=`precision highp float;

uniform sampler2D u_state;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_juliaC;  
uniform float u_audioBass;
uniform float u_audioEnergy;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 texel = 1.0 / u_resolution;

  
  vec4 state = texture2D(u_state, uv);
  float A = state.r;
  float B = state.g;

  
  
  float lapA = 0.0;
  float lapB = 0.0;

  
  vec4 sT = texture2D(u_state, uv + vec2( 0.0,  1.0) * texel);
  vec4 sB = texture2D(u_state, uv + vec2( 0.0, -1.0) * texel);
  vec4 sL = texture2D(u_state, uv + vec2(-1.0,  0.0) * texel);
  vec4 sR = texture2D(u_state, uv + vec2( 1.0,  0.0) * texel);

  lapA += (sT.r + sB.r + sL.r + sR.r) * 0.2;
  lapB += (sT.g + sB.g + sL.g + sR.g) * 0.2;

  
  vec4 sTL = texture2D(u_state, uv + vec2(-1.0,  1.0) * texel);
  vec4 sTR = texture2D(u_state, uv + vec2( 1.0,  1.0) * texel);
  vec4 sBL = texture2D(u_state, uv + vec2(-1.0, -1.0) * texel);
  vec4 sBR = texture2D(u_state, uv + vec2( 1.0, -1.0) * texel);

  lapA += (sTL.r + sTR.r + sBL.r + sBR.r) * 0.05;
  lapB += (sTL.g + sTR.g + sBL.g + sBR.g) * 0.05;

  
  lapA -= A;
  lapB -= B;

  
  float Da = 1.0;
  float Db = 0.5;

  
  
  float f = 0.02 + u_juliaC.x * 0.04; 
  float k = 0.04 + u_juliaC.y * 0.02; 

  
  f += u_audioEnergy * 0.005;

  
  float ABB = A * B * B;
  float dA = Da * lapA - ABB + f * (1.0 - A);
  float dB = Db * lapB + ABB - (f + k) * B;

  
  float dt = 0.8;
  float newA = A + dA * dt;
  float newB = B + dB * dt;

  
  float injectStrength = max(0.0, u_audioBass - 0.3) / 0.7;
  if (injectStrength > 0.0) {
    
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

  
  newA = clamp(newA, 0.0, 1.0);
  newB = clamp(newB, 0.0, 1.0);

  gl_FragColor = vec4(newA, newB, 0.0, 1.0);
}`,Ya=`precision mediump float;

varying vec2 v_uv;

uniform sampler2D u_scene;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_bloomIntensity;
uniform float u_vignetteStrength;
uniform float u_chromaticAmount;
uniform float u_audioBass;
uniform float u_audioEnergy;

uniform vec3 u_flashColor;
uniform float u_flashIntensity;
uniform vec2 u_rippleCenter;
uniform float u_rippleAmount;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = v_uv;

  
  
  if (u_rippleAmount > 0.001) {
    vec2 rippleDir = uv - u_rippleCenter;
    float rippleDist = length(rippleDir);
    float wave = sin(rippleDist * 30.0 - u_time * 8.0) * u_rippleAmount * 0.02;
    wave *= exp(-rippleDist * 3.0); 
    uv += normalize(rippleDir + 0.001) * wave;
  }

  vec2 texel = 1.0 / u_resolution;

  
  
  float chromatic = u_chromaticAmount * (1.0 + u_audioBass * 0.5);
  vec2 dir = uv - 0.5;
  float dist = length(dir);
  
  vec2 offset = dir * min(dist * chromatic, 0.003);

  float r = texture2D(u_scene, uv + offset).r;
  float g = texture2D(u_scene, uv).g;
  float b = texture2D(u_scene, uv - offset).b;
  vec3 color = vec3(r, g, b);

  
  float bloom = u_bloomIntensity * (1.0 + u_audioEnergy * 0.3);
  if (bloom > 0.01) {
    vec3 blurred = vec3(0.0);
    float total = 0.0;
    
    float step = 3.0;
    for (float x = -1.0; x <= 1.0; x += 1.0) {
      for (float y = -1.0; y <= 1.0; y += 1.0) {
        vec2 sampleUV = uv + vec2(x, y) * texel * step;
        vec3 s = texture2D(u_scene, sampleUV).rgb;
        
        float lum = dot(s, vec3(0.299, 0.587, 0.114));
        float brightPass = smoothstep(0.35, 0.85, lum);
        float w = 1.0 - 0.3 * (abs(x) + abs(y)); 
        blurred += s * brightPass * w;
        total += w;
      }
    }
    blurred /= total;
    color += blurred * bloom;
  }

  
  float vignette = u_vignetteStrength;
  float vig = 1.0 - dist * dist * vignette * 2.0;
  vig = clamp(vig, 0.0, 1.0);
  color *= vig;

  
  float grain = hash(uv * u_resolution + mod(u_time, 10.0) * 3.0) * 0.04 - 0.02;
  color += grain;

  
  
  if (u_flashIntensity > 0.001) {
    color = mix(color, u_flashColor, u_flashIntensity);
  }

  color = clamp(color, 0.0, 1.0);

  gl_FragColor = vec4(color, 1.0);
}`,Qa=`precision mediump float;
varying vec2 v_uv;
uniform sampler2D u_texture;
uniform vec2 u_texelSize;
uniform float u_offset; 

void main() {
  vec2 uv = v_uv;
  float off = u_offset;

  
  vec3 color = vec3(0.0);
  color += texture2D(u_texture, uv + vec2(-off, -off) * u_texelSize).rgb;
  color += texture2D(u_texture, uv + vec2( off, -off) * u_texelSize).rgb;
  color += texture2D(u_texture, uv + vec2(-off,  off) * u_texelSize).rgb;
  color += texture2D(u_texture, uv + vec2( off,  off) * u_texelSize).rgb;
  color *= 0.25;

  gl_FragColor = vec4(color, 1.0);
}`,Za=`precision highp float;

uniform sampler2D u_layer0;
uniform sampler2D u_layer1;
uniform vec2 u_resolution;
uniform float u_opacity1;     
uniform int u_blendMode;      

varying vec2 v_uv;

vec3 blendAdditive(vec3 base, vec3 blend) {
  return min(base + blend, 1.0);
}

vec3 blendMultiply(vec3 base, vec3 blend) {
  return base * blend;
}

vec3 blendScreen(vec3 base, vec3 blend) {
  return 1.0 - (1.0 - base) * (1.0 - blend);
}

float overlayComponent(float base, float blend) {
  return base < 0.5
    ? 2.0 * base * blend
    : 1.0 - 2.0 * (1.0 - base) * (1.0 - blend);
}

vec3 blendOverlay(vec3 base, vec3 blend) {
  return vec3(
    overlayComponent(base.r, blend.r),
    overlayComponent(base.g, blend.g),
    overlayComponent(base.b, blend.b)
  );
}

vec3 blendSoftLight(vec3 base, vec3 blend) {
  return mix(
    sqrt(base) * (2.0 * blend - 1.0) + 2.0 * base * (1.0 - blend),
    2.0 * base * blend + base * base * (1.0 - 2.0 * blend),
    step(0.5, blend)
  );
}

void main() {
  vec2 uv = v_uv;
  vec4 color0 = texture2D(u_layer0, uv);
  vec4 color1 = texture2D(u_layer1, uv);

  vec3 blended;
  if (u_blendMode == 0) {
    blended = blendAdditive(color0.rgb, color1.rgb);
  } else if (u_blendMode == 1) {
    blended = blendMultiply(color0.rgb, color1.rgb);
  } else if (u_blendMode == 2) {
    blended = blendScreen(color0.rgb, color1.rgb);
  } else if (u_blendMode == 3) {
    blended = blendOverlay(color0.rgb, color1.rgb);
  } else {
    blended = blendSoftLight(color0.rgb, color1.rgb);
  }

  
  vec3 result = mix(color0.rgb, blended, u_opacity1);
  gl_FragColor = vec4(result, 1.0);
}`;const Ka=[[.035,.045,.16],[.08,.2,.6],[.35,.15,.55],[.85,.7,.22],[1,1,1],[.035,.045,.16]];class Ja{constructor(t){v(this,"gl");v(this,"canvas");v(this,"programs",new Map);v(this,"activeMode","julia");v(this,"animationId",null);v(this,"params",{center:[0,0],zoom:.35,maxIterations:200,colorShift:0,colorCycles:1.5,juliaC:[-.4,.6],time:0,palette:Ka.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});v(this,"rdFBOs",[]);v(this,"rdTextures",[]);v(this,"rdPingPong",0);v(this,"rdSimProgram",null);v(this,"rdInitialized",!1);v(this,"postFBO",null);v(this,"postTexture",null);v(this,"postProgram",null);v(this,"postInitialized",!1);v(this,"bloomFBOs",[]);v(this,"bloomTextures",[]);v(this,"bloomProgram",null);v(this,"bloomInitialized",!1);v(this,"feedbackFBO",null);v(this,"feedbackTexture",null);v(this,"feedbackInitialized",!1);v(this,"layerFBOs",[]);v(this,"layerTextures",[]);v(this,"compositeProgram",null);v(this,"layerInitialized",!1);v(this,"vertexBuffer",null);v(this,"beforePostProcessCb",null);v(this,"resizeListener",()=>this.resize());this.canvas=t;const e=t.getContext("webgl");if(!e)throw new Error("WebGL not supported");this.gl=e,this.setupGeometry(),this.resize(),window.addEventListener("resize",this.resizeListener)}getFragmentSource(t){switch(t){case"mandelbrot":return Ua;case"julia":return za;case"domain-warp":return ja;case"voronoi":return Wa;case"flow-field":return $a;case"kaleidoscope":return Ga;case"reaction-diffusion":return Xa}}getProgram(t){const e=this.programs.get(t);if(e)return e;const n=this.getFragmentSource(t),s=this.createProgram(kn,n);return this.programs.set(t,s),s}createShader(t,e){const n=this.gl,s=n.createShader(t);if(n.shaderSource(s,e),n.compileShader(s),!n.getShaderParameter(s,n.COMPILE_STATUS)){const i=n.getShaderInfoLog(s);throw n.deleteShader(s),new Error(`Shader compile error: ${i}`)}return s}createProgram(t,e){const n=this.gl,s=this.createShader(n.VERTEX_SHADER,t),i=this.createShader(n.FRAGMENT_SHADER,e),o=n.createProgram();if(n.attachShader(o,s),n.attachShader(o,i),n.linkProgram(o),n.deleteShader(s),n.deleteShader(i),!n.getProgramParameter(o,n.LINK_STATUS)){const l=n.getProgramInfoLog(o);throw n.deleteProgram(o),new Error(`Program link error: ${l}`)}const a={},c=["u_resolution","u_center","u_zoom","u_maxIterations","u_colorShift","u_colorCycles","u_time","u_juliaC","u_palette[0]","u_palette[1]","u_palette[2]","u_palette[3]","u_palette[4]","u_palette[5]","u_interiorColor","u_glowColor","u_audioBass","u_audioEnergy","u_state"];for(const l of c)a[l]=n.getUniformLocation(o,l);return{program:o,uniforms:a}}setupGeometry(){const t=this.gl,e=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,e),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW),this.vertexBuffer=e}resize(){const t=Math.min(window.devicePixelRatio||1,1.5),e=this.canvas.clientWidth*t,n=this.canvas.clientHeight*t;e===0||n===0||(this.canvas.width=e,this.canvas.height=n,this.gl.viewport(0,0,e,n),this.rdInitialized&&(this.cleanupReactionDiffusion(),this.initReactionDiffusion()),this.postInitialized&&(this.cleanupPostProcessing(),this.initPostProcessing()),this.bloomInitialized&&(this.cleanupBloom(),this.initBloom()),this.feedbackInitialized&&(this.cleanupFeedback(),this.initFeedback()),this.layerInitialized&&(this.cleanupLayerCompositing(),this.initLayerCompositing()))}updateUniforms(t){Object.assign(this.params,t)}setMode(t){this.activeMode!==t&&(this.activeMode==="reaction-diffusion"&&t!=="reaction-diffusion"&&this.cleanupReactionDiffusion(),this.activeMode=t)}getMode(){return this.activeMode}getGL(){return this.gl}getPostFBO(){return this.postFBO}setBeforePostProcess(t){this.beforePostProcessCb=t}initReactionDiffusion(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let s=0;s<2;s++){const i=t.createTexture();t.bindTexture(t.TEXTURE_2D,i),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);const o=new Uint8Array(e*n*4);for(let c=0;c<e*n;c++)o[c*4+0]=255,o[c*4+1]=0,o[c*4+2]=0,o[c*4+3]=255;t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,o);const a=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,a),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,i,0),this.rdTextures.push(i),this.rdFBOs.push(a)}this.rdSimProgram=this.createProgram(kn,Ha),t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.rdPingPong=0,this.rdInitialized=!0}cleanupReactionDiffusion(){const t=this.gl;for(const e of this.rdFBOs)t.deleteFramebuffer(e);for(const e of this.rdTextures)t.deleteTexture(e);this.rdFBOs=[],this.rdTextures=[],this.rdSimProgram=null,this.rdPingPong=0,this.rdInitialized=!1}initPostProcessing(){const t=this.gl,e=this.canvas.width,n=this.canvas.height,s=t.createTexture();t.bindTexture(t.TEXTURE_2D,s),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,null);const i=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,i),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,s,0),this.postTexture=s,this.postFBO=i;const o=this.createShader(t.VERTEX_SHADER,kn),a=this.createShader(t.FRAGMENT_SHADER,Ya),c=t.createProgram();if(t.attachShader(c,o),t.attachShader(c,a),t.linkProgram(c),t.deleteShader(o),t.deleteShader(a),!t.getProgramParameter(c,t.LINK_STATUS)){const u=t.getProgramInfoLog(c);throw t.deleteProgram(c),new Error(`Post-process program link error: ${u}`)}const l={},h=["u_scene","u_bloom","u_feedback","u_resolution","u_time","u_bloomIntensity","u_vignetteStrength","u_chromaticAmount","u_audioBass","u_audioEnergy","u_trailAmount","u_anamorphicStreak","u_flashColor","u_flashIntensity","u_rippleCenter","u_rippleAmount"];for(const u of h)l[u]=t.getUniformLocation(c,u);this.postProgram={program:c,uniforms:l},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.postInitialized=!0}cleanupPostProcessing(){const t=this.gl;this.postFBO&&(t.deleteFramebuffer(this.postFBO),this.postFBO=null),this.postTexture&&(t.deleteTexture(this.postTexture),this.postTexture=null),this.postProgram=null,this.postInitialized=!1}renderPostProcess(){var s,i,o,a,c;const t=this.gl;if(!this.postProgram||!this.postTexture)return;this.renderBloom(),this.feedbackInitialized||this.initFeedback(),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.useProgram(this.postProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.postProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.postTexture),t.activeTexture(t.TEXTURE1),this.bloomTextures.length>1?t.bindTexture(t.TEXTURE_2D,this.bloomTextures[1]):t.bindTexture(t.TEXTURE_2D,this.postTexture),t.activeTexture(t.TEXTURE2),this.feedbackTexture?t.bindTexture(t.TEXTURE_2D,this.feedbackTexture):t.bindTexture(t.TEXTURE_2D,this.postTexture);const n=this.postProgram.uniforms;t.uniform1i(n.u_scene,0),t.uniform1i(n.u_bloom,1),t.uniform1i(n.u_feedback,2),t.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),t.uniform1f(n.u_time,this.params.time),t.uniform1f(n.u_bloomIntensity,this.params.bloomIntensity??.15),t.uniform1f(n.u_vignetteStrength,this.params.vignetteStrength??.5),t.uniform1f(n.u_chromaticAmount,this.params.chromaticAmount??0),t.uniform1f(n.u_audioBass,this.params.audioBass??0),t.uniform1f(n.u_audioEnergy,this.params.audioEnergy??0),t.uniform1f(n.u_trailAmount,this.params.trailAmount??0),t.uniform1f(n.u_anamorphicStreak,this.params.anamorphicStreak??0),t.uniform3f(n.u_flashColor,((s=this.params.flashColor)==null?void 0:s[0])??1,((i=this.params.flashColor)==null?void 0:i[1])??1,((o=this.params.flashColor)==null?void 0:o[2])??1),t.uniform1f(n.u_flashIntensity,this.params.flashIntensity??0),t.uniform2f(n.u_rippleCenter,((a=this.params.rippleCenter)==null?void 0:a[0])??.5,((c=this.params.rippleCenter)==null?void 0:c[1])??.5),t.uniform1f(n.u_rippleAmount,this.params.rippleAmount??0),t.drawArrays(t.TRIANGLES,0,6),t.activeTexture(t.TEXTURE0),this.copyToFeedback()}updatePostParams(t){t.bloomIntensity!==void 0&&(this.params.bloomIntensity=t.bloomIntensity),t.vignetteStrength!==void 0&&(this.params.vignetteStrength=t.vignetteStrength),t.chromaticAmount!==void 0&&(this.params.chromaticAmount=t.chromaticAmount),t.trailAmount!==void 0&&(this.params.trailAmount=t.trailAmount),t.anamorphicStreak!==void 0&&(this.params.anamorphicStreak=t.anamorphicStreak),t.flashColor!==void 0&&(this.params.flashColor=t.flashColor),t.flashIntensity!==void 0&&(this.params.flashIntensity=t.flashIntensity),t.rippleCenter!==void 0&&(this.params.rippleCenter=t.rippleCenter),t.rippleAmount!==void 0&&(this.params.rippleAmount=t.rippleAmount)}initBloom(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let c=0;c<4;c++){const l=Math.pow(2,c+1),h=Math.max(1,Math.floor(e/l)),u=Math.max(1,Math.floor(n/l)),d=t.createTexture();t.bindTexture(t.TEXTURE_2D,d),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,h,u,0,t.RGBA,t.UNSIGNED_BYTE,null);const p=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,p),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,d,0),this.bloomTextures.push(d),this.bloomFBOs.push(p)}const s=this.createShader(t.VERTEX_SHADER,kn),i=this.createShader(t.FRAGMENT_SHADER,Qa),o=t.createProgram();if(t.attachShader(o,s),t.attachShader(o,i),t.linkProgram(o),t.deleteShader(s),t.deleteShader(i),!t.getProgramParameter(o,t.LINK_STATUS)){const c=t.getProgramInfoLog(o);throw t.deleteProgram(o),new Error(`Bloom blur program link error: ${c}`)}const a={};for(const c of["u_texture","u_texelSize","u_offset"])a[c]=t.getUniformLocation(o,c);this.bloomProgram={program:o,uniforms:a},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.bloomInitialized=!0}cleanupBloom(){const t=this.gl;for(const e of this.bloomFBOs)t.deleteFramebuffer(e);for(const e of this.bloomTextures)t.deleteTexture(e);this.bloomFBOs=[],this.bloomTextures=[],this.bloomProgram&&(t.deleteProgram(this.bloomProgram.program),this.bloomProgram=null),this.bloomInitialized=!1}renderBloom(){const t=this.gl;if(!this.postTexture||(this.bloomInitialized||this.initBloom(),!this.bloomProgram||this.bloomFBOs.length<4))return;t.useProgram(this.bloomProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.bloomProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0);const n=this.bloomProgram.uniforms;t.uniform1i(n.u_texture,0);const s=this.canvas.width,i=this.canvas.height,o=[.5,1.5,2.5,3.5];let a=this.postTexture;for(let c=0;c<4;c++){const l=Math.pow(2,c+1),h=Math.max(1,Math.floor(s/l)),u=Math.max(1,Math.floor(i/l));t.bindFramebuffer(t.FRAMEBUFFER,this.bloomFBOs[c]),t.viewport(0,0,h,u),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,a),t.uniform2f(n.u_texelSize,1/h,1/u),t.uniform1f(n.u_offset,o[c]),t.drawArrays(t.TRIANGLES,0,6),a=this.bloomTextures[c]}t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0)}initFeedback(){const t=this.gl,e=this.canvas.width,n=this.canvas.height,s=t.createTexture();t.bindTexture(t.TEXTURE_2D,s),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);const i=new Uint8Array(e*n*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,i);const o=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,o),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,s,0),this.feedbackTexture=s,this.feedbackFBO=o,t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.feedbackInitialized=!0}cleanupFeedback(){const t=this.gl;this.feedbackFBO&&(t.deleteFramebuffer(this.feedbackFBO),this.feedbackFBO=null),this.feedbackTexture&&(t.deleteTexture(this.feedbackTexture),this.feedbackTexture=null),this.feedbackInitialized=!1}copyToFeedback(){const t=this.gl;if(!this.feedbackFBO||!this.feedbackTexture||!this.postTexture||!this.bloomProgram)return;t.useProgram(this.bloomProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.bloomProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.bindFramebuffer(t.FRAMEBUFFER,this.feedbackFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.postTexture);const n=this.bloomProgram.uniforms;t.uniform1i(n.u_texture,0),t.uniform2f(n.u_texelSize,1/this.canvas.width,1/this.canvas.height),t.uniform1f(n.u_offset,0),t.drawArrays(t.TRIANGLES,0,6),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0)}updateLayerSetup(t){if(!t){this.params.layerSetup=void 0,this.layerInitialized&&this.cleanupLayerCompositing();return}const e={additive:0,multiply:1,screen:2,overlay:3,"soft-light":4};this.params.layerSetup={layer0Mode:t.layer0Mode,layer1Mode:t.layer1Mode,layer1Opacity:t.layer1Opacity,blendMode:e[t.blendMode]??0}}initLayerCompositing(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let l=0;l<2;l++){const h=t.createTexture();t.bindTexture(t.TEXTURE_2D,h),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,null);const u=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,u),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,h,0),this.layerTextures.push(h),this.layerFBOs.push(u)}const s=this.createShader(t.VERTEX_SHADER,kn),i=this.createShader(t.FRAGMENT_SHADER,Za),o=t.createProgram();if(t.attachShader(o,s),t.attachShader(o,i),t.linkProgram(o),t.deleteShader(s),t.deleteShader(i),!t.getProgramParameter(o,t.LINK_STATUS)){const l=t.getProgramInfoLog(o);throw t.deleteProgram(o),new Error(`Composite program link error: ${l}`)}const a={},c=["u_layer0","u_layer1","u_resolution","u_opacity1","u_blendMode"];for(const l of c)a[l]=t.getUniformLocation(o,l);this.compositeProgram={program:o,uniforms:a},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.layerInitialized=!0}cleanupLayerCompositing(){const t=this.gl;for(const e of this.layerFBOs)t.deleteFramebuffer(e);for(const e of this.layerTextures)t.deleteTexture(e);this.layerFBOs=[],this.layerTextures=[],this.compositeProgram&&(t.deleteProgram(this.compositeProgram.program),this.compositeProgram=null),this.layerInitialized=!1}renderModeToFBO(t,e){const n=this.gl;if(n.bindFramebuffer(n.FRAMEBUFFER,e),n.viewport(0,0,this.canvas.width,this.canvas.height),t==="reaction-diffusion")this.renderReactionDiffusionToFBO(e);else{const s=this.getProgram(t);n.useProgram(s.program),n.bindBuffer(n.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(s);const i=s.uniforms.u_state;i&&n.uniform1i(i,0),n.drawArrays(n.TRIANGLES,0,6)}}renderReactionDiffusionToFBO(t){const e=this.gl;this.rdInitialized||this.initReactionDiffusion();const n=this.rdSimProgram;e.useProgram(n.program),e.bindBuffer(e.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(n);for(let o=0;o<4;o++){const a=this.rdPingPong,c=1-this.rdPingPong;e.bindFramebuffer(e.FRAMEBUFFER,this.rdFBOs[c]),e.viewport(0,0,this.canvas.width,this.canvas.height),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.rdTextures[a]);const l=n.uniforms.u_state;l&&e.uniform1i(l,0),e.drawArrays(e.TRIANGLES,0,6),this.rdPingPong=c}e.bindFramebuffer(e.FRAMEBUFFER,t),e.viewport(0,0,this.canvas.width,this.canvas.height);const s=this.getProgram("reaction-diffusion");e.useProgram(s.program),e.bindBuffer(e.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(s),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.rdTextures[this.rdPingPong]);const i=s.uniforms.u_state;i&&e.uniform1i(i,0),e.drawArrays(e.TRIANGLES,0,6)}renderComposite(){var s,i;const t=this.gl;if(!this.compositeProgram||this.layerTextures.length<2)return;t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),t.useProgram(this.compositeProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.compositeProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.layerTextures[0]),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.layerTextures[1]);const n=this.compositeProgram.uniforms;t.uniform1i(n.u_layer0,0),t.uniform1i(n.u_layer1,1),t.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),t.uniform1f(n.u_opacity1,((s=this.params.layerSetup)==null?void 0:s.layer1Opacity)??.5),t.uniform1i(n.u_blendMode,((i=this.params.layerSetup)==null?void 0:i.blendMode)??0),t.drawArrays(t.TRIANGLES,0,6),t.activeTexture(t.TEXTURE0)}setCommonUniforms(t){const e=this.gl,n=t.uniforms,s=e.getAttribLocation(t.program,"a_position");e.enableVertexAttribArray(s),e.vertexAttribPointer(s,2,e.FLOAT,!1,0,0),e.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),e.uniform2f(n.u_center,this.params.center[0],this.params.center[1]),e.uniform1f(n.u_zoom,this.params.zoom),e.uniform1i(n.u_maxIterations,this.params.maxIterations),e.uniform1f(n.u_colorShift,this.params.colorShift),e.uniform1f(n.u_colorCycles,this.params.colorCycles),e.uniform1f(n.u_time,this.params.time),n.u_juliaC!==null&&e.uniform2f(n.u_juliaC,this.params.juliaC[0],this.params.juliaC[1]);const i=this.params.palette;if(i)for(let c=0;c<6;c++){const l=n[`u_palette[${c}]`];l&&e.uniform3f(l,i[c][0],i[c][1],i[c][2])}if(this.params.interiorColor){const c=n.u_interiorColor;c&&e.uniform3f(c,this.params.interiorColor[0],this.params.interiorColor[1],this.params.interiorColor[2])}if(this.params.glowColor){const c=n.u_glowColor;c&&e.uniform3f(c,this.params.glowColor[0],this.params.glowColor[1],this.params.glowColor[2])}const o=n.u_audioBass;o&&e.uniform1f(o,this.params.audioBass??0);const a=n.u_audioEnergy;a&&e.uniform1f(a,this.params.audioEnergy??0)}render(){const t=this.gl;if(!(this.canvas.width===0||this.canvas.height===0)){if(this.postInitialized||this.initPostProcessing(),this.params.layerSetup){this.layerInitialized||this.initLayerCompositing();const{layer0Mode:e,layer1Mode:n}=this.params.layerSetup;this.renderModeToFBO(e,this.layerFBOs[0]),this.renderModeToFBO(n,this.layerFBOs[1]),this.renderComposite()}else if(t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),this.activeMode==="reaction-diffusion")this.renderReactionDiffusion();else{const e=this.getProgram(this.activeMode);t.useProgram(e.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(e);const n=e.uniforms.u_state;n&&t.uniform1i(n,0),t.drawArrays(t.TRIANGLES,0,6)}this.beforePostProcessCb&&this.beforePostProcessCb(),this.renderPostProcess()}}renderReactionDiffusion(){const t=this.gl;this.rdInitialized||this.initReactionDiffusion();const e=this.rdSimProgram;t.useProgram(e.program),this.setCommonUniforms(e);for(let i=0;i<4;i++){const o=this.rdPingPong,a=1-this.rdPingPong;t.bindFramebuffer(t.FRAMEBUFFER,this.rdFBOs[a]),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.rdTextures[o]);const c=e.uniforms.u_state;c&&t.uniform1i(c,0),t.drawArrays(t.TRIANGLES,0,6),this.rdPingPong=a}t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height);const n=this.getProgram("reaction-diffusion");t.useProgram(n.program),this.setCommonUniforms(n),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.rdTextures[this.rdPingPong]);const s=n.uniforms.u_state;s&&t.uniform1i(s,0),t.drawArrays(t.TRIANGLES,0,6)}startLoop(){const t=()=>{this.render(),this.animationId=requestAnimationFrame(t)};t()}stopLoop(){this.animationId!==null&&(cancelAnimationFrame(this.animationId),this.animationId=null)}destroy(){this.stopLoop(),this.cleanupReactionDiffusion(),this.cleanupBloom(),this.cleanupFeedback(),this.cleanupLayerCompositing(),this.cleanupPostProcessing(),window.removeEventListener("resize",this.resizeListener)}}const tc={id:"yantra",name:"Yantra",category:"sacred-geometry",description:"Nested squares rotated 45 degrees inside concentric circles — a classical Hindu meditation diagram.",suggestedAnimation:"breathe",suggestedInstruments:["piano"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <circle cx="100" cy="100" r="90"/>
  <circle cx="100" cy="100" r="70"/>
  <circle cx="100" cy="100" r="50"/>
  <rect x="35" y="35" width="130" height="130" stroke="currentColor"/>
  <rect x="100" y="8.58" width="129.3" height="129.3" transform="rotate(45 100 100)" stroke="currentColor"/>
  <rect x="55" y="55" width="90" height="90" stroke="currentColor"/>
  <rect x="100" y="36.18" width="90.3" height="90.3" transform="rotate(45 100 100)" stroke="currentColor"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},ec={id:"lotus-mandala",name:"Lotus Mandala",category:"sacred-geometry",description:"Concentric rings of lotus petals — 8 outer and 8 inner petals radiating from center.",suggestedAnimation:"breathe",suggestedInstruments:["strings"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90"/>
  <circle cx="100" cy="100" r="55"/>
  <circle cx="100" cy="100" r="20"/>
  ${(()=>{const r=[],t=[];for(let e=0;e<8;e++){const n=e*45*Math.PI/180,s=(e*45-20)*Math.PI/180,i=(e*45+20)*Math.PI/180,o=100+88*Math.cos(n),a=100+88*Math.sin(n),c=100+55*Math.cos(s),l=100+55*Math.sin(s),h=100+55*Math.cos(i),u=100+55*Math.sin(i);r.push(`<path d="M${c.toFixed(1)},${l.toFixed(1)} Q${o.toFixed(1)},${a.toFixed(1)} ${h.toFixed(1)},${u.toFixed(1)}"/>`)}for(let e=0;e<8;e++){const n=(e*45+22.5)*Math.PI/180,s=(e*45+22.5-15)*Math.PI/180,i=(e*45+22.5+15)*Math.PI/180,o=100+53*Math.cos(n),a=100+53*Math.sin(n),c=100+20*Math.cos(s),l=100+20*Math.sin(s),h=100+20*Math.cos(i),u=100+20*Math.sin(i);t.push(`<path d="M${c.toFixed(1)},${l.toFixed(1)} Q${o.toFixed(1)},${a.toFixed(1)} ${h.toFixed(1)},${u.toFixed(1)}"/>`)}return[...r,...t].join(`
  `)})()}
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},nc={id:"sri-yantra",name:"Sri Yantra",category:"sacred-geometry",description:"Nine interlocking triangles — 5 pointing down, 4 pointing up — within concentric circles.",suggestedAnimation:"breathe",suggestedInstruments:["synth"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="92"/>
  <circle cx="100" cy="100" r="85"/>
  <polygon points="100,18 178,150 22,150"/>
  <polygon points="100,182 22,50 178,50"/>
  <polygon points="100,30 168,142 32,142"/>
  <polygon points="100,170 32,58 168,58"/>
  <polygon points="100,42 158,134 42,134"/>
  <polygon points="100,158 42,66 158,66"/>
  <polygon points="100,54 148,126 52,126"/>
  <polygon points="100,146 52,74 148,74"/>
  <polygon points="100,66 138,118 62,118"/>
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`},sc={id:"metatrons-cube",name:"Metatron's Cube",category:"sacred-geometry",description:"13 circles with interconnecting lines forming the sacred geometry of Metatron's Cube.",suggestedAnimation:"spin",suggestedInstruments:["synth","organ"],svgContent:(()=>{const i=[[100,100]];for(let c=0;c<6;c++){const l=(c*60-90)*Math.PI/180;i.push([100+35*Math.cos(l),100+35*Math.sin(l)])}for(let c=0;c<6;c++){const l=(c*60-90)*Math.PI/180;i.push([100+70*Math.cos(l),100+70*Math.sin(l)])}const o=i.map(([c,l])=>`<circle cx="${c.toFixed(1)}" cy="${l.toFixed(1)}" r="12"/>`).join(`
  `),a=[];for(let c=0;c<i.length;c++)for(let l=c+1;l<i.length;l++)a.push(`<line x1="${i[c][0].toFixed(1)}" y1="${i[c][1].toFixed(1)}" x2="${i[l][0].toFixed(1)}" y2="${i[l][1].toFixed(1)}" opacity="0.3"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  ${a.join(`
  `)}
  ${o}
</svg>`})()},ic={id:"flower-of-life",name:"Flower of Life",category:"sacred-geometry",description:"Seven overlapping circles in hexagonal arrangement forming the Flower of Life pattern.",suggestedAnimation:"breathe",suggestedInstruments:["piano","bells"],svgContent:(()=>{const n=['<circle cx="100" cy="100" r="30"/>'];for(let s=0;s<6;s++){const i=s*60*Math.PI/180;n.push(`<circle cx="${(100+30*Math.cos(i)).toFixed(1)}" cy="${(100+30*Math.sin(i)).toFixed(1)}" r="30"/>`)}for(let s=0;s<6;s++){const i=s*60*Math.PI/180;n.push(`<circle cx="${(100+60*Math.cos(i)).toFixed(1)}" cy="${(100+60*Math.sin(i)).toFixed(1)}" r="30"/>`);const o=(s*60+30)*Math.PI/180,a=30*Math.sqrt(3);n.push(`<circle cx="${(100+a*Math.cos(o)).toFixed(1)}" cy="${(100+a*Math.sin(o)).toFixed(1)}" r="30"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  ${n.join(`
  `)}
</svg>`})()},oc={id:"seed-of-life",name:"Seed of Life",category:"sacred-geometry",description:"Seven circles: one center and six surrounding — the genesis pattern of sacred geometry.",suggestedAnimation:"breathe",suggestedInstruments:["organ"],svgContent:(()=>{const n=['<circle cx="100" cy="100" r="35"/>'];for(let s=0;s<6;s++){const i=s*60*Math.PI/180;n.push(`<circle cx="${(100+35*Math.cos(i)).toFixed(1)}" cy="${(100+35*Math.sin(i)).toFixed(1)}" r="35"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90"/>
  ${n.join(`
  `)}
</svg>`})()},rc={id:"vesica-piscis",name:"Vesica Piscis",category:"sacred-geometry",description:"Two overlapping circles creating the almond-shaped vesica piscis — symbol of duality and creation.",suggestedAnimation:"breathe",suggestedInstruments:["strings","pad"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <circle cx="75" cy="100" r="60"/>
  <circle cx="125" cy="100" r="60"/>
  <line x1="100" y1="48" x2="100" y2="152" stroke-width="0.5" stroke-dasharray="3,3"/>
  <line x1="15" y1="100" x2="185" y2="100" stroke-width="0.5" stroke-dasharray="3,3"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},ac={id:"torus-knot",name:"Torus Knot",category:"sacred-geometry",description:"A toroidal knot wireframe — a continuous curve looping through a torus shape.",suggestedAnimation:"spin",suggestedInstruments:["synth","lead"],svgContent:(()=>{const r=[];for(let c=0;c<=200;c++){const l=c/200*2*Math.PI,h=60+25*Math.cos(3*l),u=100+h*Math.cos(2*l),d=100+h*Math.sin(2*l);r.push(`${u.toFixed(1)},${d.toFixed(1)}`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <polyline points="${r.join(" ")}" stroke-linejoin="round"/>
</svg>`})()},cc={id:"tree-of-life",name:"Tree of Life",category:"nature",description:"A branching tree with roots mirrored below — symbolizing growth above and below.",suggestedAnimation:"float",suggestedInstruments:["woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <line x1="100" y1="100" x2="100" y2="40"/>
  <line x1="100" y1="70" x2="70" y2="30"/>
  <line x1="100" y1="70" x2="130" y2="30"/>
  <line x1="100" y1="55" x2="60" y2="20"/>
  <line x1="100" y1="55" x2="140" y2="20"/>
  <line x1="70" y1="30" x2="50" y2="15"/>
  <line x1="70" y1="30" x2="75" y2="12"/>
  <line x1="130" y1="30" x2="150" y2="15"/>
  <line x1="130" y1="30" x2="125" y2="12"/>
  <line x1="100" y1="100" x2="100" y2="160"/>
  <line x1="100" y1="130" x2="70" y2="170"/>
  <line x1="100" y1="130" x2="130" y2="170"/>
  <line x1="100" y1="145" x2="60" y2="180"/>
  <line x1="100" y1="145" x2="140" y2="180"/>
  <line x1="70" y1="170" x2="50" y2="185"/>
  <line x1="70" y1="170" x2="75" y2="188"/>
  <line x1="130" y1="170" x2="150" y2="185"/>
  <line x1="130" y1="170" x2="125" y2="188"/>
  <circle cx="100" cy="100" r="85" stroke-width="0.8" stroke-dasharray="4,4"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},lc={id:"nautilus-spiral",name:"Nautilus Spiral",category:"nature",description:"A golden ratio spiral — the mathematical beauty found in nautilus shells.",suggestedAnimation:"spin",suggestedInstruments:["harp"],svgContent:(()=>{const e=[],n=(1+Math.sqrt(5))/2,s=300;for(let i=0;i<=s;i++){const o=i/s*4*Math.PI,a=3*Math.pow(n,o/(2*Math.PI));if(a>90)break;const c=105+a*Math.cos(o),l=105+a*Math.sin(o);e.push(`${c.toFixed(1)},${l.toFixed(1)}`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <polyline points="${e.join(" ")}" stroke-linejoin="round"/>
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
</svg>`})()},hc={id:"snowflake",name:"Snowflake",category:"nature",description:"A six-fold symmetry crystal pattern — the fractal beauty of ice.",suggestedAnimation:"float",suggestedInstruments:["bells"],svgContent:(()=>{const e=[];for(let n=0;n<6;n++){const s=(n*60-90)*Math.PI/180,i=100+80*Math.cos(s),o=100+80*Math.sin(s);e.push(`<line x1="100" y1="100" x2="${i.toFixed(1)}" y2="${o.toFixed(1)}"/>`);for(const a of[.35,.6,.8]){const c=100+80*a*Math.cos(s),l=100+80*a*Math.sin(s),h=22*(1-a+.2);for(const u of[-1,1]){const d=s+u*(Math.PI/3),p=c+h*Math.cos(d),m=l+h*Math.sin(d);e.push(`<line x1="${c.toFixed(1)}" y1="${l.toFixed(1)}" x2="${p.toFixed(1)}" y2="${m.toFixed(1)}"/>`)}}}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${e.join(`
  `)}
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`})()},uc={id:"wave-form",name:"Wave Form",category:"nature",description:"Undulating wave pattern enclosed within a circle — the rhythm of water and sound.",suggestedAnimation:"float",suggestedInstruments:["pad","strings"],svgContent:(()=>{const r=[];for(let t=-3;t<=3;t++){const e=[],n=100+t*18;for(let s=10;s<=190;s+=2){const i=n+8*Math.sin((s-10)*Math.PI/30);e.push(`${s},${i.toFixed(1)}`)}r.push(`<polyline points="${e.join(" ")}" opacity="${1-Math.abs(t)*.15}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <clipPath id="wc"><circle cx="100" cy="100" r="88"/></clipPath>
  <g clip-path="url(#wc)">
    ${r.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="88" stroke-width="1.5"/>
</svg>`})()},dc={id:"mountain-echo",name:"Mountain Echo",category:"nature",description:"Layered mountain ridges — receding peaks creating depth and perspective.",suggestedAnimation:"float",suggestedInstruments:["pad","woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
  <polyline points="15,160 50,90 75,120 100,60 125,110 155,75 185,160" opacity="1"/>
  <polyline points="15,165 45,110 70,135 100,85 130,125 160,100 185,165" opacity="0.7"/>
  <polyline points="15,170 55,125 80,145 100,110 125,140 150,120 185,170" opacity="0.5"/>
  <polyline points="15,175 60,140 85,155 100,135 120,150 145,140 185,175" opacity="0.35"/>
  <polyline points="15,180 65,155 90,165 100,155 115,162 140,155 185,180" opacity="0.2"/>
</svg>`},pc={id:"concentric-rings",name:"Concentric Rings",category:"abstract",description:"Evenly spaced ripple rings emanating from center — pure vibration.",suggestedAnimation:"breathe",suggestedInstruments:["bass"],svgContent:(()=>{const r=[];for(let t=1;t<=10;t++){const e=t*9;r.push(`<circle cx="100" cy="100" r="${e}" opacity="${1-(t-1)*.08}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${r.join(`
  `)}
</svg>`})()},fc={id:"spiral-galaxy",name:"Spiral Galaxy",category:"abstract",description:"Logarithmic spiral arms — the mathematical curves found in galaxies.",suggestedAnimation:"spin",suggestedInstruments:["synth","pad"],svgContent:(()=>{const r=[];for(let t=0;t<4;t++){const e=[],n=t*Math.PI/2;for(let s=0;s<=100;s++){const i=s/100*3*Math.PI,o=5+25*(i/Math.PI);if(o>88)break;const a=100+o*Math.cos(i+n),c=100+o*Math.sin(i+n);e.push(`${a.toFixed(1)},${c.toFixed(1)}`)}r.push(`<polyline points="${e.join(" ")}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${r.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},mc={id:"tessellation",name:"Tessellation",category:"abstract",description:"Interlocking hexagonal shapes — the perfect tiling of a plane.",suggestedAnimation:"none",suggestedInstruments:["pluck","marimba"],svgContent:(()=>{const r=[],n=20*Math.sqrt(3);for(let s=-3;s<=3;s++)for(let i=-3;i<=3;i++){const o=100+i*30,a=100+s*n+(i%2!==0?n/2:0);if(Math.hypot(o-100,a-100)>95)continue;const c=[];for(let l=0;l<6;l++){const h=(l*60+30)*Math.PI/180;c.push(`${(o+20*Math.cos(h)).toFixed(1)},${(a+20*Math.sin(h)).toFixed(1)}`)}r.push(`<polygon points="${c.join(" ")}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <clipPath id="tc"><circle cx="100" cy="100" r="90"/></clipPath>
  <g clip-path="url(#tc)">
    ${r.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="90" stroke-width="1.2"/>
</svg>`})()},gc={id:"moire-pattern",name:"Moire Pattern",category:"abstract",description:"Overlapping rotated line grids creating an optical interference pattern.",suggestedAnimation:"spin",suggestedInstruments:["synth","lead"],svgContent:(()=>{const r=[];for(let n=10;n<=190;n+=8)r.push(`<line x1="${n}" y1="10" x2="${n}" y2="190" opacity="0.5"/>`);const t=Math.cos(30*Math.PI/180),e=Math.sin(30*Math.PI/180);for(let n=-15;n<=15;n++){const s=n*8,i=100+s*t- -90*e,o=100+s*e+-90*t,a=100+s*t-90*e,c=100+s*e+90*t;r.push(`<line x1="${i.toFixed(1)}" y1="${o.toFixed(1)}" x2="${a.toFixed(1)}" y2="${c.toFixed(1)}" opacity="0.5"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.6">
  <clipPath id="mc"><circle cx="100" cy="100" r="88"/></clipPath>
  <g clip-path="url(#mc)">
    ${r.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="88" stroke-width="1.2"/>
</svg>`})()},yc={id:"voronoi-cells",name:"Voronoi Cells",category:"abstract",description:"Organic cell-like boundaries — the natural partitioning pattern of space.",suggestedAnimation:"breathe",suggestedInstruments:["pad","pluck"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  <path d="M45,55 L80,30 L120,35 L145,60 L140,95 L155,130 L135,160 L100,170 L65,155 L40,125 L50,90 Z"/>
  <path d="M80,30 L100,65 L120,35"/>
  <path d="M100,65 L140,95 L145,60 L120,35"/>
  <path d="M100,65 L80,30 L45,55 L50,90"/>
  <path d="M100,65 L50,90 L40,125 L65,155 L100,130"/>
  <path d="M100,65 L100,130 L140,95"/>
  <path d="M100,130 L135,160 L155,130 L140,95"/>
  <path d="M100,130 L65,155 L100,170 L135,160"/>
  <circle cx="65" cy="48" r="2" fill="currentColor"/>
  <circle cx="120" cy="45" r="2" fill="currentColor"/>
  <circle cx="145" cy="85" r="2" fill="currentColor"/>
  <circle cx="70" cy="100" r="2" fill="currentColor"/>
  <circle cx="115" cy="98" r="2" fill="currentColor"/>
  <circle cx="85" cy="150" r="2" fill="currentColor"/>
  <circle cx="130" cy="145" r="2" fill="currentColor"/>
  <circle cx="100" cy="100" r="2" fill="currentColor"/>
</svg>`},vc={id:"supernova",name:"Supernova",category:"cosmic",description:"Radiating lines with central burst — the explosive death and rebirth of a star.",suggestedAnimation:"breathe",suggestedInstruments:["lead"],svgContent:(()=>{const r=[];for(let t=0;t<24;t++){const e=t*15*Math.PI/180,n=t%3===0?85:t%3===1?65:50,s=100+n*Math.cos(e),i=100+n*Math.sin(e);r.push(`<line x1="100" y1="100" x2="${s.toFixed(1)}" y2="${i.toFixed(1)}" opacity="${t%3===0?1:.6}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${r.join(`
  `)}
  <circle cx="100" cy="100" r="15" stroke-width="1.5"/>
  <circle cx="100" cy="100" r="8" fill="currentColor" opacity="0.7"/>
  <circle cx="100" cy="100" r="25" stroke-width="0.6" stroke-dasharray="2,3"/>
</svg>`})()},bc={id:"nebula-cloud",name:"Nebula Cloud",category:"cosmic",description:"Wispy curved forms — the ethereal clouds of gas and dust between stars.",suggestedAnimation:"float",suggestedInstruments:["pad","strings"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <path d="M30,100 Q50,60 80,75 Q100,30 130,65 Q160,40 170,80 Q190,100 170,125 Q180,160 140,150 Q120,180 90,155 Q60,175 45,140 Q15,140 30,100 Z" stroke-width="1.2"/>
  <path d="M50,100 Q65,80 85,88 Q95,60 115,78 Q135,55 148,85 Q165,95 150,115 Q160,140 130,132 Q115,155 95,138 Q75,152 60,128 Q38,125 50,100 Z" opacity="0.6"/>
  <path d="M70,100 Q80,88 95,92 Q100,78 112,88 Q125,75 132,95 Q145,100 135,112 Q140,128 122,122 Q112,138 98,125 Q85,135 78,118 Q65,115 70,100 Z" opacity="0.35"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},_c={id:"orbital-paths",name:"Orbital Paths",category:"cosmic",description:"Nested elliptical orbits — planetary paths dancing around a central star.",suggestedAnimation:"orbit",suggestedInstruments:["pad"],svgContent:(()=>{const r=[],t=[0,30,60,90,120,150],e=[[85,40],[72,35],[60,30],[48,24],[36,18],[24,12]];for(let n=0;n<6;n++)r.push(`<ellipse cx="100" cy="100" rx="${e[n][0]}" ry="${e[n][1]}" transform="rotate(${t[n]} 100 100)" opacity="${1-n*.1}"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${r.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},xc={id:"constellation",name:"Constellation",category:"cosmic",description:"Dots connected by lines — stars linked into mythical patterns across the sky.",suggestedAnimation:"float",suggestedInstruments:["bells","harp"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <line x1="40" y1="50" x2="80" y2="35"/>
  <line x1="80" y1="35" x2="110" y2="55"/>
  <line x1="110" y1="55" x2="150" y2="40"/>
  <line x1="150" y1="40" x2="170" y2="65"/>
  <line x1="110" y1="55" x2="100" y2="90"/>
  <line x1="100" y1="90" x2="65" y2="100"/>
  <line x1="65" y1="100" x2="50" y2="135"/>
  <line x1="100" y1="90" x2="130" y2="110"/>
  <line x1="130" y1="110" x2="160" y2="130"/>
  <line x1="130" y1="110" x2="120" y2="150"/>
  <line x1="120" y1="150" x2="80" y2="165"/>
  <line x1="80" y1="165" x2="50" y2="135"/>
  <circle cx="40" cy="50" r="3.5" fill="currentColor"/>
  <circle cx="80" cy="35" r="2.5" fill="currentColor"/>
  <circle cx="110" cy="55" r="4" fill="currentColor"/>
  <circle cx="150" cy="40" r="2.5" fill="currentColor"/>
  <circle cx="170" cy="65" r="3" fill="currentColor"/>
  <circle cx="100" cy="90" r="3.5" fill="currentColor"/>
  <circle cx="65" cy="100" r="2.5" fill="currentColor"/>
  <circle cx="50" cy="135" r="3" fill="currentColor"/>
  <circle cx="130" cy="110" r="3" fill="currentColor"/>
  <circle cx="160" cy="130" r="2.5" fill="currentColor"/>
  <circle cx="120" cy="150" r="3.5" fill="currentColor"/>
  <circle cx="80" cy="165" r="2.5" fill="currentColor"/>
</svg>`},wc={id:"sound-wave",name:"Sound Wave",category:"musical",description:"Audio waveform arranged in a circle — sound made visible.",suggestedAnimation:"breathe",suggestedInstruments:["synth","lead","brass"],svgContent:(()=>{const r=[];for(let e=0;e<64;e++){const n=e/64*2*Math.PI-Math.PI/2,s=12+18*Math.abs(Math.sin(e*.4))*Math.abs(Math.cos(e*.15)),i=45-s/2,o=45+s/2,a=100+i*Math.cos(n),c=100+i*Math.sin(n),l=100+o*Math.cos(n),h=100+o*Math.sin(n);r.push(`<line x1="${a.toFixed(1)}" y1="${c.toFixed(1)}" x2="${l.toFixed(1)}" y2="${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  ${r.join(`
  `)}
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
</svg>`})()},kc={id:"vinyl-grooves",name:"Vinyl Grooves",category:"musical",description:"Concentric record grooves with a tonearm line — music etched in vinyl.",suggestedAnimation:"spin",suggestedInstruments:["bass","pluck"],svgContent:(()=>{const r=[];for(let t=1;t<=12;t++){const e=15+t*6;r.push(`<circle cx="100" cy="100" r="${e}" opacity="${.3+t/12*.5}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  ${r.join(`
  `)}
  <circle cx="100" cy="100" r="10" stroke-width="1.2"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
  <line x1="100" y1="100" x2="170" y2="30" stroke-width="1.5" opacity="0.7"/>
  <circle cx="170" cy="30" r="4" fill="currentColor" opacity="0.7"/>
</svg>`})()},Tc={id:"geometric-flames",name:"Geometric Flames",category:"musical",description:"A ring of stylized flame shapes — rhythm and fire intertwined.",suggestedAnimation:"breathe",suggestedInstruments:["drums"],svgContent:(()=>{const r=[];for(let e=0;e<12;e++){const n=e/12*2*Math.PI-Math.PI/2,s=1/12*Math.PI*.6,i=40,o=82,a=100+i*Math.cos(n-s),c=100+i*Math.sin(n-s),l=100+i*Math.cos(n+s),h=100+i*Math.sin(n+s),u=100+o*Math.cos(n),d=100+o*Math.sin(n),p=(i+o)/2,m=100+p*Math.cos(n-s*.5),y=100+p*Math.sin(n-s*.5),g=100+p*Math.cos(n+s*.5),f=100+p*Math.sin(n+s*.5);r.push(`<path d="M${a.toFixed(1)},${c.toFixed(1)} Q${m.toFixed(1)},${y.toFixed(1)} ${u.toFixed(1)},${d.toFixed(1)} Q${g.toFixed(1)},${f.toFixed(1)} ${l.toFixed(1)},${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="40" stroke-width="0.8"/>
  ${r.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},Cc={id:"frequency-spectrum",name:"Frequency Spectrum",category:"musical",description:"Radial frequency analysis bars — the visual fingerprint of sound.",suggestedAnimation:"breathe",suggestedInstruments:["marimba"],svgContent:(()=>{const r=[];for(let n=0;n<48;n++){const s=n/48*2*Math.PI-Math.PI/2,i=15+40*Math.abs(Math.sin(n*.7)*Math.cos(n*.3)+.3*Math.sin(n*1.5)),o=30+Math.min(i,55),a=100+30*Math.cos(s),c=100+30*Math.sin(s),l=100+o*Math.cos(s),h=100+o*Math.sin(s);r.push(`<line x1="${a.toFixed(1)}" y1="${c.toFixed(1)}" x2="${l.toFixed(1)}" y2="${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2">
  ${r.join(`
  `)}
  <circle cx="100" cy="100" r="30" stroke-width="1" fill="none"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`})()},Sc={id:"circuit-board",name:"Circuit Board",category:"electronic",description:"Grid lines with right-angle connections and junction dots — digital circuitry.",suggestedAnimation:"none",suggestedInstruments:["synth","bass"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="88" stroke-width="0.6" opacity="0.3"/>
  <line x1="30" y1="50" x2="80" y2="50"/>
  <line x1="80" y1="50" x2="80" y2="30"/>
  <line x1="80" y1="50" x2="130" y2="50"/>
  <line x1="130" y1="50" x2="130" y2="80"/>
  <line x1="130" y1="80" x2="170" y2="80"/>
  <line x1="50" y1="80" x2="50" y2="120"/>
  <line x1="50" y1="120" x2="90" y2="120"/>
  <line x1="90" y1="120" x2="90" y2="100"/>
  <line x1="90" y1="100" x2="130" y2="100"/>
  <line x1="130" y1="100" x2="130" y2="140"/>
  <line x1="130" y1="140" x2="160" y2="140"/>
  <line x1="40" y1="150" x2="80" y2="150"/>
  <line x1="80" y1="150" x2="80" y2="170"/>
  <line x1="100" y1="140" x2="100" y2="170"/>
  <line x1="60" y1="80" x2="90" y2="80"/>
  <circle cx="80" cy="50" r="3" fill="currentColor"/>
  <circle cx="130" cy="80" r="3" fill="currentColor"/>
  <circle cx="50" cy="120" r="3" fill="currentColor"/>
  <circle cx="90" cy="100" r="3" fill="currentColor"/>
  <circle cx="130" cy="140" r="3" fill="currentColor"/>
  <circle cx="80" cy="150" r="3" fill="currentColor"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
  <rect x="94" y="94" width="12" height="12" stroke-width="1.5"/>
</svg>`},Ec={id:"waveform-oscilloscope",name:"Waveform Oscilloscope",category:"electronic",description:"Overlapping sine, square, and sawtooth waves in a rounded display — oscilloscope readout.",suggestedAnimation:"breathe",suggestedInstruments:["lead","synth"],svgContent:(()=>{const r=[],t=[];for(let s=20;s<=180;s+=2){const i=80+25*Math.sin((s-20)*Math.PI/40);t.push(`${s},${i.toFixed(1)}`)}r.push(`<polyline points="${t.join(" ")}" opacity="0.9"/>`);const e=[];for(let s=20;s<=180;s++){const i=(s-20)/40*Math.PI,o=100+20*(Math.sin(i)>=0?1:-1);e.push(`${s},${o}`)}r.push(`<polyline points="${e.join(" ")}" opacity="0.6"/>`);const n=[];for(let s=20;s<=180;s++){const o=120+20*(2*((s-20)%40/40)-1);n.push(`${s},${o.toFixed(1)}`)}return r.push(`<polyline points="${n.join(" ")}" opacity="0.45"/>`),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <rect x="15" y="25" width="170" height="150" rx="12" stroke-width="1.5"/>
  ${r.join(`
  `)}
</svg>`})()},Mc={id:"dj-turntable",name:"DJ Turntable",category:"electronic",description:"Concentric circles with a tonearm line — vinyl DJ platter.",suggestedAnimation:"spin",suggestedInstruments:["drums","bass"],svgContent:(()=>{const r=[];for(let t=1;t<=8;t++)r.push(`<circle cx="95" cy="100" r="${t*10}" opacity="${.2+t*.07}"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="95" cy="100" r="88" stroke-width="1.5"/>
  ${r.join(`
  `)}
  <circle cx="95" cy="100" r="8" stroke-width="1.2"/>
  <circle cx="95" cy="100" r="2.5" fill="currentColor"/>
  <line x1="95" y1="100" x2="172" y2="35" stroke-width="2"/>
  <line x1="172" y1="35" x2="180" y2="25" stroke-width="2.5"/>
  <circle cx="180" cy="25" r="4" fill="currentColor" opacity="0.7"/>
</svg>`})()},Ic={id:"equalizer-bars",name:"Equalizer Bars",category:"electronic",description:"Vertical bars of varying heights in an arc — graphic equalizer display.",suggestedAnimation:"breathe",suggestedInstruments:["drums","synth"],svgContent:(()=>{const r=[],e=[30,50,70,85,95,80,65,90,75,60,85,70,55,45,35,25];for(let n=0;n<16;n++){const s=25+n*10,i=e[n],o=160-i;r.push(`<rect x="${s}" y="${o}" width="6" height="${i}" rx="1" opacity="${.5+i/95*.5}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="currentColor" stroke="none">
  <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" stroke-width="0.6" opacity="0.3"/>
  ${r.join(`
  `)}
</svg>`})()},Ac={id:"celtic-knot",name:"Celtic Knot",category:"world",description:"Interlocking braided loop with no beginning or end — eternal Celtic knotwork.",suggestedAnimation:"breathe",suggestedInstruments:["harp","woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2.5">
  <path d="M100,30 C140,30 170,55 170,85 C170,115 145,130 120,115 C95,100 85,80 100,60 C115,40 140,50 140,70 C140,90 120,100 100,90 C80,80 75,55 100,40" stroke-width="2"/>
  <path d="M100,170 C60,170 30,145 30,115 C30,85 55,70 80,85 C105,100 115,120 100,140 C85,160 60,150 60,130 C60,110 80,100 100,110 C120,120 125,145 100,160" stroke-width="2"/>
  <path d="M100,30 C60,30 30,55 30,85 C30,100 40,112 55,115"/>
  <path d="M100,170 C140,170 170,145 170,115 C170,100 160,88 145,85"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},Nc={id:"zen-enso",name:"Zen Enso",category:"world",description:"Single incomplete brushstroke circle — the Zen symbol of enlightenment and the void.",suggestedAnimation:"breathe",suggestedInstruments:["bells","pad"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor">
  <path d="M155,60 C185,90 185,140 150,165 C115,190 65,185 40,155 C15,125 15,75 45,45 C75,15 125,15 150,40" stroke-width="8" stroke-linecap="round" opacity="0.85"/>
  <path d="M150,40 C152,42 154,45 155,48" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
  <circle cx="100" cy="100" r="2" fill="currentColor" opacity="0.4"/>
</svg>`},Pc={id:"african-mask",name:"African Mask",category:"world",description:"Geometric symmetric face pattern — stylized traditional African mask.",suggestedAnimation:"float",suggestedInstruments:["drums","marimba"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <ellipse cx="100" cy="95" rx="55" ry="75"/>
  <ellipse cx="100" cy="95" rx="48" ry="68" stroke-dasharray="4,3" opacity="0.5"/>
  <ellipse cx="78" cy="78" rx="14" ry="10"/>
  <ellipse cx="122" cy="78" rx="14" ry="10"/>
  <circle cx="78" cy="78" r="5" fill="currentColor"/>
  <circle cx="122" cy="78" r="5" fill="currentColor"/>
  <line x1="100" y1="88" x2="100" y2="112" stroke-width="2"/>
  <ellipse cx="100" cy="118" rx="8" ry="4" stroke-width="1.5"/>
  <line x1="68" y1="60" x2="55" y2="42"/>
  <line x1="132" y1="60" x2="145" y2="42"/>
  <path d="M75,140 Q100,160 125,140" stroke-width="1"/>
  <line x1="100" y1="20" x2="100" y2="35" stroke-width="2"/>
  <line x1="90" y1="22" x2="90" y2="32"/>
  <line x1="110" y1="22" x2="110" y2="32"/>
</svg>`},Rc={id:"mandala-lotus-eight",name:"Eight-Fold Lotus",category:"world",description:"Eight-fold symmetric mandala — distinct from lotus-mandala with sharper pointed petals.",suggestedAnimation:"spin",suggestedInstruments:["strings","bells"],svgContent:(()=>{const r=[];for(let t=0;t<8;t++){const e=t*45*Math.PI/180,n=80,s=18,i=e-s*Math.PI/180/2,o=e+s*Math.PI/180/2,a=100+25*Math.cos(i),c=100+25*Math.sin(i),l=100+25*Math.cos(o),h=100+25*Math.sin(o),u=100+n*Math.cos(e),d=100+n*Math.sin(e),p=100+55*Math.cos(e-.15),m=100+55*Math.sin(e-.15),y=100+55*Math.cos(e+.15),g=100+55*Math.sin(e+.15);r.push(`<path d="M${a.toFixed(1)},${c.toFixed(1)} Q${p.toFixed(1)},${m.toFixed(1)} ${u.toFixed(1)},${d.toFixed(1)} Q${y.toFixed(1)},${g.toFixed(1)} ${l.toFixed(1)},${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
  <circle cx="100" cy="100" r="25"/>
  ${r.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},Dc={id:"single-circle",name:"Single Circle",category:"minimalist",description:"One circle and a center dot — pure minimal form.",suggestedAnimation:"breathe",suggestedInstruments:["piano"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2">
  <circle cx="100" cy="100" r="70"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},Bc={id:"three-lines",name:"Three Lines",category:"minimalist",description:"Three parallel horizontal lines — minimal and grounded.",suggestedAnimation:"float",suggestedInstruments:["bass"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2.5">
  <line x1="40" y1="80" x2="160" y2="80"/>
  <line x1="40" y1="100" x2="160" y2="100"/>
  <line x1="40" y1="120" x2="160" y2="120"/>
</svg>`},Fc={id:"dot-matrix",name:"Dot Matrix",category:"minimalist",description:"5x5 grid of dots — digital minimalism.",suggestedAnimation:"none",suggestedInstruments:["pluck","marimba"],svgContent:(()=>{const r=[];for(let t=0;t<5;t++)for(let e=0;e<5;e++){const n=55+e*22.5,s=55+t*22.5,i=t===2&&e===2?5:3.5;r.push(`<circle cx="${n}" cy="${s}" r="${i}" fill="currentColor"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${r.join(`
  `)}
</svg>`})()},Oc=[tc,ec,nc,sc,ic,oc,rc,ac,cc,lc,hc,uc,dc,pc,fc,mc,gc,yc,vc,bc,_c,xc,wc,kc,Tc,Cc,Sc,Ec,Mc,Ic,Ac,Nc,Pc,Rc,Dc,Bc,Fc];new Map(Oc.map(r=>[r.id,r]));const li=[{id:"cosmic",name:"Cosmic",description:"Deep blues, purples, and golds. The default cosmic palette.",palette:[{position:0,color:[.035,.045,.16]},{position:.2,color:[.08,.2,.6]},{position:.35,color:[.35,.15,.55]},{position:.55,color:[.85,.7,.22]},{position:.75,color:[1,1,1]},{position:1,color:[.035,.045,.16]}],interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2],suggestedGenres:["classical","ambient","electronic"],suggestedInstruments:["piano","strings","synth","pad","cello"],suggestedModes:["major","minor"],tempoRange:[60,180]},{id:"warm-jazz",name:"Warm Jazz",description:"Ambers, deep reds, and warm golds. Rich warm tones for intimate performances.",palette:[{position:0,color:[.12,.04,.02]},{position:.2,color:[.45,.12,.05]},{position:.35,color:[.7,.25,.08]},{position:.55,color:[.9,.6,.15]},{position:.75,color:[1,.85,.4]},{position:1,color:[.12,.04,.02]}],interiorColor:[.06,.02,.01],glowColor:[.25,.1,.04],suggestedGenres:["jazz","blues","soul"],suggestedInstruments:["piano","bass","brass","woodwind"],suggestedModes:["major","minor"],tempoRange:[60,100]},{id:"neon-electric",name:"Neon Electric",description:"Hot pinks, electric blues, and cyber greens. Bright saturated energy.",palette:[{position:0,color:[.02,.01,.08]},{position:.2,color:[.9,.05,.5]},{position:.35,color:[.1,.4,.95]},{position:.55,color:[0,.9,.5]},{position:.75,color:[1,1,.2]},{position:1,color:[.02,.01,.08]}],interiorColor:[.01,.005,.04],glowColor:[.3,.05,.2],suggestedGenres:["electronic","synthwave","techno"],suggestedInstruments:["synth","lead","drums","bass","subbass","wobble"],suggestedModes:["minor"],tempoRange:[120,180]},{id:"earth-ambient",name:"Earth Ambient",description:"Forest greens, clay browns, and misty grays. Natural and grounding.",palette:[{position:0,color:[.05,.06,.04]},{position:.2,color:[.15,.25,.1]},{position:.35,color:[.35,.3,.15]},{position:.55,color:[.2,.45,.18]},{position:.75,color:[.6,.55,.45]},{position:1,color:[.05,.06,.04]}],interiorColor:[.03,.03,.02],glowColor:[.08,.12,.05],suggestedGenres:["ambient","new-age","folk"],suggestedInstruments:["pad","strings","harp","woodwind","flute"],suggestedModes:["major"],tempoRange:[50,90]},{id:"ocean-deep",name:"Ocean Deep",description:"Teals, deep navy, and bioluminescent greens. Mysterious underwater depths.",palette:[{position:0,color:[.01,.03,.08]},{position:.2,color:[.02,.1,.25]},{position:.35,color:[0,.3,.35]},{position:.55,color:[.05,.55,.45]},{position:.75,color:[.2,.8,.6]},{position:1,color:[.01,.03,.08]}],interiorColor:[.005,.015,.04],glowColor:[.02,.15,.12],suggestedGenres:["ambient","downtempo","experimental"],suggestedInstruments:["bass","pad","synth","strings","subbass"],suggestedModes:["minor"],tempoRange:[50,100]},{id:"fire-forge",name:"Fire Forge",description:"Reds, oranges, black, and white-hot. Intense volcanic energy.",palette:[{position:0,color:[.05,.01,0]},{position:.2,color:[.6,.05,0]},{position:.35,color:[.9,.3,0]},{position:.55,color:[1,.6,.1]},{position:.75,color:[1,.95,.8]},{position:1,color:[.05,.01,0]}],interiorColor:[.03,.005,0],glowColor:[.25,.05,0],suggestedGenres:["metal","industrial","drum-and-bass"],suggestedInstruments:["drums","brass","lead","synth","wobble"],suggestedModes:["minor"],tempoRange:[110,200]},{id:"aurora",name:"Aurora",description:"Greens, purples, soft pinks, and icy blues. Ethereal northern lights.",palette:[{position:0,color:[.02,.03,.06]},{position:.2,color:[.1,.5,.3]},{position:.35,color:[.3,.2,.6]},{position:.55,color:[.7,.4,.6]},{position:.75,color:[.5,.8,.9]},{position:1,color:[.02,.03,.06]}],interiorColor:[.01,.015,.03],glowColor:[.06,.15,.1],suggestedGenres:["ambient","classical","new-age"],suggestedInstruments:["bells","harp","strings","pad","flute","cello"],suggestedModes:["major"],tempoRange:[60,120]},{id:"midnight",name:"Midnight",description:"Near-blacks, deep indigos, and silver. Minimal dark palette.",palette:[{position:0,color:[.01,.01,.02]},{position:.2,color:[.03,.03,.08]},{position:.35,color:[.06,.05,.15]},{position:.55,color:[.12,.1,.25]},{position:.75,color:[.6,.6,.7]},{position:1,color:[.01,.01,.02]}],interiorColor:[.005,.005,.01],glowColor:[.04,.03,.08],suggestedGenres:["ambient","dark-ambient","minimal"],suggestedInstruments:["woodwind","pad","strings","piano","cello","subbass"],suggestedModes:["minor"],tempoRange:[50,80]},{id:"sunrise",name:"Sunrise",description:"Soft pinks, peach, gold, and sky blue. Warm and optimistic dawn.",palette:[{position:0,color:[.08,.04,.06]},{position:.2,color:[.6,.25,.3]},{position:.35,color:[.9,.5,.3]},{position:.55,color:[1,.8,.35]},{position:.75,color:[.5,.7,.9]},{position:1,color:[.08,.04,.06]}],interiorColor:[.04,.02,.03],glowColor:[.2,.1,.08],suggestedGenres:["classical","folk","pop"],suggestedInstruments:["piano","harp","strings","bells","cello","choir"],suggestedModes:["major"],tempoRange:[80,120]},{id:"crystal",name:"Crystal",description:"Ice whites, light blues, and prismatic rainbows. Bright and clean.",palette:[{position:0,color:[.7,.75,.85]},{position:.2,color:[.4,.6,.9]},{position:.35,color:[.6,.3,.8]},{position:.55,color:[.3,.8,.7]},{position:.75,color:[.95,.95,1]},{position:1,color:[.7,.75,.85]}],interiorColor:[.15,.16,.2],glowColor:[.1,.12,.2],suggestedGenres:["classical","electronic","new-age"],suggestedInstruments:["bells","pluck","harp","piano","flute"],suggestedModes:["major"],tempoRange:[80,140]},{id:"hip-hop-gold",name:"Hip-Hop Gold",description:"Blacks, gold, and royal purple. Bold and luxurious street energy.",palette:[{position:0,color:[.03,.02,.05]},{position:.2,color:[.15,.08,.25]},{position:.35,color:[.4,.3,.1]},{position:.55,color:[.85,.7,.15]},{position:.75,color:[1,.85,.3]},{position:1,color:[.03,.02,.05]}],interiorColor:[.015,.01,.025],glowColor:[.2,.15,.05],suggestedGenres:["hip-hop","rap","trap"],suggestedInstruments:["bass","drums","synth","lead","subbass"],suggestedModes:["minor"],tempoRange:[80,140]},{id:"world-spice",name:"World Spice",description:"Saffron, terracotta, and turquoise. Warm earthy tones of world music.",palette:[{position:0,color:[.1,.04,.02]},{position:.2,color:[.6,.25,.08]},{position:.35,color:[.85,.55,.1]},{position:.55,color:[.9,.75,.2]},{position:.75,color:[.15,.55,.55]},{position:1,color:[.1,.04,.02]}],interiorColor:[.05,.02,.01],glowColor:[.2,.1,.03],suggestedGenres:["world","folk","raga","latin"],suggestedInstruments:["marimba","harp","woodwind","drums"],suggestedModes:["major","minor"],tempoRange:[70,130]},{id:"punk-raw",name:"Punk Raw",description:"Stark red, black, and white flash. Raw aggressive energy.",palette:[{position:0,color:[.04,.02,.02]},{position:.2,color:[.5,.02,.02]},{position:.35,color:[.85,.05,.05]},{position:.55,color:[1,.15,.1]},{position:.75,color:[.95,.95,.95]},{position:1,color:[.04,.02,.02]}],interiorColor:[.02,.01,.01],glowColor:[.3,.02,.02],suggestedGenres:["punk","garage","noise-rock"],suggestedInstruments:["drums","bass","lead","brass"],suggestedModes:["minor"],tempoRange:[140,220]},{id:"gospel-light",name:"Gospel Light",description:"Warm whites, gold, and lavender. Uplifting spiritual radiance.",palette:[{position:0,color:[.15,.1,.12]},{position:.2,color:[.5,.35,.5]},{position:.35,color:[.8,.65,.3]},{position:.55,color:[1,.9,.5]},{position:.75,color:[.95,.92,.88]},{position:1,color:[.15,.1,.12]}],interiorColor:[.08,.05,.06],glowColor:[.2,.15,.1],suggestedGenres:["gospel","choir","spiritual"],suggestedInstruments:["organ","piano","strings","brass","choir"],suggestedModes:["major"],tempoRange:[70,130]},{id:"vapor-wave",name:"Vaporwave",description:"Pastel pink, cyan, and soft purple. Dreamy retro-digital nostalgia.",palette:[{position:0,color:[.1,.05,.15]},{position:.2,color:[.6,.3,.65]},{position:.35,color:[.9,.5,.7]},{position:.55,color:[.4,.8,.85]},{position:.75,color:[.7,.6,.9]},{position:1,color:[.1,.05,.15]}],interiorColor:[.05,.025,.075],glowColor:[.2,.1,.2],suggestedGenres:["vaporwave","lo-fi","chillwave"],suggestedInstruments:["synth","pad","pluck","piano"],suggestedModes:["major","minor"],tempoRange:[70,110]},{id:"forest-night",name:"Forest Night",description:"Dark greens and bioluminescent accents. Mysterious nocturnal nature.",palette:[{position:0,color:[.01,.04,.02]},{position:.2,color:[.02,.1,.05]},{position:.35,color:[.05,.2,.1]},{position:.55,color:[.1,.35,.15]},{position:.75,color:[.2,.7,.4]},{position:1,color:[.01,.04,.02]}],interiorColor:[.005,.02,.01],glowColor:[.03,.1,.05],suggestedGenres:["dark-ambient","drone","meditation"],suggestedInstruments:["pad","woodwind","bells","strings","flute"],suggestedModes:["minor"],tempoRange:[40,80]}],ln=new Map(li.map(r=>[r.id,r]));function Lc(r,t,e){let n=li[0],s=-1;for(const i of li){let o=0;const a=r.filter(u=>i.suggestedInstruments.includes(u)),c=[4,3,2,1];for(let u=0;u<Math.min(a.length,c.length);u++)o+=c[u];r.includes(i.suggestedInstruments[0])&&(o+=2),i.suggestedModes.includes(t)&&(o+=3);const[l,h]=i.tempoRange;if(e>=l&&e<=h){const u=(l+h)/2,d=(h-l)/2,p=Math.abs(e-u);o+=2+(1-p/d)}else{const u=e<l?l-e:e-h;u<30&&(o+=Math.max(0,1-u/30))}o>s&&(s=o,n=i)}return n}function Ks(r,t,e,n){switch(n){case"step":return r;case"linear":return r+(t-r)*e;case"exponential":{const s=Math.max(.001,r),i=Math.max(.001,t);return s*Math.pow(i/s,e)}case"smooth":{const s=e*e*(3-2*e);return r+(t-r)*s}default:return r+(t-r)*e}}function Vc(r,t){const{keyframes:e}=r;if(e.length===0)return null;let n=t;if(e.length>=2&&r.loopMode&&r.loopMode!=="none"){const h=e[0].beat,u=e[e.length-1].beat,d=u-h;if(d>0&&t>u){const p=t-h;if(r.loopMode==="loop")n=h+p%d;else if(r.loopMode==="pingpong"){const m=p/d,y=Math.floor(m)%2===1,g=p%d;n=y?u-g:h+g}}}if(n<=e[0].beat)return{center:[...e[0].center],zoom:e[0].zoom};if(n>=e[e.length-1].beat){const h=e[e.length-1];return{center:[...h.center],zoom:h.zoom}}let s=0,i=e.length-1;for(;s<i-1;){const h=s+i>>1;e[h].beat<=n?s=h:i=h}const o=e[s],a=e[i],c=a.beat-o.beat;if(c<=0)return{center:[...o.center],zoom:o.zoom};const l=(n-o.beat)/c;return{center:[Ks(o.center[0],a.center[0],l,a.curve),Ks(o.center[1],a.center[1],l,a.curve)],zoom:Ks(o.zoom,a.zoom,l,a.curve)}}const qc={flashColor:[0,0,0],flashIntensity:0,rippleCenter:[.5,.5],rippleAmount:0,zoomMultiplier:1,lerpOverride:null},Uc={crossfade:2,"hard-cut":.05,"zoom-punch":.5,"pull-back":1.5,"flash-white":.8,"flash-black":.8,"bloom-burst":1,ripple:1.5};class zc{constructor(){v(this,"activeTransitions",[])}trigger(t,e){const n=e??Uc[t];let s=0,i=[0,0,0],o=1,a=0,c=null;switch(t){case"crossfade":c=.08;break;case"hard-cut":c=1;break;case"zoom-punch":o=1.5;break;case"pull-back":o=.3;break;case"flash-white":i=[1,1,1],s=1;break;case"flash-black":i=[0,0,0],s=1;break;case"bloom-burst":i=[1,1,1],s=.5;break;case"ripple":a=1;break}this.activeTransitions.push({type:t,elapsed:0,duration:n,initialFlash:s,flashColor:i,initialZoom:o,initialRipple:a,initialLerp:c})}tick(t){if(this.activeTransitions.length===0)return{...qc};let e=[0,0,0],n=0,s=[.5,.5],i=0,o=1,a=null;const c=[];for(let l=0;l<this.activeTransitions.length;l++){const h=this.activeTransitions[l];h.elapsed+=t;const u=Math.min(h.elapsed/h.duration,1);if(u>=1){c.push(l);continue}switch(h.type){case"crossfade":a=h.initialLerp*(1-u),a>.02||(a=null);break;case"hard-cut":a=h.initialLerp;break;case"zoom-punch":{const d=Math.exp(-u*6);o*=1+(h.initialZoom-1)*d;break}case"pull-back":{const d=u*u*(3-2*u);o*=h.initialZoom+(1-h.initialZoom)*d;break}case"flash-white":case"flash-black":{const d=Math.exp(-u*4),p=h.initialFlash*d;p>n&&(n=p,e=[...h.flashColor]);break}case"bloom-burst":{const d=Math.exp(-u*3.5),p=h.initialFlash*d;p>n&&(n=p,e=[...h.flashColor]);break}case"ripple":{const d=Math.exp(-u*3);i=Math.max(i,h.initialRipple*d),s=[.5,.5];break}}}for(let l=c.length-1;l>=0;l--)this.activeTransitions.splice(c[l],1);return{flashColor:e,flashIntensity:n,rippleCenter:s,rippleAmount:i,zoomMultiplier:o,lerpOverride:a}}}const jc={clean:{bloomIntensity:.05,vignetteStrength:.3,chromaticAmount:0,trailAmount:0,anamorphicStreak:0},cinematic:{bloomIntensity:.25,vignetteStrength:.55,chromaticAmount:.003,trailAmount:.2,anamorphicStreak:.15},dreamy:{bloomIntensity:.45,vignetteStrength:.35,chromaticAmount:.001,trailAmount:.6,anamorphicStreak:0},intense:{bloomIntensity:.55,vignetteStrength:.2,chromaticAmount:.006,trailAmount:0,anamorphicStreak:.35},reactive:null},Wc={C:0,G:1/12,D:2/12,A:3/12,E:4/12,B:5/12,"F#":6/12,Gb:6/12,Db:7/12,"C#":7/12,Ab:8/12,"G#":8/12,Eb:9/12,"D#":9/12,Bb:10/12,"A#":10/12,F:11/12},vo=[[.035,.045,.16],[.08,.2,.6],[.35,.15,.55],[.85,.7,.22],[1,1,1],[.035,.045,.16]];function Et(r,t,e){return r+(t-r)*e}class $c{constructor(){v(this,"currentParams",{center:[0,0],zoom:.35,maxIterations:200,colorShift:0,colorCycles:1.5,juliaC:[-.4,.6],time:0,palette:vo.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});v(this,"targetParams",{...this.currentParams,center:[...this.currentParams.center],juliaC:[...this.currentParams.juliaC],palette:vo.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});v(this,"beatPosition",0);v(this,"lerpFactor",.02);v(this,"agentInfluence",null);v(this,"manualTheme",null);v(this,"currentThemeId","cosmic");v(this,"visualizationMode","julia");v(this,"sections",[]);v(this,"currentSection",null);v(this,"sectionModeCallback",null);v(this,"postParams",{bloomIntensity:.15,vignetteStrength:.5,chromaticAmount:0,trailAmount:0,anamorphicStreak:0,flashColor:[0,0,0],flashIntensity:0,rippleCenter:[.5,.5],rippleAmount:0});v(this,"transitionEngine",new zc);v(this,"energyCurve",[]);v(this,"cameraPath",null);v(this,"currentTension",0);v(this,"audioAnalysis",null);v(this,"beatKick",0);v(this,"audioZoomPulse",1);v(this,"audioColorSpeed",0);v(this,"audioJuliaSpeed",1);v(this,"audioReactivityScale",1);v(this,"postOverrides",{})}setTheme(t){t==="auto"?this.manualTheme=null:this.manualTheme=t,this.applyTheme(t==="auto"?this.currentThemeId:t)}applyTheme(t){const e=ln.get(t);e&&(this.currentThemeId=t,this.targetParams.palette=e.palette.map(n=>[...n.color]),this.targetParams.interiorColor=[...e.interiorColor],this.targetParams.glowColor=[...e.glowColor])}setVisualizationMode(t){this.visualizationMode=t,this.applyModeDefaults(t)}getVisualizationMode(){return this.visualizationMode}updateSections(t){this.sections=t}onSectionModeChange(t){this.sectionModeCallback=t}getPostParams(){return this.postParams}triggerTransition(t,e){this.transitionEngine.trigger(t,e)}updateEnergyCurve(t){this.energyCurve=t}setCameraPath(t){this.cameraPath=t}setAudioReactivityScale(t){this.audioReactivityScale=Math.max(0,Math.min(1,t))}getAudioReactivityScale(){return this.audioReactivityScale}setMoodPreset(t){this.postOverrides=jc[t]??{}}setPostProcessOverride(t,e){e===null?delete this.postOverrides[t]:this.postOverrides[t]=e}clearPostProcessOverrides(){this.postOverrides={}}getEnergyFromCurve(t){const e=this.energyCurve;if(e.length===0||t<e[0].beat)return-1;if(t>=e[e.length-1].beat)return e[e.length-1].energy;let n=0,s=e.length-1;for(;n<s-1;){const l=n+s>>1;e[l].beat<=t?n=l:s=l}const i=e[n],o=e[s],a=o.beat-i.beat;if(a<=0)return i.energy;const c=(t-i.beat)/a;switch(o.curve){case"step":return i.energy;case"linear":return i.energy+(o.energy-i.energy)*c;case"exponential":{const l=Math.max(.001,i.energy),h=Math.max(.001,o.energy);return l*Math.pow(h/l,c)}case"smooth":{const l=c*c*(3-2*c);return i.energy+(o.energy-i.energy)*l}default:return i.energy+(o.energy-i.energy)*c}}applyModeDefaults(t){switch(t){case"julia":case"mandelbrot":break;case"domain-warp":this.targetParams.zoom=.5,this.targetParams.colorCycles=2,this.targetParams.maxIterations=150;break;case"voronoi":this.targetParams.zoom=.4,this.targetParams.colorCycles=1,this.targetParams.maxIterations=100;break;case"flow-field":this.targetParams.zoom=.45,this.targetParams.colorCycles=1.5,this.targetParams.maxIterations=200;break;case"kaleidoscope":this.targetParams.zoom=.5,this.targetParams.colorCycles=2.5,this.targetParams.maxIterations=150;break;case"reaction-diffusion":this.targetParams.zoom=.5,this.targetParams.colorCycles=1.5,this.targetParams.maxIterations=100;break}}updateFromComposition(t){const e=this.getActiveNotes(t);if(e.length===0)this.targetParams.center=[0,0],this.targetParams.zoom=.35,this.targetParams.maxIterations=200,this.targetParams.colorCycles=1.5;else{const a=(e.reduce((f,b)=>f+b.pitch,0)/e.length-64)/64*1.5,c=e.map(f=>f.pitch),h=-.5+(Math.max(...c)-Math.min(...c))/127*.5,d=.5+new Set(e.map(f=>f.pitch%12)).size*.15,p=e.reduce((f,b)=>f+b.velocity,0)/e.length,m=Math.round(80+p/127*220),g=.45/(1+e.length*.01);this.targetParams.center=[h,a],this.targetParams.zoom=g,this.targetParams.maxIterations=m,this.targetParams.colorCycles=d}const n=t.metadata.key.root,s=Wc[n]??0,i=t.metadata.key.mode;if(this.targetParams.colorShift=s+(i==="minor"?.1:0),!this.manualTheme){const o=t.tracks.map(l=>l.instrument),a=t.metadata.tempo,c=Lc(o,i,a);c.id!==this.currentThemeId&&this.applyTheme(c.id)}}updateBeat(t){this.beatPosition=t;const e=this.sections.find(n=>t>=n.startBeat&&t<n.endBeat)??null;e!==this.currentSection&&(this.currentSection=e,e?(this.lerpFactor=.05,e.transitionIn&&this.transitionEngine.trigger(e.transitionIn),e.visualMode&&(this.visualizationMode=e.visualMode,this.applyModeDefaults(e.visualMode),this.sectionModeCallback&&this.sectionModeCallback(e.visualMode)),e.visualTheme&&this.applyTheme(e.visualTheme)):this.lerpFactor=.02)}applyAgentInfluence(t){this.agentInfluence=t}applyAudioAnalysis(t){this.audioAnalysis=t;const e=this.audioReactivityScale;this.audioZoomPulse=1+t.bass*.15*e,this.audioJuliaSpeed=1+t.mid*2*e,this.audioColorSpeed=t.high*.02*e,t.isBeat&&(this.beatKick=Math.max(this.beatKick,.08*t.beatStrength*e))}resetPlaybackState(){this.beatPosition=0,this.currentSection=null,this.lerpFactor=.02,this.beatKick=0,this.audioZoomPulse=1,this.audioColorSpeed=0,this.audioJuliaSpeed=1,this.audioAnalysis=null,this.currentTension=0}getCurrentThemeId(){return this.currentThemeId}tick(t=.016){var l,h,u,d;const e=this.transitionEngine.tick(t),n=e.lerpOverride!==null?e.lerpOverride:this.lerpFactor;if(this.currentParams.center=[Et(this.currentParams.center[0],this.targetParams.center[0],n),Et(this.currentParams.center[1],this.targetParams.center[1],n)],this.currentParams.zoom=Et(this.currentParams.zoom,this.targetParams.zoom,n),this.cameraPath){const p=Vc(this.cameraPath,this.beatPosition);if(p&&(this.currentParams.center=p.center,this.currentParams.zoom=p.zoom,this.cameraPath.audioModulation&&this.audioAnalysis)){const m=this.cameraPath.audioModulation;if(m.bassSway>0){const y=this.audioAnalysis.bass*m.bassSway*.1;this.currentParams.center[0]+=y*Math.sin(this.beatPosition*.1),this.currentParams.center[1]+=y*Math.cos(this.beatPosition*.1)}if(m.centroidDrift>0){const y=(this.audioAnalysis.spectralCentroid-.5)*m.centroidDrift*.05;this.currentParams.center[0]+=y,this.currentParams.center[1]+=y*.7}m.beatPulseZoom>0&&this.audioAnalysis.isBeat&&(this.beatKick=Math.max(this.beatKick,m.beatPulseZoom*.1*this.audioAnalysis.beatStrength))}}this.agentInfluence&&(this.currentParams.zoom*=this.agentInfluence.zoomMultiplier),this.currentParams.zoom*=this.audioZoomPulse*(1+this.beatKick),this.beatKick*=.85;const s=(((l=this.audioAnalysis)==null?void 0:l.rms)??0)*30;if(this.currentParams.maxIterations=Math.min(500,Math.round(Et(this.currentParams.maxIterations,this.targetParams.maxIterations,n)+s)),this.currentParams.colorShift=Et(this.currentParams.colorShift,this.targetParams.colorShift,n),this.agentInfluence&&(this.currentParams.colorShift+=this.agentInfluence.colorShiftDelta),this.currentParams.colorShift+=this.audioColorSpeed,this.audioAnalysis&&(this.currentParams.colorShift+=(this.audioAnalysis.spectralCentroid-.5)*.01),this.currentParams.colorShift=(this.currentParams.colorShift%1+1)%1,this.currentParams.colorCycles=Et(this.currentParams.colorCycles,this.targetParams.colorCycles,n),this.currentParams.palette&&this.targetParams.palette)for(let p=0;p<6;p++)for(let m=0;m<3;m++)this.currentParams.palette[p][m]=Et(this.currentParams.palette[p][m],this.targetParams.palette[p][m],n);if(this.currentParams.interiorColor&&this.targetParams.interiorColor)for(let p=0;p<3;p++)this.currentParams.interiorColor[p]=Et(this.currentParams.interiorColor[p],this.targetParams.interiorColor[p],n);if(this.currentParams.glowColor&&this.targetParams.glowColor)for(let p=0;p<3;p++)this.currentParams.glowColor[p]=Et(this.currentParams.glowColor[p],this.targetParams.glowColor[p],n);const i=.03*this.audioJuliaSpeed;switch(this.visualizationMode){case"julia":case"mandelbrot":this.currentParams.juliaC=[.7885*Math.sin(this.beatPosition*i),.7885*Math.cos(this.beatPosition*i*.7)];break;case"domain-warp":case"kaleidoscope":this.currentParams.juliaC=[.3+.2*Math.sin(this.beatPosition*i),.3+.2*Math.cos(this.beatPosition*i)];break;case"flow-field":this.currentParams.juliaC=[.5*Math.sin(this.beatPosition*i*.3),.5*Math.cos(this.beatPosition*i*.3)];break;case"voronoi":this.currentParams.juliaC=[Math.sin(this.beatPosition*i*.5),Math.cos(this.beatPosition*i*.5)];break;case"reaction-diffusion":this.currentParams.juliaC=[.04+.02*Math.sin(this.beatPosition*i*.2),.06+.005*Math.cos(this.beatPosition*i*.15)];break}if(this.agentInfluence&&(this.currentParams.juliaC[0]+=this.agentInfluence.juliaCDelta[0],this.currentParams.juliaC[1]+=this.agentInfluence.juliaCDelta[1]),this.energyCurve.length>=2){const p=this.getEnergyFromCurve(this.beatPosition),m=this.getEnergyFromCurve(this.beatPosition-2);if(p>=0&&m>=0){const y=p-m;this.currentTension=p*.5+Math.max(0,y)*2,this.currentTension=Math.min(1,Math.max(0,this.currentTension))}}const o=1+this.currentTension*.3;this.currentParams.juliaC[0]*=o,this.currentParams.juliaC[1]*=o,this.currentParams.audioBass=(((h=this.audioAnalysis)==null?void 0:h.bass)??0)*this.audioReactivityScale,this.currentParams.audioEnergy=(((u=this.audioAnalysis)==null?void 0:u.rms)??0)*this.audioReactivityScale;const a=this.getEnergyFromCurve(this.beatPosition),c=a>=0?a:((d=this.currentSection)==null?void 0:d.energyLevel)??.15;if(this.postParams.bloomIntensity=Et(.15,.6,c),this.postParams.vignetteStrength=Et(.5,.3,c),this.postParams.chromaticAmount=Et(0,.006,c),this.postParams.vignetteStrength+=this.currentTension*.1,this.postParams.chromaticAmount+=this.currentTension*.002,this.postParams.flashColor=e.flashColor,this.postParams.flashIntensity=e.flashIntensity,this.postParams.rippleCenter=e.rippleCenter,this.postParams.rippleAmount=e.rippleAmount,this.currentParams.zoom*=e.zoomMultiplier,this.postParams.trailAmount=c<.3?Et(0,.6,1-c/.3):0,this.postParams.anamorphicStreak=c>.5?Et(0,.4,(c-.5)*2):0,this.postOverrides.bloomIntensity!==void 0&&(this.postParams.bloomIntensity=this.postOverrides.bloomIntensity),this.postOverrides.vignetteStrength!==void 0&&(this.postParams.vignetteStrength=this.postOverrides.vignetteStrength),this.postOverrides.chromaticAmount!==void 0&&(this.postParams.chromaticAmount=this.postOverrides.chromaticAmount),this.postOverrides.trailAmount!==void 0&&(this.postParams.trailAmount=this.postOverrides.trailAmount),this.postOverrides.anamorphicStreak!==void 0&&(this.postParams.anamorphicStreak=this.postOverrides.anamorphicStreak),this.currentSection){const p=this.currentSection.energyLevel;this.currentParams.zoom+=this.targetParams.zoom*(p*.15),this.currentParams.colorCycles=Math.min(4,this.currentParams.colorCycles*Et(1,1.3,p)),this.currentParams.maxIterations=Math.min(500,Math.round(this.currentParams.maxIterations*Et(1,1.2,p)))}return this.currentParams.time+=t,this.currentParams}getActiveNotes(t){const e=[];for(const n of t.tracks)n.muted||e.push(...n.notes);return e}}class Gc{constructor(t="ws://localhost:9900"){v(this,"ws",null);v(this,"composition",null);v(this,"reconnectTimer",null);v(this,"stateListeners",[]);v(this,"playbackListeners",[]);v(this,"connectionListeners",[]);v(this,"compositionListListeners",[]);v(this,"agentVisualsListeners",[]);v(this,"themeListeners",[]);v(this,"visualizationModeListeners",[]);v(this,"blueprintListeners",[]);v(this,"cameraPathListeners",[]);v(this,"layerSetupListeners",[]);v(this,"transitionTriggerListeners",[]);v(this,"url");this.url=t,this.connect()}connect(){try{console.log("[state] Connecting to",this.url),this.ws=new WebSocket(this.url),this.ws.onopen=()=>{console.log("[state] WebSocket connected"),this.notifyConnection(!0),this.send({type:"list_compositions"}),this.reconnectTimer&&(clearTimeout(this.reconnectTimer),this.reconnectTimer=null)},this.ws.onmessage=t=>{try{const e=JSON.parse(t.data);console.log("[state] Received:",e.type),this.handleMessage(e)}catch(e){console.error("[state] Error handling message:",e)}},this.ws.onclose=t=>{console.log("[state] WebSocket closed, code:",t.code,"reason:",t.reason),this.notifyConnection(!1),this.scheduleReconnect()},this.ws.onerror=t=>{var e;console.error("[state] WebSocket error:",t),(e=this.ws)==null||e.close()}}catch{this.scheduleReconnect()}}scheduleReconnect(){this.reconnectTimer||(this.reconnectTimer=setTimeout(()=>{this.reconnectTimer=null,this.connect()},2e3))}handleMessage(t){switch(t.type){case"state_update":this.composition=t.composition,this.stateListeners.forEach(e=>e(t.composition));break;case"playback_command":this.playbackListeners.forEach(e=>e(t.command));break;case"beat_position":break;case"composition_list":this.compositionListListeners.forEach(e=>e(t.compositions));break;case"agent_visuals_update":this.agentVisualsListeners.forEach(e=>e(t.visuals));break;case"theme_update":this.themeListeners.forEach(e=>e(t.themeId));break;case"visualization_mode":this.visualizationModeListeners.forEach(e=>e(t.mode));break;case"blueprint_update":this.blueprintListeners.forEach(e=>e(t.blueprint));break;case"camera_path_update":this.cameraPathListeners.forEach(e=>e(t.cameraPath));break;case"layer_setup_update":this.layerSetupListeners.forEach(e=>e(t.layerSetup));break;case"transition_trigger":this.transitionTriggerListeners.forEach(e=>e(t.transitionType,t.duration));break}}notifyConnection(t){this.connectionListeners.forEach(e=>e(t))}getComposition(){return this.composition}isConnected(){var t;return((t=this.ws)==null?void 0:t.readyState)===WebSocket.OPEN}onStateUpdate(t){this.stateListeners.push(t)}removeStateListener(t){const e=this.stateListeners.indexOf(t);e>=0&&this.stateListeners.splice(e,1)}onPlaybackCommand(t){this.playbackListeners.push(t)}onConnectionChange(t){this.connectionListeners.push(t)}onCompositionList(t){this.compositionListListeners.push(t)}onAgentVisualsUpdate(t){this.agentVisualsListeners.push(t)}onThemeUpdate(t){this.themeListeners.push(t)}onVisualizationModeUpdate(t){this.visualizationModeListeners.push(t)}onBlueprintUpdate(t){this.blueprintListeners.push(t)}onCameraPathUpdate(t){this.cameraPathListeners.push(t)}onLayerSetupUpdate(t){this.layerSetupListeners.push(t)}onTransitionTrigger(t){this.transitionTriggerListeners.push(t)}send(t){var e;return((e=this.ws)==null?void 0:e.readyState)===WebSocket.OPEN?(this.ws.send(JSON.stringify(t)),!0):(console.warn("[state] Message dropped (WebSocket not connected):",t),!1)}destroy(){var t;this.reconnectTimer&&clearTimeout(this.reconnectTimer),(t=this.ws)==null||t.close(),this.stateListeners=[],this.playbackListeners=[],this.connectionListeners=[],this.compositionListListeners=[],this.agentVisualsListeners=[],this.themeListeners=[],this.visualizationModeListeners=[],this.blueprintListeners=[],this.cameraPathListeners=[],this.layerSetupListeners=[],this.transitionTriggerListeners=[]}}const _r="15.1.22",bo=(r,t,e)=>({endTime:t,insertTime:e,type:"exponentialRampToValue",value:r}),_o=(r,t,e)=>({endTime:t,insertTime:e,type:"linearRampToValue",value:r}),hi=(r,t)=>({startTime:t,type:"setValue",value:r}),xr=(r,t,e)=>({duration:e,startTime:t,type:"setValueCurve",values:r}),wr=(r,t,{startTime:e,target:n,timeConstant:s})=>n+(t-n)*Math.exp((e-r)/s),on=r=>r.type==="exponentialRampToValue",fs=r=>r.type==="linearRampToValue",Ee=r=>on(r)||fs(r),wi=r=>r.type==="setValue",ve=r=>r.type==="setValueCurve",ms=(r,t,e,n)=>{const s=r[t];return s===void 0?n:Ee(s)||wi(s)?s.value:ve(s)?s.values[s.values.length-1]:wr(e,ms(r,t-1,s.startTime,n),s)},xo=(r,t,e,n,s)=>e===void 0?[n.insertTime,s]:Ee(e)?[e.endTime,e.value]:wi(e)?[e.startTime,e.value]:ve(e)?[e.startTime+e.duration,e.values[e.values.length-1]]:[e.startTime,ms(r,t-1,e.startTime,s)],ui=r=>r.type==="cancelAndHold",di=r=>r.type==="cancelScheduledValues",Se=r=>ui(r)||di(r)?r.cancelTime:on(r)||fs(r)?r.endTime:r.startTime,wo=(r,t,e,{endTime:n,value:s})=>e===s?s:0<e&&0<s||e<0&&s<0?e*(s/e)**((r-t)/(n-t)):0,ko=(r,t,e,{endTime:n,value:s})=>e+(r-t)/(n-t)*(s-e),Xc=(r,t)=>{const e=Math.floor(t),n=Math.ceil(t);return e===n?r[e]:(1-(t-e))*r[e]+(1-(n-t))*r[n]},Hc=(r,{duration:t,startTime:e,values:n})=>{const s=(r-e)/t*(n.length-1);return Xc(n,s)},os=r=>r.type==="setTarget";class Yc{constructor(t){this._automationEvents=[],this._currenTime=0,this._defaultValue=t}[Symbol.iterator](){return this._automationEvents[Symbol.iterator]()}add(t){const e=Se(t);if(ui(t)||di(t)){const n=this._automationEvents.findIndex(i=>di(t)&&ve(i)?i.startTime+i.duration>=e:Se(i)>=e),s=this._automationEvents[n];if(n!==-1&&(this._automationEvents=this._automationEvents.slice(0,n)),ui(t)){const i=this._automationEvents[this._automationEvents.length-1];if(s!==void 0&&Ee(s)){if(i!==void 0&&os(i))throw new Error("The internal list is malformed.");const o=i===void 0?s.insertTime:ve(i)?i.startTime+i.duration:Se(i),a=i===void 0?this._defaultValue:ve(i)?i.values[i.values.length-1]:i.value,c=on(s)?wo(e,o,a,s):ko(e,o,a,s),l=on(s)?bo(c,e,this._currenTime):_o(c,e,this._currenTime);this._automationEvents.push(l)}if(i!==void 0&&os(i)&&this._automationEvents.push(hi(this.getValue(e),e)),i!==void 0&&ve(i)&&i.startTime+i.duration>e){const o=e-i.startTime,a=(i.values.length-1)/i.duration,c=Math.max(2,1+Math.ceil(o*a)),l=o/(c-1)*a,h=i.values.slice(0,c);if(l<1)for(let u=1;u<c;u+=1){const d=l*u%1;h[u]=i.values[u-1]*(1-d)+i.values[u]*d}this._automationEvents[this._automationEvents.length-1]=xr(h,i.startTime,o)}}}else{const n=this._automationEvents.findIndex(o=>Se(o)>e),s=n===-1?this._automationEvents[this._automationEvents.length-1]:this._automationEvents[n-1];if(s!==void 0&&ve(s)&&Se(s)+s.duration>e)return!1;const i=on(t)?bo(t.value,t.endTime,this._currenTime):fs(t)?_o(t.value,e,this._currenTime):t;if(n===-1)this._automationEvents.push(i);else{if(ve(t)&&e+t.duration>Se(this._automationEvents[n]))return!1;this._automationEvents.splice(n,0,i)}}return!0}flush(t){const e=this._automationEvents.findIndex(n=>Se(n)>t);if(e>1){const n=this._automationEvents.slice(e-1),s=n[0];os(s)&&n.unshift(hi(ms(this._automationEvents,e-2,s.startTime,this._defaultValue),s.startTime)),this._automationEvents=n}}getValue(t){if(this._automationEvents.length===0)return this._defaultValue;const e=this._automationEvents.findIndex(o=>Se(o)>t),n=this._automationEvents[e],s=(e===-1?this._automationEvents.length:e)-1,i=this._automationEvents[s];if(i!==void 0&&os(i)&&(n===void 0||!Ee(n)||n.insertTime>t))return wr(t,ms(this._automationEvents,s-1,i.startTime,this._defaultValue),i);if(i!==void 0&&wi(i)&&(n===void 0||!Ee(n)))return i.value;if(i!==void 0&&ve(i)&&(n===void 0||!Ee(n)||i.startTime+i.duration>t))return t<i.startTime+i.duration?Hc(t,i):i.values[i.values.length-1];if(i!==void 0&&Ee(i)&&(n===void 0||!Ee(n)))return i.value;if(n!==void 0&&on(n)){const[o,a]=xo(this._automationEvents,s,i,n,this._defaultValue);return wo(t,o,a,n)}if(n!==void 0&&fs(n)){const[o,a]=xo(this._automationEvents,s,i,n,this._defaultValue);return ko(t,o,a,n)}return this._defaultValue}}const Qc=r=>({cancelTime:r,type:"cancelAndHold"}),Zc=r=>({cancelTime:r,type:"cancelScheduledValues"}),Kc=(r,t)=>({endTime:t,type:"exponentialRampToValue",value:r}),Jc=(r,t)=>({endTime:t,type:"linearRampToValue",value:r}),tl=(r,t,e)=>({startTime:t,target:r,timeConstant:e,type:"setTarget"}),el=()=>new DOMException("","AbortError"),nl=r=>(t,e,[n,s,i],o)=>{r(t[s],[e,n,i],a=>a[0]===e&&a[1]===n,o)},sl=r=>(t,e,n)=>{const s=[];for(let i=0;i<n.numberOfInputs;i+=1)s.push(new Set);r.set(t,{activeInputs:s,outputs:new Set,passiveInputs:new WeakMap,renderer:e})},il=r=>(t,e)=>{r.set(t,{activeInputs:new Set,passiveInputs:new WeakMap,renderer:e})},hn=new WeakSet,kr=new WeakMap,ki=new WeakMap,Tr=new WeakMap,Ti=new WeakMap,As=new WeakMap,Cr=new WeakMap,pi=new WeakMap,fi=new WeakMap,mi=new WeakMap,Sr={construct(){return Sr}},ol=r=>{try{const t=new Proxy(r,Sr);new t}catch{return!1}return!0},To=/^import(?:(?:[\s]+[\w]+|(?:[\s]+[\w]+[\s]*,)?[\s]*\{[\s]*[\w]+(?:[\s]+as[\s]+[\w]+)?(?:[\s]*,[\s]*[\w]+(?:[\s]+as[\s]+[\w]+)?)*[\s]*}|(?:[\s]+[\w]+[\s]*,)?[\s]*\*[\s]+as[\s]+[\w]+)[\s]+from)?(?:[\s]*)("([^"\\]|\\.)+"|'([^'\\]|\\.)+')(?:[\s]*);?/,Co=(r,t)=>{const e=[];let n=r.replace(/^[\s]+/,""),s=n.match(To);for(;s!==null;){const i=s[1].slice(1,-1),o=s[0].replace(/([\s]+)?;?$/,"").replace(i,new URL(i,t).toString());e.push(o),n=n.slice(s[0].length).replace(/^[\s]+/,""),s=n.match(To)}return[e.join(";"),n]},So=r=>{if(r!==void 0&&!Array.isArray(r))throw new TypeError("The parameterDescriptors property of given value for processorCtor is not an array.")},Eo=r=>{if(!ol(r))throw new TypeError("The given value for processorCtor should be a constructor.");if(r.prototype===null||typeof r.prototype!="object")throw new TypeError("The given value for processorCtor should have a prototype.")},rl=(r,t,e,n,s,i,o,a,c,l,h,u,d)=>{let p=0;return(m,y,g={credentials:"omit"})=>{const f=h.get(m);if(f!==void 0&&f.has(y))return Promise.resolve();const b=l.get(m);if(b!==void 0){const _=b.get(y);if(_!==void 0)return _}const w=i(m),k=w.audioWorklet===void 0?s(y).then(([_,C])=>{const[T,x]=Co(_,C),E=`${T};((a,b)=>{(a[b]=a[b]||[]).push((AudioWorkletProcessor,global,registerProcessor,sampleRate,self,window)=>{${x}
})})(window,'_AWGS')`;return e(E)}).then(()=>{const _=d._AWGS.pop();if(_===void 0)throw new SyntaxError;n(w.currentTime,w.sampleRate,()=>_(class{},void 0,(C,T)=>{if(C.trim()==="")throw t();const x=fi.get(w);if(x!==void 0){if(x.has(C))throw t();Eo(T),So(T.parameterDescriptors),x.set(C,T)}else Eo(T),So(T.parameterDescriptors),fi.set(w,new Map([[C,T]]))},w.sampleRate,void 0,void 0))}):Promise.all([s(y),Promise.resolve(r(u,u))]).then(([[_,C],T])=>{const x=p+1;p=x;const[E,A]=Co(_,C),P=`${E};((AudioWorkletProcessor,registerProcessor)=>{${A}
})(${T?"AudioWorkletProcessor":"class extends AudioWorkletProcessor {__b=new WeakSet();constructor(){super();(p=>p.postMessage=(q=>(m,t)=>q.call(p,m,t?t.filter(u=>!this.__b.has(u)):t))(p.postMessage))(this.port)}}"},(n,p)=>registerProcessor(n,class extends p{${T?"":"__c = (a) => a.forEach(e=>this.__b.add(e.buffer));"}process(i,o,p){${T?"":"i.forEach(this.__c);o.forEach(this.__c);this.__c(Object.values(p));"}return super.process(i.map(j=>j.some(k=>k.length===0)?[]:j),o,p)}}));registerProcessor('__sac${x}',class extends AudioWorkletProcessor{process(){return !1}})`,V=new Blob([P],{type:"application/javascript; charset=utf-8"}),F=URL.createObjectURL(V);return w.audioWorklet.addModule(F,g).then(()=>{if(a(w))return w;const O=o(w);return O.audioWorklet.addModule(F,g).then(()=>O)}).then(O=>{if(c===null)throw new SyntaxError;try{new c(O,`__sac${x}`)}catch{throw new SyntaxError}}).finally(()=>URL.revokeObjectURL(F))});return b===void 0?l.set(m,new Map([[y,k]])):b.set(y,k),k.then(()=>{const _=h.get(m);_===void 0?h.set(m,new Set([y])):_.add(y)}).finally(()=>{const _=l.get(m);_!==void 0&&_.delete(y)}),k}},ee=(r,t)=>{const e=r.get(t);if(e===void 0)throw new Error("A value with the given key could not be found.");return e},Ns=(r,t)=>{const e=Array.from(r).filter(t);if(e.length>1)throw Error("More than one element was found.");if(e.length===0)throw Error("No element was found.");const[n]=e;return r.delete(n),n},Er=(r,t,e,n)=>{const s=ee(r,t),i=Ns(s,o=>o[0]===e&&o[1]===n);return s.size===0&&r.delete(t),i},Un=r=>ee(Cr,r),un=r=>{if(hn.has(r))throw new Error("The AudioNode is already stored.");hn.add(r),Un(r).forEach(t=>t(!0))},Mr=r=>"port"in r,zn=r=>{if(!hn.has(r))throw new Error("The AudioNode is not stored.");hn.delete(r),Un(r).forEach(t=>t(!1))},gi=(r,t)=>{!Mr(r)&&t.every(e=>e.size===0)&&zn(r)},al=(r,t,e,n,s,i,o,a,c,l,h,u,d)=>{const p=new WeakMap;return(m,y,g,f,b)=>{const{activeInputs:w,passiveInputs:k}=i(y),{outputs:_}=i(m),C=a(m),T=x=>{const E=c(y),A=c(m);if(x){const M=Er(k,m,g,f);r(w,m,M,!1),!b&&!u(m)&&e(A,E,g,f),d(y)&&un(y)}else{const M=n(w,m,g,f);t(k,f,M,!1),!b&&!u(m)&&s(A,E,g,f);const I=o(y);if(I===0)h(y)&&gi(y,w);else{const N=p.get(y);N!==void 0&&clearTimeout(N),p.set(y,setTimeout(()=>{h(y)&&gi(y,w)},I*1e3))}}};return l(_,[y,g,f],x=>x[0]===y&&x[1]===g&&x[2]===f,!0)?(C.add(T),h(m)?r(w,m,[g,f,T],!0):t(k,f,[m,g,T],!0),!0):!1}},cl=r=>(t,e,[n,s,i],o)=>{const a=t.get(n);a===void 0?t.set(n,new Set([[s,e,i]])):r(a,[s,e,i],c=>c[0]===s&&c[1]===e,o)},ll=r=>(t,e)=>{const n=r(t,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});e.connect(n).connect(t.destination);const s=()=>{e.removeEventListener("ended",s),e.disconnect(n),n.disconnect()};e.addEventListener("ended",s)},hl=r=>(t,e)=>{r(t).add(e)},ul={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",fftSize:2048,maxDecibels:-30,minDecibels:-100,smoothingTimeConstant:.8},dl=(r,t,e,n,s,i)=>class extends r{constructor(a,c){const l=s(a),h={...ul,...c},u=n(l,h),d=i(l)?t():null;super(a,!1,u,d),this._nativeAnalyserNode=u}get fftSize(){return this._nativeAnalyserNode.fftSize}set fftSize(a){this._nativeAnalyserNode.fftSize=a}get frequencyBinCount(){return this._nativeAnalyserNode.frequencyBinCount}get maxDecibels(){return this._nativeAnalyserNode.maxDecibels}set maxDecibels(a){const c=this._nativeAnalyserNode.maxDecibels;if(this._nativeAnalyserNode.maxDecibels=a,!(a>this._nativeAnalyserNode.minDecibels))throw this._nativeAnalyserNode.maxDecibels=c,e()}get minDecibels(){return this._nativeAnalyserNode.minDecibels}set minDecibels(a){const c=this._nativeAnalyserNode.minDecibels;if(this._nativeAnalyserNode.minDecibels=a,!(this._nativeAnalyserNode.maxDecibels>a))throw this._nativeAnalyserNode.minDecibels=c,e()}get smoothingTimeConstant(){return this._nativeAnalyserNode.smoothingTimeConstant}set smoothingTimeConstant(a){this._nativeAnalyserNode.smoothingTimeConstant=a}getByteFrequencyData(a){this._nativeAnalyserNode.getByteFrequencyData(a)}getByteTimeDomainData(a){this._nativeAnalyserNode.getByteTimeDomainData(a)}getFloatFrequencyData(a){this._nativeAnalyserNode.getFloatFrequencyData(a)}getFloatTimeDomainData(a){this._nativeAnalyserNode.getFloatTimeDomainData(a)}},Pt=(r,t)=>r.context===t,pl=(r,t,e)=>()=>{const n=new WeakMap,s=async(i,o)=>{let a=t(i);if(!Pt(a,o)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,fftSize:a.fftSize,maxDecibels:a.maxDecibels,minDecibels:a.minDecibels,smoothingTimeConstant:a.smoothingTimeConstant};a=r(o,l)}return n.set(o,a),await e(i,o,a),a};return{render(i,o){const a=n.get(o);return a!==void 0?Promise.resolve(a):s(i,o)}}},gs=r=>{try{r.copyToChannel(new Float32Array(1),0,-1)}catch{return!1}return!0},pe=()=>new DOMException("","IndexSizeError"),Ci=r=>{r.getChannelData=(t=>e=>{try{return t.call(r,e)}catch(n){throw n.code===12?pe():n}})(r.getChannelData)},fl={numberOfChannels:1},ml=(r,t,e,n,s,i,o,a)=>{let c=null;return class Ir{constructor(h){if(s===null)throw new Error("Missing the native OfflineAudioContext constructor.");const{length:u,numberOfChannels:d,sampleRate:p}={...fl,...h};c===null&&(c=new s(1,1,44100));const m=n!==null&&t(i,i)?new n({length:u,numberOfChannels:d,sampleRate:p}):c.createBuffer(d,u,p);if(m.numberOfChannels===0)throw e();return typeof m.copyFromChannel!="function"?(o(m),Ci(m)):t(gs,()=>gs(m))||a(m),r.add(m),m}static[Symbol.hasInstance](h){return h!==null&&typeof h=="object"&&Object.getPrototypeOf(h)===Ir.prototype||r.has(h)}}},Ot=-34028234663852886e22,Dt=-Ot,be=r=>hn.has(r),gl={buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1},yl=(r,t,e,n,s,i,o,a)=>class extends r{constructor(l,h){const u=i(l),d={...gl,...h},p=s(u,d),m=o(u),y=m?t():null;super(l,!1,p,y),this._audioBufferSourceNodeRenderer=y,this._isBufferNullified=!1,this._isBufferSet=d.buffer!==null,this._nativeAudioBufferSourceNode=p,this._onended=null,this._playbackRate=e(this,m,p.playbackRate,Dt,Ot)}get buffer(){return this._isBufferNullified?null:this._nativeAudioBufferSourceNode.buffer}set buffer(l){if(this._nativeAudioBufferSourceNode.buffer=l,l!==null){if(this._isBufferSet)throw n();this._isBufferSet=!0}}get loop(){return this._nativeAudioBufferSourceNode.loop}set loop(l){this._nativeAudioBufferSourceNode.loop=l}get loopEnd(){return this._nativeAudioBufferSourceNode.loopEnd}set loopEnd(l){this._nativeAudioBufferSourceNode.loopEnd=l}get loopStart(){return this._nativeAudioBufferSourceNode.loopStart}set loopStart(l){this._nativeAudioBufferSourceNode.loopStart=l}get onended(){return this._onended}set onended(l){const h=typeof l=="function"?a(this,l):null;this._nativeAudioBufferSourceNode.onended=h;const u=this._nativeAudioBufferSourceNode.onended;this._onended=u!==null&&u===h?l:u}get playbackRate(){return this._playbackRate}start(l=0,h=0,u){if(this._nativeAudioBufferSourceNode.start(l,h,u),this._audioBufferSourceNodeRenderer!==null&&(this._audioBufferSourceNodeRenderer.start=u===void 0?[l,h]:[l,h,u]),this.context.state!=="closed"){un(this);const d=()=>{this._nativeAudioBufferSourceNode.removeEventListener("ended",d),be(this)&&zn(this)};this._nativeAudioBufferSourceNode.addEventListener("ended",d)}}stop(l=0){this._nativeAudioBufferSourceNode.stop(l),this._audioBufferSourceNodeRenderer!==null&&(this._audioBufferSourceNodeRenderer.stop=l)}},vl=(r,t,e,n,s)=>()=>{const i=new WeakMap;let o=null,a=null;const c=async(l,h)=>{let u=e(l);const d=Pt(u,h);if(!d){const p={buffer:u.buffer,channelCount:u.channelCount,channelCountMode:u.channelCountMode,channelInterpretation:u.channelInterpretation,loop:u.loop,loopEnd:u.loopEnd,loopStart:u.loopStart,playbackRate:u.playbackRate.value};u=t(h,p),o!==null&&u.start(...o),a!==null&&u.stop(a)}return i.set(h,u),d?await r(h,l.playbackRate,u.playbackRate):await n(h,l.playbackRate,u.playbackRate),await s(l,h,u),u};return{set start(l){o=l},set stop(l){a=l},render(l,h){const u=i.get(h);return u!==void 0?Promise.resolve(u):c(l,h)}}},bl=r=>"playbackRate"in r,_l=r=>"frequency"in r&&"gain"in r,xl=r=>"offset"in r,wl=r=>!("frequency"in r)&&"gain"in r,kl=r=>"detune"in r&&"frequency"in r&&!("gain"in r),Tl=r=>"pan"in r,Bt=r=>ee(kr,r),jn=r=>ee(Tr,r),yi=(r,t)=>{const{activeInputs:e}=Bt(r);e.forEach(s=>s.forEach(([i])=>{t.includes(r)||yi(i,[...t,r])}));const n=bl(r)?[r.playbackRate]:Mr(r)?Array.from(r.parameters.values()):_l(r)?[r.Q,r.detune,r.frequency,r.gain]:xl(r)?[r.offset]:wl(r)?[r.gain]:kl(r)?[r.detune,r.frequency]:Tl(r)?[r.pan]:[];for(const s of n){const i=jn(s);i!==void 0&&i.activeInputs.forEach(([o])=>yi(o,t))}be(r)&&zn(r)},Ar=r=>{yi(r.destination,[])},Cl=r=>r===void 0||typeof r=="number"||typeof r=="string"&&(r==="balanced"||r==="interactive"||r==="playback"),Sl=(r,t,e,n,s,i,o,a,c)=>class extends r{constructor(h={}){if(c===null)throw new Error("Missing the native AudioContext constructor.");let u;try{u=new c(h)}catch(m){throw m.code===12&&m.message==="sampleRate is not in range"?e():m}if(u===null)throw n();if(!Cl(h.latencyHint))throw new TypeError(`The provided value '${h.latencyHint}' is not a valid enum value of type AudioContextLatencyCategory.`);if(h.sampleRate!==void 0&&u.sampleRate!==h.sampleRate)throw e();super(u,2);const{latencyHint:d}=h,{sampleRate:p}=u;if(this._baseLatency=typeof u.baseLatency=="number"?u.baseLatency:d==="balanced"?512/p:d==="interactive"||d===void 0?256/p:d==="playback"?1024/p:Math.max(2,Math.min(128,Math.round(d*p/128)))*128/p,this._nativeAudioContext=u,c.name==="webkitAudioContext"?(this._nativeGainNode=u.createGain(),this._nativeOscillatorNode=u.createOscillator(),this._nativeGainNode.gain.value=1e-37,this._nativeOscillatorNode.connect(this._nativeGainNode).connect(u.destination),this._nativeOscillatorNode.start()):(this._nativeGainNode=null,this._nativeOscillatorNode=null),this._state=null,u.state==="running"){this._state="suspended";const m=()=>{this._state==="suspended"&&(this._state=null),u.removeEventListener("statechange",m)};u.addEventListener("statechange",m)}}get baseLatency(){return this._baseLatency}get state(){return this._state!==null?this._state:this._nativeAudioContext.state}close(){return this.state==="closed"?this._nativeAudioContext.close().then(()=>{throw t()}):(this._state==="suspended"&&(this._state=null),this._nativeAudioContext.close().then(()=>{this._nativeGainNode!==null&&this._nativeOscillatorNode!==null&&(this._nativeOscillatorNode.stop(),this._nativeGainNode.disconnect(),this._nativeOscillatorNode.disconnect()),Ar(this)}))}createMediaElementSource(h){return new s(this,{mediaElement:h})}createMediaStreamDestination(){return new i(this)}createMediaStreamSource(h){return new o(this,{mediaStream:h})}createMediaStreamTrackSource(h){return new a(this,{mediaStreamTrack:h})}resume(){return this._state==="suspended"?new Promise((h,u)=>{const d=()=>{this._nativeAudioContext.removeEventListener("statechange",d),this._nativeAudioContext.state==="running"?h():this.resume().then(h,u)};this._nativeAudioContext.addEventListener("statechange",d)}):this._nativeAudioContext.resume().catch(h=>{throw h===void 0||h.code===15?t():h})}suspend(){return this._nativeAudioContext.suspend().catch(h=>{throw h===void 0?t():h})}},El=(r,t,e,n,s,i,o,a)=>class extends r{constructor(l,h){const u=i(l),d=o(u),p=s(u,h,d),m=d?t(a):null;super(l,!1,p,m),this._isNodeOfNativeOfflineAudioContext=d,this._nativeAudioDestinationNode=p}get channelCount(){return this._nativeAudioDestinationNode.channelCount}set channelCount(l){if(this._isNodeOfNativeOfflineAudioContext)throw n();if(l>this._nativeAudioDestinationNode.maxChannelCount)throw e();this._nativeAudioDestinationNode.channelCount=l}get channelCountMode(){return this._nativeAudioDestinationNode.channelCountMode}set channelCountMode(l){if(this._isNodeOfNativeOfflineAudioContext)throw n();this._nativeAudioDestinationNode.channelCountMode=l}get maxChannelCount(){return this._nativeAudioDestinationNode.maxChannelCount}},Ml=r=>{const t=new WeakMap,e=async(n,s)=>{const i=s.destination;return t.set(s,i),await r(n,s,i),i};return{render(n,s){const i=t.get(s);return i!==void 0?Promise.resolve(i):e(n,s)}}},Il=(r,t,e,n,s,i,o,a)=>(c,l)=>{const h=l.listener,u=()=>{const _=new Float32Array(1),C=t(l,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:9}),T=o(l);let x=!1,E=[0,0,-1,0,1,0],A=[0,0,0];const M=()=>{if(x)return;x=!0;const V=n(l,256,9,0);V.onaudioprocess=({inputBuffer:F})=>{const O=[i(F,_,0),i(F,_,1),i(F,_,2),i(F,_,3),i(F,_,4),i(F,_,5)];O.some((L,U)=>L!==E[U])&&(h.setOrientation(...O),E=O);const S=[i(F,_,6),i(F,_,7),i(F,_,8)];S.some((L,U)=>L!==A[U])&&(h.setPosition(...S),A=S)},C.connect(V)},I=V=>F=>{F!==E[V]&&(E[V]=F,h.setOrientation(...E))},N=V=>F=>{F!==A[V]&&(A[V]=F,h.setPosition(...A))},P=(V,F,O)=>{const S=e(l,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:F});S.connect(C,0,V),S.start(),Object.defineProperty(S.offset,"defaultValue",{get(){return F}});const L=r({context:c},T,S.offset,Dt,Ot);return a(L,"value",U=>()=>U.call(L),U=>z=>{try{U.call(L,z)}catch(R){if(R.code!==9)throw R}M(),T&&O(z)}),L.cancelAndHoldAtTime=(U=>T?()=>{throw s()}:(...z)=>{const R=U.apply(L,z);return M(),R})(L.cancelAndHoldAtTime),L.cancelScheduledValues=(U=>T?()=>{throw s()}:(...z)=>{const R=U.apply(L,z);return M(),R})(L.cancelScheduledValues),L.exponentialRampToValueAtTime=(U=>T?()=>{throw s()}:(...z)=>{const R=U.apply(L,z);return M(),R})(L.exponentialRampToValueAtTime),L.linearRampToValueAtTime=(U=>T?()=>{throw s()}:(...z)=>{const R=U.apply(L,z);return M(),R})(L.linearRampToValueAtTime),L.setTargetAtTime=(U=>T?()=>{throw s()}:(...z)=>{const R=U.apply(L,z);return M(),R})(L.setTargetAtTime),L.setValueAtTime=(U=>T?()=>{throw s()}:(...z)=>{const R=U.apply(L,z);return M(),R})(L.setValueAtTime),L.setValueCurveAtTime=(U=>T?()=>{throw s()}:(...z)=>{const R=U.apply(L,z);return M(),R})(L.setValueCurveAtTime),L};return{forwardX:P(0,0,I(0)),forwardY:P(1,0,I(1)),forwardZ:P(2,-1,I(2)),positionX:P(6,0,N(0)),positionY:P(7,0,N(1)),positionZ:P(8,0,N(2)),upX:P(3,0,I(3)),upY:P(4,1,I(4)),upZ:P(5,0,I(5))}},{forwardX:d,forwardY:p,forwardZ:m,positionX:y,positionY:g,positionZ:f,upX:b,upY:w,upZ:k}=h.forwardX===void 0?u():h;return{get forwardX(){return d},get forwardY(){return p},get forwardZ(){return m},get positionX(){return y},get positionY(){return g},get positionZ(){return f},get upX(){return b},get upY(){return w},get upZ(){return k}}},ys=r=>"context"in r,Wn=r=>ys(r[0]),Ye=(r,t,e,n)=>{for(const s of r)if(e(s)){if(n)return!1;throw Error("The set contains at least one similar element.")}return r.add(t),!0},Mo=(r,t,[e,n],s)=>{Ye(r,[t,e,n],i=>i[0]===t&&i[1]===e,s)},Io=(r,[t,e,n],s)=>{const i=r.get(t);i===void 0?r.set(t,new Set([[e,n]])):Ye(i,[e,n],o=>o[0]===e,s)},gn=r=>"inputs"in r,vs=(r,t,e,n)=>{if(gn(t)){const s=t.inputs[n];return r.connect(s,e,0),[s,e,0]}return r.connect(t,e,n),[t,e,n]},Nr=(r,t,e)=>{for(const n of r)if(n[0]===t&&n[1]===e)return r.delete(n),n;return null},Al=(r,t,e)=>Ns(r,n=>n[0]===t&&n[1]===e),Pr=(r,t)=>{if(!Un(r).delete(t))throw new Error("Missing the expected event listener.")},Rr=(r,t,e)=>{const n=ee(r,t),s=Ns(n,i=>i[0]===e);return n.size===0&&r.delete(t),s},bs=(r,t,e,n)=>{gn(t)?r.disconnect(t.inputs[n],e,0):r.disconnect(t,e,n)},lt=r=>ee(ki,r),Fn=r=>ee(Ti,r),$e=r=>pi.has(r),ds=r=>!hn.has(r),Ao=(r,t)=>new Promise(e=>{if(t!==null)e(!0);else{const n=r.createScriptProcessor(256,1,1),s=r.createGain(),i=r.createBuffer(1,2,44100),o=i.getChannelData(0);o[0]=1,o[1]=1;const a=r.createBufferSource();a.buffer=i,a.loop=!0,a.connect(n).connect(r.destination),a.connect(s),a.disconnect(s),n.onaudioprocess=c=>{const l=c.inputBuffer.getChannelData(0);Array.prototype.some.call(l,h=>h===1)?e(!0):e(!1),a.stop(),n.onaudioprocess=null,a.disconnect(n),n.disconnect(r.destination)},a.start()}}),Js=(r,t)=>{const e=new Map;for(const n of r)for(const s of n){const i=e.get(s);e.set(s,i===void 0?1:i+1)}e.forEach((n,s)=>t(s,n))},_s=r=>"context"in r,Nl=r=>{const t=new Map;r.connect=(e=>(n,s=0,i=0)=>{const o=_s(n)?e(n,s,i):e(n,s),a=t.get(n);return a===void 0?t.set(n,[{input:i,output:s}]):a.every(c=>c.input!==i||c.output!==s)&&a.push({input:i,output:s}),o})(r.connect.bind(r)),r.disconnect=(e=>(n,s,i)=>{if(e.apply(r),n===void 0)t.clear();else if(typeof n=="number")for(const[o,a]of t){const c=a.filter(l=>l.output!==n);c.length===0?t.delete(o):t.set(o,c)}else if(t.has(n))if(s===void 0)t.delete(n);else{const o=t.get(n);if(o!==void 0){const a=o.filter(c=>c.output!==s&&(c.input!==i||i===void 0));a.length===0?t.delete(n):t.set(n,a)}}for(const[o,a]of t)a.forEach(c=>{_s(o)?r.connect(o,c.output,c.input):r.connect(o,c.output)})})(r.disconnect)},Pl=(r,t,e,n)=>{const{activeInputs:s,passiveInputs:i}=jn(t),{outputs:o}=Bt(r),a=Un(r),c=l=>{const h=lt(r),u=Fn(t);if(l){const d=Rr(i,r,e);Mo(s,r,d,!1),!n&&!$e(r)&&h.connect(u,e)}else{const d=Al(s,r,e);Io(i,d,!1),!n&&!$e(r)&&h.disconnect(u,e)}};return Ye(o,[t,e],l=>l[0]===t&&l[1]===e,!0)?(a.add(c),be(r)?Mo(s,r,[e,c],!0):Io(i,[r,e,c],!0),!0):!1},Rl=(r,t,e,n)=>{const{activeInputs:s,passiveInputs:i}=Bt(t),o=Nr(s[n],r,e);return o===null?[Er(i,r,e,n)[2],!1]:[o[2],!0]},Dl=(r,t,e)=>{const{activeInputs:n,passiveInputs:s}=jn(t),i=Nr(n,r,e);return i===null?[Rr(s,r,e)[1],!1]:[i[2],!0]},Si=(r,t,e,n,s)=>{const[i,o]=Rl(r,e,n,s);if(i!==null&&(Pr(r,i),o&&!t&&!$e(r)&&bs(lt(r),lt(e),n,s)),be(e)){const{activeInputs:a}=Bt(e);gi(e,a)}},Ei=(r,t,e,n)=>{const[s,i]=Dl(r,e,n);s!==null&&(Pr(r,s),i&&!t&&!$e(r)&&lt(r).disconnect(Fn(e),n))},Bl=(r,t)=>{const e=Bt(r),n=[];for(const s of e.outputs)Wn(s)?Si(r,t,...s):Ei(r,t,...s),n.push(s[0]);return e.outputs.clear(),n},Fl=(r,t,e)=>{const n=Bt(r),s=[];for(const i of n.outputs)i[1]===e&&(Wn(i)?Si(r,t,...i):Ei(r,t,...i),s.push(i[0]),n.outputs.delete(i));return s},Ol=(r,t,e,n,s)=>{const i=Bt(r);return Array.from(i.outputs).filter(o=>o[0]===e&&(n===void 0||o[1]===n)&&(s===void 0||o[2]===s)).map(o=>(Wn(o)?Si(r,t,...o):Ei(r,t,...o),i.outputs.delete(o),o[0]))},Ll=(r,t,e,n,s,i,o,a,c,l,h,u,d,p,m,y)=>class extends l{constructor(f,b,w,k){super(w),this._context=f,this._nativeAudioNode=w;const _=h(f);u(_)&&e(Ao,()=>Ao(_,y))!==!0&&Nl(w),ki.set(this,w),Cr.set(this,new Set),f.state!=="closed"&&b&&un(this),r(this,k,w)}get channelCount(){return this._nativeAudioNode.channelCount}set channelCount(f){this._nativeAudioNode.channelCount=f}get channelCountMode(){return this._nativeAudioNode.channelCountMode}set channelCountMode(f){this._nativeAudioNode.channelCountMode=f}get channelInterpretation(){return this._nativeAudioNode.channelInterpretation}set channelInterpretation(f){this._nativeAudioNode.channelInterpretation=f}get context(){return this._context}get numberOfInputs(){return this._nativeAudioNode.numberOfInputs}get numberOfOutputs(){return this._nativeAudioNode.numberOfOutputs}connect(f,b=0,w=0){if(b<0||b>=this._nativeAudioNode.numberOfOutputs)throw s();const k=h(this._context),_=m(k);if(d(f)||p(f))throw i();if(ys(f)){const x=lt(f);try{const A=vs(this._nativeAudioNode,x,b,w),M=ds(this);(_||M)&&this._nativeAudioNode.disconnect(...A),this.context.state!=="closed"&&!M&&ds(f)&&un(f)}catch(A){throw A.code===12?i():A}if(t(this,f,b,w,_)){const A=c([this],f);Js(A,n(_))}return f}const C=Fn(f);if(C.name==="playbackRate"&&C.maxValue===1024)throw o();try{this._nativeAudioNode.connect(C,b),(_||ds(this))&&this._nativeAudioNode.disconnect(C,b)}catch(x){throw x.code===12?i():x}if(Pl(this,f,b,_)){const x=c([this],f);Js(x,n(_))}}disconnect(f,b,w){let k;const _=h(this._context),C=m(_);if(f===void 0)k=Bl(this,C);else if(typeof f=="number"){if(f<0||f>=this.numberOfOutputs)throw s();k=Fl(this,C,f)}else{if(b!==void 0&&(b<0||b>=this.numberOfOutputs)||ys(f)&&w!==void 0&&(w<0||w>=f.numberOfInputs))throw s();if(k=Ol(this,C,f,b,w),k.length===0)throw i()}for(const T of k){const x=c([this],T);Js(x,a)}}},Vl=(r,t,e,n,s,i,o,a,c,l,h,u,d)=>(p,m,y,g=null,f=null)=>{const b=y.value,w=new Yc(b),k=m?n(w):null,_={get defaultValue(){return b},get maxValue(){return g===null?y.maxValue:g},get minValue(){return f===null?y.minValue:f},get value(){return y.value},set value(C){y.value=C,_.setValueAtTime(C,p.context.currentTime)},cancelAndHoldAtTime(C){if(typeof y.cancelAndHoldAtTime=="function")k===null&&w.flush(p.context.currentTime),w.add(s(C)),y.cancelAndHoldAtTime(C);else{const T=Array.from(w).pop();k===null&&w.flush(p.context.currentTime),w.add(s(C));const x=Array.from(w).pop();y.cancelScheduledValues(C),T!==x&&x!==void 0&&(x.type==="exponentialRampToValue"?y.exponentialRampToValueAtTime(x.value,x.endTime):x.type==="linearRampToValue"?y.linearRampToValueAtTime(x.value,x.endTime):x.type==="setValue"?y.setValueAtTime(x.value,x.startTime):x.type==="setValueCurve"&&y.setValueCurveAtTime(x.values,x.startTime,x.duration))}return _},cancelScheduledValues(C){return k===null&&w.flush(p.context.currentTime),w.add(i(C)),y.cancelScheduledValues(C),_},exponentialRampToValueAtTime(C,T){if(C===0)throw new RangeError;if(!Number.isFinite(T)||T<0)throw new RangeError;const x=p.context.currentTime;return k===null&&w.flush(x),Array.from(w).length===0&&(w.add(l(b,x)),y.setValueAtTime(b,x)),w.add(o(C,T)),y.exponentialRampToValueAtTime(C,T),_},linearRampToValueAtTime(C,T){const x=p.context.currentTime;return k===null&&w.flush(x),Array.from(w).length===0&&(w.add(l(b,x)),y.setValueAtTime(b,x)),w.add(a(C,T)),y.linearRampToValueAtTime(C,T),_},setTargetAtTime(C,T,x){return k===null&&w.flush(p.context.currentTime),w.add(c(C,T,x)),y.setTargetAtTime(C,T,x),_},setValueAtTime(C,T){return k===null&&w.flush(p.context.currentTime),w.add(l(C,T)),y.setValueAtTime(C,T),_},setValueCurveAtTime(C,T,x){const E=C instanceof Float32Array?C:new Float32Array(C);if(u!==null&&u.name==="webkitAudioContext"){const A=T+x,M=p.context.sampleRate,I=Math.ceil(T*M),N=Math.floor(A*M),P=N-I,V=new Float32Array(P);for(let O=0;O<P;O+=1){const S=(E.length-1)/x*((I+O)/M-T),L=Math.floor(S),U=Math.ceil(S);V[O]=L===U?E[L]:(1-(S-L))*E[L]+(1-(U-S))*E[U]}k===null&&w.flush(p.context.currentTime),w.add(h(V,T,x)),y.setValueCurveAtTime(V,T,x);const F=N/M;F<A&&d(_,V[V.length-1],F),d(_,E[E.length-1],A)}else k===null&&w.flush(p.context.currentTime),w.add(h(E,T,x)),y.setValueCurveAtTime(E,T,x);return _}};return e.set(_,y),t.set(_,p),r(_,k),_},ql=r=>({replay(t){for(const e of r)if(e.type==="exponentialRampToValue"){const{endTime:n,value:s}=e;t.exponentialRampToValueAtTime(s,n)}else if(e.type==="linearRampToValue"){const{endTime:n,value:s}=e;t.linearRampToValueAtTime(s,n)}else if(e.type==="setTarget"){const{startTime:n,target:s,timeConstant:i}=e;t.setTargetAtTime(s,n,i)}else if(e.type==="setValue"){const{startTime:n,value:s}=e;t.setValueAtTime(s,n)}else if(e.type==="setValueCurve"){const{duration:n,startTime:s,values:i}=e;t.setValueCurveAtTime(i,s,n)}else throw new Error("Can't apply an unknown automation.")}});class Dr{constructor(t){this._map=new Map(t)}get size(){return this._map.size}entries(){return this._map.entries()}forEach(t,e=null){return this._map.forEach((n,s)=>t.call(e,n,s,this))}get(t){return this._map.get(t)}has(t){return this._map.has(t)}keys(){return this._map.keys()}values(){return this._map.values()}}const Ul={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:1,numberOfOutputs:1,parameterData:{},processorOptions:{}},zl=(r,t,e,n,s,i,o,a,c,l,h,u,d,p)=>class extends t{constructor(y,g,f){var b;const w=a(y),k=c(w),_=h({...Ul,...f});d(_);const C=fi.get(w),T=C==null?void 0:C.get(g),x=k||w.state!=="closed"?w:(b=o(w))!==null&&b!==void 0?b:w,E=s(x,k?null:y.baseLatency,l,g,T,_),A=k?n(g,_,T):null;super(y,!0,E,A);const M=[];E.parameters.forEach((N,P)=>{const V=e(this,k,N);M.push([P,V])}),this._nativeAudioWorkletNode=E,this._onprocessorerror=null,this._parameters=new Dr(M),k&&r(w,this);const{activeInputs:I}=i(this);u(E,I)}get onprocessorerror(){return this._onprocessorerror}set onprocessorerror(y){const g=typeof y=="function"?p(this,y):null;this._nativeAudioWorkletNode.onprocessorerror=g;const f=this._nativeAudioWorkletNode.onprocessorerror;this._onprocessorerror=f!==null&&f===g?y:f}get parameters(){return this._parameters===null?this._nativeAudioWorkletNode.parameters:this._parameters}get port(){return this._nativeAudioWorkletNode.port}};function xs(r,t,e,n,s){if(typeof r.copyFromChannel=="function")t[e].byteLength===0&&(t[e]=new Float32Array(128)),r.copyFromChannel(t[e],n,s);else{const i=r.getChannelData(n);if(t[e].byteLength===0)t[e]=i.slice(s,s+128);else{const o=new Float32Array(i.buffer,s*Float32Array.BYTES_PER_ELEMENT,128);t[e].set(o)}}}const Br=(r,t,e,n,s)=>{typeof r.copyToChannel=="function"?t[e].byteLength!==0&&r.copyToChannel(t[e],n,s):t[e].byteLength!==0&&r.getChannelData(n).set(t[e],s)},ws=(r,t)=>{const e=[];for(let n=0;n<r;n+=1){const s=[],i=typeof t=="number"?t:t[n];for(let o=0;o<i;o+=1)s.push(new Float32Array(128));e.push(s)}return e},jl=(r,t)=>{const e=ee(mi,r),n=lt(t);return ee(e,n)},Wl=async(r,t,e,n,s,i,o)=>{const a=t===null?Math.ceil(r.context.length/128)*128:t.length,c=n.channelCount*n.numberOfInputs,l=s.reduce((g,f)=>g+f,0),h=l===0?null:e.createBuffer(l,a,e.sampleRate);if(i===void 0)throw new Error("Missing the processor constructor.");const u=Bt(r),d=await jl(e,r),p=ws(n.numberOfInputs,n.channelCount),m=ws(n.numberOfOutputs,s),y=Array.from(r.parameters.keys()).reduce((g,f)=>({...g,[f]:new Float32Array(128)}),{});for(let g=0;g<a;g+=128){if(n.numberOfInputs>0&&t!==null)for(let f=0;f<n.numberOfInputs;f+=1)for(let b=0;b<n.channelCount;b+=1)xs(t,p[f],b,b,g);i.parameterDescriptors!==void 0&&t!==null&&i.parameterDescriptors.forEach(({name:f},b)=>{xs(t,y,f,c+b,g)});for(let f=0;f<n.numberOfInputs;f+=1)for(let b=0;b<s[f];b+=1)m[f][b].byteLength===0&&(m[f][b]=new Float32Array(128));try{const f=p.map((w,k)=>u.activeInputs[k].size===0?[]:w),b=o(g/e.sampleRate,e.sampleRate,()=>d.process(f,m,y));if(h!==null)for(let w=0,k=0;w<n.numberOfOutputs;w+=1){for(let _=0;_<s[w];_+=1)Br(h,m[w],_,k+_,g);k+=s[w]}if(!b)break}catch(f){r.dispatchEvent(new ErrorEvent("processorerror",{colno:f.colno,filename:f.filename,lineno:f.lineno,message:f.message}));break}}return h},$l=(r,t,e,n,s,i,o,a,c,l,h,u,d,p,m,y)=>(g,f,b)=>{const w=new WeakMap;let k=null;const _=async(C,T)=>{let x=h(C),E=null;const A=Pt(x,T),M=Array.isArray(f.outputChannelCount)?f.outputChannelCount:Array.from(f.outputChannelCount);if(u===null){const I=M.reduce((F,O)=>F+O,0),N=s(T,{channelCount:Math.max(1,I),channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:Math.max(1,I)}),P=[];for(let F=0;F<C.numberOfOutputs;F+=1)P.push(n(T,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:M[F]}));const V=o(T,{channelCount:f.channelCount,channelCountMode:f.channelCountMode,channelInterpretation:f.channelInterpretation,gain:1});V.connect=t.bind(null,P),V.disconnect=c.bind(null,P),E=[N,P,V]}else A||(x=new u(T,g));if(w.set(T,E===null?x:E[2]),E!==null){if(k===null){if(b===void 0)throw new Error("Missing the processor constructor.");if(d===null)throw new Error("Missing the native OfflineAudioContext constructor.");const O=C.channelCount*C.numberOfInputs,S=b.parameterDescriptors===void 0?0:b.parameterDescriptors.length,L=O+S;k=Wl(C,L===0?null:await(async()=>{const z=new d(L,Math.ceil(C.context.length/128)*128,T.sampleRate),R=[],H=[];for(let et=0;et<f.numberOfInputs;et+=1)R.push(o(z,{channelCount:f.channelCount,channelCountMode:f.channelCountMode,channelInterpretation:f.channelInterpretation,gain:1})),H.push(s(z,{channelCount:f.channelCount,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:f.channelCount}));const it=await Promise.all(Array.from(C.parameters.values()).map(async et=>{const yt=i(z,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:et.value});return await p(z,et,yt.offset),yt})),Z=n(z,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:Math.max(1,O+S)});for(let et=0;et<f.numberOfInputs;et+=1){R[et].connect(H[et]);for(let yt=0;yt<f.channelCount;yt+=1)H[et].connect(Z,yt,et*f.channelCount+yt)}for(const[et,yt]of it.entries())yt.connect(Z,0,O+et),yt.start(0);return Z.connect(z.destination),await Promise.all(R.map(et=>m(C,z,et))),y(z)})(),T,f,M,b,l)}const I=await k,N=e(T,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),[P,V,F]=E;I!==null&&(N.buffer=I,N.start(0)),N.connect(P);for(let O=0,S=0;O<C.numberOfOutputs;O+=1){const L=V[O];for(let U=0;U<M[O];U+=1)P.connect(L,S+U,U);S+=M[O]}return F}if(A)for(const[I,N]of C.parameters.entries())await r(T,N,x.parameters.get(I));else for(const[I,N]of C.parameters.entries())await p(T,N,x.parameters.get(I));return await m(C,T,x),x};return{render(C,T){a(T,C);const x=w.get(T);return x!==void 0?Promise.resolve(x):_(C,T)}}},Gl=(r,t,e,n,s,i,o,a,c,l,h,u,d,p,m,y,g,f,b,w)=>class extends m{constructor(_,C){super(_,C),this._nativeContext=_,this._audioWorklet=r===void 0?void 0:{addModule:(T,x)=>r(this,T,x)}}get audioWorklet(){return this._audioWorklet}createAnalyser(){return new t(this)}createBiquadFilter(){return new s(this)}createBuffer(_,C,T){return new e({length:C,numberOfChannels:_,sampleRate:T})}createBufferSource(){return new n(this)}createChannelMerger(_=6){return new i(this,{numberOfInputs:_})}createChannelSplitter(_=6){return new o(this,{numberOfOutputs:_})}createConstantSource(){return new a(this)}createConvolver(){return new c(this)}createDelay(_=1){return new h(this,{maxDelayTime:_})}createDynamicsCompressor(){return new u(this)}createGain(){return new d(this)}createIIRFilter(_,C){return new p(this,{feedback:C,feedforward:_})}createOscillator(){return new y(this)}createPanner(){return new g(this)}createPeriodicWave(_,C,T={disableNormalization:!1}){return new f(this,{...T,imag:C,real:_})}createStereoPanner(){return new b(this)}createWaveShaper(){return new w(this)}decodeAudioData(_,C,T){return l(this._nativeContext,_).then(x=>(typeof C=="function"&&C(x),x),x=>{throw typeof T=="function"&&T(x),x})}},Xl={Q:1,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",detune:0,frequency:350,gain:0,type:"lowpass"},Hl=(r,t,e,n,s,i,o,a)=>class extends r{constructor(l,h){const u=i(l),d={...Xl,...h},p=s(u,d),m=o(u),y=m?e():null;super(l,!1,p,y),this._Q=t(this,m,p.Q,Dt,Ot),this._detune=t(this,m,p.detune,1200*Math.log2(Dt),-1200*Math.log2(Dt)),this._frequency=t(this,m,p.frequency,l.sampleRate/2,0),this._gain=t(this,m,p.gain,40*Math.log10(Dt),Ot),this._nativeBiquadFilterNode=p,a(this,1)}get detune(){return this._detune}get frequency(){return this._frequency}get gain(){return this._gain}get Q(){return this._Q}get type(){return this._nativeBiquadFilterNode.type}set type(l){this._nativeBiquadFilterNode.type=l}getFrequencyResponse(l,h,u){try{this._nativeBiquadFilterNode.getFrequencyResponse(l,h,u)}catch(d){throw d.code===11?n():d}if(l.length!==h.length||h.length!==u.length)throw n()}},Yl=(r,t,e,n,s)=>()=>{const i=new WeakMap,o=async(a,c)=>{let l=e(a);const h=Pt(l,c);if(!h){const u={Q:l.Q.value,channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,detune:l.detune.value,frequency:l.frequency.value,gain:l.gain.value,type:l.type};l=t(c,u)}return i.set(c,l),h?(await r(c,a.Q,l.Q),await r(c,a.detune,l.detune),await r(c,a.frequency,l.frequency),await r(c,a.gain,l.gain)):(await n(c,a.Q,l.Q),await n(c,a.detune,l.detune),await n(c,a.frequency,l.frequency),await n(c,a.gain,l.gain)),await s(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):o(a,c)}}},Ql=(r,t)=>(e,n)=>{const s=t.get(e);if(s!==void 0)return s;const i=r.get(e);if(i!==void 0)return i;try{const o=n();return o instanceof Promise?(r.set(e,o),o.catch(()=>!1).then(a=>(r.delete(e),t.set(e,a),a))):(t.set(e,o),o)}catch{return t.set(e,!1),!1}},Zl={channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:6},Kl=(r,t,e,n,s)=>class extends r{constructor(o,a){const c=n(o),l={...Zl,...a},h=e(c,l),u=s(c)?t():null;super(o,!1,h,u)}},Jl=(r,t,e)=>()=>{const n=new WeakMap,s=async(i,o)=>{let a=t(i);if(!Pt(a,o)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,numberOfInputs:a.numberOfInputs};a=r(o,l)}return n.set(o,a),await e(i,o,a),a};return{render(i,o){const a=n.get(o);return a!==void 0?Promise.resolve(a):s(i,o)}}},th={channelCount:6,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:6},eh=(r,t,e,n,s,i)=>class extends r{constructor(a,c){const l=n(a),h=i({...th,...c}),u=e(l,h),d=s(l)?t():null;super(a,!1,u,d)}},nh=(r,t,e)=>()=>{const n=new WeakMap,s=async(i,o)=>{let a=t(i);if(!Pt(a,o)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,numberOfOutputs:a.numberOfOutputs};a=r(o,l)}return n.set(o,a),await e(i,o,a),a};return{render(i,o){const a=n.get(o);return a!==void 0?Promise.resolve(a):s(i,o)}}},sh=r=>(t,e,n)=>r(e,t,n),ih=r=>(t,e,n=0,s=0)=>{const i=t[n];if(i===void 0)throw r();return _s(e)?i.connect(e,0,s):i.connect(e,0)},oh=r=>(t,e)=>{const n=r(t,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),s=t.createBuffer(1,2,44100);return n.buffer=s,n.loop=!0,n.connect(e),n.start(),()=>{n.stop(),n.disconnect(e)}},rh={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",offset:1},ah=(r,t,e,n,s,i,o)=>class extends r{constructor(c,l){const h=s(c),u={...rh,...l},d=n(h,u),p=i(h),m=p?e():null;super(c,!1,d,m),this._constantSourceNodeRenderer=m,this._nativeConstantSourceNode=d,this._offset=t(this,p,d.offset,Dt,Ot),this._onended=null}get offset(){return this._offset}get onended(){return this._onended}set onended(c){const l=typeof c=="function"?o(this,c):null;this._nativeConstantSourceNode.onended=l;const h=this._nativeConstantSourceNode.onended;this._onended=h!==null&&h===l?c:h}start(c=0){if(this._nativeConstantSourceNode.start(c),this._constantSourceNodeRenderer!==null&&(this._constantSourceNodeRenderer.start=c),this.context.state!=="closed"){un(this);const l=()=>{this._nativeConstantSourceNode.removeEventListener("ended",l),be(this)&&zn(this)};this._nativeConstantSourceNode.addEventListener("ended",l)}}stop(c=0){this._nativeConstantSourceNode.stop(c),this._constantSourceNodeRenderer!==null&&(this._constantSourceNodeRenderer.stop=c)}},ch=(r,t,e,n,s)=>()=>{const i=new WeakMap;let o=null,a=null;const c=async(l,h)=>{let u=e(l);const d=Pt(u,h);if(!d){const p={channelCount:u.channelCount,channelCountMode:u.channelCountMode,channelInterpretation:u.channelInterpretation,offset:u.offset.value};u=t(h,p),o!==null&&u.start(o),a!==null&&u.stop(a)}return i.set(h,u),d?await r(h,l.offset,u.offset):await n(h,l.offset,u.offset),await s(l,h,u),u};return{set start(l){o=l},set stop(l){a=l},render(l,h){const u=i.get(h);return u!==void 0?Promise.resolve(u):c(l,h)}}},lh=r=>t=>(r[0]=t,r[0]),hh={buffer:null,channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",disableNormalization:!1},uh=(r,t,e,n,s,i)=>class extends r{constructor(a,c){const l=n(a),h={...hh,...c},u=e(l,h),p=s(l)?t():null;super(a,!1,u,p),this._isBufferNullified=!1,this._nativeConvolverNode=u,h.buffer!==null&&i(this,h.buffer.duration)}get buffer(){return this._isBufferNullified?null:this._nativeConvolverNode.buffer}set buffer(a){if(this._nativeConvolverNode.buffer=a,a===null&&this._nativeConvolverNode.buffer!==null){const c=this._nativeConvolverNode.context;this._nativeConvolverNode.buffer=c.createBuffer(1,1,c.sampleRate),this._isBufferNullified=!0,i(this,0)}else this._isBufferNullified=!1,i(this,this._nativeConvolverNode.buffer===null?0:this._nativeConvolverNode.buffer.duration)}get normalize(){return this._nativeConvolverNode.normalize}set normalize(a){this._nativeConvolverNode.normalize=a}},dh=(r,t,e)=>()=>{const n=new WeakMap,s=async(i,o)=>{let a=t(i);if(!Pt(a,o)){const l={buffer:a.buffer,channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,disableNormalization:!a.normalize};a=r(o,l)}return n.set(o,a),gn(a)?await e(i,o,a.inputs[0]):await e(i,o,a),a};return{render(i,o){const a=n.get(o);return a!==void 0?Promise.resolve(a):s(i,o)}}},ph=(r,t)=>(e,n,s)=>{if(t===null)throw new Error("Missing the native OfflineAudioContext constructor.");try{return new t(e,n,s)}catch(i){throw i.name==="SyntaxError"?r():i}},fh=()=>new DOMException("","DataCloneError"),No=r=>{const{port1:t,port2:e}=new MessageChannel;return new Promise(n=>{const s=()=>{e.onmessage=null,t.close(),e.close(),n()};e.onmessage=()=>s();try{t.postMessage(r,[r])}catch{}finally{s()}})},mh=(r,t,e,n,s,i,o,a,c,l,h)=>(u,d)=>{const p=o(u)?u:i(u);if(s.has(d)){const m=e();return Promise.reject(m)}try{s.add(d)}catch{}return t(c,()=>c(p))?p.decodeAudioData(d).then(m=>(No(d).catch(()=>{}),t(a,()=>a(m))||h(m),r.add(m),m)):new Promise((m,y)=>{const g=async()=>{try{await No(d)}catch{}},f=b=>{y(b),g()};try{p.decodeAudioData(d,b=>{typeof b.copyFromChannel!="function"&&(l(b),Ci(b)),r.add(b),g().then(()=>m(b))},b=>{f(b===null?n():b)})}catch(b){f(b)}})},gh=(r,t,e,n,s,i,o,a)=>(c,l)=>{const h=t.get(c);if(h===void 0)throw new Error("Missing the expected cycle count.");const u=i(c.context),d=a(u);if(h===l){if(t.delete(c),!d&&o(c)){const p=n(c),{outputs:m}=e(c);for(const y of m)if(Wn(y)){const g=n(y[0]);r(p,g,y[1],y[2])}else{const g=s(y[0]);p.connect(g,y[1])}}}else t.set(c,h-l)},yh={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",delayTime:0,maxDelayTime:1},vh=(r,t,e,n,s,i,o)=>class extends r{constructor(c,l){const h=s(c),u={...yh,...l},d=n(h,u),p=i(h),m=p?e(u.maxDelayTime):null;super(c,!1,d,m),this._delayTime=t(this,p,d.delayTime),o(this,u.maxDelayTime)}get delayTime(){return this._delayTime}},bh=(r,t,e,n,s)=>i=>{const o=new WeakMap,a=async(c,l)=>{let h=e(c);const u=Pt(h,l);if(!u){const d={channelCount:h.channelCount,channelCountMode:h.channelCountMode,channelInterpretation:h.channelInterpretation,delayTime:h.delayTime.value,maxDelayTime:i};h=t(l,d)}return o.set(l,h),u?await r(l,c.delayTime,h.delayTime):await n(l,c.delayTime,h.delayTime),await s(c,l,h),h};return{render(c,l){const h=o.get(l);return h!==void 0?Promise.resolve(h):a(c,l)}}},_h=r=>(t,e,n,s)=>r(t[s],i=>i[0]===e&&i[1]===n),xh=r=>(t,e)=>{r(t).delete(e)},wh=r=>"delayTime"in r,kh=(r,t,e)=>function n(s,i){const o=ys(i)?i:e(r,i);if(wh(o))return[];if(s[0]===o)return[s];if(s.includes(o))return[];const{outputs:a}=t(o);return Array.from(a).map(c=>n([...s,o],c[0])).reduce((c,l)=>c.concat(l),[])},rs=(r,t,e)=>{const n=t[e];if(n===void 0)throw r();return n},Th=r=>(t,e=void 0,n=void 0,s=0)=>e===void 0?t.forEach(i=>i.disconnect()):typeof e=="number"?rs(r,t,e).disconnect():_s(e)?n===void 0?t.forEach(i=>i.disconnect(e)):s===void 0?rs(r,t,n).disconnect(e,0):rs(r,t,n).disconnect(e,0,s):n===void 0?t.forEach(i=>i.disconnect(e)):rs(r,t,n).disconnect(e,0),Ch={attack:.003,channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",knee:30,ratio:12,release:.25,threshold:-24},Sh=(r,t,e,n,s,i,o,a)=>class extends r{constructor(l,h){const u=i(l),d={...Ch,...h},p=n(u,d),m=o(u),y=m?e():null;super(l,!1,p,y),this._attack=t(this,m,p.attack),this._knee=t(this,m,p.knee),this._nativeDynamicsCompressorNode=p,this._ratio=t(this,m,p.ratio),this._release=t(this,m,p.release),this._threshold=t(this,m,p.threshold),a(this,.006)}get attack(){return this._attack}get channelCount(){return this._nativeDynamicsCompressorNode.channelCount}set channelCount(l){const h=this._nativeDynamicsCompressorNode.channelCount;if(this._nativeDynamicsCompressorNode.channelCount=l,l>2)throw this._nativeDynamicsCompressorNode.channelCount=h,s()}get channelCountMode(){return this._nativeDynamicsCompressorNode.channelCountMode}set channelCountMode(l){const h=this._nativeDynamicsCompressorNode.channelCountMode;if(this._nativeDynamicsCompressorNode.channelCountMode=l,l==="max")throw this._nativeDynamicsCompressorNode.channelCountMode=h,s()}get knee(){return this._knee}get ratio(){return this._ratio}get reduction(){return typeof this._nativeDynamicsCompressorNode.reduction.value=="number"?this._nativeDynamicsCompressorNode.reduction.value:this._nativeDynamicsCompressorNode.reduction}get release(){return this._release}get threshold(){return this._threshold}},Eh=(r,t,e,n,s)=>()=>{const i=new WeakMap,o=async(a,c)=>{let l=e(a);const h=Pt(l,c);if(!h){const u={attack:l.attack.value,channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,knee:l.knee.value,ratio:l.ratio.value,release:l.release.value,threshold:l.threshold.value};l=t(c,u)}return i.set(c,l),h?(await r(c,a.attack,l.attack),await r(c,a.knee,l.knee),await r(c,a.ratio,l.ratio),await r(c,a.release,l.release),await r(c,a.threshold,l.threshold)):(await n(c,a.attack,l.attack),await n(c,a.knee,l.knee),await n(c,a.ratio,l.ratio),await n(c,a.release,l.release),await n(c,a.threshold,l.threshold)),await s(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):o(a,c)}}},Mh=()=>new DOMException("","EncodingError"),Ih=r=>t=>new Promise((e,n)=>{if(r===null){n(new SyntaxError);return}const s=r.document.head;if(s===null)n(new SyntaxError);else{const i=r.document.createElement("script"),o=new Blob([t],{type:"application/javascript"}),a=URL.createObjectURL(o),c=r.onerror,l=()=>{r.onerror=c,URL.revokeObjectURL(a)};r.onerror=(h,u,d,p,m)=>{if(u===a||u===r.location.href&&d===1&&p===1)return l(),n(m),!1;if(c!==null)return c(h,u,d,p,m)},i.onerror=()=>{l(),n(new SyntaxError)},i.onload=()=>{l(),e()},i.src=a,i.type="module",s.appendChild(i)}}),Ah=r=>class{constructor(e){this._nativeEventTarget=e,this._listeners=new WeakMap}addEventListener(e,n,s){if(n!==null){let i=this._listeners.get(n);i===void 0&&(i=r(this,n),typeof n=="function"&&this._listeners.set(n,i)),this._nativeEventTarget.addEventListener(e,i,s)}}dispatchEvent(e){return this._nativeEventTarget.dispatchEvent(e)}removeEventListener(e,n,s){const i=n===null?void 0:this._listeners.get(n);this._nativeEventTarget.removeEventListener(e,i===void 0?null:i,s)}},Nh=r=>(t,e,n)=>{Object.defineProperties(r,{currentFrame:{configurable:!0,get(){return Math.round(t*e)}},currentTime:{configurable:!0,get(){return t}}});try{return n()}finally{r!==null&&(delete r.currentFrame,delete r.currentTime)}},Ph=r=>async t=>{try{const e=await fetch(t);if(e.ok)return[await e.text(),e.url]}catch{}throw r()},Rh={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",gain:1},Dh=(r,t,e,n,s,i)=>class extends r{constructor(a,c){const l=s(a),h={...Rh,...c},u=n(l,h),d=i(l),p=d?e():null;super(a,!1,u,p),this._gain=t(this,d,u.gain,Dt,Ot)}get gain(){return this._gain}},Bh=(r,t,e,n,s)=>()=>{const i=new WeakMap,o=async(a,c)=>{let l=e(a);const h=Pt(l,c);if(!h){const u={channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,gain:l.gain.value};l=t(c,u)}return i.set(c,l),h?await r(c,a.gain,l.gain):await n(c,a.gain,l.gain),await s(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):o(a,c)}}},Fh=(r,t)=>e=>t(r,e),Oh=r=>t=>{const e=r(t);if(e.renderer===null)throw new Error("Missing the renderer of the given AudioNode in the audio graph.");return e.renderer},Lh=r=>t=>{var e;return(e=r.get(t))!==null&&e!==void 0?e:0},Vh=r=>t=>{const e=r(t);if(e.renderer===null)throw new Error("Missing the renderer of the given AudioParam in the audio graph.");return e.renderer},qh=r=>t=>r.get(t),Tt=()=>new DOMException("","InvalidStateError"),Uh=r=>t=>{const e=r.get(t);if(e===void 0)throw Tt();return e},zh=(r,t)=>e=>{let n=r.get(e);if(n!==void 0)return n;if(t===null)throw new Error("Missing the native OfflineAudioContext constructor.");return n=new t(1,1,44100),r.set(e,n),n},jh=r=>t=>{const e=r.get(t);if(e===void 0)throw new Error("The context has no set of AudioWorkletNodes.");return e},Ps=()=>new DOMException("","InvalidAccessError"),Wh=r=>{r.getFrequencyResponse=(t=>(e,n,s)=>{if(e.length!==n.length||n.length!==s.length)throw Ps();return t.call(r,e,n,s)})(r.getFrequencyResponse)},$h={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers"},Gh=(r,t,e,n,s,i)=>class extends r{constructor(a,c){const l=n(a),h=s(l),u={...$h,...c},d=t(l,h?null:a.baseLatency,u),p=h?e(u.feedback,u.feedforward):null;super(a,!1,d,p),Wh(d),this._nativeIIRFilterNode=d,i(this,1)}getFrequencyResponse(a,c,l){return this._nativeIIRFilterNode.getFrequencyResponse(a,c,l)}},Fr=(r,t,e,n,s,i,o,a,c,l,h)=>{const u=l.length;let d=a;for(let p=0;p<u;p+=1){let m=e[0]*l[p];for(let y=1;y<s;y+=1){const g=d-y&c-1;m+=e[y]*i[g],m-=r[y]*o[g]}for(let y=s;y<n;y+=1)m+=e[y]*i[d-y&c-1];for(let y=s;y<t;y+=1)m-=r[y]*o[d-y&c-1];i[d]=l[p],o[d]=m,d=d+1&c-1,h[p]=m}return d},Xh=(r,t,e,n)=>{const s=e instanceof Float64Array?e:new Float64Array(e),i=n instanceof Float64Array?n:new Float64Array(n),o=s.length,a=i.length,c=Math.min(o,a);if(s[0]!==1){for(let m=0;m<o;m+=1)i[m]/=s[0];for(let m=1;m<a;m+=1)s[m]/=s[0]}const l=32,h=new Float32Array(l),u=new Float32Array(l),d=t.createBuffer(r.numberOfChannels,r.length,r.sampleRate),p=r.numberOfChannels;for(let m=0;m<p;m+=1){const y=r.getChannelData(m),g=d.getChannelData(m);h.fill(0),u.fill(0),Fr(s,o,i,a,c,h,u,0,l,y,g)}return d},Hh=(r,t,e,n,s)=>(i,o)=>{const a=new WeakMap;let c=null;const l=async(h,u)=>{let d=null,p=t(h);const m=Pt(p,u);if(u.createIIRFilter===void 0?d=r(u,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}):m||(p=u.createIIRFilter(o,i)),a.set(u,d===null?p:d),d!==null){if(c===null){if(e===null)throw new Error("Missing the native OfflineAudioContext constructor.");const g=new e(h.context.destination.channelCount,h.context.length,u.sampleRate);c=(async()=>{await n(h,g,g.destination);const f=await s(g);return Xh(f,u,i,o)})()}const y=await c;return d.buffer=y,d.start(0),d}return await n(h,u,p),p};return{render(h,u){const d=a.get(u);return d!==void 0?Promise.resolve(d):l(h,u)}}},Yh=(r,t,e,n,s,i)=>o=>(a,c)=>{const l=r.get(a);if(l===void 0){if(!o&&i(a)){const h=n(a),{outputs:u}=e(a);for(const d of u)if(Wn(d)){const p=n(d[0]);t(h,p,d[1],d[2])}else{const p=s(d[0]);h.disconnect(p,d[1])}}r.set(a,c)}else r.set(a,l+c)},Qh=(r,t)=>e=>{const n=r.get(e);return t(n)||t(e)},Zh=(r,t)=>e=>r.has(e)||t(e),Kh=(r,t)=>e=>r.has(e)||t(e),Jh=(r,t)=>e=>{const n=r.get(e);return t(n)||t(e)},tu=r=>t=>r!==null&&t instanceof r,eu=r=>t=>r!==null&&typeof r.AudioNode=="function"&&t instanceof r.AudioNode,nu=r=>t=>r!==null&&typeof r.AudioParam=="function"&&t instanceof r.AudioParam,su=(r,t)=>e=>r(e)||t(e),iu=r=>t=>r!==null&&t instanceof r,ou=r=>r!==null&&r.isSecureContext,ru=(r,t,e,n)=>class extends r{constructor(i,o){const a=e(i),c=t(a,o);if(n(a))throw TypeError();super(i,!0,c,null),this._nativeMediaElementAudioSourceNode=c}get mediaElement(){return this._nativeMediaElementAudioSourceNode.mediaElement}},au={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers"},cu=(r,t,e,n)=>class extends r{constructor(i,o){const a=e(i);if(n(a))throw new TypeError;const c={...au,...o},l=t(a,c);super(i,!1,l,null),this._nativeMediaStreamAudioDestinationNode=l}get stream(){return this._nativeMediaStreamAudioDestinationNode.stream}},lu=(r,t,e,n)=>class extends r{constructor(i,o){const a=e(i),c=t(a,o);if(n(a))throw new TypeError;super(i,!0,c,null),this._nativeMediaStreamAudioSourceNode=c}get mediaStream(){return this._nativeMediaStreamAudioSourceNode.mediaStream}},hu=(r,t,e)=>class extends r{constructor(s,i){const o=e(s),a=t(o,i);super(s,!0,a,null)}},uu=(r,t,e,n,s,i)=>class extends e{constructor(a,c){super(a),this._nativeContext=a,As.set(this,a),n(a)&&s.set(a,new Set),this._destination=new r(this,c),this._listener=t(this,a),this._onstatechange=null}get currentTime(){return this._nativeContext.currentTime}get destination(){return this._destination}get listener(){return this._listener}get onstatechange(){return this._onstatechange}set onstatechange(a){const c=typeof a=="function"?i(this,a):null;this._nativeContext.onstatechange=c;const l=this._nativeContext.onstatechange;this._onstatechange=l!==null&&l===c?a:l}get sampleRate(){return this._nativeContext.sampleRate}get state(){return this._nativeContext.state}},On=r=>{const t=new Uint32Array([1179011410,40,1163280727,544501094,16,131073,44100,176400,1048580,1635017060,4,0]);try{const e=r.decodeAudioData(t.buffer,()=>{});return e===void 0?!1:(e.catch(()=>{}),!0)}catch{}return!1},du=(r,t)=>(e,n,s)=>{const i=new Set;return e.connect=(o=>(a,c=0,l=0)=>{const h=i.size===0;if(t(a))return o.call(e,a,c,l),r(i,[a,c,l],u=>u[0]===a&&u[1]===c&&u[2]===l,!0),h&&n(),a;o.call(e,a,c),r(i,[a,c],u=>u[0]===a&&u[1]===c,!0),h&&n()})(e.connect),e.disconnect=(o=>(a,c,l)=>{const h=i.size>0;if(a===void 0)o.apply(e),i.clear();else if(typeof a=="number"){o.call(e,a);for(const d of i)d[1]===a&&i.delete(d)}else{t(a)?o.call(e,a,c,l):o.call(e,a,c);for(const d of i)d[0]===a&&(c===void 0||d[1]===c)&&(l===void 0||d[2]===l)&&i.delete(d)}const u=i.size===0;h&&u&&s()})(e.disconnect),e},ht=(r,t,e)=>{const n=t[e];n!==void 0&&n!==r[e]&&(r[e]=n)},_t=(r,t)=>{ht(r,t,"channelCount"),ht(r,t,"channelCountMode"),ht(r,t,"channelInterpretation")},Po=r=>typeof r.getFloatTimeDomainData=="function",pu=r=>{r.getFloatTimeDomainData=t=>{const e=new Uint8Array(t.length);r.getByteTimeDomainData(e);const n=Math.max(e.length,r.fftSize);for(let s=0;s<n;s+=1)t[s]=(e[s]-128)*.0078125;return t}},fu=(r,t)=>(e,n)=>{const s=e.createAnalyser();if(_t(s,n),!(n.maxDecibels>n.minDecibels))throw t();return ht(s,n,"fftSize"),ht(s,n,"maxDecibels"),ht(s,n,"minDecibels"),ht(s,n,"smoothingTimeConstant"),r(Po,()=>Po(s))||pu(s),s},mu=r=>r===null?null:r.hasOwnProperty("AudioBuffer")?r.AudioBuffer:null,pt=(r,t,e)=>{const n=t[e];n!==void 0&&n!==r[e].value&&(r[e].value=n)},gu=r=>{r.start=(t=>{let e=!1;return(n=0,s=0,i)=>{if(e)throw Tt();t.call(r,n,s,i),e=!0}})(r.start)},Mi=r=>{r.start=(t=>(e=0,n=0,s)=>{if(typeof s=="number"&&s<0||n<0||e<0)throw new RangeError("The parameters can't be negative.");t.call(r,e,n,s)})(r.start)},Ii=r=>{r.stop=(t=>(e=0)=>{if(e<0)throw new RangeError("The parameter can't be negative.");t.call(r,e)})(r.stop)},yu=(r,t,e,n,s,i,o,a,c,l,h)=>(u,d)=>{const p=u.createBufferSource();return _t(p,d),pt(p,d,"playbackRate"),ht(p,d,"buffer"),ht(p,d,"loop"),ht(p,d,"loopEnd"),ht(p,d,"loopStart"),t(e,()=>e(u))||gu(p),t(n,()=>n(u))||c(p),t(s,()=>s(u))||l(p,u),t(i,()=>i(u))||Mi(p),t(o,()=>o(u))||h(p,u),t(a,()=>a(u))||Ii(p),r(u,p),p},vu=r=>r===null?null:r.hasOwnProperty("AudioContext")?r.AudioContext:r.hasOwnProperty("webkitAudioContext")?r.webkitAudioContext:null,bu=(r,t)=>(e,n,s)=>{const i=e.destination;if(i.channelCount!==n)try{i.channelCount=n}catch{}s&&i.channelCountMode!=="explicit"&&(i.channelCountMode="explicit"),i.maxChannelCount===0&&Object.defineProperty(i,"maxChannelCount",{value:n});const o=r(e,{channelCount:n,channelCountMode:i.channelCountMode,channelInterpretation:i.channelInterpretation,gain:1});return t(o,"channelCount",a=>()=>a.call(o),a=>c=>{a.call(o,c);try{i.channelCount=c}catch(l){if(c>i.maxChannelCount)throw l}}),t(o,"channelCountMode",a=>()=>a.call(o),a=>c=>{a.call(o,c),i.channelCountMode=c}),t(o,"channelInterpretation",a=>()=>a.call(o),a=>c=>{a.call(o,c),i.channelInterpretation=c}),Object.defineProperty(o,"maxChannelCount",{get:()=>i.maxChannelCount}),o.connect(i),o},_u=r=>r===null?null:r.hasOwnProperty("AudioWorkletNode")?r.AudioWorkletNode:null,xu=r=>{const{port1:t}=new MessageChannel;try{t.postMessage(r)}finally{t.close()}},wu=(r,t,e,n,s)=>(i,o,a,c,l,h)=>{if(a!==null)try{const u=new a(i,c,h),d=new Map;let p=null;if(Object.defineProperties(u,{channelCount:{get:()=>h.channelCount,set:()=>{throw r()}},channelCountMode:{get:()=>"explicit",set:()=>{throw r()}},onprocessorerror:{get:()=>p,set:m=>{typeof p=="function"&&u.removeEventListener("processorerror",p),p=typeof m=="function"?m:null,typeof p=="function"&&u.addEventListener("processorerror",p)}}}),u.addEventListener=(m=>(...y)=>{if(y[0]==="processorerror"){const g=typeof y[1]=="function"?y[1]:typeof y[1]=="object"&&y[1]!==null&&typeof y[1].handleEvent=="function"?y[1].handleEvent:null;if(g!==null){const f=d.get(y[1]);f!==void 0?y[1]=f:(y[1]=b=>{b.type==="error"?(Object.defineProperties(b,{type:{value:"processorerror"}}),g(b)):g(new ErrorEvent(y[0],{...b}))},d.set(g,y[1]))}}return m.call(u,"error",y[1],y[2]),m.call(u,...y)})(u.addEventListener),u.removeEventListener=(m=>(...y)=>{if(y[0]==="processorerror"){const g=d.get(y[1]);g!==void 0&&(d.delete(y[1]),y[1]=g)}return m.call(u,"error",y[1],y[2]),m.call(u,y[0],y[1],y[2])})(u.removeEventListener),h.numberOfOutputs!==0){const m=e(i,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});return u.connect(m).connect(i.destination),s(u,()=>m.disconnect(),()=>m.connect(i.destination))}return u}catch(u){throw u.code===11?n():u}if(l===void 0)throw n();return xu(h),t(i,o,l,h)},Or=(r,t)=>r===null?512:Math.max(512,Math.min(16384,Math.pow(2,Math.round(Math.log2(r*t))))),ku=r=>new Promise((t,e)=>{const{port1:n,port2:s}=new MessageChannel;n.onmessage=({data:i})=>{n.close(),s.close(),t(i)},n.onmessageerror=({data:i})=>{n.close(),s.close(),e(i)},s.postMessage(r)}),Tu=async(r,t)=>{const e=await ku(t);return new r(e)},Cu=(r,t,e,n)=>{let s=mi.get(r);s===void 0&&(s=new WeakMap,mi.set(r,s));const i=Tu(e,n);return s.set(t,i),i},Su=(r,t,e,n,s,i,o,a,c,l,h,u,d)=>(p,m,y,g)=>{if(g.numberOfInputs===0&&g.numberOfOutputs===0)throw c();const f=Array.isArray(g.outputChannelCount)?g.outputChannelCount:Array.from(g.outputChannelCount);if(f.some(q=>q<1))throw c();if(f.length!==g.numberOfOutputs)throw t();if(g.channelCountMode!=="explicit")throw c();const b=g.channelCount*g.numberOfInputs,w=f.reduce((q,G)=>q+G,0),k=y.parameterDescriptors===void 0?0:y.parameterDescriptors.length;if(b+k>6||w>6)throw c();const _=new MessageChannel,C=[],T=[];for(let q=0;q<g.numberOfInputs;q+=1)C.push(o(p,{channelCount:g.channelCount,channelCountMode:g.channelCountMode,channelInterpretation:g.channelInterpretation,gain:1})),T.push(s(p,{channelCount:g.channelCount,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:g.channelCount}));const x=[];if(y.parameterDescriptors!==void 0)for(const{defaultValue:q,maxValue:G,minValue:bt,name:ut}of y.parameterDescriptors){const nt=i(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:g.parameterData[ut]!==void 0?g.parameterData[ut]:q===void 0?0:q});Object.defineProperties(nt.offset,{defaultValue:{get:()=>q===void 0?0:q},maxValue:{get:()=>G===void 0?Dt:G},minValue:{get:()=>bt===void 0?Ot:bt}}),x.push(nt)}const E=n(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:Math.max(1,b+k)}),A=Or(m,p.sampleRate),M=a(p,A,b+k,Math.max(1,w)),I=s(p,{channelCount:Math.max(1,w),channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:Math.max(1,w)}),N=[];for(let q=0;q<g.numberOfOutputs;q+=1)N.push(n(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:f[q]}));for(let q=0;q<g.numberOfInputs;q+=1){C[q].connect(T[q]);for(let G=0;G<g.channelCount;G+=1)T[q].connect(E,G,q*g.channelCount+G)}const P=new Dr(y.parameterDescriptors===void 0?[]:y.parameterDescriptors.map(({name:q},G)=>{const bt=x[G];return bt.connect(E,0,b+G),bt.start(0),[q,bt.offset]}));E.connect(M);let V=g.channelInterpretation,F=null;const O=g.numberOfOutputs===0?[M]:N,S={get bufferSize(){return A},get channelCount(){return g.channelCount},set channelCount(q){throw e()},get channelCountMode(){return g.channelCountMode},set channelCountMode(q){throw e()},get channelInterpretation(){return V},set channelInterpretation(q){for(const G of C)G.channelInterpretation=q;V=q},get context(){return M.context},get inputs(){return C},get numberOfInputs(){return g.numberOfInputs},get numberOfOutputs(){return g.numberOfOutputs},get onprocessorerror(){return F},set onprocessorerror(q){typeof F=="function"&&S.removeEventListener("processorerror",F),F=typeof q=="function"?q:null,typeof F=="function"&&S.addEventListener("processorerror",F)},get parameters(){return P},get port(){return _.port2},addEventListener(...q){return M.addEventListener(q[0],q[1],q[2])},connect:r.bind(null,O),disconnect:l.bind(null,O),dispatchEvent(...q){return M.dispatchEvent(q[0])},removeEventListener(...q){return M.removeEventListener(q[0],q[1],q[2])}},L=new Map;_.port1.addEventListener=(q=>(...G)=>{if(G[0]==="message"){const bt=typeof G[1]=="function"?G[1]:typeof G[1]=="object"&&G[1]!==null&&typeof G[1].handleEvent=="function"?G[1].handleEvent:null;if(bt!==null){const ut=L.get(G[1]);ut!==void 0?G[1]=ut:(G[1]=nt=>{h(p.currentTime,p.sampleRate,()=>bt(nt))},L.set(bt,G[1]))}}return q.call(_.port1,G[0],G[1],G[2])})(_.port1.addEventListener),_.port1.removeEventListener=(q=>(...G)=>{if(G[0]==="message"){const bt=L.get(G[1]);bt!==void 0&&(L.delete(G[1]),G[1]=bt)}return q.call(_.port1,G[0],G[1],G[2])})(_.port1.removeEventListener);let U=null;Object.defineProperty(_.port1,"onmessage",{get:()=>U,set:q=>{typeof U=="function"&&_.port1.removeEventListener("message",U),U=typeof q=="function"?q:null,typeof U=="function"&&(_.port1.addEventListener("message",U),_.port1.start())}}),y.prototype.port=_.port1;let z=null;Cu(p,S,y,g).then(q=>z=q);const H=ws(g.numberOfInputs,g.channelCount),it=ws(g.numberOfOutputs,f),Z=y.parameterDescriptors===void 0?[]:y.parameterDescriptors.reduce((q,{name:G})=>({...q,[G]:new Float32Array(128)}),{});let et=!0;const yt=()=>{g.numberOfOutputs>0&&M.disconnect(I);for(let q=0,G=0;q<g.numberOfOutputs;q+=1){const bt=N[q];for(let ut=0;ut<f[q];ut+=1)I.disconnect(bt,G+ut,ut);G+=f[q]}},j=new Map;M.onaudioprocess=({inputBuffer:q,outputBuffer:G})=>{if(z!==null){const bt=u(S);for(let ut=0;ut<A;ut+=128){for(let nt=0;nt<g.numberOfInputs;nt+=1)for(let dt=0;dt<g.channelCount;dt+=1)xs(q,H[nt],dt,dt,ut);y.parameterDescriptors!==void 0&&y.parameterDescriptors.forEach(({name:nt},dt)=>{xs(q,Z,nt,b+dt,ut)});for(let nt=0;nt<g.numberOfInputs;nt+=1)for(let dt=0;dt<f[nt];dt+=1)it[nt][dt].byteLength===0&&(it[nt][dt]=new Float32Array(128));try{const nt=H.map((Wt,Ce)=>{if(bt[Ce].size>0)return j.set(Ce,A/128),Wt;const Zs=j.get(Ce);return Zs===void 0?[]:(Wt.every(Oa=>Oa.every(La=>La===0))&&(Zs===1?j.delete(Ce):j.set(Ce,Zs-1)),Wt)});et=h(p.currentTime+ut/p.sampleRate,p.sampleRate,()=>z.process(nt,it,Z));for(let Wt=0,Ce=0;Wt<g.numberOfOutputs;Wt+=1){for(let wn=0;wn<f[Wt];wn+=1)Br(G,it[Wt],wn,Ce+wn,ut);Ce+=f[Wt]}}catch(nt){et=!1,S.dispatchEvent(new ErrorEvent("processorerror",{colno:nt.colno,filename:nt.filename,lineno:nt.lineno,message:nt.message}))}if(!et){for(let nt=0;nt<g.numberOfInputs;nt+=1){C[nt].disconnect(T[nt]);for(let dt=0;dt<g.channelCount;dt+=1)T[ut].disconnect(E,dt,nt*g.channelCount+dt)}if(y.parameterDescriptors!==void 0){const nt=y.parameterDescriptors.length;for(let dt=0;dt<nt;dt+=1){const Wt=x[dt];Wt.disconnect(E,0,b+dt),Wt.stop()}}E.disconnect(M),M.onaudioprocess=null,Be?yt():tn();break}}}};let Be=!1;const Fe=o(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0}),Je=()=>M.connect(Fe).connect(p.destination),tn=()=>{M.disconnect(Fe),Fe.disconnect()},Ba=()=>{if(et){tn(),g.numberOfOutputs>0&&M.connect(I);for(let q=0,G=0;q<g.numberOfOutputs;q+=1){const bt=N[q];for(let ut=0;ut<f[q];ut+=1)I.connect(bt,G+ut,ut);G+=f[q]}}Be=!0},Fa=()=>{et&&(Je(),yt()),Be=!1};return Je(),d(S,Ba,Fa)},Lr=(r,t)=>{const e=r.createBiquadFilter();return _t(e,t),pt(e,t,"Q"),pt(e,t,"detune"),pt(e,t,"frequency"),pt(e,t,"gain"),ht(e,t,"type"),e},Eu=(r,t)=>(e,n)=>{const s=e.createChannelMerger(n.numberOfInputs);return r!==null&&r.name==="webkitAudioContext"&&t(e,s),_t(s,n),s},Mu=r=>{const t=r.numberOfOutputs;Object.defineProperty(r,"channelCount",{get:()=>t,set:e=>{if(e!==t)throw Tt()}}),Object.defineProperty(r,"channelCountMode",{get:()=>"explicit",set:e=>{if(e!=="explicit")throw Tt()}}),Object.defineProperty(r,"channelInterpretation",{get:()=>"discrete",set:e=>{if(e!=="discrete")throw Tt()}})},$n=(r,t)=>{const e=r.createChannelSplitter(t.numberOfOutputs);return _t(e,t),Mu(e),e},Iu=(r,t,e,n,s)=>(i,o)=>{if(i.createConstantSource===void 0)return e(i,o);const a=i.createConstantSource();return _t(a,o),pt(a,o,"offset"),t(n,()=>n(i))||Mi(a),t(s,()=>s(i))||Ii(a),r(i,a),a},yn=(r,t)=>(r.connect=t.connect.bind(t),r.disconnect=t.disconnect.bind(t),r),Au=(r,t,e,n)=>(s,{offset:i,...o})=>{const a=s.createBuffer(1,2,44100),c=t(s,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),l=e(s,{...o,gain:i}),h=a.getChannelData(0);h[0]=1,h[1]=1,c.buffer=a,c.loop=!0;const u={get bufferSize(){},get channelCount(){return l.channelCount},set channelCount(m){l.channelCount=m},get channelCountMode(){return l.channelCountMode},set channelCountMode(m){l.channelCountMode=m},get channelInterpretation(){return l.channelInterpretation},set channelInterpretation(m){l.channelInterpretation=m},get context(){return l.context},get inputs(){return[]},get numberOfInputs(){return c.numberOfInputs},get numberOfOutputs(){return l.numberOfOutputs},get offset(){return l.gain},get onended(){return c.onended},set onended(m){c.onended=m},addEventListener(...m){return c.addEventListener(m[0],m[1],m[2])},dispatchEvent(...m){return c.dispatchEvent(m[0])},removeEventListener(...m){return c.removeEventListener(m[0],m[1],m[2])},start(m=0){c.start.call(c,m)},stop(m=0){c.stop.call(c,m)}},d=()=>c.connect(l),p=()=>c.disconnect(l);return r(s,c),n(yn(u,l),d,p)},Nu=(r,t)=>(e,n)=>{const s=e.createConvolver();if(_t(s,n),n.disableNormalization===s.normalize&&(s.normalize=!n.disableNormalization),ht(s,n,"buffer"),n.channelCount>2||(t(s,"channelCount",i=>()=>i.call(s),i=>o=>{if(o>2)throw r();return i.call(s,o)}),n.channelCountMode==="max"))throw r();return t(s,"channelCountMode",i=>()=>i.call(s),i=>o=>{if(o==="max")throw r();return i.call(s,o)}),s},Vr=(r,t)=>{const e=r.createDelay(t.maxDelayTime);return _t(e,t),pt(e,t,"delayTime"),e},Pu=r=>(t,e)=>{const n=t.createDynamicsCompressor();if(_t(n,e),e.channelCount>2||e.channelCountMode==="max")throw r();return pt(n,e,"attack"),pt(n,e,"knee"),pt(n,e,"ratio"),pt(n,e,"release"),pt(n,e,"threshold"),n},Ut=(r,t)=>{const e=r.createGain();return _t(e,t),pt(e,t,"gain"),e},Ru=r=>(t,e,n)=>{if(t.createIIRFilter===void 0)return r(t,e,n);const s=t.createIIRFilter(n.feedforward,n.feedback);return _t(s,n),s};function Du(r,t){const e=t[0]*t[0]+t[1]*t[1];return[(r[0]*t[0]+r[1]*t[1])/e,(r[1]*t[0]-r[0]*t[1])/e]}function Bu(r,t){return[r[0]*t[0]-r[1]*t[1],r[0]*t[1]+r[1]*t[0]]}function Ro(r,t){let e=[0,0];for(let n=r.length-1;n>=0;n-=1)e=Bu(e,t),e[0]+=r[n];return e}const Fu=(r,t,e,n)=>(s,i,{channelCount:o,channelCountMode:a,channelInterpretation:c,feedback:l,feedforward:h})=>{const u=Or(i,s.sampleRate),d=l instanceof Float64Array?l:new Float64Array(l),p=h instanceof Float64Array?h:new Float64Array(h),m=d.length,y=p.length,g=Math.min(m,y);if(m===0||m>20)throw n();if(d[0]===0)throw t();if(y===0||y>20)throw n();if(p[0]===0)throw t();if(d[0]!==1){for(let x=0;x<y;x+=1)p[x]/=d[0];for(let x=1;x<m;x+=1)d[x]/=d[0]}const f=e(s,u,o,o);f.channelCount=o,f.channelCountMode=a,f.channelInterpretation=c;const b=32,w=[],k=[],_=[];for(let x=0;x<o;x+=1){w.push(0);const E=new Float32Array(b),A=new Float32Array(b);E.fill(0),A.fill(0),k.push(E),_.push(A)}f.onaudioprocess=x=>{const E=x.inputBuffer,A=x.outputBuffer,M=E.numberOfChannels;for(let I=0;I<M;I+=1){const N=E.getChannelData(I),P=A.getChannelData(I);w[I]=Fr(d,m,p,y,g,k[I],_[I],w[I],b,N,P)}};const C=s.sampleRate/2;return yn({get bufferSize(){return u},get channelCount(){return f.channelCount},set channelCount(x){f.channelCount=x},get channelCountMode(){return f.channelCountMode},set channelCountMode(x){f.channelCountMode=x},get channelInterpretation(){return f.channelInterpretation},set channelInterpretation(x){f.channelInterpretation=x},get context(){return f.context},get inputs(){return[f]},get numberOfInputs(){return f.numberOfInputs},get numberOfOutputs(){return f.numberOfOutputs},addEventListener(...x){return f.addEventListener(x[0],x[1],x[2])},dispatchEvent(...x){return f.dispatchEvent(x[0])},getFrequencyResponse(x,E,A){if(x.length!==E.length||E.length!==A.length)throw r();const M=x.length;for(let I=0;I<M;I+=1){const N=-Math.PI*(x[I]/C),P=[Math.cos(N),Math.sin(N)],V=Ro(p,P),F=Ro(d,P),O=Du(V,F);E[I]=Math.sqrt(O[0]*O[0]+O[1]*O[1]),A[I]=Math.atan2(O[1],O[0])}},removeEventListener(...x){return f.removeEventListener(x[0],x[1],x[2])}},f)},Ou=(r,t)=>r.createMediaElementSource(t.mediaElement),Lu=(r,t)=>{const e=r.createMediaStreamDestination();return _t(e,t),e.numberOfOutputs===1&&Object.defineProperty(e,"numberOfOutputs",{get:()=>0}),e},Vu=(r,{mediaStream:t})=>{const e=t.getAudioTracks();e.sort((i,o)=>i.id<o.id?-1:i.id>o.id?1:0);const n=e.slice(0,1),s=r.createMediaStreamSource(new MediaStream(n));return Object.defineProperty(s,"mediaStream",{value:t}),s},qu=(r,t)=>(e,{mediaStreamTrack:n})=>{if(typeof e.createMediaStreamTrackSource=="function")return e.createMediaStreamTrackSource(n);const s=new MediaStream([n]),i=e.createMediaStreamSource(s);if(n.kind!=="audio")throw r();if(t(e))throw new TypeError;return i},Uu=r=>r===null?null:r.hasOwnProperty("OfflineAudioContext")?r.OfflineAudioContext:r.hasOwnProperty("webkitOfflineAudioContext")?r.webkitOfflineAudioContext:null,zu=(r,t,e,n,s,i)=>(o,a)=>{const c=o.createOscillator();return _t(c,a),pt(c,a,"detune"),pt(c,a,"frequency"),a.periodicWave!==void 0?c.setPeriodicWave(a.periodicWave):ht(c,a,"type"),t(e,()=>e(o))||Mi(c),t(n,()=>n(o))||i(c,o),t(s,()=>s(o))||Ii(c),r(o,c),c},ju=r=>(t,e)=>{const n=t.createPanner();return n.orientationX===void 0?r(t,e):(_t(n,e),pt(n,e,"orientationX"),pt(n,e,"orientationY"),pt(n,e,"orientationZ"),pt(n,e,"positionX"),pt(n,e,"positionY"),pt(n,e,"positionZ"),ht(n,e,"coneInnerAngle"),ht(n,e,"coneOuterAngle"),ht(n,e,"coneOuterGain"),ht(n,e,"distanceModel"),ht(n,e,"maxDistance"),ht(n,e,"panningModel"),ht(n,e,"refDistance"),ht(n,e,"rolloffFactor"),n)},Wu=(r,t,e,n,s,i,o,a,c,l)=>(h,{coneInnerAngle:u,coneOuterAngle:d,coneOuterGain:p,distanceModel:m,maxDistance:y,orientationX:g,orientationY:f,orientationZ:b,panningModel:w,positionX:k,positionY:_,positionZ:C,refDistance:T,rolloffFactor:x,...E})=>{const A=h.createPanner();if(E.channelCount>2||E.channelCountMode==="max")throw o();_t(A,E);const M={channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete"},I=e(h,{...M,channelInterpretation:"speakers",numberOfInputs:6}),N=n(h,{...E,gain:1}),P=n(h,{...M,gain:1}),V=n(h,{...M,gain:0}),F=n(h,{...M,gain:0}),O=n(h,{...M,gain:0}),S=n(h,{...M,gain:0}),L=n(h,{...M,gain:0}),U=s(h,256,6,1),z=i(h,{...M,curve:new Float32Array([1,1]),oversample:"none"});let R=[g,f,b],H=[k,_,C];const it=new Float32Array(1);U.onaudioprocess=({inputBuffer:j})=>{const Be=[c(j,it,0),c(j,it,1),c(j,it,2)];Be.some((Je,tn)=>Je!==R[tn])&&(A.setOrientation(...Be),R=Be);const Fe=[c(j,it,3),c(j,it,4),c(j,it,5)];Fe.some((Je,tn)=>Je!==H[tn])&&(A.setPosition(...Fe),H=Fe)},Object.defineProperty(V.gain,"defaultValue",{get:()=>0}),Object.defineProperty(F.gain,"defaultValue",{get:()=>0}),Object.defineProperty(O.gain,"defaultValue",{get:()=>0}),Object.defineProperty(S.gain,"defaultValue",{get:()=>0}),Object.defineProperty(L.gain,"defaultValue",{get:()=>0});const Z={get bufferSize(){},get channelCount(){return A.channelCount},set channelCount(j){if(j>2)throw o();N.channelCount=j,A.channelCount=j},get channelCountMode(){return A.channelCountMode},set channelCountMode(j){if(j==="max")throw o();N.channelCountMode=j,A.channelCountMode=j},get channelInterpretation(){return A.channelInterpretation},set channelInterpretation(j){N.channelInterpretation=j,A.channelInterpretation=j},get coneInnerAngle(){return A.coneInnerAngle},set coneInnerAngle(j){A.coneInnerAngle=j},get coneOuterAngle(){return A.coneOuterAngle},set coneOuterAngle(j){A.coneOuterAngle=j},get coneOuterGain(){return A.coneOuterGain},set coneOuterGain(j){if(j<0||j>1)throw t();A.coneOuterGain=j},get context(){return A.context},get distanceModel(){return A.distanceModel},set distanceModel(j){A.distanceModel=j},get inputs(){return[N]},get maxDistance(){return A.maxDistance},set maxDistance(j){if(j<0)throw new RangeError;A.maxDistance=j},get numberOfInputs(){return A.numberOfInputs},get numberOfOutputs(){return A.numberOfOutputs},get orientationX(){return P.gain},get orientationY(){return V.gain},get orientationZ(){return F.gain},get panningModel(){return A.panningModel},set panningModel(j){A.panningModel=j},get positionX(){return O.gain},get positionY(){return S.gain},get positionZ(){return L.gain},get refDistance(){return A.refDistance},set refDistance(j){if(j<0)throw new RangeError;A.refDistance=j},get rolloffFactor(){return A.rolloffFactor},set rolloffFactor(j){if(j<0)throw new RangeError;A.rolloffFactor=j},addEventListener(...j){return N.addEventListener(j[0],j[1],j[2])},dispatchEvent(...j){return N.dispatchEvent(j[0])},removeEventListener(...j){return N.removeEventListener(j[0],j[1],j[2])}};u!==Z.coneInnerAngle&&(Z.coneInnerAngle=u),d!==Z.coneOuterAngle&&(Z.coneOuterAngle=d),p!==Z.coneOuterGain&&(Z.coneOuterGain=p),m!==Z.distanceModel&&(Z.distanceModel=m),y!==Z.maxDistance&&(Z.maxDistance=y),g!==Z.orientationX.value&&(Z.orientationX.value=g),f!==Z.orientationY.value&&(Z.orientationY.value=f),b!==Z.orientationZ.value&&(Z.orientationZ.value=b),w!==Z.panningModel&&(Z.panningModel=w),k!==Z.positionX.value&&(Z.positionX.value=k),_!==Z.positionY.value&&(Z.positionY.value=_),C!==Z.positionZ.value&&(Z.positionZ.value=C),T!==Z.refDistance&&(Z.refDistance=T),x!==Z.rolloffFactor&&(Z.rolloffFactor=x),(R[0]!==1||R[1]!==0||R[2]!==0)&&A.setOrientation(...R),(H[0]!==0||H[1]!==0||H[2]!==0)&&A.setPosition(...H);const et=()=>{N.connect(A),r(N,z,0,0),z.connect(P).connect(I,0,0),z.connect(V).connect(I,0,1),z.connect(F).connect(I,0,2),z.connect(O).connect(I,0,3),z.connect(S).connect(I,0,4),z.connect(L).connect(I,0,5),I.connect(U).connect(h.destination)},yt=()=>{N.disconnect(A),a(N,z,0,0),z.disconnect(P),P.disconnect(I),z.disconnect(V),V.disconnect(I),z.disconnect(F),F.disconnect(I),z.disconnect(O),O.disconnect(I),z.disconnect(S),S.disconnect(I),z.disconnect(L),L.disconnect(I),I.disconnect(U),U.disconnect(h.destination)};return l(yn(Z,A),et,yt)},$u=r=>(t,{disableNormalization:e,imag:n,real:s})=>{const i=n instanceof Float32Array?n:new Float32Array(n),o=s instanceof Float32Array?s:new Float32Array(s),a=t.createPeriodicWave(o,i,{disableNormalization:e});if(Array.from(n).length<2)throw r();return a},Gn=(r,t,e,n)=>r.createScriptProcessor(t,e,n),Gu=(r,t)=>(e,n)=>{const s=n.channelCountMode;if(s==="clamped-max")throw t();if(e.createStereoPanner===void 0)return r(e,n);const i=e.createStereoPanner();return _t(i,n),pt(i,n,"pan"),Object.defineProperty(i,"channelCountMode",{get:()=>s,set:o=>{if(o!==s)throw t()}}),i},Xu=(r,t,e,n,s,i)=>{const a=new Float32Array([1,1]),c=Math.PI/2,l={channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete"},h={...l,oversample:"none"},u=(m,y,g,f)=>{const b=new Float32Array(16385),w=new Float32Array(16385);for(let E=0;E<16385;E+=1){const A=E/16384*c;b[E]=Math.cos(A),w[E]=Math.sin(A)}const k=e(m,{...l,gain:0}),_=n(m,{...h,curve:b}),C=n(m,{...h,curve:a}),T=e(m,{...l,gain:0}),x=n(m,{...h,curve:w});return{connectGraph(){y.connect(k),y.connect(C.inputs===void 0?C:C.inputs[0]),y.connect(T),C.connect(g),g.connect(_.inputs===void 0?_:_.inputs[0]),g.connect(x.inputs===void 0?x:x.inputs[0]),_.connect(k.gain),x.connect(T.gain),k.connect(f,0,0),T.connect(f,0,1)},disconnectGraph(){y.disconnect(k),y.disconnect(C.inputs===void 0?C:C.inputs[0]),y.disconnect(T),C.disconnect(g),g.disconnect(_.inputs===void 0?_:_.inputs[0]),g.disconnect(x.inputs===void 0?x:x.inputs[0]),_.disconnect(k.gain),x.disconnect(T.gain),k.disconnect(f,0,0),T.disconnect(f,0,1)}}},d=(m,y,g,f)=>{const b=new Float32Array(16385),w=new Float32Array(16385),k=new Float32Array(16385),_=new Float32Array(16385),C=Math.floor(16385/2);for(let O=0;O<16385;O+=1)if(O>C){const S=(O-C)/(16384-C)*c;b[O]=Math.cos(S),w[O]=Math.sin(S),k[O]=0,_[O]=1}else{const S=O/(16384-C)*c;b[O]=1,w[O]=0,k[O]=Math.cos(S),_[O]=Math.sin(S)}const T=t(m,{channelCount:2,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:2}),x=e(m,{...l,gain:0}),E=n(m,{...h,curve:b}),A=e(m,{...l,gain:0}),M=n(m,{...h,curve:w}),I=n(m,{...h,curve:a}),N=e(m,{...l,gain:0}),P=n(m,{...h,curve:k}),V=e(m,{...l,gain:0}),F=n(m,{...h,curve:_});return{connectGraph(){y.connect(T),y.connect(I.inputs===void 0?I:I.inputs[0]),T.connect(x,0),T.connect(A,0),T.connect(N,1),T.connect(V,1),I.connect(g),g.connect(E.inputs===void 0?E:E.inputs[0]),g.connect(M.inputs===void 0?M:M.inputs[0]),g.connect(P.inputs===void 0?P:P.inputs[0]),g.connect(F.inputs===void 0?F:F.inputs[0]),E.connect(x.gain),M.connect(A.gain),P.connect(N.gain),F.connect(V.gain),x.connect(f,0,0),N.connect(f,0,0),A.connect(f,0,1),V.connect(f,0,1)},disconnectGraph(){y.disconnect(T),y.disconnect(I.inputs===void 0?I:I.inputs[0]),T.disconnect(x,0),T.disconnect(A,0),T.disconnect(N,1),T.disconnect(V,1),I.disconnect(g),g.disconnect(E.inputs===void 0?E:E.inputs[0]),g.disconnect(M.inputs===void 0?M:M.inputs[0]),g.disconnect(P.inputs===void 0?P:P.inputs[0]),g.disconnect(F.inputs===void 0?F:F.inputs[0]),E.disconnect(x.gain),M.disconnect(A.gain),P.disconnect(N.gain),F.disconnect(V.gain),x.disconnect(f,0,0),N.disconnect(f,0,0),A.disconnect(f,0,1),V.disconnect(f,0,1)}}},p=(m,y,g,f,b)=>{if(y===1)return u(m,g,f,b);if(y===2)return d(m,g,f,b);throw s()};return(m,{channelCount:y,channelCountMode:g,pan:f,...b})=>{if(g==="max")throw s();const w=r(m,{...b,channelCount:1,channelCountMode:g,numberOfInputs:2}),k=e(m,{...b,channelCount:y,channelCountMode:g,gain:1}),_=e(m,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:f});let{connectGraph:C,disconnectGraph:T}=p(m,y,k,_,w);Object.defineProperty(_.gain,"defaultValue",{get:()=>0}),Object.defineProperty(_.gain,"maxValue",{get:()=>1}),Object.defineProperty(_.gain,"minValue",{get:()=>-1});const x={get bufferSize(){},get channelCount(){return k.channelCount},set channelCount(I){k.channelCount!==I&&(E&&T(),{connectGraph:C,disconnectGraph:T}=p(m,I,k,_,w),E&&C()),k.channelCount=I},get channelCountMode(){return k.channelCountMode},set channelCountMode(I){if(I==="clamped-max"||I==="max")throw s();k.channelCountMode=I},get channelInterpretation(){return k.channelInterpretation},set channelInterpretation(I){k.channelInterpretation=I},get context(){return k.context},get inputs(){return[k]},get numberOfInputs(){return k.numberOfInputs},get numberOfOutputs(){return k.numberOfOutputs},get pan(){return _.gain},addEventListener(...I){return k.addEventListener(I[0],I[1],I[2])},dispatchEvent(...I){return k.dispatchEvent(I[0])},removeEventListener(...I){return k.removeEventListener(I[0],I[1],I[2])}};let E=!1;const A=()=>{C(),E=!0},M=()=>{T(),E=!1};return i(yn(x,w),A,M)}},Hu=(r,t,e,n,s,i,o)=>(a,c)=>{const l=a.createWaveShaper();if(i!==null&&i.name==="webkitAudioContext"&&a.createGain().gain.automationRate===void 0)return e(a,c);_t(l,c);const h=c.curve===null||c.curve instanceof Float32Array?c.curve:new Float32Array(c.curve);if(h!==null&&h.length<2)throw t();ht(l,{curve:h},"curve"),ht(l,c,"oversample");let u=null,d=!1;return o(l,"curve",y=>()=>y.call(l),y=>g=>(y.call(l,g),d&&(n(g)&&u===null?u=r(a,l):!n(g)&&u!==null&&(u(),u=null)),g)),s(l,()=>{d=!0,n(l.curve)&&(u=r(a,l))},()=>{d=!1,u!==null&&(u(),u=null)})},Yu=(r,t,e,n,s)=>(i,{curve:o,oversample:a,...c})=>{const l=i.createWaveShaper(),h=i.createWaveShaper();_t(l,c),_t(h,c);const u=e(i,{...c,gain:1}),d=e(i,{...c,gain:-1}),p=e(i,{...c,gain:1}),m=e(i,{...c,gain:-1});let y=null,g=!1,f=null;const b={get bufferSize(){},get channelCount(){return l.channelCount},set channelCount(_){u.channelCount=_,d.channelCount=_,l.channelCount=_,p.channelCount=_,h.channelCount=_,m.channelCount=_},get channelCountMode(){return l.channelCountMode},set channelCountMode(_){u.channelCountMode=_,d.channelCountMode=_,l.channelCountMode=_,p.channelCountMode=_,h.channelCountMode=_,m.channelCountMode=_},get channelInterpretation(){return l.channelInterpretation},set channelInterpretation(_){u.channelInterpretation=_,d.channelInterpretation=_,l.channelInterpretation=_,p.channelInterpretation=_,h.channelInterpretation=_,m.channelInterpretation=_},get context(){return l.context},get curve(){return f},set curve(_){if(_!==null&&_.length<2)throw t();if(_===null)l.curve=_,h.curve=_;else{const C=_.length,T=new Float32Array(C+2-C%2),x=new Float32Array(C+2-C%2);T[0]=_[0],x[0]=-_[C-1];const E=Math.ceil((C+1)/2),A=(C+1)/2-1;for(let M=1;M<E;M+=1){const I=M/E*A,N=Math.floor(I),P=Math.ceil(I);T[M]=N===P?_[N]:(1-(I-N))*_[N]+(1-(P-I))*_[P],x[M]=N===P?-_[C-1-N]:-((1-(I-N))*_[C-1-N])-(1-(P-I))*_[C-1-P]}T[E]=C%2===1?_[E-1]:(_[E-2]+_[E-1])/2,l.curve=T,h.curve=x}f=_,g&&(n(f)&&y===null?y=r(i,u):y!==null&&(y(),y=null))},get inputs(){return[u]},get numberOfInputs(){return l.numberOfInputs},get numberOfOutputs(){return l.numberOfOutputs},get oversample(){return l.oversample},set oversample(_){l.oversample=_,h.oversample=_},addEventListener(..._){return u.addEventListener(_[0],_[1],_[2])},dispatchEvent(..._){return u.dispatchEvent(_[0])},removeEventListener(..._){return u.removeEventListener(_[0],_[1],_[2])}};o!==null&&(b.curve=o instanceof Float32Array?o:new Float32Array(o)),a!==b.oversample&&(b.oversample=a);const w=()=>{u.connect(l).connect(p),u.connect(d).connect(h).connect(m).connect(p),g=!0,n(f)&&(y=r(i,u))},k=()=>{u.disconnect(l),l.disconnect(p),u.disconnect(d),d.disconnect(h),h.disconnect(m),m.disconnect(p),g=!1,y!==null&&(y(),y=null)};return s(yn(b,p),w,k)},Ft=()=>new DOMException("","NotSupportedError"),Qu={numberOfChannels:1},Zu=(r,t,e,n,s)=>class extends r{constructor(o,a,c){let l;if(typeof o=="number"&&a!==void 0&&c!==void 0)l={length:a,numberOfChannels:o,sampleRate:c};else if(typeof o=="object")l=o;else throw new Error("The given parameters are not valid.");const{length:h,numberOfChannels:u,sampleRate:d}={...Qu,...l},p=n(u,h,d);t(On,()=>On(p))||p.addEventListener("statechange",(()=>{let m=0;const y=g=>{this._state==="running"&&(m>0?(p.removeEventListener("statechange",y),g.stopImmediatePropagation(),this._waitForThePromiseToSettle(g)):m+=1)};return y})()),super(p,u),this._length=h,this._nativeOfflineAudioContext=p,this._state=null}get length(){return this._nativeOfflineAudioContext.length===void 0?this._length:this._nativeOfflineAudioContext.length}get state(){return this._state===null?this._nativeOfflineAudioContext.state:this._state}startRendering(){return this._state==="running"?Promise.reject(e()):(this._state="running",s(this.destination,this._nativeOfflineAudioContext).finally(()=>{this._state=null,Ar(this)}))}_waitForThePromiseToSettle(o){this._state===null?this._nativeOfflineAudioContext.dispatchEvent(o):setTimeout(()=>this._waitForThePromiseToSettle(o))}},Ku={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",detune:0,frequency:440,periodicWave:void 0,type:"sine"},Ju=(r,t,e,n,s,i,o)=>class extends r{constructor(c,l){const h=s(c),u={...Ku,...l},d=e(h,u),p=i(h),m=p?n():null,y=c.sampleRate/2;super(c,!1,d,m),this._detune=t(this,p,d.detune,153600,-153600),this._frequency=t(this,p,d.frequency,y,-y),this._nativeOscillatorNode=d,this._onended=null,this._oscillatorNodeRenderer=m,this._oscillatorNodeRenderer!==null&&u.periodicWave!==void 0&&(this._oscillatorNodeRenderer.periodicWave=u.periodicWave)}get detune(){return this._detune}get frequency(){return this._frequency}get onended(){return this._onended}set onended(c){const l=typeof c=="function"?o(this,c):null;this._nativeOscillatorNode.onended=l;const h=this._nativeOscillatorNode.onended;this._onended=h!==null&&h===l?c:h}get type(){return this._nativeOscillatorNode.type}set type(c){this._nativeOscillatorNode.type=c,this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.periodicWave=null)}setPeriodicWave(c){this._nativeOscillatorNode.setPeriodicWave(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.periodicWave=c)}start(c=0){if(this._nativeOscillatorNode.start(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.start=c),this.context.state!=="closed"){un(this);const l=()=>{this._nativeOscillatorNode.removeEventListener("ended",l),be(this)&&zn(this)};this._nativeOscillatorNode.addEventListener("ended",l)}}stop(c=0){this._nativeOscillatorNode.stop(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.stop=c)}},td=(r,t,e,n,s)=>()=>{const i=new WeakMap;let o=null,a=null,c=null;const l=async(h,u)=>{let d=e(h);const p=Pt(d,u);if(!p){const m={channelCount:d.channelCount,channelCountMode:d.channelCountMode,channelInterpretation:d.channelInterpretation,detune:d.detune.value,frequency:d.frequency.value,periodicWave:o===null?void 0:o,type:d.type};d=t(u,m),a!==null&&d.start(a),c!==null&&d.stop(c)}return i.set(u,d),p?(await r(u,h.detune,d.detune),await r(u,h.frequency,d.frequency)):(await n(u,h.detune,d.detune),await n(u,h.frequency,d.frequency)),await s(h,u,d),d};return{set periodicWave(h){o=h},set start(h){a=h},set stop(h){c=h},render(h,u){const d=i.get(u);return d!==void 0?Promise.resolve(d):l(h,u)}}},ed={channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",coneInnerAngle:360,coneOuterAngle:360,coneOuterGain:0,distanceModel:"inverse",maxDistance:1e4,orientationX:1,orientationY:0,orientationZ:0,panningModel:"equalpower",positionX:0,positionY:0,positionZ:0,refDistance:1,rolloffFactor:1},nd=(r,t,e,n,s,i,o)=>class extends r{constructor(c,l){const h=s(c),u={...ed,...l},d=e(h,u),p=i(h),m=p?n():null;super(c,!1,d,m),this._nativePannerNode=d,this._orientationX=t(this,p,d.orientationX,Dt,Ot),this._orientationY=t(this,p,d.orientationY,Dt,Ot),this._orientationZ=t(this,p,d.orientationZ,Dt,Ot),this._positionX=t(this,p,d.positionX,Dt,Ot),this._positionY=t(this,p,d.positionY,Dt,Ot),this._positionZ=t(this,p,d.positionZ,Dt,Ot),o(this,1)}get coneInnerAngle(){return this._nativePannerNode.coneInnerAngle}set coneInnerAngle(c){this._nativePannerNode.coneInnerAngle=c}get coneOuterAngle(){return this._nativePannerNode.coneOuterAngle}set coneOuterAngle(c){this._nativePannerNode.coneOuterAngle=c}get coneOuterGain(){return this._nativePannerNode.coneOuterGain}set coneOuterGain(c){this._nativePannerNode.coneOuterGain=c}get distanceModel(){return this._nativePannerNode.distanceModel}set distanceModel(c){this._nativePannerNode.distanceModel=c}get maxDistance(){return this._nativePannerNode.maxDistance}set maxDistance(c){this._nativePannerNode.maxDistance=c}get orientationX(){return this._orientationX}get orientationY(){return this._orientationY}get orientationZ(){return this._orientationZ}get panningModel(){return this._nativePannerNode.panningModel}set panningModel(c){this._nativePannerNode.panningModel=c}get positionX(){return this._positionX}get positionY(){return this._positionY}get positionZ(){return this._positionZ}get refDistance(){return this._nativePannerNode.refDistance}set refDistance(c){this._nativePannerNode.refDistance=c}get rolloffFactor(){return this._nativePannerNode.rolloffFactor}set rolloffFactor(c){this._nativePannerNode.rolloffFactor=c}},sd=(r,t,e,n,s,i,o,a,c,l)=>()=>{const h=new WeakMap;let u=null;const d=async(p,m)=>{let y=null,g=i(p);const f={channelCount:g.channelCount,channelCountMode:g.channelCountMode,channelInterpretation:g.channelInterpretation},b={...f,coneInnerAngle:g.coneInnerAngle,coneOuterAngle:g.coneOuterAngle,coneOuterGain:g.coneOuterGain,distanceModel:g.distanceModel,maxDistance:g.maxDistance,panningModel:g.panningModel,refDistance:g.refDistance,rolloffFactor:g.rolloffFactor},w=Pt(g,m);if("bufferSize"in g)y=n(m,{...f,gain:1});else if(!w){const k={...b,orientationX:g.orientationX.value,orientationY:g.orientationY.value,orientationZ:g.orientationZ.value,positionX:g.positionX.value,positionY:g.positionY.value,positionZ:g.positionZ.value};g=s(m,k)}if(h.set(m,y===null?g:y),y!==null){if(u===null){if(o===null)throw new Error("Missing the native OfflineAudioContext constructor.");const M=new o(6,p.context.length,m.sampleRate),I=t(M,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:6});I.connect(M.destination),u=(async()=>{const N=await Promise.all([p.orientationX,p.orientationY,p.orientationZ,p.positionX,p.positionY,p.positionZ].map(async(P,V)=>{const F=e(M,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:V===0?1:0});return await a(M,P,F.offset),F}));for(let P=0;P<6;P+=1)N[P].connect(I,0,P),N[P].start(0);return l(M)})()}const k=await u,_=n(m,{...f,gain:1});await c(p,m,_);const C=[];for(let M=0;M<k.numberOfChannels;M+=1)C.push(k.getChannelData(M));let T=[C[0][0],C[1][0],C[2][0]],x=[C[3][0],C[4][0],C[5][0]],E=n(m,{...f,gain:1}),A=s(m,{...b,orientationX:T[0],orientationY:T[1],orientationZ:T[2],positionX:x[0],positionY:x[1],positionZ:x[2]});_.connect(E).connect(A.inputs[0]),A.connect(y);for(let M=128;M<k.length;M+=128){const I=[C[0][M],C[1][M],C[2][M]],N=[C[3][M],C[4][M],C[5][M]];if(I.some((P,V)=>P!==T[V])||N.some((P,V)=>P!==x[V])){T=I,x=N;const P=M/m.sampleRate;E.gain.setValueAtTime(0,P),E=n(m,{...f,gain:0}),A=s(m,{...b,orientationX:T[0],orientationY:T[1],orientationZ:T[2],positionX:x[0],positionY:x[1],positionZ:x[2]}),E.gain.setValueAtTime(1,P),_.connect(E).connect(A.inputs[0]),A.connect(y)}}return y}return w?(await r(m,p.orientationX,g.orientationX),await r(m,p.orientationY,g.orientationY),await r(m,p.orientationZ,g.orientationZ),await r(m,p.positionX,g.positionX),await r(m,p.positionY,g.positionY),await r(m,p.positionZ,g.positionZ)):(await a(m,p.orientationX,g.orientationX),await a(m,p.orientationY,g.orientationY),await a(m,p.orientationZ,g.orientationZ),await a(m,p.positionX,g.positionX),await a(m,p.positionY,g.positionY),await a(m,p.positionZ,g.positionZ)),gn(g)?await c(p,m,g.inputs[0]):await c(p,m,g),g};return{render(p,m){const y=h.get(m);return y!==void 0?Promise.resolve(y):d(p,m)}}},id={disableNormalization:!1},od=(r,t,e,n)=>class qr{constructor(i,o){const a=t(i),c=n({...id,...o}),l=r(a,c);return e.add(l),l}static[Symbol.hasInstance](i){return i!==null&&typeof i=="object"&&Object.getPrototypeOf(i)===qr.prototype||e.has(i)}},rd=(r,t)=>(e,n,s)=>(r(n).replay(s),t(n,e,s)),ad=(r,t,e)=>async(n,s,i)=>{const o=r(n);await Promise.all(o.activeInputs.map((a,c)=>Array.from(a).map(async([l,h])=>{const d=await t(l).render(l,s),p=n.context.destination;!e(l)&&(n!==p||!e(n))&&d.connect(i,h,c)})).reduce((a,c)=>[...a,...c],[]))},cd=(r,t,e)=>async(n,s,i)=>{const o=t(n);await Promise.all(Array.from(o.activeInputs).map(async([a,c])=>{const h=await r(a).render(a,s);e(a)||h.connect(i,c)}))},ld=(r,t,e,n)=>s=>r(On,()=>On(s))?Promise.resolve(r(n,n)).then(i=>{if(!i){const o=e(s,512,0,1);s.oncomplete=()=>{o.onaudioprocess=null,o.disconnect()},o.onaudioprocess=()=>s.currentTime,o.connect(s.destination)}return s.startRendering()}):new Promise(i=>{const o=t(s,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});s.oncomplete=a=>{o.disconnect(),i(a.renderedBuffer)},o.connect(s.destination),s.startRendering()}),hd=r=>(t,e)=>{r.set(t,e)},ud=r=>(t,e)=>r.set(t,e),dd=(r,t,e,n,s,i,o,a)=>(c,l)=>e(c).render(c,l).then(()=>Promise.all(Array.from(n(l)).map(h=>e(h).render(h,l)))).then(()=>s(l)).then(h=>(typeof h.copyFromChannel!="function"?(o(h),Ci(h)):t(i,()=>i(h))||a(h),r.add(h),h)),pd={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",pan:0},fd=(r,t,e,n,s,i)=>class extends r{constructor(a,c){const l=s(a),h={...pd,...c},u=e(l,h),d=i(l),p=d?n():null;super(a,!1,u,p),this._pan=t(this,d,u.pan)}get pan(){return this._pan}},md=(r,t,e,n,s)=>()=>{const i=new WeakMap,o=async(a,c)=>{let l=e(a);const h=Pt(l,c);if(!h){const u={channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,pan:l.pan.value};l=t(c,u)}return i.set(c,l),h?await r(c,a.pan,l.pan):await n(c,a.pan,l.pan),gn(l)?await s(a,c,l.inputs[0]):await s(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):o(a,c)}}},gd=r=>()=>{if(r===null)return!1;try{new r({length:1,sampleRate:44100})}catch{return!1}return!0},yd=(r,t)=>async()=>{if(r===null)return!0;if(t===null)return!1;const e=new Blob(['class A extends AudioWorkletProcessor{process(i){this.port.postMessage(i,[i[0][0].buffer])}}registerProcessor("a",A)'],{type:"application/javascript; charset=utf-8"}),n=new t(1,128,44100),s=URL.createObjectURL(e);let i=!1,o=!1;try{await n.audioWorklet.addModule(s);const a=new r(n,"a",{numberOfOutputs:0}),c=n.createOscillator();a.port.onmessage=()=>i=!0,a.onprocessorerror=()=>o=!0,c.connect(a),c.start(0),await n.startRendering(),await new Promise(l=>setTimeout(l))}catch{}finally{URL.revokeObjectURL(s)}return i&&!o},vd=(r,t)=>()=>{if(t===null)return Promise.resolve(!1);const e=new t(1,1,44100),n=r(e,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});return new Promise(s=>{e.oncomplete=()=>{n.disconnect(),s(e.currentTime!==0)},e.startRendering()})},bd=()=>new DOMException("","UnknownError"),_d={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",curve:null,oversample:"none"},xd=(r,t,e,n,s,i,o)=>class extends r{constructor(c,l){const h=s(c),u={..._d,...l},d=e(h,u),m=i(h)?n():null;super(c,!0,d,m),this._isCurveNullified=!1,this._nativeWaveShaperNode=d,o(this,1)}get curve(){return this._isCurveNullified?null:this._nativeWaveShaperNode.curve}set curve(c){if(c===null)this._isCurveNullified=!0,this._nativeWaveShaperNode.curve=new Float32Array([0,0]);else{if(c.length<2)throw t();this._isCurveNullified=!1,this._nativeWaveShaperNode.curve=c}}get oversample(){return this._nativeWaveShaperNode.oversample}set oversample(c){this._nativeWaveShaperNode.oversample=c}},wd=(r,t,e)=>()=>{const n=new WeakMap,s=async(i,o)=>{let a=t(i);if(!Pt(a,o)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,curve:a.curve,oversample:a.oversample};a=r(o,l)}return n.set(o,a),gn(a)?await e(i,o,a.inputs[0]):await e(i,o,a),a};return{render(i,o){const a=n.get(o);return a!==void 0?Promise.resolve(a):s(i,o)}}},kd=()=>typeof window>"u"?null:window,Td=(r,t)=>e=>{e.copyFromChannel=(n,s,i=0)=>{const o=r(i),a=r(s);if(a>=e.numberOfChannels)throw t();const c=e.length,l=e.getChannelData(a),h=n.length;for(let u=o<0?-o:0;u+o<c&&u<h;u+=1)n[u]=l[u+o]},e.copyToChannel=(n,s,i=0)=>{const o=r(i),a=r(s);if(a>=e.numberOfChannels)throw t();const c=e.length,l=e.getChannelData(a),h=n.length;for(let u=o<0?-o:0;u+o<c&&u<h;u+=1)l[u+o]=n[u]}},Cd=r=>t=>{t.copyFromChannel=(e=>(n,s,i=0)=>{const o=r(i),a=r(s);if(o<t.length)return e.call(t,n,a,o)})(t.copyFromChannel),t.copyToChannel=(e=>(n,s,i=0)=>{const o=r(i),a=r(s);if(o<t.length)return e.call(t,n,a,o)})(t.copyToChannel)},Sd=r=>(t,e)=>{const n=e.createBuffer(1,1,44100);t.buffer===null&&(t.buffer=n),r(t,"buffer",s=>()=>{const i=s.call(t);return i===n?null:i},s=>i=>s.call(t,i===null?n:i))},Ed=(r,t)=>(e,n)=>{n.channelCount=1,n.channelCountMode="explicit",Object.defineProperty(n,"channelCount",{get:()=>1,set:()=>{throw r()}}),Object.defineProperty(n,"channelCountMode",{get:()=>"explicit",set:()=>{throw r()}});const s=e.createBufferSource();t(n,()=>{const a=n.numberOfInputs;for(let c=0;c<a;c+=1)s.connect(n,0,c)},()=>s.disconnect(n))},Ur=(r,t,e)=>r.copyFromChannel===void 0?r.getChannelData(e)[0]:(r.copyFromChannel(t,e),t[0]),zr=r=>{if(r===null)return!1;const t=r.length;return t%2!==0?r[Math.floor(t/2)]!==0:r[t/2-1]+r[t/2]!==0},Xn=(r,t,e,n)=>{let s=r;for(;!s.hasOwnProperty(t);)s=Object.getPrototypeOf(s);const{get:i,set:o}=Object.getOwnPropertyDescriptor(s,t);Object.defineProperty(r,t,{get:e(i),set:n(o)})},Md=r=>({...r,outputChannelCount:r.outputChannelCount!==void 0?r.outputChannelCount:r.numberOfInputs===1&&r.numberOfOutputs===1?[r.channelCount]:Array.from({length:r.numberOfOutputs},()=>1)}),Id=r=>({...r,channelCount:r.numberOfOutputs}),Ad=r=>{const{imag:t,real:e}=r;return t===void 0?e===void 0?{...r,imag:[0,0],real:[0,0]}:{...r,imag:Array.from(e,()=>0),real:e}:e===void 0?{...r,imag:t,real:Array.from(t,()=>0)}:{...r,imag:t,real:e}},jr=(r,t,e)=>{try{r.setValueAtTime(t,e)}catch(n){if(n.code!==9)throw n;jr(r,t,e+1e-7)}},Nd=r=>{const t=r.createBufferSource();t.start();try{t.start()}catch{return!0}return!1},Pd=r=>{const t=r.createBufferSource(),e=r.createBuffer(1,1,44100);t.buffer=e;try{t.start(0,1)}catch{return!1}return!0},Rd=r=>{const t=r.createBufferSource();t.start();try{t.stop()}catch{return!1}return!0},Ai=r=>{const t=r.createOscillator();try{t.start(-1)}catch(e){return e instanceof RangeError}return!1},Wr=r=>{const t=r.createBuffer(1,1,44100),e=r.createBufferSource();e.buffer=t,e.start(),e.stop();try{return e.stop(),!0}catch{return!1}},Ni=r=>{const t=r.createOscillator();try{t.stop(-1)}catch(e){return e instanceof RangeError}return!1},Dd=r=>{const{port1:t,port2:e}=new MessageChannel;try{t.postMessage(r)}finally{t.close(),e.close()}},Bd=r=>{r.start=(t=>(e=0,n=0,s)=>{const i=r.buffer,o=i===null?n:Math.min(i.duration,n);i!==null&&o>i.duration-.5/r.context.sampleRate?t.call(r,e,0,0):t.call(r,e,o,s)})(r.start)},$r=(r,t)=>{const e=t.createGain();r.connect(e);const n=(s=>()=>{s.call(r,e),r.removeEventListener("ended",n)})(r.disconnect);r.addEventListener("ended",n),yn(r,e),r.stop=(s=>{let i=!1;return(o=0)=>{if(i)try{s.call(r,o)}catch{e.gain.setValueAtTime(0,o)}else s.call(r,o),i=!0}})(r.stop)},vn=(r,t)=>e=>{const n={value:r};return Object.defineProperties(e,{currentTarget:n,target:n}),typeof t=="function"?t.call(r,e):t.handleEvent.call(r,e)},Fd=nl(Ye),Od=cl(Ye),Ld=_h(Ns),Gr=new WeakMap,Vd=Lh(Gr),oe=Ql(new Map,new WeakMap),le=kd(),Xr=fu(oe,pe),Pi=Oh(Bt),St=ad(Bt,Pi,$e),qd=pl(Xr,lt,St),ct=Uh(As),we=Uu(le),ot=iu(we),Hr=new WeakMap,Yr=Ah(vn),Hn=vu(le),Ri=tu(Hn),Di=eu(le),Qr=nu(le),Ln=_u(le),gt=Ll(sl(kr),al(Fd,Od,vs,Ld,bs,Bt,Vd,Un,lt,Ye,be,$e,ds),oe,Yh(pi,bs,Bt,lt,Fn,be),pe,Ps,Ft,gh(vs,pi,Bt,lt,Fn,ct,be,ot),kh(Hr,Bt,ee),Yr,ct,Ri,Di,Qr,ot,Ln),Ud=dl(gt,qd,pe,Xr,ct,ot),Bi=new WeakSet,Do=mu(le),Zr=lh(new Uint32Array(1)),Fi=Td(Zr,pe),Oi=Cd(Zr),Kr=ml(Bi,oe,Ft,Do,we,gd(Do),Fi,Oi),Rs=ll(Ut),Jr=cd(Pi,jn,$e),fe=sh(Jr),bn=yu(Rs,oe,Nd,Pd,Rd,Ai,Wr,Ni,Bd,Sd(Xn),$r),me=rd(Vh(jn),Jr),zd=vl(fe,bn,lt,me,St),re=Vl(il(Tr),Hr,Ti,ql,Qc,Zc,Kc,Jc,tl,hi,xr,Hn,jr),jd=yl(gt,zd,re,Tt,bn,ct,ot,vn),Wd=El(gt,Ml,pe,Tt,bu(Ut,Xn),ct,ot,St),$d=Yl(fe,Lr,lt,me,St),Qe=ud(Gr),Gd=Hl(gt,re,$d,Ps,Lr,ct,ot,Qe),Re=du(Ye,Di),Xd=Ed(Tt,Re),De=Eu(Hn,Xd),Hd=Jl(De,lt,St),Yd=Kl(gt,Hd,De,ct,ot),Qd=nh($n,lt,St),Zd=eh(gt,Qd,$n,ct,ot,Id),Kd=Au(Rs,bn,Ut,Re),_n=Iu(Rs,oe,Kd,Ai,Ni),Jd=ch(fe,_n,lt,me,St),tp=ah(gt,re,Jd,_n,ct,ot,vn),ta=Nu(Ft,Xn),ep=dh(ta,lt,St),np=uh(gt,ep,ta,ct,ot,Qe),sp=bh(fe,Vr,lt,me,St),ip=vh(gt,re,sp,Vr,ct,ot,Qe),ea=Pu(Ft),op=Eh(fe,ea,lt,me,St),rp=Sh(gt,re,op,ea,Ft,ct,ot,Qe),ap=Bh(fe,Ut,lt,me,St),cp=Dh(gt,re,ap,Ut,ct,ot),lp=Fu(Ps,Tt,Gn,Ft),Ds=ld(oe,Ut,Gn,vd(Ut,we)),hp=Hh(bn,lt,we,St,Ds),up=Ru(lp),dp=Gh(gt,up,hp,ct,ot,Qe),pp=Il(re,De,_n,Gn,Ft,Ur,ot,Xn),na=new WeakMap,fp=uu(Wd,pp,Yr,ot,na,vn),sa=zu(Rs,oe,Ai,Wr,Ni,$r),mp=td(fe,sa,lt,me,St),gp=Ju(gt,re,sa,mp,ct,ot,vn),ia=oh(bn),yp=Yu(ia,Tt,Ut,zr,Re),Bs=Hu(ia,Tt,yp,zr,Re,Hn,Xn),vp=Wu(vs,Tt,De,Ut,Gn,Bs,Ft,bs,Ur,Re),oa=ju(vp),bp=sd(fe,De,_n,Ut,oa,lt,we,me,St,Ds),_p=nd(gt,re,oa,bp,ct,ot,Qe),xp=$u(pe),wp=od(xp,ct,new WeakSet,Ad),kp=Xu(De,$n,Ut,Bs,Ft,Re),ra=Gu(kp,Ft),Tp=md(fe,ra,lt,me,St),Cp=fd(gt,re,ra,Tp,ct,ot),Sp=wd(Bs,lt,St),Ep=xd(gt,Tt,Bs,Sp,ct,ot,Qe),aa=ou(le),Li=Nh(le),ca=new WeakMap,Mp=zh(ca,we),Ip=aa?rl(oe,Ft,Ih(le),Li,Ph(el),ct,Mp,ot,Ln,new WeakMap,new WeakMap,yd(Ln,we),le):void 0,Ap=su(Ri,ot),Np=mh(Bi,oe,fh,Mh,new WeakSet,ct,Ap,gs,On,Fi,Oi),la=Gl(Ip,Ud,Kr,jd,Gd,Yd,Zd,tp,np,Np,ip,rp,cp,dp,fp,gp,_p,wp,Cp,Ep),Pp=ru(gt,Ou,ct,ot),Rp=cu(gt,Lu,ct,ot),Dp=lu(gt,Vu,ct,ot),Bp=qu(Tt,ot),Fp=hu(gt,Bp,ct),Op=Sl(la,Tt,Ft,bd,Pp,Rp,Dp,Fp,Hn),Vi=jh(na),Lp=hl(Vi),ha=ih(pe),Vp=xh(Vi),ua=Th(pe),da=new WeakMap,qp=Fh(da,ee),Up=Su(ha,pe,Tt,De,$n,_n,Ut,Gn,Ft,ua,Li,qp,Re),zp=wu(Tt,Up,Ut,Ft,Re),jp=$l(fe,ha,bn,De,$n,_n,Ut,Vp,ua,Li,lt,Ln,we,me,St,Ds),Wp=qh(ca),$p=hd(da),Bo=aa?zl(Lp,gt,re,jp,zp,Bt,Wp,ct,ot,Ln,Md,$p,Dd,vn):void 0,Gp=ph(Ft,we),Xp=dd(Bi,oe,Pi,Vi,Ds,gs,Fi,Oi),Hp=Zu(la,oe,Tt,Gp,Xp),Yp=Qh(As,Ri),Qp=Zh(ki,Di),Zp=Kh(Ti,Qr),Kp=Jh(As,ot);function Xt(r){return r===void 0}function tt(r){return r!==void 0}function Jp(r){return typeof r=="function"}function _e(r){return typeof r=="number"}function We(r){return Object.prototype.toString.call(r)==="[object Object]"&&r.constructor===Object}function tf(r){return typeof r=="boolean"}function jt(r){return Array.isArray(r)}function xe(r){return typeof r=="string"}function as(r){return xe(r)&&/^([a-g]{1}(?:b|#|x|bb)?)(-?[0-9]+)/i.test(r)}function W(r,t){if(!r)throw new Error(t)}function Lt(r,t,e=1/0){if(!(t<=r&&r<=e))throw new RangeError(`Value must be within [${t}, ${e}], got: ${r}`)}function pa(r){!r.isOffline&&r.state!=="running"&&Fs('The AudioContext is "suspended". Invoke Tone.start() from a user action to start the audio.')}let fa=!1,Fo=!1;function Oo(r){fa=r}function ef(r){Xt(r)&&fa&&!Fo&&(Fo=!0,Fs("Events scheduled inside of scheduled callbacks should use the passed in scheduling time. See https://github.com/Tonejs/Tone.js/wiki/Accurate-Timing"))}let ma=console;function nf(...r){ma.log(...r)}function Fs(...r){ma.warn(...r)}function sf(r){return new Op(r)}function of(r,t,e){return new Hp(r,t,e)}const zt=typeof self=="object"?self:null,rf=zt&&(zt.hasOwnProperty("AudioContext")||zt.hasOwnProperty("webkitAudioContext"));function af(r,t,e){return W(tt(Bo),"AudioWorkletNode only works in a secure context (https or localhost)"),new(r instanceof(zt==null?void 0:zt.BaseAudioContext)?zt==null?void 0:zt.AudioWorkletNode:Bo)(r,t,e)}function ae(r,t,e,n){var s=arguments.length,i=s<3?t:n===null?n=Object.getOwnPropertyDescriptor(t,e):n,o;if(typeof Reflect=="object"&&typeof Reflect.decorate=="function")i=Reflect.decorate(r,t,e,n);else for(var a=r.length-1;a>=0;a--)(o=r[a])&&(i=(s<3?o(i):s>3?o(t,e,i):o(t,e))||i);return s>3&&i&&Object.defineProperty(t,e,i),i}function mt(r,t,e,n){function s(i){return i instanceof e?i:new e(function(o){o(i)})}return new(e||(e=Promise))(function(i,o){function a(h){try{l(n.next(h))}catch(u){o(u)}}function c(h){try{l(n.throw(h))}catch(u){o(u)}}function l(h){h.done?i(h.value):s(h.value).then(a,c)}l((n=n.apply(r,t||[])).next())})}class cf{constructor(t,e,n,s){this._callback=t,this._type=e,this._minimumUpdateInterval=Math.max(128/(s||44100),.001),this.updateInterval=n,this._createClock()}_createWorker(){const t=new Blob([`
			// the initial timeout time
			let timeoutTime =  ${(this._updateInterval*1e3).toFixed(1)};
			// onmessage callback
			self.onmessage = function(msg){
				timeoutTime = parseInt(msg.data);
			};
			// the tick function which posts a message
			// and schedules a new tick
			function tick(){
				setTimeout(tick, timeoutTime);
				self.postMessage('tick');
			}
			// call tick initially
			tick();
			`],{type:"text/javascript"}),e=URL.createObjectURL(t),n=new Worker(e);n.onmessage=this._callback.bind(this),this._worker=n}_createTimeout(){this._timeout=setTimeout(()=>{this._createTimeout(),this._callback()},this._updateInterval*1e3)}_createClock(){if(this._type==="worker")try{this._createWorker()}catch{this._type="timeout",this._createClock()}else this._type==="timeout"&&this._createTimeout()}_disposeClock(){this._timeout&&clearTimeout(this._timeout),this._worker&&(this._worker.terminate(),this._worker.onmessage=null)}get updateInterval(){return this._updateInterval}set updateInterval(t){var e;this._updateInterval=Math.max(t,this._minimumUpdateInterval),this._type==="worker"&&((e=this._worker)===null||e===void 0||e.postMessage(this._updateInterval*1e3))}get type(){return this._type}set type(t){this._disposeClock(),this._type=t,this._createClock()}dispose(){this._disposeClock()}}function Ge(r){return Zp(r)}function Ie(r){return Qp(r)}function ps(r){return Kp(r)}function sn(r){return Yp(r)}function lf(r){return r instanceof Kr}function hf(r,t){return r==="value"||Ge(t)||Ie(t)||lf(t)}function Ht(r,...t){if(!t.length)return r;const e=t.shift();if(We(r)&&We(e))for(const n in e)hf(n,e[n])?r[n]=e[n]:We(e[n])?(r[n]||Object.assign(r,{[n]:{}}),Ht(r[n],e[n])):Object.assign(r,{[n]:e[n]});return Ht(r,...t)}function uf(r,t){return r.length===t.length&&r.every((e,n)=>t[n]===e)}function D(r,t,e=[],n){const s={},i=Array.from(t);if(We(i[0])&&n&&!Reflect.has(i[0],n)&&(Object.keys(i[0]).some(a=>Reflect.has(r,a))||(Ht(s,{[n]:i[0]}),e.splice(e.indexOf(n),1),i.shift())),i.length===1&&We(i[0]))Ht(s,i[0]);else for(let o=0;o<e.length;o++)tt(i[o])&&(s[e[o]]=i[o]);return Ht(r,s)}function df(r){return r.constructor.getDefaults()}function an(r,t){return Xt(r)?t:r}function It(r,t){return t.forEach(e=>{Reflect.has(r,e)&&delete r[e]}),r}/**
 * Tone.js
 * @author Yotam Mann
 * @license http://opensource.org/licenses/MIT MIT License
 * @copyright 2014-2024 Yotam Mann
 */class ke{constructor(){this.debug=!1,this._wasDisposed=!1}static getDefaults(){return{}}log(...t){(this.debug||zt&&this.toString()===zt.TONE_DEBUG_CLASS)&&nf(this,...t)}dispose(){return this._wasDisposed=!0,this}get disposed(){return this._wasDisposed}toString(){return this.name}}ke.version=_r;const qi=1e-6;function dn(r,t){return r>t+qi}function vi(r,t){return dn(r,t)||Kt(r,t)}function ks(r,t){return r+qi<t}function Kt(r,t){return Math.abs(r-t)<qi}function pf(r,t,e){return Math.max(Math.min(r,e),t)}class Yt extends ke{constructor(){super(),this.name="Timeline",this._timeline=[];const t=D(Yt.getDefaults(),arguments,["memory"]);this.memory=t.memory,this.increasing=t.increasing}static getDefaults(){return{memory:1/0,increasing:!1}}get length(){return this._timeline.length}add(t){if(W(Reflect.has(t,"time"),"Timeline: events must have a time attribute"),t.time=t.time.valueOf(),this.increasing&&this.length){const e=this._timeline[this.length-1];W(vi(t.time,e.time),"The time must be greater than or equal to the last scheduled time"),this._timeline.push(t)}else{const e=this._search(t.time);this._timeline.splice(e+1,0,t)}if(this.length>this.memory){const e=this.length-this.memory;this._timeline.splice(0,e)}return this}remove(t){const e=this._timeline.indexOf(t);return e!==-1&&this._timeline.splice(e,1),this}get(t,e="time"){const n=this._search(t,e);return n!==-1?this._timeline[n]:null}peek(){return this._timeline[0]}shift(){return this._timeline.shift()}getAfter(t,e="time"){const n=this._search(t,e);return n+1<this._timeline.length?this._timeline[n+1]:null}getBefore(t){const e=this._timeline.length;if(e>0&&this._timeline[e-1].time<t)return this._timeline[e-1];const n=this._search(t);return n-1>=0?this._timeline[n-1]:null}cancel(t){if(this._timeline.length>1){let e=this._search(t);if(e>=0)if(Kt(this._timeline[e].time,t)){for(let n=e;n>=0&&Kt(this._timeline[n].time,t);n--)e=n;this._timeline=this._timeline.slice(0,e)}else this._timeline=this._timeline.slice(0,e+1);else this._timeline=[]}else this._timeline.length===1&&vi(this._timeline[0].time,t)&&(this._timeline=[]);return this}cancelBefore(t){const e=this._search(t);return e>=0&&(this._timeline=this._timeline.slice(e+1)),this}previousEvent(t){const e=this._timeline.indexOf(t);return e>0?this._timeline[e-1]:null}_search(t,e="time"){if(this._timeline.length===0)return-1;let n=0;const s=this._timeline.length;let i=s;if(s>0&&this._timeline[s-1][e]<=t)return s-1;for(;n<i;){let o=Math.floor(n+(i-n)/2);const a=this._timeline[o],c=this._timeline[o+1];if(Kt(a[e],t)){for(let l=o;l<this._timeline.length;l++){const h=this._timeline[l];if(Kt(h[e],t))o=l;else break}return o}else{if(ks(a[e],t)&&dn(c[e],t))return o;dn(a[e],t)?i=o:n=o+1}}return-1}_iterate(t,e=0,n=this._timeline.length-1){this._timeline.slice(e,n+1).forEach(t)}forEach(t){return this._iterate(t),this}forEachBefore(t,e){const n=this._search(t);return n!==-1&&this._iterate(e,0,n),this}forEachAfter(t,e){const n=this._search(t);return this._iterate(e,n+1),this}forEachBetween(t,e,n){let s=this._search(t),i=this._search(e);return s!==-1&&i!==-1?(this._timeline[s].time!==t&&(s+=1),this._timeline[i].time===e&&(i-=1),this._iterate(n,s,i)):s===-1&&this._iterate(n,0,i),this}forEachFrom(t,e){let n=this._search(t);for(;n>=0&&this._timeline[n].time>=t;)n--;return this._iterate(e,n+1),this}forEachAtTime(t,e){const n=this._search(t);if(n!==-1&&Kt(this._timeline[n].time,t)){let s=n;for(let i=n;i>=0&&Kt(this._timeline[i].time,t);i--)s=i;this._iterate(i=>{e(i)},s,n)}return this}dispose(){return super.dispose(),this._timeline=[],this}}const ga=[];function Os(r){ga.push(r)}function ff(r){ga.forEach(t=>t(r))}const ya=[];function Ls(r){ya.push(r)}function mf(r){ya.forEach(t=>t(r))}class Yn extends ke{constructor(){super(...arguments),this.name="Emitter"}on(t,e){return t.split(/\W+/).forEach(s=>{Xt(this._events)&&(this._events={}),this._events.hasOwnProperty(s)||(this._events[s]=[]),this._events[s].push(e)}),this}once(t,e){const n=(...s)=>{e(...s),this.off(t,n)};return this.on(t,n),this}off(t,e){return t.split(/\W+/).forEach(s=>{if(Xt(this._events)&&(this._events={}),this._events.hasOwnProperty(s))if(Xt(e))this._events[s]=[];else{const i=this._events[s];for(let o=i.length-1;o>=0;o--)i[o]===e&&i.splice(o,1)}}),this}emit(t,...e){if(this._events&&this._events.hasOwnProperty(t)){const n=this._events[t].slice(0);for(let s=0,i=n.length;s<i;s++)n[s].apply(this,e)}return this}static mixin(t){["on","once","off","emit"].forEach(e=>{const n=Object.getOwnPropertyDescriptor(Yn.prototype,e);Object.defineProperty(t.prototype,e,n)})}dispose(){return super.dispose(),this._events=void 0,this}}class va extends Yn{constructor(){super(...arguments),this.isOffline=!1}toJSON(){return{}}}class Qn extends va{constructor(){var t,e;super(),this.name="Context",this._constants=new Map,this._timeouts=new Yt,this._timeoutIds=0,this._initialized=!1,this._closeStarted=!1,this.isOffline=!1,this._workletPromise=null;const n=D(Qn.getDefaults(),arguments,["context"]);n.context?(this._context=n.context,this._latencyHint=((t=arguments[0])===null||t===void 0?void 0:t.latencyHint)||""):(this._context=sf({latencyHint:n.latencyHint}),this._latencyHint=n.latencyHint),this._ticker=new cf(this.emit.bind(this,"tick"),n.clockSource,n.updateInterval,this._context.sampleRate),this.on("tick",this._timeoutLoop.bind(this)),this._context.onstatechange=()=>{this.emit("statechange",this.state)},this[!((e=arguments[0])===null||e===void 0)&&e.hasOwnProperty("updateInterval")?"_lookAhead":"lookAhead"]=n.lookAhead}static getDefaults(){return{clockSource:"worker",latencyHint:"interactive",lookAhead:.1,updateInterval:.05}}initialize(){return this._initialized||(ff(this),this._initialized=!0),this}createAnalyser(){return this._context.createAnalyser()}createOscillator(){return this._context.createOscillator()}createBufferSource(){return this._context.createBufferSource()}createBiquadFilter(){return this._context.createBiquadFilter()}createBuffer(t,e,n){return this._context.createBuffer(t,e,n)}createChannelMerger(t){return this._context.createChannelMerger(t)}createChannelSplitter(t){return this._context.createChannelSplitter(t)}createConstantSource(){return this._context.createConstantSource()}createConvolver(){return this._context.createConvolver()}createDelay(t){return this._context.createDelay(t)}createDynamicsCompressor(){return this._context.createDynamicsCompressor()}createGain(){return this._context.createGain()}createIIRFilter(t,e){return this._context.createIIRFilter(t,e)}createPanner(){return this._context.createPanner()}createPeriodicWave(t,e,n){return this._context.createPeriodicWave(t,e,n)}createStereoPanner(){return this._context.createStereoPanner()}createWaveShaper(){return this._context.createWaveShaper()}createMediaStreamSource(t){return W(sn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaStreamSource(t)}createMediaElementSource(t){return W(sn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaElementSource(t)}createMediaStreamDestination(){return W(sn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaStreamDestination()}decodeAudioData(t){return this._context.decodeAudioData(t)}get currentTime(){return this._context.currentTime}get state(){return this._context.state}get sampleRate(){return this._context.sampleRate}get listener(){return this.initialize(),this._listener}set listener(t){W(!this._initialized,"The listener cannot be set after initialization."),this._listener=t}get transport(){return this.initialize(),this._transport}set transport(t){W(!this._initialized,"The transport cannot be set after initialization."),this._transport=t}get draw(){return this.initialize(),this._draw}set draw(t){W(!this._initialized,"Draw cannot be set after initialization."),this._draw=t}get destination(){return this.initialize(),this._destination}set destination(t){W(!this._initialized,"The destination cannot be set after initialization."),this._destination=t}createAudioWorkletNode(t,e){return af(this.rawContext,t,e)}addAudioWorkletModule(t){return mt(this,void 0,void 0,function*(){W(tt(this.rawContext.audioWorklet),"AudioWorkletNode is only available in a secure context (https or localhost)"),this._workletPromise||(this._workletPromise=this.rawContext.audioWorklet.addModule(t)),yield this._workletPromise})}workletsAreReady(){return mt(this,void 0,void 0,function*(){(yield this._workletPromise)?this._workletPromise:Promise.resolve()})}get updateInterval(){return this._ticker.updateInterval}set updateInterval(t){this._ticker.updateInterval=t}get clockSource(){return this._ticker.type}set clockSource(t){this._ticker.type=t}get lookAhead(){return this._lookAhead}set lookAhead(t){this._lookAhead=t,this.updateInterval=t?t/2:.01}get latencyHint(){return this._latencyHint}get rawContext(){return this._context}now(){return this._context.currentTime+this._lookAhead}immediate(){return this._context.currentTime}resume(){return sn(this._context)?this._context.resume():Promise.resolve()}close(){return mt(this,void 0,void 0,function*(){sn(this._context)&&this.state!=="closed"&&!this._closeStarted&&(this._closeStarted=!0,yield this._context.close()),this._initialized&&mf(this)})}getConstant(t){if(this._constants.has(t))return this._constants.get(t);{const e=this._context.createBuffer(1,128,this._context.sampleRate),n=e.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=t;const s=this._context.createBufferSource();return s.channelCount=1,s.channelCountMode="explicit",s.buffer=e,s.loop=!0,s.start(0),this._constants.set(t,s),s}}dispose(){return super.dispose(),this._ticker.dispose(),this._timeouts.dispose(),Object.keys(this._constants).map(t=>this._constants[t].disconnect()),this.close(),this}_timeoutLoop(){const t=this.now();this._timeouts.forEachBefore(t,e=>{e.callback(),this._timeouts.remove(e)})}setTimeout(t,e){this._timeoutIds++;const n=this.now();return this._timeouts.add({callback:t,id:this._timeoutIds,time:n+e}),this._timeoutIds}clearTimeout(t){return this._timeouts.forEach(e=>{e.id===t&&this._timeouts.remove(e)}),this}clearInterval(t){return this.clearTimeout(t)}setInterval(t,e){const n=++this._timeoutIds,s=()=>{const i=this.now();this._timeouts.add({callback:()=>{t(),s()},id:n,time:i+e})};return s(),n}}class gf extends va{constructor(){super(...arguments),this.lookAhead=0,this.latencyHint=0,this.isOffline=!1}createAnalyser(){return{}}createOscillator(){return{}}createBufferSource(){return{}}createBiquadFilter(){return{}}createBuffer(t,e,n){return{}}createChannelMerger(t){return{}}createChannelSplitter(t){return{}}createConstantSource(){return{}}createConvolver(){return{}}createDelay(t){return{}}createDynamicsCompressor(){return{}}createGain(){return{}}createIIRFilter(t,e){return{}}createPanner(){return{}}createPeriodicWave(t,e,n){return{}}createStereoPanner(){return{}}createWaveShaper(){return{}}createMediaStreamSource(t){return{}}createMediaElementSource(t){return{}}createMediaStreamDestination(){return{}}decodeAudioData(t){return Promise.resolve({})}createAudioWorkletNode(t,e){return{}}get rawContext(){return{}}addAudioWorkletModule(t){return mt(this,void 0,void 0,function*(){return Promise.resolve()})}resume(){return Promise.resolve()}setTimeout(t,e){return 0}clearTimeout(t){return this}setInterval(t,e){return 0}clearInterval(t){return this}getConstant(t){return{}}get currentTime(){return 0}get state(){return{}}get sampleRate(){return 0}get listener(){return{}}get transport(){return{}}get draw(){return{}}set draw(t){}get destination(){return{}}set destination(t){}now(){return 0}immediate(){return 0}}function Q(r,t){jt(t)?t.forEach(e=>Q(r,e)):Object.defineProperty(r,t,{enumerable:!0,writable:!1})}function Ui(r,t){jt(t)?t.forEach(e=>Ui(r,e)):Object.defineProperty(r,t,{writable:!0})}const st=()=>{};class at extends ke{constructor(){super(),this.name="ToneAudioBuffer",this.onload=st;const t=D(at.getDefaults(),arguments,["url","onload","onerror"]);this.reverse=t.reverse,this.onload=t.onload,xe(t.url)?this.load(t.url).catch(t.onerror):t.url&&this.set(t.url)}static getDefaults(){return{onerror:st,onload:st,reverse:!1}}get sampleRate(){return this._buffer?this._buffer.sampleRate:At().sampleRate}set(t){return t instanceof at?t.loaded?this._buffer=t.get():t.onload=()=>{this.set(t),this.onload(this)}:this._buffer=t,this._reversed&&this._reverse(),this}get(){return this._buffer}load(t){return mt(this,void 0,void 0,function*(){const e=at.load(t).then(n=>{this.set(n),this.onload(this)});at.downloads.push(e);try{yield e}finally{const n=at.downloads.indexOf(e);at.downloads.splice(n,1)}return this})}dispose(){return super.dispose(),this._buffer=void 0,this}fromArray(t){const e=jt(t)&&t[0].length>0,n=e?t.length:1,s=e?t[0].length:t.length,i=At(),o=i.createBuffer(n,s,i.sampleRate),a=!e&&n===1?[t]:t;for(let c=0;c<n;c++)o.copyToChannel(a[c],c);return this._buffer=o,this}toMono(t){if(_e(t))this.fromArray(this.toArray(t));else{let e=new Float32Array(this.length);const n=this.numberOfChannels;for(let s=0;s<n;s++){const i=this.toArray(s);for(let o=0;o<i.length;o++)e[o]+=i[o]}e=e.map(s=>s/n),this.fromArray(e)}return this}toArray(t){if(_e(t))return this.getChannelData(t);if(this.numberOfChannels===1)return this.toArray(0);{const e=[];for(let n=0;n<this.numberOfChannels;n++)e[n]=this.getChannelData(n);return e}}getChannelData(t){return this._buffer?this._buffer.getChannelData(t):new Float32Array(0)}slice(t,e=this.duration){W(this.loaded,"Buffer is not loaded");const n=Math.floor(t*this.sampleRate),s=Math.floor(e*this.sampleRate);W(n<s,"The start time must be less than the end time");const i=s-n,o=At().createBuffer(this.numberOfChannels,i,this.sampleRate);for(let a=0;a<this.numberOfChannels;a++)o.copyToChannel(this.getChannelData(a).subarray(n,s),a);return new at(o)}_reverse(){if(this.loaded)for(let t=0;t<this.numberOfChannels;t++)this.getChannelData(t).reverse();return this}get loaded(){return this.length>0}get duration(){return this._buffer?this._buffer.duration:0}get length(){return this._buffer?this._buffer.length:0}get numberOfChannels(){return this._buffer?this._buffer.numberOfChannels:0}get reverse(){return this._reversed}set reverse(t){this._reversed!==t&&(this._reversed=t,this._reverse())}static fromArray(t){return new at().fromArray(t)}static fromUrl(t){return mt(this,void 0,void 0,function*(){return yield new at().load(t)})}static load(t){return mt(this,void 0,void 0,function*(){const e=at.baseUrl===""||at.baseUrl.endsWith("/")?at.baseUrl:at.baseUrl+"/",n=yield fetch(e+t);if(!n.ok)throw new Error(`could not load url: ${t}`);const s=yield n.arrayBuffer();return yield At().decodeAudioData(s)})}static supportsType(t){const e=t.split("."),n=e[e.length-1];return document.createElement("audio").canPlayType("audio/"+n)!==""}static loaded(){return mt(this,void 0,void 0,function*(){for(yield Promise.resolve();at.downloads.length;)yield at.downloads[0]})}}at.baseUrl="";at.downloads=[];class Vs extends Qn{constructor(){super({clockSource:"offline",context:ps(arguments[0])?arguments[0]:of(arguments[0],arguments[1]*arguments[2],arguments[2]),lookAhead:0,updateInterval:ps(arguments[0])?128/arguments[0].sampleRate:128/arguments[2]}),this.name="OfflineContext",this._currentTime=0,this.isOffline=!0,this._duration=ps(arguments[0])?arguments[0].length/arguments[0].sampleRate:arguments[1]}now(){return this._currentTime}get currentTime(){return this._currentTime}_renderClock(t){return mt(this,void 0,void 0,function*(){let e=0;for(;this._duration-this._currentTime>=0;){this.emit("tick"),this._currentTime+=128/this.sampleRate,e++;const n=Math.floor(this.sampleRate/128);t&&e%n===0&&(yield new Promise(s=>setTimeout(s,1)))}})}render(){return mt(this,arguments,void 0,function*(t=!0){yield this.workletsAreReady(),yield this._renderClock(t);const e=yield this._context.startRendering();return new at(e)})}close(){return Promise.resolve()}}const ba=new gf;let ze=ba;function At(){return ze===ba&&rf&&yf(new Qn),ze}function yf(r,t=!1){t&&ze.dispose(),sn(r)?ze=new Qn(r):ps(r)?ze=new Vs(r):ze=r}function vf(){return ze.resume()}if(zt&&!zt.TONE_SILENCE_LOGGING){const t=` * Tone.js v${_r} * `;console.log(`%c${t}`,"background: #000; color: #fff")}function _a(r){return Math.pow(10,r/20)}function bf(r){return 20*(Math.log(r)/Math.LN10)}function xa(r){return Math.pow(2,r/12)}let qs=440;function _f(){return qs}function xf(r){qs=r}function je(r){return Math.round(wa(r))}function wa(r){return 69+12*Math.log2(r/qs)}function ka(r){return qs*Math.pow(2,(r-69)/12)}class zi extends ke{constructor(t,e,n){super(),this.defaultUnits="s",this._val=e,this._units=n,this.context=t,this._expressions=this._getExpressions()}_getExpressions(){return{hz:{method:t=>this._frequencyToUnits(parseFloat(t)),regexp:/^(\d+(?:\.\d+)?)hz$/i},i:{method:t=>this._ticksToUnits(parseInt(t,10)),regexp:/^(\d+)i$/i},m:{method:t=>this._beatsToUnits(parseInt(t,10)*this._getTimeSignature()),regexp:/^(\d+)m$/i},n:{method:(t,e)=>{const n=parseInt(t,10),s=e==="."?1.5:1;return n===1?this._beatsToUnits(this._getTimeSignature())*s:this._beatsToUnits(4/n)*s},regexp:/^(\d+)n(\.?)$/i},number:{method:t=>this._expressions[this.defaultUnits].method.call(this,t),regexp:/^(\d+(?:\.\d+)?)$/},s:{method:t=>this._secondsToUnits(parseFloat(t)),regexp:/^(\d+(?:\.\d+)?)s$/},samples:{method:t=>parseInt(t,10)/this.context.sampleRate,regexp:/^(\d+)samples$/},t:{method:t=>{const e=parseInt(t,10);return this._beatsToUnits(8/(Math.floor(e)*3))},regexp:/^(\d+)t$/i},tr:{method:(t,e,n)=>{let s=0;return t&&t!=="0"&&(s+=this._beatsToUnits(this._getTimeSignature()*parseFloat(t))),e&&e!=="0"&&(s+=this._beatsToUnits(parseFloat(e))),n&&n!=="0"&&(s+=this._beatsToUnits(parseFloat(n)/4)),s},regexp:/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):?(\d+(?:\.\d+)?)?$/}}}valueOf(){if(this._val instanceof zi&&this.fromType(this._val),Xt(this._val))return this._noArg();if(xe(this._val)&&Xt(this._units)){for(const t in this._expressions)if(this._expressions[t].regexp.test(this._val.trim())){this._units=t;break}}else if(We(this._val)){let t=0;for(const e in this._val)if(tt(this._val[e])){const n=this._val[e],s=new this.constructor(this.context,e).valueOf()*n;t+=s}return t}if(tt(this._units)){const t=this._expressions[this._units],e=this._val.toString().trim().match(t.regexp);return e?t.method.apply(this,e.slice(1)):t.method.call(this,this._val)}else return xe(this._val)?parseFloat(this._val):this._val}_frequencyToUnits(t){return 1/t}_beatsToUnits(t){return 60/this._getBpm()*t}_secondsToUnits(t){return t}_ticksToUnits(t){return t*this._beatsToUnits(1)/this._getPPQ()}_noArg(){return this._now()}_getBpm(){return this.context.transport.bpm.value}_getTimeSignature(){return this.context.transport.timeSignature}_getPPQ(){return this.context.transport.PPQ}fromType(t){switch(this._units=void 0,this.defaultUnits){case"s":this._val=t.toSeconds();break;case"i":this._val=t.toTicks();break;case"hz":this._val=t.toFrequency();break;case"midi":this._val=t.toMidi();break}return this}toFrequency(){return 1/this.toSeconds()}toSamples(){return this.toSeconds()*this.context.sampleRate}toMilliseconds(){return this.toSeconds()*1e3}}class te extends zi{constructor(){super(...arguments),this.name="TimeClass"}_getExpressions(){return Object.assign(super._getExpressions(),{now:{method:t=>this._now()+new this.constructor(this.context,t).valueOf(),regexp:/^\+(.+)/},quantize:{method:t=>{const e=new te(this.context,t).valueOf();return this._secondsToUnits(this.context.transport.nextSubdivision(e))},regexp:/^@(.+)/}})}quantize(t,e=1){const n=new this.constructor(this.context,t).valueOf(),s=this.valueOf(),a=Math.round(s/n)*n-s;return s+a*e}toNotation(){const t=this.toSeconds(),e=["1m"];for(let i=1;i<9;i++){const o=Math.pow(2,i);e.push(o+"n."),e.push(o+"n"),e.push(o+"t")}e.push("0");let n=e[0],s=new te(this.context,e[0]).toSeconds();return e.forEach(i=>{const o=new te(this.context,i).toSeconds();Math.abs(o-t)<Math.abs(s-t)&&(n=i,s=o)}),n}toBarsBeatsSixteenths(){const t=this._beatsToUnits(1);let e=this.valueOf()/t;e=parseFloat(e.toFixed(4));const n=Math.floor(e/this._getTimeSignature());let s=e%1*4;e=Math.floor(e)%this._getTimeSignature();const i=s.toString();return i.length>3&&(s=parseFloat(parseFloat(i).toFixed(3))),[n,e,s].join(":")}toTicks(){const t=this._beatsToUnits(1);return this.valueOf()/t*this._getPPQ()}toSeconds(){return this.valueOf()}toMidi(){return je(this.toFrequency())}_now(){return this.context.now()}}class Vt extends te{constructor(){super(...arguments),this.name="Frequency",this.defaultUnits="hz"}static get A4(){return _f()}static set A4(t){xf(t)}_getExpressions(){return Object.assign({},super._getExpressions(),{midi:{regexp:/^(\d+(?:\.\d+)?midi)/,method(t){return this.defaultUnits==="midi"?t:Vt.mtof(t)}},note:{regexp:/^([a-g]{1}(?:b|#|##|x|bb|###|#x|x#|bbb)?)(-?[0-9]+)/i,method(t,e){const s=wf[t.toLowerCase()]+(parseInt(e,10)+1)*12;return this.defaultUnits==="midi"?s:Vt.mtof(s)}},tr:{regexp:/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):?(\d+(?:\.\d+)?)?/,method(t,e,n){let s=1;return t&&t!=="0"&&(s*=this._beatsToUnits(this._getTimeSignature()*parseFloat(t))),e&&e!=="0"&&(s*=this._beatsToUnits(parseFloat(e))),n&&n!=="0"&&(s*=this._beatsToUnits(parseFloat(n)/4)),s}}})}transpose(t){return new Vt(this.context,this.valueOf()*xa(t))}harmonize(t){return t.map(e=>this.transpose(e))}toMidi(){return je(this.valueOf())}toNote(){const t=this.toFrequency(),e=Math.log2(t/Vt.A4);let n=Math.round(12*e)+57;const s=Math.floor(n/12);return s<0&&(n+=-12*s),kf[n%12]+s.toString()}toSeconds(){return 1/super.toSeconds()}toTicks(){const t=this._beatsToUnits(1),e=this.valueOf()/t;return Math.floor(e*this._getPPQ())}_noArg(){return 0}_frequencyToUnits(t){return t}_ticksToUnits(t){return 1/(t*60/(this._getBpm()*this._getPPQ()))}_beatsToUnits(t){return 1/super._beatsToUnits(t)}_secondsToUnits(t){return 1/t}static mtof(t){return ka(t)}static ftom(t){return je(t)}}const wf={cbbb:-3,cbb:-2,cb:-1,c:0,"c#":1,cx:2,"c##":2,"c###":3,"cx#":3,"c#x":3,dbbb:-1,dbb:0,db:1,d:2,"d#":3,dx:4,"d##":4,"d###":5,"dx#":5,"d#x":5,ebbb:1,ebb:2,eb:3,e:4,"e#":5,ex:6,"e##":6,"e###":7,"ex#":7,"e#x":7,fbbb:2,fbb:3,fb:4,f:5,"f#":6,fx:7,"f##":7,"f###":8,"fx#":8,"f#x":8,gbbb:4,gbb:5,gb:6,g:7,"g#":8,gx:9,"g##":9,"g###":10,"gx#":10,"g#x":10,abbb:6,abb:7,ab:8,a:9,"a#":10,ax:11,"a##":11,"a###":12,"ax#":12,"a#x":12,bbbb:8,bbb:9,bb:10,b:11,"b#":12,bx:13,"b##":13,"b###":14,"bx#":14,"b#x":14},kf=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function Tf(r,t){return new Vt(At(),r,t)}class Pn extends te{constructor(){super(...arguments),this.name="TransportTime"}_now(){return this.context.transport.seconds}}class qt extends ke{constructor(){super();const t=D(qt.getDefaults(),arguments,["context"]);this.defaultContext?this.context=this.defaultContext:this.context=t.context}static getDefaults(){return{context:At()}}now(){return this.context.currentTime+this.context.lookAhead}immediate(){return this.context.currentTime}get sampleTime(){return 1/this.context.sampleRate}get blockTime(){return 128/this.context.sampleRate}toSeconds(t){return ef(t),new te(this.context,t).toSeconds()}toFrequency(t){return new Vt(this.context,t).toFrequency()}toTicks(t){return new Pn(this.context,t).toTicks()}_getPartialProperties(t){const e=this.get();return Object.keys(e).forEach(n=>{Xt(t[n])&&delete e[n]}),e}get(){const t=df(this);return Object.keys(t).forEach(e=>{if(Reflect.has(this,e)){const n=this[e];tt(n)&&tt(n.value)&&tt(n.setValueAtTime)?t[e]=n.value:n instanceof qt?t[e]=n._getPartialProperties(t[e]):jt(n)||_e(n)||xe(n)||tf(n)?t[e]=n:delete t[e]}}),t}set(t){return Object.keys(t).forEach(e=>{Reflect.has(this,e)&&tt(this[e])&&(this[e]&&tt(this[e].value)&&tt(this[e].setValueAtTime)?this[e].value!==t[e]&&(this[e].value=t[e]):this[e]instanceof qt?this[e].set(t[e]):this[e]=t[e])}),this}}class ji extends Yt{constructor(t="stopped"){super(),this.name="StateTimeline",this._initial=t,this.setStateAtTime(this._initial,0)}getValueAtTime(t){const e=this.get(t);return e!==null?e.state:this._initial}setStateAtTime(t,e,n){return Lt(e,0),this.add(Object.assign({},n,{state:t,time:e})),this}getLastState(t,e){const n=this._search(e);for(let s=n;s>=0;s--){const i=this._timeline[s];if(i.state===t)return i}}getNextState(t,e){const n=this._search(e);if(n!==-1)for(let s=n;s<this._timeline.length;s++){const i=this._timeline[s];if(i.state===t)return i}}}class K extends qt{constructor(){const t=D(K.getDefaults(),arguments,["param","units","convert"]);for(super(t),this.name="Param",this.overridden=!1,this._minOutput=1e-7,W(tt(t.param)&&(Ge(t.param)||t.param instanceof K),"param must be an AudioParam");!Ge(t.param);)t.param=t.param._param;this._swappable=tt(t.swappable)?t.swappable:!1,this._swappable?(this.input=this.context.createGain(),this._param=t.param,this.input.connect(this._param)):this._param=this.input=t.param,this._events=new Yt(1e3),this._initialValue=this._param.defaultValue,this.units=t.units,this.convert=t.convert,this._minValue=t.minValue,this._maxValue=t.maxValue,tt(t.value)&&t.value!==this._toType(this._initialValue)&&this.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(qt.getDefaults(),{convert:!0,units:"number"})}get value(){const t=this.now();return this.getValueAtTime(t)}set value(t){this.cancelScheduledValues(this.now()),this.setValueAtTime(t,this.now())}get minValue(){return tt(this._minValue)?this._minValue:this.units==="time"||this.units==="frequency"||this.units==="normalRange"||this.units==="positive"||this.units==="transportTime"||this.units==="ticks"||this.units==="bpm"||this.units==="hertz"||this.units==="samples"?0:this.units==="audioRange"?-1:this.units==="decibels"?-1/0:this._param.minValue}get maxValue(){return tt(this._maxValue)?this._maxValue:this.units==="normalRange"||this.units==="audioRange"?1:this._param.maxValue}_is(t,e){return this.units===e}_assertRange(t){return tt(this.maxValue)&&tt(this.minValue)&&Lt(t,this._fromType(this.minValue),this._fromType(this.maxValue)),t}_fromType(t){return this.convert&&!this.overridden?this._is(t,"time")?this.toSeconds(t):this._is(t,"decibels")?_a(t):this._is(t,"frequency")?this.toFrequency(t):t:this.overridden?0:t}_toType(t){return this.convert&&this.units==="decibels"?bf(t):t}setValueAtTime(t,e){const n=this.toSeconds(e),s=this._fromType(t);return W(isFinite(s)&&isFinite(n),`Invalid argument(s) to setValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._assertRange(s),this.log(this.units,"setValueAtTime",t,n),this._events.add({time:n,type:"setValueAtTime",value:s}),this._param.setValueAtTime(s,n),this}getValueAtTime(t){const e=Math.max(this.toSeconds(t),0),n=this._events.getAfter(e),s=this._events.get(e);let i=this._initialValue;if(s===null)i=this._initialValue;else if(s.type==="setTargetAtTime"&&(n===null||n.type==="setValueAtTime")){const o=this._events.getBefore(s.time);let a;o===null?a=this._initialValue:a=o.value,s.type==="setTargetAtTime"&&(i=this._exponentialApproach(s.time,a,s.value,s.constant,e))}else if(n===null)i=s.value;else if(n.type==="linearRampToValueAtTime"||n.type==="exponentialRampToValueAtTime"){let o=s.value;if(s.type==="setTargetAtTime"){const a=this._events.getBefore(s.time);a===null?o=this._initialValue:o=a.value}n.type==="linearRampToValueAtTime"?i=this._linearInterpolate(s.time,o,n.time,n.value,e):i=this._exponentialInterpolate(s.time,o,n.time,n.value,e)}else i=s.value;return this._toType(i)}setRampPoint(t){t=this.toSeconds(t);let e=this.getValueAtTime(t);return this.cancelAndHoldAtTime(t),this._fromType(e)===0&&(e=this._toType(this._minOutput)),this.setValueAtTime(e,t),this}linearRampToValueAtTime(t,e){const n=this._fromType(t),s=this.toSeconds(e);return W(isFinite(n)&&isFinite(s),`Invalid argument(s) to linearRampToValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._assertRange(n),this._events.add({time:s,type:"linearRampToValueAtTime",value:n}),this.log(this.units,"linearRampToValueAtTime",t,s),this._param.linearRampToValueAtTime(n,s),this}exponentialRampToValueAtTime(t,e){let n=this._fromType(t);n=Kt(n,0)?this._minOutput:n,this._assertRange(n);const s=this.toSeconds(e);return W(isFinite(n)&&isFinite(s),`Invalid argument(s) to exponentialRampToValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._events.add({time:s,type:"exponentialRampToValueAtTime",value:n}),this.log(this.units,"exponentialRampToValueAtTime",t,s),this._param.exponentialRampToValueAtTime(n,s),this}exponentialRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.exponentialRampToValueAtTime(t,n+this.toSeconds(e)),this}linearRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.linearRampToValueAtTime(t,n+this.toSeconds(e)),this}targetRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.exponentialApproachValueAtTime(t,n,e),this}exponentialApproachValueAtTime(t,e,n){e=this.toSeconds(e),n=this.toSeconds(n);const s=Math.log(n+1)/Math.log(200);return this.setTargetAtTime(t,e,s),this.cancelAndHoldAtTime(e+n*.9),this.linearRampToValueAtTime(t,e+n),this}setTargetAtTime(t,e,n){const s=this._fromType(t);W(isFinite(n)&&n>0,"timeConstant must be a number greater than 0");const i=this.toSeconds(e);return this._assertRange(s),W(isFinite(s)&&isFinite(i),`Invalid argument(s) to setTargetAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._events.add({constant:n,time:i,type:"setTargetAtTime",value:s}),this.log(this.units,"setTargetAtTime",t,i,n),this._param.setTargetAtTime(s,i,n),this}setValueCurveAtTime(t,e,n,s=1){n=this.toSeconds(n),e=this.toSeconds(e);const i=this._fromType(t[0])*s;this.setValueAtTime(this._toType(i),e);const o=n/(t.length-1);for(let a=1;a<t.length;a++){const c=this._fromType(t[a])*s;this.linearRampToValueAtTime(this._toType(c),e+a*o)}return this}cancelScheduledValues(t){const e=this.toSeconds(t);return W(isFinite(e),`Invalid argument to cancelScheduledValues: ${JSON.stringify(t)}`),this._events.cancel(e),this._param.cancelScheduledValues(e),this.log(this.units,"cancelScheduledValues",e),this}cancelAndHoldAtTime(t){const e=this.toSeconds(t),n=this._fromType(this.getValueAtTime(e));W(isFinite(e),`Invalid argument to cancelAndHoldAtTime: ${JSON.stringify(t)}`),this.log(this.units,"cancelAndHoldAtTime",e,"value="+n);const s=this._events.get(e),i=this._events.getAfter(e);return s&&Kt(s.time,e)?i?(this._param.cancelScheduledValues(i.time),this._events.cancel(i.time)):(this._param.cancelAndHoldAtTime(e),this._events.cancel(e+this.sampleTime)):i&&(this._param.cancelScheduledValues(i.time),this._events.cancel(i.time),i.type==="linearRampToValueAtTime"?this.linearRampToValueAtTime(this._toType(n),e):i.type==="exponentialRampToValueAtTime"&&this.exponentialRampToValueAtTime(this._toType(n),e)),this._events.add({time:e,type:"setValueAtTime",value:n}),this._param.setValueAtTime(n,e),this}rampTo(t,e=.1,n){return this.units==="frequency"||this.units==="bpm"||this.units==="decibels"?this.exponentialRampTo(t,e,n):this.linearRampTo(t,e,n),this}apply(t){const e=this.context.currentTime;t.setValueAtTime(this.getValueAtTime(e),e);const n=this._events.get(e);if(n&&n.type==="setTargetAtTime"){const s=this._events.getAfter(n.time),i=s?s.time:e+2,o=(i-e)/10;for(let a=e;a<i;a+=o)t.linearRampToValueAtTime(this.getValueAtTime(a),a)}return this._events.forEachAfter(this.context.currentTime,s=>{s.type==="cancelScheduledValues"?t.cancelScheduledValues(s.time):s.type==="setTargetAtTime"?t.setTargetAtTime(s.value,s.time,s.constant):t[s.type](s.value,s.time)}),this}setParam(t){W(this._swappable,"The Param must be assigned as 'swappable' in the constructor");const e=this.input;return e.disconnect(this._param),this.apply(t),this._param=t,e.connect(this._param),this}dispose(){return super.dispose(),this._events.dispose(),this}get defaultValue(){return this._toType(this._param.defaultValue)}_exponentialApproach(t,e,n,s,i){return n+(e-n)*Math.exp(-(i-t)/s)}_linearInterpolate(t,e,n,s,i){return e+(s-e)*((i-t)/(n-t))}_exponentialInterpolate(t,e,n,s,i){return e*Math.pow(s/e,(i-t)/(n-t))}}class B extends qt{constructor(){super(...arguments),this._internalChannels=[]}get numberOfInputs(){return tt(this.input)?Ge(this.input)||this.input instanceof K?1:this.input.numberOfInputs:0}get numberOfOutputs(){return tt(this.output)?this.output.numberOfOutputs:0}_isAudioNode(t){return tt(t)&&(t instanceof B||Ie(t))}_getInternalNodes(){const t=this._internalChannels.slice(0);return this._isAudioNode(this.input)&&t.push(this.input),this._isAudioNode(this.output)&&this.input!==this.output&&t.push(this.output),t}_setChannelProperties(t){this._getInternalNodes().forEach(n=>{n.channelCount=t.channelCount,n.channelCountMode=t.channelCountMode,n.channelInterpretation=t.channelInterpretation})}_getChannelProperties(){const t=this._getInternalNodes();W(t.length>0,"ToneAudioNode does not have any internal nodes");const e=t[0];return{channelCount:e.channelCount,channelCountMode:e.channelCountMode,channelInterpretation:e.channelInterpretation}}get channelCount(){return this._getChannelProperties().channelCount}set channelCount(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelCount:t}))}get channelCountMode(){return this._getChannelProperties().channelCountMode}set channelCountMode(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelCountMode:t}))}get channelInterpretation(){return this._getChannelProperties().channelInterpretation}set channelInterpretation(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelInterpretation:t}))}connect(t,e=0,n=0){return ne(this,t,e,n),this}toDestination(){return this.connect(this.context.destination),this}toMaster(){return Fs("toMaster() has been renamed toDestination()"),this.toDestination()}disconnect(t,e=0,n=0){return Ta(this,t,e,n),this}chain(...t){return Ae(this,...t),this}fan(...t){return t.forEach(e=>this.connect(e)),this}dispose(){return super.dispose(),tt(this.input)&&(this.input instanceof B?this.input.dispose():Ie(this.input)&&this.input.disconnect()),tt(this.output)&&(this.output instanceof B?this.output.dispose():Ie(this.output)&&this.output.disconnect()),this._internalChannels=[],this}}function Ae(...r){const t=r.shift();r.reduce((e,n)=>(e instanceof B?e.connect(n):Ie(e)&&ne(e,n),n),t)}function ne(r,t,e=0,n=0){for(W(tt(r),"Cannot connect from undefined node"),W(tt(t),"Cannot connect to undefined node"),(t instanceof B||Ie(t))&&W(t.numberOfInputs>0,"Cannot connect to node with no inputs"),W(r.numberOfOutputs>0,"Cannot connect from node with no outputs");t instanceof B||t instanceof K;)tt(t.input)&&(t=t.input);for(;r instanceof B;)tt(r.output)&&(r=r.output);Ge(t)?r.connect(t,e):r.connect(t,e,n)}function Ta(r,t,e=0,n=0){if(tt(t))for(;t instanceof B;)t=t.input;for(;!Ie(r);)tt(r.output)&&(r=r.output);Ge(t)?r.disconnect(t,e):Ie(t)?r.disconnect(t,e,n):r.disconnect()}class Y extends B{constructor(){const t=D(Y.getDefaults(),arguments,["gain","units"]);super(t),this.name="Gain",this._gainNode=this.context.createGain(),this.input=this._gainNode,this.output=this._gainNode,this.gain=new K({context:this.context,convert:t.convert,param:this._gainNode.gain,units:t.units,value:t.gain,minValue:t.minValue,maxValue:t.maxValue}),Q(this,"gain")}static getDefaults(){return Object.assign(B.getDefaults(),{convert:!0,gain:1,units:"gain"})}dispose(){return super.dispose(),this._gainNode.disconnect(),this.gain.dispose(),this}}class pn extends B{constructor(t){super(t),this.onended=st,this._startTime=-1,this._stopTime=-1,this._timeout=-1,this.output=new Y({context:this.context,gain:0}),this._gainNode=this.output,this.getStateAtTime=function(e){const n=this.toSeconds(e);return this._startTime!==-1&&n>=this._startTime&&(this._stopTime===-1||n<=this._stopTime)?"started":"stopped"},this._fadeIn=t.fadeIn,this._fadeOut=t.fadeOut,this._curve=t.curve,this.onended=t.onended}static getDefaults(){return Object.assign(B.getDefaults(),{curve:"linear",fadeIn:0,fadeOut:0,onended:st})}_startGain(t,e=1){W(this._startTime===-1,"Source cannot be started more than once");const n=this.toSeconds(this._fadeIn);return this._startTime=t+n,this._startTime=Math.max(this._startTime,this.context.currentTime),n>0?(this._gainNode.gain.setValueAtTime(0,t),this._curve==="linear"?this._gainNode.gain.linearRampToValueAtTime(e,t+n):this._gainNode.gain.exponentialApproachValueAtTime(e,t,n)):this._gainNode.gain.setValueAtTime(e,t),this}stop(t){return this.log("stop",t),this._stopGain(this.toSeconds(t)),this}_stopGain(t){W(this._startTime!==-1,"'start' must be called before 'stop'"),this.cancelStop();const e=this.toSeconds(this._fadeOut);return this._stopTime=this.toSeconds(t)+e,this._stopTime=Math.max(this._stopTime,this.now()),e>0?this._curve==="linear"?this._gainNode.gain.linearRampTo(0,e,t):this._gainNode.gain.targetRampTo(0,e,t):(this._gainNode.gain.cancelAndHoldAtTime(t),this._gainNode.gain.setValueAtTime(0,t)),this.context.clearTimeout(this._timeout),this._timeout=this.context.setTimeout(()=>{const n=this._curve==="exponential"?e*2:0;this._stopSource(this.now()+n),this._onended()},this._stopTime-this.context.currentTime),this}_onended(){if(this.onended!==st&&(this.onended(this),this.onended=st,!this.context.isOffline)){const t=()=>this.dispose();typeof requestIdleCallback<"u"?requestIdleCallback(t):setTimeout(t,10)}}get state(){return this.getStateAtTime(this.now())}cancelStop(){return this.log("cancelStop"),W(this._startTime!==-1,"Source is not started"),this._gainNode.gain.cancelScheduledValues(this._startTime+this.sampleTime),this.context.clearTimeout(this._timeout),this._stopTime=-1,this}dispose(){return super.dispose(),this._gainNode.dispose(),this.onended=st,this}}class Wi extends pn{constructor(){const t=D(Wi.getDefaults(),arguments,["offset"]);super(t),this.name="ToneConstantSource",this._source=this.context.createConstantSource(),ne(this._source,this._gainNode),this.offset=new K({context:this.context,convert:t.convert,param:this._source.offset,units:t.units,value:t.offset,minValue:t.minValue,maxValue:t.maxValue})}static getDefaults(){return Object.assign(pn.getDefaults(),{convert:!0,offset:1,units:"number"})}start(t){const e=this.toSeconds(t);return this.log("start",e),this._startGain(e),this._source.start(e),this}_stopSource(t){this._source.stop(t)}dispose(){return super.dispose(),this.state==="started"&&this.stop(),this._source.disconnect(),this.offset.dispose(),this}}class J extends B{constructor(){const t=D(J.getDefaults(),arguments,["value","units"]);super(t),this.name="Signal",this.override=!0,this.output=this._constantSource=new Wi({context:this.context,convert:t.convert,offset:t.value,units:t.units,minValue:t.minValue,maxValue:t.maxValue}),this._constantSource.start(0),this.input=this._param=this._constantSource.offset}static getDefaults(){return Object.assign(B.getDefaults(),{convert:!0,units:"number",value:0})}connect(t,e=0,n=0){return Us(this,t,e,n),this}dispose(){return super.dispose(),this._param.dispose(),this._constantSource.dispose(),this}setValueAtTime(t,e){return this._param.setValueAtTime(t,e),this}getValueAtTime(t){return this._param.getValueAtTime(t)}setRampPoint(t){return this._param.setRampPoint(t),this}linearRampToValueAtTime(t,e){return this._param.linearRampToValueAtTime(t,e),this}exponentialRampToValueAtTime(t,e){return this._param.exponentialRampToValueAtTime(t,e),this}exponentialRampTo(t,e,n){return this._param.exponentialRampTo(t,e,n),this}linearRampTo(t,e,n){return this._param.linearRampTo(t,e,n),this}targetRampTo(t,e,n){return this._param.targetRampTo(t,e,n),this}exponentialApproachValueAtTime(t,e,n){return this._param.exponentialApproachValueAtTime(t,e,n),this}setTargetAtTime(t,e,n){return this._param.setTargetAtTime(t,e,n),this}setValueCurveAtTime(t,e,n,s){return this._param.setValueCurveAtTime(t,e,n,s),this}cancelScheduledValues(t){return this._param.cancelScheduledValues(t),this}cancelAndHoldAtTime(t){return this._param.cancelAndHoldAtTime(t),this}rampTo(t,e,n){return this._param.rampTo(t,e,n),this}get value(){return this._param.value}set value(t){this._param.value=t}get convert(){return this._param.convert}set convert(t){this._param.convert=t}get units(){return this._param.units}get overridden(){return this._param.overridden}set overridden(t){this._param.overridden=t}get maxValue(){return this._param.maxValue}get minValue(){return this._param.minValue}apply(t){return this._param.apply(t),this}}function Us(r,t,e,n){(t instanceof K||Ge(t)||t instanceof J&&t.override)&&(t.cancelScheduledValues(0),t.setValueAtTime(0,0),t instanceof J&&(t.overridden=!0)),ne(r,t,e,n)}class $i extends K{constructor(){const t=D($i.getDefaults(),arguments,["value"]);super(t),this.name="TickParam",this._events=new Yt(1/0),this._multiplier=1,this._multiplier=t.multiplier,this._events.cancel(0),this._events.add({ticks:0,time:0,type:"setValueAtTime",value:this._fromType(t.value)}),this.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(K.getDefaults(),{multiplier:1,units:"hertz",value:1})}setTargetAtTime(t,e,n){e=this.toSeconds(e),this.setRampPoint(e);const s=this._fromType(t),i=this._events.get(e),o=Math.round(Math.max(1/n,1));for(let a=0;a<=o;a++){const c=n*a+e,l=this._exponentialApproach(i.time,i.value,s,n,c);this.linearRampToValueAtTime(this._toType(l),c)}return this}setValueAtTime(t,e){const n=this.toSeconds(e);super.setValueAtTime(t,e);const s=this._events.get(n),i=this._events.previousEvent(s),o=this._getTicksUntilEvent(i,n);return s.ticks=Math.max(o,0),this}linearRampToValueAtTime(t,e){const n=this.toSeconds(e);super.linearRampToValueAtTime(t,e);const s=this._events.get(n),i=this._events.previousEvent(s),o=this._getTicksUntilEvent(i,n);return s.ticks=Math.max(o,0),this}exponentialRampToValueAtTime(t,e){e=this.toSeconds(e);const n=this._fromType(t),s=this._events.get(e),i=Math.round(Math.max((e-s.time)*10,1)),o=(e-s.time)/i;for(let a=0;a<=i;a++){const c=o*a+s.time,l=this._exponentialInterpolate(s.time,s.value,e,n,c);this.linearRampToValueAtTime(this._toType(l),c)}return this}_getTicksUntilEvent(t,e){if(t===null)t={ticks:0,time:0,type:"setValueAtTime",value:0};else if(Xt(t.ticks)){const o=this._events.previousEvent(t);t.ticks=this._getTicksUntilEvent(o,t.time)}const n=this._fromType(this.getValueAtTime(t.time));let s=this._fromType(this.getValueAtTime(e));const i=this._events.get(e);return i&&i.time===e&&i.type==="setValueAtTime"&&(s=this._fromType(this.getValueAtTime(e-this.sampleTime))),.5*(e-t.time)*(n+s)+t.ticks}getTicksAtTime(t){const e=this.toSeconds(t),n=this._events.get(e);return Math.max(this._getTicksUntilEvent(n,e),0)}getDurationOfTicks(t,e){const n=this.toSeconds(e),s=this.getTicksAtTime(e);return this.getTimeOfTick(s+t)-n}getTimeOfTick(t){const e=this._events.get(t,"ticks"),n=this._events.getAfter(t,"ticks");if(e&&e.ticks===t)return e.time;if(e&&n&&n.type==="linearRampToValueAtTime"&&e.value!==n.value){const s=this._fromType(this.getValueAtTime(e.time)),o=(this._fromType(this.getValueAtTime(n.time))-s)/(n.time-e.time),a=Math.sqrt(Math.pow(s,2)-2*o*(e.ticks-t)),c=(-s+a)/o,l=(-s-a)/o;return(c>0?c:l)+e.time}else return e?e.value===0?1/0:e.time+(t-e.ticks)/e.value:t/this._initialValue}ticksToTime(t,e){return this.getDurationOfTicks(t,e)}timeToTicks(t,e){const n=this.toSeconds(e),s=this.toSeconds(t),i=this.getTicksAtTime(n);return this.getTicksAtTime(n+s)-i}_fromType(t){return this.units==="bpm"&&this.multiplier?1/(60/t/this.multiplier):super._fromType(t)}_toType(t){return this.units==="bpm"&&this.multiplier?t/this.multiplier*60:super._toType(t)}get multiplier(){return this._multiplier}set multiplier(t){const e=this.value;this._multiplier=t,this.cancelScheduledValues(0),this.setValueAtTime(e,0)}}class Gi extends J{constructor(){const t=D(Gi.getDefaults(),arguments,["value"]);super(t),this.name="TickSignal",this.input=this._param=new $i({context:this.context,convert:t.convert,multiplier:t.multiplier,param:this._constantSource.offset,units:t.units,value:t.value})}static getDefaults(){return Object.assign(J.getDefaults(),{multiplier:1,units:"hertz",value:1})}ticksToTime(t,e){return this._param.ticksToTime(t,e)}timeToTicks(t,e){return this._param.timeToTicks(t,e)}getTimeOfTick(t){return this._param.getTimeOfTick(t)}getDurationOfTicks(t,e){return this._param.getDurationOfTicks(t,e)}getTicksAtTime(t){return this._param.getTicksAtTime(t)}get multiplier(){return this._param.multiplier}set multiplier(t){this._param.multiplier=t}dispose(){return super.dispose(),this._param.dispose(),this}}class Xi extends qt{constructor(){const t=D(Xi.getDefaults(),arguments,["frequency"]);super(t),this.name="TickSource",this._state=new ji,this._tickOffset=new Yt,this._ticksAtTime=new Yt,this._secondsAtTime=new Yt,this.frequency=new Gi({context:this.context,units:t.units,value:t.frequency}),Q(this,"frequency"),this._state.setStateAtTime("stopped",0),this.setTicksAtTime(0,0)}static getDefaults(){return Object.assign({frequency:1,units:"hertz"},qt.getDefaults())}get state(){return this.getStateAtTime(this.now())}start(t,e){const n=this.toSeconds(t);return this._state.getValueAtTime(n)!=="started"&&(this._state.setStateAtTime("started",n),tt(e)&&this.setTicksAtTime(e,n),this._ticksAtTime.cancel(n),this._secondsAtTime.cancel(n)),this}stop(t){const e=this.toSeconds(t);if(this._state.getValueAtTime(e)==="stopped"){const n=this._state.get(e);n&&n.time>0&&(this._tickOffset.cancel(n.time),this._state.cancel(n.time))}return this._state.cancel(e),this._state.setStateAtTime("stopped",e),this.setTicksAtTime(0,e),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e),this}pause(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)==="started"&&(this._state.setStateAtTime("paused",e),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e)),this}cancel(t){return t=this.toSeconds(t),this._state.cancel(t),this._tickOffset.cancel(t),this._ticksAtTime.cancel(t),this._secondsAtTime.cancel(t),this}getTicksAtTime(t){const e=this.toSeconds(t),n=this._state.getLastState("stopped",e),s=this._ticksAtTime.get(e),i={state:"paused",time:e};this._state.add(i);let o=s||n,a=s?s.ticks:0,c=null;return this._state.forEachBetween(o.time,e+this.sampleTime,l=>{let h=o.time;const u=this._tickOffset.get(l.time);u&&u.time>=o.time&&(a=u.ticks,h=u.time),o.state==="started"&&l.state!=="started"&&(a+=this.frequency.getTicksAtTime(l.time)-this.frequency.getTicksAtTime(h),l.time!==i.time&&(c={state:l.state,time:l.time,ticks:a})),o=l}),this._state.remove(i),c&&this._ticksAtTime.add(c),a}get ticks(){return this.getTicksAtTime(this.now())}set ticks(t){this.setTicksAtTime(t,this.now())}get seconds(){return this.getSecondsAtTime(this.now())}set seconds(t){const e=this.now(),n=this.frequency.timeToTicks(t,e);this.setTicksAtTime(n,e)}getSecondsAtTime(t){t=this.toSeconds(t);const e=this._state.getLastState("stopped",t),n={state:"paused",time:t};this._state.add(n);const s=this._secondsAtTime.get(t);let i=s||e,o=s?s.seconds:0,a=null;return this._state.forEachBetween(i.time,t+this.sampleTime,c=>{let l=i.time;const h=this._tickOffset.get(c.time);h&&h.time>=i.time&&(o=h.seconds,l=h.time),i.state==="started"&&c.state!=="started"&&(o+=c.time-l,c.time!==n.time&&(a={state:c.state,time:c.time,seconds:o})),i=c}),this._state.remove(n),a&&this._secondsAtTime.add(a),o}setTicksAtTime(t,e){return e=this.toSeconds(e),this._tickOffset.cancel(e),this._tickOffset.add({seconds:this.frequency.getDurationOfTicks(t,e),ticks:t,time:e}),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e),this}getStateAtTime(t){return t=this.toSeconds(t),this._state.getValueAtTime(t)}getTimeOfTick(t,e=this.now()){const n=this._tickOffset.get(e),s=this._state.get(e),i=Math.max(n.time,s.time),o=this.frequency.getTicksAtTime(i)+t-n.ticks;return this.frequency.getTimeOfTick(o)}forEachTickBetween(t,e,n){let s=this._state.get(t);this._state.forEachBetween(t,e,o=>{s&&s.state==="started"&&o.state!=="started"&&this.forEachTickBetween(Math.max(s.time,t),o.time-this.sampleTime,n),s=o});let i=null;if(s&&s.state==="started"){const o=Math.max(s.time,t),a=this.frequency.getTicksAtTime(o),c=this.frequency.getTicksAtTime(s.time),l=a-c;let h=Math.ceil(l)-l;h=Kt(h,1)?0:h;let u=this.frequency.getTimeOfTick(a+h);for(;u<e;){try{n(u,Math.round(this.getTicksAtTime(u)))}catch(d){i=d;break}u+=this.frequency.getDurationOfTicks(1,u)}}if(i)throw i;return this}dispose(){return super.dispose(),this._state.dispose(),this._tickOffset.dispose(),this._ticksAtTime.dispose(),this._secondsAtTime.dispose(),this.frequency.dispose(),this}}class zs extends qt{constructor(){const t=D(zs.getDefaults(),arguments,["callback","frequency"]);super(t),this.name="Clock",this.callback=st,this._lastUpdate=0,this._state=new ji("stopped"),this._boundLoop=this._loop.bind(this),this.callback=t.callback,this._tickSource=new Xi({context:this.context,frequency:t.frequency,units:t.units}),this._lastUpdate=0,this.frequency=this._tickSource.frequency,Q(this,"frequency"),this._state.setStateAtTime("stopped",0),this.context.on("tick",this._boundLoop)}static getDefaults(){return Object.assign(qt.getDefaults(),{callback:st,frequency:1,units:"hertz"})}get state(){return this._state.getValueAtTime(this.now())}start(t,e){pa(this.context);const n=this.toSeconds(t);return this.log("start",n),this._state.getValueAtTime(n)!=="started"&&(this._state.setStateAtTime("started",n),this._tickSource.start(n,e),n<this._lastUpdate&&this.emit("start",n,e)),this}stop(t){const e=this.toSeconds(t);return this.log("stop",e),this._state.cancel(e),this._state.setStateAtTime("stopped",e),this._tickSource.stop(e),e<this._lastUpdate&&this.emit("stop",e),this}pause(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)==="started"&&(this._state.setStateAtTime("paused",e),this._tickSource.pause(e),e<this._lastUpdate&&this.emit("pause",e)),this}get ticks(){return Math.ceil(this.getTicksAtTime(this.now()))}set ticks(t){this._tickSource.ticks=t}get seconds(){return this._tickSource.seconds}set seconds(t){this._tickSource.seconds=t}getSecondsAtTime(t){return this._tickSource.getSecondsAtTime(t)}setTicksAtTime(t,e){return this._tickSource.setTicksAtTime(t,e),this}getTimeOfTick(t,e=this.now()){return this._tickSource.getTimeOfTick(t,e)}getTicksAtTime(t){return this._tickSource.getTicksAtTime(t)}nextTickTime(t,e){const n=this.toSeconds(e),s=this.getTicksAtTime(n);return this._tickSource.getTimeOfTick(s+t,n)}_loop(){const t=this._lastUpdate,e=this.now();this._lastUpdate=e,this.log("loop",t,e),t!==e&&(this._state.forEachBetween(t,e,n=>{switch(n.state){case"started":const s=this._tickSource.getTicksAtTime(n.time);this.emit("start",n.time,s);break;case"stopped":n.time!==0&&this.emit("stop",n.time);break;case"paused":this.emit("pause",n.time);break}}),this._tickSource.forEachTickBetween(t,e,(n,s)=>{this.callback(n,s)}))}getStateAtTime(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)}dispose(){return super.dispose(),this.context.off("tick",this._boundLoop),this._tickSource.dispose(),this._state.dispose(),this}}Yn.mixin(zs);class fn extends B{constructor(){const t=D(fn.getDefaults(),arguments,["delayTime","maxDelay"]);super(t),this.name="Delay";const e=this.toSeconds(t.maxDelay);this._maxDelay=Math.max(e,this.toSeconds(t.delayTime)),this._delayNode=this.input=this.output=this.context.createDelay(e),this.delayTime=new K({context:this.context,param:this._delayNode.delayTime,units:"time",value:t.delayTime,minValue:0,maxValue:this.maxDelay}),Q(this,"delayTime")}static getDefaults(){return Object.assign(B.getDefaults(),{delayTime:0,maxDelay:1})}get maxDelay(){return this._maxDelay}dispose(){return super.dispose(),this._delayNode.disconnect(),this.delayTime.dispose(),this}}class xn extends B{constructor(){const t=D(xn.getDefaults(),arguments,["volume"]);super(t),this.name="Volume",this.input=this.output=new Y({context:this.context,gain:t.volume,units:"decibels"}),this.volume=this.output.gain,Q(this,"volume"),this._unmutedVolume=t.volume,this.mute=t.mute}static getDefaults(){return Object.assign(B.getDefaults(),{mute:!1,volume:0})}get mute(){return this.volume.value===-1/0}set mute(t){!this.mute&&t?(this._unmutedVolume=this.volume.value,this.volume.value=-1/0):this.mute&&!t&&(this.volume.value=this._unmutedVolume)}dispose(){return super.dispose(),this.input.dispose(),this.volume.dispose(),this}}class Hi extends B{constructor(){const t=D(Hi.getDefaults(),arguments);super(t),this.name="Destination",this.input=new xn({context:this.context}),this.output=new Y({context:this.context}),this.volume=this.input.volume,Ae(this.input,this.output,this.context.rawContext.destination),this.mute=t.mute,this._internalChannels=[this.input,this.context.rawContext.destination,this.output]}static getDefaults(){return Object.assign(B.getDefaults(),{mute:!1,volume:0})}get mute(){return this.input.mute}set mute(t){this.input.mute=t}chain(...t){return this.input.disconnect(),t.unshift(this.input),t.push(this.output),Ae(...t),this}get maxChannelCount(){return this.context.rawContext.destination.maxChannelCount}dispose(){return super.dispose(),this.volume.dispose(),this}}Os(r=>{r.destination=new Hi({context:r})});Ls(r=>{r.destination.dispose()});class Cf extends B{constructor(){super(...arguments),this.name="Listener",this.positionX=new K({context:this.context,param:this.context.rawContext.listener.positionX}),this.positionY=new K({context:this.context,param:this.context.rawContext.listener.positionY}),this.positionZ=new K({context:this.context,param:this.context.rawContext.listener.positionZ}),this.forwardX=new K({context:this.context,param:this.context.rawContext.listener.forwardX}),this.forwardY=new K({context:this.context,param:this.context.rawContext.listener.forwardY}),this.forwardZ=new K({context:this.context,param:this.context.rawContext.listener.forwardZ}),this.upX=new K({context:this.context,param:this.context.rawContext.listener.upX}),this.upY=new K({context:this.context,param:this.context.rawContext.listener.upY}),this.upZ=new K({context:this.context,param:this.context.rawContext.listener.upZ})}static getDefaults(){return Object.assign(B.getDefaults(),{positionX:0,positionY:0,positionZ:0,forwardX:0,forwardY:0,forwardZ:-1,upX:0,upY:1,upZ:0})}dispose(){return super.dispose(),this.positionX.dispose(),this.positionY.dispose(),this.positionZ.dispose(),this.forwardX.dispose(),this.forwardY.dispose(),this.forwardZ.dispose(),this.upX.dispose(),this.upY.dispose(),this.upZ.dispose(),this}}Os(r=>{r.listener=new Cf({context:r})});Ls(r=>{r.listener.dispose()});class Yi extends ke{constructor(){super(),this.name="ToneAudioBuffers",this._buffers=new Map,this._loadingCount=0;const t=D(Yi.getDefaults(),arguments,["urls","onload","baseUrl"],"urls");this.baseUrl=t.baseUrl,Object.keys(t.urls).forEach(e=>{this._loadingCount++;const n=t.urls[e];this.add(e,n,this._bufferLoaded.bind(this,t.onload),t.onerror)})}static getDefaults(){return{baseUrl:"",onerror:st,onload:st,urls:{}}}has(t){return this._buffers.has(t.toString())}get(t){return W(this.has(t),`ToneAudioBuffers has no buffer named: ${t}`),this._buffers.get(t.toString())}_bufferLoaded(t){this._loadingCount--,this._loadingCount===0&&t&&t()}get loaded(){return Array.from(this._buffers).every(([t,e])=>e.loaded)}add(t,e,n=st,s=st){return xe(e)?(this.baseUrl&&e.trim().substring(0,11).toLowerCase()==="data:audio/"&&(this.baseUrl=""),this._buffers.set(t.toString(),new at(this.baseUrl+e,n,s))):this._buffers.set(t.toString(),new at(e,n,s)),this}dispose(){return super.dispose(),this._buffers.forEach(t=>t.dispose()),this._buffers.clear(),this}}class Ts extends Vt{constructor(){super(...arguments),this.name="MidiClass",this.defaultUnits="midi"}_frequencyToUnits(t){return je(super._frequencyToUnits(t))}_ticksToUnits(t){return je(super._ticksToUnits(t))}_beatsToUnits(t){return je(super._beatsToUnits(t))}_secondsToUnits(t){return je(super._secondsToUnits(t))}toMidi(){return this.valueOf()}toFrequency(){return ka(this.toMidi())}transpose(t){return new Ts(this.context,this.toMidi()+t)}}class rn extends Pn{constructor(){super(...arguments),this.name="Ticks",this.defaultUnits="i"}_now(){return this.context.transport.ticks}_beatsToUnits(t){return this._getPPQ()*t}_secondsToUnits(t){return Math.floor(t/(60/this._getBpm())*this._getPPQ())}_ticksToUnits(t){return t}toTicks(){return this.valueOf()}toSeconds(){return this.valueOf()/this._getPPQ()*(60/this._getBpm())}}class Sf extends qt{constructor(){super(...arguments),this.name="Draw",this.expiration=.25,this.anticipation=.008,this._events=new Yt,this._boundDrawLoop=this._drawLoop.bind(this),this._animationFrame=-1}schedule(t,e){return this._events.add({callback:t,time:this.toSeconds(e)}),this._events.length===1&&(this._animationFrame=requestAnimationFrame(this._boundDrawLoop)),this}cancel(t){return this._events.cancel(this.toSeconds(t)),this}_drawLoop(){const t=this.context.currentTime;this._events.forEachBefore(t+this.anticipation,e=>{t-e.time<=this.expiration&&e.callback(),this._events.remove(e)}),this._events.length>0&&(this._animationFrame=requestAnimationFrame(this._boundDrawLoop))}dispose(){return super.dispose(),this._events.dispose(),cancelAnimationFrame(this._animationFrame),this}}Os(r=>{r.draw=new Sf({context:r})});Ls(r=>{r.draw.dispose()});class Ef extends ke{constructor(){super(...arguments),this.name="IntervalTimeline",this._root=null,this._length=0}add(t){W(tt(t.time),"Events must have a time property"),W(tt(t.duration),"Events must have a duration parameter"),t.time=t.time.valueOf();let e=new Mf(t.time,t.time+t.duration,t);for(this._root===null?this._root=e:this._root.insert(e),this._length++;e!==null;)e.updateHeight(),e.updateMax(),this._rebalance(e),e=e.parent;return this}remove(t){if(this._root!==null){const e=[];this._root.search(t.time,e);for(const n of e)if(n.event===t){this._removeNode(n),this._length--;break}}return this}get length(){return this._length}cancel(t){return this.forEachFrom(t,e=>this.remove(e)),this}_setRoot(t){this._root=t,this._root!==null&&(this._root.parent=null)}_replaceNodeInParent(t,e){t.parent!==null?(t.isLeftChild()?t.parent.left=e:t.parent.right=e,this._rebalance(t.parent)):this._setRoot(e)}_removeNode(t){if(t.left===null&&t.right===null)this._replaceNodeInParent(t,null);else if(t.right===null)this._replaceNodeInParent(t,t.left);else if(t.left===null)this._replaceNodeInParent(t,t.right);else{const e=t.getBalance();let n,s=null;if(e>0)if(t.left.right===null)n=t.left,n.right=t.right,s=n;else{for(n=t.left.right;n.right!==null;)n=n.right;n.parent&&(n.parent.right=n.left,s=n.parent,n.left=t.left,n.right=t.right)}else if(t.right.left===null)n=t.right,n.left=t.left,s=n;else{for(n=t.right.left;n.left!==null;)n=n.left;n.parent&&(n.parent.left=n.right,s=n.parent,n.left=t.left,n.right=t.right)}t.parent!==null?t.isLeftChild()?t.parent.left=n:t.parent.right=n:this._setRoot(n),s&&this._rebalance(s)}t.dispose()}_rotateLeft(t){const e=t.parent,n=t.isLeftChild(),s=t.right;s&&(t.right=s.left,s.left=t),e!==null?n?e.left=s:e.right=s:this._setRoot(s)}_rotateRight(t){const e=t.parent,n=t.isLeftChild(),s=t.left;s&&(t.left=s.right,s.right=t),e!==null?n?e.left=s:e.right=s:this._setRoot(s)}_rebalance(t){const e=t.getBalance();e>1&&t.left?t.left.getBalance()<0?this._rotateLeft(t.left):this._rotateRight(t):e<-1&&t.right&&(t.right.getBalance()>0?this._rotateRight(t.right):this._rotateLeft(t))}get(t){if(this._root!==null){const e=[];if(this._root.search(t,e),e.length>0){let n=e[0];for(let s=1;s<e.length;s++)e[s].low>n.low&&(n=e[s]);return n.event}}return null}forEach(t){if(this._root!==null){const e=[];this._root.traverse(n=>e.push(n)),e.forEach(n=>{n.event&&t(n.event)})}return this}forEachAtTime(t,e){if(this._root!==null){const n=[];this._root.search(t,n),n.forEach(s=>{s.event&&e(s.event)})}return this}forEachFrom(t,e){if(this._root!==null){const n=[];this._root.searchAfter(t,n),n.forEach(s=>{s.event&&e(s.event)})}return this}dispose(){return super.dispose(),this._root!==null&&this._root.traverse(t=>t.dispose()),this._root=null,this}}class Mf{constructor(t,e,n){this._left=null,this._right=null,this.parent=null,this.height=0,this.event=n,this.low=t,this.high=e,this.max=this.high}insert(t){t.low<=this.low?this.left===null?this.left=t:this.left.insert(t):this.right===null?this.right=t:this.right.insert(t)}search(t,e){t>this.max||(this.left!==null&&this.left.search(t,e),this.low<=t&&this.high>t&&e.push(this),!(this.low>t)&&this.right!==null&&this.right.search(t,e))}searchAfter(t,e){this.low>=t&&(e.push(this),this.left!==null&&this.left.searchAfter(t,e)),this.right!==null&&this.right.searchAfter(t,e)}traverse(t){t(this),this.left!==null&&this.left.traverse(t),this.right!==null&&this.right.traverse(t)}updateHeight(){this.left!==null&&this.right!==null?this.height=Math.max(this.left.height,this.right.height)+1:this.right!==null?this.height=this.right.height+1:this.left!==null?this.height=this.left.height+1:this.height=0}updateMax(){this.max=this.high,this.left!==null&&(this.max=Math.max(this.max,this.left.max)),this.right!==null&&(this.max=Math.max(this.max,this.right.max))}getBalance(){let t=0;return this.left!==null&&this.right!==null?t=this.left.height-this.right.height:this.left!==null?t=this.left.height+1:this.right!==null&&(t=-(this.right.height+1)),t}isLeftChild(){return this.parent!==null&&this.parent.left===this}get left(){return this._left}set left(t){this._left=t,t!==null&&(t.parent=this),this.updateHeight(),this.updateMax()}get right(){return this._right}set right(t){this._right=t,t!==null&&(t.parent=this),this.updateHeight(),this.updateMax()}dispose(){this.parent=null,this._left=null,this._right=null,this.event=null}}class If extends ke{constructor(t){super(),this.name="TimelineValue",this._timeline=new Yt({memory:10}),this._initialValue=t}set(t,e){return this._timeline.add({value:t,time:e}),this}get(t){const e=this._timeline.get(t);return e?e.value:this._initialValue}}class he extends B{constructor(){super(D(he.getDefaults(),arguments,["context"]))}connect(t,e=0,n=0){return Us(this,t,e,n),this}}class Ze extends he{constructor(){const t=D(Ze.getDefaults(),arguments,["mapping","length"]);super(t),this.name="WaveShaper",this._shaper=this.context.createWaveShaper(),this.input=this._shaper,this.output=this._shaper,jt(t.mapping)||t.mapping instanceof Float32Array?this.curve=Float32Array.from(t.mapping):Jp(t.mapping)&&this.setMap(t.mapping,t.length)}static getDefaults(){return Object.assign(J.getDefaults(),{length:1024})}setMap(t,e=1024){const n=new Float32Array(e);for(let s=0,i=e;s<i;s++){const o=s/(i-1)*2-1;n[s]=t(o,s)}return this.curve=n,this}get curve(){return this._shaper.curve}set curve(t){this._shaper.curve=t}get oversample(){return this._shaper.oversample}set oversample(t){const e=["none","2x","4x"].some(n=>n.includes(t));W(e,"oversampling must be either 'none', '2x', or '4x'"),this._shaper.oversample=t}dispose(){return super.dispose(),this._shaper.disconnect(),this}}class js extends he{constructor(){const t=D(js.getDefaults(),arguments,["value"]);super(t),this.name="Pow",this._exponentScaler=this.input=this.output=new Ze({context:this.context,mapping:this._expFunc(t.value),length:8192}),this._exponent=t.value}static getDefaults(){return Object.assign(he.getDefaults(),{value:1})}_expFunc(t){return e=>Math.pow(Math.abs(e),t)}get value(){return this._exponent}set value(t){this._exponent=t,this._exponentScaler.setMap(this._expFunc(this._exponent))}dispose(){return super.dispose(),this._exponentScaler.dispose(),this}}class Ne{constructor(t,e){this.id=Ne._eventId++,this._remainderTime=0;const n=Object.assign(Ne.getDefaults(),e);this.transport=t,this.callback=n.callback,this._once=n.once,this.time=Math.floor(n.time),this._remainderTime=n.time-this.time}static getDefaults(){return{callback:st,once:!1,time:0}}get floatTime(){return this.time+this._remainderTime}invoke(t){if(this.callback){const e=this.transport.bpm.getDurationOfTicks(1,t);this.callback(t+this._remainderTime*e),this._once&&this.transport.clear(this.id)}}dispose(){return this.callback=void 0,this}}Ne._eventId=0;class Qi extends Ne{constructor(t,e){super(t,e),this._currentId=-1,this._nextId=-1,this._nextTick=this.time,this._boundRestart=this._restart.bind(this);const n=Object.assign(Qi.getDefaults(),e);this.duration=n.duration,this._interval=n.interval,this._nextTick=n.time,this.transport.on("start",this._boundRestart),this.transport.on("loopStart",this._boundRestart),this.transport.on("ticks",this._boundRestart),this.context=this.transport.context,this._restart()}static getDefaults(){return Object.assign({},Ne.getDefaults(),{duration:1/0,interval:1,once:!1})}invoke(t){this._createEvents(t),super.invoke(t)}_createEvent(){return ks(this._nextTick,this.floatTime+this.duration)?this.transport.scheduleOnce(this.invoke.bind(this),new rn(this.context,this._nextTick).toSeconds()):-1}_createEvents(t){ks(this._nextTick+this._interval,this.floatTime+this.duration)&&(this._nextTick+=this._interval,this._currentId=this._nextId,this._nextId=this.transport.scheduleOnce(this.invoke.bind(this),new rn(this.context,this._nextTick).toSeconds()))}_restart(t){this.transport.clear(this._currentId),this.transport.clear(this._nextId),this._nextTick=this.floatTime;const e=this.transport.getTicksAtTime(t);dn(e,this.time)&&(this._nextTick=this.floatTime+Math.ceil((e-this.floatTime)/this._interval)*this._interval),this._currentId=this._createEvent(),this._nextTick+=this._interval,this._nextId=this._createEvent()}dispose(){return super.dispose(),this.transport.clear(this._currentId),this.transport.clear(this._nextId),this.transport.off("start",this._boundRestart),this.transport.off("loopStart",this._boundRestart),this.transport.off("ticks",this._boundRestart),this}}class Ws extends qt{constructor(){const t=D(Ws.getDefaults(),arguments);super(t),this.name="Transport",this._loop=new If(!1),this._loopStart=0,this._loopEnd=0,this._scheduledEvents={},this._timeline=new Yt,this._repeatedEvents=new Ef,this._syncedSignals=[],this._swingAmount=0,this._ppq=t.ppq,this._clock=new zs({callback:this._processTick.bind(this),context:this.context,frequency:0,units:"bpm"}),this._bindClockEvents(),this.bpm=this._clock.frequency,this._clock.frequency.multiplier=t.ppq,this.bpm.setValueAtTime(t.bpm,0),Q(this,"bpm"),this._timeSignature=t.timeSignature,this._swingTicks=t.ppq/2}static getDefaults(){return Object.assign(qt.getDefaults(),{bpm:120,loopEnd:"4m",loopStart:0,ppq:192,swing:0,swingSubdivision:"8n",timeSignature:4})}_processTick(t,e){if(this._loop.get(t)&&e>=this._loopEnd&&(this.emit("loopEnd",t),this._clock.setTicksAtTime(this._loopStart,t),e=this._loopStart,this.emit("loopStart",t,this._clock.getSecondsAtTime(t)),this.emit("loop",t)),this._swingAmount>0&&e%this._ppq!==0&&e%(this._swingTicks*2)!==0){const n=e%(this._swingTicks*2)/(this._swingTicks*2),s=Math.sin(n*Math.PI)*this._swingAmount;t+=new rn(this.context,this._swingTicks*2/3).toSeconds()*s}Oo(!0),this._timeline.forEachAtTime(e,n=>n.invoke(t)),Oo(!1)}schedule(t,e){const n=new Ne(this,{callback:t,time:new Pn(this.context,e).toTicks()});return this._addEvent(n,this._timeline)}scheduleRepeat(t,e,n,s=1/0){const i=new Qi(this,{callback:t,duration:new te(this.context,s).toTicks(),interval:new te(this.context,e).toTicks(),time:new Pn(this.context,n).toTicks()});return this._addEvent(i,this._repeatedEvents)}scheduleOnce(t,e){const n=new Ne(this,{callback:t,once:!0,time:new Pn(this.context,e).toTicks()});return this._addEvent(n,this._timeline)}clear(t){if(this._scheduledEvents.hasOwnProperty(t)){const e=this._scheduledEvents[t.toString()];e.timeline.remove(e.event),e.event.dispose(),delete this._scheduledEvents[t.toString()]}return this}_addEvent(t,e){return this._scheduledEvents[t.id.toString()]={event:t,timeline:e},e.add(t),t.id}cancel(t=0){const e=this.toTicks(t);return this._timeline.forEachFrom(e,n=>this.clear(n.id)),this._repeatedEvents.forEachFrom(e,n=>this.clear(n.id)),this}_bindClockEvents(){this._clock.on("start",(t,e)=>{e=new rn(this.context,e).toSeconds(),this.emit("start",t,e)}),this._clock.on("stop",t=>{this.emit("stop",t)}),this._clock.on("pause",t=>{this.emit("pause",t)})}get state(){return this._clock.getStateAtTime(this.now())}start(t,e){this.context.resume();let n;return tt(e)&&(n=this.toTicks(e)),this._clock.start(t,n),this}stop(t){return this._clock.stop(t),this}pause(t){return this._clock.pause(t),this}toggle(t){return t=this.toSeconds(t),this._clock.getStateAtTime(t)!=="started"?this.start(t):this.stop(t),this}get timeSignature(){return this._timeSignature}set timeSignature(t){jt(t)&&(t=t[0]/t[1]*4),this._timeSignature=t}get loopStart(){return new te(this.context,this._loopStart,"i").toSeconds()}set loopStart(t){this._loopStart=this.toTicks(t)}get loopEnd(){return new te(this.context,this._loopEnd,"i").toSeconds()}set loopEnd(t){this._loopEnd=this.toTicks(t)}get loop(){return this._loop.get(this.now())}set loop(t){this._loop.set(t,this.now())}setLoopPoints(t,e){return this.loopStart=t,this.loopEnd=e,this}get swing(){return this._swingAmount}set swing(t){this._swingAmount=t}get swingSubdivision(){return new rn(this.context,this._swingTicks).toNotation()}set swingSubdivision(t){this._swingTicks=this.toTicks(t)}get position(){const t=this.now(),e=this._clock.getTicksAtTime(t);return new rn(this.context,e).toBarsBeatsSixteenths()}set position(t){const e=this.toTicks(t);this.ticks=e}get seconds(){return this._clock.seconds}set seconds(t){const e=this.now(),n=this._clock.frequency.timeToTicks(t,e);this.ticks=n}get progress(){if(this.loop){const t=this.now();return(this._clock.getTicksAtTime(t)-this._loopStart)/(this._loopEnd-this._loopStart)}else return 0}get ticks(){return this._clock.ticks}set ticks(t){if(this._clock.ticks!==t){const e=this.now();if(this.state==="started"){const n=this._clock.getTicksAtTime(e),s=this._clock.frequency.getDurationOfTicks(Math.ceil(n)-n,e),i=e+s;this.emit("stop",i),this._clock.setTicksAtTime(t,i),this.emit("start",i,this._clock.getSecondsAtTime(i))}else this.emit("ticks",e),this._clock.setTicksAtTime(t,e)}}getTicksAtTime(t){return this._clock.getTicksAtTime(t)}getSecondsAtTime(t){return this._clock.getSecondsAtTime(t)}get PPQ(){return this._clock.frequency.multiplier}set PPQ(t){this._clock.frequency.multiplier=t}nextSubdivision(t){if(t=this.toTicks(t),this.state!=="started")return 0;{const e=this.now(),n=this.getTicksAtTime(e),s=t-n%t;return this._clock.nextTickTime(s,e)}}syncSignal(t,e){const n=this.now();let s=this.bpm,i=1/(60/s.getValueAtTime(n)/this.PPQ),o=[];if(t.units==="time"){const c=.015625/i,l=new Y(c),h=new js(-1),u=new Y(c);s.chain(l,h,u),s=u,i=1/i,o=[l,h,u]}e||(t.getValueAtTime(n)!==0?e=t.getValueAtTime(n)/i:e=0);const a=new Y(e);return s.connect(a),a.connect(t._param),o.push(a),this._syncedSignals.push({initial:t.value,nodes:o,signal:t}),t.value=0,this}unsyncSignal(t){for(let e=this._syncedSignals.length-1;e>=0;e--){const n=this._syncedSignals[e];n.signal===t&&(n.nodes.forEach(s=>s.dispose()),n.signal.value=n.initial,this._syncedSignals.splice(e,1))}return this}dispose(){return super.dispose(),this._clock.dispose(),Ui(this,"bpm"),this._timeline.dispose(),this._repeatedEvents.dispose(),this}}Yn.mixin(Ws);Os(r=>{r.transport=new Ws({context:r})});Ls(r=>{r.transport.dispose()});class xt extends B{constructor(t){super(t),this.input=void 0,this._state=new ji("stopped"),this._synced=!1,this._scheduled=[],this._syncedStart=st,this._syncedStop=st,this._state.memory=100,this._state.increasing=!0,this._volume=this.output=new xn({context:this.context,mute:t.mute,volume:t.volume}),this.volume=this._volume.volume,Q(this,"volume"),this.onstop=t.onstop}static getDefaults(){return Object.assign(B.getDefaults(),{mute:!1,onstop:st,volume:0})}get state(){return this._synced?this.context.transport.state==="started"?this._state.getValueAtTime(this.context.transport.seconds):"stopped":this._state.getValueAtTime(this.now())}get mute(){return this._volume.mute}set mute(t){this._volume.mute=t}_clampToCurrentTime(t){return this._synced?t:Math.max(t,this.context.currentTime)}start(t,e,n){let s=Xt(t)&&this._synced?this.context.transport.seconds:this.toSeconds(t);if(s=this._clampToCurrentTime(s),!this._synced&&this._state.getValueAtTime(s)==="started")W(dn(s,this._state.get(s).time),"Start time must be strictly greater than previous start time"),this._state.cancel(s),this._state.setStateAtTime("started",s),this.log("restart",s),this.restart(s,e,n);else if(this.log("start",s),this._state.setStateAtTime("started",s),this._synced){const i=this._state.get(s);i&&(i.offset=this.toSeconds(an(e,0)),i.duration=n?this.toSeconds(n):void 0);const o=this.context.transport.schedule(a=>{this._start(a,e,n)},s);this._scheduled.push(o),this.context.transport.state==="started"&&this.context.transport.getSecondsAtTime(this.immediate())>s&&this._syncedStart(this.now(),this.context.transport.seconds)}else pa(this.context),this._start(s,e,n);return this}stop(t){let e=Xt(t)&&this._synced?this.context.transport.seconds:this.toSeconds(t);if(e=this._clampToCurrentTime(e),this._state.getValueAtTime(e)==="started"||tt(this._state.getNextState("started",e))){if(this.log("stop",e),!this._synced)this._stop(e);else{const n=this.context.transport.schedule(this._stop.bind(this),e);this._scheduled.push(n)}this._state.cancel(e),this._state.setStateAtTime("stopped",e)}return this}restart(t,e,n){return t=this.toSeconds(t),this._state.getValueAtTime(t)==="started"&&(this._state.cancel(t),this._restart(t,e,n)),this}sync(){return this._synced||(this._synced=!0,this._syncedStart=(t,e)=>{if(dn(e,0)){const n=this._state.get(e);if(n&&n.state==="started"&&n.time!==e){const s=e-this.toSeconds(n.time);let i;n.duration&&(i=this.toSeconds(n.duration)-s),this._start(t,this.toSeconds(n.offset)+s,i)}}},this._syncedStop=t=>{const e=this.context.transport.getSecondsAtTime(Math.max(t-this.sampleTime,0));this._state.getValueAtTime(e)==="started"&&this._stop(t)},this.context.transport.on("start",this._syncedStart),this.context.transport.on("loopStart",this._syncedStart),this.context.transport.on("stop",this._syncedStop),this.context.transport.on("pause",this._syncedStop),this.context.transport.on("loopEnd",this._syncedStop)),this}unsync(){return this._synced&&(this.context.transport.off("stop",this._syncedStop),this.context.transport.off("pause",this._syncedStop),this.context.transport.off("loopEnd",this._syncedStop),this.context.transport.off("start",this._syncedStart),this.context.transport.off("loopStart",this._syncedStart)),this._synced=!1,this._scheduled.forEach(t=>this.context.transport.clear(t)),this._scheduled=[],this._state.cancel(0),this._stop(0),this}dispose(){return super.dispose(),this.onstop=st,this.unsync(),this._volume.dispose(),this._state.dispose(),this}}class Zn extends pn{constructor(){const t=D(Zn.getDefaults(),arguments,["url","onload"]);super(t),this.name="ToneBufferSource",this._source=this.context.createBufferSource(),this._internalChannels=[this._source],this._sourceStarted=!1,this._sourceStopped=!1,ne(this._source,this._gainNode),this._source.onended=()=>this._stopSource(),this.playbackRate=new K({context:this.context,param:this._source.playbackRate,units:"positive",value:t.playbackRate}),this.loop=t.loop,this.loopStart=t.loopStart,this.loopEnd=t.loopEnd,this._buffer=new at(t.url,t.onload,t.onerror),this._internalChannels.push(this._source)}static getDefaults(){return Object.assign(pn.getDefaults(),{url:new at,loop:!1,loopEnd:0,loopStart:0,onload:st,onerror:st,playbackRate:1})}get fadeIn(){return this._fadeIn}set fadeIn(t){this._fadeIn=t}get fadeOut(){return this._fadeOut}set fadeOut(t){this._fadeOut=t}get curve(){return this._curve}set curve(t){this._curve=t}start(t,e,n,s=1){W(this.buffer.loaded,"buffer is either not set or not loaded");const i=this.toSeconds(t);this._startGain(i,s),this.loop?e=an(e,this.loopStart):e=an(e,0);let o=Math.max(this.toSeconds(e),0);if(this.loop){const a=this.toSeconds(this.loopEnd)||this.buffer.duration,c=this.toSeconds(this.loopStart),l=a-c;vi(o,a)&&(o=(o-c)%l+c),Kt(o,this.buffer.duration)&&(o=0)}if(this._source.buffer=this.buffer.get(),this._source.loopEnd=this.toSeconds(this.loopEnd)||this.buffer.duration,ks(o,this.buffer.duration)&&(this._sourceStarted=!0,this._source.start(i,o)),tt(n)){let a=this.toSeconds(n);a=Math.max(a,0),this.stop(i+a)}return this}_stopSource(t){!this._sourceStopped&&this._sourceStarted&&(this._sourceStopped=!0,this._source.stop(this.toSeconds(t)),this._onended())}get loopStart(){return this._source.loopStart}set loopStart(t){this._source.loopStart=this.toSeconds(t)}get loopEnd(){return this._source.loopEnd}set loopEnd(t){this._source.loopEnd=this.toSeconds(t)}get buffer(){return this._buffer}set buffer(t){this._buffer.set(t)}get loop(){return this._source.loop}set loop(t){this._source.loop=t,this._sourceStarted&&this.cancelStop()}dispose(){return super.dispose(),this._source.onended=null,this._source.disconnect(),this._buffer.dispose(),this.playbackRate.dispose(),this}}class Xe extends xt{constructor(){const t=D(Xe.getDefaults(),arguments,["type"]);super(t),this.name="Noise",this._source=null,this._playbackRate=t.playbackRate,this.type=t.type,this._fadeIn=t.fadeIn,this._fadeOut=t.fadeOut}static getDefaults(){return Object.assign(xt.getDefaults(),{fadeIn:0,fadeOut:0,playbackRate:1,type:"white"})}get type(){return this._type}set type(t){if(W(t in Lo,"Noise: invalid type: "+t),this._type!==t&&(this._type=t,this.state==="started")){const e=this.now();this._stop(e),this._start(e)}}get playbackRate(){return this._playbackRate}set playbackRate(t){this._playbackRate=t,this._source&&(this._source.playbackRate.value=t)}_start(t){const e=Lo[this._type];this._source=new Zn({url:e,context:this.context,fadeIn:this._fadeIn,fadeOut:this._fadeOut,loop:!0,onended:()=>this.onstop(this),playbackRate:this._playbackRate}).connect(this.output),this._source.start(this.toSeconds(t),Math.random()*(e.duration-.001))}_stop(t){this._source&&(this._source.stop(this.toSeconds(t)),this._source=null)}get fadeIn(){return this._fadeIn}set fadeIn(t){this._fadeIn=t,this._source&&(this._source.fadeIn=this._fadeIn)}get fadeOut(){return this._fadeOut}set fadeOut(t){this._fadeOut=t,this._source&&(this._source.fadeOut=this._fadeOut)}_restart(t){this._stop(t),this._start(t)}dispose(){return super.dispose(),this._source&&this._source.disconnect(),this}}const en=44100*5,ti=2,ge={brown:null,pink:null,white:null},Lo={get brown(){if(!ge.brown){const r=[];for(let t=0;t<ti;t++){const e=new Float32Array(en);r[t]=e;let n=0;for(let s=0;s<en;s++){const i=Math.random()*2-1;e[s]=(n+.02*i)/1.02,n=e[s],e[s]*=3.5}}ge.brown=new at().fromArray(r)}return ge.brown},get pink(){if(!ge.pink){const r=[];for(let t=0;t<ti;t++){const e=new Float32Array(en);r[t]=e;let n,s,i,o,a,c,l;n=s=i=o=a=c=l=0;for(let h=0;h<en;h++){const u=Math.random()*2-1;n=.99886*n+u*.0555179,s=.99332*s+u*.0750759,i=.969*i+u*.153852,o=.8665*o+u*.3104856,a=.55*a+u*.5329522,c=-.7616*c-u*.016898,e[h]=n+s+i+o+a+c+l+u*.5362,e[h]*=.11,l=u*.115926}}ge.pink=new at().fromArray(r)}return ge.pink},get white(){if(!ge.white){const r=[];for(let t=0;t<ti;t++){const e=new Float32Array(en);r[t]=e;for(let n=0;n<en;n++)e[n]=Math.random()*2-1}ge.white=new at().fromArray(r)}return ge.white}};function Ke(r,t){return mt(this,void 0,void 0,function*(){const e=t/r.context.sampleRate,n=new Vs(1,e,r.context.sampleRate);return new r.constructor(Object.assign(r.get(),{frequency:2/e,detune:0,context:n})).toDestination().start(0),(yield n.render()).getChannelData(0)})}class Zi extends pn{constructor(){const t=D(Zi.getDefaults(),arguments,["frequency","type"]);super(t),this.name="ToneOscillatorNode",this._oscillator=this.context.createOscillator(),this._internalChannels=[this._oscillator],ne(this._oscillator,this._gainNode),this.type=t.type,this.frequency=new K({context:this.context,param:this._oscillator.frequency,units:"frequency",value:t.frequency}),this.detune=new K({context:this.context,param:this._oscillator.detune,units:"cents",value:t.detune}),Q(this,["frequency","detune"])}static getDefaults(){return Object.assign(pn.getDefaults(),{detune:0,frequency:440,type:"sine"})}start(t){const e=this.toSeconds(t);return this.log("start",e),this._startGain(e),this._oscillator.start(e),this}_stopSource(t){this._oscillator.stop(t)}setPeriodicWave(t){return this._oscillator.setPeriodicWave(t),this}get type(){return this._oscillator.type}set type(t){this._oscillator.type=t}dispose(){return super.dispose(),this.state==="started"&&this.stop(),this._oscillator.disconnect(),this.frequency.dispose(),this.detune.dispose(),this}}class ft extends xt{constructor(){const t=D(ft.getDefaults(),arguments,["frequency","type"]);super(t),this.name="Oscillator",this._oscillator=null,this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),Q(this,"frequency"),this.detune=new J({context:this.context,units:"cents",value:t.detune}),Q(this,"detune"),this._partials=t.partials,this._partialCount=t.partialCount,this._type=t.type,t.partialCount&&t.type!=="custom"&&(this._type=this.baseType+t.partialCount.toString()),this.phase=t.phase}static getDefaults(){return Object.assign(xt.getDefaults(),{detune:0,frequency:440,partialCount:0,partials:[],phase:0,type:"sine"})}_start(t){const e=this.toSeconds(t),n=new Zi({context:this.context,onended:()=>this.onstop(this)});this._oscillator=n,this._wave?this._oscillator.setPeriodicWave(this._wave):this._oscillator.type=this._type,this._oscillator.connect(this.output),this.frequency.connect(this._oscillator.frequency),this.detune.connect(this._oscillator.detune),this._oscillator.start(e)}_stop(t){const e=this.toSeconds(t);this._oscillator&&this._oscillator.stop(e)}_restart(t){const e=this.toSeconds(t);return this.log("restart",e),this._oscillator&&this._oscillator.cancelStop(),this._state.cancel(e),this}syncFrequency(){return this.context.transport.syncSignal(this.frequency),this}unsyncFrequency(){return this.context.transport.unsyncSignal(this.frequency),this}_getCachedPeriodicWave(){if(this._type==="custom")return ft._periodicWaveCache.find(e=>e.phase===this._phase&&uf(e.partials,this._partials));{const t=ft._periodicWaveCache.find(e=>e.type===this._type&&e.phase===this._phase);return this._partialCount=t?t.partialCount:this._partialCount,t}}get type(){return this._type}set type(t){this._type=t;const e=["sine","square","sawtooth","triangle"].indexOf(t)!==-1;if(this._phase===0&&e)this._wave=void 0,this._partialCount=0,this._oscillator!==null&&(this._oscillator.type=t);else{const n=this._getCachedPeriodicWave();if(tt(n)){const{partials:s,wave:i}=n;this._wave=i,this._partials=s,this._oscillator!==null&&this._oscillator.setPeriodicWave(this._wave)}else{const[s,i]=this._getRealImaginary(t,this._phase),o=this.context.createPeriodicWave(s,i);this._wave=o,this._oscillator!==null&&this._oscillator.setPeriodicWave(this._wave),ft._periodicWaveCache.push({imag:i,partialCount:this._partialCount,partials:this._partials,phase:this._phase,real:s,type:this._type,wave:this._wave}),ft._periodicWaveCache.length>100&&ft._periodicWaveCache.shift()}}}get baseType(){return this._type.replace(this.partialCount.toString(),"")}set baseType(t){this.partialCount&&this._type!=="custom"&&t!=="custom"?this.type=t+this.partialCount:this.type=t}get partialCount(){return this._partialCount}set partialCount(t){Lt(t,0);let e=this._type;const n=/^(sine|triangle|square|sawtooth)(\d+)$/.exec(this._type);if(n&&(e=n[1]),this._type!=="custom")t===0?this.type=e:this.type=e+t.toString();else{const s=new Float32Array(t);this._partials.forEach((i,o)=>s[o]=i),this._partials=Array.from(s),this.type=this._type}}_getRealImaginary(t,e){let s=2048;const i=new Float32Array(s),o=new Float32Array(s);let a=1;if(t==="custom"){if(a=this._partials.length+1,this._partialCount=this._partials.length,s=a,this._partials.length===0)return[i,o]}else{const c=/^(sine|triangle|square|sawtooth)(\d+)$/.exec(t);c?(a=parseInt(c[2],10)+1,this._partialCount=parseInt(c[2],10),t=c[1],a=Math.max(a,2),s=a):this._partialCount=0,this._partials=[]}for(let c=1;c<s;++c){const l=2/(c*Math.PI);let h;switch(t){case"sine":h=c<=a?1:0,this._partials[c-1]=h;break;case"square":h=c&1?2*l:0,this._partials[c-1]=h;break;case"sawtooth":h=l*(c&1?1:-1),this._partials[c-1]=h;break;case"triangle":c&1?h=2*(l*l)*(c-1>>1&1?-1:1):h=0,this._partials[c-1]=h;break;case"custom":h=this._partials[c-1];break;default:throw new TypeError("Oscillator: invalid type: "+t)}h!==0?(i[c]=-h*Math.sin(e*c),o[c]=h*Math.cos(e*c)):(i[c]=0,o[c]=0)}return[i,o]}_inverseFFT(t,e,n){let s=0;const i=t.length;for(let o=0;o<i;o++)s+=t[o]*Math.cos(o*n)+e[o]*Math.sin(o*n);return s}getInitialValue(){const[t,e]=this._getRealImaginary(this._type,0);let n=0;const s=Math.PI*2,i=32;for(let o=0;o<i;o++)n=Math.max(this._inverseFFT(t,e,o/i*s),n);return pf(-this._inverseFFT(t,e,this._phase)/n,-1,1)}get partials(){return this._partials.slice(0,this.partialCount)}set partials(t){this._partials=t,this._partialCount=this._partials.length,t.length&&(this.type="custom")}get phase(){return this._phase*(180/Math.PI)}set phase(t){this._phase=t*Math.PI/180,this.type=this._type}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ke(this,t)})}dispose(){return super.dispose(),this._oscillator!==null&&this._oscillator.dispose(),this._wave=void 0,this.frequency.dispose(),this.detune.dispose(),this}}ft._periodicWaveCache=[];class Ki extends he{constructor(){super(...arguments),this.name="AudioToGain",this._norm=new Ze({context:this.context,mapping:t=>(t+1)/2}),this.input=this._norm,this.output=this._norm}dispose(){return super.dispose(),this._norm.dispose(),this}}class se extends J{constructor(){const t=D(se.getDefaults(),arguments,["value"]);super(t),this.name="Multiply",this.override=!1,this._mult=this.input=this.output=new Y({context:this.context,minValue:t.minValue,maxValue:t.maxValue}),this.factor=this._param=this._mult.gain,this.factor.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(J.getDefaults(),{value:0})}dispose(){return super.dispose(),this._mult.dispose(),this}}class $s extends xt{constructor(){const t=D($s.getDefaults(),arguments,["frequency","type","modulationType"]);super(t),this.name="AMOscillator",this._modulationScale=new Ki({context:this.context}),this._modulationNode=new Y({context:this.context}),this._carrier=new ft({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase,type:t.type}),this.frequency=this._carrier.frequency,this.detune=this._carrier.detune,this._modulator=new ft({context:this.context,phase:t.phase,type:t.modulationType}),this.harmonicity=new se({context:this.context,units:"positive",value:t.harmonicity}),this.frequency.chain(this.harmonicity,this._modulator.frequency),this._modulator.chain(this._modulationScale,this._modulationNode.gain),this._carrier.chain(this._modulationNode,this.output),Q(this,["frequency","detune","harmonicity"])}static getDefaults(){return Object.assign(ft.getDefaults(),{harmonicity:1,modulationType:"square"})}_start(t){this._modulator.start(t),this._carrier.start(t)}_stop(t){this._modulator.stop(t),this._carrier.stop(t)}_restart(t){this._modulator.restart(t),this._carrier.restart(t)}get type(){return this._carrier.type}set type(t){this._carrier.type=t}get baseType(){return this._carrier.baseType}set baseType(t){this._carrier.baseType=t}get partialCount(){return this._carrier.partialCount}set partialCount(t){this._carrier.partialCount=t}get modulationType(){return this._modulator.type}set modulationType(t){this._modulator.type=t}get phase(){return this._carrier.phase}set phase(t){this._carrier.phase=t,this._modulator.phase=t}get partials(){return this._carrier.partials}set partials(t){this._carrier.partials=t}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ke(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.detune.dispose(),this.harmonicity.dispose(),this._carrier.dispose(),this._modulator.dispose(),this._modulationNode.dispose(),this._modulationScale.dispose(),this}}class Kn extends xt{constructor(){const t=D(Kn.getDefaults(),arguments,["frequency","type","modulationType"]);super(t),this.name="FMOscillator",this._modulationNode=new Y({context:this.context,gain:0}),this._carrier=new ft({context:this.context,detune:t.detune,frequency:0,onstop:()=>this.onstop(this),phase:t.phase,type:t.type}),this.detune=this._carrier.detune,this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this._modulator=new ft({context:this.context,phase:t.phase,type:t.modulationType}),this.harmonicity=new se({context:this.context,units:"positive",value:t.harmonicity}),this.modulationIndex=new se({context:this.context,units:"positive",value:t.modulationIndex}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.frequency.chain(this.modulationIndex,this._modulationNode),this._modulator.connect(this._modulationNode.gain),this._modulationNode.connect(this._carrier.frequency),this._carrier.connect(this.output),this.detune.connect(this._modulator.detune),Q(this,["modulationIndex","frequency","detune","harmonicity"])}static getDefaults(){return Object.assign(ft.getDefaults(),{harmonicity:1,modulationIndex:2,modulationType:"square"})}_start(t){this._modulator.start(t),this._carrier.start(t)}_stop(t){this._modulator.stop(t),this._carrier.stop(t)}_restart(t){return this._modulator.restart(t),this._carrier.restart(t),this}get type(){return this._carrier.type}set type(t){this._carrier.type=t}get baseType(){return this._carrier.baseType}set baseType(t){this._carrier.baseType=t}get partialCount(){return this._carrier.partialCount}set partialCount(t){this._carrier.partialCount=t}get modulationType(){return this._modulator.type}set modulationType(t){this._modulator.type=t}get phase(){return this._carrier.phase}set phase(t){this._carrier.phase=t,this._modulator.phase=t}get partials(){return this._carrier.partials}set partials(t){this._carrier.partials=t}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ke(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.harmonicity.dispose(),this._carrier.dispose(),this._modulator.dispose(),this._modulationNode.dispose(),this.modulationIndex.dispose(),this}}class Jn extends xt{constructor(){const t=D(Jn.getDefaults(),arguments,["frequency","width"]);super(t),this.name="PulseOscillator",this._widthGate=new Y({context:this.context,gain:0}),this._thresh=new Ze({context:this.context,mapping:e=>e<=0?-1:1}),this.width=new J({context:this.context,units:"audioRange",value:t.width}),this._triangle=new ft({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase,type:"triangle"}),this.frequency=this._triangle.frequency,this.detune=this._triangle.detune,this._triangle.chain(this._thresh,this.output),this.width.chain(this._widthGate,this._thresh),Q(this,["width","frequency","detune"])}static getDefaults(){return Object.assign(xt.getDefaults(),{detune:0,frequency:440,phase:0,type:"pulse",width:.2})}_start(t){t=this.toSeconds(t),this._triangle.start(t),this._widthGate.gain.setValueAtTime(1,t)}_stop(t){t=this.toSeconds(t),this._triangle.stop(t),this._widthGate.gain.cancelScheduledValues(t),this._widthGate.gain.setValueAtTime(0,t)}_restart(t){this._triangle.restart(t),this._widthGate.gain.cancelScheduledValues(t),this._widthGate.gain.setValueAtTime(1,t)}get phase(){return this._triangle.phase}set phase(t){this._triangle.phase=t}get type(){return"pulse"}get baseType(){return"pulse"}get partials(){return[]}get partialCount(){return 0}set carrierType(t){this._triangle.type=t}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ke(this,t)})}dispose(){return super.dispose(),this._triangle.dispose(),this.width.dispose(),this._widthGate.dispose(),this._thresh.dispose(),this}}class Gs extends xt{constructor(){const t=D(Gs.getDefaults(),arguments,["frequency","type","spread"]);super(t),this.name="FatOscillator",this._oscillators=[],this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this._spread=t.spread,this._type=t.type,this._phase=t.phase,this._partials=t.partials,this._partialCount=t.partialCount,this.count=t.count,Q(this,["frequency","detune"])}static getDefaults(){return Object.assign(ft.getDefaults(),{count:3,spread:20,type:"sawtooth"})}_start(t){t=this.toSeconds(t),this._forEach(e=>e.start(t))}_stop(t){t=this.toSeconds(t),this._forEach(e=>e.stop(t))}_restart(t){this._forEach(e=>e.restart(t))}_forEach(t){for(let e=0;e<this._oscillators.length;e++)t(this._oscillators[e],e)}get type(){return this._type}set type(t){this._type=t,this._forEach(e=>e.type=t)}get spread(){return this._spread}set spread(t){if(this._spread=t,this._oscillators.length>1){const e=-t/2,n=t/(this._oscillators.length-1);this._forEach((s,i)=>s.detune.value=e+n*i)}}get count(){return this._oscillators.length}set count(t){if(Lt(t,1),this._oscillators.length!==t){this._forEach(e=>e.dispose()),this._oscillators=[];for(let e=0;e<t;e++){const n=new ft({context:this.context,volume:-6-t*1.1,type:this._type,phase:this._phase+e/t*360,partialCount:this._partialCount,onstop:e===0?()=>this.onstop(this):st});this.type==="custom"&&(n.partials=this._partials),this.frequency.connect(n.frequency),this.detune.connect(n.detune),n.detune.overridden=!1,n.connect(this.output),this._oscillators[e]=n}this.spread=this._spread,this.state==="started"&&this._forEach(e=>e.start())}}get phase(){return this._phase}set phase(t){this._phase=t,this._forEach((e,n)=>e.phase=this._phase+n/this.count*360)}get baseType(){return this._oscillators[0].baseType}set baseType(t){this._forEach(e=>e.baseType=t),this._type=this._oscillators[0].type}get partials(){return this._oscillators[0].partials}set partials(t){this._partials=t,this._partialCount=this._partials.length,t.length&&(this._type="custom",this._forEach(e=>e.partials=t))}get partialCount(){return this._oscillators[0].partialCount}set partialCount(t){this._partialCount=t,this._forEach(e=>e.partialCount=t),this._type=this._oscillators[0].type}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ke(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.detune.dispose(),this._forEach(t=>t.dispose()),this}}class Xs extends xt{constructor(){const t=D(Xs.getDefaults(),arguments,["frequency","modulationFrequency"]);super(t),this.name="PWMOscillator",this.sourceType="pwm",this._scale=new se({context:this.context,value:2}),this._pulse=new Jn({context:this.context,frequency:t.modulationFrequency}),this._pulse.carrierType="sine",this.modulationFrequency=this._pulse.frequency,this._modulator=new ft({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase}),this.frequency=this._modulator.frequency,this.detune=this._modulator.detune,this._modulator.chain(this._scale,this._pulse.width),this._pulse.connect(this.output),Q(this,["modulationFrequency","frequency","detune"])}static getDefaults(){return Object.assign(xt.getDefaults(),{detune:0,frequency:440,modulationFrequency:.4,phase:0,type:"pwm"})}_start(t){t=this.toSeconds(t),this._modulator.start(t),this._pulse.start(t)}_stop(t){t=this.toSeconds(t),this._modulator.stop(t),this._pulse.stop(t)}_restart(t){this._modulator.restart(t),this._pulse.restart(t)}get type(){return"pwm"}get baseType(){return"pwm"}get partials(){return[]}get partialCount(){return 0}get phase(){return this._modulator.phase}set phase(t){this._modulator.phase=t}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ke(this,t)})}dispose(){return super.dispose(),this._pulse.dispose(),this._scale.dispose(),this._modulator.dispose(),this}}const Vo={am:$s,fat:Gs,fm:Kn,oscillator:ft,pulse:Jn,pwm:Xs};class Pe extends xt{constructor(){const t=D(Pe.getDefaults(),arguments,["frequency","type"]);super(t),this.name="OmniOscillator",this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),Q(this,["frequency","detune"]),this.set(t)}static getDefaults(){return Object.assign(ft.getDefaults(),Kn.getDefaults(),$s.getDefaults(),Gs.getDefaults(),Jn.getDefaults(),Xs.getDefaults())}_start(t){this._oscillator.start(t)}_stop(t){this._oscillator.stop(t)}_restart(t){return this._oscillator.restart(t),this}get type(){let t="";return["am","fm","fat"].some(e=>this._sourceType===e)&&(t=this._sourceType),t+this._oscillator.type}set type(t){t.substr(0,2)==="fm"?(this._createNewOscillator("fm"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(2)):t.substr(0,2)==="am"?(this._createNewOscillator("am"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(2)):t.substr(0,3)==="fat"?(this._createNewOscillator("fat"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(3)):t==="pwm"?(this._createNewOscillator("pwm"),this._oscillator=this._oscillator):t==="pulse"?this._createNewOscillator("pulse"):(this._createNewOscillator("oscillator"),this._oscillator=this._oscillator,this._oscillator.type=t)}get partials(){return this._oscillator.partials}set partials(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&(this._oscillator.partials=t)}get partialCount(){return this._oscillator.partialCount}set partialCount(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&(this._oscillator.partialCount=t)}set(t){return Reflect.has(t,"type")&&t.type&&(this.type=t.type),super.set(t),this}_createNewOscillator(t){if(t!==this._sourceType){this._sourceType=t;const e=Vo[t],n=this.now();if(this._oscillator){const s=this._oscillator;s.stop(n),this.context.setTimeout(()=>s.dispose(),this.blockTime)}this._oscillator=new e({context:this.context}),this.frequency.connect(this._oscillator.frequency),this.detune.connect(this._oscillator.detune),this._oscillator.connect(this.output),this._oscillator.onstop=()=>this.onstop(this),this.state==="started"&&this._oscillator.start(n)}}get phase(){return this._oscillator.phase}set phase(t){this._oscillator.phase=t}get sourceType(){return this._sourceType}set sourceType(t){let e="sine";this._oscillator.type!=="pwm"&&this._oscillator.type!=="pulse"&&(e=this._oscillator.type),t==="fm"?this.type="fm"+e:t==="am"?this.type="am"+e:t==="fat"?this.type="fat"+e:t==="oscillator"?this.type=e:t==="pulse"?this.type="pulse":t==="pwm"&&(this.type="pwm")}_getOscType(t,e){return t instanceof Vo[e]}get baseType(){return this._oscillator.baseType}set baseType(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&t!=="pulse"&&t!=="pwm"&&(this._oscillator.baseType=t)}get width(){if(this._getOscType(this._oscillator,"pulse"))return this._oscillator.width}get count(){if(this._getOscType(this._oscillator,"fat"))return this._oscillator.count}set count(t){this._getOscType(this._oscillator,"fat")&&_e(t)&&(this._oscillator.count=t)}get spread(){if(this._getOscType(this._oscillator,"fat"))return this._oscillator.spread}set spread(t){this._getOscType(this._oscillator,"fat")&&_e(t)&&(this._oscillator.spread=t)}get modulationType(){if(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))return this._oscillator.modulationType}set modulationType(t){(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))&&xe(t)&&(this._oscillator.modulationType=t)}get modulationIndex(){if(this._getOscType(this._oscillator,"fm"))return this._oscillator.modulationIndex}get harmonicity(){if(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))return this._oscillator.harmonicity}get modulationFrequency(){if(this._getOscType(this._oscillator,"pwm"))return this._oscillator.modulationFrequency}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ke(this,t)})}dispose(){return super.dispose(),this.detune.dispose(),this.frequency.dispose(),this._oscillator.dispose(),this}}class Ji extends J{constructor(){super(D(Ji.getDefaults(),arguments,["value"])),this.override=!1,this.name="Add",this._sum=new Y({context:this.context}),this.input=this._sum,this.output=this._sum,this.addend=this._param,Ae(this._constantSource,this._sum)}static getDefaults(){return Object.assign(J.getDefaults(),{value:0})}dispose(){return super.dispose(),this._sum.dispose(),this}}class ts extends he{constructor(){const t=D(ts.getDefaults(),arguments,["min","max"]);super(t),this.name="Scale",this._mult=this.input=new se({context:this.context,value:t.max-t.min}),this._add=this.output=new Ji({context:this.context,value:t.min}),this._min=t.min,this._max=t.max,this.input.connect(this.output)}static getDefaults(){return Object.assign(he.getDefaults(),{max:1,min:0})}get min(){return this._min}set min(t){this._min=t,this._setRange()}get max(){return this._max}set max(t){this._max=t,this._setRange()}_setRange(){this._add.value=this._min,this._mult.value=this._max-this._min}dispose(){return super.dispose(),this._add.dispose(),this._mult.dispose(),this}}class to extends he{constructor(){super(D(to.getDefaults(),arguments)),this.name="Zero",this._gain=new Y({context:this.context}),this.output=this._gain,this.input=void 0,ne(this.context.getConstant(0),this._gain)}dispose(){return super.dispose(),Ta(this.context.getConstant(0),this._gain),this}}class ie extends B{constructor(){const t=D(ie.getDefaults(),arguments,["frequency","min","max"]);super(t),this.name="LFO",this._stoppedValue=0,this._units="number",this.convert=!0,this._fromType=K.prototype._fromType,this._toType=K.prototype._toType,this._is=K.prototype._is,this._clampValue=K.prototype._clampValue,this._oscillator=new ft(t),this.frequency=this._oscillator.frequency,this._amplitudeGain=new Y({context:this.context,gain:t.amplitude,units:"normalRange"}),this.amplitude=this._amplitudeGain.gain,this._stoppedSignal=new J({context:this.context,units:"audioRange",value:0}),this._zeros=new to({context:this.context}),this._a2g=new Ki({context:this.context}),this._scaler=this.output=new ts({context:this.context,max:t.max,min:t.min}),this.units=t.units,this.min=t.min,this.max=t.max,this._oscillator.chain(this._amplitudeGain,this._a2g,this._scaler),this._zeros.connect(this._a2g),this._stoppedSignal.connect(this._a2g),Q(this,["amplitude","frequency"]),this.phase=t.phase}static getDefaults(){return Object.assign(ft.getDefaults(),{amplitude:1,frequency:"4n",max:1,min:0,type:"sine",units:"number"})}start(t){return t=this.toSeconds(t),this._stoppedSignal.setValueAtTime(0,t),this._oscillator.start(t),this}stop(t){return t=this.toSeconds(t),this._stoppedSignal.setValueAtTime(this._stoppedValue,t),this._oscillator.stop(t),this}sync(){return this._oscillator.sync(),this._oscillator.syncFrequency(),this}unsync(){return this._oscillator.unsync(),this._oscillator.unsyncFrequency(),this}_setStoppedValue(){this._stoppedValue=this._oscillator.getInitialValue(),this._stoppedSignal.value=this._stoppedValue}get min(){return this._toType(this._scaler.min)}set min(t){t=this._fromType(t),this._scaler.min=t}get max(){return this._toType(this._scaler.max)}set max(t){t=this._fromType(t),this._scaler.max=t}get type(){return this._oscillator.type}set type(t){this._oscillator.type=t,this._setStoppedValue()}get partials(){return this._oscillator.partials}set partials(t){this._oscillator.partials=t,this._setStoppedValue()}get phase(){return this._oscillator.phase}set phase(t){this._oscillator.phase=t,this._setStoppedValue()}get units(){return this._units}set units(t){const e=this.min,n=this.max;this._units=t,this.min=e,this.max=n}get state(){return this._oscillator.state}connect(t,e,n){return(t instanceof K||t instanceof J)&&(this.convert=t.convert,this.units=t.units),Us(this,t,e,n),this}dispose(){return super.dispose(),this._oscillator.dispose(),this._stoppedSignal.dispose(),this._zeros.dispose(),this._scaler.dispose(),this._a2g.dispose(),this._amplitudeGain.dispose(),this.amplitude.dispose(),this}}function Ca(r,t=1/0){const e=new WeakMap;return function(n,s){Reflect.defineProperty(n,s,{configurable:!0,enumerable:!0,get:function(){return e.get(this)},set:function(i){Lt(i,r,t),e.set(this,i)}})}}function Te(r,t=1/0){const e=new WeakMap;return function(n,s){Reflect.defineProperty(n,s,{configurable:!0,enumerable:!0,get:function(){return e.get(this)},set:function(i){Lt(this.toSeconds(i),r,t),e.set(this,i)}})}}class Hs extends xt{constructor(){const t=D(Hs.getDefaults(),arguments,["url","onload"]);super(t),this.name="Player",this._activeSources=new Set,this._buffer=new at({onload:this._onload.bind(this,t.onload),onerror:t.onerror,reverse:t.reverse,url:t.url}),this.autostart=t.autostart,this._loop=t.loop,this._loopStart=t.loopStart,this._loopEnd=t.loopEnd,this._playbackRate=t.playbackRate,this.fadeIn=t.fadeIn,this.fadeOut=t.fadeOut}static getDefaults(){return Object.assign(xt.getDefaults(),{autostart:!1,fadeIn:0,fadeOut:0,loop:!1,loopEnd:0,loopStart:0,onload:st,onerror:st,playbackRate:1,reverse:!1})}load(t){return mt(this,void 0,void 0,function*(){return yield this._buffer.load(t),this._onload(),this})}_onload(t=st){t(),this.autostart&&this.start()}_onSourceEnd(t){this.onstop(this),this._activeSources.delete(t),this._activeSources.size===0&&!this._synced&&this._state.getValueAtTime(this.now())==="started"&&(this._state.cancel(this.now()),this._state.setStateAtTime("stopped",this.now()))}start(t,e,n){return super.start(t,e,n),this}_start(t,e,n){this._loop?e=an(e,this._loopStart):e=an(e,0);const s=this.toSeconds(e),i=n;n=an(n,Math.max(this._buffer.duration-s,0));let o=this.toSeconds(n);o=o/this._playbackRate,t=this.toSeconds(t);const a=new Zn({url:this._buffer,context:this.context,fadeIn:this.fadeIn,fadeOut:this.fadeOut,loop:this._loop,loopEnd:this._loopEnd,loopStart:this._loopStart,onended:this._onSourceEnd.bind(this),playbackRate:this._playbackRate}).connect(this.output);!this._loop&&!this._synced&&(this._state.cancel(t+o),this._state.setStateAtTime("stopped",t+o,{implicitEnd:!0})),this._activeSources.add(a),this._loop&&Xt(i)?a.start(t,s):a.start(t,s,o-this.toSeconds(this.fadeOut))}_stop(t){const e=this.toSeconds(t);this._activeSources.forEach(n=>n.stop(e))}restart(t,e,n){return super.restart(t,e,n),this}_restart(t,e,n){var s;(s=[...this._activeSources].pop())===null||s===void 0||s.stop(t),this._start(t,e,n)}seek(t,e){const n=this.toSeconds(e);if(this._state.getValueAtTime(n)==="started"){const s=this.toSeconds(t);this._stop(n),this._start(n,s)}return this}setLoopPoints(t,e){return this.loopStart=t,this.loopEnd=e,this}get loopStart(){return this._loopStart}set loopStart(t){this._loopStart=t,this.buffer.loaded&&Lt(this.toSeconds(t),0,this.buffer.duration),this._activeSources.forEach(e=>{e.loopStart=t})}get loopEnd(){return this._loopEnd}set loopEnd(t){this._loopEnd=t,this.buffer.loaded&&Lt(this.toSeconds(t),0,this.buffer.duration),this._activeSources.forEach(e=>{e.loopEnd=t})}get buffer(){return this._buffer}set buffer(t){this._buffer.set(t)}get loop(){return this._loop}set loop(t){if(this._loop!==t&&(this._loop=t,this._activeSources.forEach(e=>{e.loop=t}),t)){const e=this._state.getNextState("stopped",this.now());e&&this._state.cancel(e.time)}}get playbackRate(){return this._playbackRate}set playbackRate(t){this._playbackRate=t;const e=this.now(),n=this._state.getNextState("stopped",e);n&&n.implicitEnd&&(this._state.cancel(n.time),this._activeSources.forEach(s=>s.cancelStop())),this._activeSources.forEach(s=>{s.playbackRate.setValueAtTime(t,e)})}get reverse(){return this._buffer.reverse}set reverse(t){this._buffer.reverse=t}get loaded(){return this._buffer.loaded}dispose(){return super.dispose(),this._activeSources.forEach(t=>t.dispose()),this._activeSources.clear(),this._buffer.dispose(),this}}ae([Te(0)],Hs.prototype,"fadeIn",void 0);ae([Te(0)],Hs.prototype,"fadeOut",void 0);class Af extends he{constructor(){super(...arguments),this.name="GainToAudio",this._norm=new Ze({context:this.context,mapping:t=>Math.abs(t)*2-1}),this.input=this._norm,this.output=this._norm}dispose(){return super.dispose(),this._norm.dispose(),this}}class Nt extends B{constructor(){const t=D(Nt.getDefaults(),arguments,["attack","decay","sustain","release"]);super(t),this.name="Envelope",this._sig=new J({context:this.context,value:0}),this.output=this._sig,this.input=void 0,this.attack=t.attack,this.decay=t.decay,this.sustain=t.sustain,this.release=t.release,this.attackCurve=t.attackCurve,this.releaseCurve=t.releaseCurve,this.decayCurve=t.decayCurve}static getDefaults(){return Object.assign(B.getDefaults(),{attack:.01,attackCurve:"linear",decay:.1,decayCurve:"exponential",release:1,releaseCurve:"exponential",sustain:.5})}get value(){return this.getValueAtTime(this.now())}_getCurve(t,e){if(xe(t))return t;{let n;for(n in cs)if(cs[n][e]===t)return n;return t}}_setCurve(t,e,n){if(xe(n)&&Reflect.has(cs,n)){const s=cs[n];We(s)?t!=="_decayCurve"&&(this[t]=s[e]):this[t]=s}else if(jt(n)&&t!=="_decayCurve")this[t]=n;else throw new Error("Envelope: invalid curve: "+n)}get attackCurve(){return this._getCurve(this._attackCurve,"In")}set attackCurve(t){this._setCurve("_attackCurve","In",t)}get releaseCurve(){return this._getCurve(this._releaseCurve,"Out")}set releaseCurve(t){this._setCurve("_releaseCurve","Out",t)}get decayCurve(){return this._getCurve(this._decayCurve,"Out")}set decayCurve(t){this._setCurve("_decayCurve","Out",t)}triggerAttack(t,e=1){this.log("triggerAttack",t,e),t=this.toSeconds(t);let s=this.toSeconds(this.attack);const i=this.toSeconds(this.decay),o=this.getValueAtTime(t);if(o>0){const a=1/s;s=(1-o)/a}if(s<this.sampleTime)this._sig.cancelScheduledValues(t),this._sig.setValueAtTime(e,t);else if(this._attackCurve==="linear")this._sig.linearRampTo(e,s,t);else if(this._attackCurve==="exponential")this._sig.targetRampTo(e,s,t);else{this._sig.cancelAndHoldAtTime(t);let a=this._attackCurve;for(let c=1;c<a.length;c++)if(a[c-1]<=o&&o<=a[c]){a=this._attackCurve.slice(c),a[0]=o;break}this._sig.setValueCurveAtTime(a,t,s,e)}if(i&&this.sustain<1){const a=e*this.sustain,c=t+s;this.log("decay",c),this._decayCurve==="linear"?this._sig.linearRampToValueAtTime(a,i+c):this._sig.exponentialApproachValueAtTime(a,c,i)}return this}triggerRelease(t){this.log("triggerRelease",t),t=this.toSeconds(t);const e=this.getValueAtTime(t);if(e>0){const n=this.toSeconds(this.release);n<this.sampleTime?this._sig.setValueAtTime(0,t):this._releaseCurve==="linear"?this._sig.linearRampTo(0,n,t):this._releaseCurve==="exponential"?this._sig.targetRampTo(0,n,t):(W(jt(this._releaseCurve),"releaseCurve must be either 'linear', 'exponential' or an array"),this._sig.cancelAndHoldAtTime(t),this._sig.setValueCurveAtTime(this._releaseCurve,t,n,e))}return this}getValueAtTime(t){return this._sig.getValueAtTime(t)}triggerAttackRelease(t,e,n=1){return e=this.toSeconds(e),this.triggerAttack(e,n),this.triggerRelease(e+this.toSeconds(t)),this}cancel(t){return this._sig.cancelScheduledValues(this.toSeconds(t)),this}connect(t,e=0,n=0){return Us(this,t,e,n),this}asArray(){return mt(this,arguments,void 0,function*(t=1024){const e=t/this.context.sampleRate,n=new Vs(1,e,this.context.sampleRate),s=this.toSeconds(this.attack)+this.toSeconds(this.decay),i=s+this.toSeconds(this.release),o=i*.1,a=i+o,c=new this.constructor(Object.assign(this.get(),{attack:e*this.toSeconds(this.attack)/a,decay:e*this.toSeconds(this.decay)/a,release:e*this.toSeconds(this.release)/a,context:n}));return c._sig.toDestination(),c.triggerAttackRelease(e*(s+o)/a,0),(yield n.render()).getChannelData(0)})}dispose(){return super.dispose(),this._sig.dispose(),this}}ae([Te(0)],Nt.prototype,"attack",void 0);ae([Te(0)],Nt.prototype,"decay",void 0);ae([Ca(0,1)],Nt.prototype,"sustain",void 0);ae([Te(0)],Nt.prototype,"release",void 0);const cs=(()=>{let t,e;const n=[];for(t=0;t<128;t++)n[t]=Math.sin(t/127*(Math.PI/2));const s=[],i=6.4;for(t=0;t<127;t++){e=t/127;const d=Math.sin(e*(Math.PI*2)*i-Math.PI/2)+1;s[t]=d/10+e*.83}s[127]=1;const o=[],a=5;for(t=0;t<128;t++)o[t]=Math.ceil(t/127*a)/a;const c=[];for(t=0;t<128;t++)e=t/127,c[t]=.5*(1-Math.cos(Math.PI*e));const l=[];for(t=0;t<128;t++){e=t/127;const d=Math.pow(e,3)*4+.2,p=Math.cos(d*Math.PI*2*e);l[t]=Math.abs(p*(1-e))}function h(d){const p=new Array(d.length);for(let m=0;m<d.length;m++)p[m]=1-d[m];return p}function u(d){return d.slice(0).reverse()}return{bounce:{In:h(l),Out:l},cosine:{In:n,Out:u(n)},exponential:"exponential",linear:"linear",ripple:{In:s,Out:h(s)},sine:{In:c,Out:h(c)},step:{In:o,Out:h(o)}}})();let ue=class Sa extends B{constructor(){const t=D(Sa.getDefaults(),arguments);super(t),this._scheduledEvents=[],this._synced=!1,this._original_triggerAttack=this.triggerAttack,this._original_triggerRelease=this.triggerRelease,this._syncedRelease=e=>this._original_triggerRelease(e),this._volume=this.output=new xn({context:this.context,volume:t.volume}),this.volume=this._volume.volume,Q(this,"volume")}static getDefaults(){return Object.assign(B.getDefaults(),{volume:0})}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",0),this.context.transport.on("stop",this._syncedRelease),this.context.transport.on("pause",this._syncedRelease),this.context.transport.on("loopEnd",this._syncedRelease)),this}_syncState(){let t=!1;return this._synced||(this._synced=!0,t=!0),t}_syncMethod(t,e){const n=this["_original_"+t]=this[t];this[t]=(...s)=>{const i=s[e],o=this.context.transport.schedule(a=>{s[e]=a,n.apply(this,s)},i);this._scheduledEvents.push(o)}}unsync(){return this._scheduledEvents.forEach(t=>this.context.transport.clear(t)),this._scheduledEvents=[],this._synced&&(this._synced=!1,this.triggerAttack=this._original_triggerAttack,this.triggerRelease=this._original_triggerRelease,this.context.transport.off("stop",this._syncedRelease),this.context.transport.off("pause",this._syncedRelease),this.context.transport.off("loopEnd",this._syncedRelease)),this}triggerAttackRelease(t,e,n,s){const i=this.toSeconds(n),o=this.toSeconds(e);return this.triggerAttack(t,i,s),this.triggerRelease(i+o),this}dispose(){return super.dispose(),this._volume.dispose(),this.unsync(),this._scheduledEvents=[],this}};class Ct extends ue{constructor(){const t=D(Ct.getDefaults(),arguments);super(t),this.portamento=t.portamento,this.onsilence=t.onsilence}static getDefaults(){return Object.assign(ue.getDefaults(),{detune:0,onsilence:st,portamento:0})}triggerAttack(t,e,n=1){this.log("triggerAttack",t,e,n);const s=this.toSeconds(e);return this._triggerEnvelopeAttack(s,n),this.setNote(t,s),this}triggerRelease(t){this.log("triggerRelease",t);const e=this.toSeconds(t);return this._triggerEnvelopeRelease(e),this}setNote(t,e){const n=this.toSeconds(e),s=t instanceof Vt?t.toFrequency():t;if(this.portamento>0&&this.getLevelAtTime(n)>.05){const i=this.toSeconds(this.portamento);this.frequency.exponentialRampTo(s,i,n)}else this.frequency.setValueAtTime(s,n);return this}}ae([Te(0)],Ct.prototype,"portamento",void 0);class es extends Nt{constructor(){super(D(es.getDefaults(),arguments,["attack","decay","sustain","release"])),this.name="AmplitudeEnvelope",this._gainNode=new Y({context:this.context,gain:0}),this.output=this._gainNode,this.input=this._gainNode,this._sig.connect(this._gainNode.gain),this.output=this._gainNode,this.input=this._gainNode}dispose(){return super.dispose(),this._gainNode.dispose(),this}}class He extends Ct{constructor(){const t=D(He.getDefaults(),arguments);super(t),this.name="Synth",this.oscillator=new Pe(Object.assign({context:this.context,detune:t.detune,onstop:()=>this.onsilence(this)},t.oscillator)),this.frequency=this.oscillator.frequency,this.detune=this.oscillator.detune,this.envelope=new es(Object.assign({context:this.context},t.envelope)),this.oscillator.chain(this.envelope,this.output),Q(this,["oscillator","frequency","detune","envelope"])}static getDefaults(){return Object.assign(Ct.getDefaults(),{envelope:Object.assign(It(Nt.getDefaults(),Object.keys(B.getDefaults())),{attack:.005,decay:.1,release:1,sustain:.3}),oscillator:Object.assign(It(Pe.getDefaults(),[...Object.keys(xt.getDefaults()),"frequency","detune"]),{type:"triangle"})})}_triggerEnvelopeAttack(t,e){if(this.envelope.triggerAttack(t,e),this.oscillator.start(t),this.envelope.sustain===0){const n=this.toSeconds(this.envelope.attack),s=this.toSeconds(this.envelope.decay);this.oscillator.stop(t+n+s)}}_triggerEnvelopeRelease(t){this.envelope.triggerRelease(t),this.oscillator.stop(t+this.toSeconds(this.envelope.release))}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this.oscillator.dispose(),this.envelope.dispose(),this}}class Vn extends Ct{constructor(){const t=D(Vn.getDefaults(),arguments);super(t),this.name="ModulationSynth",this._carrier=new He({context:this.context,oscillator:t.oscillator,envelope:t.envelope,onsilence:()=>this.onsilence(this),volume:-10}),this._modulator=new He({context:this.context,oscillator:t.modulation,envelope:t.modulationEnvelope,volume:-10}),this.oscillator=this._carrier.oscillator,this.envelope=this._carrier.envelope,this.modulation=this._modulator.oscillator,this.modulationEnvelope=this._modulator.envelope,this.frequency=new J({context:this.context,units:"frequency"}),this.detune=new J({context:this.context,value:t.detune,units:"cents"}),this.harmonicity=new se({context:this.context,value:t.harmonicity,minValue:0}),this._modulationNode=new Y({context:this.context,gain:0}),Q(this,["frequency","harmonicity","oscillator","envelope","modulation","modulationEnvelope","detune"])}static getDefaults(){return Object.assign(Ct.getDefaults(),{harmonicity:3,oscillator:Object.assign(It(Pe.getDefaults(),[...Object.keys(xt.getDefaults()),"frequency","detune"]),{type:"sine"}),envelope:Object.assign(It(Nt.getDefaults(),Object.keys(B.getDefaults())),{attack:.01,decay:.01,sustain:1,release:.5}),modulation:Object.assign(It(Pe.getDefaults(),[...Object.keys(xt.getDefaults()),"frequency","detune"]),{type:"square"}),modulationEnvelope:Object.assign(It(Nt.getDefaults(),Object.keys(B.getDefaults())),{attack:.5,decay:0,sustain:1,release:.5})})}_triggerEnvelopeAttack(t,e){this._carrier._triggerEnvelopeAttack(t,e),this._modulator._triggerEnvelopeAttack(t,e)}_triggerEnvelopeRelease(t){return this._carrier._triggerEnvelopeRelease(t),this._modulator._triggerEnvelopeRelease(t),this}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this._carrier.dispose(),this._modulator.dispose(),this.frequency.dispose(),this.detune.dispose(),this.harmonicity.dispose(),this._modulationNode.dispose(),this}}class eo extends Vn{constructor(){super(D(eo.getDefaults(),arguments)),this.name="AMSynth",this._modulationScale=new Ki({context:this.context}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.detune.fan(this._carrier.detune,this._modulator.detune),this._modulator.chain(this._modulationScale,this._modulationNode.gain),this._carrier.chain(this._modulationNode,this.output)}dispose(){return super.dispose(),this._modulationScale.dispose(),this}}class Cs extends B{constructor(){const t=D(Cs.getDefaults(),arguments,["frequency","type"]);super(t),this.name="BiquadFilter",this._filter=this.context.createBiquadFilter(),this.input=this.output=this._filter,this.Q=new K({context:this.context,units:"number",value:t.Q,param:this._filter.Q}),this.frequency=new K({context:this.context,units:"frequency",value:t.frequency,param:this._filter.frequency}),this.detune=new K({context:this.context,units:"cents",value:t.detune,param:this._filter.detune}),this.gain=new K({context:this.context,units:"decibels",convert:!1,value:t.gain,param:this._filter.gain}),this.type=t.type}static getDefaults(){return Object.assign(B.getDefaults(),{Q:1,type:"lowpass",frequency:350,detune:0,gain:0})}get type(){return this._filter.type}set type(t){W(["lowpass","highpass","bandpass","lowshelf","highshelf","notch","allpass","peaking"].indexOf(t)!==-1,`Invalid filter type: ${t}`),this._filter.type=t}getFrequencyResponse(t=128){const e=new Float32Array(t);for(let o=0;o<t;o++){const c=Math.pow(o/t,2)*19980+20;e[o]=c}const n=new Float32Array(t),s=new Float32Array(t),i=this.context.createBiquadFilter();return i.type=this.type,i.Q.value=this.Q.value,i.frequency.value=this.frequency.value,i.gain.value=this.gain.value,i.getFrequencyResponse(e,n,s),n}dispose(){return super.dispose(),this._filter.disconnect(),this.Q.dispose(),this.frequency.dispose(),this.gain.dispose(),this.detune.dispose(),this}}class Gt extends B{constructor(){const t=D(Gt.getDefaults(),arguments,["frequency","type","rolloff"]);super(t),this.name="Filter",this.input=new Y({context:this.context}),this.output=new Y({context:this.context}),this._filters=[],this._filters=[],this.Q=new J({context:this.context,units:"positive",value:t.Q}),this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.gain=new J({context:this.context,units:"decibels",convert:!1,value:t.gain}),this._type=t.type,this.rolloff=t.rolloff,Q(this,["detune","frequency","gain","Q"])}static getDefaults(){return Object.assign(B.getDefaults(),{Q:1,detune:0,frequency:350,gain:0,rolloff:-12,type:"lowpass"})}get type(){return this._type}set type(t){W(["lowpass","highpass","bandpass","lowshelf","highshelf","notch","allpass","peaking"].indexOf(t)!==-1,`Invalid filter type: ${t}`),this._type=t,this._filters.forEach(n=>n.type=t)}get rolloff(){return this._rolloff}set rolloff(t){const e=_e(t)?t:parseInt(t,10),n=[-12,-24,-48,-96];let s=n.indexOf(e);W(s!==-1,`rolloff can only be ${n.join(", ")}`),s+=1,this._rolloff=e,this.input.disconnect(),this._filters.forEach(i=>i.disconnect()),this._filters=new Array(s);for(let i=0;i<s;i++){const o=new Cs({context:this.context});o.type=this._type,this.frequency.connect(o.frequency),this.detune.connect(o.detune),this.Q.connect(o.Q),this.gain.connect(o.gain),this._filters[i]=o}this._internalChannels=this._filters,Ae(this.input,...this._internalChannels,this.output)}getFrequencyResponse(t=128){const e=new Cs({context:this.context,frequency:this.frequency.value,gain:this.gain.value,Q:this.Q.value,type:this._type,detune:this.detune.value}),n=new Float32Array(t).map(()=>1);return this._filters.forEach(()=>{e.getFrequencyResponse(t).forEach((i,o)=>n[o]*=i)}),e.dispose(),n}dispose(){return super.dispose(),this._filters.forEach(t=>{t.dispose()}),Ui(this,["detune","frequency","gain","Q"]),this.frequency.dispose(),this.Q.dispose(),this.detune.dispose(),this.gain.dispose(),this}}class Ss extends Nt{constructor(){const t=D(Ss.getDefaults(),arguments,["attack","decay","sustain","release"]);super(t),this.name="FrequencyEnvelope",this._octaves=t.octaves,this._baseFrequency=this.toFrequency(t.baseFrequency),this._exponent=this.input=new js({context:this.context,value:t.exponent}),this._scale=this.output=new ts({context:this.context,min:this._baseFrequency,max:this._baseFrequency*Math.pow(2,this._octaves)}),this._sig.chain(this._exponent,this._scale)}static getDefaults(){return Object.assign(Nt.getDefaults(),{baseFrequency:200,exponent:1,octaves:4})}get baseFrequency(){return this._baseFrequency}set baseFrequency(t){const e=this.toFrequency(t);Lt(e,0),this._baseFrequency=e,this._scale.min=this._baseFrequency,this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._scale.max=this._baseFrequency*Math.pow(2,t)}get exponent(){return this._exponent.value}set exponent(t){this._exponent.value=t}dispose(){return super.dispose(),this._exponent.dispose(),this._scale.dispose(),this}}class Jt extends Ct{constructor(){const t=D(Jt.getDefaults(),arguments);super(t),this.name="MonoSynth",this.oscillator=new Pe(Object.assign(t.oscillator,{context:this.context,detune:t.detune,onstop:()=>this.onsilence(this)})),this.frequency=this.oscillator.frequency,this.detune=this.oscillator.detune,this.filter=new Gt(Object.assign(t.filter,{context:this.context})),this.filterEnvelope=new Ss(Object.assign(t.filterEnvelope,{context:this.context})),this.envelope=new es(Object.assign(t.envelope,{context:this.context})),this.oscillator.chain(this.filter,this.envelope,this.output),this.filterEnvelope.connect(this.filter.frequency),Q(this,["oscillator","frequency","detune","filter","filterEnvelope","envelope"])}static getDefaults(){return Object.assign(Ct.getDefaults(),{envelope:Object.assign(It(Nt.getDefaults(),Object.keys(B.getDefaults())),{attack:.005,decay:.1,release:1,sustain:.9}),filter:Object.assign(It(Gt.getDefaults(),Object.keys(B.getDefaults())),{Q:1,rolloff:-12,type:"lowpass"}),filterEnvelope:Object.assign(It(Ss.getDefaults(),Object.keys(B.getDefaults())),{attack:.6,baseFrequency:200,decay:.2,exponent:2,octaves:3,release:2,sustain:.5}),oscillator:Object.assign(It(Pe.getDefaults(),Object.keys(xt.getDefaults())),{type:"sawtooth"})})}_triggerEnvelopeAttack(t,e=1){if(this.envelope.triggerAttack(t,e),this.filterEnvelope.triggerAttack(t),this.oscillator.start(t),this.envelope.sustain===0){const n=this.toSeconds(this.envelope.attack),s=this.toSeconds(this.envelope.decay);this.oscillator.stop(t+n+s)}}_triggerEnvelopeRelease(t){this.envelope.triggerRelease(t),this.filterEnvelope.triggerRelease(t),this.oscillator.stop(t+this.toSeconds(this.envelope.release))}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this.oscillator.dispose(),this.envelope.dispose(),this.filterEnvelope.dispose(),this.filter.dispose(),this}}class Rn extends Ct{constructor(){const t=D(Rn.getDefaults(),arguments);super(t),this.name="DuoSynth",this.voice0=new Jt(Object.assign(t.voice0,{context:this.context,onsilence:()=>this.onsilence(this)})),this.voice1=new Jt(Object.assign(t.voice1,{context:this.context})),this.harmonicity=new se({context:this.context,units:"positive",value:t.harmonicity}),this._vibrato=new ie({frequency:t.vibratoRate,context:this.context,min:-50,max:50}),this._vibrato.start(),this.vibratoRate=this._vibrato.frequency,this._vibratoGain=new Y({context:this.context,units:"normalRange",gain:t.vibratoAmount}),this.vibratoAmount=this._vibratoGain.gain,this.frequency=new J({context:this.context,units:"frequency",value:440}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.frequency.connect(this.voice0.frequency),this.frequency.chain(this.harmonicity,this.voice1.frequency),this._vibrato.connect(this._vibratoGain),this._vibratoGain.fan(this.voice0.detune,this.voice1.detune),this.detune.fan(this.voice0.detune,this.voice1.detune),this.voice0.connect(this.output),this.voice1.connect(this.output),Q(this,["voice0","voice1","frequency","vibratoAmount","vibratoRate"])}getLevelAtTime(t){return t=this.toSeconds(t),this.voice0.envelope.getValueAtTime(t)+this.voice1.envelope.getValueAtTime(t)}static getDefaults(){return Ht(Ct.getDefaults(),{vibratoAmount:.5,vibratoRate:5,harmonicity:1.5,voice0:Ht(It(Jt.getDefaults(),Object.keys(Ct.getDefaults())),{filterEnvelope:{attack:.01,decay:0,sustain:1,release:.5},envelope:{attack:.01,decay:0,sustain:1,release:.5}}),voice1:Ht(It(Jt.getDefaults(),Object.keys(Ct.getDefaults())),{filterEnvelope:{attack:.01,decay:0,sustain:1,release:.5},envelope:{attack:.01,decay:0,sustain:1,release:.5}})})}_triggerEnvelopeAttack(t,e){this.voice0._triggerEnvelopeAttack(t,e),this.voice1._triggerEnvelopeAttack(t,e)}_triggerEnvelopeRelease(t){return this.voice0._triggerEnvelopeRelease(t),this.voice1._triggerEnvelopeRelease(t),this}dispose(){return super.dispose(),this.voice0.dispose(),this.voice1.dispose(),this.frequency.dispose(),this.detune.dispose(),this._vibrato.dispose(),this.vibratoRate.dispose(),this._vibratoGain.dispose(),this.harmonicity.dispose(),this}}class Qt extends Vn{constructor(){const t=D(Qt.getDefaults(),arguments);super(t),this.name="FMSynth",this.modulationIndex=new se({context:this.context,value:t.modulationIndex}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.frequency.chain(this.modulationIndex,this._modulationNode),this.detune.fan(this._carrier.detune,this._modulator.detune),this._modulator.connect(this._modulationNode.gain),this._modulationNode.connect(this._carrier.frequency),this._carrier.connect(this.output)}static getDefaults(){return Object.assign(Vn.getDefaults(),{modulationIndex:10})}dispose(){return super.dispose(),this.modulationIndex.dispose(),this}}const qo=[1,1.483,1.932,2.546,2.63,3.897];class no extends Ct{constructor(){const t=D(no.getDefaults(),arguments);super(t),this.name="MetalSynth",this._oscillators=[],this._freqMultipliers=[],this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.frequency=new J({context:this.context,units:"frequency"}),this._amplitude=new Y({context:this.context,gain:0}).connect(this.output),this._highpass=new Gt({Q:0,context:this.context,type:"highpass"}).connect(this._amplitude);for(let e=0;e<qo.length;e++){const n=new Kn({context:this.context,harmonicity:t.harmonicity,modulationIndex:t.modulationIndex,modulationType:"square",onstop:e===0?()=>this.onsilence(this):st,type:"square"});n.connect(this._highpass),this._oscillators[e]=n;const s=new se({context:this.context,value:qo[e]});this._freqMultipliers[e]=s,this.frequency.chain(s,n.frequency),this.detune.connect(n.detune)}this._filterFreqScaler=new ts({context:this.context,max:7e3,min:this.toFrequency(t.resonance)}),this.envelope=new Nt({attack:t.envelope.attack,attackCurve:"linear",context:this.context,decay:t.envelope.decay,release:t.envelope.release,sustain:0}),this.envelope.chain(this._filterFreqScaler,this._highpass.frequency),this.envelope.connect(this._amplitude.gain),this._octaves=t.octaves,this.octaves=t.octaves}static getDefaults(){return Ht(Ct.getDefaults(),{envelope:Object.assign(It(Nt.getDefaults(),Object.keys(B.getDefaults())),{attack:.001,decay:1.4,release:.2}),harmonicity:5.1,modulationIndex:32,octaves:1.5,resonance:4e3})}_triggerEnvelopeAttack(t,e=1){return this.envelope.triggerAttack(t,e),this._oscillators.forEach(n=>n.start(t)),this.envelope.sustain===0&&this._oscillators.forEach(n=>{n.stop(t+this.toSeconds(this.envelope.attack)+this.toSeconds(this.envelope.decay))}),this}_triggerEnvelopeRelease(t){return this.envelope.triggerRelease(t),this._oscillators.forEach(e=>e.stop(t+this.toSeconds(this.envelope.release))),this}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}get modulationIndex(){return this._oscillators[0].modulationIndex.value}set modulationIndex(t){this._oscillators.forEach(e=>e.modulationIndex.value=t)}get harmonicity(){return this._oscillators[0].harmonicity.value}set harmonicity(t){this._oscillators.forEach(e=>e.harmonicity.value=t)}get resonance(){return this._filterFreqScaler.min}set resonance(t){this._filterFreqScaler.min=this.toFrequency(t),this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._filterFreqScaler.max=this._filterFreqScaler.min*Math.pow(2,t)}dispose(){return super.dispose(),this._oscillators.forEach(t=>t.dispose()),this._freqMultipliers.forEach(t=>t.dispose()),this.frequency.dispose(),this.detune.dispose(),this._filterFreqScaler.dispose(),this._amplitude.dispose(),this.envelope.dispose(),this._highpass.dispose(),this}}class ns extends He{constructor(){const t=D(ns.getDefaults(),arguments);super(t),this.name="MembraneSynth",this.portamento=0,this.pitchDecay=t.pitchDecay,this.octaves=t.octaves,Q(this,["oscillator","envelope"])}static getDefaults(){return Ht(Ct.getDefaults(),He.getDefaults(),{envelope:{attack:.001,attackCurve:"exponential",decay:.4,release:1.4,sustain:.01},octaves:10,oscillator:{type:"sine"},pitchDecay:.05})}setNote(t,e){const n=this.toSeconds(e),s=this.toFrequency(t instanceof Vt?t.toFrequency():t),i=s*this.octaves;return this.oscillator.frequency.setValueAtTime(i,n),this.oscillator.frequency.exponentialRampToValueAtTime(s,n+this.toSeconds(this.pitchDecay)),this}dispose(){return super.dispose(),this}}ae([Ca(0)],ns.prototype,"octaves",void 0);ae([Te(0)],ns.prototype,"pitchDecay",void 0);class so extends ue{constructor(){const t=D(so.getDefaults(),arguments);super(t),this.name="NoiseSynth",this.noise=new Xe(Object.assign({context:this.context},t.noise)),this.envelope=new es(Object.assign({context:this.context},t.envelope)),this.noise.chain(this.envelope,this.output)}static getDefaults(){return Object.assign(ue.getDefaults(),{envelope:Object.assign(It(Nt.getDefaults(),Object.keys(B.getDefaults())),{decay:.1,sustain:0}),noise:Object.assign(It(Xe.getDefaults(),Object.keys(xt.getDefaults())),{type:"white"})})}triggerAttack(t,e=1){return t=this.toSeconds(t),this.envelope.triggerAttack(t,e),this.noise.start(t),this.envelope.sustain===0&&this.noise.stop(t+this.toSeconds(this.envelope.attack)+this.toSeconds(this.envelope.decay)),this}triggerRelease(t){return t=this.toSeconds(t),this.envelope.triggerRelease(t),this.noise.stop(t+this.toSeconds(this.envelope.release)),this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",0),this._syncMethod("triggerRelease",0)),this}triggerAttackRelease(t,e,n=1){return e=this.toSeconds(e),t=this.toSeconds(t),this.triggerAttack(e,n),this.triggerRelease(e+t),this}dispose(){return super.dispose(),this.noise.dispose(),this.envelope.dispose(),this}}const io=new Set;function oo(r){io.add(r)}function Ea(r,t){const e=`registerProcessor("${r}", ${t})`;io.add(e)}function Nf(){return Array.from(io).join(`
`)}class Pf extends B{constructor(t){super(t),this.name="ToneAudioWorklet",this.workletOptions={},this.onprocessorerror=st;const e=URL.createObjectURL(new Blob([Nf()],{type:"text/javascript"})),n=this._audioWorkletName();this._dummyGain=this.context.createGain(),this._dummyParam=this._dummyGain.gain,this.context.addAudioWorkletModule(e).then(()=>{this.disposed||(this._worklet=this.context.createAudioWorkletNode(n,this.workletOptions),this._worklet.onprocessorerror=this.onprocessorerror.bind(this),this.onReady(this._worklet))})}dispose(){return super.dispose(),this._dummyGain.disconnect(),this._worklet&&(this._worklet.port.postMessage("dispose"),this._worklet.disconnect()),this}}const Rf=`
	/**
	 * The base AudioWorkletProcessor for use in Tone.js. Works with the {@link ToneAudioWorklet}. 
	 */
	class ToneAudioWorkletProcessor extends AudioWorkletProcessor {

		constructor(options) {
			
			super(options);
			/**
			 * If the processor was disposed or not. Keep alive until it's disposed.
			 */
			this.disposed = false;
		   	/** 
			 * The number of samples in the processing block
			 */
			this.blockSize = 128;
			/**
			 * the sample rate
			 */
			this.sampleRate = sampleRate;

			this.port.onmessage = (event) => {
				// when it receives a dispose 
				if (event.data === "dispose") {
					this.disposed = true;
				}
			};
		}
	}
`;oo(Rf);const Df=`
	/**
	 * Abstract class for a single input/output processor. 
	 * has a 'generate' function which processes one sample at a time
	 */
	class SingleIOProcessor extends ToneAudioWorkletProcessor {

		constructor(options) {
			super(Object.assign(options, {
				numberOfInputs: 1,
				numberOfOutputs: 1
			}));
			/**
			 * Holds the name of the parameter and a single value of that
			 * parameter at the current sample
			 * @type { [name: string]: number }
			 */
			this.params = {}
		}

		/**
		 * Generate an output sample from the input sample and parameters
		 * @abstract
		 * @param input number
		 * @param channel number
		 * @param parameters { [name: string]: number }
		 * @returns number
		 */
		generate(){}

		/**
		 * Update the private params object with the 
		 * values of the parameters at the given index
		 * @param parameters { [name: string]: Float32Array },
		 * @param index number
		 */
		updateParams(parameters, index) {
			for (const paramName in parameters) {
				const param = parameters[paramName];
				if (param.length > 1) {
					this.params[paramName] = parameters[paramName][index];
				} else {
					this.params[paramName] = parameters[paramName][0];
				}
			}
		}

		/**
		 * Process a single frame of the audio
		 * @param inputs Float32Array[][]
		 * @param outputs Float32Array[][]
		 */
		process(inputs, outputs, parameters) {
			const input = inputs[0];
			const output = outputs[0];
			// get the parameter values
			const channelCount = Math.max(input && input.length || 0, output.length);
			for (let sample = 0; sample < this.blockSize; sample++) {
				this.updateParams(parameters, sample);
				for (let channel = 0; channel < channelCount; channel++) {
					const inputSample = input && input.length ? input[channel][sample] : 0;
					output[channel][sample] = this.generate(inputSample, channel, this.params);
				}
			}
			return !this.disposed;
		}
	};
`;oo(Df);const Bf=`
	/**
	 * A multichannel buffer for use within an AudioWorkletProcessor as a delay line
	 */
	class DelayLine {
		
		constructor(size, channels) {
			this.buffer = [];
			this.writeHead = []
			this.size = size;

			// create the empty channels
			for (let i = 0; i < channels; i++) {
				this.buffer[i] = new Float32Array(this.size);
				this.writeHead[i] = 0;
			}
		}

		/**
		 * Push a value onto the end
		 * @param channel number
		 * @param value number
		 */
		push(channel, value) {
			this.writeHead[channel] += 1;
			if (this.writeHead[channel] > this.size) {
				this.writeHead[channel] = 0;
			}
			this.buffer[channel][this.writeHead[channel]] = value;
		}

		/**
		 * Get the recorded value of the channel given the delay
		 * @param channel number
		 * @param delay number delay samples
		 */
		get(channel, delay) {
			let readHead = this.writeHead[channel] - Math.floor(delay);
			if (readHead < 0) {
				readHead += this.size;
			}
			return this.buffer[channel][readHead];
		}
	}
`;oo(Bf);const Ma="feedback-comb-filter",Ff=`
	class FeedbackCombFilterWorklet extends SingleIOProcessor {

		constructor(options) {
			super(options);
			this.delayLine = new DelayLine(this.sampleRate, options.channelCount || 2);
		}

		static get parameterDescriptors() {
			return [{
				name: "delayTime",
				defaultValue: 0.1,
				minValue: 0,
				maxValue: 1,
				automationRate: "k-rate"
			}, {
				name: "feedback",
				defaultValue: 0.5,
				minValue: 0,
				maxValue: 0.9999,
				automationRate: "k-rate"
			}];
		}

		generate(input, channel, parameters) {
			const delayedSample = this.delayLine.get(channel, parameters.delayTime * this.sampleRate);
			this.delayLine.push(channel, input + delayedSample * parameters.feedback);
			return delayedSample;
		}
	}
`;Ea(Ma,Ff);class ro extends Pf{constructor(){const t=D(ro.getDefaults(),arguments,["delayTime","resonance"]);super(t),this.name="FeedbackCombFilter",this.input=new Y({context:this.context}),this.output=new Y({context:this.context}),this.delayTime=new K({context:this.context,value:t.delayTime,units:"time",minValue:0,maxValue:1,param:this._dummyParam,swappable:!0}),this.resonance=new K({context:this.context,value:t.resonance,units:"normalRange",param:this._dummyParam,swappable:!0}),Q(this,["resonance","delayTime"])}_audioWorkletName(){return Ma}static getDefaults(){return Object.assign(B.getDefaults(),{delayTime:.1,resonance:.5})}onReady(t){Ae(this.input,t,this.output);const e=t.parameters.get("delayTime");this.delayTime.setParam(e);const n=t.parameters.get("feedback");this.resonance.setParam(n)}dispose(){return super.dispose(),this.input.dispose(),this.output.dispose(),this.delayTime.dispose(),this.resonance.dispose(),this}}class ao extends B{constructor(){const t=D(ao.getDefaults(),arguments,["frequency","type"]);super(t),this.name="OnePoleFilter",this._frequency=t.frequency,this._type=t.type,this.input=new Y({context:this.context}),this.output=new Y({context:this.context}),this._createFilter()}static getDefaults(){return Object.assign(B.getDefaults(),{frequency:880,type:"lowpass"})}_createFilter(){const t=this._filter,e=this.toFrequency(this._frequency),n=1/(2*Math.PI*e);if(this._type==="lowpass"){const s=1/(n*this.context.sampleRate),i=s-1;this._filter=this.context.createIIRFilter([s,0],[1,i])}else{const s=1/(n*this.context.sampleRate)-1;this._filter=this.context.createIIRFilter([1,-1],[1,s])}this.input.chain(this._filter,this.output),t&&this.context.setTimeout(()=>{this.disposed||(this.input.disconnect(t),t.disconnect())},this.blockTime)}get frequency(){return this._frequency}set frequency(t){this._frequency=t,this._createFilter()}get type(){return this._type}set type(t){this._type=t,this._createFilter()}getFrequencyResponse(t=128){const e=new Float32Array(t);for(let i=0;i<t;i++){const a=Math.pow(i/t,2)*19980+20;e[i]=a}const n=new Float32Array(t),s=new Float32Array(t);return this._filter.getFrequencyResponse(e,n,s),n}dispose(){return super.dispose(),this.input.dispose(),this.output.dispose(),this._filter.disconnect(),this}}class co extends B{constructor(){const t=D(co.getDefaults(),arguments,["delayTime","resonance","dampening"]);super(t),this.name="LowpassCombFilter",this._combFilter=this.output=new ro({context:this.context,delayTime:t.delayTime,resonance:t.resonance}),this.delayTime=this._combFilter.delayTime,this.resonance=this._combFilter.resonance,this._lowpass=this.input=new ao({context:this.context,frequency:t.dampening,type:"lowpass"}),this._lowpass.connect(this._combFilter)}static getDefaults(){return Object.assign(B.getDefaults(),{dampening:3e3,delayTime:.1,resonance:.5})}get dampening(){return this._lowpass.frequency}set dampening(t){this._lowpass.frequency=t}dispose(){return super.dispose(),this._combFilter.dispose(),this._lowpass.dispose(),this}}class cn extends ue{constructor(){const t=D(cn.getDefaults(),arguments);super(t),this.name="PluckSynth",this._noise=new Xe({context:this.context,type:"pink"}),this.attackNoise=t.attackNoise,this._lfcf=new co({context:this.context,dampening:t.dampening,resonance:t.resonance}),this.resonance=t.resonance,this.release=t.release,this._noise.connect(this._lfcf),this._lfcf.connect(this.output)}static getDefaults(){return Ht(ue.getDefaults(),{attackNoise:1,dampening:4e3,resonance:.7,release:1})}get dampening(){return this._lfcf.dampening}set dampening(t){this._lfcf.dampening=t}triggerAttack(t,e){const n=this.toFrequency(t);e=this.toSeconds(e);const s=1/n;return this._lfcf.delayTime.setValueAtTime(s,e),this._noise.start(e),this._noise.stop(e+s*this.attackNoise),this._lfcf.resonance.cancelScheduledValues(e),this._lfcf.resonance.setValueAtTime(this.resonance,e),this}triggerRelease(t){return this._lfcf.resonance.linearRampTo(0,this.release,t),this}dispose(){return super.dispose(),this._noise.dispose(),this._lfcf.dispose(),this}}class Rt extends ue{constructor(){const t=D(Rt.getDefaults(),arguments,["voice","options"]);super(t),this.name="PolySynth",this._availableVoices=[],this._activeVoices=[],this._voices=[],this._gcTimeout=-1,this._averageActiveVoices=0,this._syncedRelease=s=>this.releaseAll(s),W(!_e(t.voice),"DEPRECATED: The polyphony count is no longer the first argument.");const e=t.voice.getDefaults();this.options=Object.assign(e,t.options),this.voice=t.voice,this.maxPolyphony=t.maxPolyphony,this._dummyVoice=this._getNextAvailableVoice();const n=this._voices.indexOf(this._dummyVoice);this._voices.splice(n,1),this._gcTimeout=this.context.setInterval(this._collectGarbage.bind(this),1)}static getDefaults(){return Object.assign(ue.getDefaults(),{maxPolyphony:32,options:{},voice:He})}get activeVoices(){return this._activeVoices.length}_makeVoiceAvailable(t){this._availableVoices.push(t);const e=this._activeVoices.findIndex(n=>n.voice===t);this._activeVoices.splice(e,1)}_getNextAvailableVoice(){if(this._availableVoices.length)return this._availableVoices.shift();if(this._voices.length<this.maxPolyphony){const t=new this.voice(Object.assign(this.options,{context:this.context,onsilence:this._makeVoiceAvailable.bind(this)}));return W(t instanceof Ct,"Voice must extend Monophonic class"),t.connect(this.output),this._voices.push(t),t}else Fs("Max polyphony exceeded. Note dropped.")}_collectGarbage(){if(this._averageActiveVoices=Math.max(this._averageActiveVoices*.95,this.activeVoices),this._availableVoices.length&&this._voices.length>Math.ceil(this._averageActiveVoices+1)){const t=this._availableVoices.shift(),e=this._voices.indexOf(t);this._voices.splice(e,1),this.context.isOffline||t.dispose()}}_triggerAttack(t,e,n){t.forEach(s=>{const i=new Ts(this.context,s).toMidi(),o=this._getNextAvailableVoice();o&&(o.triggerAttack(s,e,n),this._activeVoices.push({midi:i,voice:o,released:!1}),this.log("triggerAttack",s,e))})}_triggerRelease(t,e){t.forEach(n=>{const s=new Ts(this.context,n).toMidi(),i=this._activeVoices.find(({midi:o,released:a})=>o===s&&!a);i&&(i.voice.triggerRelease(e),i.released=!0,this.log("triggerRelease",n,e))})}_scheduleEvent(t,e,n,s){W(!this.disposed,"Synth was already disposed"),n<=this.now()?t==="attack"?this._triggerAttack(e,n,s):this._triggerRelease(e,n):this.context.setTimeout(()=>{this.disposed||this._scheduleEvent(t,e,n,s)},n-this.now())}triggerAttack(t,e,n){Array.isArray(t)||(t=[t]);const s=this.toSeconds(e);return this._scheduleEvent("attack",t,s,n),this}triggerRelease(t,e){Array.isArray(t)||(t=[t]);const n=this.toSeconds(e);return this._scheduleEvent("release",t,n),this}triggerAttackRelease(t,e,n,s){const i=this.toSeconds(n);if(this.triggerAttack(t,i,s),jt(e)){W(jt(t),"If the duration is an array, the notes must also be an array"),t=t;for(let o=0;o<t.length;o++){const a=e[Math.min(o,e.length-1)],c=this.toSeconds(a);W(c>0,"The duration must be greater than 0"),this.triggerRelease(t[o],i+c)}}else{const o=this.toSeconds(e);W(o>0,"The duration must be greater than 0"),this.triggerRelease(t,i+o)}return this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",1),this.context.transport.on("stop",this._syncedRelease),this.context.transport.on("pause",this._syncedRelease),this.context.transport.on("loopEnd",this._syncedRelease)),this}set(t){const e=It(t,["onsilence","context"]);return this.options=Ht(this.options,e),this._voices.forEach(n=>n.set(e)),this._dummyVoice.set(e),this}get(){return this._dummyVoice.get()}releaseAll(t){const e=this.toSeconds(t);return this._activeVoices.forEach(({voice:n})=>{n.triggerRelease(e)}),this}dispose(){return super.dispose(),this._dummyVoice.dispose(),this._voices.forEach(t=>t.dispose()),this._activeVoices=[],this._availableVoices=[],this.context.clearInterval(this._gcTimeout),this}}class Ys extends ue{constructor(){const t=D(Ys.getDefaults(),arguments,["urls","onload","baseUrl"],"urls");super(t),this.name="Sampler",this._activeSources=new Map;const e={};Object.keys(t.urls).forEach(n=>{const s=parseInt(n,10);if(W(as(n)||_e(s)&&isFinite(s),`url key is neither a note or midi pitch: ${n}`),as(n)){const i=new Vt(this.context,n).toMidi();e[i]=t.urls[n]}else _e(s)&&isFinite(s)&&(e[s]=t.urls[s])}),this._buffers=new Yi({urls:e,onload:t.onload,baseUrl:t.baseUrl,onerror:t.onerror}),this.attack=t.attack,this.release=t.release,this.curve=t.curve,this._buffers.loaded&&Promise.resolve().then(t.onload)}static getDefaults(){return Object.assign(ue.getDefaults(),{attack:0,baseUrl:"",curve:"exponential",onload:st,onerror:st,release:.1,urls:{}})}_findClosest(t){let n=0;for(;n<96;){if(this._buffers.has(t+n))return-n;if(this._buffers.has(t-n))return n;n++}throw new Error(`No available buffers for note: ${t}`)}triggerAttack(t,e,n=1){return this.log("triggerAttack",t,e,n),Array.isArray(t)||(t=[t]),t.forEach(s=>{const i=wa(new Vt(this.context,s).toFrequency()),o=Math.round(i),a=i-o,c=this._findClosest(o),l=o-c,h=this._buffers.get(l),u=xa(c+a),d=new Zn({url:h,context:this.context,curve:this.curve,fadeIn:this.attack,fadeOut:this.release,playbackRate:u}).connect(this.output);d.start(e,0,h.duration/u,n),jt(this._activeSources.get(o))||this._activeSources.set(o,[]),this._activeSources.get(o).push(d),d.onended=()=>{if(this._activeSources&&this._activeSources.has(o)){const p=this._activeSources.get(o),m=p.indexOf(d);m!==-1&&p.splice(m,1)}}}),this}triggerRelease(t,e){return this.log("triggerRelease",t,e),Array.isArray(t)||(t=[t]),t.forEach(n=>{const s=new Vt(this.context,n).toMidi();if(this._activeSources.has(s)&&this._activeSources.get(s).length){const i=this._activeSources.get(s);e=this.toSeconds(e),i.forEach(o=>{o.stop(e)}),this._activeSources.set(s,[])}}),this}releaseAll(t){const e=this.toSeconds(t);return this._activeSources.forEach(n=>{for(;n.length;)n.shift().stop(e)}),this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",1)),this}triggerAttackRelease(t,e,n,s=1){const i=this.toSeconds(n);return this.triggerAttack(t,i,s),jt(e)?(W(jt(t),"notes must be an array when duration is array"),t.forEach((o,a)=>{const c=e[Math.min(a,e.length-1)];this.triggerRelease(o,i+this.toSeconds(c))})):this.triggerRelease(t,i+this.toSeconds(e)),this}add(t,e,n){if(W(as(t)||isFinite(t),`note must be a pitch or midi: ${t}`),as(t)){const s=new Vt(this.context,t).toMidi();this._buffers.add(s,e,n)}else this._buffers.add(t,e,n);return this}get loaded(){return this._buffers.loaded}dispose(){return super.dispose(),this._buffers.dispose(),this._activeSources.forEach(t=>{t.forEach(e=>e.dispose())}),this._activeSources.clear(),this}}ae([Te(0)],Ys.prototype,"attack",void 0);ae([Te(0)],Ys.prototype,"release",void 0);class Qs extends B{constructor(){const t=D(Qs.getDefaults(),arguments,["fade"]);super(t),this.name="CrossFade",this._panner=this.context.createStereoPanner(),this._split=this.context.createChannelSplitter(2),this._g2a=new Af({context:this.context}),this.a=new Y({context:this.context,gain:0}),this.b=new Y({context:this.context,gain:0}),this.output=new Y({context:this.context}),this._internalChannels=[this.a,this.b],this.fade=new J({context:this.context,units:"normalRange",value:t.fade}),Q(this,"fade"),this.context.getConstant(1).connect(this._panner),this._panner.connect(this._split),this._panner.channelCount=1,this._panner.channelCountMode="explicit",ne(this._split,this.a.gain,0),ne(this._split,this.b.gain,1),this.fade.chain(this._g2a,this._panner.pan),this.a.connect(this.output),this.b.connect(this.output)}static getDefaults(){return Object.assign(B.getDefaults(),{fade:.5})}dispose(){return super.dispose(),this.a.dispose(),this.b.dispose(),this.output.dispose(),this.fade.dispose(),this._g2a.dispose(),this._panner.disconnect(),this._split.disconnect(),this}}class de extends B{constructor(t){super(t),this.name="Effect",this._dryWet=new Qs({context:this.context}),this.wet=this._dryWet.fade,this.effectSend=new Y({context:this.context}),this.effectReturn=new Y({context:this.context}),this.input=new Y({context:this.context}),this.output=this._dryWet,this.input.fan(this._dryWet.a,this.effectSend),this.effectReturn.connect(this._dryWet.b),this.wet.setValueAtTime(t.wet,0),this._internalChannels=[this.effectReturn,this.effectSend],Q(this,"wet")}static getDefaults(){return Object.assign(B.getDefaults(),{wet:1})}connectEffect(t){return this._internalChannels.push(t),this.effectSend.chain(t,this.effectReturn),this}dispose(){return super.dispose(),this._dryWet.dispose(),this.effectSend.dispose(),this.effectReturn.dispose(),this.wet.dispose(),this}}class Uo extends de{constructor(t){super(t),this.name="LFOEffect",this._lfo=new ie({context:this.context,frequency:t.frequency,amplitude:t.depth}),this.depth=this._lfo.amplitude,this.frequency=this._lfo.frequency,this.type=t.type,Q(this,["frequency","depth"])}static getDefaults(){return Object.assign(de.getDefaults(),{frequency:1,type:"sine",depth:1})}start(t){return this._lfo.start(t),this}stop(t){return this._lfo.stop(t),this}sync(){return this._lfo.sync(),this}unsync(){return this._lfo.unsync(),this}get type(){return this._lfo.type}set type(t){this._lfo.type=t}dispose(){return super.dispose(),this._lfo.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class lo extends Uo{constructor(){const t=D(lo.getDefaults(),arguments,["frequency","baseFrequency","octaves"]);super(t),this.name="AutoFilter",this.filter=new Gt(Object.assign(t.filter,{context:this.context})),this.connectEffect(this.filter),this._lfo.connect(this.filter.frequency),this.octaves=t.octaves,this.baseFrequency=t.baseFrequency}static getDefaults(){return Object.assign(Uo.getDefaults(),{baseFrequency:200,octaves:2.6,filter:{type:"lowpass",rolloff:-12,Q:1}})}get baseFrequency(){return this._lfo.min}set baseFrequency(t){this._lfo.min=this.toFrequency(t),this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._lfo.max=this._lfo.min*Math.pow(2,t)}dispose(){return super.dispose(),this.filter.dispose(),this}}class ho extends B{constructor(){const t=D(ho.getDefaults(),arguments,["pan"]);super(t),this.name="Panner",this._panner=this.context.createStereoPanner(),this.input=this._panner,this.output=this._panner,this.pan=new K({context:this.context,param:this._panner.pan,value:t.pan,minValue:-1,maxValue:1}),this._panner.channelCount=t.channelCount,this._panner.channelCountMode="explicit",Q(this,"pan")}static getDefaults(){return Object.assign(B.getDefaults(),{pan:0,channelCount:1})}dispose(){return super.dispose(),this._panner.disconnect(),this.pan.dispose(),this}}const Of="bit-crusher",Lf=`
	class BitCrusherWorklet extends SingleIOProcessor {

		static get parameterDescriptors() {
			return [{
				name: "bits",
				defaultValue: 12,
				minValue: 1,
				maxValue: 16,
				automationRate: 'k-rate'
			}];
		}

		generate(input, _channel, parameters) {
			const step = Math.pow(0.5, parameters.bits - 1);
			const val = step * Math.floor(input / step + 0.5);
			return val;
		}
	}
`;Ea(Of,Lf);class ss extends B{constructor(){const t=D(ss.getDefaults(),arguments,["channels"]);super(t),this.name="Split",this._splitter=this.input=this.output=this.context.createChannelSplitter(t.channels),this._internalChannels=[this._splitter]}static getDefaults(){return Object.assign(B.getDefaults(),{channels:2})}dispose(){return super.dispose(),this._splitter.disconnect(),this}}class is extends B{constructor(){const t=D(is.getDefaults(),arguments,["channels"]);super(t),this.name="Merge",this._merger=this.output=this.input=this.context.createChannelMerger(t.channels)}static getDefaults(){return Object.assign(B.getDefaults(),{channels:2})}dispose(){return super.dispose(),this._merger.disconnect(),this}}class mn extends B{constructor(t){super(t),this.name="StereoEffect",this.input=new Y({context:this.context}),this.input.channelCount=2,this.input.channelCountMode="explicit",this._dryWet=this.output=new Qs({context:this.context,fade:t.wet}),this.wet=this._dryWet.fade,this._split=new ss({context:this.context,channels:2}),this._merge=new is({context:this.context,channels:2}),this.input.connect(this._split),this.input.connect(this._dryWet.a),this._merge.connect(this._dryWet.b),Q(this,["wet"])}connectEffectLeft(...t){this._split.connect(t[0],0,0),Ae(...t),ne(t[t.length-1],this._merge,0,0)}connectEffectRight(...t){this._split.connect(t[0],1,0),Ae(...t),ne(t[t.length-1],this._merge,0,1)}static getDefaults(){return Object.assign(B.getDefaults(),{wet:1})}dispose(){return super.dispose(),this._dryWet.dispose(),this._split.dispose(),this._merge.dispose(),this}}class zo extends mn{constructor(t){super(t),this.feedback=new J({context:this.context,value:t.feedback,units:"normalRange"}),this._feedbackL=new Y({context:this.context}),this._feedbackR=new Y({context:this.context}),this._feedbackSplit=new ss({context:this.context,channels:2}),this._feedbackMerge=new is({context:this.context,channels:2}),this._merge.connect(this._feedbackSplit),this._feedbackMerge.connect(this._split),this._feedbackSplit.connect(this._feedbackL,0,0),this._feedbackL.connect(this._feedbackMerge,0,0),this._feedbackSplit.connect(this._feedbackR,1,0),this._feedbackR.connect(this._feedbackMerge,0,1),this.feedback.fan(this._feedbackL.gain,this._feedbackR.gain),Q(this,["feedback"])}static getDefaults(){return Object.assign(mn.getDefaults(),{feedback:.5})}dispose(){return super.dispose(),this.feedback.dispose(),this._feedbackL.dispose(),this._feedbackR.dispose(),this._feedbackSplit.dispose(),this._feedbackMerge.dispose(),this}}class Zt extends zo{constructor(){const t=D(Zt.getDefaults(),arguments,["frequency","delayTime","depth"]);super(t),this.name="Chorus",this._depth=t.depth,this._delayTime=t.delayTime/1e3,this._lfoL=new ie({context:this.context,frequency:t.frequency,min:0,max:1}),this._lfoR=new ie({context:this.context,frequency:t.frequency,min:0,max:1,phase:180}),this._delayNodeL=new fn({context:this.context}),this._delayNodeR=new fn({context:this.context}),this.frequency=this._lfoL.frequency,Q(this,["frequency"]),this._lfoL.frequency.connect(this._lfoR.frequency),this.connectEffectLeft(this._delayNodeL),this.connectEffectRight(this._delayNodeR),this._lfoL.connect(this._delayNodeL.delayTime),this._lfoR.connect(this._delayNodeR.delayTime),this.depth=this._depth,this.type=t.type,this.spread=t.spread}static getDefaults(){return Object.assign(zo.getDefaults(),{frequency:1.5,delayTime:3.5,depth:.7,type:"sine",spread:180,feedback:0,wet:.5})}get depth(){return this._depth}set depth(t){this._depth=t;const e=this._delayTime*t;this._lfoL.min=Math.max(this._delayTime-e,0),this._lfoL.max=this._delayTime+e,this._lfoR.min=Math.max(this._delayTime-e,0),this._lfoR.max=this._delayTime+e}get delayTime(){return this._delayTime*1e3}set delayTime(t){this._delayTime=t/1e3,this.depth=this._depth}get type(){return this._lfoL.type}set type(t){this._lfoL.type=t,this._lfoR.type=t}get spread(){return this._lfoR.phase-this._lfoL.phase}set spread(t){this._lfoL.phase=90-t/2,this._lfoR.phase=t/2+90}start(t){return this._lfoL.start(t),this._lfoR.start(t),this}stop(t){return this._lfoL.stop(t),this._lfoR.stop(t),this}sync(){return this._lfoL.sync(),this._lfoR.sync(),this}unsync(){return this._lfoL.unsync(),this._lfoR.unsync(),this}dispose(){return super.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._delayNodeL.dispose(),this._delayNodeR.dispose(),this.frequency.dispose(),this}}class Es extends de{constructor(){const t=D(Es.getDefaults(),arguments,["distortion"]);super(t),this.name="Distortion",this._shaper=new Ze({context:this.context,length:4096}),this._distortion=t.distortion,this.connectEffect(this._shaper),this.distortion=t.distortion,this.oversample=t.oversample}static getDefaults(){return Object.assign(de.getDefaults(),{distortion:.4,oversample:"none"})}get distortion(){return this._distortion}set distortion(t){this._distortion=t;const e=t*100,n=Math.PI/180;this._shaper.setMap(s=>Math.abs(s)<.001?0:(3+e)*s*20*n/(Math.PI+e*Math.abs(s)))}get oversample(){return this._shaper.oversample}set oversample(t){this._shaper.oversample=t}dispose(){return super.dispose(),this._shaper.dispose(),this}}class jo extends de{constructor(t){super(t),this.name="FeedbackEffect",this._feedbackGain=new Y({context:this.context,gain:t.feedback,units:"normalRange"}),this.feedback=this._feedbackGain.gain,Q(this,"feedback"),this.effectReturn.chain(this._feedbackGain,this.effectSend)}static getDefaults(){return Object.assign(de.getDefaults(),{feedback:.125})}dispose(){return super.dispose(),this._feedbackGain.dispose(),this.feedback.dispose(),this}}class Ms extends jo{constructor(){const t=D(Ms.getDefaults(),arguments,["delayTime","feedback"]);super(t),this.name="FeedbackDelay",this._delayNode=new fn({context:this.context,delayTime:t.delayTime,maxDelay:t.maxDelay}),this.delayTime=this._delayNode.delayTime,this.connectEffect(this._delayNode),Q(this,"delayTime")}static getDefaults(){return Object.assign(jo.getDefaults(),{delayTime:.25,maxDelay:1})}dispose(){return super.dispose(),this._delayNode.dispose(),this.delayTime.dispose(),this}}class Is extends mn{constructor(){const t=D(Is.getDefaults(),arguments,["frequency","octaves","baseFrequency"]);super(t),this.name="Phaser",this._lfoL=new ie({context:this.context,frequency:t.frequency,min:0,max:1}),this._lfoR=new ie({context:this.context,frequency:t.frequency,min:0,max:1,phase:180}),this._baseFrequency=this.toFrequency(t.baseFrequency),this._octaves=t.octaves,this.Q=new J({context:this.context,value:t.Q,units:"positive"}),this._filtersL=this._makeFilters(t.stages,this._lfoL),this._filtersR=this._makeFilters(t.stages,this._lfoR),this.frequency=this._lfoL.frequency,this.frequency.value=t.frequency,this.connectEffectLeft(...this._filtersL),this.connectEffectRight(...this._filtersR),this._lfoL.frequency.connect(this._lfoR.frequency),this.baseFrequency=t.baseFrequency,this.octaves=t.octaves,this._lfoL.start(),this._lfoR.start(),Q(this,["frequency","Q"])}static getDefaults(){return Object.assign(mn.getDefaults(),{frequency:.5,octaves:3,stages:10,Q:10,baseFrequency:350})}_makeFilters(t,e){const n=[];for(let s=0;s<t;s++){const i=this.context.createBiquadFilter();i.type="allpass",this.Q.connect(i.Q),e.connect(i.frequency),n.push(i)}return n}get octaves(){return this._octaves}set octaves(t){this._octaves=t;const e=this._baseFrequency*Math.pow(2,t);this._lfoL.max=e,this._lfoR.max=e}get baseFrequency(){return this._baseFrequency}set baseFrequency(t){this._baseFrequency=this.toFrequency(t),this._lfoL.min=this._baseFrequency,this._lfoR.min=this._baseFrequency,this.octaves=this._octaves}dispose(){return super.dispose(),this.Q.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._filtersL.forEach(t=>t.disconnect()),this._filtersR.forEach(t=>t.disconnect()),this.frequency.dispose(),this}}class Mt extends de{constructor(){const t=D(Mt.getDefaults(),arguments,["decay"]);super(t),this.name="Reverb",this._convolver=this.context.createConvolver(),this.ready=Promise.resolve();const e=this.toSeconds(t.decay);Lt(e,.001),this._decay=e;const n=this.toSeconds(t.preDelay);Lt(n,0),this._preDelay=n,this.generate(),this.connectEffect(this._convolver)}static getDefaults(){return Object.assign(de.getDefaults(),{decay:1.5,preDelay:.01})}get decay(){return this._decay}set decay(t){t=this.toSeconds(t),Lt(t,.001),this._decay=t,this.generate()}get preDelay(){return this._preDelay}set preDelay(t){t=this.toSeconds(t),Lt(t,0),this._preDelay=t,this.generate()}generate(){return mt(this,void 0,void 0,function*(){const t=this.ready,e=new Vs(2,this._decay+this._preDelay,this.context.sampleRate),n=new Xe({context:e}),s=new Xe({context:e}),i=new is({context:e});n.connect(i,0,0),s.connect(i,0,1);const o=new Y({context:e}).toDestination();i.connect(o),n.start(0),s.start(0),o.gain.setValueAtTime(0,0),o.gain.setValueAtTime(1,this._preDelay),o.gain.exponentialApproachValueAtTime(0,this._preDelay,this.decay);const a=e.render();return this.ready=a.then(st),yield t,this._convolver.buffer=(yield a).get(),this})}dispose(){return super.dispose(),this._convolver.disconnect(),this}}class uo extends mn{constructor(){const t=D(uo.getDefaults(),arguments,["frequency","depth"]);super(t),this.name="Tremolo",this._lfoL=new ie({context:this.context,type:t.type,min:1,max:0}),this._lfoR=new ie({context:this.context,type:t.type,min:1,max:0}),this._amplitudeL=new Y({context:this.context}),this._amplitudeR=new Y({context:this.context}),this.frequency=new J({context:this.context,value:t.frequency,units:"frequency"}),this.depth=new J({context:this.context,value:t.depth,units:"normalRange"}),Q(this,["frequency","depth"]),this.connectEffectLeft(this._amplitudeL),this.connectEffectRight(this._amplitudeR),this._lfoL.connect(this._amplitudeL.gain),this._lfoR.connect(this._amplitudeR.gain),this.frequency.fan(this._lfoL.frequency,this._lfoR.frequency),this.depth.fan(this._lfoR.amplitude,this._lfoL.amplitude),this.spread=t.spread}static getDefaults(){return Object.assign(mn.getDefaults(),{frequency:10,type:"sine",depth:.5,spread:180})}start(t){return this._lfoL.start(t),this._lfoR.start(t),this}stop(t){return this._lfoL.stop(t),this._lfoR.stop(t),this}sync(){return this._lfoL.sync(),this._lfoR.sync(),this.context.transport.syncSignal(this.frequency),this}unsync(){return this._lfoL.unsync(),this._lfoR.unsync(),this.context.transport.unsyncSignal(this.frequency),this}get type(){return this._lfoL.type}set type(t){this._lfoL.type=t,this._lfoR.type=t}get spread(){return this._lfoR.phase-this._lfoL.phase}set spread(t){this._lfoL.phase=90-t/2,this._lfoR.phase=t/2+90}dispose(){return super.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._amplitudeL.dispose(),this._amplitudeR.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class Dn extends de{constructor(){const t=D(Dn.getDefaults(),arguments,["frequency","depth"]);super(t),this.name="Vibrato",this._delayNode=new fn({context:this.context,delayTime:0,maxDelay:t.maxDelay}),this._lfo=new ie({context:this.context,type:t.type,min:0,max:t.maxDelay,frequency:t.frequency,phase:-90}).start().connect(this._delayNode.delayTime),this.frequency=this._lfo.frequency,this.depth=this._lfo.amplitude,this.depth.value=t.depth,Q(this,["frequency","depth"]),this.effectSend.chain(this._delayNode,this.effectReturn)}static getDefaults(){return Object.assign(de.getDefaults(),{maxDelay:.005,frequency:5,depth:.1,type:"sine"})}get type(){return this._lfo.type}set type(t){this._lfo.type=t}dispose(){return super.dispose(),this._delayNode.dispose(),this._lfo.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class po extends B{constructor(){const t=D(po.getDefaults(),arguments,["type","size"]);super(t),this.name="Analyser",this._analysers=[],this._buffers=[],this.input=this.output=this._gain=new Y({context:this.context}),this._split=new ss({context:this.context,channels:t.channels}),this.input.connect(this._split),Lt(t.channels,1);for(let e=0;e<t.channels;e++)this._analysers[e]=this.context.createAnalyser(),this._split.connect(this._analysers[e],e,0);this.size=t.size,this.type=t.type,this.smoothing=t.smoothing}static getDefaults(){return Object.assign(B.getDefaults(),{size:1024,smoothing:.8,type:"fft",channels:1})}getValue(){return this._analysers.forEach((t,e)=>{const n=this._buffers[e];this._type==="fft"?t.getFloatFrequencyData(n):this._type==="waveform"&&t.getFloatTimeDomainData(n)}),this.channels===1?this._buffers[0]:this._buffers}get size(){return this._analysers[0].frequencyBinCount}set size(t){this._analysers.forEach((e,n)=>{e.fftSize=t*2,this._buffers[n]=new Float32Array(t)})}get channels(){return this._analysers.length}get type(){return this._type}set type(t){W(t==="waveform"||t==="fft",`Analyser: invalid type: ${t}`),this._type=t}get smoothing(){return this._analysers[0].smoothingTimeConstant}set smoothing(t){this._analysers.forEach(e=>e.smoothingTimeConstant=t)}dispose(){return super.dispose(),this._analysers.forEach(t=>t.disconnect()),this._split.dispose(),this._gain.dispose(),this}}class qn extends B{constructor(){super(D(qn.getDefaults(),arguments)),this.name="MeterBase",this.input=this.output=this._analyser=new po({context:this.context,size:256,type:"waveform"})}dispose(){return super.dispose(),this._analyser.dispose(),this}}class fo extends qn{constructor(){const t=D(fo.getDefaults(),arguments,["size"]);super(t),this.name="FFT",this.normalRange=t.normalRange,this._analyser.type="fft",this.size=t.size}static getDefaults(){return Object.assign(B.getDefaults(),{normalRange:!1,size:1024,smoothing:.8})}getValue(){return this._analyser.getValue().map(e=>this.normalRange?_a(e):e)}get size(){return this._analyser.size}set size(t){this._analyser.size=t}get smoothing(){return this._analyser.smoothing}set smoothing(t){this._analyser.smoothing=t}getFrequencyOfIndex(t){return W(0<=t&&t<this.size,`index must be greater than or equal to 0 and less than ${this.size}`),t*this.context.sampleRate/(this.size*2)}}class mo extends qn{constructor(){const t=D(mo.getDefaults(),arguments,["size"]);super(t),this.name="Waveform",this._analyser.type="waveform",this.size=t.size}static getDefaults(){return Object.assign(qn.getDefaults(),{size:1024})}getValue(){return this._analyser.getValue()}get size(){return this._analyser.size}set size(t){this._analyser.size=t}}class vt extends B{constructor(){const t=D(vt.getDefaults(),arguments,["solo"]);super(t),this.name="Solo",this.input=this.output=new Y({context:this.context}),vt._allSolos.has(this.context)||vt._allSolos.set(this.context,new Set),vt._allSolos.get(this.context).add(this),this.solo=t.solo}static getDefaults(){return Object.assign(B.getDefaults(),{solo:!1})}get solo(){return this._isSoloed()}set solo(t){t?this._addSolo():this._removeSolo(),vt._allSolos.get(this.context).forEach(e=>e._updateSolo())}get muted(){return this.input.gain.value===0}_addSolo(){vt._soloed.has(this.context)||vt._soloed.set(this.context,new Set),vt._soloed.get(this.context).add(this)}_removeSolo(){vt._soloed.has(this.context)&&vt._soloed.get(this.context).delete(this)}_isSoloed(){return vt._soloed.has(this.context)&&vt._soloed.get(this.context).has(this)}_noSolos(){return!vt._soloed.has(this.context)||vt._soloed.has(this.context)&&vt._soloed.get(this.context).size===0}_updateSolo(){this._isSoloed()?this.input.gain.value=1:this._noSolos()?this.input.gain.value=1:this.input.gain.value=0}dispose(){return super.dispose(),vt._allSolos.get(this.context).delete(this),this._removeSolo(),this}}vt._allSolos=new Map;vt._soloed=new Map;class go extends B{constructor(){const t=D(go.getDefaults(),arguments,["pan","volume"]);super(t),this.name="PanVol",this._panner=this.input=new ho({context:this.context,pan:t.pan,channelCount:t.channelCount}),this.pan=this._panner.pan,this._volume=this.output=new xn({context:this.context,volume:t.volume}),this.volume=this._volume.volume,this._panner.connect(this._volume),this.mute=t.mute,Q(this,["pan","volume"])}static getDefaults(){return Object.assign(B.getDefaults(),{mute:!1,pan:0,volume:0,channelCount:1})}get mute(){return this._volume.mute}set mute(t){this._volume.mute=t}dispose(){return super.dispose(),this._panner.dispose(),this.pan.dispose(),this._volume.dispose(),this.volume.dispose(),this}}class Me extends B{constructor(){const t=D(Me.getDefaults(),arguments,["volume","pan"]);super(t),this.name="Channel",this._solo=this.input=new vt({solo:t.solo,context:this.context}),this._panVol=this.output=new go({context:this.context,pan:t.pan,volume:t.volume,mute:t.mute,channelCount:t.channelCount}),this.pan=this._panVol.pan,this.volume=this._panVol.volume,this._solo.connect(this._panVol),Q(this,["pan","volume"])}static getDefaults(){return Object.assign(B.getDefaults(),{pan:0,volume:0,mute:!1,solo:!1,channelCount:1})}get solo(){return this._solo.solo}set solo(t){this._solo.solo=t}get muted(){return this._solo.muted||this.mute}get mute(){return this._panVol.mute}set mute(t){this._panVol.mute=t}_getBus(t){return Me.buses.has(t)||Me.buses.set(t,new Y({context:this.context})),Me.buses.get(t)}send(t,e=0){const n=this._getBus(t),s=new Y({context:this.context,units:"decibels",gain:e});return this.connect(s),s.connect(n),s}receive(t){return this._getBus(t).connect(this),this}dispose(){return super.dispose(),this._panVol.dispose(),this.pan.dispose(),this.volume.dispose(),this._solo.dispose(),this}}Me.buses=new Map;class ce extends B{constructor(){const t=D(ce.getDefaults(),arguments,["threshold","ratio"]);super(t),this.name="Compressor",this._compressor=this.context.createDynamicsCompressor(),this.input=this._compressor,this.output=this._compressor,this.threshold=new K({minValue:this._compressor.threshold.minValue,maxValue:this._compressor.threshold.maxValue,context:this.context,convert:!1,param:this._compressor.threshold,units:"decibels",value:t.threshold}),this.attack=new K({minValue:this._compressor.attack.minValue,maxValue:this._compressor.attack.maxValue,context:this.context,param:this._compressor.attack,units:"time",value:t.attack}),this.release=new K({minValue:this._compressor.release.minValue,maxValue:this._compressor.release.maxValue,context:this.context,param:this._compressor.release,units:"time",value:t.release}),this.knee=new K({minValue:this._compressor.knee.minValue,maxValue:this._compressor.knee.maxValue,context:this.context,convert:!1,param:this._compressor.knee,units:"decibels",value:t.knee}),this.ratio=new K({minValue:this._compressor.ratio.minValue,maxValue:this._compressor.ratio.maxValue,context:this.context,convert:!1,param:this._compressor.ratio,units:"positive",value:t.ratio}),Q(this,["knee","release","attack","ratio","threshold"])}static getDefaults(){return Object.assign(B.getDefaults(),{attack:.003,knee:30,ratio:12,release:.25,threshold:-24})}get reduction(){return this._compressor.reduction}dispose(){return super.dispose(),this._compressor.disconnect(),this.attack.dispose(),this.release.dispose(),this.threshold.dispose(),this.ratio.dispose(),this.knee.dispose(),this}}class yo extends B{constructor(){const t=D(yo.getDefaults(),arguments,["threshold"]);super(t),this.name="Limiter",this._compressor=this.input=this.output=new ce({context:this.context,ratio:20,attack:.003,release:.01,threshold:t.threshold}),this.threshold=this._compressor.threshold,Q(this,"threshold")}static getDefaults(){return Object.assign(B.getDefaults(),{threshold:-12})}get reduction(){return this._compressor.reduction}dispose(){return super.dispose(),this._compressor.dispose(),this.threshold.dispose(),this}}At().transport;function wt(){return At().transport}At().destination;At().destination;function Wo(){return At().destination}At().listener;At().draw;function $o(){return At().draw}At();function Go(r,t){const e=new Map,n=new Rt(Qt,{harmonicity:2.5,modulationIndex:8,oscillator:{type:"sine"},envelope:{attack:.01,decay:.5,sustain:.2,release:1},modulation:{type:"triangle"},modulationEnvelope:{attack:.01,decay:.3,sustain:0,release:.5}});e.set("piano",n);const s=new Rt(Rn,{maxPolyphony:16,vibratoAmount:.15,vibratoRate:5,voice0:{oscillator:{type:"fatsawtooth",spread:20},envelope:{attack:.5,decay:.2,sustain:.6,release:1.2}},voice1:{oscillator:{type:"fatsawtooth",spread:20},envelope:{attack:.6,decay:.2,sustain:.6,release:1.4}}});e.set("strings",s);const i=new Jt({oscillator:{type:"square"},envelope:{attack:.02,decay:.2,sustain:.5,release:.4},filterEnvelope:{attack:.01,decay:.1,sustain:.5,release:.3,baseFrequency:200,octaves:2.5}});e.set("bass",i);const o=new Rt(Qt,{harmonicity:2,modulationIndex:5,oscillator:{type:"sine"},envelope:{attack:.05,decay:.2,sustain:.4,release:.6},modulation:{type:"square"},modulationEnvelope:{attack:.02,decay:.1,sustain:.3,release:.4}});e.set("synth",o);const a={noise:new so({noise:{type:"pink"},envelope:{attack:.005,decay:.1,sustain:0}}),membrane:new ns({pitchDecay:.08,octaves:6,envelope:{attack:.001,decay:.2,sustain:0,release:.2}}),metal:new no({frequency:200,envelope:{attack:.001,decay:.08,sustain:0,release:.08},harmonicity:5.1,modulationIndex:32,resonance:5e3,octaves:1.5})};e.set("drums",a);const c=new Rt(eo,{harmonicity:3,oscillator:{type:"square"},envelope:{attack:.01,decay:.1,sustain:.9,release:.3},modulation:{type:"square"},modulationEnvelope:{attack:.5,decay:.1,sustain:.9,release:.3}});e.set("organ",c);const l=new Rt(Qt,{harmonicity:10,modulationIndex:14,oscillator:{type:"sine"},envelope:{attack:.001,decay:2,sustain:0,release:2},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:1.5,sustain:0,release:1.5}});e.set("bells",l);const h=new cn({attackNoise:1,dampening:4e3,resonance:.9});e.set("pluck",h);const u=new Rt(Rn,{maxPolyphony:16,vibratoAmount:.2,vibratoRate:3,voice0:{oscillator:{type:"sine"},envelope:{attack:1.2,decay:.5,sustain:.8,release:3}},voice1:{oscillator:{type:"triangle"},envelope:{attack:1.5,decay:.5,sustain:.8,release:3.5}}});e.set("pad",u);const d=new Jt({oscillator:{type:"sawtooth"},envelope:{attack:.005,decay:.2,sustain:.6,release:.3},filterEnvelope:{attack:.01,decay:.15,sustain:.5,release:.2,baseFrequency:800,octaves:3},filter:{Q:6,type:"lowpass",rolloff:-24}});d.set({portamento:.05}),e.set("lead",d);const p=new Rt(Qt,{harmonicity:1,modulationIndex:4,oscillator:{type:"sawtooth"},envelope:{attack:.1,decay:.2,sustain:.7,release:.4},modulation:{type:"sine"},modulationEnvelope:{attack:.08,decay:.2,sustain:.6,release:.3}});e.set("brass",p);const m=new Rt(Qt,{harmonicity:2,modulationIndex:3.5,oscillator:{type:"sine"},envelope:{attack:.08,decay:.3,sustain:.6,release:.8},modulation:{type:"triangle"},modulationEnvelope:{attack:.06,decay:.2,sustain:.4,release:.5}});e.set("woodwind",m);const y=new Rt(Qt,{harmonicity:1.5,modulationIndex:4,oscillator:{type:"sine"},envelope:{attack:.001,decay:.5,sustain:0,release:.5},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:.3,sustain:0,release:.3}});e.set("marimba",y);const g=new cn({attackNoise:.8,dampening:5e3,resonance:.97});e.set("harp",g);const f=new cn({attackNoise:1.5,dampening:3500,resonance:.92});e.set("guitar",f);const b=new Rt(Qt,{harmonicity:7,modulationIndex:15,oscillator:{type:"sine"},envelope:{attack:.01,decay:.8,sustain:.2,release:1.5},modulation:{type:"sine"},modulationEnvelope:{attack:.01,decay:.5,sustain:.1,release:1}});e.set("sitar",b);const w=new Rt(Qt,{harmonicity:4,modulationIndex:2,oscillator:{type:"sine"},envelope:{attack:.001,decay:.6,sustain:0,release:.6},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:.4,sustain:0,release:.4}});e.set("kalimba",w);const k=new Jt({oscillator:{type:"sawtooth"},envelope:{attack:.15,decay:.3,sustain:.8,release:1.5},filterEnvelope:{attack:.1,decay:.2,sustain:.7,release:1,baseFrequency:300,octaves:2},filter:{Q:1,type:"lowpass",rolloff:-12}});e.set("cello",k);const _=new Rt(Qt,{harmonicity:1,modulationIndex:1.5,oscillator:{type:"sine"},envelope:{attack:.08,decay:.2,sustain:.6,release:.8},modulation:{type:"triangle"},modulationEnvelope:{attack:.05,decay:.15,sustain:.3,release:.5}});e.set("flute",_);const C=new Rt(Rn,{maxPolyphony:16,vibratoAmount:.25,vibratoRate:4,voice0:{oscillator:{type:"sine"},envelope:{attack:1,decay:.5,sustain:.8,release:4}},voice1:{oscillator:{type:"triangle"},envelope:{attack:1.2,decay:.5,sustain:.8,release:4.5}}});e.set("choir",C);const T=new Jt({oscillator:{type:"sine"},envelope:{attack:.01,decay:.15,sustain:.7,release:.3},filterEnvelope:{attack:.01,decay:.1,sustain:.8,release:.2,baseFrequency:100,octaves:1},filter:{Q:1,type:"lowpass",rolloff:-24}});e.set("subbass",T);const x=new Jt({oscillator:{type:"sawtooth"},envelope:{attack:.01,decay:.2,sustain:.5,release:.3},filterEnvelope:{attack:.01,decay:.3,sustain:.2,release:.3,baseFrequency:100,octaves:4},filter:{Q:8,type:"lowpass",rolloff:-24}});if(e.set("wobble",x),r&&t)for(const[E,A]of e){const M=t.get(E);M&&r.connectInstrument(A,E,M)}else for(const[,E]of e)rt(E)?(E.noise.toDestination(),E.membrane.toDestination(),E.metal.toDestination()):E.toDestination();return e}function rt(r){return typeof r=="object"&&"noise"in r&&"membrane"in r&&"metal"in r}function Vf(r){return r instanceof cn}const qf={piano:0,bass:0,drums:0,pad:0,organ:0,strings:-.2,pluck:-.25,brass:-.3,marimba:-.15,synth:.15,bells:.3,woodwind:.25,harp:.35,lead:.1,guitar:-.1,sitar:.2,kalimba:-.2,cello:-.25,flute:.3,choir:0,subbass:0,wobble:.05};class Xo{constructor(){v(this,"masterChannel");v(this,"masterCompressor");v(this,"masterReverb");v(this,"masterLimiter");v(this,"trackChannels",new Map);v(this,"perTrackEffects",new Map);v(this,"trackEffectNodes",new Map);this.masterLimiter=new yo(-1),this.masterReverb=new Mt({decay:3,wet:.3}),this.masterCompressor=new ce({threshold:-18,ratio:3}),this.masterChannel=new Me({volume:-3}),this.masterChannel.connect(this.masterCompressor),this.masterCompressor.connect(this.masterReverb),this.masterReverb.connect(this.masterLimiter),this.masterLimiter.toDestination()}connectInstrument(t,e,n){const s=new Me({volume:0});s.pan.value=qf[e]??0,this.trackChannels.set(n,s);const i=[],o=new Gt({frequency:2e4,type:"lowpass",rolloff:-12});i.push(o);const a={automationFilter:o};switch(e){case"piano":{const c=new Zt({frequency:1.5,delayTime:3.5,depth:.7,wet:.15}).start();if(i.push(c),a.chorus=c,rt(t))break;t.connect(c),c.connect(o);break}case"strings":{if(rt(t))break;const c=new Zt({frequency:.8,delayTime:3.5,depth:.5,wet:.1}).start(),l=new Mt({decay:4,wet:.5});i.push(c,l),a.chorus=c,a.reverb=l,t.connect(c),c.connect(l),l.connect(o);break}case"bass":{const c=new ce({threshold:-12,ratio:4,attack:.003,release:.1}),l=new Gt({frequency:300,type:"lowpass",rolloff:-12});if(i.push(c,l),rt(t))break;t.connect(c),c.connect(l),l.connect(o);break}case"synth":{const c=new Ms({delayTime:"8n",feedback:.3,wet:.2});if(i.push(c),a.delay=c,rt(t))break;t.connect(c),c.connect(o);break}case"drums":{const c=new Gt({frequency:60,type:"highpass"}),l=new ce({threshold:-15,ratio:3,attack:.001,release:.05});i.push(c,l),rt(t)&&(t.noise.connect(c),t.membrane.connect(c),t.metal.connect(c),c.connect(l),l.connect(o));break}case"organ":{const c=new Zt({frequency:4,delayTime:2.5,depth:.8,wet:.5}).start(),l=new uo({frequency:5,depth:.6}).start();if(i.push(c,l),a.chorus=c,rt(t))break;t.connect(c),c.connect(l),l.connect(o);break}case"bells":{const c=new Mt({decay:5,wet:.6});if(i.push(c),a.reverb=c,rt(t))break;t.connect(c),c.connect(o);break}case"pluck":{const c=new Zt({frequency:1.5,delayTime:3.5,depth:.4,wet:.15}).start(),l=new ce({threshold:-15,ratio:3});if(i.push(c,l),a.chorus=c,rt(t))break;t.connect(c),c.connect(l),l.connect(o);break}case"pad":{const c=new Is({frequency:.5,octaves:3,baseFrequency:350}),l=new Mt({decay:6,wet:.7});if(i.push(c,l),a.reverb=l,rt(t))break;t.connect(c),c.connect(l),l.connect(o);break}case"lead":{const c=new Es({distortion:.2,wet:.3}),l=new Dn({frequency:5,depth:.1}),h=new Ms({delayTime:"8n",feedback:.25,wet:.2});if(i.push(c,l,h),a.distortion=c,a.delay=h,rt(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(o);break}case"brass":{const c=new ce({threshold:-15,ratio:3}),l=new Mt({decay:1.5,wet:.3});if(i.push(c,l),a.reverb=l,rt(t))break;t.connect(c),c.connect(l),l.connect(o);break}case"woodwind":{const c=new Gt({frequency:1800,type:"bandpass",Q:1.5}),l=new Mt({decay:2.5,wet:.4}),h=new Zt({frequency:1,delayTime:3,depth:.3,wet:.15}).start();if(i.push(c,l,h),a.reverb=l,a.chorus=h,rt(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(o);break}case"marimba":{const c=new Mt({decay:2,wet:.4});if(i.push(c),a.reverb=c,rt(t))break;t.connect(c),c.connect(o);break}case"harp":{const c=new Mt({decay:4,wet:.5}),l=new Zt({frequency:1,delayTime:3,depth:.3,wet:.2}).start();if(i.push(c,l),a.reverb=c,a.chorus=l,rt(t))break;t.connect(c),c.connect(l),l.connect(o);break}case"guitar":{const c=new Zt({frequency:1.2,delayTime:3,depth:.4,wet:.12}).start(),l=new Mt({decay:1.5,wet:.25});if(i.push(c,l),a.chorus=c,a.reverb=l,rt(t))break;t.connect(c),c.connect(l),l.connect(o);break}case"sitar":{const c=new Dn({frequency:5.5,depth:.15}),l=new Mt({decay:4,wet:.5});if(i.push(c,l),a.reverb=l,rt(t))break;t.connect(c),c.connect(l),l.connect(o);break}case"kalimba":{const c=new Mt({decay:3,wet:.45});if(i.push(c),a.reverb=c,rt(t))break;t.connect(c),c.connect(o);break}case"cello":{const c=new Dn({frequency:4,depth:.1}),l=new Zt({frequency:.6,delayTime:3.5,depth:.4,wet:.15}).start(),h=new Mt({decay:3,wet:.4});if(i.push(c,l,h),a.chorus=l,a.reverb=h,rt(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(o);break}case"flute":{const c=new Gt({frequency:2500,type:"bandpass",Q:1.2}),l=new Mt({decay:3,wet:.45}),h=new Zt({frequency:1.2,delayTime:3,depth:.2,wet:.1}).start();if(i.push(c,l,h),a.reverb=l,a.chorus=h,rt(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(o);break}case"choir":{const c=new Is({frequency:.3,octaves:2,baseFrequency:400}),l=new Mt({decay:5,wet:.65});if(i.push(c,l),a.reverb=l,rt(t))break;t.connect(c),c.connect(l),l.connect(o);break}case"subbass":{const c=new ce({threshold:-10,ratio:5,attack:.003,release:.1}),l=new Gt({frequency:200,type:"lowpass",rolloff:-24});if(i.push(c,l),rt(t))break;t.connect(c),c.connect(l),l.connect(o);break}case"wobble":{const c=new lo({frequency:4,baseFrequency:100,octaves:4,depth:.8}).start(),l=new Es({distortion:.3,wet:.4}),h=new ce({threshold:-12,ratio:4,attack:.003,release:.1});if(i.push(c,l,h),a.distortion=l,rt(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(o);break}default:{rt(t)?(t.noise.connect(o),t.membrane.connect(o),t.metal.connect(o)):t.connect(o);break}}return o.connect(s),this.perTrackEffects.set(n,i),this.trackEffectNodes.set(n,a),s.connect(this.masterChannel),s}setTrackVolume(t,e){const n=this.trackChannels.get(t);n&&(n.volume.value=e<=0?-1/0:20*Math.log10(e))}muteTrack(t,e){const n=this.trackChannels.get(t);n&&(n.mute=e)}getTrackChannel(t){return this.trackChannels.get(t)}setTrackParam(t,e,n){const s=this.trackChannels.get(t),i=this.trackEffectNodes.get(t);switch(e){case"volume":s&&s.volume.rampTo(n<=0?-60:20*Math.log10(n),.05);break;case"pan":s&&s.pan.rampTo(Math.max(-1,Math.min(1,n)),.05);break;case"filterCutoff":i!=null&&i.automationFilter&&i.automationFilter.frequency.rampTo(Math.max(20,Math.min(2e4,n)),.05);break;case"filterResonance":i!=null&&i.automationFilter&&i.automationFilter.Q.rampTo(Math.max(0,Math.min(20,n)),.05);break;case"reverbWet":i!=null&&i.reverb&&i.reverb.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"delayWet":i!=null&&i.delay&&i.delay.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"delayFeedback":i!=null&&i.delay&&i.delay.feedback.rampTo(Math.max(0,Math.min(.95,n)),.05);break;case"distortion":i!=null&&i.distortion&&(i.distortion.distortion=Math.max(0,Math.min(1,n)));break;case"chorusWet":i!=null&&i.chorus&&i.chorus.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"tempo":wt().bpm.value=Math.max(20,Math.min(300,n));break}}dispose(){for(const[,t]of this.perTrackEffects)t.forEach(e=>e.dispose());for(const[,t]of this.trackChannels)t.dispose();this.perTrackEffects.clear(),this.trackChannels.clear(),this.trackEffectNodes.clear(),this.masterChannel.dispose(),this.masterCompressor.dispose(),this.masterReverb.dispose(),this.masterLimiter.dispose()}}class Ho{constructor(t){v(this,"lanes",[]);v(this,"effects");this.effects=t}setLanes(t){this.lanes=t}applyAtBeat(t){for(const e of this.lanes){const n=this.evaluateLane(e,t);n!==void 0&&this.effects.setTrackParam(e.trackId,e.param,n)}}evaluateLane(t,e){const{points:n}=t;if(n.length===0||e<n[0].beat)return;if(e>=n[n.length-1].beat)return n[n.length-1].value;let s=0,i=n.length-1;for(;s<i-1;){const h=s+i>>1;n[h].beat<=e?s=h:i=h}const o=n[s],a=n[i],c=a.beat-o.beat;if(c<=0)return o.value;const l=(e-o.beat)/c;return this.interpolate(o.value,a.value,l,a.curve)}interpolate(t,e,n,s){switch(s){case"step":return t;case"linear":return t+(e-t)*n;case"exponential":{const i=Math.max(.001,t),o=Math.max(.001,e);return i*Math.pow(o/i,n)}case"smooth":{const i=n*n*(3-2*n);return t+(e-t)*i}default:return t+(e-t)*n}}}class Uf{constructor(){v(this,"trackNotes",new Map);v(this,"trackPhrases",new Map)}setTrackNotes(t,e){const n=[...e].sort((s,i)=>s.startBeat-i.startBeat);this.trackNotes.set(t,n),this.trackPhrases.set(t,this.detectPhrases(n))}processNote(t,e,n){const s=t.startBeat-1;let i=t.velocity,o=t.duration,a=s;((n==null?void 0:n.phraseShaping)??!0)&&(i=this.applyPhraseShaping(t,i));const l=t.articulation??"normal",h=this.applyArticulation(l,i,o);i=h.velocity,o=h.duration;const u=(n==null?void 0:n.grooveTemplate)??"straight";a=this.applyGrooveTemplate(u,a,t,e),i=Math.max(1,Math.min(127,Math.round(i))),o=Math.max(.01,o),a=Math.max(0,a);let d;return((n==null?void 0:n.dynamicSynthesis)??!0)&&(d=this.computeSynthParams(i,e)),{time:a,velocity:i,duration:o,synthParams:d}}detectPhrases(t){if(t.length===0)return[];const e=[];let n=0;for(let s=1;s<t.length;s++){const i=t[s-1].startBeat+t[s-1].duration;t[s].startBeat-i>1&&(e.push({startIdx:n,endIdx:s,noteCount:s-n}),n=s)}return e.push({startIdx:n,endIdx:t.length,noteCount:t.length-n}),e}applyPhraseShaping(t,e){const n=this.trackPhrases.get(t.trackId),s=this.trackNotes.get(t.trackId);if(!n||!s||n.length===0)return e;const i=s.findIndex(u=>u.startBeat===t.startBeat&&u.pitch===t.pitch);if(i===-1)return e;const o=n.find(u=>i>=u.startIdx&&i<u.endIdx);if(!o||o.noteCount<=1)return e;const a=(i-o.startIdx)/(o.noteCount-1),c=.6;let l;if(a<=c){const u=a/c;l=u*u}else{const u=(a-c)/(1-c);l=1-u*u*.6}const h=(l-.5)*.3;return e*(1+h)}applyArticulation(t,e,n){switch(t){case"staccato":return{velocity:e*1.1,duration:n*.3};case"legato":return{velocity:e*.95,duration:n*1.05};case"accent":return{velocity:e*1.2,duration:n};case"tenuto":return{velocity:e,duration:n*1.1};case"ghost":return{velocity:e*.3,duration:n};case"normal":default:return{velocity:e,duration:n}}}applyGrooveTemplate(t,e,n,s){switch(t){case"straight":return this.applyStraight(e,s);case"jazz-swing":return this.applyJazzSwing(e);case"funk":return this.applyFunk(e);case"rubato":return this.applyRubato(e,n);case"push":return this.applyPush(e,s);case"drag":return this.applyDrag(e,s);default:return this.applyStraight(e,s)}}applyStraight(t,e){const s={drums:.004,bass:.006,piano:.008,lead:.008,strings:.012,pad:.015,harp:.01,bells:.008,synth:.008,organ:.006,pluck:.008,brass:.01,woodwind:.01,marimba:.006,guitar:.008,sitar:.008,kalimba:.006,cello:.012,flute:.008,choir:.015,subbass:.004,wobble:.004}[e]??.008,i=(Math.random()*2-1)*s;return t+i}applyJazzSwing(t){const e=t%1;if(Math.abs(e-.5)<.05)return t+.055;const s=(Math.random()*2-1)*.006;return t+s}applyFunk(t){const e=t%4,n=t%1;if(Math.abs(e-1)<.05||Math.abs(e-3)<.05)return t-.015;const s=n*4%1;if(s>.1&&s<.9){const o=Math.random()*.02-.005;return t+o}const i=(Math.random()*2-1)*.005;return t+i}applyRubato(t,e){const n=this.trackPhrases.get(e.trackId),s=this.trackNotes.get(e.trackId);if(!n||!s)return t+(Math.random()*2-1)*.01;const i=s.findIndex(l=>l.startBeat===e.startBeat&&l.pitch===e.pitch);if(i===-1)return t;const o=n.find(l=>i>=l.startIdx&&i<l.endIdx);if(!o||o.noteCount<=1)return t;const a=(i-o.startIdx)/(o.noteCount-1),c=Math.sin(a*Math.PI*2)*.025;return t+c}applyPush(t,e){const s=(Math.random()*2-1)*.004;return t+-.016+s}applyDrag(t,e){const s=(Math.random()*2-1)*.004;return t+.016+s}computeSynthParams(t,e){if(!["piano","synth","bells","brass","woodwind","marimba","sitar","kalimba","flute"].includes(e))return;let s;return t<40?s=3:t<=80?s=5+(t-40)/40*3:t<=100?s=8+(t-80)/20*2:s=10+(t-100)/27*4,{modulationIndex:s}}}const zf=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function ei(r){const t=Math.floor(r/12)-1;return`${zf[r%12]}${t}`}class jf{constructor(){v(this,"instruments");v(this,"effects");v(this,"automationEngine");v(this,"expressionEngine");v(this,"beatCallbacks",[]);v(this,"noteCallbacks",[]);v(this,"scheduledEvents",[]);v(this,"beatEvent",null);v(this,"automationEvent",null);v(this,"loopStartBeat",null);v(this,"loopEndBeat",null);v(this,"pendingSeekOffset",null);v(this,"lastScheduledTime",-1);v(this,"scheduleOffset",0);this.effects=new Xo,this.automationEngine=new Ho(this.effects),this.expressionEngine=new Uf,this.instruments=Go()}scheduleComposition(t){this.clearScheduled();const{tempo:e}=t.metadata;wt().bpm.value=e,this.disposeInstruments(),this.effects.dispose(),this.effects=new Xo,this.automationEngine=new Ho(this.effects);const n=new Map;for(const s of t.tracks)n.has(s.instrument)||n.set(s.instrument,s.id);this.instruments=Go(this.effects,n);for(const s of t.tracks)this.effects.setTrackVolume(s.id,s.volume??.8),this.effects.muteTrack(s.id,s.muted??!1);for(const s of t.tracks){if(s.muted)continue;const i=this.instruments.get(s.instrument);if(!i)continue;this.expressionEngine.setTrackNotes(s.id,s.notes);const o=[...s.notes].sort((a,c)=>a.startBeat-c.startBeat);this.lastScheduledTime=-1,this.scheduleOffset=0;for(const a of o)this.scheduleNote(a,i,s.instrument,s.volume??.8,s.expression)}this.beatEvent=wt().scheduleRepeat(s=>{const o=wt().position.split(":"),a=parseFloat(o[0])*4+parseFloat(o[1])+parseFloat(o[2])/4;$o().schedule(()=>{this.beatCallbacks.forEach(c=>c(a+1))},s)},"4n"),this.automationEngine.setLanes(t.automation??[]),this.automationEvent=wt().scheduleRepeat(()=>{const i=wt().position.split(":"),o=parseFloat(i[0])*4+parseFloat(i[1])+parseFloat(i[2])/4;this.automationEngine.applyAtBeat(o+1)},"16n")}scheduleNote(t,e,n,s,i){const o=this.expressionEngine.processNote(t,n,i),a=o.time,c=o.velocity,l=`0:${o.duration}:0`;n==="drums"&&(a<=this.lastScheduledTime?this.scheduleOffset+=.001:this.scheduleOffset=0,this.lastScheduledTime=a);const u=`0:${a+(n==="drums"?this.scheduleOffset:0)}:0`,d=wt().schedule(p=>{var m;$o().schedule(()=>{this.noteCallbacks.forEach(y=>y(t))},p);try{if(n==="drums"&&rt(e)){const y=c/127*s;if(t.pitch<=40)e.membrane.triggerAttackRelease(ei(t.pitch),l,p,y);else if(t.pitch<=53){const g=t.pitch<=45?l:"0:0.08:0";e.noise.triggerAttackRelease(g,p,y)}else{const g=Tf(t.pitch,"midi").toFrequency(),b=t.pitch===46||t.pitch>=49?l:"0:0.05:0";e.metal.triggerAttackRelease(g,b,p,y)}}else if(Vf(e))e.triggerAttack(ei(t.pitch),p);else if(!rt(e)){if(((m=o.synthParams)==null?void 0:m.modulationIndex)!==void 0)try{e.set({modulationIndex:o.synthParams.modulationIndex})}catch{}e.triggerAttackRelease(ei(t.pitch),l,p,c/127*s)}}catch{}},u);this.scheduledEvents.push(d)}clearScheduled(){for(const t of this.scheduledEvents)wt().clear(t);this.scheduledEvents=[],this.beatEvent!==null&&(wt().clear(this.beatEvent),this.beatEvent=null),this.automationEvent!==null&&(wt().clear(this.automationEvent),this.automationEvent=null)}disposeInstruments(){this.instruments.forEach(t=>{rt(t)?(t.noise.dispose(),t.membrane.dispose(),t.metal.dispose()):t.dispose()})}seekToBeat(t){const e=Math.max(0,t-1),n=Math.floor(e/4),s=e-n*4,i=`${n}:${s}:0`;wt().position=i,this.pendingSeekOffset=i}getCurrentBeat(){const e=wt().position.split(":");return parseFloat(e[0])*4+parseFloat(e[1])+parseFloat(e[2])/4+1}play(){if(this.loopStartBeat!==null&&this.loopEndBeat!==null){const t=this.getCurrentBeat();(t<this.loopStartBeat||t>=this.loopEndBeat)&&this.seekToBeat(this.loopStartBeat)}this.pendingSeekOffset!==null?(wt().start(void 0,this.pendingSeekOffset),this.pendingSeekOffset=null):wt().start()}pause(){wt().pause()}stop(){wt().stop(),wt().position=0,this.pendingSeekOffset=null}onBeat(t){this.beatCallbacks.push(t)}onNote(t){this.noteCallbacks.push(t)}setLoop(t,e){const n=wt();if(t===null||e===null){n.loop=!1,this.loopStartBeat=null,this.loopEndBeat=null;return}this.loopStartBeat=t,this.loopEndBeat=e;const s=Math.max(0,t-1),i=Math.max(0,e-1),o=Math.floor(s/4),a=s-o*4,c=Math.floor(i/4),l=i-c*4;n.loopStart=`${o}:${a}:0`,n.loopEnd=`${c}:${l}:0`,n.loop=!0}setSoloTracks(t,e,n){for(const s of e){const i=n.has(s)||t.size>0&&!t.has(s);this.effects.muteTrack(s,i)}}destroy(){this.stop(),this.clearScheduled(),this.disposeInstruments(),this.effects.dispose(),this.beatCallbacks=[],this.noteCallbacks=[]}}const Wf=[[0,100],[100,200],[200,400],[400,800],[800,1600],[1600,3200],[3200,6400],[6400,2e4]],ni=1024,nn=8,$f=15;class Gf{constructor(){v(this,"fft");v(this,"waveform");v(this,"prevSpectrum");v(this,"fluxHistory",[]);v(this,"fluxThreshold",0);v(this,"prevBandEnergy",new Array(nn).fill(0));v(this,"bandFluxHistory",Array.from({length:nn},()=>[]));v(this,"smoothedRms",0);this.fft=new fo(ni),this.waveform=new mo(256),Wo().connect(this.fft),Wo().connect(this.waveform),this.prevSpectrum=new Float32Array(ni)}analyze(){const t=this.fft.getValue(),e=this.waveform.getValue(),s=At().sampleRate/ni,i=new Float32Array(t.length);for(let R=0;R<t.length;R++){const H=Math.pow(10,t[R]/20);i[R]=H*H}let o=0,a=0,c=0,l=0,h=0;for(let R=0;R<t.length;R++){const H=R*s,it=i[R];H<250?o+=it:H<2e3?a+=it:c+=it,l+=it,h+=H*it}const u=Math.min(1,Math.sqrt(o)*4),d=Math.min(1,Math.sqrt(a)*3),p=Math.min(1,Math.sqrt(c)*5),m=new Array(nn).fill(0),y=[6,5,4,3.5,3,4,5,6];for(let R=0;R<nn;R++){const[H,it]=Wf[R];let Z=0;for(let et=0;et<t.length;et++){const yt=et*s;yt>=H&&yt<it&&(Z+=i[et])}m[R]=Math.min(1,Math.sqrt(Z)*y[R])}const g=new Array(nn).fill(!1);for(let R=0;R<nn;R++){const H=Math.max(0,m[R]-this.prevBandEnergy[R]);this.bandFluxHistory[R].push(H),this.bandFluxHistory[R].length>$f&&this.bandFluxHistory[R].shift();const Z=this.bandFluxHistory[R].reduce((et,yt)=>et+yt,0)/this.bandFluxHistory[R].length*1.5+.02;g[R]=H>Z,this.prevBandEnergy[R]=m[R]}let f=0,b=0;for(let R=0;R<e.length;R++){const H=e[R];f+=H*H,b=Math.max(b,Math.abs(H))}const w=Math.min(1,Math.sqrt(f/e.length)*3),k=Math.min(1,b);w>this.smoothedRms?this.smoothedRms=this.smoothedRms+(w-this.smoothedRms)*.5:this.smoothedRms=this.smoothedRms+(w-this.smoothedRms)*.02;const _=this.smoothedRms,C=l>1e-4?h/l:1e3,T=Math.min(1,Math.max(0,(C-100)/8e3));let x=0,E=0,A=0;for(let R=1;R<t.length;R++){const H=Math.max(i[R],1e-12);x+=Math.log(H),E+=H,A++}let M=0;if(A>0&&E>1e-12){const R=Math.exp(x/A),H=E/A;M=Math.min(1,R/H)}let I=0;const N=l*.85;let P=t.length-1;for(let R=0;R<t.length;R++)if(I+=i[R],I>=N){P=R;break}const V=Math.min(1,P/(t.length-1));let F=0;for(let R=0;R<t.length;R++){const H=t[R]-this.prevSpectrum[R];H>0&&(F+=H)}this.prevSpectrum.set(t),this.fluxHistory.push(F),this.fluxHistory.length>30&&this.fluxHistory.shift();const O=this.fluxHistory.reduce((R,H)=>R+H,0)/this.fluxHistory.length;this.fluxThreshold=O*1.5+10;const S=F>this.fluxThreshold&&F>20,L=S?Math.min(1,(F-this.fluxThreshold)/(this.fluxThreshold+1)):0,z=Math.min(1,F/500);return{bass:u,mid:d,high:p,rms:_,peak:k,isBeat:S,beatStrength:L,spectralCentroid:T,bands:m,bandOnsets:g,spectralFlatness:M,spectralRolloff:V,spectralFlux:z}}dispose(){this.fft.dispose(),this.waveform.dispose()}}const Yo={julia:"Julia",mandelbrot:"Mandelbrot","domain-warp":"Warp",voronoi:"Voronoi","flow-field":"Flow",kaleidoscope:"Kaleid","reaction-diffusion":"R-D"};function Xf(r,t){r.innerHTML="";const e=document.createElement("style");e.textContent=`
    :root {
      --akasha-gold: rgba(196, 164, 65, 1);
      --akasha-gold-dim: rgba(196, 164, 65, 0.5);
      --akasha-gold-glow: rgba(196, 164, 65, 0.3);
      --akasha-blue: rgba(26, 58, 138, 1);
      --akasha-blue-glow: rgba(65, 105, 225, 0.4);
      --akasha-void: rgba(5, 8, 16, 0.7);
      --akasha-glass: rgba(10, 14, 31, 0.5);
    }

    @keyframes statusPulse {
      0%, 100% { box-shadow: 0 0 6px var(--akasha-gold-glow); }
      50% { box-shadow: 0 0 12px var(--akasha-gold-glow); }
    }

    #controls button {
      background: var(--akasha-glass);
      border: 1px solid rgba(196, 164, 65, 0.15);
      color: var(--akasha-gold-dim);
      border-radius: 24px;
      padding: 8px 20px;
      font-family: 'Cinzel Decorative', 'Cormorant Garamond', serif;
      font-size: 11px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      backdrop-filter: blur(12px);
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    #controls button:hover:not(:disabled) {
      background: rgba(196, 164, 65, 0.08);
      border-color: rgba(196, 164, 65, 0.35);
      color: var(--akasha-gold);
      box-shadow: 0 0 20px var(--akasha-gold-glow), 0 0 40px rgba(65, 105, 225, 0.15);
      text-shadow: 0 0 8px var(--akasha-gold-glow);
    }

    #controls button:active:not(:disabled) {
      transform: scale(0.97);
      box-shadow: 0 0 10px var(--akasha-gold-glow);
    }

    #controls button:disabled {
      opacity: 0.35;
      border-color: rgba(196, 164, 65, 0.08);
      cursor: default;
    }

    .controls-separator {
      width: 1px;
      height: 20px;
      background: rgba(196, 164, 65, 0.15);
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgba(180, 60, 60, 0.6);
      display: inline-block;
      margin-right: 6px;
      transition: background 0.3s;
    }

    .status-dot.connected {
      background: var(--akasha-gold);
      animation: statusPulse 2s ease-in-out infinite;
    }

    .status-label {
      color: var(--akasha-gold-dim);
      font-size: 11px;
      font-family: 'Cormorant Garamond', serif;
      letter-spacing: 0.1em;
      margin-left: auto;
      display: flex;
      align-items: center;
    }

    .library-wrapper {
      position: relative;
    }

    .library-dropdown {
      position: absolute;
      bottom: calc(100% + 12px);
      left: 50%;
      transform: translateX(-50%);
      width: 340px;
      max-height: 420px;
      background: var(--akasha-void);
      border: 1px solid rgba(196, 164, 65, 0.2);
      border-radius: 12px;
      backdrop-filter: blur(20px);
      box-shadow: 0 -8px 32px rgba(0, 0, 0, 0.5), 0 0 20px var(--akasha-gold-glow);
      display: flex;
      flex-direction: column;
      z-index: 100;
      overflow: hidden;
    }

    .library-save-section {
      display: flex;
      gap: 8px;
      padding: 12px;
      border-bottom: 1px solid rgba(196, 164, 65, 0.1);
    }

    .library-save-section input {
      flex: 1;
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.15);
      border-radius: 8px;
      padding: 6px 10px;
      color: var(--akasha-gold);
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      outline: none;
      transition: border-color 0.3s;
    }

    .library-save-section input::placeholder {
      color: var(--akasha-gold-dim);
      opacity: 0.5;
    }

    .library-save-section input:focus {
      border-color: rgba(196, 164, 65, 0.4);
    }

    .library-save-section button {
      padding: 6px 14px !important;
      font-size: 10px !important;
      border-radius: 8px !important;
    }

    .library-list {
      overflow-y: auto;
      flex: 1;
      padding: 4px 0;
    }

    .library-list::-webkit-scrollbar {
      width: 4px;
    }

    .library-list::-webkit-scrollbar-thumb {
      background: rgba(196, 164, 65, 0.2);
      border-radius: 2px;
    }

    .library-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      transition: background 0.2s;
    }

    .library-item:hover {
      background: rgba(196, 164, 65, 0.04);
    }

    .library-item-info {
      flex: 1;
      min-width: 0;
    }

    .library-item-name {
      font-weight: 700;
      color: var(--akasha-gold);
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .library-item-meta {
      color: var(--akasha-gold-dim);
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      opacity: 0.7;
    }

    .library-item-actions {
      display: flex;
      gap: 4px;
      flex-shrink: 0;
    }

    .library-item-actions button {
      padding: 4px 10px !important;
      font-size: 9px !important;
      border-radius: 6px !important;
    }

    .library-item-actions button.confirm-delete {
      border-color: rgba(200, 60, 60, 0.5) !important;
      color: rgba(200, 60, 60, 0.9) !important;
    }

    .library-item-actions button.confirm-delete:hover {
      background: rgba(200, 60, 60, 0.12) !important;
      box-shadow: 0 0 12px rgba(200, 60, 60, 0.2) !important;
    }

    .library-empty {
      text-align: center;
      padding: 20px;
      color: var(--akasha-gold-dim);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      opacity: 0.5;
    }
  `,document.head.appendChild(e);const n=document.createElement("button");n.textContent="Start Audio",n.addEventListener("click",async()=>{await vf(),n.textContent="Audio Ready",n.disabled=!0}),r.appendChild(n);const s=document.createElement("button");s.textContent="Play",s.addEventListener("click",()=>{t.onPlayPause(),s.textContent=t.isPlaying()?"Pause":"Play"}),r.appendChild(s);const i=document.createElement("button");i.textContent="Stop",i.addEventListener("click",()=>{t.onStop(),s.textContent="Play"}),r.appendChild(i);const o=document.createElement("span");o.className="controls-separator",r.appendChild(o);const a=document.createElement("button");a.textContent="Julia";const c=()=>{const x=t.getCurrentMode();a.textContent=Yo[x]??x,a.style.boxShadow="inset 0 0 10px rgba(65, 105, 225, 0.1)"};c(),a.addEventListener("click",()=>{t.onCycleMode(),c()}),r.appendChild(a);const l=document.createElement("span");l.className="controls-separator",r.appendChild(l);const h=document.createElement("span");h.className="library-wrapper";const u=document.createElement("button");u.textContent="Library";const d=document.createElement("div");d.className="library-dropdown",d.style.display="none";const p=document.createElement("div");p.className="library-save-section";const m=document.createElement("input");m.type="text",m.placeholder="Composition name...";const y=document.createElement("button");y.textContent="Save",y.addEventListener("click",()=>{const x=m.value.trim();x&&(t.onSave(x),m.value="")}),m.addEventListener("keydown",x=>{x.key==="Enter"&&y.click()}),p.appendChild(m),p.appendChild(y),d.appendChild(p);const g=document.createElement("div");g.className="library-list",d.appendChild(g);let f=[];function b(){if(g.innerHTML="",f.length===0){const x=document.createElement("div");x.className="library-empty",x.textContent="No saved compositions",g.appendChild(x);return}for(const x of f){const E=document.createElement("div");E.className="library-item";const A=document.createElement("div");A.className="library-item-info";const M=document.createElement("div");M.className="library-item-name",M.textContent=x.name;const I=document.createElement("div");I.className="library-item-meta",I.textContent=`${x.key.root} ${x.key.mode} · ${x.tempo} bpm · ${x.trackCount} tracks`,A.appendChild(M),A.appendChild(I);const N=document.createElement("div");N.className="library-item-actions";const P=document.createElement("button");P.textContent="Load",P.addEventListener("click",()=>{t.onLoad(x.name),d.style.display="none"});const V=document.createElement("button");V.textContent="Delete";let F=null;V.addEventListener("click",()=>{V.classList.contains("confirm-delete")?(t.onDelete(x.name),F&&clearTimeout(F)):(V.textContent="Sure?",V.classList.add("confirm-delete"),F=setTimeout(()=>{V.textContent="Delete",V.classList.remove("confirm-delete"),F=null},3e3))}),N.appendChild(P),N.appendChild(V),E.appendChild(A),E.appendChild(N),g.appendChild(E)}}b(),u.addEventListener("click",()=>{d.style.display!=="none"?d.style.display="none":(t.onListCompositions(),d.style.display="flex")}),document.addEventListener("mousedown",x=>{d.style.display!=="none"&&!h.contains(x.target)&&(d.style.display="none")}),h.appendChild(u),h.appendChild(d),r.appendChild(h);const w=document.createElement("span");w.className="controls-separator",r.appendChild(w);const k=document.createElement("button");k.textContent="Editor",k.addEventListener("click",()=>{var x;(x=t.onEditorOpen)==null||x.call(t)}),r.appendChild(k);const _=document.createElement("span");_.className="status-label";const C=document.createElement("span");C.className="status-dot",C.id="ws-status-dot",_.appendChild(C);const T=document.createElement("span");return T.textContent="Disconnected",T.id="ws-status-label",_.appendChild(T),r.appendChild(_),{setConnected(x){C.className=x?"status-dot connected":"status-dot",T.textContent=x?"Connected":"Disconnected"},updatePlayButton(x){s.textContent=x?"Pause":"Play"},updateCompositionList(x){f=x,b()},updateMode(x){a.textContent=Yo[x]??x,a.style.boxShadow="inset 0 0 10px rgba(65, 105, 225, 0.1)"}}}class Hf{constructor(){v(this,"container");v(this,"avatarElements",new Map);v(this,"visuals",{avatars:[],fractalInfluences:[]});v(this,"composition",null);v(this,"currentBeat",0);v(this,"lastBeatInt",-1);v(this,"trackIntensities",new Map);v(this,"audioRms",0);v(this,"audioBeatFlash",0);this.container=document.createElement("div"),this.container.id="agent-layer",this.container.style.cssText="position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:4;overflow:hidden;",document.body.appendChild(this.container),this.injectStyles()}injectStyles(){const t=document.createElement("style");t.textContent=`
      .agent-avatar {
        position: absolute;
        transform-origin: center;
        transition: opacity 0.3s ease;
        opacity: 0;
      }
      .agent-avatar.active {
        opacity: 1;
      }
      .agent-avatar .avatar-svg {
        width: 200px;
        height: 200px;
      }
      .agent-avatar .avatar-svg svg {
        width: 100%;
        height: 100%;
      }
      .agent-avatar .avatar-glow {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        border-radius: 50%;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.3s ease;
      }
      @keyframes breathe {
        0%, 100% { transform: translate(-50%, -50%) scale(1); }
        50% { transform: translate(-50%, -50%) scale(1.08); }
      }
      @keyframes orbit {
        0% { transform: translate(-50%, -50%) rotate(0deg) translateX(10px) rotate(0deg); }
        100% { transform: translate(-50%, -50%) rotate(360deg) translateX(10px) rotate(-360deg); }
      }
      @keyframes float {
        0%, 100% { transform: translate(-50%, -50%) translateY(0); }
        50% { transform: translate(-50%, -50%) translateY(-12px); }
      }
      @keyframes spin {
        0% { transform: translate(-50%, -50%) rotate(0deg); }
        100% { transform: translate(-50%, -50%) rotate(360deg); }
      }
      @keyframes pulse {
        0%, 100% { transform: translate(-50%, -50%) scale(1); }
        15% { transform: translate(-50%, -50%) scale(1.15); }
        30% { transform: translate(-50%, -50%) scale(1); }
      }
      @keyframes ripple-ring {
        0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0.8; }
        100% { transform: translate(-50%, -50%) scale(2.5); opacity: 0; }
      }
      .agent-avatar .ripple-effect {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 100px;
        height: 100px;
        border-radius: 50%;
        border: 2px solid currentColor;
        pointer-events: none;
        animation: ripple-ring 0.8s ease-out forwards;
      }
    `,document.head.appendChild(t)}updateVisuals(t){this.visuals=t,this.reconcileDOM()}updateComposition(t){this.composition=t}updateBeat(t){this.currentBeat=t}applyAudioAnalysis(t){this.audioRms=t.rms,t.isBeat&&(this.audioBeatFlash=Math.max(this.audioBeatFlash,t.beatStrength))}reconcileDOM(){const t=new Set(this.visuals.avatars.map(e=>e.trackId));for(const[e,n]of this.avatarElements)t.has(e)||(n.remove(),this.avatarElements.delete(e),this.trackIntensities.delete(e));for(const e of this.visuals.avatars){let n=this.avatarElements.get(e.trackId);n||(n=document.createElement("div"),n.className="agent-avatar",n.innerHTML='<div class="avatar-glow"></div><div class="avatar-svg"></div>',this.container.appendChild(n),this.avatarElements.set(e.trackId,n),this.trackIntensities.set(e.trackId,0)),this.updateAvatarElement(n,e)}}updateAvatarElement(t,e){var c;const n=e.position.x*100,s=e.position.y*100;t.style.left=`${n}%`,t.style.top=`${s}%`,t.style.transform=`translate(-50%, -50%) scale(${e.scale})`;const i=`hsl(${e.hueShift}, 80%, 70%)`;t.style.color=i;const o=t.querySelector(".avatar-svg");o&&(o.innerHTML=this.sanitizeSVG(e.svgContent));const a=t.querySelector(".avatar-glow");if(a&&(a.style.width="250px",a.style.height="250px",a.style.background=`radial-gradient(circle, ${i.replace("70%","50%")} 0%, transparent 70%)`),e.animation!=="none"&&e.animation!=="ripple"){let l;e.animation==="spin"?l="8s":e.animation==="orbit"?l="12s":e.animation==="pulse"?l=`${60/(((c=this.composition)==null?void 0:c.metadata.tempo)??120)}s`:l="4s",t.style.animation=`${e.animation} ${l} ease-in-out infinite`}else e.animation,t.style.animation="none"}sanitizeSVG(t){if(!t)return"";let e=t.replace(/<script[\s\S]*?<\/script>/gi,"");return e=e.replace(/\bon\w+\s*=\s*["'][^"']*["']/gi,""),e=e.replace(/javascript\s*:/gi,""),e}getTrackActivity(t){if(!this.composition)return{active:!1,avgVelocity:0,noteCount:0};const e=this.composition.tracks.find(o=>o.id===t);if(!e||e.muted)return{active:!1,avgVelocity:0,noteCount:0};const n=this.currentBeat;let s=0,i=0;for(const o of e.notes)n>=o.startBeat&&n<o.startBeat+o.duration&&(s+=o.velocity,i++);return i===0?{active:!1,avgVelocity:0,noteCount:0}:{active:!0,avgVelocity:s/i,noteCount:i}}deactivateAll(){for(const[t,e]of this.avatarElements){e.classList.remove("active"),e.style.filter="none";const n=e.querySelector(".avatar-glow");n&&(n.style.opacity="0")}this.trackIntensities.clear();for(const t of this.visuals.avatars)this.trackIntensities.set(t.trackId,0);this.audioBeatFlash=0,this.audioRms=0,this.currentBeat=0,this.lastBeatInt=-1}tick(){const t={juliaCDelta:[0,0],colorShiftDelta:0,zoomMultiplier:1},e=Math.floor(this.currentBeat),n=e>this.lastBeatInt;this.lastBeatInt=e;for(const s of this.visuals.avatars){const i=this.getTrackActivity(s.trackId),o=this.trackIntensities.get(s.trackId)??0;let a=0;i.active&&(a=i.avgVelocity/127*Math.min(1,.5+i.noteCount*.15));const c=o+(a-o)*.08;this.trackIntensities.set(s.trackId,c);const l=this.avatarElements.get(s.trackId);if(l){const u=c*(1+this.audioRms*.5),d=u>.05;l.classList.toggle("active",d);const p=l.querySelector(".avatar-glow");p&&(p.style.opacity=String(Math.min(1,u*.6+this.audioBeatFlash*.3)));const m=`hsl(${s.hueShift}, 80%, 60%)`,y=Math.round((u+this.audioBeatFlash*.5)*20);if(l.style.filter=u>.05?`drop-shadow(0 0 ${y}px ${m})`:"none",n&&s.animation==="ripple"&&c>.05){const g=document.createElement("div");g.className="ripple-effect",l.appendChild(g),g.addEventListener("animationend",()=>g.remove())}}const h=this.visuals.fractalInfluences.find(u=>u.trackId===s.trackId);if(h&&c>.01){const u=c*h.intensity;t.juliaCDelta[0]+=h.juliaCOffset[0]*u,t.juliaCDelta[1]+=h.juliaCOffset[1]*u,t.colorShiftDelta+=h.colorShiftOffset*u,t.zoomMultiplier*=1+(h.zoomFactor-1)*u}}return this.audioBeatFlash*=.85,t}}const Tn={cosmic:{texts:["ॐ","अद्वैत","माया","शक्ति","अहं ब्रह्मास्मि","तत् त्वम् असि","सत्-चित्-आनन्द"]},jazz:{texts:["GROOVE","Blue Note","SWING","Improv","Soul","Bebop","Vibe"],fontFamily:'"Georgia", serif'},electronic:{texts:["∞ LOOP","SYNTH","PULSE",">>> SIGNAL","DECODE","WAVEFORM","01001"],fontFamily:'"Courier New", monospace'},world:{texts:["RĀGA","Ritmo","Taal","ನಾದ","Mbira","音","Duende"]},"hip-hop":{texts:["FLOW","BARS","CYPHER","BEAT","REAL","GOLD","CROWN"],fontFamily:'"Impact", "Arial Black", sans-serif'},punk:{texts:["RAW","NOISE","DIY","REBEL","THRASH","BURN","LOUD"],fontFamily:'"Courier New", monospace'},gospel:{texts:["GLORY","Amen","GRACE","Hallelujah","LIGHT","Spirit","Praise"],fontFamily:'"Georgia", serif'},vaporwave:{texts:["ドリーム","美","リアル","感覚","永遠","カセット","夢"]},metal:{texts:["FORGE","STEEL","THUNDER","ABYSS","INFERNO","WRATH","VOID"],fontFamily:'"Impact", "Arial Black", sans-serif'},"dark-ambient":{texts:["Θ","Void","Silence","∞","Depth","Resonance","Eclipse"],fontFamily:'"Courier New", monospace'}},Yf={synthwave:"electronic",techno:"electronic","drum-and-bass":"electronic",rap:"hip-hop",trap:"hip-hop",blues:"jazz",soul:"jazz",garage:"punk","noise-rock":"punk",industrial:"metal",choir:"gospel",spiritual:"gospel","lo-fi":"vaporwave",chillwave:"vaporwave",folk:"world",raga:"world",latin:"world",drone:"dark-ambient",meditation:"dark-ambient",minimal:"dark-ambient",ambient:"cosmic",classical:"cosmic","new-age":"cosmic",downtempo:"cosmic",experimental:"cosmic",pop:"cosmic"};function Qf(r){for(const t of r)if(Tn[t])return Tn[t];for(const t of r){const e=Yf[t];if(e&&Tn[e])return Tn[e]}return Tn.cosmic}class Zf{constructor(){v(this,"elements",[]);v(this,"composition",null);v(this,"currentBeat",0);v(this,"globalIntensity",0);v(this,"omIntensity",0);v(this,"brahmasmiGlow",0);v(this,"themeGlowColor",null);v(this,"themePrimaryColor",null);const t=document.getElementById("sanskrit-overlay");t&&(this.elements=Array.from(t.querySelectorAll(".sanskrit-text")))}updateComposition(t){this.composition=t}updateBeat(t){this.currentBeat=t}setTheme(t){const e=ln.get(t);if(!e)return;const n=Qf(e.suggestedGenres);for(let o=0;o<this.elements.length&&o<n.texts.length;o++)this.elements[o].textContent=n.texts[o],this.elements[o].style.fontFamily=n.fontFamily||"";let s=[1,1,1],i=0;for(const o of e.palette){const a=o.color[0]*.299+o.color[1]*.587+o.color[2]*.114;a>i&&(i=a,s=o.color)}this.themePrimaryColor=s,this.themeGlowColor=[...e.glowColor];for(const o of this.elements){const a=Math.round(s[0]*255),c=Math.round(s[1]*255),l=Math.round(s[2]*255);o.style.color=`rgb(${a}, ${c}, ${l})`}}tick(t){if(!this.composition||this.elements.length===0)return;const e=this.composition.tracks,n=this.currentBeat,s=this.composition.metadata.timeSignature.numerator;let i=0,o=0,a=0,c=!0;for(const y of e){if(y.muted)continue;a++;let g=0,f=0;for(const b of y.notes)n>=b.startBeat&&n<b.startBeat+b.duration&&(g+=b.velocity,f++);f>0?(o++,i+=g/f):c=!1}const l=o>0?i/o:0,h=o>0?l/127:0;this.globalIntensity+=(h-this.globalIntensity)*.08;const u=l/127;this.omIntensity+=(u-this.omIntensity)*.08;const d=this.elements[0];if(d){const y=.15+this.omIntensity*.85,g=n%s,b=(g<.2||s>=4&&Math.abs(g-2)<.2)&&this.omIntensity>.1?1.05:1;d.style.filter=`brightness(${y.toFixed(2)})`,d.style.setProperty("--beat-scale",String(b)),this.applyColorShadow(d,t,this.omIntensity*.8)}const p=a>1&&c?1:0;this.brahmasmiGlow+=(p-this.brahmasmiGlow)*.08;const m=this.elements[4];if(m){const y=this.brahmasmiGlow;if(y>.05){let g=255,f=215,b=0;this.themePrimaryColor&&(g=Math.round(this.themePrimaryColor[0]*255),f=Math.round(this.themePrimaryColor[1]*255),b=Math.round(this.themePrimaryColor[2]*255));const w=`0 0 30px rgba(${g}, ${f}, ${b}, ${(y*.6).toFixed(2)}), 0 0 60px rgba(${g}, ${f}, ${b}, ${(y*.3).toFixed(2)})`;m.style.textShadow=w}this.applyColorShadow(m,t,y*.5)}for(let y=1;y<this.elements.length;y++){if(y===4)continue;const g=this.elements[y];if(!g)continue;const f=.6+this.globalIntensity*.4;g.style.filter=`brightness(${f.toFixed(2)})`,this.applyColorShadow(g,t,this.globalIntensity*.3)}}applyColorShadow(t,e,n){if(n<.01)return;const i=`hsla(${((e*360%360+360)%360).toFixed(0)}, 70%, 55%, ${(n*.5).toFixed(2)})`;let o,a;if(this.themeGlowColor){const c=Math.round(this.themeGlowColor[0]*255),l=Math.round(this.themeGlowColor[1]*255),h=Math.round(this.themeGlowColor[2]*255);o=`rgba(${c}, ${l}, ${h}, 0.7)`,a=`rgba(${c}, ${l}, ${h}, ${(n*.25).toFixed(2)})`}else o="rgba(196, 164, 65, 0.7)",a=`rgba(65, 105, 225, ${(n*.25).toFixed(2)})`;t.style.textShadow=`0 0 20px ${i}, 0 0 50px ${o}, 0 0 80px ${a}`}}const Kf={piano:"🎹",strings:"🎻",bass:"🎸",synth:"🎶",drums:"🥁",cello:"🎻",flute:"🎵",choir:"🎤",subbass:"🔊",wobble:"🌊"};class Jf{constructor(){v(this,"panel");v(this,"toggleBtn");v(this,"trackList");v(this,"isOpen",!1);v(this,"muteCallbacks",[]);v(this,"volumeCallbacks",[]);v(this,"composition",null);this.injectStyles(),this.toggleBtn=document.createElement("button"),this.toggleBtn.id="mixer-toggle",this.toggleBtn.innerHTML="♫",this.toggleBtn.title="Toggle Mixer",this.toggleBtn.addEventListener("click",()=>this.toggle()),document.body.appendChild(this.toggleBtn),this.panel=document.createElement("div"),this.panel.id="mixer-panel";const t=document.createElement("div");t.className="mixer-header",t.textContent="Mixer",this.panel.appendChild(t),this.trackList=document.createElement("div"),this.trackList.className="mixer-tracks",this.panel.appendChild(this.trackList),document.body.appendChild(this.panel)}injectStyles(){const t=document.createElement("style");t.textContent=`
      #mixer-toggle {
        position: fixed;
        right: 0;
        top: 50%;
        transform: translateY(-50%);
        z-index: 11;
        width: 28px;
        height: 64px;
        background: rgba(5, 8, 16, 0.7);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(196, 164, 65, 0.12);
        border-right: none;
        border-radius: 8px 0 0 8px;
        color: rgba(196, 164, 65, 0.6);
        font-size: 14px;
        cursor: pointer;
        font-family: 'Cormorant Garamond', serif;
        transition: background 0.2s, color 0.2s;
        padding: 0;
        line-height: 64px;
        text-align: center;
      }
      #mixer-toggle:hover {
        background: rgba(5, 8, 16, 0.85);
        color: rgba(196, 164, 65, 0.9);
      }
      #mixer-panel {
        position: fixed;
        right: 0;
        top: 0;
        width: 260px;
        height: 100%;
        z-index: 10;
        background: rgba(5, 8, 16, 0.6);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border-left: 1px solid rgba(196, 164, 65, 0.12);
        box-shadow: -4px 0 40px rgba(26, 58, 138, 0.15), inset 1px 0 0 rgba(255, 255, 255, 0.05);
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.7);
        transform: translateX(100%);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      #mixer-panel.open {
        transform: translateX(0);
      }
      .mixer-header {
        padding: 20px 20px 12px;
        font-size: 1.1rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.7);
        border-bottom: 1px solid rgba(196, 164, 65, 0.08);
      }
      .mixer-tracks {
        flex: 1;
        overflow-y: auto;
        padding: 8px 0;
      }
      .mixer-track {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 16px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.03);
        transition: background 0.2s;
      }
      .mixer-track:hover {
        background: rgba(255, 255, 255, 0.02);
      }
      .mixer-track-icon {
        font-size: 18px;
        width: 26px;
        text-align: center;
        flex-shrink: 0;
      }
      .mixer-track-info {
        flex: 1;
        min-width: 0;
      }
      .mixer-track-name {
        font-size: 0.85rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        color: rgba(255, 255, 255, 0.8);
      }
      .mixer-track-instrument {
        font-size: 0.7rem;
        color: rgba(255, 255, 255, 0.35);
        text-transform: capitalize;
      }
      .mixer-track-controls {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      .mixer-mute-btn {
        width: 26px;
        height: 22px;
        border: 1px solid rgba(196, 164, 65, 0.15);
        border-radius: 4px;
        background: transparent;
        color: rgba(255, 255, 255, 0.5);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.65rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        padding: 0;
        line-height: 22px;
        text-align: center;
      }
      .mixer-mute-btn:hover {
        border-color: rgba(196, 164, 65, 0.4);
        color: rgba(255, 255, 255, 0.8);
      }
      .mixer-mute-btn.muted {
        background: rgba(220, 50, 50, 0.3);
        border-color: rgba(220, 50, 50, 0.5);
        color: rgba(255, 100, 100, 0.9);
      }
      .mixer-volume {
        width: 60px;
        height: 4px;
        -webkit-appearance: none;
        appearance: none;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
      }
      .mixer-volume::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
        cursor: pointer;
        transition: background 0.2s;
      }
      .mixer-volume::-webkit-slider-thumb:hover {
        background: rgba(196, 164, 65, 1);
      }
      .mixer-volume::-moz-range-thumb {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
        border: none;
        cursor: pointer;
      }
    `,document.head.appendChild(t)}toggle(){this.isOpen=!this.isOpen,this.panel.classList.toggle("open",this.isOpen)}updateComposition(t){this.composition=t,this.rebuildTrackList(t.tracks)}rebuildTrackList(t){if(this.trackList.innerHTML="",t.length===0){const e=document.createElement("div");e.style.cssText="padding: 20px 16px; color: rgba(255,255,255,0.3); font-size: 0.8rem; text-align: center;",e.textContent="No tracks",this.trackList.appendChild(e);return}for(const e of t){const n=document.createElement("div");n.className="mixer-track",n.dataset.trackId=e.id;const s=document.createElement("div");s.className="mixer-track-icon",s.textContent=Kf[e.instrument]??"🎵",n.appendChild(s);const i=document.createElement("div");i.className="mixer-track-info";const o=document.createElement("div");o.className="mixer-track-name",o.textContent=e.name,i.appendChild(o);const a=document.createElement("div");a.className="mixer-track-instrument",a.textContent=e.instrument,i.appendChild(a),n.appendChild(i);const c=document.createElement("div");c.className="mixer-track-controls";const l=document.createElement("button");l.className="mixer-mute-btn"+(e.muted?" muted":""),l.textContent="M",l.title=e.muted?"Unmute":"Mute",l.addEventListener("click",()=>{const u=!e.muted;this.muteCallbacks.forEach(d=>d(e.id,u))}),c.appendChild(l);const h=document.createElement("input");h.type="range",h.className="mixer-volume",h.min="0",h.max="1",h.step="0.01",h.value=String(e.volume),h.title=`Volume: ${Math.round(e.volume*100)}%`,h.addEventListener("input",()=>{const u=parseFloat(h.value);h.title=`Volume: ${Math.round(u*100)}%`,this.volumeCallbacks.forEach(d=>d(e.id,u))}),c.appendChild(h),n.appendChild(c),this.trackList.appendChild(n)}}onMuteChange(t){this.muteCallbacks.push(t)}onVolumeChange(t){this.volumeCallbacks.push(t)}}var tm=`precision highp float;

uniform sampler2D u_particles;
uniform vec2 u_resolution;
uniform float u_dt;
uniform float u_time;
uniform float u_audioBass;
uniform float u_audioEnergy;
uniform vec2 u_gravity;
uniform float u_damping;
uniform float u_turbulence;

uniform vec4 u_bands;     
uniform vec4 u_bandsHigh; 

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

  
  if (uv.y < 0.5) {
    
    vec4 data = texture2D(u_particles, uv);
    vec2 pos = data.rg;
    vec2 vel = data.ba;

    
    vec2 metaUV = vec2(uv.x, uv.y + 0.5);
    vec4 meta = texture2D(u_particles, metaUV);
    float life = meta.r;

    if (life <= 0.0) {
      gl_FragColor = data; 
      return;
    }

    
    vel += u_gravity * u_dt;
    vel *= u_damping;

    
    vec2 curl = curlNoise(pos * 3.0 + u_time * 0.1);
    vel += curl * u_turbulence * u_dt;

    
    vec2 toCenter = vec2(0.5) - pos;
    float distToCenter = length(toCenter);
    vec2 dirToCenter = distToCenter > 0.001 ? toCenter / distToCenter : vec2(0.0);

    
    vel += dirToCenter * u_bands.x * 0.8 * u_dt;

    
    vel += toCenter * u_bands.y * 0.5 * u_dt;

    
    vec2 orbital = vec2(-dirToCenter.y, dirToCenter.x);
    vel += orbital * u_bands.z * 0.4 * u_dt;

    
    vec2 curl2 = curlNoise(pos * 5.0 + u_time * 0.2);
    vel += curl2 * u_bands.w * 0.3 * u_dt;

    
    vec2 curl3 = curlNoise(pos * 8.0 + u_time * 0.5);
    vel += curl3 * u_bandsHigh.x * 0.4 * u_dt;

    
    vel -= dirToCenter * u_bandsHigh.y * 0.6 * u_dt;

    
    float sparkle = hash(pos + u_time) * 2.0 - 1.0;
    float sparkle2 = hash(pos.yx + u_time * 1.3) * 2.0 - 1.0;
    vel += vec2(sparkle, sparkle2) * u_bandsHigh.z * 0.3 * u_dt;

    
    vel += vec2(0.0, 1.0) * u_bandsHigh.w * 0.5 * u_dt;

    
    pos += vel * u_dt;

    
    pos = fract(pos);

    gl_FragColor = vec4(pos, vel);
  } else {
    
    vec4 meta = texture2D(u_particles, uv);
    float life = meta.r - u_dt / max(meta.g, 0.1);
    gl_FragColor = vec4(max(life, 0.0), meta.g, meta.b, meta.a);
  }
}`,em=`attribute float a_index;

uniform sampler2D u_particles;
uniform vec2 u_texSize;
uniform float u_pointScale;

varying float v_life;
varying float v_instrument;
varying float v_size;

void main() {
  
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

  
  vec2 clipPos = pos * 2.0 - 1.0;

  gl_Position = vec4(clipPos, 0.0, 1.0);
  gl_PointSize = size * u_pointScale * v_life; 

  
  if (life <= 0.0) {
    gl_Position = vec4(-2.0, -2.0, 0.0, 1.0);
    gl_PointSize = 0.0;
  }
}`,nm=`precision highp float;

varying float v_life;
varying float v_instrument;
varying float v_size;

uniform vec3 u_baseColor;
uniform float u_time;

void main() {
  vec2 center = gl_PointCoord - 0.5;
  float dist = length(center);

  
  float alpha = smoothstep(0.5, 0.2, dist);
  alpha *= v_life; 

  
  float glow = exp(-dist * 4.0) * 0.5;
  alpha += glow * v_life;

  if (alpha < 0.01) discard;

  
  vec3 color = u_baseColor;
  color += 0.2 * sin(v_instrument * 2.399 + u_time);
  color *= 0.7 + 0.3 * v_life; 

  gl_FragColor = vec4(color * alpha, alpha);
}`;const sm=`
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`,qe=128,Ue=128,ls=qe*Ue;class im{constructor(t){v(this,"gl");v(this,"initialized",!1);v(this,"enabled",!0);v(this,"intensityScale",1);v(this,"fbos",[]);v(this,"textures",[]);v(this,"pingPong",0);v(this,"simProg",null);v(this,"renderProg",null);v(this,"quadBuffer",null);v(this,"indexBuffer",null);v(this,"spawnQueue",[]);v(this,"nextFreeSlot",0);v(this,"hasFloatTexture",!1);this.gl=t}init(){if(this.initialized)return;const t=this.gl,e=t.getExtension("OES_texture_float");this.hasFloatTexture=e!==null,this.hasFloatTexture&&t.getExtension("OES_texture_float_linear");const n=qe,s=Ue*2;for(let o=0;o<2;o++){const a=t.createTexture();if(t.bindTexture(t.TEXTURE_2D,a),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),this.hasFloatTexture){const h=new Float32Array(n*s*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,s,0,t.RGBA,t.FLOAT,h)}else{const h=new Uint8Array(n*s*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,s,0,t.RGBA,t.UNSIGNED_BYTE,h)}const c=t.createFramebuffer();if(t.bindFramebuffer(t.FRAMEBUFFER,c),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,a,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE&&(console.warn("[ParticleSystem] FBO incomplete with float textures, falling back to UNSIGNED_BYTE"),this.hasFloatTexture)){this.hasFloatTexture=!1;const h=new Uint8Array(n*s*4);t.bindTexture(t.TEXTURE_2D,a),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,s,0,t.RGBA,t.UNSIGNED_BYTE,h),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,a,0)}this.textures.push(a),this.fbos.push(c)}if(!this.hasFloatTexture&&this.textures.length===2){const o=this.textures[1];if(t.bindTexture(t.TEXTURE_2D,o),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE){const c=new Uint8Array(n*s*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,s,0,t.RGBA,t.UNSIGNED_BYTE,c)}}t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.simProg=this.compileProgram(sm,tm,["u_particles","u_resolution","u_dt","u_time","u_audioBass","u_audioEnergy","u_gravity","u_damping","u_turbulence","u_bands","u_bandsHigh"]),this.renderProg=this.compileProgram(em,nm,["u_particles","u_texSize","u_pointScale","u_baseColor","u_time"]),this.quadBuffer=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.quadBuffer),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW),this.indexBuffer=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.indexBuffer);const i=new Float32Array(ls);for(let o=0;o<ls;o++)i[o]=o;t.bufferData(t.ARRAY_BUFFER,i,t.STATIC_DRAW),t.bindBuffer(t.ARRAY_BUFFER,null),this.pingPong=0,this.nextFreeSlot=0,this.initialized=!0}setEnabled(t){this.enabled=t}setIntensity(t){this.intensityScale=Math.max(0,Math.min(2,t))}isEnabled(){return this.enabled}getIntensity(){return this.intensityScale}createShader(t,e){const n=this.gl,s=n.createShader(t);if(n.shaderSource(s,e),n.compileShader(s),!n.getShaderParameter(s,n.COMPILE_STATUS)){const i=n.getShaderInfoLog(s);throw n.deleteShader(s),new Error(`[ParticleSystem] Shader compile error: ${i}`)}return s}compileProgram(t,e,n){const s=this.gl,i=this.createShader(s.VERTEX_SHADER,t),o=this.createShader(s.FRAGMENT_SHADER,e),a=s.createProgram();if(s.attachShader(a,i),s.attachShader(a,o),s.linkProgram(a),s.deleteShader(i),s.deleteShader(o),!s.getProgramParameter(a,s.LINK_STATUS)){const l=s.getProgramInfoLog(a);throw s.deleteProgram(a),new Error(`[ParticleSystem] Program link error: ${l}`)}const c={};for(const l of n)c[l]=s.getUniformLocation(a,l);return{program:a,uniforms:c}}spawn(t){if(this.enabled)if(this.intensityScale<1&&t.length>1){const e=Math.max(1,Math.round(t.length*this.intensityScale));this.spawnQueue.push(...t.slice(0,e))}else if(this.intensityScale>1){this.spawnQueue.push(...t);const e=Math.round(t.length*(this.intensityScale-1));for(let n=0;n<e&&n<t.length;n++)this.spawnQueue.push(t[n])}else this.spawnQueue.push(...t)}processSpawns(){if(this.spawnQueue.length===0||!this.initialized)return;const t=this.gl,e=this.pingPong,n=this.textures[e];t.bindTexture(t.TEXTURE_2D,n);for(const s of this.spawnQueue){const i=this.nextFreeSlot;this.nextFreeSlot=(this.nextFreeSlot+1)%ls;const o=i%qe,a=Math.floor(i/qe);if(this.hasFloatTexture){const c=new Float32Array([s.x,s.y,s.vx,s.vy]);t.texSubImage2D(t.TEXTURE_2D,0,o,a,1,1,t.RGBA,t.FLOAT,c);const l=new Float32Array([s.life,s.life,s.instrumentIndex/17,s.size/20]);t.texSubImage2D(t.TEXTURE_2D,0,o,a+Ue,1,1,t.RGBA,t.FLOAT,l)}else{const c=new Uint8Array([Math.round(s.x*255),Math.round(s.y*255),Math.round((s.vx+1)*.5*255),Math.round((s.vy+1)*.5*255)]);t.texSubImage2D(t.TEXTURE_2D,0,o,a,1,1,t.RGBA,t.UNSIGNED_BYTE,c);const l=new Uint8Array([Math.round(Math.min(1,s.life/5)*255),Math.round(Math.min(1,s.life/5)*255),Math.round(s.instrumentIndex/17*255),Math.round(Math.min(1,s.size/20)*255)]);t.texSubImage2D(t.TEXTURE_2D,0,o,a+Ue,1,1,t.RGBA,t.UNSIGNED_BYTE,l)}}t.bindTexture(t.TEXTURE_2D,null),this.spawnQueue=[]}simulate(t,e,n,s,i,o){if(!this.initialized||!this.simProg)return;this.processSpawns();const a=this.gl,c=this.pingPong,l=1-this.pingPong,h=a.getParameter(a.FRAMEBUFFER_BINDING);a.bindFramebuffer(a.FRAMEBUFFER,this.fbos[l]),a.viewport(0,0,qe,Ue*2),a.useProgram(this.simProg.program),a.bindBuffer(a.ARRAY_BUFFER,this.quadBuffer);const u=a.getAttribLocation(this.simProg.program,"a_position");a.enableVertexAttribArray(u),a.vertexAttribPointer(u,2,a.FLOAT,!1,0,0),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,this.textures[c]);const d=this.simProg.uniforms;a.uniform1i(d.u_particles,0),a.uniform2f(d.u_resolution,qe,Ue*2),a.uniform1f(d.u_dt,Math.min(t,.05)),a.uniform1f(d.u_time,e),a.uniform1f(d.u_audioBass,n),a.uniform1f(d.u_audioEnergy,s),a.uniform2f(d.u_gravity,0,-.5),a.uniform1f(d.u_damping,.98),a.uniform1f(d.u_turbulence,i*.3),o&&o.length>=8?(a.uniform4f(d.u_bands,o[0],o[1],o[2],o[3]),a.uniform4f(d.u_bandsHigh,o[4],o[5],o[6],o[7])):(a.uniform4f(d.u_bands,n,n*.8,i*.5,i),a.uniform4f(d.u_bandsHigh,0,0,0,0)),a.disable(a.BLEND),a.drawArrays(a.TRIANGLES,0,6),this.pingPong=l,a.bindFramebuffer(a.FRAMEBUFFER,h)}render(t,e,n,s,i){if(!this.initialized||!this.renderProg||!this.enabled)return;const o=this.gl,a=o.getParameter(o.BLEND),c=o.getParameter(o.BLEND_SRC_RGB),l=o.getParameter(o.BLEND_DST_RGB);o.bindFramebuffer(o.FRAMEBUFFER,t),o.viewport(0,0,e,n),o.useProgram(this.renderProg.program),o.bindBuffer(o.ARRAY_BUFFER,this.indexBuffer);const h=o.getAttribLocation(this.renderProg.program,"a_index");o.enableVertexAttribArray(h),o.vertexAttribPointer(h,1,o.FLOAT,!1,0,0),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,this.textures[this.pingPong]);const u=this.renderProg.uniforms;o.uniform1i(u.u_particles,0),o.uniform2f(u.u_texSize,qe,Ue),o.uniform1f(u.u_pointScale,Math.min(e,n)/400),o.uniform3f(u.u_baseColor,i[0],i[1],i[2]),o.uniform1f(u.u_time,s),o.enable(o.BLEND),o.blendFunc(o.SRC_ALPHA,o.ONE),o.drawArrays(o.POINTS,0,ls),a?(o.enable(o.BLEND),o.blendFunc(c,l)):o.disable(o.BLEND),o.disableVertexAttribArray(h)}destroy(){if(!this.initialized)return;const t=this.gl;for(const e of this.fbos)t.deleteFramebuffer(e);for(const e of this.textures)t.deleteTexture(e);this.quadBuffer&&t.deleteBuffer(this.quadBuffer),this.indexBuffer&&t.deleteBuffer(this.indexBuffer),this.simProg&&t.deleteProgram(this.simProg.program),this.renderProg&&t.deleteProgram(this.renderProg.program),this.fbos=[],this.textures=[],this.quadBuffer=null,this.indexBuffer=null,this.simProg=null,this.renderProg=null,this.spawnQueue=[],this.initialized=!1}}const om={piano:{spawnCount:15,life:2,size:[3,8],speed:.15,gravity:.02,damping:.985,color:[1,.95,.8],colorVariance:.1,shape:"diamond",trail:.3},strings:{spawnCount:8,life:4,size:[2,5],speed:.06,gravity:0,damping:.995,color:[.7,.4,.9],colorVariance:.15,shape:"circle",trail:.8},bass:{spawnCount:8,life:1,size:[6,14],speed:.2,gravity:.08,damping:.96,color:[.2,.3,.9],colorVariance:.1,shape:"circle",trail:.1},synth:{spawnCount:25,life:2,size:[2,6],speed:.2,gravity:.01,damping:.98,color:[.3,.9,.8],colorVariance:.3,shape:"spark",trail:.4},drums:{spawnCount:40,life:.5,size:[2,8],speed:.4,gravity:.05,damping:.95,color:[1,.5,.2],colorVariance:.2,shape:"spark",trail:0},organ:{spawnCount:6,life:5,size:[4,10],speed:.03,gravity:0,damping:.998,color:[.9,.7,.4],colorVariance:.1,shape:"circle",trail:.5},bells:{spawnCount:10,life:3.5,size:[2,5],speed:.08,gravity:-.005,damping:.993,color:[.9,.95,1],colorVariance:.1,shape:"star",trail:.6},pluck:{spawnCount:15,life:1,size:[2,5],speed:.25,gravity:.03,damping:.97,color:[.4,.9,.3],colorVariance:.15,shape:"spark",trail:.2},pad:{spawnCount:6,life:5,size:[5,12],speed:.02,gravity:0,damping:.999,color:[.8,.5,.9],colorVariance:.2,shape:"circle",trail:.7},lead:{spawnCount:20,life:1.8,size:[2,6],speed:.22,gravity:.01,damping:.98,color:[1,.9,.3],colorVariance:.2,shape:"spark",trail:.7},brass:{spawnCount:12,life:2,size:[4,9],speed:.18,gravity:.02,damping:.985,color:[1,.8,.3],colorVariance:.1,shape:"circle",trail:.3},woodwind:{spawnCount:8,life:2.5,size:[2,5],speed:.08,gravity:-.003,damping:.99,color:[.3,.8,.6],colorVariance:.15,shape:"circle",trail:.4},marimba:{spawnCount:12,life:1.2,size:[3,7],speed:.2,gravity:.04,damping:.975,color:[.9,.65,.3],colorVariance:.1,shape:"diamond",trail:.2},harp:{spawnCount:8,life:3.5,size:[2,5],speed:.06,gravity:-.005,damping:.995,color:[.7,.8,1],colorVariance:.15,shape:"star",trail:.8},guitar:{spawnCount:14,life:1.8,size:[3,7],speed:.18,gravity:.025,damping:.98,color:[1,.6,.2],colorVariance:.15,shape:"spark",trail:.3},sitar:{spawnCount:12,life:2.5,size:[2,6],speed:.12,gravity:.01,damping:.99,color:[1,.75,.3],colorVariance:.2,shape:"spark",trail:.7},kalimba:{spawnCount:8,life:2,size:[2,4],speed:.1,gravity:-.002,damping:.99,color:[.4,.9,.95],colorVariance:.15,shape:"star",trail:.4},cello:{spawnCount:10,life:3.5,size:[3,7],speed:.08,gravity:.01,damping:.993,color:[.6,.35,.2],colorVariance:.12,shape:"circle",trail:.5},flute:{spawnCount:10,life:2.5,size:[2,5],speed:.1,gravity:-.008,damping:.99,color:[.7,.85,1],colorVariance:.12,shape:"star",trail:.4},choir:{spawnCount:6,life:5,size:[4,10],speed:.03,gravity:0,damping:.998,color:[.95,.7,.6],colorVariance:.15,shape:"circle",trail:.8},subbass:{spawnCount:6,life:1,size:[6,12],speed:.15,gravity:.12,damping:.955,color:[.15,.1,.6],colorVariance:.1,shape:"circle",trail:.1},wobble:{spawnCount:20,life:1.5,size:[2,7],speed:.25,gravity:.03,damping:.97,color:[.3,1,.4],colorVariance:.25,shape:"spark",trail:.3}},rm=["piano","strings","bass","synth","drums","organ","bells","pluck","pad","lead","brass","woodwind","marimba","harp","guitar","sitar","kalimba","cello","flute","choir","subbass","wobble"];class am{constructor(){v(this,"pendingSpawns",[]);v(this,"trackInstruments",new Map)}updateTracks(t){this.trackInstruments.clear();for(const e of t)this.trackInstruments.set(e.id,e.instrument)}emitNote(t){const e=this.trackInstruments.get(t.trackId);if(!e)return;const n=om[e],s=rm.indexOf(e),i=t.pitch/127*.8+.1,o=.3+Math.random()*.4,a=t.velocity/127;for(let c=0;c<n.spawnCount;c++){const l=Math.random()*Math.PI*2,h=n.speed*a*(.5+Math.random()*.5);this.pendingSpawns.push({x:i+(Math.random()-.5)*.05,y:o+(Math.random()-.5)*.05,vx:Math.cos(l)*h,vy:Math.sin(l)*h,life:n.life*(.7+Math.random()*.6),size:n.size[0]+Math.random()*(n.size[1]-n.size[0]),instrumentIndex:s,color:[Math.max(0,Math.min(1,n.color[0]+(Math.random()-.5)*n.colorVariance)),Math.max(0,Math.min(1,n.color[1]+(Math.random()-.5)*n.colorVariance)),Math.max(0,Math.min(1,n.color[2]+(Math.random()-.5)*n.colorVariance))]})}}drainSpawns(){const t=this.pendingSpawns;return this.pendingSpawns=[],t}}class cm{constructor(t){v(this,"container");v(this,"titleEl");v(this,"fillEl");v(this,"glowEl");v(this,"currentTimeEl");v(this,"totalTimeEl");v(this,"progressWrapper");v(this,"trackEl");v(this,"totalBeats",0);v(this,"totalSeconds",0);v(this,"tempo",120);v(this,"seekCallbacks",[]);v(this,"dragging",!1);v(this,"activePointerId",null);v(this,"onPointerDown",t=>{t.button===0&&(this.dragging=!0,this.activePointerId=t.pointerId,this.progressWrapper.setPointerCapture(t.pointerId),this.seekFromClientX(t.clientX))});v(this,"onPointerMove",t=>{!this.dragging||this.activePointerId!==t.pointerId||this.seekFromClientX(t.clientX)});v(this,"onPointerEnd",t=>{this.activePointerId===t.pointerId&&(this.dragging=!1,this.activePointerId=null,this.progressWrapper.hasPointerCapture(t.pointerId)&&this.progressWrapper.releasePointerCapture(t.pointerId))});this.container=t,this.injectStyles(),this.titleEl=document.createElement("div"),this.titleEl.className="np-title",t.appendChild(this.titleEl),this.progressWrapper=document.createElement("div"),this.progressWrapper.className="np-progress-wrapper";const e=document.createElement("div");e.className="np-times",this.currentTimeEl=document.createElement("span"),this.currentTimeEl.textContent="0:00",this.totalTimeEl=document.createElement("span"),this.totalTimeEl.textContent="0:00",e.appendChild(this.currentTimeEl),e.appendChild(this.totalTimeEl),this.trackEl=document.createElement("div"),this.trackEl.className="np-track",this.fillEl=document.createElement("div"),this.fillEl.className="np-fill",this.glowEl=document.createElement("div"),this.glowEl.className="np-glow",this.trackEl.appendChild(this.fillEl),this.trackEl.appendChild(this.glowEl),this.progressWrapper.appendChild(this.trackEl),this.progressWrapper.appendChild(e),t.appendChild(this.progressWrapper),this.setupSeekInteraction()}injectStyles(){const t=document.createElement("style");t.textContent=`
      #now-playing {
        position: fixed;
        bottom: 76px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        opacity: 0;
        transition: opacity 0.6s ease;
        pointer-events: none;
      }

      #now-playing.visible {
        opacity: 1;
        pointer-events: auto;
      }

      .np-title {
        font-family: 'Cinzel Decorative', serif;
        font-size: 13px;
        font-weight: 400;
        color: rgba(196, 164, 65, 0.75);
        letter-spacing: 0.2em;
        text-transform: uppercase;
        max-width: 400px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-align: center;
        text-shadow: 0 0 12px rgba(196, 164, 65, 0.2);
      }

      .np-progress-wrapper {
        width: 320px;
        cursor: pointer;
        padding: 4px 0;
        touch-action: none;
      }

      .np-track {
        position: relative;
        width: 100%;
        height: 2px;
        background: rgba(196, 164, 65, 0.12);
        border-radius: 1px;
      }

      .np-fill {
        position: absolute;
        top: 0;
        left: 0;
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, rgba(196, 164, 65, 0.4), rgba(196, 164, 65, 0.8));
        border-radius: 1px;
        transition: width 0.05s linear;
      }

      .np-glow {
        position: absolute;
        top: 50%;
        left: 0%;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.9);
        box-shadow: 0 0 8px rgba(196, 164, 65, 0.5);
        transform: translate(-50%, -50%);
        opacity: 0;
        transition: opacity 0.3s ease;
      }

      #now-playing.playing .np-glow,
      .np-progress-wrapper:hover .np-glow {
        opacity: 1;
      }

      .np-progress-wrapper:hover .np-track {
        height: 3px;
      }

      .np-times {
        display: flex;
        justify-content: space-between;
        margin-top: 4px;
        font-family: 'Cormorant Garamond', serif;
        font-size: 11px;
        font-variant-numeric: tabular-nums;
        color: rgba(196, 164, 65, 0.4);
        letter-spacing: 0.05em;
      }
    `,document.head.appendChild(t)}setupSeekInteraction(){this.progressWrapper.addEventListener("pointerdown",this.onPointerDown),this.progressWrapper.addEventListener("pointermove",this.onPointerMove),this.progressWrapper.addEventListener("pointerup",this.onPointerEnd),this.progressWrapper.addEventListener("pointercancel",this.onPointerEnd)}seekFromClientX(t){if(this.totalBeats<=0)return;const e=this.trackEl.getBoundingClientRect(),s=Math.max(0,Math.min(1,(t-e.left)/e.width))*this.totalBeats+1;this.seekCallbacks.forEach(i=>i(s)),this.updateProgress(s)}formatTime(t){const e=Math.max(0,Math.floor(t)),n=Math.floor(e/60),s=e%60;return`${n}:${s.toString().padStart(2,"0")}`}setComposition(t){var s;const e=((s=t.metadata)==null?void 0:s.title)||`${t.metadata.key.root} ${t.metadata.key.mode}`;this.titleEl.textContent=e;let n=0;for(const i of t.tracks)for(const o of i.notes){const a=o.startBeat+o.duration;a>n&&(n=a)}if(t.sections)for(const i of t.sections)i.endBeat>n&&(n=i.endBeat);this.totalBeats=n,this.tempo=t.metadata.tempo,this.totalSeconds=this.totalBeats>0?this.totalBeats/this.tempo*60:0,this.totalTimeEl.textContent=this.formatTime(this.totalSeconds),this.container.classList.add("visible")}updateProgress(t){if(this.totalBeats<=0)return;const n=Math.max(0,Math.min(1,(t-1)/this.totalBeats))*100;this.fillEl.style.width=`${n}%`,this.glowEl.style.left=`${n}%`;const s=(t-1)/this.tempo*60;this.currentTimeEl.textContent=this.formatTime(s)}setPlaying(t){t?this.container.classList.add("playing"):this.container.classList.remove("playing")}onSeek(t){this.seekCallbacks.push(t)}destroy(){this.progressWrapper.removeEventListener("pointerdown",this.onPointerDown),this.progressWrapper.removeEventListener("pointermove",this.onPointerMove),this.progressWrapper.removeEventListener("pointerup",this.onPointerEnd),this.progressWrapper.removeEventListener("pointercancel",this.onPointerEnd),this.seekCallbacks=[],this.dragging=!1,this.activePointerId=null}}const lm=[{id:"julia",label:"Julia"},{id:"mandelbrot",label:"Mandel"},{id:"domain-warp",label:"Warp"},{id:"voronoi",label:"Voronoi"},{id:"flow-field",label:"Flow"},{id:"kaleidoscope",label:"Kaleid"},{id:"reaction-diffusion",label:"RD"}],hm=[{id:"clean",label:"Clean"},{id:"cinematic",label:"Cinematic"},{id:"dreamy",label:"Dreamy"},{id:"intense",label:"Intense"},{id:"reactive",label:"Reactive"}];function um(r){return`rgb(${Math.round(r[0]*255)}, ${Math.round(r[1]*255)}, ${Math.round(r[2]*255)})`}function dm(r){return`conic-gradient(${r.map(e=>`${um(e.color)} ${Math.round(e.position*360)}deg`).join(", ")})`}class pm{constructor(){v(this,"panel");v(this,"toggleBtn");v(this,"isOpen",!1);v(this,"themeCallbacks",[]);v(this,"modeCallbacks",[]);v(this,"moodCallbacks",[]);v(this,"reactivityCallbacks",[]);v(this,"activeThemeId","auto");v(this,"activeModeId","julia");v(this,"activeMoodId","reactive");v(this,"themeSwatches",new Map);v(this,"modeBtns",new Map);v(this,"moodBtns",new Map);v(this,"reactivitySlider");v(this,"reactivityReadout");this.injectStyles(),this.toggleBtn=document.createElement("button"),this.toggleBtn.id="visual-toggle",this.toggleBtn.innerHTML="&#9671;",this.toggleBtn.title="Toggle Visual Controls",this.toggleBtn.addEventListener("click",()=>this.toggle()),document.body.appendChild(this.toggleBtn),this.panel=document.createElement("div"),this.panel.id="visual-panel";const t=document.createElement("div");t.className="visual-header",t.textContent="Visuals",this.panel.appendChild(t);const e=document.createElement("div");e.className="visual-content",e.appendChild(this.buildThemeSection()),e.appendChild(this.buildModeSection()),e.appendChild(this.buildMoodSection()),e.appendChild(this.buildReactivitySection()),this.panel.appendChild(e),document.body.appendChild(this.panel)}buildSectionTitle(t){const e=document.createElement("div");return e.className="visual-section-title",e.textContent=t,e}buildThemeSection(){const t=document.createElement("div");t.className="visual-section",t.appendChild(this.buildSectionTitle("Theme"));const e=document.createElement("div");e.className="visual-theme-grid";const n=document.createElement("button");n.className="visual-theme-swatch visual-theme-swatch--active",n.title="Auto",n.style.background="conic-gradient(from 0deg, #c4a441, #3a7bd5, #b44aca, #c4a441)";const s=document.createElement("span");s.className="visual-theme-auto-label",s.textContent="A",n.appendChild(s),n.addEventListener("click",()=>{this.setActiveTheme("auto"),this.themeCallbacks.forEach(i=>i("auto"))}),e.appendChild(n),this.themeSwatches.set("auto",n);for(const[i,o]of ln){const a=document.createElement("button");a.className="visual-theme-swatch",a.title=o.name,a.style.background=dm(o.palette),a.addEventListener("click",()=>{this.setActiveTheme(i),this.themeCallbacks.forEach(c=>c(i))}),e.appendChild(a),this.themeSwatches.set(i,a)}return t.appendChild(e),t}buildModeSection(){const t=document.createElement("div");t.className="visual-section",t.appendChild(this.buildSectionTitle("Mode"));const e=document.createElement("div");e.className="visual-pill-row";for(const n of lm){const s=document.createElement("button");s.className="visual-pill"+(n.id===this.activeModeId?" visual-pill--active":""),s.textContent=n.label,s.addEventListener("click",()=>{this.setActiveMode(n.id),this.modeCallbacks.forEach(i=>i(n.id))}),e.appendChild(s),this.modeBtns.set(n.id,s)}return t.appendChild(e),t}buildMoodSection(){const t=document.createElement("div");t.className="visual-section",t.appendChild(this.buildSectionTitle("Mood"));const e=document.createElement("div");e.className="visual-pill-row";for(const n of hm){const s=document.createElement("button");s.className="visual-pill visual-pill--mood"+(n.id===this.activeMoodId?" visual-pill--mood-active":""),s.textContent=n.label,s.addEventListener("click",()=>{this.setActiveMood(n.id),this.moodCallbacks.forEach(i=>i(n.id))}),e.appendChild(s),this.moodBtns.set(n.id,s)}return t.appendChild(e),t}buildReactivitySection(){const t=document.createElement("div");t.className="visual-section",t.appendChild(this.buildSectionTitle("Audio Reactivity"));const e=document.createElement("div");e.className="visual-slider-row";const n=document.createElement("input");n.type="range",n.className="visual-slider",n.min="0",n.max="100",n.step="1",n.value="100",this.reactivitySlider=n;const s=document.createElement("span");return s.className="visual-slider-readout",s.textContent="100%",this.reactivityReadout=s,n.addEventListener("input",()=>{const i=parseInt(n.value,10);s.textContent=`${i}%`,this.reactivityCallbacks.forEach(o=>o(i/100))}),e.appendChild(n),e.appendChild(s),t.appendChild(e),t}setActiveTheme(t){const e=this.themeSwatches.get(this.activeThemeId);e&&e.classList.remove("visual-theme-swatch--active"),this.activeThemeId=t;const n=this.themeSwatches.get(t);n&&n.classList.add("visual-theme-swatch--active")}setActiveMode(t){const e=this.modeBtns.get(this.activeModeId);e&&e.classList.remove("visual-pill--active"),this.activeModeId=t;const n=this.modeBtns.get(t);n&&n.classList.add("visual-pill--active")}setActiveMood(t){const e=this.moodBtns.get(this.activeMoodId);e&&e.classList.remove("visual-pill--mood-active"),this.activeMoodId=t;const n=this.moodBtns.get(t);n&&n.classList.add("visual-pill--mood-active")}onThemeChange(t){this.themeCallbacks.push(t)}onModeChange(t){this.modeCallbacks.push(t)}onMoodPresetChange(t){this.moodCallbacks.push(t)}onReactivityChange(t){this.reactivityCallbacks.push(t)}updateTheme(t){this.setActiveTheme(t)}updateMode(t){this.setActiveMode(t)}toggle(){this.isOpen=!this.isOpen,this.panel.classList.toggle("open",this.isOpen)}injectStyles(){const t=document.createElement("style");t.textContent=`
      #visual-toggle {
        position: fixed;
        left: 0;
        top: 45%;
        transform: translateY(-50%);
        z-index: 11;
        width: 28px;
        height: 64px;
        background: rgba(5, 8, 16, 0.7);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(196, 164, 65, 0.12);
        border-left: none;
        border-radius: 0 8px 8px 0;
        color: rgba(196, 164, 65, 0.6);
        font-size: 14px;
        cursor: pointer;
        font-family: 'Cormorant Garamond', serif;
        transition: background 0.2s, color 0.2s;
        padding: 0;
        line-height: 64px;
        text-align: center;
      }
      #visual-toggle:hover {
        background: rgba(5, 8, 16, 0.85);
        color: rgba(196, 164, 65, 0.9);
      }

      #visual-panel {
        position: fixed;
        left: 0;
        top: 0;
        width: 260px;
        height: 100%;
        z-index: 10;
        background: rgba(5, 8, 16, 0.6);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border-right: 1px solid rgba(196, 164, 65, 0.12);
        box-shadow: 4px 0 40px rgba(26, 58, 138, 0.15), inset -1px 0 0 rgba(255, 255, 255, 0.05);
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.7);
        transform: translateX(-100%);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      #visual-panel.open {
        transform: translateX(0);
      }

      .visual-header {
        padding: 20px 20px 12px;
        font-size: 1.1rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.7);
        border-bottom: 1px solid rgba(196, 164, 65, 0.08);
        flex-shrink: 0;
      }

      .visual-content {
        flex: 1;
        overflow-y: auto;
        padding: 4px 0 16px;
      }

      .visual-section {
        padding: 12px 16px 8px;
      }

      .visual-section-title {
        font-size: 0.7rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.55);
        margin-bottom: 8px;
      }

      /* ── Theme Swatches ─────────────────────────── */

      .visual-theme-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .visual-theme-swatch {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
        position: relative;
        transition: border-color 0.2s, transform 0.15s;
        flex-shrink: 0;
      }
      .visual-theme-swatch:hover {
        transform: scale(1.15);
        border-color: rgba(196, 164, 65, 0.4);
      }
      .visual-theme-swatch--active {
        border-color: rgba(196, 164, 65, 0.8);
      }
      .visual-theme-auto-label {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: 'Cormorant Garamond', serif;
        font-size: 12px;
        font-weight: 700;
        color: rgba(255, 255, 255, 0.9);
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
        pointer-events: none;
      }

      /* ── Pill Buttons (Modes & Moods) ───────────── */

      .visual-pill-row {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }

      .visual-pill {
        padding: 4px 9px;
        border-radius: 12px;
        border: 1px solid rgba(196, 164, 65, 0.15);
        background: transparent;
        color: rgba(255, 255, 255, 0.55);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.72rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        white-space: nowrap;
      }
      .visual-pill:hover {
        border-color: rgba(196, 164, 65, 0.4);
        color: rgba(255, 255, 255, 0.8);
      }
      .visual-pill--active {
        background: rgba(196, 164, 65, 0.18);
        border-color: rgba(196, 164, 65, 0.5);
        color: rgba(196, 164, 65, 0.95);
      }

      /* Mood-specific glow for active state */
      .visual-pill--mood-active {
        background: rgba(196, 164, 65, 0.18);
        border-color: rgba(196, 164, 65, 0.5);
        color: rgba(196, 164, 65, 0.95);
        box-shadow: 0 0 8px rgba(196, 164, 65, 0.25);
      }

      /* ── Reactivity Slider ──────────────────────── */

      .visual-slider-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .visual-slider {
        flex: 1;
        height: 4px;
        -webkit-appearance: none;
        appearance: none;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
      }
      .visual-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
        cursor: pointer;
        transition: background 0.2s;
      }
      .visual-slider::-webkit-slider-thumb:hover {
        background: rgba(196, 164, 65, 1);
      }
      .visual-slider::-moz-range-thumb {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
        border: none;
        cursor: pointer;
      }
      .visual-slider::-moz-range-track {
        height: 4px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        border: none;
      }

      .visual-slider-readout {
        font-size: 0.75rem;
        color: rgba(196, 164, 65, 0.7);
        min-width: 36px;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
    `,document.head.appendChild(t)}}class fm{constructor(){v(this,"current","viewer");v(this,"listeners",[]);this.current=this.parseHash(),window.addEventListener("hashchange",()=>{const t=this.parseHash();t!==this.current&&(this.current=t,this.listeners.forEach(e=>e(t)))})}parseHash(){return window.location.hash==="#/editor"?"editor":"viewer"}getRoute(){return this.current}navigate(t){window.location.hash=t==="editor"?"#/editor":"#/"}onChange(t){this.listeners.push(t)}}let Qo=!1;function mm(){if(Qo)return;Qo=!0;const r=document.createElement("style");r.textContent=`
    /* ===== Editor Page Layout ===== */
    #editor-page {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      background: #050810;
      font-family: 'Cormorant Garamond', serif;
      color: rgba(255, 255, 255, 0.85);
      overflow: hidden;
    }

    .editor-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 20px;
      background: rgba(5, 8, 16, 0.8);
      border-bottom: 1px solid rgba(196, 164, 65, 0.12);
      flex-shrink: 0;
      z-index: 10;
    }

    .editor-header-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 14px;
      letter-spacing: 0.2em;
      color: rgba(196, 164, 65, 0.7);
      text-transform: uppercase;
      flex: 1;
    }

    .editor-body {
      display: flex;
      flex: 1;
      min-height: 0;
    }

    .editor-left {
      flex: 0 0 50%;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      border-right: 1px solid rgba(196, 164, 65, 0.08);
    }

    .editor-right {
      flex: 0 0 50%;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      background: #030508;
    }

    /* ===== Right Panel Tabs ===== */
    .editor-right-tabs {
      display: flex;
      gap: 0;
      flex-shrink: 0;
      background: rgba(5, 8, 16, 0.9);
      border-bottom: 1px solid rgba(196, 164, 65, 0.1);
    }

    .editor-right-tab {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 7px 16px;
      background: transparent;
      border: none;
      border-bottom: 2px solid transparent;
      color: rgba(196, 164, 65, 0.4);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      letter-spacing: 0.08em;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }

    .editor-right-tab:hover {
      color: rgba(196, 164, 65, 0.7);
      background: rgba(196, 164, 65, 0.03);
    }

    .editor-right-tab.active {
      color: rgba(196, 164, 65, 0.85);
      border-bottom-color: rgba(196, 164, 65, 0.5);
    }

    .editor-right-tab-icon {
      font-size: 13px;
    }

    .editor-right-content {
      flex: 1;
      position: relative;
      min-height: 0;
    }

    .editor-right-tab-pane {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .editor-right-tab-pane canvas {
      width: 100% !important;
      height: 100% !important;
    }

    /* Scrollbar for editor panels */
    .editor-left::-webkit-scrollbar {
      width: 4px;
    }
    .editor-left::-webkit-scrollbar-thumb {
      background: rgba(196, 164, 65, 0.2);
      border-radius: 2px;
    }

    /* ===== Editor Panel (shared card style) ===== */
    .editor-panel {
      background: rgba(10, 14, 31, 0.5);
      border: 1px solid rgba(196, 164, 65, 0.1);
      border-radius: 10px;
      padding: 14px 16px;
      backdrop-filter: blur(8px);
    }

    .editor-panel.collapsed {
      padding-bottom: 10px;
    }

    .editor-panel.collapsed .editor-panel-body {
      display: none;
    }

    .editor-panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
      cursor: pointer;
      user-select: none;
    }

    .editor-panel.collapsed .editor-panel-header {
      margin-bottom: 0;
    }

    .editor-panel-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 11px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(196, 164, 65, 0.6);
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .editor-panel-chevron {
      display: inline-block;
      font-size: 9px;
      transition: transform 0.2s;
      color: rgba(196, 164, 65, 0.35);
    }

    .editor-panel.collapsed .editor-panel-chevron {
      transform: rotate(-90deg);
    }

    .editor-panel-header:hover .editor-panel-title {
      color: rgba(196, 164, 65, 0.85);
    }

    .editor-panel-header:hover .editor-panel-chevron {
      color: rgba(196, 164, 65, 0.6);
    }

    .editor-panel-body {
      /* wrapper for collapsible content */
    }

    .editor-panel-header-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .editor-panel.collapsed .editor-panel-header-actions {
      display: none;
    }

    .editor-panel.collapsed {
      min-height: unset !important;
      flex: 0 0 auto !important;
    }

    /* ===== Editor Buttons ===== */
    .editor-btn {
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.15);
      color: rgba(196, 164, 65, 0.6);
      border-radius: 6px;
      padding: 5px 12px;
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      letter-spacing: 0.08em;
      cursor: pointer;
      transition: all 0.3s;
    }

    .editor-btn:hover {
      background: rgba(196, 164, 65, 0.06);
      border-color: rgba(196, 164, 65, 0.3);
      color: rgba(196, 164, 65, 0.9);
    }

    .editor-btn.primary {
      border-color: rgba(196, 164, 65, 0.3);
      color: rgba(196, 164, 65, 0.8);
    }

    .editor-btn.primary:hover {
      background: rgba(196, 164, 65, 0.1);
      border-color: rgba(196, 164, 65, 0.5);
      color: rgba(196, 164, 65, 1);
      box-shadow: 0 0 12px rgba(196, 164, 65, 0.15);
    }

    .editor-btn.danger {
      border-color: rgba(200, 60, 60, 0.3);
      color: rgba(200, 60, 60, 0.7);
    }

    .editor-btn.danger:hover {
      background: rgba(200, 60, 60, 0.08);
      border-color: rgba(200, 60, 60, 0.5);
      color: rgba(200, 60, 60, 0.9);
    }

    .editor-btn.small {
      padding: 3px 8px;
      font-size: 11px;
    }

    /* ===== Editor Inputs ===== */
    .editor-input {
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.12);
      border-radius: 6px;
      padding: 5px 10px;
      color: rgba(196, 164, 65, 0.85);
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      outline: none;
      transition: border-color 0.3s;
    }

    .editor-input:focus {
      border-color: rgba(196, 164, 65, 0.35);
    }

    .editor-input::placeholder {
      color: rgba(196, 164, 65, 0.3);
    }

    .editor-select {
      background: rgba(10, 14, 31, 0.8);
      border: 1px solid rgba(196, 164, 65, 0.12);
      border-radius: 6px;
      padding: 5px 8px;
      color: rgba(196, 164, 65, 0.85);
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      outline: none;
      cursor: pointer;
      transition: border-color 0.3s;
    }

    .editor-select:focus {
      border-color: rgba(196, 164, 65, 0.35);
    }

    .editor-select option {
      background: #0a0e1f;
      color: rgba(196, 164, 65, 0.85);
    }

    /* ===== Metadata Editor ===== */
    .metadata-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .metadata-field {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .metadata-field.full-width {
      grid-column: 1 / -1;
    }

    .metadata-label {
      font-size: 10px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: rgba(196, 164, 65, 0.4);
    }

    .metadata-title-input {
      font-size: 18px;
      font-family: 'Cinzel Decorative', serif;
      background: transparent;
      border: 1px solid transparent;
      border-radius: 6px;
      padding: 4px 8px;
      color: rgba(196, 164, 65, 0.85);
      outline: none;
      transition: border-color 0.3s;
    }

    .metadata-title-input:hover,
    .metadata-title-input:focus {
      border-color: rgba(196, 164, 65, 0.2);
    }

    /* ===== Track Editor ===== */
    .track-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .track-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 6px;
      background: rgba(5, 8, 16, 0.4);
      border: 1px solid transparent;
      cursor: pointer;
      transition: all 0.2s;
    }

    .track-item:hover {
      background: rgba(196, 164, 65, 0.03);
      border-color: rgba(196, 164, 65, 0.08);
    }

    .track-item.selected {
      background: rgba(196, 164, 65, 0.06);
      border-color: rgba(196, 164, 65, 0.2);
    }

    .track-color {
      width: 4px;
      height: 28px;
      border-radius: 2px;
      flex-shrink: 0;
    }

    .track-info {
      flex: 1;
      min-width: 0;
    }

    .track-name {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.8);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .track-meta {
      font-size: 10px;
      color: rgba(196, 164, 65, 0.4);
    }

    .track-actions {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }

    .note-badge {
      font-size: 10px;
      color: rgba(196, 164, 65, 0.5);
      background: rgba(196, 164, 65, 0.06);
      padding: 1px 6px;
      border-radius: 8px;
    }

    /* ===== Song Browser ===== */
    .browser-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .browser-card {
      background: rgba(5, 8, 16, 0.5);
      border: 1px solid rgba(196, 164, 65, 0.08);
      border-radius: 8px;
      padding: 12px;
      cursor: pointer;
      transition: all 0.3s;
    }

    .browser-card:hover {
      background: rgba(196, 164, 65, 0.04);
      border-color: rgba(196, 164, 65, 0.2);
    }

    .browser-card.new-card {
      border-style: dashed;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 80px;
      color: rgba(196, 164, 65, 0.4);
      font-size: 13px;
    }

    .browser-card.new-card:hover {
      color: rgba(196, 164, 65, 0.7);
    }

    .browser-card-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 13px;
      color: rgba(196, 164, 65, 0.8);
      margin-bottom: 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .browser-card-meta {
      font-size: 11px;
      color: rgba(196, 164, 65, 0.4);
      margin-bottom: 8px;
    }

    .browser-card-actions {
      display: flex;
      gap: 4px;
    }

    .browser-search {
      width: 100%;
      margin-bottom: 10px;
    }

    /* ===== Piano Roll ===== */
    .piano-roll-container {
      position: relative;
      min-height: 0;
      flex: 1;
    }

    .piano-roll-canvas {
      display: block;
      width: 100%;
      height: 100%;
      border-radius: 6px;
      cursor: crosshair;
    }

    .piano-roll-toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-bottom: 1px solid rgba(196, 164, 65, 0.08);
      flex-shrink: 0;
    }

    .piano-roll-info {
      font-size: 11px;
      color: rgba(196, 164, 65, 0.4);
      margin-left: auto;
    }

    /* ===== Section Editor ===== */
    .section-timeline {
      display: flex;
      height: 32px;
      gap: 1px;
      border-radius: 4px;
      overflow: hidden;
      background: rgba(0, 0, 0, 0.3);
      margin-bottom: 8px;
    }

    .section-block {
      flex-grow: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 9px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.7);
      cursor: pointer;
      transition: filter 0.2s;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      padding: 0 4px;
    }

    .section-block:hover {
      filter: brightness(1.3);
    }

    .section-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .section-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 8px;
      border-radius: 4px;
      background: rgba(5, 8, 16, 0.4);
      font-size: 12px;
    }

    .section-color-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .section-item-info {
      flex: 1;
      min-width: 0;
      color: rgba(255, 255, 255, 0.7);
    }

    .section-item-beats {
      font-size: 10px;
      color: rgba(196, 164, 65, 0.4);
    }

    /* ===== Connection indicator in editor ===== */
    .editor-status {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: rgba(196, 164, 65, 0.5);
    }

    .editor-status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgba(180, 60, 60, 0.6);
    }

    .editor-status-dot.connected {
      background: rgba(100, 200, 100, 0.8);
      box-shadow: 0 0 6px rgba(100, 200, 100, 0.4);
    }

    /* ===== Header Transport & Save Controls ===== */
    .editor-header-controls {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .editor-transport-btn {
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.15);
      border-radius: 6px;
      color: rgba(196, 164, 65, 0.6);
      font-size: 14px;
      cursor: pointer;
      transition: all 0.3s;
      padding: 0;
      line-height: 1;
    }

    .editor-transport-btn:hover {
      background: rgba(196, 164, 65, 0.06);
      border-color: rgba(196, 164, 65, 0.3);
      color: rgba(196, 164, 65, 0.9);
    }

    .editor-transport-btn.playing {
      border-color: rgba(100, 200, 100, 0.3);
      color: rgba(100, 200, 100, 0.8);
    }

    .editor-transport-btn.playing:hover {
      background: rgba(100, 200, 100, 0.06);
      border-color: rgba(100, 200, 100, 0.5);
      color: rgba(100, 200, 100, 1);
    }

    /* ===== Section Override Badges ===== */
    .section-override-badge {
      font-size: 8px;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 1px 4px;
      border-radius: 3px;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .section-override-badge.mode {
      background: rgba(80, 140, 255, 0.15);
      color: rgba(120, 170, 255, 0.8);
      border: 1px solid rgba(80, 140, 255, 0.2);
    }

    .section-override-badge.theme {
      background: rgba(196, 164, 65, 0.1);
      color: rgba(196, 164, 65, 0.7);
      border: 1px solid rgba(196, 164, 65, 0.2);
    }

    .section-override-badge.transition {
      background: rgba(160, 100, 255, 0.12);
      color: rgba(180, 130, 255, 0.8);
      border: 1px solid rgba(160, 100, 255, 0.2);
    }

    /* ===== Section Energy Bar ===== */
    .section-energy-bar {
      width: 30px;
      height: 6px;
      background: rgba(255, 255, 255, 0.06);
      border-radius: 3px;
      overflow: hidden;
      flex-shrink: 0;
    }

    .section-energy-fill {
      height: 100%;
      background: rgba(196, 164, 65, 0.5);
      border-radius: 3px;
      transition: width 0.3s;
    }
  `,document.head.appendChild(r)}class gm{constructor(t,e){v(this,"container");v(this,"callbacks");v(this,"list",[]);v(this,"searchTerm","");v(this,"gridEl");v(this,"searchInput");v(this,"panelEl");this.container=t,this.callbacks=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const s=document.createElement("div");s.className="editor-panel-title",s.innerHTML='<span class="editor-panel-chevron">▼</span> Compositions',n.addEventListener("click",()=>this.toggle()),n.appendChild(s),this.panelEl.appendChild(n);const i=document.createElement("div");i.className="editor-panel-body",this.searchInput=document.createElement("input"),this.searchInput.className="editor-input browser-search",this.searchInput.type="text",this.searchInput.placeholder="Search compositions...",this.searchInput.addEventListener("input",()=>{this.searchTerm=this.searchInput.value.toLowerCase(),this.render()}),i.appendChild(this.searchInput),this.gridEl=document.createElement("div"),this.gridEl.className="browser-grid",i.appendChild(this.gridEl),this.panelEl.appendChild(i),this.container.appendChild(this.panelEl),this.render()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}isCollapsed(){return this.panelEl.classList.contains("collapsed")}updateList(t){this.list=t,this.render()}render(){this.gridEl.innerHTML="";const t=document.createElement("div");t.className="browser-card new-card",t.textContent="+ New Composition",t.addEventListener("click",()=>this.callbacks.onNew()),this.gridEl.appendChild(t);const e=this.list.filter(n=>n.name.toLowerCase().includes(this.searchTerm)||n.title.toLowerCase().includes(this.searchTerm));for(const n of e){const s=document.createElement("div");s.className="browser-card";const i=document.createElement("div");i.className="browser-card-title",i.textContent=n.title||n.name,s.appendChild(i);const o=document.createElement("div");o.className="browser-card-meta",o.textContent=`${n.key.root} ${n.key.mode} · ${n.tempo} bpm · ${n.trackCount} tracks`,s.appendChild(o);const a=document.createElement("div");a.className="browser-card-actions";const c=document.createElement("button");c.className="editor-btn small primary",c.textContent="Load",c.addEventListener("click",u=>{u.stopPropagation(),this.callbacks.onLoad(n.name)}),a.appendChild(c);const l=document.createElement("button");l.className="editor-btn small danger",l.textContent="Delete";let h=null;l.addEventListener("click",u=>{u.stopPropagation(),l.textContent==="Sure?"?(this.callbacks.onDelete(n.name),h&&clearTimeout(h)):(l.textContent="Sure?",h=setTimeout(()=>{l.textContent="Delete",h=null},3e3))}),a.appendChild(l),s.appendChild(a),this.gridEl.appendChild(s)}}}const ym=["C","C#","D","D#","E","F","F#","G","G#","A","Bb","B"];class vm{constructor(t,e){v(this,"container");v(this,"send");v(this,"titleInput");v(this,"tempoInput");v(this,"rootSelect");v(this,"modeSelect");v(this,"tsNumInput");v(this,"tsDenInput");v(this,"panelEl");this.container=t,this.send=e,this.build()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}build(){this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const t=document.createElement("div");t.className="editor-panel-header";const e=document.createElement("div");e.className="editor-panel-title",e.innerHTML='<span class="editor-panel-chevron">▼</span> Metadata',t.addEventListener("click",()=>this.toggle()),t.appendChild(e),this.panelEl.appendChild(t);const n=document.createElement("div");n.className="editor-panel-body",this.titleInput=document.createElement("input"),this.titleInput.className="metadata-title-input",this.titleInput.style.width="100%",this.titleInput.style.marginBottom="10px",this.titleInput.placeholder="Composition Title",this.titleInput.addEventListener("change",()=>{this.send({type:"set_title",title:this.titleInput.value})}),n.appendChild(this.titleInput);const s=document.createElement("div");s.className="metadata-grid";const i=this.createField("Tempo (BPM)");this.tempoInput=document.createElement("input"),this.tempoInput.className="editor-input",this.tempoInput.type="number",this.tempoInput.min="20",this.tempoInput.max="300",this.tempoInput.addEventListener("change",()=>{const d=Math.max(20,Math.min(300,parseInt(this.tempoInput.value)||120));this.tempoInput.value=String(d),this.send({type:"set_tempo",bpm:d})}),i.appendChild(this.tempoInput),s.appendChild(i);const o=this.createField("Key"),a=document.createElement("div");a.style.display="flex",a.style.gap="6px",this.rootSelect=document.createElement("select"),this.rootSelect.className="editor-select";for(const d of ym){const p=document.createElement("option");p.value=d,p.textContent=d,this.rootSelect.appendChild(p)}this.rootSelect.addEventListener("change",()=>{this.send({type:"set_key",root:this.rootSelect.value,mode:this.modeSelect.value})}),this.modeSelect=document.createElement("select"),this.modeSelect.className="editor-select";for(const d of["major","minor"]){const p=document.createElement("option");p.value=d,p.textContent=d,this.modeSelect.appendChild(p)}this.modeSelect.addEventListener("change",()=>{this.send({type:"set_key",root:this.rootSelect.value,mode:this.modeSelect.value})}),a.appendChild(this.rootSelect),a.appendChild(this.modeSelect),o.appendChild(a),s.appendChild(o);const c=this.createField("Time Signature"),l=document.createElement("div");l.style.display="flex",l.style.alignItems="center",l.style.gap="4px",this.tsNumInput=document.createElement("input"),this.tsNumInput.className="editor-input",this.tsNumInput.type="number",this.tsNumInput.min="1",this.tsNumInput.max="16",this.tsNumInput.style.width="50px";const h=document.createElement("span");h.textContent="/",h.style.color="rgba(196, 164, 65, 0.4)",this.tsDenInput=document.createElement("input"),this.tsDenInput.className="editor-input",this.tsDenInput.type="number",this.tsDenInput.min="1",this.tsDenInput.max="16",this.tsDenInput.style.width="50px";const u=()=>{const d=parseInt(this.tsNumInput.value)||4,p=parseInt(this.tsDenInput.value)||4;this.send({type:"set_time_signature",numerator:d,denominator:p})};this.tsNumInput.addEventListener("change",u),this.tsDenInput.addEventListener("change",u),l.appendChild(this.tsNumInput),l.appendChild(h),l.appendChild(this.tsDenInput),c.appendChild(l),s.appendChild(c),n.appendChild(s),this.panelEl.appendChild(n),this.container.appendChild(this.panelEl)}createField(t){const e=document.createElement("div");e.className="metadata-field";const n=document.createElement("div");return n.className="metadata-label",n.textContent=t,e.appendChild(n),e}updateFromComposition(t){document.activeElement!==this.titleInput&&(this.titleInput.value=t.metadata.title),document.activeElement!==this.tempoInput&&(this.tempoInput.value=String(t.metadata.tempo)),document.activeElement!==this.rootSelect&&(this.rootSelect.value=t.metadata.key.root),document.activeElement!==this.modeSelect&&(this.modeSelect.value=t.metadata.key.mode),document.activeElement!==this.tsNumInput&&(this.tsNumInput.value=String(t.metadata.timeSignature.numerator)),document.activeElement!==this.tsDenInput&&(this.tsDenInput.value=String(t.metadata.timeSignature.denominator))}}const Zo=["piano","strings","bass","synth","drums","organ","bells","pluck","pad","lead","brass","woodwind","marimba","harp","guitar","sitar","kalimba","cello","flute","choir","subbass","wobble"],bi={piano:"#c4a441",strings:"#8b5cf6",bass:"#3b82f6",synth:"#06b6d4",drums:"#ef4444",organ:"#f59e0b",bells:"#a3e635",pluck:"#22d3ee",pad:"#a855f7",lead:"#facc15",brass:"#f97316",woodwind:"#34d399",marimba:"#fb923c",harp:"#e879f9",guitar:"#84cc16",sitar:"#d97706",kalimba:"#2dd4bf",cello:"#7c3aed",flute:"#67e8f9",choir:"#f9a8d4",subbass:"#4338ca",wobble:"#4ade80"};class bm{constructor(t,e){v(this,"container");v(this,"send");v(this,"listEl");v(this,"panelEl");v(this,"selectedTrackId",null);v(this,"trackSelectListeners",[]);v(this,"soloChangeListeners",[]);v(this,"soloedTracks",new Set);v(this,"tracks",[]);v(this,"pendingSelectNew",!1);this.container=t,this.send=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const s=document.createElement("div");s.className="editor-panel-title",s.innerHTML='<span class="editor-panel-chevron">▼</span> Tracks',n.addEventListener("click",()=>this.toggle());const i=document.createElement("div");i.className="editor-panel-header-actions";const o=document.createElement("button");o.className="editor-btn small primary",o.textContent="+ Add Track",o.addEventListener("click",c=>{c.stopPropagation(),this.showAddForm()}),i.appendChild(o),n.appendChild(s),n.appendChild(i),this.panelEl.appendChild(n);const a=document.createElement("div");a.className="editor-panel-body",this.listEl=document.createElement("div"),this.listEl.className="track-list",a.appendChild(this.listEl),this.panelEl.appendChild(a),this.container.appendChild(this.panelEl)}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}onTrackSelect(t){this.trackSelectListeners.push(t)}onSoloChange(t){this.soloChangeListeners.push(t)}getSoloedTracks(){return this.soloedTracks}getSelectedTrackId(){return this.selectedTrackId}updateFromComposition(t){const e=new Set(this.tracks.map(i=>i.id));if(this.tracks=t.tracks,this.pendingSelectNew){const i=t.tracks.find(o=>!e.has(o.id));i&&(this.pendingSelectNew=!1,this.selectedTrackId=i.id,this.trackSelectListeners.forEach(o=>o(i.id)))}const n=new Set(t.tracks.map(i=>i.id));let s=!1;for(const i of this.soloedTracks)n.has(i)||(this.soloedTracks.delete(i),s=!0);s&&this.soloChangeListeners.forEach(i=>i(this.soloedTracks)),this.render()}render(){if(this.listEl.innerHTML="",this.tracks.length===0){const t=document.createElement("div");t.style.cssText="text-align: center; padding: 16px; color: rgba(196,164,65,0.3); font-size: 12px;",t.textContent="No tracks yet",this.listEl.appendChild(t);return}for(const t of this.tracks){const e=document.createElement("div");e.className="track-item"+(t.id===this.selectedTrackId?" selected":""),e.addEventListener("click",()=>{this.selectedTrackId=t.id===this.selectedTrackId?null:t.id,this.render(),this.trackSelectListeners.forEach(g=>g(this.selectedTrackId))});const n=document.createElement("div");n.className="track-color",n.style.background=bi[t.instrument]||"#666",e.appendChild(n);const s=document.createElement("div");s.className="track-info";const i=document.createElement("div");i.className="track-name",i.textContent=t.name;const o=document.createElement("div");o.className="track-meta",o.textContent=t.instrument,s.appendChild(i),s.appendChild(o),e.appendChild(s);const a=document.createElement("span");a.className="note-badge",a.textContent=`${t.notes.length} notes`,e.appendChild(a);const c=document.createElement("div");c.className="track-actions";const l=document.createElement("select");l.className="editor-select",l.style.fontSize="10px",l.style.padding="2px 4px";for(const g of Zo){const f=document.createElement("option");f.value=g,f.textContent=g,g===t.instrument&&(f.selected=!0),l.appendChild(f)}l.addEventListener("click",g=>g.stopPropagation()),l.addEventListener("change",g=>{g.stopPropagation(),this.send({type:"change_instrument",trackId:t.id,instrument:l.value})}),c.appendChild(l);const h=this.soloedTracks.has(t.id),u=document.createElement("button");u.className="editor-btn small",u.textContent="S",u.style.opacity=h?"1":"0.4",u.style.color=h?"rgba(218,165,32,0.95)":"",u.style.fontWeight=h?"700":"",u.title=h?"Unsolo":"Solo",u.addEventListener("click",g=>{g.stopPropagation(),this.soloedTracks.has(t.id)?this.soloedTracks.delete(t.id):this.soloedTracks.add(t.id),this.soloChangeListeners.forEach(f=>f(this.soloedTracks)),this.render()}),c.appendChild(u);const d=document.createElement("button");d.className="editor-btn small",d.textContent=(t.muted,"M"),d.style.opacity=t.muted?"1":"0.4",d.style.color=t.muted?"rgba(200,60,60,0.9)":"",d.title=t.muted?"Unmute":"Mute",d.addEventListener("click",g=>{g.stopPropagation(),this.send({type:"mute_track",trackId:t.id,muted:!t.muted})}),c.appendChild(d);const p=document.createElement("button");p.className="editor-btn small",p.textContent="Clear",p.addEventListener("click",g=>{g.stopPropagation(),this.send({type:"clear_track",trackId:t.id})}),c.appendChild(p);const m=document.createElement("button");m.className="editor-btn small danger",m.textContent="Del";let y=null;m.addEventListener("click",g=>{g.stopPropagation(),m.textContent==="Sure?"?(this.send({type:"delete_track",trackId:t.id}),t.id===this.selectedTrackId&&(this.selectedTrackId=null,this.trackSelectListeners.forEach(f=>f(null))),y&&clearTimeout(y)):(m.textContent="Sure?",y=setTimeout(()=>{m.textContent="Del",y=null},3e3))}),c.appendChild(m),e.appendChild(c),this.listEl.appendChild(e)}}showAddForm(){if(this.listEl.querySelector(".add-track-form"))return;const t=document.createElement("div");t.className="track-item add-track-form",t.style.flexDirection="column",t.style.alignItems="stretch",t.style.gap="8px",t.style.padding="10px",t.style.borderColor="rgba(196,164,65,0.2)";const e=document.createElement("div");e.style.display="flex",e.style.gap="6px";const n=document.createElement("input");n.className="editor-input",n.placeholder="Track name",n.style.flex="1",e.appendChild(n);const s=document.createElement("select");s.className="editor-select";for(const c of Zo){const l=document.createElement("option");l.value=c,l.textContent=c,s.appendChild(l)}e.appendChild(s),t.appendChild(e);const i=document.createElement("div");i.style.display="flex",i.style.gap="6px",i.style.justifyContent="flex-end";const o=document.createElement("button");o.className="editor-btn small",o.textContent="Cancel",o.addEventListener("click",()=>t.remove()),i.appendChild(o);const a=document.createElement("button");a.className="editor-btn small primary",a.textContent="Create",a.addEventListener("click",()=>{const c=n.value.trim()||`Track ${this.tracks.length+1}`;if(this.send({type:"create_track",name:c,instrument:s.value}))this.pendingSelectNew=!0,t.remove();else{let h=t.querySelector(".add-track-error");h||(h=document.createElement("div"),h.className="add-track-error",h.style.cssText="color: #ef4444; font-size: 11px; text-align: center; margin-top: 4px;",t.appendChild(h)),h.textContent="Not connected to server. Check that the MCP server is running."}}),i.appendChild(a),n.addEventListener("keydown",c=>{c.key==="Enter"&&a.click(),c.key==="Escape"&&t.remove()}),t.appendChild(i),this.listEl.insertBefore(t,this.listEl.firstChild),n.focus()}}const $t=24,kt=96,Ko=kt-$t,_m=10,xm=40,X=36,$=20,hs=60,Ia=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],wm=100,Jo=new Set([1,3,6,8,10]),tr={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10]},Cn={intro:[100,160,255],verse:[100,200,120],chorus:[255,175,50],bridge:[175,100,255],outro:[100,140,200],drop:[255,70,70],breakdown:[70,90,220],buildup:[255,200,70],solo:[255,100,180]};function si(r){const t=Ia[r%12],e=Math.floor(r/12)-1;return`${t}${e}`}function er(r){const t=r.replace("#","");return[parseInt(t.substring(0,2),16),parseInt(t.substring(2,4),16),parseInt(t.substring(4,6),16)]}const Bn=class Bn{constructor(t,e){v(this,"container");v(this,"send");v(this,"canvas");v(this,"ctx");v(this,"track",null);v(this,"trackId",null);v(this,"scrollX",0);v(this,"scrollY",0);v(this,"zoomX",1);v(this,"zoomY",1);v(this,"selectedNotes",new Set);v(this,"playheadBeat",1);v(this,"totalBeats",64);v(this,"isPlaying",!1);v(this,"autoFollow",!0);v(this,"lastPlayheadX",0);v(this,"loopStartBeat",null);v(this,"loopEndBeat",null);v(this,"isSettingLoop",!1);v(this,"loopDragStartBeat",0);v(this,"loopChangeCallbacks",[]);v(this,"drag",null);v(this,"hoverNoteIndex",-1);v(this,"mode","draw");v(this,"marqueeRect",null);v(this,"undoStack",[]);v(this,"redoStack",[]);v(this,"preDragSnapshots",[]);v(this,"clipboard",null);v(this,"showVelocityLane",!0);v(this,"velocityDrag",null);v(this,"velocityDrawMode","off");v(this,"velocityCurveStart",null);v(this,"velocityCurveEnd",null);v(this,"velocityCurvePreDrag",[]);v(this,"showGhostNotes",!0);v(this,"composition",null);v(this,"sections",[]);v(this,"showSections",!0);v(this,"snapToScale",!1);v(this,"scalePitchClasses",new Set);v(this,"defaultVelocity",80);v(this,"defaultDuration",1);v(this,"defaultArticulation","normal");v(this,"contextMenuEl",null);v(this,"stepInputMode",!1);v(this,"stepCursor",1);v(this,"stepBaseOctave",4);v(this,"stepInputKeys",new Set);v(this,"stepInputTimer",null);v(this,"modeStepBtn");v(this,"showMinimap",!1);v(this,"minimapCanvas");v(this,"minimapCtx");v(this,"minimapH",50);v(this,"minimapDrag",!1);v(this,"modeMinimapBtn");v(this,"infoEl");v(this,"hintEl");v(this,"toolbarEl");v(this,"modeDrawBtn");v(this,"modeSelectBtn");v(this,"modeSectionsBtn");v(this,"modeGhostBtn");v(this,"modeScaleBtn");v(this,"modeVelBtn");v(this,"tooltipEl");v(this,"emptyStateEl");this.container=t,this.send=e,this.container.style.display="flex",this.container.style.flexDirection="column",this.container.style.flex="1",this.container.style.minHeight="0",this.toolbarEl=document.createElement("div"),this.toolbarEl.className="piano-roll-toolbar";const n=document.createElement("div");n.style.cssText="display: flex; gap: 2px; margin-right: 8px;",this.modeDrawBtn=document.createElement("button"),this.modeDrawBtn.className="editor-btn small",this.modeDrawBtn.textContent="✎",this.modeDrawBtn.title="Draw mode: click to add notes",this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeDrawBtn.addEventListener("click",()=>this.setMode("draw")),n.appendChild(this.modeDrawBtn),this.modeSelectBtn=document.createElement("button"),this.modeSelectBtn.className="editor-btn small",this.modeSelectBtn.textContent="◣",this.modeSelectBtn.title="Select mode: click to select notes",this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.modeSelectBtn.addEventListener("click",()=>this.setMode("select")),n.appendChild(this.modeSelectBtn),this.modeStepBtn=document.createElement("button"),this.modeStepBtn.className="editor-btn small",this.modeStepBtn.textContent="⌨",this.modeStepBtn.title="Step input: enter notes via keyboard",this.modeStepBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.modeStepBtn.addEventListener("click",()=>this.toggleStepInput()),n.appendChild(this.modeStepBtn),this.modeMinimapBtn=document.createElement("button"),this.modeMinimapBtn.className="editor-btn small",this.modeMinimapBtn.textContent="M",this.modeMinimapBtn.title="Toggle mini-map overview",this.modeMinimapBtn.style.cssText="font-size: 11px; padding: 2px 6px; opacity: 0.4;",this.modeMinimapBtn.addEventListener("click",()=>this.toggleMinimap()),n.appendChild(this.modeMinimapBtn),this.toolbarEl.appendChild(n),this.modeSectionsBtn=document.createElement("button"),this.modeSectionsBtn.className="editor-btn small",this.modeSectionsBtn.textContent="§",this.modeSectionsBtn.title="Toggle section overlay",this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; display: none; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeSectionsBtn.addEventListener("click",()=>this.toggleSections()),this.toolbarEl.appendChild(this.modeSectionsBtn),this.modeGhostBtn=document.createElement("button"),this.modeGhostBtn.className="editor-btn small",this.modeGhostBtn.textContent="G",this.modeGhostBtn.title="Show/hide ghost notes from other tracks",this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeGhostBtn.addEventListener("click",()=>this.toggleGhostNotes()),this.toolbarEl.appendChild(this.modeGhostBtn),this.modeScaleBtn=document.createElement("button"),this.modeScaleBtn.className="editor-btn small",this.modeScaleBtn.textContent="S",this.modeScaleBtn.title="Snap to scale: constrain notes to scale tones",this.modeScaleBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.modeScaleBtn.addEventListener("click",()=>this.toggleSnapToScale()),this.toolbarEl.appendChild(this.modeScaleBtn),this.modeVelBtn=document.createElement("button"),this.modeVelBtn.className="editor-btn small",this.modeVelBtn.textContent="V",this.modeVelBtn.title="Toggle velocity lane",this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeVelBtn.addEventListener("click",()=>this.toggleVelocityLane()),this.toolbarEl.appendChild(this.modeVelBtn);const s=document.createElement("button");s.className="editor-btn small",s.textContent="~",s.title="Velocity curve draw: off → linear → arc → off",s.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 0.4; font-weight: bold;",s.addEventListener("click",()=>{const f=["off","linear","arc"],b=f.indexOf(this.velocityDrawMode);this.velocityDrawMode=f[(b+1)%f.length],this.velocityDrawMode==="off"?(s.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 0.4; font-weight: bold;",s.title="Velocity curve draw: off → linear → arc → off"):(s.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15); font-weight: bold;",s.title=`Velocity curve: ${this.velocityDrawMode} (click to cycle)`),s.textContent=this.velocityDrawMode==="arc"?"⌒":"~"}),this.toolbarEl.appendChild(s);const i=document.createElement("select");i.className="editor-select",i.style.fontSize="10px",i.title="Advanced selection tools";const o=[["Select...",""],["Same Pitch","pitch"],["Same Octave","octave"],["Loop Region","loop"],["High Velocity (>80)","vel-high"],["Low Velocity (<50)","vel-low"],["Similar Notes","similar"]];for(const[f,b]of o){const w=document.createElement("option");w.value=b,w.textContent=f,i.appendChild(w)}i.addEventListener("change",()=>{var b,w;const f=i.value;if(f==="pitch"&&this.track&&this.selectedNotes.size>0){const k=this.selectedNotes.values().next().value;k!==void 0&&this.selectByPitch((b=this.track.notes[k])==null?void 0:b.pitch)}else if(f==="octave"&&this.track&&this.selectedNotes.size>0){const k=this.selectedNotes.values().next().value;k!==void 0&&this.selectByOctave(Math.floor(((w=this.track.notes[k])==null?void 0:w.pitch)/12))}else f==="loop"?this.selectInLoopRegion():f==="vel-high"?this.selectByVelocityRange(80,127):f==="vel-low"?this.selectByVelocityRange(1,50):f==="similar"&&this.selectSimilar();i.value=""}),this.toolbarEl.appendChild(i);const a=document.createElement("span");a.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em;",a.textContent="Art:",this.toolbarEl.appendChild(a);const c=document.createElement("select");c.className="editor-select",c.style.fontSize="10px",c.title="Default articulation for new notes (right-click note to change)";const l=[["Normal","normal"],["Staccato","staccato"],["Legato","legato"],["Accent","accent"],["Tenuto","tenuto"],["Ghost","ghost"]];for(const[f,b]of l){const w=document.createElement("option");w.value=b,w.textContent=f,c.appendChild(w)}c.addEventListener("change",()=>{if(this.defaultArticulation=c.value,this.track&&this.selectedNotes.size>0){const f=[];for(const w of this.selectedNotes)w<this.track.notes.length&&f.push(this.snapshotNote(this.track.notes[w]));for(const w of this.selectedNotes){const k=this.track.notes[w];k&&(k.articulation=this.defaultArticulation==="normal"?void 0:this.defaultArticulation)}const b=[];for(const w of this.selectedNotes)w<this.track.notes.length&&b.push(this.snapshotNote(this.track.notes[w]));this.pushUndo({type:"articulation",before:f,after:b}),this.commitNotes(),this.draw()}}),this.toolbarEl.appendChild(c);const h=document.createElement("span");h.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em; margin-left: 8px;",h.textContent="Velocity:",this.toolbarEl.appendChild(h);const u=document.createElement("input");u.className="editor-input",u.type="number",u.min="1",u.max="127",u.value=String(this.defaultVelocity),u.style.width="50px",u.addEventListener("change",()=>{this.defaultVelocity=Math.max(1,Math.min(127,parseInt(u.value)||80))}),this.toolbarEl.appendChild(u);const d=document.createElement("span");d.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em; margin-left: 8px;",d.textContent="Duration:",this.toolbarEl.appendChild(d);const p=document.createElement("select");p.className="editor-select",p.style.fontSize="10px";const m=[["1/16",.0625],["1/8T",1/12],["1/8",.125],["1/4T",1/6],["1/4",.25],["1/2",.5],["1",1],["2",2],["4",4]];for(const[f,b]of m){const w=document.createElement("option");w.value=String(b),w.textContent=f+" beat",b===1&&(w.selected=!0),p.appendChild(w)}p.addEventListener("change",()=>{this.defaultDuration=parseFloat(p.value),this.draw()}),this.toolbarEl.appendChild(p),this.infoEl=document.createElement("div"),this.infoEl.className="piano-roll-info",this.infoEl.textContent="Select a track to edit",this.toolbarEl.appendChild(this.infoEl),this.hintEl=document.createElement("div"),this.hintEl.style.cssText="font-size: 9px; color: rgba(196,164,65,0.25); margin-left: auto; white-space: nowrap;",this.hintEl.textContent="click: add · dbl-click: delete · drag: move · ⌘Z: undo · Alt+scroll: V-zoom",this.toolbarEl.appendChild(this.hintEl),this.container.appendChild(this.toolbarEl),this.minimapCanvas=document.createElement("canvas"),this.minimapCanvas.style.cssText=`display: none; width: 100%; height: ${this.minimapH}px; flex-shrink: 0; cursor: pointer; border-bottom: 1px solid rgba(196,164,65,0.08);`,this.minimapCanvas.addEventListener("mousedown",f=>this.onMinimapMouseDown(f)),this.minimapCanvas.addEventListener("mousemove",f=>this.onMinimapMouseMove(f)),this.minimapCanvas.addEventListener("mouseup",()=>{this.minimapDrag=!1}),this.minimapCanvas.addEventListener("mouseleave",()=>{this.minimapDrag=!1}),this.container.appendChild(this.minimapCanvas),this.minimapCtx=this.minimapCanvas.getContext("2d"),this.emptyStateEl=document.createElement("div"),this.emptyStateEl.style.cssText="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 2;",this.emptyStateEl.innerHTML=`<div style="text-align: center; color: rgba(196,164,65,0.2); font-size: 14px; font-family: 'Cormorant Garamond', serif;">Select a track in the left panel to begin editing</div>`;const y=document.createElement("div");y.className="piano-roll-container",y.style.position="relative",this.canvas=document.createElement("canvas"),this.canvas.className="piano-roll-canvas",y.appendChild(this.canvas),y.appendChild(this.emptyStateEl),this.tooltipEl=document.createElement("div"),this.tooltipEl.style.cssText='position: absolute; pointer-events: none; z-index: 10; display: none; background: rgba(10, 14, 28, 0.9); color: rgba(196, 164, 65, 0.8); padding: 2px 6px; border-radius: 3px; font: 9px "Cormorant Garamond", serif; white-space: nowrap;',y.appendChild(this.tooltipEl),this.container.appendChild(y),this.ctx=this.canvas.getContext("2d"),this.canvas.addEventListener("mousedown",f=>this.onMouseDown(f)),this.canvas.addEventListener("mousemove",f=>this.onMouseMove(f)),this.canvas.addEventListener("mouseup",f=>this.onMouseUp(f)),this.canvas.addEventListener("wheel",f=>this.onWheel(f),{passive:!1}),this.canvas.addEventListener("dblclick",f=>this.onDoubleClick(f)),this.canvas.addEventListener("mouseleave",()=>{this.tooltipEl.style.display="none"}),this.canvas.addEventListener("contextmenu",f=>this.onContextMenu(f)),document.addEventListener("mouseup",f=>{this.isSettingLoop&&this.onMouseUp(f)}),document.addEventListener("keydown",f=>{if(this.container.offsetParent===null||document.activeElement!==this.canvas&&document.activeElement!==document.body||this.stepInputMode&&this.handleStepInput(f))return;const b=f.metaKey||f.ctrlKey;if((f.key==="Delete"||f.key==="Backspace")&&this.selectedNotes.size>0&&this.track){f.preventDefault(),this.deleteSelectedNotes();return}if(f.key==="Escape"&&(this.loopStartBeat!==null||this.loopEndBeat!==null)){this.clearLoop();return}if(b&&f.key==="z"&&!f.shiftKey){f.preventDefault(),this.undo();return}if(b&&f.key==="z"&&f.shiftKey||b&&f.key==="y"){f.preventDefault(),this.redo();return}if(b&&f.key==="a"){f.preventDefault(),this.selectAll();return}if(b&&f.key==="c"){f.preventDefault(),this.copySelectedNotes();return}if(b&&f.key==="v"){f.preventDefault(),this.pasteNotes();return}if(b&&f.key==="d"){f.preventDefault(),this.duplicateSelectedNotes();return}if(b&&f.key==="q"){f.preventDefault(),this.quantizeSelected();return}if(b&&f.key==="b"){f.preventDefault(),this.splitSelectedAtPlayhead();return}if(b&&f.key==="j"){f.preventDefault(),this.joinSelectedNotes();return}if(f.key==="ArrowUp"&&this.selectedNotes.size>0){f.preventDefault(),this.transposeSelected(f.shiftKey?12:1);return}if(f.key==="ArrowDown"&&this.selectedNotes.size>0){f.preventDefault(),this.transposeSelected(f.shiftKey?-12:-1);return}}),new ResizeObserver(()=>{this.resizeCanvas(),this.showMinimap&&this.resizeMinimap()}).observe(y),requestAnimationFrame(()=>{this.resizeCanvas(),this.draw()})}setMode(t){this.mode=t,t==="draw"?(this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.hintEl.textContent="click: add · dbl-click: delete · drag: move · ⌘Z: undo · ⌘Q: quantize · Alt+scroll: V-zoom",this.canvas.style.cursor="crosshair"):(this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.hintEl.textContent="dbl-click: add · marquee: drag-select · ⌘Z: undo · ⌘Q: quantize · Alt+scroll: V-zoom",this.canvas.style.cursor="default")}setSections(t){this.sections=t,this.modeSectionsBtn.style.display=t.length>0?"":"none",this.draw()}setComposition(t){this.composition=t,this.updateScalePitchClasses(),this.draw()}toggleSections(){this.showSections=!this.showSections,this.showSections?this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.draw()}toggleGhostNotes(){this.showGhostNotes=!this.showGhostNotes,this.showGhostNotes?this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.draw()}toggleSnapToScale(){this.snapToScale=!this.snapToScale,this.snapToScale?this.modeScaleBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeScaleBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.draw()}toggleVelocityLane(){this.showVelocityLane=!this.showVelocityLane,this.showVelocityLane?this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 0.4;",this.draw()}updateScalePitchClasses(){var s,i;if(this.scalePitchClasses.clear(),!((i=(s=this.composition)==null?void 0:s.metadata)!=null&&i.key))return;const t=this.composition.metadata.key,e=tr[t.mode]??tr.major,n=Ia.indexOf(t.root);if(!(n<0))for(const o of e)this.scalePitchClasses.add((n+o)%12)}snapPitch(t){if(!this.snapToScale||this.scalePitchClasses.size===0||this.scalePitchClasses.has((t%12+12)%12))return t;for(let e=1;e<=6;e++){const n=t+e;if(n<=kt&&this.scalePitchClasses.has(n%12))return n;const s=t-e;if(s>=$t&&this.scalePitchClasses.has((s%12+12)%12))return s}return t}nextScalePitch(t,e){for(let n=1;n<=12;n++){const s=t+n*e;if(s<$t||s>kt)return t;if(this.scalePitchClasses.has((s%12+12)%12))return s}return t}quantizeSelected(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const t=[];for(const s of this.selectedNotes)s<this.track.notes.length&&t.push(this.snapshotNote(this.track.notes[s]));for(const s of this.selectedNotes){const i=this.track.notes[s];i&&(i.startBeat=this.snapBeat(i.startBeat))}const e=[];for(const s of this.selectedNotes)s<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[s]));t.some((s,i)=>i<e.length&&Math.abs(s.startBeat-e[i].startBeat)>.001)&&this.pushUndo({type:"move",before:t,after:e}),this.commitNotes(),this.draw()}transposeSelected(t){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const e=[];for(const i of this.selectedNotes)i<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[i]));for(const i of this.selectedNotes){const o=this.track.notes[i];o&&(this.snapToScale&&this.scalePitchClasses.size>0&&Math.abs(t)===1?o.pitch=this.nextScalePitch(o.pitch,t>0?1:-1):o.pitch=Math.max($t,Math.min(kt,o.pitch+t)))}const n=[];for(const i of this.selectedNotes)i<this.track.notes.length&&n.push(this.snapshotNote(this.track.notes[i]));e.some((i,o)=>o<n.length&&i.pitch!==n[o].pitch)&&this.pushUndo({type:"move",before:e,after:n}),this.commitNotes(),this.draw()}setTrack(t){if(this.track=t,this.trackId=(t==null?void 0:t.id)??null,this.selectedNotes.clear(),this.undoStack=[],this.redoStack=[],t)if(this.emptyStateEl.style.display="none",this.infoEl.textContent=`${t.name} - ${t.notes.length} notes`,t.notes.length>0){const e=Math.max(...t.notes.map(n=>n.startBeat+n.duration));this.totalBeats=Math.max(64,Math.ceil(e/16)*16+16),this.fitViewToNotes(t.notes)}else this.scrollY=kt-72-Math.floor(this.visiblePitchRows/2),this.scrollX=0;else this.emptyStateEl.style.display="flex",this.infoEl.textContent="Select a track to edit";this.draw()}setPlayheadBeat(t){if(this.playheadBeat=t,this.container.offsetParent===null)return;const e=this.beatToX(t);Math.abs(e-this.lastPlayheadX)<.5||(this.lastPlayheadX=e,this.isPlaying&&this.autoFollow&&this.autoScrollToPlayhead(),this.draw())}setPlaying(t){this.isPlaying=t,t&&(this.autoFollow=!0)}onLoopChange(t){this.loopChangeCallbacks.push(t)}emitLoopChange(){for(const t of this.loopChangeCallbacks)t(this.loopStartBeat,this.loopEndBeat)}clearLoop(){this.loopStartBeat=null,this.loopEndBeat=null,this.emitLoopChange(),this.draw()}autoScrollToPlayhead(){const t=this.beatToX(this.playheadBeat),e=X+this.gridW*.75,n=X+this.gridW*.1;if(t>e||t<n){const s=X+this.gridW*.25;this.scrollX=this.playheadBeat-1-(s-X)/this.beatWidth,this.clampScroll()}}updateTrack(t){t.id===this.trackId&&(this.track=t,this.infoEl.textContent=`${t.name} - ${t.notes.length} notes`,this.draw())}resizeCanvas(){const t=this.canvas.parentElement;if(!t)return;const e=t.getBoundingClientRect(),n=window.devicePixelRatio||1;this.canvas.width=e.width*n,this.canvas.height=e.height*n,this.canvas.style.width=e.width+"px",this.canvas.style.height=e.height+"px",this.ctx.setTransform(n,0,0,n,0,0),this.draw()}get canvasW(){return this.canvas.width/(window.devicePixelRatio||1)}get canvasH(){return this.canvas.height/(window.devicePixelRatio||1)}get keyHeight(){return _m*this.zoomY}get beatWidth(){return xm*this.zoomX}get gridW(){return this.canvasW-X}get velocityLaneHeight(){return this.showVelocityLane?hs:0}get gridBottom(){return this.canvasH-this.velocityLaneHeight}get gridH(){return this.canvasH-$-this.velocityLaneHeight}get visiblePitchRows(){return Math.floor(this.gridH/this.keyHeight)}pitchToY(t){return $+(kt-t-this.scrollY)*this.keyHeight}yToPitch(t){return Math.floor(kt-(t-$)/this.keyHeight-this.scrollY)}beatToX(t){return X+(t-1-this.scrollX)*this.beatWidth}xToBeat(t){return(t-X)/this.beatWidth+1+this.scrollX}snapBeat(t){const e=this.defaultDuration,n=Math.round((t-1)/e)*e+1;return Math.round(n*1e4)/1e4}fitViewToNotes(t){if(t.length===0)return;let e=127,n=0;for(const h of t)h.pitch<e&&(e=h.pitch),h.pitch>n&&(n=h.pitch);e=Math.max($t,e-4),n=Math.min(kt,n+4);const s=(e+n)/2,i=this.visiblePitchRows||30;this.scrollY=kt-s-i/2;const o=Math.min(...t.map(h=>h.startBeat)),a=Math.max(...t.map(h=>h.startBeat+h.duration)),c=(o+a)/2,l=this.gridW/this.beatWidth;this.scrollX=c-1-l/2,this.clampScroll()}clampScroll(){const t=this.visiblePitchRows||30,e=0,n=Math.max(0,Ko-t+1);this.scrollY=Math.max(e,Math.min(n,this.scrollY));const s=this.gridW/this.beatWidth;this.scrollX=Math.max(0,Math.min(this.totalBeats-s,this.scrollX))}snapshotNote(t){return{pitch:t.pitch,startBeat:t.startBeat,duration:t.duration,velocity:t.velocity,articulation:t.articulation}}pushUndo(t){this.undoStack.push(t),this.undoStack.length>wm&&this.undoStack.shift(),this.redoStack=[]}findNoteIndex(t){if(!this.track)return-1;const e=.001;return this.track.notes.findIndex(n=>n.pitch===t.pitch&&Math.abs(n.startBeat-t.startBeat)<e&&Math.abs(n.duration-t.duration)<e&&Math.abs(n.velocity-t.velocity)<e&&(n.articulation??"normal")===(t.articulation??"normal"))}applyUndoAction(t,e){if(!this.track)return;const n=o=>{for(const a of o)this.track.notes.push({...a,trackId:this.trackId})},s=o=>{const a=o.map(c=>this.findNoteIndex(c)).filter(c=>c>=0).sort((c,l)=>l-c);for(const c of a)this.track.notes.splice(c,1)},i=(o,a)=>{for(let c=0;c<o.length;c++){const l=this.findNoteIndex(o[c]);if(l>=0){const h=this.track.notes[l];h.pitch=a[c].pitch,h.startBeat=a[c].startBeat,h.duration=a[c].duration,h.velocity=a[c].velocity,h.articulation=a[c].articulation}}};switch(t.type){case"add":case"paste":e?s(t.added):n(t.added);break;case"delete":e?n(t.deleted):s(t.deleted);break;case"move":case"resize":case"velocity":case"articulation":e?i(t.after,t.before):i(t.before,t.after);break;case"compound":e?(s(t.added),n(t.deleted)):(s(t.deleted),n(t.added));break}}undo(){if(this.undoStack.length===0||!this.track)return;const t=this.undoStack.pop();this.applyUndoAction(t,!0),this.redoStack.push(t),this.selectedNotes.clear(),this.commitNotes(),this.draw()}redo(){if(this.redoStack.length===0||!this.track)return;const t=this.redoStack.pop();this.applyUndoAction(t,!1),this.undoStack.push(t),this.selectedNotes.clear(),this.commitNotes(),this.draw()}selectAll(){if(this.track){this.selectedNotes.clear();for(let t=0;t<this.track.notes.length;t++)this.selectedNotes.add(t);this.draw()}}selectByPredicate(t){if(this.track){this.selectedNotes.clear();for(let e=0;e<this.track.notes.length;e++)t(this.track.notes[e],e)&&this.selectedNotes.add(e);this.draw()}}selectByPitch(t){this.selectByPredicate(e=>e.pitch===t)}selectByOctave(t){this.selectByPredicate(e=>Math.floor(e.pitch/12)===t)}selectByVelocityRange(t,e){this.selectByPredicate(n=>n.velocity>=t&&n.velocity<=e)}selectByBeatRange(t,e){this.selectByPredicate(n=>n.startBeat+n.duration>t&&n.startBeat<e)}selectInLoopRegion(){this.loopStartBeat!==null&&this.loopEndBeat!==null&&this.selectByBeatRange(this.loopStartBeat,this.loopEndBeat)}selectSimilar(){if(!this.track||this.selectedNotes.size===0)return;const t=Array.from(this.selectedNotes).map(i=>this.track.notes[i]).filter(Boolean);if(t.length===0)return;const e=new Set(t.map(i=>i.pitch)),n=t.map(i=>i.duration),s=n.reduce((i,o)=>i+o,0)/n.length;this.selectByPredicate(i=>e.has(i.pitch)&&Math.abs(i.duration-s)<=s*.25)}toggleStepInput(){this.stepInputMode=!this.stepInputMode,this.stepInputMode?(this.modeStepBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(100,200,200,0.9); background: rgba(100,200,200,0.15);",this.stepCursor=this.playheadBeat,this.stepInputKeys.clear()):this.modeStepBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.draw()}handleStepInput(t){return!this.stepInputMode||!this.track||!this.trackId||t.metaKey||t.ctrlKey?!1:t.key==="z"||t.key==="Z"?(t.preventDefault(),this.stepBaseOctave=Math.max(1,this.stepBaseOctave-1),!0):t.key==="x"||t.key==="X"?(t.preventDefault(),this.stepBaseOctave=Math.min(7,this.stepBaseOctave+1),!0):t.key===" "?(t.preventDefault(),this.stepCursor+=this.defaultDuration,this.draw(),!0):t.key==="Backspace"?(t.preventDefault(),this.undo(),this.stepCursor=Math.max(1,this.stepCursor-this.defaultDuration),this.draw(),!0):t.key==="ArrowLeft"?(t.preventDefault(),this.stepCursor=Math.max(1,this.stepCursor-this.defaultDuration),this.draw(),!0):t.key==="ArrowRight"?(t.preventDefault(),this.stepCursor+=this.defaultDuration,this.draw(),!0):t.key==="Escape"?(t.preventDefault(),this.toggleStepInput(),!0):Bn.STEP_KEY_MAP[t.key.toLowerCase()]!==void 0?(t.preventDefault(),this.stepInputKeys.add(t.key.toLowerCase()),this.stepInputTimer&&clearTimeout(this.stepInputTimer),this.stepInputTimer=setTimeout(()=>this.commitStepChord(),80),!0):!1}commitStepChord(){if(!this.track||!this.trackId||this.stepInputKeys.size===0)return;this.stepInputTimer=null;const t=this.defaultArticulation==="normal"?void 0:this.defaultArticulation,e=[];for(const n of this.stepInputKeys){const s=Bn.STEP_KEY_MAP[n];if(s===void 0)continue;const i=this.stepBaseOctave*12+12+s;if(i<$t||i>kt)continue;const a={pitch:this.snapPitch(i),startBeat:this.stepCursor,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:t,trackId:this.trackId};this.track.notes.push(a),e.push(this.snapshotNote(a))}e.length>0&&(this.pushUndo({type:"add",added:e}),this.stepCursor+=this.defaultDuration,this.commitNotes()),this.stepInputKeys.clear(),this.draw()}toggleMinimap(){this.showMinimap=!this.showMinimap,this.minimapCanvas.style.display=this.showMinimap?"block":"none",this.showMinimap?(this.modeMinimapBtn.style.cssText="font-size: 11px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.resizeMinimap()):this.modeMinimapBtn.style.cssText="font-size: 11px; padding: 2px 6px; opacity: 0.4;"}resizeMinimap(){const t=this.minimapCanvas.parentElement;if(!t)return;const e=t.getBoundingClientRect(),n=window.devicePixelRatio||1;this.minimapCanvas.width=e.width*n,this.minimapCanvas.height=this.minimapH*n,this.minimapCanvas.style.width=e.width+"px",this.minimapCanvas.style.height=this.minimapH+"px",this.minimapCtx.setTransform(n,0,0,n,0,0),this.drawMinimap()}drawMinimap(){if(!this.showMinimap)return;const t=this.minimapCtx,e=this.minimapCanvas.width/(window.devicePixelRatio||1),n=this.minimapH;t.clearRect(0,0,e,n),t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,0,e,n);const s=this.totalBeats,i=e/s,o=n/Ko;if(this.showSections&&this.sections.length>0)for(const u of this.sections){const[d,p,m]=Cn[u.type]??[150,150,150],y=(u.startBeat-1)*i,g=(u.endBeat-1)*i;t.fillStyle=`rgba(${d},${p},${m},0.12)`,t.fillRect(y,0,g-y,n)}if(this.showGhostNotes&&this.composition)for(const u of this.composition.tracks){if(u.id===this.trackId||u.muted)continue;const d=bi[u.instrument]||"#666666",[p,m,y]=er(d);t.fillStyle=`rgba(${p},${m},${y},0.2)`;for(const g of u.notes){const f=(g.startBeat-1)*i,b=(kt-g.pitch)*o,w=Math.max(1,g.duration*i);t.fillRect(f,b,w,Math.max(1,o))}}if(this.track)for(let u=0;u<this.track.notes.length;u++){const d=this.track.notes[u],p=(d.startBeat-1)*i,m=(kt-d.pitch)*o,y=Math.max(1,d.duration*i),g=this.selectedNotes.has(u);t.fillStyle=g?"rgba(196, 164, 65, 0.8)":"rgba(65, 130, 225, 0.7)",t.fillRect(p,m,y,Math.max(1,o))}const a=this.scrollX*i,l=this.gridW/this.beatWidth*i;t.strokeStyle="rgba(196, 164, 65, 0.5)",t.lineWidth=1,t.strokeRect(a,0,l,n),t.fillStyle="rgba(196, 164, 65, 0.04)",t.fillRect(a,0,l,n);const h=(this.playheadBeat-1)*i;t.strokeStyle="rgba(196, 164, 65, 0.7)",t.lineWidth=1,t.beginPath(),t.moveTo(h,0),t.lineTo(h,n),t.stroke()}onMinimapMouseDown(t){this.minimapDrag=!0,this.minimapJumpTo(t)}onMinimapMouseMove(t){this.minimapDrag&&this.minimapJumpTo(t)}minimapJumpTo(t){const e=this.minimapCanvas.getBoundingClientRect(),n=t.clientX-e.left,s=e.width,i=this.gridW/this.beatWidth,o=n/s*this.totalBeats;this.scrollX=o-i/2,this.clampScroll(),this.draw()}drawStepCursor(){if(!this.stepInputMode)return;const t=this.ctx,e=this.beatToX(this.stepCursor),n=this.beatToX(this.stepCursor+this.defaultDuration);n<X||e>this.canvasW||(t.fillStyle="rgba(100, 200, 200, 0.08)",t.fillRect(e,$,n-e,this.gridBottom-$),t.strokeStyle="rgba(100, 200, 200, 0.5)",t.lineWidth=1.5,t.beginPath(),t.moveTo(e,$),t.lineTo(e,this.gridBottom),t.stroke(),t.fillStyle="rgba(100, 200, 200, 0.6)",t.font='9px "Cormorant Garamond", serif',t.fillText(`Oct ${this.stepBaseOctave}`,e+3,$+12))}copySelectedNotes(){if(!this.track||this.selectedNotes.size===0)return;const t=[];let e=1/0;for(const n of this.selectedNotes){const s=this.track.notes[n];s&&(t.push(this.snapshotNote(s)),s.startBeat<e&&(e=s.startBeat))}this.clipboard={notes:t,baseStartBeat:e}}pasteNotes(){if(!this.clipboard||!this.track||!this.trackId)return;const t=this.playheadBeat-this.clipboard.baseStartBeat,e=[];for(const s of this.clipboard.notes){const i={...s,startBeat:Math.round((s.startBeat+t)*1e4)/1e4};e.push(i),this.track.notes.push({...i,trackId:this.trackId})}this.pushUndo({type:"paste",added:e}),this.selectedNotes.clear();const n=this.track.notes.length;for(let s=n-e.length;s<n;s++)this.selectedNotes.add(s);this.commitNotes(),this.draw()}duplicateSelectedNotes(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;let t=1/0,e=-1/0;const n=[];for(const a of this.selectedNotes){const c=this.track.notes[a];if(c){n.push(this.snapshotNote(c)),c.startBeat<t&&(t=c.startBeat);const l=c.startBeat+c.duration;l>e&&(e=l)}}const s=e-t,i=[];for(const a of n){const c={...a,startBeat:Math.round((a.startBeat+s)*1e4)/1e4};i.push(c),this.track.notes.push({...c,trackId:this.trackId})}this.pushUndo({type:"paste",added:i}),this.selectedNotes.clear();const o=this.track.notes.length;for(let a=o-i.length;a<o;a++)this.selectedNotes.add(a);this.commitNotes(),this.draw()}draw(){const t=this.ctx,e=this.canvasW,n=this.canvasH;t.clearRect(0,0,e,n),t.fillStyle="rgba(5, 8, 16, 0.9)",t.fillRect(0,0,e,n),this.drawSectionBands(),this.drawRuler(),this.drawRulerSectionStrips(),this.drawGrid(),this.drawSectionBoundaries(),this.drawLoopOverlay(),this.track&&(this.drawGhostNotes(),this.drawNotes()),this.drawMarquee(),this.drawStepCursor(),this.drawVelocityLane(),this.drawSectionLabels(),this.drawPlayhead(),this.drawPianoKeys(),this.drawMinimap()}drawRuler(){const t=this.ctx,e=this.canvasW;t.fillStyle="rgba(10, 14, 28, 0.6)",t.fillRect(X,0,e-X,$);const n=Math.max(1,Math.floor(this.scrollX)),s=Math.ceil(this.scrollX+this.gridW/this.beatWidth)+1;for(let i=n;i<=Math.min(s,this.totalBeats);i++){const o=this.beatToX(i);if(o<X||o>e)continue;const a=(i-1)%4===0;t.strokeStyle=a?"rgba(196, 164, 65, 0.4)":"rgba(196, 164, 65, 0.12)",t.lineWidth=.5,t.beginPath(),t.moveTo(o,a?$*.3:$*.6),t.lineTo(o,$),t.stroke(),a&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.font='9px "Cormorant Garamond", serif',t.fillText(String(i),o+3,11))}if(this.defaultDuration<1){const i=Math.round(1/this.defaultDuration);if(this.beatWidth/i>=6){const a=i===3||i===6||i===12;for(let c=n;c<=Math.min(s,this.totalBeats);c++)for(let l=1;l<i;l++){const h=this.beatToX(c+l/i);h<X||h>e||(t.strokeStyle=a?"rgba(160, 120, 200, 0.15)":"rgba(196, 164, 65, 0.08)",t.lineWidth=.5,t.beginPath(),t.moveTo(h,$*.75),t.lineTo(h,$),t.stroke())}}}t.strokeStyle="rgba(196, 164, 65, 0.12)",t.lineWidth=1,t.beginPath(),t.moveTo(X,$),t.lineTo(e,$),t.stroke()}drawLoopOverlay(){if(this.loopStartBeat===null||this.loopEndBeat===null)return;const t=this.ctx,e=Math.max(X,this.beatToX(this.loopStartBeat)),n=Math.min(this.canvasW,this.beatToX(this.loopEndBeat));if(!(n<=e)){t.fillStyle="rgba(196, 164, 65, 0.06)",t.fillRect(e,$,n-e,this.gridBottom-$),t.fillStyle="rgba(196, 164, 65, 0.15)",t.fillRect(e,0,n-e,$),t.strokeStyle="rgba(196, 164, 65, 0.5)",t.lineWidth=1;for(const s of[e,n])s>X&&s<this.canvasW&&(t.beginPath(),t.moveTo(s,0),t.lineTo(s,this.canvasH),t.stroke());t.fillStyle="rgba(196, 164, 65, 0.6)";for(const s of[e,n])s>X&&s<this.canvasW&&(t.beginPath(),t.moveTo(s-3,$),t.lineTo(s+3,$),t.lineTo(s,$-5),t.closePath(),t.fill())}}drawGrid(){const t=this.ctx,e=this.canvasW,n=this.gridBottom;for(let o=$t;o<=kt;o++){const a=this.pitchToY(o);if(a<$||a>n)continue;const c=Jo.has(o%12);t.fillStyle=c?"rgba(5, 8, 16, 0.6)":"rgba(10, 14, 28, 0.4)",t.fillRect(X,a,e-X,this.keyHeight),this.snapToScale&&this.scalePitchClasses.size>0&&!this.scalePitchClasses.has((o%12+12)%12)&&(t.fillStyle="rgba(5, 8, 16, 0.3)",t.fillRect(X,a,e-X,this.keyHeight)),t.strokeStyle="rgba(196, 164, 65, 0.04)",t.lineWidth=.5,t.beginPath(),t.moveTo(X,a),t.lineTo(e,a),t.stroke(),o%12===0&&(t.strokeStyle="rgba(196, 164, 65, 0.12)",t.lineWidth=1,t.beginPath(),t.moveTo(X,a+this.keyHeight),t.lineTo(e,a+this.keyHeight),t.stroke())}const s=Math.max(1,Math.floor(this.scrollX)),i=Math.ceil(this.scrollX+this.gridW/this.beatWidth)+1;for(let o=s;o<=Math.min(i,this.totalBeats);o++){const a=this.beatToX(o);if(a<X||a>e)continue;const c=(o-1)%4===0;t.strokeStyle=c?"rgba(196, 164, 65, 0.15)":"rgba(196, 164, 65, 0.05)",t.lineWidth=c?1:.5,t.beginPath(),t.moveTo(a,$),t.lineTo(a,n),t.stroke()}if(this.defaultDuration<1){const o=Math.round(1/this.defaultDuration);if(this.beatWidth/o>=6){const c=o===3||o===6||o===12;for(let l=s;l<=Math.min(i,this.totalBeats);l++)for(let h=1;h<o;h++){const u=this.beatToX(l+h/o);u<X||u>e||(t.strokeStyle=c?"rgba(160, 120, 200, 0.08)":"rgba(196, 164, 65, 0.03)",t.lineWidth=.5,t.beginPath(),t.moveTo(u,$),t.lineTo(u,n),t.stroke())}}}}drawPianoKeys(){const t=this.ctx,e=this.gridBottom;t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,$,X,e-$),t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,0,X,$),t.strokeStyle="rgba(196, 164, 65, 0.1)",t.lineWidth=1,t.beginPath(),t.moveTo(X,$),t.lineTo(X,e),t.stroke();for(let n=$t;n<=kt;n++){const s=this.pitchToY(n);if(s<-this.keyHeight||s>e)continue;Jo.has(n%12)&&(t.fillStyle="rgba(20, 24, 40, 0.8)",t.fillRect(0,s,X*.65,this.keyHeight)),n%12===0&&this.keyHeight>=8&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.font=`${Math.min(9,this.keyHeight-1)}px "Cormorant Garamond", serif`,t.fillText(si(n),2,s+this.keyHeight-1)),this.snapToScale&&this.scalePitchClasses.size>0&&this.scalePitchClasses.has((n%12+12)%12)&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.beginPath(),t.arc(X-5,s+this.keyHeight/2,1.5,0,Math.PI*2),t.fill())}}drawGhostNotes(){if(!this.showGhostNotes||!this.composition||!this.trackId)return;const t=this.ctx,e=this.gridBottom;for(const n of this.composition.tracks){if(n.id===this.trackId||n.muted)continue;const s=bi[n.instrument]||"#666666",[i,o,a]=er(s);for(const c of n.notes){const l=this.beatToX(c.startBeat),h=this.pitchToY(c.pitch),u=c.duration*this.beatWidth;if(l+u<X||l>this.canvasW||h+this.keyHeight<$||h>e)continue;t.fillStyle=`rgba(${i},${o},${a},0.15)`,this.roundRect(t,l,h+1,u-1,this.keyHeight-2,2),t.fill()}}}drawNotes(){if(!this.track)return;const t=this.ctx,e=this.gridBottom;for(let n=0;n<this.track.notes.length;n++){const s=this.track.notes[n],i=this.beatToX(s.startBeat),o=this.pitchToY(s.pitch),a=s.duration*this.beatWidth;if(i+a<X||i>this.canvasW||o+this.keyHeight<0||o>e)continue;const c=this.selectedNotes.has(n),l=n===this.hoverNoteIndex,h=.3+s.velocity/127*.5;t.fillStyle=c?`rgba(196, 164, 65, ${h+.2})`:`rgba(65, 130, 225, ${h})`;const u=2;this.roundRect(t,i,o+1,a-1,this.keyHeight-2,u),t.fill(),t.strokeStyle=c?"rgba(196, 164, 65, 0.8)":l?"rgba(100, 160, 255, 0.6)":"rgba(65, 130, 225, 0.3)",t.lineWidth=c?1.5:.5,this.roundRect(t,i,o+1,a-1,this.keyHeight-2,u),t.stroke(),(l||c)&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.fillRect(i+a-4,o+2,3,this.keyHeight-4));const d=s.articulation;if(d&&d!=="normal"){const p={staccato:"rgba(255,165,0,0.8)",legato:"rgba(80,200,80,0.8)",accent:"rgba(255,70,70,0.8)",tenuto:"rgba(80,140,255,0.8)",ghost:"rgba(150,150,150,0.6)"},m={staccato:"S",legato:"L",accent:"A",tenuto:"T",ghost:"G"};t.fillStyle=p[d]||"rgba(150,150,150,0.6)",t.fillRect(i,o+1,2,this.keyHeight-2),a>12&&this.keyHeight>=8&&(t.font=`${Math.min(8,this.keyHeight-3)}px "Cormorant Garamond", serif`,t.fillText(m[d]||"",i+4,o+this.keyHeight-2))}}}drawMarquee(){if(!this.marqueeRect)return;const t=this.ctx,{x1:e,y1:n,x2:s,y2:i}=this.marqueeRect,o=Math.min(e,s),a=Math.min(n,i),c=Math.abs(s-e),l=Math.abs(i-n);t.fillStyle="rgba(196, 164, 65, 0.08)",t.fillRect(o,a,c,l),t.strokeStyle="rgba(196, 164, 65, 0.5)",t.lineWidth=1,t.setLineDash([4,3]),t.strokeRect(o,a,c,l),t.setLineDash([])}drawVelocityLane(){if(!this.showVelocityLane||!this.track)return;const t=this.ctx,e=this.canvasW,n=this.gridBottom,s=hs,i=n;t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,i,e,s),t.strokeStyle="rgba(196, 164, 65, 0.2)",t.lineWidth=1,t.beginPath(),t.moveTo(0,i),t.lineTo(e,i),t.stroke(),t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,i,X,s),t.fillStyle="rgba(196, 164, 65, 0.3)",t.font='8px "Cormorant Garamond", serif',t.fillText("VEL",4,i+s/2+3),t.strokeStyle="rgba(196, 164, 65, 0.1)",t.lineWidth=1,t.beginPath(),t.moveTo(X,i),t.lineTo(X,i+s),t.stroke();for(const a of[.25,.5,.75]){const c=i+s*(1-a);t.strokeStyle=a===.5?"rgba(196, 164, 65, 0.12)":"rgba(196, 164, 65, 0.05)",t.lineWidth=.5,t.beginPath(),t.moveTo(X,c),t.lineTo(e,c),t.stroke()}const o=s-4;for(let a=0;a<this.track.notes.length;a++){const c=this.track.notes[a],l=this.beatToX(c.startBeat);if(l<X-2||l>e+2)continue;const h=c.velocity/127*o,u=Math.max(3,Math.min(8,c.duration*this.beatWidth*.6)),d=l+1,p=i+s-2-h,m=this.selectedNotes.has(a);t.fillStyle=m?"rgba(196, 164, 65, 0.8)":"rgba(65, 130, 225, 0.6)",t.fillRect(d,p,u,h),t.fillStyle=m?"rgba(196, 164, 65, 1)":"rgba(100, 160, 255, 0.8)",t.fillRect(d-1,p-1,u+2,2)}if(this.velocityCurveStart&&this.velocityCurveEnd){const a=this.velocityCurveStart,c=this.velocityCurveEnd,l=this.beatToX(a.beat),h=this.beatToX(c.beat),u=d=>i+s-2-d/127*o;if(t.strokeStyle="rgba(196, 164, 65, 0.6)",t.lineWidth=2,t.beginPath(),this.velocityDrawMode==="arc"){const p=a.velocity,m=c.velocity,y=Math.max(p,m)+Math.abs(m-p)*.3;for(let g=0;g<=40;g++){const f=g/40,b=l+(h-l)*f,w=p*(1-f)*(1-f)+2*y*f*(1-f)+m*f*f,k=u(Math.max(1,Math.min(127,w)));g===0?t.moveTo(b,k):t.lineTo(b,k)}}else t.moveTo(l,u(a.velocity)),t.lineTo(h,u(c.velocity));t.stroke()}}drawSectionBands(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx,e=this.gridBottom;for(const n of this.sections){const[s,i,o]=Cn[n.type]??[150,150,150],a=Math.max(X,this.beatToX(n.startBeat)),c=Math.min(this.canvasW,this.beatToX(n.endBeat));if(c<=a)continue;t.fillStyle=`rgba(${s},${i},${o},0.045)`,t.fillRect(a,$,c-a,e-$);const l=t.createLinearGradient(0,$,0,$+20);l.addColorStop(0,`rgba(${s},${i},${o},0.06)`),l.addColorStop(1,`rgba(${s},${i},${o},0)`),t.fillStyle=l,t.fillRect(a,$,c-a,20)}}drawRulerSectionStrips(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx;for(const e of this.sections){const[n,s,i]=Cn[e.type]??[150,150,150],o=Math.max(X,this.beatToX(e.startBeat)),a=Math.min(this.canvasW,this.beatToX(e.endBeat));a<=o||(t.fillStyle=`rgba(${n},${s},${i},0.35)`,t.fillRect(o,$-2,a-o,2))}}drawSectionBoundaries(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx,e=this.gridBottom,n=new Map;for(const s of this.sections){const[i,o,a]=Cn[s.type]??[150,150,150];n.has(s.startBeat)||n.set(s.startBeat,[i,o,a]),n.has(s.endBeat)||n.set(s.endBeat,[i,o,a])}for(const[s,[i,o,a]]of n){const c=this.beatToX(s);c<=X||c>=this.canvasW||(t.strokeStyle=`rgba(${i},${o},${a},0.3)`,t.lineWidth=1,t.beginPath(),t.moveTo(c,$),t.lineTo(c,e),t.stroke(),t.fillStyle=`rgba(${i},${o},${a},0.4)`,t.beginPath(),t.moveTo(c-3,$),t.lineTo(c+3,$),t.lineTo(c,$-5),t.closePath(),t.fill())}}drawSectionLabels(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx;t.font='8px "Cormorant Garamond", serif';for(const e of this.sections){const[n,s,i]=Cn[e.type]??[150,150,150],o=Math.max(X,this.beatToX(e.startBeat)),c=Math.min(this.canvasW,this.beatToX(e.endBeat))-o;if(c<24)continue;const l=(e.name||e.type).toUpperCase(),h=t.measureText(l).width,u=Math.min(h+10,c-4),d=14,p=o+3,m=$+3;t.fillStyle="rgba(5,8,16,0.7)",this.roundRect(t,p,m,u,d,3),t.fill(),t.strokeStyle=`rgba(${n},${s},${i},0.4)`,t.lineWidth=.5,this.roundRect(t,p,m,u,d,3),t.stroke(),t.save(),t.beginPath(),t.rect(p+1,m,u-2,d),t.clip(),t.fillStyle=`rgba(${n},${s},${i},0.8)`,t.fillText(l,p+5,m+10),t.restore()}}drawPlayhead(){const t=this.beatToX(this.playheadBeat);if(t<X||t>this.canvasW)return;const e=this.ctx;if(this.isPlaying){const n=e.createLinearGradient(t-12,0,t,0);n.addColorStop(0,"rgba(196, 164, 65, 0)"),n.addColorStop(1,"rgba(196, 164, 65, 0.06)"),e.fillStyle=n,e.fillRect(t-12,$,12,this.gridBottom-$)}e.strokeStyle="rgba(196, 164, 65, 0.7)",e.lineWidth=1.5,e.beginPath(),e.moveTo(t,$),e.lineTo(t,this.canvasH),e.stroke(),e.fillStyle="rgba(196, 164, 65, 0.8)",e.beginPath(),e.moveTo(t-4,0),e.lineTo(t+4,0),e.lineTo(t,7),e.closePath(),e.fill(),e.strokeStyle="rgba(196, 164, 65, 0.5)",e.lineWidth=1,e.beginPath(),e.moveTo(t,7),e.lineTo(t,$),e.stroke()}roundRect(t,e,n,s,i,o){t.beginPath(),t.moveTo(e+o,n),t.lineTo(e+s-o,n),t.quadraticCurveTo(e+s,n,e+s,n+o),t.lineTo(e+s,n+i-o),t.quadraticCurveTo(e+s,n+i,e+s-o,n+i),t.lineTo(e+o,n+i),t.quadraticCurveTo(e,n+i,e,n+i-o),t.lineTo(e,n+o),t.quadraticCurveTo(e,n,e+o,n),t.closePath()}hitTestNote(t,e){if(!this.track)return null;for(let n=this.track.notes.length-1;n>=0;n--){const s=this.track.notes[n],i=this.beatToX(s.startBeat),o=this.pitchToY(s.pitch),a=s.duration*this.beatWidth;if(t>=i&&t<=i+a&&e>=o&&e<=o+this.keyHeight)return t>=i+a-6?{index:n,edge:"end"}:{index:n,edge:"body"}}return null}hitTestVelocityBar(t,e){if(!this.track||!this.showVelocityLane)return-1;const n=this.gridBottom,s=hs;if(e<n||e>n+s)return-1;const i=s-4;for(let o=this.track.notes.length-1;o>=0;o--){const a=this.track.notes[o],c=this.beatToX(a.startBeat),l=Math.max(3,Math.min(8,a.duration*this.beatWidth*.6)),h=c+1,u=a.velocity/127*i,d=n+s-2-u;if(t>=h-2&&t<=h+l+2&&e>=d-4&&e<=d+6)return o}return-1}onMouseDown(t){if(!this.track)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,s=t.clientY-e.top;if(n<X)return;if(s<$){this.isSettingLoop=!0,this.loopDragStartBeat=this.xToBeat(n),this.loopStartBeat=this.loopDragStartBeat,this.loopEndBeat=this.loopDragStartBeat,this.draw();return}if(s>=this.gridBottom&&this.showVelocityLane){if(this.velocityDrawMode!=="off"){const a=this.xToBeat(n),c=this.yToVelocity(s);this.velocityCurveStart={beat:a,velocity:c},this.velocityCurveEnd={beat:a,velocity:c},this.velocityCurvePreDrag=this.track.notes.map(l=>this.snapshotNote(l)),this.draw();return}const o=this.hitTestVelocityBar(n,s);if(o>=0){const a=new Map;if(a.set(o,this.track.notes[o].velocity),this.selectedNotes.has(o))for(const c of this.selectedNotes)c<this.track.notes.length&&a.set(c,this.track.notes[c].velocity);else this.selectedNotes.clear(),this.selectedNotes.add(o);this.preDragSnapshots=[];for(const c of a.keys())this.preDragSnapshots.push(this.snapshotNote(this.track.notes[c]));this.velocityDrag={noteIndex:o,startY:s,origVelocity:this.track.notes[o].velocity,origVelocities:a},this.draw()}return}const i=this.hitTestNote(n,s);if(i){const o=this.track.notes[i.index];t.shiftKey?this.selectedNotes.has(i.index)?this.selectedNotes.delete(i.index):this.selectedNotes.add(i.index):this.selectedNotes.has(i.index)||(this.selectedNotes.clear(),this.selectedNotes.add(i.index)),this.preDragSnapshots=[];for(const a of this.selectedNotes)a<this.track.notes.length&&this.preDragSnapshots.push(this.snapshotNote(this.track.notes[a]));i.edge==="end"?this.drag={type:"resize-end",noteIndex:i.index,startX:n,startY:s,origBeat:o.startBeat,origPitch:o.pitch,origDuration:o.duration}:this.drag={type:"move",noteIndex:i.index,startX:n,startY:s,origBeat:o.startBeat,origPitch:o.pitch,origDuration:o.duration},this.draw()}else if(this.mode==="select")t.shiftKey||this.selectedNotes.clear(),this.marqueeRect={x1:n,y1:s,x2:n,y2:s},this.drag={type:"select-box",noteIndex:-1,startX:n,startY:s,origBeat:0,origPitch:0,origDuration:0},this.draw();else{if(t.shiftKey||this.selectedNotes.clear(),this.trackId){const o=this.snapBeat(this.xToBeat(n)),a=this.snapPitch(this.yToPitch(s));if(a>=$t&&a<=kt&&o>=1){const c=this.defaultArticulation==="normal"?void 0:this.defaultArticulation,l={pitch:a,startBeat:o,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:c,trackId:this.trackId};this.track.notes.push(l),this.pushUndo({type:"add",added:[this.snapshotNote(l)]}),this.send({type:"add_notes",trackId:this.trackId,notes:[{pitch:a,startBeat:o,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:c}]})}}this.draw()}}onMouseMove(t){if(!this.track){this.tooltipEl.style.display="none";return}const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,s=t.clientY-e.top;if((this.isSettingLoop||this.velocityDrag||this.drag||this.velocityCurveStart)&&(this.tooltipEl.style.display="none"),this.isSettingLoop){const i=this.xToBeat(n);i<this.loopDragStartBeat?(this.loopStartBeat=i,this.loopEndBeat=this.loopDragStartBeat):(this.loopStartBeat=this.loopDragStartBeat,this.loopEndBeat=i),this.draw();return}if(this.velocityCurveStart&&this.velocityCurveEnd!==null){const i=this.xToBeat(n),o=this.yToVelocity(s);this.velocityCurveEnd={beat:i,velocity:o},this.draw();return}if(this.velocityDrag&&this.track){const i=this.velocityDrag.startY-s,o=Math.round(i*1.5);for(const[a,c]of this.velocityDrag.origVelocities)a<this.track.notes.length&&(this.track.notes[a].velocity=Math.max(1,Math.min(127,c+o)));this.draw();return}if(this.drag){if(this.drag.type==="select-box"){this.marqueeRect&&(this.marqueeRect.x2=n,this.marqueeRect.y2=s),this.draw();return}const i=n-this.drag.startX,o=s-this.drag.startY;if(this.drag.type==="move"){const a=i/this.beatWidth,c=-Math.round(o/this.keyHeight),l=this.snapBeat(this.drag.origBeat+a),h=Math.max(1,l)-this.drag.origBeat;let u=0;for(const d of this.selectedNotes){const p=this.track.notes[d];p&&u<this.preDragSnapshots.length&&(p.startBeat=Math.max(1,this.preDragSnapshots[u].startBeat+h),p.pitch=this.snapPitch(Math.max($t,Math.min(kt,this.preDragSnapshots[u].pitch+c)))),u++}}else if(this.drag.type==="resize-end"){const a=i/this.beatWidth,l=Math.max(.25,this.snapBeat(this.drag.origDuration+a+1)-1)-this.drag.origDuration;let h=0;for(const u of this.selectedNotes){const d=this.track.notes[u];d&&h<this.preDragSnapshots.length&&(d.duration=Math.max(.25,this.preDragSnapshots[h].duration+l)),h++}}this.draw()}else{if(s<$&&n>=X){this.canvas.style.cursor="col-resize",this.tooltipEl.style.display="none",this.hoverNoteIndex!==-1&&(this.hoverNoteIndex=-1,this.draw());return}if(s>=this.gridBottom&&this.showVelocityLane){const a=this.hitTestVelocityBar(n,s);this.canvas.style.cursor=a>=0?"ns-resize":"default",this.tooltipEl.style.display="none",this.hoverNoteIndex!==-1&&(this.hoverNoteIndex=-1,this.draw());return}const i=this.hitTestNote(n,s),o=i?i.index:-1;if(o!==this.hoverNoteIndex&&(this.hoverNoteIndex=o,(i==null?void 0:i.edge)==="end"?this.canvas.style.cursor="ew-resize":i?this.canvas.style.cursor="grab":this.canvas.style.cursor=this.mode==="draw"?"crosshair":"default",this.draw()),i&&this.track){const a=this.track.notes[i.index];this.tooltipEl.textContent=`${si(a.pitch)}  beat ${parseFloat(a.startBeat.toFixed(2))}`,this.tooltipEl.style.display="block",this.tooltipEl.style.left=`${Math.min(n+10,this.canvasW-80)}px`,this.tooltipEl.style.top=`${Math.max(s-20,0)}px`}else if(s>$&&s<this.gridBottom&&n>=X){const a=this.yToPitch(s),c=this.snapBeat(this.xToBeat(n));a>=$t&&a<=kt?(this.tooltipEl.textContent=`${si(a)}  beat ${parseFloat(c.toFixed(2))}`,this.tooltipEl.style.display="block",this.tooltipEl.style.left=`${Math.min(n+10,this.canvasW-80)}px`,this.tooltipEl.style.top=`${Math.max(s-20,0)}px`):this.tooltipEl.style.display="none"}else this.tooltipEl.style.display="none"}}onMouseUp(t){var e;if(this.isSettingLoop){this.isSettingLoop=!1,this.loopStartBeat!==null&&this.loopEndBeat!==null&&(this.loopStartBeat=Math.max(1,Math.round(this.loopStartBeat)),this.loopEndBeat=Math.round(this.loopEndBeat),this.loopEndBeat-this.loopStartBeat<1&&(this.loopStartBeat=null,this.loopEndBeat=null)),this.emitLoopChange(),this.draw();return}if(this.velocityCurveStart&&this.velocityCurveEnd&&this.track&&this.trackId){const n=Math.min(this.velocityCurveStart.beat,this.velocityCurveEnd.beat),s=Math.max(this.velocityCurveStart.beat,this.velocityCurveEnd.beat),i=this.velocityCurveStart.beat<=this.velocityCurveEnd.beat?this.velocityCurveStart.velocity:this.velocityCurveEnd.velocity,o=this.velocityCurveStart.beat<=this.velocityCurveEnd.beat?this.velocityCurveEnd.velocity:this.velocityCurveStart.velocity,a=this.velocityCurvePreDrag;for(const h of this.track.notes)if(h.startBeat>=n&&h.startBeat<=s&&s>n){const u=(h.startBeat-n)/(s-n);let d;if(this.velocityDrawMode==="arc"){const p=Math.max(i,o)+Math.abs(o-i)*.3;d=i*(1-u)*(1-u)+2*p*u*(1-u)+o*u*u}else d=i+(o-i)*u;h.velocity=Math.max(1,Math.min(127,Math.round(d)))}const c=this.track.notes.map(h=>this.snapshotNote(h));a.some((h,u)=>u<c.length&&h.velocity!==c[u].velocity)&&this.pushUndo({type:"velocity",before:a,after:c}),this.velocityCurveStart=null,this.velocityCurveEnd=null,this.velocityCurvePreDrag=[],this.commitNotes(),this.draw();return}if(this.velocityDrag&&this.track&&this.trackId){const n=[];for(const s of this.velocityDrag.origVelocities.keys())s<this.track.notes.length&&n.push(this.snapshotNote(this.track.notes[s]));this.preDragSnapshots.length>0&&n.length>0&&this.preDragSnapshots.some((i,o)=>o<n.length&&i.velocity!==n[o].velocity)&&this.pushUndo({type:"velocity",before:this.preDragSnapshots,after:n}),this.velocityDrag=null,this.preDragSnapshots=[],this.commitNotes(),this.draw();return}if(((e=this.drag)==null?void 0:e.type)==="select-box"&&this.marqueeRect&&this.track){const{x1:n,y1:s,x2:i,y2:o}=this.marqueeRect,a=Math.min(n,i),c=Math.min(s,o),l=Math.abs(i-n),h=Math.abs(o-s);if(l>3||h>3)for(let u=0;u<this.track.notes.length;u++){const d=this.track.notes[u],p=this.beatToX(d.startBeat),m=this.pitchToY(d.pitch),y=d.duration*this.beatWidth,g=this.keyHeight;p+y>a&&p<a+l&&m+g>c&&m<c+h&&this.selectedNotes.add(u)}this.marqueeRect=null,this.drag=null,this.draw();return}if(this.drag&&this.track&&this.trackId){if(this.preDragSnapshots.length>0&&(this.drag.type==="move"||this.drag.type==="resize-end")){const n=[];for(const o of this.selectedNotes)o<this.track.notes.length&&n.push(this.snapshotNote(this.track.notes[o]));const s=this.drag.type==="move"?"move":"resize";this.preDragSnapshots.some((o,a)=>{if(a>=n.length)return!1;const c=n[a];return o.pitch!==c.pitch||Math.abs(o.startBeat-c.startBeat)>.001||Math.abs(o.duration-c.duration)>.001})&&this.pushUndo({type:s,before:this.preDragSnapshots,after:n})}this.preDragSnapshots=[],this.commitNotes(),this.drag=null}}onDoubleClick(t){if(!this.track||!this.trackId)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,s=t.clientY-e.top;if(n<X)return;if(s<$){this.clearLoop();return}if(s>=this.gridBottom&&this.showVelocityLane)return;const i=this.hitTestNote(n,s);if(i)this.selectedNotes.clear(),this.selectedNotes.add(i.index),this.deleteSelectedNotes();else if(this.mode==="select"){const o=this.snapBeat(this.xToBeat(n)),a=this.snapPitch(this.yToPitch(s));if(a<$t||a>kt||o<1)return;const c=this.defaultArticulation==="normal"?void 0:this.defaultArticulation,l={pitch:a,startBeat:o,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:c,trackId:this.trackId};this.track.notes.push(l),this.pushUndo({type:"add",added:[this.snapshotNote(l)]}),this.send({type:"add_notes",trackId:this.trackId,notes:[{pitch:a,startBeat:o,duration:this.defaultDuration,velocity:this.defaultVelocity,articulation:c}]})}}onWheel(t){if(t.preventDefault(),this.isPlaying&&(this.autoFollow=!1),t.altKey){const e=t.deltaY>0?.9:1.1;this.zoomY=Math.max(.5,Math.min(3,this.zoomY*e))}else if(t.ctrlKey||t.metaKey){const e=t.deltaY>0?.9:1.1;this.zoomX=Math.max(.3,Math.min(4,this.zoomX*e))}else t.shiftKey?this.scrollX+=(t.deltaX||t.deltaY)/this.beatWidth:(this.scrollY+=t.deltaY/this.keyHeight,t.deltaX!==0&&(this.scrollX+=t.deltaX/this.beatWidth));this.clampScroll(),this.draw()}deleteSelectedNotes(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const t=Array.from(this.selectedNotes).sort((n,s)=>s-n),e=[];for(const n of t)n>=0&&n<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[n]));for(const n of t)n>=0&&n<this.track.notes.length&&this.track.notes.splice(n,1);this.pushUndo({type:"delete",deleted:e}),this.selectedNotes.clear(),this.commitNotes(),this.draw()}onContextMenu(t){if(t.preventDefault(),!this.track)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,s=t.clientY-e.top,i=this.hitTestNote(n,s);if(!i){this.closeContextMenu();return}this.selectedNotes.has(i.index)||(this.selectedNotes.clear(),this.selectedNotes.add(i.index),this.draw()),this.closeContextMenu();const o=document.createElement("div");o.style.cssText=`
      position: fixed; z-index: 1000;
      left: ${t.clientX}px; top: ${t.clientY}px;
      background: rgba(10, 14, 28, 0.95);
      border: 1px solid rgba(196, 164, 65, 0.2);
      border-radius: 6px; padding: 4px 0;
      backdrop-filter: blur(12px);
      font: 11px "Cormorant Garamond", serif;
      min-width: 120px;
    `;const a=[["Normal","normal",""],["Staccato","staccato","S"],["Legato","legato","L"],["Accent","accent","A"],["Tenuto","tenuto","T"],["Ghost","ghost","G"]];for(const[h,u,d]of a){const p=document.createElement("div");p.style.cssText=`
        padding: 4px 12px; cursor: pointer; display: flex;
        justify-content: space-between; align-items: center;
        color: rgba(196, 164, 65, 0.7);
      `,p.innerHTML=`<span>${h}</span>${d?`<span style="color: rgba(196,164,65,0.35); font-size: 10px; margin-left: 16px;">${d}</span>`:""}`,p.addEventListener("mouseenter",()=>{p.style.background="rgba(196, 164, 65, 0.08)"}),p.addEventListener("mouseleave",()=>{p.style.background="transparent"}),p.addEventListener("click",()=>{this.setArticulationOnSelected(u),this.closeContextMenu()}),o.appendChild(p)}document.body.appendChild(o),this.contextMenuEl=o;const c=h=>{o.contains(h.target)||(this.closeContextMenu(),document.removeEventListener("mousedown",c))},l=h=>{h.key==="Escape"&&(this.closeContextMenu(),document.removeEventListener("keydown",l))};setTimeout(()=>{document.addEventListener("mousedown",c),document.addEventListener("keydown",l)},0)}closeContextMenu(){this.contextMenuEl&&(this.contextMenuEl.remove(),this.contextMenuEl=null)}yToVelocity(t){const e=this.gridBottom,n=hs,s=1-(t-e-2)/(n-4);return Math.max(1,Math.min(127,Math.round(s*127)))}splitSelectedAtPlayhead(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const t=this.playheadBeat,e=[],n=[],s=.0625,i=Array.from(this.selectedNotes).sort((o,a)=>a-o);for(const o of i){const a=this.track.notes[o];if(!a)continue;const c=a.startBeat+a.duration;if(t<=a.startBeat+s||t>=c-s)continue;e.push(this.snapshotNote(a));const l=t-a.startBeat,h=c-t,u={pitch:a.pitch,startBeat:a.startBeat,duration:l,velocity:a.velocity,articulation:a.articulation},d={pitch:a.pitch,startBeat:t,duration:h,velocity:a.velocity,articulation:a.articulation};n.push(u,d),this.track.notes.splice(o,1),this.track.notes.push({...u,trackId:this.trackId},{...d,trackId:this.trackId})}e.length>0&&(this.pushUndo({type:"compound",deleted:e,added:n}),this.selectedNotes.clear(),this.commitNotes(),this.draw())}joinSelectedNotes(){if(!this.track||!this.trackId||this.selectedNotes.size<2)return;const t=.01,e=new Map;for(const i of this.selectedNotes){const o=this.track.notes[i];if(!o)continue;let a=e.get(o.pitch);a||(a=[],e.set(o.pitch,a)),a.push(i)}const n=[],s=[];for(const[,i]of e){if(i.length<2)continue;i.sort((a,c)=>this.track.notes[a].startBeat-this.track.notes[c].startBeat);const o=[[i[0]]];for(let a=1;a<i.length;a++){const c=this.track.notes[i[a-1]],l=this.track.notes[i[a]];Math.abs(c.startBeat+c.duration-l.startBeat)<=t?o[o.length-1].push(i[a]):o.push([i[a]])}for(const a of o){if(a.length<2)continue;for(const u of a)n.push(this.snapshotNote(this.track.notes[u]));const c=this.track.notes[a[0]],l=this.track.notes[a[a.length-1]],h={pitch:c.pitch,startBeat:c.startBeat,duration:l.startBeat+l.duration-c.startBeat,velocity:c.velocity,articulation:c.articulation};s.push(h)}}if(n.length>0){const i=n.map(o=>this.findNoteIndex(o)).filter(o=>o>=0).sort((o,a)=>a-o);for(const o of i)this.track.notes.splice(o,1);for(const o of s)this.track.notes.push({...o,trackId:this.trackId});this.pushUndo({type:"compound",deleted:n,added:s}),this.selectedNotes.clear(),this.commitNotes(),this.draw()}}setArticulationOnSelected(t){if(!this.track||this.selectedNotes.size===0)return;const e=[];for(const s of this.selectedNotes)s<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[s]));for(const s of this.selectedNotes){const i=this.track.notes[s];i&&(i.articulation=t==="normal"?void 0:t)}const n=[];for(const s of this.selectedNotes)s<this.track.notes.length&&n.push(this.snapshotNote(this.track.notes[s]));this.pushUndo({type:"articulation",before:e,after:n}),this.commitNotes(),this.draw()}commitNotes(){!this.track||!this.trackId||(this.send({type:"clear_track",trackId:this.trackId}),this.track.notes.length>0&&this.send({type:"add_notes",trackId:this.trackId,notes:this.track.notes.map(t=>({pitch:t.pitch,startBeat:t.startBeat,duration:t.duration,velocity:t.velocity,articulation:t.articulation}))}))}};v(Bn,"STEP_KEY_MAP",{a:0,s:2,d:4,f:5,g:7,h:9,j:11,k:12,w:1,e:3,t:6,y:8,u:10});let _i=Bn;const km=["julia","mandelbrot","domain-warp","voronoi","flow-field","kaleidoscope","reaction-diffusion"],Tm=["crossfade","hard-cut","zoom-punch","pull-back","flash-white","flash-black","bloom-burst","ripple"],Cm=["cosmic","warm-jazz","neon-electric","earth-ambient","ocean-deep","fire-forge","aurora","midnight","sunrise","crystal","hip-hop-gold","world-spice","punk-raw","gospel-light","vapor-wave","forest-night"],nr={intro:"rgba(100, 160, 255, 0.5)",verse:"rgba(100, 200, 100, 0.5)",chorus:"rgba(255, 180, 50, 0.5)",bridge:"rgba(180, 100, 255, 0.5)",outro:"rgba(100, 160, 255, 0.3)",drop:"rgba(255, 80, 80, 0.6)",breakdown:"rgba(80, 80, 255, 0.4)",buildup:"rgba(255, 200, 80, 0.5)",solo:"rgba(255, 100, 200, 0.5)"};class Sm{constructor(t,e){v(this,"container");v(this,"send");v(this,"sections",[]);v(this,"totalBeats",64);v(this,"timelineEl");v(this,"listEl");v(this,"panelEl");this.container=t,this.send=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const s=document.createElement("div");s.className="editor-panel-title",s.innerHTML='<span class="editor-panel-chevron">▼</span> Sections',n.addEventListener("click",()=>this.toggle());const i=document.createElement("div");i.className="editor-panel-header-actions";const o=document.createElement("button");o.className="editor-btn small primary",o.textContent="+ Add",o.addEventListener("click",c=>{c.stopPropagation(),this.showAddForm()}),i.appendChild(o),n.appendChild(s),n.appendChild(i),this.panelEl.appendChild(n);const a=document.createElement("div");a.className="editor-panel-body",this.timelineEl=document.createElement("div"),this.timelineEl.className="section-timeline",a.appendChild(this.timelineEl),this.listEl=document.createElement("div"),this.listEl.className="section-list",a.appendChild(this.listEl),this.panelEl.appendChild(a),this.container.appendChild(this.panelEl),this.render()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}updateSections(t){this.sections=t,t.length>0&&(this.totalBeats=Math.max(...t.map(e=>e.endBeat))),this.render()}render(){if(this.timelineEl.innerHTML="",this.sections.length===0)this.timelineEl.style.display="none";else{this.timelineEl.style.display="flex";for(const t of this.sections){const e=document.createElement("div");e.className="section-block";const n=(t.endBeat-t.startBeat)/this.totalBeats*100;e.style.flex=`0 0 ${n}%`,e.style.background=nr[t.type]||"rgba(128,128,128,0.3)",e.textContent=t.name,e.title=`${t.type} (beats ${t.startBeat}-${t.endBeat})`,this.timelineEl.appendChild(e)}}if(this.listEl.innerHTML="",this.sections.length===0){const t=document.createElement("div");t.style.cssText="text-align: center; padding: 12px; color: rgba(196,164,65,0.3); font-size: 11px;",t.textContent="No sections defined",this.listEl.appendChild(t);return}for(const t of this.sections){const e=document.createElement("div");e.className="section-item";const n=document.createElement("div");n.className="section-color-dot",n.style.background=nr[t.type]||"rgba(128,128,128,0.5)",e.appendChild(n);const s=document.createElement("div");s.className="section-item-info",s.textContent=`${t.name} (${t.type})`,e.appendChild(s);const i=document.createElement("div");i.className="section-item-beats",i.textContent=`${t.startBeat}-${t.endBeat}`,e.appendChild(i);const o=document.createElement("div");o.className="section-energy-bar";const a=document.createElement("div");if(a.className="section-energy-fill",a.style.width=`${Math.round(t.energyLevel*100)}%`,o.appendChild(a),o.title=`Energy: ${Math.round(t.energyLevel*100)}%`,e.appendChild(o),t.visualMode){const l=document.createElement("span");l.className="section-override-badge mode",l.textContent=t.visualMode.slice(0,4),l.title=`Mode: ${t.visualMode}`,e.appendChild(l)}if(t.visualTheme){const l=document.createElement("span");l.className="section-override-badge theme",l.textContent=t.visualTheme.slice(0,5),l.title=`Theme: ${t.visualTheme}`,e.appendChild(l)}if(t.transitionIn){const l=document.createElement("span");l.className="section-override-badge transition",l.textContent=t.transitionIn.slice(0,5),l.title=`Transition: ${t.transitionIn}`,e.appendChild(l)}const c=document.createElement("button");c.className="editor-btn small danger",c.textContent="Del",c.addEventListener("click",()=>{this.send({type:"remove_section",sectionId:t.id})}),e.appendChild(c),this.listEl.appendChild(e)}}showAddForm(){if(this.listEl.querySelector(".add-section-form"))return;const t=document.createElement("div");t.className="section-item add-section-form",t.style.flexDirection="column",t.style.gap="6px",t.style.padding="8px";const e=document.createElement("div");e.style.display="flex",e.style.gap="6px";const n=document.createElement("input");n.className="editor-input",n.placeholder="Name",n.style.flex="1",e.appendChild(n);const s=document.createElement("select");s.className="editor-select";for(const x of["intro","verse","chorus","bridge","outro","drop","breakdown","buildup","solo"]){const E=document.createElement("option");E.value=x,E.textContent=x,s.appendChild(E)}e.appendChild(s),t.appendChild(e);const i=document.createElement("div");i.style.display="flex",i.style.gap="6px",i.style.alignItems="center";const o=document.createElement("span");o.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",o.textContent="Start:",i.appendChild(o);const a=document.createElement("input");a.className="editor-input",a.type="number",a.min="1",a.value="1",a.style.width="50px",i.appendChild(a);const c=document.createElement("span");c.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",c.textContent="End:",i.appendChild(c);const l=document.createElement("input");l.className="editor-input",l.type="number",l.min="2",l.value="17",l.style.width="50px",i.appendChild(l),t.appendChild(i);const h=document.createElement("div");h.style.display="flex",h.style.gap="6px",h.style.alignItems="center",h.style.flexWrap="wrap";const u=document.createElement("span");u.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",u.textContent="Energy:",h.appendChild(u);const d=document.createElement("input");d.type="range",d.min="0",d.max="100",d.value="50",d.style.cssText="width: 60px; height: 4px; -webkit-appearance: none; appearance: none; background: rgba(255,255,255,0.1); border-radius: 2px; outline: none; cursor: pointer;",h.appendChild(d);const p=document.createElement("span");p.style.cssText="font-size: 10px; color: rgba(196,164,65,0.5); min-width: 24px;",p.textContent="50%",d.addEventListener("input",()=>{p.textContent=d.value+"%"}),h.appendChild(p),t.appendChild(h);const m=document.createElement("div");m.style.display="flex",m.style.gap="4px",m.style.alignItems="center";const y=document.createElement("select");y.className="editor-select",y.style.fontSize="10px";const g=document.createElement("option");g.value="",g.textContent="Mode: auto",y.appendChild(g);for(const x of km){const E=document.createElement("option");E.value=x,E.textContent=x,y.appendChild(E)}m.appendChild(y);const f=document.createElement("select");f.className="editor-select",f.style.fontSize="10px";const b=document.createElement("option");b.value="",b.textContent="Theme: auto",f.appendChild(b);for(const x of Cm){const E=document.createElement("option");E.value=x,E.textContent=x,f.appendChild(E)}m.appendChild(f);const w=document.createElement("select");w.className="editor-select",w.style.fontSize="10px";const k=document.createElement("option");k.value="",k.textContent="Transition: none",w.appendChild(k);for(const x of Tm){const E=document.createElement("option");E.value=x,E.textContent=x,w.appendChild(E)}m.appendChild(w),t.appendChild(m);const _=document.createElement("div");_.style.display="flex",_.style.gap="6px",_.style.justifyContent="flex-end";const C=document.createElement("button");C.className="editor-btn small",C.textContent="Cancel",C.addEventListener("click",()=>t.remove()),_.appendChild(C);const T=document.createElement("button");T.className="editor-btn small primary",T.textContent="Add",T.addEventListener("click",()=>{const x=s.value,E=n.value.trim()||x.charAt(0).toUpperCase()+x.slice(1),A=parseInt(a.value)||1,M=parseInt(l.value)||A+16,I={name:E,type:x,startBeat:A,endBeat:M,energyLevel:parseInt(d.value)/100};if(y.value&&(I.visualMode=y.value),f.value&&(I.visualTheme=f.value),w.value&&(I.transitionIn=w.value),this.send({type:"add_section",section:I}))t.remove();else{let P=t.querySelector(".add-section-error");P||(P=document.createElement("div"),P.className="add-section-error",P.style.cssText="color: #ef4444; font-size: 11px; text-align: center; margin-top: 4px;",t.appendChild(P)),P.textContent="Not connected to server. Check that the MCP server is running."}}),_.appendChild(T),t.appendChild(_),this.listEl.insertBefore(t,this.listEl.firstChild),n.focus()}}const Em=["julia","mandelbrot","domain-warp","voronoi","flow-field","kaleidoscope","reaction-diffusion"],sr=[{param:"bloomIntensity",label:"Bloom",min:0,max:1,step:.01,defaultValue:.15},{param:"trailAmount",label:"Motion Trails",min:0,max:1,step:.01,defaultValue:0},{param:"vignetteStrength",label:"Vignette",min:0,max:1,step:.01,defaultValue:.5},{param:"chromaticAmount",label:"Chromatic",min:0,max:.01,step:.001,defaultValue:0},{param:"anamorphicStreak",label:"Anam. Streak",min:0,max:.5,step:.01,defaultValue:0}];let ir=!1;function Mm(){if(ir)return;ir=!0;const r=document.createElement("style");r.textContent=`
.visual-slider {
  -webkit-appearance: none;
  appearance: none;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  outline: none;
  cursor: pointer;
  flex: 1;
}
.visual-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(196, 164, 65, 0.7);
  cursor: pointer;
}
.visual-slider::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(196, 164, 65, 0.7);
  border: none;
  cursor: pointer;
}
.visual-toggle-switch {
  width: 28px;
  height: 16px;
  border-radius: 8px;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(196,164,65,0.15);
  cursor: pointer;
  position: relative;
  transition: background 0.2s, border-color 0.2s;
  flex-shrink: 0;
}
.visual-toggle-switch.on {
  background: rgba(196,164,65,0.3);
  border-color: rgba(196,164,65,0.5);
}
.visual-toggle-switch::after {
  content: '';
  position: absolute;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(196,164,65,0.5);
  top: 2px;
  left: 2px;
  transition: transform 0.2s;
}
.visual-toggle-switch.on::after {
  transform: translateX(12px);
  background: rgba(196,164,65,0.9);
}
.visual-subheading {
  font-size: 9px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(196,164,65,0.35);
  margin: 12px 0 6px;
  padding-bottom: 4px;
  border-bottom: 1px solid rgba(196,164,65,0.06);
}
.visual-slider-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
.visual-slider-label {
  min-width: 70px;
  font-size: 11px;
  color: rgba(196,164,65,0.4);
  text-align: left;
}
.visual-slider-value {
  min-width: 35px;
  font-size: 11px;
  color: rgba(196,164,65,0.5);
  text-align: right;
}
.visual-theme-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.visual-theme-swatch {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1px solid rgba(196,164,65,0.2);
  flex-shrink: 0;
}
`,document.head.appendChild(r)}function Sn(r,t){return t>=1?String(Math.round(r)):t>=.1?r.toFixed(1):t>=.01?r.toFixed(2):r.toFixed(3)}function Im(r){const t=ln.get(r);return t?`conic-gradient(${t.palette.map(n=>{const s=Math.round(n.color[0]*255),i=Math.round(n.color[1]*255),o=Math.round(n.color[2]*255);return`rgb(${s},${i},${o})`}).join(", ")})`:"rgba(128,128,128,0.3)"}class Am{constructor(t,e,n){v(this,"panelEl");v(this,"themeSelect");v(this,"themeSwatchEl");v(this,"modeSelect");v(this,"postSliders",new Map);v(this,"audioReactivityInput");v(this,"audioReactivityReadout");v(this,"particleToggle");v(this,"particleIntensityInput");v(this,"particleIntensityReadout");v(this,"deps");v(this,"send");this.send=e,this.deps=n,Mm(),this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel collapsed";const s=document.createElement("div");s.className="editor-panel-header";const i=document.createElement("div");i.className="editor-panel-title",i.innerHTML='<span class="editor-panel-chevron">▼</span> Visuals',s.addEventListener("click",()=>this.toggle()),s.appendChild(i),this.panelEl.appendChild(s);const o=document.createElement("div");o.className="editor-panel-body";const a=document.createElement("div");a.className="visual-theme-row";const c=document.createElement("span");c.className="visual-slider-label",c.textContent="Theme",a.appendChild(c),this.themeSelect=document.createElement("select"),this.themeSelect.className="editor-select",this.themeSelect.style.flex="1";const l=document.createElement("option");l.value="auto",l.textContent="Auto",this.themeSelect.appendChild(l);for(const[T,x]of ln){const E=document.createElement("option");E.value=T,E.textContent=x.name,this.themeSelect.appendChild(E)}this.themeSelect.addEventListener("change",()=>{const T=this.themeSelect.value;this.send({type:"set_theme",themeId:T==="auto"?"auto":T}),this.updateSwatchFromSelect()}),a.appendChild(this.themeSelect),this.themeSwatchEl=document.createElement("div"),this.themeSwatchEl.className="visual-theme-swatch",this.updateSwatchFromSelect(),a.appendChild(this.themeSwatchEl),o.appendChild(a);const h=document.createElement("div");h.className="visual-theme-row";const u=document.createElement("span");u.className="visual-slider-label",u.textContent="Mode",h.appendChild(u),this.modeSelect=document.createElement("select"),this.modeSelect.className="editor-select",this.modeSelect.style.flex="1";for(const T of Em){const x=document.createElement("option");x.value=T,x.textContent=T,this.modeSelect.appendChild(x)}this.modeSelect.addEventListener("change",()=>{this.send({type:"set_visualization_mode",mode:this.modeSelect.value})}),h.appendChild(this.modeSelect),o.appendChild(h),o.appendChild(this.createSubheading("Post-Processing"));for(const T of sr){const{row:x,input:E,readout:A}=this.createSliderRow(T);E.addEventListener("input",()=>{const M=parseFloat(E.value);A.textContent=Sn(M,T.step),n.mapper.setPostProcessOverride(T.param,M),n.onRenderIdle()}),this.postSliders.set(T.param,{input:E,readout:A}),o.appendChild(x)}const d=document.createElement("button");d.className="editor-btn small",d.textContent="Reset to Auto",d.style.marginTop="6px",d.style.marginBottom="4px",d.addEventListener("click",()=>{n.mapper.clearPostProcessOverrides();for(const T of sr){const x=this.postSliders.get(T.param);x&&(x.input.value=String(T.defaultValue),x.readout.textContent=Sn(T.defaultValue,T.step))}n.onRenderIdle()}),o.appendChild(d),o.appendChild(this.createSubheading("Audio Reactivity"));const p={param:"audioReactivity",label:"Master",min:0,max:1,step:.01,defaultValue:1},{row:m,input:y,readout:g}=this.createSliderRow(p);this.audioReactivityInput=y,this.audioReactivityReadout=g,y.addEventListener("input",()=>{const T=parseFloat(y.value);g.textContent=Sn(T,p.step),n.mapper.setAudioReactivityScale(T)}),o.appendChild(m),o.appendChild(this.createSubheading("Particles"));const f=document.createElement("div");f.className="visual-slider-row";const b=document.createElement("span");b.className="visual-slider-label",b.textContent="Enabled",f.appendChild(b),this.particleToggle=document.createElement("div"),this.particleToggle.className="visual-toggle-switch on",this.particleToggle.addEventListener("click",()=>{this.particleToggle.classList.contains("on")?(this.particleToggle.classList.remove("on"),n.particleSystem.setEnabled(!1)):(this.particleToggle.classList.add("on"),n.particleSystem.setEnabled(!0)),n.onRenderIdle()}),f.appendChild(this.particleToggle),o.appendChild(f);const w={param:"particleIntensity",label:"Intensity",min:0,max:2,step:.01,defaultValue:1},{row:k,input:_,readout:C}=this.createSliderRow(w);this.particleIntensityInput=_,this.particleIntensityReadout=C,_.addEventListener("input",()=>{const T=parseFloat(_.value);C.textContent=Sn(T,w.step),n.particleSystem.setIntensity(T)}),o.appendChild(k),this.panelEl.appendChild(o),t.appendChild(this.panelEl)}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}updateTheme(t){document.activeElement!==this.themeSelect&&(t&&ln.has(t)?this.themeSelect.value=t:this.themeSelect.value="auto",this.updateSwatchFromSelect())}updateMode(t){document.activeElement!==this.modeSelect&&(this.modeSelect.value=t)}updateSwatchFromSelect(){const t=this.themeSelect.value;t==="auto"?this.themeSwatchEl.style.background="rgba(128,128,128,0.3)":this.themeSwatchEl.style.background=Im(t)}createSubheading(t){const e=document.createElement("div");return e.className="visual-subheading",e.textContent=t,e}createSliderRow(t){const e=document.createElement("div");e.className="visual-slider-row";const n=document.createElement("span");n.className="visual-slider-label",n.textContent=t.label,e.appendChild(n);const s=document.createElement("input");s.type="range",s.className="visual-slider",s.min=String(t.min),s.max=String(t.max),s.step=String(t.step),s.value=String(t.defaultValue),e.appendChild(s);const i=document.createElement("span");return i.className="visual-slider-value",i.textContent=Sn(t.defaultValue,t.step),e.appendChild(i),{row:e,input:s,readout:i}}}class Nm{constructor(t){v(this,"container");v(this,"tabBar");v(this,"contentArea");v(this,"tabs",new Map);v(this,"activeTabId","");v(this,"changeCallbacks",[]);this.container=t,this.tabBar=document.createElement("div"),this.tabBar.className="editor-right-tabs",this.container.appendChild(this.tabBar),this.contentArea=document.createElement("div"),this.contentArea.className="editor-right-content",this.container.appendChild(this.contentArea)}addTab(t,e,n,s){const i=document.createElement("button");i.className="editor-right-tab",i.innerHTML=`<span class="editor-right-tab-icon">${n}</span>${e}`,i.addEventListener("click",()=>this.switchTab(t)),this.tabBar.appendChild(i);const o=document.createElement("div");o.className="editor-right-tab-pane",o.style.display="none",o.appendChild(s),this.contentArea.appendChild(o),this.tabs.set(t,{button:i,pane:o}),this.tabs.size===1&&this.switchTab(t)}switchTab(t){if(t===this.activeTabId)return;const e=this.tabs.get(t);if(e){for(const[,n]of this.tabs)n.button.classList.remove("active"),n.pane.style.display="none";e.button.classList.add("active"),e.pane.style.display="flex",this.activeTabId=t;for(const n of this.changeCallbacks)n(t)}}getActiveTabId(){return this.activeTabId}getTabContent(t){const e=this.tabs.get(t);return e?e.pane:null}onTabChange(t){this.changeCallbacks.push(t)}}function Pm(r){if(Object.prototype.hasOwnProperty.call(r,"__esModule"))return r;var t=r.default;if(typeof t=="function"){var e=function n(){return this instanceof n?Reflect.construct(t,arguments,this.constructor):t.apply(this,arguments)};e.prototype=t.prototype}else e={};return Object.defineProperty(e,"__esModule",{value:!0}),Object.keys(r).forEach(function(n){var s=Object.getOwnPropertyDescriptor(r,n);Object.defineProperty(e,n,s.get?s:{enumerable:!0,get:function(){return r[n]}})}),e}var Oe={},us={},ii,or;function Rm(){if(or)return ii;or=1;function r(s){var i=new n(s),o=i.readChunk();if(o.id!="MThd")throw"Bad MIDI file.  Expected 'MHdr', got: '"+o.id+"'";for(var a=t(o.data),c=[],l=0;!i.eof()&&l<a.numTracks;l++){var h=i.readChunk();if(h.id!="MTrk")throw"Bad MIDI file.  Expected 'MTrk', got: '"+h.id+"'";var u=e(h.data);c.push(u)}return{header:a,tracks:c}}function t(s){var i=new n(s),o=i.readUInt16(),a=i.readUInt16(),c={format:o,numTracks:a},l=i.readUInt16();return l&32768?(c.framesPerSecond=256-(l>>8),c.ticksPerFrame=l&255):c.ticksPerBeat=l,c}function e(s){for(var i=new n(s),o=[];!i.eof();){var a=l();o.push(a)}return o;var c;function l(){var h={};h.deltaTime=i.readVarInt();var u=i.readUInt8();if((u&240)===240)if(u===255){h.meta=!0;var d=i.readUInt8(),p=i.readVarInt();switch(d){case 0:if(h.type="sequenceNumber",p!==2)throw"Expected length for sequenceNumber event is 2, got "+p;return h.number=i.readUInt16(),h;case 1:return h.type="text",h.text=i.readString(p),h;case 2:return h.type="copyrightNotice",h.text=i.readString(p),h;case 3:return h.type="trackName",h.text=i.readString(p),h;case 4:return h.type="instrumentName",h.text=i.readString(p),h;case 5:return h.type="lyrics",h.text=i.readString(p),h;case 6:return h.type="marker",h.text=i.readString(p),h;case 7:return h.type="cuePoint",h.text=i.readString(p),h;case 32:if(h.type="channelPrefix",p!=1)throw"Expected length for channelPrefix event is 1, got "+p;return h.channel=i.readUInt8(),h;case 33:if(h.type="portPrefix",p!=1)throw"Expected length for portPrefix event is 1, got "+p;return h.port=i.readUInt8(),h;case 47:if(h.type="endOfTrack",p!=0)throw"Expected length for endOfTrack event is 0, got "+p;return h;case 81:if(h.type="setTempo",p!=3)throw"Expected length for setTempo event is 3, got "+p;return h.microsecondsPerBeat=i.readUInt24(),h;case 84:if(h.type="smpteOffset",p!=5)throw"Expected length for smpteOffset event is 5, got "+p;var m=i.readUInt8(),y={0:24,32:25,64:29,96:30};return h.frameRate=y[m&96],h.hour=m&31,h.min=i.readUInt8(),h.sec=i.readUInt8(),h.frame=i.readUInt8(),h.subFrame=i.readUInt8(),h;case 88:if(h.type="timeSignature",p!=2&&p!=4)throw"Expected length for timeSignature event is 4 or 2, got "+p;return h.numerator=i.readUInt8(),h.denominator=1<<i.readUInt8(),p===4?(h.metronome=i.readUInt8(),h.thirtyseconds=i.readUInt8()):(h.metronome=36,h.thirtyseconds=8),h;case 89:if(h.type="keySignature",p!=2)throw"Expected length for keySignature event is 2, got "+p;return h.key=i.readInt8(),h.scale=i.readUInt8(),h;case 127:return h.type="sequencerSpecific",h.data=i.readBytes(p),h;default:return h.type="unknownMeta",h.data=i.readBytes(p),h.metatypeByte=d,h}}else if(u==240){h.type="sysEx";var p=i.readVarInt();return h.data=i.readBytes(p),h}else if(u==247){h.type="endSysEx";var p=i.readVarInt();return h.data=i.readBytes(p),h}else throw"Unrecognised MIDI event type byte: "+u;else{var g;if((u&128)===0){if(c===null)throw"Running status byte encountered before status byte";g=u,u=c,h.running=!0}else g=i.readUInt8(),c=u;var f=u>>4;switch(h.channel=u&15,f){case 8:return h.type="noteOff",h.noteNumber=g,h.velocity=i.readUInt8(),h;case 9:var b=i.readUInt8();return h.type=b===0?"noteOff":"noteOn",h.noteNumber=g,h.velocity=b,b===0&&(h.byte9=!0),h;case 10:return h.type="noteAftertouch",h.noteNumber=g,h.amount=i.readUInt8(),h;case 11:return h.type="controller",h.controllerType=g,h.value=i.readUInt8(),h;case 12:return h.type="programChange",h.programNumber=g,h;case 13:return h.type="channelAftertouch",h.amount=g,h;case 14:return h.type="pitchBend",h.value=g+(i.readUInt8()<<7)-8192,h;default:throw"Unrecognised MIDI event type: "+f}}}}function n(s){this.buffer=s,this.bufferLen=this.buffer.length,this.pos=0}return n.prototype.eof=function(){return this.pos>=this.bufferLen},n.prototype.readUInt8=function(){var s=this.buffer[this.pos];return this.pos+=1,s},n.prototype.readInt8=function(){var s=this.readUInt8();return s&128?s-256:s},n.prototype.readUInt16=function(){var s=this.readUInt8(),i=this.readUInt8();return(s<<8)+i},n.prototype.readInt16=function(){var s=this.readUInt16();return s&32768?s-65536:s},n.prototype.readUInt24=function(){var s=this.readUInt8(),i=this.readUInt8(),o=this.readUInt8();return(s<<16)+(i<<8)+o},n.prototype.readInt24=function(){var s=this.readUInt24();return s&8388608?s-16777216:s},n.prototype.readUInt32=function(){var s=this.readUInt8(),i=this.readUInt8(),o=this.readUInt8(),a=this.readUInt8();return(s<<24)+(i<<16)+(o<<8)+a},n.prototype.readBytes=function(s){var i=this.buffer.slice(this.pos,this.pos+s);return this.pos+=s,i},n.prototype.readString=function(s){var i=this.readBytes(s);return String.fromCharCode.apply(null,i)},n.prototype.readVarInt=function(){for(var s=0;!this.eof();){var i=this.readUInt8();if(i&128)s+=i&127,s<<=7;else return s+i}return s},n.prototype.readChunk=function(){var s=this.readString(4),i=this.readUInt32(),o=this.readBytes(i);return{id:s,length:i,data:o}},ii=r,ii}var oi,rr;function Dm(){if(rr)return oi;rr=1;function r(i,o){if(typeof i!="object")throw"Invalid MIDI data";o=o||{};var a=i.header||{},c=i.tracks||[],l,h=c.length,u=new s;for(t(u,a,h),l=0;l<h;l++)e(u,c[l],o);return u.buffer}function t(i,o,a){var c=o.format==null?1:o.format,l=128;o.timeDivision?l=o.timeDivision:o.ticksPerFrame&&o.framesPerSecond?l=-(o.framesPerSecond&255)<<8|o.ticksPerFrame&255:o.ticksPerBeat&&(l=o.ticksPerBeat&32767);var h=new s;h.writeUInt16(c),h.writeUInt16(a),h.writeUInt16(l),i.writeChunk("MThd",h.buffer)}function e(i,o,a){var c=new s,l,h=o.length,u=null;for(l=0;l<h;l++)(a.running===!1||!a.running&&!o[l].running)&&(u=null),u=n(c,o[l],u,a.useByte9ForNoteOff);i.writeChunk("MTrk",c.buffer)}function n(i,o,a,c){var l=o.type,h=o.deltaTime,u=o.text||"",d=o.data||[],p=null;switch(i.writeVarInt(h),l){case"sequenceNumber":i.writeUInt8(255),i.writeUInt8(0),i.writeVarInt(2),i.writeUInt16(o.number);break;case"text":i.writeUInt8(255),i.writeUInt8(1),i.writeVarInt(u.length),i.writeString(u);break;case"copyrightNotice":i.writeUInt8(255),i.writeUInt8(2),i.writeVarInt(u.length),i.writeString(u);break;case"trackName":i.writeUInt8(255),i.writeUInt8(3),i.writeVarInt(u.length),i.writeString(u);break;case"instrumentName":i.writeUInt8(255),i.writeUInt8(4),i.writeVarInt(u.length),i.writeString(u);break;case"lyrics":i.writeUInt8(255),i.writeUInt8(5),i.writeVarInt(u.length),i.writeString(u);break;case"marker":i.writeUInt8(255),i.writeUInt8(6),i.writeVarInt(u.length),i.writeString(u);break;case"cuePoint":i.writeUInt8(255),i.writeUInt8(7),i.writeVarInt(u.length),i.writeString(u);break;case"channelPrefix":i.writeUInt8(255),i.writeUInt8(32),i.writeVarInt(1),i.writeUInt8(o.channel);break;case"portPrefix":i.writeUInt8(255),i.writeUInt8(33),i.writeVarInt(1),i.writeUInt8(o.port);break;case"endOfTrack":i.writeUInt8(255),i.writeUInt8(47),i.writeVarInt(0);break;case"setTempo":i.writeUInt8(255),i.writeUInt8(81),i.writeVarInt(3),i.writeUInt24(o.microsecondsPerBeat);break;case"smpteOffset":i.writeUInt8(255),i.writeUInt8(84),i.writeVarInt(5);var m={24:0,25:32,29:64,30:96},y=o.hour&31|m[o.frameRate];i.writeUInt8(y),i.writeUInt8(o.min),i.writeUInt8(o.sec),i.writeUInt8(o.frame),i.writeUInt8(o.subFrame);break;case"timeSignature":i.writeUInt8(255),i.writeUInt8(88),i.writeVarInt(4),i.writeUInt8(o.numerator);var g=Math.floor(Math.log(o.denominator)/Math.LN2)&255;i.writeUInt8(g),i.writeUInt8(o.metronome),i.writeUInt8(o.thirtyseconds||8);break;case"keySignature":i.writeUInt8(255),i.writeUInt8(89),i.writeVarInt(2),i.writeInt8(o.key),i.writeUInt8(o.scale);break;case"sequencerSpecific":i.writeUInt8(255),i.writeUInt8(127),i.writeVarInt(d.length),i.writeBytes(d);break;case"unknownMeta":o.metatypeByte!=null&&(i.writeUInt8(255),i.writeUInt8(o.metatypeByte),i.writeVarInt(d.length),i.writeBytes(d));break;case"sysEx":i.writeUInt8(240),i.writeVarInt(d.length),i.writeBytes(d);break;case"endSysEx":i.writeUInt8(247),i.writeVarInt(d.length),i.writeBytes(d);break;case"noteOff":var f=c!==!1&&o.byte9||c&&o.velocity==0?144:128;p=f|o.channel,p!==a&&i.writeUInt8(p),i.writeUInt8(o.noteNumber),i.writeUInt8(o.velocity);break;case"noteOn":p=144|o.channel,p!==a&&i.writeUInt8(p),i.writeUInt8(o.noteNumber),i.writeUInt8(o.velocity);break;case"noteAftertouch":p=160|o.channel,p!==a&&i.writeUInt8(p),i.writeUInt8(o.noteNumber),i.writeUInt8(o.amount);break;case"controller":p=176|o.channel,p!==a&&i.writeUInt8(p),i.writeUInt8(o.controllerType),i.writeUInt8(o.value);break;case"programChange":p=192|o.channel,p!==a&&i.writeUInt8(p),i.writeUInt8(o.programNumber);break;case"channelAftertouch":p=208|o.channel,p!==a&&i.writeUInt8(p),i.writeUInt8(o.amount);break;case"pitchBend":p=224|o.channel,p!==a&&i.writeUInt8(p);var b=8192+o.value,w=b&127,k=b>>7&127;i.writeUInt8(w),i.writeUInt8(k);break;default:throw"Unrecognized event type: "+l}return p}function s(){this.buffer=[]}return s.prototype.writeUInt8=function(i){this.buffer.push(i&255)},s.prototype.writeInt8=s.prototype.writeUInt8,s.prototype.writeUInt16=function(i){var o=i>>8&255,a=i&255;this.writeUInt8(o),this.writeUInt8(a)},s.prototype.writeInt16=s.prototype.writeUInt16,s.prototype.writeUInt24=function(i){var o=i>>16&255,a=i>>8&255,c=i&255;this.writeUInt8(o),this.writeUInt8(a),this.writeUInt8(c)},s.prototype.writeInt24=s.prototype.writeUInt24,s.prototype.writeUInt32=function(i){var o=i>>24&255,a=i>>16&255,c=i>>8&255,l=i&255;this.writeUInt8(o),this.writeUInt8(a),this.writeUInt8(c),this.writeUInt8(l)},s.prototype.writeInt32=s.prototype.writeUInt32,s.prototype.writeBytes=function(i){this.buffer=this.buffer.concat(Array.prototype.slice.call(i,0))},s.prototype.writeString=function(i){var o,a=i.length,c=[];for(o=0;o<a;o++)c.push(i.codePointAt(o));this.writeBytes(c)},s.prototype.writeVarInt=function(i){if(i<0)throw"Cannot write negative variable-length integer";if(i<=127)this.writeUInt8(i);else{var o=i,a=[];for(a.push(o&127),o>>=7;o;){var c=o&127|128;a.push(c),o>>=7}this.writeBytes(a.reverse())}},s.prototype.writeChunk=function(i,o){this.writeString(i),this.writeUInt32(o.length),this.writeBytes(o)},oi=r,oi}var ar;function Aa(){return ar||(ar=1,us.parseMidi=Rm(),us.writeMidi=Dm()),us}var ri={},Le={},cr;function Na(){if(cr)return Le;cr=1,Object.defineProperty(Le,"__esModule",{value:!0}),Le.insert=Le.search=void 0;function r(e,n,s){s===void 0&&(s="ticks");var i=0,o=e.length,a=o;if(o>0&&e[o-1][s]<=n)return o-1;for(;i<a;){var c=Math.floor(i+(a-i)/2),l=e[c],h=e[c+1];if(l[s]===n){for(var u=c;u<e.length;u++){var d=e[u];d[s]===n&&(c=u)}return c}else{if(l[s]<n&&h[s]>n)return c;l[s]>n?a=c:l[s]<n&&(i=c+1)}}return-1}Le.search=r;function t(e,n,s){if(s===void 0&&(s="ticks"),e.length){var i=r(e,n[s],s);e.splice(i+1,0,n)}else e.push(n)}return Le.insert=t,Le}var lr;function xi(){return lr||(lr=1,(function(r){Object.defineProperty(r,"__esModule",{value:!0}),r.Header=r.keySignatureKeys=void 0;var t=Na(),e=new WeakMap;r.keySignatureKeys=["Cb","Gb","Db","Ab","Eb","Bb","F","C","G","D","A","E","B","F#","C#"];var n=(function(){function s(i){var o=this;if(this.tempos=[],this.timeSignatures=[],this.keySignatures=[],this.meta=[],this.name="",e.set(this,480),i){e.set(this,i.header.ticksPerBeat),i.tracks.forEach(function(c){c.forEach(function(l){l.meta&&(l.type==="timeSignature"?o.timeSignatures.push({ticks:l.absoluteTime,timeSignature:[l.numerator,l.denominator]}):l.type==="setTempo"?o.tempos.push({bpm:6e7/l.microsecondsPerBeat,ticks:l.absoluteTime}):l.type==="keySignature"&&o.keySignatures.push({key:r.keySignatureKeys[l.key+7],scale:l.scale===0?"major":"minor",ticks:l.absoluteTime}))})});var a=0;i.tracks[0].forEach(function(c){a+=c.deltaTime,c.meta&&(c.type==="trackName"?o.name=c.text:(c.type==="text"||c.type==="cuePoint"||c.type==="marker"||c.type==="lyrics")&&o.meta.push({text:c.text,ticks:a,type:c.type}))}),this.update()}}return s.prototype.update=function(){var i=this,o=0,a=0;this.tempos.sort(function(c,l){return c.ticks-l.ticks}),this.tempos.forEach(function(c,l){var h=l>0?i.tempos[l-1].bpm:i.tempos[0].bpm,u=c.ticks/i.ppq-a,d=60/h*u;c.time=d+o,o=c.time,a+=u}),this.timeSignatures.sort(function(c,l){return c.ticks-l.ticks}),this.timeSignatures.forEach(function(c,l){var h=l>0?i.timeSignatures[l-1]:i.timeSignatures[0],u=(c.ticks-h.ticks)/i.ppq,d=u/h.timeSignature[0]/(h.timeSignature[1]/4);h.measures=h.measures||0,c.measures=d+h.measures})},s.prototype.ticksToSeconds=function(i){var o=(0,t.search)(this.tempos,i);if(o!==-1){var a=this.tempos[o],c=a.time,l=(i-a.ticks)/this.ppq;return c+60/a.bpm*l}else{var h=i/this.ppq;return 60/120*h}},s.prototype.ticksToMeasures=function(i){var o=(0,t.search)(this.timeSignatures,i);if(o!==-1){var a=this.timeSignatures[o],c=(i-a.ticks)/this.ppq;return a.measures+c/(a.timeSignature[0]/a.timeSignature[1])/4}else return i/this.ppq/4},Object.defineProperty(s.prototype,"ppq",{get:function(){return e.get(this)},enumerable:!1,configurable:!0}),s.prototype.secondsToTicks=function(i){var o=(0,t.search)(this.tempos,i,"time");if(o!==-1){var a=this.tempos[o],c=a.time,l=i-c,h=l/(60/a.bpm);return Math.round(a.ticks+h*this.ppq)}else{var u=i/.5;return Math.round(u*this.ppq)}},s.prototype.toJSON=function(){return{keySignatures:this.keySignatures,meta:this.meta,name:this.name,ppq:this.ppq,tempos:this.tempos.map(function(i){return{bpm:i.bpm,ticks:i.ticks}}),timeSignatures:this.timeSignatures}},s.prototype.fromJSON=function(i){this.name=i.name,this.tempos=i.tempos.map(function(o){return Object.assign({},o)}),this.timeSignatures=i.timeSignatures.map(function(o){return Object.assign({},o)}),this.keySignatures=i.keySignatures.map(function(o){return Object.assign({},o)}),this.meta=i.meta.map(function(o){return Object.assign({},o)}),e.set(this,i.ppq),this.update()},s.prototype.setTempo=function(i){this.tempos=[{bpm:i,ticks:0}],this.update()},s})();r.Header=n})(ri)),ri}var En={},ai={},hr;function Pa(){return hr||(hr=1,(function(r){Object.defineProperty(r,"__esModule",{value:!0}),r.ControlChange=r.controlChangeIds=r.controlChangeNames=void 0,r.controlChangeNames={1:"modulationWheel",2:"breath",4:"footController",5:"portamentoTime",7:"volume",8:"balance",10:"pan",64:"sustain",65:"portamentoTime",66:"sostenuto",67:"softPedal",68:"legatoFootswitch",84:"portamentoControl"},r.controlChangeIds=Object.keys(r.controlChangeNames).reduce(function(s,i){return s[r.controlChangeNames[i]]=i,s},{});var t=new WeakMap,e=new WeakMap,n=(function(){function s(i,o){t.set(this,o),e.set(this,i.controllerType),this.ticks=i.absoluteTime,this.value=i.value}return Object.defineProperty(s.prototype,"number",{get:function(){return e.get(this)},enumerable:!1,configurable:!0}),Object.defineProperty(s.prototype,"name",{get:function(){return r.controlChangeNames[this.number]?r.controlChangeNames[this.number]:null},enumerable:!1,configurable:!0}),Object.defineProperty(s.prototype,"time",{get:function(){var i=t.get(this);return i.ticksToSeconds(this.ticks)},set:function(i){var o=t.get(this);this.ticks=o.secondsToTicks(i)},enumerable:!1,configurable:!0}),s.prototype.toJSON=function(){return{number:this.number,ticks:this.ticks,time:this.time,value:this.value}},s})();r.ControlChange=n})(ai)),ai}var Mn={},ur;function Bm(){if(ur)return Mn;ur=1,Object.defineProperty(Mn,"__esModule",{value:!0}),Mn.createControlChanges=void 0;var r=Pa();function t(){return new Proxy({},{get:function(e,n){if(e[n])return e[n];if(r.controlChangeIds.hasOwnProperty(n))return e[r.controlChangeIds[n]]},set:function(e,n,s){return r.controlChangeIds.hasOwnProperty(n)?e[r.controlChangeIds[n]]=s:e[n]=s,!0}})}return Mn.createControlChanges=t,Mn}var In={},dr;function Fm(){if(dr)return In;dr=1,Object.defineProperty(In,"__esModule",{value:!0}),In.PitchBend=void 0;var r=new WeakMap,t=(function(){function e(n,s){r.set(this,s),this.ticks=n.absoluteTime,this.value=n.value}return Object.defineProperty(e.prototype,"time",{get:function(){var n=r.get(this);return n.ticksToSeconds(this.ticks)},set:function(n){var s=r.get(this);this.ticks=s.secondsToTicks(n)},enumerable:!1,configurable:!0}),e.prototype.toJSON=function(){return{ticks:this.ticks,time:this.time,value:this.value}},e})();return In.PitchBend=t,In}var An={},ye={},pr;function Om(){return pr||(pr=1,Object.defineProperty(ye,"__esModule",{value:!0}),ye.DrumKitByPatchID=ye.InstrumentFamilyByID=ye.instrumentByPatchID=void 0,ye.instrumentByPatchID=["acoustic grand piano","bright acoustic piano","electric grand piano","honky-tonk piano","electric piano 1","electric piano 2","harpsichord","clavi","celesta","glockenspiel","music box","vibraphone","marimba","xylophone","tubular bells","dulcimer","drawbar organ","percussive organ","rock organ","church organ","reed organ","accordion","harmonica","tango accordion","acoustic guitar (nylon)","acoustic guitar (steel)","electric guitar (jazz)","electric guitar (clean)","electric guitar (muted)","overdriven guitar","distortion guitar","guitar harmonics","acoustic bass","electric bass (finger)","electric bass (pick)","fretless bass","slap bass 1","slap bass 2","synth bass 1","synth bass 2","violin","viola","cello","contrabass","tremolo strings","pizzicato strings","orchestral harp","timpani","string ensemble 1","string ensemble 2","synthstrings 1","synthstrings 2","choir aahs","voice oohs","synth voice","orchestra hit","trumpet","trombone","tuba","muted trumpet","french horn","brass section","synthbrass 1","synthbrass 2","soprano sax","alto sax","tenor sax","baritone sax","oboe","english horn","bassoon","clarinet","piccolo","flute","recorder","pan flute","blown bottle","shakuhachi","whistle","ocarina","lead 1 (square)","lead 2 (sawtooth)","lead 3 (calliope)","lead 4 (chiff)","lead 5 (charang)","lead 6 (voice)","lead 7 (fifths)","lead 8 (bass + lead)","pad 1 (new age)","pad 2 (warm)","pad 3 (polysynth)","pad 4 (choir)","pad 5 (bowed)","pad 6 (metallic)","pad 7 (halo)","pad 8 (sweep)","fx 1 (rain)","fx 2 (soundtrack)","fx 3 (crystal)","fx 4 (atmosphere)","fx 5 (brightness)","fx 6 (goblins)","fx 7 (echoes)","fx 8 (sci-fi)","sitar","banjo","shamisen","koto","kalimba","bag pipe","fiddle","shanai","tinkle bell","agogo","steel drums","woodblock","taiko drum","melodic tom","synth drum","reverse cymbal","guitar fret noise","breath noise","seashore","bird tweet","telephone ring","helicopter","applause","gunshot"],ye.InstrumentFamilyByID=["piano","chromatic percussion","organ","guitar","bass","strings","ensemble","brass","reed","pipe","synth lead","synth pad","synth effects","world","percussive","sound effects"],ye.DrumKitByPatchID={0:"standard kit",8:"room kit",16:"power kit",24:"electronic kit",25:"tr-808 kit",32:"jazz kit",40:"brush kit",48:"orchestra kit",56:"sound fx kit"}),ye}var fr;function Lm(){if(fr)return An;fr=1,Object.defineProperty(An,"__esModule",{value:!0}),An.Instrument=void 0;var r=Om(),t=new WeakMap,e=(function(){function n(s,i){if(this.number=0,t.set(this,i),this.number=0,s){var o=s.find(function(a){return a.type==="programChange"});o&&(this.number=o.programNumber)}}return Object.defineProperty(n.prototype,"name",{get:function(){return this.percussion?r.DrumKitByPatchID[this.number]:r.instrumentByPatchID[this.number]},set:function(s){var i=r.instrumentByPatchID.indexOf(s);i!==-1&&(this.number=i)},enumerable:!1,configurable:!0}),Object.defineProperty(n.prototype,"family",{get:function(){return this.percussion?"drums":r.InstrumentFamilyByID[Math.floor(this.number/8)]},enumerable:!1,configurable:!0}),Object.defineProperty(n.prototype,"percussion",{get:function(){var s=t.get(this);return s.channel===9},enumerable:!1,configurable:!0}),n.prototype.toJSON=function(){return{family:this.family,number:this.number,name:this.name}},n.prototype.fromJSON=function(s){this.number=s.number},n})();return An.Instrument=e,An}var Nn={},mr;function Vm(){if(mr)return Nn;mr=1,Object.defineProperty(Nn,"__esModule",{value:!0}),Nn.Note=void 0;function r(o){var a=Math.floor(o/12)-1;return t(o)+a.toString()}function t(o){var a=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],c=o%12;return a[c]}function e(o){var a=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];return a.indexOf(o)}var n=(function(){var o=/^([a-g]{1}(?:b|#|x|bb)?)(-?[0-9]+)/i,a={cbb:-2,cb:-1,c:0,"c#":1,cx:2,dbb:0,db:1,d:2,"d#":3,dx:4,ebb:2,eb:3,e:4,"e#":5,ex:6,fbb:3,fb:4,f:5,"f#":6,fx:7,gbb:5,gb:6,g:7,"g#":8,gx:9,abb:7,ab:8,a:9,"a#":10,ax:11,bbb:9,bb:10,b:11,"b#":12,bx:13};return function(c){var l=o.exec(c),h=l[1],u=l[2],d=a[h.toLowerCase()];return d+(parseInt(u,10)+1)*12}})(),s=new WeakMap,i=(function(){function o(a,c,l){s.set(this,l),this.midi=a.midi,this.velocity=a.velocity,this.noteOffVelocity=c.velocity,this.ticks=a.ticks,this.durationTicks=c.ticks-a.ticks}return Object.defineProperty(o.prototype,"name",{get:function(){return r(this.midi)},set:function(a){this.midi=n(a)},enumerable:!1,configurable:!0}),Object.defineProperty(o.prototype,"octave",{get:function(){return Math.floor(this.midi/12)-1},set:function(a){var c=a-this.octave;this.midi+=c*12},enumerable:!1,configurable:!0}),Object.defineProperty(o.prototype,"pitch",{get:function(){return t(this.midi)},set:function(a){this.midi=12*(this.octave+1)+e(a)},enumerable:!1,configurable:!0}),Object.defineProperty(o.prototype,"duration",{get:function(){var a=s.get(this);return a.ticksToSeconds(this.ticks+this.durationTicks)-a.ticksToSeconds(this.ticks)},set:function(a){var c=s.get(this),l=c.secondsToTicks(this.time+a);this.durationTicks=l-this.ticks},enumerable:!1,configurable:!0}),Object.defineProperty(o.prototype,"time",{get:function(){var a=s.get(this);return a.ticksToSeconds(this.ticks)},set:function(a){var c=s.get(this);this.ticks=c.secondsToTicks(a)},enumerable:!1,configurable:!0}),Object.defineProperty(o.prototype,"bars",{get:function(){var a=s.get(this);return a.ticksToMeasures(this.ticks)},enumerable:!1,configurable:!0}),o.prototype.toJSON=function(){return{duration:this.duration,durationTicks:this.durationTicks,midi:this.midi,name:this.name,ticks:this.ticks,time:this.time,velocity:this.velocity}},o})();return Nn.Note=i,Nn}var gr;function yr(){if(gr)return En;gr=1,Object.defineProperty(En,"__esModule",{value:!0}),En.Track=void 0;var r=Na(),t=Pa(),e=Bm(),n=Fm(),s=Lm(),i=Vm(),o=new WeakMap,a=(function(){function c(l,h){var u=this;if(this.name="",this.notes=[],this.controlChanges=(0,e.createControlChanges)(),this.pitchBends=[],o.set(this,h),l){var d=l.find(function(k){return k.type==="trackName"});this.name=d?d.text:""}if(this.instrument=new s.Instrument(l,this),this.channel=0,l){for(var p=l.filter(function(k){return k.type==="noteOn"}),m=l.filter(function(k){return k.type==="noteOff"}),y=function(){var k=p.shift();g.channel=k.channel;var _=m.findIndex(function(T){return T.noteNumber===k.noteNumber&&T.absoluteTime>=k.absoluteTime});if(_!==-1){var C=m.splice(_,1)[0];g.addNote({durationTicks:C.absoluteTime-k.absoluteTime,midi:k.noteNumber,noteOffVelocity:C.velocity/127,ticks:k.absoluteTime,velocity:k.velocity/127})}},g=this;p.length;)y();var f=l.filter(function(k){return k.type==="controller"});f.forEach(function(k){u.addCC({number:k.controllerType,ticks:k.absoluteTime,value:k.value/127})});var b=l.filter(function(k){return k.type==="pitchBend"});b.forEach(function(k){u.addPitchBend({ticks:k.absoluteTime,value:k.value/Math.pow(2,13)})});var w=l.find(function(k){return k.type==="endOfTrack"});this.endOfTrackTicks=w!==void 0?w.absoluteTime:void 0}}return c.prototype.addNote=function(l){var h=o.get(this),u=new i.Note({midi:0,ticks:0,velocity:1},{ticks:0,velocity:0},h);return Object.assign(u,l),(0,r.insert)(this.notes,u,"ticks"),this},c.prototype.addCC=function(l){var h=o.get(this),u=new t.ControlChange({controllerType:l.number},h);return delete l.number,Object.assign(u,l),Array.isArray(this.controlChanges[u.number])||(this.controlChanges[u.number]=[]),(0,r.insert)(this.controlChanges[u.number],u,"ticks"),this},c.prototype.addPitchBend=function(l){var h=o.get(this),u=new n.PitchBend({},h);return Object.assign(u,l),(0,r.insert)(this.pitchBends,u,"ticks"),this},Object.defineProperty(c.prototype,"duration",{get:function(){if(!this.notes.length)return 0;for(var l=this.notes[this.notes.length-1].time+this.notes[this.notes.length-1].duration,h=0;h<this.notes.length-1;h++){var u=this.notes[h].time+this.notes[h].duration;l<u&&(l=u)}return l},enumerable:!1,configurable:!0}),Object.defineProperty(c.prototype,"durationTicks",{get:function(){if(!this.notes.length)return 0;for(var l=this.notes[this.notes.length-1].ticks+this.notes[this.notes.length-1].durationTicks,h=0;h<this.notes.length-1;h++){var u=this.notes[h].ticks+this.notes[h].durationTicks;l<u&&(l=u)}return l},enumerable:!1,configurable:!0}),c.prototype.fromJSON=function(l){var h=this;this.name=l.name,this.channel=l.channel,this.instrument=new s.Instrument(void 0,this),this.instrument.fromJSON(l.instrument),l.endOfTrackTicks!==void 0&&(this.endOfTrackTicks=l.endOfTrackTicks);for(var u in l.controlChanges)l.controlChanges[u]&&l.controlChanges[u].forEach(function(d){h.addCC({number:d.number,ticks:d.ticks,value:d.value})});l.notes.forEach(function(d){h.addNote({durationTicks:d.durationTicks,midi:d.midi,ticks:d.ticks,velocity:d.velocity})})},c.prototype.toJSON=function(){for(var l={},h=0;h<127;h++)this.controlChanges.hasOwnProperty(h)&&(l[h]=this.controlChanges[h].map(function(d){return d.toJSON()}));var u={channel:this.channel,controlChanges:l,pitchBends:this.pitchBends.map(function(d){return d.toJSON()}),instrument:this.instrument.toJSON(),name:this.name,notes:this.notes.map(function(d){return d.toJSON()})};return this.endOfTrackTicks!==void 0&&(u.endOfTrackTicks=this.endOfTrackTicks),u},c})();return En.Track=a,En}var Ve={};function qm(r){var t=[];return Ra(r,t),t}function Ra(r,t){for(var e=0;e<r.length;e++){var n=r[e];Array.isArray(n)?Ra(n,t):t.push(n)}}const Um=Object.freeze(Object.defineProperty({__proto__:null,flatten:qm},Symbol.toStringTag,{value:"Module"})),zm=Pm(Um);var vr;function jm(){if(vr)return Ve;vr=1;var r=Ve&&Ve.__spreadArray||function(f,b,w){if(w||arguments.length===2)for(var k=0,_=b.length,C;k<_;k++)(C||!(k in b))&&(C||(C=Array.prototype.slice.call(b,0,k)),C[k]=b[k]);return f.concat(C||Array.prototype.slice.call(b))};Object.defineProperty(Ve,"__esModule",{value:!0}),Ve.encode=void 0;var t=Aa(),e=xi(),n=zm;function s(f,b){return[{absoluteTime:f.ticks,channel:b,deltaTime:0,noteNumber:f.midi,type:"noteOn",velocity:Math.floor(f.velocity*127)},{absoluteTime:f.ticks+f.durationTicks,channel:b,deltaTime:0,noteNumber:f.midi,type:"noteOff",velocity:Math.floor(f.noteOffVelocity*127)}]}function i(f){return(0,n.flatten)(f.notes.map(function(b){return s(b,f.channel)}))}function o(f,b){return{absoluteTime:f.ticks,channel:b,controllerType:f.number,deltaTime:0,type:"controller",value:Math.floor(f.value*127)}}function a(f){for(var b=[],w=0;w<127;w++)f.controlChanges.hasOwnProperty(w)&&f.controlChanges[w].forEach(function(k){b.push(o(k,f.channel))});return b}function c(f,b){return{absoluteTime:f.ticks,channel:b,deltaTime:0,type:"pitchBend",value:f.value}}function l(f){var b=[];return f.pitchBends.forEach(function(w){b.push(c(w,f.channel))}),b}function h(f){return{absoluteTime:0,channel:f.channel,deltaTime:0,programNumber:f.instrument.number,type:"programChange"}}function u(f){return{absoluteTime:0,deltaTime:0,meta:!0,text:f,type:"trackName"}}function d(f){return{absoluteTime:f.ticks,deltaTime:0,meta:!0,microsecondsPerBeat:Math.floor(6e7/f.bpm),type:"setTempo"}}function p(f){return{absoluteTime:f.ticks,deltaTime:0,denominator:f.timeSignature[1],meta:!0,metronome:24,numerator:f.timeSignature[0],thirtyseconds:8,type:"timeSignature"}}function m(f){var b=e.keySignatureKeys.indexOf(f.key);return{absoluteTime:f.ticks,deltaTime:0,key:b+7,meta:!0,scale:f.scale==="major"?0:1,type:"keySignature"}}function y(f){return{absoluteTime:f.ticks,deltaTime:0,meta:!0,text:f.text,type:f.type}}function g(f){var b={header:{format:1,numTracks:f.tracks.length+1,ticksPerBeat:f.header.ppq},tracks:r([r(r(r(r([{absoluteTime:0,deltaTime:0,meta:!0,text:f.header.name,type:"trackName"}],f.header.keySignatures.map(function(w){return m(w)}),!0),f.header.meta.map(function(w){return y(w)}),!0),f.header.tempos.map(function(w){return d(w)}),!0),f.header.timeSignatures.map(function(w){return p(w)}),!0)],f.tracks.map(function(w){return r(r(r([u(w.name),h(w)],i(w),!0),a(w),!0),l(w),!0)}),!0)};return b.tracks=b.tracks.map(function(w){w=w.sort(function(_,C){return _.absoluteTime-C.absoluteTime});var k=0;return w.forEach(function(_){_.deltaTime=_.absoluteTime-k,k=_.absoluteTime,delete _.absoluteTime}),w.push({deltaTime:0,meta:!0,type:"endOfTrack"}),w}),new Uint8Array((0,t.writeMidi)(b))}return Ve.encode=g,Ve}var br;function Wm(){return br||(br=1,(function(r){var t=Oe&&Oe.__awaiter||function(u,d,p,m){function y(g){return g instanceof p?g:new p(function(f){f(g)})}return new(p||(p=Promise))(function(g,f){function b(_){try{k(m.next(_))}catch(C){f(C)}}function w(_){try{k(m.throw(_))}catch(C){f(C)}}function k(_){_.done?g(_.value):y(_.value).then(b,w)}k((m=m.apply(u,d||[])).next())})},e=Oe&&Oe.__generator||function(u,d){var p={label:0,sent:function(){if(g[0]&1)throw g[1];return g[1]},trys:[],ops:[]},m,y,g,f;return f={next:b(0),throw:b(1),return:b(2)},typeof Symbol=="function"&&(f[Symbol.iterator]=function(){return this}),f;function b(k){return function(_){return w([k,_])}}function w(k){if(m)throw new TypeError("Generator is already executing.");for(;p;)try{if(m=1,y&&(g=k[0]&2?y.return:k[0]?y.throw||((g=y.return)&&g.call(y),0):y.next)&&!(g=g.call(y,k[1])).done)return g;switch(y=0,g&&(k=[k[0]&2,g.value]),k[0]){case 0:case 1:g=k;break;case 4:return p.label++,{value:k[1],done:!1};case 5:p.label++,y=k[1],k=[0];continue;case 7:k=p.ops.pop(),p.trys.pop();continue;default:if(g=p.trys,!(g=g.length>0&&g[g.length-1])&&(k[0]===6||k[0]===2)){p=0;continue}if(k[0]===3&&(!g||k[1]>g[0]&&k[1]<g[3])){p.label=k[1];break}if(k[0]===6&&p.label<g[1]){p.label=g[1],g=k;break}if(g&&p.label<g[2]){p.label=g[2],p.ops.push(k);break}g[2]&&p.ops.pop(),p.trys.pop();continue}k=d.call(u,p)}catch(_){k=[6,_],y=0}finally{m=g=0}if(k[0]&5)throw k[1];return{value:k[0]?k[1]:void 0,done:!0}}};Object.defineProperty(r,"__esModule",{value:!0}),r.Header=r.Track=r.Midi=void 0;var n=Aa(),s=xi(),i=yr(),o=jm(),a=(function(){function u(d){var p=this,m=null;if(d){var y=d instanceof ArrayBuffer?new Uint8Array(d):d;m=(0,n.parseMidi)(y),m.tracks.forEach(function(g){var f=0;g.forEach(function(b){f+=b.deltaTime,b.absoluteTime=f})}),m.tracks=h(m.tracks)}this.header=new s.Header(m),this.tracks=[],d&&(this.tracks=m.tracks.map(function(g){return new i.Track(g,p.header)}),m.header.format===1&&this.tracks[0].duration===0&&this.tracks.shift())}return u.fromUrl=function(d){return t(this,void 0,void 0,function(){var p,m;return e(this,function(y){switch(y.label){case 0:return[4,fetch(d)];case 1:return p=y.sent(),p.ok?[4,p.arrayBuffer()]:[3,3];case 2:return m=y.sent(),[2,new u(m)];case 3:throw new Error("Could not load '".concat(d,"'"))}})})},Object.defineProperty(u.prototype,"name",{get:function(){return this.header.name},set:function(d){this.header.name=d},enumerable:!1,configurable:!0}),Object.defineProperty(u.prototype,"duration",{get:function(){var d=this.tracks.map(function(p){return p.duration});return Math.max.apply(Math,d)},enumerable:!1,configurable:!0}),Object.defineProperty(u.prototype,"durationTicks",{get:function(){var d=this.tracks.map(function(p){return p.durationTicks});return Math.max.apply(Math,d)},enumerable:!1,configurable:!0}),u.prototype.addTrack=function(){var d=new i.Track(void 0,this.header);return this.tracks.push(d),d},u.prototype.toArray=function(){return(0,o.encode)(this)},u.prototype.toJSON=function(){return{header:this.header.toJSON(),tracks:this.tracks.map(function(d){return d.toJSON()})}},u.prototype.fromJSON=function(d){var p=this;this.header=new s.Header,this.header.fromJSON(d.header),this.tracks=d.tracks.map(function(m){var y=new i.Track(void 0,p.header);return y.fromJSON(m),y})},u.prototype.clone=function(){var d=new u;return d.fromJSON(this.toJSON()),d},u})();r.Midi=a;var c=yr();Object.defineProperty(r,"Track",{enumerable:!0,get:function(){return c.Track}});var l=xi();Object.defineProperty(r,"Header",{enumerable:!0,get:function(){return l.Header}});function h(u){for(var d=[],p=0;p<u.length;p++)for(var m=d.length,y=new Map,g=Array(16).fill(0),f=0,b=u[p];f<b.length;f++){var w=b[f],k=m,_=w.channel;if(_!==void 0){w.type==="programChange"&&(g[_]=w.programNumber);var C=g[_],T="".concat(C," ").concat(_);y.has(T)?k=y.get(T):(k=m+y.size,y.set(T,k))}d[k]||d.push([]),d[k].push(w)}return d}})(Oe)),Oe}var Da=Wm();const $m=24,Gm=96;function Xm(r){return r<=7?"piano":r<=15?"bells":r<=23?"organ":r<=31?"guitar":r<=39?"bass":r<=47||r<=55?"strings":r<=59||r<=63?"brass":r<=67||r<=71?"woodwind":r<=79?"flute":r<=87?"lead":r<=95?"pad":r<=103?"synth":r<=111?"sitar":r<=119?"bells":"synth"}function Hm(r){return{piano:0,strings:48,bass:33,synth:81,drums:0,organ:19,bells:14,pluck:45,pad:89,lead:80,brass:56,woodwind:71,marimba:12,harp:46,guitar:25,sitar:104,kalimba:108,cello:42,flute:73,choir:52,subbass:38,wobble:86}[r]??0}function Ym(r){var c,l,h;const t=new Da.Midi,e=((c=r.metadata)==null?void 0:c.tempo)||120;t.header.setTempo(e),(l=r.metadata)!=null&&l.timeSignature&&t.header.timeSignatures.push({ticks:0,timeSignature:[r.metadata.timeSignature.numerator,r.metadata.timeSignature.denominator],measures:0});const n=60/e;for(const u of r.tracks)if(u.instrument==="drums"){const d=t.addTrack();d.name=u.name,d.channel=9;for(const p of u.notes){const m=(p.startBeat-1)*n,y=p.duration*n,g=Math.max(0,Math.min(127,p.pitch));d.addNote({midi:g,time:m,duration:y,velocity:p.velocity/127})}}else{const d=t.addTrack();d.name=u.name,d.instrument.number=Hm(u.instrument);for(const p of u.notes){const m=(p.startBeat-1)*n,y=p.duration*n,g=Math.max(0,Math.min(127,p.pitch));d.addNote({midi:g,time:m,duration:y,velocity:p.velocity/127})}}const s=t.toArray(),i=new Blob([s],{type:"audio/midi"}),o=URL.createObjectURL(i),a=document.createElement("a");a.href=o,a.download=`${((h=r.metadata)==null?void 0:h.title)||"composition"}.mid`,a.click(),URL.revokeObjectURL(o)}async function Qm(r,t,e){var a;const n=await r.arrayBuffer(),s=new Da.Midi(n),i=((a=s.header.tempos[0])==null?void 0:a.bpm)||120,o=60/i;if(t({type:"set_tempo",bpm:Math.round(i)}),s.header.timeSignatures.length>0){const c=s.header.timeSignatures[0];t({type:"set_time_signature",numerator:c.timeSignature[0],denominator:c.timeSignature[1]})}for(const c of s.tracks){if(c.notes.length===0)continue;const h=c.channel===9?"drums":Xm(c.instrument.number),u=c.name||`${h} ${c.channel+1}`;t({type:"create_track",name:u,instrument:h});const d=await new Promise(y=>{const g=f=>{const b=f.tracks.find(w=>w.name===u&&w.notes.length===0);b&&(e.removeStateListener(g),y(b.id))};e.onStateUpdate(g),setTimeout(()=>{e.removeStateListener(g);const f=e.getComposition(),b=f==null?void 0:f.tracks.find(w=>w.name===u);y((b==null?void 0:b.id)||"")},3e3)});if(!d)continue;const p=c.notes.map(y=>({pitch:Math.max($m,Math.min(Gm,y.midi)),startBeat:Math.round((y.time/o+1)*1e4)/1e4,duration:Math.max(.0625,Math.round(y.duration/o*1e4)/1e4),velocity:Math.max(1,Math.min(127,Math.round(y.velocity*127)))})),m=200;for(let y=0;y<p.length;y+=m)t({type:"add_notes",trackId:d,notes:p.slice(y,y+m)})}}class Zm{constructor(t,e,n){v(this,"container");v(this,"state");v(this,"router");v(this,"headerEl");v(this,"leftPanel");v(this,"rightPanelEl");v(this,"rightPanelTabs");v(this,"previewContent");v(this,"songBrowser");v(this,"metadataEditor");v(this,"trackEditor");v(this,"pianoRoll");v(this,"sectionEditor");v(this,"visualEditor",null);v(this,"statusDot");v(this,"statusLabel");v(this,"tabChangeCallbacks",[]);v(this,"playBtn");v(this,"callbacks",null);v(this,"built",!1);this.container=t,this.state=e,this.router=n}build(){if(this.built)return;this.built=!0,mm();const t=b=>this.state.send(b);this.headerEl=document.createElement("div"),this.headerEl.className="editor-header";const e=document.createElement("button");e.className="editor-btn",e.textContent="← Viewer",e.addEventListener("click",()=>this.router.navigate("viewer")),this.headerEl.appendChild(e);const n=document.createElement("div");n.className="editor-header-title",n.textContent="Song Editor",this.headerEl.appendChild(n);const s=document.createElement("div");s.className="editor-header-controls",this.playBtn=document.createElement("button"),this.playBtn.className="editor-transport-btn",this.playBtn.title="Play / Pause",this.playBtn.textContent="▶",this.playBtn.addEventListener("click",()=>{this.callbacks&&(this.callbacks.onPlayPause(),this.updatePlayState(this.callbacks.isPlaying()))}),s.appendChild(this.playBtn);const i=document.createElement("button");i.className="editor-transport-btn",i.title="Stop",i.textContent="■",i.addEventListener("click",()=>{this.callbacks&&(this.callbacks.onStop(),this.updatePlayState(!1))}),s.appendChild(i);const o=document.createElement("button");o.className="editor-btn small",o.title="Save composition",o.textContent="Save",o.addEventListener("click",()=>{if(!this.callbacks)return;this.state.getComposition();const w=prompt("Save composition as:","");w&&this.callbacks.onSave(w)}),s.appendChild(o);const a=document.createElement("button");a.className="editor-btn small",a.title="Export as MIDI file",a.textContent="Export MIDI",a.addEventListener("click",()=>{const b=this.state.getComposition();b&&b.tracks.length>0&&Ym(b)}),s.appendChild(a);const c=document.createElement("button");c.className="editor-btn small",c.title="Import a MIDI file",c.textContent="Import MIDI";const l=document.createElement("input");l.type="file",l.accept=".mid,.midi",l.style.display="none",l.addEventListener("change",async()=>{var w;const b=(w=l.files)==null?void 0:w[0];if(b){c.textContent="Importing...",c.style.opacity="0.5";try{await Qm(b,t,this.state)}finally{c.textContent="Import MIDI",c.style.opacity="1",l.value=""}}}),c.addEventListener("click",()=>l.click()),s.appendChild(c),s.appendChild(l),this.headerEl.appendChild(s);const h=document.createElement("div");h.className="editor-status",this.statusDot=document.createElement("div"),this.statusDot.className="editor-status-dot",h.appendChild(this.statusDot),this.statusLabel=document.createElement("span"),this.statusLabel.textContent="Disconnected",h.appendChild(this.statusLabel),this.headerEl.appendChild(h),this.container.appendChild(this.headerEl);const u=document.createElement("div");u.className="editor-body",this.leftPanel=document.createElement("div"),this.leftPanel.className="editor-left";const d=document.createElement("div");this.songBrowser=new gm(d,{onLoad:b=>{this.state.send({type:"load_composition",name:b}),this.songBrowser.collapse()},onDelete:b=>{this.state.send({type:"delete_composition",name:b}),this.state.send({type:"list_compositions"})},onNew:()=>{this.state.send({type:"new_composition"}),this.songBrowser.collapse()}}),this.leftPanel.appendChild(d);const p=document.createElement("div");this.metadataEditor=new vm(p,t),this.leftPanel.appendChild(p);const m=document.createElement("div");this.trackEditor=new bm(m,t),this.leftPanel.appendChild(m);const y=document.createElement("div");this.sectionEditor=new Sm(y,t),this.leftPanel.appendChild(y),u.appendChild(this.leftPanel),this.rightPanelEl=document.createElement("div"),this.rightPanelEl.className="editor-right",this.rightPanelEl.id="editor-fractal-preview",this.rightPanelTabs=new Nm(this.rightPanelEl),this.previewContent=document.createElement("div"),this.previewContent.style.cssText="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;",this.rightPanelTabs.addTab("preview","Preview","◉",this.previewContent);const g=document.createElement("div");this.pianoRoll=new _i(g,t),this.rightPanelTabs.addTab("piano-roll","Piano Roll","♫",g),this.rightPanelTabs.onTabChange(b=>{for(const w of this.tabChangeCallbacks)w(b)}),u.appendChild(this.rightPanelEl),this.container.appendChild(u),this.trackEditor.onTrackSelect(b=>{if(!b){this.pianoRoll.setTrack(null);return}const w=this.state.getComposition();if(w){const k=w.tracks.find(_=>_.id===b);k&&(this.pianoRoll.setTrack(k),this.rightPanelTabs.switchTab("piano-roll"))}}),this.trackEditor.onSoloChange(b=>{this.callbacks&&this.callbacks.onSoloChange(b)}),this.pianoRoll.onLoopChange((b,w)=>{this.callbacks&&this.callbacks.onLoopChange(b,w)}),this.state.onStateUpdate(b=>this.onCompositionUpdate(b)),this.state.onCompositionList(b=>this.songBrowser.updateList(b)),this.state.onConnectionChange(b=>this.setConnected(b)),this.setConnected(this.state.isConnected());const f=this.state.getComposition();f&&this.onCompositionUpdate(f),this.state.send({type:"list_compositions"})}onCompositionUpdate(t){this.metadataEditor.updateFromComposition(t),this.trackEditor.updateFromComposition(t),this.sectionEditor.updateSections(t.sections??[]),this.pianoRoll.setSections(t.sections??[]),this.pianoRoll.setComposition(t);const e=this.trackEditor.getSelectedTrackId();if(e){const n=t.tracks.find(s=>s.id===e);n?this.pianoRoll.updateTrack(n):this.pianoRoll.setTrack(null)}}setConnected(t){this.statusDot&&(this.statusDot.className=t?"editor-status-dot connected":"editor-status-dot"),this.statusLabel&&(this.statusLabel.textContent=t?"Connected":"Disconnected")}setCallbacks(t){this.callbacks=t}updatePlayState(t){var e;this.playBtn&&(this.playBtn.textContent=t?"⏸":"▶",this.playBtn.classList.toggle("playing",t),(e=this.pianoRoll)==null||e.setPlaying(t))}updatePlayhead(t){var e;(e=this.pianoRoll)==null||e.setPlayheadBeat(t)}getRightPanel(){return this.previewContent}onTabChange(t){this.tabChangeCallbacks.push(t)}setVisualDeps(t){if(this.visualEditor||!this.leftPanel)return;const e=document.createElement("div"),n=s=>this.state.send(s);this.visualEditor=new Am(e,n,t),this.leftPanel.appendChild(e)}updateTheme(t){var e;(e=this.visualEditor)==null||e.updateTheme(t)}updateMode(t){var e;(e=this.visualEditor)==null||e.updateMode(t)}}const ci=["julia","mandelbrot","domain-warp","voronoi","flow-field","kaleidoscope","reaction-diffusion"];function Km(){const r=document.getElementById("fractal-canvas"),t=new Ja(r),e=new Gc,n=new jf,s=new Gf,i=new $c,o=new Hf,a=new Zf,c=new Jf,l=document.getElementById("now-playing"),h=new cm(l),u=new pm,d=new im(t.getGL()),p=new am;try{d.init()}catch(S){console.warn("[main] Particle system init failed (will continue without particles):",S)}u.onThemeChange(S=>{i.setTheme(S),a.setTheme(S),e.send({type:"set_theme",themeId:S}),_||N()}),u.onModeChange(S=>{t.setMode(S),i.setVisualizationMode(S),O.updateMode(S),e.send({type:"set_visualization_mode",mode:S}),_||N()}),u.onMoodPresetChange(S=>{i.setMoodPreset(S),_||N()}),u.onReactivityChange(S=>{i.setAudioReactivityScale(S)});const m=new fm,y=document.getElementById("viewer-page"),g=document.getElementById("editor-page");let f=null;function b(S){S==="editor"?(f||(f=new Zm(g,e,m),f.build(),f.setCallbacks({onPlayPause(){_?(n.pause(),_=!1,V()):(n.play(),_=!0,P()),O.updatePlayButton(_),h.setPlaying(_)},onStop(){n.stop(),_=!1,V(),O.updatePlayButton(!1),h.setPlaying(!1),h.updateProgress(1),w(),N()},onSave(U){e.send({type:"save_composition",name:U})},isPlaying(){return _},onSoloChange(U){C=U;const z=e.getComposition();if(z){const R=z.tracks.map(it=>it.id),H=new Set(z.tracks.filter(it=>it.muted).map(it=>it.id));n.setSoloTracks(U,R,H)}},onLoopChange(U,z){n.setLoop(U,z)}})),f.setVisualDeps({mapper:i,particleSystem:d,onRenderIdle:()=>{_||N()}}),y.style.display="none",g.style.display="flex",f.getRightPanel().appendChild(r),f.onTabChange(U=>{U==="preview"&&requestAnimationFrame(()=>t.resize())}),t.resize()):(g.style.display="none",y.style.display="",y.insertBefore(r,y.firstChild),t.resize())}m.onChange(S=>b(S)),m.getRoute()==="editor"&&b("editor");function w(){i.resetPlaybackState(),i.updateBeat(1),o.deactivateAll(),a.updateBeat(1),f==null||f.updatePlayhead(1)}const k={bass:0,mid:0,high:0,rms:0,peak:0,isBeat:!1,beatStrength:0,spectralCentroid:0,bands:[0,0,0,0,0,0,0,0],bandOnsets:[!1,!1,!1,!1,!1,!1,!1,!1],spectralFlatness:0,spectralRolloff:0,spectralFlux:0};let _=!1,C=new Set;e.onStateUpdate(S=>{i.updateFromComposition(S),S.sections&&i.updateSections(S.sections),S.cameraPath&&i.setCameraPath(S.cameraPath),S.layerSetup&&t.updateLayerSetup({layer0Mode:S.layerSetup.layers[0].mode,layer1Mode:S.layerSetup.layers[1].mode,layer1Opacity:S.layerSetup.layers[1].opacity,blendMode:S.layerSetup.layers[1].blendMode});try{if(n.scheduleComposition(S),C.size>0){const L=S.tracks.map(z=>z.id),U=new Set(S.tracks.filter(z=>z.muted).map(z=>z.id));n.setSoloTracks(C,L,U)}}catch(L){console.warn("[main] scheduleComposition error (will retry on play):",L)}o.updateComposition(S),a.updateComposition(S),c.updateComposition(S),p.updateTracks(S.tracks),h.setComposition(S),a.setTheme(i.getCurrentThemeId()),_||N()}),e.onAgentVisualsUpdate(S=>{o.updateVisuals(S)}),e.onThemeUpdate(S=>{i.setTheme(S),a.setTheme(S),u.updateTheme(S),f==null||f.updateTheme(S),_||N()}),e.onVisualizationModeUpdate(S=>{t.setMode(S),i.setVisualizationMode(S),O.updateMode(S),u.updateMode(S),f==null||f.updateMode(S),_||N()}),e.onBlueprintUpdate(S=>{i.updateEnergyCurve(S.energyCurve),S.visualNarrative.length>0}),e.onCameraPathUpdate(S=>{i.setCameraPath(S),_||N()}),e.onLayerSetupUpdate(S=>{S?t.updateLayerSetup({layer0Mode:S.layers[0].mode,layer1Mode:S.layers[1].mode,layer1Opacity:S.layers[1].opacity,blendMode:S.layers[1].blendMode}):t.updateLayerSetup(null),_||N()}),e.onTransitionTrigger((S,L)=>{i.triggerTransition(S,L),_||N()}),i.onSectionModeChange(S=>{t.setMode(S),O.updateMode(S),u.updateMode(S),f==null||f.updateMode(S),_||N()}),e.onPlaybackCommand(S=>{switch(S){case"play":n.play(),_=!0,P(),O.updatePlayButton(!0),h.setPlaying(!0),f==null||f.updatePlayState(!0);break;case"pause":n.pause(),_=!1,V(),O.updatePlayButton(!1),h.setPlaying(!1),f==null||f.updatePlayState(!1);break;case"stop":n.stop(),_=!1,V(),O.updatePlayButton(!1),h.setPlaying(!1),h.updateProgress(1),f==null||f.updatePlayState(!1),w(),N();break}}),n.onBeat(S=>{i.updateBeat(S),o.updateBeat(S),a.updateBeat(S)}),n.onNote(S=>{p.emitNote(S)});let T=0,x={bass:0,mid:0,rms:0,bands:[0,0,0,0,0,0,0,0]},E=.016,A=0,M=null;t.setBeforePostProcess(()=>{const S=p.drainSpawns();S.length>0&&d.spawn(S),d.simulate(E,A,x.bass,x.rms,x.mid,x.bands),d.render(t.getPostFBO(),r.width,r.height,A,[1,1,1])});function I(S,L){E=S,A+=E;const U=L?s.analyze():k;x=U,i.applyAudioAnalysis(U),o.applyAudioAnalysis(U);const z=o.tick();i.applyAgentInfluence(z);const R=i.tick(E);if(a.tick(R.colorShift),t.updateUniforms(R),t.updatePostParams(i.getPostParams()),t.render(),_){const H=n.getCurrentBeat();h.updateProgress(H),f==null||f.updatePlayhead(H)}}function N(){I(.016,!1)}function P(){if(M!==null)return;T=0;const S=L=>{if(!_){M=null,T=0;return}const U=T===0?.016:Math.min((L-T)/1e3,.1);T=L,I(U,!0),M=requestAnimationFrame(S)};M=requestAnimationFrame(S)}function V(){M!==null&&(cancelAnimationFrame(M),M=null),T=0}N(),h.onSeek(S=>{n.seekToBeat(S),i.updateBeat(S),o.updateBeat(S),a.updateBeat(S),f==null||f.updatePlayhead(S),_||N()});const F=document.getElementById("controls"),O=Xf(F,{onPlayPause(){_?(n.pause(),_=!1,V(),h.setPlaying(!1)):(n.play(),_=!0,P(),h.setPlaying(!0)),f==null||f.updatePlayState(_)},onStop(){n.stop(),_=!1,V(),h.setPlaying(!1),h.updateProgress(1),f==null||f.updatePlayState(!1),w(),N()},onCycleMode(){const S=t.getMode(),L=ci.indexOf(S),U=ci[(L+1)%ci.length];t.setMode(U),i.setVisualizationMode(U),u.updateMode(U),_||N()},getCurrentMode(){return t.getMode()},isPlaying(){return _},onSave(S){e.send({type:"save_composition",name:S})},onLoad(S){e.send({type:"load_composition",name:S})},onDelete(S){e.send({type:"delete_composition",name:S})},onListCompositions(){e.send({type:"list_compositions"})},onEditorOpen(){m.navigate("editor")}});e.onCompositionList(S=>O.updateCompositionList(S)),e.onConnectionChange(S=>{O.setConnected(S)}),c.onMuteChange((S,L)=>{e.send({type:"mute_track",trackId:S,muted:L})}),c.onVolumeChange((S,L)=>{e.send({type:"set_track_volume",trackId:S,volume:L})})}Km();
