var Zr=Object.defineProperty;var Kr=(o,t,e)=>t in o?Zr(o,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):o[t]=e;var y=(o,t,e)=>Kr(o,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))s(n);new MutationObserver(n=>{for(const i of n)if(i.type==="childList")for(const r of i.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&s(r)}).observe(document,{childList:!0,subtree:!0});function e(n){const i={};return n.integrity&&(i.integrity=n.integrity),n.referrerPolicy&&(i.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?i.credentials="include":n.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function s(n){if(n.ep)return;n.ep=!0;const i=e(n);fetch(n.href,i)}})();var _s=`attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`,Jr=`precision highp float;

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
}`,ta=`precision highp float;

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
}`,ea=`precision highp float;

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
}`,sa=`precision highp float;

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
}`,na=`precision highp float;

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
}`,ia=`precision highp float;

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
}`,oa=`precision highp float;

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
}`,ra=`precision highp float;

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
}`,aa=`precision mediump float;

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
}`,ca=`precision mediump float;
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
}`,la=`precision highp float;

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
}`;const ha=[[.035,.045,.16],[.08,.2,.6],[.35,.15,.55],[.85,.7,.22],[1,1,1],[.035,.045,.16]];class ua{constructor(t){y(this,"gl");y(this,"canvas");y(this,"programs",new Map);y(this,"activeMode","julia");y(this,"animationId",null);y(this,"params",{center:[0,0],zoom:.35,maxIterations:200,colorShift:0,colorCycles:1.5,juliaC:[-.4,.6],time:0,palette:ha.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});y(this,"rdFBOs",[]);y(this,"rdTextures",[]);y(this,"rdPingPong",0);y(this,"rdSimProgram",null);y(this,"rdInitialized",!1);y(this,"postFBO",null);y(this,"postTexture",null);y(this,"postProgram",null);y(this,"postInitialized",!1);y(this,"bloomFBOs",[]);y(this,"bloomTextures",[]);y(this,"bloomProgram",null);y(this,"bloomInitialized",!1);y(this,"feedbackFBO",null);y(this,"feedbackTexture",null);y(this,"feedbackInitialized",!1);y(this,"layerFBOs",[]);y(this,"layerTextures",[]);y(this,"compositeProgram",null);y(this,"layerInitialized",!1);y(this,"vertexBuffer",null);y(this,"beforePostProcessCb",null);y(this,"resizeListener",()=>this.resize());this.canvas=t;const e=t.getContext("webgl");if(!e)throw new Error("WebGL not supported");this.gl=e,this.setupGeometry(),this.resize(),window.addEventListener("resize",this.resizeListener)}getFragmentSource(t){switch(t){case"mandelbrot":return Jr;case"julia":return ta;case"domain-warp":return ea;case"voronoi":return sa;case"flow-field":return na;case"kaleidoscope":return ia;case"reaction-diffusion":return oa}}getProgram(t){const e=this.programs.get(t);if(e)return e;const s=this.getFragmentSource(t),n=this.createProgram(_s,s);return this.programs.set(t,n),n}createShader(t,e){const s=this.gl,n=s.createShader(t);if(s.shaderSource(n,e),s.compileShader(n),!s.getShaderParameter(n,s.COMPILE_STATUS)){const i=s.getShaderInfoLog(n);throw s.deleteShader(n),new Error(`Shader compile error: ${i}`)}return n}createProgram(t,e){const s=this.gl,n=this.createShader(s.VERTEX_SHADER,t),i=this.createShader(s.FRAGMENT_SHADER,e),r=s.createProgram();if(s.attachShader(r,n),s.attachShader(r,i),s.linkProgram(r),s.deleteShader(n),s.deleteShader(i),!s.getProgramParameter(r,s.LINK_STATUS)){const l=s.getProgramInfoLog(r);throw s.deleteProgram(r),new Error(`Program link error: ${l}`)}const a={},c=["u_resolution","u_center","u_zoom","u_maxIterations","u_colorShift","u_colorCycles","u_time","u_juliaC","u_palette[0]","u_palette[1]","u_palette[2]","u_palette[3]","u_palette[4]","u_palette[5]","u_interiorColor","u_glowColor","u_audioBass","u_audioEnergy","u_state"];for(const l of c)a[l]=s.getUniformLocation(r,l);return{program:r,uniforms:a}}setupGeometry(){const t=this.gl,e=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,e),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW),this.vertexBuffer=e}resize(){const t=Math.min(window.devicePixelRatio||1,1.5),e=this.canvas.clientWidth*t,s=this.canvas.clientHeight*t;e===0||s===0||(this.canvas.width=e,this.canvas.height=s,this.gl.viewport(0,0,e,s),this.rdInitialized&&(this.cleanupReactionDiffusion(),this.initReactionDiffusion()),this.postInitialized&&(this.cleanupPostProcessing(),this.initPostProcessing()),this.bloomInitialized&&(this.cleanupBloom(),this.initBloom()),this.feedbackInitialized&&(this.cleanupFeedback(),this.initFeedback()),this.layerInitialized&&(this.cleanupLayerCompositing(),this.initLayerCompositing()))}updateUniforms(t){Object.assign(this.params,t)}setMode(t){this.activeMode!==t&&(this.activeMode==="reaction-diffusion"&&t!=="reaction-diffusion"&&this.cleanupReactionDiffusion(),this.activeMode=t)}getMode(){return this.activeMode}getGL(){return this.gl}getPostFBO(){return this.postFBO}setBeforePostProcess(t){this.beforePostProcessCb=t}initReactionDiffusion(){const t=this.gl,e=this.canvas.width,s=this.canvas.height;for(let n=0;n<2;n++){const i=t.createTexture();t.bindTexture(t.TEXTURE_2D,i),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);const r=new Uint8Array(e*s*4);for(let c=0;c<e*s;c++)r[c*4+0]=255,r[c*4+1]=0,r[c*4+2]=0,r[c*4+3]=255;t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,s,0,t.RGBA,t.UNSIGNED_BYTE,r);const a=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,a),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,i,0),this.rdTextures.push(i),this.rdFBOs.push(a)}this.rdSimProgram=this.createProgram(_s,ra),t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.rdPingPong=0,this.rdInitialized=!0}cleanupReactionDiffusion(){const t=this.gl;for(const e of this.rdFBOs)t.deleteFramebuffer(e);for(const e of this.rdTextures)t.deleteTexture(e);this.rdFBOs=[],this.rdTextures=[],this.rdSimProgram=null,this.rdPingPong=0,this.rdInitialized=!1}initPostProcessing(){const t=this.gl,e=this.canvas.width,s=this.canvas.height,n=t.createTexture();t.bindTexture(t.TEXTURE_2D,n),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,s,0,t.RGBA,t.UNSIGNED_BYTE,null);const i=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,i),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,n,0),this.postTexture=n,this.postFBO=i;const r=this.createShader(t.VERTEX_SHADER,_s),a=this.createShader(t.FRAGMENT_SHADER,aa),c=t.createProgram();if(t.attachShader(c,r),t.attachShader(c,a),t.linkProgram(c),t.deleteShader(r),t.deleteShader(a),!t.getProgramParameter(c,t.LINK_STATUS)){const u=t.getProgramInfoLog(c);throw t.deleteProgram(c),new Error(`Post-process program link error: ${u}`)}const l={},h=["u_scene","u_bloom","u_feedback","u_resolution","u_time","u_bloomIntensity","u_vignetteStrength","u_chromaticAmount","u_audioBass","u_audioEnergy","u_trailAmount","u_anamorphicStreak","u_flashColor","u_flashIntensity","u_rippleCenter","u_rippleAmount"];for(const u of h)l[u]=t.getUniformLocation(c,u);this.postProgram={program:c,uniforms:l},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.postInitialized=!0}cleanupPostProcessing(){const t=this.gl;this.postFBO&&(t.deleteFramebuffer(this.postFBO),this.postFBO=null),this.postTexture&&(t.deleteTexture(this.postTexture),this.postTexture=null),this.postProgram=null,this.postInitialized=!1}renderPostProcess(){var n,i,r,a,c;const t=this.gl;if(!this.postProgram||!this.postTexture)return;this.renderBloom(),this.feedbackInitialized||this.initFeedback(),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.useProgram(this.postProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.postProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.postTexture),t.activeTexture(t.TEXTURE1),this.bloomTextures.length>1?t.bindTexture(t.TEXTURE_2D,this.bloomTextures[1]):t.bindTexture(t.TEXTURE_2D,this.postTexture),t.activeTexture(t.TEXTURE2),this.feedbackTexture?t.bindTexture(t.TEXTURE_2D,this.feedbackTexture):t.bindTexture(t.TEXTURE_2D,this.postTexture);const s=this.postProgram.uniforms;t.uniform1i(s.u_scene,0),t.uniform1i(s.u_bloom,1),t.uniform1i(s.u_feedback,2),t.uniform2f(s.u_resolution,this.canvas.width,this.canvas.height),t.uniform1f(s.u_time,this.params.time),t.uniform1f(s.u_bloomIntensity,this.params.bloomIntensity??.15),t.uniform1f(s.u_vignetteStrength,this.params.vignetteStrength??.5),t.uniform1f(s.u_chromaticAmount,this.params.chromaticAmount??0),t.uniform1f(s.u_audioBass,this.params.audioBass??0),t.uniform1f(s.u_audioEnergy,this.params.audioEnergy??0),t.uniform1f(s.u_trailAmount,this.params.trailAmount??0),t.uniform1f(s.u_anamorphicStreak,this.params.anamorphicStreak??0),t.uniform3f(s.u_flashColor,((n=this.params.flashColor)==null?void 0:n[0])??1,((i=this.params.flashColor)==null?void 0:i[1])??1,((r=this.params.flashColor)==null?void 0:r[2])??1),t.uniform1f(s.u_flashIntensity,this.params.flashIntensity??0),t.uniform2f(s.u_rippleCenter,((a=this.params.rippleCenter)==null?void 0:a[0])??.5,((c=this.params.rippleCenter)==null?void 0:c[1])??.5),t.uniform1f(s.u_rippleAmount,this.params.rippleAmount??0),t.drawArrays(t.TRIANGLES,0,6),t.activeTexture(t.TEXTURE0),this.copyToFeedback()}updatePostParams(t){t.bloomIntensity!==void 0&&(this.params.bloomIntensity=t.bloomIntensity),t.vignetteStrength!==void 0&&(this.params.vignetteStrength=t.vignetteStrength),t.chromaticAmount!==void 0&&(this.params.chromaticAmount=t.chromaticAmount),t.trailAmount!==void 0&&(this.params.trailAmount=t.trailAmount),t.anamorphicStreak!==void 0&&(this.params.anamorphicStreak=t.anamorphicStreak),t.flashColor!==void 0&&(this.params.flashColor=t.flashColor),t.flashIntensity!==void 0&&(this.params.flashIntensity=t.flashIntensity),t.rippleCenter!==void 0&&(this.params.rippleCenter=t.rippleCenter),t.rippleAmount!==void 0&&(this.params.rippleAmount=t.rippleAmount)}initBloom(){const t=this.gl,e=this.canvas.width,s=this.canvas.height;for(let c=0;c<4;c++){const l=Math.pow(2,c+1),h=Math.max(1,Math.floor(e/l)),u=Math.max(1,Math.floor(s/l)),d=t.createTexture();t.bindTexture(t.TEXTURE_2D,d),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,h,u,0,t.RGBA,t.UNSIGNED_BYTE,null);const p=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,p),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,d,0),this.bloomTextures.push(d),this.bloomFBOs.push(p)}const n=this.createShader(t.VERTEX_SHADER,_s),i=this.createShader(t.FRAGMENT_SHADER,ca),r=t.createProgram();if(t.attachShader(r,n),t.attachShader(r,i),t.linkProgram(r),t.deleteShader(n),t.deleteShader(i),!t.getProgramParameter(r,t.LINK_STATUS)){const c=t.getProgramInfoLog(r);throw t.deleteProgram(r),new Error(`Bloom blur program link error: ${c}`)}const a={};for(const c of["u_texture","u_texelSize","u_offset"])a[c]=t.getUniformLocation(r,c);this.bloomProgram={program:r,uniforms:a},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.bloomInitialized=!0}cleanupBloom(){const t=this.gl;for(const e of this.bloomFBOs)t.deleteFramebuffer(e);for(const e of this.bloomTextures)t.deleteTexture(e);this.bloomFBOs=[],this.bloomTextures=[],this.bloomProgram&&(t.deleteProgram(this.bloomProgram.program),this.bloomProgram=null),this.bloomInitialized=!1}renderBloom(){const t=this.gl;if(!this.postTexture||(this.bloomInitialized||this.initBloom(),!this.bloomProgram||this.bloomFBOs.length<4))return;t.useProgram(this.bloomProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.bloomProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0);const s=this.bloomProgram.uniforms;t.uniform1i(s.u_texture,0);const n=this.canvas.width,i=this.canvas.height,r=[.5,1.5,2.5,3.5];let a=this.postTexture;for(let c=0;c<4;c++){const l=Math.pow(2,c+1),h=Math.max(1,Math.floor(n/l)),u=Math.max(1,Math.floor(i/l));t.bindFramebuffer(t.FRAMEBUFFER,this.bloomFBOs[c]),t.viewport(0,0,h,u),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,a),t.uniform2f(s.u_texelSize,1/h,1/u),t.uniform1f(s.u_offset,r[c]),t.drawArrays(t.TRIANGLES,0,6),a=this.bloomTextures[c]}t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0)}initFeedback(){const t=this.gl,e=this.canvas.width,s=this.canvas.height,n=t.createTexture();t.bindTexture(t.TEXTURE_2D,n),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);const i=new Uint8Array(e*s*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,s,0,t.RGBA,t.UNSIGNED_BYTE,i);const r=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,r),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,n,0),this.feedbackTexture=n,this.feedbackFBO=r,t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.feedbackInitialized=!0}cleanupFeedback(){const t=this.gl;this.feedbackFBO&&(t.deleteFramebuffer(this.feedbackFBO),this.feedbackFBO=null),this.feedbackTexture&&(t.deleteTexture(this.feedbackTexture),this.feedbackTexture=null),this.feedbackInitialized=!1}copyToFeedback(){const t=this.gl;if(!this.feedbackFBO||!this.feedbackTexture||!this.postTexture||!this.bloomProgram)return;t.useProgram(this.bloomProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.bloomProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.bindFramebuffer(t.FRAMEBUFFER,this.feedbackFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.postTexture);const s=this.bloomProgram.uniforms;t.uniform1i(s.u_texture,0),t.uniform2f(s.u_texelSize,1/this.canvas.width,1/this.canvas.height),t.uniform1f(s.u_offset,0),t.drawArrays(t.TRIANGLES,0,6),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0)}updateLayerSetup(t){if(!t){this.params.layerSetup=void 0,this.layerInitialized&&this.cleanupLayerCompositing();return}const e={additive:0,multiply:1,screen:2,overlay:3,"soft-light":4};this.params.layerSetup={layer0Mode:t.layer0Mode,layer1Mode:t.layer1Mode,layer1Opacity:t.layer1Opacity,blendMode:e[t.blendMode]??0}}initLayerCompositing(){const t=this.gl,e=this.canvas.width,s=this.canvas.height;for(let l=0;l<2;l++){const h=t.createTexture();t.bindTexture(t.TEXTURE_2D,h),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,s,0,t.RGBA,t.UNSIGNED_BYTE,null);const u=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,u),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,h,0),this.layerTextures.push(h),this.layerFBOs.push(u)}const n=this.createShader(t.VERTEX_SHADER,_s),i=this.createShader(t.FRAGMENT_SHADER,la),r=t.createProgram();if(t.attachShader(r,n),t.attachShader(r,i),t.linkProgram(r),t.deleteShader(n),t.deleteShader(i),!t.getProgramParameter(r,t.LINK_STATUS)){const l=t.getProgramInfoLog(r);throw t.deleteProgram(r),new Error(`Composite program link error: ${l}`)}const a={},c=["u_layer0","u_layer1","u_resolution","u_opacity1","u_blendMode"];for(const l of c)a[l]=t.getUniformLocation(r,l);this.compositeProgram={program:r,uniforms:a},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.layerInitialized=!0}cleanupLayerCompositing(){const t=this.gl;for(const e of this.layerFBOs)t.deleteFramebuffer(e);for(const e of this.layerTextures)t.deleteTexture(e);this.layerFBOs=[],this.layerTextures=[],this.compositeProgram&&(t.deleteProgram(this.compositeProgram.program),this.compositeProgram=null),this.layerInitialized=!1}renderModeToFBO(t,e){const s=this.gl;if(s.bindFramebuffer(s.FRAMEBUFFER,e),s.viewport(0,0,this.canvas.width,this.canvas.height),t==="reaction-diffusion")this.renderReactionDiffusionToFBO(e);else{const n=this.getProgram(t);s.useProgram(n.program),s.bindBuffer(s.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(n);const i=n.uniforms.u_state;i&&s.uniform1i(i,0),s.drawArrays(s.TRIANGLES,0,6)}}renderReactionDiffusionToFBO(t){const e=this.gl;this.rdInitialized||this.initReactionDiffusion();const s=this.rdSimProgram;e.useProgram(s.program),e.bindBuffer(e.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(s);for(let r=0;r<4;r++){const a=this.rdPingPong,c=1-this.rdPingPong;e.bindFramebuffer(e.FRAMEBUFFER,this.rdFBOs[c]),e.viewport(0,0,this.canvas.width,this.canvas.height),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.rdTextures[a]);const l=s.uniforms.u_state;l&&e.uniform1i(l,0),e.drawArrays(e.TRIANGLES,0,6),this.rdPingPong=c}e.bindFramebuffer(e.FRAMEBUFFER,t),e.viewport(0,0,this.canvas.width,this.canvas.height);const n=this.getProgram("reaction-diffusion");e.useProgram(n.program),e.bindBuffer(e.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(n),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.rdTextures[this.rdPingPong]);const i=n.uniforms.u_state;i&&e.uniform1i(i,0),e.drawArrays(e.TRIANGLES,0,6)}renderComposite(){var n,i;const t=this.gl;if(!this.compositeProgram||this.layerTextures.length<2)return;t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),t.useProgram(this.compositeProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.compositeProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.layerTextures[0]),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.layerTextures[1]);const s=this.compositeProgram.uniforms;t.uniform1i(s.u_layer0,0),t.uniform1i(s.u_layer1,1),t.uniform2f(s.u_resolution,this.canvas.width,this.canvas.height),t.uniform1f(s.u_opacity1,((n=this.params.layerSetup)==null?void 0:n.layer1Opacity)??.5),t.uniform1i(s.u_blendMode,((i=this.params.layerSetup)==null?void 0:i.blendMode)??0),t.drawArrays(t.TRIANGLES,0,6),t.activeTexture(t.TEXTURE0)}setCommonUniforms(t){const e=this.gl,s=t.uniforms,n=e.getAttribLocation(t.program,"a_position");e.enableVertexAttribArray(n),e.vertexAttribPointer(n,2,e.FLOAT,!1,0,0),e.uniform2f(s.u_resolution,this.canvas.width,this.canvas.height),e.uniform2f(s.u_center,this.params.center[0],this.params.center[1]),e.uniform1f(s.u_zoom,this.params.zoom),e.uniform1i(s.u_maxIterations,this.params.maxIterations),e.uniform1f(s.u_colorShift,this.params.colorShift),e.uniform1f(s.u_colorCycles,this.params.colorCycles),e.uniform1f(s.u_time,this.params.time),s.u_juliaC!==null&&e.uniform2f(s.u_juliaC,this.params.juliaC[0],this.params.juliaC[1]);const i=this.params.palette;if(i)for(let c=0;c<6;c++){const l=s[`u_palette[${c}]`];l&&e.uniform3f(l,i[c][0],i[c][1],i[c][2])}if(this.params.interiorColor){const c=s.u_interiorColor;c&&e.uniform3f(c,this.params.interiorColor[0],this.params.interiorColor[1],this.params.interiorColor[2])}if(this.params.glowColor){const c=s.u_glowColor;c&&e.uniform3f(c,this.params.glowColor[0],this.params.glowColor[1],this.params.glowColor[2])}const r=s.u_audioBass;r&&e.uniform1f(r,this.params.audioBass??0);const a=s.u_audioEnergy;a&&e.uniform1f(a,this.params.audioEnergy??0)}render(){const t=this.gl;if(!(this.canvas.width===0||this.canvas.height===0)){if(this.postInitialized||this.initPostProcessing(),this.params.layerSetup){this.layerInitialized||this.initLayerCompositing();const{layer0Mode:e,layer1Mode:s}=this.params.layerSetup;this.renderModeToFBO(e,this.layerFBOs[0]),this.renderModeToFBO(s,this.layerFBOs[1]),this.renderComposite()}else if(t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),this.activeMode==="reaction-diffusion")this.renderReactionDiffusion();else{const e=this.getProgram(this.activeMode);t.useProgram(e.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(e);const s=e.uniforms.u_state;s&&t.uniform1i(s,0),t.drawArrays(t.TRIANGLES,0,6)}this.beforePostProcessCb&&this.beforePostProcessCb(),this.renderPostProcess()}}renderReactionDiffusion(){const t=this.gl;this.rdInitialized||this.initReactionDiffusion();const e=this.rdSimProgram;t.useProgram(e.program),this.setCommonUniforms(e);for(let i=0;i<4;i++){const r=this.rdPingPong,a=1-this.rdPingPong;t.bindFramebuffer(t.FRAMEBUFFER,this.rdFBOs[a]),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.rdTextures[r]);const c=e.uniforms.u_state;c&&t.uniform1i(c,0),t.drawArrays(t.TRIANGLES,0,6),this.rdPingPong=a}t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height);const s=this.getProgram("reaction-diffusion");t.useProgram(s.program),this.setCommonUniforms(s),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.rdTextures[this.rdPingPong]);const n=s.uniforms.u_state;n&&t.uniform1i(n,0),t.drawArrays(t.TRIANGLES,0,6)}startLoop(){const t=()=>{this.render(),this.animationId=requestAnimationFrame(t)};t()}stopLoop(){this.animationId!==null&&(cancelAnimationFrame(this.animationId),this.animationId=null)}destroy(){this.stopLoop(),this.cleanupReactionDiffusion(),this.cleanupBloom(),this.cleanupFeedback(),this.cleanupLayerCompositing(),this.cleanupPostProcessing(),window.removeEventListener("resize",this.resizeListener)}}const da={id:"yantra",name:"Yantra",category:"sacred-geometry",description:"Nested squares rotated 45 degrees inside concentric circles — a classical Hindu meditation diagram.",suggestedAnimation:"breathe",suggestedInstruments:["piano"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <circle cx="100" cy="100" r="90"/>
  <circle cx="100" cy="100" r="70"/>
  <circle cx="100" cy="100" r="50"/>
  <rect x="35" y="35" width="130" height="130" stroke="currentColor"/>
  <rect x="100" y="8.58" width="129.3" height="129.3" transform="rotate(45 100 100)" stroke="currentColor"/>
  <rect x="55" y="55" width="90" height="90" stroke="currentColor"/>
  <rect x="100" y="36.18" width="90.3" height="90.3" transform="rotate(45 100 100)" stroke="currentColor"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},pa={id:"lotus-mandala",name:"Lotus Mandala",category:"sacred-geometry",description:"Concentric rings of lotus petals — 8 outer and 8 inner petals radiating from center.",suggestedAnimation:"breathe",suggestedInstruments:["strings"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90"/>
  <circle cx="100" cy="100" r="55"/>
  <circle cx="100" cy="100" r="20"/>
  ${(()=>{const o=[],t=[];for(let e=0;e<8;e++){const s=e*45*Math.PI/180,n=(e*45-20)*Math.PI/180,i=(e*45+20)*Math.PI/180,r=100+88*Math.cos(s),a=100+88*Math.sin(s),c=100+55*Math.cos(n),l=100+55*Math.sin(n),h=100+55*Math.cos(i),u=100+55*Math.sin(i);o.push(`<path d="M${c.toFixed(1)},${l.toFixed(1)} Q${r.toFixed(1)},${a.toFixed(1)} ${h.toFixed(1)},${u.toFixed(1)}"/>`)}for(let e=0;e<8;e++){const s=(e*45+22.5)*Math.PI/180,n=(e*45+22.5-15)*Math.PI/180,i=(e*45+22.5+15)*Math.PI/180,r=100+53*Math.cos(s),a=100+53*Math.sin(s),c=100+20*Math.cos(n),l=100+20*Math.sin(n),h=100+20*Math.cos(i),u=100+20*Math.sin(i);t.push(`<path d="M${c.toFixed(1)},${l.toFixed(1)} Q${r.toFixed(1)},${a.toFixed(1)} ${h.toFixed(1)},${u.toFixed(1)}"/>`)}return[...o,...t].join(`
  `)})()}
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},fa={id:"sri-yantra",name:"Sri Yantra",category:"sacred-geometry",description:"Nine interlocking triangles — 5 pointing down, 4 pointing up — within concentric circles.",suggestedAnimation:"breathe",suggestedInstruments:["synth"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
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
</svg>`},ma={id:"metatrons-cube",name:"Metatron's Cube",category:"sacred-geometry",description:"13 circles with interconnecting lines forming the sacred geometry of Metatron's Cube.",suggestedAnimation:"spin",suggestedInstruments:["synth","organ"],svgContent:(()=>{const i=[[100,100]];for(let c=0;c<6;c++){const l=(c*60-90)*Math.PI/180;i.push([100+35*Math.cos(l),100+35*Math.sin(l)])}for(let c=0;c<6;c++){const l=(c*60-90)*Math.PI/180;i.push([100+70*Math.cos(l),100+70*Math.sin(l)])}const r=i.map(([c,l])=>`<circle cx="${c.toFixed(1)}" cy="${l.toFixed(1)}" r="12"/>`).join(`
  `),a=[];for(let c=0;c<i.length;c++)for(let l=c+1;l<i.length;l++)a.push(`<line x1="${i[c][0].toFixed(1)}" y1="${i[c][1].toFixed(1)}" x2="${i[l][0].toFixed(1)}" y2="${i[l][1].toFixed(1)}" opacity="0.3"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  ${a.join(`
  `)}
  ${r}
</svg>`})()},ga={id:"flower-of-life",name:"Flower of Life",category:"sacred-geometry",description:"Seven overlapping circles in hexagonal arrangement forming the Flower of Life pattern.",suggestedAnimation:"breathe",suggestedInstruments:["piano","bells"],svgContent:(()=>{const s=['<circle cx="100" cy="100" r="30"/>'];for(let n=0;n<6;n++){const i=n*60*Math.PI/180;s.push(`<circle cx="${(100+30*Math.cos(i)).toFixed(1)}" cy="${(100+30*Math.sin(i)).toFixed(1)}" r="30"/>`)}for(let n=0;n<6;n++){const i=n*60*Math.PI/180;s.push(`<circle cx="${(100+60*Math.cos(i)).toFixed(1)}" cy="${(100+60*Math.sin(i)).toFixed(1)}" r="30"/>`);const r=(n*60+30)*Math.PI/180,a=30*Math.sqrt(3);s.push(`<circle cx="${(100+a*Math.cos(r)).toFixed(1)}" cy="${(100+a*Math.sin(r)).toFixed(1)}" r="30"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  ${s.join(`
  `)}
</svg>`})()},ya={id:"seed-of-life",name:"Seed of Life",category:"sacred-geometry",description:"Seven circles: one center and six surrounding — the genesis pattern of sacred geometry.",suggestedAnimation:"breathe",suggestedInstruments:["organ"],svgContent:(()=>{const s=['<circle cx="100" cy="100" r="35"/>'];for(let n=0;n<6;n++){const i=n*60*Math.PI/180;s.push(`<circle cx="${(100+35*Math.cos(i)).toFixed(1)}" cy="${(100+35*Math.sin(i)).toFixed(1)}" r="35"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90"/>
  ${s.join(`
  `)}
</svg>`})()},_a={id:"vesica-piscis",name:"Vesica Piscis",category:"sacred-geometry",description:"Two overlapping circles creating the almond-shaped vesica piscis — symbol of duality and creation.",suggestedAnimation:"breathe",suggestedInstruments:["strings","pad"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <circle cx="75" cy="100" r="60"/>
  <circle cx="125" cy="100" r="60"/>
  <line x1="100" y1="48" x2="100" y2="152" stroke-width="0.5" stroke-dasharray="3,3"/>
  <line x1="15" y1="100" x2="185" y2="100" stroke-width="0.5" stroke-dasharray="3,3"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},va={id:"torus-knot",name:"Torus Knot",category:"sacred-geometry",description:"A toroidal knot wireframe — a continuous curve looping through a torus shape.",suggestedAnimation:"spin",suggestedInstruments:["synth","lead"],svgContent:(()=>{const o=[];for(let c=0;c<=200;c++){const l=c/200*2*Math.PI,h=60+25*Math.cos(3*l),u=100+h*Math.cos(2*l),d=100+h*Math.sin(2*l);o.push(`${u.toFixed(1)},${d.toFixed(1)}`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <polyline points="${o.join(" ")}" stroke-linejoin="round"/>
</svg>`})()},ba={id:"tree-of-life",name:"Tree of Life",category:"nature",description:"A branching tree with roots mirrored below — symbolizing growth above and below.",suggestedAnimation:"float",suggestedInstruments:["woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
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
</svg>`},xa={id:"nautilus-spiral",name:"Nautilus Spiral",category:"nature",description:"A golden ratio spiral — the mathematical beauty found in nautilus shells.",suggestedAnimation:"spin",suggestedInstruments:["harp"],svgContent:(()=>{const e=[],s=(1+Math.sqrt(5))/2,n=300;for(let i=0;i<=n;i++){const r=i/n*4*Math.PI,a=3*Math.pow(s,r/(2*Math.PI));if(a>90)break;const c=105+a*Math.cos(r),l=105+a*Math.sin(r);e.push(`${c.toFixed(1)},${l.toFixed(1)}`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <polyline points="${e.join(" ")}" stroke-linejoin="round"/>
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
</svg>`})()},wa={id:"snowflake",name:"Snowflake",category:"nature",description:"A six-fold symmetry crystal pattern — the fractal beauty of ice.",suggestedAnimation:"float",suggestedInstruments:["bells"],svgContent:(()=>{const e=[];for(let s=0;s<6;s++){const n=(s*60-90)*Math.PI/180,i=100+80*Math.cos(n),r=100+80*Math.sin(n);e.push(`<line x1="100" y1="100" x2="${i.toFixed(1)}" y2="${r.toFixed(1)}"/>`);for(const a of[.35,.6,.8]){const c=100+80*a*Math.cos(n),l=100+80*a*Math.sin(n),h=22*(1-a+.2);for(const u of[-1,1]){const d=n+u*(Math.PI/3),p=c+h*Math.cos(d),f=l+h*Math.sin(d);e.push(`<line x1="${c.toFixed(1)}" y1="${l.toFixed(1)}" x2="${p.toFixed(1)}" y2="${f.toFixed(1)}"/>`)}}}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${e.join(`
  `)}
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`})()},Ta={id:"wave-form",name:"Wave Form",category:"nature",description:"Undulating wave pattern enclosed within a circle — the rhythm of water and sound.",suggestedAnimation:"float",suggestedInstruments:["pad","strings"],svgContent:(()=>{const o=[];for(let t=-3;t<=3;t++){const e=[],s=100+t*18;for(let n=10;n<=190;n+=2){const i=s+8*Math.sin((n-10)*Math.PI/30);e.push(`${n},${i.toFixed(1)}`)}o.push(`<polyline points="${e.join(" ")}" opacity="${1-Math.abs(t)*.15}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <clipPath id="wc"><circle cx="100" cy="100" r="88"/></clipPath>
  <g clip-path="url(#wc)">
    ${o.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="88" stroke-width="1.5"/>
</svg>`})()},Ca={id:"mountain-echo",name:"Mountain Echo",category:"nature",description:"Layered mountain ridges — receding peaks creating depth and perspective.",suggestedAnimation:"float",suggestedInstruments:["pad","woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
  <polyline points="15,160 50,90 75,120 100,60 125,110 155,75 185,160" opacity="1"/>
  <polyline points="15,165 45,110 70,135 100,85 130,125 160,100 185,165" opacity="0.7"/>
  <polyline points="15,170 55,125 80,145 100,110 125,140 150,120 185,170" opacity="0.5"/>
  <polyline points="15,175 60,140 85,155 100,135 120,150 145,140 185,175" opacity="0.35"/>
  <polyline points="15,180 65,155 90,165 100,155 115,162 140,155 185,180" opacity="0.2"/>
</svg>`},ka={id:"concentric-rings",name:"Concentric Rings",category:"abstract",description:"Evenly spaced ripple rings emanating from center — pure vibration.",suggestedAnimation:"breathe",suggestedInstruments:["bass"],svgContent:(()=>{const o=[];for(let t=1;t<=10;t++){const e=t*9;o.push(`<circle cx="100" cy="100" r="${e}" opacity="${1-(t-1)*.08}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${o.join(`
  `)}
</svg>`})()},Ea={id:"spiral-galaxy",name:"Spiral Galaxy",category:"abstract",description:"Logarithmic spiral arms — the mathematical curves found in galaxies.",suggestedAnimation:"spin",suggestedInstruments:["synth","pad"],svgContent:(()=>{const o=[];for(let t=0;t<4;t++){const e=[],s=t*Math.PI/2;for(let n=0;n<=100;n++){const i=n/100*3*Math.PI,r=5+25*(i/Math.PI);if(r>88)break;const a=100+r*Math.cos(i+s),c=100+r*Math.sin(i+s);e.push(`${a.toFixed(1)},${c.toFixed(1)}`)}o.push(`<polyline points="${e.join(" ")}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},Sa={id:"tessellation",name:"Tessellation",category:"abstract",description:"Interlocking hexagonal shapes — the perfect tiling of a plane.",suggestedAnimation:"none",suggestedInstruments:["pluck","marimba"],svgContent:(()=>{const o=[],s=20*Math.sqrt(3);for(let n=-3;n<=3;n++)for(let i=-3;i<=3;i++){const r=100+i*30,a=100+n*s+(i%2!==0?s/2:0);if(Math.hypot(r-100,a-100)>95)continue;const c=[];for(let l=0;l<6;l++){const h=(l*60+30)*Math.PI/180;c.push(`${(r+20*Math.cos(h)).toFixed(1)},${(a+20*Math.sin(h)).toFixed(1)}`)}o.push(`<polygon points="${c.join(" ")}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <clipPath id="tc"><circle cx="100" cy="100" r="90"/></clipPath>
  <g clip-path="url(#tc)">
    ${o.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="90" stroke-width="1.2"/>
</svg>`})()},Aa={id:"moire-pattern",name:"Moire Pattern",category:"abstract",description:"Overlapping rotated line grids creating an optical interference pattern.",suggestedAnimation:"spin",suggestedInstruments:["synth","lead"],svgContent:(()=>{const o=[];for(let s=10;s<=190;s+=8)o.push(`<line x1="${s}" y1="10" x2="${s}" y2="190" opacity="0.5"/>`);const t=Math.cos(30*Math.PI/180),e=Math.sin(30*Math.PI/180);for(let s=-15;s<=15;s++){const n=s*8,i=100+n*t- -90*e,r=100+n*e+-90*t,a=100+n*t-90*e,c=100+n*e+90*t;o.push(`<line x1="${i.toFixed(1)}" y1="${r.toFixed(1)}" x2="${a.toFixed(1)}" y2="${c.toFixed(1)}" opacity="0.5"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.6">
  <clipPath id="mc"><circle cx="100" cy="100" r="88"/></clipPath>
  <g clip-path="url(#mc)">
    ${o.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="88" stroke-width="1.2"/>
</svg>`})()},Ma={id:"voronoi-cells",name:"Voronoi Cells",category:"abstract",description:"Organic cell-like boundaries — the natural partitioning pattern of space.",suggestedAnimation:"breathe",suggestedInstruments:["pad","pluck"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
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
</svg>`},Ia={id:"supernova",name:"Supernova",category:"cosmic",description:"Radiating lines with central burst — the explosive death and rebirth of a star.",suggestedAnimation:"breathe",suggestedInstruments:["lead"],svgContent:(()=>{const o=[];for(let t=0;t<24;t++){const e=t*15*Math.PI/180,s=t%3===0?85:t%3===1?65:50,n=100+s*Math.cos(e),i=100+s*Math.sin(e);o.push(`<line x1="100" y1="100" x2="${n.toFixed(1)}" y2="${i.toFixed(1)}" opacity="${t%3===0?1:.6}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="15" stroke-width="1.5"/>
  <circle cx="100" cy="100" r="8" fill="currentColor" opacity="0.7"/>
  <circle cx="100" cy="100" r="25" stroke-width="0.6" stroke-dasharray="2,3"/>
</svg>`})()},Ra={id:"nebula-cloud",name:"Nebula Cloud",category:"cosmic",description:"Wispy curved forms — the ethereal clouds of gas and dust between stars.",suggestedAnimation:"float",suggestedInstruments:["pad","strings"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <path d="M30,100 Q50,60 80,75 Q100,30 130,65 Q160,40 170,80 Q190,100 170,125 Q180,160 140,150 Q120,180 90,155 Q60,175 45,140 Q15,140 30,100 Z" stroke-width="1.2"/>
  <path d="M50,100 Q65,80 85,88 Q95,60 115,78 Q135,55 148,85 Q165,95 150,115 Q160,140 130,132 Q115,155 95,138 Q75,152 60,128 Q38,125 50,100 Z" opacity="0.6"/>
  <path d="M70,100 Q80,88 95,92 Q100,78 112,88 Q125,75 132,95 Q145,100 135,112 Q140,128 122,122 Q112,138 98,125 Q85,135 78,118 Q65,115 70,100 Z" opacity="0.35"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},Na={id:"orbital-paths",name:"Orbital Paths",category:"cosmic",description:"Nested elliptical orbits — planetary paths dancing around a central star.",suggestedAnimation:"orbit",suggestedInstruments:["pad"],svgContent:(()=>{const o=[],t=[0,30,60,90,120,150],e=[[85,40],[72,35],[60,30],[48,24],[36,18],[24,12]];for(let s=0;s<6;s++)o.push(`<ellipse cx="100" cy="100" rx="${e[s][0]}" ry="${e[s][1]}" transform="rotate(${t[s]} 100 100)" opacity="${1-s*.1}"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},Pa={id:"constellation",name:"Constellation",category:"cosmic",description:"Dots connected by lines — stars linked into mythical patterns across the sky.",suggestedAnimation:"float",suggestedInstruments:["bells","harp"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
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
</svg>`},Da={id:"sound-wave",name:"Sound Wave",category:"musical",description:"Audio waveform arranged in a circle — sound made visible.",suggestedAnimation:"breathe",suggestedInstruments:["synth","lead","brass"],svgContent:(()=>{const o=[];for(let e=0;e<64;e++){const s=e/64*2*Math.PI-Math.PI/2,n=12+18*Math.abs(Math.sin(e*.4))*Math.abs(Math.cos(e*.15)),i=45-n/2,r=45+n/2,a=100+i*Math.cos(s),c=100+i*Math.sin(s),l=100+r*Math.cos(s),h=100+r*Math.sin(s);o.push(`<line x1="${a.toFixed(1)}" y1="${c.toFixed(1)}" x2="${l.toFixed(1)}" y2="${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
</svg>`})()},Fa={id:"vinyl-grooves",name:"Vinyl Grooves",category:"musical",description:"Concentric record grooves with a tonearm line — music etched in vinyl.",suggestedAnimation:"spin",suggestedInstruments:["bass","pluck"],svgContent:(()=>{const o=[];for(let t=1;t<=12;t++){const e=15+t*6;o.push(`<circle cx="100" cy="100" r="${e}" opacity="${.3+t/12*.5}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="10" stroke-width="1.2"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
  <line x1="100" y1="100" x2="170" y2="30" stroke-width="1.5" opacity="0.7"/>
  <circle cx="170" cy="30" r="4" fill="currentColor" opacity="0.7"/>
</svg>`})()},Ba={id:"geometric-flames",name:"Geometric Flames",category:"musical",description:"A ring of stylized flame shapes — rhythm and fire intertwined.",suggestedAnimation:"breathe",suggestedInstruments:["drums"],svgContent:(()=>{const o=[];for(let e=0;e<12;e++){const s=e/12*2*Math.PI-Math.PI/2,n=1/12*Math.PI*.6,i=40,r=82,a=100+i*Math.cos(s-n),c=100+i*Math.sin(s-n),l=100+i*Math.cos(s+n),h=100+i*Math.sin(s+n),u=100+r*Math.cos(s),d=100+r*Math.sin(s),p=(i+r)/2,f=100+p*Math.cos(s-n*.5),g=100+p*Math.sin(s-n*.5),m=100+p*Math.cos(s+n*.5),_=100+p*Math.sin(s+n*.5);o.push(`<path d="M${a.toFixed(1)},${c.toFixed(1)} Q${f.toFixed(1)},${g.toFixed(1)} ${u.toFixed(1)},${d.toFixed(1)} Q${m.toFixed(1)},${_.toFixed(1)} ${l.toFixed(1)},${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="40" stroke-width="0.8"/>
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},Oa={id:"frequency-spectrum",name:"Frequency Spectrum",category:"musical",description:"Radial frequency analysis bars — the visual fingerprint of sound.",suggestedAnimation:"breathe",suggestedInstruments:["marimba"],svgContent:(()=>{const o=[];for(let s=0;s<48;s++){const n=s/48*2*Math.PI-Math.PI/2,i=15+40*Math.abs(Math.sin(s*.7)*Math.cos(s*.3)+.3*Math.sin(s*1.5)),r=30+Math.min(i,55),a=100+30*Math.cos(n),c=100+30*Math.sin(n),l=100+r*Math.cos(n),h=100+r*Math.sin(n);o.push(`<line x1="${a.toFixed(1)}" y1="${c.toFixed(1)}" x2="${l.toFixed(1)}" y2="${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="30" stroke-width="1" fill="none"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`})()},La={id:"circuit-board",name:"Circuit Board",category:"electronic",description:"Grid lines with right-angle connections and junction dots — digital circuitry.",suggestedAnimation:"none",suggestedInstruments:["synth","bass"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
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
</svg>`},Va={id:"waveform-oscilloscope",name:"Waveform Oscilloscope",category:"electronic",description:"Overlapping sine, square, and sawtooth waves in a rounded display — oscilloscope readout.",suggestedAnimation:"breathe",suggestedInstruments:["lead","synth"],svgContent:(()=>{const o=[],t=[];for(let n=20;n<=180;n+=2){const i=80+25*Math.sin((n-20)*Math.PI/40);t.push(`${n},${i.toFixed(1)}`)}o.push(`<polyline points="${t.join(" ")}" opacity="0.9"/>`);const e=[];for(let n=20;n<=180;n++){const i=(n-20)/40*Math.PI,r=100+20*(Math.sin(i)>=0?1:-1);e.push(`${n},${r}`)}o.push(`<polyline points="${e.join(" ")}" opacity="0.6"/>`);const s=[];for(let n=20;n<=180;n++){const r=120+20*(2*((n-20)%40/40)-1);s.push(`${n},${r.toFixed(1)}`)}return o.push(`<polyline points="${s.join(" ")}" opacity="0.45"/>`),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <rect x="15" y="25" width="170" height="150" rx="12" stroke-width="1.5"/>
  ${o.join(`
  `)}
</svg>`})()},qa={id:"dj-turntable",name:"DJ Turntable",category:"electronic",description:"Concentric circles with a tonearm line — vinyl DJ platter.",suggestedAnimation:"spin",suggestedInstruments:["drums","bass"],svgContent:(()=>{const o=[];for(let t=1;t<=8;t++)o.push(`<circle cx="95" cy="100" r="${t*10}" opacity="${.2+t*.07}"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="95" cy="100" r="88" stroke-width="1.5"/>
  ${o.join(`
  `)}
  <circle cx="95" cy="100" r="8" stroke-width="1.2"/>
  <circle cx="95" cy="100" r="2.5" fill="currentColor"/>
  <line x1="95" y1="100" x2="172" y2="35" stroke-width="2"/>
  <line x1="172" y1="35" x2="180" y2="25" stroke-width="2.5"/>
  <circle cx="180" cy="25" r="4" fill="currentColor" opacity="0.7"/>
</svg>`})()},za={id:"equalizer-bars",name:"Equalizer Bars",category:"electronic",description:"Vertical bars of varying heights in an arc — graphic equalizer display.",suggestedAnimation:"breathe",suggestedInstruments:["drums","synth"],svgContent:(()=>{const o=[],e=[30,50,70,85,95,80,65,90,75,60,85,70,55,45,35,25];for(let s=0;s<16;s++){const n=25+s*10,i=e[s],r=160-i;o.push(`<rect x="${n}" y="${r}" width="6" height="${i}" rx="1" opacity="${.5+i/95*.5}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="currentColor" stroke="none">
  <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" stroke-width="0.6" opacity="0.3"/>
  ${o.join(`
  `)}
</svg>`})()},Ua={id:"celtic-knot",name:"Celtic Knot",category:"world",description:"Interlocking braided loop with no beginning or end — eternal Celtic knotwork.",suggestedAnimation:"breathe",suggestedInstruments:["harp","woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2.5">
  <path d="M100,30 C140,30 170,55 170,85 C170,115 145,130 120,115 C95,100 85,80 100,60 C115,40 140,50 140,70 C140,90 120,100 100,90 C80,80 75,55 100,40" stroke-width="2"/>
  <path d="M100,170 C60,170 30,145 30,115 C30,85 55,70 80,85 C105,100 115,120 100,140 C85,160 60,150 60,130 C60,110 80,100 100,110 C120,120 125,145 100,160" stroke-width="2"/>
  <path d="M100,30 C60,30 30,55 30,85 C30,100 40,112 55,115"/>
  <path d="M100,170 C140,170 170,145 170,115 C170,100 160,88 145,85"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},Wa={id:"zen-enso",name:"Zen Enso",category:"world",description:"Single incomplete brushstroke circle — the Zen symbol of enlightenment and the void.",suggestedAnimation:"breathe",suggestedInstruments:["bells","pad"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor">
  <path d="M155,60 C185,90 185,140 150,165 C115,190 65,185 40,155 C15,125 15,75 45,45 C75,15 125,15 150,40" stroke-width="8" stroke-linecap="round" opacity="0.85"/>
  <path d="M150,40 C152,42 154,45 155,48" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
  <circle cx="100" cy="100" r="2" fill="currentColor" opacity="0.4"/>
</svg>`},ja={id:"african-mask",name:"African Mask",category:"world",description:"Geometric symmetric face pattern — stylized traditional African mask.",suggestedAnimation:"float",suggestedInstruments:["drums","marimba"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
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
</svg>`},$a={id:"mandala-lotus-eight",name:"Eight-Fold Lotus",category:"world",description:"Eight-fold symmetric mandala — distinct from lotus-mandala with sharper pointed petals.",suggestedAnimation:"spin",suggestedInstruments:["strings","bells"],svgContent:(()=>{const o=[];for(let t=0;t<8;t++){const e=t*45*Math.PI/180,s=80,n=18,i=e-n*Math.PI/180/2,r=e+n*Math.PI/180/2,a=100+25*Math.cos(i),c=100+25*Math.sin(i),l=100+25*Math.cos(r),h=100+25*Math.sin(r),u=100+s*Math.cos(e),d=100+s*Math.sin(e),p=100+55*Math.cos(e-.15),f=100+55*Math.sin(e-.15),g=100+55*Math.cos(e+.15),m=100+55*Math.sin(e+.15);o.push(`<path d="M${a.toFixed(1)},${c.toFixed(1)} Q${p.toFixed(1)},${f.toFixed(1)} ${u.toFixed(1)},${d.toFixed(1)} Q${g.toFixed(1)},${m.toFixed(1)} ${l.toFixed(1)},${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
  <circle cx="100" cy="100" r="25"/>
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},Ga={id:"single-circle",name:"Single Circle",category:"minimalist",description:"One circle and a center dot — pure minimal form.",suggestedAnimation:"breathe",suggestedInstruments:["piano"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2">
  <circle cx="100" cy="100" r="70"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},Xa={id:"three-lines",name:"Three Lines",category:"minimalist",description:"Three parallel horizontal lines — minimal and grounded.",suggestedAnimation:"float",suggestedInstruments:["bass"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2.5">
  <line x1="40" y1="80" x2="160" y2="80"/>
  <line x1="40" y1="100" x2="160" y2="100"/>
  <line x1="40" y1="120" x2="160" y2="120"/>
</svg>`},Ha={id:"dot-matrix",name:"Dot Matrix",category:"minimalist",description:"5x5 grid of dots — digital minimalism.",suggestedAnimation:"none",suggestedInstruments:["pluck","marimba"],svgContent:(()=>{const o=[];for(let t=0;t<5;t++)for(let e=0;e<5;e++){const s=55+e*22.5,n=55+t*22.5,i=t===2&&e===2?5:3.5;o.push(`<circle cx="${s}" cy="${n}" r="${i}" fill="currentColor"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${o.join(`
  `)}
</svg>`})()},Ya=[da,pa,fa,ma,ga,ya,_a,va,ba,xa,wa,Ta,Ca,ka,Ea,Sa,Aa,Ma,Ia,Ra,Na,Pa,Da,Fa,Ba,Oa,La,Va,qa,za,Ua,Wa,ja,$a,Ga,Xa,Ha];new Map(Ya.map(o=>[o.id,o]));const Xn=[{id:"cosmic",name:"Cosmic",description:"Deep blues, purples, and golds. The default cosmic palette.",palette:[{position:0,color:[.035,.045,.16]},{position:.2,color:[.08,.2,.6]},{position:.35,color:[.35,.15,.55]},{position:.55,color:[.85,.7,.22]},{position:.75,color:[1,1,1]},{position:1,color:[.035,.045,.16]}],interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2],suggestedGenres:["classical","ambient","electronic"],suggestedInstruments:["piano","strings","synth","pad","cello"],suggestedModes:["major","minor"],tempoRange:[60,180]},{id:"warm-jazz",name:"Warm Jazz",description:"Ambers, deep reds, and warm golds. Rich warm tones for intimate performances.",palette:[{position:0,color:[.12,.04,.02]},{position:.2,color:[.45,.12,.05]},{position:.35,color:[.7,.25,.08]},{position:.55,color:[.9,.6,.15]},{position:.75,color:[1,.85,.4]},{position:1,color:[.12,.04,.02]}],interiorColor:[.06,.02,.01],glowColor:[.25,.1,.04],suggestedGenres:["jazz","blues","soul"],suggestedInstruments:["piano","bass","brass","woodwind"],suggestedModes:["major","minor"],tempoRange:[60,100]},{id:"neon-electric",name:"Neon Electric",description:"Hot pinks, electric blues, and cyber greens. Bright saturated energy.",palette:[{position:0,color:[.02,.01,.08]},{position:.2,color:[.9,.05,.5]},{position:.35,color:[.1,.4,.95]},{position:.55,color:[0,.9,.5]},{position:.75,color:[1,1,.2]},{position:1,color:[.02,.01,.08]}],interiorColor:[.01,.005,.04],glowColor:[.3,.05,.2],suggestedGenres:["electronic","synthwave","techno"],suggestedInstruments:["synth","lead","drums","bass","subbass","wobble"],suggestedModes:["minor"],tempoRange:[120,180]},{id:"earth-ambient",name:"Earth Ambient",description:"Forest greens, clay browns, and misty grays. Natural and grounding.",palette:[{position:0,color:[.05,.06,.04]},{position:.2,color:[.15,.25,.1]},{position:.35,color:[.35,.3,.15]},{position:.55,color:[.2,.45,.18]},{position:.75,color:[.6,.55,.45]},{position:1,color:[.05,.06,.04]}],interiorColor:[.03,.03,.02],glowColor:[.08,.12,.05],suggestedGenres:["ambient","new-age","folk"],suggestedInstruments:["pad","strings","harp","woodwind","flute"],suggestedModes:["major"],tempoRange:[50,90]},{id:"ocean-deep",name:"Ocean Deep",description:"Teals, deep navy, and bioluminescent greens. Mysterious underwater depths.",palette:[{position:0,color:[.01,.03,.08]},{position:.2,color:[.02,.1,.25]},{position:.35,color:[0,.3,.35]},{position:.55,color:[.05,.55,.45]},{position:.75,color:[.2,.8,.6]},{position:1,color:[.01,.03,.08]}],interiorColor:[.005,.015,.04],glowColor:[.02,.15,.12],suggestedGenres:["ambient","downtempo","experimental"],suggestedInstruments:["bass","pad","synth","strings","subbass"],suggestedModes:["minor"],tempoRange:[50,100]},{id:"fire-forge",name:"Fire Forge",description:"Reds, oranges, black, and white-hot. Intense volcanic energy.",palette:[{position:0,color:[.05,.01,0]},{position:.2,color:[.6,.05,0]},{position:.35,color:[.9,.3,0]},{position:.55,color:[1,.6,.1]},{position:.75,color:[1,.95,.8]},{position:1,color:[.05,.01,0]}],interiorColor:[.03,.005,0],glowColor:[.25,.05,0],suggestedGenres:["metal","industrial","drum-and-bass"],suggestedInstruments:["drums","brass","lead","synth","wobble"],suggestedModes:["minor"],tempoRange:[110,200]},{id:"aurora",name:"Aurora",description:"Greens, purples, soft pinks, and icy blues. Ethereal northern lights.",palette:[{position:0,color:[.02,.03,.06]},{position:.2,color:[.1,.5,.3]},{position:.35,color:[.3,.2,.6]},{position:.55,color:[.7,.4,.6]},{position:.75,color:[.5,.8,.9]},{position:1,color:[.02,.03,.06]}],interiorColor:[.01,.015,.03],glowColor:[.06,.15,.1],suggestedGenres:["ambient","classical","new-age"],suggestedInstruments:["bells","harp","strings","pad","flute","cello"],suggestedModes:["major"],tempoRange:[60,120]},{id:"midnight",name:"Midnight",description:"Near-blacks, deep indigos, and silver. Minimal dark palette.",palette:[{position:0,color:[.01,.01,.02]},{position:.2,color:[.03,.03,.08]},{position:.35,color:[.06,.05,.15]},{position:.55,color:[.12,.1,.25]},{position:.75,color:[.6,.6,.7]},{position:1,color:[.01,.01,.02]}],interiorColor:[.005,.005,.01],glowColor:[.04,.03,.08],suggestedGenres:["ambient","dark-ambient","minimal"],suggestedInstruments:["woodwind","pad","strings","piano","cello","subbass"],suggestedModes:["minor"],tempoRange:[50,80]},{id:"sunrise",name:"Sunrise",description:"Soft pinks, peach, gold, and sky blue. Warm and optimistic dawn.",palette:[{position:0,color:[.08,.04,.06]},{position:.2,color:[.6,.25,.3]},{position:.35,color:[.9,.5,.3]},{position:.55,color:[1,.8,.35]},{position:.75,color:[.5,.7,.9]},{position:1,color:[.08,.04,.06]}],interiorColor:[.04,.02,.03],glowColor:[.2,.1,.08],suggestedGenres:["classical","folk","pop"],suggestedInstruments:["piano","harp","strings","bells","cello","choir"],suggestedModes:["major"],tempoRange:[80,120]},{id:"crystal",name:"Crystal",description:"Ice whites, light blues, and prismatic rainbows. Bright and clean.",palette:[{position:0,color:[.7,.75,.85]},{position:.2,color:[.4,.6,.9]},{position:.35,color:[.6,.3,.8]},{position:.55,color:[.3,.8,.7]},{position:.75,color:[.95,.95,1]},{position:1,color:[.7,.75,.85]}],interiorColor:[.15,.16,.2],glowColor:[.1,.12,.2],suggestedGenres:["classical","electronic","new-age"],suggestedInstruments:["bells","pluck","harp","piano","flute"],suggestedModes:["major"],tempoRange:[80,140]},{id:"hip-hop-gold",name:"Hip-Hop Gold",description:"Blacks, gold, and royal purple. Bold and luxurious street energy.",palette:[{position:0,color:[.03,.02,.05]},{position:.2,color:[.15,.08,.25]},{position:.35,color:[.4,.3,.1]},{position:.55,color:[.85,.7,.15]},{position:.75,color:[1,.85,.3]},{position:1,color:[.03,.02,.05]}],interiorColor:[.015,.01,.025],glowColor:[.2,.15,.05],suggestedGenres:["hip-hop","rap","trap"],suggestedInstruments:["bass","drums","synth","lead","subbass"],suggestedModes:["minor"],tempoRange:[80,140]},{id:"world-spice",name:"World Spice",description:"Saffron, terracotta, and turquoise. Warm earthy tones of world music.",palette:[{position:0,color:[.1,.04,.02]},{position:.2,color:[.6,.25,.08]},{position:.35,color:[.85,.55,.1]},{position:.55,color:[.9,.75,.2]},{position:.75,color:[.15,.55,.55]},{position:1,color:[.1,.04,.02]}],interiorColor:[.05,.02,.01],glowColor:[.2,.1,.03],suggestedGenres:["world","folk","raga","latin"],suggestedInstruments:["marimba","harp","woodwind","drums"],suggestedModes:["major","minor"],tempoRange:[70,130]},{id:"punk-raw",name:"Punk Raw",description:"Stark red, black, and white flash. Raw aggressive energy.",palette:[{position:0,color:[.04,.02,.02]},{position:.2,color:[.5,.02,.02]},{position:.35,color:[.85,.05,.05]},{position:.55,color:[1,.15,.1]},{position:.75,color:[.95,.95,.95]},{position:1,color:[.04,.02,.02]}],interiorColor:[.02,.01,.01],glowColor:[.3,.02,.02],suggestedGenres:["punk","garage","noise-rock"],suggestedInstruments:["drums","bass","lead","brass"],suggestedModes:["minor"],tempoRange:[140,220]},{id:"gospel-light",name:"Gospel Light",description:"Warm whites, gold, and lavender. Uplifting spiritual radiance.",palette:[{position:0,color:[.15,.1,.12]},{position:.2,color:[.5,.35,.5]},{position:.35,color:[.8,.65,.3]},{position:.55,color:[1,.9,.5]},{position:.75,color:[.95,.92,.88]},{position:1,color:[.15,.1,.12]}],interiorColor:[.08,.05,.06],glowColor:[.2,.15,.1],suggestedGenres:["gospel","choir","spiritual"],suggestedInstruments:["organ","piano","strings","brass","choir"],suggestedModes:["major"],tempoRange:[70,130]},{id:"vapor-wave",name:"Vaporwave",description:"Pastel pink, cyan, and soft purple. Dreamy retro-digital nostalgia.",palette:[{position:0,color:[.1,.05,.15]},{position:.2,color:[.6,.3,.65]},{position:.35,color:[.9,.5,.7]},{position:.55,color:[.4,.8,.85]},{position:.75,color:[.7,.6,.9]},{position:1,color:[.1,.05,.15]}],interiorColor:[.05,.025,.075],glowColor:[.2,.1,.2],suggestedGenres:["vaporwave","lo-fi","chillwave"],suggestedInstruments:["synth","pad","pluck","piano"],suggestedModes:["major","minor"],tempoRange:[70,110]},{id:"forest-night",name:"Forest Night",description:"Dark greens and bioluminescent accents. Mysterious nocturnal nature.",palette:[{position:0,color:[.01,.04,.02]},{position:.2,color:[.02,.1,.05]},{position:.35,color:[.05,.2,.1]},{position:.55,color:[.1,.35,.15]},{position:.75,color:[.2,.7,.4]},{position:1,color:[.01,.04,.02]}],interiorColor:[.005,.02,.01],glowColor:[.03,.1,.05],suggestedGenres:["dark-ambient","drone","meditation"],suggestedInstruments:["pad","woodwind","bells","strings","flute"],suggestedModes:["minor"],tempoRange:[40,80]}],Bo=new Map(Xn.map(o=>[o.id,o]));function Qa(o,t,e){let s=Xn[0],n=-1;for(const i of Xn){let r=0;const a=o.filter(u=>i.suggestedInstruments.includes(u)),c=[4,3,2,1];for(let u=0;u<Math.min(a.length,c.length);u++)r+=c[u];o.includes(i.suggestedInstruments[0])&&(r+=2),i.suggestedModes.includes(t)&&(r+=3);const[l,h]=i.tempoRange;if(e>=l&&e<=h){const u=(l+h)/2,d=(h-l)/2,p=Math.abs(e-u);r+=2+(1-p/d)}else{const u=e<l?l-e:e-h;u<30&&(r+=Math.max(0,1-u/30))}r>n&&(n=r,s=i)}return s}function Vn(o,t,e,s){switch(s){case"step":return o;case"linear":return o+(t-o)*e;case"exponential":{const n=Math.max(.001,o),i=Math.max(.001,t);return n*Math.pow(i/n,e)}case"smooth":{const n=e*e*(3-2*e);return o+(t-o)*n}default:return o+(t-o)*e}}function Za(o,t){const{keyframes:e}=o;if(e.length===0)return null;let s=t;if(e.length>=2&&o.loopMode&&o.loopMode!=="none"){const h=e[0].beat,u=e[e.length-1].beat,d=u-h;if(d>0&&t>u){const p=t-h;if(o.loopMode==="loop")s=h+p%d;else if(o.loopMode==="pingpong"){const f=p/d,g=Math.floor(f)%2===1,m=p%d;s=g?u-m:h+m}}}if(s<=e[0].beat)return{center:[...e[0].center],zoom:e[0].zoom};if(s>=e[e.length-1].beat){const h=e[e.length-1];return{center:[...h.center],zoom:h.zoom}}let n=0,i=e.length-1;for(;n<i-1;){const h=n+i>>1;e[h].beat<=s?n=h:i=h}const r=e[n],a=e[i],c=a.beat-r.beat;if(c<=0)return{center:[...r.center],zoom:r.zoom};const l=(s-r.beat)/c;return{center:[Vn(r.center[0],a.center[0],l,a.curve),Vn(r.center[1],a.center[1],l,a.curve)],zoom:Vn(r.zoom,a.zoom,l,a.curve)}}const Ka={flashColor:[0,0,0],flashIntensity:0,rippleCenter:[.5,.5],rippleAmount:0,zoomMultiplier:1,lerpOverride:null},Ja={crossfade:2,"hard-cut":.05,"zoom-punch":.5,"pull-back":1.5,"flash-white":.8,"flash-black":.8,"bloom-burst":1,ripple:1.5};class tc{constructor(){y(this,"activeTransitions",[])}trigger(t,e){const s=e??Ja[t];let n=0,i=[0,0,0],r=1,a=0,c=null;switch(t){case"crossfade":c=.08;break;case"hard-cut":c=1;break;case"zoom-punch":r=1.5;break;case"pull-back":r=.3;break;case"flash-white":i=[1,1,1],n=1;break;case"flash-black":i=[0,0,0],n=1;break;case"bloom-burst":i=[1,1,1],n=.5;break;case"ripple":a=1;break}this.activeTransitions.push({type:t,elapsed:0,duration:s,initialFlash:n,flashColor:i,initialZoom:r,initialRipple:a,initialLerp:c})}tick(t){if(this.activeTransitions.length===0)return{...Ka};let e=[0,0,0],s=0,n=[.5,.5],i=0,r=1,a=null;const c=[];for(let l=0;l<this.activeTransitions.length;l++){const h=this.activeTransitions[l];h.elapsed+=t;const u=Math.min(h.elapsed/h.duration,1);if(u>=1){c.push(l);continue}switch(h.type){case"crossfade":a=h.initialLerp*(1-u),a>.02||(a=null);break;case"hard-cut":a=h.initialLerp;break;case"zoom-punch":{const d=Math.exp(-u*6);r*=1+(h.initialZoom-1)*d;break}case"pull-back":{const d=u*u*(3-2*u);r*=h.initialZoom+(1-h.initialZoom)*d;break}case"flash-white":case"flash-black":{const d=Math.exp(-u*4),p=h.initialFlash*d;p>s&&(s=p,e=[...h.flashColor]);break}case"bloom-burst":{const d=Math.exp(-u*3.5),p=h.initialFlash*d;p>s&&(s=p,e=[...h.flashColor]);break}case"ripple":{const d=Math.exp(-u*3);i=Math.max(i,h.initialRipple*d),n=[.5,.5];break}}}for(let l=c.length-1;l>=0;l--)this.activeTransitions.splice(c[l],1);return{flashColor:e,flashIntensity:s,rippleCenter:n,rippleAmount:i,zoomMultiplier:r,lerpOverride:a}}}const ec={C:0,G:1/12,D:2/12,A:3/12,E:4/12,B:5/12,"F#":6/12,Gb:6/12,Db:7/12,"C#":7/12,Ab:8/12,"G#":8/12,Eb:9/12,"D#":9/12,Bb:10/12,"A#":10/12,F:11/12},Ki=[[.035,.045,.16],[.08,.2,.6],[.35,.15,.55],[.85,.7,.22],[1,1,1],[.035,.045,.16]];function St(o,t,e){return o+(t-o)*e}class sc{constructor(){y(this,"currentParams",{center:[0,0],zoom:.35,maxIterations:200,colorShift:0,colorCycles:1.5,juliaC:[-.4,.6],time:0,palette:Ki.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});y(this,"targetParams",{...this.currentParams,center:[...this.currentParams.center],juliaC:[...this.currentParams.juliaC],palette:Ki.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});y(this,"beatPosition",0);y(this,"lerpFactor",.02);y(this,"agentInfluence",null);y(this,"manualTheme",null);y(this,"currentThemeId","cosmic");y(this,"visualizationMode","julia");y(this,"sections",[]);y(this,"currentSection",null);y(this,"sectionModeCallback",null);y(this,"postParams",{bloomIntensity:.15,vignetteStrength:.5,chromaticAmount:0,trailAmount:0,anamorphicStreak:0,flashColor:[0,0,0],flashIntensity:0,rippleCenter:[.5,.5],rippleAmount:0});y(this,"transitionEngine",new tc);y(this,"energyCurve",[]);y(this,"cameraPath",null);y(this,"currentTension",0);y(this,"audioAnalysis",null);y(this,"beatKick",0);y(this,"audioZoomPulse",1);y(this,"audioColorSpeed",0);y(this,"audioJuliaSpeed",1)}setTheme(t){t==="auto"?this.manualTheme=null:this.manualTheme=t,this.applyTheme(t==="auto"?this.currentThemeId:t)}applyTheme(t){const e=Bo.get(t);e&&(this.currentThemeId=t,this.targetParams.palette=e.palette.map(s=>[...s.color]),this.targetParams.interiorColor=[...e.interiorColor],this.targetParams.glowColor=[...e.glowColor])}setVisualizationMode(t){this.visualizationMode=t,this.applyModeDefaults(t)}getVisualizationMode(){return this.visualizationMode}updateSections(t){this.sections=t}onSectionModeChange(t){this.sectionModeCallback=t}getPostParams(){return this.postParams}triggerTransition(t,e){this.transitionEngine.trigger(t,e)}updateEnergyCurve(t){this.energyCurve=t}setCameraPath(t){this.cameraPath=t}getEnergyFromCurve(t){const e=this.energyCurve;if(e.length===0||t<e[0].beat)return-1;if(t>=e[e.length-1].beat)return e[e.length-1].energy;let s=0,n=e.length-1;for(;s<n-1;){const l=s+n>>1;e[l].beat<=t?s=l:n=l}const i=e[s],r=e[n],a=r.beat-i.beat;if(a<=0)return i.energy;const c=(t-i.beat)/a;switch(r.curve){case"step":return i.energy;case"linear":return i.energy+(r.energy-i.energy)*c;case"exponential":{const l=Math.max(.001,i.energy),h=Math.max(.001,r.energy);return l*Math.pow(h/l,c)}case"smooth":{const l=c*c*(3-2*c);return i.energy+(r.energy-i.energy)*l}default:return i.energy+(r.energy-i.energy)*c}}applyModeDefaults(t){switch(t){case"julia":case"mandelbrot":break;case"domain-warp":this.targetParams.zoom=.5,this.targetParams.colorCycles=2,this.targetParams.maxIterations=150;break;case"voronoi":this.targetParams.zoom=.4,this.targetParams.colorCycles=1,this.targetParams.maxIterations=100;break;case"flow-field":this.targetParams.zoom=.45,this.targetParams.colorCycles=1.5,this.targetParams.maxIterations=200;break;case"kaleidoscope":this.targetParams.zoom=.5,this.targetParams.colorCycles=2.5,this.targetParams.maxIterations=150;break;case"reaction-diffusion":this.targetParams.zoom=.5,this.targetParams.colorCycles=1.5,this.targetParams.maxIterations=100;break}}updateFromComposition(t){const e=this.getActiveNotes(t);if(e.length===0)this.targetParams.center=[0,0],this.targetParams.zoom=.35,this.targetParams.maxIterations=200,this.targetParams.colorCycles=1.5;else{const a=(e.reduce((_,C)=>_+C.pitch,0)/e.length-64)/64*1.5,c=e.map(_=>_.pitch),h=-.5+(Math.max(...c)-Math.min(...c))/127*.5,d=.5+new Set(e.map(_=>_.pitch%12)).size*.15,p=e.reduce((_,C)=>_+C.velocity,0)/e.length,f=Math.round(80+p/127*220),m=.45/(1+e.length*.01);this.targetParams.center=[h,a],this.targetParams.zoom=m,this.targetParams.maxIterations=f,this.targetParams.colorCycles=d}const s=t.metadata.key.root,n=ec[s]??0,i=t.metadata.key.mode;if(this.targetParams.colorShift=n+(i==="minor"?.1:0),!this.manualTheme){const r=t.tracks.map(l=>l.instrument),a=t.metadata.tempo,c=Qa(r,i,a);c.id!==this.currentThemeId&&this.applyTheme(c.id)}}updateBeat(t){this.beatPosition=t;const e=this.sections.find(s=>t>=s.startBeat&&t<s.endBeat)??null;e!==this.currentSection&&(this.currentSection=e,e?(this.lerpFactor=.05,e.transitionIn&&this.transitionEngine.trigger(e.transitionIn),e.visualMode&&(this.visualizationMode=e.visualMode,this.applyModeDefaults(e.visualMode),this.sectionModeCallback&&this.sectionModeCallback(e.visualMode)),e.visualTheme&&this.applyTheme(e.visualTheme)):this.lerpFactor=.02)}applyAgentInfluence(t){this.agentInfluence=t}applyAudioAnalysis(t){this.audioAnalysis=t,this.audioZoomPulse=1+t.bass*.15,this.audioJuliaSpeed=1+t.mid*2,this.audioColorSpeed=t.high*.02,t.isBeat&&(this.beatKick=Math.max(this.beatKick,.08*t.beatStrength))}resetPlaybackState(){this.beatPosition=0,this.currentSection=null,this.lerpFactor=.02,this.beatKick=0,this.audioZoomPulse=1,this.audioColorSpeed=0,this.audioJuliaSpeed=1,this.audioAnalysis=null,this.currentTension=0}getCurrentThemeId(){return this.currentThemeId}tick(t=.016){var l,h,u,d;const e=this.transitionEngine.tick(t),s=e.lerpOverride!==null?e.lerpOverride:this.lerpFactor;if(this.currentParams.center=[St(this.currentParams.center[0],this.targetParams.center[0],s),St(this.currentParams.center[1],this.targetParams.center[1],s)],this.currentParams.zoom=St(this.currentParams.zoom,this.targetParams.zoom,s),this.cameraPath){const p=Za(this.cameraPath,this.beatPosition);if(p&&(this.currentParams.center=p.center,this.currentParams.zoom=p.zoom,this.cameraPath.audioModulation&&this.audioAnalysis)){const f=this.cameraPath.audioModulation;if(f.bassSway>0){const g=this.audioAnalysis.bass*f.bassSway*.1;this.currentParams.center[0]+=g*Math.sin(this.beatPosition*.1),this.currentParams.center[1]+=g*Math.cos(this.beatPosition*.1)}if(f.centroidDrift>0){const g=(this.audioAnalysis.spectralCentroid-.5)*f.centroidDrift*.05;this.currentParams.center[0]+=g,this.currentParams.center[1]+=g*.7}f.beatPulseZoom>0&&this.audioAnalysis.isBeat&&(this.beatKick=Math.max(this.beatKick,f.beatPulseZoom*.1*this.audioAnalysis.beatStrength))}}this.agentInfluence&&(this.currentParams.zoom*=this.agentInfluence.zoomMultiplier),this.currentParams.zoom*=this.audioZoomPulse*(1+this.beatKick),this.beatKick*=.85;const n=(((l=this.audioAnalysis)==null?void 0:l.rms)??0)*30;if(this.currentParams.maxIterations=Math.min(500,Math.round(St(this.currentParams.maxIterations,this.targetParams.maxIterations,s)+n)),this.currentParams.colorShift=St(this.currentParams.colorShift,this.targetParams.colorShift,s),this.agentInfluence&&(this.currentParams.colorShift+=this.agentInfluence.colorShiftDelta),this.currentParams.colorShift+=this.audioColorSpeed,this.audioAnalysis&&(this.currentParams.colorShift+=(this.audioAnalysis.spectralCentroid-.5)*.01),this.currentParams.colorShift=(this.currentParams.colorShift%1+1)%1,this.currentParams.colorCycles=St(this.currentParams.colorCycles,this.targetParams.colorCycles,s),this.currentParams.palette&&this.targetParams.palette)for(let p=0;p<6;p++)for(let f=0;f<3;f++)this.currentParams.palette[p][f]=St(this.currentParams.palette[p][f],this.targetParams.palette[p][f],s);if(this.currentParams.interiorColor&&this.targetParams.interiorColor)for(let p=0;p<3;p++)this.currentParams.interiorColor[p]=St(this.currentParams.interiorColor[p],this.targetParams.interiorColor[p],s);if(this.currentParams.glowColor&&this.targetParams.glowColor)for(let p=0;p<3;p++)this.currentParams.glowColor[p]=St(this.currentParams.glowColor[p],this.targetParams.glowColor[p],s);const i=.03*this.audioJuliaSpeed;switch(this.visualizationMode){case"julia":case"mandelbrot":this.currentParams.juliaC=[.7885*Math.sin(this.beatPosition*i),.7885*Math.cos(this.beatPosition*i*.7)];break;case"domain-warp":case"kaleidoscope":this.currentParams.juliaC=[.3+.2*Math.sin(this.beatPosition*i),.3+.2*Math.cos(this.beatPosition*i)];break;case"flow-field":this.currentParams.juliaC=[.5*Math.sin(this.beatPosition*i*.3),.5*Math.cos(this.beatPosition*i*.3)];break;case"voronoi":this.currentParams.juliaC=[Math.sin(this.beatPosition*i*.5),Math.cos(this.beatPosition*i*.5)];break;case"reaction-diffusion":this.currentParams.juliaC=[.04+.02*Math.sin(this.beatPosition*i*.2),.06+.005*Math.cos(this.beatPosition*i*.15)];break}if(this.agentInfluence&&(this.currentParams.juliaC[0]+=this.agentInfluence.juliaCDelta[0],this.currentParams.juliaC[1]+=this.agentInfluence.juliaCDelta[1]),this.energyCurve.length>=2){const p=this.getEnergyFromCurve(this.beatPosition),f=this.getEnergyFromCurve(this.beatPosition-2);if(p>=0&&f>=0){const g=p-f;this.currentTension=p*.5+Math.max(0,g)*2,this.currentTension=Math.min(1,Math.max(0,this.currentTension))}}const r=1+this.currentTension*.3;this.currentParams.juliaC[0]*=r,this.currentParams.juliaC[1]*=r,this.currentParams.audioBass=((h=this.audioAnalysis)==null?void 0:h.bass)??0,this.currentParams.audioEnergy=((u=this.audioAnalysis)==null?void 0:u.rms)??0;const a=this.getEnergyFromCurve(this.beatPosition),c=a>=0?a:((d=this.currentSection)==null?void 0:d.energyLevel)??.15;if(this.postParams.bloomIntensity=St(.15,.6,c),this.postParams.vignetteStrength=St(.5,.3,c),this.postParams.chromaticAmount=St(0,.006,c),this.postParams.vignetteStrength+=this.currentTension*.1,this.postParams.chromaticAmount+=this.currentTension*.002,this.postParams.flashColor=e.flashColor,this.postParams.flashIntensity=e.flashIntensity,this.postParams.rippleCenter=e.rippleCenter,this.postParams.rippleAmount=e.rippleAmount,this.currentParams.zoom*=e.zoomMultiplier,this.postParams.trailAmount=c<.3?St(0,.6,1-c/.3):0,this.postParams.anamorphicStreak=c>.5?St(0,.4,(c-.5)*2):0,this.currentSection){const p=this.currentSection.energyLevel;this.currentParams.zoom+=this.targetParams.zoom*(p*.15),this.currentParams.colorCycles=Math.min(4,this.currentParams.colorCycles*St(1,1.3,p)),this.currentParams.maxIterations=Math.min(500,Math.round(this.currentParams.maxIterations*St(1,1.2,p)))}return this.currentParams.time+=t,this.currentParams}getActiveNotes(t){const e=[];for(const s of t.tracks)s.muted||e.push(...s.notes);return e}}class nc{constructor(t="ws://localhost:9900"){y(this,"ws",null);y(this,"composition",null);y(this,"reconnectTimer",null);y(this,"stateListeners",[]);y(this,"playbackListeners",[]);y(this,"connectionListeners",[]);y(this,"compositionListListeners",[]);y(this,"agentVisualsListeners",[]);y(this,"themeListeners",[]);y(this,"visualizationModeListeners",[]);y(this,"blueprintListeners",[]);y(this,"cameraPathListeners",[]);y(this,"layerSetupListeners",[]);y(this,"transitionTriggerListeners",[]);y(this,"url");this.url=t,this.connect()}connect(){try{this.ws=new WebSocket(this.url),this.ws.onopen=()=>{this.notifyConnection(!0),this.send({type:"list_compositions"}),this.reconnectTimer&&(clearTimeout(this.reconnectTimer),this.reconnectTimer=null)},this.ws.onmessage=t=>{try{const e=JSON.parse(t.data);this.handleMessage(e)}catch(e){console.error("[state] Error handling message:",e)}},this.ws.onclose=()=>{this.notifyConnection(!1),this.scheduleReconnect()},this.ws.onerror=()=>{var t;(t=this.ws)==null||t.close()}}catch{this.scheduleReconnect()}}scheduleReconnect(){this.reconnectTimer||(this.reconnectTimer=setTimeout(()=>{this.reconnectTimer=null,this.connect()},2e3))}handleMessage(t){switch(t.type){case"state_update":this.composition=t.composition,this.stateListeners.forEach(e=>e(t.composition));break;case"playback_command":this.playbackListeners.forEach(e=>e(t.command));break;case"beat_position":break;case"composition_list":this.compositionListListeners.forEach(e=>e(t.compositions));break;case"agent_visuals_update":this.agentVisualsListeners.forEach(e=>e(t.visuals));break;case"theme_update":this.themeListeners.forEach(e=>e(t.themeId));break;case"visualization_mode":this.visualizationModeListeners.forEach(e=>e(t.mode));break;case"blueprint_update":this.blueprintListeners.forEach(e=>e(t.blueprint));break;case"camera_path_update":this.cameraPathListeners.forEach(e=>e(t.cameraPath));break;case"layer_setup_update":this.layerSetupListeners.forEach(e=>e(t.layerSetup));break;case"transition_trigger":this.transitionTriggerListeners.forEach(e=>e(t.transitionType,t.duration));break}}notifyConnection(t){this.connectionListeners.forEach(e=>e(t))}getComposition(){return this.composition}isConnected(){var t;return((t=this.ws)==null?void 0:t.readyState)===WebSocket.OPEN}onStateUpdate(t){this.stateListeners.push(t)}onPlaybackCommand(t){this.playbackListeners.push(t)}onConnectionChange(t){this.connectionListeners.push(t)}onCompositionList(t){this.compositionListListeners.push(t)}onAgentVisualsUpdate(t){this.agentVisualsListeners.push(t)}onThemeUpdate(t){this.themeListeners.push(t)}onVisualizationModeUpdate(t){this.visualizationModeListeners.push(t)}onBlueprintUpdate(t){this.blueprintListeners.push(t)}onCameraPathUpdate(t){this.cameraPathListeners.push(t)}onLayerSetupUpdate(t){this.layerSetupListeners.push(t)}onTransitionTrigger(t){this.transitionTriggerListeners.push(t)}send(t){var e;((e=this.ws)==null?void 0:e.readyState)===WebSocket.OPEN&&this.ws.send(JSON.stringify(t))}destroy(){var t;this.reconnectTimer&&clearTimeout(this.reconnectTimer),(t=this.ws)==null||t.close(),this.stateListeners=[],this.playbackListeners=[],this.connectionListeners=[],this.compositionListListeners=[],this.agentVisualsListeners=[],this.themeListeners=[],this.visualizationModeListeners=[],this.blueprintListeners=[],this.cameraPathListeners=[],this.layerSetupListeners=[],this.transitionTriggerListeners=[]}}const Oo="15.1.22",Ji=(o,t,e)=>({endTime:t,insertTime:e,type:"exponentialRampToValue",value:o}),to=(o,t,e)=>({endTime:t,insertTime:e,type:"linearRampToValue",value:o}),Hn=(o,t)=>({startTime:t,type:"setValue",value:o}),Lo=(o,t,e)=>({duration:e,startTime:t,type:"setValueCurve",values:o}),Vo=(o,t,{startTime:e,target:s,timeConstant:n})=>s+(t-s)*Math.exp((e-o)/n),es=o=>o.type==="exponentialRampToValue",tn=o=>o.type==="linearRampToValue",Se=o=>es(o)||tn(o),ni=o=>o.type==="setValue",_e=o=>o.type==="setValueCurve",en=(o,t,e,s)=>{const n=o[t];return n===void 0?s:Se(n)||ni(n)?n.value:_e(n)?n.values[n.values.length-1]:Vo(e,en(o,t-1,n.startTime,s),n)},eo=(o,t,e,s,n)=>e===void 0?[s.insertTime,n]:Se(e)?[e.endTime,e.value]:ni(e)?[e.startTime,e.value]:_e(e)?[e.startTime+e.duration,e.values[e.values.length-1]]:[e.startTime,en(o,t-1,e.startTime,n)],Yn=o=>o.type==="cancelAndHold",Qn=o=>o.type==="cancelScheduledValues",Ee=o=>Yn(o)||Qn(o)?o.cancelTime:es(o)||tn(o)?o.endTime:o.startTime,so=(o,t,e,{endTime:s,value:n})=>e===n?n:0<e&&0<n||e<0&&n<0?e*(n/e)**((o-t)/(s-t)):0,no=(o,t,e,{endTime:s,value:n})=>e+(o-t)/(s-t)*(n-e),ic=(o,t)=>{const e=Math.floor(t),s=Math.ceil(t);return e===s?o[e]:(1-(t-e))*o[e]+(1-(s-t))*o[s]},oc=(o,{duration:t,startTime:e,values:s})=>{const n=(o-e)/t*(s.length-1);return ic(s,n)},Gs=o=>o.type==="setTarget";class rc{constructor(t){this._automationEvents=[],this._currenTime=0,this._defaultValue=t}[Symbol.iterator](){return this._automationEvents[Symbol.iterator]()}add(t){const e=Ee(t);if(Yn(t)||Qn(t)){const s=this._automationEvents.findIndex(i=>Qn(t)&&_e(i)?i.startTime+i.duration>=e:Ee(i)>=e),n=this._automationEvents[s];if(s!==-1&&(this._automationEvents=this._automationEvents.slice(0,s)),Yn(t)){const i=this._automationEvents[this._automationEvents.length-1];if(n!==void 0&&Se(n)){if(i!==void 0&&Gs(i))throw new Error("The internal list is malformed.");const r=i===void 0?n.insertTime:_e(i)?i.startTime+i.duration:Ee(i),a=i===void 0?this._defaultValue:_e(i)?i.values[i.values.length-1]:i.value,c=es(n)?so(e,r,a,n):no(e,r,a,n),l=es(n)?Ji(c,e,this._currenTime):to(c,e,this._currenTime);this._automationEvents.push(l)}if(i!==void 0&&Gs(i)&&this._automationEvents.push(Hn(this.getValue(e),e)),i!==void 0&&_e(i)&&i.startTime+i.duration>e){const r=e-i.startTime,a=(i.values.length-1)/i.duration,c=Math.max(2,1+Math.ceil(r*a)),l=r/(c-1)*a,h=i.values.slice(0,c);if(l<1)for(let u=1;u<c;u+=1){const d=l*u%1;h[u]=i.values[u-1]*(1-d)+i.values[u]*d}this._automationEvents[this._automationEvents.length-1]=Lo(h,i.startTime,r)}}}else{const s=this._automationEvents.findIndex(r=>Ee(r)>e),n=s===-1?this._automationEvents[this._automationEvents.length-1]:this._automationEvents[s-1];if(n!==void 0&&_e(n)&&Ee(n)+n.duration>e)return!1;const i=es(t)?Ji(t.value,t.endTime,this._currenTime):tn(t)?to(t.value,e,this._currenTime):t;if(s===-1)this._automationEvents.push(i);else{if(_e(t)&&e+t.duration>Ee(this._automationEvents[s]))return!1;this._automationEvents.splice(s,0,i)}}return!0}flush(t){const e=this._automationEvents.findIndex(s=>Ee(s)>t);if(e>1){const s=this._automationEvents.slice(e-1),n=s[0];Gs(n)&&s.unshift(Hn(en(this._automationEvents,e-2,n.startTime,this._defaultValue),n.startTime)),this._automationEvents=s}}getValue(t){if(this._automationEvents.length===0)return this._defaultValue;const e=this._automationEvents.findIndex(r=>Ee(r)>t),s=this._automationEvents[e],n=(e===-1?this._automationEvents.length:e)-1,i=this._automationEvents[n];if(i!==void 0&&Gs(i)&&(s===void 0||!Se(s)||s.insertTime>t))return Vo(t,en(this._automationEvents,n-1,i.startTime,this._defaultValue),i);if(i!==void 0&&ni(i)&&(s===void 0||!Se(s)))return i.value;if(i!==void 0&&_e(i)&&(s===void 0||!Se(s)||i.startTime+i.duration>t))return t<i.startTime+i.duration?oc(t,i):i.values[i.values.length-1];if(i!==void 0&&Se(i)&&(s===void 0||!Se(s)))return i.value;if(s!==void 0&&es(s)){const[r,a]=eo(this._automationEvents,n,i,s,this._defaultValue);return so(t,r,a,s)}if(s!==void 0&&tn(s)){const[r,a]=eo(this._automationEvents,n,i,s,this._defaultValue);return no(t,r,a,s)}return this._defaultValue}}const ac=o=>({cancelTime:o,type:"cancelAndHold"}),cc=o=>({cancelTime:o,type:"cancelScheduledValues"}),lc=(o,t)=>({endTime:t,type:"exponentialRampToValue",value:o}),hc=(o,t)=>({endTime:t,type:"linearRampToValue",value:o}),uc=(o,t,e)=>({startTime:t,target:o,timeConstant:e,type:"setTarget"}),dc=()=>new DOMException("","AbortError"),pc=o=>(t,e,[s,n,i],r)=>{o(t[n],[e,s,i],a=>a[0]===e&&a[1]===s,r)},fc=o=>(t,e,s)=>{const n=[];for(let i=0;i<s.numberOfInputs;i+=1)n.push(new Set);o.set(t,{activeInputs:n,outputs:new Set,passiveInputs:new WeakMap,renderer:e})},mc=o=>(t,e)=>{o.set(t,{activeInputs:new Set,passiveInputs:new WeakMap,renderer:e})},os=new WeakSet,qo=new WeakMap,ii=new WeakMap,zo=new WeakMap,oi=new WeakMap,yn=new WeakMap,Uo=new WeakMap,Zn=new WeakMap,Kn=new WeakMap,Jn=new WeakMap,Wo={construct(){return Wo}},gc=o=>{try{const t=new Proxy(o,Wo);new t}catch{return!1}return!0},io=/^import(?:(?:[\s]+[\w]+|(?:[\s]+[\w]+[\s]*,)?[\s]*\{[\s]*[\w]+(?:[\s]+as[\s]+[\w]+)?(?:[\s]*,[\s]*[\w]+(?:[\s]+as[\s]+[\w]+)?)*[\s]*}|(?:[\s]+[\w]+[\s]*,)?[\s]*\*[\s]+as[\s]+[\w]+)[\s]+from)?(?:[\s]*)("([^"\\]|\\.)+"|'([^'\\]|\\.)+')(?:[\s]*);?/,oo=(o,t)=>{const e=[];let s=o.replace(/^[\s]+/,""),n=s.match(io);for(;n!==null;){const i=n[1].slice(1,-1),r=n[0].replace(/([\s]+)?;?$/,"").replace(i,new URL(i,t).toString());e.push(r),s=s.slice(n[0].length).replace(/^[\s]+/,""),n=s.match(io)}return[e.join(";"),s]},ro=o=>{if(o!==void 0&&!Array.isArray(o))throw new TypeError("The parameterDescriptors property of given value for processorCtor is not an array.")},ao=o=>{if(!gc(o))throw new TypeError("The given value for processorCtor should be a constructor.");if(o.prototype===null||typeof o.prototype!="object")throw new TypeError("The given value for processorCtor should have a prototype.")},yc=(o,t,e,s,n,i,r,a,c,l,h,u,d)=>{let p=0;return(f,g,m={credentials:"omit"})=>{const _=h.get(f);if(_!==void 0&&_.has(g))return Promise.resolve();const C=l.get(f);if(C!==void 0){const b=C.get(g);if(b!==void 0)return b}const S=i(f),k=S.audioWorklet===void 0?n(g).then(([b,x])=>{const[T,v]=oo(b,x),M=`${T};((a,b)=>{(a[b]=a[b]||[]).push((AudioWorkletProcessor,global,registerProcessor,sampleRate,self,window)=>{${v}
})})(window,'_AWGS')`;return e(M)}).then(()=>{const b=d._AWGS.pop();if(b===void 0)throw new SyntaxError;s(S.currentTime,S.sampleRate,()=>b(class{},void 0,(x,T)=>{if(x.trim()==="")throw t();const v=Kn.get(S);if(v!==void 0){if(v.has(x))throw t();ao(T),ro(T.parameterDescriptors),v.set(x,T)}else ao(T),ro(T.parameterDescriptors),Kn.set(S,new Map([[x,T]]))},S.sampleRate,void 0,void 0))}):Promise.all([n(g),Promise.resolve(o(u,u))]).then(([[b,x],T])=>{const v=p+1;p=v;const[M,A]=oo(b,x),P=`${M};((AudioWorkletProcessor,registerProcessor)=>{${A}
})(${T?"AudioWorkletProcessor":"class extends AudioWorkletProcessor {__b=new WeakSet();constructor(){super();(p=>p.postMessage=(q=>(m,t)=>q.call(p,m,t?t.filter(u=>!this.__b.has(u)):t))(p.postMessage))(this.port)}}"},(n,p)=>registerProcessor(n,class extends p{${T?"":"__c = (a) => a.forEach(e=>this.__b.add(e.buffer));"}process(i,o,p){${T?"":"i.forEach(this.__c);o.forEach(this.__c);this.__c(Object.values(p));"}return super.process(i.map(j=>j.some(k=>k.length===0)?[]:j),o,p)}}));registerProcessor('__sac${v}',class extends AudioWorkletProcessor{process(){return !1}})`,V=new Blob([P],{type:"application/javascript; charset=utf-8"}),N=URL.createObjectURL(V);return S.audioWorklet.addModule(N,m).then(()=>{if(a(S))return S;const w=r(S);return w.audioWorklet.addModule(N,m).then(()=>w)}).then(w=>{if(c===null)throw new SyntaxError;try{new c(w,`__sac${v}`)}catch{throw new SyntaxError}}).finally(()=>URL.revokeObjectURL(N))});return C===void 0?l.set(f,new Map([[g,k]])):C.set(g,k),k.then(()=>{const b=h.get(f);b===void 0?h.set(f,new Set([g])):b.add(g)}).finally(()=>{const b=l.get(f);b!==void 0&&b.delete(g)}),k}},ne=(o,t)=>{const e=o.get(t);if(e===void 0)throw new Error("A value with the given key could not be found.");return e},_n=(o,t)=>{const e=Array.from(o).filter(t);if(e.length>1)throw Error("More than one element was found.");if(e.length===0)throw Error("No element was found.");const[s]=e;return o.delete(s),s},jo=(o,t,e,s)=>{const n=ne(o,t),i=_n(n,r=>r[0]===e&&r[1]===s);return n.size===0&&o.delete(t),i},As=o=>ne(Uo,o),rs=o=>{if(os.has(o))throw new Error("The AudioNode is already stored.");os.add(o),As(o).forEach(t=>t(!0))},$o=o=>"port"in o,Ms=o=>{if(!os.has(o))throw new Error("The AudioNode is not stored.");os.delete(o),As(o).forEach(t=>t(!1))},ti=(o,t)=>{!$o(o)&&t.every(e=>e.size===0)&&Ms(o)},_c=(o,t,e,s,n,i,r,a,c,l,h,u,d)=>{const p=new WeakMap;return(f,g,m,_,C)=>{const{activeInputs:S,passiveInputs:k}=i(g),{outputs:b}=i(f),x=a(f),T=v=>{const M=c(g),A=c(f);if(v){const I=jo(k,f,m,_);o(S,f,I,!1),!C&&!u(f)&&e(A,M,m,_),d(g)&&rs(g)}else{const I=s(S,f,m,_);t(k,_,I,!1),!C&&!u(f)&&n(A,M,m,_);const E=r(g);if(E===0)h(g)&&ti(g,S);else{const F=p.get(g);F!==void 0&&clearTimeout(F),p.set(g,setTimeout(()=>{h(g)&&ti(g,S)},E*1e3))}}};return l(b,[g,m,_],v=>v[0]===g&&v[1]===m&&v[2]===_,!0)?(x.add(T),h(f)?o(S,f,[m,_,T],!0):t(k,_,[f,m,T],!0),!0):!1}},vc=o=>(t,e,[s,n,i],r)=>{const a=t.get(s);a===void 0?t.set(s,new Set([[n,e,i]])):o(a,[n,e,i],c=>c[0]===n&&c[1]===e,r)},bc=o=>(t,e)=>{const s=o(t,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});e.connect(s).connect(t.destination);const n=()=>{e.removeEventListener("ended",n),e.disconnect(s),s.disconnect()};e.addEventListener("ended",n)},xc=o=>(t,e)=>{o(t).add(e)},wc={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",fftSize:2048,maxDecibels:-30,minDecibels:-100,smoothingTimeConstant:.8},Tc=(o,t,e,s,n,i)=>class extends o{constructor(a,c){const l=n(a),h={...wc,...c},u=s(l,h),d=i(l)?t():null;super(a,!1,u,d),this._nativeAnalyserNode=u}get fftSize(){return this._nativeAnalyserNode.fftSize}set fftSize(a){this._nativeAnalyserNode.fftSize=a}get frequencyBinCount(){return this._nativeAnalyserNode.frequencyBinCount}get maxDecibels(){return this._nativeAnalyserNode.maxDecibels}set maxDecibels(a){const c=this._nativeAnalyserNode.maxDecibels;if(this._nativeAnalyserNode.maxDecibels=a,!(a>this._nativeAnalyserNode.minDecibels))throw this._nativeAnalyserNode.maxDecibels=c,e()}get minDecibels(){return this._nativeAnalyserNode.minDecibels}set minDecibels(a){const c=this._nativeAnalyserNode.minDecibels;if(this._nativeAnalyserNode.minDecibels=a,!(this._nativeAnalyserNode.maxDecibels>a))throw this._nativeAnalyserNode.minDecibels=c,e()}get smoothingTimeConstant(){return this._nativeAnalyserNode.smoothingTimeConstant}set smoothingTimeConstant(a){this._nativeAnalyserNode.smoothingTimeConstant=a}getByteFrequencyData(a){this._nativeAnalyserNode.getByteFrequencyData(a)}getByteTimeDomainData(a){this._nativeAnalyserNode.getByteTimeDomainData(a)}getFloatFrequencyData(a){this._nativeAnalyserNode.getFloatFrequencyData(a)}getFloatTimeDomainData(a){this._nativeAnalyserNode.getFloatTimeDomainData(a)}},Nt=(o,t)=>o.context===t,Cc=(o,t,e)=>()=>{const s=new WeakMap,n=async(i,r)=>{let a=t(i);if(!Nt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,fftSize:a.fftSize,maxDecibels:a.maxDecibels,minDecibels:a.minDecibels,smoothingTimeConstant:a.smoothingTimeConstant};a=o(r,l)}return s.set(r,a),await e(i,r,a),a};return{render(i,r){const a=s.get(r);return a!==void 0?Promise.resolve(a):n(i,r)}}},sn=o=>{try{o.copyToChannel(new Float32Array(1),0,-1)}catch{return!1}return!0},fe=()=>new DOMException("","IndexSizeError"),ri=o=>{o.getChannelData=(t=>e=>{try{return t.call(o,e)}catch(s){throw s.code===12?fe():s}})(o.getChannelData)},kc={numberOfChannels:1},Ec=(o,t,e,s,n,i,r,a)=>{let c=null;return class Go{constructor(h){if(n===null)throw new Error("Missing the native OfflineAudioContext constructor.");const{length:u,numberOfChannels:d,sampleRate:p}={...kc,...h};c===null&&(c=new n(1,1,44100));const f=s!==null&&t(i,i)?new s({length:u,numberOfChannels:d,sampleRate:p}):c.createBuffer(d,u,p);if(f.numberOfChannels===0)throw e();return typeof f.copyFromChannel!="function"?(r(f),ri(f)):t(sn,()=>sn(f))||a(f),o.add(f),f}static[Symbol.hasInstance](h){return h!==null&&typeof h=="object"&&Object.getPrototypeOf(h)===Go.prototype||o.has(h)}}},Lt=-34028234663852886e22,Ft=-Lt,ve=o=>os.has(o),Sc={buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1},Ac=(o,t,e,s,n,i,r,a)=>class extends o{constructor(l,h){const u=i(l),d={...Sc,...h},p=n(u,d),f=r(u),g=f?t():null;super(l,!1,p,g),this._audioBufferSourceNodeRenderer=g,this._isBufferNullified=!1,this._isBufferSet=d.buffer!==null,this._nativeAudioBufferSourceNode=p,this._onended=null,this._playbackRate=e(this,f,p.playbackRate,Ft,Lt)}get buffer(){return this._isBufferNullified?null:this._nativeAudioBufferSourceNode.buffer}set buffer(l){if(this._nativeAudioBufferSourceNode.buffer=l,l!==null){if(this._isBufferSet)throw s();this._isBufferSet=!0}}get loop(){return this._nativeAudioBufferSourceNode.loop}set loop(l){this._nativeAudioBufferSourceNode.loop=l}get loopEnd(){return this._nativeAudioBufferSourceNode.loopEnd}set loopEnd(l){this._nativeAudioBufferSourceNode.loopEnd=l}get loopStart(){return this._nativeAudioBufferSourceNode.loopStart}set loopStart(l){this._nativeAudioBufferSourceNode.loopStart=l}get onended(){return this._onended}set onended(l){const h=typeof l=="function"?a(this,l):null;this._nativeAudioBufferSourceNode.onended=h;const u=this._nativeAudioBufferSourceNode.onended;this._onended=u!==null&&u===h?l:u}get playbackRate(){return this._playbackRate}start(l=0,h=0,u){if(this._nativeAudioBufferSourceNode.start(l,h,u),this._audioBufferSourceNodeRenderer!==null&&(this._audioBufferSourceNodeRenderer.start=u===void 0?[l,h]:[l,h,u]),this.context.state!=="closed"){rs(this);const d=()=>{this._nativeAudioBufferSourceNode.removeEventListener("ended",d),ve(this)&&Ms(this)};this._nativeAudioBufferSourceNode.addEventListener("ended",d)}}stop(l=0){this._nativeAudioBufferSourceNode.stop(l),this._audioBufferSourceNodeRenderer!==null&&(this._audioBufferSourceNodeRenderer.stop=l)}},Mc=(o,t,e,s,n)=>()=>{const i=new WeakMap;let r=null,a=null;const c=async(l,h)=>{let u=e(l);const d=Nt(u,h);if(!d){const p={buffer:u.buffer,channelCount:u.channelCount,channelCountMode:u.channelCountMode,channelInterpretation:u.channelInterpretation,loop:u.loop,loopEnd:u.loopEnd,loopStart:u.loopStart,playbackRate:u.playbackRate.value};u=t(h,p),r!==null&&u.start(...r),a!==null&&u.stop(a)}return i.set(h,u),d?await o(h,l.playbackRate,u.playbackRate):await s(h,l.playbackRate,u.playbackRate),await n(l,h,u),u};return{set start(l){r=l},set stop(l){a=l},render(l,h){const u=i.get(h);return u!==void 0?Promise.resolve(u):c(l,h)}}},Ic=o=>"playbackRate"in o,Rc=o=>"frequency"in o&&"gain"in o,Nc=o=>"offset"in o,Pc=o=>!("frequency"in o)&&"gain"in o,Dc=o=>"detune"in o&&"frequency"in o&&!("gain"in o),Fc=o=>"pan"in o,Bt=o=>ne(qo,o),Is=o=>ne(zo,o),ei=(o,t)=>{const{activeInputs:e}=Bt(o);e.forEach(n=>n.forEach(([i])=>{t.includes(o)||ei(i,[...t,o])}));const s=Ic(o)?[o.playbackRate]:$o(o)?Array.from(o.parameters.values()):Rc(o)?[o.Q,o.detune,o.frequency,o.gain]:Nc(o)?[o.offset]:Pc(o)?[o.gain]:Dc(o)?[o.detune,o.frequency]:Fc(o)?[o.pan]:[];for(const n of s){const i=Is(n);i!==void 0&&i.activeInputs.forEach(([r])=>ei(r,t))}ve(o)&&Ms(o)},Xo=o=>{ei(o.destination,[])},Bc=o=>o===void 0||typeof o=="number"||typeof o=="string"&&(o==="balanced"||o==="interactive"||o==="playback"),Oc=(o,t,e,s,n,i,r,a,c)=>class extends o{constructor(h={}){if(c===null)throw new Error("Missing the native AudioContext constructor.");let u;try{u=new c(h)}catch(f){throw f.code===12&&f.message==="sampleRate is not in range"?e():f}if(u===null)throw s();if(!Bc(h.latencyHint))throw new TypeError(`The provided value '${h.latencyHint}' is not a valid enum value of type AudioContextLatencyCategory.`);if(h.sampleRate!==void 0&&u.sampleRate!==h.sampleRate)throw e();super(u,2);const{latencyHint:d}=h,{sampleRate:p}=u;if(this._baseLatency=typeof u.baseLatency=="number"?u.baseLatency:d==="balanced"?512/p:d==="interactive"||d===void 0?256/p:d==="playback"?1024/p:Math.max(2,Math.min(128,Math.round(d*p/128)))*128/p,this._nativeAudioContext=u,c.name==="webkitAudioContext"?(this._nativeGainNode=u.createGain(),this._nativeOscillatorNode=u.createOscillator(),this._nativeGainNode.gain.value=1e-37,this._nativeOscillatorNode.connect(this._nativeGainNode).connect(u.destination),this._nativeOscillatorNode.start()):(this._nativeGainNode=null,this._nativeOscillatorNode=null),this._state=null,u.state==="running"){this._state="suspended";const f=()=>{this._state==="suspended"&&(this._state=null),u.removeEventListener("statechange",f)};u.addEventListener("statechange",f)}}get baseLatency(){return this._baseLatency}get state(){return this._state!==null?this._state:this._nativeAudioContext.state}close(){return this.state==="closed"?this._nativeAudioContext.close().then(()=>{throw t()}):(this._state==="suspended"&&(this._state=null),this._nativeAudioContext.close().then(()=>{this._nativeGainNode!==null&&this._nativeOscillatorNode!==null&&(this._nativeOscillatorNode.stop(),this._nativeGainNode.disconnect(),this._nativeOscillatorNode.disconnect()),Xo(this)}))}createMediaElementSource(h){return new n(this,{mediaElement:h})}createMediaStreamDestination(){return new i(this)}createMediaStreamSource(h){return new r(this,{mediaStream:h})}createMediaStreamTrackSource(h){return new a(this,{mediaStreamTrack:h})}resume(){return this._state==="suspended"?new Promise((h,u)=>{const d=()=>{this._nativeAudioContext.removeEventListener("statechange",d),this._nativeAudioContext.state==="running"?h():this.resume().then(h,u)};this._nativeAudioContext.addEventListener("statechange",d)}):this._nativeAudioContext.resume().catch(h=>{throw h===void 0||h.code===15?t():h})}suspend(){return this._nativeAudioContext.suspend().catch(h=>{throw h===void 0?t():h})}},Lc=(o,t,e,s,n,i,r,a)=>class extends o{constructor(l,h){const u=i(l),d=r(u),p=n(u,h,d),f=d?t(a):null;super(l,!1,p,f),this._isNodeOfNativeOfflineAudioContext=d,this._nativeAudioDestinationNode=p}get channelCount(){return this._nativeAudioDestinationNode.channelCount}set channelCount(l){if(this._isNodeOfNativeOfflineAudioContext)throw s();if(l>this._nativeAudioDestinationNode.maxChannelCount)throw e();this._nativeAudioDestinationNode.channelCount=l}get channelCountMode(){return this._nativeAudioDestinationNode.channelCountMode}set channelCountMode(l){if(this._isNodeOfNativeOfflineAudioContext)throw s();this._nativeAudioDestinationNode.channelCountMode=l}get maxChannelCount(){return this._nativeAudioDestinationNode.maxChannelCount}},Vc=o=>{const t=new WeakMap,e=async(s,n)=>{const i=n.destination;return t.set(n,i),await o(s,n,i),i};return{render(s,n){const i=t.get(n);return i!==void 0?Promise.resolve(i):e(s,n)}}},qc=(o,t,e,s,n,i,r,a)=>(c,l)=>{const h=l.listener,u=()=>{const b=new Float32Array(1),x=t(l,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:9}),T=r(l);let v=!1,M=[0,0,-1,0,1,0],A=[0,0,0];const I=()=>{if(v)return;v=!0;const V=s(l,256,9,0);V.onaudioprocess=({inputBuffer:N})=>{const w=[i(N,b,0),i(N,b,1),i(N,b,2),i(N,b,3),i(N,b,4),i(N,b,5)];w.some((O,z)=>O!==M[z])&&(h.setOrientation(...w),M=w);const q=[i(N,b,6),i(N,b,7),i(N,b,8)];q.some((O,z)=>O!==A[z])&&(h.setPosition(...q),A=q)},x.connect(V)},E=V=>N=>{N!==M[V]&&(M[V]=N,h.setOrientation(...M))},F=V=>N=>{N!==A[V]&&(A[V]=N,h.setPosition(...A))},P=(V,N,w)=>{const q=e(l,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:N});q.connect(x,0,V),q.start(),Object.defineProperty(q.offset,"defaultValue",{get(){return N}});const O=o({context:c},T,q.offset,Ft,Lt);return a(O,"value",z=>()=>z.call(O),z=>j=>{try{z.call(O,j)}catch(R){if(R.code!==9)throw R}I(),T&&w(j)}),O.cancelAndHoldAtTime=(z=>T?()=>{throw n()}:(...j)=>{const R=z.apply(O,j);return I(),R})(O.cancelAndHoldAtTime),O.cancelScheduledValues=(z=>T?()=>{throw n()}:(...j)=>{const R=z.apply(O,j);return I(),R})(O.cancelScheduledValues),O.exponentialRampToValueAtTime=(z=>T?()=>{throw n()}:(...j)=>{const R=z.apply(O,j);return I(),R})(O.exponentialRampToValueAtTime),O.linearRampToValueAtTime=(z=>T?()=>{throw n()}:(...j)=>{const R=z.apply(O,j);return I(),R})(O.linearRampToValueAtTime),O.setTargetAtTime=(z=>T?()=>{throw n()}:(...j)=>{const R=z.apply(O,j);return I(),R})(O.setTargetAtTime),O.setValueAtTime=(z=>T?()=>{throw n()}:(...j)=>{const R=z.apply(O,j);return I(),R})(O.setValueAtTime),O.setValueCurveAtTime=(z=>T?()=>{throw n()}:(...j)=>{const R=z.apply(O,j);return I(),R})(O.setValueCurveAtTime),O};return{forwardX:P(0,0,E(0)),forwardY:P(1,0,E(1)),forwardZ:P(2,-1,E(2)),positionX:P(6,0,F(0)),positionY:P(7,0,F(1)),positionZ:P(8,0,F(2)),upX:P(3,0,E(3)),upY:P(4,1,E(4)),upZ:P(5,0,E(5))}},{forwardX:d,forwardY:p,forwardZ:f,positionX:g,positionY:m,positionZ:_,upX:C,upY:S,upZ:k}=h.forwardX===void 0?u():h;return{get forwardX(){return d},get forwardY(){return p},get forwardZ(){return f},get positionX(){return g},get positionY(){return m},get positionZ(){return _},get upX(){return C},get upY(){return S},get upZ(){return k}}},nn=o=>"context"in o,Rs=o=>nn(o[0]),Ge=(o,t,e,s)=>{for(const n of o)if(e(n)){if(s)return!1;throw Error("The set contains at least one similar element.")}return o.add(t),!0},co=(o,t,[e,s],n)=>{Ge(o,[t,e,s],i=>i[0]===t&&i[1]===e,n)},lo=(o,[t,e,s],n)=>{const i=o.get(t);i===void 0?o.set(t,new Set([[e,s]])):Ge(i,[e,s],r=>r[0]===e,n)},us=o=>"inputs"in o,on=(o,t,e,s)=>{if(us(t)){const n=t.inputs[s];return o.connect(n,e,0),[n,e,0]}return o.connect(t,e,s),[t,e,s]},Ho=(o,t,e)=>{for(const s of o)if(s[0]===t&&s[1]===e)return o.delete(s),s;return null},zc=(o,t,e)=>_n(o,s=>s[0]===t&&s[1]===e),Yo=(o,t)=>{if(!As(o).delete(t))throw new Error("Missing the expected event listener.")},Qo=(o,t,e)=>{const s=ne(o,t),n=_n(s,i=>i[0]===e);return s.size===0&&o.delete(t),n},rn=(o,t,e,s)=>{us(t)?o.disconnect(t.inputs[s],e,0):o.disconnect(t,e,s)},ct=o=>ne(ii,o),Ts=o=>ne(oi,o),Ue=o=>Zn.has(o),Ks=o=>!os.has(o),ho=(o,t)=>new Promise(e=>{if(t!==null)e(!0);else{const s=o.createScriptProcessor(256,1,1),n=o.createGain(),i=o.createBuffer(1,2,44100),r=i.getChannelData(0);r[0]=1,r[1]=1;const a=o.createBufferSource();a.buffer=i,a.loop=!0,a.connect(s).connect(o.destination),a.connect(n),a.disconnect(n),s.onaudioprocess=c=>{const l=c.inputBuffer.getChannelData(0);Array.prototype.some.call(l,h=>h===1)?e(!0):e(!1),a.stop(),s.onaudioprocess=null,a.disconnect(s),s.disconnect(o.destination)},a.start()}}),qn=(o,t)=>{const e=new Map;for(const s of o)for(const n of s){const i=e.get(n);e.set(n,i===void 0?1:i+1)}e.forEach((s,n)=>t(n,s))},an=o=>"context"in o,Uc=o=>{const t=new Map;o.connect=(e=>(s,n=0,i=0)=>{const r=an(s)?e(s,n,i):e(s,n),a=t.get(s);return a===void 0?t.set(s,[{input:i,output:n}]):a.every(c=>c.input!==i||c.output!==n)&&a.push({input:i,output:n}),r})(o.connect.bind(o)),o.disconnect=(e=>(s,n,i)=>{if(e.apply(o),s===void 0)t.clear();else if(typeof s=="number")for(const[r,a]of t){const c=a.filter(l=>l.output!==s);c.length===0?t.delete(r):t.set(r,c)}else if(t.has(s))if(n===void 0)t.delete(s);else{const r=t.get(s);if(r!==void 0){const a=r.filter(c=>c.output!==n&&(c.input!==i||i===void 0));a.length===0?t.delete(s):t.set(s,a)}}for(const[r,a]of t)a.forEach(c=>{an(r)?o.connect(r,c.output,c.input):o.connect(r,c.output)})})(o.disconnect)},Wc=(o,t,e,s)=>{const{activeInputs:n,passiveInputs:i}=Is(t),{outputs:r}=Bt(o),a=As(o),c=l=>{const h=ct(o),u=Ts(t);if(l){const d=Qo(i,o,e);co(n,o,d,!1),!s&&!Ue(o)&&h.connect(u,e)}else{const d=zc(n,o,e);lo(i,d,!1),!s&&!Ue(o)&&h.disconnect(u,e)}};return Ge(r,[t,e],l=>l[0]===t&&l[1]===e,!0)?(a.add(c),ve(o)?co(n,o,[e,c],!0):lo(i,[o,e,c],!0),!0):!1},jc=(o,t,e,s)=>{const{activeInputs:n,passiveInputs:i}=Bt(t),r=Ho(n[s],o,e);return r===null?[jo(i,o,e,s)[2],!1]:[r[2],!0]},$c=(o,t,e)=>{const{activeInputs:s,passiveInputs:n}=Is(t),i=Ho(s,o,e);return i===null?[Qo(n,o,e)[1],!1]:[i[2],!0]},ai=(o,t,e,s,n)=>{const[i,r]=jc(o,e,s,n);if(i!==null&&(Yo(o,i),r&&!t&&!Ue(o)&&rn(ct(o),ct(e),s,n)),ve(e)){const{activeInputs:a}=Bt(e);ti(e,a)}},ci=(o,t,e,s)=>{const[n,i]=$c(o,e,s);n!==null&&(Yo(o,n),i&&!t&&!Ue(o)&&ct(o).disconnect(Ts(e),s))},Gc=(o,t)=>{const e=Bt(o),s=[];for(const n of e.outputs)Rs(n)?ai(o,t,...n):ci(o,t,...n),s.push(n[0]);return e.outputs.clear(),s},Xc=(o,t,e)=>{const s=Bt(o),n=[];for(const i of s.outputs)i[1]===e&&(Rs(i)?ai(o,t,...i):ci(o,t,...i),n.push(i[0]),s.outputs.delete(i));return n},Hc=(o,t,e,s,n)=>{const i=Bt(o);return Array.from(i.outputs).filter(r=>r[0]===e&&(s===void 0||r[1]===s)&&(n===void 0||r[2]===n)).map(r=>(Rs(r)?ai(o,t,...r):ci(o,t,...r),i.outputs.delete(r),r[0]))},Yc=(o,t,e,s,n,i,r,a,c,l,h,u,d,p,f,g)=>class extends l{constructor(_,C,S,k){super(S),this._context=_,this._nativeAudioNode=S;const b=h(_);u(b)&&e(ho,()=>ho(b,g))!==!0&&Uc(S),ii.set(this,S),Uo.set(this,new Set),_.state!=="closed"&&C&&rs(this),o(this,k,S)}get channelCount(){return this._nativeAudioNode.channelCount}set channelCount(_){this._nativeAudioNode.channelCount=_}get channelCountMode(){return this._nativeAudioNode.channelCountMode}set channelCountMode(_){this._nativeAudioNode.channelCountMode=_}get channelInterpretation(){return this._nativeAudioNode.channelInterpretation}set channelInterpretation(_){this._nativeAudioNode.channelInterpretation=_}get context(){return this._context}get numberOfInputs(){return this._nativeAudioNode.numberOfInputs}get numberOfOutputs(){return this._nativeAudioNode.numberOfOutputs}connect(_,C=0,S=0){if(C<0||C>=this._nativeAudioNode.numberOfOutputs)throw n();const k=h(this._context),b=f(k);if(d(_)||p(_))throw i();if(nn(_)){const v=ct(_);try{const A=on(this._nativeAudioNode,v,C,S),I=Ks(this);(b||I)&&this._nativeAudioNode.disconnect(...A),this.context.state!=="closed"&&!I&&Ks(_)&&rs(_)}catch(A){throw A.code===12?i():A}if(t(this,_,C,S,b)){const A=c([this],_);qn(A,s(b))}return _}const x=Ts(_);if(x.name==="playbackRate"&&x.maxValue===1024)throw r();try{this._nativeAudioNode.connect(x,C),(b||Ks(this))&&this._nativeAudioNode.disconnect(x,C)}catch(v){throw v.code===12?i():v}if(Wc(this,_,C,b)){const v=c([this],_);qn(v,s(b))}}disconnect(_,C,S){let k;const b=h(this._context),x=f(b);if(_===void 0)k=Gc(this,x);else if(typeof _=="number"){if(_<0||_>=this.numberOfOutputs)throw n();k=Xc(this,x,_)}else{if(C!==void 0&&(C<0||C>=this.numberOfOutputs)||nn(_)&&S!==void 0&&(S<0||S>=_.numberOfInputs))throw n();if(k=Hc(this,x,_,C,S),k.length===0)throw i()}for(const T of k){const v=c([this],T);qn(v,a)}}},Qc=(o,t,e,s,n,i,r,a,c,l,h,u,d)=>(p,f,g,m=null,_=null)=>{const C=g.value,S=new rc(C),k=f?s(S):null,b={get defaultValue(){return C},get maxValue(){return m===null?g.maxValue:m},get minValue(){return _===null?g.minValue:_},get value(){return g.value},set value(x){g.value=x,b.setValueAtTime(x,p.context.currentTime)},cancelAndHoldAtTime(x){if(typeof g.cancelAndHoldAtTime=="function")k===null&&S.flush(p.context.currentTime),S.add(n(x)),g.cancelAndHoldAtTime(x);else{const T=Array.from(S).pop();k===null&&S.flush(p.context.currentTime),S.add(n(x));const v=Array.from(S).pop();g.cancelScheduledValues(x),T!==v&&v!==void 0&&(v.type==="exponentialRampToValue"?g.exponentialRampToValueAtTime(v.value,v.endTime):v.type==="linearRampToValue"?g.linearRampToValueAtTime(v.value,v.endTime):v.type==="setValue"?g.setValueAtTime(v.value,v.startTime):v.type==="setValueCurve"&&g.setValueCurveAtTime(v.values,v.startTime,v.duration))}return b},cancelScheduledValues(x){return k===null&&S.flush(p.context.currentTime),S.add(i(x)),g.cancelScheduledValues(x),b},exponentialRampToValueAtTime(x,T){if(x===0)throw new RangeError;if(!Number.isFinite(T)||T<0)throw new RangeError;const v=p.context.currentTime;return k===null&&S.flush(v),Array.from(S).length===0&&(S.add(l(C,v)),g.setValueAtTime(C,v)),S.add(r(x,T)),g.exponentialRampToValueAtTime(x,T),b},linearRampToValueAtTime(x,T){const v=p.context.currentTime;return k===null&&S.flush(v),Array.from(S).length===0&&(S.add(l(C,v)),g.setValueAtTime(C,v)),S.add(a(x,T)),g.linearRampToValueAtTime(x,T),b},setTargetAtTime(x,T,v){return k===null&&S.flush(p.context.currentTime),S.add(c(x,T,v)),g.setTargetAtTime(x,T,v),b},setValueAtTime(x,T){return k===null&&S.flush(p.context.currentTime),S.add(l(x,T)),g.setValueAtTime(x,T),b},setValueCurveAtTime(x,T,v){const M=x instanceof Float32Array?x:new Float32Array(x);if(u!==null&&u.name==="webkitAudioContext"){const A=T+v,I=p.context.sampleRate,E=Math.ceil(T*I),F=Math.floor(A*I),P=F-E,V=new Float32Array(P);for(let w=0;w<P;w+=1){const q=(M.length-1)/v*((E+w)/I-T),O=Math.floor(q),z=Math.ceil(q);V[w]=O===z?M[O]:(1-(q-O))*M[O]+(1-(z-q))*M[z]}k===null&&S.flush(p.context.currentTime),S.add(h(V,T,v)),g.setValueCurveAtTime(V,T,v);const N=F/I;N<A&&d(b,V[V.length-1],N),d(b,M[M.length-1],A)}else k===null&&S.flush(p.context.currentTime),S.add(h(M,T,v)),g.setValueCurveAtTime(M,T,v);return b}};return e.set(b,g),t.set(b,p),o(b,k),b},Zc=o=>({replay(t){for(const e of o)if(e.type==="exponentialRampToValue"){const{endTime:s,value:n}=e;t.exponentialRampToValueAtTime(n,s)}else if(e.type==="linearRampToValue"){const{endTime:s,value:n}=e;t.linearRampToValueAtTime(n,s)}else if(e.type==="setTarget"){const{startTime:s,target:n,timeConstant:i}=e;t.setTargetAtTime(n,s,i)}else if(e.type==="setValue"){const{startTime:s,value:n}=e;t.setValueAtTime(n,s)}else if(e.type==="setValueCurve"){const{duration:s,startTime:n,values:i}=e;t.setValueCurveAtTime(i,n,s)}else throw new Error("Can't apply an unknown automation.")}});class Zo{constructor(t){this._map=new Map(t)}get size(){return this._map.size}entries(){return this._map.entries()}forEach(t,e=null){return this._map.forEach((s,n)=>t.call(e,s,n,this))}get(t){return this._map.get(t)}has(t){return this._map.has(t)}keys(){return this._map.keys()}values(){return this._map.values()}}const Kc={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:1,numberOfOutputs:1,parameterData:{},processorOptions:{}},Jc=(o,t,e,s,n,i,r,a,c,l,h,u,d,p)=>class extends t{constructor(g,m,_){var C;const S=a(g),k=c(S),b=h({...Kc,..._});d(b);const x=Kn.get(S),T=x==null?void 0:x.get(m),v=k||S.state!=="closed"?S:(C=r(S))!==null&&C!==void 0?C:S,M=n(v,k?null:g.baseLatency,l,m,T,b),A=k?s(m,b,T):null;super(g,!0,M,A);const I=[];M.parameters.forEach((F,P)=>{const V=e(this,k,F);I.push([P,V])}),this._nativeAudioWorkletNode=M,this._onprocessorerror=null,this._parameters=new Zo(I),k&&o(S,this);const{activeInputs:E}=i(this);u(M,E)}get onprocessorerror(){return this._onprocessorerror}set onprocessorerror(g){const m=typeof g=="function"?p(this,g):null;this._nativeAudioWorkletNode.onprocessorerror=m;const _=this._nativeAudioWorkletNode.onprocessorerror;this._onprocessorerror=_!==null&&_===m?g:_}get parameters(){return this._parameters===null?this._nativeAudioWorkletNode.parameters:this._parameters}get port(){return this._nativeAudioWorkletNode.port}};function cn(o,t,e,s,n){if(typeof o.copyFromChannel=="function")t[e].byteLength===0&&(t[e]=new Float32Array(128)),o.copyFromChannel(t[e],s,n);else{const i=o.getChannelData(s);if(t[e].byteLength===0)t[e]=i.slice(n,n+128);else{const r=new Float32Array(i.buffer,n*Float32Array.BYTES_PER_ELEMENT,128);t[e].set(r)}}}const Ko=(o,t,e,s,n)=>{typeof o.copyToChannel=="function"?t[e].byteLength!==0&&o.copyToChannel(t[e],s,n):t[e].byteLength!==0&&o.getChannelData(s).set(t[e],n)},ln=(o,t)=>{const e=[];for(let s=0;s<o;s+=1){const n=[],i=typeof t=="number"?t:t[s];for(let r=0;r<i;r+=1)n.push(new Float32Array(128));e.push(n)}return e},tl=(o,t)=>{const e=ne(Jn,o),s=ct(t);return ne(e,s)},el=async(o,t,e,s,n,i,r)=>{const a=t===null?Math.ceil(o.context.length/128)*128:t.length,c=s.channelCount*s.numberOfInputs,l=n.reduce((m,_)=>m+_,0),h=l===0?null:e.createBuffer(l,a,e.sampleRate);if(i===void 0)throw new Error("Missing the processor constructor.");const u=Bt(o),d=await tl(e,o),p=ln(s.numberOfInputs,s.channelCount),f=ln(s.numberOfOutputs,n),g=Array.from(o.parameters.keys()).reduce((m,_)=>({...m,[_]:new Float32Array(128)}),{});for(let m=0;m<a;m+=128){if(s.numberOfInputs>0&&t!==null)for(let _=0;_<s.numberOfInputs;_+=1)for(let C=0;C<s.channelCount;C+=1)cn(t,p[_],C,C,m);i.parameterDescriptors!==void 0&&t!==null&&i.parameterDescriptors.forEach(({name:_},C)=>{cn(t,g,_,c+C,m)});for(let _=0;_<s.numberOfInputs;_+=1)for(let C=0;C<n[_];C+=1)f[_][C].byteLength===0&&(f[_][C]=new Float32Array(128));try{const _=p.map((S,k)=>u.activeInputs[k].size===0?[]:S),C=r(m/e.sampleRate,e.sampleRate,()=>d.process(_,f,g));if(h!==null)for(let S=0,k=0;S<s.numberOfOutputs;S+=1){for(let b=0;b<n[S];b+=1)Ko(h,f[S],b,k+b,m);k+=n[S]}if(!C)break}catch(_){o.dispatchEvent(new ErrorEvent("processorerror",{colno:_.colno,filename:_.filename,lineno:_.lineno,message:_.message}));break}}return h},sl=(o,t,e,s,n,i,r,a,c,l,h,u,d,p,f,g)=>(m,_,C)=>{const S=new WeakMap;let k=null;const b=async(x,T)=>{let v=h(x),M=null;const A=Nt(v,T),I=Array.isArray(_.outputChannelCount)?_.outputChannelCount:Array.from(_.outputChannelCount);if(u===null){const E=I.reduce((N,w)=>N+w,0),F=n(T,{channelCount:Math.max(1,E),channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:Math.max(1,E)}),P=[];for(let N=0;N<x.numberOfOutputs;N+=1)P.push(s(T,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:I[N]}));const V=r(T,{channelCount:_.channelCount,channelCountMode:_.channelCountMode,channelInterpretation:_.channelInterpretation,gain:1});V.connect=t.bind(null,P),V.disconnect=c.bind(null,P),M=[F,P,V]}else A||(v=new u(T,m));if(S.set(T,M===null?v:M[2]),M!==null){if(k===null){if(C===void 0)throw new Error("Missing the processor constructor.");if(d===null)throw new Error("Missing the native OfflineAudioContext constructor.");const w=x.channelCount*x.numberOfInputs,q=C.parameterDescriptors===void 0?0:C.parameterDescriptors.length,O=w+q;k=el(x,O===0?null:await(async()=>{const j=new d(O,Math.ceil(x.context.length/128)*128,T.sampleRate),R=[],G=[];for(let et=0;et<_.numberOfInputs;et+=1)R.push(r(j,{channelCount:_.channelCount,channelCountMode:_.channelCountMode,channelInterpretation:_.channelInterpretation,gain:1})),G.push(n(j,{channelCount:_.channelCount,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:_.channelCount}));const ut=await Promise.all(Array.from(x.parameters.values()).map(async et=>{const _t=i(j,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:et.value});return await p(j,et,_t.offset),_t})),Z=s(j,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:Math.max(1,w+q)});for(let et=0;et<_.numberOfInputs;et+=1){R[et].connect(G[et]);for(let _t=0;_t<_.channelCount;_t+=1)G[et].connect(Z,_t,et*_.channelCount+_t)}for(const[et,_t]of ut.entries())_t.connect(Z,0,w+et),_t.start(0);return Z.connect(j.destination),await Promise.all(R.map(et=>f(x,j,et))),g(j)})(),T,_,I,C,l)}const E=await k,F=e(T,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),[P,V,N]=M;E!==null&&(F.buffer=E,F.start(0)),F.connect(P);for(let w=0,q=0;w<x.numberOfOutputs;w+=1){const O=V[w];for(let z=0;z<I[w];z+=1)P.connect(O,q+z,z);q+=I[w]}return N}if(A)for(const[E,F]of x.parameters.entries())await o(T,F,v.parameters.get(E));else for(const[E,F]of x.parameters.entries())await p(T,F,v.parameters.get(E));return await f(x,T,v),v};return{render(x,T){a(T,x);const v=S.get(T);return v!==void 0?Promise.resolve(v):b(x,T)}}},nl=(o,t,e,s,n,i,r,a,c,l,h,u,d,p,f,g,m,_,C,S)=>class extends f{constructor(b,x){super(b,x),this._nativeContext=b,this._audioWorklet=o===void 0?void 0:{addModule:(T,v)=>o(this,T,v)}}get audioWorklet(){return this._audioWorklet}createAnalyser(){return new t(this)}createBiquadFilter(){return new n(this)}createBuffer(b,x,T){return new e({length:x,numberOfChannels:b,sampleRate:T})}createBufferSource(){return new s(this)}createChannelMerger(b=6){return new i(this,{numberOfInputs:b})}createChannelSplitter(b=6){return new r(this,{numberOfOutputs:b})}createConstantSource(){return new a(this)}createConvolver(){return new c(this)}createDelay(b=1){return new h(this,{maxDelayTime:b})}createDynamicsCompressor(){return new u(this)}createGain(){return new d(this)}createIIRFilter(b,x){return new p(this,{feedback:x,feedforward:b})}createOscillator(){return new g(this)}createPanner(){return new m(this)}createPeriodicWave(b,x,T={disableNormalization:!1}){return new _(this,{...T,imag:x,real:b})}createStereoPanner(){return new C(this)}createWaveShaper(){return new S(this)}decodeAudioData(b,x,T){return l(this._nativeContext,b).then(v=>(typeof x=="function"&&x(v),v),v=>{throw typeof T=="function"&&T(v),v})}},il={Q:1,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",detune:0,frequency:350,gain:0,type:"lowpass"},ol=(o,t,e,s,n,i,r,a)=>class extends o{constructor(l,h){const u=i(l),d={...il,...h},p=n(u,d),f=r(u),g=f?e():null;super(l,!1,p,g),this._Q=t(this,f,p.Q,Ft,Lt),this._detune=t(this,f,p.detune,1200*Math.log2(Ft),-1200*Math.log2(Ft)),this._frequency=t(this,f,p.frequency,l.sampleRate/2,0),this._gain=t(this,f,p.gain,40*Math.log10(Ft),Lt),this._nativeBiquadFilterNode=p,a(this,1)}get detune(){return this._detune}get frequency(){return this._frequency}get gain(){return this._gain}get Q(){return this._Q}get type(){return this._nativeBiquadFilterNode.type}set type(l){this._nativeBiquadFilterNode.type=l}getFrequencyResponse(l,h,u){try{this._nativeBiquadFilterNode.getFrequencyResponse(l,h,u)}catch(d){throw d.code===11?s():d}if(l.length!==h.length||h.length!==u.length)throw s()}},rl=(o,t,e,s,n)=>()=>{const i=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Nt(l,c);if(!h){const u={Q:l.Q.value,channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,detune:l.detune.value,frequency:l.frequency.value,gain:l.gain.value,type:l.type};l=t(c,u)}return i.set(c,l),h?(await o(c,a.Q,l.Q),await o(c,a.detune,l.detune),await o(c,a.frequency,l.frequency),await o(c,a.gain,l.gain)):(await s(c,a.Q,l.Q),await s(c,a.detune,l.detune),await s(c,a.frequency,l.frequency),await s(c,a.gain,l.gain)),await n(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},al=(o,t)=>(e,s)=>{const n=t.get(e);if(n!==void 0)return n;const i=o.get(e);if(i!==void 0)return i;try{const r=s();return r instanceof Promise?(o.set(e,r),r.catch(()=>!1).then(a=>(o.delete(e),t.set(e,a),a))):(t.set(e,r),r)}catch{return t.set(e,!1),!1}},cl={channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:6},ll=(o,t,e,s,n)=>class extends o{constructor(r,a){const c=s(r),l={...cl,...a},h=e(c,l),u=n(c)?t():null;super(r,!1,h,u)}},hl=(o,t,e)=>()=>{const s=new WeakMap,n=async(i,r)=>{let a=t(i);if(!Nt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,numberOfInputs:a.numberOfInputs};a=o(r,l)}return s.set(r,a),await e(i,r,a),a};return{render(i,r){const a=s.get(r);return a!==void 0?Promise.resolve(a):n(i,r)}}},ul={channelCount:6,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:6},dl=(o,t,e,s,n,i)=>class extends o{constructor(a,c){const l=s(a),h=i({...ul,...c}),u=e(l,h),d=n(l)?t():null;super(a,!1,u,d)}},pl=(o,t,e)=>()=>{const s=new WeakMap,n=async(i,r)=>{let a=t(i);if(!Nt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,numberOfOutputs:a.numberOfOutputs};a=o(r,l)}return s.set(r,a),await e(i,r,a),a};return{render(i,r){const a=s.get(r);return a!==void 0?Promise.resolve(a):n(i,r)}}},fl=o=>(t,e,s)=>o(e,t,s),ml=o=>(t,e,s=0,n=0)=>{const i=t[s];if(i===void 0)throw o();return an(e)?i.connect(e,0,n):i.connect(e,0)},gl=o=>(t,e)=>{const s=o(t,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),n=t.createBuffer(1,2,44100);return s.buffer=n,s.loop=!0,s.connect(e),s.start(),()=>{s.stop(),s.disconnect(e)}},yl={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",offset:1},_l=(o,t,e,s,n,i,r)=>class extends o{constructor(c,l){const h=n(c),u={...yl,...l},d=s(h,u),p=i(h),f=p?e():null;super(c,!1,d,f),this._constantSourceNodeRenderer=f,this._nativeConstantSourceNode=d,this._offset=t(this,p,d.offset,Ft,Lt),this._onended=null}get offset(){return this._offset}get onended(){return this._onended}set onended(c){const l=typeof c=="function"?r(this,c):null;this._nativeConstantSourceNode.onended=l;const h=this._nativeConstantSourceNode.onended;this._onended=h!==null&&h===l?c:h}start(c=0){if(this._nativeConstantSourceNode.start(c),this._constantSourceNodeRenderer!==null&&(this._constantSourceNodeRenderer.start=c),this.context.state!=="closed"){rs(this);const l=()=>{this._nativeConstantSourceNode.removeEventListener("ended",l),ve(this)&&Ms(this)};this._nativeConstantSourceNode.addEventListener("ended",l)}}stop(c=0){this._nativeConstantSourceNode.stop(c),this._constantSourceNodeRenderer!==null&&(this._constantSourceNodeRenderer.stop=c)}},vl=(o,t,e,s,n)=>()=>{const i=new WeakMap;let r=null,a=null;const c=async(l,h)=>{let u=e(l);const d=Nt(u,h);if(!d){const p={channelCount:u.channelCount,channelCountMode:u.channelCountMode,channelInterpretation:u.channelInterpretation,offset:u.offset.value};u=t(h,p),r!==null&&u.start(r),a!==null&&u.stop(a)}return i.set(h,u),d?await o(h,l.offset,u.offset):await s(h,l.offset,u.offset),await n(l,h,u),u};return{set start(l){r=l},set stop(l){a=l},render(l,h){const u=i.get(h);return u!==void 0?Promise.resolve(u):c(l,h)}}},bl=o=>t=>(o[0]=t,o[0]),xl={buffer:null,channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",disableNormalization:!1},wl=(o,t,e,s,n,i)=>class extends o{constructor(a,c){const l=s(a),h={...xl,...c},u=e(l,h),p=n(l)?t():null;super(a,!1,u,p),this._isBufferNullified=!1,this._nativeConvolverNode=u,h.buffer!==null&&i(this,h.buffer.duration)}get buffer(){return this._isBufferNullified?null:this._nativeConvolverNode.buffer}set buffer(a){if(this._nativeConvolverNode.buffer=a,a===null&&this._nativeConvolverNode.buffer!==null){const c=this._nativeConvolverNode.context;this._nativeConvolverNode.buffer=c.createBuffer(1,1,c.sampleRate),this._isBufferNullified=!0,i(this,0)}else this._isBufferNullified=!1,i(this,this._nativeConvolverNode.buffer===null?0:this._nativeConvolverNode.buffer.duration)}get normalize(){return this._nativeConvolverNode.normalize}set normalize(a){this._nativeConvolverNode.normalize=a}},Tl=(o,t,e)=>()=>{const s=new WeakMap,n=async(i,r)=>{let a=t(i);if(!Nt(a,r)){const l={buffer:a.buffer,channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,disableNormalization:!a.normalize};a=o(r,l)}return s.set(r,a),us(a)?await e(i,r,a.inputs[0]):await e(i,r,a),a};return{render(i,r){const a=s.get(r);return a!==void 0?Promise.resolve(a):n(i,r)}}},Cl=(o,t)=>(e,s,n)=>{if(t===null)throw new Error("Missing the native OfflineAudioContext constructor.");try{return new t(e,s,n)}catch(i){throw i.name==="SyntaxError"?o():i}},kl=()=>new DOMException("","DataCloneError"),uo=o=>{const{port1:t,port2:e}=new MessageChannel;return new Promise(s=>{const n=()=>{e.onmessage=null,t.close(),e.close(),s()};e.onmessage=()=>n();try{t.postMessage(o,[o])}catch{}finally{n()}})},El=(o,t,e,s,n,i,r,a,c,l,h)=>(u,d)=>{const p=r(u)?u:i(u);if(n.has(d)){const f=e();return Promise.reject(f)}try{n.add(d)}catch{}return t(c,()=>c(p))?p.decodeAudioData(d).then(f=>(uo(d).catch(()=>{}),t(a,()=>a(f))||h(f),o.add(f),f)):new Promise((f,g)=>{const m=async()=>{try{await uo(d)}catch{}},_=C=>{g(C),m()};try{p.decodeAudioData(d,C=>{typeof C.copyFromChannel!="function"&&(l(C),ri(C)),o.add(C),m().then(()=>f(C))},C=>{_(C===null?s():C)})}catch(C){_(C)}})},Sl=(o,t,e,s,n,i,r,a)=>(c,l)=>{const h=t.get(c);if(h===void 0)throw new Error("Missing the expected cycle count.");const u=i(c.context),d=a(u);if(h===l){if(t.delete(c),!d&&r(c)){const p=s(c),{outputs:f}=e(c);for(const g of f)if(Rs(g)){const m=s(g[0]);o(p,m,g[1],g[2])}else{const m=n(g[0]);p.connect(m,g[1])}}}else t.set(c,h-l)},Al={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",delayTime:0,maxDelayTime:1},Ml=(o,t,e,s,n,i,r)=>class extends o{constructor(c,l){const h=n(c),u={...Al,...l},d=s(h,u),p=i(h),f=p?e(u.maxDelayTime):null;super(c,!1,d,f),this._delayTime=t(this,p,d.delayTime),r(this,u.maxDelayTime)}get delayTime(){return this._delayTime}},Il=(o,t,e,s,n)=>i=>{const r=new WeakMap,a=async(c,l)=>{let h=e(c);const u=Nt(h,l);if(!u){const d={channelCount:h.channelCount,channelCountMode:h.channelCountMode,channelInterpretation:h.channelInterpretation,delayTime:h.delayTime.value,maxDelayTime:i};h=t(l,d)}return r.set(l,h),u?await o(l,c.delayTime,h.delayTime):await s(l,c.delayTime,h.delayTime),await n(c,l,h),h};return{render(c,l){const h=r.get(l);return h!==void 0?Promise.resolve(h):a(c,l)}}},Rl=o=>(t,e,s,n)=>o(t[n],i=>i[0]===e&&i[1]===s),Nl=o=>(t,e)=>{o(t).delete(e)},Pl=o=>"delayTime"in o,Dl=(o,t,e)=>function s(n,i){const r=nn(i)?i:e(o,i);if(Pl(r))return[];if(n[0]===r)return[n];if(n.includes(r))return[];const{outputs:a}=t(r);return Array.from(a).map(c=>s([...n,r],c[0])).reduce((c,l)=>c.concat(l),[])},Xs=(o,t,e)=>{const s=t[e];if(s===void 0)throw o();return s},Fl=o=>(t,e=void 0,s=void 0,n=0)=>e===void 0?t.forEach(i=>i.disconnect()):typeof e=="number"?Xs(o,t,e).disconnect():an(e)?s===void 0?t.forEach(i=>i.disconnect(e)):n===void 0?Xs(o,t,s).disconnect(e,0):Xs(o,t,s).disconnect(e,0,n):s===void 0?t.forEach(i=>i.disconnect(e)):Xs(o,t,s).disconnect(e,0),Bl={attack:.003,channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",knee:30,ratio:12,release:.25,threshold:-24},Ol=(o,t,e,s,n,i,r,a)=>class extends o{constructor(l,h){const u=i(l),d={...Bl,...h},p=s(u,d),f=r(u),g=f?e():null;super(l,!1,p,g),this._attack=t(this,f,p.attack),this._knee=t(this,f,p.knee),this._nativeDynamicsCompressorNode=p,this._ratio=t(this,f,p.ratio),this._release=t(this,f,p.release),this._threshold=t(this,f,p.threshold),a(this,.006)}get attack(){return this._attack}get channelCount(){return this._nativeDynamicsCompressorNode.channelCount}set channelCount(l){const h=this._nativeDynamicsCompressorNode.channelCount;if(this._nativeDynamicsCompressorNode.channelCount=l,l>2)throw this._nativeDynamicsCompressorNode.channelCount=h,n()}get channelCountMode(){return this._nativeDynamicsCompressorNode.channelCountMode}set channelCountMode(l){const h=this._nativeDynamicsCompressorNode.channelCountMode;if(this._nativeDynamicsCompressorNode.channelCountMode=l,l==="max")throw this._nativeDynamicsCompressorNode.channelCountMode=h,n()}get knee(){return this._knee}get ratio(){return this._ratio}get reduction(){return typeof this._nativeDynamicsCompressorNode.reduction.value=="number"?this._nativeDynamicsCompressorNode.reduction.value:this._nativeDynamicsCompressorNode.reduction}get release(){return this._release}get threshold(){return this._threshold}},Ll=(o,t,e,s,n)=>()=>{const i=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Nt(l,c);if(!h){const u={attack:l.attack.value,channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,knee:l.knee.value,ratio:l.ratio.value,release:l.release.value,threshold:l.threshold.value};l=t(c,u)}return i.set(c,l),h?(await o(c,a.attack,l.attack),await o(c,a.knee,l.knee),await o(c,a.ratio,l.ratio),await o(c,a.release,l.release),await o(c,a.threshold,l.threshold)):(await s(c,a.attack,l.attack),await s(c,a.knee,l.knee),await s(c,a.ratio,l.ratio),await s(c,a.release,l.release),await s(c,a.threshold,l.threshold)),await n(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},Vl=()=>new DOMException("","EncodingError"),ql=o=>t=>new Promise((e,s)=>{if(o===null){s(new SyntaxError);return}const n=o.document.head;if(n===null)s(new SyntaxError);else{const i=o.document.createElement("script"),r=new Blob([t],{type:"application/javascript"}),a=URL.createObjectURL(r),c=o.onerror,l=()=>{o.onerror=c,URL.revokeObjectURL(a)};o.onerror=(h,u,d,p,f)=>{if(u===a||u===o.location.href&&d===1&&p===1)return l(),s(f),!1;if(c!==null)return c(h,u,d,p,f)},i.onerror=()=>{l(),s(new SyntaxError)},i.onload=()=>{l(),e()},i.src=a,i.type="module",n.appendChild(i)}}),zl=o=>class{constructor(e){this._nativeEventTarget=e,this._listeners=new WeakMap}addEventListener(e,s,n){if(s!==null){let i=this._listeners.get(s);i===void 0&&(i=o(this,s),typeof s=="function"&&this._listeners.set(s,i)),this._nativeEventTarget.addEventListener(e,i,n)}}dispatchEvent(e){return this._nativeEventTarget.dispatchEvent(e)}removeEventListener(e,s,n){const i=s===null?void 0:this._listeners.get(s);this._nativeEventTarget.removeEventListener(e,i===void 0?null:i,n)}},Ul=o=>(t,e,s)=>{Object.defineProperties(o,{currentFrame:{configurable:!0,get(){return Math.round(t*e)}},currentTime:{configurable:!0,get(){return t}}});try{return s()}finally{o!==null&&(delete o.currentFrame,delete o.currentTime)}},Wl=o=>async t=>{try{const e=await fetch(t);if(e.ok)return[await e.text(),e.url]}catch{}throw o()},jl={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",gain:1},$l=(o,t,e,s,n,i)=>class extends o{constructor(a,c){const l=n(a),h={...jl,...c},u=s(l,h),d=i(l),p=d?e():null;super(a,!1,u,p),this._gain=t(this,d,u.gain,Ft,Lt)}get gain(){return this._gain}},Gl=(o,t,e,s,n)=>()=>{const i=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Nt(l,c);if(!h){const u={channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,gain:l.gain.value};l=t(c,u)}return i.set(c,l),h?await o(c,a.gain,l.gain):await s(c,a.gain,l.gain),await n(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},Xl=(o,t)=>e=>t(o,e),Hl=o=>t=>{const e=o(t);if(e.renderer===null)throw new Error("Missing the renderer of the given AudioNode in the audio graph.");return e.renderer},Yl=o=>t=>{var e;return(e=o.get(t))!==null&&e!==void 0?e:0},Ql=o=>t=>{const e=o(t);if(e.renderer===null)throw new Error("Missing the renderer of the given AudioParam in the audio graph.");return e.renderer},Zl=o=>t=>o.get(t),Tt=()=>new DOMException("","InvalidStateError"),Kl=o=>t=>{const e=o.get(t);if(e===void 0)throw Tt();return e},Jl=(o,t)=>e=>{let s=o.get(e);if(s!==void 0)return s;if(t===null)throw new Error("Missing the native OfflineAudioContext constructor.");return s=new t(1,1,44100),o.set(e,s),s},th=o=>t=>{const e=o.get(t);if(e===void 0)throw new Error("The context has no set of AudioWorkletNodes.");return e},vn=()=>new DOMException("","InvalidAccessError"),eh=o=>{o.getFrequencyResponse=(t=>(e,s,n)=>{if(e.length!==s.length||s.length!==n.length)throw vn();return t.call(o,e,s,n)})(o.getFrequencyResponse)},sh={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers"},nh=(o,t,e,s,n,i)=>class extends o{constructor(a,c){const l=s(a),h=n(l),u={...sh,...c},d=t(l,h?null:a.baseLatency,u),p=h?e(u.feedback,u.feedforward):null;super(a,!1,d,p),eh(d),this._nativeIIRFilterNode=d,i(this,1)}getFrequencyResponse(a,c,l){return this._nativeIIRFilterNode.getFrequencyResponse(a,c,l)}},Jo=(o,t,e,s,n,i,r,a,c,l,h)=>{const u=l.length;let d=a;for(let p=0;p<u;p+=1){let f=e[0]*l[p];for(let g=1;g<n;g+=1){const m=d-g&c-1;f+=e[g]*i[m],f-=o[g]*r[m]}for(let g=n;g<s;g+=1)f+=e[g]*i[d-g&c-1];for(let g=n;g<t;g+=1)f-=o[g]*r[d-g&c-1];i[d]=l[p],r[d]=f,d=d+1&c-1,h[p]=f}return d},ih=(o,t,e,s)=>{const n=e instanceof Float64Array?e:new Float64Array(e),i=s instanceof Float64Array?s:new Float64Array(s),r=n.length,a=i.length,c=Math.min(r,a);if(n[0]!==1){for(let f=0;f<r;f+=1)i[f]/=n[0];for(let f=1;f<a;f+=1)n[f]/=n[0]}const l=32,h=new Float32Array(l),u=new Float32Array(l),d=t.createBuffer(o.numberOfChannels,o.length,o.sampleRate),p=o.numberOfChannels;for(let f=0;f<p;f+=1){const g=o.getChannelData(f),m=d.getChannelData(f);h.fill(0),u.fill(0),Jo(n,r,i,a,c,h,u,0,l,g,m)}return d},oh=(o,t,e,s,n)=>(i,r)=>{const a=new WeakMap;let c=null;const l=async(h,u)=>{let d=null,p=t(h);const f=Nt(p,u);if(u.createIIRFilter===void 0?d=o(u,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}):f||(p=u.createIIRFilter(r,i)),a.set(u,d===null?p:d),d!==null){if(c===null){if(e===null)throw new Error("Missing the native OfflineAudioContext constructor.");const m=new e(h.context.destination.channelCount,h.context.length,u.sampleRate);c=(async()=>{await s(h,m,m.destination);const _=await n(m);return ih(_,u,i,r)})()}const g=await c;return d.buffer=g,d.start(0),d}return await s(h,u,p),p};return{render(h,u){const d=a.get(u);return d!==void 0?Promise.resolve(d):l(h,u)}}},rh=(o,t,e,s,n,i)=>r=>(a,c)=>{const l=o.get(a);if(l===void 0){if(!r&&i(a)){const h=s(a),{outputs:u}=e(a);for(const d of u)if(Rs(d)){const p=s(d[0]);t(h,p,d[1],d[2])}else{const p=n(d[0]);h.disconnect(p,d[1])}}o.set(a,c)}else o.set(a,l+c)},ah=(o,t)=>e=>{const s=o.get(e);return t(s)||t(e)},ch=(o,t)=>e=>o.has(e)||t(e),lh=(o,t)=>e=>o.has(e)||t(e),hh=(o,t)=>e=>{const s=o.get(e);return t(s)||t(e)},uh=o=>t=>o!==null&&t instanceof o,dh=o=>t=>o!==null&&typeof o.AudioNode=="function"&&t instanceof o.AudioNode,ph=o=>t=>o!==null&&typeof o.AudioParam=="function"&&t instanceof o.AudioParam,fh=(o,t)=>e=>o(e)||t(e),mh=o=>t=>o!==null&&t instanceof o,gh=o=>o!==null&&o.isSecureContext,yh=(o,t,e,s)=>class extends o{constructor(i,r){const a=e(i),c=t(a,r);if(s(a))throw TypeError();super(i,!0,c,null),this._nativeMediaElementAudioSourceNode=c}get mediaElement(){return this._nativeMediaElementAudioSourceNode.mediaElement}},_h={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers"},vh=(o,t,e,s)=>class extends o{constructor(i,r){const a=e(i);if(s(a))throw new TypeError;const c={..._h,...r},l=t(a,c);super(i,!1,l,null),this._nativeMediaStreamAudioDestinationNode=l}get stream(){return this._nativeMediaStreamAudioDestinationNode.stream}},bh=(o,t,e,s)=>class extends o{constructor(i,r){const a=e(i),c=t(a,r);if(s(a))throw new TypeError;super(i,!0,c,null),this._nativeMediaStreamAudioSourceNode=c}get mediaStream(){return this._nativeMediaStreamAudioSourceNode.mediaStream}},xh=(o,t,e)=>class extends o{constructor(n,i){const r=e(n),a=t(r,i);super(n,!0,a,null)}},wh=(o,t,e,s,n,i)=>class extends e{constructor(a,c){super(a),this._nativeContext=a,yn.set(this,a),s(a)&&n.set(a,new Set),this._destination=new o(this,c),this._listener=t(this,a),this._onstatechange=null}get currentTime(){return this._nativeContext.currentTime}get destination(){return this._destination}get listener(){return this._listener}get onstatechange(){return this._onstatechange}set onstatechange(a){const c=typeof a=="function"?i(this,a):null;this._nativeContext.onstatechange=c;const l=this._nativeContext.onstatechange;this._onstatechange=l!==null&&l===c?a:l}get sampleRate(){return this._nativeContext.sampleRate}get state(){return this._nativeContext.state}},Cs=o=>{const t=new Uint32Array([1179011410,40,1163280727,544501094,16,131073,44100,176400,1048580,1635017060,4,0]);try{const e=o.decodeAudioData(t.buffer,()=>{});return e===void 0?!1:(e.catch(()=>{}),!0)}catch{}return!1},Th=(o,t)=>(e,s,n)=>{const i=new Set;return e.connect=(r=>(a,c=0,l=0)=>{const h=i.size===0;if(t(a))return r.call(e,a,c,l),o(i,[a,c,l],u=>u[0]===a&&u[1]===c&&u[2]===l,!0),h&&s(),a;r.call(e,a,c),o(i,[a,c],u=>u[0]===a&&u[1]===c,!0),h&&s()})(e.connect),e.disconnect=(r=>(a,c,l)=>{const h=i.size>0;if(a===void 0)r.apply(e),i.clear();else if(typeof a=="number"){r.call(e,a);for(const d of i)d[1]===a&&i.delete(d)}else{t(a)?r.call(e,a,c,l):r.call(e,a,c);for(const d of i)d[0]===a&&(c===void 0||d[1]===c)&&(l===void 0||d[2]===l)&&i.delete(d)}const u=i.size===0;h&&u&&n()})(e.disconnect),e},lt=(o,t,e)=>{const s=t[e];s!==void 0&&s!==o[e]&&(o[e]=s)},xt=(o,t)=>{lt(o,t,"channelCount"),lt(o,t,"channelCountMode"),lt(o,t,"channelInterpretation")},po=o=>typeof o.getFloatTimeDomainData=="function",Ch=o=>{o.getFloatTimeDomainData=t=>{const e=new Uint8Array(t.length);o.getByteTimeDomainData(e);const s=Math.max(e.length,o.fftSize);for(let n=0;n<s;n+=1)t[n]=(e[n]-128)*.0078125;return t}},kh=(o,t)=>(e,s)=>{const n=e.createAnalyser();if(xt(n,s),!(s.maxDecibels>s.minDecibels))throw t();return lt(n,s,"fftSize"),lt(n,s,"maxDecibels"),lt(n,s,"minDecibels"),lt(n,s,"smoothingTimeConstant"),o(po,()=>po(n))||Ch(n),n},Eh=o=>o===null?null:o.hasOwnProperty("AudioBuffer")?o.AudioBuffer:null,pt=(o,t,e)=>{const s=t[e];s!==void 0&&s!==o[e].value&&(o[e].value=s)},Sh=o=>{o.start=(t=>{let e=!1;return(s=0,n=0,i)=>{if(e)throw Tt();t.call(o,s,n,i),e=!0}})(o.start)},li=o=>{o.start=(t=>(e=0,s=0,n)=>{if(typeof n=="number"&&n<0||s<0||e<0)throw new RangeError("The parameters can't be negative.");t.call(o,e,s,n)})(o.start)},hi=o=>{o.stop=(t=>(e=0)=>{if(e<0)throw new RangeError("The parameter can't be negative.");t.call(o,e)})(o.stop)},Ah=(o,t,e,s,n,i,r,a,c,l,h)=>(u,d)=>{const p=u.createBufferSource();return xt(p,d),pt(p,d,"playbackRate"),lt(p,d,"buffer"),lt(p,d,"loop"),lt(p,d,"loopEnd"),lt(p,d,"loopStart"),t(e,()=>e(u))||Sh(p),t(s,()=>s(u))||c(p),t(n,()=>n(u))||l(p,u),t(i,()=>i(u))||li(p),t(r,()=>r(u))||h(p,u),t(a,()=>a(u))||hi(p),o(u,p),p},Mh=o=>o===null?null:o.hasOwnProperty("AudioContext")?o.AudioContext:o.hasOwnProperty("webkitAudioContext")?o.webkitAudioContext:null,Ih=(o,t)=>(e,s,n)=>{const i=e.destination;if(i.channelCount!==s)try{i.channelCount=s}catch{}n&&i.channelCountMode!=="explicit"&&(i.channelCountMode="explicit"),i.maxChannelCount===0&&Object.defineProperty(i,"maxChannelCount",{value:s});const r=o(e,{channelCount:s,channelCountMode:i.channelCountMode,channelInterpretation:i.channelInterpretation,gain:1});return t(r,"channelCount",a=>()=>a.call(r),a=>c=>{a.call(r,c);try{i.channelCount=c}catch(l){if(c>i.maxChannelCount)throw l}}),t(r,"channelCountMode",a=>()=>a.call(r),a=>c=>{a.call(r,c),i.channelCountMode=c}),t(r,"channelInterpretation",a=>()=>a.call(r),a=>c=>{a.call(r,c),i.channelInterpretation=c}),Object.defineProperty(r,"maxChannelCount",{get:()=>i.maxChannelCount}),r.connect(i),r},Rh=o=>o===null?null:o.hasOwnProperty("AudioWorkletNode")?o.AudioWorkletNode:null,Nh=o=>{const{port1:t}=new MessageChannel;try{t.postMessage(o)}finally{t.close()}},Ph=(o,t,e,s,n)=>(i,r,a,c,l,h)=>{if(a!==null)try{const u=new a(i,c,h),d=new Map;let p=null;if(Object.defineProperties(u,{channelCount:{get:()=>h.channelCount,set:()=>{throw o()}},channelCountMode:{get:()=>"explicit",set:()=>{throw o()}},onprocessorerror:{get:()=>p,set:f=>{typeof p=="function"&&u.removeEventListener("processorerror",p),p=typeof f=="function"?f:null,typeof p=="function"&&u.addEventListener("processorerror",p)}}}),u.addEventListener=(f=>(...g)=>{if(g[0]==="processorerror"){const m=typeof g[1]=="function"?g[1]:typeof g[1]=="object"&&g[1]!==null&&typeof g[1].handleEvent=="function"?g[1].handleEvent:null;if(m!==null){const _=d.get(g[1]);_!==void 0?g[1]=_:(g[1]=C=>{C.type==="error"?(Object.defineProperties(C,{type:{value:"processorerror"}}),m(C)):m(new ErrorEvent(g[0],{...C}))},d.set(m,g[1]))}}return f.call(u,"error",g[1],g[2]),f.call(u,...g)})(u.addEventListener),u.removeEventListener=(f=>(...g)=>{if(g[0]==="processorerror"){const m=d.get(g[1]);m!==void 0&&(d.delete(g[1]),g[1]=m)}return f.call(u,"error",g[1],g[2]),f.call(u,g[0],g[1],g[2])})(u.removeEventListener),h.numberOfOutputs!==0){const f=e(i,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});return u.connect(f).connect(i.destination),n(u,()=>f.disconnect(),()=>f.connect(i.destination))}return u}catch(u){throw u.code===11?s():u}if(l===void 0)throw s();return Nh(h),t(i,r,l,h)},tr=(o,t)=>o===null?512:Math.max(512,Math.min(16384,Math.pow(2,Math.round(Math.log2(o*t))))),Dh=o=>new Promise((t,e)=>{const{port1:s,port2:n}=new MessageChannel;s.onmessage=({data:i})=>{s.close(),n.close(),t(i)},s.onmessageerror=({data:i})=>{s.close(),n.close(),e(i)},n.postMessage(o)}),Fh=async(o,t)=>{const e=await Dh(t);return new o(e)},Bh=(o,t,e,s)=>{let n=Jn.get(o);n===void 0&&(n=new WeakMap,Jn.set(o,n));const i=Fh(e,s);return n.set(t,i),i},Oh=(o,t,e,s,n,i,r,a,c,l,h,u,d)=>(p,f,g,m)=>{if(m.numberOfInputs===0&&m.numberOfOutputs===0)throw c();const _=Array.isArray(m.outputChannelCount)?m.outputChannelCount:Array.from(m.outputChannelCount);if(_.some(L=>L<1))throw c();if(_.length!==m.numberOfOutputs)throw t();if(m.channelCountMode!=="explicit")throw c();const C=m.channelCount*m.numberOfInputs,S=_.reduce((L,$)=>L+$,0),k=g.parameterDescriptors===void 0?0:g.parameterDescriptors.length;if(C+k>6||S>6)throw c();const b=new MessageChannel,x=[],T=[];for(let L=0;L<m.numberOfInputs;L+=1)x.push(r(p,{channelCount:m.channelCount,channelCountMode:m.channelCountMode,channelInterpretation:m.channelInterpretation,gain:1})),T.push(n(p,{channelCount:m.channelCount,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:m.channelCount}));const v=[];if(g.parameterDescriptors!==void 0)for(const{defaultValue:L,maxValue:$,minValue:bt,name:ht}of g.parameterDescriptors){const st=i(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:m.parameterData[ht]!==void 0?m.parameterData[ht]:L===void 0?0:L});Object.defineProperties(st.offset,{defaultValue:{get:()=>L===void 0?0:L},maxValue:{get:()=>$===void 0?Ft:$},minValue:{get:()=>bt===void 0?Lt:bt}}),v.push(st)}const M=s(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:Math.max(1,C+k)}),A=tr(f,p.sampleRate),I=a(p,A,C+k,Math.max(1,S)),E=n(p,{channelCount:Math.max(1,S),channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:Math.max(1,S)}),F=[];for(let L=0;L<m.numberOfOutputs;L+=1)F.push(s(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:_[L]}));for(let L=0;L<m.numberOfInputs;L+=1){x[L].connect(T[L]);for(let $=0;$<m.channelCount;$+=1)T[L].connect(M,$,L*m.channelCount+$)}const P=new Zo(g.parameterDescriptors===void 0?[]:g.parameterDescriptors.map(({name:L},$)=>{const bt=v[$];return bt.connect(M,0,C+$),bt.start(0),[L,bt.offset]}));M.connect(I);let V=m.channelInterpretation,N=null;const w=m.numberOfOutputs===0?[I]:F,q={get bufferSize(){return A},get channelCount(){return m.channelCount},set channelCount(L){throw e()},get channelCountMode(){return m.channelCountMode},set channelCountMode(L){throw e()},get channelInterpretation(){return V},set channelInterpretation(L){for(const $ of x)$.channelInterpretation=L;V=L},get context(){return I.context},get inputs(){return x},get numberOfInputs(){return m.numberOfInputs},get numberOfOutputs(){return m.numberOfOutputs},get onprocessorerror(){return N},set onprocessorerror(L){typeof N=="function"&&q.removeEventListener("processorerror",N),N=typeof L=="function"?L:null,typeof N=="function"&&q.addEventListener("processorerror",N)},get parameters(){return P},get port(){return b.port2},addEventListener(...L){return I.addEventListener(L[0],L[1],L[2])},connect:o.bind(null,w),disconnect:l.bind(null,w),dispatchEvent(...L){return I.dispatchEvent(L[0])},removeEventListener(...L){return I.removeEventListener(L[0],L[1],L[2])}},O=new Map;b.port1.addEventListener=(L=>(...$)=>{if($[0]==="message"){const bt=typeof $[1]=="function"?$[1]:typeof $[1]=="object"&&$[1]!==null&&typeof $[1].handleEvent=="function"?$[1].handleEvent:null;if(bt!==null){const ht=O.get($[1]);ht!==void 0?$[1]=ht:($[1]=st=>{h(p.currentTime,p.sampleRate,()=>bt(st))},O.set(bt,$[1]))}}return L.call(b.port1,$[0],$[1],$[2])})(b.port1.addEventListener),b.port1.removeEventListener=(L=>(...$)=>{if($[0]==="message"){const bt=O.get($[1]);bt!==void 0&&(O.delete($[1]),$[1]=bt)}return L.call(b.port1,$[0],$[1],$[2])})(b.port1.removeEventListener);let z=null;Object.defineProperty(b.port1,"onmessage",{get:()=>z,set:L=>{typeof z=="function"&&b.port1.removeEventListener("message",z),z=typeof L=="function"?L:null,typeof z=="function"&&(b.port1.addEventListener("message",z),b.port1.start())}}),g.prototype.port=b.port1;let j=null;Bh(p,q,g,m).then(L=>j=L);const G=ln(m.numberOfInputs,m.channelCount),ut=ln(m.numberOfOutputs,_),Z=g.parameterDescriptors===void 0?[]:g.parameterDescriptors.reduce((L,{name:$})=>({...L,[$]:new Float32Array(128)}),{});let et=!0;const _t=()=>{m.numberOfOutputs>0&&I.disconnect(E);for(let L=0,$=0;L<m.numberOfOutputs;L+=1){const bt=F[L];for(let ht=0;ht<_[L];ht+=1)E.disconnect(bt,$+ht,ht);$+=_[L]}},U=new Map;I.onaudioprocess=({inputBuffer:L,outputBuffer:$})=>{if(j!==null){const bt=u(q);for(let ht=0;ht<A;ht+=128){for(let st=0;st<m.numberOfInputs;st+=1)for(let dt=0;dt<m.channelCount;dt+=1)cn(L,G[st],dt,dt,ht);g.parameterDescriptors!==void 0&&g.parameterDescriptors.forEach(({name:st},dt)=>{cn(L,Z,st,C+dt,ht)});for(let st=0;st<m.numberOfInputs;st+=1)for(let dt=0;dt<_[st];dt+=1)ut[st][dt].byteLength===0&&(ut[st][dt]=new Float32Array(128));try{const st=G.map(($t,ke)=>{if(bt[ke].size>0)return U.set(ke,A/128),$t;const Ln=U.get(ke);return Ln===void 0?[]:($t.every(Yr=>Yr.every(Qr=>Qr===0))&&(Ln===1?U.delete(ke):U.set(ke,Ln-1)),$t)});et=h(p.currentTime+ht/p.sampleRate,p.sampleRate,()=>j.process(st,ut,Z));for(let $t=0,ke=0;$t<m.numberOfOutputs;$t+=1){for(let ys=0;ys<_[$t];ys+=1)Ko($,ut[$t],ys,ke+ys,ht);ke+=_[$t]}}catch(st){et=!1,q.dispatchEvent(new ErrorEvent("processorerror",{colno:st.colno,filename:st.filename,lineno:st.lineno,message:st.message}))}if(!et){for(let st=0;st<m.numberOfInputs;st+=1){x[st].disconnect(T[st]);for(let dt=0;dt<m.channelCount;dt+=1)T[ht].disconnect(M,dt,st*m.channelCount+dt)}if(g.parameterDescriptors!==void 0){const st=g.parameterDescriptors.length;for(let dt=0;dt<st;dt+=1){const $t=v[dt];$t.disconnect(M,0,C+dt),$t.stop()}}M.disconnect(I),I.onaudioprocess=null,Fe?_t():Ze();break}}}};let Fe=!1;const Be=r(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0}),Qe=()=>I.connect(Be).connect(p.destination),Ze=()=>{I.disconnect(Be),Be.disconnect()},Xr=()=>{if(et){Ze(),m.numberOfOutputs>0&&I.connect(E);for(let L=0,$=0;L<m.numberOfOutputs;L+=1){const bt=F[L];for(let ht=0;ht<_[L];ht+=1)E.connect(bt,$+ht,ht);$+=_[L]}}Fe=!0},Hr=()=>{et&&(Qe(),_t()),Fe=!1};return Qe(),d(q,Xr,Hr)},er=(o,t)=>{const e=o.createBiquadFilter();return xt(e,t),pt(e,t,"Q"),pt(e,t,"detune"),pt(e,t,"frequency"),pt(e,t,"gain"),lt(e,t,"type"),e},Lh=(o,t)=>(e,s)=>{const n=e.createChannelMerger(s.numberOfInputs);return o!==null&&o.name==="webkitAudioContext"&&t(e,n),xt(n,s),n},Vh=o=>{const t=o.numberOfOutputs;Object.defineProperty(o,"channelCount",{get:()=>t,set:e=>{if(e!==t)throw Tt()}}),Object.defineProperty(o,"channelCountMode",{get:()=>"explicit",set:e=>{if(e!=="explicit")throw Tt()}}),Object.defineProperty(o,"channelInterpretation",{get:()=>"discrete",set:e=>{if(e!=="discrete")throw Tt()}})},Ns=(o,t)=>{const e=o.createChannelSplitter(t.numberOfOutputs);return xt(e,t),Vh(e),e},qh=(o,t,e,s,n)=>(i,r)=>{if(i.createConstantSource===void 0)return e(i,r);const a=i.createConstantSource();return xt(a,r),pt(a,r,"offset"),t(s,()=>s(i))||li(a),t(n,()=>n(i))||hi(a),o(i,a),a},ds=(o,t)=>(o.connect=t.connect.bind(t),o.disconnect=t.disconnect.bind(t),o),zh=(o,t,e,s)=>(n,{offset:i,...r})=>{const a=n.createBuffer(1,2,44100),c=t(n,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),l=e(n,{...r,gain:i}),h=a.getChannelData(0);h[0]=1,h[1]=1,c.buffer=a,c.loop=!0;const u={get bufferSize(){},get channelCount(){return l.channelCount},set channelCount(f){l.channelCount=f},get channelCountMode(){return l.channelCountMode},set channelCountMode(f){l.channelCountMode=f},get channelInterpretation(){return l.channelInterpretation},set channelInterpretation(f){l.channelInterpretation=f},get context(){return l.context},get inputs(){return[]},get numberOfInputs(){return c.numberOfInputs},get numberOfOutputs(){return l.numberOfOutputs},get offset(){return l.gain},get onended(){return c.onended},set onended(f){c.onended=f},addEventListener(...f){return c.addEventListener(f[0],f[1],f[2])},dispatchEvent(...f){return c.dispatchEvent(f[0])},removeEventListener(...f){return c.removeEventListener(f[0],f[1],f[2])},start(f=0){c.start.call(c,f)},stop(f=0){c.stop.call(c,f)}},d=()=>c.connect(l),p=()=>c.disconnect(l);return o(n,c),s(ds(u,l),d,p)},Uh=(o,t)=>(e,s)=>{const n=e.createConvolver();if(xt(n,s),s.disableNormalization===n.normalize&&(n.normalize=!s.disableNormalization),lt(n,s,"buffer"),s.channelCount>2||(t(n,"channelCount",i=>()=>i.call(n),i=>r=>{if(r>2)throw o();return i.call(n,r)}),s.channelCountMode==="max"))throw o();return t(n,"channelCountMode",i=>()=>i.call(n),i=>r=>{if(r==="max")throw o();return i.call(n,r)}),n},sr=(o,t)=>{const e=o.createDelay(t.maxDelayTime);return xt(e,t),pt(e,t,"delayTime"),e},Wh=o=>(t,e)=>{const s=t.createDynamicsCompressor();if(xt(s,e),e.channelCount>2||e.channelCountMode==="max")throw o();return pt(s,e,"attack"),pt(s,e,"knee"),pt(s,e,"ratio"),pt(s,e,"release"),pt(s,e,"threshold"),s},Ut=(o,t)=>{const e=o.createGain();return xt(e,t),pt(e,t,"gain"),e},jh=o=>(t,e,s)=>{if(t.createIIRFilter===void 0)return o(t,e,s);const n=t.createIIRFilter(s.feedforward,s.feedback);return xt(n,s),n};function $h(o,t){const e=t[0]*t[0]+t[1]*t[1];return[(o[0]*t[0]+o[1]*t[1])/e,(o[1]*t[0]-o[0]*t[1])/e]}function Gh(o,t){return[o[0]*t[0]-o[1]*t[1],o[0]*t[1]+o[1]*t[0]]}function fo(o,t){let e=[0,0];for(let s=o.length-1;s>=0;s-=1)e=Gh(e,t),e[0]+=o[s];return e}const Xh=(o,t,e,s)=>(n,i,{channelCount:r,channelCountMode:a,channelInterpretation:c,feedback:l,feedforward:h})=>{const u=tr(i,n.sampleRate),d=l instanceof Float64Array?l:new Float64Array(l),p=h instanceof Float64Array?h:new Float64Array(h),f=d.length,g=p.length,m=Math.min(f,g);if(f===0||f>20)throw s();if(d[0]===0)throw t();if(g===0||g>20)throw s();if(p[0]===0)throw t();if(d[0]!==1){for(let v=0;v<g;v+=1)p[v]/=d[0];for(let v=1;v<f;v+=1)d[v]/=d[0]}const _=e(n,u,r,r);_.channelCount=r,_.channelCountMode=a,_.channelInterpretation=c;const C=32,S=[],k=[],b=[];for(let v=0;v<r;v+=1){S.push(0);const M=new Float32Array(C),A=new Float32Array(C);M.fill(0),A.fill(0),k.push(M),b.push(A)}_.onaudioprocess=v=>{const M=v.inputBuffer,A=v.outputBuffer,I=M.numberOfChannels;for(let E=0;E<I;E+=1){const F=M.getChannelData(E),P=A.getChannelData(E);S[E]=Jo(d,f,p,g,m,k[E],b[E],S[E],C,F,P)}};const x=n.sampleRate/2;return ds({get bufferSize(){return u},get channelCount(){return _.channelCount},set channelCount(v){_.channelCount=v},get channelCountMode(){return _.channelCountMode},set channelCountMode(v){_.channelCountMode=v},get channelInterpretation(){return _.channelInterpretation},set channelInterpretation(v){_.channelInterpretation=v},get context(){return _.context},get inputs(){return[_]},get numberOfInputs(){return _.numberOfInputs},get numberOfOutputs(){return _.numberOfOutputs},addEventListener(...v){return _.addEventListener(v[0],v[1],v[2])},dispatchEvent(...v){return _.dispatchEvent(v[0])},getFrequencyResponse(v,M,A){if(v.length!==M.length||M.length!==A.length)throw o();const I=v.length;for(let E=0;E<I;E+=1){const F=-Math.PI*(v[E]/x),P=[Math.cos(F),Math.sin(F)],V=fo(p,P),N=fo(d,P),w=$h(V,N);M[E]=Math.sqrt(w[0]*w[0]+w[1]*w[1]),A[E]=Math.atan2(w[1],w[0])}},removeEventListener(...v){return _.removeEventListener(v[0],v[1],v[2])}},_)},Hh=(o,t)=>o.createMediaElementSource(t.mediaElement),Yh=(o,t)=>{const e=o.createMediaStreamDestination();return xt(e,t),e.numberOfOutputs===1&&Object.defineProperty(e,"numberOfOutputs",{get:()=>0}),e},Qh=(o,{mediaStream:t})=>{const e=t.getAudioTracks();e.sort((i,r)=>i.id<r.id?-1:i.id>r.id?1:0);const s=e.slice(0,1),n=o.createMediaStreamSource(new MediaStream(s));return Object.defineProperty(n,"mediaStream",{value:t}),n},Zh=(o,t)=>(e,{mediaStreamTrack:s})=>{if(typeof e.createMediaStreamTrackSource=="function")return e.createMediaStreamTrackSource(s);const n=new MediaStream([s]),i=e.createMediaStreamSource(n);if(s.kind!=="audio")throw o();if(t(e))throw new TypeError;return i},Kh=o=>o===null?null:o.hasOwnProperty("OfflineAudioContext")?o.OfflineAudioContext:o.hasOwnProperty("webkitOfflineAudioContext")?o.webkitOfflineAudioContext:null,Jh=(o,t,e,s,n,i)=>(r,a)=>{const c=r.createOscillator();return xt(c,a),pt(c,a,"detune"),pt(c,a,"frequency"),a.periodicWave!==void 0?c.setPeriodicWave(a.periodicWave):lt(c,a,"type"),t(e,()=>e(r))||li(c),t(s,()=>s(r))||i(c,r),t(n,()=>n(r))||hi(c),o(r,c),c},tu=o=>(t,e)=>{const s=t.createPanner();return s.orientationX===void 0?o(t,e):(xt(s,e),pt(s,e,"orientationX"),pt(s,e,"orientationY"),pt(s,e,"orientationZ"),pt(s,e,"positionX"),pt(s,e,"positionY"),pt(s,e,"positionZ"),lt(s,e,"coneInnerAngle"),lt(s,e,"coneOuterAngle"),lt(s,e,"coneOuterGain"),lt(s,e,"distanceModel"),lt(s,e,"maxDistance"),lt(s,e,"panningModel"),lt(s,e,"refDistance"),lt(s,e,"rolloffFactor"),s)},eu=(o,t,e,s,n,i,r,a,c,l)=>(h,{coneInnerAngle:u,coneOuterAngle:d,coneOuterGain:p,distanceModel:f,maxDistance:g,orientationX:m,orientationY:_,orientationZ:C,panningModel:S,positionX:k,positionY:b,positionZ:x,refDistance:T,rolloffFactor:v,...M})=>{const A=h.createPanner();if(M.channelCount>2||M.channelCountMode==="max")throw r();xt(A,M);const I={channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete"},E=e(h,{...I,channelInterpretation:"speakers",numberOfInputs:6}),F=s(h,{...M,gain:1}),P=s(h,{...I,gain:1}),V=s(h,{...I,gain:0}),N=s(h,{...I,gain:0}),w=s(h,{...I,gain:0}),q=s(h,{...I,gain:0}),O=s(h,{...I,gain:0}),z=n(h,256,6,1),j=i(h,{...I,curve:new Float32Array([1,1]),oversample:"none"});let R=[m,_,C],G=[k,b,x];const ut=new Float32Array(1);z.onaudioprocess=({inputBuffer:U})=>{const Fe=[c(U,ut,0),c(U,ut,1),c(U,ut,2)];Fe.some((Qe,Ze)=>Qe!==R[Ze])&&(A.setOrientation(...Fe),R=Fe);const Be=[c(U,ut,3),c(U,ut,4),c(U,ut,5)];Be.some((Qe,Ze)=>Qe!==G[Ze])&&(A.setPosition(...Be),G=Be)},Object.defineProperty(V.gain,"defaultValue",{get:()=>0}),Object.defineProperty(N.gain,"defaultValue",{get:()=>0}),Object.defineProperty(w.gain,"defaultValue",{get:()=>0}),Object.defineProperty(q.gain,"defaultValue",{get:()=>0}),Object.defineProperty(O.gain,"defaultValue",{get:()=>0});const Z={get bufferSize(){},get channelCount(){return A.channelCount},set channelCount(U){if(U>2)throw r();F.channelCount=U,A.channelCount=U},get channelCountMode(){return A.channelCountMode},set channelCountMode(U){if(U==="max")throw r();F.channelCountMode=U,A.channelCountMode=U},get channelInterpretation(){return A.channelInterpretation},set channelInterpretation(U){F.channelInterpretation=U,A.channelInterpretation=U},get coneInnerAngle(){return A.coneInnerAngle},set coneInnerAngle(U){A.coneInnerAngle=U},get coneOuterAngle(){return A.coneOuterAngle},set coneOuterAngle(U){A.coneOuterAngle=U},get coneOuterGain(){return A.coneOuterGain},set coneOuterGain(U){if(U<0||U>1)throw t();A.coneOuterGain=U},get context(){return A.context},get distanceModel(){return A.distanceModel},set distanceModel(U){A.distanceModel=U},get inputs(){return[F]},get maxDistance(){return A.maxDistance},set maxDistance(U){if(U<0)throw new RangeError;A.maxDistance=U},get numberOfInputs(){return A.numberOfInputs},get numberOfOutputs(){return A.numberOfOutputs},get orientationX(){return P.gain},get orientationY(){return V.gain},get orientationZ(){return N.gain},get panningModel(){return A.panningModel},set panningModel(U){A.panningModel=U},get positionX(){return w.gain},get positionY(){return q.gain},get positionZ(){return O.gain},get refDistance(){return A.refDistance},set refDistance(U){if(U<0)throw new RangeError;A.refDistance=U},get rolloffFactor(){return A.rolloffFactor},set rolloffFactor(U){if(U<0)throw new RangeError;A.rolloffFactor=U},addEventListener(...U){return F.addEventListener(U[0],U[1],U[2])},dispatchEvent(...U){return F.dispatchEvent(U[0])},removeEventListener(...U){return F.removeEventListener(U[0],U[1],U[2])}};u!==Z.coneInnerAngle&&(Z.coneInnerAngle=u),d!==Z.coneOuterAngle&&(Z.coneOuterAngle=d),p!==Z.coneOuterGain&&(Z.coneOuterGain=p),f!==Z.distanceModel&&(Z.distanceModel=f),g!==Z.maxDistance&&(Z.maxDistance=g),m!==Z.orientationX.value&&(Z.orientationX.value=m),_!==Z.orientationY.value&&(Z.orientationY.value=_),C!==Z.orientationZ.value&&(Z.orientationZ.value=C),S!==Z.panningModel&&(Z.panningModel=S),k!==Z.positionX.value&&(Z.positionX.value=k),b!==Z.positionY.value&&(Z.positionY.value=b),x!==Z.positionZ.value&&(Z.positionZ.value=x),T!==Z.refDistance&&(Z.refDistance=T),v!==Z.rolloffFactor&&(Z.rolloffFactor=v),(R[0]!==1||R[1]!==0||R[2]!==0)&&A.setOrientation(...R),(G[0]!==0||G[1]!==0||G[2]!==0)&&A.setPosition(...G);const et=()=>{F.connect(A),o(F,j,0,0),j.connect(P).connect(E,0,0),j.connect(V).connect(E,0,1),j.connect(N).connect(E,0,2),j.connect(w).connect(E,0,3),j.connect(q).connect(E,0,4),j.connect(O).connect(E,0,5),E.connect(z).connect(h.destination)},_t=()=>{F.disconnect(A),a(F,j,0,0),j.disconnect(P),P.disconnect(E),j.disconnect(V),V.disconnect(E),j.disconnect(N),N.disconnect(E),j.disconnect(w),w.disconnect(E),j.disconnect(q),q.disconnect(E),j.disconnect(O),O.disconnect(E),E.disconnect(z),z.disconnect(h.destination)};return l(ds(Z,A),et,_t)},su=o=>(t,{disableNormalization:e,imag:s,real:n})=>{const i=s instanceof Float32Array?s:new Float32Array(s),r=n instanceof Float32Array?n:new Float32Array(n),a=t.createPeriodicWave(r,i,{disableNormalization:e});if(Array.from(s).length<2)throw o();return a},Ps=(o,t,e,s)=>o.createScriptProcessor(t,e,s),nu=(o,t)=>(e,s)=>{const n=s.channelCountMode;if(n==="clamped-max")throw t();if(e.createStereoPanner===void 0)return o(e,s);const i=e.createStereoPanner();return xt(i,s),pt(i,s,"pan"),Object.defineProperty(i,"channelCountMode",{get:()=>n,set:r=>{if(r!==n)throw t()}}),i},iu=(o,t,e,s,n,i)=>{const a=new Float32Array([1,1]),c=Math.PI/2,l={channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete"},h={...l,oversample:"none"},u=(f,g,m,_)=>{const C=new Float32Array(16385),S=new Float32Array(16385);for(let M=0;M<16385;M+=1){const A=M/16384*c;C[M]=Math.cos(A),S[M]=Math.sin(A)}const k=e(f,{...l,gain:0}),b=s(f,{...h,curve:C}),x=s(f,{...h,curve:a}),T=e(f,{...l,gain:0}),v=s(f,{...h,curve:S});return{connectGraph(){g.connect(k),g.connect(x.inputs===void 0?x:x.inputs[0]),g.connect(T),x.connect(m),m.connect(b.inputs===void 0?b:b.inputs[0]),m.connect(v.inputs===void 0?v:v.inputs[0]),b.connect(k.gain),v.connect(T.gain),k.connect(_,0,0),T.connect(_,0,1)},disconnectGraph(){g.disconnect(k),g.disconnect(x.inputs===void 0?x:x.inputs[0]),g.disconnect(T),x.disconnect(m),m.disconnect(b.inputs===void 0?b:b.inputs[0]),m.disconnect(v.inputs===void 0?v:v.inputs[0]),b.disconnect(k.gain),v.disconnect(T.gain),k.disconnect(_,0,0),T.disconnect(_,0,1)}}},d=(f,g,m,_)=>{const C=new Float32Array(16385),S=new Float32Array(16385),k=new Float32Array(16385),b=new Float32Array(16385),x=Math.floor(16385/2);for(let w=0;w<16385;w+=1)if(w>x){const q=(w-x)/(16384-x)*c;C[w]=Math.cos(q),S[w]=Math.sin(q),k[w]=0,b[w]=1}else{const q=w/(16384-x)*c;C[w]=1,S[w]=0,k[w]=Math.cos(q),b[w]=Math.sin(q)}const T=t(f,{channelCount:2,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:2}),v=e(f,{...l,gain:0}),M=s(f,{...h,curve:C}),A=e(f,{...l,gain:0}),I=s(f,{...h,curve:S}),E=s(f,{...h,curve:a}),F=e(f,{...l,gain:0}),P=s(f,{...h,curve:k}),V=e(f,{...l,gain:0}),N=s(f,{...h,curve:b});return{connectGraph(){g.connect(T),g.connect(E.inputs===void 0?E:E.inputs[0]),T.connect(v,0),T.connect(A,0),T.connect(F,1),T.connect(V,1),E.connect(m),m.connect(M.inputs===void 0?M:M.inputs[0]),m.connect(I.inputs===void 0?I:I.inputs[0]),m.connect(P.inputs===void 0?P:P.inputs[0]),m.connect(N.inputs===void 0?N:N.inputs[0]),M.connect(v.gain),I.connect(A.gain),P.connect(F.gain),N.connect(V.gain),v.connect(_,0,0),F.connect(_,0,0),A.connect(_,0,1),V.connect(_,0,1)},disconnectGraph(){g.disconnect(T),g.disconnect(E.inputs===void 0?E:E.inputs[0]),T.disconnect(v,0),T.disconnect(A,0),T.disconnect(F,1),T.disconnect(V,1),E.disconnect(m),m.disconnect(M.inputs===void 0?M:M.inputs[0]),m.disconnect(I.inputs===void 0?I:I.inputs[0]),m.disconnect(P.inputs===void 0?P:P.inputs[0]),m.disconnect(N.inputs===void 0?N:N.inputs[0]),M.disconnect(v.gain),I.disconnect(A.gain),P.disconnect(F.gain),N.disconnect(V.gain),v.disconnect(_,0,0),F.disconnect(_,0,0),A.disconnect(_,0,1),V.disconnect(_,0,1)}}},p=(f,g,m,_,C)=>{if(g===1)return u(f,m,_,C);if(g===2)return d(f,m,_,C);throw n()};return(f,{channelCount:g,channelCountMode:m,pan:_,...C})=>{if(m==="max")throw n();const S=o(f,{...C,channelCount:1,channelCountMode:m,numberOfInputs:2}),k=e(f,{...C,channelCount:g,channelCountMode:m,gain:1}),b=e(f,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:_});let{connectGraph:x,disconnectGraph:T}=p(f,g,k,b,S);Object.defineProperty(b.gain,"defaultValue",{get:()=>0}),Object.defineProperty(b.gain,"maxValue",{get:()=>1}),Object.defineProperty(b.gain,"minValue",{get:()=>-1});const v={get bufferSize(){},get channelCount(){return k.channelCount},set channelCount(E){k.channelCount!==E&&(M&&T(),{connectGraph:x,disconnectGraph:T}=p(f,E,k,b,S),M&&x()),k.channelCount=E},get channelCountMode(){return k.channelCountMode},set channelCountMode(E){if(E==="clamped-max"||E==="max")throw n();k.channelCountMode=E},get channelInterpretation(){return k.channelInterpretation},set channelInterpretation(E){k.channelInterpretation=E},get context(){return k.context},get inputs(){return[k]},get numberOfInputs(){return k.numberOfInputs},get numberOfOutputs(){return k.numberOfOutputs},get pan(){return b.gain},addEventListener(...E){return k.addEventListener(E[0],E[1],E[2])},dispatchEvent(...E){return k.dispatchEvent(E[0])},removeEventListener(...E){return k.removeEventListener(E[0],E[1],E[2])}};let M=!1;const A=()=>{x(),M=!0},I=()=>{T(),M=!1};return i(ds(v,S),A,I)}},ou=(o,t,e,s,n,i,r)=>(a,c)=>{const l=a.createWaveShaper();if(i!==null&&i.name==="webkitAudioContext"&&a.createGain().gain.automationRate===void 0)return e(a,c);xt(l,c);const h=c.curve===null||c.curve instanceof Float32Array?c.curve:new Float32Array(c.curve);if(h!==null&&h.length<2)throw t();lt(l,{curve:h},"curve"),lt(l,c,"oversample");let u=null,d=!1;return r(l,"curve",g=>()=>g.call(l),g=>m=>(g.call(l,m),d&&(s(m)&&u===null?u=o(a,l):!s(m)&&u!==null&&(u(),u=null)),m)),n(l,()=>{d=!0,s(l.curve)&&(u=o(a,l))},()=>{d=!1,u!==null&&(u(),u=null)})},ru=(o,t,e,s,n)=>(i,{curve:r,oversample:a,...c})=>{const l=i.createWaveShaper(),h=i.createWaveShaper();xt(l,c),xt(h,c);const u=e(i,{...c,gain:1}),d=e(i,{...c,gain:-1}),p=e(i,{...c,gain:1}),f=e(i,{...c,gain:-1});let g=null,m=!1,_=null;const C={get bufferSize(){},get channelCount(){return l.channelCount},set channelCount(b){u.channelCount=b,d.channelCount=b,l.channelCount=b,p.channelCount=b,h.channelCount=b,f.channelCount=b},get channelCountMode(){return l.channelCountMode},set channelCountMode(b){u.channelCountMode=b,d.channelCountMode=b,l.channelCountMode=b,p.channelCountMode=b,h.channelCountMode=b,f.channelCountMode=b},get channelInterpretation(){return l.channelInterpretation},set channelInterpretation(b){u.channelInterpretation=b,d.channelInterpretation=b,l.channelInterpretation=b,p.channelInterpretation=b,h.channelInterpretation=b,f.channelInterpretation=b},get context(){return l.context},get curve(){return _},set curve(b){if(b!==null&&b.length<2)throw t();if(b===null)l.curve=b,h.curve=b;else{const x=b.length,T=new Float32Array(x+2-x%2),v=new Float32Array(x+2-x%2);T[0]=b[0],v[0]=-b[x-1];const M=Math.ceil((x+1)/2),A=(x+1)/2-1;for(let I=1;I<M;I+=1){const E=I/M*A,F=Math.floor(E),P=Math.ceil(E);T[I]=F===P?b[F]:(1-(E-F))*b[F]+(1-(P-E))*b[P],v[I]=F===P?-b[x-1-F]:-((1-(E-F))*b[x-1-F])-(1-(P-E))*b[x-1-P]}T[M]=x%2===1?b[M-1]:(b[M-2]+b[M-1])/2,l.curve=T,h.curve=v}_=b,m&&(s(_)&&g===null?g=o(i,u):g!==null&&(g(),g=null))},get inputs(){return[u]},get numberOfInputs(){return l.numberOfInputs},get numberOfOutputs(){return l.numberOfOutputs},get oversample(){return l.oversample},set oversample(b){l.oversample=b,h.oversample=b},addEventListener(...b){return u.addEventListener(b[0],b[1],b[2])},dispatchEvent(...b){return u.dispatchEvent(b[0])},removeEventListener(...b){return u.removeEventListener(b[0],b[1],b[2])}};r!==null&&(C.curve=r instanceof Float32Array?r:new Float32Array(r)),a!==C.oversample&&(C.oversample=a);const S=()=>{u.connect(l).connect(p),u.connect(d).connect(h).connect(f).connect(p),m=!0,s(_)&&(g=o(i,u))},k=()=>{u.disconnect(l),l.disconnect(p),u.disconnect(d),d.disconnect(h),h.disconnect(f),f.disconnect(p),m=!1,g!==null&&(g(),g=null)};return n(ds(C,p),S,k)},Ot=()=>new DOMException("","NotSupportedError"),au={numberOfChannels:1},cu=(o,t,e,s,n)=>class extends o{constructor(r,a,c){let l;if(typeof r=="number"&&a!==void 0&&c!==void 0)l={length:a,numberOfChannels:r,sampleRate:c};else if(typeof r=="object")l=r;else throw new Error("The given parameters are not valid.");const{length:h,numberOfChannels:u,sampleRate:d}={...au,...l},p=s(u,h,d);t(Cs,()=>Cs(p))||p.addEventListener("statechange",(()=>{let f=0;const g=m=>{this._state==="running"&&(f>0?(p.removeEventListener("statechange",g),m.stopImmediatePropagation(),this._waitForThePromiseToSettle(m)):f+=1)};return g})()),super(p,u),this._length=h,this._nativeOfflineAudioContext=p,this._state=null}get length(){return this._nativeOfflineAudioContext.length===void 0?this._length:this._nativeOfflineAudioContext.length}get state(){return this._state===null?this._nativeOfflineAudioContext.state:this._state}startRendering(){return this._state==="running"?Promise.reject(e()):(this._state="running",n(this.destination,this._nativeOfflineAudioContext).finally(()=>{this._state=null,Xo(this)}))}_waitForThePromiseToSettle(r){this._state===null?this._nativeOfflineAudioContext.dispatchEvent(r):setTimeout(()=>this._waitForThePromiseToSettle(r))}},lu={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",detune:0,frequency:440,periodicWave:void 0,type:"sine"},hu=(o,t,e,s,n,i,r)=>class extends o{constructor(c,l){const h=n(c),u={...lu,...l},d=e(h,u),p=i(h),f=p?s():null,g=c.sampleRate/2;super(c,!1,d,f),this._detune=t(this,p,d.detune,153600,-153600),this._frequency=t(this,p,d.frequency,g,-g),this._nativeOscillatorNode=d,this._onended=null,this._oscillatorNodeRenderer=f,this._oscillatorNodeRenderer!==null&&u.periodicWave!==void 0&&(this._oscillatorNodeRenderer.periodicWave=u.periodicWave)}get detune(){return this._detune}get frequency(){return this._frequency}get onended(){return this._onended}set onended(c){const l=typeof c=="function"?r(this,c):null;this._nativeOscillatorNode.onended=l;const h=this._nativeOscillatorNode.onended;this._onended=h!==null&&h===l?c:h}get type(){return this._nativeOscillatorNode.type}set type(c){this._nativeOscillatorNode.type=c,this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.periodicWave=null)}setPeriodicWave(c){this._nativeOscillatorNode.setPeriodicWave(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.periodicWave=c)}start(c=0){if(this._nativeOscillatorNode.start(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.start=c),this.context.state!=="closed"){rs(this);const l=()=>{this._nativeOscillatorNode.removeEventListener("ended",l),ve(this)&&Ms(this)};this._nativeOscillatorNode.addEventListener("ended",l)}}stop(c=0){this._nativeOscillatorNode.stop(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.stop=c)}},uu=(o,t,e,s,n)=>()=>{const i=new WeakMap;let r=null,a=null,c=null;const l=async(h,u)=>{let d=e(h);const p=Nt(d,u);if(!p){const f={channelCount:d.channelCount,channelCountMode:d.channelCountMode,channelInterpretation:d.channelInterpretation,detune:d.detune.value,frequency:d.frequency.value,periodicWave:r===null?void 0:r,type:d.type};d=t(u,f),a!==null&&d.start(a),c!==null&&d.stop(c)}return i.set(u,d),p?(await o(u,h.detune,d.detune),await o(u,h.frequency,d.frequency)):(await s(u,h.detune,d.detune),await s(u,h.frequency,d.frequency)),await n(h,u,d),d};return{set periodicWave(h){r=h},set start(h){a=h},set stop(h){c=h},render(h,u){const d=i.get(u);return d!==void 0?Promise.resolve(d):l(h,u)}}},du={channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",coneInnerAngle:360,coneOuterAngle:360,coneOuterGain:0,distanceModel:"inverse",maxDistance:1e4,orientationX:1,orientationY:0,orientationZ:0,panningModel:"equalpower",positionX:0,positionY:0,positionZ:0,refDistance:1,rolloffFactor:1},pu=(o,t,e,s,n,i,r)=>class extends o{constructor(c,l){const h=n(c),u={...du,...l},d=e(h,u),p=i(h),f=p?s():null;super(c,!1,d,f),this._nativePannerNode=d,this._orientationX=t(this,p,d.orientationX,Ft,Lt),this._orientationY=t(this,p,d.orientationY,Ft,Lt),this._orientationZ=t(this,p,d.orientationZ,Ft,Lt),this._positionX=t(this,p,d.positionX,Ft,Lt),this._positionY=t(this,p,d.positionY,Ft,Lt),this._positionZ=t(this,p,d.positionZ,Ft,Lt),r(this,1)}get coneInnerAngle(){return this._nativePannerNode.coneInnerAngle}set coneInnerAngle(c){this._nativePannerNode.coneInnerAngle=c}get coneOuterAngle(){return this._nativePannerNode.coneOuterAngle}set coneOuterAngle(c){this._nativePannerNode.coneOuterAngle=c}get coneOuterGain(){return this._nativePannerNode.coneOuterGain}set coneOuterGain(c){this._nativePannerNode.coneOuterGain=c}get distanceModel(){return this._nativePannerNode.distanceModel}set distanceModel(c){this._nativePannerNode.distanceModel=c}get maxDistance(){return this._nativePannerNode.maxDistance}set maxDistance(c){this._nativePannerNode.maxDistance=c}get orientationX(){return this._orientationX}get orientationY(){return this._orientationY}get orientationZ(){return this._orientationZ}get panningModel(){return this._nativePannerNode.panningModel}set panningModel(c){this._nativePannerNode.panningModel=c}get positionX(){return this._positionX}get positionY(){return this._positionY}get positionZ(){return this._positionZ}get refDistance(){return this._nativePannerNode.refDistance}set refDistance(c){this._nativePannerNode.refDistance=c}get rolloffFactor(){return this._nativePannerNode.rolloffFactor}set rolloffFactor(c){this._nativePannerNode.rolloffFactor=c}},fu=(o,t,e,s,n,i,r,a,c,l)=>()=>{const h=new WeakMap;let u=null;const d=async(p,f)=>{let g=null,m=i(p);const _={channelCount:m.channelCount,channelCountMode:m.channelCountMode,channelInterpretation:m.channelInterpretation},C={..._,coneInnerAngle:m.coneInnerAngle,coneOuterAngle:m.coneOuterAngle,coneOuterGain:m.coneOuterGain,distanceModel:m.distanceModel,maxDistance:m.maxDistance,panningModel:m.panningModel,refDistance:m.refDistance,rolloffFactor:m.rolloffFactor},S=Nt(m,f);if("bufferSize"in m)g=s(f,{..._,gain:1});else if(!S){const k={...C,orientationX:m.orientationX.value,orientationY:m.orientationY.value,orientationZ:m.orientationZ.value,positionX:m.positionX.value,positionY:m.positionY.value,positionZ:m.positionZ.value};m=n(f,k)}if(h.set(f,g===null?m:g),g!==null){if(u===null){if(r===null)throw new Error("Missing the native OfflineAudioContext constructor.");const I=new r(6,p.context.length,f.sampleRate),E=t(I,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:6});E.connect(I.destination),u=(async()=>{const F=await Promise.all([p.orientationX,p.orientationY,p.orientationZ,p.positionX,p.positionY,p.positionZ].map(async(P,V)=>{const N=e(I,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:V===0?1:0});return await a(I,P,N.offset),N}));for(let P=0;P<6;P+=1)F[P].connect(E,0,P),F[P].start(0);return l(I)})()}const k=await u,b=s(f,{..._,gain:1});await c(p,f,b);const x=[];for(let I=0;I<k.numberOfChannels;I+=1)x.push(k.getChannelData(I));let T=[x[0][0],x[1][0],x[2][0]],v=[x[3][0],x[4][0],x[5][0]],M=s(f,{..._,gain:1}),A=n(f,{...C,orientationX:T[0],orientationY:T[1],orientationZ:T[2],positionX:v[0],positionY:v[1],positionZ:v[2]});b.connect(M).connect(A.inputs[0]),A.connect(g);for(let I=128;I<k.length;I+=128){const E=[x[0][I],x[1][I],x[2][I]],F=[x[3][I],x[4][I],x[5][I]];if(E.some((P,V)=>P!==T[V])||F.some((P,V)=>P!==v[V])){T=E,v=F;const P=I/f.sampleRate;M.gain.setValueAtTime(0,P),M=s(f,{..._,gain:0}),A=n(f,{...C,orientationX:T[0],orientationY:T[1],orientationZ:T[2],positionX:v[0],positionY:v[1],positionZ:v[2]}),M.gain.setValueAtTime(1,P),b.connect(M).connect(A.inputs[0]),A.connect(g)}}return g}return S?(await o(f,p.orientationX,m.orientationX),await o(f,p.orientationY,m.orientationY),await o(f,p.orientationZ,m.orientationZ),await o(f,p.positionX,m.positionX),await o(f,p.positionY,m.positionY),await o(f,p.positionZ,m.positionZ)):(await a(f,p.orientationX,m.orientationX),await a(f,p.orientationY,m.orientationY),await a(f,p.orientationZ,m.orientationZ),await a(f,p.positionX,m.positionX),await a(f,p.positionY,m.positionY),await a(f,p.positionZ,m.positionZ)),us(m)?await c(p,f,m.inputs[0]):await c(p,f,m),m};return{render(p,f){const g=h.get(f);return g!==void 0?Promise.resolve(g):d(p,f)}}},mu={disableNormalization:!1},gu=(o,t,e,s)=>class nr{constructor(i,r){const a=t(i),c=s({...mu,...r}),l=o(a,c);return e.add(l),l}static[Symbol.hasInstance](i){return i!==null&&typeof i=="object"&&Object.getPrototypeOf(i)===nr.prototype||e.has(i)}},yu=(o,t)=>(e,s,n)=>(o(s).replay(n),t(s,e,n)),_u=(o,t,e)=>async(s,n,i)=>{const r=o(s);await Promise.all(r.activeInputs.map((a,c)=>Array.from(a).map(async([l,h])=>{const d=await t(l).render(l,n),p=s.context.destination;!e(l)&&(s!==p||!e(s))&&d.connect(i,h,c)})).reduce((a,c)=>[...a,...c],[]))},vu=(o,t,e)=>async(s,n,i)=>{const r=t(s);await Promise.all(Array.from(r.activeInputs).map(async([a,c])=>{const h=await o(a).render(a,n);e(a)||h.connect(i,c)}))},bu=(o,t,e,s)=>n=>o(Cs,()=>Cs(n))?Promise.resolve(o(s,s)).then(i=>{if(!i){const r=e(n,512,0,1);n.oncomplete=()=>{r.onaudioprocess=null,r.disconnect()},r.onaudioprocess=()=>n.currentTime,r.connect(n.destination)}return n.startRendering()}):new Promise(i=>{const r=t(n,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});n.oncomplete=a=>{r.disconnect(),i(a.renderedBuffer)},r.connect(n.destination),n.startRendering()}),xu=o=>(t,e)=>{o.set(t,e)},wu=o=>(t,e)=>o.set(t,e),Tu=(o,t,e,s,n,i,r,a)=>(c,l)=>e(c).render(c,l).then(()=>Promise.all(Array.from(s(l)).map(h=>e(h).render(h,l)))).then(()=>n(l)).then(h=>(typeof h.copyFromChannel!="function"?(r(h),ri(h)):t(i,()=>i(h))||a(h),o.add(h),h)),Cu={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",pan:0},ku=(o,t,e,s,n,i)=>class extends o{constructor(a,c){const l=n(a),h={...Cu,...c},u=e(l,h),d=i(l),p=d?s():null;super(a,!1,u,p),this._pan=t(this,d,u.pan)}get pan(){return this._pan}},Eu=(o,t,e,s,n)=>()=>{const i=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Nt(l,c);if(!h){const u={channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,pan:l.pan.value};l=t(c,u)}return i.set(c,l),h?await o(c,a.pan,l.pan):await s(c,a.pan,l.pan),us(l)?await n(a,c,l.inputs[0]):await n(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},Su=o=>()=>{if(o===null)return!1;try{new o({length:1,sampleRate:44100})}catch{return!1}return!0},Au=(o,t)=>async()=>{if(o===null)return!0;if(t===null)return!1;const e=new Blob(['class A extends AudioWorkletProcessor{process(i){this.port.postMessage(i,[i[0][0].buffer])}}registerProcessor("a",A)'],{type:"application/javascript; charset=utf-8"}),s=new t(1,128,44100),n=URL.createObjectURL(e);let i=!1,r=!1;try{await s.audioWorklet.addModule(n);const a=new o(s,"a",{numberOfOutputs:0}),c=s.createOscillator();a.port.onmessage=()=>i=!0,a.onprocessorerror=()=>r=!0,c.connect(a),c.start(0),await s.startRendering(),await new Promise(l=>setTimeout(l))}catch{}finally{URL.revokeObjectURL(n)}return i&&!r},Mu=(o,t)=>()=>{if(t===null)return Promise.resolve(!1);const e=new t(1,1,44100),s=o(e,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});return new Promise(n=>{e.oncomplete=()=>{s.disconnect(),n(e.currentTime!==0)},e.startRendering()})},Iu=()=>new DOMException("","UnknownError"),Ru={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",curve:null,oversample:"none"},Nu=(o,t,e,s,n,i,r)=>class extends o{constructor(c,l){const h=n(c),u={...Ru,...l},d=e(h,u),f=i(h)?s():null;super(c,!0,d,f),this._isCurveNullified=!1,this._nativeWaveShaperNode=d,r(this,1)}get curve(){return this._isCurveNullified?null:this._nativeWaveShaperNode.curve}set curve(c){if(c===null)this._isCurveNullified=!0,this._nativeWaveShaperNode.curve=new Float32Array([0,0]);else{if(c.length<2)throw t();this._isCurveNullified=!1,this._nativeWaveShaperNode.curve=c}}get oversample(){return this._nativeWaveShaperNode.oversample}set oversample(c){this._nativeWaveShaperNode.oversample=c}},Pu=(o,t,e)=>()=>{const s=new WeakMap,n=async(i,r)=>{let a=t(i);if(!Nt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,curve:a.curve,oversample:a.oversample};a=o(r,l)}return s.set(r,a),us(a)?await e(i,r,a.inputs[0]):await e(i,r,a),a};return{render(i,r){const a=s.get(r);return a!==void 0?Promise.resolve(a):n(i,r)}}},Du=()=>typeof window>"u"?null:window,Fu=(o,t)=>e=>{e.copyFromChannel=(s,n,i=0)=>{const r=o(i),a=o(n);if(a>=e.numberOfChannels)throw t();const c=e.length,l=e.getChannelData(a),h=s.length;for(let u=r<0?-r:0;u+r<c&&u<h;u+=1)s[u]=l[u+r]},e.copyToChannel=(s,n,i=0)=>{const r=o(i),a=o(n);if(a>=e.numberOfChannels)throw t();const c=e.length,l=e.getChannelData(a),h=s.length;for(let u=r<0?-r:0;u+r<c&&u<h;u+=1)l[u+r]=s[u]}},Bu=o=>t=>{t.copyFromChannel=(e=>(s,n,i=0)=>{const r=o(i),a=o(n);if(r<t.length)return e.call(t,s,a,r)})(t.copyFromChannel),t.copyToChannel=(e=>(s,n,i=0)=>{const r=o(i),a=o(n);if(r<t.length)return e.call(t,s,a,r)})(t.copyToChannel)},Ou=o=>(t,e)=>{const s=e.createBuffer(1,1,44100);t.buffer===null&&(t.buffer=s),o(t,"buffer",n=>()=>{const i=n.call(t);return i===s?null:i},n=>i=>n.call(t,i===null?s:i))},Lu=(o,t)=>(e,s)=>{s.channelCount=1,s.channelCountMode="explicit",Object.defineProperty(s,"channelCount",{get:()=>1,set:()=>{throw o()}}),Object.defineProperty(s,"channelCountMode",{get:()=>"explicit",set:()=>{throw o()}});const n=e.createBufferSource();t(s,()=>{const a=s.numberOfInputs;for(let c=0;c<a;c+=1)n.connect(s,0,c)},()=>n.disconnect(s))},ir=(o,t,e)=>o.copyFromChannel===void 0?o.getChannelData(e)[0]:(o.copyFromChannel(t,e),t[0]),or=o=>{if(o===null)return!1;const t=o.length;return t%2!==0?o[Math.floor(t/2)]!==0:o[t/2-1]+o[t/2]!==0},Ds=(o,t,e,s)=>{let n=o;for(;!n.hasOwnProperty(t);)n=Object.getPrototypeOf(n);const{get:i,set:r}=Object.getOwnPropertyDescriptor(n,t);Object.defineProperty(o,t,{get:e(i),set:s(r)})},Vu=o=>({...o,outputChannelCount:o.outputChannelCount!==void 0?o.outputChannelCount:o.numberOfInputs===1&&o.numberOfOutputs===1?[o.channelCount]:Array.from({length:o.numberOfOutputs},()=>1)}),qu=o=>({...o,channelCount:o.numberOfOutputs}),zu=o=>{const{imag:t,real:e}=o;return t===void 0?e===void 0?{...o,imag:[0,0],real:[0,0]}:{...o,imag:Array.from(e,()=>0),real:e}:e===void 0?{...o,imag:t,real:Array.from(t,()=>0)}:{...o,imag:t,real:e}},rr=(o,t,e)=>{try{o.setValueAtTime(t,e)}catch(s){if(s.code!==9)throw s;rr(o,t,e+1e-7)}},Uu=o=>{const t=o.createBufferSource();t.start();try{t.start()}catch{return!0}return!1},Wu=o=>{const t=o.createBufferSource(),e=o.createBuffer(1,1,44100);t.buffer=e;try{t.start(0,1)}catch{return!1}return!0},ju=o=>{const t=o.createBufferSource();t.start();try{t.stop()}catch{return!1}return!0},ui=o=>{const t=o.createOscillator();try{t.start(-1)}catch(e){return e instanceof RangeError}return!1},ar=o=>{const t=o.createBuffer(1,1,44100),e=o.createBufferSource();e.buffer=t,e.start(),e.stop();try{return e.stop(),!0}catch{return!1}},di=o=>{const t=o.createOscillator();try{t.stop(-1)}catch(e){return e instanceof RangeError}return!1},$u=o=>{const{port1:t,port2:e}=new MessageChannel;try{t.postMessage(o)}finally{t.close(),e.close()}},Gu=o=>{o.start=(t=>(e=0,s=0,n)=>{const i=o.buffer,r=i===null?s:Math.min(i.duration,s);i!==null&&r>i.duration-.5/o.context.sampleRate?t.call(o,e,0,0):t.call(o,e,r,n)})(o.start)},cr=(o,t)=>{const e=t.createGain();o.connect(e);const s=(n=>()=>{n.call(o,e),o.removeEventListener("ended",s)})(o.disconnect);o.addEventListener("ended",s),ds(o,e),o.stop=(n=>{let i=!1;return(r=0)=>{if(i)try{n.call(o,r)}catch{e.gain.setValueAtTime(0,r)}else n.call(o,r),i=!0}})(o.stop)},ps=(o,t)=>e=>{const s={value:o};return Object.defineProperties(e,{currentTarget:s,target:s}),typeof t=="function"?t.call(o,e):t.handleEvent.call(o,e)},Xu=pc(Ge),Hu=vc(Ge),Yu=Rl(_n),lr=new WeakMap,Qu=Yl(lr),ae=al(new Map,new WeakMap),ue=Du(),hr=kh(ae,fe),pi=Hl(Bt),Et=_u(Bt,pi,Ue),Zu=Cc(hr,ct,Et),at=Kl(yn),we=Kh(ue),it=mh(we),ur=new WeakMap,dr=zl(ps),Fs=Mh(ue),fi=uh(Fs),mi=dh(ue),pr=ph(ue),ks=Rh(ue),yt=Yc(fc(qo),_c(Xu,Hu,on,Yu,rn,Bt,Qu,As,ct,Ge,ve,Ue,Ks),ae,rh(Zn,rn,Bt,ct,Ts,ve),fe,vn,Ot,Sl(on,Zn,Bt,ct,Ts,at,ve,it),Dl(ur,Bt,ne),dr,at,fi,mi,pr,it,ks),Ku=Tc(yt,Zu,fe,hr,at,it),gi=new WeakSet,mo=Eh(ue),fr=bl(new Uint32Array(1)),yi=Fu(fr,fe),_i=Bu(fr),mr=Ec(gi,ae,Ot,mo,we,Su(mo),yi,_i),bn=bc(Ut),gr=vu(pi,Is,Ue),me=fl(gr),fs=Ah(bn,ae,Uu,Wu,ju,ui,ar,di,Gu,Ou(Ds),cr),ge=yu(Ql(Is),gr),Ju=Mc(me,fs,ct,ge,Et),ce=Qc(mc(zo),ur,oi,Zc,ac,cc,lc,hc,uc,Hn,Lo,Fs,rr),td=Ac(yt,Ju,ce,Tt,fs,at,it,ps),ed=Lc(yt,Vc,fe,Tt,Ih(Ut,Ds),at,it,Et),sd=rl(me,er,ct,ge,Et),Xe=wu(lr),nd=ol(yt,ce,sd,vn,er,at,it,Xe),Pe=Th(Ge,mi),id=Lu(Tt,Pe),De=Lh(Fs,id),od=hl(De,ct,Et),rd=ll(yt,od,De,at,it),ad=pl(Ns,ct,Et),cd=dl(yt,ad,Ns,at,it,qu),ld=zh(bn,fs,Ut,Pe),ms=qh(bn,ae,ld,ui,di),hd=vl(me,ms,ct,ge,Et),ud=_l(yt,ce,hd,ms,at,it,ps),yr=Uh(Ot,Ds),dd=Tl(yr,ct,Et),pd=wl(yt,dd,yr,at,it,Xe),fd=Il(me,sr,ct,ge,Et),md=Ml(yt,ce,fd,sr,at,it,Xe),_r=Wh(Ot),gd=Ll(me,_r,ct,ge,Et),yd=Ol(yt,ce,gd,_r,Ot,at,it,Xe),_d=Gl(me,Ut,ct,ge,Et),vd=$l(yt,ce,_d,Ut,at,it),bd=Xh(vn,Tt,Ps,Ot),xn=bu(ae,Ut,Ps,Mu(Ut,we)),xd=oh(fs,ct,we,Et,xn),wd=jh(bd),Td=nh(yt,wd,xd,at,it,Xe),Cd=qc(ce,De,ms,Ps,Ot,ir,it,Ds),vr=new WeakMap,kd=wh(ed,Cd,dr,it,vr,ps),br=Jh(bn,ae,ui,ar,di,cr),Ed=uu(me,br,ct,ge,Et),Sd=hu(yt,ce,br,Ed,at,it,ps),xr=gl(fs),Ad=ru(xr,Tt,Ut,or,Pe),wn=ou(xr,Tt,Ad,or,Pe,Fs,Ds),Md=eu(on,Tt,De,Ut,Ps,wn,Ot,rn,ir,Pe),wr=tu(Md),Id=fu(me,De,ms,Ut,wr,ct,we,ge,Et,xn),Rd=pu(yt,ce,wr,Id,at,it,Xe),Nd=su(fe),Pd=gu(Nd,at,new WeakSet,zu),Dd=iu(De,Ns,Ut,wn,Ot,Pe),Tr=nu(Dd,Ot),Fd=Eu(me,Tr,ct,ge,Et),Bd=ku(yt,ce,Tr,Fd,at,it),Od=Pu(wn,ct,Et),Ld=Nu(yt,Tt,wn,Od,at,it,Xe),Cr=gh(ue),vi=Ul(ue),kr=new WeakMap,Vd=Jl(kr,we),qd=Cr?yc(ae,Ot,ql(ue),vi,Wl(dc),at,Vd,it,ks,new WeakMap,new WeakMap,Au(ks,we),ue):void 0,zd=fh(fi,it),Ud=El(gi,ae,kl,Vl,new WeakSet,at,zd,sn,Cs,yi,_i),Er=nl(qd,Ku,mr,td,nd,rd,cd,ud,pd,Ud,md,yd,vd,Td,kd,Sd,Rd,Pd,Bd,Ld),Wd=yh(yt,Hh,at,it),jd=vh(yt,Yh,at,it),$d=bh(yt,Qh,at,it),Gd=Zh(Tt,it),Xd=xh(yt,Gd,at),Hd=Oc(Er,Tt,Ot,Iu,Wd,jd,$d,Xd,Fs),bi=th(vr),Yd=xc(bi),Sr=ml(fe),Qd=Nl(bi),Ar=Fl(fe),Mr=new WeakMap,Zd=Xl(Mr,ne),Kd=Oh(Sr,fe,Tt,De,Ns,ms,Ut,Ps,Ot,Ar,vi,Zd,Pe),Jd=Ph(Tt,Kd,Ut,Ot,Pe),tp=sl(me,Sr,fs,De,Ns,ms,Ut,Qd,Ar,vi,ct,ks,we,ge,Et,xn),ep=Zl(kr),sp=xu(Mr),go=Cr?Jc(Yd,yt,ce,tp,Jd,Bt,ep,at,it,ks,Vu,sp,$u,ps):void 0,np=Cl(Ot,we),ip=Tu(gi,ae,pi,bi,xn,sn,yi,_i),op=cu(Er,ae,Tt,np,ip),rp=ah(yn,fi),ap=ch(ii,mi),cp=lh(oi,pr),lp=hh(yn,it);function Xt(o){return o===void 0}function tt(o){return o!==void 0}function hp(o){return typeof o=="function"}function be(o){return typeof o=="number"}function ze(o){return Object.prototype.toString.call(o)==="[object Object]"&&o.constructor===Object}function up(o){return typeof o=="boolean"}function jt(o){return Array.isArray(o)}function xe(o){return typeof o=="string"}function Hs(o){return xe(o)&&/^([a-g]{1}(?:b|#|x|bb)?)(-?[0-9]+)/i.test(o)}function W(o,t){if(!o)throw new Error(t)}function Vt(o,t,e=1/0){if(!(t<=o&&o<=e))throw new RangeError(`Value must be within [${t}, ${e}], got: ${o}`)}function Ir(o){!o.isOffline&&o.state!=="running"&&Tn('The AudioContext is "suspended". Invoke Tone.start() from a user action to start the audio.')}let Rr=!1,yo=!1;function _o(o){Rr=o}function dp(o){Xt(o)&&Rr&&!yo&&(yo=!0,Tn("Events scheduled inside of scheduled callbacks should use the passed in scheduling time. See https://github.com/Tonejs/Tone.js/wiki/Accurate-Timing"))}let Nr=console;function pp(...o){Nr.log(...o)}function Tn(...o){Nr.warn(...o)}function fp(o){return new Hd(o)}function mp(o,t,e){return new op(o,t,e)}const Wt=typeof self=="object"?self:null,gp=Wt&&(Wt.hasOwnProperty("AudioContext")||Wt.hasOwnProperty("webkitAudioContext"));function yp(o,t,e){return W(tt(go),"AudioWorkletNode only works in a secure context (https or localhost)"),new(o instanceof(Wt==null?void 0:Wt.BaseAudioContext)?Wt==null?void 0:Wt.AudioWorkletNode:go)(o,t,e)}function le(o,t,e,s){var n=arguments.length,i=n<3?t:s===null?s=Object.getOwnPropertyDescriptor(t,e):s,r;if(typeof Reflect=="object"&&typeof Reflect.decorate=="function")i=Reflect.decorate(o,t,e,s);else for(var a=o.length-1;a>=0;a--)(r=o[a])&&(i=(n<3?r(i):n>3?r(t,e,i):r(t,e))||i);return n>3&&i&&Object.defineProperty(t,e,i),i}function gt(o,t,e,s){function n(i){return i instanceof e?i:new e(function(r){r(i)})}return new(e||(e=Promise))(function(i,r){function a(h){try{l(s.next(h))}catch(u){r(u)}}function c(h){try{l(s.throw(h))}catch(u){r(u)}}function l(h){h.done?i(h.value):n(h.value).then(a,c)}l((s=s.apply(o,t||[])).next())})}class _p{constructor(t,e,s,n){this._callback=t,this._type=e,this._minimumUpdateInterval=Math.max(128/(n||44100),.001),this.updateInterval=s,this._createClock()}_createWorker(){const t=new Blob([`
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
			`],{type:"text/javascript"}),e=URL.createObjectURL(t),s=new Worker(e);s.onmessage=this._callback.bind(this),this._worker=s}_createTimeout(){this._timeout=setTimeout(()=>{this._createTimeout(),this._callback()},this._updateInterval*1e3)}_createClock(){if(this._type==="worker")try{this._createWorker()}catch{this._type="timeout",this._createClock()}else this._type==="timeout"&&this._createTimeout()}_disposeClock(){this._timeout&&clearTimeout(this._timeout),this._worker&&(this._worker.terminate(),this._worker.onmessage=null)}get updateInterval(){return this._updateInterval}set updateInterval(t){var e;this._updateInterval=Math.max(t,this._minimumUpdateInterval),this._type==="worker"&&((e=this._worker)===null||e===void 0||e.postMessage(this._updateInterval*1e3))}get type(){return this._type}set type(t){this._disposeClock(),this._type=t,this._createClock()}dispose(){this._disposeClock()}}function We(o){return cp(o)}function Me(o){return ap(o)}function Js(o){return lp(o)}function ts(o){return rp(o)}function vp(o){return o instanceof mr}function bp(o,t){return o==="value"||We(t)||Me(t)||vp(t)}function Ht(o,...t){if(!t.length)return o;const e=t.shift();if(ze(o)&&ze(e))for(const s in e)bp(s,e[s])?o[s]=e[s]:ze(e[s])?(o[s]||Object.assign(o,{[s]:{}}),Ht(o[s],e[s])):Object.assign(o,{[s]:e[s]});return Ht(o,...t)}function xp(o,t){return o.length===t.length&&o.every((e,s)=>t[s]===e)}function D(o,t,e=[],s){const n={},i=Array.from(t);if(ze(i[0])&&s&&!Reflect.has(i[0],s)&&(Object.keys(i[0]).some(a=>Reflect.has(o,a))||(Ht(n,{[s]:i[0]}),e.splice(e.indexOf(s),1),i.shift())),i.length===1&&ze(i[0]))Ht(n,i[0]);else for(let r=0;r<e.length;r++)tt(i[r])&&(n[e[r]]=i[r]);return Ht(o,n)}function wp(o){return o.constructor.getDefaults()}function ns(o,t){return Xt(o)?t:o}function Mt(o,t){return t.forEach(e=>{Reflect.has(o,e)&&delete o[e]}),o}/**
 * Tone.js
 * @author Yotam Mann
 * @license http://opensource.org/licenses/MIT MIT License
 * @copyright 2014-2024 Yotam Mann
 */class Te{constructor(){this.debug=!1,this._wasDisposed=!1}static getDefaults(){return{}}log(...t){(this.debug||Wt&&this.toString()===Wt.TONE_DEBUG_CLASS)&&pp(this,...t)}dispose(){return this._wasDisposed=!0,this}get disposed(){return this._wasDisposed}toString(){return this.name}}Te.version=Oo;const xi=1e-6;function as(o,t){return o>t+xi}function si(o,t){return as(o,t)||te(o,t)}function hn(o,t){return o+xi<t}function te(o,t){return Math.abs(o-t)<xi}function Tp(o,t,e){return Math.max(Math.min(o,e),t)}class Yt extends Te{constructor(){super(),this.name="Timeline",this._timeline=[];const t=D(Yt.getDefaults(),arguments,["memory"]);this.memory=t.memory,this.increasing=t.increasing}static getDefaults(){return{memory:1/0,increasing:!1}}get length(){return this._timeline.length}add(t){if(W(Reflect.has(t,"time"),"Timeline: events must have a time attribute"),t.time=t.time.valueOf(),this.increasing&&this.length){const e=this._timeline[this.length-1];W(si(t.time,e.time),"The time must be greater than or equal to the last scheduled time"),this._timeline.push(t)}else{const e=this._search(t.time);this._timeline.splice(e+1,0,t)}if(this.length>this.memory){const e=this.length-this.memory;this._timeline.splice(0,e)}return this}remove(t){const e=this._timeline.indexOf(t);return e!==-1&&this._timeline.splice(e,1),this}get(t,e="time"){const s=this._search(t,e);return s!==-1?this._timeline[s]:null}peek(){return this._timeline[0]}shift(){return this._timeline.shift()}getAfter(t,e="time"){const s=this._search(t,e);return s+1<this._timeline.length?this._timeline[s+1]:null}getBefore(t){const e=this._timeline.length;if(e>0&&this._timeline[e-1].time<t)return this._timeline[e-1];const s=this._search(t);return s-1>=0?this._timeline[s-1]:null}cancel(t){if(this._timeline.length>1){let e=this._search(t);if(e>=0)if(te(this._timeline[e].time,t)){for(let s=e;s>=0&&te(this._timeline[s].time,t);s--)e=s;this._timeline=this._timeline.slice(0,e)}else this._timeline=this._timeline.slice(0,e+1);else this._timeline=[]}else this._timeline.length===1&&si(this._timeline[0].time,t)&&(this._timeline=[]);return this}cancelBefore(t){const e=this._search(t);return e>=0&&(this._timeline=this._timeline.slice(e+1)),this}previousEvent(t){const e=this._timeline.indexOf(t);return e>0?this._timeline[e-1]:null}_search(t,e="time"){if(this._timeline.length===0)return-1;let s=0;const n=this._timeline.length;let i=n;if(n>0&&this._timeline[n-1][e]<=t)return n-1;for(;s<i;){let r=Math.floor(s+(i-s)/2);const a=this._timeline[r],c=this._timeline[r+1];if(te(a[e],t)){for(let l=r;l<this._timeline.length;l++){const h=this._timeline[l];if(te(h[e],t))r=l;else break}return r}else{if(hn(a[e],t)&&as(c[e],t))return r;as(a[e],t)?i=r:s=r+1}}return-1}_iterate(t,e=0,s=this._timeline.length-1){this._timeline.slice(e,s+1).forEach(t)}forEach(t){return this._iterate(t),this}forEachBefore(t,e){const s=this._search(t);return s!==-1&&this._iterate(e,0,s),this}forEachAfter(t,e){const s=this._search(t);return this._iterate(e,s+1),this}forEachBetween(t,e,s){let n=this._search(t),i=this._search(e);return n!==-1&&i!==-1?(this._timeline[n].time!==t&&(n+=1),this._timeline[i].time===e&&(i-=1),this._iterate(s,n,i)):n===-1&&this._iterate(s,0,i),this}forEachFrom(t,e){let s=this._search(t);for(;s>=0&&this._timeline[s].time>=t;)s--;return this._iterate(e,s+1),this}forEachAtTime(t,e){const s=this._search(t);if(s!==-1&&te(this._timeline[s].time,t)){let n=s;for(let i=s;i>=0&&te(this._timeline[i].time,t);i--)n=i;this._iterate(i=>{e(i)},n,s)}return this}dispose(){return super.dispose(),this._timeline=[],this}}const Pr=[];function Cn(o){Pr.push(o)}function Cp(o){Pr.forEach(t=>t(o))}const Dr=[];function kn(o){Dr.push(o)}function kp(o){Dr.forEach(t=>t(o))}class Bs extends Te{constructor(){super(...arguments),this.name="Emitter"}on(t,e){return t.split(/\W+/).forEach(n=>{Xt(this._events)&&(this._events={}),this._events.hasOwnProperty(n)||(this._events[n]=[]),this._events[n].push(e)}),this}once(t,e){const s=(...n)=>{e(...n),this.off(t,s)};return this.on(t,s),this}off(t,e){return t.split(/\W+/).forEach(n=>{if(Xt(this._events)&&(this._events={}),this._events.hasOwnProperty(n))if(Xt(e))this._events[n]=[];else{const i=this._events[n];for(let r=i.length-1;r>=0;r--)i[r]===e&&i.splice(r,1)}}),this}emit(t,...e){if(this._events&&this._events.hasOwnProperty(t)){const s=this._events[t].slice(0);for(let n=0,i=s.length;n<i;n++)s[n].apply(this,e)}return this}static mixin(t){["on","once","off","emit"].forEach(e=>{const s=Object.getOwnPropertyDescriptor(Bs.prototype,e);Object.defineProperty(t.prototype,e,s)})}dispose(){return super.dispose(),this._events=void 0,this}}class Fr extends Bs{constructor(){super(...arguments),this.isOffline=!1}toJSON(){return{}}}class Os extends Fr{constructor(){var t,e;super(),this.name="Context",this._constants=new Map,this._timeouts=new Yt,this._timeoutIds=0,this._initialized=!1,this._closeStarted=!1,this.isOffline=!1,this._workletPromise=null;const s=D(Os.getDefaults(),arguments,["context"]);s.context?(this._context=s.context,this._latencyHint=((t=arguments[0])===null||t===void 0?void 0:t.latencyHint)||""):(this._context=fp({latencyHint:s.latencyHint}),this._latencyHint=s.latencyHint),this._ticker=new _p(this.emit.bind(this,"tick"),s.clockSource,s.updateInterval,this._context.sampleRate),this.on("tick",this._timeoutLoop.bind(this)),this._context.onstatechange=()=>{this.emit("statechange",this.state)},this[!((e=arguments[0])===null||e===void 0)&&e.hasOwnProperty("updateInterval")?"_lookAhead":"lookAhead"]=s.lookAhead}static getDefaults(){return{clockSource:"worker",latencyHint:"interactive",lookAhead:.1,updateInterval:.05}}initialize(){return this._initialized||(Cp(this),this._initialized=!0),this}createAnalyser(){return this._context.createAnalyser()}createOscillator(){return this._context.createOscillator()}createBufferSource(){return this._context.createBufferSource()}createBiquadFilter(){return this._context.createBiquadFilter()}createBuffer(t,e,s){return this._context.createBuffer(t,e,s)}createChannelMerger(t){return this._context.createChannelMerger(t)}createChannelSplitter(t){return this._context.createChannelSplitter(t)}createConstantSource(){return this._context.createConstantSource()}createConvolver(){return this._context.createConvolver()}createDelay(t){return this._context.createDelay(t)}createDynamicsCompressor(){return this._context.createDynamicsCompressor()}createGain(){return this._context.createGain()}createIIRFilter(t,e){return this._context.createIIRFilter(t,e)}createPanner(){return this._context.createPanner()}createPeriodicWave(t,e,s){return this._context.createPeriodicWave(t,e,s)}createStereoPanner(){return this._context.createStereoPanner()}createWaveShaper(){return this._context.createWaveShaper()}createMediaStreamSource(t){return W(ts(this._context),"Not available if OfflineAudioContext"),this._context.createMediaStreamSource(t)}createMediaElementSource(t){return W(ts(this._context),"Not available if OfflineAudioContext"),this._context.createMediaElementSource(t)}createMediaStreamDestination(){return W(ts(this._context),"Not available if OfflineAudioContext"),this._context.createMediaStreamDestination()}decodeAudioData(t){return this._context.decodeAudioData(t)}get currentTime(){return this._context.currentTime}get state(){return this._context.state}get sampleRate(){return this._context.sampleRate}get listener(){return this.initialize(),this._listener}set listener(t){W(!this._initialized,"The listener cannot be set after initialization."),this._listener=t}get transport(){return this.initialize(),this._transport}set transport(t){W(!this._initialized,"The transport cannot be set after initialization."),this._transport=t}get draw(){return this.initialize(),this._draw}set draw(t){W(!this._initialized,"Draw cannot be set after initialization."),this._draw=t}get destination(){return this.initialize(),this._destination}set destination(t){W(!this._initialized,"The destination cannot be set after initialization."),this._destination=t}createAudioWorkletNode(t,e){return yp(this.rawContext,t,e)}addAudioWorkletModule(t){return gt(this,void 0,void 0,function*(){W(tt(this.rawContext.audioWorklet),"AudioWorkletNode is only available in a secure context (https or localhost)"),this._workletPromise||(this._workletPromise=this.rawContext.audioWorklet.addModule(t)),yield this._workletPromise})}workletsAreReady(){return gt(this,void 0,void 0,function*(){(yield this._workletPromise)?this._workletPromise:Promise.resolve()})}get updateInterval(){return this._ticker.updateInterval}set updateInterval(t){this._ticker.updateInterval=t}get clockSource(){return this._ticker.type}set clockSource(t){this._ticker.type=t}get lookAhead(){return this._lookAhead}set lookAhead(t){this._lookAhead=t,this.updateInterval=t?t/2:.01}get latencyHint(){return this._latencyHint}get rawContext(){return this._context}now(){return this._context.currentTime+this._lookAhead}immediate(){return this._context.currentTime}resume(){return ts(this._context)?this._context.resume():Promise.resolve()}close(){return gt(this,void 0,void 0,function*(){ts(this._context)&&this.state!=="closed"&&!this._closeStarted&&(this._closeStarted=!0,yield this._context.close()),this._initialized&&kp(this)})}getConstant(t){if(this._constants.has(t))return this._constants.get(t);{const e=this._context.createBuffer(1,128,this._context.sampleRate),s=e.getChannelData(0);for(let i=0;i<s.length;i++)s[i]=t;const n=this._context.createBufferSource();return n.channelCount=1,n.channelCountMode="explicit",n.buffer=e,n.loop=!0,n.start(0),this._constants.set(t,n),n}}dispose(){return super.dispose(),this._ticker.dispose(),this._timeouts.dispose(),Object.keys(this._constants).map(t=>this._constants[t].disconnect()),this.close(),this}_timeoutLoop(){const t=this.now();this._timeouts.forEachBefore(t,e=>{e.callback(),this._timeouts.remove(e)})}setTimeout(t,e){this._timeoutIds++;const s=this.now();return this._timeouts.add({callback:t,id:this._timeoutIds,time:s+e}),this._timeoutIds}clearTimeout(t){return this._timeouts.forEach(e=>{e.id===t&&this._timeouts.remove(e)}),this}clearInterval(t){return this.clearTimeout(t)}setInterval(t,e){const s=++this._timeoutIds,n=()=>{const i=this.now();this._timeouts.add({callback:()=>{t(),n()},id:s,time:i+e})};return n(),s}}class Ep extends Fr{constructor(){super(...arguments),this.lookAhead=0,this.latencyHint=0,this.isOffline=!1}createAnalyser(){return{}}createOscillator(){return{}}createBufferSource(){return{}}createBiquadFilter(){return{}}createBuffer(t,e,s){return{}}createChannelMerger(t){return{}}createChannelSplitter(t){return{}}createConstantSource(){return{}}createConvolver(){return{}}createDelay(t){return{}}createDynamicsCompressor(){return{}}createGain(){return{}}createIIRFilter(t,e){return{}}createPanner(){return{}}createPeriodicWave(t,e,s){return{}}createStereoPanner(){return{}}createWaveShaper(){return{}}createMediaStreamSource(t){return{}}createMediaElementSource(t){return{}}createMediaStreamDestination(){return{}}decodeAudioData(t){return Promise.resolve({})}createAudioWorkletNode(t,e){return{}}get rawContext(){return{}}addAudioWorkletModule(t){return gt(this,void 0,void 0,function*(){return Promise.resolve()})}resume(){return Promise.resolve()}setTimeout(t,e){return 0}clearTimeout(t){return this}setInterval(t,e){return 0}clearInterval(t){return this}getConstant(t){return{}}get currentTime(){return 0}get state(){return{}}get sampleRate(){return 0}get listener(){return{}}get transport(){return{}}get draw(){return{}}set draw(t){}get destination(){return{}}set destination(t){}now(){return 0}immediate(){return 0}}function Q(o,t){jt(t)?t.forEach(e=>Q(o,e)):Object.defineProperty(o,t,{enumerable:!0,writable:!1})}function wi(o,t){jt(t)?t.forEach(e=>wi(o,e)):Object.defineProperty(o,t,{writable:!0})}const nt=()=>{};class rt extends Te{constructor(){super(),this.name="ToneAudioBuffer",this.onload=nt;const t=D(rt.getDefaults(),arguments,["url","onload","onerror"]);this.reverse=t.reverse,this.onload=t.onload,xe(t.url)?this.load(t.url).catch(t.onerror):t.url&&this.set(t.url)}static getDefaults(){return{onerror:nt,onload:nt,reverse:!1}}get sampleRate(){return this._buffer?this._buffer.sampleRate:It().sampleRate}set(t){return t instanceof rt?t.loaded?this._buffer=t.get():t.onload=()=>{this.set(t),this.onload(this)}:this._buffer=t,this._reversed&&this._reverse(),this}get(){return this._buffer}load(t){return gt(this,void 0,void 0,function*(){const e=rt.load(t).then(s=>{this.set(s),this.onload(this)});rt.downloads.push(e);try{yield e}finally{const s=rt.downloads.indexOf(e);rt.downloads.splice(s,1)}return this})}dispose(){return super.dispose(),this._buffer=void 0,this}fromArray(t){const e=jt(t)&&t[0].length>0,s=e?t.length:1,n=e?t[0].length:t.length,i=It(),r=i.createBuffer(s,n,i.sampleRate),a=!e&&s===1?[t]:t;for(let c=0;c<s;c++)r.copyToChannel(a[c],c);return this._buffer=r,this}toMono(t){if(be(t))this.fromArray(this.toArray(t));else{let e=new Float32Array(this.length);const s=this.numberOfChannels;for(let n=0;n<s;n++){const i=this.toArray(n);for(let r=0;r<i.length;r++)e[r]+=i[r]}e=e.map(n=>n/s),this.fromArray(e)}return this}toArray(t){if(be(t))return this.getChannelData(t);if(this.numberOfChannels===1)return this.toArray(0);{const e=[];for(let s=0;s<this.numberOfChannels;s++)e[s]=this.getChannelData(s);return e}}getChannelData(t){return this._buffer?this._buffer.getChannelData(t):new Float32Array(0)}slice(t,e=this.duration){W(this.loaded,"Buffer is not loaded");const s=Math.floor(t*this.sampleRate),n=Math.floor(e*this.sampleRate);W(s<n,"The start time must be less than the end time");const i=n-s,r=It().createBuffer(this.numberOfChannels,i,this.sampleRate);for(let a=0;a<this.numberOfChannels;a++)r.copyToChannel(this.getChannelData(a).subarray(s,n),a);return new rt(r)}_reverse(){if(this.loaded)for(let t=0;t<this.numberOfChannels;t++)this.getChannelData(t).reverse();return this}get loaded(){return this.length>0}get duration(){return this._buffer?this._buffer.duration:0}get length(){return this._buffer?this._buffer.length:0}get numberOfChannels(){return this._buffer?this._buffer.numberOfChannels:0}get reverse(){return this._reversed}set reverse(t){this._reversed!==t&&(this._reversed=t,this._reverse())}static fromArray(t){return new rt().fromArray(t)}static fromUrl(t){return gt(this,void 0,void 0,function*(){return yield new rt().load(t)})}static load(t){return gt(this,void 0,void 0,function*(){const e=rt.baseUrl===""||rt.baseUrl.endsWith("/")?rt.baseUrl:rt.baseUrl+"/",s=yield fetch(e+t);if(!s.ok)throw new Error(`could not load url: ${t}`);const n=yield s.arrayBuffer();return yield It().decodeAudioData(n)})}static supportsType(t){const e=t.split("."),s=e[e.length-1];return document.createElement("audio").canPlayType("audio/"+s)!==""}static loaded(){return gt(this,void 0,void 0,function*(){for(yield Promise.resolve();rt.downloads.length;)yield rt.downloads[0]})}}rt.baseUrl="";rt.downloads=[];class En extends Os{constructor(){super({clockSource:"offline",context:Js(arguments[0])?arguments[0]:mp(arguments[0],arguments[1]*arguments[2],arguments[2]),lookAhead:0,updateInterval:Js(arguments[0])?128/arguments[0].sampleRate:128/arguments[2]}),this.name="OfflineContext",this._currentTime=0,this.isOffline=!0,this._duration=Js(arguments[0])?arguments[0].length/arguments[0].sampleRate:arguments[1]}now(){return this._currentTime}get currentTime(){return this._currentTime}_renderClock(t){return gt(this,void 0,void 0,function*(){let e=0;for(;this._duration-this._currentTime>=0;){this.emit("tick"),this._currentTime+=128/this.sampleRate,e++;const s=Math.floor(this.sampleRate/128);t&&e%s===0&&(yield new Promise(n=>setTimeout(n,1)))}})}render(){return gt(this,arguments,void 0,function*(t=!0){yield this.workletsAreReady(),yield this._renderClock(t);const e=yield this._context.startRendering();return new rt(e)})}close(){return Promise.resolve()}}const Br=new Ep;let Ve=Br;function It(){return Ve===Br&&gp&&Sp(new Os),Ve}function Sp(o,t=!1){t&&Ve.dispose(),ts(o)?Ve=new Os(o):Js(o)?Ve=new En(o):Ve=o}function Ap(){return Ve.resume()}if(Wt&&!Wt.TONE_SILENCE_LOGGING){const t=` * Tone.js v${Oo} * `;console.log(`%c${t}`,"background: #000; color: #fff")}function Or(o){return Math.pow(10,o/20)}function Mp(o){return 20*(Math.log(o)/Math.LN10)}function Lr(o){return Math.pow(2,o/12)}let Sn=440;function Ip(){return Sn}function Rp(o){Sn=o}function qe(o){return Math.round(Vr(o))}function Vr(o){return 69+12*Math.log2(o/Sn)}function qr(o){return Sn*Math.pow(2,(o-69)/12)}class Ti extends Te{constructor(t,e,s){super(),this.defaultUnits="s",this._val=e,this._units=s,this.context=t,this._expressions=this._getExpressions()}_getExpressions(){return{hz:{method:t=>this._frequencyToUnits(parseFloat(t)),regexp:/^(\d+(?:\.\d+)?)hz$/i},i:{method:t=>this._ticksToUnits(parseInt(t,10)),regexp:/^(\d+)i$/i},m:{method:t=>this._beatsToUnits(parseInt(t,10)*this._getTimeSignature()),regexp:/^(\d+)m$/i},n:{method:(t,e)=>{const s=parseInt(t,10),n=e==="."?1.5:1;return s===1?this._beatsToUnits(this._getTimeSignature())*n:this._beatsToUnits(4/s)*n},regexp:/^(\d+)n(\.?)$/i},number:{method:t=>this._expressions[this.defaultUnits].method.call(this,t),regexp:/^(\d+(?:\.\d+)?)$/},s:{method:t=>this._secondsToUnits(parseFloat(t)),regexp:/^(\d+(?:\.\d+)?)s$/},samples:{method:t=>parseInt(t,10)/this.context.sampleRate,regexp:/^(\d+)samples$/},t:{method:t=>{const e=parseInt(t,10);return this._beatsToUnits(8/(Math.floor(e)*3))},regexp:/^(\d+)t$/i},tr:{method:(t,e,s)=>{let n=0;return t&&t!=="0"&&(n+=this._beatsToUnits(this._getTimeSignature()*parseFloat(t))),e&&e!=="0"&&(n+=this._beatsToUnits(parseFloat(e))),s&&s!=="0"&&(n+=this._beatsToUnits(parseFloat(s)/4)),n},regexp:/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):?(\d+(?:\.\d+)?)?$/}}}valueOf(){if(this._val instanceof Ti&&this.fromType(this._val),Xt(this._val))return this._noArg();if(xe(this._val)&&Xt(this._units)){for(const t in this._expressions)if(this._expressions[t].regexp.test(this._val.trim())){this._units=t;break}}else if(ze(this._val)){let t=0;for(const e in this._val)if(tt(this._val[e])){const s=this._val[e],n=new this.constructor(this.context,e).valueOf()*s;t+=n}return t}if(tt(this._units)){const t=this._expressions[this._units],e=this._val.toString().trim().match(t.regexp);return e?t.method.apply(this,e.slice(1)):t.method.call(this,this._val)}else return xe(this._val)?parseFloat(this._val):this._val}_frequencyToUnits(t){return 1/t}_beatsToUnits(t){return 60/this._getBpm()*t}_secondsToUnits(t){return t}_ticksToUnits(t){return t*this._beatsToUnits(1)/this._getPPQ()}_noArg(){return this._now()}_getBpm(){return this.context.transport.bpm.value}_getTimeSignature(){return this.context.transport.timeSignature}_getPPQ(){return this.context.transport.PPQ}fromType(t){switch(this._units=void 0,this.defaultUnits){case"s":this._val=t.toSeconds();break;case"i":this._val=t.toTicks();break;case"hz":this._val=t.toFrequency();break;case"midi":this._val=t.toMidi();break}return this}toFrequency(){return 1/this.toSeconds()}toSamples(){return this.toSeconds()*this.context.sampleRate}toMilliseconds(){return this.toSeconds()*1e3}}class se extends Ti{constructor(){super(...arguments),this.name="TimeClass"}_getExpressions(){return Object.assign(super._getExpressions(),{now:{method:t=>this._now()+new this.constructor(this.context,t).valueOf(),regexp:/^\+(.+)/},quantize:{method:t=>{const e=new se(this.context,t).valueOf();return this._secondsToUnits(this.context.transport.nextSubdivision(e))},regexp:/^@(.+)/}})}quantize(t,e=1){const s=new this.constructor(this.context,t).valueOf(),n=this.valueOf(),a=Math.round(n/s)*s-n;return n+a*e}toNotation(){const t=this.toSeconds(),e=["1m"];for(let i=1;i<9;i++){const r=Math.pow(2,i);e.push(r+"n."),e.push(r+"n"),e.push(r+"t")}e.push("0");let s=e[0],n=new se(this.context,e[0]).toSeconds();return e.forEach(i=>{const r=new se(this.context,i).toSeconds();Math.abs(r-t)<Math.abs(n-t)&&(s=i,n=r)}),s}toBarsBeatsSixteenths(){const t=this._beatsToUnits(1);let e=this.valueOf()/t;e=parseFloat(e.toFixed(4));const s=Math.floor(e/this._getTimeSignature());let n=e%1*4;e=Math.floor(e)%this._getTimeSignature();const i=n.toString();return i.length>3&&(n=parseFloat(parseFloat(i).toFixed(3))),[s,e,n].join(":")}toTicks(){const t=this._beatsToUnits(1);return this.valueOf()/t*this._getPPQ()}toSeconds(){return this.valueOf()}toMidi(){return qe(this.toFrequency())}_now(){return this.context.now()}}class qt extends se{constructor(){super(...arguments),this.name="Frequency",this.defaultUnits="hz"}static get A4(){return Ip()}static set A4(t){Rp(t)}_getExpressions(){return Object.assign({},super._getExpressions(),{midi:{regexp:/^(\d+(?:\.\d+)?midi)/,method(t){return this.defaultUnits==="midi"?t:qt.mtof(t)}},note:{regexp:/^([a-g]{1}(?:b|#|##|x|bb|###|#x|x#|bbb)?)(-?[0-9]+)/i,method(t,e){const n=Np[t.toLowerCase()]+(parseInt(e,10)+1)*12;return this.defaultUnits==="midi"?n:qt.mtof(n)}},tr:{regexp:/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):?(\d+(?:\.\d+)?)?/,method(t,e,s){let n=1;return t&&t!=="0"&&(n*=this._beatsToUnits(this._getTimeSignature()*parseFloat(t))),e&&e!=="0"&&(n*=this._beatsToUnits(parseFloat(e))),s&&s!=="0"&&(n*=this._beatsToUnits(parseFloat(s)/4)),n}}})}transpose(t){return new qt(this.context,this.valueOf()*Lr(t))}harmonize(t){return t.map(e=>this.transpose(e))}toMidi(){return qe(this.valueOf())}toNote(){const t=this.toFrequency(),e=Math.log2(t/qt.A4);let s=Math.round(12*e)+57;const n=Math.floor(s/12);return n<0&&(s+=-12*n),Pp[s%12]+n.toString()}toSeconds(){return 1/super.toSeconds()}toTicks(){const t=this._beatsToUnits(1),e=this.valueOf()/t;return Math.floor(e*this._getPPQ())}_noArg(){return 0}_frequencyToUnits(t){return t}_ticksToUnits(t){return 1/(t*60/(this._getBpm()*this._getPPQ()))}_beatsToUnits(t){return 1/super._beatsToUnits(t)}_secondsToUnits(t){return 1/t}static mtof(t){return qr(t)}static ftom(t){return qe(t)}}const Np={cbbb:-3,cbb:-2,cb:-1,c:0,"c#":1,cx:2,"c##":2,"c###":3,"cx#":3,"c#x":3,dbbb:-1,dbb:0,db:1,d:2,"d#":3,dx:4,"d##":4,"d###":5,"dx#":5,"d#x":5,ebbb:1,ebb:2,eb:3,e:4,"e#":5,ex:6,"e##":6,"e###":7,"ex#":7,"e#x":7,fbbb:2,fbb:3,fb:4,f:5,"f#":6,fx:7,"f##":7,"f###":8,"fx#":8,"f#x":8,gbbb:4,gbb:5,gb:6,g:7,"g#":8,gx:9,"g##":9,"g###":10,"gx#":10,"g#x":10,abbb:6,abb:7,ab:8,a:9,"a#":10,ax:11,"a##":11,"a###":12,"ax#":12,"a#x":12,bbbb:8,bbb:9,bb:10,b:11,"b#":12,bx:13,"b##":13,"b###":14,"bx#":14,"b#x":14},Pp=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function Dp(o,t){return new qt(It(),o,t)}class bs extends se{constructor(){super(...arguments),this.name="TransportTime"}_now(){return this.context.transport.seconds}}class zt extends Te{constructor(){super();const t=D(zt.getDefaults(),arguments,["context"]);this.defaultContext?this.context=this.defaultContext:this.context=t.context}static getDefaults(){return{context:It()}}now(){return this.context.currentTime+this.context.lookAhead}immediate(){return this.context.currentTime}get sampleTime(){return 1/this.context.sampleRate}get blockTime(){return 128/this.context.sampleRate}toSeconds(t){return dp(t),new se(this.context,t).toSeconds()}toFrequency(t){return new qt(this.context,t).toFrequency()}toTicks(t){return new bs(this.context,t).toTicks()}_getPartialProperties(t){const e=this.get();return Object.keys(e).forEach(s=>{Xt(t[s])&&delete e[s]}),e}get(){const t=wp(this);return Object.keys(t).forEach(e=>{if(Reflect.has(this,e)){const s=this[e];tt(s)&&tt(s.value)&&tt(s.setValueAtTime)?t[e]=s.value:s instanceof zt?t[e]=s._getPartialProperties(t[e]):jt(s)||be(s)||xe(s)||up(s)?t[e]=s:delete t[e]}}),t}set(t){return Object.keys(t).forEach(e=>{Reflect.has(this,e)&&tt(this[e])&&(this[e]&&tt(this[e].value)&&tt(this[e].setValueAtTime)?this[e].value!==t[e]&&(this[e].value=t[e]):this[e]instanceof zt?this[e].set(t[e]):this[e]=t[e])}),this}}class Ci extends Yt{constructor(t="stopped"){super(),this.name="StateTimeline",this._initial=t,this.setStateAtTime(this._initial,0)}getValueAtTime(t){const e=this.get(t);return e!==null?e.state:this._initial}setStateAtTime(t,e,s){return Vt(e,0),this.add(Object.assign({},s,{state:t,time:e})),this}getLastState(t,e){const s=this._search(e);for(let n=s;n>=0;n--){const i=this._timeline[n];if(i.state===t)return i}}getNextState(t,e){const s=this._search(e);if(s!==-1)for(let n=s;n<this._timeline.length;n++){const i=this._timeline[n];if(i.state===t)return i}}}class K extends zt{constructor(){const t=D(K.getDefaults(),arguments,["param","units","convert"]);for(super(t),this.name="Param",this.overridden=!1,this._minOutput=1e-7,W(tt(t.param)&&(We(t.param)||t.param instanceof K),"param must be an AudioParam");!We(t.param);)t.param=t.param._param;this._swappable=tt(t.swappable)?t.swappable:!1,this._swappable?(this.input=this.context.createGain(),this._param=t.param,this.input.connect(this._param)):this._param=this.input=t.param,this._events=new Yt(1e3),this._initialValue=this._param.defaultValue,this.units=t.units,this.convert=t.convert,this._minValue=t.minValue,this._maxValue=t.maxValue,tt(t.value)&&t.value!==this._toType(this._initialValue)&&this.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(zt.getDefaults(),{convert:!0,units:"number"})}get value(){const t=this.now();return this.getValueAtTime(t)}set value(t){this.cancelScheduledValues(this.now()),this.setValueAtTime(t,this.now())}get minValue(){return tt(this._minValue)?this._minValue:this.units==="time"||this.units==="frequency"||this.units==="normalRange"||this.units==="positive"||this.units==="transportTime"||this.units==="ticks"||this.units==="bpm"||this.units==="hertz"||this.units==="samples"?0:this.units==="audioRange"?-1:this.units==="decibels"?-1/0:this._param.minValue}get maxValue(){return tt(this._maxValue)?this._maxValue:this.units==="normalRange"||this.units==="audioRange"?1:this._param.maxValue}_is(t,e){return this.units===e}_assertRange(t){return tt(this.maxValue)&&tt(this.minValue)&&Vt(t,this._fromType(this.minValue),this._fromType(this.maxValue)),t}_fromType(t){return this.convert&&!this.overridden?this._is(t,"time")?this.toSeconds(t):this._is(t,"decibels")?Or(t):this._is(t,"frequency")?this.toFrequency(t):t:this.overridden?0:t}_toType(t){return this.convert&&this.units==="decibels"?Mp(t):t}setValueAtTime(t,e){const s=this.toSeconds(e),n=this._fromType(t);return W(isFinite(n)&&isFinite(s),`Invalid argument(s) to setValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._assertRange(n),this.log(this.units,"setValueAtTime",t,s),this._events.add({time:s,type:"setValueAtTime",value:n}),this._param.setValueAtTime(n,s),this}getValueAtTime(t){const e=Math.max(this.toSeconds(t),0),s=this._events.getAfter(e),n=this._events.get(e);let i=this._initialValue;if(n===null)i=this._initialValue;else if(n.type==="setTargetAtTime"&&(s===null||s.type==="setValueAtTime")){const r=this._events.getBefore(n.time);let a;r===null?a=this._initialValue:a=r.value,n.type==="setTargetAtTime"&&(i=this._exponentialApproach(n.time,a,n.value,n.constant,e))}else if(s===null)i=n.value;else if(s.type==="linearRampToValueAtTime"||s.type==="exponentialRampToValueAtTime"){let r=n.value;if(n.type==="setTargetAtTime"){const a=this._events.getBefore(n.time);a===null?r=this._initialValue:r=a.value}s.type==="linearRampToValueAtTime"?i=this._linearInterpolate(n.time,r,s.time,s.value,e):i=this._exponentialInterpolate(n.time,r,s.time,s.value,e)}else i=n.value;return this._toType(i)}setRampPoint(t){t=this.toSeconds(t);let e=this.getValueAtTime(t);return this.cancelAndHoldAtTime(t),this._fromType(e)===0&&(e=this._toType(this._minOutput)),this.setValueAtTime(e,t),this}linearRampToValueAtTime(t,e){const s=this._fromType(t),n=this.toSeconds(e);return W(isFinite(s)&&isFinite(n),`Invalid argument(s) to linearRampToValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._assertRange(s),this._events.add({time:n,type:"linearRampToValueAtTime",value:s}),this.log(this.units,"linearRampToValueAtTime",t,n),this._param.linearRampToValueAtTime(s,n),this}exponentialRampToValueAtTime(t,e){let s=this._fromType(t);s=te(s,0)?this._minOutput:s,this._assertRange(s);const n=this.toSeconds(e);return W(isFinite(s)&&isFinite(n),`Invalid argument(s) to exponentialRampToValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._events.add({time:n,type:"exponentialRampToValueAtTime",value:s}),this.log(this.units,"exponentialRampToValueAtTime",t,n),this._param.exponentialRampToValueAtTime(s,n),this}exponentialRampTo(t,e,s){return s=this.toSeconds(s),this.setRampPoint(s),this.exponentialRampToValueAtTime(t,s+this.toSeconds(e)),this}linearRampTo(t,e,s){return s=this.toSeconds(s),this.setRampPoint(s),this.linearRampToValueAtTime(t,s+this.toSeconds(e)),this}targetRampTo(t,e,s){return s=this.toSeconds(s),this.setRampPoint(s),this.exponentialApproachValueAtTime(t,s,e),this}exponentialApproachValueAtTime(t,e,s){e=this.toSeconds(e),s=this.toSeconds(s);const n=Math.log(s+1)/Math.log(200);return this.setTargetAtTime(t,e,n),this.cancelAndHoldAtTime(e+s*.9),this.linearRampToValueAtTime(t,e+s),this}setTargetAtTime(t,e,s){const n=this._fromType(t);W(isFinite(s)&&s>0,"timeConstant must be a number greater than 0");const i=this.toSeconds(e);return this._assertRange(n),W(isFinite(n)&&isFinite(i),`Invalid argument(s) to setTargetAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._events.add({constant:s,time:i,type:"setTargetAtTime",value:n}),this.log(this.units,"setTargetAtTime",t,i,s),this._param.setTargetAtTime(n,i,s),this}setValueCurveAtTime(t,e,s,n=1){s=this.toSeconds(s),e=this.toSeconds(e);const i=this._fromType(t[0])*n;this.setValueAtTime(this._toType(i),e);const r=s/(t.length-1);for(let a=1;a<t.length;a++){const c=this._fromType(t[a])*n;this.linearRampToValueAtTime(this._toType(c),e+a*r)}return this}cancelScheduledValues(t){const e=this.toSeconds(t);return W(isFinite(e),`Invalid argument to cancelScheduledValues: ${JSON.stringify(t)}`),this._events.cancel(e),this._param.cancelScheduledValues(e),this.log(this.units,"cancelScheduledValues",e),this}cancelAndHoldAtTime(t){const e=this.toSeconds(t),s=this._fromType(this.getValueAtTime(e));W(isFinite(e),`Invalid argument to cancelAndHoldAtTime: ${JSON.stringify(t)}`),this.log(this.units,"cancelAndHoldAtTime",e,"value="+s);const n=this._events.get(e),i=this._events.getAfter(e);return n&&te(n.time,e)?i?(this._param.cancelScheduledValues(i.time),this._events.cancel(i.time)):(this._param.cancelAndHoldAtTime(e),this._events.cancel(e+this.sampleTime)):i&&(this._param.cancelScheduledValues(i.time),this._events.cancel(i.time),i.type==="linearRampToValueAtTime"?this.linearRampToValueAtTime(this._toType(s),e):i.type==="exponentialRampToValueAtTime"&&this.exponentialRampToValueAtTime(this._toType(s),e)),this._events.add({time:e,type:"setValueAtTime",value:s}),this._param.setValueAtTime(s,e),this}rampTo(t,e=.1,s){return this.units==="frequency"||this.units==="bpm"||this.units==="decibels"?this.exponentialRampTo(t,e,s):this.linearRampTo(t,e,s),this}apply(t){const e=this.context.currentTime;t.setValueAtTime(this.getValueAtTime(e),e);const s=this._events.get(e);if(s&&s.type==="setTargetAtTime"){const n=this._events.getAfter(s.time),i=n?n.time:e+2,r=(i-e)/10;for(let a=e;a<i;a+=r)t.linearRampToValueAtTime(this.getValueAtTime(a),a)}return this._events.forEachAfter(this.context.currentTime,n=>{n.type==="cancelScheduledValues"?t.cancelScheduledValues(n.time):n.type==="setTargetAtTime"?t.setTargetAtTime(n.value,n.time,n.constant):t[n.type](n.value,n.time)}),this}setParam(t){W(this._swappable,"The Param must be assigned as 'swappable' in the constructor");const e=this.input;return e.disconnect(this._param),this.apply(t),this._param=t,e.connect(this._param),this}dispose(){return super.dispose(),this._events.dispose(),this}get defaultValue(){return this._toType(this._param.defaultValue)}_exponentialApproach(t,e,s,n,i){return s+(e-s)*Math.exp(-(i-t)/n)}_linearInterpolate(t,e,s,n,i){return e+(n-e)*((i-t)/(s-t))}_exponentialInterpolate(t,e,s,n,i){return e*Math.pow(n/e,(i-t)/(s-t))}}class B extends zt{constructor(){super(...arguments),this._internalChannels=[]}get numberOfInputs(){return tt(this.input)?We(this.input)||this.input instanceof K?1:this.input.numberOfInputs:0}get numberOfOutputs(){return tt(this.output)?this.output.numberOfOutputs:0}_isAudioNode(t){return tt(t)&&(t instanceof B||Me(t))}_getInternalNodes(){const t=this._internalChannels.slice(0);return this._isAudioNode(this.input)&&t.push(this.input),this._isAudioNode(this.output)&&this.input!==this.output&&t.push(this.output),t}_setChannelProperties(t){this._getInternalNodes().forEach(s=>{s.channelCount=t.channelCount,s.channelCountMode=t.channelCountMode,s.channelInterpretation=t.channelInterpretation})}_getChannelProperties(){const t=this._getInternalNodes();W(t.length>0,"ToneAudioNode does not have any internal nodes");const e=t[0];return{channelCount:e.channelCount,channelCountMode:e.channelCountMode,channelInterpretation:e.channelInterpretation}}get channelCount(){return this._getChannelProperties().channelCount}set channelCount(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelCount:t}))}get channelCountMode(){return this._getChannelProperties().channelCountMode}set channelCountMode(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelCountMode:t}))}get channelInterpretation(){return this._getChannelProperties().channelInterpretation}set channelInterpretation(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelInterpretation:t}))}connect(t,e=0,s=0){return ie(this,t,e,s),this}toDestination(){return this.connect(this.context.destination),this}toMaster(){return Tn("toMaster() has been renamed toDestination()"),this.toDestination()}disconnect(t,e=0,s=0){return zr(this,t,e,s),this}chain(...t){return Ie(this,...t),this}fan(...t){return t.forEach(e=>this.connect(e)),this}dispose(){return super.dispose(),tt(this.input)&&(this.input instanceof B?this.input.dispose():Me(this.input)&&this.input.disconnect()),tt(this.output)&&(this.output instanceof B?this.output.dispose():Me(this.output)&&this.output.disconnect()),this._internalChannels=[],this}}function Ie(...o){const t=o.shift();o.reduce((e,s)=>(e instanceof B?e.connect(s):Me(e)&&ie(e,s),s),t)}function ie(o,t,e=0,s=0){for(W(tt(o),"Cannot connect from undefined node"),W(tt(t),"Cannot connect to undefined node"),(t instanceof B||Me(t))&&W(t.numberOfInputs>0,"Cannot connect to node with no inputs"),W(o.numberOfOutputs>0,"Cannot connect from node with no outputs");t instanceof B||t instanceof K;)tt(t.input)&&(t=t.input);for(;o instanceof B;)tt(o.output)&&(o=o.output);We(t)?o.connect(t,e):o.connect(t,e,s)}function zr(o,t,e=0,s=0){if(tt(t))for(;t instanceof B;)t=t.input;for(;!Me(o);)tt(o.output)&&(o=o.output);We(t)?o.disconnect(t,e):Me(t)?o.disconnect(t,e,s):o.disconnect()}class Y extends B{constructor(){const t=D(Y.getDefaults(),arguments,["gain","units"]);super(t),this.name="Gain",this._gainNode=this.context.createGain(),this.input=this._gainNode,this.output=this._gainNode,this.gain=new K({context:this.context,convert:t.convert,param:this._gainNode.gain,units:t.units,value:t.gain,minValue:t.minValue,maxValue:t.maxValue}),Q(this,"gain")}static getDefaults(){return Object.assign(B.getDefaults(),{convert:!0,gain:1,units:"gain"})}dispose(){return super.dispose(),this._gainNode.disconnect(),this.gain.dispose(),this}}class cs extends B{constructor(t){super(t),this.onended=nt,this._startTime=-1,this._stopTime=-1,this._timeout=-1,this.output=new Y({context:this.context,gain:0}),this._gainNode=this.output,this.getStateAtTime=function(e){const s=this.toSeconds(e);return this._startTime!==-1&&s>=this._startTime&&(this._stopTime===-1||s<=this._stopTime)?"started":"stopped"},this._fadeIn=t.fadeIn,this._fadeOut=t.fadeOut,this._curve=t.curve,this.onended=t.onended}static getDefaults(){return Object.assign(B.getDefaults(),{curve:"linear",fadeIn:0,fadeOut:0,onended:nt})}_startGain(t,e=1){W(this._startTime===-1,"Source cannot be started more than once");const s=this.toSeconds(this._fadeIn);return this._startTime=t+s,this._startTime=Math.max(this._startTime,this.context.currentTime),s>0?(this._gainNode.gain.setValueAtTime(0,t),this._curve==="linear"?this._gainNode.gain.linearRampToValueAtTime(e,t+s):this._gainNode.gain.exponentialApproachValueAtTime(e,t,s)):this._gainNode.gain.setValueAtTime(e,t),this}stop(t){return this.log("stop",t),this._stopGain(this.toSeconds(t)),this}_stopGain(t){W(this._startTime!==-1,"'start' must be called before 'stop'"),this.cancelStop();const e=this.toSeconds(this._fadeOut);return this._stopTime=this.toSeconds(t)+e,this._stopTime=Math.max(this._stopTime,this.now()),e>0?this._curve==="linear"?this._gainNode.gain.linearRampTo(0,e,t):this._gainNode.gain.targetRampTo(0,e,t):(this._gainNode.gain.cancelAndHoldAtTime(t),this._gainNode.gain.setValueAtTime(0,t)),this.context.clearTimeout(this._timeout),this._timeout=this.context.setTimeout(()=>{const s=this._curve==="exponential"?e*2:0;this._stopSource(this.now()+s),this._onended()},this._stopTime-this.context.currentTime),this}_onended(){if(this.onended!==nt&&(this.onended(this),this.onended=nt,!this.context.isOffline)){const t=()=>this.dispose();typeof requestIdleCallback<"u"?requestIdleCallback(t):setTimeout(t,10)}}get state(){return this.getStateAtTime(this.now())}cancelStop(){return this.log("cancelStop"),W(this._startTime!==-1,"Source is not started"),this._gainNode.gain.cancelScheduledValues(this._startTime+this.sampleTime),this.context.clearTimeout(this._timeout),this._stopTime=-1,this}dispose(){return super.dispose(),this._gainNode.dispose(),this.onended=nt,this}}class ki extends cs{constructor(){const t=D(ki.getDefaults(),arguments,["offset"]);super(t),this.name="ToneConstantSource",this._source=this.context.createConstantSource(),ie(this._source,this._gainNode),this.offset=new K({context:this.context,convert:t.convert,param:this._source.offset,units:t.units,value:t.offset,minValue:t.minValue,maxValue:t.maxValue})}static getDefaults(){return Object.assign(cs.getDefaults(),{convert:!0,offset:1,units:"number"})}start(t){const e=this.toSeconds(t);return this.log("start",e),this._startGain(e),this._source.start(e),this}_stopSource(t){this._source.stop(t)}dispose(){return super.dispose(),this.state==="started"&&this.stop(),this._source.disconnect(),this.offset.dispose(),this}}class J extends B{constructor(){const t=D(J.getDefaults(),arguments,["value","units"]);super(t),this.name="Signal",this.override=!0,this.output=this._constantSource=new ki({context:this.context,convert:t.convert,offset:t.value,units:t.units,minValue:t.minValue,maxValue:t.maxValue}),this._constantSource.start(0),this.input=this._param=this._constantSource.offset}static getDefaults(){return Object.assign(B.getDefaults(),{convert:!0,units:"number",value:0})}connect(t,e=0,s=0){return An(this,t,e,s),this}dispose(){return super.dispose(),this._param.dispose(),this._constantSource.dispose(),this}setValueAtTime(t,e){return this._param.setValueAtTime(t,e),this}getValueAtTime(t){return this._param.getValueAtTime(t)}setRampPoint(t){return this._param.setRampPoint(t),this}linearRampToValueAtTime(t,e){return this._param.linearRampToValueAtTime(t,e),this}exponentialRampToValueAtTime(t,e){return this._param.exponentialRampToValueAtTime(t,e),this}exponentialRampTo(t,e,s){return this._param.exponentialRampTo(t,e,s),this}linearRampTo(t,e,s){return this._param.linearRampTo(t,e,s),this}targetRampTo(t,e,s){return this._param.targetRampTo(t,e,s),this}exponentialApproachValueAtTime(t,e,s){return this._param.exponentialApproachValueAtTime(t,e,s),this}setTargetAtTime(t,e,s){return this._param.setTargetAtTime(t,e,s),this}setValueCurveAtTime(t,e,s,n){return this._param.setValueCurveAtTime(t,e,s,n),this}cancelScheduledValues(t){return this._param.cancelScheduledValues(t),this}cancelAndHoldAtTime(t){return this._param.cancelAndHoldAtTime(t),this}rampTo(t,e,s){return this._param.rampTo(t,e,s),this}get value(){return this._param.value}set value(t){this._param.value=t}get convert(){return this._param.convert}set convert(t){this._param.convert=t}get units(){return this._param.units}get overridden(){return this._param.overridden}set overridden(t){this._param.overridden=t}get maxValue(){return this._param.maxValue}get minValue(){return this._param.minValue}apply(t){return this._param.apply(t),this}}function An(o,t,e,s){(t instanceof K||We(t)||t instanceof J&&t.override)&&(t.cancelScheduledValues(0),t.setValueAtTime(0,0),t instanceof J&&(t.overridden=!0)),ie(o,t,e,s)}class Ei extends K{constructor(){const t=D(Ei.getDefaults(),arguments,["value"]);super(t),this.name="TickParam",this._events=new Yt(1/0),this._multiplier=1,this._multiplier=t.multiplier,this._events.cancel(0),this._events.add({ticks:0,time:0,type:"setValueAtTime",value:this._fromType(t.value)}),this.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(K.getDefaults(),{multiplier:1,units:"hertz",value:1})}setTargetAtTime(t,e,s){e=this.toSeconds(e),this.setRampPoint(e);const n=this._fromType(t),i=this._events.get(e),r=Math.round(Math.max(1/s,1));for(let a=0;a<=r;a++){const c=s*a+e,l=this._exponentialApproach(i.time,i.value,n,s,c);this.linearRampToValueAtTime(this._toType(l),c)}return this}setValueAtTime(t,e){const s=this.toSeconds(e);super.setValueAtTime(t,e);const n=this._events.get(s),i=this._events.previousEvent(n),r=this._getTicksUntilEvent(i,s);return n.ticks=Math.max(r,0),this}linearRampToValueAtTime(t,e){const s=this.toSeconds(e);super.linearRampToValueAtTime(t,e);const n=this._events.get(s),i=this._events.previousEvent(n),r=this._getTicksUntilEvent(i,s);return n.ticks=Math.max(r,0),this}exponentialRampToValueAtTime(t,e){e=this.toSeconds(e);const s=this._fromType(t),n=this._events.get(e),i=Math.round(Math.max((e-n.time)*10,1)),r=(e-n.time)/i;for(let a=0;a<=i;a++){const c=r*a+n.time,l=this._exponentialInterpolate(n.time,n.value,e,s,c);this.linearRampToValueAtTime(this._toType(l),c)}return this}_getTicksUntilEvent(t,e){if(t===null)t={ticks:0,time:0,type:"setValueAtTime",value:0};else if(Xt(t.ticks)){const r=this._events.previousEvent(t);t.ticks=this._getTicksUntilEvent(r,t.time)}const s=this._fromType(this.getValueAtTime(t.time));let n=this._fromType(this.getValueAtTime(e));const i=this._events.get(e);return i&&i.time===e&&i.type==="setValueAtTime"&&(n=this._fromType(this.getValueAtTime(e-this.sampleTime))),.5*(e-t.time)*(s+n)+t.ticks}getTicksAtTime(t){const e=this.toSeconds(t),s=this._events.get(e);return Math.max(this._getTicksUntilEvent(s,e),0)}getDurationOfTicks(t,e){const s=this.toSeconds(e),n=this.getTicksAtTime(e);return this.getTimeOfTick(n+t)-s}getTimeOfTick(t){const e=this._events.get(t,"ticks"),s=this._events.getAfter(t,"ticks");if(e&&e.ticks===t)return e.time;if(e&&s&&s.type==="linearRampToValueAtTime"&&e.value!==s.value){const n=this._fromType(this.getValueAtTime(e.time)),r=(this._fromType(this.getValueAtTime(s.time))-n)/(s.time-e.time),a=Math.sqrt(Math.pow(n,2)-2*r*(e.ticks-t)),c=(-n+a)/r,l=(-n-a)/r;return(c>0?c:l)+e.time}else return e?e.value===0?1/0:e.time+(t-e.ticks)/e.value:t/this._initialValue}ticksToTime(t,e){return this.getDurationOfTicks(t,e)}timeToTicks(t,e){const s=this.toSeconds(e),n=this.toSeconds(t),i=this.getTicksAtTime(s);return this.getTicksAtTime(s+n)-i}_fromType(t){return this.units==="bpm"&&this.multiplier?1/(60/t/this.multiplier):super._fromType(t)}_toType(t){return this.units==="bpm"&&this.multiplier?t/this.multiplier*60:super._toType(t)}get multiplier(){return this._multiplier}set multiplier(t){const e=this.value;this._multiplier=t,this.cancelScheduledValues(0),this.setValueAtTime(e,0)}}class Si extends J{constructor(){const t=D(Si.getDefaults(),arguments,["value"]);super(t),this.name="TickSignal",this.input=this._param=new Ei({context:this.context,convert:t.convert,multiplier:t.multiplier,param:this._constantSource.offset,units:t.units,value:t.value})}static getDefaults(){return Object.assign(J.getDefaults(),{multiplier:1,units:"hertz",value:1})}ticksToTime(t,e){return this._param.ticksToTime(t,e)}timeToTicks(t,e){return this._param.timeToTicks(t,e)}getTimeOfTick(t){return this._param.getTimeOfTick(t)}getDurationOfTicks(t,e){return this._param.getDurationOfTicks(t,e)}getTicksAtTime(t){return this._param.getTicksAtTime(t)}get multiplier(){return this._param.multiplier}set multiplier(t){this._param.multiplier=t}dispose(){return super.dispose(),this._param.dispose(),this}}class Ai extends zt{constructor(){const t=D(Ai.getDefaults(),arguments,["frequency"]);super(t),this.name="TickSource",this._state=new Ci,this._tickOffset=new Yt,this._ticksAtTime=new Yt,this._secondsAtTime=new Yt,this.frequency=new Si({context:this.context,units:t.units,value:t.frequency}),Q(this,"frequency"),this._state.setStateAtTime("stopped",0),this.setTicksAtTime(0,0)}static getDefaults(){return Object.assign({frequency:1,units:"hertz"},zt.getDefaults())}get state(){return this.getStateAtTime(this.now())}start(t,e){const s=this.toSeconds(t);return this._state.getValueAtTime(s)!=="started"&&(this._state.setStateAtTime("started",s),tt(e)&&this.setTicksAtTime(e,s),this._ticksAtTime.cancel(s),this._secondsAtTime.cancel(s)),this}stop(t){const e=this.toSeconds(t);if(this._state.getValueAtTime(e)==="stopped"){const s=this._state.get(e);s&&s.time>0&&(this._tickOffset.cancel(s.time),this._state.cancel(s.time))}return this._state.cancel(e),this._state.setStateAtTime("stopped",e),this.setTicksAtTime(0,e),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e),this}pause(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)==="started"&&(this._state.setStateAtTime("paused",e),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e)),this}cancel(t){return t=this.toSeconds(t),this._state.cancel(t),this._tickOffset.cancel(t),this._ticksAtTime.cancel(t),this._secondsAtTime.cancel(t),this}getTicksAtTime(t){const e=this.toSeconds(t),s=this._state.getLastState("stopped",e),n=this._ticksAtTime.get(e),i={state:"paused",time:e};this._state.add(i);let r=n||s,a=n?n.ticks:0,c=null;return this._state.forEachBetween(r.time,e+this.sampleTime,l=>{let h=r.time;const u=this._tickOffset.get(l.time);u&&u.time>=r.time&&(a=u.ticks,h=u.time),r.state==="started"&&l.state!=="started"&&(a+=this.frequency.getTicksAtTime(l.time)-this.frequency.getTicksAtTime(h),l.time!==i.time&&(c={state:l.state,time:l.time,ticks:a})),r=l}),this._state.remove(i),c&&this._ticksAtTime.add(c),a}get ticks(){return this.getTicksAtTime(this.now())}set ticks(t){this.setTicksAtTime(t,this.now())}get seconds(){return this.getSecondsAtTime(this.now())}set seconds(t){const e=this.now(),s=this.frequency.timeToTicks(t,e);this.setTicksAtTime(s,e)}getSecondsAtTime(t){t=this.toSeconds(t);const e=this._state.getLastState("stopped",t),s={state:"paused",time:t};this._state.add(s);const n=this._secondsAtTime.get(t);let i=n||e,r=n?n.seconds:0,a=null;return this._state.forEachBetween(i.time,t+this.sampleTime,c=>{let l=i.time;const h=this._tickOffset.get(c.time);h&&h.time>=i.time&&(r=h.seconds,l=h.time),i.state==="started"&&c.state!=="started"&&(r+=c.time-l,c.time!==s.time&&(a={state:c.state,time:c.time,seconds:r})),i=c}),this._state.remove(s),a&&this._secondsAtTime.add(a),r}setTicksAtTime(t,e){return e=this.toSeconds(e),this._tickOffset.cancel(e),this._tickOffset.add({seconds:this.frequency.getDurationOfTicks(t,e),ticks:t,time:e}),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e),this}getStateAtTime(t){return t=this.toSeconds(t),this._state.getValueAtTime(t)}getTimeOfTick(t,e=this.now()){const s=this._tickOffset.get(e),n=this._state.get(e),i=Math.max(s.time,n.time),r=this.frequency.getTicksAtTime(i)+t-s.ticks;return this.frequency.getTimeOfTick(r)}forEachTickBetween(t,e,s){let n=this._state.get(t);this._state.forEachBetween(t,e,r=>{n&&n.state==="started"&&r.state!=="started"&&this.forEachTickBetween(Math.max(n.time,t),r.time-this.sampleTime,s),n=r});let i=null;if(n&&n.state==="started"){const r=Math.max(n.time,t),a=this.frequency.getTicksAtTime(r),c=this.frequency.getTicksAtTime(n.time),l=a-c;let h=Math.ceil(l)-l;h=te(h,1)?0:h;let u=this.frequency.getTimeOfTick(a+h);for(;u<e;){try{s(u,Math.round(this.getTicksAtTime(u)))}catch(d){i=d;break}u+=this.frequency.getDurationOfTicks(1,u)}}if(i)throw i;return this}dispose(){return super.dispose(),this._state.dispose(),this._tickOffset.dispose(),this._ticksAtTime.dispose(),this._secondsAtTime.dispose(),this.frequency.dispose(),this}}class Mn extends zt{constructor(){const t=D(Mn.getDefaults(),arguments,["callback","frequency"]);super(t),this.name="Clock",this.callback=nt,this._lastUpdate=0,this._state=new Ci("stopped"),this._boundLoop=this._loop.bind(this),this.callback=t.callback,this._tickSource=new Ai({context:this.context,frequency:t.frequency,units:t.units}),this._lastUpdate=0,this.frequency=this._tickSource.frequency,Q(this,"frequency"),this._state.setStateAtTime("stopped",0),this.context.on("tick",this._boundLoop)}static getDefaults(){return Object.assign(zt.getDefaults(),{callback:nt,frequency:1,units:"hertz"})}get state(){return this._state.getValueAtTime(this.now())}start(t,e){Ir(this.context);const s=this.toSeconds(t);return this.log("start",s),this._state.getValueAtTime(s)!=="started"&&(this._state.setStateAtTime("started",s),this._tickSource.start(s,e),s<this._lastUpdate&&this.emit("start",s,e)),this}stop(t){const e=this.toSeconds(t);return this.log("stop",e),this._state.cancel(e),this._state.setStateAtTime("stopped",e),this._tickSource.stop(e),e<this._lastUpdate&&this.emit("stop",e),this}pause(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)==="started"&&(this._state.setStateAtTime("paused",e),this._tickSource.pause(e),e<this._lastUpdate&&this.emit("pause",e)),this}get ticks(){return Math.ceil(this.getTicksAtTime(this.now()))}set ticks(t){this._tickSource.ticks=t}get seconds(){return this._tickSource.seconds}set seconds(t){this._tickSource.seconds=t}getSecondsAtTime(t){return this._tickSource.getSecondsAtTime(t)}setTicksAtTime(t,e){return this._tickSource.setTicksAtTime(t,e),this}getTimeOfTick(t,e=this.now()){return this._tickSource.getTimeOfTick(t,e)}getTicksAtTime(t){return this._tickSource.getTicksAtTime(t)}nextTickTime(t,e){const s=this.toSeconds(e),n=this.getTicksAtTime(s);return this._tickSource.getTimeOfTick(n+t,s)}_loop(){const t=this._lastUpdate,e=this.now();this._lastUpdate=e,this.log("loop",t,e),t!==e&&(this._state.forEachBetween(t,e,s=>{switch(s.state){case"started":const n=this._tickSource.getTicksAtTime(s.time);this.emit("start",s.time,n);break;case"stopped":s.time!==0&&this.emit("stop",s.time);break;case"paused":this.emit("pause",s.time);break}}),this._tickSource.forEachTickBetween(t,e,(s,n)=>{this.callback(s,n)}))}getStateAtTime(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)}dispose(){return super.dispose(),this.context.off("tick",this._boundLoop),this._tickSource.dispose(),this._state.dispose(),this}}Bs.mixin(Mn);class ls extends B{constructor(){const t=D(ls.getDefaults(),arguments,["delayTime","maxDelay"]);super(t),this.name="Delay";const e=this.toSeconds(t.maxDelay);this._maxDelay=Math.max(e,this.toSeconds(t.delayTime)),this._delayNode=this.input=this.output=this.context.createDelay(e),this.delayTime=new K({context:this.context,param:this._delayNode.delayTime,units:"time",value:t.delayTime,minValue:0,maxValue:this.maxDelay}),Q(this,"delayTime")}static getDefaults(){return Object.assign(B.getDefaults(),{delayTime:0,maxDelay:1})}get maxDelay(){return this._maxDelay}dispose(){return super.dispose(),this._delayNode.disconnect(),this.delayTime.dispose(),this}}class gs extends B{constructor(){const t=D(gs.getDefaults(),arguments,["volume"]);super(t),this.name="Volume",this.input=this.output=new Y({context:this.context,gain:t.volume,units:"decibels"}),this.volume=this.output.gain,Q(this,"volume"),this._unmutedVolume=t.volume,this.mute=t.mute}static getDefaults(){return Object.assign(B.getDefaults(),{mute:!1,volume:0})}get mute(){return this.volume.value===-1/0}set mute(t){!this.mute&&t?(this._unmutedVolume=this.volume.value,this.volume.value=-1/0):this.mute&&!t&&(this.volume.value=this._unmutedVolume)}dispose(){return super.dispose(),this.input.dispose(),this.volume.dispose(),this}}class Mi extends B{constructor(){const t=D(Mi.getDefaults(),arguments);super(t),this.name="Destination",this.input=new gs({context:this.context}),this.output=new Y({context:this.context}),this.volume=this.input.volume,Ie(this.input,this.output,this.context.rawContext.destination),this.mute=t.mute,this._internalChannels=[this.input,this.context.rawContext.destination,this.output]}static getDefaults(){return Object.assign(B.getDefaults(),{mute:!1,volume:0})}get mute(){return this.input.mute}set mute(t){this.input.mute=t}chain(...t){return this.input.disconnect(),t.unshift(this.input),t.push(this.output),Ie(...t),this}get maxChannelCount(){return this.context.rawContext.destination.maxChannelCount}dispose(){return super.dispose(),this.volume.dispose(),this}}Cn(o=>{o.destination=new Mi({context:o})});kn(o=>{o.destination.dispose()});class Fp extends B{constructor(){super(...arguments),this.name="Listener",this.positionX=new K({context:this.context,param:this.context.rawContext.listener.positionX}),this.positionY=new K({context:this.context,param:this.context.rawContext.listener.positionY}),this.positionZ=new K({context:this.context,param:this.context.rawContext.listener.positionZ}),this.forwardX=new K({context:this.context,param:this.context.rawContext.listener.forwardX}),this.forwardY=new K({context:this.context,param:this.context.rawContext.listener.forwardY}),this.forwardZ=new K({context:this.context,param:this.context.rawContext.listener.forwardZ}),this.upX=new K({context:this.context,param:this.context.rawContext.listener.upX}),this.upY=new K({context:this.context,param:this.context.rawContext.listener.upY}),this.upZ=new K({context:this.context,param:this.context.rawContext.listener.upZ})}static getDefaults(){return Object.assign(B.getDefaults(),{positionX:0,positionY:0,positionZ:0,forwardX:0,forwardY:0,forwardZ:-1,upX:0,upY:1,upZ:0})}dispose(){return super.dispose(),this.positionX.dispose(),this.positionY.dispose(),this.positionZ.dispose(),this.forwardX.dispose(),this.forwardY.dispose(),this.forwardZ.dispose(),this.upX.dispose(),this.upY.dispose(),this.upZ.dispose(),this}}Cn(o=>{o.listener=new Fp({context:o})});kn(o=>{o.listener.dispose()});class Ii extends Te{constructor(){super(),this.name="ToneAudioBuffers",this._buffers=new Map,this._loadingCount=0;const t=D(Ii.getDefaults(),arguments,["urls","onload","baseUrl"],"urls");this.baseUrl=t.baseUrl,Object.keys(t.urls).forEach(e=>{this._loadingCount++;const s=t.urls[e];this.add(e,s,this._bufferLoaded.bind(this,t.onload),t.onerror)})}static getDefaults(){return{baseUrl:"",onerror:nt,onload:nt,urls:{}}}has(t){return this._buffers.has(t.toString())}get(t){return W(this.has(t),`ToneAudioBuffers has no buffer named: ${t}`),this._buffers.get(t.toString())}_bufferLoaded(t){this._loadingCount--,this._loadingCount===0&&t&&t()}get loaded(){return Array.from(this._buffers).every(([t,e])=>e.loaded)}add(t,e,s=nt,n=nt){return xe(e)?(this.baseUrl&&e.trim().substring(0,11).toLowerCase()==="data:audio/"&&(this.baseUrl=""),this._buffers.set(t.toString(),new rt(this.baseUrl+e,s,n))):this._buffers.set(t.toString(),new rt(e,s,n)),this}dispose(){return super.dispose(),this._buffers.forEach(t=>t.dispose()),this._buffers.clear(),this}}class un extends qt{constructor(){super(...arguments),this.name="MidiClass",this.defaultUnits="midi"}_frequencyToUnits(t){return qe(super._frequencyToUnits(t))}_ticksToUnits(t){return qe(super._ticksToUnits(t))}_beatsToUnits(t){return qe(super._beatsToUnits(t))}_secondsToUnits(t){return qe(super._secondsToUnits(t))}toMidi(){return this.valueOf()}toFrequency(){return qr(this.toMidi())}transpose(t){return new un(this.context,this.toMidi()+t)}}class ss extends bs{constructor(){super(...arguments),this.name="Ticks",this.defaultUnits="i"}_now(){return this.context.transport.ticks}_beatsToUnits(t){return this._getPPQ()*t}_secondsToUnits(t){return Math.floor(t/(60/this._getBpm())*this._getPPQ())}_ticksToUnits(t){return t}toTicks(){return this.valueOf()}toSeconds(){return this.valueOf()/this._getPPQ()*(60/this._getBpm())}}class Bp extends zt{constructor(){super(...arguments),this.name="Draw",this.expiration=.25,this.anticipation=.008,this._events=new Yt,this._boundDrawLoop=this._drawLoop.bind(this),this._animationFrame=-1}schedule(t,e){return this._events.add({callback:t,time:this.toSeconds(e)}),this._events.length===1&&(this._animationFrame=requestAnimationFrame(this._boundDrawLoop)),this}cancel(t){return this._events.cancel(this.toSeconds(t)),this}_drawLoop(){const t=this.context.currentTime;this._events.forEachBefore(t+this.anticipation,e=>{t-e.time<=this.expiration&&e.callback(),this._events.remove(e)}),this._events.length>0&&(this._animationFrame=requestAnimationFrame(this._boundDrawLoop))}dispose(){return super.dispose(),this._events.dispose(),cancelAnimationFrame(this._animationFrame),this}}Cn(o=>{o.draw=new Bp({context:o})});kn(o=>{o.draw.dispose()});class Op extends Te{constructor(){super(...arguments),this.name="IntervalTimeline",this._root=null,this._length=0}add(t){W(tt(t.time),"Events must have a time property"),W(tt(t.duration),"Events must have a duration parameter"),t.time=t.time.valueOf();let e=new Lp(t.time,t.time+t.duration,t);for(this._root===null?this._root=e:this._root.insert(e),this._length++;e!==null;)e.updateHeight(),e.updateMax(),this._rebalance(e),e=e.parent;return this}remove(t){if(this._root!==null){const e=[];this._root.search(t.time,e);for(const s of e)if(s.event===t){this._removeNode(s),this._length--;break}}return this}get length(){return this._length}cancel(t){return this.forEachFrom(t,e=>this.remove(e)),this}_setRoot(t){this._root=t,this._root!==null&&(this._root.parent=null)}_replaceNodeInParent(t,e){t.parent!==null?(t.isLeftChild()?t.parent.left=e:t.parent.right=e,this._rebalance(t.parent)):this._setRoot(e)}_removeNode(t){if(t.left===null&&t.right===null)this._replaceNodeInParent(t,null);else if(t.right===null)this._replaceNodeInParent(t,t.left);else if(t.left===null)this._replaceNodeInParent(t,t.right);else{const e=t.getBalance();let s,n=null;if(e>0)if(t.left.right===null)s=t.left,s.right=t.right,n=s;else{for(s=t.left.right;s.right!==null;)s=s.right;s.parent&&(s.parent.right=s.left,n=s.parent,s.left=t.left,s.right=t.right)}else if(t.right.left===null)s=t.right,s.left=t.left,n=s;else{for(s=t.right.left;s.left!==null;)s=s.left;s.parent&&(s.parent.left=s.right,n=s.parent,s.left=t.left,s.right=t.right)}t.parent!==null?t.isLeftChild()?t.parent.left=s:t.parent.right=s:this._setRoot(s),n&&this._rebalance(n)}t.dispose()}_rotateLeft(t){const e=t.parent,s=t.isLeftChild(),n=t.right;n&&(t.right=n.left,n.left=t),e!==null?s?e.left=n:e.right=n:this._setRoot(n)}_rotateRight(t){const e=t.parent,s=t.isLeftChild(),n=t.left;n&&(t.left=n.right,n.right=t),e!==null?s?e.left=n:e.right=n:this._setRoot(n)}_rebalance(t){const e=t.getBalance();e>1&&t.left?t.left.getBalance()<0?this._rotateLeft(t.left):this._rotateRight(t):e<-1&&t.right&&(t.right.getBalance()>0?this._rotateRight(t.right):this._rotateLeft(t))}get(t){if(this._root!==null){const e=[];if(this._root.search(t,e),e.length>0){let s=e[0];for(let n=1;n<e.length;n++)e[n].low>s.low&&(s=e[n]);return s.event}}return null}forEach(t){if(this._root!==null){const e=[];this._root.traverse(s=>e.push(s)),e.forEach(s=>{s.event&&t(s.event)})}return this}forEachAtTime(t,e){if(this._root!==null){const s=[];this._root.search(t,s),s.forEach(n=>{n.event&&e(n.event)})}return this}forEachFrom(t,e){if(this._root!==null){const s=[];this._root.searchAfter(t,s),s.forEach(n=>{n.event&&e(n.event)})}return this}dispose(){return super.dispose(),this._root!==null&&this._root.traverse(t=>t.dispose()),this._root=null,this}}class Lp{constructor(t,e,s){this._left=null,this._right=null,this.parent=null,this.height=0,this.event=s,this.low=t,this.high=e,this.max=this.high}insert(t){t.low<=this.low?this.left===null?this.left=t:this.left.insert(t):this.right===null?this.right=t:this.right.insert(t)}search(t,e){t>this.max||(this.left!==null&&this.left.search(t,e),this.low<=t&&this.high>t&&e.push(this),!(this.low>t)&&this.right!==null&&this.right.search(t,e))}searchAfter(t,e){this.low>=t&&(e.push(this),this.left!==null&&this.left.searchAfter(t,e)),this.right!==null&&this.right.searchAfter(t,e)}traverse(t){t(this),this.left!==null&&this.left.traverse(t),this.right!==null&&this.right.traverse(t)}updateHeight(){this.left!==null&&this.right!==null?this.height=Math.max(this.left.height,this.right.height)+1:this.right!==null?this.height=this.right.height+1:this.left!==null?this.height=this.left.height+1:this.height=0}updateMax(){this.max=this.high,this.left!==null&&(this.max=Math.max(this.max,this.left.max)),this.right!==null&&(this.max=Math.max(this.max,this.right.max))}getBalance(){let t=0;return this.left!==null&&this.right!==null?t=this.left.height-this.right.height:this.left!==null?t=this.left.height+1:this.right!==null&&(t=-(this.right.height+1)),t}isLeftChild(){return this.parent!==null&&this.parent.left===this}get left(){return this._left}set left(t){this._left=t,t!==null&&(t.parent=this),this.updateHeight(),this.updateMax()}get right(){return this._right}set right(t){this._right=t,t!==null&&(t.parent=this),this.updateHeight(),this.updateMax()}dispose(){this.parent=null,this._left=null,this._right=null,this.event=null}}class Vp extends Te{constructor(t){super(),this.name="TimelineValue",this._timeline=new Yt({memory:10}),this._initialValue=t}set(t,e){return this._timeline.add({value:t,time:e}),this}get(t){const e=this._timeline.get(t);return e?e.value:this._initialValue}}class de extends B{constructor(){super(D(de.getDefaults(),arguments,["context"]))}connect(t,e=0,s=0){return An(this,t,e,s),this}}class He extends de{constructor(){const t=D(He.getDefaults(),arguments,["mapping","length"]);super(t),this.name="WaveShaper",this._shaper=this.context.createWaveShaper(),this.input=this._shaper,this.output=this._shaper,jt(t.mapping)||t.mapping instanceof Float32Array?this.curve=Float32Array.from(t.mapping):hp(t.mapping)&&this.setMap(t.mapping,t.length)}static getDefaults(){return Object.assign(J.getDefaults(),{length:1024})}setMap(t,e=1024){const s=new Float32Array(e);for(let n=0,i=e;n<i;n++){const r=n/(i-1)*2-1;s[n]=t(r,n)}return this.curve=s,this}get curve(){return this._shaper.curve}set curve(t){this._shaper.curve=t}get oversample(){return this._shaper.oversample}set oversample(t){const e=["none","2x","4x"].some(s=>s.includes(t));W(e,"oversampling must be either 'none', '2x', or '4x'"),this._shaper.oversample=t}dispose(){return super.dispose(),this._shaper.disconnect(),this}}class In extends de{constructor(){const t=D(In.getDefaults(),arguments,["value"]);super(t),this.name="Pow",this._exponentScaler=this.input=this.output=new He({context:this.context,mapping:this._expFunc(t.value),length:8192}),this._exponent=t.value}static getDefaults(){return Object.assign(de.getDefaults(),{value:1})}_expFunc(t){return e=>Math.pow(Math.abs(e),t)}get value(){return this._exponent}set value(t){this._exponent=t,this._exponentScaler.setMap(this._expFunc(this._exponent))}dispose(){return super.dispose(),this._exponentScaler.dispose(),this}}class Re{constructor(t,e){this.id=Re._eventId++,this._remainderTime=0;const s=Object.assign(Re.getDefaults(),e);this.transport=t,this.callback=s.callback,this._once=s.once,this.time=Math.floor(s.time),this._remainderTime=s.time-this.time}static getDefaults(){return{callback:nt,once:!1,time:0}}get floatTime(){return this.time+this._remainderTime}invoke(t){if(this.callback){const e=this.transport.bpm.getDurationOfTicks(1,t);this.callback(t+this._remainderTime*e),this._once&&this.transport.clear(this.id)}}dispose(){return this.callback=void 0,this}}Re._eventId=0;class Ri extends Re{constructor(t,e){super(t,e),this._currentId=-1,this._nextId=-1,this._nextTick=this.time,this._boundRestart=this._restart.bind(this);const s=Object.assign(Ri.getDefaults(),e);this.duration=s.duration,this._interval=s.interval,this._nextTick=s.time,this.transport.on("start",this._boundRestart),this.transport.on("loopStart",this._boundRestart),this.transport.on("ticks",this._boundRestart),this.context=this.transport.context,this._restart()}static getDefaults(){return Object.assign({},Re.getDefaults(),{duration:1/0,interval:1,once:!1})}invoke(t){this._createEvents(t),super.invoke(t)}_createEvent(){return hn(this._nextTick,this.floatTime+this.duration)?this.transport.scheduleOnce(this.invoke.bind(this),new ss(this.context,this._nextTick).toSeconds()):-1}_createEvents(t){hn(this._nextTick+this._interval,this.floatTime+this.duration)&&(this._nextTick+=this._interval,this._currentId=this._nextId,this._nextId=this.transport.scheduleOnce(this.invoke.bind(this),new ss(this.context,this._nextTick).toSeconds()))}_restart(t){this.transport.clear(this._currentId),this.transport.clear(this._nextId),this._nextTick=this.floatTime;const e=this.transport.getTicksAtTime(t);as(e,this.time)&&(this._nextTick=this.floatTime+Math.ceil((e-this.floatTime)/this._interval)*this._interval),this._currentId=this._createEvent(),this._nextTick+=this._interval,this._nextId=this._createEvent()}dispose(){return super.dispose(),this.transport.clear(this._currentId),this.transport.clear(this._nextId),this.transport.off("start",this._boundRestart),this.transport.off("loopStart",this._boundRestart),this.transport.off("ticks",this._boundRestart),this}}class Rn extends zt{constructor(){const t=D(Rn.getDefaults(),arguments);super(t),this.name="Transport",this._loop=new Vp(!1),this._loopStart=0,this._loopEnd=0,this._scheduledEvents={},this._timeline=new Yt,this._repeatedEvents=new Op,this._syncedSignals=[],this._swingAmount=0,this._ppq=t.ppq,this._clock=new Mn({callback:this._processTick.bind(this),context:this.context,frequency:0,units:"bpm"}),this._bindClockEvents(),this.bpm=this._clock.frequency,this._clock.frequency.multiplier=t.ppq,this.bpm.setValueAtTime(t.bpm,0),Q(this,"bpm"),this._timeSignature=t.timeSignature,this._swingTicks=t.ppq/2}static getDefaults(){return Object.assign(zt.getDefaults(),{bpm:120,loopEnd:"4m",loopStart:0,ppq:192,swing:0,swingSubdivision:"8n",timeSignature:4})}_processTick(t,e){if(this._loop.get(t)&&e>=this._loopEnd&&(this.emit("loopEnd",t),this._clock.setTicksAtTime(this._loopStart,t),e=this._loopStart,this.emit("loopStart",t,this._clock.getSecondsAtTime(t)),this.emit("loop",t)),this._swingAmount>0&&e%this._ppq!==0&&e%(this._swingTicks*2)!==0){const s=e%(this._swingTicks*2)/(this._swingTicks*2),n=Math.sin(s*Math.PI)*this._swingAmount;t+=new ss(this.context,this._swingTicks*2/3).toSeconds()*n}_o(!0),this._timeline.forEachAtTime(e,s=>s.invoke(t)),_o(!1)}schedule(t,e){const s=new Re(this,{callback:t,time:new bs(this.context,e).toTicks()});return this._addEvent(s,this._timeline)}scheduleRepeat(t,e,s,n=1/0){const i=new Ri(this,{callback:t,duration:new se(this.context,n).toTicks(),interval:new se(this.context,e).toTicks(),time:new bs(this.context,s).toTicks()});return this._addEvent(i,this._repeatedEvents)}scheduleOnce(t,e){const s=new Re(this,{callback:t,once:!0,time:new bs(this.context,e).toTicks()});return this._addEvent(s,this._timeline)}clear(t){if(this._scheduledEvents.hasOwnProperty(t)){const e=this._scheduledEvents[t.toString()];e.timeline.remove(e.event),e.event.dispose(),delete this._scheduledEvents[t.toString()]}return this}_addEvent(t,e){return this._scheduledEvents[t.id.toString()]={event:t,timeline:e},e.add(t),t.id}cancel(t=0){const e=this.toTicks(t);return this._timeline.forEachFrom(e,s=>this.clear(s.id)),this._repeatedEvents.forEachFrom(e,s=>this.clear(s.id)),this}_bindClockEvents(){this._clock.on("start",(t,e)=>{e=new ss(this.context,e).toSeconds(),this.emit("start",t,e)}),this._clock.on("stop",t=>{this.emit("stop",t)}),this._clock.on("pause",t=>{this.emit("pause",t)})}get state(){return this._clock.getStateAtTime(this.now())}start(t,e){this.context.resume();let s;return tt(e)&&(s=this.toTicks(e)),this._clock.start(t,s),this}stop(t){return this._clock.stop(t),this}pause(t){return this._clock.pause(t),this}toggle(t){return t=this.toSeconds(t),this._clock.getStateAtTime(t)!=="started"?this.start(t):this.stop(t),this}get timeSignature(){return this._timeSignature}set timeSignature(t){jt(t)&&(t=t[0]/t[1]*4),this._timeSignature=t}get loopStart(){return new se(this.context,this._loopStart,"i").toSeconds()}set loopStart(t){this._loopStart=this.toTicks(t)}get loopEnd(){return new se(this.context,this._loopEnd,"i").toSeconds()}set loopEnd(t){this._loopEnd=this.toTicks(t)}get loop(){return this._loop.get(this.now())}set loop(t){this._loop.set(t,this.now())}setLoopPoints(t,e){return this.loopStart=t,this.loopEnd=e,this}get swing(){return this._swingAmount}set swing(t){this._swingAmount=t}get swingSubdivision(){return new ss(this.context,this._swingTicks).toNotation()}set swingSubdivision(t){this._swingTicks=this.toTicks(t)}get position(){const t=this.now(),e=this._clock.getTicksAtTime(t);return new ss(this.context,e).toBarsBeatsSixteenths()}set position(t){const e=this.toTicks(t);this.ticks=e}get seconds(){return this._clock.seconds}set seconds(t){const e=this.now(),s=this._clock.frequency.timeToTicks(t,e);this.ticks=s}get progress(){if(this.loop){const t=this.now();return(this._clock.getTicksAtTime(t)-this._loopStart)/(this._loopEnd-this._loopStart)}else return 0}get ticks(){return this._clock.ticks}set ticks(t){if(this._clock.ticks!==t){const e=this.now();if(this.state==="started"){const s=this._clock.getTicksAtTime(e),n=this._clock.frequency.getDurationOfTicks(Math.ceil(s)-s,e),i=e+n;this.emit("stop",i),this._clock.setTicksAtTime(t,i),this.emit("start",i,this._clock.getSecondsAtTime(i))}else this.emit("ticks",e),this._clock.setTicksAtTime(t,e)}}getTicksAtTime(t){return this._clock.getTicksAtTime(t)}getSecondsAtTime(t){return this._clock.getSecondsAtTime(t)}get PPQ(){return this._clock.frequency.multiplier}set PPQ(t){this._clock.frequency.multiplier=t}nextSubdivision(t){if(t=this.toTicks(t),this.state!=="started")return 0;{const e=this.now(),s=this.getTicksAtTime(e),n=t-s%t;return this._clock.nextTickTime(n,e)}}syncSignal(t,e){const s=this.now();let n=this.bpm,i=1/(60/n.getValueAtTime(s)/this.PPQ),r=[];if(t.units==="time"){const c=.015625/i,l=new Y(c),h=new In(-1),u=new Y(c);n.chain(l,h,u),n=u,i=1/i,r=[l,h,u]}e||(t.getValueAtTime(s)!==0?e=t.getValueAtTime(s)/i:e=0);const a=new Y(e);return n.connect(a),a.connect(t._param),r.push(a),this._syncedSignals.push({initial:t.value,nodes:r,signal:t}),t.value=0,this}unsyncSignal(t){for(let e=this._syncedSignals.length-1;e>=0;e--){const s=this._syncedSignals[e];s.signal===t&&(s.nodes.forEach(n=>n.dispose()),s.signal.value=s.initial,this._syncedSignals.splice(e,1))}return this}dispose(){return super.dispose(),this._clock.dispose(),wi(this,"bpm"),this._timeline.dispose(),this._repeatedEvents.dispose(),this}}Bs.mixin(Rn);Cn(o=>{o.transport=new Rn({context:o})});kn(o=>{o.transport.dispose()});class wt extends B{constructor(t){super(t),this.input=void 0,this._state=new Ci("stopped"),this._synced=!1,this._scheduled=[],this._syncedStart=nt,this._syncedStop=nt,this._state.memory=100,this._state.increasing=!0,this._volume=this.output=new gs({context:this.context,mute:t.mute,volume:t.volume}),this.volume=this._volume.volume,Q(this,"volume"),this.onstop=t.onstop}static getDefaults(){return Object.assign(B.getDefaults(),{mute:!1,onstop:nt,volume:0})}get state(){return this._synced?this.context.transport.state==="started"?this._state.getValueAtTime(this.context.transport.seconds):"stopped":this._state.getValueAtTime(this.now())}get mute(){return this._volume.mute}set mute(t){this._volume.mute=t}_clampToCurrentTime(t){return this._synced?t:Math.max(t,this.context.currentTime)}start(t,e,s){let n=Xt(t)&&this._synced?this.context.transport.seconds:this.toSeconds(t);if(n=this._clampToCurrentTime(n),!this._synced&&this._state.getValueAtTime(n)==="started")W(as(n,this._state.get(n).time),"Start time must be strictly greater than previous start time"),this._state.cancel(n),this._state.setStateAtTime("started",n),this.log("restart",n),this.restart(n,e,s);else if(this.log("start",n),this._state.setStateAtTime("started",n),this._synced){const i=this._state.get(n);i&&(i.offset=this.toSeconds(ns(e,0)),i.duration=s?this.toSeconds(s):void 0);const r=this.context.transport.schedule(a=>{this._start(a,e,s)},n);this._scheduled.push(r),this.context.transport.state==="started"&&this.context.transport.getSecondsAtTime(this.immediate())>n&&this._syncedStart(this.now(),this.context.transport.seconds)}else Ir(this.context),this._start(n,e,s);return this}stop(t){let e=Xt(t)&&this._synced?this.context.transport.seconds:this.toSeconds(t);if(e=this._clampToCurrentTime(e),this._state.getValueAtTime(e)==="started"||tt(this._state.getNextState("started",e))){if(this.log("stop",e),!this._synced)this._stop(e);else{const s=this.context.transport.schedule(this._stop.bind(this),e);this._scheduled.push(s)}this._state.cancel(e),this._state.setStateAtTime("stopped",e)}return this}restart(t,e,s){return t=this.toSeconds(t),this._state.getValueAtTime(t)==="started"&&(this._state.cancel(t),this._restart(t,e,s)),this}sync(){return this._synced||(this._synced=!0,this._syncedStart=(t,e)=>{if(as(e,0)){const s=this._state.get(e);if(s&&s.state==="started"&&s.time!==e){const n=e-this.toSeconds(s.time);let i;s.duration&&(i=this.toSeconds(s.duration)-n),this._start(t,this.toSeconds(s.offset)+n,i)}}},this._syncedStop=t=>{const e=this.context.transport.getSecondsAtTime(Math.max(t-this.sampleTime,0));this._state.getValueAtTime(e)==="started"&&this._stop(t)},this.context.transport.on("start",this._syncedStart),this.context.transport.on("loopStart",this._syncedStart),this.context.transport.on("stop",this._syncedStop),this.context.transport.on("pause",this._syncedStop),this.context.transport.on("loopEnd",this._syncedStop)),this}unsync(){return this._synced&&(this.context.transport.off("stop",this._syncedStop),this.context.transport.off("pause",this._syncedStop),this.context.transport.off("loopEnd",this._syncedStop),this.context.transport.off("start",this._syncedStart),this.context.transport.off("loopStart",this._syncedStart)),this._synced=!1,this._scheduled.forEach(t=>this.context.transport.clear(t)),this._scheduled=[],this._state.cancel(0),this._stop(0),this}dispose(){return super.dispose(),this.onstop=nt,this.unsync(),this._volume.dispose(),this._state.dispose(),this}}class Ls extends cs{constructor(){const t=D(Ls.getDefaults(),arguments,["url","onload"]);super(t),this.name="ToneBufferSource",this._source=this.context.createBufferSource(),this._internalChannels=[this._source],this._sourceStarted=!1,this._sourceStopped=!1,ie(this._source,this._gainNode),this._source.onended=()=>this._stopSource(),this.playbackRate=new K({context:this.context,param:this._source.playbackRate,units:"positive",value:t.playbackRate}),this.loop=t.loop,this.loopStart=t.loopStart,this.loopEnd=t.loopEnd,this._buffer=new rt(t.url,t.onload,t.onerror),this._internalChannels.push(this._source)}static getDefaults(){return Object.assign(cs.getDefaults(),{url:new rt,loop:!1,loopEnd:0,loopStart:0,onload:nt,onerror:nt,playbackRate:1})}get fadeIn(){return this._fadeIn}set fadeIn(t){this._fadeIn=t}get fadeOut(){return this._fadeOut}set fadeOut(t){this._fadeOut=t}get curve(){return this._curve}set curve(t){this._curve=t}start(t,e,s,n=1){W(this.buffer.loaded,"buffer is either not set or not loaded");const i=this.toSeconds(t);this._startGain(i,n),this.loop?e=ns(e,this.loopStart):e=ns(e,0);let r=Math.max(this.toSeconds(e),0);if(this.loop){const a=this.toSeconds(this.loopEnd)||this.buffer.duration,c=this.toSeconds(this.loopStart),l=a-c;si(r,a)&&(r=(r-c)%l+c),te(r,this.buffer.duration)&&(r=0)}if(this._source.buffer=this.buffer.get(),this._source.loopEnd=this.toSeconds(this.loopEnd)||this.buffer.duration,hn(r,this.buffer.duration)&&(this._sourceStarted=!0,this._source.start(i,r)),tt(s)){let a=this.toSeconds(s);a=Math.max(a,0),this.stop(i+a)}return this}_stopSource(t){!this._sourceStopped&&this._sourceStarted&&(this._sourceStopped=!0,this._source.stop(this.toSeconds(t)),this._onended())}get loopStart(){return this._source.loopStart}set loopStart(t){this._source.loopStart=this.toSeconds(t)}get loopEnd(){return this._source.loopEnd}set loopEnd(t){this._source.loopEnd=this.toSeconds(t)}get buffer(){return this._buffer}set buffer(t){this._buffer.set(t)}get loop(){return this._source.loop}set loop(t){this._source.loop=t,this._sourceStarted&&this.cancelStop()}dispose(){return super.dispose(),this._source.onended=null,this._source.disconnect(),this._buffer.dispose(),this.playbackRate.dispose(),this}}class je extends wt{constructor(){const t=D(je.getDefaults(),arguments,["type"]);super(t),this.name="Noise",this._source=null,this._playbackRate=t.playbackRate,this.type=t.type,this._fadeIn=t.fadeIn,this._fadeOut=t.fadeOut}static getDefaults(){return Object.assign(wt.getDefaults(),{fadeIn:0,fadeOut:0,playbackRate:1,type:"white"})}get type(){return this._type}set type(t){if(W(t in vo,"Noise: invalid type: "+t),this._type!==t&&(this._type=t,this.state==="started")){const e=this.now();this._stop(e),this._start(e)}}get playbackRate(){return this._playbackRate}set playbackRate(t){this._playbackRate=t,this._source&&(this._source.playbackRate.value=t)}_start(t){const e=vo[this._type];this._source=new Ls({url:e,context:this.context,fadeIn:this._fadeIn,fadeOut:this._fadeOut,loop:!0,onended:()=>this.onstop(this),playbackRate:this._playbackRate}).connect(this.output),this._source.start(this.toSeconds(t),Math.random()*(e.duration-.001))}_stop(t){this._source&&(this._source.stop(this.toSeconds(t)),this._source=null)}get fadeIn(){return this._fadeIn}set fadeIn(t){this._fadeIn=t,this._source&&(this._source.fadeIn=this._fadeIn)}get fadeOut(){return this._fadeOut}set fadeOut(t){this._fadeOut=t,this._source&&(this._source.fadeOut=this._fadeOut)}_restart(t){this._stop(t),this._start(t)}dispose(){return super.dispose(),this._source&&this._source.disconnect(),this}}const Ke=44100*5,zn=2,ye={brown:null,pink:null,white:null},vo={get brown(){if(!ye.brown){const o=[];for(let t=0;t<zn;t++){const e=new Float32Array(Ke);o[t]=e;let s=0;for(let n=0;n<Ke;n++){const i=Math.random()*2-1;e[n]=(s+.02*i)/1.02,s=e[n],e[n]*=3.5}}ye.brown=new rt().fromArray(o)}return ye.brown},get pink(){if(!ye.pink){const o=[];for(let t=0;t<zn;t++){const e=new Float32Array(Ke);o[t]=e;let s,n,i,r,a,c,l;s=n=i=r=a=c=l=0;for(let h=0;h<Ke;h++){const u=Math.random()*2-1;s=.99886*s+u*.0555179,n=.99332*n+u*.0750759,i=.969*i+u*.153852,r=.8665*r+u*.3104856,a=.55*a+u*.5329522,c=-.7616*c-u*.016898,e[h]=s+n+i+r+a+c+l+u*.5362,e[h]*=.11,l=u*.115926}}ye.pink=new rt().fromArray(o)}return ye.pink},get white(){if(!ye.white){const o=[];for(let t=0;t<zn;t++){const e=new Float32Array(Ke);o[t]=e;for(let s=0;s<Ke;s++)e[s]=Math.random()*2-1}ye.white=new rt().fromArray(o)}return ye.white}};function Ye(o,t){return gt(this,void 0,void 0,function*(){const e=t/o.context.sampleRate,s=new En(1,e,o.context.sampleRate);return new o.constructor(Object.assign(o.get(),{frequency:2/e,detune:0,context:s})).toDestination().start(0),(yield s.render()).getChannelData(0)})}class Ni extends cs{constructor(){const t=D(Ni.getDefaults(),arguments,["frequency","type"]);super(t),this.name="ToneOscillatorNode",this._oscillator=this.context.createOscillator(),this._internalChannels=[this._oscillator],ie(this._oscillator,this._gainNode),this.type=t.type,this.frequency=new K({context:this.context,param:this._oscillator.frequency,units:"frequency",value:t.frequency}),this.detune=new K({context:this.context,param:this._oscillator.detune,units:"cents",value:t.detune}),Q(this,["frequency","detune"])}static getDefaults(){return Object.assign(cs.getDefaults(),{detune:0,frequency:440,type:"sine"})}start(t){const e=this.toSeconds(t);return this.log("start",e),this._startGain(e),this._oscillator.start(e),this}_stopSource(t){this._oscillator.stop(t)}setPeriodicWave(t){return this._oscillator.setPeriodicWave(t),this}get type(){return this._oscillator.type}set type(t){this._oscillator.type=t}dispose(){return super.dispose(),this.state==="started"&&this.stop(),this._oscillator.disconnect(),this.frequency.dispose(),this.detune.dispose(),this}}class ft extends wt{constructor(){const t=D(ft.getDefaults(),arguments,["frequency","type"]);super(t),this.name="Oscillator",this._oscillator=null,this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),Q(this,"frequency"),this.detune=new J({context:this.context,units:"cents",value:t.detune}),Q(this,"detune"),this._partials=t.partials,this._partialCount=t.partialCount,this._type=t.type,t.partialCount&&t.type!=="custom"&&(this._type=this.baseType+t.partialCount.toString()),this.phase=t.phase}static getDefaults(){return Object.assign(wt.getDefaults(),{detune:0,frequency:440,partialCount:0,partials:[],phase:0,type:"sine"})}_start(t){const e=this.toSeconds(t),s=new Ni({context:this.context,onended:()=>this.onstop(this)});this._oscillator=s,this._wave?this._oscillator.setPeriodicWave(this._wave):this._oscillator.type=this._type,this._oscillator.connect(this.output),this.frequency.connect(this._oscillator.frequency),this.detune.connect(this._oscillator.detune),this._oscillator.start(e)}_stop(t){const e=this.toSeconds(t);this._oscillator&&this._oscillator.stop(e)}_restart(t){const e=this.toSeconds(t);return this.log("restart",e),this._oscillator&&this._oscillator.cancelStop(),this._state.cancel(e),this}syncFrequency(){return this.context.transport.syncSignal(this.frequency),this}unsyncFrequency(){return this.context.transport.unsyncSignal(this.frequency),this}_getCachedPeriodicWave(){if(this._type==="custom")return ft._periodicWaveCache.find(e=>e.phase===this._phase&&xp(e.partials,this._partials));{const t=ft._periodicWaveCache.find(e=>e.type===this._type&&e.phase===this._phase);return this._partialCount=t?t.partialCount:this._partialCount,t}}get type(){return this._type}set type(t){this._type=t;const e=["sine","square","sawtooth","triangle"].indexOf(t)!==-1;if(this._phase===0&&e)this._wave=void 0,this._partialCount=0,this._oscillator!==null&&(this._oscillator.type=t);else{const s=this._getCachedPeriodicWave();if(tt(s)){const{partials:n,wave:i}=s;this._wave=i,this._partials=n,this._oscillator!==null&&this._oscillator.setPeriodicWave(this._wave)}else{const[n,i]=this._getRealImaginary(t,this._phase),r=this.context.createPeriodicWave(n,i);this._wave=r,this._oscillator!==null&&this._oscillator.setPeriodicWave(this._wave),ft._periodicWaveCache.push({imag:i,partialCount:this._partialCount,partials:this._partials,phase:this._phase,real:n,type:this._type,wave:this._wave}),ft._periodicWaveCache.length>100&&ft._periodicWaveCache.shift()}}}get baseType(){return this._type.replace(this.partialCount.toString(),"")}set baseType(t){this.partialCount&&this._type!=="custom"&&t!=="custom"?this.type=t+this.partialCount:this.type=t}get partialCount(){return this._partialCount}set partialCount(t){Vt(t,0);let e=this._type;const s=/^(sine|triangle|square|sawtooth)(\d+)$/.exec(this._type);if(s&&(e=s[1]),this._type!=="custom")t===0?this.type=e:this.type=e+t.toString();else{const n=new Float32Array(t);this._partials.forEach((i,r)=>n[r]=i),this._partials=Array.from(n),this.type=this._type}}_getRealImaginary(t,e){let n=2048;const i=new Float32Array(n),r=new Float32Array(n);let a=1;if(t==="custom"){if(a=this._partials.length+1,this._partialCount=this._partials.length,n=a,this._partials.length===0)return[i,r]}else{const c=/^(sine|triangle|square|sawtooth)(\d+)$/.exec(t);c?(a=parseInt(c[2],10)+1,this._partialCount=parseInt(c[2],10),t=c[1],a=Math.max(a,2),n=a):this._partialCount=0,this._partials=[]}for(let c=1;c<n;++c){const l=2/(c*Math.PI);let h;switch(t){case"sine":h=c<=a?1:0,this._partials[c-1]=h;break;case"square":h=c&1?2*l:0,this._partials[c-1]=h;break;case"sawtooth":h=l*(c&1?1:-1),this._partials[c-1]=h;break;case"triangle":c&1?h=2*(l*l)*(c-1>>1&1?-1:1):h=0,this._partials[c-1]=h;break;case"custom":h=this._partials[c-1];break;default:throw new TypeError("Oscillator: invalid type: "+t)}h!==0?(i[c]=-h*Math.sin(e*c),r[c]=h*Math.cos(e*c)):(i[c]=0,r[c]=0)}return[i,r]}_inverseFFT(t,e,s){let n=0;const i=t.length;for(let r=0;r<i;r++)n+=t[r]*Math.cos(r*s)+e[r]*Math.sin(r*s);return n}getInitialValue(){const[t,e]=this._getRealImaginary(this._type,0);let s=0;const n=Math.PI*2,i=32;for(let r=0;r<i;r++)s=Math.max(this._inverseFFT(t,e,r/i*n),s);return Tp(-this._inverseFFT(t,e,this._phase)/s,-1,1)}get partials(){return this._partials.slice(0,this.partialCount)}set partials(t){this._partials=t,this._partialCount=this._partials.length,t.length&&(this.type="custom")}get phase(){return this._phase*(180/Math.PI)}set phase(t){this._phase=t*Math.PI/180,this.type=this._type}asArray(){return gt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this._oscillator!==null&&this._oscillator.dispose(),this._wave=void 0,this.frequency.dispose(),this.detune.dispose(),this}}ft._periodicWaveCache=[];class Pi extends de{constructor(){super(...arguments),this.name="AudioToGain",this._norm=new He({context:this.context,mapping:t=>(t+1)/2}),this.input=this._norm,this.output=this._norm}dispose(){return super.dispose(),this._norm.dispose(),this}}class oe extends J{constructor(){const t=D(oe.getDefaults(),arguments,["value"]);super(t),this.name="Multiply",this.override=!1,this._mult=this.input=this.output=new Y({context:this.context,minValue:t.minValue,maxValue:t.maxValue}),this.factor=this._param=this._mult.gain,this.factor.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(J.getDefaults(),{value:0})}dispose(){return super.dispose(),this._mult.dispose(),this}}class Nn extends wt{constructor(){const t=D(Nn.getDefaults(),arguments,["frequency","type","modulationType"]);super(t),this.name="AMOscillator",this._modulationScale=new Pi({context:this.context}),this._modulationNode=new Y({context:this.context}),this._carrier=new ft({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase,type:t.type}),this.frequency=this._carrier.frequency,this.detune=this._carrier.detune,this._modulator=new ft({context:this.context,phase:t.phase,type:t.modulationType}),this.harmonicity=new oe({context:this.context,units:"positive",value:t.harmonicity}),this.frequency.chain(this.harmonicity,this._modulator.frequency),this._modulator.chain(this._modulationScale,this._modulationNode.gain),this._carrier.chain(this._modulationNode,this.output),Q(this,["frequency","detune","harmonicity"])}static getDefaults(){return Object.assign(ft.getDefaults(),{harmonicity:1,modulationType:"square"})}_start(t){this._modulator.start(t),this._carrier.start(t)}_stop(t){this._modulator.stop(t),this._carrier.stop(t)}_restart(t){this._modulator.restart(t),this._carrier.restart(t)}get type(){return this._carrier.type}set type(t){this._carrier.type=t}get baseType(){return this._carrier.baseType}set baseType(t){this._carrier.baseType=t}get partialCount(){return this._carrier.partialCount}set partialCount(t){this._carrier.partialCount=t}get modulationType(){return this._modulator.type}set modulationType(t){this._modulator.type=t}get phase(){return this._carrier.phase}set phase(t){this._carrier.phase=t,this._modulator.phase=t}get partials(){return this._carrier.partials}set partials(t){this._carrier.partials=t}asArray(){return gt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.detune.dispose(),this.harmonicity.dispose(),this._carrier.dispose(),this._modulator.dispose(),this._modulationNode.dispose(),this._modulationScale.dispose(),this}}class Vs extends wt{constructor(){const t=D(Vs.getDefaults(),arguments,["frequency","type","modulationType"]);super(t),this.name="FMOscillator",this._modulationNode=new Y({context:this.context,gain:0}),this._carrier=new ft({context:this.context,detune:t.detune,frequency:0,onstop:()=>this.onstop(this),phase:t.phase,type:t.type}),this.detune=this._carrier.detune,this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this._modulator=new ft({context:this.context,phase:t.phase,type:t.modulationType}),this.harmonicity=new oe({context:this.context,units:"positive",value:t.harmonicity}),this.modulationIndex=new oe({context:this.context,units:"positive",value:t.modulationIndex}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.frequency.chain(this.modulationIndex,this._modulationNode),this._modulator.connect(this._modulationNode.gain),this._modulationNode.connect(this._carrier.frequency),this._carrier.connect(this.output),this.detune.connect(this._modulator.detune),Q(this,["modulationIndex","frequency","detune","harmonicity"])}static getDefaults(){return Object.assign(ft.getDefaults(),{harmonicity:1,modulationIndex:2,modulationType:"square"})}_start(t){this._modulator.start(t),this._carrier.start(t)}_stop(t){this._modulator.stop(t),this._carrier.stop(t)}_restart(t){return this._modulator.restart(t),this._carrier.restart(t),this}get type(){return this._carrier.type}set type(t){this._carrier.type=t}get baseType(){return this._carrier.baseType}set baseType(t){this._carrier.baseType=t}get partialCount(){return this._carrier.partialCount}set partialCount(t){this._carrier.partialCount=t}get modulationType(){return this._modulator.type}set modulationType(t){this._modulator.type=t}get phase(){return this._carrier.phase}set phase(t){this._carrier.phase=t,this._modulator.phase=t}get partials(){return this._carrier.partials}set partials(t){this._carrier.partials=t}asArray(){return gt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.harmonicity.dispose(),this._carrier.dispose(),this._modulator.dispose(),this._modulationNode.dispose(),this.modulationIndex.dispose(),this}}class qs extends wt{constructor(){const t=D(qs.getDefaults(),arguments,["frequency","width"]);super(t),this.name="PulseOscillator",this._widthGate=new Y({context:this.context,gain:0}),this._thresh=new He({context:this.context,mapping:e=>e<=0?-1:1}),this.width=new J({context:this.context,units:"audioRange",value:t.width}),this._triangle=new ft({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase,type:"triangle"}),this.frequency=this._triangle.frequency,this.detune=this._triangle.detune,this._triangle.chain(this._thresh,this.output),this.width.chain(this._widthGate,this._thresh),Q(this,["width","frequency","detune"])}static getDefaults(){return Object.assign(wt.getDefaults(),{detune:0,frequency:440,phase:0,type:"pulse",width:.2})}_start(t){t=this.toSeconds(t),this._triangle.start(t),this._widthGate.gain.setValueAtTime(1,t)}_stop(t){t=this.toSeconds(t),this._triangle.stop(t),this._widthGate.gain.cancelScheduledValues(t),this._widthGate.gain.setValueAtTime(0,t)}_restart(t){this._triangle.restart(t),this._widthGate.gain.cancelScheduledValues(t),this._widthGate.gain.setValueAtTime(1,t)}get phase(){return this._triangle.phase}set phase(t){this._triangle.phase=t}get type(){return"pulse"}get baseType(){return"pulse"}get partials(){return[]}get partialCount(){return 0}set carrierType(t){this._triangle.type=t}asArray(){return gt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this._triangle.dispose(),this.width.dispose(),this._widthGate.dispose(),this._thresh.dispose(),this}}class Pn extends wt{constructor(){const t=D(Pn.getDefaults(),arguments,["frequency","type","spread"]);super(t),this.name="FatOscillator",this._oscillators=[],this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this._spread=t.spread,this._type=t.type,this._phase=t.phase,this._partials=t.partials,this._partialCount=t.partialCount,this.count=t.count,Q(this,["frequency","detune"])}static getDefaults(){return Object.assign(ft.getDefaults(),{count:3,spread:20,type:"sawtooth"})}_start(t){t=this.toSeconds(t),this._forEach(e=>e.start(t))}_stop(t){t=this.toSeconds(t),this._forEach(e=>e.stop(t))}_restart(t){this._forEach(e=>e.restart(t))}_forEach(t){for(let e=0;e<this._oscillators.length;e++)t(this._oscillators[e],e)}get type(){return this._type}set type(t){this._type=t,this._forEach(e=>e.type=t)}get spread(){return this._spread}set spread(t){if(this._spread=t,this._oscillators.length>1){const e=-t/2,s=t/(this._oscillators.length-1);this._forEach((n,i)=>n.detune.value=e+s*i)}}get count(){return this._oscillators.length}set count(t){if(Vt(t,1),this._oscillators.length!==t){this._forEach(e=>e.dispose()),this._oscillators=[];for(let e=0;e<t;e++){const s=new ft({context:this.context,volume:-6-t*1.1,type:this._type,phase:this._phase+e/t*360,partialCount:this._partialCount,onstop:e===0?()=>this.onstop(this):nt});this.type==="custom"&&(s.partials=this._partials),this.frequency.connect(s.frequency),this.detune.connect(s.detune),s.detune.overridden=!1,s.connect(this.output),this._oscillators[e]=s}this.spread=this._spread,this.state==="started"&&this._forEach(e=>e.start())}}get phase(){return this._phase}set phase(t){this._phase=t,this._forEach((e,s)=>e.phase=this._phase+s/this.count*360)}get baseType(){return this._oscillators[0].baseType}set baseType(t){this._forEach(e=>e.baseType=t),this._type=this._oscillators[0].type}get partials(){return this._oscillators[0].partials}set partials(t){this._partials=t,this._partialCount=this._partials.length,t.length&&(this._type="custom",this._forEach(e=>e.partials=t))}get partialCount(){return this._oscillators[0].partialCount}set partialCount(t){this._partialCount=t,this._forEach(e=>e.partialCount=t),this._type=this._oscillators[0].type}asArray(){return gt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.detune.dispose(),this._forEach(t=>t.dispose()),this}}class Dn extends wt{constructor(){const t=D(Dn.getDefaults(),arguments,["frequency","modulationFrequency"]);super(t),this.name="PWMOscillator",this.sourceType="pwm",this._scale=new oe({context:this.context,value:2}),this._pulse=new qs({context:this.context,frequency:t.modulationFrequency}),this._pulse.carrierType="sine",this.modulationFrequency=this._pulse.frequency,this._modulator=new ft({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase}),this.frequency=this._modulator.frequency,this.detune=this._modulator.detune,this._modulator.chain(this._scale,this._pulse.width),this._pulse.connect(this.output),Q(this,["modulationFrequency","frequency","detune"])}static getDefaults(){return Object.assign(wt.getDefaults(),{detune:0,frequency:440,modulationFrequency:.4,phase:0,type:"pwm"})}_start(t){t=this.toSeconds(t),this._modulator.start(t),this._pulse.start(t)}_stop(t){t=this.toSeconds(t),this._modulator.stop(t),this._pulse.stop(t)}_restart(t){this._modulator.restart(t),this._pulse.restart(t)}get type(){return"pwm"}get baseType(){return"pwm"}get partials(){return[]}get partialCount(){return 0}get phase(){return this._modulator.phase}set phase(t){this._modulator.phase=t}asArray(){return gt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this._pulse.dispose(),this._scale.dispose(),this._modulator.dispose(),this}}const bo={am:Nn,fat:Pn,fm:Vs,oscillator:ft,pulse:qs,pwm:Dn};class Ne extends wt{constructor(){const t=D(Ne.getDefaults(),arguments,["frequency","type"]);super(t),this.name="OmniOscillator",this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),Q(this,["frequency","detune"]),this.set(t)}static getDefaults(){return Object.assign(ft.getDefaults(),Vs.getDefaults(),Nn.getDefaults(),Pn.getDefaults(),qs.getDefaults(),Dn.getDefaults())}_start(t){this._oscillator.start(t)}_stop(t){this._oscillator.stop(t)}_restart(t){return this._oscillator.restart(t),this}get type(){let t="";return["am","fm","fat"].some(e=>this._sourceType===e)&&(t=this._sourceType),t+this._oscillator.type}set type(t){t.substr(0,2)==="fm"?(this._createNewOscillator("fm"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(2)):t.substr(0,2)==="am"?(this._createNewOscillator("am"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(2)):t.substr(0,3)==="fat"?(this._createNewOscillator("fat"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(3)):t==="pwm"?(this._createNewOscillator("pwm"),this._oscillator=this._oscillator):t==="pulse"?this._createNewOscillator("pulse"):(this._createNewOscillator("oscillator"),this._oscillator=this._oscillator,this._oscillator.type=t)}get partials(){return this._oscillator.partials}set partials(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&(this._oscillator.partials=t)}get partialCount(){return this._oscillator.partialCount}set partialCount(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&(this._oscillator.partialCount=t)}set(t){return Reflect.has(t,"type")&&t.type&&(this.type=t.type),super.set(t),this}_createNewOscillator(t){if(t!==this._sourceType){this._sourceType=t;const e=bo[t],s=this.now();if(this._oscillator){const n=this._oscillator;n.stop(s),this.context.setTimeout(()=>n.dispose(),this.blockTime)}this._oscillator=new e({context:this.context}),this.frequency.connect(this._oscillator.frequency),this.detune.connect(this._oscillator.detune),this._oscillator.connect(this.output),this._oscillator.onstop=()=>this.onstop(this),this.state==="started"&&this._oscillator.start(s)}}get phase(){return this._oscillator.phase}set phase(t){this._oscillator.phase=t}get sourceType(){return this._sourceType}set sourceType(t){let e="sine";this._oscillator.type!=="pwm"&&this._oscillator.type!=="pulse"&&(e=this._oscillator.type),t==="fm"?this.type="fm"+e:t==="am"?this.type="am"+e:t==="fat"?this.type="fat"+e:t==="oscillator"?this.type=e:t==="pulse"?this.type="pulse":t==="pwm"&&(this.type="pwm")}_getOscType(t,e){return t instanceof bo[e]}get baseType(){return this._oscillator.baseType}set baseType(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&t!=="pulse"&&t!=="pwm"&&(this._oscillator.baseType=t)}get width(){if(this._getOscType(this._oscillator,"pulse"))return this._oscillator.width}get count(){if(this._getOscType(this._oscillator,"fat"))return this._oscillator.count}set count(t){this._getOscType(this._oscillator,"fat")&&be(t)&&(this._oscillator.count=t)}get spread(){if(this._getOscType(this._oscillator,"fat"))return this._oscillator.spread}set spread(t){this._getOscType(this._oscillator,"fat")&&be(t)&&(this._oscillator.spread=t)}get modulationType(){if(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))return this._oscillator.modulationType}set modulationType(t){(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))&&xe(t)&&(this._oscillator.modulationType=t)}get modulationIndex(){if(this._getOscType(this._oscillator,"fm"))return this._oscillator.modulationIndex}get harmonicity(){if(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))return this._oscillator.harmonicity}get modulationFrequency(){if(this._getOscType(this._oscillator,"pwm"))return this._oscillator.modulationFrequency}asArray(){return gt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this.detune.dispose(),this.frequency.dispose(),this._oscillator.dispose(),this}}class Di extends J{constructor(){super(D(Di.getDefaults(),arguments,["value"])),this.override=!1,this.name="Add",this._sum=new Y({context:this.context}),this.input=this._sum,this.output=this._sum,this.addend=this._param,Ie(this._constantSource,this._sum)}static getDefaults(){return Object.assign(J.getDefaults(),{value:0})}dispose(){return super.dispose(),this._sum.dispose(),this}}class zs extends de{constructor(){const t=D(zs.getDefaults(),arguments,["min","max"]);super(t),this.name="Scale",this._mult=this.input=new oe({context:this.context,value:t.max-t.min}),this._add=this.output=new Di({context:this.context,value:t.min}),this._min=t.min,this._max=t.max,this.input.connect(this.output)}static getDefaults(){return Object.assign(de.getDefaults(),{max:1,min:0})}get min(){return this._min}set min(t){this._min=t,this._setRange()}get max(){return this._max}set max(t){this._max=t,this._setRange()}_setRange(){this._add.value=this._min,this._mult.value=this._max-this._min}dispose(){return super.dispose(),this._add.dispose(),this._mult.dispose(),this}}class Fi extends de{constructor(){super(D(Fi.getDefaults(),arguments)),this.name="Zero",this._gain=new Y({context:this.context}),this.output=this._gain,this.input=void 0,ie(this.context.getConstant(0),this._gain)}dispose(){return super.dispose(),zr(this.context.getConstant(0),this._gain),this}}class re extends B{constructor(){const t=D(re.getDefaults(),arguments,["frequency","min","max"]);super(t),this.name="LFO",this._stoppedValue=0,this._units="number",this.convert=!0,this._fromType=K.prototype._fromType,this._toType=K.prototype._toType,this._is=K.prototype._is,this._clampValue=K.prototype._clampValue,this._oscillator=new ft(t),this.frequency=this._oscillator.frequency,this._amplitudeGain=new Y({context:this.context,gain:t.amplitude,units:"normalRange"}),this.amplitude=this._amplitudeGain.gain,this._stoppedSignal=new J({context:this.context,units:"audioRange",value:0}),this._zeros=new Fi({context:this.context}),this._a2g=new Pi({context:this.context}),this._scaler=this.output=new zs({context:this.context,max:t.max,min:t.min}),this.units=t.units,this.min=t.min,this.max=t.max,this._oscillator.chain(this._amplitudeGain,this._a2g,this._scaler),this._zeros.connect(this._a2g),this._stoppedSignal.connect(this._a2g),Q(this,["amplitude","frequency"]),this.phase=t.phase}static getDefaults(){return Object.assign(ft.getDefaults(),{amplitude:1,frequency:"4n",max:1,min:0,type:"sine",units:"number"})}start(t){return t=this.toSeconds(t),this._stoppedSignal.setValueAtTime(0,t),this._oscillator.start(t),this}stop(t){return t=this.toSeconds(t),this._stoppedSignal.setValueAtTime(this._stoppedValue,t),this._oscillator.stop(t),this}sync(){return this._oscillator.sync(),this._oscillator.syncFrequency(),this}unsync(){return this._oscillator.unsync(),this._oscillator.unsyncFrequency(),this}_setStoppedValue(){this._stoppedValue=this._oscillator.getInitialValue(),this._stoppedSignal.value=this._stoppedValue}get min(){return this._toType(this._scaler.min)}set min(t){t=this._fromType(t),this._scaler.min=t}get max(){return this._toType(this._scaler.max)}set max(t){t=this._fromType(t),this._scaler.max=t}get type(){return this._oscillator.type}set type(t){this._oscillator.type=t,this._setStoppedValue()}get partials(){return this._oscillator.partials}set partials(t){this._oscillator.partials=t,this._setStoppedValue()}get phase(){return this._oscillator.phase}set phase(t){this._oscillator.phase=t,this._setStoppedValue()}get units(){return this._units}set units(t){const e=this.min,s=this.max;this._units=t,this.min=e,this.max=s}get state(){return this._oscillator.state}connect(t,e,s){return(t instanceof K||t instanceof J)&&(this.convert=t.convert,this.units=t.units),An(this,t,e,s),this}dispose(){return super.dispose(),this._oscillator.dispose(),this._stoppedSignal.dispose(),this._zeros.dispose(),this._scaler.dispose(),this._a2g.dispose(),this._amplitudeGain.dispose(),this.amplitude.dispose(),this}}function Ur(o,t=1/0){const e=new WeakMap;return function(s,n){Reflect.defineProperty(s,n,{configurable:!0,enumerable:!0,get:function(){return e.get(this)},set:function(i){Vt(i,o,t),e.set(this,i)}})}}function Ce(o,t=1/0){const e=new WeakMap;return function(s,n){Reflect.defineProperty(s,n,{configurable:!0,enumerable:!0,get:function(){return e.get(this)},set:function(i){Vt(this.toSeconds(i),o,t),e.set(this,i)}})}}class Fn extends wt{constructor(){const t=D(Fn.getDefaults(),arguments,["url","onload"]);super(t),this.name="Player",this._activeSources=new Set,this._buffer=new rt({onload:this._onload.bind(this,t.onload),onerror:t.onerror,reverse:t.reverse,url:t.url}),this.autostart=t.autostart,this._loop=t.loop,this._loopStart=t.loopStart,this._loopEnd=t.loopEnd,this._playbackRate=t.playbackRate,this.fadeIn=t.fadeIn,this.fadeOut=t.fadeOut}static getDefaults(){return Object.assign(wt.getDefaults(),{autostart:!1,fadeIn:0,fadeOut:0,loop:!1,loopEnd:0,loopStart:0,onload:nt,onerror:nt,playbackRate:1,reverse:!1})}load(t){return gt(this,void 0,void 0,function*(){return yield this._buffer.load(t),this._onload(),this})}_onload(t=nt){t(),this.autostart&&this.start()}_onSourceEnd(t){this.onstop(this),this._activeSources.delete(t),this._activeSources.size===0&&!this._synced&&this._state.getValueAtTime(this.now())==="started"&&(this._state.cancel(this.now()),this._state.setStateAtTime("stopped",this.now()))}start(t,e,s){return super.start(t,e,s),this}_start(t,e,s){this._loop?e=ns(e,this._loopStart):e=ns(e,0);const n=this.toSeconds(e),i=s;s=ns(s,Math.max(this._buffer.duration-n,0));let r=this.toSeconds(s);r=r/this._playbackRate,t=this.toSeconds(t);const a=new Ls({url:this._buffer,context:this.context,fadeIn:this.fadeIn,fadeOut:this.fadeOut,loop:this._loop,loopEnd:this._loopEnd,loopStart:this._loopStart,onended:this._onSourceEnd.bind(this),playbackRate:this._playbackRate}).connect(this.output);!this._loop&&!this._synced&&(this._state.cancel(t+r),this._state.setStateAtTime("stopped",t+r,{implicitEnd:!0})),this._activeSources.add(a),this._loop&&Xt(i)?a.start(t,n):a.start(t,n,r-this.toSeconds(this.fadeOut))}_stop(t){const e=this.toSeconds(t);this._activeSources.forEach(s=>s.stop(e))}restart(t,e,s){return super.restart(t,e,s),this}_restart(t,e,s){var n;(n=[...this._activeSources].pop())===null||n===void 0||n.stop(t),this._start(t,e,s)}seek(t,e){const s=this.toSeconds(e);if(this._state.getValueAtTime(s)==="started"){const n=this.toSeconds(t);this._stop(s),this._start(s,n)}return this}setLoopPoints(t,e){return this.loopStart=t,this.loopEnd=e,this}get loopStart(){return this._loopStart}set loopStart(t){this._loopStart=t,this.buffer.loaded&&Vt(this.toSeconds(t),0,this.buffer.duration),this._activeSources.forEach(e=>{e.loopStart=t})}get loopEnd(){return this._loopEnd}set loopEnd(t){this._loopEnd=t,this.buffer.loaded&&Vt(this.toSeconds(t),0,this.buffer.duration),this._activeSources.forEach(e=>{e.loopEnd=t})}get buffer(){return this._buffer}set buffer(t){this._buffer.set(t)}get loop(){return this._loop}set loop(t){if(this._loop!==t&&(this._loop=t,this._activeSources.forEach(e=>{e.loop=t}),t)){const e=this._state.getNextState("stopped",this.now());e&&this._state.cancel(e.time)}}get playbackRate(){return this._playbackRate}set playbackRate(t){this._playbackRate=t;const e=this.now(),s=this._state.getNextState("stopped",e);s&&s.implicitEnd&&(this._state.cancel(s.time),this._activeSources.forEach(n=>n.cancelStop())),this._activeSources.forEach(n=>{n.playbackRate.setValueAtTime(t,e)})}get reverse(){return this._buffer.reverse}set reverse(t){this._buffer.reverse=t}get loaded(){return this._buffer.loaded}dispose(){return super.dispose(),this._activeSources.forEach(t=>t.dispose()),this._activeSources.clear(),this._buffer.dispose(),this}}le([Ce(0)],Fn.prototype,"fadeIn",void 0);le([Ce(0)],Fn.prototype,"fadeOut",void 0);class qp extends de{constructor(){super(...arguments),this.name="GainToAudio",this._norm=new He({context:this.context,mapping:t=>Math.abs(t)*2-1}),this.input=this._norm,this.output=this._norm}dispose(){return super.dispose(),this._norm.dispose(),this}}class Rt extends B{constructor(){const t=D(Rt.getDefaults(),arguments,["attack","decay","sustain","release"]);super(t),this.name="Envelope",this._sig=new J({context:this.context,value:0}),this.output=this._sig,this.input=void 0,this.attack=t.attack,this.decay=t.decay,this.sustain=t.sustain,this.release=t.release,this.attackCurve=t.attackCurve,this.releaseCurve=t.releaseCurve,this.decayCurve=t.decayCurve}static getDefaults(){return Object.assign(B.getDefaults(),{attack:.01,attackCurve:"linear",decay:.1,decayCurve:"exponential",release:1,releaseCurve:"exponential",sustain:.5})}get value(){return this.getValueAtTime(this.now())}_getCurve(t,e){if(xe(t))return t;{let s;for(s in Ys)if(Ys[s][e]===t)return s;return t}}_setCurve(t,e,s){if(xe(s)&&Reflect.has(Ys,s)){const n=Ys[s];ze(n)?t!=="_decayCurve"&&(this[t]=n[e]):this[t]=n}else if(jt(s)&&t!=="_decayCurve")this[t]=s;else throw new Error("Envelope: invalid curve: "+s)}get attackCurve(){return this._getCurve(this._attackCurve,"In")}set attackCurve(t){this._setCurve("_attackCurve","In",t)}get releaseCurve(){return this._getCurve(this._releaseCurve,"Out")}set releaseCurve(t){this._setCurve("_releaseCurve","Out",t)}get decayCurve(){return this._getCurve(this._decayCurve,"Out")}set decayCurve(t){this._setCurve("_decayCurve","Out",t)}triggerAttack(t,e=1){this.log("triggerAttack",t,e),t=this.toSeconds(t);let n=this.toSeconds(this.attack);const i=this.toSeconds(this.decay),r=this.getValueAtTime(t);if(r>0){const a=1/n;n=(1-r)/a}if(n<this.sampleTime)this._sig.cancelScheduledValues(t),this._sig.setValueAtTime(e,t);else if(this._attackCurve==="linear")this._sig.linearRampTo(e,n,t);else if(this._attackCurve==="exponential")this._sig.targetRampTo(e,n,t);else{this._sig.cancelAndHoldAtTime(t);let a=this._attackCurve;for(let c=1;c<a.length;c++)if(a[c-1]<=r&&r<=a[c]){a=this._attackCurve.slice(c),a[0]=r;break}this._sig.setValueCurveAtTime(a,t,n,e)}if(i&&this.sustain<1){const a=e*this.sustain,c=t+n;this.log("decay",c),this._decayCurve==="linear"?this._sig.linearRampToValueAtTime(a,i+c):this._sig.exponentialApproachValueAtTime(a,c,i)}return this}triggerRelease(t){this.log("triggerRelease",t),t=this.toSeconds(t);const e=this.getValueAtTime(t);if(e>0){const s=this.toSeconds(this.release);s<this.sampleTime?this._sig.setValueAtTime(0,t):this._releaseCurve==="linear"?this._sig.linearRampTo(0,s,t):this._releaseCurve==="exponential"?this._sig.targetRampTo(0,s,t):(W(jt(this._releaseCurve),"releaseCurve must be either 'linear', 'exponential' or an array"),this._sig.cancelAndHoldAtTime(t),this._sig.setValueCurveAtTime(this._releaseCurve,t,s,e))}return this}getValueAtTime(t){return this._sig.getValueAtTime(t)}triggerAttackRelease(t,e,s=1){return e=this.toSeconds(e),this.triggerAttack(e,s),this.triggerRelease(e+this.toSeconds(t)),this}cancel(t){return this._sig.cancelScheduledValues(this.toSeconds(t)),this}connect(t,e=0,s=0){return An(this,t,e,s),this}asArray(){return gt(this,arguments,void 0,function*(t=1024){const e=t/this.context.sampleRate,s=new En(1,e,this.context.sampleRate),n=this.toSeconds(this.attack)+this.toSeconds(this.decay),i=n+this.toSeconds(this.release),r=i*.1,a=i+r,c=new this.constructor(Object.assign(this.get(),{attack:e*this.toSeconds(this.attack)/a,decay:e*this.toSeconds(this.decay)/a,release:e*this.toSeconds(this.release)/a,context:s}));return c._sig.toDestination(),c.triggerAttackRelease(e*(n+r)/a,0),(yield s.render()).getChannelData(0)})}dispose(){return super.dispose(),this._sig.dispose(),this}}le([Ce(0)],Rt.prototype,"attack",void 0);le([Ce(0)],Rt.prototype,"decay",void 0);le([Ur(0,1)],Rt.prototype,"sustain",void 0);le([Ce(0)],Rt.prototype,"release",void 0);const Ys=(()=>{let t,e;const s=[];for(t=0;t<128;t++)s[t]=Math.sin(t/127*(Math.PI/2));const n=[],i=6.4;for(t=0;t<127;t++){e=t/127;const d=Math.sin(e*(Math.PI*2)*i-Math.PI/2)+1;n[t]=d/10+e*.83}n[127]=1;const r=[],a=5;for(t=0;t<128;t++)r[t]=Math.ceil(t/127*a)/a;const c=[];for(t=0;t<128;t++)e=t/127,c[t]=.5*(1-Math.cos(Math.PI*e));const l=[];for(t=0;t<128;t++){e=t/127;const d=Math.pow(e,3)*4+.2,p=Math.cos(d*Math.PI*2*e);l[t]=Math.abs(p*(1-e))}function h(d){const p=new Array(d.length);for(let f=0;f<d.length;f++)p[f]=1-d[f];return p}function u(d){return d.slice(0).reverse()}return{bounce:{In:h(l),Out:l},cosine:{In:s,Out:u(s)},exponential:"exponential",linear:"linear",ripple:{In:n,Out:h(n)},sine:{In:c,Out:h(c)},step:{In:r,Out:h(r)}}})();class Qt extends B{constructor(){const t=D(Qt.getDefaults(),arguments);super(t),this._scheduledEvents=[],this._synced=!1,this._original_triggerAttack=this.triggerAttack,this._original_triggerRelease=this.triggerRelease,this._syncedRelease=e=>this._original_triggerRelease(e),this._volume=this.output=new gs({context:this.context,volume:t.volume}),this.volume=this._volume.volume,Q(this,"volume")}static getDefaults(){return Object.assign(B.getDefaults(),{volume:0})}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",0),this.context.transport.on("stop",this._syncedRelease),this.context.transport.on("pause",this._syncedRelease),this.context.transport.on("loopEnd",this._syncedRelease)),this}_syncState(){let t=!1;return this._synced||(this._synced=!0,t=!0),t}_syncMethod(t,e){const s=this["_original_"+t]=this[t];this[t]=(...n)=>{const i=n[e],r=this.context.transport.schedule(a=>{n[e]=a,s.apply(this,n)},i);this._scheduledEvents.push(r)}}unsync(){return this._scheduledEvents.forEach(t=>this.context.transport.clear(t)),this._scheduledEvents=[],this._synced&&(this._synced=!1,this.triggerAttack=this._original_triggerAttack,this.triggerRelease=this._original_triggerRelease,this.context.transport.off("stop",this._syncedRelease),this.context.transport.off("pause",this._syncedRelease),this.context.transport.off("loopEnd",this._syncedRelease)),this}triggerAttackRelease(t,e,s,n){const i=this.toSeconds(s),r=this.toSeconds(e);return this.triggerAttack(t,i,n),this.triggerRelease(i+r),this}dispose(){return super.dispose(),this._volume.dispose(),this.unsync(),this._scheduledEvents=[],this}}class kt extends Qt{constructor(){const t=D(kt.getDefaults(),arguments);super(t),this.portamento=t.portamento,this.onsilence=t.onsilence}static getDefaults(){return Object.assign(Qt.getDefaults(),{detune:0,onsilence:nt,portamento:0})}triggerAttack(t,e,s=1){this.log("triggerAttack",t,e,s);const n=this.toSeconds(e);return this._triggerEnvelopeAttack(n,s),this.setNote(t,n),this}triggerRelease(t){this.log("triggerRelease",t);const e=this.toSeconds(t);return this._triggerEnvelopeRelease(e),this}setNote(t,e){const s=this.toSeconds(e),n=t instanceof qt?t.toFrequency():t;if(this.portamento>0&&this.getLevelAtTime(s)>.05){const i=this.toSeconds(this.portamento);this.frequency.exponentialRampTo(n,i,s)}else this.frequency.setValueAtTime(n,s);return this}}le([Ce(0)],kt.prototype,"portamento",void 0);class Us extends Rt{constructor(){super(D(Us.getDefaults(),arguments,["attack","decay","sustain","release"])),this.name="AmplitudeEnvelope",this._gainNode=new Y({context:this.context,gain:0}),this.output=this._gainNode,this.input=this._gainNode,this._sig.connect(this._gainNode.gain),this.output=this._gainNode,this.input=this._gainNode}dispose(){return super.dispose(),this._gainNode.dispose(),this}}class $e extends kt{constructor(){const t=D($e.getDefaults(),arguments);super(t),this.name="Synth",this.oscillator=new Ne(Object.assign({context:this.context,detune:t.detune,onstop:()=>this.onsilence(this)},t.oscillator)),this.frequency=this.oscillator.frequency,this.detune=this.oscillator.detune,this.envelope=new Us(Object.assign({context:this.context},t.envelope)),this.oscillator.chain(this.envelope,this.output),Q(this,["oscillator","frequency","detune","envelope"])}static getDefaults(){return Object.assign(kt.getDefaults(),{envelope:Object.assign(Mt(Rt.getDefaults(),Object.keys(B.getDefaults())),{attack:.005,decay:.1,release:1,sustain:.3}),oscillator:Object.assign(Mt(Ne.getDefaults(),[...Object.keys(wt.getDefaults()),"frequency","detune"]),{type:"triangle"})})}_triggerEnvelopeAttack(t,e){if(this.envelope.triggerAttack(t,e),this.oscillator.start(t),this.envelope.sustain===0){const s=this.toSeconds(this.envelope.attack),n=this.toSeconds(this.envelope.decay);this.oscillator.stop(t+s+n)}}_triggerEnvelopeRelease(t){this.envelope.triggerRelease(t),this.oscillator.stop(t+this.toSeconds(this.envelope.release))}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this.oscillator.dispose(),this.envelope.dispose(),this}}class Es extends kt{constructor(){const t=D(Es.getDefaults(),arguments);super(t),this.name="ModulationSynth",this._carrier=new $e({context:this.context,oscillator:t.oscillator,envelope:t.envelope,onsilence:()=>this.onsilence(this),volume:-10}),this._modulator=new $e({context:this.context,oscillator:t.modulation,envelope:t.modulationEnvelope,volume:-10}),this.oscillator=this._carrier.oscillator,this.envelope=this._carrier.envelope,this.modulation=this._modulator.oscillator,this.modulationEnvelope=this._modulator.envelope,this.frequency=new J({context:this.context,units:"frequency"}),this.detune=new J({context:this.context,value:t.detune,units:"cents"}),this.harmonicity=new oe({context:this.context,value:t.harmonicity,minValue:0}),this._modulationNode=new Y({context:this.context,gain:0}),Q(this,["frequency","harmonicity","oscillator","envelope","modulation","modulationEnvelope","detune"])}static getDefaults(){return Object.assign(kt.getDefaults(),{harmonicity:3,oscillator:Object.assign(Mt(Ne.getDefaults(),[...Object.keys(wt.getDefaults()),"frequency","detune"]),{type:"sine"}),envelope:Object.assign(Mt(Rt.getDefaults(),Object.keys(B.getDefaults())),{attack:.01,decay:.01,sustain:1,release:.5}),modulation:Object.assign(Mt(Ne.getDefaults(),[...Object.keys(wt.getDefaults()),"frequency","detune"]),{type:"square"}),modulationEnvelope:Object.assign(Mt(Rt.getDefaults(),Object.keys(B.getDefaults())),{attack:.5,decay:0,sustain:1,release:.5})})}_triggerEnvelopeAttack(t,e){this._carrier._triggerEnvelopeAttack(t,e),this._modulator._triggerEnvelopeAttack(t,e)}_triggerEnvelopeRelease(t){return this._carrier._triggerEnvelopeRelease(t),this._modulator._triggerEnvelopeRelease(t),this}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this._carrier.dispose(),this._modulator.dispose(),this.frequency.dispose(),this.detune.dispose(),this.harmonicity.dispose(),this._modulationNode.dispose(),this}}class Bi extends Es{constructor(){super(D(Bi.getDefaults(),arguments)),this.name="AMSynth",this._modulationScale=new Pi({context:this.context}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.detune.fan(this._carrier.detune,this._modulator.detune),this._modulator.chain(this._modulationScale,this._modulationNode.gain),this._carrier.chain(this._modulationNode,this.output)}dispose(){return super.dispose(),this._modulationScale.dispose(),this}}class dn extends B{constructor(){const t=D(dn.getDefaults(),arguments,["frequency","type"]);super(t),this.name="BiquadFilter",this._filter=this.context.createBiquadFilter(),this.input=this.output=this._filter,this.Q=new K({context:this.context,units:"number",value:t.Q,param:this._filter.Q}),this.frequency=new K({context:this.context,units:"frequency",value:t.frequency,param:this._filter.frequency}),this.detune=new K({context:this.context,units:"cents",value:t.detune,param:this._filter.detune}),this.gain=new K({context:this.context,units:"decibels",convert:!1,value:t.gain,param:this._filter.gain}),this.type=t.type}static getDefaults(){return Object.assign(B.getDefaults(),{Q:1,type:"lowpass",frequency:350,detune:0,gain:0})}get type(){return this._filter.type}set type(t){W(["lowpass","highpass","bandpass","lowshelf","highshelf","notch","allpass","peaking"].indexOf(t)!==-1,`Invalid filter type: ${t}`),this._filter.type=t}getFrequencyResponse(t=128){const e=new Float32Array(t);for(let r=0;r<t;r++){const c=Math.pow(r/t,2)*19980+20;e[r]=c}const s=new Float32Array(t),n=new Float32Array(t),i=this.context.createBiquadFilter();return i.type=this.type,i.Q.value=this.Q.value,i.frequency.value=this.frequency.value,i.gain.value=this.gain.value,i.getFrequencyResponse(e,s,n),s}dispose(){return super.dispose(),this._filter.disconnect(),this.Q.dispose(),this.frequency.dispose(),this.gain.dispose(),this.detune.dispose(),this}}class Gt extends B{constructor(){const t=D(Gt.getDefaults(),arguments,["frequency","type","rolloff"]);super(t),this.name="Filter",this.input=new Y({context:this.context}),this.output=new Y({context:this.context}),this._filters=[],this._filters=[],this.Q=new J({context:this.context,units:"positive",value:t.Q}),this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.gain=new J({context:this.context,units:"decibels",convert:!1,value:t.gain}),this._type=t.type,this.rolloff=t.rolloff,Q(this,["detune","frequency","gain","Q"])}static getDefaults(){return Object.assign(B.getDefaults(),{Q:1,detune:0,frequency:350,gain:0,rolloff:-12,type:"lowpass"})}get type(){return this._type}set type(t){W(["lowpass","highpass","bandpass","lowshelf","highshelf","notch","allpass","peaking"].indexOf(t)!==-1,`Invalid filter type: ${t}`),this._type=t,this._filters.forEach(s=>s.type=t)}get rolloff(){return this._rolloff}set rolloff(t){const e=be(t)?t:parseInt(t,10),s=[-12,-24,-48,-96];let n=s.indexOf(e);W(n!==-1,`rolloff can only be ${s.join(", ")}`),n+=1,this._rolloff=e,this.input.disconnect(),this._filters.forEach(i=>i.disconnect()),this._filters=new Array(n);for(let i=0;i<n;i++){const r=new dn({context:this.context});r.type=this._type,this.frequency.connect(r.frequency),this.detune.connect(r.detune),this.Q.connect(r.Q),this.gain.connect(r.gain),this._filters[i]=r}this._internalChannels=this._filters,Ie(this.input,...this._internalChannels,this.output)}getFrequencyResponse(t=128){const e=new dn({context:this.context,frequency:this.frequency.value,gain:this.gain.value,Q:this.Q.value,type:this._type,detune:this.detune.value}),s=new Float32Array(t).map(()=>1);return this._filters.forEach(()=>{e.getFrequencyResponse(t).forEach((i,r)=>s[r]*=i)}),e.dispose(),s}dispose(){return super.dispose(),this._filters.forEach(t=>{t.dispose()}),wi(this,["detune","frequency","gain","Q"]),this.frequency.dispose(),this.Q.dispose(),this.detune.dispose(),this.gain.dispose(),this}}class pn extends Rt{constructor(){const t=D(pn.getDefaults(),arguments,["attack","decay","sustain","release"]);super(t),this.name="FrequencyEnvelope",this._octaves=t.octaves,this._baseFrequency=this.toFrequency(t.baseFrequency),this._exponent=this.input=new In({context:this.context,value:t.exponent}),this._scale=this.output=new zs({context:this.context,min:this._baseFrequency,max:this._baseFrequency*Math.pow(2,this._octaves)}),this._sig.chain(this._exponent,this._scale)}static getDefaults(){return Object.assign(Rt.getDefaults(),{baseFrequency:200,exponent:1,octaves:4})}get baseFrequency(){return this._baseFrequency}set baseFrequency(t){const e=this.toFrequency(t);Vt(e,0),this._baseFrequency=e,this._scale.min=this._baseFrequency,this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._scale.max=this._baseFrequency*Math.pow(2,t)}get exponent(){return this._exponent.value}set exponent(t){this._exponent.value=t}dispose(){return super.dispose(),this._exponent.dispose(),this._scale.dispose(),this}}class ee extends kt{constructor(){const t=D(ee.getDefaults(),arguments);super(t),this.name="MonoSynth",this.oscillator=new Ne(Object.assign(t.oscillator,{context:this.context,detune:t.detune,onstop:()=>this.onsilence(this)})),this.frequency=this.oscillator.frequency,this.detune=this.oscillator.detune,this.filter=new Gt(Object.assign(t.filter,{context:this.context})),this.filterEnvelope=new pn(Object.assign(t.filterEnvelope,{context:this.context})),this.envelope=new Us(Object.assign(t.envelope,{context:this.context})),this.oscillator.chain(this.filter,this.envelope,this.output),this.filterEnvelope.connect(this.filter.frequency),Q(this,["oscillator","frequency","detune","filter","filterEnvelope","envelope"])}static getDefaults(){return Object.assign(kt.getDefaults(),{envelope:Object.assign(Mt(Rt.getDefaults(),Object.keys(B.getDefaults())),{attack:.005,decay:.1,release:1,sustain:.9}),filter:Object.assign(Mt(Gt.getDefaults(),Object.keys(B.getDefaults())),{Q:1,rolloff:-12,type:"lowpass"}),filterEnvelope:Object.assign(Mt(pn.getDefaults(),Object.keys(B.getDefaults())),{attack:.6,baseFrequency:200,decay:.2,exponent:2,octaves:3,release:2,sustain:.5}),oscillator:Object.assign(Mt(Ne.getDefaults(),Object.keys(wt.getDefaults())),{type:"sawtooth"})})}_triggerEnvelopeAttack(t,e=1){if(this.envelope.triggerAttack(t,e),this.filterEnvelope.triggerAttack(t),this.oscillator.start(t),this.envelope.sustain===0){const s=this.toSeconds(this.envelope.attack),n=this.toSeconds(this.envelope.decay);this.oscillator.stop(t+s+n)}}_triggerEnvelopeRelease(t){this.envelope.triggerRelease(t),this.filterEnvelope.triggerRelease(t),this.oscillator.stop(t+this.toSeconds(this.envelope.release))}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this.oscillator.dispose(),this.envelope.dispose(),this.filterEnvelope.dispose(),this.filter.dispose(),this}}class xs extends kt{constructor(){const t=D(xs.getDefaults(),arguments);super(t),this.name="DuoSynth",this.voice0=new ee(Object.assign(t.voice0,{context:this.context,onsilence:()=>this.onsilence(this)})),this.voice1=new ee(Object.assign(t.voice1,{context:this.context})),this.harmonicity=new oe({context:this.context,units:"positive",value:t.harmonicity}),this._vibrato=new re({frequency:t.vibratoRate,context:this.context,min:-50,max:50}),this._vibrato.start(),this.vibratoRate=this._vibrato.frequency,this._vibratoGain=new Y({context:this.context,units:"normalRange",gain:t.vibratoAmount}),this.vibratoAmount=this._vibratoGain.gain,this.frequency=new J({context:this.context,units:"frequency",value:440}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.frequency.connect(this.voice0.frequency),this.frequency.chain(this.harmonicity,this.voice1.frequency),this._vibrato.connect(this._vibratoGain),this._vibratoGain.fan(this.voice0.detune,this.voice1.detune),this.detune.fan(this.voice0.detune,this.voice1.detune),this.voice0.connect(this.output),this.voice1.connect(this.output),Q(this,["voice0","voice1","frequency","vibratoAmount","vibratoRate"])}getLevelAtTime(t){return t=this.toSeconds(t),this.voice0.envelope.getValueAtTime(t)+this.voice1.envelope.getValueAtTime(t)}static getDefaults(){return Ht(kt.getDefaults(),{vibratoAmount:.5,vibratoRate:5,harmonicity:1.5,voice0:Ht(Mt(ee.getDefaults(),Object.keys(kt.getDefaults())),{filterEnvelope:{attack:.01,decay:0,sustain:1,release:.5},envelope:{attack:.01,decay:0,sustain:1,release:.5}}),voice1:Ht(Mt(ee.getDefaults(),Object.keys(kt.getDefaults())),{filterEnvelope:{attack:.01,decay:0,sustain:1,release:.5},envelope:{attack:.01,decay:0,sustain:1,release:.5}})})}_triggerEnvelopeAttack(t,e){this.voice0._triggerEnvelopeAttack(t,e),this.voice1._triggerEnvelopeAttack(t,e)}_triggerEnvelopeRelease(t){return this.voice0._triggerEnvelopeRelease(t),this.voice1._triggerEnvelopeRelease(t),this}dispose(){return super.dispose(),this.voice0.dispose(),this.voice1.dispose(),this.frequency.dispose(),this.detune.dispose(),this._vibrato.dispose(),this.vibratoRate.dispose(),this._vibratoGain.dispose(),this.harmonicity.dispose(),this}}class Kt extends Es{constructor(){const t=D(Kt.getDefaults(),arguments);super(t),this.name="FMSynth",this.modulationIndex=new oe({context:this.context,value:t.modulationIndex}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.frequency.chain(this.modulationIndex,this._modulationNode),this.detune.fan(this._carrier.detune,this._modulator.detune),this._modulator.connect(this._modulationNode.gain),this._modulationNode.connect(this._carrier.frequency),this._carrier.connect(this.output)}static getDefaults(){return Object.assign(Es.getDefaults(),{modulationIndex:10})}dispose(){return super.dispose(),this.modulationIndex.dispose(),this}}const xo=[1,1.483,1.932,2.546,2.63,3.897];class Oi extends kt{constructor(){const t=D(Oi.getDefaults(),arguments);super(t),this.name="MetalSynth",this._oscillators=[],this._freqMultipliers=[],this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.frequency=new J({context:this.context,units:"frequency"}),this._amplitude=new Y({context:this.context,gain:0}).connect(this.output),this._highpass=new Gt({Q:0,context:this.context,type:"highpass"}).connect(this._amplitude);for(let e=0;e<xo.length;e++){const s=new Vs({context:this.context,harmonicity:t.harmonicity,modulationIndex:t.modulationIndex,modulationType:"square",onstop:e===0?()=>this.onsilence(this):nt,type:"square"});s.connect(this._highpass),this._oscillators[e]=s;const n=new oe({context:this.context,value:xo[e]});this._freqMultipliers[e]=n,this.frequency.chain(n,s.frequency),this.detune.connect(s.detune)}this._filterFreqScaler=new zs({context:this.context,max:7e3,min:this.toFrequency(t.resonance)}),this.envelope=new Rt({attack:t.envelope.attack,attackCurve:"linear",context:this.context,decay:t.envelope.decay,release:t.envelope.release,sustain:0}),this.envelope.chain(this._filterFreqScaler,this._highpass.frequency),this.envelope.connect(this._amplitude.gain),this._octaves=t.octaves,this.octaves=t.octaves}static getDefaults(){return Ht(kt.getDefaults(),{envelope:Object.assign(Mt(Rt.getDefaults(),Object.keys(B.getDefaults())),{attack:.001,decay:1.4,release:.2}),harmonicity:5.1,modulationIndex:32,octaves:1.5,resonance:4e3})}_triggerEnvelopeAttack(t,e=1){return this.envelope.triggerAttack(t,e),this._oscillators.forEach(s=>s.start(t)),this.envelope.sustain===0&&this._oscillators.forEach(s=>{s.stop(t+this.toSeconds(this.envelope.attack)+this.toSeconds(this.envelope.decay))}),this}_triggerEnvelopeRelease(t){return this.envelope.triggerRelease(t),this._oscillators.forEach(e=>e.stop(t+this.toSeconds(this.envelope.release))),this}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}get modulationIndex(){return this._oscillators[0].modulationIndex.value}set modulationIndex(t){this._oscillators.forEach(e=>e.modulationIndex.value=t)}get harmonicity(){return this._oscillators[0].harmonicity.value}set harmonicity(t){this._oscillators.forEach(e=>e.harmonicity.value=t)}get resonance(){return this._filterFreqScaler.min}set resonance(t){this._filterFreqScaler.min=this.toFrequency(t),this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._filterFreqScaler.max=this._filterFreqScaler.min*Math.pow(2,t)}dispose(){return super.dispose(),this._oscillators.forEach(t=>t.dispose()),this._freqMultipliers.forEach(t=>t.dispose()),this.frequency.dispose(),this.detune.dispose(),this._filterFreqScaler.dispose(),this._amplitude.dispose(),this.envelope.dispose(),this._highpass.dispose(),this}}class Ws extends $e{constructor(){const t=D(Ws.getDefaults(),arguments);super(t),this.name="MembraneSynth",this.portamento=0,this.pitchDecay=t.pitchDecay,this.octaves=t.octaves,Q(this,["oscillator","envelope"])}static getDefaults(){return Ht(kt.getDefaults(),$e.getDefaults(),{envelope:{attack:.001,attackCurve:"exponential",decay:.4,release:1.4,sustain:.01},octaves:10,oscillator:{type:"sine"},pitchDecay:.05})}setNote(t,e){const s=this.toSeconds(e),n=this.toFrequency(t instanceof qt?t.toFrequency():t),i=n*this.octaves;return this.oscillator.frequency.setValueAtTime(i,s),this.oscillator.frequency.exponentialRampToValueAtTime(n,s+this.toSeconds(this.pitchDecay)),this}dispose(){return super.dispose(),this}}le([Ur(0)],Ws.prototype,"octaves",void 0);le([Ce(0)],Ws.prototype,"pitchDecay",void 0);class Li extends Qt{constructor(){const t=D(Li.getDefaults(),arguments);super(t),this.name="NoiseSynth",this.noise=new je(Object.assign({context:this.context},t.noise)),this.envelope=new Us(Object.assign({context:this.context},t.envelope)),this.noise.chain(this.envelope,this.output)}static getDefaults(){return Object.assign(Qt.getDefaults(),{envelope:Object.assign(Mt(Rt.getDefaults(),Object.keys(B.getDefaults())),{decay:.1,sustain:0}),noise:Object.assign(Mt(je.getDefaults(),Object.keys(wt.getDefaults())),{type:"white"})})}triggerAttack(t,e=1){return t=this.toSeconds(t),this.envelope.triggerAttack(t,e),this.noise.start(t),this.envelope.sustain===0&&this.noise.stop(t+this.toSeconds(this.envelope.attack)+this.toSeconds(this.envelope.decay)),this}triggerRelease(t){return t=this.toSeconds(t),this.envelope.triggerRelease(t),this.noise.stop(t+this.toSeconds(this.envelope.release)),this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",0),this._syncMethod("triggerRelease",0)),this}triggerAttackRelease(t,e,s=1){return e=this.toSeconds(e),t=this.toSeconds(t),this.triggerAttack(e,s),this.triggerRelease(e+t),this}dispose(){return super.dispose(),this.noise.dispose(),this.envelope.dispose(),this}}const Vi=new Set;function qi(o){Vi.add(o)}function Wr(o,t){const e=`registerProcessor("${o}", ${t})`;Vi.add(e)}function zp(){return Array.from(Vi).join(`
`)}class Up extends B{constructor(t){super(t),this.name="ToneAudioWorklet",this.workletOptions={},this.onprocessorerror=nt;const e=URL.createObjectURL(new Blob([zp()],{type:"text/javascript"})),s=this._audioWorkletName();this._dummyGain=this.context.createGain(),this._dummyParam=this._dummyGain.gain,this.context.addAudioWorkletModule(e).then(()=>{this.disposed||(this._worklet=this.context.createAudioWorkletNode(s,this.workletOptions),this._worklet.onprocessorerror=this.onprocessorerror.bind(this),this.onReady(this._worklet))})}dispose(){return super.dispose(),this._dummyGain.disconnect(),this._worklet&&(this._worklet.port.postMessage("dispose"),this._worklet.disconnect()),this}}const Wp=`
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
`;qi(Wp);const jp=`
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
`;qi(jp);const $p=`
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
`;qi($p);const jr="feedback-comb-filter",Gp=`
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
`;Wr(jr,Gp);class zi extends Up{constructor(){const t=D(zi.getDefaults(),arguments,["delayTime","resonance"]);super(t),this.name="FeedbackCombFilter",this.input=new Y({context:this.context}),this.output=new Y({context:this.context}),this.delayTime=new K({context:this.context,value:t.delayTime,units:"time",minValue:0,maxValue:1,param:this._dummyParam,swappable:!0}),this.resonance=new K({context:this.context,value:t.resonance,units:"normalRange",param:this._dummyParam,swappable:!0}),Q(this,["resonance","delayTime"])}_audioWorkletName(){return jr}static getDefaults(){return Object.assign(B.getDefaults(),{delayTime:.1,resonance:.5})}onReady(t){Ie(this.input,t,this.output);const e=t.parameters.get("delayTime");this.delayTime.setParam(e);const s=t.parameters.get("feedback");this.resonance.setParam(s)}dispose(){return super.dispose(),this.input.dispose(),this.output.dispose(),this.delayTime.dispose(),this.resonance.dispose(),this}}class Ui extends B{constructor(){const t=D(Ui.getDefaults(),arguments,["frequency","type"]);super(t),this.name="OnePoleFilter",this._frequency=t.frequency,this._type=t.type,this.input=new Y({context:this.context}),this.output=new Y({context:this.context}),this._createFilter()}static getDefaults(){return Object.assign(B.getDefaults(),{frequency:880,type:"lowpass"})}_createFilter(){const t=this._filter,e=this.toFrequency(this._frequency),s=1/(2*Math.PI*e);if(this._type==="lowpass"){const n=1/(s*this.context.sampleRate),i=n-1;this._filter=this.context.createIIRFilter([n,0],[1,i])}else{const n=1/(s*this.context.sampleRate)-1;this._filter=this.context.createIIRFilter([1,-1],[1,n])}this.input.chain(this._filter,this.output),t&&this.context.setTimeout(()=>{this.disposed||(this.input.disconnect(t),t.disconnect())},this.blockTime)}get frequency(){return this._frequency}set frequency(t){this._frequency=t,this._createFilter()}get type(){return this._type}set type(t){this._type=t,this._createFilter()}getFrequencyResponse(t=128){const e=new Float32Array(t);for(let i=0;i<t;i++){const a=Math.pow(i/t,2)*19980+20;e[i]=a}const s=new Float32Array(t),n=new Float32Array(t);return this._filter.getFrequencyResponse(e,s,n),s}dispose(){return super.dispose(),this.input.dispose(),this.output.dispose(),this._filter.disconnect(),this}}class Wi extends B{constructor(){const t=D(Wi.getDefaults(),arguments,["delayTime","resonance","dampening"]);super(t),this.name="LowpassCombFilter",this._combFilter=this.output=new zi({context:this.context,delayTime:t.delayTime,resonance:t.resonance}),this.delayTime=this._combFilter.delayTime,this.resonance=this._combFilter.resonance,this._lowpass=this.input=new Ui({context:this.context,frequency:t.dampening,type:"lowpass"}),this._lowpass.connect(this._combFilter)}static getDefaults(){return Object.assign(B.getDefaults(),{dampening:3e3,delayTime:.1,resonance:.5})}get dampening(){return this._lowpass.frequency}set dampening(t){this._lowpass.frequency=t}dispose(){return super.dispose(),this._combFilter.dispose(),this._lowpass.dispose(),this}}class is extends Qt{constructor(){const t=D(is.getDefaults(),arguments);super(t),this.name="PluckSynth",this._noise=new je({context:this.context,type:"pink"}),this.attackNoise=t.attackNoise,this._lfcf=new Wi({context:this.context,dampening:t.dampening,resonance:t.resonance}),this.resonance=t.resonance,this.release=t.release,this._noise.connect(this._lfcf),this._lfcf.connect(this.output)}static getDefaults(){return Ht(Qt.getDefaults(),{attackNoise:1,dampening:4e3,resonance:.7,release:1})}get dampening(){return this._lfcf.dampening}set dampening(t){this._lfcf.dampening=t}triggerAttack(t,e){const s=this.toFrequency(t);e=this.toSeconds(e);const n=1/s;return this._lfcf.delayTime.setValueAtTime(n,e),this._noise.start(e),this._noise.stop(e+n*this.attackNoise),this._lfcf.resonance.cancelScheduledValues(e),this._lfcf.resonance.setValueAtTime(this.resonance,e),this}triggerRelease(t){return this._lfcf.resonance.linearRampTo(0,this.release,t),this}dispose(){return super.dispose(),this._noise.dispose(),this._lfcf.dispose(),this}}class Dt extends Qt{constructor(){const t=D(Dt.getDefaults(),arguments,["voice","options"]);super(t),this.name="PolySynth",this._availableVoices=[],this._activeVoices=[],this._voices=[],this._gcTimeout=-1,this._averageActiveVoices=0,this._syncedRelease=n=>this.releaseAll(n),W(!be(t.voice),"DEPRECATED: The polyphony count is no longer the first argument.");const e=t.voice.getDefaults();this.options=Object.assign(e,t.options),this.voice=t.voice,this.maxPolyphony=t.maxPolyphony,this._dummyVoice=this._getNextAvailableVoice();const s=this._voices.indexOf(this._dummyVoice);this._voices.splice(s,1),this._gcTimeout=this.context.setInterval(this._collectGarbage.bind(this),1)}static getDefaults(){return Object.assign(Qt.getDefaults(),{maxPolyphony:32,options:{},voice:$e})}get activeVoices(){return this._activeVoices.length}_makeVoiceAvailable(t){this._availableVoices.push(t);const e=this._activeVoices.findIndex(s=>s.voice===t);this._activeVoices.splice(e,1)}_getNextAvailableVoice(){if(this._availableVoices.length)return this._availableVoices.shift();if(this._voices.length<this.maxPolyphony){const t=new this.voice(Object.assign(this.options,{context:this.context,onsilence:this._makeVoiceAvailable.bind(this)}));return W(t instanceof kt,"Voice must extend Monophonic class"),t.connect(this.output),this._voices.push(t),t}else Tn("Max polyphony exceeded. Note dropped.")}_collectGarbage(){if(this._averageActiveVoices=Math.max(this._averageActiveVoices*.95,this.activeVoices),this._availableVoices.length&&this._voices.length>Math.ceil(this._averageActiveVoices+1)){const t=this._availableVoices.shift(),e=this._voices.indexOf(t);this._voices.splice(e,1),this.context.isOffline||t.dispose()}}_triggerAttack(t,e,s){t.forEach(n=>{const i=new un(this.context,n).toMidi(),r=this._getNextAvailableVoice();r&&(r.triggerAttack(n,e,s),this._activeVoices.push({midi:i,voice:r,released:!1}),this.log("triggerAttack",n,e))})}_triggerRelease(t,e){t.forEach(s=>{const n=new un(this.context,s).toMidi(),i=this._activeVoices.find(({midi:r,released:a})=>r===n&&!a);i&&(i.voice.triggerRelease(e),i.released=!0,this.log("triggerRelease",s,e))})}_scheduleEvent(t,e,s,n){W(!this.disposed,"Synth was already disposed"),s<=this.now()?t==="attack"?this._triggerAttack(e,s,n):this._triggerRelease(e,s):this.context.setTimeout(()=>{this.disposed||this._scheduleEvent(t,e,s,n)},s-this.now())}triggerAttack(t,e,s){Array.isArray(t)||(t=[t]);const n=this.toSeconds(e);return this._scheduleEvent("attack",t,n,s),this}triggerRelease(t,e){Array.isArray(t)||(t=[t]);const s=this.toSeconds(e);return this._scheduleEvent("release",t,s),this}triggerAttackRelease(t,e,s,n){const i=this.toSeconds(s);if(this.triggerAttack(t,i,n),jt(e)){W(jt(t),"If the duration is an array, the notes must also be an array"),t=t;for(let r=0;r<t.length;r++){const a=e[Math.min(r,e.length-1)],c=this.toSeconds(a);W(c>0,"The duration must be greater than 0"),this.triggerRelease(t[r],i+c)}}else{const r=this.toSeconds(e);W(r>0,"The duration must be greater than 0"),this.triggerRelease(t,i+r)}return this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",1),this.context.transport.on("stop",this._syncedRelease),this.context.transport.on("pause",this._syncedRelease),this.context.transport.on("loopEnd",this._syncedRelease)),this}set(t){const e=Mt(t,["onsilence","context"]);return this.options=Ht(this.options,e),this._voices.forEach(s=>s.set(e)),this._dummyVoice.set(e),this}get(){return this._dummyVoice.get()}releaseAll(t){const e=this.toSeconds(t);return this._activeVoices.forEach(({voice:s})=>{s.triggerRelease(e)}),this}dispose(){return super.dispose(),this._dummyVoice.dispose(),this._voices.forEach(t=>t.dispose()),this._activeVoices=[],this._availableVoices=[],this.context.clearInterval(this._gcTimeout),this}}class Bn extends Qt{constructor(){const t=D(Bn.getDefaults(),arguments,["urls","onload","baseUrl"],"urls");super(t),this.name="Sampler",this._activeSources=new Map;const e={};Object.keys(t.urls).forEach(s=>{const n=parseInt(s,10);if(W(Hs(s)||be(n)&&isFinite(n),`url key is neither a note or midi pitch: ${s}`),Hs(s)){const i=new qt(this.context,s).toMidi();e[i]=t.urls[s]}else be(n)&&isFinite(n)&&(e[n]=t.urls[n])}),this._buffers=new Ii({urls:e,onload:t.onload,baseUrl:t.baseUrl,onerror:t.onerror}),this.attack=t.attack,this.release=t.release,this.curve=t.curve,this._buffers.loaded&&Promise.resolve().then(t.onload)}static getDefaults(){return Object.assign(Qt.getDefaults(),{attack:0,baseUrl:"",curve:"exponential",onload:nt,onerror:nt,release:.1,urls:{}})}_findClosest(t){let s=0;for(;s<96;){if(this._buffers.has(t+s))return-s;if(this._buffers.has(t-s))return s;s++}throw new Error(`No available buffers for note: ${t}`)}triggerAttack(t,e,s=1){return this.log("triggerAttack",t,e,s),Array.isArray(t)||(t=[t]),t.forEach(n=>{const i=Vr(new qt(this.context,n).toFrequency()),r=Math.round(i),a=i-r,c=this._findClosest(r),l=r-c,h=this._buffers.get(l),u=Lr(c+a),d=new Ls({url:h,context:this.context,curve:this.curve,fadeIn:this.attack,fadeOut:this.release,playbackRate:u}).connect(this.output);d.start(e,0,h.duration/u,s),jt(this._activeSources.get(r))||this._activeSources.set(r,[]),this._activeSources.get(r).push(d),d.onended=()=>{if(this._activeSources&&this._activeSources.has(r)){const p=this._activeSources.get(r),f=p.indexOf(d);f!==-1&&p.splice(f,1)}}}),this}triggerRelease(t,e){return this.log("triggerRelease",t,e),Array.isArray(t)||(t=[t]),t.forEach(s=>{const n=new qt(this.context,s).toMidi();if(this._activeSources.has(n)&&this._activeSources.get(n).length){const i=this._activeSources.get(n);e=this.toSeconds(e),i.forEach(r=>{r.stop(e)}),this._activeSources.set(n,[])}}),this}releaseAll(t){const e=this.toSeconds(t);return this._activeSources.forEach(s=>{for(;s.length;)s.shift().stop(e)}),this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",1)),this}triggerAttackRelease(t,e,s,n=1){const i=this.toSeconds(s);return this.triggerAttack(t,i,n),jt(e)?(W(jt(t),"notes must be an array when duration is array"),t.forEach((r,a)=>{const c=e[Math.min(a,e.length-1)];this.triggerRelease(r,i+this.toSeconds(c))})):this.triggerRelease(t,i+this.toSeconds(e)),this}add(t,e,s){if(W(Hs(t)||isFinite(t),`note must be a pitch or midi: ${t}`),Hs(t)){const n=new qt(this.context,t).toMidi();this._buffers.add(n,e,s)}else this._buffers.add(t,e,s);return this}get loaded(){return this._buffers.loaded}dispose(){return super.dispose(),this._buffers.dispose(),this._activeSources.forEach(t=>{t.forEach(e=>e.dispose())}),this._activeSources.clear(),this}}le([Ce(0)],Bn.prototype,"attack",void 0);le([Ce(0)],Bn.prototype,"release",void 0);class On extends B{constructor(){const t=D(On.getDefaults(),arguments,["fade"]);super(t),this.name="CrossFade",this._panner=this.context.createStereoPanner(),this._split=this.context.createChannelSplitter(2),this._g2a=new qp({context:this.context}),this.a=new Y({context:this.context,gain:0}),this.b=new Y({context:this.context,gain:0}),this.output=new Y({context:this.context}),this._internalChannels=[this.a,this.b],this.fade=new J({context:this.context,units:"normalRange",value:t.fade}),Q(this,"fade"),this.context.getConstant(1).connect(this._panner),this._panner.connect(this._split),this._panner.channelCount=1,this._panner.channelCountMode="explicit",ie(this._split,this.a.gain,0),ie(this._split,this.b.gain,1),this.fade.chain(this._g2a,this._panner.pan),this.a.connect(this.output),this.b.connect(this.output)}static getDefaults(){return Object.assign(B.getDefaults(),{fade:.5})}dispose(){return super.dispose(),this.a.dispose(),this.b.dispose(),this.output.dispose(),this.fade.dispose(),this._g2a.dispose(),this._panner.disconnect(),this._split.disconnect(),this}}class pe extends B{constructor(t){super(t),this.name="Effect",this._dryWet=new On({context:this.context}),this.wet=this._dryWet.fade,this.effectSend=new Y({context:this.context}),this.effectReturn=new Y({context:this.context}),this.input=new Y({context:this.context}),this.output=this._dryWet,this.input.fan(this._dryWet.a,this.effectSend),this.effectReturn.connect(this._dryWet.b),this.wet.setValueAtTime(t.wet,0),this._internalChannels=[this.effectReturn,this.effectSend],Q(this,"wet")}static getDefaults(){return Object.assign(B.getDefaults(),{wet:1})}connectEffect(t){return this._internalChannels.push(t),this.effectSend.chain(t,this.effectReturn),this}dispose(){return super.dispose(),this._dryWet.dispose(),this.effectSend.dispose(),this.effectReturn.dispose(),this.wet.dispose(),this}}class wo extends pe{constructor(t){super(t),this.name="LFOEffect",this._lfo=new re({context:this.context,frequency:t.frequency,amplitude:t.depth}),this.depth=this._lfo.amplitude,this.frequency=this._lfo.frequency,this.type=t.type,Q(this,["frequency","depth"])}static getDefaults(){return Object.assign(pe.getDefaults(),{frequency:1,type:"sine",depth:1})}start(t){return this._lfo.start(t),this}stop(t){return this._lfo.stop(t),this}sync(){return this._lfo.sync(),this}unsync(){return this._lfo.unsync(),this}get type(){return this._lfo.type}set type(t){this._lfo.type=t}dispose(){return super.dispose(),this._lfo.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class ji extends wo{constructor(){const t=D(ji.getDefaults(),arguments,["frequency","baseFrequency","octaves"]);super(t),this.name="AutoFilter",this.filter=new Gt(Object.assign(t.filter,{context:this.context})),this.connectEffect(this.filter),this._lfo.connect(this.filter.frequency),this.octaves=t.octaves,this.baseFrequency=t.baseFrequency}static getDefaults(){return Object.assign(wo.getDefaults(),{baseFrequency:200,octaves:2.6,filter:{type:"lowpass",rolloff:-12,Q:1}})}get baseFrequency(){return this._lfo.min}set baseFrequency(t){this._lfo.min=this.toFrequency(t),this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._lfo.max=this._lfo.min*Math.pow(2,t)}dispose(){return super.dispose(),this.filter.dispose(),this}}class $i extends B{constructor(){const t=D($i.getDefaults(),arguments,["pan"]);super(t),this.name="Panner",this._panner=this.context.createStereoPanner(),this.input=this._panner,this.output=this._panner,this.pan=new K({context:this.context,param:this._panner.pan,value:t.pan,minValue:-1,maxValue:1}),this._panner.channelCount=t.channelCount,this._panner.channelCountMode="explicit",Q(this,"pan")}static getDefaults(){return Object.assign(B.getDefaults(),{pan:0,channelCount:1})}dispose(){return super.dispose(),this._panner.disconnect(),this.pan.dispose(),this}}const Xp="bit-crusher",Hp=`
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
`;Wr(Xp,Hp);class js extends B{constructor(){const t=D(js.getDefaults(),arguments,["channels"]);super(t),this.name="Split",this._splitter=this.input=this.output=this.context.createChannelSplitter(t.channels),this._internalChannels=[this._splitter]}static getDefaults(){return Object.assign(B.getDefaults(),{channels:2})}dispose(){return super.dispose(),this._splitter.disconnect(),this}}class $s extends B{constructor(){const t=D($s.getDefaults(),arguments,["channels"]);super(t),this.name="Merge",this._merger=this.output=this.input=this.context.createChannelMerger(t.channels)}static getDefaults(){return Object.assign(B.getDefaults(),{channels:2})}dispose(){return super.dispose(),this._merger.disconnect(),this}}class hs extends B{constructor(t){super(t),this.name="StereoEffect",this.input=new Y({context:this.context}),this.input.channelCount=2,this.input.channelCountMode="explicit",this._dryWet=this.output=new On({context:this.context,fade:t.wet}),this.wet=this._dryWet.fade,this._split=new js({context:this.context,channels:2}),this._merge=new $s({context:this.context,channels:2}),this.input.connect(this._split),this.input.connect(this._dryWet.a),this._merge.connect(this._dryWet.b),Q(this,["wet"])}connectEffectLeft(...t){this._split.connect(t[0],0,0),Ie(...t),ie(t[t.length-1],this._merge,0,0)}connectEffectRight(...t){this._split.connect(t[0],1,0),Ie(...t),ie(t[t.length-1],this._merge,0,1)}static getDefaults(){return Object.assign(B.getDefaults(),{wet:1})}dispose(){return super.dispose(),this._dryWet.dispose(),this._split.dispose(),this._merge.dispose(),this}}class To extends hs{constructor(t){super(t),this.feedback=new J({context:this.context,value:t.feedback,units:"normalRange"}),this._feedbackL=new Y({context:this.context}),this._feedbackR=new Y({context:this.context}),this._feedbackSplit=new js({context:this.context,channels:2}),this._feedbackMerge=new $s({context:this.context,channels:2}),this._merge.connect(this._feedbackSplit),this._feedbackMerge.connect(this._split),this._feedbackSplit.connect(this._feedbackL,0,0),this._feedbackL.connect(this._feedbackMerge,0,0),this._feedbackSplit.connect(this._feedbackR,1,0),this._feedbackR.connect(this._feedbackMerge,0,1),this.feedback.fan(this._feedbackL.gain,this._feedbackR.gain),Q(this,["feedback"])}static getDefaults(){return Object.assign(hs.getDefaults(),{feedback:.5})}dispose(){return super.dispose(),this.feedback.dispose(),this._feedbackL.dispose(),this._feedbackR.dispose(),this._feedbackSplit.dispose(),this._feedbackMerge.dispose(),this}}class Jt extends To{constructor(){const t=D(Jt.getDefaults(),arguments,["frequency","delayTime","depth"]);super(t),this.name="Chorus",this._depth=t.depth,this._delayTime=t.delayTime/1e3,this._lfoL=new re({context:this.context,frequency:t.frequency,min:0,max:1}),this._lfoR=new re({context:this.context,frequency:t.frequency,min:0,max:1,phase:180}),this._delayNodeL=new ls({context:this.context}),this._delayNodeR=new ls({context:this.context}),this.frequency=this._lfoL.frequency,Q(this,["frequency"]),this._lfoL.frequency.connect(this._lfoR.frequency),this.connectEffectLeft(this._delayNodeL),this.connectEffectRight(this._delayNodeR),this._lfoL.connect(this._delayNodeL.delayTime),this._lfoR.connect(this._delayNodeR.delayTime),this.depth=this._depth,this.type=t.type,this.spread=t.spread}static getDefaults(){return Object.assign(To.getDefaults(),{frequency:1.5,delayTime:3.5,depth:.7,type:"sine",spread:180,feedback:0,wet:.5})}get depth(){return this._depth}set depth(t){this._depth=t;const e=this._delayTime*t;this._lfoL.min=Math.max(this._delayTime-e,0),this._lfoL.max=this._delayTime+e,this._lfoR.min=Math.max(this._delayTime-e,0),this._lfoR.max=this._delayTime+e}get delayTime(){return this._delayTime*1e3}set delayTime(t){this._delayTime=t/1e3,this.depth=this._depth}get type(){return this._lfoL.type}set type(t){this._lfoL.type=t,this._lfoR.type=t}get spread(){return this._lfoR.phase-this._lfoL.phase}set spread(t){this._lfoL.phase=90-t/2,this._lfoR.phase=t/2+90}start(t){return this._lfoL.start(t),this._lfoR.start(t),this}stop(t){return this._lfoL.stop(t),this._lfoR.stop(t),this}sync(){return this._lfoL.sync(),this._lfoR.sync(),this}unsync(){return this._lfoL.unsync(),this._lfoR.unsync(),this}dispose(){return super.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._delayNodeL.dispose(),this._delayNodeR.dispose(),this.frequency.dispose(),this}}class fn extends pe{constructor(){const t=D(fn.getDefaults(),arguments,["distortion"]);super(t),this.name="Distortion",this._shaper=new He({context:this.context,length:4096}),this._distortion=t.distortion,this.connectEffect(this._shaper),this.distortion=t.distortion,this.oversample=t.oversample}static getDefaults(){return Object.assign(pe.getDefaults(),{distortion:.4,oversample:"none"})}get distortion(){return this._distortion}set distortion(t){this._distortion=t;const e=t*100,s=Math.PI/180;this._shaper.setMap(n=>Math.abs(n)<.001?0:(3+e)*n*20*s/(Math.PI+e*Math.abs(n)))}get oversample(){return this._shaper.oversample}set oversample(t){this._shaper.oversample=t}dispose(){return super.dispose(),this._shaper.dispose(),this}}class Co extends pe{constructor(t){super(t),this.name="FeedbackEffect",this._feedbackGain=new Y({context:this.context,gain:t.feedback,units:"normalRange"}),this.feedback=this._feedbackGain.gain,Q(this,"feedback"),this.effectReturn.chain(this._feedbackGain,this.effectSend)}static getDefaults(){return Object.assign(pe.getDefaults(),{feedback:.125})}dispose(){return super.dispose(),this._feedbackGain.dispose(),this.feedback.dispose(),this}}class mn extends Co{constructor(){const t=D(mn.getDefaults(),arguments,["delayTime","feedback"]);super(t),this.name="FeedbackDelay",this._delayNode=new ls({context:this.context,delayTime:t.delayTime,maxDelay:t.maxDelay}),this.delayTime=this._delayNode.delayTime,this.connectEffect(this._delayNode),Q(this,"delayTime")}static getDefaults(){return Object.assign(Co.getDefaults(),{delayTime:.25,maxDelay:1})}dispose(){return super.dispose(),this._delayNode.dispose(),this.delayTime.dispose(),this}}class gn extends hs{constructor(){const t=D(gn.getDefaults(),arguments,["frequency","octaves","baseFrequency"]);super(t),this.name="Phaser",this._lfoL=new re({context:this.context,frequency:t.frequency,min:0,max:1}),this._lfoR=new re({context:this.context,frequency:t.frequency,min:0,max:1,phase:180}),this._baseFrequency=this.toFrequency(t.baseFrequency),this._octaves=t.octaves,this.Q=new J({context:this.context,value:t.Q,units:"positive"}),this._filtersL=this._makeFilters(t.stages,this._lfoL),this._filtersR=this._makeFilters(t.stages,this._lfoR),this.frequency=this._lfoL.frequency,this.frequency.value=t.frequency,this.connectEffectLeft(...this._filtersL),this.connectEffectRight(...this._filtersR),this._lfoL.frequency.connect(this._lfoR.frequency),this.baseFrequency=t.baseFrequency,this.octaves=t.octaves,this._lfoL.start(),this._lfoR.start(),Q(this,["frequency","Q"])}static getDefaults(){return Object.assign(hs.getDefaults(),{frequency:.5,octaves:3,stages:10,Q:10,baseFrequency:350})}_makeFilters(t,e){const s=[];for(let n=0;n<t;n++){const i=this.context.createBiquadFilter();i.type="allpass",this.Q.connect(i.Q),e.connect(i.frequency),s.push(i)}return s}get octaves(){return this._octaves}set octaves(t){this._octaves=t;const e=this._baseFrequency*Math.pow(2,t);this._lfoL.max=e,this._lfoR.max=e}get baseFrequency(){return this._baseFrequency}set baseFrequency(t){this._baseFrequency=this.toFrequency(t),this._lfoL.min=this._baseFrequency,this._lfoR.min=this._baseFrequency,this.octaves=this._octaves}dispose(){return super.dispose(),this.Q.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._filtersL.forEach(t=>t.disconnect()),this._filtersR.forEach(t=>t.disconnect()),this.frequency.dispose(),this}}class At extends pe{constructor(){const t=D(At.getDefaults(),arguments,["decay"]);super(t),this.name="Reverb",this._convolver=this.context.createConvolver(),this.ready=Promise.resolve();const e=this.toSeconds(t.decay);Vt(e,.001),this._decay=e;const s=this.toSeconds(t.preDelay);Vt(s,0),this._preDelay=s,this.generate(),this.connectEffect(this._convolver)}static getDefaults(){return Object.assign(pe.getDefaults(),{decay:1.5,preDelay:.01})}get decay(){return this._decay}set decay(t){t=this.toSeconds(t),Vt(t,.001),this._decay=t,this.generate()}get preDelay(){return this._preDelay}set preDelay(t){t=this.toSeconds(t),Vt(t,0),this._preDelay=t,this.generate()}generate(){return gt(this,void 0,void 0,function*(){const t=this.ready,e=new En(2,this._decay+this._preDelay,this.context.sampleRate),s=new je({context:e}),n=new je({context:e}),i=new $s({context:e});s.connect(i,0,0),n.connect(i,0,1);const r=new Y({context:e}).toDestination();i.connect(r),s.start(0),n.start(0),r.gain.setValueAtTime(0,0),r.gain.setValueAtTime(1,this._preDelay),r.gain.exponentialApproachValueAtTime(0,this._preDelay,this.decay);const a=e.render();return this.ready=a.then(nt),yield t,this._convolver.buffer=(yield a).get(),this})}dispose(){return super.dispose(),this._convolver.disconnect(),this}}class Gi extends hs{constructor(){const t=D(Gi.getDefaults(),arguments,["frequency","depth"]);super(t),this.name="Tremolo",this._lfoL=new re({context:this.context,type:t.type,min:1,max:0}),this._lfoR=new re({context:this.context,type:t.type,min:1,max:0}),this._amplitudeL=new Y({context:this.context}),this._amplitudeR=new Y({context:this.context}),this.frequency=new J({context:this.context,value:t.frequency,units:"frequency"}),this.depth=new J({context:this.context,value:t.depth,units:"normalRange"}),Q(this,["frequency","depth"]),this.connectEffectLeft(this._amplitudeL),this.connectEffectRight(this._amplitudeR),this._lfoL.connect(this._amplitudeL.gain),this._lfoR.connect(this._amplitudeR.gain),this.frequency.fan(this._lfoL.frequency,this._lfoR.frequency),this.depth.fan(this._lfoR.amplitude,this._lfoL.amplitude),this.spread=t.spread}static getDefaults(){return Object.assign(hs.getDefaults(),{frequency:10,type:"sine",depth:.5,spread:180})}start(t){return this._lfoL.start(t),this._lfoR.start(t),this}stop(t){return this._lfoL.stop(t),this._lfoR.stop(t),this}sync(){return this._lfoL.sync(),this._lfoR.sync(),this.context.transport.syncSignal(this.frequency),this}unsync(){return this._lfoL.unsync(),this._lfoR.unsync(),this.context.transport.unsyncSignal(this.frequency),this}get type(){return this._lfoL.type}set type(t){this._lfoL.type=t,this._lfoR.type=t}get spread(){return this._lfoR.phase-this._lfoL.phase}set spread(t){this._lfoL.phase=90-t/2,this._lfoR.phase=t/2+90}dispose(){return super.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._amplitudeL.dispose(),this._amplitudeR.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class ws extends pe{constructor(){const t=D(ws.getDefaults(),arguments,["frequency","depth"]);super(t),this.name="Vibrato",this._delayNode=new ls({context:this.context,delayTime:0,maxDelay:t.maxDelay}),this._lfo=new re({context:this.context,type:t.type,min:0,max:t.maxDelay,frequency:t.frequency,phase:-90}).start().connect(this._delayNode.delayTime),this.frequency=this._lfo.frequency,this.depth=this._lfo.amplitude,this.depth.value=t.depth,Q(this,["frequency","depth"]),this.effectSend.chain(this._delayNode,this.effectReturn)}static getDefaults(){return Object.assign(pe.getDefaults(),{maxDelay:.005,frequency:5,depth:.1,type:"sine"})}get type(){return this._lfo.type}set type(t){this._lfo.type=t}dispose(){return super.dispose(),this._delayNode.dispose(),this._lfo.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class Xi extends B{constructor(){const t=D(Xi.getDefaults(),arguments,["type","size"]);super(t),this.name="Analyser",this._analysers=[],this._buffers=[],this.input=this.output=this._gain=new Y({context:this.context}),this._split=new js({context:this.context,channels:t.channels}),this.input.connect(this._split),Vt(t.channels,1);for(let e=0;e<t.channels;e++)this._analysers[e]=this.context.createAnalyser(),this._split.connect(this._analysers[e],e,0);this.size=t.size,this.type=t.type,this.smoothing=t.smoothing}static getDefaults(){return Object.assign(B.getDefaults(),{size:1024,smoothing:.8,type:"fft",channels:1})}getValue(){return this._analysers.forEach((t,e)=>{const s=this._buffers[e];this._type==="fft"?t.getFloatFrequencyData(s):this._type==="waveform"&&t.getFloatTimeDomainData(s)}),this.channels===1?this._buffers[0]:this._buffers}get size(){return this._analysers[0].frequencyBinCount}set size(t){this._analysers.forEach((e,s)=>{e.fftSize=t*2,this._buffers[s]=new Float32Array(t)})}get channels(){return this._analysers.length}get type(){return this._type}set type(t){W(t==="waveform"||t==="fft",`Analyser: invalid type: ${t}`),this._type=t}get smoothing(){return this._analysers[0].smoothingTimeConstant}set smoothing(t){this._analysers.forEach(e=>e.smoothingTimeConstant=t)}dispose(){return super.dispose(),this._analysers.forEach(t=>t.disconnect()),this._split.dispose(),this._gain.dispose(),this}}class Ss extends B{constructor(){super(D(Ss.getDefaults(),arguments)),this.name="MeterBase",this.input=this.output=this._analyser=new Xi({context:this.context,size:256,type:"waveform"})}dispose(){return super.dispose(),this._analyser.dispose(),this}}class Hi extends Ss{constructor(){const t=D(Hi.getDefaults(),arguments,["size"]);super(t),this.name="FFT",this.normalRange=t.normalRange,this._analyser.type="fft",this.size=t.size}static getDefaults(){return Object.assign(B.getDefaults(),{normalRange:!1,size:1024,smoothing:.8})}getValue(){return this._analyser.getValue().map(e=>this.normalRange?Or(e):e)}get size(){return this._analyser.size}set size(t){this._analyser.size=t}get smoothing(){return this._analyser.smoothing}set smoothing(t){this._analyser.smoothing=t}getFrequencyOfIndex(t){return W(0<=t&&t<this.size,`index must be greater than or equal to 0 and less than ${this.size}`),t*this.context.sampleRate/(this.size*2)}}class Yi extends Ss{constructor(){const t=D(Yi.getDefaults(),arguments,["size"]);super(t),this.name="Waveform",this._analyser.type="waveform",this.size=t.size}static getDefaults(){return Object.assign(Ss.getDefaults(),{size:1024})}getValue(){return this._analyser.getValue()}get size(){return this._analyser.size}set size(t){this._analyser.size=t}}class vt extends B{constructor(){const t=D(vt.getDefaults(),arguments,["solo"]);super(t),this.name="Solo",this.input=this.output=new Y({context:this.context}),vt._allSolos.has(this.context)||vt._allSolos.set(this.context,new Set),vt._allSolos.get(this.context).add(this),this.solo=t.solo}static getDefaults(){return Object.assign(B.getDefaults(),{solo:!1})}get solo(){return this._isSoloed()}set solo(t){t?this._addSolo():this._removeSolo(),vt._allSolos.get(this.context).forEach(e=>e._updateSolo())}get muted(){return this.input.gain.value===0}_addSolo(){vt._soloed.has(this.context)||vt._soloed.set(this.context,new Set),vt._soloed.get(this.context).add(this)}_removeSolo(){vt._soloed.has(this.context)&&vt._soloed.get(this.context).delete(this)}_isSoloed(){return vt._soloed.has(this.context)&&vt._soloed.get(this.context).has(this)}_noSolos(){return!vt._soloed.has(this.context)||vt._soloed.has(this.context)&&vt._soloed.get(this.context).size===0}_updateSolo(){this._isSoloed()?this.input.gain.value=1:this._noSolos()?this.input.gain.value=1:this.input.gain.value=0}dispose(){return super.dispose(),vt._allSolos.get(this.context).delete(this),this._removeSolo(),this}}vt._allSolos=new Map;vt._soloed=new Map;class Qi extends B{constructor(){const t=D(Qi.getDefaults(),arguments,["pan","volume"]);super(t),this.name="PanVol",this._panner=this.input=new $i({context:this.context,pan:t.pan,channelCount:t.channelCount}),this.pan=this._panner.pan,this._volume=this.output=new gs({context:this.context,volume:t.volume}),this.volume=this._volume.volume,this._panner.connect(this._volume),this.mute=t.mute,Q(this,["pan","volume"])}static getDefaults(){return Object.assign(B.getDefaults(),{mute:!1,pan:0,volume:0,channelCount:1})}get mute(){return this._volume.mute}set mute(t){this._volume.mute=t}dispose(){return super.dispose(),this._panner.dispose(),this.pan.dispose(),this._volume.dispose(),this.volume.dispose(),this}}class Ae extends B{constructor(){const t=D(Ae.getDefaults(),arguments,["volume","pan"]);super(t),this.name="Channel",this._solo=this.input=new vt({solo:t.solo,context:this.context}),this._panVol=this.output=new Qi({context:this.context,pan:t.pan,volume:t.volume,mute:t.mute,channelCount:t.channelCount}),this.pan=this._panVol.pan,this.volume=this._panVol.volume,this._solo.connect(this._panVol),Q(this,["pan","volume"])}static getDefaults(){return Object.assign(B.getDefaults(),{pan:0,volume:0,mute:!1,solo:!1,channelCount:1})}get solo(){return this._solo.solo}set solo(t){this._solo.solo=t}get muted(){return this._solo.muted||this.mute}get mute(){return this._panVol.mute}set mute(t){this._panVol.mute=t}_getBus(t){return Ae.buses.has(t)||Ae.buses.set(t,new Y({context:this.context})),Ae.buses.get(t)}send(t,e=0){const s=this._getBus(t),n=new Y({context:this.context,units:"decibels",gain:e});return this.connect(n),n.connect(s),n}receive(t){return this._getBus(t).connect(this),this}dispose(){return super.dispose(),this._panVol.dispose(),this.pan.dispose(),this.volume.dispose(),this._solo.dispose(),this}}Ae.buses=new Map;class he extends B{constructor(){const t=D(he.getDefaults(),arguments,["threshold","ratio"]);super(t),this.name="Compressor",this._compressor=this.context.createDynamicsCompressor(),this.input=this._compressor,this.output=this._compressor,this.threshold=new K({minValue:this._compressor.threshold.minValue,maxValue:this._compressor.threshold.maxValue,context:this.context,convert:!1,param:this._compressor.threshold,units:"decibels",value:t.threshold}),this.attack=new K({minValue:this._compressor.attack.minValue,maxValue:this._compressor.attack.maxValue,context:this.context,param:this._compressor.attack,units:"time",value:t.attack}),this.release=new K({minValue:this._compressor.release.minValue,maxValue:this._compressor.release.maxValue,context:this.context,param:this._compressor.release,units:"time",value:t.release}),this.knee=new K({minValue:this._compressor.knee.minValue,maxValue:this._compressor.knee.maxValue,context:this.context,convert:!1,param:this._compressor.knee,units:"decibels",value:t.knee}),this.ratio=new K({minValue:this._compressor.ratio.minValue,maxValue:this._compressor.ratio.maxValue,context:this.context,convert:!1,param:this._compressor.ratio,units:"positive",value:t.ratio}),Q(this,["knee","release","attack","ratio","threshold"])}static getDefaults(){return Object.assign(B.getDefaults(),{attack:.003,knee:30,ratio:12,release:.25,threshold:-24})}get reduction(){return this._compressor.reduction}dispose(){return super.dispose(),this._compressor.disconnect(),this.attack.dispose(),this.release.dispose(),this.threshold.dispose(),this.ratio.dispose(),this.knee.dispose(),this}}class Zi extends B{constructor(){const t=D(Zi.getDefaults(),arguments,["threshold"]);super(t),this.name="Limiter",this._compressor=this.input=this.output=new he({context:this.context,ratio:20,attack:.003,release:.01,threshold:t.threshold}),this.threshold=this._compressor.threshold,Q(this,"threshold")}static getDefaults(){return Object.assign(B.getDefaults(),{threshold:-12})}get reduction(){return this._compressor.reduction}dispose(){return super.dispose(),this._compressor.dispose(),this.threshold.dispose(),this}}It().transport;function Ct(){return It().transport}It().destination;It().destination;function ko(){return It().destination}It().listener;It().draw;function Eo(){return It().draw}It();function So(o,t){const e=new Map,s=new Dt(Kt,{harmonicity:2.5,modulationIndex:8,oscillator:{type:"sine"},envelope:{attack:.01,decay:.5,sustain:.2,release:1},modulation:{type:"triangle"},modulationEnvelope:{attack:.01,decay:.3,sustain:0,release:.5}});e.set("piano",s);const n=new Dt(xs,{maxPolyphony:16,vibratoAmount:.15,vibratoRate:5,voice0:{oscillator:{type:"fatsawtooth",spread:20},envelope:{attack:.5,decay:.2,sustain:.6,release:1.2}},voice1:{oscillator:{type:"fatsawtooth",spread:20},envelope:{attack:.6,decay:.2,sustain:.6,release:1.4}}});e.set("strings",n);const i=new ee({oscillator:{type:"square"},envelope:{attack:.02,decay:.2,sustain:.5,release:.4},filterEnvelope:{attack:.01,decay:.1,sustain:.5,release:.3,baseFrequency:200,octaves:2.5}});e.set("bass",i);const r=new Dt(Kt,{harmonicity:2,modulationIndex:5,oscillator:{type:"sine"},envelope:{attack:.05,decay:.2,sustain:.4,release:.6},modulation:{type:"square"},modulationEnvelope:{attack:.02,decay:.1,sustain:.3,release:.4}});e.set("synth",r);const a={noise:new Li({noise:{type:"pink"},envelope:{attack:.005,decay:.1,sustain:0}}),membrane:new Ws({pitchDecay:.08,octaves:6,envelope:{attack:.001,decay:.2,sustain:0,release:.2}}),metal:new Oi({frequency:200,envelope:{attack:.001,decay:.08,sustain:0,release:.08},harmonicity:5.1,modulationIndex:32,resonance:5e3,octaves:1.5})};e.set("drums",a);const c=new Dt(Bi,{harmonicity:3,oscillator:{type:"square"},envelope:{attack:.01,decay:.1,sustain:.9,release:.3},modulation:{type:"square"},modulationEnvelope:{attack:.5,decay:.1,sustain:.9,release:.3}});e.set("organ",c);const l=new Dt(Kt,{harmonicity:10,modulationIndex:14,oscillator:{type:"sine"},envelope:{attack:.001,decay:2,sustain:0,release:2},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:1.5,sustain:0,release:1.5}});e.set("bells",l);const h=new is({attackNoise:1,dampening:4e3,resonance:.9});e.set("pluck",h);const u=new Dt(xs,{maxPolyphony:16,vibratoAmount:.2,vibratoRate:3,voice0:{oscillator:{type:"sine"},envelope:{attack:1.2,decay:.5,sustain:.8,release:3}},voice1:{oscillator:{type:"triangle"},envelope:{attack:1.5,decay:.5,sustain:.8,release:3.5}}});e.set("pad",u);const d=new ee({oscillator:{type:"sawtooth"},envelope:{attack:.005,decay:.2,sustain:.6,release:.3},filterEnvelope:{attack:.01,decay:.15,sustain:.5,release:.2,baseFrequency:800,octaves:3},filter:{Q:6,type:"lowpass",rolloff:-24}});d.set({portamento:.05}),e.set("lead",d);const p=new Dt(Kt,{harmonicity:1,modulationIndex:4,oscillator:{type:"sawtooth"},envelope:{attack:.1,decay:.2,sustain:.7,release:.4},modulation:{type:"sine"},modulationEnvelope:{attack:.08,decay:.2,sustain:.6,release:.3}});e.set("brass",p);const f=new Dt(Kt,{harmonicity:2,modulationIndex:3.5,oscillator:{type:"sine"},envelope:{attack:.08,decay:.3,sustain:.6,release:.8},modulation:{type:"triangle"},modulationEnvelope:{attack:.06,decay:.2,sustain:.4,release:.5}});e.set("woodwind",f);const g=new Dt(Kt,{harmonicity:1.5,modulationIndex:4,oscillator:{type:"sine"},envelope:{attack:.001,decay:.5,sustain:0,release:.5},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:.3,sustain:0,release:.3}});e.set("marimba",g);const m=new is({attackNoise:.8,dampening:5e3,resonance:.97});e.set("harp",m);const _=new is({attackNoise:1.5,dampening:3500,resonance:.92});e.set("guitar",_);const C=new Dt(Kt,{harmonicity:7,modulationIndex:15,oscillator:{type:"sine"},envelope:{attack:.01,decay:.8,sustain:.2,release:1.5},modulation:{type:"sine"},modulationEnvelope:{attack:.01,decay:.5,sustain:.1,release:1}});e.set("sitar",C);const S=new Dt(Kt,{harmonicity:4,modulationIndex:2,oscillator:{type:"sine"},envelope:{attack:.001,decay:.6,sustain:0,release:.6},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:.4,sustain:0,release:.4}});e.set("kalimba",S);const k=new ee({oscillator:{type:"sawtooth"},envelope:{attack:.15,decay:.3,sustain:.8,release:1.5},filterEnvelope:{attack:.1,decay:.2,sustain:.7,release:1,baseFrequency:300,octaves:2},filter:{Q:1,type:"lowpass",rolloff:-12}});e.set("cello",k);const b=new Dt(Kt,{harmonicity:1,modulationIndex:1.5,oscillator:{type:"sine"},envelope:{attack:.08,decay:.2,sustain:.6,release:.8},modulation:{type:"triangle"},modulationEnvelope:{attack:.05,decay:.15,sustain:.3,release:.5}});e.set("flute",b);const x=new Dt(xs,{maxPolyphony:16,vibratoAmount:.25,vibratoRate:4,voice0:{oscillator:{type:"sine"},envelope:{attack:1,decay:.5,sustain:.8,release:4}},voice1:{oscillator:{type:"triangle"},envelope:{attack:1.2,decay:.5,sustain:.8,release:4.5}}});e.set("choir",x);const T=new ee({oscillator:{type:"sine"},envelope:{attack:.01,decay:.15,sustain:.7,release:.3},filterEnvelope:{attack:.01,decay:.1,sustain:.8,release:.2,baseFrequency:100,octaves:1},filter:{Q:1,type:"lowpass",rolloff:-24}});e.set("subbass",T);const v=new ee({oscillator:{type:"sawtooth"},envelope:{attack:.01,decay:.2,sustain:.5,release:.3},filterEnvelope:{attack:.01,decay:.3,sustain:.2,release:.3,baseFrequency:100,octaves:4},filter:{Q:8,type:"lowpass",rolloff:-24}});if(e.set("wobble",v),o&&t)for(const[M,A]of e){const I=t.get(M);I&&o.connectInstrument(A,M,I)}else for(const[,M]of e)ot(M)?(M.noise.toDestination(),M.membrane.toDestination(),M.metal.toDestination()):M.toDestination();return e}function ot(o){return typeof o=="object"&&"noise"in o&&"membrane"in o&&"metal"in o}function Yp(o){return o instanceof is}const Qp={piano:0,bass:0,drums:0,pad:0,organ:0,strings:-.2,pluck:-.25,brass:-.3,marimba:-.15,synth:.15,bells:.3,woodwind:.25,harp:.35,lead:.1,guitar:-.1,sitar:.2,kalimba:-.2,cello:-.25,flute:.3,choir:0,subbass:0,wobble:.05};class Ao{constructor(){y(this,"masterChannel");y(this,"masterCompressor");y(this,"masterReverb");y(this,"masterLimiter");y(this,"trackChannels",new Map);y(this,"perTrackEffects",new Map);y(this,"trackEffectNodes",new Map);this.masterLimiter=new Zi(-1),this.masterReverb=new At({decay:3,wet:.3}),this.masterCompressor=new he({threshold:-18,ratio:3}),this.masterChannel=new Ae({volume:-3}),this.masterChannel.connect(this.masterCompressor),this.masterCompressor.connect(this.masterReverb),this.masterReverb.connect(this.masterLimiter),this.masterLimiter.toDestination()}connectInstrument(t,e,s){const n=new Ae({volume:0});n.pan.value=Qp[e]??0,this.trackChannels.set(s,n);const i=[],r=new Gt({frequency:2e4,type:"lowpass",rolloff:-12});i.push(r);const a={automationFilter:r};switch(e){case"piano":{const c=new Jt({frequency:1.5,delayTime:3.5,depth:.7,wet:.15}).start();if(i.push(c),a.chorus=c,ot(t))break;t.connect(c),c.connect(r);break}case"strings":{if(ot(t))break;const c=new Jt({frequency:.8,delayTime:3.5,depth:.5,wet:.1}).start(),l=new At({decay:4,wet:.5});i.push(c,l),a.chorus=c,a.reverb=l,t.connect(c),c.connect(l),l.connect(r);break}case"bass":{const c=new he({threshold:-12,ratio:4,attack:.003,release:.1}),l=new Gt({frequency:300,type:"lowpass",rolloff:-12});if(i.push(c,l),ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"synth":{const c=new mn({delayTime:"8n",feedback:.3,wet:.2});if(i.push(c),a.delay=c,ot(t))break;t.connect(c),c.connect(r);break}case"drums":{const c=new Gt({frequency:60,type:"highpass"}),l=new he({threshold:-15,ratio:3,attack:.001,release:.05});i.push(c,l),ot(t)&&(t.noise.connect(c),t.membrane.connect(c),t.metal.connect(c),c.connect(l),l.connect(r));break}case"organ":{const c=new Jt({frequency:4,delayTime:2.5,depth:.8,wet:.5}).start(),l=new Gi({frequency:5,depth:.6}).start();if(i.push(c,l),a.chorus=c,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"bells":{const c=new At({decay:5,wet:.6});if(i.push(c),a.reverb=c,ot(t))break;t.connect(c),c.connect(r);break}case"pluck":{const c=new Jt({frequency:1.5,delayTime:3.5,depth:.4,wet:.15}).start(),l=new he({threshold:-15,ratio:3});if(i.push(c,l),a.chorus=c,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"pad":{const c=new gn({frequency:.5,octaves:3,baseFrequency:350}),l=new At({decay:6,wet:.7});if(i.push(c,l),a.reverb=l,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"lead":{const c=new fn({distortion:.2,wet:.3}),l=new ws({frequency:5,depth:.1}),h=new mn({delayTime:"8n",feedback:.25,wet:.2});if(i.push(c,l,h),a.distortion=c,a.delay=h,ot(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(r);break}case"brass":{const c=new he({threshold:-15,ratio:3}),l=new At({decay:1.5,wet:.3});if(i.push(c,l),a.reverb=l,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"woodwind":{const c=new Gt({frequency:1800,type:"bandpass",Q:1.5}),l=new At({decay:2.5,wet:.4}),h=new Jt({frequency:1,delayTime:3,depth:.3,wet:.15}).start();if(i.push(c,l,h),a.reverb=l,a.chorus=h,ot(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(r);break}case"marimba":{const c=new At({decay:2,wet:.4});if(i.push(c),a.reverb=c,ot(t))break;t.connect(c),c.connect(r);break}case"harp":{const c=new At({decay:4,wet:.5}),l=new Jt({frequency:1,delayTime:3,depth:.3,wet:.2}).start();if(i.push(c,l),a.reverb=c,a.chorus=l,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"guitar":{const c=new Jt({frequency:1.2,delayTime:3,depth:.4,wet:.12}).start(),l=new At({decay:1.5,wet:.25});if(i.push(c,l),a.chorus=c,a.reverb=l,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"sitar":{const c=new ws({frequency:5.5,depth:.15}),l=new At({decay:4,wet:.5});if(i.push(c,l),a.reverb=l,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"kalimba":{const c=new At({decay:3,wet:.45});if(i.push(c),a.reverb=c,ot(t))break;t.connect(c),c.connect(r);break}case"cello":{const c=new ws({frequency:4,depth:.1}),l=new Jt({frequency:.6,delayTime:3.5,depth:.4,wet:.15}).start(),h=new At({decay:3,wet:.4});if(i.push(c,l,h),a.chorus=l,a.reverb=h,ot(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(r);break}case"flute":{const c=new Gt({frequency:2500,type:"bandpass",Q:1.2}),l=new At({decay:3,wet:.45}),h=new Jt({frequency:1.2,delayTime:3,depth:.2,wet:.1}).start();if(i.push(c,l,h),a.reverb=l,a.chorus=h,ot(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(r);break}case"choir":{const c=new gn({frequency:.3,octaves:2,baseFrequency:400}),l=new At({decay:5,wet:.65});if(i.push(c,l),a.reverb=l,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"subbass":{const c=new he({threshold:-10,ratio:5,attack:.003,release:.1}),l=new Gt({frequency:200,type:"lowpass",rolloff:-24});if(i.push(c,l),ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"wobble":{const c=new ji({frequency:4,baseFrequency:100,octaves:4,depth:.8}).start(),l=new fn({distortion:.3,wet:.4}),h=new he({threshold:-12,ratio:4,attack:.003,release:.1});if(i.push(c,l,h),a.distortion=l,ot(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(r);break}default:{ot(t)?(t.noise.connect(r),t.membrane.connect(r),t.metal.connect(r)):t.connect(r);break}}return r.connect(n),this.perTrackEffects.set(s,i),this.trackEffectNodes.set(s,a),n.connect(this.masterChannel),n}setTrackVolume(t,e){const s=this.trackChannels.get(t);s&&(s.volume.value=e<=0?-1/0:20*Math.log10(e))}muteTrack(t,e){const s=this.trackChannels.get(t);s&&(s.mute=e)}getTrackChannel(t){return this.trackChannels.get(t)}setTrackParam(t,e,s){const n=this.trackChannels.get(t),i=this.trackEffectNodes.get(t);switch(e){case"volume":n&&n.volume.rampTo(s<=0?-60:20*Math.log10(s),.05);break;case"pan":n&&n.pan.rampTo(Math.max(-1,Math.min(1,s)),.05);break;case"filterCutoff":i!=null&&i.automationFilter&&i.automationFilter.frequency.rampTo(Math.max(20,Math.min(2e4,s)),.05);break;case"filterResonance":i!=null&&i.automationFilter&&i.automationFilter.Q.rampTo(Math.max(0,Math.min(20,s)),.05);break;case"reverbWet":i!=null&&i.reverb&&i.reverb.wet.rampTo(Math.max(0,Math.min(1,s)),.05);break;case"delayWet":i!=null&&i.delay&&i.delay.wet.rampTo(Math.max(0,Math.min(1,s)),.05);break;case"delayFeedback":i!=null&&i.delay&&i.delay.feedback.rampTo(Math.max(0,Math.min(.95,s)),.05);break;case"distortion":i!=null&&i.distortion&&(i.distortion.distortion=Math.max(0,Math.min(1,s)));break;case"chorusWet":i!=null&&i.chorus&&i.chorus.wet.rampTo(Math.max(0,Math.min(1,s)),.05);break;case"tempo":Ct().bpm.value=Math.max(20,Math.min(300,s));break}}dispose(){for(const[,t]of this.perTrackEffects)t.forEach(e=>e.dispose());for(const[,t]of this.trackChannels)t.dispose();this.perTrackEffects.clear(),this.trackChannels.clear(),this.trackEffectNodes.clear(),this.masterChannel.dispose(),this.masterCompressor.dispose(),this.masterReverb.dispose(),this.masterLimiter.dispose()}}class Mo{constructor(t){y(this,"lanes",[]);y(this,"effects");this.effects=t}setLanes(t){this.lanes=t}applyAtBeat(t){for(const e of this.lanes){const s=this.evaluateLane(e,t);s!==void 0&&this.effects.setTrackParam(e.trackId,e.param,s)}}evaluateLane(t,e){const{points:s}=t;if(s.length===0||e<s[0].beat)return;if(e>=s[s.length-1].beat)return s[s.length-1].value;let n=0,i=s.length-1;for(;n<i-1;){const h=n+i>>1;s[h].beat<=e?n=h:i=h}const r=s[n],a=s[i],c=a.beat-r.beat;if(c<=0)return r.value;const l=(e-r.beat)/c;return this.interpolate(r.value,a.value,l,a.curve)}interpolate(t,e,s,n){switch(n){case"step":return t;case"linear":return t+(e-t)*s;case"exponential":{const i=Math.max(.001,t),r=Math.max(.001,e);return i*Math.pow(r/i,s)}case"smooth":{const i=s*s*(3-2*s);return t+(e-t)*i}default:return t+(e-t)*s}}}class Zp{constructor(){y(this,"trackNotes",new Map);y(this,"trackPhrases",new Map)}setTrackNotes(t,e){const s=[...e].sort((n,i)=>n.startBeat-i.startBeat);this.trackNotes.set(t,s),this.trackPhrases.set(t,this.detectPhrases(s))}processNote(t,e,s){const n=t.startBeat-1;let i=t.velocity,r=t.duration,a=n;((s==null?void 0:s.phraseShaping)??!0)&&(i=this.applyPhraseShaping(t,i));const l=t.articulation??"normal",h=this.applyArticulation(l,i,r);i=h.velocity,r=h.duration;const u=(s==null?void 0:s.grooveTemplate)??"straight";a=this.applyGrooveTemplate(u,a,t,e),i=Math.max(1,Math.min(127,Math.round(i))),r=Math.max(.01,r),a=Math.max(0,a);let d;return((s==null?void 0:s.dynamicSynthesis)??!0)&&(d=this.computeSynthParams(i,e)),{time:a,velocity:i,duration:r,synthParams:d}}detectPhrases(t){if(t.length===0)return[];const e=[];let s=0;for(let n=1;n<t.length;n++){const i=t[n-1].startBeat+t[n-1].duration;t[n].startBeat-i>1&&(e.push({startIdx:s,endIdx:n,noteCount:n-s}),s=n)}return e.push({startIdx:s,endIdx:t.length,noteCount:t.length-s}),e}applyPhraseShaping(t,e){const s=this.trackPhrases.get(t.trackId),n=this.trackNotes.get(t.trackId);if(!s||!n||s.length===0)return e;const i=n.findIndex(u=>u.startBeat===t.startBeat&&u.pitch===t.pitch);if(i===-1)return e;const r=s.find(u=>i>=u.startIdx&&i<u.endIdx);if(!r||r.noteCount<=1)return e;const a=(i-r.startIdx)/(r.noteCount-1),c=.6;let l;if(a<=c){const u=a/c;l=u*u}else{const u=(a-c)/(1-c);l=1-u*u*.6}const h=(l-.5)*.3;return e*(1+h)}applyArticulation(t,e,s){switch(t){case"staccato":return{velocity:e*1.1,duration:s*.3};case"legato":return{velocity:e*.95,duration:s*1.05};case"accent":return{velocity:e*1.2,duration:s};case"tenuto":return{velocity:e,duration:s*1.1};case"ghost":return{velocity:e*.3,duration:s};case"normal":default:return{velocity:e,duration:s}}}applyGrooveTemplate(t,e,s,n){switch(t){case"straight":return this.applyStraight(e,n);case"jazz-swing":return this.applyJazzSwing(e);case"funk":return this.applyFunk(e);case"rubato":return this.applyRubato(e,s);case"push":return this.applyPush(e,n);case"drag":return this.applyDrag(e,n);default:return this.applyStraight(e,n)}}applyStraight(t,e){const n={drums:.004,bass:.006,piano:.008,lead:.008,strings:.012,pad:.015,harp:.01,bells:.008,synth:.008,organ:.006,pluck:.008,brass:.01,woodwind:.01,marimba:.006,guitar:.008,sitar:.008,kalimba:.006,cello:.012,flute:.008,choir:.015,subbass:.004,wobble:.004}[e]??.008,i=(Math.random()*2-1)*n;return t+i}applyJazzSwing(t){const e=t%1;if(Math.abs(e-.5)<.05)return t+.055;const n=(Math.random()*2-1)*.006;return t+n}applyFunk(t){const e=t%4,s=t%1;if(Math.abs(e-1)<.05||Math.abs(e-3)<.05)return t-.015;const n=s*4%1;if(n>.1&&n<.9){const r=Math.random()*.02-.005;return t+r}const i=(Math.random()*2-1)*.005;return t+i}applyRubato(t,e){const s=this.trackPhrases.get(e.trackId),n=this.trackNotes.get(e.trackId);if(!s||!n)return t+(Math.random()*2-1)*.01;const i=n.findIndex(l=>l.startBeat===e.startBeat&&l.pitch===e.pitch);if(i===-1)return t;const r=s.find(l=>i>=l.startIdx&&i<l.endIdx);if(!r||r.noteCount<=1)return t;const a=(i-r.startIdx)/(r.noteCount-1),c=Math.sin(a*Math.PI*2)*.025;return t+c}applyPush(t,e){const n=(Math.random()*2-1)*.004;return t+-.016+n}applyDrag(t,e){const n=(Math.random()*2-1)*.004;return t+.016+n}computeSynthParams(t,e){if(!["piano","synth","bells","brass","woodwind","marimba","sitar","kalimba","flute"].includes(e))return;let n;return t<40?n=3:t<=80?n=5+(t-40)/40*3:t<=100?n=8+(t-80)/20*2:n=10+(t-100)/27*4,{modulationIndex:n}}}const Kp=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function Un(o){const t=Math.floor(o/12)-1;return`${Kp[o%12]}${t}`}class Jp{constructor(){y(this,"instruments");y(this,"effects");y(this,"automationEngine");y(this,"expressionEngine");y(this,"beatCallbacks",[]);y(this,"noteCallbacks",[]);y(this,"scheduledEvents",[]);y(this,"beatEvent",null);y(this,"automationEvent",null);y(this,"loopStartBeat",null);y(this,"loopEndBeat",null);y(this,"lastScheduledTime",-1);y(this,"scheduleOffset",0);this.effects=new Ao,this.automationEngine=new Mo(this.effects),this.expressionEngine=new Zp,this.instruments=So()}scheduleComposition(t){this.clearScheduled();const{tempo:e}=t.metadata;Ct().bpm.value=e,this.disposeInstruments(),this.effects.dispose(),this.effects=new Ao,this.automationEngine=new Mo(this.effects);const s=new Map;for(const n of t.tracks)s.has(n.instrument)||s.set(n.instrument,n.id);this.instruments=So(this.effects,s);for(const n of t.tracks)this.effects.setTrackVolume(n.id,n.volume??.8),this.effects.muteTrack(n.id,n.muted??!1);for(const n of t.tracks){if(n.muted)continue;const i=this.instruments.get(n.instrument);if(!i)continue;this.expressionEngine.setTrackNotes(n.id,n.notes);const r=[...n.notes].sort((a,c)=>a.startBeat-c.startBeat);this.lastScheduledTime=-1,this.scheduleOffset=0;for(const a of r)this.scheduleNote(a,i,n.instrument,n.volume??.8,n.expression)}this.beatEvent=Ct().scheduleRepeat(n=>{const r=Ct().position.split(":"),a=parseFloat(r[0])*4+parseFloat(r[1])+parseFloat(r[2])/4;Eo().schedule(()=>{this.beatCallbacks.forEach(c=>c(a+1))},n)},"4n"),this.automationEngine.setLanes(t.automation??[]),this.automationEvent=Ct().scheduleRepeat(()=>{const i=Ct().position.split(":"),r=parseFloat(i[0])*4+parseFloat(i[1])+parseFloat(i[2])/4;this.automationEngine.applyAtBeat(r+1)},"16n")}scheduleNote(t,e,s,n,i){const r=this.expressionEngine.processNote(t,s,i),a=r.time,c=r.velocity,l=`0:${r.duration}:0`;s==="drums"&&(a<=this.lastScheduledTime?this.scheduleOffset+=.001:this.scheduleOffset=0,this.lastScheduledTime=a);const u=`0:${a+(s==="drums"?this.scheduleOffset:0)}:0`,d=Ct().schedule(p=>{var f;Eo().schedule(()=>{this.noteCallbacks.forEach(g=>g(t))},p);try{if(s==="drums"&&ot(e)){const g=c/127*n;if(t.pitch<=40)e.membrane.triggerAttackRelease(Un(t.pitch),l,p,g);else if(t.pitch<=53){const m=t.pitch<=45?l:"0:0.08:0";e.noise.triggerAttackRelease(m,p,g)}else{const m=Dp(t.pitch,"midi").toFrequency(),C=t.pitch===46||t.pitch>=49?l:"0:0.05:0";e.metal.triggerAttackRelease(m,C,p,g)}}else if(Yp(e))e.triggerAttack(Un(t.pitch),p);else if(!ot(e)){if(((f=r.synthParams)==null?void 0:f.modulationIndex)!==void 0)try{e.set({modulationIndex:r.synthParams.modulationIndex})}catch{}e.triggerAttackRelease(Un(t.pitch),l,p,c/127*n)}}catch{}},u);this.scheduledEvents.push(d)}clearScheduled(){for(const t of this.scheduledEvents)Ct().clear(t);this.scheduledEvents=[],this.beatEvent!==null&&(Ct().clear(this.beatEvent),this.beatEvent=null),this.automationEvent!==null&&(Ct().clear(this.automationEvent),this.automationEvent=null)}disposeInstruments(){this.instruments.forEach(t=>{ot(t)?(t.noise.dispose(),t.membrane.dispose(),t.metal.dispose()):t.dispose()})}seekToBeat(t){const e=Math.max(0,t-1),s=Math.floor(e/4),n=e-s*4;Ct().position=`${s}:${n}:0`}getCurrentBeat(){const e=Ct().position.split(":");return parseFloat(e[0])*4+parseFloat(e[1])+parseFloat(e[2])/4+1}play(){if(this.loopStartBeat!==null&&this.loopEndBeat!==null){const t=this.getCurrentBeat();(t<this.loopStartBeat||t>=this.loopEndBeat)&&this.seekToBeat(this.loopStartBeat)}Ct().start()}pause(){Ct().pause()}stop(){Ct().stop(),Ct().position=0}onBeat(t){this.beatCallbacks.push(t)}onNote(t){this.noteCallbacks.push(t)}setLoop(t,e){const s=Ct();if(t===null||e===null){s.loop=!1,this.loopStartBeat=null,this.loopEndBeat=null;return}this.loopStartBeat=t,this.loopEndBeat=e;const n=Math.max(0,t-1),i=Math.max(0,e-1),r=Math.floor(n/4),a=n-r*4,c=Math.floor(i/4),l=i-c*4;s.loopStart=`${r}:${a}:0`,s.loopEnd=`${c}:${l}:0`,s.loop=!0}setSoloTracks(t,e,s){for(const n of e){const i=s.has(n)||t.size>0&&!t.has(n);this.effects.muteTrack(n,i)}}destroy(){this.stop(),this.clearScheduled(),this.disposeInstruments(),this.effects.dispose(),this.beatCallbacks=[],this.noteCallbacks=[]}}const tf=[[0,100],[100,200],[200,400],[400,800],[800,1600],[1600,3200],[3200,6400],[6400,2e4]],Wn=1024,Je=8,ef=15;class sf{constructor(){y(this,"fft");y(this,"waveform");y(this,"prevSpectrum");y(this,"fluxHistory",[]);y(this,"fluxThreshold",0);y(this,"prevBandEnergy",new Array(Je).fill(0));y(this,"bandFluxHistory",Array.from({length:Je},()=>[]));y(this,"smoothedRms",0);this.fft=new Hi(Wn),this.waveform=new Yi(256),ko().connect(this.fft),ko().connect(this.waveform),this.prevSpectrum=new Float32Array(Wn)}analyze(){const t=this.fft.getValue(),e=this.waveform.getValue(),n=It().sampleRate/Wn,i=new Float32Array(t.length);for(let R=0;R<t.length;R++){const G=Math.pow(10,t[R]/20);i[R]=G*G}let r=0,a=0,c=0,l=0,h=0;for(let R=0;R<t.length;R++){const G=R*n,ut=i[R];G<250?r+=ut:G<2e3?a+=ut:c+=ut,l+=ut,h+=G*ut}const u=Math.min(1,Math.sqrt(r)*4),d=Math.min(1,Math.sqrt(a)*3),p=Math.min(1,Math.sqrt(c)*5),f=new Array(Je).fill(0),g=[6,5,4,3.5,3,4,5,6];for(let R=0;R<Je;R++){const[G,ut]=tf[R];let Z=0;for(let et=0;et<t.length;et++){const _t=et*n;_t>=G&&_t<ut&&(Z+=i[et])}f[R]=Math.min(1,Math.sqrt(Z)*g[R])}const m=new Array(Je).fill(!1);for(let R=0;R<Je;R++){const G=Math.max(0,f[R]-this.prevBandEnergy[R]);this.bandFluxHistory[R].push(G),this.bandFluxHistory[R].length>ef&&this.bandFluxHistory[R].shift();const Z=this.bandFluxHistory[R].reduce((et,_t)=>et+_t,0)/this.bandFluxHistory[R].length*1.5+.02;m[R]=G>Z,this.prevBandEnergy[R]=f[R]}let _=0,C=0;for(let R=0;R<e.length;R++){const G=e[R];_+=G*G,C=Math.max(C,Math.abs(G))}const S=Math.min(1,Math.sqrt(_/e.length)*3),k=Math.min(1,C);S>this.smoothedRms?this.smoothedRms=this.smoothedRms+(S-this.smoothedRms)*.5:this.smoothedRms=this.smoothedRms+(S-this.smoothedRms)*.02;const b=this.smoothedRms,x=l>1e-4?h/l:1e3,T=Math.min(1,Math.max(0,(x-100)/8e3));let v=0,M=0,A=0;for(let R=1;R<t.length;R++){const G=Math.max(i[R],1e-12);v+=Math.log(G),M+=G,A++}let I=0;if(A>0&&M>1e-12){const R=Math.exp(v/A),G=M/A;I=Math.min(1,R/G)}let E=0;const F=l*.85;let P=t.length-1;for(let R=0;R<t.length;R++)if(E+=i[R],E>=F){P=R;break}const V=Math.min(1,P/(t.length-1));let N=0;for(let R=0;R<t.length;R++){const G=t[R]-this.prevSpectrum[R];G>0&&(N+=G)}this.prevSpectrum.set(t),this.fluxHistory.push(N),this.fluxHistory.length>30&&this.fluxHistory.shift();const w=this.fluxHistory.reduce((R,G)=>R+G,0)/this.fluxHistory.length;this.fluxThreshold=w*1.5+10;const q=N>this.fluxThreshold&&N>20,O=q?Math.min(1,(N-this.fluxThreshold)/(this.fluxThreshold+1)):0,j=Math.min(1,N/500);return{bass:u,mid:d,high:p,rms:b,peak:k,isBeat:q,beatStrength:O,spectralCentroid:T,bands:f,bandOnsets:m,spectralFlatness:I,spectralRolloff:V,spectralFlux:j}}dispose(){this.fft.dispose(),this.waveform.dispose()}}const Io={julia:"Julia",mandelbrot:"Mandelbrot","domain-warp":"Warp",voronoi:"Voronoi","flow-field":"Flow",kaleidoscope:"Kaleid","reaction-diffusion":"R-D"};function nf(o,t){o.innerHTML="";const e=document.createElement("style");e.textContent=`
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
  `,document.head.appendChild(e);const s=document.createElement("button");s.textContent="Start Audio",s.addEventListener("click",async()=>{await Ap(),s.textContent="Audio Ready",s.disabled=!0}),o.appendChild(s);const n=document.createElement("button");n.textContent="Play",n.addEventListener("click",()=>{t.onPlayPause(),n.textContent=t.isPlaying()?"Pause":"Play"}),o.appendChild(n);const i=document.createElement("button");i.textContent="Stop",i.addEventListener("click",()=>{t.onStop(),n.textContent="Play"}),o.appendChild(i);const r=document.createElement("span");r.className="controls-separator",o.appendChild(r);const a=document.createElement("button");a.textContent="Julia";const c=()=>{const v=t.getCurrentMode();a.textContent=Io[v]??v,a.style.boxShadow="inset 0 0 10px rgba(65, 105, 225, 0.1)"};c(),a.addEventListener("click",()=>{t.onCycleMode(),c()}),o.appendChild(a);const l=document.createElement("span");l.className="controls-separator",o.appendChild(l);const h=document.createElement("span");h.className="library-wrapper";const u=document.createElement("button");u.textContent="Library";const d=document.createElement("div");d.className="library-dropdown",d.style.display="none";const p=document.createElement("div");p.className="library-save-section";const f=document.createElement("input");f.type="text",f.placeholder="Composition name...";const g=document.createElement("button");g.textContent="Save",g.addEventListener("click",()=>{const v=f.value.trim();v&&(t.onSave(v),f.value="")}),f.addEventListener("keydown",v=>{v.key==="Enter"&&g.click()}),p.appendChild(f),p.appendChild(g),d.appendChild(p);const m=document.createElement("div");m.className="library-list",d.appendChild(m);let _=[];function C(){if(m.innerHTML="",_.length===0){const v=document.createElement("div");v.className="library-empty",v.textContent="No saved compositions",m.appendChild(v);return}for(const v of _){const M=document.createElement("div");M.className="library-item";const A=document.createElement("div");A.className="library-item-info";const I=document.createElement("div");I.className="library-item-name",I.textContent=v.name;const E=document.createElement("div");E.className="library-item-meta",E.textContent=`${v.key.root} ${v.key.mode} · ${v.tempo} bpm · ${v.trackCount} tracks`,A.appendChild(I),A.appendChild(E);const F=document.createElement("div");F.className="library-item-actions";const P=document.createElement("button");P.textContent="Load",P.addEventListener("click",()=>{t.onLoad(v.name),d.style.display="none"});const V=document.createElement("button");V.textContent="Delete";let N=null;V.addEventListener("click",()=>{V.classList.contains("confirm-delete")?(t.onDelete(v.name),N&&clearTimeout(N)):(V.textContent="Sure?",V.classList.add("confirm-delete"),N=setTimeout(()=>{V.textContent="Delete",V.classList.remove("confirm-delete"),N=null},3e3))}),F.appendChild(P),F.appendChild(V),M.appendChild(A),M.appendChild(F),m.appendChild(M)}}C(),u.addEventListener("click",()=>{d.style.display!=="none"?d.style.display="none":(t.onListCompositions(),d.style.display="flex")}),document.addEventListener("mousedown",v=>{d.style.display!=="none"&&!h.contains(v.target)&&(d.style.display="none")}),h.appendChild(u),h.appendChild(d),o.appendChild(h);const S=document.createElement("span");S.className="controls-separator",o.appendChild(S);const k=document.createElement("button");k.textContent="Editor",k.addEventListener("click",()=>{var v;(v=t.onEditorOpen)==null||v.call(t)}),o.appendChild(k);const b=document.createElement("span");b.className="status-label";const x=document.createElement("span");x.className="status-dot",x.id="ws-status-dot",b.appendChild(x);const T=document.createElement("span");return T.textContent="Disconnected",T.id="ws-status-label",b.appendChild(T),o.appendChild(b),{setConnected(v){x.className=v?"status-dot connected":"status-dot",T.textContent=v?"Connected":"Disconnected"},updatePlayButton(v){n.textContent=v?"Pause":"Play"},updateCompositionList(v){_=v,C()},updateMode(v){a.textContent=Io[v]??v,a.style.boxShadow="inset 0 0 10px rgba(65, 105, 225, 0.1)"}}}class of{constructor(){y(this,"container");y(this,"avatarElements",new Map);y(this,"visuals",{avatars:[],fractalInfluences:[]});y(this,"composition",null);y(this,"currentBeat",0);y(this,"lastBeatInt",-1);y(this,"trackIntensities",new Map);y(this,"audioRms",0);y(this,"audioBeatFlash",0);this.container=document.createElement("div"),this.container.id="agent-layer",this.container.style.cssText="position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:4;overflow:hidden;",document.body.appendChild(this.container),this.injectStyles()}injectStyles(){const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t)}updateVisuals(t){this.visuals=t,this.reconcileDOM()}updateComposition(t){this.composition=t}updateBeat(t){this.currentBeat=t}applyAudioAnalysis(t){this.audioRms=t.rms,t.isBeat&&(this.audioBeatFlash=Math.max(this.audioBeatFlash,t.beatStrength))}reconcileDOM(){const t=new Set(this.visuals.avatars.map(e=>e.trackId));for(const[e,s]of this.avatarElements)t.has(e)||(s.remove(),this.avatarElements.delete(e),this.trackIntensities.delete(e));for(const e of this.visuals.avatars){let s=this.avatarElements.get(e.trackId);s||(s=document.createElement("div"),s.className="agent-avatar",s.innerHTML='<div class="avatar-glow"></div><div class="avatar-svg"></div>',this.container.appendChild(s),this.avatarElements.set(e.trackId,s),this.trackIntensities.set(e.trackId,0)),this.updateAvatarElement(s,e)}}updateAvatarElement(t,e){var c;const s=e.position.x*100,n=e.position.y*100;t.style.left=`${s}%`,t.style.top=`${n}%`,t.style.transform=`translate(-50%, -50%) scale(${e.scale})`;const i=`hsl(${e.hueShift}, 80%, 70%)`;t.style.color=i;const r=t.querySelector(".avatar-svg");r&&(r.innerHTML=this.sanitizeSVG(e.svgContent));const a=t.querySelector(".avatar-glow");if(a&&(a.style.width="250px",a.style.height="250px",a.style.background=`radial-gradient(circle, ${i.replace("70%","50%")} 0%, transparent 70%)`),e.animation!=="none"&&e.animation!=="ripple"){let l;e.animation==="spin"?l="8s":e.animation==="orbit"?l="12s":e.animation==="pulse"?l=`${60/(((c=this.composition)==null?void 0:c.metadata.tempo)??120)}s`:l="4s",t.style.animation=`${e.animation} ${l} ease-in-out infinite`}else e.animation,t.style.animation="none"}sanitizeSVG(t){if(!t)return"";let e=t.replace(/<script[\s\S]*?<\/script>/gi,"");return e=e.replace(/\bon\w+\s*=\s*["'][^"']*["']/gi,""),e=e.replace(/javascript\s*:/gi,""),e}getTrackActivity(t){if(!this.composition)return{active:!1,avgVelocity:0,noteCount:0};const e=this.composition.tracks.find(r=>r.id===t);if(!e||e.muted)return{active:!1,avgVelocity:0,noteCount:0};const s=this.currentBeat;let n=0,i=0;for(const r of e.notes)s>=r.startBeat&&s<r.startBeat+r.duration&&(n+=r.velocity,i++);return i===0?{active:!1,avgVelocity:0,noteCount:0}:{active:!0,avgVelocity:n/i,noteCount:i}}deactivateAll(){for(const[t,e]of this.avatarElements){e.classList.remove("active"),e.style.filter="none";const s=e.querySelector(".avatar-glow");s&&(s.style.opacity="0")}this.trackIntensities.clear();for(const t of this.visuals.avatars)this.trackIntensities.set(t.trackId,0);this.audioBeatFlash=0,this.audioRms=0,this.currentBeat=0,this.lastBeatInt=-1}tick(){const t={juliaCDelta:[0,0],colorShiftDelta:0,zoomMultiplier:1},e=Math.floor(this.currentBeat),s=e>this.lastBeatInt;this.lastBeatInt=e;for(const n of this.visuals.avatars){const i=this.getTrackActivity(n.trackId),r=this.trackIntensities.get(n.trackId)??0;let a=0;i.active&&(a=i.avgVelocity/127*Math.min(1,.5+i.noteCount*.15));const c=r+(a-r)*.08;this.trackIntensities.set(n.trackId,c);const l=this.avatarElements.get(n.trackId);if(l){const u=c*(1+this.audioRms*.5),d=u>.05;l.classList.toggle("active",d);const p=l.querySelector(".avatar-glow");p&&(p.style.opacity=String(Math.min(1,u*.6+this.audioBeatFlash*.3)));const f=`hsl(${n.hueShift}, 80%, 60%)`,g=Math.round((u+this.audioBeatFlash*.5)*20);if(l.style.filter=u>.05?`drop-shadow(0 0 ${g}px ${f})`:"none",s&&n.animation==="ripple"&&c>.05){const m=document.createElement("div");m.className="ripple-effect",l.appendChild(m),m.addEventListener("animationend",()=>m.remove())}}const h=this.visuals.fractalInfluences.find(u=>u.trackId===n.trackId);if(h&&c>.01){const u=c*h.intensity;t.juliaCDelta[0]+=h.juliaCOffset[0]*u,t.juliaCDelta[1]+=h.juliaCOffset[1]*u,t.colorShiftDelta+=h.colorShiftOffset*u,t.zoomMultiplier*=1+(h.zoomFactor-1)*u}}return this.audioBeatFlash*=.85,t}}const vs={cosmic:{texts:["ॐ","अद्वैत","माया","शक्ति","अहं ब्रह्मास्मि","तत् त्वम् असि","सत्-चित्-आनन्द"]},jazz:{texts:["GROOVE","Blue Note","SWING","Improv","Soul","Bebop","Vibe"],fontFamily:'"Georgia", serif'},electronic:{texts:["∞ LOOP","SYNTH","PULSE",">>> SIGNAL","DECODE","WAVEFORM","01001"],fontFamily:'"Courier New", monospace'},world:{texts:["RĀGA","Ritmo","Taal","ನಾದ","Mbira","音","Duende"]},"hip-hop":{texts:["FLOW","BARS","CYPHER","BEAT","REAL","GOLD","CROWN"],fontFamily:'"Impact", "Arial Black", sans-serif'},punk:{texts:["RAW","NOISE","DIY","REBEL","THRASH","BURN","LOUD"],fontFamily:'"Courier New", monospace'},gospel:{texts:["GLORY","Amen","GRACE","Hallelujah","LIGHT","Spirit","Praise"],fontFamily:'"Georgia", serif'},vaporwave:{texts:["ドリーム","美","リアル","感覚","永遠","カセット","夢"]},metal:{texts:["FORGE","STEEL","THUNDER","ABYSS","INFERNO","WRATH","VOID"],fontFamily:'"Impact", "Arial Black", sans-serif'},"dark-ambient":{texts:["Θ","Void","Silence","∞","Depth","Resonance","Eclipse"],fontFamily:'"Courier New", monospace'}},rf={synthwave:"electronic",techno:"electronic","drum-and-bass":"electronic",rap:"hip-hop",trap:"hip-hop",blues:"jazz",soul:"jazz",garage:"punk","noise-rock":"punk",industrial:"metal",choir:"gospel",spiritual:"gospel","lo-fi":"vaporwave",chillwave:"vaporwave",folk:"world",raga:"world",latin:"world",drone:"dark-ambient",meditation:"dark-ambient",minimal:"dark-ambient",ambient:"cosmic",classical:"cosmic","new-age":"cosmic",downtempo:"cosmic",experimental:"cosmic",pop:"cosmic"};function af(o){for(const t of o)if(vs[t])return vs[t];for(const t of o){const e=rf[t];if(e&&vs[e])return vs[e]}return vs.cosmic}class cf{constructor(){y(this,"elements",[]);y(this,"composition",null);y(this,"currentBeat",0);y(this,"globalIntensity",0);y(this,"omIntensity",0);y(this,"brahmasmiGlow",0);y(this,"themeGlowColor",null);y(this,"themePrimaryColor",null);const t=document.getElementById("sanskrit-overlay");t&&(this.elements=Array.from(t.querySelectorAll(".sanskrit-text")))}updateComposition(t){this.composition=t}updateBeat(t){this.currentBeat=t}setTheme(t){const e=Bo.get(t);if(!e)return;const s=af(e.suggestedGenres);for(let r=0;r<this.elements.length&&r<s.texts.length;r++)this.elements[r].textContent=s.texts[r],this.elements[r].style.fontFamily=s.fontFamily||"";let n=[1,1,1],i=0;for(const r of e.palette){const a=r.color[0]*.299+r.color[1]*.587+r.color[2]*.114;a>i&&(i=a,n=r.color)}this.themePrimaryColor=n,this.themeGlowColor=[...e.glowColor];for(const r of this.elements){const a=Math.round(n[0]*255),c=Math.round(n[1]*255),l=Math.round(n[2]*255);r.style.color=`rgb(${a}, ${c}, ${l})`}}tick(t){if(!this.composition||this.elements.length===0)return;const e=this.composition.tracks,s=this.currentBeat,n=this.composition.metadata.timeSignature.numerator;let i=0,r=0,a=0,c=!0;for(const g of e){if(g.muted)continue;a++;let m=0,_=0;for(const C of g.notes)s>=C.startBeat&&s<C.startBeat+C.duration&&(m+=C.velocity,_++);_>0?(r++,i+=m/_):c=!1}const l=r>0?i/r:0,h=r>0?l/127:0;this.globalIntensity+=(h-this.globalIntensity)*.08;const u=l/127;this.omIntensity+=(u-this.omIntensity)*.08;const d=this.elements[0];if(d){const g=.15+this.omIntensity*.85,m=s%n,C=(m<.2||n>=4&&Math.abs(m-2)<.2)&&this.omIntensity>.1?1.05:1;d.style.filter=`brightness(${g.toFixed(2)})`,d.style.setProperty("--beat-scale",String(C)),this.applyColorShadow(d,t,this.omIntensity*.8)}const p=a>1&&c?1:0;this.brahmasmiGlow+=(p-this.brahmasmiGlow)*.08;const f=this.elements[4];if(f){const g=this.brahmasmiGlow;if(g>.05){let m=255,_=215,C=0;this.themePrimaryColor&&(m=Math.round(this.themePrimaryColor[0]*255),_=Math.round(this.themePrimaryColor[1]*255),C=Math.round(this.themePrimaryColor[2]*255));const S=`0 0 30px rgba(${m}, ${_}, ${C}, ${(g*.6).toFixed(2)}), 0 0 60px rgba(${m}, ${_}, ${C}, ${(g*.3).toFixed(2)})`;f.style.textShadow=S}this.applyColorShadow(f,t,g*.5)}for(let g=1;g<this.elements.length;g++){if(g===4)continue;const m=this.elements[g];if(!m)continue;const _=.6+this.globalIntensity*.4;m.style.filter=`brightness(${_.toFixed(2)})`,this.applyColorShadow(m,t,this.globalIntensity*.3)}}applyColorShadow(t,e,s){if(s<.01)return;const i=`hsla(${((e*360%360+360)%360).toFixed(0)}, 70%, 55%, ${(s*.5).toFixed(2)})`;let r,a;if(this.themeGlowColor){const c=Math.round(this.themeGlowColor[0]*255),l=Math.round(this.themeGlowColor[1]*255),h=Math.round(this.themeGlowColor[2]*255);r=`rgba(${c}, ${l}, ${h}, 0.7)`,a=`rgba(${c}, ${l}, ${h}, ${(s*.25).toFixed(2)})`}else r="rgba(196, 164, 65, 0.7)",a=`rgba(65, 105, 225, ${(s*.25).toFixed(2)})`;t.style.textShadow=`0 0 20px ${i}, 0 0 50px ${r}, 0 0 80px ${a}`}}const lf={piano:"🎹",strings:"🎻",bass:"🎸",synth:"🎶",drums:"🥁",cello:"🎻",flute:"🎵",choir:"🎤",subbass:"🔊",wobble:"🌊"};class hf{constructor(){y(this,"panel");y(this,"toggleBtn");y(this,"trackList");y(this,"isOpen",!1);y(this,"muteCallbacks",[]);y(this,"volumeCallbacks",[]);y(this,"composition",null);this.injectStyles(),this.toggleBtn=document.createElement("button"),this.toggleBtn.id="mixer-toggle",this.toggleBtn.innerHTML="♫",this.toggleBtn.title="Toggle Mixer",this.toggleBtn.addEventListener("click",()=>this.toggle()),document.body.appendChild(this.toggleBtn),this.panel=document.createElement("div"),this.panel.id="mixer-panel";const t=document.createElement("div");t.className="mixer-header",t.textContent="Mixer",this.panel.appendChild(t),this.trackList=document.createElement("div"),this.trackList.className="mixer-tracks",this.panel.appendChild(this.trackList),document.body.appendChild(this.panel)}injectStyles(){const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t)}toggle(){this.isOpen=!this.isOpen,this.panel.classList.toggle("open",this.isOpen)}updateComposition(t){this.composition=t,this.rebuildTrackList(t.tracks)}rebuildTrackList(t){if(this.trackList.innerHTML="",t.length===0){const e=document.createElement("div");e.style.cssText="padding: 20px 16px; color: rgba(255,255,255,0.3); font-size: 0.8rem; text-align: center;",e.textContent="No tracks",this.trackList.appendChild(e);return}for(const e of t){const s=document.createElement("div");s.className="mixer-track",s.dataset.trackId=e.id;const n=document.createElement("div");n.className="mixer-track-icon",n.textContent=lf[e.instrument]??"🎵",s.appendChild(n);const i=document.createElement("div");i.className="mixer-track-info";const r=document.createElement("div");r.className="mixer-track-name",r.textContent=e.name,i.appendChild(r);const a=document.createElement("div");a.className="mixer-track-instrument",a.textContent=e.instrument,i.appendChild(a),s.appendChild(i);const c=document.createElement("div");c.className="mixer-track-controls";const l=document.createElement("button");l.className="mixer-mute-btn"+(e.muted?" muted":""),l.textContent="M",l.title=e.muted?"Unmute":"Mute",l.addEventListener("click",()=>{const u=!e.muted;this.muteCallbacks.forEach(d=>d(e.id,u))}),c.appendChild(l);const h=document.createElement("input");h.type="range",h.className="mixer-volume",h.min="0",h.max="1",h.step="0.01",h.value=String(e.volume),h.title=`Volume: ${Math.round(e.volume*100)}%`,h.addEventListener("input",()=>{const u=parseFloat(h.value);h.title=`Volume: ${Math.round(u*100)}%`,this.volumeCallbacks.forEach(d=>d(e.id,u))}),c.appendChild(h),s.appendChild(c),this.trackList.appendChild(s)}}onMuteChange(t){this.muteCallbacks.push(t)}onVolumeChange(t){this.volumeCallbacks.push(t)}}var uf=`precision highp float;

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
}`,df=`attribute float a_index;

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
}`,pf=`precision highp float;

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
}`;const ff=`
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`,Oe=128,Le=128,Qs=Oe*Le;class mf{constructor(t){y(this,"gl");y(this,"initialized",!1);y(this,"fbos",[]);y(this,"textures",[]);y(this,"pingPong",0);y(this,"simProg",null);y(this,"renderProg",null);y(this,"quadBuffer",null);y(this,"indexBuffer",null);y(this,"spawnQueue",[]);y(this,"nextFreeSlot",0);y(this,"hasFloatTexture",!1);this.gl=t}init(){if(this.initialized)return;const t=this.gl,e=t.getExtension("OES_texture_float");this.hasFloatTexture=e!==null,this.hasFloatTexture&&t.getExtension("OES_texture_float_linear");const s=Oe,n=Le*2;for(let r=0;r<2;r++){const a=t.createTexture();if(t.bindTexture(t.TEXTURE_2D,a),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),this.hasFloatTexture){const h=new Float32Array(s*n*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,s,n,0,t.RGBA,t.FLOAT,h)}else{const h=new Uint8Array(s*n*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,s,n,0,t.RGBA,t.UNSIGNED_BYTE,h)}const c=t.createFramebuffer();if(t.bindFramebuffer(t.FRAMEBUFFER,c),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,a,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE&&(console.warn("[ParticleSystem] FBO incomplete with float textures, falling back to UNSIGNED_BYTE"),this.hasFloatTexture)){this.hasFloatTexture=!1;const h=new Uint8Array(s*n*4);t.bindTexture(t.TEXTURE_2D,a),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,s,n,0,t.RGBA,t.UNSIGNED_BYTE,h),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,a,0)}this.textures.push(a),this.fbos.push(c)}if(!this.hasFloatTexture&&this.textures.length===2){const r=this.textures[1];if(t.bindTexture(t.TEXTURE_2D,r),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE){const c=new Uint8Array(s*n*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,s,n,0,t.RGBA,t.UNSIGNED_BYTE,c)}}t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.simProg=this.compileProgram(ff,uf,["u_particles","u_resolution","u_dt","u_time","u_audioBass","u_audioEnergy","u_gravity","u_damping","u_turbulence","u_bands","u_bandsHigh"]),this.renderProg=this.compileProgram(df,pf,["u_particles","u_texSize","u_pointScale","u_baseColor","u_time"]),this.quadBuffer=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.quadBuffer),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW),this.indexBuffer=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.indexBuffer);const i=new Float32Array(Qs);for(let r=0;r<Qs;r++)i[r]=r;t.bufferData(t.ARRAY_BUFFER,i,t.STATIC_DRAW),t.bindBuffer(t.ARRAY_BUFFER,null),this.pingPong=0,this.nextFreeSlot=0,this.initialized=!0}createShader(t,e){const s=this.gl,n=s.createShader(t);if(s.shaderSource(n,e),s.compileShader(n),!s.getShaderParameter(n,s.COMPILE_STATUS)){const i=s.getShaderInfoLog(n);throw s.deleteShader(n),new Error(`[ParticleSystem] Shader compile error: ${i}`)}return n}compileProgram(t,e,s){const n=this.gl,i=this.createShader(n.VERTEX_SHADER,t),r=this.createShader(n.FRAGMENT_SHADER,e),a=n.createProgram();if(n.attachShader(a,i),n.attachShader(a,r),n.linkProgram(a),n.deleteShader(i),n.deleteShader(r),!n.getProgramParameter(a,n.LINK_STATUS)){const l=n.getProgramInfoLog(a);throw n.deleteProgram(a),new Error(`[ParticleSystem] Program link error: ${l}`)}const c={};for(const l of s)c[l]=n.getUniformLocation(a,l);return{program:a,uniforms:c}}spawn(t){this.spawnQueue.push(...t)}processSpawns(){if(this.spawnQueue.length===0||!this.initialized)return;const t=this.gl,e=this.pingPong,s=this.textures[e];t.bindTexture(t.TEXTURE_2D,s);for(const n of this.spawnQueue){const i=this.nextFreeSlot;this.nextFreeSlot=(this.nextFreeSlot+1)%Qs;const r=i%Oe,a=Math.floor(i/Oe);if(this.hasFloatTexture){const c=new Float32Array([n.x,n.y,n.vx,n.vy]);t.texSubImage2D(t.TEXTURE_2D,0,r,a,1,1,t.RGBA,t.FLOAT,c);const l=new Float32Array([n.life,n.life,n.instrumentIndex/17,n.size/20]);t.texSubImage2D(t.TEXTURE_2D,0,r,a+Le,1,1,t.RGBA,t.FLOAT,l)}else{const c=new Uint8Array([Math.round(n.x*255),Math.round(n.y*255),Math.round((n.vx+1)*.5*255),Math.round((n.vy+1)*.5*255)]);t.texSubImage2D(t.TEXTURE_2D,0,r,a,1,1,t.RGBA,t.UNSIGNED_BYTE,c);const l=new Uint8Array([Math.round(Math.min(1,n.life/5)*255),Math.round(Math.min(1,n.life/5)*255),Math.round(n.instrumentIndex/17*255),Math.round(Math.min(1,n.size/20)*255)]);t.texSubImage2D(t.TEXTURE_2D,0,r,a+Le,1,1,t.RGBA,t.UNSIGNED_BYTE,l)}}t.bindTexture(t.TEXTURE_2D,null),this.spawnQueue=[]}simulate(t,e,s,n,i,r){if(!this.initialized||!this.simProg)return;this.processSpawns();const a=this.gl,c=this.pingPong,l=1-this.pingPong,h=a.getParameter(a.FRAMEBUFFER_BINDING);a.bindFramebuffer(a.FRAMEBUFFER,this.fbos[l]),a.viewport(0,0,Oe,Le*2),a.useProgram(this.simProg.program),a.bindBuffer(a.ARRAY_BUFFER,this.quadBuffer);const u=a.getAttribLocation(this.simProg.program,"a_position");a.enableVertexAttribArray(u),a.vertexAttribPointer(u,2,a.FLOAT,!1,0,0),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,this.textures[c]);const d=this.simProg.uniforms;a.uniform1i(d.u_particles,0),a.uniform2f(d.u_resolution,Oe,Le*2),a.uniform1f(d.u_dt,Math.min(t,.05)),a.uniform1f(d.u_time,e),a.uniform1f(d.u_audioBass,s),a.uniform1f(d.u_audioEnergy,n),a.uniform2f(d.u_gravity,0,-.5),a.uniform1f(d.u_damping,.98),a.uniform1f(d.u_turbulence,i*.3),r&&r.length>=8?(a.uniform4f(d.u_bands,r[0],r[1],r[2],r[3]),a.uniform4f(d.u_bandsHigh,r[4],r[5],r[6],r[7])):(a.uniform4f(d.u_bands,s,s*.8,i*.5,i),a.uniform4f(d.u_bandsHigh,0,0,0,0)),a.disable(a.BLEND),a.drawArrays(a.TRIANGLES,0,6),this.pingPong=l,a.bindFramebuffer(a.FRAMEBUFFER,h)}render(t,e,s,n,i){if(!this.initialized||!this.renderProg)return;const r=this.gl,a=r.getParameter(r.BLEND),c=r.getParameter(r.BLEND_SRC_RGB),l=r.getParameter(r.BLEND_DST_RGB);r.bindFramebuffer(r.FRAMEBUFFER,t),r.viewport(0,0,e,s),r.useProgram(this.renderProg.program),r.bindBuffer(r.ARRAY_BUFFER,this.indexBuffer);const h=r.getAttribLocation(this.renderProg.program,"a_index");r.enableVertexAttribArray(h),r.vertexAttribPointer(h,1,r.FLOAT,!1,0,0),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,this.textures[this.pingPong]);const u=this.renderProg.uniforms;r.uniform1i(u.u_particles,0),r.uniform2f(u.u_texSize,Oe,Le),r.uniform1f(u.u_pointScale,Math.min(e,s)/400),r.uniform3f(u.u_baseColor,i[0],i[1],i[2]),r.uniform1f(u.u_time,n),r.enable(r.BLEND),r.blendFunc(r.SRC_ALPHA,r.ONE),r.drawArrays(r.POINTS,0,Qs),a?(r.enable(r.BLEND),r.blendFunc(c,l)):r.disable(r.BLEND),r.disableVertexAttribArray(h)}destroy(){if(!this.initialized)return;const t=this.gl;for(const e of this.fbos)t.deleteFramebuffer(e);for(const e of this.textures)t.deleteTexture(e);this.quadBuffer&&t.deleteBuffer(this.quadBuffer),this.indexBuffer&&t.deleteBuffer(this.indexBuffer),this.simProg&&t.deleteProgram(this.simProg.program),this.renderProg&&t.deleteProgram(this.renderProg.program),this.fbos=[],this.textures=[],this.quadBuffer=null,this.indexBuffer=null,this.simProg=null,this.renderProg=null,this.spawnQueue=[],this.initialized=!1}}const gf={piano:{spawnCount:15,life:2,size:[3,8],speed:.15,gravity:.02,damping:.985,color:[1,.95,.8],colorVariance:.1,shape:"diamond",trail:.3},strings:{spawnCount:8,life:4,size:[2,5],speed:.06,gravity:0,damping:.995,color:[.7,.4,.9],colorVariance:.15,shape:"circle",trail:.8},bass:{spawnCount:8,life:1,size:[6,14],speed:.2,gravity:.08,damping:.96,color:[.2,.3,.9],colorVariance:.1,shape:"circle",trail:.1},synth:{spawnCount:25,life:2,size:[2,6],speed:.2,gravity:.01,damping:.98,color:[.3,.9,.8],colorVariance:.3,shape:"spark",trail:.4},drums:{spawnCount:40,life:.5,size:[2,8],speed:.4,gravity:.05,damping:.95,color:[1,.5,.2],colorVariance:.2,shape:"spark",trail:0},organ:{spawnCount:6,life:5,size:[4,10],speed:.03,gravity:0,damping:.998,color:[.9,.7,.4],colorVariance:.1,shape:"circle",trail:.5},bells:{spawnCount:10,life:3.5,size:[2,5],speed:.08,gravity:-.005,damping:.993,color:[.9,.95,1],colorVariance:.1,shape:"star",trail:.6},pluck:{spawnCount:15,life:1,size:[2,5],speed:.25,gravity:.03,damping:.97,color:[.4,.9,.3],colorVariance:.15,shape:"spark",trail:.2},pad:{spawnCount:6,life:5,size:[5,12],speed:.02,gravity:0,damping:.999,color:[.8,.5,.9],colorVariance:.2,shape:"circle",trail:.7},lead:{spawnCount:20,life:1.8,size:[2,6],speed:.22,gravity:.01,damping:.98,color:[1,.9,.3],colorVariance:.2,shape:"spark",trail:.7},brass:{spawnCount:12,life:2,size:[4,9],speed:.18,gravity:.02,damping:.985,color:[1,.8,.3],colorVariance:.1,shape:"circle",trail:.3},woodwind:{spawnCount:8,life:2.5,size:[2,5],speed:.08,gravity:-.003,damping:.99,color:[.3,.8,.6],colorVariance:.15,shape:"circle",trail:.4},marimba:{spawnCount:12,life:1.2,size:[3,7],speed:.2,gravity:.04,damping:.975,color:[.9,.65,.3],colorVariance:.1,shape:"diamond",trail:.2},harp:{spawnCount:8,life:3.5,size:[2,5],speed:.06,gravity:-.005,damping:.995,color:[.7,.8,1],colorVariance:.15,shape:"star",trail:.8},guitar:{spawnCount:14,life:1.8,size:[3,7],speed:.18,gravity:.025,damping:.98,color:[1,.6,.2],colorVariance:.15,shape:"spark",trail:.3},sitar:{spawnCount:12,life:2.5,size:[2,6],speed:.12,gravity:.01,damping:.99,color:[1,.75,.3],colorVariance:.2,shape:"spark",trail:.7},kalimba:{spawnCount:8,life:2,size:[2,4],speed:.1,gravity:-.002,damping:.99,color:[.4,.9,.95],colorVariance:.15,shape:"star",trail:.4},cello:{spawnCount:10,life:3.5,size:[3,7],speed:.08,gravity:.01,damping:.993,color:[.6,.35,.2],colorVariance:.12,shape:"circle",trail:.5},flute:{spawnCount:10,life:2.5,size:[2,5],speed:.1,gravity:-.008,damping:.99,color:[.7,.85,1],colorVariance:.12,shape:"star",trail:.4},choir:{spawnCount:6,life:5,size:[4,10],speed:.03,gravity:0,damping:.998,color:[.95,.7,.6],colorVariance:.15,shape:"circle",trail:.8},subbass:{spawnCount:6,life:1,size:[6,12],speed:.15,gravity:.12,damping:.955,color:[.15,.1,.6],colorVariance:.1,shape:"circle",trail:.1},wobble:{spawnCount:20,life:1.5,size:[2,7],speed:.25,gravity:.03,damping:.97,color:[.3,1,.4],colorVariance:.25,shape:"spark",trail:.3}},yf=["piano","strings","bass","synth","drums","organ","bells","pluck","pad","lead","brass","woodwind","marimba","harp","guitar","sitar","kalimba","cello","flute","choir","subbass","wobble"];class _f{constructor(){y(this,"pendingSpawns",[]);y(this,"trackInstruments",new Map)}updateTracks(t){this.trackInstruments.clear();for(const e of t)this.trackInstruments.set(e.id,e.instrument)}emitNote(t){const e=this.trackInstruments.get(t.trackId);if(!e)return;const s=gf[e],n=yf.indexOf(e),i=t.pitch/127*.8+.1,r=.3+Math.random()*.4,a=t.velocity/127;for(let c=0;c<s.spawnCount;c++){const l=Math.random()*Math.PI*2,h=s.speed*a*(.5+Math.random()*.5);this.pendingSpawns.push({x:i+(Math.random()-.5)*.05,y:r+(Math.random()-.5)*.05,vx:Math.cos(l)*h,vy:Math.sin(l)*h,life:s.life*(.7+Math.random()*.6),size:s.size[0]+Math.random()*(s.size[1]-s.size[0]),instrumentIndex:n,color:[Math.max(0,Math.min(1,s.color[0]+(Math.random()-.5)*s.colorVariance)),Math.max(0,Math.min(1,s.color[1]+(Math.random()-.5)*s.colorVariance)),Math.max(0,Math.min(1,s.color[2]+(Math.random()-.5)*s.colorVariance))]})}}drainSpawns(){const t=this.pendingSpawns;return this.pendingSpawns=[],t}}class vf{constructor(t){y(this,"container");y(this,"titleEl");y(this,"fillEl");y(this,"glowEl");y(this,"currentTimeEl");y(this,"totalTimeEl");y(this,"progressWrapper");y(this,"trackEl");y(this,"totalBeats",0);y(this,"totalSeconds",0);y(this,"tempo",120);y(this,"seekCallbacks",[]);y(this,"dragging",!1);y(this,"activePointerId",null);y(this,"onPointerDown",t=>{t.button===0&&(this.dragging=!0,this.activePointerId=t.pointerId,this.progressWrapper.setPointerCapture(t.pointerId),this.seekFromClientX(t.clientX))});y(this,"onPointerMove",t=>{!this.dragging||this.activePointerId!==t.pointerId||this.seekFromClientX(t.clientX)});y(this,"onPointerEnd",t=>{this.activePointerId===t.pointerId&&(this.dragging=!1,this.activePointerId=null,this.progressWrapper.hasPointerCapture(t.pointerId)&&this.progressWrapper.releasePointerCapture(t.pointerId))});this.container=t,this.injectStyles(),this.titleEl=document.createElement("div"),this.titleEl.className="np-title",t.appendChild(this.titleEl),this.progressWrapper=document.createElement("div"),this.progressWrapper.className="np-progress-wrapper";const e=document.createElement("div");e.className="np-times",this.currentTimeEl=document.createElement("span"),this.currentTimeEl.textContent="0:00",this.totalTimeEl=document.createElement("span"),this.totalTimeEl.textContent="0:00",e.appendChild(this.currentTimeEl),e.appendChild(this.totalTimeEl),this.trackEl=document.createElement("div"),this.trackEl.className="np-track",this.fillEl=document.createElement("div"),this.fillEl.className="np-fill",this.glowEl=document.createElement("div"),this.glowEl.className="np-glow",this.trackEl.appendChild(this.fillEl),this.trackEl.appendChild(this.glowEl),this.progressWrapper.appendChild(this.trackEl),this.progressWrapper.appendChild(e),t.appendChild(this.progressWrapper),this.setupSeekInteraction()}injectStyles(){const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t)}setupSeekInteraction(){this.progressWrapper.addEventListener("pointerdown",this.onPointerDown),this.progressWrapper.addEventListener("pointermove",this.onPointerMove),this.progressWrapper.addEventListener("pointerup",this.onPointerEnd),this.progressWrapper.addEventListener("pointercancel",this.onPointerEnd)}seekFromClientX(t){if(this.totalBeats<=0)return;const e=this.trackEl.getBoundingClientRect(),n=Math.max(0,Math.min(1,(t-e.left)/e.width))*this.totalBeats+1;this.seekCallbacks.forEach(i=>i(n)),this.updateProgress(n)}formatTime(t){const e=Math.max(0,Math.floor(t)),s=Math.floor(e/60),n=e%60;return`${s}:${n.toString().padStart(2,"0")}`}setComposition(t){var n;const e=((n=t.metadata)==null?void 0:n.title)||`${t.metadata.key.root} ${t.metadata.key.mode}`;this.titleEl.textContent=e;let s=0;for(const i of t.tracks)for(const r of i.notes){const a=r.startBeat+r.duration;a>s&&(s=a)}if(t.sections)for(const i of t.sections)i.endBeat>s&&(s=i.endBeat);this.totalBeats=s,this.tempo=t.metadata.tempo,this.totalSeconds=this.totalBeats>0?this.totalBeats/this.tempo*60:0,this.totalTimeEl.textContent=this.formatTime(this.totalSeconds),this.container.classList.add("visible")}updateProgress(t){if(this.totalBeats<=0)return;const s=Math.max(0,Math.min(1,(t-1)/this.totalBeats))*100;this.fillEl.style.width=`${s}%`,this.glowEl.style.left=`${s}%`;const n=(t-1)/this.tempo*60;this.currentTimeEl.textContent=this.formatTime(n)}setPlaying(t){t?this.container.classList.add("playing"):this.container.classList.remove("playing")}onSeek(t){this.seekCallbacks.push(t)}destroy(){this.progressWrapper.removeEventListener("pointerdown",this.onPointerDown),this.progressWrapper.removeEventListener("pointermove",this.onPointerMove),this.progressWrapper.removeEventListener("pointerup",this.onPointerEnd),this.progressWrapper.removeEventListener("pointercancel",this.onPointerEnd),this.seekCallbacks=[],this.dragging=!1,this.activePointerId=null}}class bf{constructor(){y(this,"current","viewer");y(this,"listeners",[]);this.current=this.parseHash(),window.addEventListener("hashchange",()=>{const t=this.parseHash();t!==this.current&&(this.current=t,this.listeners.forEach(e=>e(t)))})}parseHash(){return window.location.hash==="#/editor"?"editor":"viewer"}getRoute(){return this.current}navigate(t){window.location.hash=t==="editor"?"#/editor":"#/"}onChange(t){this.listeners.push(t)}}let Ro=!1;function xf(){if(Ro)return;Ro=!0;const o=document.createElement("style");o.textContent=`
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
  `,document.head.appendChild(o)}class wf{constructor(t,e){y(this,"container");y(this,"callbacks");y(this,"list",[]);y(this,"searchTerm","");y(this,"gridEl");y(this,"searchInput");y(this,"panelEl");this.container=t,this.callbacks=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const s=document.createElement("div");s.className="editor-panel-header";const n=document.createElement("div");n.className="editor-panel-title",n.innerHTML='<span class="editor-panel-chevron">▼</span> Compositions',s.addEventListener("click",()=>this.toggle()),s.appendChild(n),this.panelEl.appendChild(s);const i=document.createElement("div");i.className="editor-panel-body",this.searchInput=document.createElement("input"),this.searchInput.className="editor-input browser-search",this.searchInput.type="text",this.searchInput.placeholder="Search compositions...",this.searchInput.addEventListener("input",()=>{this.searchTerm=this.searchInput.value.toLowerCase(),this.render()}),i.appendChild(this.searchInput),this.gridEl=document.createElement("div"),this.gridEl.className="browser-grid",i.appendChild(this.gridEl),this.panelEl.appendChild(i),this.container.appendChild(this.panelEl),this.render()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}isCollapsed(){return this.panelEl.classList.contains("collapsed")}updateList(t){this.list=t,this.render()}render(){this.gridEl.innerHTML="";const t=document.createElement("div");t.className="browser-card new-card",t.textContent="+ New Composition",t.addEventListener("click",()=>this.callbacks.onNew()),this.gridEl.appendChild(t);const e=this.list.filter(s=>s.name.toLowerCase().includes(this.searchTerm)||s.title.toLowerCase().includes(this.searchTerm));for(const s of e){const n=document.createElement("div");n.className="browser-card";const i=document.createElement("div");i.className="browser-card-title",i.textContent=s.title||s.name,n.appendChild(i);const r=document.createElement("div");r.className="browser-card-meta",r.textContent=`${s.key.root} ${s.key.mode} · ${s.tempo} bpm · ${s.trackCount} tracks`,n.appendChild(r);const a=document.createElement("div");a.className="browser-card-actions";const c=document.createElement("button");c.className="editor-btn small primary",c.textContent="Load",c.addEventListener("click",u=>{u.stopPropagation(),this.callbacks.onLoad(s.name)}),a.appendChild(c);const l=document.createElement("button");l.className="editor-btn small danger",l.textContent="Delete";let h=null;l.addEventListener("click",u=>{u.stopPropagation(),l.textContent==="Sure?"?(this.callbacks.onDelete(s.name),h&&clearTimeout(h)):(l.textContent="Sure?",h=setTimeout(()=>{l.textContent="Delete",h=null},3e3))}),a.appendChild(l),n.appendChild(a),this.gridEl.appendChild(n)}}}const Tf=["C","C#","D","D#","E","F","F#","G","G#","A","Bb","B"];class Cf{constructor(t,e){y(this,"container");y(this,"send");y(this,"titleInput");y(this,"tempoInput");y(this,"rootSelect");y(this,"modeSelect");y(this,"tsNumInput");y(this,"tsDenInput");y(this,"panelEl");this.container=t,this.send=e,this.build()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}build(){this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const t=document.createElement("div");t.className="editor-panel-header";const e=document.createElement("div");e.className="editor-panel-title",e.innerHTML='<span class="editor-panel-chevron">▼</span> Metadata',t.addEventListener("click",()=>this.toggle()),t.appendChild(e),this.panelEl.appendChild(t);const s=document.createElement("div");s.className="editor-panel-body",this.titleInput=document.createElement("input"),this.titleInput.className="metadata-title-input",this.titleInput.style.width="100%",this.titleInput.style.marginBottom="10px",this.titleInput.placeholder="Composition Title",this.titleInput.addEventListener("change",()=>{this.send({type:"set_title",title:this.titleInput.value})}),s.appendChild(this.titleInput);const n=document.createElement("div");n.className="metadata-grid";const i=this.createField("Tempo (BPM)");this.tempoInput=document.createElement("input"),this.tempoInput.className="editor-input",this.tempoInput.type="number",this.tempoInput.min="20",this.tempoInput.max="300",this.tempoInput.addEventListener("change",()=>{const d=Math.max(20,Math.min(300,parseInt(this.tempoInput.value)||120));this.tempoInput.value=String(d),this.send({type:"set_tempo",bpm:d})}),i.appendChild(this.tempoInput),n.appendChild(i);const r=this.createField("Key"),a=document.createElement("div");a.style.display="flex",a.style.gap="6px",this.rootSelect=document.createElement("select"),this.rootSelect.className="editor-select";for(const d of Tf){const p=document.createElement("option");p.value=d,p.textContent=d,this.rootSelect.appendChild(p)}this.rootSelect.addEventListener("change",()=>{this.send({type:"set_key",root:this.rootSelect.value,mode:this.modeSelect.value})}),this.modeSelect=document.createElement("select"),this.modeSelect.className="editor-select";for(const d of["major","minor"]){const p=document.createElement("option");p.value=d,p.textContent=d,this.modeSelect.appendChild(p)}this.modeSelect.addEventListener("change",()=>{this.send({type:"set_key",root:this.rootSelect.value,mode:this.modeSelect.value})}),a.appendChild(this.rootSelect),a.appendChild(this.modeSelect),r.appendChild(a),n.appendChild(r);const c=this.createField("Time Signature"),l=document.createElement("div");l.style.display="flex",l.style.alignItems="center",l.style.gap="4px",this.tsNumInput=document.createElement("input"),this.tsNumInput.className="editor-input",this.tsNumInput.type="number",this.tsNumInput.min="1",this.tsNumInput.max="16",this.tsNumInput.style.width="50px";const h=document.createElement("span");h.textContent="/",h.style.color="rgba(196, 164, 65, 0.4)",this.tsDenInput=document.createElement("input"),this.tsDenInput.className="editor-input",this.tsDenInput.type="number",this.tsDenInput.min="1",this.tsDenInput.max="16",this.tsDenInput.style.width="50px";const u=()=>{const d=parseInt(this.tsNumInput.value)||4,p=parseInt(this.tsDenInput.value)||4;this.send({type:"set_time_signature",numerator:d,denominator:p})};this.tsNumInput.addEventListener("change",u),this.tsDenInput.addEventListener("change",u),l.appendChild(this.tsNumInput),l.appendChild(h),l.appendChild(this.tsDenInput),c.appendChild(l),n.appendChild(c),s.appendChild(n),this.panelEl.appendChild(s),this.container.appendChild(this.panelEl)}createField(t){const e=document.createElement("div");e.className="metadata-field";const s=document.createElement("div");return s.className="metadata-label",s.textContent=t,e.appendChild(s),e}updateFromComposition(t){document.activeElement!==this.titleInput&&(this.titleInput.value=t.metadata.title),document.activeElement!==this.tempoInput&&(this.tempoInput.value=String(t.metadata.tempo)),document.activeElement!==this.rootSelect&&(this.rootSelect.value=t.metadata.key.root),document.activeElement!==this.modeSelect&&(this.modeSelect.value=t.metadata.key.mode),document.activeElement!==this.tsNumInput&&(this.tsNumInput.value=String(t.metadata.timeSignature.numerator)),document.activeElement!==this.tsDenInput&&(this.tsDenInput.value=String(t.metadata.timeSignature.denominator))}}const No=["piano","strings","bass","synth","drums","organ","bells","pluck","pad","lead","brass","woodwind","marimba","harp","guitar","sitar","kalimba","cello","flute","choir","subbass","wobble"],$r={piano:"#c4a441",strings:"#8b5cf6",bass:"#3b82f6",synth:"#06b6d4",drums:"#ef4444",organ:"#f59e0b",bells:"#a3e635",pluck:"#22d3ee",pad:"#a855f7",lead:"#facc15",brass:"#f97316",woodwind:"#34d399",marimba:"#fb923c",harp:"#e879f9",guitar:"#84cc16",sitar:"#d97706",kalimba:"#2dd4bf",cello:"#7c3aed",flute:"#67e8f9",choir:"#f9a8d4",subbass:"#4338ca",wobble:"#4ade80"};class kf{constructor(t,e){y(this,"container");y(this,"send");y(this,"listEl");y(this,"panelEl");y(this,"selectedTrackId",null);y(this,"trackSelectListeners",[]);y(this,"soloChangeListeners",[]);y(this,"soloedTracks",new Set);y(this,"tracks",[]);this.container=t,this.send=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const s=document.createElement("div");s.className="editor-panel-header";const n=document.createElement("div");n.className="editor-panel-title",n.innerHTML='<span class="editor-panel-chevron">▼</span> Tracks',s.addEventListener("click",()=>this.toggle());const i=document.createElement("div");i.className="editor-panel-header-actions";const r=document.createElement("button");r.className="editor-btn small primary",r.textContent="+ Add Track",r.addEventListener("click",c=>{c.stopPropagation(),this.showAddForm()}),i.appendChild(r),s.appendChild(n),s.appendChild(i),this.panelEl.appendChild(s);const a=document.createElement("div");a.className="editor-panel-body",this.listEl=document.createElement("div"),this.listEl.className="track-list",a.appendChild(this.listEl),this.panelEl.appendChild(a),this.container.appendChild(this.panelEl)}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}onTrackSelect(t){this.trackSelectListeners.push(t)}onSoloChange(t){this.soloChangeListeners.push(t)}getSoloedTracks(){return this.soloedTracks}getSelectedTrackId(){return this.selectedTrackId}updateFromComposition(t){this.tracks=t.tracks;const e=new Set(t.tracks.map(n=>n.id));let s=!1;for(const n of this.soloedTracks)e.has(n)||(this.soloedTracks.delete(n),s=!0);s&&this.soloChangeListeners.forEach(n=>n(this.soloedTracks)),this.render()}render(){if(this.listEl.innerHTML="",this.tracks.length===0){const t=document.createElement("div");t.style.cssText="text-align: center; padding: 16px; color: rgba(196,164,65,0.3); font-size: 12px;",t.textContent="No tracks yet",this.listEl.appendChild(t);return}for(const t of this.tracks){const e=document.createElement("div");e.className="track-item"+(t.id===this.selectedTrackId?" selected":""),e.addEventListener("click",()=>{this.selectedTrackId=t.id===this.selectedTrackId?null:t.id,this.render(),this.trackSelectListeners.forEach(m=>m(this.selectedTrackId))});const s=document.createElement("div");s.className="track-color",s.style.background=$r[t.instrument]||"#666",e.appendChild(s);const n=document.createElement("div");n.className="track-info";const i=document.createElement("div");i.className="track-name",i.textContent=t.name;const r=document.createElement("div");r.className="track-meta",r.textContent=t.instrument,n.appendChild(i),n.appendChild(r),e.appendChild(n);const a=document.createElement("span");a.className="note-badge",a.textContent=`${t.notes.length} notes`,e.appendChild(a);const c=document.createElement("div");c.className="track-actions";const l=document.createElement("select");l.className="editor-select",l.style.fontSize="10px",l.style.padding="2px 4px";for(const m of No){const _=document.createElement("option");_.value=m,_.textContent=m,m===t.instrument&&(_.selected=!0),l.appendChild(_)}l.addEventListener("click",m=>m.stopPropagation()),l.addEventListener("change",m=>{m.stopPropagation(),this.send({type:"change_instrument",trackId:t.id,instrument:l.value})}),c.appendChild(l);const h=this.soloedTracks.has(t.id),u=document.createElement("button");u.className="editor-btn small",u.textContent="S",u.style.opacity=h?"1":"0.4",u.style.color=h?"rgba(218,165,32,0.95)":"",u.style.fontWeight=h?"700":"",u.title=h?"Unsolo":"Solo",u.addEventListener("click",m=>{m.stopPropagation(),this.soloedTracks.has(t.id)?this.soloedTracks.delete(t.id):this.soloedTracks.add(t.id),this.soloChangeListeners.forEach(_=>_(this.soloedTracks)),this.render()}),c.appendChild(u);const d=document.createElement("button");d.className="editor-btn small",d.textContent=(t.muted,"M"),d.style.opacity=t.muted?"1":"0.4",d.style.color=t.muted?"rgba(200,60,60,0.9)":"",d.title=t.muted?"Unmute":"Mute",d.addEventListener("click",m=>{m.stopPropagation(),this.send({type:"mute_track",trackId:t.id,muted:!t.muted})}),c.appendChild(d);const p=document.createElement("button");p.className="editor-btn small",p.textContent="Clear",p.addEventListener("click",m=>{m.stopPropagation(),this.send({type:"clear_track",trackId:t.id})}),c.appendChild(p);const f=document.createElement("button");f.className="editor-btn small danger",f.textContent="Del";let g=null;f.addEventListener("click",m=>{m.stopPropagation(),f.textContent==="Sure?"?(this.send({type:"delete_track",trackId:t.id}),t.id===this.selectedTrackId&&(this.selectedTrackId=null,this.trackSelectListeners.forEach(_=>_(null))),g&&clearTimeout(g)):(f.textContent="Sure?",g=setTimeout(()=>{f.textContent="Del",g=null},3e3))}),c.appendChild(f),e.appendChild(c),this.listEl.appendChild(e)}}showAddForm(){if(this.listEl.querySelector(".add-track-form"))return;const t=document.createElement("div");t.className="track-item add-track-form",t.style.flexDirection="column",t.style.alignItems="stretch",t.style.gap="8px",t.style.padding="10px",t.style.borderColor="rgba(196,164,65,0.2)";const e=document.createElement("div");e.style.display="flex",e.style.gap="6px";const s=document.createElement("input");s.className="editor-input",s.placeholder="Track name",s.style.flex="1",e.appendChild(s);const n=document.createElement("select");n.className="editor-select";for(const c of No){const l=document.createElement("option");l.value=c,l.textContent=c,n.appendChild(l)}e.appendChild(n),t.appendChild(e);const i=document.createElement("div");i.style.display="flex",i.style.gap="6px",i.style.justifyContent="flex-end";const r=document.createElement("button");r.className="editor-btn small",r.textContent="Cancel",r.addEventListener("click",()=>t.remove()),i.appendChild(r);const a=document.createElement("button");a.className="editor-btn small primary",a.textContent="Create",a.addEventListener("click",()=>{const c=s.value.trim()||`Track ${this.tracks.length+1}`;this.send({type:"create_track",name:c,instrument:n.value}),t.remove()}),i.appendChild(a),s.addEventListener("keydown",c=>{c.key==="Enter"&&a.click(),c.key==="Escape"&&t.remove()}),t.appendChild(i),this.listEl.insertBefore(t,this.listEl.firstChild),s.focus()}}const Zt=24,Pt=96,Ef=Pt-Zt,mt=10,Sf=40,X=36,H=20,jn=60,Gr=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],Af=100,Po=new Set([1,3,6,8,10]),Do={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10]},Zs={intro:[100,160,255],verse:[100,200,120],chorus:[255,175,50],bridge:[175,100,255],outro:[100,140,200],drop:[255,70,70],breakdown:[70,90,220],buildup:[255,200,70],solo:[255,100,180]};function $n(o){const t=Gr[o%12],e=Math.floor(o/12)-1;return`${t}${e}`}function Mf(o){const t=o.replace("#","");return[parseInt(t.substring(0,2),16),parseInt(t.substring(2,4),16),parseInt(t.substring(4,6),16)]}class If{constructor(t,e){y(this,"container");y(this,"send");y(this,"canvas");y(this,"ctx");y(this,"track",null);y(this,"trackId",null);y(this,"scrollX",0);y(this,"scrollY",0);y(this,"zoomX",1);y(this,"selectedNotes",new Set);y(this,"playheadBeat",1);y(this,"totalBeats",64);y(this,"isPlaying",!1);y(this,"autoFollow",!0);y(this,"lastPlayheadX",0);y(this,"loopStartBeat",null);y(this,"loopEndBeat",null);y(this,"isSettingLoop",!1);y(this,"loopDragStartBeat",0);y(this,"loopChangeCallbacks",[]);y(this,"drag",null);y(this,"hoverNoteIndex",-1);y(this,"mode","draw");y(this,"marqueeRect",null);y(this,"undoStack",[]);y(this,"redoStack",[]);y(this,"preDragSnapshots",[]);y(this,"clipboard",null);y(this,"showVelocityLane",!0);y(this,"velocityDrag",null);y(this,"showGhostNotes",!0);y(this,"composition",null);y(this,"sections",[]);y(this,"showSections",!0);y(this,"snapToScale",!1);y(this,"scalePitchClasses",new Set);y(this,"defaultVelocity",80);y(this,"defaultDuration",1);y(this,"infoEl");y(this,"hintEl");y(this,"toolbarEl");y(this,"modeDrawBtn");y(this,"modeSelectBtn");y(this,"modeSectionsBtn");y(this,"modeGhostBtn");y(this,"modeScaleBtn");y(this,"modeVelBtn");y(this,"tooltipEl");y(this,"emptyStateEl");this.container=t,this.send=e,this.container.style.display="flex",this.container.style.flexDirection="column",this.container.style.flex="1",this.container.style.minHeight="0",this.toolbarEl=document.createElement("div"),this.toolbarEl.className="piano-roll-toolbar";const s=document.createElement("div");s.style.cssText="display: flex; gap: 2px; margin-right: 8px;",this.modeDrawBtn=document.createElement("button"),this.modeDrawBtn.className="editor-btn small",this.modeDrawBtn.textContent="✎",this.modeDrawBtn.title="Draw mode: click to add notes",this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeDrawBtn.addEventListener("click",()=>this.setMode("draw")),s.appendChild(this.modeDrawBtn),this.modeSelectBtn=document.createElement("button"),this.modeSelectBtn.className="editor-btn small",this.modeSelectBtn.textContent="◣",this.modeSelectBtn.title="Select mode: click to select notes",this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.modeSelectBtn.addEventListener("click",()=>this.setMode("select")),s.appendChild(this.modeSelectBtn),this.toolbarEl.appendChild(s),this.modeSectionsBtn=document.createElement("button"),this.modeSectionsBtn.className="editor-btn small",this.modeSectionsBtn.textContent="§",this.modeSectionsBtn.title="Toggle section overlay",this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; display: none; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeSectionsBtn.addEventListener("click",()=>this.toggleSections()),this.toolbarEl.appendChild(this.modeSectionsBtn),this.modeGhostBtn=document.createElement("button"),this.modeGhostBtn.className="editor-btn small",this.modeGhostBtn.textContent="G",this.modeGhostBtn.title="Show/hide ghost notes from other tracks",this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeGhostBtn.addEventListener("click",()=>this.toggleGhostNotes()),this.toolbarEl.appendChild(this.modeGhostBtn),this.modeScaleBtn=document.createElement("button"),this.modeScaleBtn.className="editor-btn small",this.modeScaleBtn.textContent="S",this.modeScaleBtn.title="Snap to scale: constrain notes to scale tones",this.modeScaleBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.modeScaleBtn.addEventListener("click",()=>this.toggleSnapToScale()),this.toolbarEl.appendChild(this.modeScaleBtn),this.modeVelBtn=document.createElement("button"),this.modeVelBtn.className="editor-btn small",this.modeVelBtn.textContent="V",this.modeVelBtn.title="Toggle velocity lane",this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeVelBtn.addEventListener("click",()=>this.toggleVelocityLane()),this.toolbarEl.appendChild(this.modeVelBtn);const n=document.createElement("span");n.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em;",n.textContent="Velocity:",this.toolbarEl.appendChild(n);const i=document.createElement("input");i.className="editor-input",i.type="number",i.min="1",i.max="127",i.value=String(this.defaultVelocity),i.style.width="50px",i.addEventListener("change",()=>{this.defaultVelocity=Math.max(1,Math.min(127,parseInt(i.value)||80))}),this.toolbarEl.appendChild(i);const r=document.createElement("span");r.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em; margin-left: 8px;",r.textContent="Duration:",this.toolbarEl.appendChild(r);const a=document.createElement("select");a.className="editor-select",a.style.fontSize="10px";const c=[["1/16",.0625],["1/8T",1/12],["1/8",.125],["1/4T",1/6],["1/4",.25],["1/2",.5],["1",1],["2",2],["4",4]];for(const[u,d]of c){const p=document.createElement("option");p.value=String(d),p.textContent=u+" beat",d===1&&(p.selected=!0),a.appendChild(p)}a.addEventListener("change",()=>{this.defaultDuration=parseFloat(a.value),this.draw()}),this.toolbarEl.appendChild(a),this.infoEl=document.createElement("div"),this.infoEl.className="piano-roll-info",this.infoEl.textContent="Select a track to edit",this.toolbarEl.appendChild(this.infoEl),this.hintEl=document.createElement("div"),this.hintEl.style.cssText="font-size: 9px; color: rgba(196,164,65,0.25); margin-left: auto; white-space: nowrap;",this.hintEl.textContent="click: add · dbl-click: delete · drag: move · ⌘Z: undo · ⌘C/V/D: copy/paste/dup",this.toolbarEl.appendChild(this.hintEl),this.container.appendChild(this.toolbarEl),this.emptyStateEl=document.createElement("div"),this.emptyStateEl.style.cssText="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 2;",this.emptyStateEl.innerHTML=`<div style="text-align: center; color: rgba(196,164,65,0.2); font-size: 14px; font-family: 'Cormorant Garamond', serif;">Select a track in the left panel to begin editing</div>`;const l=document.createElement("div");l.className="piano-roll-container",l.style.position="relative",this.canvas=document.createElement("canvas"),this.canvas.className="piano-roll-canvas",l.appendChild(this.canvas),l.appendChild(this.emptyStateEl),this.tooltipEl=document.createElement("div"),this.tooltipEl.style.cssText='position: absolute; pointer-events: none; z-index: 10; display: none; background: rgba(10, 14, 28, 0.9); color: rgba(196, 164, 65, 0.8); padding: 2px 6px; border-radius: 3px; font: 9px "Cormorant Garamond", serif; white-space: nowrap;',l.appendChild(this.tooltipEl),this.container.appendChild(l),this.ctx=this.canvas.getContext("2d"),this.canvas.addEventListener("mousedown",u=>this.onMouseDown(u)),this.canvas.addEventListener("mousemove",u=>this.onMouseMove(u)),this.canvas.addEventListener("mouseup",u=>this.onMouseUp(u)),this.canvas.addEventListener("wheel",u=>this.onWheel(u),{passive:!1}),this.canvas.addEventListener("dblclick",u=>this.onDoubleClick(u)),this.canvas.addEventListener("mouseleave",()=>{this.tooltipEl.style.display="none"}),document.addEventListener("mouseup",u=>{this.isSettingLoop&&this.onMouseUp(u)}),document.addEventListener("keydown",u=>{if(this.container.offsetParent===null||document.activeElement!==this.canvas&&document.activeElement!==document.body)return;const d=u.metaKey||u.ctrlKey;if((u.key==="Delete"||u.key==="Backspace")&&this.selectedNotes.size>0&&this.track){u.preventDefault(),this.deleteSelectedNotes();return}if(u.key==="Escape"&&(this.loopStartBeat!==null||this.loopEndBeat!==null)){this.clearLoop();return}if(d&&u.key==="z"&&!u.shiftKey){u.preventDefault(),this.undo();return}if(d&&u.key==="z"&&u.shiftKey||d&&u.key==="y"){u.preventDefault(),this.redo();return}if(d&&u.key==="a"){u.preventDefault(),this.selectAll();return}if(d&&u.key==="c"){u.preventDefault(),this.copySelectedNotes();return}if(d&&u.key==="v"){u.preventDefault(),this.pasteNotes();return}if(d&&u.key==="d"){u.preventDefault(),this.duplicateSelectedNotes();return}if(d&&u.key==="q"){u.preventDefault(),this.quantizeSelected();return}if(u.key==="ArrowUp"&&this.selectedNotes.size>0){u.preventDefault(),this.transposeSelected(u.shiftKey?12:1);return}if(u.key==="ArrowDown"&&this.selectedNotes.size>0){u.preventDefault(),this.transposeSelected(u.shiftKey?-12:-1);return}}),new ResizeObserver(()=>this.resizeCanvas()).observe(l),requestAnimationFrame(()=>{this.resizeCanvas(),this.draw()})}setMode(t){this.mode=t,t==="draw"?(this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.hintEl.textContent="click: add · dbl-click: delete · drag: move · ⌘Z: undo · ⌘Q: quantize · ↑↓: transpose",this.canvas.style.cursor="crosshair"):(this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.hintEl.textContent="dbl-click: add · dbl-click note: delete · marquee: drag-select · ⌘Z: undo · ⌘Q: quantize · ↑↓: transpose",this.canvas.style.cursor="default")}setSections(t){this.sections=t,this.modeSectionsBtn.style.display=t.length>0?"":"none",this.draw()}setComposition(t){this.composition=t,this.updateScalePitchClasses(),this.draw()}toggleSections(){this.showSections=!this.showSections,this.showSections?this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.draw()}toggleGhostNotes(){this.showGhostNotes=!this.showGhostNotes,this.showGhostNotes?this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.draw()}toggleSnapToScale(){this.snapToScale=!this.snapToScale,this.snapToScale?this.modeScaleBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeScaleBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.draw()}toggleVelocityLane(){this.showVelocityLane=!this.showVelocityLane,this.showVelocityLane?this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 0.4;",this.draw()}updateScalePitchClasses(){var n,i;if(this.scalePitchClasses.clear(),!((i=(n=this.composition)==null?void 0:n.metadata)!=null&&i.key))return;const t=this.composition.metadata.key,e=Do[t.mode]??Do.major,s=Gr.indexOf(t.root);if(!(s<0))for(const r of e)this.scalePitchClasses.add((s+r)%12)}snapPitch(t){if(!this.snapToScale||this.scalePitchClasses.size===0||this.scalePitchClasses.has((t%12+12)%12))return t;for(let e=1;e<=6;e++){const s=t+e;if(s<=Pt&&this.scalePitchClasses.has(s%12))return s;const n=t-e;if(n>=Zt&&this.scalePitchClasses.has((n%12+12)%12))return n}return t}nextScalePitch(t,e){for(let s=1;s<=12;s++){const n=t+s*e;if(n<Zt||n>Pt)return t;if(this.scalePitchClasses.has((n%12+12)%12))return n}return t}quantizeSelected(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const t=[];for(const n of this.selectedNotes)n<this.track.notes.length&&t.push(this.snapshotNote(this.track.notes[n]));for(const n of this.selectedNotes){const i=this.track.notes[n];i&&(i.startBeat=this.snapBeat(i.startBeat))}const e=[];for(const n of this.selectedNotes)n<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[n]));t.some((n,i)=>i<e.length&&Math.abs(n.startBeat-e[i].startBeat)>.001)&&this.pushUndo({type:"move",before:t,after:e}),this.commitNotes(),this.draw()}transposeSelected(t){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const e=[];for(const i of this.selectedNotes)i<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[i]));for(const i of this.selectedNotes){const r=this.track.notes[i];r&&(this.snapToScale&&this.scalePitchClasses.size>0&&Math.abs(t)===1?r.pitch=this.nextScalePitch(r.pitch,t>0?1:-1):r.pitch=Math.max(Zt,Math.min(Pt,r.pitch+t)))}const s=[];for(const i of this.selectedNotes)i<this.track.notes.length&&s.push(this.snapshotNote(this.track.notes[i]));e.some((i,r)=>r<s.length&&i.pitch!==s[r].pitch)&&this.pushUndo({type:"move",before:e,after:s}),this.commitNotes(),this.draw()}setTrack(t){if(this.track=t,this.trackId=(t==null?void 0:t.id)??null,this.selectedNotes.clear(),this.undoStack=[],this.redoStack=[],t)if(this.emptyStateEl.style.display="none",this.infoEl.textContent=`${t.name} - ${t.notes.length} notes`,t.notes.length>0){const e=Math.max(...t.notes.map(s=>s.startBeat+s.duration));this.totalBeats=Math.max(64,Math.ceil(e/16)*16+16),this.fitViewToNotes(t.notes)}else this.scrollY=Pt-72-Math.floor(this.visiblePitchRows/2),this.scrollX=0;else this.emptyStateEl.style.display="flex",this.infoEl.textContent="Select a track to edit";this.draw()}setPlayheadBeat(t){if(this.playheadBeat=t,this.container.offsetParent===null)return;const e=this.beatToX(t);Math.abs(e-this.lastPlayheadX)<.5||(this.lastPlayheadX=e,this.isPlaying&&this.autoFollow&&this.autoScrollToPlayhead(),this.draw())}setPlaying(t){this.isPlaying=t,t&&(this.autoFollow=!0)}onLoopChange(t){this.loopChangeCallbacks.push(t)}emitLoopChange(){for(const t of this.loopChangeCallbacks)t(this.loopStartBeat,this.loopEndBeat)}clearLoop(){this.loopStartBeat=null,this.loopEndBeat=null,this.emitLoopChange(),this.draw()}autoScrollToPlayhead(){const t=this.beatToX(this.playheadBeat),e=X+this.gridW*.75,s=X+this.gridW*.1;if(t>e||t<s){const n=X+this.gridW*.25;this.scrollX=this.playheadBeat-1-(n-X)/this.beatWidth,this.clampScroll()}}updateTrack(t){t.id===this.trackId&&(this.track=t,this.infoEl.textContent=`${t.name} - ${t.notes.length} notes`,this.draw())}resizeCanvas(){const t=this.canvas.parentElement;if(!t)return;const e=t.getBoundingClientRect(),s=window.devicePixelRatio||1;this.canvas.width=e.width*s,this.canvas.height=e.height*s,this.canvas.style.width=e.width+"px",this.canvas.style.height=e.height+"px",this.ctx.setTransform(s,0,0,s,0,0),this.draw()}get canvasW(){return this.canvas.width/(window.devicePixelRatio||1)}get canvasH(){return this.canvas.height/(window.devicePixelRatio||1)}get beatWidth(){return Sf*this.zoomX}get gridW(){return this.canvasW-X}get velocityLaneHeight(){return this.showVelocityLane?jn:0}get gridBottom(){return this.canvasH-this.velocityLaneHeight}get gridH(){return this.canvasH-H-this.velocityLaneHeight}get visiblePitchRows(){return Math.floor(this.gridH/mt)}pitchToY(t){return H+(Pt-t-this.scrollY)*mt}yToPitch(t){return Math.floor(Pt-(t-H)/mt-this.scrollY)}beatToX(t){return X+(t-1-this.scrollX)*this.beatWidth}xToBeat(t){return(t-X)/this.beatWidth+1+this.scrollX}snapBeat(t){const e=this.defaultDuration,s=Math.round((t-1)/e)*e+1;return Math.round(s*1e4)/1e4}fitViewToNotes(t){if(t.length===0)return;let e=127,s=0;for(const h of t)h.pitch<e&&(e=h.pitch),h.pitch>s&&(s=h.pitch);e=Math.max(Zt,e-4),s=Math.min(Pt,s+4);const n=(e+s)/2,i=this.visiblePitchRows||30;this.scrollY=Pt-n-i/2;const r=Math.min(...t.map(h=>h.startBeat)),a=Math.max(...t.map(h=>h.startBeat+h.duration)),c=(r+a)/2,l=this.gridW/this.beatWidth;this.scrollX=c-1-l/2,this.clampScroll()}clampScroll(){const t=this.visiblePitchRows||30,e=0,s=Math.max(0,Ef-t+1);this.scrollY=Math.max(e,Math.min(s,this.scrollY));const n=this.gridW/this.beatWidth;this.scrollX=Math.max(0,Math.min(this.totalBeats-n,this.scrollX))}snapshotNote(t){return{pitch:t.pitch,startBeat:t.startBeat,duration:t.duration,velocity:t.velocity,articulation:t.articulation}}pushUndo(t){this.undoStack.push(t),this.undoStack.length>Af&&this.undoStack.shift(),this.redoStack=[]}findNoteIndex(t){if(!this.track)return-1;const e=.001;return this.track.notes.findIndex(s=>s.pitch===t.pitch&&Math.abs(s.startBeat-t.startBeat)<e&&Math.abs(s.duration-t.duration)<e&&Math.abs(s.velocity-t.velocity)<e)}applyUndoAction(t,e){if(!this.track)return;const s=r=>{for(const a of r)this.track.notes.push({...a,trackId:this.trackId})},n=r=>{const a=r.map(c=>this.findNoteIndex(c)).filter(c=>c>=0).sort((c,l)=>l-c);for(const c of a)this.track.notes.splice(c,1)},i=(r,a)=>{for(let c=0;c<r.length;c++){const l=this.findNoteIndex(r[c]);if(l>=0){const h=this.track.notes[l];h.pitch=a[c].pitch,h.startBeat=a[c].startBeat,h.duration=a[c].duration,h.velocity=a[c].velocity,h.articulation=a[c].articulation}}};switch(t.type){case"add":case"paste":e?n(t.added):s(t.added);break;case"delete":e?s(t.deleted):n(t.deleted);break;case"move":case"resize":case"velocity":e?i(t.after,t.before):i(t.before,t.after);break}}undo(){if(this.undoStack.length===0||!this.track)return;const t=this.undoStack.pop();this.applyUndoAction(t,!0),this.redoStack.push(t),this.selectedNotes.clear(),this.commitNotes(),this.draw()}redo(){if(this.redoStack.length===0||!this.track)return;const t=this.redoStack.pop();this.applyUndoAction(t,!1),this.undoStack.push(t),this.selectedNotes.clear(),this.commitNotes(),this.draw()}selectAll(){if(this.track){this.selectedNotes.clear();for(let t=0;t<this.track.notes.length;t++)this.selectedNotes.add(t);this.draw()}}copySelectedNotes(){if(!this.track||this.selectedNotes.size===0)return;const t=[];let e=1/0;for(const s of this.selectedNotes){const n=this.track.notes[s];n&&(t.push(this.snapshotNote(n)),n.startBeat<e&&(e=n.startBeat))}this.clipboard={notes:t,baseStartBeat:e}}pasteNotes(){if(!this.clipboard||!this.track||!this.trackId)return;const t=this.playheadBeat-this.clipboard.baseStartBeat,e=[];for(const n of this.clipboard.notes){const i={...n,startBeat:Math.round((n.startBeat+t)*1e4)/1e4};e.push(i),this.track.notes.push({...i,trackId:this.trackId})}this.pushUndo({type:"paste",added:e}),this.selectedNotes.clear();const s=this.track.notes.length;for(let n=s-e.length;n<s;n++)this.selectedNotes.add(n);this.commitNotes(),this.draw()}duplicateSelectedNotes(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;let t=1/0,e=-1/0;const s=[];for(const a of this.selectedNotes){const c=this.track.notes[a];if(c){s.push(this.snapshotNote(c)),c.startBeat<t&&(t=c.startBeat);const l=c.startBeat+c.duration;l>e&&(e=l)}}const n=e-t,i=[];for(const a of s){const c={...a,startBeat:Math.round((a.startBeat+n)*1e4)/1e4};i.push(c),this.track.notes.push({...c,trackId:this.trackId})}this.pushUndo({type:"paste",added:i}),this.selectedNotes.clear();const r=this.track.notes.length;for(let a=r-i.length;a<r;a++)this.selectedNotes.add(a);this.commitNotes(),this.draw()}draw(){const t=this.ctx,e=this.canvasW,s=this.canvasH;t.clearRect(0,0,e,s),t.fillStyle="rgba(5, 8, 16, 0.9)",t.fillRect(0,0,e,s),this.drawSectionBands(),this.drawRuler(),this.drawRulerSectionStrips(),this.drawGrid(),this.drawSectionBoundaries(),this.drawLoopOverlay(),this.track&&(this.drawGhostNotes(),this.drawNotes()),this.drawMarquee(),this.drawVelocityLane(),this.drawSectionLabels(),this.drawPlayhead(),this.drawPianoKeys()}drawRuler(){const t=this.ctx,e=this.canvasW;t.fillStyle="rgba(10, 14, 28, 0.6)",t.fillRect(X,0,e-X,H);const s=Math.max(1,Math.floor(this.scrollX)),n=Math.ceil(this.scrollX+this.gridW/this.beatWidth)+1;for(let i=s;i<=Math.min(n,this.totalBeats);i++){const r=this.beatToX(i);if(r<X||r>e)continue;const a=(i-1)%4===0;t.strokeStyle=a?"rgba(196, 164, 65, 0.4)":"rgba(196, 164, 65, 0.12)",t.lineWidth=.5,t.beginPath(),t.moveTo(r,a?H*.3:H*.6),t.lineTo(r,H),t.stroke(),a&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.font='9px "Cormorant Garamond", serif',t.fillText(String(i),r+3,11))}if(this.defaultDuration<1){const i=Math.round(1/this.defaultDuration);if(this.beatWidth/i>=6){const a=i===3||i===6||i===12;for(let c=s;c<=Math.min(n,this.totalBeats);c++)for(let l=1;l<i;l++){const h=this.beatToX(c+l/i);h<X||h>e||(t.strokeStyle=a?"rgba(160, 120, 200, 0.15)":"rgba(196, 164, 65, 0.08)",t.lineWidth=.5,t.beginPath(),t.moveTo(h,H*.75),t.lineTo(h,H),t.stroke())}}}t.strokeStyle="rgba(196, 164, 65, 0.12)",t.lineWidth=1,t.beginPath(),t.moveTo(X,H),t.lineTo(e,H),t.stroke()}drawLoopOverlay(){if(this.loopStartBeat===null||this.loopEndBeat===null)return;const t=this.ctx,e=Math.max(X,this.beatToX(this.loopStartBeat)),s=Math.min(this.canvasW,this.beatToX(this.loopEndBeat));if(!(s<=e)){t.fillStyle="rgba(196, 164, 65, 0.06)",t.fillRect(e,H,s-e,this.gridBottom-H),t.fillStyle="rgba(196, 164, 65, 0.15)",t.fillRect(e,0,s-e,H),t.strokeStyle="rgba(196, 164, 65, 0.5)",t.lineWidth=1;for(const n of[e,s])n>X&&n<this.canvasW&&(t.beginPath(),t.moveTo(n,0),t.lineTo(n,this.canvasH),t.stroke());t.fillStyle="rgba(196, 164, 65, 0.6)";for(const n of[e,s])n>X&&n<this.canvasW&&(t.beginPath(),t.moveTo(n-3,H),t.lineTo(n+3,H),t.lineTo(n,H-5),t.closePath(),t.fill())}}drawGrid(){const t=this.ctx,e=this.canvasW,s=this.gridBottom;for(let r=Zt;r<=Pt;r++){const a=this.pitchToY(r);if(a<H||a>s)continue;const c=Po.has(r%12);t.fillStyle=c?"rgba(5, 8, 16, 0.6)":"rgba(10, 14, 28, 0.4)",t.fillRect(X,a,e-X,mt),this.snapToScale&&this.scalePitchClasses.size>0&&!this.scalePitchClasses.has((r%12+12)%12)&&(t.fillStyle="rgba(5, 8, 16, 0.3)",t.fillRect(X,a,e-X,mt)),t.strokeStyle="rgba(196, 164, 65, 0.04)",t.lineWidth=.5,t.beginPath(),t.moveTo(X,a),t.lineTo(e,a),t.stroke(),r%12===0&&(t.strokeStyle="rgba(196, 164, 65, 0.12)",t.lineWidth=1,t.beginPath(),t.moveTo(X,a+mt),t.lineTo(e,a+mt),t.stroke())}const n=Math.max(1,Math.floor(this.scrollX)),i=Math.ceil(this.scrollX+this.gridW/this.beatWidth)+1;for(let r=n;r<=Math.min(i,this.totalBeats);r++){const a=this.beatToX(r);if(a<X||a>e)continue;const c=(r-1)%4===0;t.strokeStyle=c?"rgba(196, 164, 65, 0.15)":"rgba(196, 164, 65, 0.05)",t.lineWidth=c?1:.5,t.beginPath(),t.moveTo(a,H),t.lineTo(a,s),t.stroke()}if(this.defaultDuration<1){const r=Math.round(1/this.defaultDuration);if(this.beatWidth/r>=6){const c=r===3||r===6||r===12;for(let l=n;l<=Math.min(i,this.totalBeats);l++)for(let h=1;h<r;h++){const u=this.beatToX(l+h/r);u<X||u>e||(t.strokeStyle=c?"rgba(160, 120, 200, 0.08)":"rgba(196, 164, 65, 0.03)",t.lineWidth=.5,t.beginPath(),t.moveTo(u,H),t.lineTo(u,s),t.stroke())}}}}drawPianoKeys(){const t=this.ctx,e=this.gridBottom;t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,H,X,e-H),t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,0,X,H),t.strokeStyle="rgba(196, 164, 65, 0.1)",t.lineWidth=1,t.beginPath(),t.moveTo(X,H),t.lineTo(X,e),t.stroke();for(let s=Zt;s<=Pt;s++){const n=this.pitchToY(s);if(n<-mt||n>e)continue;Po.has(s%12)&&(t.fillStyle="rgba(20, 24, 40, 0.8)",t.fillRect(0,n,X*.65,mt)),s%12===0&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.font='9px "Cormorant Garamond", serif',t.fillText($n(s),2,n+mt-1)),this.snapToScale&&this.scalePitchClasses.size>0&&this.scalePitchClasses.has((s%12+12)%12)&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.beginPath(),t.arc(X-5,n+mt/2,1.5,0,Math.PI*2),t.fill())}}drawGhostNotes(){if(!this.showGhostNotes||!this.composition||!this.trackId)return;const t=this.ctx,e=this.gridBottom;for(const s of this.composition.tracks){if(s.id===this.trackId||s.muted)continue;const n=$r[s.instrument]||"#666666",[i,r,a]=Mf(n);for(const c of s.notes){const l=this.beatToX(c.startBeat),h=this.pitchToY(c.pitch),u=c.duration*this.beatWidth;if(l+u<X||l>this.canvasW||h+mt<H||h>e)continue;t.fillStyle=`rgba(${i},${r},${a},0.15)`,this.roundRect(t,l,h+1,u-1,mt-2,2),t.fill()}}}drawNotes(){if(!this.track)return;const t=this.ctx,e=this.gridBottom;for(let s=0;s<this.track.notes.length;s++){const n=this.track.notes[s],i=this.beatToX(n.startBeat),r=this.pitchToY(n.pitch),a=n.duration*this.beatWidth;if(i+a<X||i>this.canvasW||r+mt<0||r>e)continue;const c=this.selectedNotes.has(s),l=s===this.hoverNoteIndex,h=.3+n.velocity/127*.5;t.fillStyle=c?`rgba(196, 164, 65, ${h+.2})`:`rgba(65, 130, 225, ${h})`;const u=2;this.roundRect(t,i,r+1,a-1,mt-2,u),t.fill(),t.strokeStyle=c?"rgba(196, 164, 65, 0.8)":l?"rgba(100, 160, 255, 0.6)":"rgba(65, 130, 225, 0.3)",t.lineWidth=c?1.5:.5,this.roundRect(t,i,r+1,a-1,mt-2,u),t.stroke(),(l||c)&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.fillRect(i+a-4,r+2,3,mt-4))}}drawMarquee(){if(!this.marqueeRect)return;const t=this.ctx,{x1:e,y1:s,x2:n,y2:i}=this.marqueeRect,r=Math.min(e,n),a=Math.min(s,i),c=Math.abs(n-e),l=Math.abs(i-s);t.fillStyle="rgba(196, 164, 65, 0.08)",t.fillRect(r,a,c,l),t.strokeStyle="rgba(196, 164, 65, 0.5)",t.lineWidth=1,t.setLineDash([4,3]),t.strokeRect(r,a,c,l),t.setLineDash([])}drawVelocityLane(){if(!this.showVelocityLane||!this.track)return;const t=this.ctx,e=this.canvasW,s=this.gridBottom,n=jn,i=s;t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,i,e,n),t.strokeStyle="rgba(196, 164, 65, 0.2)",t.lineWidth=1,t.beginPath(),t.moveTo(0,i),t.lineTo(e,i),t.stroke(),t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,i,X,n),t.fillStyle="rgba(196, 164, 65, 0.3)",t.font='8px "Cormorant Garamond", serif',t.fillText("VEL",4,i+n/2+3),t.strokeStyle="rgba(196, 164, 65, 0.1)",t.lineWidth=1,t.beginPath(),t.moveTo(X,i),t.lineTo(X,i+n),t.stroke();for(const a of[.25,.5,.75]){const c=i+n*(1-a);t.strokeStyle=a===.5?"rgba(196, 164, 65, 0.12)":"rgba(196, 164, 65, 0.05)",t.lineWidth=.5,t.beginPath(),t.moveTo(X,c),t.lineTo(e,c),t.stroke()}const r=n-4;for(let a=0;a<this.track.notes.length;a++){const c=this.track.notes[a],l=this.beatToX(c.startBeat);if(l<X-2||l>e+2)continue;const h=c.velocity/127*r,u=Math.max(3,Math.min(8,c.duration*this.beatWidth*.6)),d=l+1,p=i+n-2-h,f=this.selectedNotes.has(a);t.fillStyle=f?"rgba(196, 164, 65, 0.8)":"rgba(65, 130, 225, 0.6)",t.fillRect(d,p,u,h),t.fillStyle=f?"rgba(196, 164, 65, 1)":"rgba(100, 160, 255, 0.8)",t.fillRect(d-1,p-1,u+2,2)}}drawSectionBands(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx,e=this.gridBottom;for(const s of this.sections){const[n,i,r]=Zs[s.type]??[150,150,150],a=Math.max(X,this.beatToX(s.startBeat)),c=Math.min(this.canvasW,this.beatToX(s.endBeat));if(c<=a)continue;t.fillStyle=`rgba(${n},${i},${r},0.045)`,t.fillRect(a,H,c-a,e-H);const l=t.createLinearGradient(0,H,0,H+20);l.addColorStop(0,`rgba(${n},${i},${r},0.06)`),l.addColorStop(1,`rgba(${n},${i},${r},0)`),t.fillStyle=l,t.fillRect(a,H,c-a,20)}}drawRulerSectionStrips(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx;for(const e of this.sections){const[s,n,i]=Zs[e.type]??[150,150,150],r=Math.max(X,this.beatToX(e.startBeat)),a=Math.min(this.canvasW,this.beatToX(e.endBeat));a<=r||(t.fillStyle=`rgba(${s},${n},${i},0.35)`,t.fillRect(r,H-2,a-r,2))}}drawSectionBoundaries(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx,e=this.gridBottom,s=new Map;for(const n of this.sections){const[i,r,a]=Zs[n.type]??[150,150,150];s.has(n.startBeat)||s.set(n.startBeat,[i,r,a]),s.has(n.endBeat)||s.set(n.endBeat,[i,r,a])}for(const[n,[i,r,a]]of s){const c=this.beatToX(n);c<=X||c>=this.canvasW||(t.strokeStyle=`rgba(${i},${r},${a},0.3)`,t.lineWidth=1,t.beginPath(),t.moveTo(c,H),t.lineTo(c,e),t.stroke(),t.fillStyle=`rgba(${i},${r},${a},0.4)`,t.beginPath(),t.moveTo(c-3,H),t.lineTo(c+3,H),t.lineTo(c,H-5),t.closePath(),t.fill())}}drawSectionLabels(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx;t.font='8px "Cormorant Garamond", serif';for(const e of this.sections){const[s,n,i]=Zs[e.type]??[150,150,150],r=Math.max(X,this.beatToX(e.startBeat)),c=Math.min(this.canvasW,this.beatToX(e.endBeat))-r;if(c<24)continue;const l=(e.name||e.type).toUpperCase(),h=t.measureText(l).width,u=Math.min(h+10,c-4),d=14,p=r+3,f=H+3;t.fillStyle="rgba(5,8,16,0.7)",this.roundRect(t,p,f,u,d,3),t.fill(),t.strokeStyle=`rgba(${s},${n},${i},0.4)`,t.lineWidth=.5,this.roundRect(t,p,f,u,d,3),t.stroke(),t.save(),t.beginPath(),t.rect(p+1,f,u-2,d),t.clip(),t.fillStyle=`rgba(${s},${n},${i},0.8)`,t.fillText(l,p+5,f+10),t.restore()}}drawPlayhead(){const t=this.beatToX(this.playheadBeat);if(t<X||t>this.canvasW)return;const e=this.ctx;if(this.isPlaying){const s=e.createLinearGradient(t-12,0,t,0);s.addColorStop(0,"rgba(196, 164, 65, 0)"),s.addColorStop(1,"rgba(196, 164, 65, 0.06)"),e.fillStyle=s,e.fillRect(t-12,H,12,this.gridBottom-H)}e.strokeStyle="rgba(196, 164, 65, 0.7)",e.lineWidth=1.5,e.beginPath(),e.moveTo(t,H),e.lineTo(t,this.canvasH),e.stroke(),e.fillStyle="rgba(196, 164, 65, 0.8)",e.beginPath(),e.moveTo(t-4,0),e.lineTo(t+4,0),e.lineTo(t,7),e.closePath(),e.fill(),e.strokeStyle="rgba(196, 164, 65, 0.5)",e.lineWidth=1,e.beginPath(),e.moveTo(t,7),e.lineTo(t,H),e.stroke()}roundRect(t,e,s,n,i,r){t.beginPath(),t.moveTo(e+r,s),t.lineTo(e+n-r,s),t.quadraticCurveTo(e+n,s,e+n,s+r),t.lineTo(e+n,s+i-r),t.quadraticCurveTo(e+n,s+i,e+n-r,s+i),t.lineTo(e+r,s+i),t.quadraticCurveTo(e,s+i,e,s+i-r),t.lineTo(e,s+r),t.quadraticCurveTo(e,s,e+r,s),t.closePath()}hitTestNote(t,e){if(!this.track)return null;for(let s=this.track.notes.length-1;s>=0;s--){const n=this.track.notes[s],i=this.beatToX(n.startBeat),r=this.pitchToY(n.pitch),a=n.duration*this.beatWidth;if(t>=i&&t<=i+a&&e>=r&&e<=r+mt)return t>=i+a-6?{index:s,edge:"end"}:{index:s,edge:"body"}}return null}hitTestVelocityBar(t,e){if(!this.track||!this.showVelocityLane)return-1;const s=this.gridBottom,n=jn;if(e<s||e>s+n)return-1;const i=n-4;for(let r=this.track.notes.length-1;r>=0;r--){const a=this.track.notes[r],c=this.beatToX(a.startBeat),l=Math.max(3,Math.min(8,a.duration*this.beatWidth*.6)),h=c+1,u=a.velocity/127*i,d=s+n-2-u;if(t>=h-2&&t<=h+l+2&&e>=d-4&&e<=d+6)return r}return-1}onMouseDown(t){if(!this.track)return;const e=this.canvas.getBoundingClientRect(),s=t.clientX-e.left,n=t.clientY-e.top;if(s<X)return;if(n<H){this.isSettingLoop=!0,this.loopDragStartBeat=this.xToBeat(s),this.loopStartBeat=this.loopDragStartBeat,this.loopEndBeat=this.loopDragStartBeat,this.draw();return}if(n>=this.gridBottom&&this.showVelocityLane){const r=this.hitTestVelocityBar(s,n);if(r>=0){const a=new Map;if(a.set(r,this.track.notes[r].velocity),this.selectedNotes.has(r))for(const c of this.selectedNotes)c<this.track.notes.length&&a.set(c,this.track.notes[c].velocity);else this.selectedNotes.clear(),this.selectedNotes.add(r);this.preDragSnapshots=[];for(const c of a.keys())this.preDragSnapshots.push(this.snapshotNote(this.track.notes[c]));this.velocityDrag={noteIndex:r,startY:n,origVelocity:this.track.notes[r].velocity,origVelocities:a},this.draw()}return}const i=this.hitTestNote(s,n);if(i){const r=this.track.notes[i.index];t.shiftKey?this.selectedNotes.has(i.index)?this.selectedNotes.delete(i.index):this.selectedNotes.add(i.index):this.selectedNotes.has(i.index)||(this.selectedNotes.clear(),this.selectedNotes.add(i.index)),this.preDragSnapshots=[];for(const a of this.selectedNotes)a<this.track.notes.length&&this.preDragSnapshots.push(this.snapshotNote(this.track.notes[a]));i.edge==="end"?this.drag={type:"resize-end",noteIndex:i.index,startX:s,startY:n,origBeat:r.startBeat,origPitch:r.pitch,origDuration:r.duration}:this.drag={type:"move",noteIndex:i.index,startX:s,startY:n,origBeat:r.startBeat,origPitch:r.pitch,origDuration:r.duration},this.draw()}else if(this.mode==="select")t.shiftKey||this.selectedNotes.clear(),this.marqueeRect={x1:s,y1:n,x2:s,y2:n},this.drag={type:"select-box",noteIndex:-1,startX:s,startY:n,origBeat:0,origPitch:0,origDuration:0},this.draw();else{if(t.shiftKey||this.selectedNotes.clear(),this.trackId){const r=this.snapBeat(this.xToBeat(s)),a=this.snapPitch(this.yToPitch(n));if(a>=Zt&&a<=Pt&&r>=1){const c={pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity,trackId:this.trackId};this.track.notes.push(c),this.pushUndo({type:"add",added:[this.snapshotNote(c)]}),this.send({type:"add_notes",trackId:this.trackId,notes:[{pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity}]})}}this.draw()}}onMouseMove(t){if(!this.track){this.tooltipEl.style.display="none";return}const e=this.canvas.getBoundingClientRect(),s=t.clientX-e.left,n=t.clientY-e.top;if((this.isSettingLoop||this.velocityDrag||this.drag)&&(this.tooltipEl.style.display="none"),this.isSettingLoop){const i=this.xToBeat(s);i<this.loopDragStartBeat?(this.loopStartBeat=i,this.loopEndBeat=this.loopDragStartBeat):(this.loopStartBeat=this.loopDragStartBeat,this.loopEndBeat=i),this.draw();return}if(this.velocityDrag&&this.track){const i=this.velocityDrag.startY-n,r=Math.round(i*1.5);for(const[a,c]of this.velocityDrag.origVelocities)a<this.track.notes.length&&(this.track.notes[a].velocity=Math.max(1,Math.min(127,c+r)));this.draw();return}if(this.drag){if(this.drag.type==="select-box"){this.marqueeRect&&(this.marqueeRect.x2=s,this.marqueeRect.y2=n),this.draw();return}const i=s-this.drag.startX,r=n-this.drag.startY;if(this.drag.type==="move"){const a=i/this.beatWidth,c=-Math.round(r/mt),l=this.snapBeat(this.drag.origBeat+a),h=Math.max(1,l)-this.drag.origBeat;let u=0;for(const d of this.selectedNotes){const p=this.track.notes[d];p&&u<this.preDragSnapshots.length&&(p.startBeat=Math.max(1,this.preDragSnapshots[u].startBeat+h),p.pitch=this.snapPitch(Math.max(Zt,Math.min(Pt,this.preDragSnapshots[u].pitch+c)))),u++}}else if(this.drag.type==="resize-end"){const a=i/this.beatWidth,l=Math.max(.25,this.snapBeat(this.drag.origDuration+a+1)-1)-this.drag.origDuration;let h=0;for(const u of this.selectedNotes){const d=this.track.notes[u];d&&h<this.preDragSnapshots.length&&(d.duration=Math.max(.25,this.preDragSnapshots[h].duration+l)),h++}}this.draw()}else{if(n<H&&s>=X){this.canvas.style.cursor="col-resize",this.tooltipEl.style.display="none",this.hoverNoteIndex!==-1&&(this.hoverNoteIndex=-1,this.draw());return}if(n>=this.gridBottom&&this.showVelocityLane){const a=this.hitTestVelocityBar(s,n);this.canvas.style.cursor=a>=0?"ns-resize":"default",this.tooltipEl.style.display="none",this.hoverNoteIndex!==-1&&(this.hoverNoteIndex=-1,this.draw());return}const i=this.hitTestNote(s,n),r=i?i.index:-1;if(r!==this.hoverNoteIndex&&(this.hoverNoteIndex=r,(i==null?void 0:i.edge)==="end"?this.canvas.style.cursor="ew-resize":i?this.canvas.style.cursor="grab":this.canvas.style.cursor=this.mode==="draw"?"crosshair":"default",this.draw()),i&&this.track){const a=this.track.notes[i.index];this.tooltipEl.textContent=`${$n(a.pitch)}  beat ${parseFloat(a.startBeat.toFixed(2))}`,this.tooltipEl.style.display="block",this.tooltipEl.style.left=`${Math.min(s+10,this.canvasW-80)}px`,this.tooltipEl.style.top=`${Math.max(n-20,0)}px`}else if(n>H&&n<this.gridBottom&&s>=X){const a=this.yToPitch(n),c=this.snapBeat(this.xToBeat(s));a>=Zt&&a<=Pt?(this.tooltipEl.textContent=`${$n(a)}  beat ${parseFloat(c.toFixed(2))}`,this.tooltipEl.style.display="block",this.tooltipEl.style.left=`${Math.min(s+10,this.canvasW-80)}px`,this.tooltipEl.style.top=`${Math.max(n-20,0)}px`):this.tooltipEl.style.display="none"}else this.tooltipEl.style.display="none"}}onMouseUp(t){var e;if(this.isSettingLoop){this.isSettingLoop=!1,this.loopStartBeat!==null&&this.loopEndBeat!==null&&(this.loopStartBeat=Math.max(1,Math.round(this.loopStartBeat)),this.loopEndBeat=Math.round(this.loopEndBeat),this.loopEndBeat-this.loopStartBeat<1&&(this.loopStartBeat=null,this.loopEndBeat=null)),this.emitLoopChange(),this.draw();return}if(this.velocityDrag&&this.track&&this.trackId){const s=[];for(const n of this.velocityDrag.origVelocities.keys())n<this.track.notes.length&&s.push(this.snapshotNote(this.track.notes[n]));this.preDragSnapshots.length>0&&s.length>0&&this.preDragSnapshots.some((i,r)=>r<s.length&&i.velocity!==s[r].velocity)&&this.pushUndo({type:"velocity",before:this.preDragSnapshots,after:s}),this.velocityDrag=null,this.preDragSnapshots=[],this.commitNotes(),this.draw();return}if(((e=this.drag)==null?void 0:e.type)==="select-box"&&this.marqueeRect&&this.track){const{x1:s,y1:n,x2:i,y2:r}=this.marqueeRect,a=Math.min(s,i),c=Math.min(n,r),l=Math.abs(i-s),h=Math.abs(r-n);if(l>3||h>3)for(let u=0;u<this.track.notes.length;u++){const d=this.track.notes[u],p=this.beatToX(d.startBeat),f=this.pitchToY(d.pitch),g=d.duration*this.beatWidth,m=mt;p+g>a&&p<a+l&&f+m>c&&f<c+h&&this.selectedNotes.add(u)}this.marqueeRect=null,this.drag=null,this.draw();return}if(this.drag&&this.track&&this.trackId){if(this.preDragSnapshots.length>0&&(this.drag.type==="move"||this.drag.type==="resize-end")){const s=[];for(const r of this.selectedNotes)r<this.track.notes.length&&s.push(this.snapshotNote(this.track.notes[r]));const n=this.drag.type==="move"?"move":"resize";this.preDragSnapshots.some((r,a)=>{if(a>=s.length)return!1;const c=s[a];return r.pitch!==c.pitch||Math.abs(r.startBeat-c.startBeat)>.001||Math.abs(r.duration-c.duration)>.001})&&this.pushUndo({type:n,before:this.preDragSnapshots,after:s})}this.preDragSnapshots=[],this.commitNotes(),this.drag=null}}onDoubleClick(t){if(!this.track||!this.trackId)return;const e=this.canvas.getBoundingClientRect(),s=t.clientX-e.left,n=t.clientY-e.top;if(s<X)return;if(n<H){this.clearLoop();return}if(n>=this.gridBottom&&this.showVelocityLane)return;const i=this.hitTestNote(s,n);if(i)this.selectedNotes.clear(),this.selectedNotes.add(i.index),this.deleteSelectedNotes();else if(this.mode==="select"){const r=this.snapBeat(this.xToBeat(s)),a=this.snapPitch(this.yToPitch(n));if(a<Zt||a>Pt||r<1)return;const c={pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity,trackId:this.trackId};this.track.notes.push(c),this.pushUndo({type:"add",added:[this.snapshotNote(c)]}),this.send({type:"add_notes",trackId:this.trackId,notes:[{pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity}]})}}onWheel(t){if(t.preventDefault(),this.isPlaying&&(this.autoFollow=!1),t.ctrlKey||t.metaKey){const e=t.deltaY>0?.9:1.1;this.zoomX=Math.max(.3,Math.min(4,this.zoomX*e))}else t.shiftKey?this.scrollX+=(t.deltaX||t.deltaY)/this.beatWidth:(this.scrollY+=t.deltaY/mt,t.deltaX!==0&&(this.scrollX+=t.deltaX/this.beatWidth));this.clampScroll(),this.draw()}deleteSelectedNotes(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const t=Array.from(this.selectedNotes).sort((s,n)=>n-s),e=[];for(const s of t)s>=0&&s<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[s]));for(const s of t)s>=0&&s<this.track.notes.length&&this.track.notes.splice(s,1);this.pushUndo({type:"delete",deleted:e}),this.selectedNotes.clear(),this.commitNotes(),this.draw()}commitNotes(){!this.track||!this.trackId||(this.send({type:"clear_track",trackId:this.trackId}),this.track.notes.length>0&&this.send({type:"add_notes",trackId:this.trackId,notes:this.track.notes.map(t=>({pitch:t.pitch,startBeat:t.startBeat,duration:t.duration,velocity:t.velocity,articulation:t.articulation}))}))}}const Fo={intro:"rgba(100, 160, 255, 0.5)",verse:"rgba(100, 200, 100, 0.5)",chorus:"rgba(255, 180, 50, 0.5)",bridge:"rgba(180, 100, 255, 0.5)",outro:"rgba(100, 160, 255, 0.3)",drop:"rgba(255, 80, 80, 0.6)",breakdown:"rgba(80, 80, 255, 0.4)",buildup:"rgba(255, 200, 80, 0.5)",solo:"rgba(255, 100, 200, 0.5)"};class Rf{constructor(t,e){y(this,"container");y(this,"send");y(this,"sections",[]);y(this,"totalBeats",64);y(this,"timelineEl");y(this,"listEl");y(this,"panelEl");this.container=t,this.send=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const s=document.createElement("div");s.className="editor-panel-header";const n=document.createElement("div");n.className="editor-panel-title",n.innerHTML='<span class="editor-panel-chevron">▼</span> Sections',s.addEventListener("click",()=>this.toggle());const i=document.createElement("div");i.className="editor-panel-header-actions";const r=document.createElement("button");r.className="editor-btn small primary",r.textContent="+ Add",r.addEventListener("click",c=>{c.stopPropagation(),this.showAddForm()}),i.appendChild(r),s.appendChild(n),s.appendChild(i),this.panelEl.appendChild(s);const a=document.createElement("div");a.className="editor-panel-body",this.timelineEl=document.createElement("div"),this.timelineEl.className="section-timeline",a.appendChild(this.timelineEl),this.listEl=document.createElement("div"),this.listEl.className="section-list",a.appendChild(this.listEl),this.panelEl.appendChild(a),this.container.appendChild(this.panelEl),this.render()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}updateSections(t){this.sections=t,t.length>0&&(this.totalBeats=Math.max(...t.map(e=>e.endBeat))),this.render()}render(){if(this.timelineEl.innerHTML="",this.sections.length===0)this.timelineEl.style.display="none";else{this.timelineEl.style.display="flex";for(const t of this.sections){const e=document.createElement("div");e.className="section-block";const s=(t.endBeat-t.startBeat)/this.totalBeats*100;e.style.flex=`0 0 ${s}%`,e.style.background=Fo[t.type]||"rgba(128,128,128,0.3)",e.textContent=t.name,e.title=`${t.type} (beats ${t.startBeat}-${t.endBeat})`,this.timelineEl.appendChild(e)}}if(this.listEl.innerHTML="",this.sections.length===0){const t=document.createElement("div");t.style.cssText="text-align: center; padding: 12px; color: rgba(196,164,65,0.3); font-size: 11px;",t.textContent="No sections defined",this.listEl.appendChild(t);return}for(const t of this.sections){const e=document.createElement("div");e.className="section-item";const s=document.createElement("div");s.className="section-color-dot",s.style.background=Fo[t.type]||"rgba(128,128,128,0.5)",e.appendChild(s);const n=document.createElement("div");n.className="section-item-info",n.textContent=`${t.name} (${t.type})`,e.appendChild(n);const i=document.createElement("div");i.className="section-item-beats",i.textContent=`${t.startBeat}-${t.endBeat}`,e.appendChild(i);const r=document.createElement("button");r.className="editor-btn small danger",r.textContent="Del",r.addEventListener("click",()=>{this.send({type:"remove_section",sectionId:t.id})}),e.appendChild(r),this.listEl.appendChild(e)}}showAddForm(){if(this.listEl.querySelector(".add-section-form"))return;const t=document.createElement("div");t.className="section-item add-section-form",t.style.flexDirection="column",t.style.gap="6px",t.style.padding="8px";const e=document.createElement("div");e.style.display="flex",e.style.gap="6px";const s=document.createElement("input");s.className="editor-input",s.placeholder="Name",s.style.flex="1",e.appendChild(s);const n=document.createElement("select");n.className="editor-select";for(const d of["intro","verse","chorus","bridge","outro","drop","breakdown","buildup","solo"]){const p=document.createElement("option");p.value=d,p.textContent=d,n.appendChild(p)}e.appendChild(n),t.appendChild(e);const i=document.createElement("div");i.style.display="flex",i.style.gap="6px",i.style.alignItems="center";const r=document.createElement("span");r.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",r.textContent="Start:",i.appendChild(r);const a=document.createElement("input");a.className="editor-input",a.type="number",a.min="1",a.value="1",a.style.width="50px",i.appendChild(a);const c=document.createElement("span");c.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",c.textContent="End:",i.appendChild(c);const l=document.createElement("input");l.className="editor-input",l.type="number",l.min="2",l.value="17",l.style.width="50px",i.appendChild(l);const h=document.createElement("button");h.className="editor-btn small",h.textContent="Cancel",h.addEventListener("click",()=>t.remove()),i.appendChild(h);const u=document.createElement("button");u.className="editor-btn small primary",u.textContent="Add",u.addEventListener("click",()=>{const d=n.value,p=s.value.trim()||d.charAt(0).toUpperCase()+d.slice(1),f=parseInt(a.value)||1,g=parseInt(l.value)||f+16;this.send({type:"add_section",section:{name:p,type:d,startBeat:f,endBeat:g,energyLevel:.5}}),t.remove()}),i.appendChild(u),t.appendChild(i),this.listEl.insertBefore(t,this.listEl.firstChild),s.focus()}}class Nf{constructor(t){y(this,"container");y(this,"tabBar");y(this,"contentArea");y(this,"tabs",new Map);y(this,"activeTabId","");y(this,"changeCallbacks",[]);this.container=t,this.tabBar=document.createElement("div"),this.tabBar.className="editor-right-tabs",this.container.appendChild(this.tabBar),this.contentArea=document.createElement("div"),this.contentArea.className="editor-right-content",this.container.appendChild(this.contentArea)}addTab(t,e,s,n){const i=document.createElement("button");i.className="editor-right-tab",i.innerHTML=`<span class="editor-right-tab-icon">${s}</span>${e}`,i.addEventListener("click",()=>this.switchTab(t)),this.tabBar.appendChild(i);const r=document.createElement("div");r.className="editor-right-tab-pane",r.style.display="none",r.appendChild(n),this.contentArea.appendChild(r),this.tabs.set(t,{button:i,pane:r}),this.tabs.size===1&&this.switchTab(t)}switchTab(t){if(t===this.activeTabId)return;const e=this.tabs.get(t);if(e){for(const[,s]of this.tabs)s.button.classList.remove("active"),s.pane.style.display="none";e.button.classList.add("active"),e.pane.style.display="flex",this.activeTabId=t;for(const s of this.changeCallbacks)s(t)}}getActiveTabId(){return this.activeTabId}getTabContent(t){const e=this.tabs.get(t);return e?e.pane:null}onTabChange(t){this.changeCallbacks.push(t)}}class Pf{constructor(t,e,s){y(this,"container");y(this,"state");y(this,"router");y(this,"headerEl");y(this,"leftPanel");y(this,"rightPanelEl");y(this,"rightPanelTabs");y(this,"previewContent");y(this,"songBrowser");y(this,"metadataEditor");y(this,"trackEditor");y(this,"pianoRoll");y(this,"sectionEditor");y(this,"statusDot");y(this,"statusLabel");y(this,"tabChangeCallbacks",[]);y(this,"playBtn");y(this,"callbacks",null);y(this,"built",!1);this.container=t,this.state=e,this.router=s}build(){if(this.built)return;this.built=!0,xf();const t=f=>this.state.send(f);this.headerEl=document.createElement("div"),this.headerEl.className="editor-header";const e=document.createElement("button");e.className="editor-btn",e.textContent="← Viewer",e.addEventListener("click",()=>this.router.navigate("viewer")),this.headerEl.appendChild(e);const s=document.createElement("div");s.className="editor-header-title",s.textContent="Song Editor",this.headerEl.appendChild(s);const n=document.createElement("div");n.className="editor-header-controls",this.playBtn=document.createElement("button"),this.playBtn.className="editor-transport-btn",this.playBtn.title="Play / Pause",this.playBtn.textContent="▶",this.playBtn.addEventListener("click",()=>{this.callbacks&&(this.callbacks.onPlayPause(),this.updatePlayState(this.callbacks.isPlaying()))}),n.appendChild(this.playBtn);const i=document.createElement("button");i.className="editor-transport-btn",i.title="Stop",i.textContent="■",i.addEventListener("click",()=>{this.callbacks&&(this.callbacks.onStop(),this.updatePlayState(!1))}),n.appendChild(i);const r=document.createElement("button");r.className="editor-btn small",r.title="Save composition",r.textContent="Save",r.addEventListener("click",()=>{if(!this.callbacks)return;this.state.getComposition();const g=prompt("Save composition as:","");g&&this.callbacks.onSave(g)}),n.appendChild(r),this.headerEl.appendChild(n);const a=document.createElement("div");a.className="editor-status",this.statusDot=document.createElement("div"),this.statusDot.className="editor-status-dot",a.appendChild(this.statusDot),this.statusLabel=document.createElement("span"),this.statusLabel.textContent="Disconnected",a.appendChild(this.statusLabel),this.headerEl.appendChild(a),this.container.appendChild(this.headerEl);const c=document.createElement("div");c.className="editor-body",this.leftPanel=document.createElement("div"),this.leftPanel.className="editor-left";const l=document.createElement("div");this.songBrowser=new wf(l,{onLoad:f=>{this.state.send({type:"load_composition",name:f}),this.songBrowser.collapse()},onDelete:f=>{this.state.send({type:"delete_composition",name:f}),this.state.send({type:"list_compositions"})},onNew:()=>{this.state.send({type:"new_composition"}),this.songBrowser.collapse()}}),this.leftPanel.appendChild(l);const h=document.createElement("div");this.metadataEditor=new Cf(h,t),this.leftPanel.appendChild(h);const u=document.createElement("div");this.trackEditor=new kf(u,t),this.leftPanel.appendChild(u);const d=document.createElement("div");this.sectionEditor=new Rf(d,t),this.leftPanel.appendChild(d),c.appendChild(this.leftPanel),this.rightPanelEl=document.createElement("div"),this.rightPanelEl.className="editor-right",this.rightPanelEl.id="editor-fractal-preview",this.rightPanelTabs=new Nf(this.rightPanelEl),this.previewContent=document.createElement("div"),this.previewContent.style.cssText="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;",this.rightPanelTabs.addTab("preview","Preview","◉",this.previewContent);const p=document.createElement("div");this.pianoRoll=new If(p,t),this.rightPanelTabs.addTab("piano-roll","Piano Roll","♫",p),this.rightPanelTabs.onTabChange(f=>{for(const g of this.tabChangeCallbacks)g(f)}),c.appendChild(this.rightPanelEl),this.container.appendChild(c),this.trackEditor.onTrackSelect(f=>{if(!f){this.pianoRoll.setTrack(null);return}const g=this.state.getComposition();if(g){const m=g.tracks.find(_=>_.id===f);m&&(this.pianoRoll.setTrack(m),this.rightPanelTabs.switchTab("piano-roll"))}}),this.trackEditor.onSoloChange(f=>{this.callbacks&&this.callbacks.onSoloChange(f)}),this.pianoRoll.onLoopChange((f,g)=>{this.callbacks&&this.callbacks.onLoopChange(f,g)}),this.state.onStateUpdate(f=>this.onCompositionUpdate(f)),this.state.onCompositionList(f=>this.songBrowser.updateList(f)),this.state.onConnectionChange(f=>this.setConnected(f)),this.state.send({type:"list_compositions"})}onCompositionUpdate(t){this.metadataEditor.updateFromComposition(t),this.trackEditor.updateFromComposition(t),this.sectionEditor.updateSections(t.sections??[]),this.pianoRoll.setSections(t.sections??[]),this.pianoRoll.setComposition(t);const e=this.trackEditor.getSelectedTrackId();if(e){const s=t.tracks.find(n=>n.id===e);s?this.pianoRoll.updateTrack(s):this.pianoRoll.setTrack(null)}}setConnected(t){this.statusDot&&(this.statusDot.className=t?"editor-status-dot connected":"editor-status-dot"),this.statusLabel&&(this.statusLabel.textContent=t?"Connected":"Disconnected")}setCallbacks(t){this.callbacks=t}updatePlayState(t){var e;this.playBtn&&(this.playBtn.textContent=t?"⏸":"▶",this.playBtn.classList.toggle("playing",t),(e=this.pianoRoll)==null||e.setPlaying(t))}updatePlayhead(t){var e;(e=this.pianoRoll)==null||e.setPlayheadBeat(t)}getRightPanel(){return this.previewContent}onTabChange(t){this.tabChangeCallbacks.push(t)}}const Gn=["julia","mandelbrot","domain-warp","voronoi","flow-field","kaleidoscope","reaction-diffusion"];function Df(){const o=document.getElementById("fractal-canvas"),t=new ua(o),e=new nc,s=new Jp,n=new sf,i=new sc,r=new of,a=new cf,c=new hf,l=document.getElementById("now-playing"),h=new vf(l),u=new mf(t.getGL()),d=new _f;try{u.init()}catch(w){console.warn("[main] Particle system init failed (will continue without particles):",w)}const p=new bf,f=document.getElementById("viewer-page"),g=document.getElementById("editor-page");let m=null;function _(w){w==="editor"?(m||(m=new Pf(g,e,p),m.build(),m.setCallbacks({onPlayPause(){k?(s.pause(),k=!1,P()):(s.play(),k=!0,F()),N.updatePlayButton(k),h.setPlaying(k)},onStop(){s.stop(),k=!1,P(),N.updatePlayButton(!1),h.setPlaying(!1),h.updateProgress(1),C(),E()},onSave(O){e.send({type:"save_composition",name:O})},isPlaying(){return k},onSoloChange(O){b=O;const z=e.getComposition();if(z){const j=z.tracks.map(G=>G.id),R=new Set(z.tracks.filter(G=>G.muted).map(G=>G.id));s.setSoloTracks(O,j,R)}},onLoopChange(O,z){s.setLoop(O,z)}})),f.style.display="none",g.style.display="flex",m.getRightPanel().appendChild(o),m.onTabChange(O=>{O==="preview"&&requestAnimationFrame(()=>t.resize())}),t.resize()):(g.style.display="none",f.style.display="",f.insertBefore(o,f.firstChild),t.resize())}p.onChange(w=>_(w)),p.getRoute()==="editor"&&_("editor");function C(){i.resetPlaybackState(),i.updateBeat(1),r.deactivateAll(),a.updateBeat(1),m==null||m.updatePlayhead(1)}const S={bass:0,mid:0,high:0,rms:0,peak:0,isBeat:!1,beatStrength:0,spectralCentroid:0,bands:[0,0,0,0,0,0,0,0],bandOnsets:[!1,!1,!1,!1,!1,!1,!1,!1],spectralFlatness:0,spectralRolloff:0,spectralFlux:0};let k=!1,b=new Set;e.onStateUpdate(w=>{i.updateFromComposition(w),w.sections&&i.updateSections(w.sections),w.cameraPath&&i.setCameraPath(w.cameraPath),w.layerSetup&&t.updateLayerSetup({layer0Mode:w.layerSetup.layers[0].mode,layer1Mode:w.layerSetup.layers[1].mode,layer1Opacity:w.layerSetup.layers[1].opacity,blendMode:w.layerSetup.layers[1].blendMode});try{if(s.scheduleComposition(w),b.size>0){const q=w.tracks.map(z=>z.id),O=new Set(w.tracks.filter(z=>z.muted).map(z=>z.id));s.setSoloTracks(b,q,O)}}catch(q){console.warn("[main] scheduleComposition error (will retry on play):",q)}r.updateComposition(w),a.updateComposition(w),c.updateComposition(w),d.updateTracks(w.tracks),h.setComposition(w),a.setTheme(i.getCurrentThemeId()),k||E()}),e.onAgentVisualsUpdate(w=>{r.updateVisuals(w)}),e.onThemeUpdate(w=>{i.setTheme(w),a.setTheme(w),k||E()}),e.onVisualizationModeUpdate(w=>{t.setMode(w),i.setVisualizationMode(w),N.updateMode(w),k||E()}),e.onBlueprintUpdate(w=>{i.updateEnergyCurve(w.energyCurve),w.visualNarrative.length>0}),e.onCameraPathUpdate(w=>{i.setCameraPath(w),k||E()}),e.onLayerSetupUpdate(w=>{w?t.updateLayerSetup({layer0Mode:w.layers[0].mode,layer1Mode:w.layers[1].mode,layer1Opacity:w.layers[1].opacity,blendMode:w.layers[1].blendMode}):t.updateLayerSetup(null),k||E()}),e.onTransitionTrigger((w,q)=>{i.triggerTransition(w,q),k||E()}),i.onSectionModeChange(w=>{t.setMode(w),N.updateMode(w),k||E()}),e.onPlaybackCommand(w=>{switch(w){case"play":s.play(),k=!0,F(),N.updatePlayButton(!0),h.setPlaying(!0),m==null||m.updatePlayState(!0);break;case"pause":s.pause(),k=!1,P(),N.updatePlayButton(!1),h.setPlaying(!1),m==null||m.updatePlayState(!1);break;case"stop":s.stop(),k=!1,P(),N.updatePlayButton(!1),h.setPlaying(!1),h.updateProgress(1),m==null||m.updatePlayState(!1),C(),E();break}}),s.onBeat(w=>{i.updateBeat(w),r.updateBeat(w),a.updateBeat(w)}),s.onNote(w=>{d.emitNote(w)});let x=0,T={bass:0,mid:0,rms:0,bands:[0,0,0,0,0,0,0,0]},v=.016,M=0,A=null;t.setBeforePostProcess(()=>{const w=d.drainSpawns();w.length>0&&u.spawn(w),u.simulate(v,M,T.bass,T.rms,T.mid,T.bands),u.render(t.getPostFBO(),o.width,o.height,M,[1,1,1])});function I(w,q){v=w,M+=v;const O=q?n.analyze():S;T=O,i.applyAudioAnalysis(O),r.applyAudioAnalysis(O);const z=r.tick();i.applyAgentInfluence(z);const j=i.tick(v);if(a.tick(j.colorShift),t.updateUniforms(j),t.updatePostParams(i.getPostParams()),t.render(),k){const R=s.getCurrentBeat();h.updateProgress(R),m==null||m.updatePlayhead(R)}}function E(){I(.016,!1)}function F(){if(A!==null)return;x=0;const w=q=>{if(!k){A=null,x=0;return}const O=x===0?.016:Math.min((q-x)/1e3,.1);x=q,I(O,!0),A=requestAnimationFrame(w)};A=requestAnimationFrame(w)}function P(){A!==null&&(cancelAnimationFrame(A),A=null),x=0}E(),h.onSeek(w=>{s.seekToBeat(w),i.updateBeat(w),r.updateBeat(w),a.updateBeat(w),m==null||m.updatePlayhead(w),k||E()});const V=document.getElementById("controls"),N=nf(V,{onPlayPause(){k?(s.pause(),k=!1,P(),h.setPlaying(!1)):(s.play(),k=!0,F(),h.setPlaying(!0)),m==null||m.updatePlayState(k)},onStop(){s.stop(),k=!1,P(),h.setPlaying(!1),h.updateProgress(1),m==null||m.updatePlayState(!1),C(),E()},onCycleMode(){const w=t.getMode(),q=Gn.indexOf(w),O=Gn[(q+1)%Gn.length];t.setMode(O),i.setVisualizationMode(O),k||E()},getCurrentMode(){return t.getMode()},isPlaying(){return k},onSave(w){e.send({type:"save_composition",name:w})},onLoad(w){e.send({type:"load_composition",name:w})},onDelete(w){e.send({type:"delete_composition",name:w})},onListCompositions(){e.send({type:"list_compositions"})},onEditorOpen(){p.navigate("editor")}});e.onCompositionList(w=>N.updateCompositionList(w)),e.onConnectionChange(w=>{N.setConnected(w)}),c.onMuteChange((w,q)=>{e.send({type:"mute_track",trackId:w,muted:q})}),c.onVolumeChange((w,q)=>{e.send({type:"set_track_volume",trackId:w,volume:q})})}Df();
