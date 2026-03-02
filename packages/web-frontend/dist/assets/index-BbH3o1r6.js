var Hr=Object.defineProperty;var Yr=(o,t,e)=>t in o?Hr(o,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):o[t]=e;var y=(o,t,e)=>Yr(o,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const i of s)if(i.type==="childList")for(const r of i.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function e(s){const i={};return s.integrity&&(i.integrity=s.integrity),s.referrerPolicy&&(i.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?i.credentials="include":s.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function n(s){if(s.ep)return;s.ep=!0;const i=e(s);fetch(s.href,i)}})();var vn=`attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`,Qr=`precision highp float;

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
}`,Zr=`precision highp float;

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
}`,Kr=`precision highp float;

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
}`,Jr=`precision highp float;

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
}`,sa=`precision highp float;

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
}`,ia=`precision mediump float;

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
}`,oa=`precision mediump float;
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
}`,ra=`precision highp float;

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
}`;const aa=[[.035,.045,.16],[.08,.2,.6],[.35,.15,.55],[.85,.7,.22],[1,1,1],[.035,.045,.16]];class ca{constructor(t){y(this,"gl");y(this,"canvas");y(this,"programs",new Map);y(this,"activeMode","julia");y(this,"animationId",null);y(this,"params",{center:[0,0],zoom:.35,maxIterations:200,colorShift:0,colorCycles:1.5,juliaC:[-.4,.6],time:0,palette:aa.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});y(this,"rdFBOs",[]);y(this,"rdTextures",[]);y(this,"rdPingPong",0);y(this,"rdSimProgram",null);y(this,"rdInitialized",!1);y(this,"postFBO",null);y(this,"postTexture",null);y(this,"postProgram",null);y(this,"postInitialized",!1);y(this,"bloomFBOs",[]);y(this,"bloomTextures",[]);y(this,"bloomProgram",null);y(this,"bloomInitialized",!1);y(this,"feedbackFBO",null);y(this,"feedbackTexture",null);y(this,"feedbackInitialized",!1);y(this,"layerFBOs",[]);y(this,"layerTextures",[]);y(this,"compositeProgram",null);y(this,"layerInitialized",!1);y(this,"vertexBuffer",null);y(this,"beforePostProcessCb",null);y(this,"resizeListener",()=>this.resize());this.canvas=t;const e=t.getContext("webgl");if(!e)throw new Error("WebGL not supported");this.gl=e,this.setupGeometry(),this.resize(),window.addEventListener("resize",this.resizeListener)}getFragmentSource(t){switch(t){case"mandelbrot":return Qr;case"julia":return Zr;case"domain-warp":return Kr;case"voronoi":return Jr;case"flow-field":return ta;case"kaleidoscope":return ea;case"reaction-diffusion":return na}}getProgram(t){const e=this.programs.get(t);if(e)return e;const n=this.getFragmentSource(t),s=this.createProgram(vn,n);return this.programs.set(t,s),s}createShader(t,e){const n=this.gl,s=n.createShader(t);if(n.shaderSource(s,e),n.compileShader(s),!n.getShaderParameter(s,n.COMPILE_STATUS)){const i=n.getShaderInfoLog(s);throw n.deleteShader(s),new Error(`Shader compile error: ${i}`)}return s}createProgram(t,e){const n=this.gl,s=this.createShader(n.VERTEX_SHADER,t),i=this.createShader(n.FRAGMENT_SHADER,e),r=n.createProgram();if(n.attachShader(r,s),n.attachShader(r,i),n.linkProgram(r),n.deleteShader(s),n.deleteShader(i),!n.getProgramParameter(r,n.LINK_STATUS)){const l=n.getProgramInfoLog(r);throw n.deleteProgram(r),new Error(`Program link error: ${l}`)}const a={},c=["u_resolution","u_center","u_zoom","u_maxIterations","u_colorShift","u_colorCycles","u_time","u_juliaC","u_palette[0]","u_palette[1]","u_palette[2]","u_palette[3]","u_palette[4]","u_palette[5]","u_interiorColor","u_glowColor","u_audioBass","u_audioEnergy","u_state"];for(const l of c)a[l]=n.getUniformLocation(r,l);return{program:r,uniforms:a}}setupGeometry(){const t=this.gl,e=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,e),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW),this.vertexBuffer=e}resize(){const t=Math.min(window.devicePixelRatio||1,1.5),e=this.canvas.clientWidth*t,n=this.canvas.clientHeight*t;e===0||n===0||(this.canvas.width=e,this.canvas.height=n,this.gl.viewport(0,0,e,n),this.rdInitialized&&(this.cleanupReactionDiffusion(),this.initReactionDiffusion()),this.postInitialized&&(this.cleanupPostProcessing(),this.initPostProcessing()),this.bloomInitialized&&(this.cleanupBloom(),this.initBloom()),this.feedbackInitialized&&(this.cleanupFeedback(),this.initFeedback()),this.layerInitialized&&(this.cleanupLayerCompositing(),this.initLayerCompositing()))}updateUniforms(t){Object.assign(this.params,t)}setMode(t){this.activeMode!==t&&(this.activeMode==="reaction-diffusion"&&t!=="reaction-diffusion"&&this.cleanupReactionDiffusion(),this.activeMode=t)}getMode(){return this.activeMode}getGL(){return this.gl}getPostFBO(){return this.postFBO}setBeforePostProcess(t){this.beforePostProcessCb=t}initReactionDiffusion(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let s=0;s<2;s++){const i=t.createTexture();t.bindTexture(t.TEXTURE_2D,i),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);const r=new Uint8Array(e*n*4);for(let c=0;c<e*n;c++)r[c*4+0]=255,r[c*4+1]=0,r[c*4+2]=0,r[c*4+3]=255;t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,r);const a=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,a),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,i,0),this.rdTextures.push(i),this.rdFBOs.push(a)}this.rdSimProgram=this.createProgram(vn,sa),t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.rdPingPong=0,this.rdInitialized=!0}cleanupReactionDiffusion(){const t=this.gl;for(const e of this.rdFBOs)t.deleteFramebuffer(e);for(const e of this.rdTextures)t.deleteTexture(e);this.rdFBOs=[],this.rdTextures=[],this.rdSimProgram=null,this.rdPingPong=0,this.rdInitialized=!1}initPostProcessing(){const t=this.gl,e=this.canvas.width,n=this.canvas.height,s=t.createTexture();t.bindTexture(t.TEXTURE_2D,s),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,null);const i=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,i),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,s,0),this.postTexture=s,this.postFBO=i;const r=this.createShader(t.VERTEX_SHADER,vn),a=this.createShader(t.FRAGMENT_SHADER,ia),c=t.createProgram();if(t.attachShader(c,r),t.attachShader(c,a),t.linkProgram(c),t.deleteShader(r),t.deleteShader(a),!t.getProgramParameter(c,t.LINK_STATUS)){const u=t.getProgramInfoLog(c);throw t.deleteProgram(c),new Error(`Post-process program link error: ${u}`)}const l={},h=["u_scene","u_bloom","u_feedback","u_resolution","u_time","u_bloomIntensity","u_vignetteStrength","u_chromaticAmount","u_audioBass","u_audioEnergy","u_trailAmount","u_anamorphicStreak","u_flashColor","u_flashIntensity","u_rippleCenter","u_rippleAmount"];for(const u of h)l[u]=t.getUniformLocation(c,u);this.postProgram={program:c,uniforms:l},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.postInitialized=!0}cleanupPostProcessing(){const t=this.gl;this.postFBO&&(t.deleteFramebuffer(this.postFBO),this.postFBO=null),this.postTexture&&(t.deleteTexture(this.postTexture),this.postTexture=null),this.postProgram=null,this.postInitialized=!1}renderPostProcess(){var s,i,r,a,c;const t=this.gl;if(!this.postProgram||!this.postTexture)return;this.renderBloom(),this.feedbackInitialized||this.initFeedback(),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.useProgram(this.postProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.postProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.postTexture),t.activeTexture(t.TEXTURE1),this.bloomTextures.length>1?t.bindTexture(t.TEXTURE_2D,this.bloomTextures[1]):t.bindTexture(t.TEXTURE_2D,this.postTexture),t.activeTexture(t.TEXTURE2),this.feedbackTexture?t.bindTexture(t.TEXTURE_2D,this.feedbackTexture):t.bindTexture(t.TEXTURE_2D,this.postTexture);const n=this.postProgram.uniforms;t.uniform1i(n.u_scene,0),t.uniform1i(n.u_bloom,1),t.uniform1i(n.u_feedback,2),t.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),t.uniform1f(n.u_time,this.params.time),t.uniform1f(n.u_bloomIntensity,this.params.bloomIntensity??.15),t.uniform1f(n.u_vignetteStrength,this.params.vignetteStrength??.5),t.uniform1f(n.u_chromaticAmount,this.params.chromaticAmount??0),t.uniform1f(n.u_audioBass,this.params.audioBass??0),t.uniform1f(n.u_audioEnergy,this.params.audioEnergy??0),t.uniform1f(n.u_trailAmount,this.params.trailAmount??0),t.uniform1f(n.u_anamorphicStreak,this.params.anamorphicStreak??0),t.uniform3f(n.u_flashColor,((s=this.params.flashColor)==null?void 0:s[0])??1,((i=this.params.flashColor)==null?void 0:i[1])??1,((r=this.params.flashColor)==null?void 0:r[2])??1),t.uniform1f(n.u_flashIntensity,this.params.flashIntensity??0),t.uniform2f(n.u_rippleCenter,((a=this.params.rippleCenter)==null?void 0:a[0])??.5,((c=this.params.rippleCenter)==null?void 0:c[1])??.5),t.uniform1f(n.u_rippleAmount,this.params.rippleAmount??0),t.drawArrays(t.TRIANGLES,0,6),t.activeTexture(t.TEXTURE0),this.copyToFeedback()}updatePostParams(t){t.bloomIntensity!==void 0&&(this.params.bloomIntensity=t.bloomIntensity),t.vignetteStrength!==void 0&&(this.params.vignetteStrength=t.vignetteStrength),t.chromaticAmount!==void 0&&(this.params.chromaticAmount=t.chromaticAmount),t.trailAmount!==void 0&&(this.params.trailAmount=t.trailAmount),t.anamorphicStreak!==void 0&&(this.params.anamorphicStreak=t.anamorphicStreak),t.flashColor!==void 0&&(this.params.flashColor=t.flashColor),t.flashIntensity!==void 0&&(this.params.flashIntensity=t.flashIntensity),t.rippleCenter!==void 0&&(this.params.rippleCenter=t.rippleCenter),t.rippleAmount!==void 0&&(this.params.rippleAmount=t.rippleAmount)}initBloom(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let c=0;c<4;c++){const l=Math.pow(2,c+1),h=Math.max(1,Math.floor(e/l)),u=Math.max(1,Math.floor(n/l)),d=t.createTexture();t.bindTexture(t.TEXTURE_2D,d),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,h,u,0,t.RGBA,t.UNSIGNED_BYTE,null);const p=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,p),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,d,0),this.bloomTextures.push(d),this.bloomFBOs.push(p)}const s=this.createShader(t.VERTEX_SHADER,vn),i=this.createShader(t.FRAGMENT_SHADER,oa),r=t.createProgram();if(t.attachShader(r,s),t.attachShader(r,i),t.linkProgram(r),t.deleteShader(s),t.deleteShader(i),!t.getProgramParameter(r,t.LINK_STATUS)){const c=t.getProgramInfoLog(r);throw t.deleteProgram(r),new Error(`Bloom blur program link error: ${c}`)}const a={};for(const c of["u_texture","u_texelSize","u_offset"])a[c]=t.getUniformLocation(r,c);this.bloomProgram={program:r,uniforms:a},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.bloomInitialized=!0}cleanupBloom(){const t=this.gl;for(const e of this.bloomFBOs)t.deleteFramebuffer(e);for(const e of this.bloomTextures)t.deleteTexture(e);this.bloomFBOs=[],this.bloomTextures=[],this.bloomProgram&&(t.deleteProgram(this.bloomProgram.program),this.bloomProgram=null),this.bloomInitialized=!1}renderBloom(){const t=this.gl;if(!this.postTexture||(this.bloomInitialized||this.initBloom(),!this.bloomProgram||this.bloomFBOs.length<4))return;t.useProgram(this.bloomProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.bloomProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0);const n=this.bloomProgram.uniforms;t.uniform1i(n.u_texture,0);const s=this.canvas.width,i=this.canvas.height,r=[.5,1.5,2.5,3.5];let a=this.postTexture;for(let c=0;c<4;c++){const l=Math.pow(2,c+1),h=Math.max(1,Math.floor(s/l)),u=Math.max(1,Math.floor(i/l));t.bindFramebuffer(t.FRAMEBUFFER,this.bloomFBOs[c]),t.viewport(0,0,h,u),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,a),t.uniform2f(n.u_texelSize,1/h,1/u),t.uniform1f(n.u_offset,r[c]),t.drawArrays(t.TRIANGLES,0,6),a=this.bloomTextures[c]}t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0)}initFeedback(){const t=this.gl,e=this.canvas.width,n=this.canvas.height,s=t.createTexture();t.bindTexture(t.TEXTURE_2D,s),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);const i=new Uint8Array(e*n*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,i);const r=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,r),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,s,0),this.feedbackTexture=s,this.feedbackFBO=r,t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.feedbackInitialized=!0}cleanupFeedback(){const t=this.gl;this.feedbackFBO&&(t.deleteFramebuffer(this.feedbackFBO),this.feedbackFBO=null),this.feedbackTexture&&(t.deleteTexture(this.feedbackTexture),this.feedbackTexture=null),this.feedbackInitialized=!1}copyToFeedback(){const t=this.gl;if(!this.feedbackFBO||!this.feedbackTexture||!this.postTexture||!this.bloomProgram)return;t.useProgram(this.bloomProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.bloomProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.bindFramebuffer(t.FRAMEBUFFER,this.feedbackFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.postTexture);const n=this.bloomProgram.uniforms;t.uniform1i(n.u_texture,0),t.uniform2f(n.u_texelSize,1/this.canvas.width,1/this.canvas.height),t.uniform1f(n.u_offset,0),t.drawArrays(t.TRIANGLES,0,6),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0)}updateLayerSetup(t){if(!t){this.params.layerSetup=void 0,this.layerInitialized&&this.cleanupLayerCompositing();return}const e={additive:0,multiply:1,screen:2,overlay:3,"soft-light":4};this.params.layerSetup={layer0Mode:t.layer0Mode,layer1Mode:t.layer1Mode,layer1Opacity:t.layer1Opacity,blendMode:e[t.blendMode]??0}}initLayerCompositing(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let l=0;l<2;l++){const h=t.createTexture();t.bindTexture(t.TEXTURE_2D,h),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,null);const u=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,u),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,h,0),this.layerTextures.push(h),this.layerFBOs.push(u)}const s=this.createShader(t.VERTEX_SHADER,vn),i=this.createShader(t.FRAGMENT_SHADER,ra),r=t.createProgram();if(t.attachShader(r,s),t.attachShader(r,i),t.linkProgram(r),t.deleteShader(s),t.deleteShader(i),!t.getProgramParameter(r,t.LINK_STATUS)){const l=t.getProgramInfoLog(r);throw t.deleteProgram(r),new Error(`Composite program link error: ${l}`)}const a={},c=["u_layer0","u_layer1","u_resolution","u_opacity1","u_blendMode"];for(const l of c)a[l]=t.getUniformLocation(r,l);this.compositeProgram={program:r,uniforms:a},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.layerInitialized=!0}cleanupLayerCompositing(){const t=this.gl;for(const e of this.layerFBOs)t.deleteFramebuffer(e);for(const e of this.layerTextures)t.deleteTexture(e);this.layerFBOs=[],this.layerTextures=[],this.compositeProgram&&(t.deleteProgram(this.compositeProgram.program),this.compositeProgram=null),this.layerInitialized=!1}renderModeToFBO(t,e){const n=this.gl;if(n.bindFramebuffer(n.FRAMEBUFFER,e),n.viewport(0,0,this.canvas.width,this.canvas.height),t==="reaction-diffusion")this.renderReactionDiffusionToFBO(e);else{const s=this.getProgram(t);n.useProgram(s.program),n.bindBuffer(n.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(s);const i=s.uniforms.u_state;i&&n.uniform1i(i,0),n.drawArrays(n.TRIANGLES,0,6)}}renderReactionDiffusionToFBO(t){const e=this.gl;this.rdInitialized||this.initReactionDiffusion();const n=this.rdSimProgram;e.useProgram(n.program),e.bindBuffer(e.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(n);for(let r=0;r<4;r++){const a=this.rdPingPong,c=1-this.rdPingPong;e.bindFramebuffer(e.FRAMEBUFFER,this.rdFBOs[c]),e.viewport(0,0,this.canvas.width,this.canvas.height),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.rdTextures[a]);const l=n.uniforms.u_state;l&&e.uniform1i(l,0),e.drawArrays(e.TRIANGLES,0,6),this.rdPingPong=c}e.bindFramebuffer(e.FRAMEBUFFER,t),e.viewport(0,0,this.canvas.width,this.canvas.height);const s=this.getProgram("reaction-diffusion");e.useProgram(s.program),e.bindBuffer(e.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(s),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.rdTextures[this.rdPingPong]);const i=s.uniforms.u_state;i&&e.uniform1i(i,0),e.drawArrays(e.TRIANGLES,0,6)}renderComposite(){var s,i;const t=this.gl;if(!this.compositeProgram||this.layerTextures.length<2)return;t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),t.useProgram(this.compositeProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.compositeProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.layerTextures[0]),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.layerTextures[1]);const n=this.compositeProgram.uniforms;t.uniform1i(n.u_layer0,0),t.uniform1i(n.u_layer1,1),t.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),t.uniform1f(n.u_opacity1,((s=this.params.layerSetup)==null?void 0:s.layer1Opacity)??.5),t.uniform1i(n.u_blendMode,((i=this.params.layerSetup)==null?void 0:i.blendMode)??0),t.drawArrays(t.TRIANGLES,0,6),t.activeTexture(t.TEXTURE0)}setCommonUniforms(t){const e=this.gl,n=t.uniforms,s=e.getAttribLocation(t.program,"a_position");e.enableVertexAttribArray(s),e.vertexAttribPointer(s,2,e.FLOAT,!1,0,0),e.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),e.uniform2f(n.u_center,this.params.center[0],this.params.center[1]),e.uniform1f(n.u_zoom,this.params.zoom),e.uniform1i(n.u_maxIterations,this.params.maxIterations),e.uniform1f(n.u_colorShift,this.params.colorShift),e.uniform1f(n.u_colorCycles,this.params.colorCycles),e.uniform1f(n.u_time,this.params.time),n.u_juliaC!==null&&e.uniform2f(n.u_juliaC,this.params.juliaC[0],this.params.juliaC[1]);const i=this.params.palette;if(i)for(let c=0;c<6;c++){const l=n[`u_palette[${c}]`];l&&e.uniform3f(l,i[c][0],i[c][1],i[c][2])}if(this.params.interiorColor){const c=n.u_interiorColor;c&&e.uniform3f(c,this.params.interiorColor[0],this.params.interiorColor[1],this.params.interiorColor[2])}if(this.params.glowColor){const c=n.u_glowColor;c&&e.uniform3f(c,this.params.glowColor[0],this.params.glowColor[1],this.params.glowColor[2])}const r=n.u_audioBass;r&&e.uniform1f(r,this.params.audioBass??0);const a=n.u_audioEnergy;a&&e.uniform1f(a,this.params.audioEnergy??0)}render(){const t=this.gl;if(!(this.canvas.width===0||this.canvas.height===0)){if(this.postInitialized||this.initPostProcessing(),this.params.layerSetup){this.layerInitialized||this.initLayerCompositing();const{layer0Mode:e,layer1Mode:n}=this.params.layerSetup;this.renderModeToFBO(e,this.layerFBOs[0]),this.renderModeToFBO(n,this.layerFBOs[1]),this.renderComposite()}else if(t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),this.activeMode==="reaction-diffusion")this.renderReactionDiffusion();else{const e=this.getProgram(this.activeMode);t.useProgram(e.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(e);const n=e.uniforms.u_state;n&&t.uniform1i(n,0),t.drawArrays(t.TRIANGLES,0,6)}this.beforePostProcessCb&&this.beforePostProcessCb(),this.renderPostProcess()}}renderReactionDiffusion(){const t=this.gl;this.rdInitialized||this.initReactionDiffusion();const e=this.rdSimProgram;t.useProgram(e.program),this.setCommonUniforms(e);for(let i=0;i<4;i++){const r=this.rdPingPong,a=1-this.rdPingPong;t.bindFramebuffer(t.FRAMEBUFFER,this.rdFBOs[a]),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.rdTextures[r]);const c=e.uniforms.u_state;c&&t.uniform1i(c,0),t.drawArrays(t.TRIANGLES,0,6),this.rdPingPong=a}t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height);const n=this.getProgram("reaction-diffusion");t.useProgram(n.program),this.setCommonUniforms(n),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.rdTextures[this.rdPingPong]);const s=n.uniforms.u_state;s&&t.uniform1i(s,0),t.drawArrays(t.TRIANGLES,0,6)}startLoop(){const t=()=>{this.render(),this.animationId=requestAnimationFrame(t)};t()}stopLoop(){this.animationId!==null&&(cancelAnimationFrame(this.animationId),this.animationId=null)}destroy(){this.stopLoop(),this.cleanupReactionDiffusion(),this.cleanupBloom(),this.cleanupFeedback(),this.cleanupLayerCompositing(),this.cleanupPostProcessing(),window.removeEventListener("resize",this.resizeListener)}}const la={id:"yantra",name:"Yantra",category:"sacred-geometry",description:"Nested squares rotated 45 degrees inside concentric circles — a classical Hindu meditation diagram.",suggestedAnimation:"breathe",suggestedInstruments:["piano"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <circle cx="100" cy="100" r="90"/>
  <circle cx="100" cy="100" r="70"/>
  <circle cx="100" cy="100" r="50"/>
  <rect x="35" y="35" width="130" height="130" stroke="currentColor"/>
  <rect x="100" y="8.58" width="129.3" height="129.3" transform="rotate(45 100 100)" stroke="currentColor"/>
  <rect x="55" y="55" width="90" height="90" stroke="currentColor"/>
  <rect x="100" y="36.18" width="90.3" height="90.3" transform="rotate(45 100 100)" stroke="currentColor"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},ha={id:"lotus-mandala",name:"Lotus Mandala",category:"sacred-geometry",description:"Concentric rings of lotus petals — 8 outer and 8 inner petals radiating from center.",suggestedAnimation:"breathe",suggestedInstruments:["strings"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90"/>
  <circle cx="100" cy="100" r="55"/>
  <circle cx="100" cy="100" r="20"/>
  ${(()=>{const o=[],t=[];for(let e=0;e<8;e++){const n=e*45*Math.PI/180,s=(e*45-20)*Math.PI/180,i=(e*45+20)*Math.PI/180,r=100+88*Math.cos(n),a=100+88*Math.sin(n),c=100+55*Math.cos(s),l=100+55*Math.sin(s),h=100+55*Math.cos(i),u=100+55*Math.sin(i);o.push(`<path d="M${c.toFixed(1)},${l.toFixed(1)} Q${r.toFixed(1)},${a.toFixed(1)} ${h.toFixed(1)},${u.toFixed(1)}"/>`)}for(let e=0;e<8;e++){const n=(e*45+22.5)*Math.PI/180,s=(e*45+22.5-15)*Math.PI/180,i=(e*45+22.5+15)*Math.PI/180,r=100+53*Math.cos(n),a=100+53*Math.sin(n),c=100+20*Math.cos(s),l=100+20*Math.sin(s),h=100+20*Math.cos(i),u=100+20*Math.sin(i);t.push(`<path d="M${c.toFixed(1)},${l.toFixed(1)} Q${r.toFixed(1)},${a.toFixed(1)} ${h.toFixed(1)},${u.toFixed(1)}"/>`)}return[...o,...t].join(`
  `)})()}
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},ua={id:"sri-yantra",name:"Sri Yantra",category:"sacred-geometry",description:"Nine interlocking triangles — 5 pointing down, 4 pointing up — within concentric circles.",suggestedAnimation:"breathe",suggestedInstruments:["synth"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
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
</svg>`},da={id:"metatrons-cube",name:"Metatron's Cube",category:"sacred-geometry",description:"13 circles with interconnecting lines forming the sacred geometry of Metatron's Cube.",suggestedAnimation:"spin",suggestedInstruments:["synth","organ"],svgContent:(()=>{const i=[[100,100]];for(let c=0;c<6;c++){const l=(c*60-90)*Math.PI/180;i.push([100+35*Math.cos(l),100+35*Math.sin(l)])}for(let c=0;c<6;c++){const l=(c*60-90)*Math.PI/180;i.push([100+70*Math.cos(l),100+70*Math.sin(l)])}const r=i.map(([c,l])=>`<circle cx="${c.toFixed(1)}" cy="${l.toFixed(1)}" r="12"/>`).join(`
  `),a=[];for(let c=0;c<i.length;c++)for(let l=c+1;l<i.length;l++)a.push(`<line x1="${i[c][0].toFixed(1)}" y1="${i[c][1].toFixed(1)}" x2="${i[l][0].toFixed(1)}" y2="${i[l][1].toFixed(1)}" opacity="0.3"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  ${a.join(`
  `)}
  ${r}
</svg>`})()},pa={id:"flower-of-life",name:"Flower of Life",category:"sacred-geometry",description:"Seven overlapping circles in hexagonal arrangement forming the Flower of Life pattern.",suggestedAnimation:"breathe",suggestedInstruments:["piano","bells"],svgContent:(()=>{const n=['<circle cx="100" cy="100" r="30"/>'];for(let s=0;s<6;s++){const i=s*60*Math.PI/180;n.push(`<circle cx="${(100+30*Math.cos(i)).toFixed(1)}" cy="${(100+30*Math.sin(i)).toFixed(1)}" r="30"/>`)}for(let s=0;s<6;s++){const i=s*60*Math.PI/180;n.push(`<circle cx="${(100+60*Math.cos(i)).toFixed(1)}" cy="${(100+60*Math.sin(i)).toFixed(1)}" r="30"/>`);const r=(s*60+30)*Math.PI/180,a=30*Math.sqrt(3);n.push(`<circle cx="${(100+a*Math.cos(r)).toFixed(1)}" cy="${(100+a*Math.sin(r)).toFixed(1)}" r="30"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  ${n.join(`
  `)}
</svg>`})()},fa={id:"seed-of-life",name:"Seed of Life",category:"sacred-geometry",description:"Seven circles: one center and six surrounding — the genesis pattern of sacred geometry.",suggestedAnimation:"breathe",suggestedInstruments:["organ"],svgContent:(()=>{const n=['<circle cx="100" cy="100" r="35"/>'];for(let s=0;s<6;s++){const i=s*60*Math.PI/180;n.push(`<circle cx="${(100+35*Math.cos(i)).toFixed(1)}" cy="${(100+35*Math.sin(i)).toFixed(1)}" r="35"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90"/>
  ${n.join(`
  `)}
</svg>`})()},ma={id:"vesica-piscis",name:"Vesica Piscis",category:"sacred-geometry",description:"Two overlapping circles creating the almond-shaped vesica piscis — symbol of duality and creation.",suggestedAnimation:"breathe",suggestedInstruments:["strings","pad"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <circle cx="75" cy="100" r="60"/>
  <circle cx="125" cy="100" r="60"/>
  <line x1="100" y1="48" x2="100" y2="152" stroke-width="0.5" stroke-dasharray="3,3"/>
  <line x1="15" y1="100" x2="185" y2="100" stroke-width="0.5" stroke-dasharray="3,3"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},ga={id:"torus-knot",name:"Torus Knot",category:"sacred-geometry",description:"A toroidal knot wireframe — a continuous curve looping through a torus shape.",suggestedAnimation:"spin",suggestedInstruments:["synth","lead"],svgContent:(()=>{const o=[];for(let c=0;c<=200;c++){const l=c/200*2*Math.PI,h=60+25*Math.cos(3*l),u=100+h*Math.cos(2*l),d=100+h*Math.sin(2*l);o.push(`${u.toFixed(1)},${d.toFixed(1)}`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <polyline points="${o.join(" ")}" stroke-linejoin="round"/>
</svg>`})()},ya={id:"tree-of-life",name:"Tree of Life",category:"nature",description:"A branching tree with roots mirrored below — symbolizing growth above and below.",suggestedAnimation:"float",suggestedInstruments:["woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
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
</svg>`},_a={id:"nautilus-spiral",name:"Nautilus Spiral",category:"nature",description:"A golden ratio spiral — the mathematical beauty found in nautilus shells.",suggestedAnimation:"spin",suggestedInstruments:["harp"],svgContent:(()=>{const e=[],n=(1+Math.sqrt(5))/2,s=300;for(let i=0;i<=s;i++){const r=i/s*4*Math.PI,a=3*Math.pow(n,r/(2*Math.PI));if(a>90)break;const c=105+a*Math.cos(r),l=105+a*Math.sin(r);e.push(`${c.toFixed(1)},${l.toFixed(1)}`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <polyline points="${e.join(" ")}" stroke-linejoin="round"/>
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
</svg>`})()},va={id:"snowflake",name:"Snowflake",category:"nature",description:"A six-fold symmetry crystal pattern — the fractal beauty of ice.",suggestedAnimation:"float",suggestedInstruments:["bells"],svgContent:(()=>{const e=[];for(let n=0;n<6;n++){const s=(n*60-90)*Math.PI/180,i=100+80*Math.cos(s),r=100+80*Math.sin(s);e.push(`<line x1="100" y1="100" x2="${i.toFixed(1)}" y2="${r.toFixed(1)}"/>`);for(const a of[.35,.6,.8]){const c=100+80*a*Math.cos(s),l=100+80*a*Math.sin(s),h=22*(1-a+.2);for(const u of[-1,1]){const d=s+u*(Math.PI/3),p=c+h*Math.cos(d),f=l+h*Math.sin(d);e.push(`<line x1="${c.toFixed(1)}" y1="${l.toFixed(1)}" x2="${p.toFixed(1)}" y2="${f.toFixed(1)}"/>`)}}}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${e.join(`
  `)}
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`})()},ba={id:"wave-form",name:"Wave Form",category:"nature",description:"Undulating wave pattern enclosed within a circle — the rhythm of water and sound.",suggestedAnimation:"float",suggestedInstruments:["pad","strings"],svgContent:(()=>{const o=[];for(let t=-3;t<=3;t++){const e=[],n=100+t*18;for(let s=10;s<=190;s+=2){const i=n+8*Math.sin((s-10)*Math.PI/30);e.push(`${s},${i.toFixed(1)}`)}o.push(`<polyline points="${e.join(" ")}" opacity="${1-Math.abs(t)*.15}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <clipPath id="wc"><circle cx="100" cy="100" r="88"/></clipPath>
  <g clip-path="url(#wc)">
    ${o.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="88" stroke-width="1.5"/>
</svg>`})()},xa={id:"mountain-echo",name:"Mountain Echo",category:"nature",description:"Layered mountain ridges — receding peaks creating depth and perspective.",suggestedAnimation:"float",suggestedInstruments:["pad","woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
  <polyline points="15,160 50,90 75,120 100,60 125,110 155,75 185,160" opacity="1"/>
  <polyline points="15,165 45,110 70,135 100,85 130,125 160,100 185,165" opacity="0.7"/>
  <polyline points="15,170 55,125 80,145 100,110 125,140 150,120 185,170" opacity="0.5"/>
  <polyline points="15,175 60,140 85,155 100,135 120,150 145,140 185,175" opacity="0.35"/>
  <polyline points="15,180 65,155 90,165 100,155 115,162 140,155 185,180" opacity="0.2"/>
</svg>`},wa={id:"concentric-rings",name:"Concentric Rings",category:"abstract",description:"Evenly spaced ripple rings emanating from center — pure vibration.",suggestedAnimation:"breathe",suggestedInstruments:["bass"],svgContent:(()=>{const o=[];for(let t=1;t<=10;t++){const e=t*9;o.push(`<circle cx="100" cy="100" r="${e}" opacity="${1-(t-1)*.08}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${o.join(`
  `)}
</svg>`})()},Ta={id:"spiral-galaxy",name:"Spiral Galaxy",category:"abstract",description:"Logarithmic spiral arms — the mathematical curves found in galaxies.",suggestedAnimation:"spin",suggestedInstruments:["synth","pad"],svgContent:(()=>{const o=[];for(let t=0;t<4;t++){const e=[],n=t*Math.PI/2;for(let s=0;s<=100;s++){const i=s/100*3*Math.PI,r=5+25*(i/Math.PI);if(r>88)break;const a=100+r*Math.cos(i+n),c=100+r*Math.sin(i+n);e.push(`${a.toFixed(1)},${c.toFixed(1)}`)}o.push(`<polyline points="${e.join(" ")}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},Ca={id:"tessellation",name:"Tessellation",category:"abstract",description:"Interlocking hexagonal shapes — the perfect tiling of a plane.",suggestedAnimation:"none",suggestedInstruments:["pluck","marimba"],svgContent:(()=>{const o=[],n=20*Math.sqrt(3);for(let s=-3;s<=3;s++)for(let i=-3;i<=3;i++){const r=100+i*30,a=100+s*n+(i%2!==0?n/2:0);if(Math.hypot(r-100,a-100)>95)continue;const c=[];for(let l=0;l<6;l++){const h=(l*60+30)*Math.PI/180;c.push(`${(r+20*Math.cos(h)).toFixed(1)},${(a+20*Math.sin(h)).toFixed(1)}`)}o.push(`<polygon points="${c.join(" ")}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <clipPath id="tc"><circle cx="100" cy="100" r="90"/></clipPath>
  <g clip-path="url(#tc)">
    ${o.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="90" stroke-width="1.2"/>
</svg>`})()},ka={id:"moire-pattern",name:"Moire Pattern",category:"abstract",description:"Overlapping rotated line grids creating an optical interference pattern.",suggestedAnimation:"spin",suggestedInstruments:["synth","lead"],svgContent:(()=>{const o=[];for(let n=10;n<=190;n+=8)o.push(`<line x1="${n}" y1="10" x2="${n}" y2="190" opacity="0.5"/>`);const t=Math.cos(30*Math.PI/180),e=Math.sin(30*Math.PI/180);for(let n=-15;n<=15;n++){const s=n*8,i=100+s*t- -90*e,r=100+s*e+-90*t,a=100+s*t-90*e,c=100+s*e+90*t;o.push(`<line x1="${i.toFixed(1)}" y1="${r.toFixed(1)}" x2="${a.toFixed(1)}" y2="${c.toFixed(1)}" opacity="0.5"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.6">
  <clipPath id="mc"><circle cx="100" cy="100" r="88"/></clipPath>
  <g clip-path="url(#mc)">
    ${o.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="88" stroke-width="1.2"/>
</svg>`})()},Ea={id:"voronoi-cells",name:"Voronoi Cells",category:"abstract",description:"Organic cell-like boundaries — the natural partitioning pattern of space.",suggestedAnimation:"breathe",suggestedInstruments:["pad","pluck"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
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
</svg>`},Sa={id:"supernova",name:"Supernova",category:"cosmic",description:"Radiating lines with central burst — the explosive death and rebirth of a star.",suggestedAnimation:"breathe",suggestedInstruments:["lead"],svgContent:(()=>{const o=[];for(let t=0;t<24;t++){const e=t*15*Math.PI/180,n=t%3===0?85:t%3===1?65:50,s=100+n*Math.cos(e),i=100+n*Math.sin(e);o.push(`<line x1="100" y1="100" x2="${s.toFixed(1)}" y2="${i.toFixed(1)}" opacity="${t%3===0?1:.6}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="15" stroke-width="1.5"/>
  <circle cx="100" cy="100" r="8" fill="currentColor" opacity="0.7"/>
  <circle cx="100" cy="100" r="25" stroke-width="0.6" stroke-dasharray="2,3"/>
</svg>`})()},Aa={id:"nebula-cloud",name:"Nebula Cloud",category:"cosmic",description:"Wispy curved forms — the ethereal clouds of gas and dust between stars.",suggestedAnimation:"float",suggestedInstruments:["pad","strings"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <path d="M30,100 Q50,60 80,75 Q100,30 130,65 Q160,40 170,80 Q190,100 170,125 Q180,160 140,150 Q120,180 90,155 Q60,175 45,140 Q15,140 30,100 Z" stroke-width="1.2"/>
  <path d="M50,100 Q65,80 85,88 Q95,60 115,78 Q135,55 148,85 Q165,95 150,115 Q160,140 130,132 Q115,155 95,138 Q75,152 60,128 Q38,125 50,100 Z" opacity="0.6"/>
  <path d="M70,100 Q80,88 95,92 Q100,78 112,88 Q125,75 132,95 Q145,100 135,112 Q140,128 122,122 Q112,138 98,125 Q85,135 78,118 Q65,115 70,100 Z" opacity="0.35"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},Ma={id:"orbital-paths",name:"Orbital Paths",category:"cosmic",description:"Nested elliptical orbits — planetary paths dancing around a central star.",suggestedAnimation:"orbit",suggestedInstruments:["pad"],svgContent:(()=>{const o=[],t=[0,30,60,90,120,150],e=[[85,40],[72,35],[60,30],[48,24],[36,18],[24,12]];for(let n=0;n<6;n++)o.push(`<ellipse cx="100" cy="100" rx="${e[n][0]}" ry="${e[n][1]}" transform="rotate(${t[n]} 100 100)" opacity="${1-n*.1}"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},Ia={id:"constellation",name:"Constellation",category:"cosmic",description:"Dots connected by lines — stars linked into mythical patterns across the sky.",suggestedAnimation:"float",suggestedInstruments:["bells","harp"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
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
</svg>`},Ra={id:"sound-wave",name:"Sound Wave",category:"musical",description:"Audio waveform arranged in a circle — sound made visible.",suggestedAnimation:"breathe",suggestedInstruments:["synth","lead","brass"],svgContent:(()=>{const o=[];for(let e=0;e<64;e++){const n=e/64*2*Math.PI-Math.PI/2,s=12+18*Math.abs(Math.sin(e*.4))*Math.abs(Math.cos(e*.15)),i=45-s/2,r=45+s/2,a=100+i*Math.cos(n),c=100+i*Math.sin(n),l=100+r*Math.cos(n),h=100+r*Math.sin(n);o.push(`<line x1="${a.toFixed(1)}" y1="${c.toFixed(1)}" x2="${l.toFixed(1)}" y2="${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
</svg>`})()},Na={id:"vinyl-grooves",name:"Vinyl Grooves",category:"musical",description:"Concentric record grooves with a tonearm line — music etched in vinyl.",suggestedAnimation:"spin",suggestedInstruments:["bass","pluck"],svgContent:(()=>{const o=[];for(let t=1;t<=12;t++){const e=15+t*6;o.push(`<circle cx="100" cy="100" r="${e}" opacity="${.3+t/12*.5}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="10" stroke-width="1.2"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
  <line x1="100" y1="100" x2="170" y2="30" stroke-width="1.5" opacity="0.7"/>
  <circle cx="170" cy="30" r="4" fill="currentColor" opacity="0.7"/>
</svg>`})()},Pa={id:"geometric-flames",name:"Geometric Flames",category:"musical",description:"A ring of stylized flame shapes — rhythm and fire intertwined.",suggestedAnimation:"breathe",suggestedInstruments:["drums"],svgContent:(()=>{const o=[];for(let e=0;e<12;e++){const n=e/12*2*Math.PI-Math.PI/2,s=1/12*Math.PI*.6,i=40,r=82,a=100+i*Math.cos(n-s),c=100+i*Math.sin(n-s),l=100+i*Math.cos(n+s),h=100+i*Math.sin(n+s),u=100+r*Math.cos(n),d=100+r*Math.sin(n),p=(i+r)/2,f=100+p*Math.cos(n-s*.5),g=100+p*Math.sin(n-s*.5),m=100+p*Math.cos(n+s*.5),_=100+p*Math.sin(n+s*.5);o.push(`<path d="M${a.toFixed(1)},${c.toFixed(1)} Q${f.toFixed(1)},${g.toFixed(1)} ${u.toFixed(1)},${d.toFixed(1)} Q${m.toFixed(1)},${_.toFixed(1)} ${l.toFixed(1)},${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="40" stroke-width="0.8"/>
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},Da={id:"frequency-spectrum",name:"Frequency Spectrum",category:"musical",description:"Radial frequency analysis bars — the visual fingerprint of sound.",suggestedAnimation:"breathe",suggestedInstruments:["marimba"],svgContent:(()=>{const o=[];for(let n=0;n<48;n++){const s=n/48*2*Math.PI-Math.PI/2,i=15+40*Math.abs(Math.sin(n*.7)*Math.cos(n*.3)+.3*Math.sin(n*1.5)),r=30+Math.min(i,55),a=100+30*Math.cos(s),c=100+30*Math.sin(s),l=100+r*Math.cos(s),h=100+r*Math.sin(s);o.push(`<line x1="${a.toFixed(1)}" y1="${c.toFixed(1)}" x2="${l.toFixed(1)}" y2="${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="30" stroke-width="1" fill="none"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`})()},Fa={id:"circuit-board",name:"Circuit Board",category:"electronic",description:"Grid lines with right-angle connections and junction dots — digital circuitry.",suggestedAnimation:"none",suggestedInstruments:["synth","bass"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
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
</svg>`},Ba={id:"waveform-oscilloscope",name:"Waveform Oscilloscope",category:"electronic",description:"Overlapping sine, square, and sawtooth waves in a rounded display — oscilloscope readout.",suggestedAnimation:"breathe",suggestedInstruments:["lead","synth"],svgContent:(()=>{const o=[],t=[];for(let s=20;s<=180;s+=2){const i=80+25*Math.sin((s-20)*Math.PI/40);t.push(`${s},${i.toFixed(1)}`)}o.push(`<polyline points="${t.join(" ")}" opacity="0.9"/>`);const e=[];for(let s=20;s<=180;s++){const i=(s-20)/40*Math.PI,r=100+20*(Math.sin(i)>=0?1:-1);e.push(`${s},${r}`)}o.push(`<polyline points="${e.join(" ")}" opacity="0.6"/>`);const n=[];for(let s=20;s<=180;s++){const r=120+20*(2*((s-20)%40/40)-1);n.push(`${s},${r.toFixed(1)}`)}return o.push(`<polyline points="${n.join(" ")}" opacity="0.45"/>`),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <rect x="15" y="25" width="170" height="150" rx="12" stroke-width="1.5"/>
  ${o.join(`
  `)}
</svg>`})()},Oa={id:"dj-turntable",name:"DJ Turntable",category:"electronic",description:"Concentric circles with a tonearm line — vinyl DJ platter.",suggestedAnimation:"spin",suggestedInstruments:["drums","bass"],svgContent:(()=>{const o=[];for(let t=1;t<=8;t++)o.push(`<circle cx="95" cy="100" r="${t*10}" opacity="${.2+t*.07}"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="95" cy="100" r="88" stroke-width="1.5"/>
  ${o.join(`
  `)}
  <circle cx="95" cy="100" r="8" stroke-width="1.2"/>
  <circle cx="95" cy="100" r="2.5" fill="currentColor"/>
  <line x1="95" y1="100" x2="172" y2="35" stroke-width="2"/>
  <line x1="172" y1="35" x2="180" y2="25" stroke-width="2.5"/>
  <circle cx="180" cy="25" r="4" fill="currentColor" opacity="0.7"/>
</svg>`})()},La={id:"equalizer-bars",name:"Equalizer Bars",category:"electronic",description:"Vertical bars of varying heights in an arc — graphic equalizer display.",suggestedAnimation:"breathe",suggestedInstruments:["drums","synth"],svgContent:(()=>{const o=[],e=[30,50,70,85,95,80,65,90,75,60,85,70,55,45,35,25];for(let n=0;n<16;n++){const s=25+n*10,i=e[n],r=160-i;o.push(`<rect x="${s}" y="${r}" width="6" height="${i}" rx="1" opacity="${.5+i/95*.5}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="currentColor" stroke="none">
  <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" stroke-width="0.6" opacity="0.3"/>
  ${o.join(`
  `)}
</svg>`})()},Va={id:"celtic-knot",name:"Celtic Knot",category:"world",description:"Interlocking braided loop with no beginning or end — eternal Celtic knotwork.",suggestedAnimation:"breathe",suggestedInstruments:["harp","woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2.5">
  <path d="M100,30 C140,30 170,55 170,85 C170,115 145,130 120,115 C95,100 85,80 100,60 C115,40 140,50 140,70 C140,90 120,100 100,90 C80,80 75,55 100,40" stroke-width="2"/>
  <path d="M100,170 C60,170 30,145 30,115 C30,85 55,70 80,85 C105,100 115,120 100,140 C85,160 60,150 60,130 C60,110 80,100 100,110 C120,120 125,145 100,160" stroke-width="2"/>
  <path d="M100,30 C60,30 30,55 30,85 C30,100 40,112 55,115"/>
  <path d="M100,170 C140,170 170,145 170,115 C170,100 160,88 145,85"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},qa={id:"zen-enso",name:"Zen Enso",category:"world",description:"Single incomplete brushstroke circle — the Zen symbol of enlightenment and the void.",suggestedAnimation:"breathe",suggestedInstruments:["bells","pad"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor">
  <path d="M155,60 C185,90 185,140 150,165 C115,190 65,185 40,155 C15,125 15,75 45,45 C75,15 125,15 150,40" stroke-width="8" stroke-linecap="round" opacity="0.85"/>
  <path d="M150,40 C152,42 154,45 155,48" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
  <circle cx="100" cy="100" r="2" fill="currentColor" opacity="0.4"/>
</svg>`},za={id:"african-mask",name:"African Mask",category:"world",description:"Geometric symmetric face pattern — stylized traditional African mask.",suggestedAnimation:"float",suggestedInstruments:["drums","marimba"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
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
</svg>`},Ua={id:"mandala-lotus-eight",name:"Eight-Fold Lotus",category:"world",description:"Eight-fold symmetric mandala — distinct from lotus-mandala with sharper pointed petals.",suggestedAnimation:"spin",suggestedInstruments:["strings","bells"],svgContent:(()=>{const o=[];for(let t=0;t<8;t++){const e=t*45*Math.PI/180,n=80,s=18,i=e-s*Math.PI/180/2,r=e+s*Math.PI/180/2,a=100+25*Math.cos(i),c=100+25*Math.sin(i),l=100+25*Math.cos(r),h=100+25*Math.sin(r),u=100+n*Math.cos(e),d=100+n*Math.sin(e),p=100+55*Math.cos(e-.15),f=100+55*Math.sin(e-.15),g=100+55*Math.cos(e+.15),m=100+55*Math.sin(e+.15);o.push(`<path d="M${a.toFixed(1)},${c.toFixed(1)} Q${p.toFixed(1)},${f.toFixed(1)} ${u.toFixed(1)},${d.toFixed(1)} Q${g.toFixed(1)},${m.toFixed(1)} ${l.toFixed(1)},${h.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
  <circle cx="100" cy="100" r="25"/>
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},Wa={id:"single-circle",name:"Single Circle",category:"minimalist",description:"One circle and a center dot — pure minimal form.",suggestedAnimation:"breathe",suggestedInstruments:["piano"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2">
  <circle cx="100" cy="100" r="70"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},ja={id:"three-lines",name:"Three Lines",category:"minimalist",description:"Three parallel horizontal lines — minimal and grounded.",suggestedAnimation:"float",suggestedInstruments:["bass"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2.5">
  <line x1="40" y1="80" x2="160" y2="80"/>
  <line x1="40" y1="100" x2="160" y2="100"/>
  <line x1="40" y1="120" x2="160" y2="120"/>
</svg>`},$a={id:"dot-matrix",name:"Dot Matrix",category:"minimalist",description:"5x5 grid of dots — digital minimalism.",suggestedAnimation:"none",suggestedInstruments:["pluck","marimba"],svgContent:(()=>{const o=[];for(let t=0;t<5;t++)for(let e=0;e<5;e++){const n=55+e*22.5,s=55+t*22.5,i=t===2&&e===2?5:3.5;o.push(`<circle cx="${n}" cy="${s}" r="${i}" fill="currentColor"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${o.join(`
  `)}
</svg>`})()},Ga=[la,ha,ua,da,pa,fa,ma,ga,ya,_a,va,ba,xa,wa,Ta,Ca,ka,Ea,Sa,Aa,Ma,Ia,Ra,Na,Pa,Da,Fa,Ba,Oa,La,Va,qa,za,Ua,Wa,ja,$a];new Map(Ga.map(o=>[o.id,o]));const Gs=[{id:"cosmic",name:"Cosmic",description:"Deep blues, purples, and golds. The default cosmic palette.",palette:[{position:0,color:[.035,.045,.16]},{position:.2,color:[.08,.2,.6]},{position:.35,color:[.35,.15,.55]},{position:.55,color:[.85,.7,.22]},{position:.75,color:[1,1,1]},{position:1,color:[.035,.045,.16]}],interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2],suggestedGenres:["classical","ambient","electronic"],suggestedInstruments:["piano","strings","synth","pad","cello"],suggestedModes:["major","minor"],tempoRange:[60,180]},{id:"warm-jazz",name:"Warm Jazz",description:"Ambers, deep reds, and warm golds. Rich warm tones for intimate performances.",palette:[{position:0,color:[.12,.04,.02]},{position:.2,color:[.45,.12,.05]},{position:.35,color:[.7,.25,.08]},{position:.55,color:[.9,.6,.15]},{position:.75,color:[1,.85,.4]},{position:1,color:[.12,.04,.02]}],interiorColor:[.06,.02,.01],glowColor:[.25,.1,.04],suggestedGenres:["jazz","blues","soul"],suggestedInstruments:["piano","bass","brass","woodwind"],suggestedModes:["major","minor"],tempoRange:[60,100]},{id:"neon-electric",name:"Neon Electric",description:"Hot pinks, electric blues, and cyber greens. Bright saturated energy.",palette:[{position:0,color:[.02,.01,.08]},{position:.2,color:[.9,.05,.5]},{position:.35,color:[.1,.4,.95]},{position:.55,color:[0,.9,.5]},{position:.75,color:[1,1,.2]},{position:1,color:[.02,.01,.08]}],interiorColor:[.01,.005,.04],glowColor:[.3,.05,.2],suggestedGenres:["electronic","synthwave","techno"],suggestedInstruments:["synth","lead","drums","bass","subbass","wobble"],suggestedModes:["minor"],tempoRange:[120,180]},{id:"earth-ambient",name:"Earth Ambient",description:"Forest greens, clay browns, and misty grays. Natural and grounding.",palette:[{position:0,color:[.05,.06,.04]},{position:.2,color:[.15,.25,.1]},{position:.35,color:[.35,.3,.15]},{position:.55,color:[.2,.45,.18]},{position:.75,color:[.6,.55,.45]},{position:1,color:[.05,.06,.04]}],interiorColor:[.03,.03,.02],glowColor:[.08,.12,.05],suggestedGenres:["ambient","new-age","folk"],suggestedInstruments:["pad","strings","harp","woodwind","flute"],suggestedModes:["major"],tempoRange:[50,90]},{id:"ocean-deep",name:"Ocean Deep",description:"Teals, deep navy, and bioluminescent greens. Mysterious underwater depths.",palette:[{position:0,color:[.01,.03,.08]},{position:.2,color:[.02,.1,.25]},{position:.35,color:[0,.3,.35]},{position:.55,color:[.05,.55,.45]},{position:.75,color:[.2,.8,.6]},{position:1,color:[.01,.03,.08]}],interiorColor:[.005,.015,.04],glowColor:[.02,.15,.12],suggestedGenres:["ambient","downtempo","experimental"],suggestedInstruments:["bass","pad","synth","strings","subbass"],suggestedModes:["minor"],tempoRange:[50,100]},{id:"fire-forge",name:"Fire Forge",description:"Reds, oranges, black, and white-hot. Intense volcanic energy.",palette:[{position:0,color:[.05,.01,0]},{position:.2,color:[.6,.05,0]},{position:.35,color:[.9,.3,0]},{position:.55,color:[1,.6,.1]},{position:.75,color:[1,.95,.8]},{position:1,color:[.05,.01,0]}],interiorColor:[.03,.005,0],glowColor:[.25,.05,0],suggestedGenres:["metal","industrial","drum-and-bass"],suggestedInstruments:["drums","brass","lead","synth","wobble"],suggestedModes:["minor"],tempoRange:[110,200]},{id:"aurora",name:"Aurora",description:"Greens, purples, soft pinks, and icy blues. Ethereal northern lights.",palette:[{position:0,color:[.02,.03,.06]},{position:.2,color:[.1,.5,.3]},{position:.35,color:[.3,.2,.6]},{position:.55,color:[.7,.4,.6]},{position:.75,color:[.5,.8,.9]},{position:1,color:[.02,.03,.06]}],interiorColor:[.01,.015,.03],glowColor:[.06,.15,.1],suggestedGenres:["ambient","classical","new-age"],suggestedInstruments:["bells","harp","strings","pad","flute","cello"],suggestedModes:["major"],tempoRange:[60,120]},{id:"midnight",name:"Midnight",description:"Near-blacks, deep indigos, and silver. Minimal dark palette.",palette:[{position:0,color:[.01,.01,.02]},{position:.2,color:[.03,.03,.08]},{position:.35,color:[.06,.05,.15]},{position:.55,color:[.12,.1,.25]},{position:.75,color:[.6,.6,.7]},{position:1,color:[.01,.01,.02]}],interiorColor:[.005,.005,.01],glowColor:[.04,.03,.08],suggestedGenres:["ambient","dark-ambient","minimal"],suggestedInstruments:["woodwind","pad","strings","piano","cello","subbass"],suggestedModes:["minor"],tempoRange:[50,80]},{id:"sunrise",name:"Sunrise",description:"Soft pinks, peach, gold, and sky blue. Warm and optimistic dawn.",palette:[{position:0,color:[.08,.04,.06]},{position:.2,color:[.6,.25,.3]},{position:.35,color:[.9,.5,.3]},{position:.55,color:[1,.8,.35]},{position:.75,color:[.5,.7,.9]},{position:1,color:[.08,.04,.06]}],interiorColor:[.04,.02,.03],glowColor:[.2,.1,.08],suggestedGenres:["classical","folk","pop"],suggestedInstruments:["piano","harp","strings","bells","cello","choir"],suggestedModes:["major"],tempoRange:[80,120]},{id:"crystal",name:"Crystal",description:"Ice whites, light blues, and prismatic rainbows. Bright and clean.",palette:[{position:0,color:[.7,.75,.85]},{position:.2,color:[.4,.6,.9]},{position:.35,color:[.6,.3,.8]},{position:.55,color:[.3,.8,.7]},{position:.75,color:[.95,.95,1]},{position:1,color:[.7,.75,.85]}],interiorColor:[.15,.16,.2],glowColor:[.1,.12,.2],suggestedGenres:["classical","electronic","new-age"],suggestedInstruments:["bells","pluck","harp","piano","flute"],suggestedModes:["major"],tempoRange:[80,140]},{id:"hip-hop-gold",name:"Hip-Hop Gold",description:"Blacks, gold, and royal purple. Bold and luxurious street energy.",palette:[{position:0,color:[.03,.02,.05]},{position:.2,color:[.15,.08,.25]},{position:.35,color:[.4,.3,.1]},{position:.55,color:[.85,.7,.15]},{position:.75,color:[1,.85,.3]},{position:1,color:[.03,.02,.05]}],interiorColor:[.015,.01,.025],glowColor:[.2,.15,.05],suggestedGenres:["hip-hop","rap","trap"],suggestedInstruments:["bass","drums","synth","lead","subbass"],suggestedModes:["minor"],tempoRange:[80,140]},{id:"world-spice",name:"World Spice",description:"Saffron, terracotta, and turquoise. Warm earthy tones of world music.",palette:[{position:0,color:[.1,.04,.02]},{position:.2,color:[.6,.25,.08]},{position:.35,color:[.85,.55,.1]},{position:.55,color:[.9,.75,.2]},{position:.75,color:[.15,.55,.55]},{position:1,color:[.1,.04,.02]}],interiorColor:[.05,.02,.01],glowColor:[.2,.1,.03],suggestedGenres:["world","folk","raga","latin"],suggestedInstruments:["marimba","harp","woodwind","drums"],suggestedModes:["major","minor"],tempoRange:[70,130]},{id:"punk-raw",name:"Punk Raw",description:"Stark red, black, and white flash. Raw aggressive energy.",palette:[{position:0,color:[.04,.02,.02]},{position:.2,color:[.5,.02,.02]},{position:.35,color:[.85,.05,.05]},{position:.55,color:[1,.15,.1]},{position:.75,color:[.95,.95,.95]},{position:1,color:[.04,.02,.02]}],interiorColor:[.02,.01,.01],glowColor:[.3,.02,.02],suggestedGenres:["punk","garage","noise-rock"],suggestedInstruments:["drums","bass","lead","brass"],suggestedModes:["minor"],tempoRange:[140,220]},{id:"gospel-light",name:"Gospel Light",description:"Warm whites, gold, and lavender. Uplifting spiritual radiance.",palette:[{position:0,color:[.15,.1,.12]},{position:.2,color:[.5,.35,.5]},{position:.35,color:[.8,.65,.3]},{position:.55,color:[1,.9,.5]},{position:.75,color:[.95,.92,.88]},{position:1,color:[.15,.1,.12]}],interiorColor:[.08,.05,.06],glowColor:[.2,.15,.1],suggestedGenres:["gospel","choir","spiritual"],suggestedInstruments:["organ","piano","strings","brass","choir"],suggestedModes:["major"],tempoRange:[70,130]},{id:"vapor-wave",name:"Vaporwave",description:"Pastel pink, cyan, and soft purple. Dreamy retro-digital nostalgia.",palette:[{position:0,color:[.1,.05,.15]},{position:.2,color:[.6,.3,.65]},{position:.35,color:[.9,.5,.7]},{position:.55,color:[.4,.8,.85]},{position:.75,color:[.7,.6,.9]},{position:1,color:[.1,.05,.15]}],interiorColor:[.05,.025,.075],glowColor:[.2,.1,.2],suggestedGenres:["vaporwave","lo-fi","chillwave"],suggestedInstruments:["synth","pad","pluck","piano"],suggestedModes:["major","minor"],tempoRange:[70,110]},{id:"forest-night",name:"Forest Night",description:"Dark greens and bioluminescent accents. Mysterious nocturnal nature.",palette:[{position:0,color:[.01,.04,.02]},{position:.2,color:[.02,.1,.05]},{position:.35,color:[.05,.2,.1]},{position:.55,color:[.1,.35,.15]},{position:.75,color:[.2,.7,.4]},{position:1,color:[.01,.04,.02]}],interiorColor:[.005,.02,.01],glowColor:[.03,.1,.05],suggestedGenres:["dark-ambient","drone","meditation"],suggestedInstruments:["pad","woodwind","bells","strings","flute"],suggestedModes:["minor"],tempoRange:[40,80]}],Do=new Map(Gs.map(o=>[o.id,o]));function Xa(o,t,e){let n=Gs[0],s=-1;for(const i of Gs){let r=0;const a=o.filter(u=>i.suggestedInstruments.includes(u)),c=[4,3,2,1];for(let u=0;u<Math.min(a.length,c.length);u++)r+=c[u];o.includes(i.suggestedInstruments[0])&&(r+=2),i.suggestedModes.includes(t)&&(r+=3);const[l,h]=i.tempoRange;if(e>=l&&e<=h){const u=(l+h)/2,d=(h-l)/2,p=Math.abs(e-u);r+=2+(1-p/d)}else{const u=e<l?l-e:e-h;u<30&&(r+=Math.max(0,1-u/30))}r>s&&(s=r,n=i)}return n}function Vs(o,t,e,n){switch(n){case"step":return o;case"linear":return o+(t-o)*e;case"exponential":{const s=Math.max(.001,o),i=Math.max(.001,t);return s*Math.pow(i/s,e)}case"smooth":{const s=e*e*(3-2*e);return o+(t-o)*s}default:return o+(t-o)*e}}function Ha(o,t){const{keyframes:e}=o;if(e.length===0)return null;let n=t;if(e.length>=2&&o.loopMode&&o.loopMode!=="none"){const h=e[0].beat,u=e[e.length-1].beat,d=u-h;if(d>0&&t>u){const p=t-h;if(o.loopMode==="loop")n=h+p%d;else if(o.loopMode==="pingpong"){const f=p/d,g=Math.floor(f)%2===1,m=p%d;n=g?u-m:h+m}}}if(n<=e[0].beat)return{center:[...e[0].center],zoom:e[0].zoom};if(n>=e[e.length-1].beat){const h=e[e.length-1];return{center:[...h.center],zoom:h.zoom}}let s=0,i=e.length-1;for(;s<i-1;){const h=s+i>>1;e[h].beat<=n?s=h:i=h}const r=e[s],a=e[i],c=a.beat-r.beat;if(c<=0)return{center:[...r.center],zoom:r.zoom};const l=(n-r.beat)/c;return{center:[Vs(r.center[0],a.center[0],l,a.curve),Vs(r.center[1],a.center[1],l,a.curve)],zoom:Vs(r.zoom,a.zoom,l,a.curve)}}const Ya={flashColor:[0,0,0],flashIntensity:0,rippleCenter:[.5,.5],rippleAmount:0,zoomMultiplier:1,lerpOverride:null},Qa={crossfade:2,"hard-cut":.05,"zoom-punch":.5,"pull-back":1.5,"flash-white":.8,"flash-black":.8,"bloom-burst":1,ripple:1.5};class Za{constructor(){y(this,"activeTransitions",[])}trigger(t,e){const n=e??Qa[t];let s=0,i=[0,0,0],r=1,a=0,c=null;switch(t){case"crossfade":c=.08;break;case"hard-cut":c=1;break;case"zoom-punch":r=1.5;break;case"pull-back":r=.3;break;case"flash-white":i=[1,1,1],s=1;break;case"flash-black":i=[0,0,0],s=1;break;case"bloom-burst":i=[1,1,1],s=.5;break;case"ripple":a=1;break}this.activeTransitions.push({type:t,elapsed:0,duration:n,initialFlash:s,flashColor:i,initialZoom:r,initialRipple:a,initialLerp:c})}tick(t){if(this.activeTransitions.length===0)return{...Ya};let e=[0,0,0],n=0,s=[.5,.5],i=0,r=1,a=null;const c=[];for(let l=0;l<this.activeTransitions.length;l++){const h=this.activeTransitions[l];h.elapsed+=t;const u=Math.min(h.elapsed/h.duration,1);if(u>=1){c.push(l);continue}switch(h.type){case"crossfade":a=h.initialLerp*(1-u),a>.02||(a=null);break;case"hard-cut":a=h.initialLerp;break;case"zoom-punch":{const d=Math.exp(-u*6);r*=1+(h.initialZoom-1)*d;break}case"pull-back":{const d=u*u*(3-2*u);r*=h.initialZoom+(1-h.initialZoom)*d;break}case"flash-white":case"flash-black":{const d=Math.exp(-u*4),p=h.initialFlash*d;p>n&&(n=p,e=[...h.flashColor]);break}case"bloom-burst":{const d=Math.exp(-u*3.5),p=h.initialFlash*d;p>n&&(n=p,e=[...h.flashColor]);break}case"ripple":{const d=Math.exp(-u*3);i=Math.max(i,h.initialRipple*d),s=[.5,.5];break}}}for(let l=c.length-1;l>=0;l--)this.activeTransitions.splice(c[l],1);return{flashColor:e,flashIntensity:n,rippleCenter:s,rippleAmount:i,zoomMultiplier:r,lerpOverride:a}}}const Ka={C:0,G:1/12,D:2/12,A:3/12,E:4/12,B:5/12,"F#":6/12,Gb:6/12,Db:7/12,"C#":7/12,Ab:8/12,"G#":8/12,Eb:9/12,"D#":9/12,Bb:10/12,"A#":10/12,F:11/12},Zi=[[.035,.045,.16],[.08,.2,.6],[.35,.15,.55],[.85,.7,.22],[1,1,1],[.035,.045,.16]];function St(o,t,e){return o+(t-o)*e}class Ja{constructor(){y(this,"currentParams",{center:[0,0],zoom:.35,maxIterations:200,colorShift:0,colorCycles:1.5,juliaC:[-.4,.6],time:0,palette:Zi.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});y(this,"targetParams",{...this.currentParams,center:[...this.currentParams.center],juliaC:[...this.currentParams.juliaC],palette:Zi.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});y(this,"beatPosition",0);y(this,"lerpFactor",.02);y(this,"agentInfluence",null);y(this,"manualTheme",null);y(this,"currentThemeId","cosmic");y(this,"visualizationMode","julia");y(this,"sections",[]);y(this,"currentSection",null);y(this,"sectionModeCallback",null);y(this,"postParams",{bloomIntensity:.15,vignetteStrength:.5,chromaticAmount:0,trailAmount:0,anamorphicStreak:0,flashColor:[0,0,0],flashIntensity:0,rippleCenter:[.5,.5],rippleAmount:0});y(this,"transitionEngine",new Za);y(this,"energyCurve",[]);y(this,"cameraPath",null);y(this,"currentTension",0);y(this,"audioAnalysis",null);y(this,"beatKick",0);y(this,"audioZoomPulse",1);y(this,"audioColorSpeed",0);y(this,"audioJuliaSpeed",1)}setTheme(t){t==="auto"?this.manualTheme=null:this.manualTheme=t,this.applyTheme(t==="auto"?this.currentThemeId:t)}applyTheme(t){const e=Do.get(t);e&&(this.currentThemeId=t,this.targetParams.palette=e.palette.map(n=>[...n.color]),this.targetParams.interiorColor=[...e.interiorColor],this.targetParams.glowColor=[...e.glowColor])}setVisualizationMode(t){this.visualizationMode=t,this.applyModeDefaults(t)}getVisualizationMode(){return this.visualizationMode}updateSections(t){this.sections=t}onSectionModeChange(t){this.sectionModeCallback=t}getPostParams(){return this.postParams}triggerTransition(t,e){this.transitionEngine.trigger(t,e)}updateEnergyCurve(t){this.energyCurve=t}setCameraPath(t){this.cameraPath=t}getEnergyFromCurve(t){const e=this.energyCurve;if(e.length===0||t<e[0].beat)return-1;if(t>=e[e.length-1].beat)return e[e.length-1].energy;let n=0,s=e.length-1;for(;n<s-1;){const l=n+s>>1;e[l].beat<=t?n=l:s=l}const i=e[n],r=e[s],a=r.beat-i.beat;if(a<=0)return i.energy;const c=(t-i.beat)/a;switch(r.curve){case"step":return i.energy;case"linear":return i.energy+(r.energy-i.energy)*c;case"exponential":{const l=Math.max(.001,i.energy),h=Math.max(.001,r.energy);return l*Math.pow(h/l,c)}case"smooth":{const l=c*c*(3-2*c);return i.energy+(r.energy-i.energy)*l}default:return i.energy+(r.energy-i.energy)*c}}applyModeDefaults(t){switch(t){case"julia":case"mandelbrot":break;case"domain-warp":this.targetParams.zoom=.5,this.targetParams.colorCycles=2,this.targetParams.maxIterations=150;break;case"voronoi":this.targetParams.zoom=.4,this.targetParams.colorCycles=1,this.targetParams.maxIterations=100;break;case"flow-field":this.targetParams.zoom=.45,this.targetParams.colorCycles=1.5,this.targetParams.maxIterations=200;break;case"kaleidoscope":this.targetParams.zoom=.5,this.targetParams.colorCycles=2.5,this.targetParams.maxIterations=150;break;case"reaction-diffusion":this.targetParams.zoom=.5,this.targetParams.colorCycles=1.5,this.targetParams.maxIterations=100;break}}updateFromComposition(t){const e=this.getActiveNotes(t);if(e.length===0)this.targetParams.center=[0,0],this.targetParams.zoom=.35,this.targetParams.maxIterations=200,this.targetParams.colorCycles=1.5;else{const a=(e.reduce((_,C)=>_+C.pitch,0)/e.length-64)/64*1.5,c=e.map(_=>_.pitch),h=-.5+(Math.max(...c)-Math.min(...c))/127*.5,d=.5+new Set(e.map(_=>_.pitch%12)).size*.15,p=e.reduce((_,C)=>_+C.velocity,0)/e.length,f=Math.round(80+p/127*220),m=.45/(1+e.length*.01);this.targetParams.center=[h,a],this.targetParams.zoom=m,this.targetParams.maxIterations=f,this.targetParams.colorCycles=d}const n=t.metadata.key.root,s=Ka[n]??0,i=t.metadata.key.mode;if(this.targetParams.colorShift=s+(i==="minor"?.1:0),!this.manualTheme){const r=t.tracks.map(l=>l.instrument),a=t.metadata.tempo,c=Xa(r,i,a);c.id!==this.currentThemeId&&this.applyTheme(c.id)}}updateBeat(t){this.beatPosition=t;const e=this.sections.find(n=>t>=n.startBeat&&t<n.endBeat)??null;e!==this.currentSection&&(this.currentSection=e,e?(this.lerpFactor=.05,e.transitionIn&&this.transitionEngine.trigger(e.transitionIn),e.visualMode&&(this.visualizationMode=e.visualMode,this.applyModeDefaults(e.visualMode),this.sectionModeCallback&&this.sectionModeCallback(e.visualMode)),e.visualTheme&&this.applyTheme(e.visualTheme)):this.lerpFactor=.02)}applyAgentInfluence(t){this.agentInfluence=t}applyAudioAnalysis(t){this.audioAnalysis=t,this.audioZoomPulse=1+t.bass*.15,this.audioJuliaSpeed=1+t.mid*2,this.audioColorSpeed=t.high*.02,t.isBeat&&(this.beatKick=Math.max(this.beatKick,.08*t.beatStrength))}resetPlaybackState(){this.beatPosition=0,this.currentSection=null,this.lerpFactor=.02,this.beatKick=0,this.audioZoomPulse=1,this.audioColorSpeed=0,this.audioJuliaSpeed=1,this.audioAnalysis=null,this.currentTension=0}getCurrentThemeId(){return this.currentThemeId}tick(t=.016){var l,h,u,d;const e=this.transitionEngine.tick(t),n=e.lerpOverride!==null?e.lerpOverride:this.lerpFactor;if(this.currentParams.center=[St(this.currentParams.center[0],this.targetParams.center[0],n),St(this.currentParams.center[1],this.targetParams.center[1],n)],this.currentParams.zoom=St(this.currentParams.zoom,this.targetParams.zoom,n),this.cameraPath){const p=Ha(this.cameraPath,this.beatPosition);if(p&&(this.currentParams.center=p.center,this.currentParams.zoom=p.zoom,this.cameraPath.audioModulation&&this.audioAnalysis)){const f=this.cameraPath.audioModulation;if(f.bassSway>0){const g=this.audioAnalysis.bass*f.bassSway*.1;this.currentParams.center[0]+=g*Math.sin(this.beatPosition*.1),this.currentParams.center[1]+=g*Math.cos(this.beatPosition*.1)}if(f.centroidDrift>0){const g=(this.audioAnalysis.spectralCentroid-.5)*f.centroidDrift*.05;this.currentParams.center[0]+=g,this.currentParams.center[1]+=g*.7}f.beatPulseZoom>0&&this.audioAnalysis.isBeat&&(this.beatKick=Math.max(this.beatKick,f.beatPulseZoom*.1*this.audioAnalysis.beatStrength))}}this.agentInfluence&&(this.currentParams.zoom*=this.agentInfluence.zoomMultiplier),this.currentParams.zoom*=this.audioZoomPulse*(1+this.beatKick),this.beatKick*=.85;const s=(((l=this.audioAnalysis)==null?void 0:l.rms)??0)*30;if(this.currentParams.maxIterations=Math.min(500,Math.round(St(this.currentParams.maxIterations,this.targetParams.maxIterations,n)+s)),this.currentParams.colorShift=St(this.currentParams.colorShift,this.targetParams.colorShift,n),this.agentInfluence&&(this.currentParams.colorShift+=this.agentInfluence.colorShiftDelta),this.currentParams.colorShift+=this.audioColorSpeed,this.audioAnalysis&&(this.currentParams.colorShift+=(this.audioAnalysis.spectralCentroid-.5)*.01),this.currentParams.colorShift=(this.currentParams.colorShift%1+1)%1,this.currentParams.colorCycles=St(this.currentParams.colorCycles,this.targetParams.colorCycles,n),this.currentParams.palette&&this.targetParams.palette)for(let p=0;p<6;p++)for(let f=0;f<3;f++)this.currentParams.palette[p][f]=St(this.currentParams.palette[p][f],this.targetParams.palette[p][f],n);if(this.currentParams.interiorColor&&this.targetParams.interiorColor)for(let p=0;p<3;p++)this.currentParams.interiorColor[p]=St(this.currentParams.interiorColor[p],this.targetParams.interiorColor[p],n);if(this.currentParams.glowColor&&this.targetParams.glowColor)for(let p=0;p<3;p++)this.currentParams.glowColor[p]=St(this.currentParams.glowColor[p],this.targetParams.glowColor[p],n);const i=.03*this.audioJuliaSpeed;switch(this.visualizationMode){case"julia":case"mandelbrot":this.currentParams.juliaC=[.7885*Math.sin(this.beatPosition*i),.7885*Math.cos(this.beatPosition*i*.7)];break;case"domain-warp":case"kaleidoscope":this.currentParams.juliaC=[.3+.2*Math.sin(this.beatPosition*i),.3+.2*Math.cos(this.beatPosition*i)];break;case"flow-field":this.currentParams.juliaC=[.5*Math.sin(this.beatPosition*i*.3),.5*Math.cos(this.beatPosition*i*.3)];break;case"voronoi":this.currentParams.juliaC=[Math.sin(this.beatPosition*i*.5),Math.cos(this.beatPosition*i*.5)];break;case"reaction-diffusion":this.currentParams.juliaC=[.04+.02*Math.sin(this.beatPosition*i*.2),.06+.005*Math.cos(this.beatPosition*i*.15)];break}if(this.agentInfluence&&(this.currentParams.juliaC[0]+=this.agentInfluence.juliaCDelta[0],this.currentParams.juliaC[1]+=this.agentInfluence.juliaCDelta[1]),this.energyCurve.length>=2){const p=this.getEnergyFromCurve(this.beatPosition),f=this.getEnergyFromCurve(this.beatPosition-2);if(p>=0&&f>=0){const g=p-f;this.currentTension=p*.5+Math.max(0,g)*2,this.currentTension=Math.min(1,Math.max(0,this.currentTension))}}const r=1+this.currentTension*.3;this.currentParams.juliaC[0]*=r,this.currentParams.juliaC[1]*=r,this.currentParams.audioBass=((h=this.audioAnalysis)==null?void 0:h.bass)??0,this.currentParams.audioEnergy=((u=this.audioAnalysis)==null?void 0:u.rms)??0;const a=this.getEnergyFromCurve(this.beatPosition),c=a>=0?a:((d=this.currentSection)==null?void 0:d.energyLevel)??.15;if(this.postParams.bloomIntensity=St(.15,.6,c),this.postParams.vignetteStrength=St(.5,.3,c),this.postParams.chromaticAmount=St(0,.006,c),this.postParams.vignetteStrength+=this.currentTension*.1,this.postParams.chromaticAmount+=this.currentTension*.002,this.postParams.flashColor=e.flashColor,this.postParams.flashIntensity=e.flashIntensity,this.postParams.rippleCenter=e.rippleCenter,this.postParams.rippleAmount=e.rippleAmount,this.currentParams.zoom*=e.zoomMultiplier,this.postParams.trailAmount=c<.3?St(0,.6,1-c/.3):0,this.postParams.anamorphicStreak=c>.5?St(0,.4,(c-.5)*2):0,this.currentSection){const p=this.currentSection.energyLevel;this.currentParams.zoom+=this.targetParams.zoom*(p*.15),this.currentParams.colorCycles=Math.min(4,this.currentParams.colorCycles*St(1,1.3,p)),this.currentParams.maxIterations=Math.min(500,Math.round(this.currentParams.maxIterations*St(1,1.2,p)))}return this.currentParams.time+=t,this.currentParams}getActiveNotes(t){const e=[];for(const n of t.tracks)n.muted||e.push(...n.notes);return e}}class tc{constructor(t="ws://localhost:9900"){y(this,"ws",null);y(this,"composition",null);y(this,"reconnectTimer",null);y(this,"stateListeners",[]);y(this,"playbackListeners",[]);y(this,"connectionListeners",[]);y(this,"compositionListListeners",[]);y(this,"agentVisualsListeners",[]);y(this,"themeListeners",[]);y(this,"visualizationModeListeners",[]);y(this,"blueprintListeners",[]);y(this,"cameraPathListeners",[]);y(this,"layerSetupListeners",[]);y(this,"transitionTriggerListeners",[]);y(this,"url");this.url=t,this.connect()}connect(){try{this.ws=new WebSocket(this.url),this.ws.onopen=()=>{this.notifyConnection(!0),this.send({type:"list_compositions"}),this.reconnectTimer&&(clearTimeout(this.reconnectTimer),this.reconnectTimer=null)},this.ws.onmessage=t=>{try{const e=JSON.parse(t.data);this.handleMessage(e)}catch(e){console.error("[state] Error handling message:",e)}},this.ws.onclose=()=>{this.notifyConnection(!1),this.scheduleReconnect()},this.ws.onerror=()=>{var t;(t=this.ws)==null||t.close()}}catch{this.scheduleReconnect()}}scheduleReconnect(){this.reconnectTimer||(this.reconnectTimer=setTimeout(()=>{this.reconnectTimer=null,this.connect()},2e3))}handleMessage(t){switch(t.type){case"state_update":this.composition=t.composition,this.stateListeners.forEach(e=>e(t.composition));break;case"playback_command":this.playbackListeners.forEach(e=>e(t.command));break;case"beat_position":break;case"composition_list":this.compositionListListeners.forEach(e=>e(t.compositions));break;case"agent_visuals_update":this.agentVisualsListeners.forEach(e=>e(t.visuals));break;case"theme_update":this.themeListeners.forEach(e=>e(t.themeId));break;case"visualization_mode":this.visualizationModeListeners.forEach(e=>e(t.mode));break;case"blueprint_update":this.blueprintListeners.forEach(e=>e(t.blueprint));break;case"camera_path_update":this.cameraPathListeners.forEach(e=>e(t.cameraPath));break;case"layer_setup_update":this.layerSetupListeners.forEach(e=>e(t.layerSetup));break;case"transition_trigger":this.transitionTriggerListeners.forEach(e=>e(t.transitionType,t.duration));break}}notifyConnection(t){this.connectionListeners.forEach(e=>e(t))}getComposition(){return this.composition}isConnected(){var t;return((t=this.ws)==null?void 0:t.readyState)===WebSocket.OPEN}onStateUpdate(t){this.stateListeners.push(t)}onPlaybackCommand(t){this.playbackListeners.push(t)}onConnectionChange(t){this.connectionListeners.push(t)}onCompositionList(t){this.compositionListListeners.push(t)}onAgentVisualsUpdate(t){this.agentVisualsListeners.push(t)}onThemeUpdate(t){this.themeListeners.push(t)}onVisualizationModeUpdate(t){this.visualizationModeListeners.push(t)}onBlueprintUpdate(t){this.blueprintListeners.push(t)}onCameraPathUpdate(t){this.cameraPathListeners.push(t)}onLayerSetupUpdate(t){this.layerSetupListeners.push(t)}onTransitionTrigger(t){this.transitionTriggerListeners.push(t)}send(t){var e;((e=this.ws)==null?void 0:e.readyState)===WebSocket.OPEN&&this.ws.send(JSON.stringify(t))}destroy(){var t;this.reconnectTimer&&clearTimeout(this.reconnectTimer),(t=this.ws)==null||t.close(),this.stateListeners=[],this.playbackListeners=[],this.connectionListeners=[],this.compositionListListeners=[],this.agentVisualsListeners=[],this.themeListeners=[],this.visualizationModeListeners=[],this.blueprintListeners=[],this.cameraPathListeners=[],this.layerSetupListeners=[],this.transitionTriggerListeners=[]}}const Fo="15.1.22",Ki=(o,t,e)=>({endTime:t,insertTime:e,type:"exponentialRampToValue",value:o}),Ji=(o,t,e)=>({endTime:t,insertTime:e,type:"linearRampToValue",value:o}),Xs=(o,t)=>({startTime:t,type:"setValue",value:o}),Bo=(o,t,e)=>({duration:e,startTime:t,type:"setValueCurve",values:o}),Oo=(o,t,{startTime:e,target:n,timeConstant:s})=>n+(t-n)*Math.exp((e-o)/s),en=o=>o.type==="exponentialRampToValue",es=o=>o.type==="linearRampToValue",Ee=o=>en(o)||es(o),ni=o=>o.type==="setValue",ye=o=>o.type==="setValueCurve",ns=(o,t,e,n)=>{const s=o[t];return s===void 0?n:Ee(s)||ni(s)?s.value:ye(s)?s.values[s.values.length-1]:Oo(e,ns(o,t-1,s.startTime,n),s)},to=(o,t,e,n,s)=>e===void 0?[n.insertTime,s]:Ee(e)?[e.endTime,e.value]:ni(e)?[e.startTime,e.value]:ye(e)?[e.startTime+e.duration,e.values[e.values.length-1]]:[e.startTime,ns(o,t-1,e.startTime,s)],Hs=o=>o.type==="cancelAndHold",Ys=o=>o.type==="cancelScheduledValues",ke=o=>Hs(o)||Ys(o)?o.cancelTime:en(o)||es(o)?o.endTime:o.startTime,eo=(o,t,e,{endTime:n,value:s})=>e===s?s:0<e&&0<s||e<0&&s<0?e*(s/e)**((o-t)/(n-t)):0,no=(o,t,e,{endTime:n,value:s})=>e+(o-t)/(n-t)*(s-e),ec=(o,t)=>{const e=Math.floor(t),n=Math.ceil(t);return e===n?o[e]:(1-(t-e))*o[e]+(1-(n-t))*o[n]},nc=(o,{duration:t,startTime:e,values:n})=>{const s=(o-e)/t*(n.length-1);return ec(n,s)},Xn=o=>o.type==="setTarget";class sc{constructor(t){this._automationEvents=[],this._currenTime=0,this._defaultValue=t}[Symbol.iterator](){return this._automationEvents[Symbol.iterator]()}add(t){const e=ke(t);if(Hs(t)||Ys(t)){const n=this._automationEvents.findIndex(i=>Ys(t)&&ye(i)?i.startTime+i.duration>=e:ke(i)>=e),s=this._automationEvents[n];if(n!==-1&&(this._automationEvents=this._automationEvents.slice(0,n)),Hs(t)){const i=this._automationEvents[this._automationEvents.length-1];if(s!==void 0&&Ee(s)){if(i!==void 0&&Xn(i))throw new Error("The internal list is malformed.");const r=i===void 0?s.insertTime:ye(i)?i.startTime+i.duration:ke(i),a=i===void 0?this._defaultValue:ye(i)?i.values[i.values.length-1]:i.value,c=en(s)?eo(e,r,a,s):no(e,r,a,s),l=en(s)?Ki(c,e,this._currenTime):Ji(c,e,this._currenTime);this._automationEvents.push(l)}if(i!==void 0&&Xn(i)&&this._automationEvents.push(Xs(this.getValue(e),e)),i!==void 0&&ye(i)&&i.startTime+i.duration>e){const r=e-i.startTime,a=(i.values.length-1)/i.duration,c=Math.max(2,1+Math.ceil(r*a)),l=r/(c-1)*a,h=i.values.slice(0,c);if(l<1)for(let u=1;u<c;u+=1){const d=l*u%1;h[u]=i.values[u-1]*(1-d)+i.values[u]*d}this._automationEvents[this._automationEvents.length-1]=Bo(h,i.startTime,r)}}}else{const n=this._automationEvents.findIndex(r=>ke(r)>e),s=n===-1?this._automationEvents[this._automationEvents.length-1]:this._automationEvents[n-1];if(s!==void 0&&ye(s)&&ke(s)+s.duration>e)return!1;const i=en(t)?Ki(t.value,t.endTime,this._currenTime):es(t)?Ji(t.value,e,this._currenTime):t;if(n===-1)this._automationEvents.push(i);else{if(ye(t)&&e+t.duration>ke(this._automationEvents[n]))return!1;this._automationEvents.splice(n,0,i)}}return!0}flush(t){const e=this._automationEvents.findIndex(n=>ke(n)>t);if(e>1){const n=this._automationEvents.slice(e-1),s=n[0];Xn(s)&&n.unshift(Xs(ns(this._automationEvents,e-2,s.startTime,this._defaultValue),s.startTime)),this._automationEvents=n}}getValue(t){if(this._automationEvents.length===0)return this._defaultValue;const e=this._automationEvents.findIndex(r=>ke(r)>t),n=this._automationEvents[e],s=(e===-1?this._automationEvents.length:e)-1,i=this._automationEvents[s];if(i!==void 0&&Xn(i)&&(n===void 0||!Ee(n)||n.insertTime>t))return Oo(t,ns(this._automationEvents,s-1,i.startTime,this._defaultValue),i);if(i!==void 0&&ni(i)&&(n===void 0||!Ee(n)))return i.value;if(i!==void 0&&ye(i)&&(n===void 0||!Ee(n)||i.startTime+i.duration>t))return t<i.startTime+i.duration?nc(t,i):i.values[i.values.length-1];if(i!==void 0&&Ee(i)&&(n===void 0||!Ee(n)))return i.value;if(n!==void 0&&en(n)){const[r,a]=to(this._automationEvents,s,i,n,this._defaultValue);return eo(t,r,a,n)}if(n!==void 0&&es(n)){const[r,a]=to(this._automationEvents,s,i,n,this._defaultValue);return no(t,r,a,n)}return this._defaultValue}}const ic=o=>({cancelTime:o,type:"cancelAndHold"}),oc=o=>({cancelTime:o,type:"cancelScheduledValues"}),rc=(o,t)=>({endTime:t,type:"exponentialRampToValue",value:o}),ac=(o,t)=>({endTime:t,type:"linearRampToValue",value:o}),cc=(o,t,e)=>({startTime:t,target:o,timeConstant:e,type:"setTarget"}),lc=()=>new DOMException("","AbortError"),hc=o=>(t,e,[n,s,i],r)=>{o(t[s],[e,n,i],a=>a[0]===e&&a[1]===n,r)},uc=o=>(t,e,n)=>{const s=[];for(let i=0;i<n.numberOfInputs;i+=1)s.push(new Set);o.set(t,{activeInputs:s,outputs:new Set,passiveInputs:new WeakMap,renderer:e})},dc=o=>(t,e)=>{o.set(t,{activeInputs:new Set,passiveInputs:new WeakMap,renderer:e})},rn=new WeakSet,Lo=new WeakMap,si=new WeakMap,Vo=new WeakMap,ii=new WeakMap,ys=new WeakMap,qo=new WeakMap,Qs=new WeakMap,Zs=new WeakMap,Ks=new WeakMap,zo={construct(){return zo}},pc=o=>{try{const t=new Proxy(o,zo);new t}catch{return!1}return!0},so=/^import(?:(?:[\s]+[\w]+|(?:[\s]+[\w]+[\s]*,)?[\s]*\{[\s]*[\w]+(?:[\s]+as[\s]+[\w]+)?(?:[\s]*,[\s]*[\w]+(?:[\s]+as[\s]+[\w]+)?)*[\s]*}|(?:[\s]+[\w]+[\s]*,)?[\s]*\*[\s]+as[\s]+[\w]+)[\s]+from)?(?:[\s]*)("([^"\\]|\\.)+"|'([^'\\]|\\.)+')(?:[\s]*);?/,io=(o,t)=>{const e=[];let n=o.replace(/^[\s]+/,""),s=n.match(so);for(;s!==null;){const i=s[1].slice(1,-1),r=s[0].replace(/([\s]+)?;?$/,"").replace(i,new URL(i,t).toString());e.push(r),n=n.slice(s[0].length).replace(/^[\s]+/,""),s=n.match(so)}return[e.join(";"),n]},oo=o=>{if(o!==void 0&&!Array.isArray(o))throw new TypeError("The parameterDescriptors property of given value for processorCtor is not an array.")},ro=o=>{if(!pc(o))throw new TypeError("The given value for processorCtor should be a constructor.");if(o.prototype===null||typeof o.prototype!="object")throw new TypeError("The given value for processorCtor should have a prototype.")},fc=(o,t,e,n,s,i,r,a,c,l,h,u,d)=>{let p=0;return(f,g,m={credentials:"omit"})=>{const _=h.get(f);if(_!==void 0&&_.has(g))return Promise.resolve();const C=l.get(f);if(C!==void 0){const b=C.get(g);if(b!==void 0)return b}const S=i(f),k=S.audioWorklet===void 0?s(g).then(([b,x])=>{const[T,v]=io(b,x),M=`${T};((a,b)=>{(a[b]=a[b]||[]).push((AudioWorkletProcessor,global,registerProcessor,sampleRate,self,window)=>{${v}
})})(window,'_AWGS')`;return e(M)}).then(()=>{const b=d._AWGS.pop();if(b===void 0)throw new SyntaxError;n(S.currentTime,S.sampleRate,()=>b(class{},void 0,(x,T)=>{if(x.trim()==="")throw t();const v=Zs.get(S);if(v!==void 0){if(v.has(x))throw t();ro(T),oo(T.parameterDescriptors),v.set(x,T)}else ro(T),oo(T.parameterDescriptors),Zs.set(S,new Map([[x,T]]))},S.sampleRate,void 0,void 0))}):Promise.all([s(g),Promise.resolve(o(u,u))]).then(([[b,x],T])=>{const v=p+1;p=v;const[M,A]=io(b,x),P=`${M};((AudioWorkletProcessor,registerProcessor)=>{${A}
})(${T?"AudioWorkletProcessor":"class extends AudioWorkletProcessor {__b=new WeakSet();constructor(){super();(p=>p.postMessage=(q=>(m,t)=>q.call(p,m,t?t.filter(u=>!this.__b.has(u)):t))(p.postMessage))(this.port)}}"},(n,p)=>registerProcessor(n,class extends p{${T?"":"__c = (a) => a.forEach(e=>this.__b.add(e.buffer));"}process(i,o,p){${T?"":"i.forEach(this.__c);o.forEach(this.__c);this.__c(Object.values(p));"}return super.process(i.map(j=>j.some(k=>k.length===0)?[]:j),o,p)}}));registerProcessor('__sac${v}',class extends AudioWorkletProcessor{process(){return !1}})`,V=new Blob([P],{type:"application/javascript; charset=utf-8"}),N=URL.createObjectURL(V);return S.audioWorklet.addModule(N,m).then(()=>{if(a(S))return S;const w=r(S);return w.audioWorklet.addModule(N,m).then(()=>w)}).then(w=>{if(c===null)throw new SyntaxError;try{new c(w,`__sac${v}`)}catch{throw new SyntaxError}}).finally(()=>URL.revokeObjectURL(N))});return C===void 0?l.set(f,new Map([[g,k]])):C.set(g,k),k.then(()=>{const b=h.get(f);b===void 0?h.set(f,new Set([g])):b.add(g)}).finally(()=>{const b=l.get(f);b!==void 0&&b.delete(g)}),k}},ne=(o,t)=>{const e=o.get(t);if(e===void 0)throw new Error("A value with the given key could not be found.");return e},_s=(o,t)=>{const e=Array.from(o).filter(t);if(e.length>1)throw Error("More than one element was found.");if(e.length===0)throw Error("No element was found.");const[n]=e;return o.delete(n),n},Uo=(o,t,e,n)=>{const s=ne(o,t),i=_s(s,r=>r[0]===e&&r[1]===n);return s.size===0&&o.delete(t),i},Mn=o=>ne(qo,o),an=o=>{if(rn.has(o))throw new Error("The AudioNode is already stored.");rn.add(o),Mn(o).forEach(t=>t(!0))},Wo=o=>"port"in o,In=o=>{if(!rn.has(o))throw new Error("The AudioNode is not stored.");rn.delete(o),Mn(o).forEach(t=>t(!1))},Js=(o,t)=>{!Wo(o)&&t.every(e=>e.size===0)&&In(o)},mc=(o,t,e,n,s,i,r,a,c,l,h,u,d)=>{const p=new WeakMap;return(f,g,m,_,C)=>{const{activeInputs:S,passiveInputs:k}=i(g),{outputs:b}=i(f),x=a(f),T=v=>{const M=c(g),A=c(f);if(v){const I=Uo(k,f,m,_);o(S,f,I,!1),!C&&!u(f)&&e(A,M,m,_),d(g)&&an(g)}else{const I=n(S,f,m,_);t(k,_,I,!1),!C&&!u(f)&&s(A,M,m,_);const E=r(g);if(E===0)h(g)&&Js(g,S);else{const F=p.get(g);F!==void 0&&clearTimeout(F),p.set(g,setTimeout(()=>{h(g)&&Js(g,S)},E*1e3))}}};return l(b,[g,m,_],v=>v[0]===g&&v[1]===m&&v[2]===_,!0)?(x.add(T),h(f)?o(S,f,[m,_,T],!0):t(k,_,[f,m,T],!0),!0):!1}},gc=o=>(t,e,[n,s,i],r)=>{const a=t.get(n);a===void 0?t.set(n,new Set([[s,e,i]])):o(a,[s,e,i],c=>c[0]===s&&c[1]===e,r)},yc=o=>(t,e)=>{const n=o(t,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});e.connect(n).connect(t.destination);const s=()=>{e.removeEventListener("ended",s),e.disconnect(n),n.disconnect()};e.addEventListener("ended",s)},_c=o=>(t,e)=>{o(t).add(e)},vc={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",fftSize:2048,maxDecibels:-30,minDecibels:-100,smoothingTimeConstant:.8},bc=(o,t,e,n,s,i)=>class extends o{constructor(a,c){const l=s(a),h={...vc,...c},u=n(l,h),d=i(l)?t():null;super(a,!1,u,d),this._nativeAnalyserNode=u}get fftSize(){return this._nativeAnalyserNode.fftSize}set fftSize(a){this._nativeAnalyserNode.fftSize=a}get frequencyBinCount(){return this._nativeAnalyserNode.frequencyBinCount}get maxDecibels(){return this._nativeAnalyserNode.maxDecibels}set maxDecibels(a){const c=this._nativeAnalyserNode.maxDecibels;if(this._nativeAnalyserNode.maxDecibels=a,!(a>this._nativeAnalyserNode.minDecibels))throw this._nativeAnalyserNode.maxDecibels=c,e()}get minDecibels(){return this._nativeAnalyserNode.minDecibels}set minDecibels(a){const c=this._nativeAnalyserNode.minDecibels;if(this._nativeAnalyserNode.minDecibels=a,!(this._nativeAnalyserNode.maxDecibels>a))throw this._nativeAnalyserNode.minDecibels=c,e()}get smoothingTimeConstant(){return this._nativeAnalyserNode.smoothingTimeConstant}set smoothingTimeConstant(a){this._nativeAnalyserNode.smoothingTimeConstant=a}getByteFrequencyData(a){this._nativeAnalyserNode.getByteFrequencyData(a)}getByteTimeDomainData(a){this._nativeAnalyserNode.getByteTimeDomainData(a)}getFloatFrequencyData(a){this._nativeAnalyserNode.getFloatFrequencyData(a)}getFloatTimeDomainData(a){this._nativeAnalyserNode.getFloatTimeDomainData(a)}},Nt=(o,t)=>o.context===t,xc=(o,t,e)=>()=>{const n=new WeakMap,s=async(i,r)=>{let a=t(i);if(!Nt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,fftSize:a.fftSize,maxDecibels:a.maxDecibels,minDecibels:a.minDecibels,smoothingTimeConstant:a.smoothingTimeConstant};a=o(r,l)}return n.set(r,a),await e(i,r,a),a};return{render(i,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):s(i,r)}}},ss=o=>{try{o.copyToChannel(new Float32Array(1),0,-1)}catch{return!1}return!0},pe=()=>new DOMException("","IndexSizeError"),oi=o=>{o.getChannelData=(t=>e=>{try{return t.call(o,e)}catch(n){throw n.code===12?pe():n}})(o.getChannelData)},wc={numberOfChannels:1},Tc=(o,t,e,n,s,i,r,a)=>{let c=null;return class jo{constructor(h){if(s===null)throw new Error("Missing the native OfflineAudioContext constructor.");const{length:u,numberOfChannels:d,sampleRate:p}={...wc,...h};c===null&&(c=new s(1,1,44100));const f=n!==null&&t(i,i)?new n({length:u,numberOfChannels:d,sampleRate:p}):c.createBuffer(d,u,p);if(f.numberOfChannels===0)throw e();return typeof f.copyFromChannel!="function"?(r(f),oi(f)):t(ss,()=>ss(f))||a(f),o.add(f),f}static[Symbol.hasInstance](h){return h!==null&&typeof h=="object"&&Object.getPrototypeOf(h)===jo.prototype||o.has(h)}}},Ot=-34028234663852886e22,Dt=-Ot,_e=o=>rn.has(o),Cc={buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1},kc=(o,t,e,n,s,i,r,a)=>class extends o{constructor(l,h){const u=i(l),d={...Cc,...h},p=s(u,d),f=r(u),g=f?t():null;super(l,!1,p,g),this._audioBufferSourceNodeRenderer=g,this._isBufferNullified=!1,this._isBufferSet=d.buffer!==null,this._nativeAudioBufferSourceNode=p,this._onended=null,this._playbackRate=e(this,f,p.playbackRate,Dt,Ot)}get buffer(){return this._isBufferNullified?null:this._nativeAudioBufferSourceNode.buffer}set buffer(l){if(this._nativeAudioBufferSourceNode.buffer=l,l!==null){if(this._isBufferSet)throw n();this._isBufferSet=!0}}get loop(){return this._nativeAudioBufferSourceNode.loop}set loop(l){this._nativeAudioBufferSourceNode.loop=l}get loopEnd(){return this._nativeAudioBufferSourceNode.loopEnd}set loopEnd(l){this._nativeAudioBufferSourceNode.loopEnd=l}get loopStart(){return this._nativeAudioBufferSourceNode.loopStart}set loopStart(l){this._nativeAudioBufferSourceNode.loopStart=l}get onended(){return this._onended}set onended(l){const h=typeof l=="function"?a(this,l):null;this._nativeAudioBufferSourceNode.onended=h;const u=this._nativeAudioBufferSourceNode.onended;this._onended=u!==null&&u===h?l:u}get playbackRate(){return this._playbackRate}start(l=0,h=0,u){if(this._nativeAudioBufferSourceNode.start(l,h,u),this._audioBufferSourceNodeRenderer!==null&&(this._audioBufferSourceNodeRenderer.start=u===void 0?[l,h]:[l,h,u]),this.context.state!=="closed"){an(this);const d=()=>{this._nativeAudioBufferSourceNode.removeEventListener("ended",d),_e(this)&&In(this)};this._nativeAudioBufferSourceNode.addEventListener("ended",d)}}stop(l=0){this._nativeAudioBufferSourceNode.stop(l),this._audioBufferSourceNodeRenderer!==null&&(this._audioBufferSourceNodeRenderer.stop=l)}},Ec=(o,t,e,n,s)=>()=>{const i=new WeakMap;let r=null,a=null;const c=async(l,h)=>{let u=e(l);const d=Nt(u,h);if(!d){const p={buffer:u.buffer,channelCount:u.channelCount,channelCountMode:u.channelCountMode,channelInterpretation:u.channelInterpretation,loop:u.loop,loopEnd:u.loopEnd,loopStart:u.loopStart,playbackRate:u.playbackRate.value};u=t(h,p),r!==null&&u.start(...r),a!==null&&u.stop(a)}return i.set(h,u),d?await o(h,l.playbackRate,u.playbackRate):await n(h,l.playbackRate,u.playbackRate),await s(l,h,u),u};return{set start(l){r=l},set stop(l){a=l},render(l,h){const u=i.get(h);return u!==void 0?Promise.resolve(u):c(l,h)}}},Sc=o=>"playbackRate"in o,Ac=o=>"frequency"in o&&"gain"in o,Mc=o=>"offset"in o,Ic=o=>!("frequency"in o)&&"gain"in o,Rc=o=>"detune"in o&&"frequency"in o&&!("gain"in o),Nc=o=>"pan"in o,Ft=o=>ne(Lo,o),Rn=o=>ne(Vo,o),ti=(o,t)=>{const{activeInputs:e}=Ft(o);e.forEach(s=>s.forEach(([i])=>{t.includes(o)||ti(i,[...t,o])}));const n=Sc(o)?[o.playbackRate]:Wo(o)?Array.from(o.parameters.values()):Ac(o)?[o.Q,o.detune,o.frequency,o.gain]:Mc(o)?[o.offset]:Ic(o)?[o.gain]:Rc(o)?[o.detune,o.frequency]:Nc(o)?[o.pan]:[];for(const s of n){const i=Rn(s);i!==void 0&&i.activeInputs.forEach(([r])=>ti(r,t))}_e(o)&&In(o)},$o=o=>{ti(o.destination,[])},Pc=o=>o===void 0||typeof o=="number"||typeof o=="string"&&(o==="balanced"||o==="interactive"||o==="playback"),Dc=(o,t,e,n,s,i,r,a,c)=>class extends o{constructor(h={}){if(c===null)throw new Error("Missing the native AudioContext constructor.");let u;try{u=new c(h)}catch(f){throw f.code===12&&f.message==="sampleRate is not in range"?e():f}if(u===null)throw n();if(!Pc(h.latencyHint))throw new TypeError(`The provided value '${h.latencyHint}' is not a valid enum value of type AudioContextLatencyCategory.`);if(h.sampleRate!==void 0&&u.sampleRate!==h.sampleRate)throw e();super(u,2);const{latencyHint:d}=h,{sampleRate:p}=u;if(this._baseLatency=typeof u.baseLatency=="number"?u.baseLatency:d==="balanced"?512/p:d==="interactive"||d===void 0?256/p:d==="playback"?1024/p:Math.max(2,Math.min(128,Math.round(d*p/128)))*128/p,this._nativeAudioContext=u,c.name==="webkitAudioContext"?(this._nativeGainNode=u.createGain(),this._nativeOscillatorNode=u.createOscillator(),this._nativeGainNode.gain.value=1e-37,this._nativeOscillatorNode.connect(this._nativeGainNode).connect(u.destination),this._nativeOscillatorNode.start()):(this._nativeGainNode=null,this._nativeOscillatorNode=null),this._state=null,u.state==="running"){this._state="suspended";const f=()=>{this._state==="suspended"&&(this._state=null),u.removeEventListener("statechange",f)};u.addEventListener("statechange",f)}}get baseLatency(){return this._baseLatency}get state(){return this._state!==null?this._state:this._nativeAudioContext.state}close(){return this.state==="closed"?this._nativeAudioContext.close().then(()=>{throw t()}):(this._state==="suspended"&&(this._state=null),this._nativeAudioContext.close().then(()=>{this._nativeGainNode!==null&&this._nativeOscillatorNode!==null&&(this._nativeOscillatorNode.stop(),this._nativeGainNode.disconnect(),this._nativeOscillatorNode.disconnect()),$o(this)}))}createMediaElementSource(h){return new s(this,{mediaElement:h})}createMediaStreamDestination(){return new i(this)}createMediaStreamSource(h){return new r(this,{mediaStream:h})}createMediaStreamTrackSource(h){return new a(this,{mediaStreamTrack:h})}resume(){return this._state==="suspended"?new Promise((h,u)=>{const d=()=>{this._nativeAudioContext.removeEventListener("statechange",d),this._nativeAudioContext.state==="running"?h():this.resume().then(h,u)};this._nativeAudioContext.addEventListener("statechange",d)}):this._nativeAudioContext.resume().catch(h=>{throw h===void 0||h.code===15?t():h})}suspend(){return this._nativeAudioContext.suspend().catch(h=>{throw h===void 0?t():h})}},Fc=(o,t,e,n,s,i,r,a)=>class extends o{constructor(l,h){const u=i(l),d=r(u),p=s(u,h,d),f=d?t(a):null;super(l,!1,p,f),this._isNodeOfNativeOfflineAudioContext=d,this._nativeAudioDestinationNode=p}get channelCount(){return this._nativeAudioDestinationNode.channelCount}set channelCount(l){if(this._isNodeOfNativeOfflineAudioContext)throw n();if(l>this._nativeAudioDestinationNode.maxChannelCount)throw e();this._nativeAudioDestinationNode.channelCount=l}get channelCountMode(){return this._nativeAudioDestinationNode.channelCountMode}set channelCountMode(l){if(this._isNodeOfNativeOfflineAudioContext)throw n();this._nativeAudioDestinationNode.channelCountMode=l}get maxChannelCount(){return this._nativeAudioDestinationNode.maxChannelCount}},Bc=o=>{const t=new WeakMap,e=async(n,s)=>{const i=s.destination;return t.set(s,i),await o(n,s,i),i};return{render(n,s){const i=t.get(s);return i!==void 0?Promise.resolve(i):e(n,s)}}},Oc=(o,t,e,n,s,i,r,a)=>(c,l)=>{const h=l.listener,u=()=>{const b=new Float32Array(1),x=t(l,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:9}),T=r(l);let v=!1,M=[0,0,-1,0,1,0],A=[0,0,0];const I=()=>{if(v)return;v=!0;const V=n(l,256,9,0);V.onaudioprocess=({inputBuffer:N})=>{const w=[i(N,b,0),i(N,b,1),i(N,b,2),i(N,b,3),i(N,b,4),i(N,b,5)];w.some((O,z)=>O!==M[z])&&(h.setOrientation(...w),M=w);const q=[i(N,b,6),i(N,b,7),i(N,b,8)];q.some((O,z)=>O!==A[z])&&(h.setPosition(...q),A=q)},x.connect(V)},E=V=>N=>{N!==M[V]&&(M[V]=N,h.setOrientation(...M))},F=V=>N=>{N!==A[V]&&(A[V]=N,h.setPosition(...A))},P=(V,N,w)=>{const q=e(l,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:N});q.connect(x,0,V),q.start(),Object.defineProperty(q.offset,"defaultValue",{get(){return N}});const O=o({context:c},T,q.offset,Dt,Ot);return a(O,"value",z=>()=>z.call(O),z=>j=>{try{z.call(O,j)}catch(R){if(R.code!==9)throw R}I(),T&&w(j)}),O.cancelAndHoldAtTime=(z=>T?()=>{throw s()}:(...j)=>{const R=z.apply(O,j);return I(),R})(O.cancelAndHoldAtTime),O.cancelScheduledValues=(z=>T?()=>{throw s()}:(...j)=>{const R=z.apply(O,j);return I(),R})(O.cancelScheduledValues),O.exponentialRampToValueAtTime=(z=>T?()=>{throw s()}:(...j)=>{const R=z.apply(O,j);return I(),R})(O.exponentialRampToValueAtTime),O.linearRampToValueAtTime=(z=>T?()=>{throw s()}:(...j)=>{const R=z.apply(O,j);return I(),R})(O.linearRampToValueAtTime),O.setTargetAtTime=(z=>T?()=>{throw s()}:(...j)=>{const R=z.apply(O,j);return I(),R})(O.setTargetAtTime),O.setValueAtTime=(z=>T?()=>{throw s()}:(...j)=>{const R=z.apply(O,j);return I(),R})(O.setValueAtTime),O.setValueCurveAtTime=(z=>T?()=>{throw s()}:(...j)=>{const R=z.apply(O,j);return I(),R})(O.setValueCurveAtTime),O};return{forwardX:P(0,0,E(0)),forwardY:P(1,0,E(1)),forwardZ:P(2,-1,E(2)),positionX:P(6,0,F(0)),positionY:P(7,0,F(1)),positionZ:P(8,0,F(2)),upX:P(3,0,E(3)),upY:P(4,1,E(4)),upZ:P(5,0,E(5))}},{forwardX:d,forwardY:p,forwardZ:f,positionX:g,positionY:m,positionZ:_,upX:C,upY:S,upZ:k}=h.forwardX===void 0?u():h;return{get forwardX(){return d},get forwardY(){return p},get forwardZ(){return f},get positionX(){return g},get positionY(){return m},get positionZ(){return _},get upX(){return C},get upY(){return S},get upZ(){return k}}},is=o=>"context"in o,Nn=o=>is(o[0]),Ge=(o,t,e,n)=>{for(const s of o)if(e(s)){if(n)return!1;throw Error("The set contains at least one similar element.")}return o.add(t),!0},ao=(o,t,[e,n],s)=>{Ge(o,[t,e,n],i=>i[0]===t&&i[1]===e,s)},co=(o,[t,e,n],s)=>{const i=o.get(t);i===void 0?o.set(t,new Set([[e,n]])):Ge(i,[e,n],r=>r[0]===e,s)},dn=o=>"inputs"in o,os=(o,t,e,n)=>{if(dn(t)){const s=t.inputs[n];return o.connect(s,e,0),[s,e,0]}return o.connect(t,e,n),[t,e,n]},Go=(o,t,e)=>{for(const n of o)if(n[0]===t&&n[1]===e)return o.delete(n),n;return null},Lc=(o,t,e)=>_s(o,n=>n[0]===t&&n[1]===e),Xo=(o,t)=>{if(!Mn(o).delete(t))throw new Error("Missing the expected event listener.")},Ho=(o,t,e)=>{const n=ne(o,t),s=_s(n,i=>i[0]===e);return n.size===0&&o.delete(t),s},rs=(o,t,e,n)=>{dn(t)?o.disconnect(t.inputs[n],e,0):o.disconnect(t,e,n)},ct=o=>ne(si,o),Cn=o=>ne(ii,o),Ue=o=>Qs.has(o),Jn=o=>!rn.has(o),lo=(o,t)=>new Promise(e=>{if(t!==null)e(!0);else{const n=o.createScriptProcessor(256,1,1),s=o.createGain(),i=o.createBuffer(1,2,44100),r=i.getChannelData(0);r[0]=1,r[1]=1;const a=o.createBufferSource();a.buffer=i,a.loop=!0,a.connect(n).connect(o.destination),a.connect(s),a.disconnect(s),n.onaudioprocess=c=>{const l=c.inputBuffer.getChannelData(0);Array.prototype.some.call(l,h=>h===1)?e(!0):e(!1),a.stop(),n.onaudioprocess=null,a.disconnect(n),n.disconnect(o.destination)},a.start()}}),qs=(o,t)=>{const e=new Map;for(const n of o)for(const s of n){const i=e.get(s);e.set(s,i===void 0?1:i+1)}e.forEach((n,s)=>t(s,n))},as=o=>"context"in o,Vc=o=>{const t=new Map;o.connect=(e=>(n,s=0,i=0)=>{const r=as(n)?e(n,s,i):e(n,s),a=t.get(n);return a===void 0?t.set(n,[{input:i,output:s}]):a.every(c=>c.input!==i||c.output!==s)&&a.push({input:i,output:s}),r})(o.connect.bind(o)),o.disconnect=(e=>(n,s,i)=>{if(e.apply(o),n===void 0)t.clear();else if(typeof n=="number")for(const[r,a]of t){const c=a.filter(l=>l.output!==n);c.length===0?t.delete(r):t.set(r,c)}else if(t.has(n))if(s===void 0)t.delete(n);else{const r=t.get(n);if(r!==void 0){const a=r.filter(c=>c.output!==s&&(c.input!==i||i===void 0));a.length===0?t.delete(n):t.set(n,a)}}for(const[r,a]of t)a.forEach(c=>{as(r)?o.connect(r,c.output,c.input):o.connect(r,c.output)})})(o.disconnect)},qc=(o,t,e,n)=>{const{activeInputs:s,passiveInputs:i}=Rn(t),{outputs:r}=Ft(o),a=Mn(o),c=l=>{const h=ct(o),u=Cn(t);if(l){const d=Ho(i,o,e);ao(s,o,d,!1),!n&&!Ue(o)&&h.connect(u,e)}else{const d=Lc(s,o,e);co(i,d,!1),!n&&!Ue(o)&&h.disconnect(u,e)}};return Ge(r,[t,e],l=>l[0]===t&&l[1]===e,!0)?(a.add(c),_e(o)?ao(s,o,[e,c],!0):co(i,[o,e,c],!0),!0):!1},zc=(o,t,e,n)=>{const{activeInputs:s,passiveInputs:i}=Ft(t),r=Go(s[n],o,e);return r===null?[Uo(i,o,e,n)[2],!1]:[r[2],!0]},Uc=(o,t,e)=>{const{activeInputs:n,passiveInputs:s}=Rn(t),i=Go(n,o,e);return i===null?[Ho(s,o,e)[1],!1]:[i[2],!0]},ri=(o,t,e,n,s)=>{const[i,r]=zc(o,e,n,s);if(i!==null&&(Xo(o,i),r&&!t&&!Ue(o)&&rs(ct(o),ct(e),n,s)),_e(e)){const{activeInputs:a}=Ft(e);Js(e,a)}},ai=(o,t,e,n)=>{const[s,i]=Uc(o,e,n);s!==null&&(Xo(o,s),i&&!t&&!Ue(o)&&ct(o).disconnect(Cn(e),n))},Wc=(o,t)=>{const e=Ft(o),n=[];for(const s of e.outputs)Nn(s)?ri(o,t,...s):ai(o,t,...s),n.push(s[0]);return e.outputs.clear(),n},jc=(o,t,e)=>{const n=Ft(o),s=[];for(const i of n.outputs)i[1]===e&&(Nn(i)?ri(o,t,...i):ai(o,t,...i),s.push(i[0]),n.outputs.delete(i));return s},$c=(o,t,e,n,s)=>{const i=Ft(o);return Array.from(i.outputs).filter(r=>r[0]===e&&(n===void 0||r[1]===n)&&(s===void 0||r[2]===s)).map(r=>(Nn(r)?ri(o,t,...r):ai(o,t,...r),i.outputs.delete(r),r[0]))},Gc=(o,t,e,n,s,i,r,a,c,l,h,u,d,p,f,g)=>class extends l{constructor(_,C,S,k){super(S),this._context=_,this._nativeAudioNode=S;const b=h(_);u(b)&&e(lo,()=>lo(b,g))!==!0&&Vc(S),si.set(this,S),qo.set(this,new Set),_.state!=="closed"&&C&&an(this),o(this,k,S)}get channelCount(){return this._nativeAudioNode.channelCount}set channelCount(_){this._nativeAudioNode.channelCount=_}get channelCountMode(){return this._nativeAudioNode.channelCountMode}set channelCountMode(_){this._nativeAudioNode.channelCountMode=_}get channelInterpretation(){return this._nativeAudioNode.channelInterpretation}set channelInterpretation(_){this._nativeAudioNode.channelInterpretation=_}get context(){return this._context}get numberOfInputs(){return this._nativeAudioNode.numberOfInputs}get numberOfOutputs(){return this._nativeAudioNode.numberOfOutputs}connect(_,C=0,S=0){if(C<0||C>=this._nativeAudioNode.numberOfOutputs)throw s();const k=h(this._context),b=f(k);if(d(_)||p(_))throw i();if(is(_)){const v=ct(_);try{const A=os(this._nativeAudioNode,v,C,S),I=Jn(this);(b||I)&&this._nativeAudioNode.disconnect(...A),this.context.state!=="closed"&&!I&&Jn(_)&&an(_)}catch(A){throw A.code===12?i():A}if(t(this,_,C,S,b)){const A=c([this],_);qs(A,n(b))}return _}const x=Cn(_);if(x.name==="playbackRate"&&x.maxValue===1024)throw r();try{this._nativeAudioNode.connect(x,C),(b||Jn(this))&&this._nativeAudioNode.disconnect(x,C)}catch(v){throw v.code===12?i():v}if(qc(this,_,C,b)){const v=c([this],_);qs(v,n(b))}}disconnect(_,C,S){let k;const b=h(this._context),x=f(b);if(_===void 0)k=Wc(this,x);else if(typeof _=="number"){if(_<0||_>=this.numberOfOutputs)throw s();k=jc(this,x,_)}else{if(C!==void 0&&(C<0||C>=this.numberOfOutputs)||is(_)&&S!==void 0&&(S<0||S>=_.numberOfInputs))throw s();if(k=$c(this,x,_,C,S),k.length===0)throw i()}for(const T of k){const v=c([this],T);qs(v,a)}}},Xc=(o,t,e,n,s,i,r,a,c,l,h,u,d)=>(p,f,g,m=null,_=null)=>{const C=g.value,S=new sc(C),k=f?n(S):null,b={get defaultValue(){return C},get maxValue(){return m===null?g.maxValue:m},get minValue(){return _===null?g.minValue:_},get value(){return g.value},set value(x){g.value=x,b.setValueAtTime(x,p.context.currentTime)},cancelAndHoldAtTime(x){if(typeof g.cancelAndHoldAtTime=="function")k===null&&S.flush(p.context.currentTime),S.add(s(x)),g.cancelAndHoldAtTime(x);else{const T=Array.from(S).pop();k===null&&S.flush(p.context.currentTime),S.add(s(x));const v=Array.from(S).pop();g.cancelScheduledValues(x),T!==v&&v!==void 0&&(v.type==="exponentialRampToValue"?g.exponentialRampToValueAtTime(v.value,v.endTime):v.type==="linearRampToValue"?g.linearRampToValueAtTime(v.value,v.endTime):v.type==="setValue"?g.setValueAtTime(v.value,v.startTime):v.type==="setValueCurve"&&g.setValueCurveAtTime(v.values,v.startTime,v.duration))}return b},cancelScheduledValues(x){return k===null&&S.flush(p.context.currentTime),S.add(i(x)),g.cancelScheduledValues(x),b},exponentialRampToValueAtTime(x,T){if(x===0)throw new RangeError;if(!Number.isFinite(T)||T<0)throw new RangeError;const v=p.context.currentTime;return k===null&&S.flush(v),Array.from(S).length===0&&(S.add(l(C,v)),g.setValueAtTime(C,v)),S.add(r(x,T)),g.exponentialRampToValueAtTime(x,T),b},linearRampToValueAtTime(x,T){const v=p.context.currentTime;return k===null&&S.flush(v),Array.from(S).length===0&&(S.add(l(C,v)),g.setValueAtTime(C,v)),S.add(a(x,T)),g.linearRampToValueAtTime(x,T),b},setTargetAtTime(x,T,v){return k===null&&S.flush(p.context.currentTime),S.add(c(x,T,v)),g.setTargetAtTime(x,T,v),b},setValueAtTime(x,T){return k===null&&S.flush(p.context.currentTime),S.add(l(x,T)),g.setValueAtTime(x,T),b},setValueCurveAtTime(x,T,v){const M=x instanceof Float32Array?x:new Float32Array(x);if(u!==null&&u.name==="webkitAudioContext"){const A=T+v,I=p.context.sampleRate,E=Math.ceil(T*I),F=Math.floor(A*I),P=F-E,V=new Float32Array(P);for(let w=0;w<P;w+=1){const q=(M.length-1)/v*((E+w)/I-T),O=Math.floor(q),z=Math.ceil(q);V[w]=O===z?M[O]:(1-(q-O))*M[O]+(1-(z-q))*M[z]}k===null&&S.flush(p.context.currentTime),S.add(h(V,T,v)),g.setValueCurveAtTime(V,T,v);const N=F/I;N<A&&d(b,V[V.length-1],N),d(b,M[M.length-1],A)}else k===null&&S.flush(p.context.currentTime),S.add(h(M,T,v)),g.setValueCurveAtTime(M,T,v);return b}};return e.set(b,g),t.set(b,p),o(b,k),b},Hc=o=>({replay(t){for(const e of o)if(e.type==="exponentialRampToValue"){const{endTime:n,value:s}=e;t.exponentialRampToValueAtTime(s,n)}else if(e.type==="linearRampToValue"){const{endTime:n,value:s}=e;t.linearRampToValueAtTime(s,n)}else if(e.type==="setTarget"){const{startTime:n,target:s,timeConstant:i}=e;t.setTargetAtTime(s,n,i)}else if(e.type==="setValue"){const{startTime:n,value:s}=e;t.setValueAtTime(s,n)}else if(e.type==="setValueCurve"){const{duration:n,startTime:s,values:i}=e;t.setValueCurveAtTime(i,s,n)}else throw new Error("Can't apply an unknown automation.")}});class Yo{constructor(t){this._map=new Map(t)}get size(){return this._map.size}entries(){return this._map.entries()}forEach(t,e=null){return this._map.forEach((n,s)=>t.call(e,n,s,this))}get(t){return this._map.get(t)}has(t){return this._map.has(t)}keys(){return this._map.keys()}values(){return this._map.values()}}const Yc={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:1,numberOfOutputs:1,parameterData:{},processorOptions:{}},Qc=(o,t,e,n,s,i,r,a,c,l,h,u,d,p)=>class extends t{constructor(g,m,_){var C;const S=a(g),k=c(S),b=h({...Yc,..._});d(b);const x=Zs.get(S),T=x==null?void 0:x.get(m),v=k||S.state!=="closed"?S:(C=r(S))!==null&&C!==void 0?C:S,M=s(v,k?null:g.baseLatency,l,m,T,b),A=k?n(m,b,T):null;super(g,!0,M,A);const I=[];M.parameters.forEach((F,P)=>{const V=e(this,k,F);I.push([P,V])}),this._nativeAudioWorkletNode=M,this._onprocessorerror=null,this._parameters=new Yo(I),k&&o(S,this);const{activeInputs:E}=i(this);u(M,E)}get onprocessorerror(){return this._onprocessorerror}set onprocessorerror(g){const m=typeof g=="function"?p(this,g):null;this._nativeAudioWorkletNode.onprocessorerror=m;const _=this._nativeAudioWorkletNode.onprocessorerror;this._onprocessorerror=_!==null&&_===m?g:_}get parameters(){return this._parameters===null?this._nativeAudioWorkletNode.parameters:this._parameters}get port(){return this._nativeAudioWorkletNode.port}};function cs(o,t,e,n,s){if(typeof o.copyFromChannel=="function")t[e].byteLength===0&&(t[e]=new Float32Array(128)),o.copyFromChannel(t[e],n,s);else{const i=o.getChannelData(n);if(t[e].byteLength===0)t[e]=i.slice(s,s+128);else{const r=new Float32Array(i.buffer,s*Float32Array.BYTES_PER_ELEMENT,128);t[e].set(r)}}}const Qo=(o,t,e,n,s)=>{typeof o.copyToChannel=="function"?t[e].byteLength!==0&&o.copyToChannel(t[e],n,s):t[e].byteLength!==0&&o.getChannelData(n).set(t[e],s)},ls=(o,t)=>{const e=[];for(let n=0;n<o;n+=1){const s=[],i=typeof t=="number"?t:t[n];for(let r=0;r<i;r+=1)s.push(new Float32Array(128));e.push(s)}return e},Zc=(o,t)=>{const e=ne(Ks,o),n=ct(t);return ne(e,n)},Kc=async(o,t,e,n,s,i,r)=>{const a=t===null?Math.ceil(o.context.length/128)*128:t.length,c=n.channelCount*n.numberOfInputs,l=s.reduce((m,_)=>m+_,0),h=l===0?null:e.createBuffer(l,a,e.sampleRate);if(i===void 0)throw new Error("Missing the processor constructor.");const u=Ft(o),d=await Zc(e,o),p=ls(n.numberOfInputs,n.channelCount),f=ls(n.numberOfOutputs,s),g=Array.from(o.parameters.keys()).reduce((m,_)=>({...m,[_]:new Float32Array(128)}),{});for(let m=0;m<a;m+=128){if(n.numberOfInputs>0&&t!==null)for(let _=0;_<n.numberOfInputs;_+=1)for(let C=0;C<n.channelCount;C+=1)cs(t,p[_],C,C,m);i.parameterDescriptors!==void 0&&t!==null&&i.parameterDescriptors.forEach(({name:_},C)=>{cs(t,g,_,c+C,m)});for(let _=0;_<n.numberOfInputs;_+=1)for(let C=0;C<s[_];C+=1)f[_][C].byteLength===0&&(f[_][C]=new Float32Array(128));try{const _=p.map((S,k)=>u.activeInputs[k].size===0?[]:S),C=r(m/e.sampleRate,e.sampleRate,()=>d.process(_,f,g));if(h!==null)for(let S=0,k=0;S<n.numberOfOutputs;S+=1){for(let b=0;b<s[S];b+=1)Qo(h,f[S],b,k+b,m);k+=s[S]}if(!C)break}catch(_){o.dispatchEvent(new ErrorEvent("processorerror",{colno:_.colno,filename:_.filename,lineno:_.lineno,message:_.message}));break}}return h},Jc=(o,t,e,n,s,i,r,a,c,l,h,u,d,p,f,g)=>(m,_,C)=>{const S=new WeakMap;let k=null;const b=async(x,T)=>{let v=h(x),M=null;const A=Nt(v,T),I=Array.isArray(_.outputChannelCount)?_.outputChannelCount:Array.from(_.outputChannelCount);if(u===null){const E=I.reduce((N,w)=>N+w,0),F=s(T,{channelCount:Math.max(1,E),channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:Math.max(1,E)}),P=[];for(let N=0;N<x.numberOfOutputs;N+=1)P.push(n(T,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:I[N]}));const V=r(T,{channelCount:_.channelCount,channelCountMode:_.channelCountMode,channelInterpretation:_.channelInterpretation,gain:1});V.connect=t.bind(null,P),V.disconnect=c.bind(null,P),M=[F,P,V]}else A||(v=new u(T,m));if(S.set(T,M===null?v:M[2]),M!==null){if(k===null){if(C===void 0)throw new Error("Missing the processor constructor.");if(d===null)throw new Error("Missing the native OfflineAudioContext constructor.");const w=x.channelCount*x.numberOfInputs,q=C.parameterDescriptors===void 0?0:C.parameterDescriptors.length,O=w+q;k=Kc(x,O===0?null:await(async()=>{const j=new d(O,Math.ceil(x.context.length/128)*128,T.sampleRate),R=[],G=[];for(let et=0;et<_.numberOfInputs;et+=1)R.push(r(j,{channelCount:_.channelCount,channelCountMode:_.channelCountMode,channelInterpretation:_.channelInterpretation,gain:1})),G.push(s(j,{channelCount:_.channelCount,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:_.channelCount}));const ut=await Promise.all(Array.from(x.parameters.values()).map(async et=>{const yt=i(j,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:et.value});return await p(j,et,yt.offset),yt})),Q=n(j,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:Math.max(1,w+q)});for(let et=0;et<_.numberOfInputs;et+=1){R[et].connect(G[et]);for(let yt=0;yt<_.channelCount;yt+=1)G[et].connect(Q,yt,et*_.channelCount+yt)}for(const[et,yt]of ut.entries())yt.connect(Q,0,w+et),yt.start(0);return Q.connect(j.destination),await Promise.all(R.map(et=>f(x,j,et))),g(j)})(),T,_,I,C,l)}const E=await k,F=e(T,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),[P,V,N]=M;E!==null&&(F.buffer=E,F.start(0)),F.connect(P);for(let w=0,q=0;w<x.numberOfOutputs;w+=1){const O=V[w];for(let z=0;z<I[w];z+=1)P.connect(O,q+z,z);q+=I[w]}return N}if(A)for(const[E,F]of x.parameters.entries())await o(T,F,v.parameters.get(E));else for(const[E,F]of x.parameters.entries())await p(T,F,v.parameters.get(E));return await f(x,T,v),v};return{render(x,T){a(T,x);const v=S.get(T);return v!==void 0?Promise.resolve(v):b(x,T)}}},tl=(o,t,e,n,s,i,r,a,c,l,h,u,d,p,f,g,m,_,C,S)=>class extends f{constructor(b,x){super(b,x),this._nativeContext=b,this._audioWorklet=o===void 0?void 0:{addModule:(T,v)=>o(this,T,v)}}get audioWorklet(){return this._audioWorklet}createAnalyser(){return new t(this)}createBiquadFilter(){return new s(this)}createBuffer(b,x,T){return new e({length:x,numberOfChannels:b,sampleRate:T})}createBufferSource(){return new n(this)}createChannelMerger(b=6){return new i(this,{numberOfInputs:b})}createChannelSplitter(b=6){return new r(this,{numberOfOutputs:b})}createConstantSource(){return new a(this)}createConvolver(){return new c(this)}createDelay(b=1){return new h(this,{maxDelayTime:b})}createDynamicsCompressor(){return new u(this)}createGain(){return new d(this)}createIIRFilter(b,x){return new p(this,{feedback:x,feedforward:b})}createOscillator(){return new g(this)}createPanner(){return new m(this)}createPeriodicWave(b,x,T={disableNormalization:!1}){return new _(this,{...T,imag:x,real:b})}createStereoPanner(){return new C(this)}createWaveShaper(){return new S(this)}decodeAudioData(b,x,T){return l(this._nativeContext,b).then(v=>(typeof x=="function"&&x(v),v),v=>{throw typeof T=="function"&&T(v),v})}},el={Q:1,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",detune:0,frequency:350,gain:0,type:"lowpass"},nl=(o,t,e,n,s,i,r,a)=>class extends o{constructor(l,h){const u=i(l),d={...el,...h},p=s(u,d),f=r(u),g=f?e():null;super(l,!1,p,g),this._Q=t(this,f,p.Q,Dt,Ot),this._detune=t(this,f,p.detune,1200*Math.log2(Dt),-1200*Math.log2(Dt)),this._frequency=t(this,f,p.frequency,l.sampleRate/2,0),this._gain=t(this,f,p.gain,40*Math.log10(Dt),Ot),this._nativeBiquadFilterNode=p,a(this,1)}get detune(){return this._detune}get frequency(){return this._frequency}get gain(){return this._gain}get Q(){return this._Q}get type(){return this._nativeBiquadFilterNode.type}set type(l){this._nativeBiquadFilterNode.type=l}getFrequencyResponse(l,h,u){try{this._nativeBiquadFilterNode.getFrequencyResponse(l,h,u)}catch(d){throw d.code===11?n():d}if(l.length!==h.length||h.length!==u.length)throw n()}},sl=(o,t,e,n,s)=>()=>{const i=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Nt(l,c);if(!h){const u={Q:l.Q.value,channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,detune:l.detune.value,frequency:l.frequency.value,gain:l.gain.value,type:l.type};l=t(c,u)}return i.set(c,l),h?(await o(c,a.Q,l.Q),await o(c,a.detune,l.detune),await o(c,a.frequency,l.frequency),await o(c,a.gain,l.gain)):(await n(c,a.Q,l.Q),await n(c,a.detune,l.detune),await n(c,a.frequency,l.frequency),await n(c,a.gain,l.gain)),await s(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},il=(o,t)=>(e,n)=>{const s=t.get(e);if(s!==void 0)return s;const i=o.get(e);if(i!==void 0)return i;try{const r=n();return r instanceof Promise?(o.set(e,r),r.catch(()=>!1).then(a=>(o.delete(e),t.set(e,a),a))):(t.set(e,r),r)}catch{return t.set(e,!1),!1}},ol={channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:6},rl=(o,t,e,n,s)=>class extends o{constructor(r,a){const c=n(r),l={...ol,...a},h=e(c,l),u=s(c)?t():null;super(r,!1,h,u)}},al=(o,t,e)=>()=>{const n=new WeakMap,s=async(i,r)=>{let a=t(i);if(!Nt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,numberOfInputs:a.numberOfInputs};a=o(r,l)}return n.set(r,a),await e(i,r,a),a};return{render(i,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):s(i,r)}}},cl={channelCount:6,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:6},ll=(o,t,e,n,s,i)=>class extends o{constructor(a,c){const l=n(a),h=i({...cl,...c}),u=e(l,h),d=s(l)?t():null;super(a,!1,u,d)}},hl=(o,t,e)=>()=>{const n=new WeakMap,s=async(i,r)=>{let a=t(i);if(!Nt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,numberOfOutputs:a.numberOfOutputs};a=o(r,l)}return n.set(r,a),await e(i,r,a),a};return{render(i,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):s(i,r)}}},ul=o=>(t,e,n)=>o(e,t,n),dl=o=>(t,e,n=0,s=0)=>{const i=t[n];if(i===void 0)throw o();return as(e)?i.connect(e,0,s):i.connect(e,0)},pl=o=>(t,e)=>{const n=o(t,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),s=t.createBuffer(1,2,44100);return n.buffer=s,n.loop=!0,n.connect(e),n.start(),()=>{n.stop(),n.disconnect(e)}},fl={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",offset:1},ml=(o,t,e,n,s,i,r)=>class extends o{constructor(c,l){const h=s(c),u={...fl,...l},d=n(h,u),p=i(h),f=p?e():null;super(c,!1,d,f),this._constantSourceNodeRenderer=f,this._nativeConstantSourceNode=d,this._offset=t(this,p,d.offset,Dt,Ot),this._onended=null}get offset(){return this._offset}get onended(){return this._onended}set onended(c){const l=typeof c=="function"?r(this,c):null;this._nativeConstantSourceNode.onended=l;const h=this._nativeConstantSourceNode.onended;this._onended=h!==null&&h===l?c:h}start(c=0){if(this._nativeConstantSourceNode.start(c),this._constantSourceNodeRenderer!==null&&(this._constantSourceNodeRenderer.start=c),this.context.state!=="closed"){an(this);const l=()=>{this._nativeConstantSourceNode.removeEventListener("ended",l),_e(this)&&In(this)};this._nativeConstantSourceNode.addEventListener("ended",l)}}stop(c=0){this._nativeConstantSourceNode.stop(c),this._constantSourceNodeRenderer!==null&&(this._constantSourceNodeRenderer.stop=c)}},gl=(o,t,e,n,s)=>()=>{const i=new WeakMap;let r=null,a=null;const c=async(l,h)=>{let u=e(l);const d=Nt(u,h);if(!d){const p={channelCount:u.channelCount,channelCountMode:u.channelCountMode,channelInterpretation:u.channelInterpretation,offset:u.offset.value};u=t(h,p),r!==null&&u.start(r),a!==null&&u.stop(a)}return i.set(h,u),d?await o(h,l.offset,u.offset):await n(h,l.offset,u.offset),await s(l,h,u),u};return{set start(l){r=l},set stop(l){a=l},render(l,h){const u=i.get(h);return u!==void 0?Promise.resolve(u):c(l,h)}}},yl=o=>t=>(o[0]=t,o[0]),_l={buffer:null,channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",disableNormalization:!1},vl=(o,t,e,n,s,i)=>class extends o{constructor(a,c){const l=n(a),h={..._l,...c},u=e(l,h),p=s(l)?t():null;super(a,!1,u,p),this._isBufferNullified=!1,this._nativeConvolverNode=u,h.buffer!==null&&i(this,h.buffer.duration)}get buffer(){return this._isBufferNullified?null:this._nativeConvolverNode.buffer}set buffer(a){if(this._nativeConvolverNode.buffer=a,a===null&&this._nativeConvolverNode.buffer!==null){const c=this._nativeConvolverNode.context;this._nativeConvolverNode.buffer=c.createBuffer(1,1,c.sampleRate),this._isBufferNullified=!0,i(this,0)}else this._isBufferNullified=!1,i(this,this._nativeConvolverNode.buffer===null?0:this._nativeConvolverNode.buffer.duration)}get normalize(){return this._nativeConvolverNode.normalize}set normalize(a){this._nativeConvolverNode.normalize=a}},bl=(o,t,e)=>()=>{const n=new WeakMap,s=async(i,r)=>{let a=t(i);if(!Nt(a,r)){const l={buffer:a.buffer,channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,disableNormalization:!a.normalize};a=o(r,l)}return n.set(r,a),dn(a)?await e(i,r,a.inputs[0]):await e(i,r,a),a};return{render(i,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):s(i,r)}}},xl=(o,t)=>(e,n,s)=>{if(t===null)throw new Error("Missing the native OfflineAudioContext constructor.");try{return new t(e,n,s)}catch(i){throw i.name==="SyntaxError"?o():i}},wl=()=>new DOMException("","DataCloneError"),ho=o=>{const{port1:t,port2:e}=new MessageChannel;return new Promise(n=>{const s=()=>{e.onmessage=null,t.close(),e.close(),n()};e.onmessage=()=>s();try{t.postMessage(o,[o])}catch{}finally{s()}})},Tl=(o,t,e,n,s,i,r,a,c,l,h)=>(u,d)=>{const p=r(u)?u:i(u);if(s.has(d)){const f=e();return Promise.reject(f)}try{s.add(d)}catch{}return t(c,()=>c(p))?p.decodeAudioData(d).then(f=>(ho(d).catch(()=>{}),t(a,()=>a(f))||h(f),o.add(f),f)):new Promise((f,g)=>{const m=async()=>{try{await ho(d)}catch{}},_=C=>{g(C),m()};try{p.decodeAudioData(d,C=>{typeof C.copyFromChannel!="function"&&(l(C),oi(C)),o.add(C),m().then(()=>f(C))},C=>{_(C===null?n():C)})}catch(C){_(C)}})},Cl=(o,t,e,n,s,i,r,a)=>(c,l)=>{const h=t.get(c);if(h===void 0)throw new Error("Missing the expected cycle count.");const u=i(c.context),d=a(u);if(h===l){if(t.delete(c),!d&&r(c)){const p=n(c),{outputs:f}=e(c);for(const g of f)if(Nn(g)){const m=n(g[0]);o(p,m,g[1],g[2])}else{const m=s(g[0]);p.connect(m,g[1])}}}else t.set(c,h-l)},kl={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",delayTime:0,maxDelayTime:1},El=(o,t,e,n,s,i,r)=>class extends o{constructor(c,l){const h=s(c),u={...kl,...l},d=n(h,u),p=i(h),f=p?e(u.maxDelayTime):null;super(c,!1,d,f),this._delayTime=t(this,p,d.delayTime),r(this,u.maxDelayTime)}get delayTime(){return this._delayTime}},Sl=(o,t,e,n,s)=>i=>{const r=new WeakMap,a=async(c,l)=>{let h=e(c);const u=Nt(h,l);if(!u){const d={channelCount:h.channelCount,channelCountMode:h.channelCountMode,channelInterpretation:h.channelInterpretation,delayTime:h.delayTime.value,maxDelayTime:i};h=t(l,d)}return r.set(l,h),u?await o(l,c.delayTime,h.delayTime):await n(l,c.delayTime,h.delayTime),await s(c,l,h),h};return{render(c,l){const h=r.get(l);return h!==void 0?Promise.resolve(h):a(c,l)}}},Al=o=>(t,e,n,s)=>o(t[s],i=>i[0]===e&&i[1]===n),Ml=o=>(t,e)=>{o(t).delete(e)},Il=o=>"delayTime"in o,Rl=(o,t,e)=>function n(s,i){const r=is(i)?i:e(o,i);if(Il(r))return[];if(s[0]===r)return[s];if(s.includes(r))return[];const{outputs:a}=t(r);return Array.from(a).map(c=>n([...s,r],c[0])).reduce((c,l)=>c.concat(l),[])},Hn=(o,t,e)=>{const n=t[e];if(n===void 0)throw o();return n},Nl=o=>(t,e=void 0,n=void 0,s=0)=>e===void 0?t.forEach(i=>i.disconnect()):typeof e=="number"?Hn(o,t,e).disconnect():as(e)?n===void 0?t.forEach(i=>i.disconnect(e)):s===void 0?Hn(o,t,n).disconnect(e,0):Hn(o,t,n).disconnect(e,0,s):n===void 0?t.forEach(i=>i.disconnect(e)):Hn(o,t,n).disconnect(e,0),Pl={attack:.003,channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",knee:30,ratio:12,release:.25,threshold:-24},Dl=(o,t,e,n,s,i,r,a)=>class extends o{constructor(l,h){const u=i(l),d={...Pl,...h},p=n(u,d),f=r(u),g=f?e():null;super(l,!1,p,g),this._attack=t(this,f,p.attack),this._knee=t(this,f,p.knee),this._nativeDynamicsCompressorNode=p,this._ratio=t(this,f,p.ratio),this._release=t(this,f,p.release),this._threshold=t(this,f,p.threshold),a(this,.006)}get attack(){return this._attack}get channelCount(){return this._nativeDynamicsCompressorNode.channelCount}set channelCount(l){const h=this._nativeDynamicsCompressorNode.channelCount;if(this._nativeDynamicsCompressorNode.channelCount=l,l>2)throw this._nativeDynamicsCompressorNode.channelCount=h,s()}get channelCountMode(){return this._nativeDynamicsCompressorNode.channelCountMode}set channelCountMode(l){const h=this._nativeDynamicsCompressorNode.channelCountMode;if(this._nativeDynamicsCompressorNode.channelCountMode=l,l==="max")throw this._nativeDynamicsCompressorNode.channelCountMode=h,s()}get knee(){return this._knee}get ratio(){return this._ratio}get reduction(){return typeof this._nativeDynamicsCompressorNode.reduction.value=="number"?this._nativeDynamicsCompressorNode.reduction.value:this._nativeDynamicsCompressorNode.reduction}get release(){return this._release}get threshold(){return this._threshold}},Fl=(o,t,e,n,s)=>()=>{const i=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Nt(l,c);if(!h){const u={attack:l.attack.value,channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,knee:l.knee.value,ratio:l.ratio.value,release:l.release.value,threshold:l.threshold.value};l=t(c,u)}return i.set(c,l),h?(await o(c,a.attack,l.attack),await o(c,a.knee,l.knee),await o(c,a.ratio,l.ratio),await o(c,a.release,l.release),await o(c,a.threshold,l.threshold)):(await n(c,a.attack,l.attack),await n(c,a.knee,l.knee),await n(c,a.ratio,l.ratio),await n(c,a.release,l.release),await n(c,a.threshold,l.threshold)),await s(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},Bl=()=>new DOMException("","EncodingError"),Ol=o=>t=>new Promise((e,n)=>{if(o===null){n(new SyntaxError);return}const s=o.document.head;if(s===null)n(new SyntaxError);else{const i=o.document.createElement("script"),r=new Blob([t],{type:"application/javascript"}),a=URL.createObjectURL(r),c=o.onerror,l=()=>{o.onerror=c,URL.revokeObjectURL(a)};o.onerror=(h,u,d,p,f)=>{if(u===a||u===o.location.href&&d===1&&p===1)return l(),n(f),!1;if(c!==null)return c(h,u,d,p,f)},i.onerror=()=>{l(),n(new SyntaxError)},i.onload=()=>{l(),e()},i.src=a,i.type="module",s.appendChild(i)}}),Ll=o=>class{constructor(e){this._nativeEventTarget=e,this._listeners=new WeakMap}addEventListener(e,n,s){if(n!==null){let i=this._listeners.get(n);i===void 0&&(i=o(this,n),typeof n=="function"&&this._listeners.set(n,i)),this._nativeEventTarget.addEventListener(e,i,s)}}dispatchEvent(e){return this._nativeEventTarget.dispatchEvent(e)}removeEventListener(e,n,s){const i=n===null?void 0:this._listeners.get(n);this._nativeEventTarget.removeEventListener(e,i===void 0?null:i,s)}},Vl=o=>(t,e,n)=>{Object.defineProperties(o,{currentFrame:{configurable:!0,get(){return Math.round(t*e)}},currentTime:{configurable:!0,get(){return t}}});try{return n()}finally{o!==null&&(delete o.currentFrame,delete o.currentTime)}},ql=o=>async t=>{try{const e=await fetch(t);if(e.ok)return[await e.text(),e.url]}catch{}throw o()},zl={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",gain:1},Ul=(o,t,e,n,s,i)=>class extends o{constructor(a,c){const l=s(a),h={...zl,...c},u=n(l,h),d=i(l),p=d?e():null;super(a,!1,u,p),this._gain=t(this,d,u.gain,Dt,Ot)}get gain(){return this._gain}},Wl=(o,t,e,n,s)=>()=>{const i=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Nt(l,c);if(!h){const u={channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,gain:l.gain.value};l=t(c,u)}return i.set(c,l),h?await o(c,a.gain,l.gain):await n(c,a.gain,l.gain),await s(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},jl=(o,t)=>e=>t(o,e),$l=o=>t=>{const e=o(t);if(e.renderer===null)throw new Error("Missing the renderer of the given AudioNode in the audio graph.");return e.renderer},Gl=o=>t=>{var e;return(e=o.get(t))!==null&&e!==void 0?e:0},Xl=o=>t=>{const e=o(t);if(e.renderer===null)throw new Error("Missing the renderer of the given AudioParam in the audio graph.");return e.renderer},Hl=o=>t=>o.get(t),Tt=()=>new DOMException("","InvalidStateError"),Yl=o=>t=>{const e=o.get(t);if(e===void 0)throw Tt();return e},Ql=(o,t)=>e=>{let n=o.get(e);if(n!==void 0)return n;if(t===null)throw new Error("Missing the native OfflineAudioContext constructor.");return n=new t(1,1,44100),o.set(e,n),n},Zl=o=>t=>{const e=o.get(t);if(e===void 0)throw new Error("The context has no set of AudioWorkletNodes.");return e},vs=()=>new DOMException("","InvalidAccessError"),Kl=o=>{o.getFrequencyResponse=(t=>(e,n,s)=>{if(e.length!==n.length||n.length!==s.length)throw vs();return t.call(o,e,n,s)})(o.getFrequencyResponse)},Jl={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers"},th=(o,t,e,n,s,i)=>class extends o{constructor(a,c){const l=n(a),h=s(l),u={...Jl,...c},d=t(l,h?null:a.baseLatency,u),p=h?e(u.feedback,u.feedforward):null;super(a,!1,d,p),Kl(d),this._nativeIIRFilterNode=d,i(this,1)}getFrequencyResponse(a,c,l){return this._nativeIIRFilterNode.getFrequencyResponse(a,c,l)}},Zo=(o,t,e,n,s,i,r,a,c,l,h)=>{const u=l.length;let d=a;for(let p=0;p<u;p+=1){let f=e[0]*l[p];for(let g=1;g<s;g+=1){const m=d-g&c-1;f+=e[g]*i[m],f-=o[g]*r[m]}for(let g=s;g<n;g+=1)f+=e[g]*i[d-g&c-1];for(let g=s;g<t;g+=1)f-=o[g]*r[d-g&c-1];i[d]=l[p],r[d]=f,d=d+1&c-1,h[p]=f}return d},eh=(o,t,e,n)=>{const s=e instanceof Float64Array?e:new Float64Array(e),i=n instanceof Float64Array?n:new Float64Array(n),r=s.length,a=i.length,c=Math.min(r,a);if(s[0]!==1){for(let f=0;f<r;f+=1)i[f]/=s[0];for(let f=1;f<a;f+=1)s[f]/=s[0]}const l=32,h=new Float32Array(l),u=new Float32Array(l),d=t.createBuffer(o.numberOfChannels,o.length,o.sampleRate),p=o.numberOfChannels;for(let f=0;f<p;f+=1){const g=o.getChannelData(f),m=d.getChannelData(f);h.fill(0),u.fill(0),Zo(s,r,i,a,c,h,u,0,l,g,m)}return d},nh=(o,t,e,n,s)=>(i,r)=>{const a=new WeakMap;let c=null;const l=async(h,u)=>{let d=null,p=t(h);const f=Nt(p,u);if(u.createIIRFilter===void 0?d=o(u,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}):f||(p=u.createIIRFilter(r,i)),a.set(u,d===null?p:d),d!==null){if(c===null){if(e===null)throw new Error("Missing the native OfflineAudioContext constructor.");const m=new e(h.context.destination.channelCount,h.context.length,u.sampleRate);c=(async()=>{await n(h,m,m.destination);const _=await s(m);return eh(_,u,i,r)})()}const g=await c;return d.buffer=g,d.start(0),d}return await n(h,u,p),p};return{render(h,u){const d=a.get(u);return d!==void 0?Promise.resolve(d):l(h,u)}}},sh=(o,t,e,n,s,i)=>r=>(a,c)=>{const l=o.get(a);if(l===void 0){if(!r&&i(a)){const h=n(a),{outputs:u}=e(a);for(const d of u)if(Nn(d)){const p=n(d[0]);t(h,p,d[1],d[2])}else{const p=s(d[0]);h.disconnect(p,d[1])}}o.set(a,c)}else o.set(a,l+c)},ih=(o,t)=>e=>{const n=o.get(e);return t(n)||t(e)},oh=(o,t)=>e=>o.has(e)||t(e),rh=(o,t)=>e=>o.has(e)||t(e),ah=(o,t)=>e=>{const n=o.get(e);return t(n)||t(e)},ch=o=>t=>o!==null&&t instanceof o,lh=o=>t=>o!==null&&typeof o.AudioNode=="function"&&t instanceof o.AudioNode,hh=o=>t=>o!==null&&typeof o.AudioParam=="function"&&t instanceof o.AudioParam,uh=(o,t)=>e=>o(e)||t(e),dh=o=>t=>o!==null&&t instanceof o,ph=o=>o!==null&&o.isSecureContext,fh=(o,t,e,n)=>class extends o{constructor(i,r){const a=e(i),c=t(a,r);if(n(a))throw TypeError();super(i,!0,c,null),this._nativeMediaElementAudioSourceNode=c}get mediaElement(){return this._nativeMediaElementAudioSourceNode.mediaElement}},mh={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers"},gh=(o,t,e,n)=>class extends o{constructor(i,r){const a=e(i);if(n(a))throw new TypeError;const c={...mh,...r},l=t(a,c);super(i,!1,l,null),this._nativeMediaStreamAudioDestinationNode=l}get stream(){return this._nativeMediaStreamAudioDestinationNode.stream}},yh=(o,t,e,n)=>class extends o{constructor(i,r){const a=e(i),c=t(a,r);if(n(a))throw new TypeError;super(i,!0,c,null),this._nativeMediaStreamAudioSourceNode=c}get mediaStream(){return this._nativeMediaStreamAudioSourceNode.mediaStream}},_h=(o,t,e)=>class extends o{constructor(s,i){const r=e(s),a=t(r,i);super(s,!0,a,null)}},vh=(o,t,e,n,s,i)=>class extends e{constructor(a,c){super(a),this._nativeContext=a,ys.set(this,a),n(a)&&s.set(a,new Set),this._destination=new o(this,c),this._listener=t(this,a),this._onstatechange=null}get currentTime(){return this._nativeContext.currentTime}get destination(){return this._destination}get listener(){return this._listener}get onstatechange(){return this._onstatechange}set onstatechange(a){const c=typeof a=="function"?i(this,a):null;this._nativeContext.onstatechange=c;const l=this._nativeContext.onstatechange;this._onstatechange=l!==null&&l===c?a:l}get sampleRate(){return this._nativeContext.sampleRate}get state(){return this._nativeContext.state}},kn=o=>{const t=new Uint32Array([1179011410,40,1163280727,544501094,16,131073,44100,176400,1048580,1635017060,4,0]);try{const e=o.decodeAudioData(t.buffer,()=>{});return e===void 0?!1:(e.catch(()=>{}),!0)}catch{}return!1},bh=(o,t)=>(e,n,s)=>{const i=new Set;return e.connect=(r=>(a,c=0,l=0)=>{const h=i.size===0;if(t(a))return r.call(e,a,c,l),o(i,[a,c,l],u=>u[0]===a&&u[1]===c&&u[2]===l,!0),h&&n(),a;r.call(e,a,c),o(i,[a,c],u=>u[0]===a&&u[1]===c,!0),h&&n()})(e.connect),e.disconnect=(r=>(a,c,l)=>{const h=i.size>0;if(a===void 0)r.apply(e),i.clear();else if(typeof a=="number"){r.call(e,a);for(const d of i)d[1]===a&&i.delete(d)}else{t(a)?r.call(e,a,c,l):r.call(e,a,c);for(const d of i)d[0]===a&&(c===void 0||d[1]===c)&&(l===void 0||d[2]===l)&&i.delete(d)}const u=i.size===0;h&&u&&s()})(e.disconnect),e},lt=(o,t,e)=>{const n=t[e];n!==void 0&&n!==o[e]&&(o[e]=n)},xt=(o,t)=>{lt(o,t,"channelCount"),lt(o,t,"channelCountMode"),lt(o,t,"channelInterpretation")},uo=o=>typeof o.getFloatTimeDomainData=="function",xh=o=>{o.getFloatTimeDomainData=t=>{const e=new Uint8Array(t.length);o.getByteTimeDomainData(e);const n=Math.max(e.length,o.fftSize);for(let s=0;s<n;s+=1)t[s]=(e[s]-128)*.0078125;return t}},wh=(o,t)=>(e,n)=>{const s=e.createAnalyser();if(xt(s,n),!(n.maxDecibels>n.minDecibels))throw t();return lt(s,n,"fftSize"),lt(s,n,"maxDecibels"),lt(s,n,"minDecibels"),lt(s,n,"smoothingTimeConstant"),o(uo,()=>uo(s))||xh(s),s},Th=o=>o===null?null:o.hasOwnProperty("AudioBuffer")?o.AudioBuffer:null,pt=(o,t,e)=>{const n=t[e];n!==void 0&&n!==o[e].value&&(o[e].value=n)},Ch=o=>{o.start=(t=>{let e=!1;return(n=0,s=0,i)=>{if(e)throw Tt();t.call(o,n,s,i),e=!0}})(o.start)},ci=o=>{o.start=(t=>(e=0,n=0,s)=>{if(typeof s=="number"&&s<0||n<0||e<0)throw new RangeError("The parameters can't be negative.");t.call(o,e,n,s)})(o.start)},li=o=>{o.stop=(t=>(e=0)=>{if(e<0)throw new RangeError("The parameter can't be negative.");t.call(o,e)})(o.stop)},kh=(o,t,e,n,s,i,r,a,c,l,h)=>(u,d)=>{const p=u.createBufferSource();return xt(p,d),pt(p,d,"playbackRate"),lt(p,d,"buffer"),lt(p,d,"loop"),lt(p,d,"loopEnd"),lt(p,d,"loopStart"),t(e,()=>e(u))||Ch(p),t(n,()=>n(u))||c(p),t(s,()=>s(u))||l(p,u),t(i,()=>i(u))||ci(p),t(r,()=>r(u))||h(p,u),t(a,()=>a(u))||li(p),o(u,p),p},Eh=o=>o===null?null:o.hasOwnProperty("AudioContext")?o.AudioContext:o.hasOwnProperty("webkitAudioContext")?o.webkitAudioContext:null,Sh=(o,t)=>(e,n,s)=>{const i=e.destination;if(i.channelCount!==n)try{i.channelCount=n}catch{}s&&i.channelCountMode!=="explicit"&&(i.channelCountMode="explicit"),i.maxChannelCount===0&&Object.defineProperty(i,"maxChannelCount",{value:n});const r=o(e,{channelCount:n,channelCountMode:i.channelCountMode,channelInterpretation:i.channelInterpretation,gain:1});return t(r,"channelCount",a=>()=>a.call(r),a=>c=>{a.call(r,c);try{i.channelCount=c}catch(l){if(c>i.maxChannelCount)throw l}}),t(r,"channelCountMode",a=>()=>a.call(r),a=>c=>{a.call(r,c),i.channelCountMode=c}),t(r,"channelInterpretation",a=>()=>a.call(r),a=>c=>{a.call(r,c),i.channelInterpretation=c}),Object.defineProperty(r,"maxChannelCount",{get:()=>i.maxChannelCount}),r.connect(i),r},Ah=o=>o===null?null:o.hasOwnProperty("AudioWorkletNode")?o.AudioWorkletNode:null,Mh=o=>{const{port1:t}=new MessageChannel;try{t.postMessage(o)}finally{t.close()}},Ih=(o,t,e,n,s)=>(i,r,a,c,l,h)=>{if(a!==null)try{const u=new a(i,c,h),d=new Map;let p=null;if(Object.defineProperties(u,{channelCount:{get:()=>h.channelCount,set:()=>{throw o()}},channelCountMode:{get:()=>"explicit",set:()=>{throw o()}},onprocessorerror:{get:()=>p,set:f=>{typeof p=="function"&&u.removeEventListener("processorerror",p),p=typeof f=="function"?f:null,typeof p=="function"&&u.addEventListener("processorerror",p)}}}),u.addEventListener=(f=>(...g)=>{if(g[0]==="processorerror"){const m=typeof g[1]=="function"?g[1]:typeof g[1]=="object"&&g[1]!==null&&typeof g[1].handleEvent=="function"?g[1].handleEvent:null;if(m!==null){const _=d.get(g[1]);_!==void 0?g[1]=_:(g[1]=C=>{C.type==="error"?(Object.defineProperties(C,{type:{value:"processorerror"}}),m(C)):m(new ErrorEvent(g[0],{...C}))},d.set(m,g[1]))}}return f.call(u,"error",g[1],g[2]),f.call(u,...g)})(u.addEventListener),u.removeEventListener=(f=>(...g)=>{if(g[0]==="processorerror"){const m=d.get(g[1]);m!==void 0&&(d.delete(g[1]),g[1]=m)}return f.call(u,"error",g[1],g[2]),f.call(u,g[0],g[1],g[2])})(u.removeEventListener),h.numberOfOutputs!==0){const f=e(i,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});return u.connect(f).connect(i.destination),s(u,()=>f.disconnect(),()=>f.connect(i.destination))}return u}catch(u){throw u.code===11?n():u}if(l===void 0)throw n();return Mh(h),t(i,r,l,h)},Ko=(o,t)=>o===null?512:Math.max(512,Math.min(16384,Math.pow(2,Math.round(Math.log2(o*t))))),Rh=o=>new Promise((t,e)=>{const{port1:n,port2:s}=new MessageChannel;n.onmessage=({data:i})=>{n.close(),s.close(),t(i)},n.onmessageerror=({data:i})=>{n.close(),s.close(),e(i)},s.postMessage(o)}),Nh=async(o,t)=>{const e=await Rh(t);return new o(e)},Ph=(o,t,e,n)=>{let s=Ks.get(o);s===void 0&&(s=new WeakMap,Ks.set(o,s));const i=Nh(e,n);return s.set(t,i),i},Dh=(o,t,e,n,s,i,r,a,c,l,h,u,d)=>(p,f,g,m)=>{if(m.numberOfInputs===0&&m.numberOfOutputs===0)throw c();const _=Array.isArray(m.outputChannelCount)?m.outputChannelCount:Array.from(m.outputChannelCount);if(_.some(L=>L<1))throw c();if(_.length!==m.numberOfOutputs)throw t();if(m.channelCountMode!=="explicit")throw c();const C=m.channelCount*m.numberOfInputs,S=_.reduce((L,$)=>L+$,0),k=g.parameterDescriptors===void 0?0:g.parameterDescriptors.length;if(C+k>6||S>6)throw c();const b=new MessageChannel,x=[],T=[];for(let L=0;L<m.numberOfInputs;L+=1)x.push(r(p,{channelCount:m.channelCount,channelCountMode:m.channelCountMode,channelInterpretation:m.channelInterpretation,gain:1})),T.push(s(p,{channelCount:m.channelCount,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:m.channelCount}));const v=[];if(g.parameterDescriptors!==void 0)for(const{defaultValue:L,maxValue:$,minValue:vt,name:ht}of g.parameterDescriptors){const nt=i(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:m.parameterData[ht]!==void 0?m.parameterData[ht]:L===void 0?0:L});Object.defineProperties(nt.offset,{defaultValue:{get:()=>L===void 0?0:L},maxValue:{get:()=>$===void 0?Dt:$},minValue:{get:()=>vt===void 0?Ot:vt}}),v.push(nt)}const M=n(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:Math.max(1,C+k)}),A=Ko(f,p.sampleRate),I=a(p,A,C+k,Math.max(1,S)),E=s(p,{channelCount:Math.max(1,S),channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:Math.max(1,S)}),F=[];for(let L=0;L<m.numberOfOutputs;L+=1)F.push(n(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:_[L]}));for(let L=0;L<m.numberOfInputs;L+=1){x[L].connect(T[L]);for(let $=0;$<m.channelCount;$+=1)T[L].connect(M,$,L*m.channelCount+$)}const P=new Yo(g.parameterDescriptors===void 0?[]:g.parameterDescriptors.map(({name:L},$)=>{const vt=v[$];return vt.connect(M,0,C+$),vt.start(0),[L,vt.offset]}));M.connect(I);let V=m.channelInterpretation,N=null;const w=m.numberOfOutputs===0?[I]:F,q={get bufferSize(){return A},get channelCount(){return m.channelCount},set channelCount(L){throw e()},get channelCountMode(){return m.channelCountMode},set channelCountMode(L){throw e()},get channelInterpretation(){return V},set channelInterpretation(L){for(const $ of x)$.channelInterpretation=L;V=L},get context(){return I.context},get inputs(){return x},get numberOfInputs(){return m.numberOfInputs},get numberOfOutputs(){return m.numberOfOutputs},get onprocessorerror(){return N},set onprocessorerror(L){typeof N=="function"&&q.removeEventListener("processorerror",N),N=typeof L=="function"?L:null,typeof N=="function"&&q.addEventListener("processorerror",N)},get parameters(){return P},get port(){return b.port2},addEventListener(...L){return I.addEventListener(L[0],L[1],L[2])},connect:o.bind(null,w),disconnect:l.bind(null,w),dispatchEvent(...L){return I.dispatchEvent(L[0])},removeEventListener(...L){return I.removeEventListener(L[0],L[1],L[2])}},O=new Map;b.port1.addEventListener=(L=>(...$)=>{if($[0]==="message"){const vt=typeof $[1]=="function"?$[1]:typeof $[1]=="object"&&$[1]!==null&&typeof $[1].handleEvent=="function"?$[1].handleEvent:null;if(vt!==null){const ht=O.get($[1]);ht!==void 0?$[1]=ht:($[1]=nt=>{h(p.currentTime,p.sampleRate,()=>vt(nt))},O.set(vt,$[1]))}}return L.call(b.port1,$[0],$[1],$[2])})(b.port1.addEventListener),b.port1.removeEventListener=(L=>(...$)=>{if($[0]==="message"){const vt=O.get($[1]);vt!==void 0&&(O.delete($[1]),$[1]=vt)}return L.call(b.port1,$[0],$[1],$[2])})(b.port1.removeEventListener);let z=null;Object.defineProperty(b.port1,"onmessage",{get:()=>z,set:L=>{typeof z=="function"&&b.port1.removeEventListener("message",z),z=typeof L=="function"?L:null,typeof z=="function"&&(b.port1.addEventListener("message",z),b.port1.start())}}),g.prototype.port=b.port1;let j=null;Ph(p,q,g,m).then(L=>j=L);const G=ls(m.numberOfInputs,m.channelCount),ut=ls(m.numberOfOutputs,_),Q=g.parameterDescriptors===void 0?[]:g.parameterDescriptors.reduce((L,{name:$})=>({...L,[$]:new Float32Array(128)}),{});let et=!0;const yt=()=>{m.numberOfOutputs>0&&I.disconnect(E);for(let L=0,$=0;L<m.numberOfOutputs;L+=1){const vt=F[L];for(let ht=0;ht<_[L];ht+=1)E.disconnect(vt,$+ht,ht);$+=_[L]}},U=new Map;I.onaudioprocess=({inputBuffer:L,outputBuffer:$})=>{if(j!==null){const vt=u(q);for(let ht=0;ht<A;ht+=128){for(let nt=0;nt<m.numberOfInputs;nt+=1)for(let dt=0;dt<m.channelCount;dt+=1)cs(L,G[nt],dt,dt,ht);g.parameterDescriptors!==void 0&&g.parameterDescriptors.forEach(({name:nt},dt)=>{cs(L,Q,nt,C+dt,ht)});for(let nt=0;nt<m.numberOfInputs;nt+=1)for(let dt=0;dt<_[nt];dt+=1)ut[nt][dt].byteLength===0&&(ut[nt][dt]=new Float32Array(128));try{const nt=G.map((jt,Ce)=>{if(vt[Ce].size>0)return U.set(Ce,A/128),jt;const Ls=U.get(Ce);return Ls===void 0?[]:(jt.every(Gr=>Gr.every(Xr=>Xr===0))&&(Ls===1?U.delete(Ce):U.set(Ce,Ls-1)),jt)});et=h(p.currentTime+ht/p.sampleRate,p.sampleRate,()=>j.process(nt,ut,Q));for(let jt=0,Ce=0;jt<m.numberOfOutputs;jt+=1){for(let _n=0;_n<_[jt];_n+=1)Qo($,ut[jt],_n,Ce+_n,ht);Ce+=_[jt]}}catch(nt){et=!1,q.dispatchEvent(new ErrorEvent("processorerror",{colno:nt.colno,filename:nt.filename,lineno:nt.lineno,message:nt.message}))}if(!et){for(let nt=0;nt<m.numberOfInputs;nt+=1){x[nt].disconnect(T[nt]);for(let dt=0;dt<m.channelCount;dt+=1)T[ht].disconnect(M,dt,nt*m.channelCount+dt)}if(g.parameterDescriptors!==void 0){const nt=g.parameterDescriptors.length;for(let dt=0;dt<nt;dt+=1){const jt=v[dt];jt.disconnect(M,0,C+dt),jt.stop()}}M.disconnect(I),I.onaudioprocess=null,De?yt():Ze();break}}}};let De=!1;const Fe=r(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0}),Qe=()=>I.connect(Fe).connect(p.destination),Ze=()=>{I.disconnect(Fe),Fe.disconnect()},jr=()=>{if(et){Ze(),m.numberOfOutputs>0&&I.connect(E);for(let L=0,$=0;L<m.numberOfOutputs;L+=1){const vt=F[L];for(let ht=0;ht<_[L];ht+=1)E.connect(vt,$+ht,ht);$+=_[L]}}De=!0},$r=()=>{et&&(Qe(),yt()),De=!1};return Qe(),d(q,jr,$r)},Jo=(o,t)=>{const e=o.createBiquadFilter();return xt(e,t),pt(e,t,"Q"),pt(e,t,"detune"),pt(e,t,"frequency"),pt(e,t,"gain"),lt(e,t,"type"),e},Fh=(o,t)=>(e,n)=>{const s=e.createChannelMerger(n.numberOfInputs);return o!==null&&o.name==="webkitAudioContext"&&t(e,s),xt(s,n),s},Bh=o=>{const t=o.numberOfOutputs;Object.defineProperty(o,"channelCount",{get:()=>t,set:e=>{if(e!==t)throw Tt()}}),Object.defineProperty(o,"channelCountMode",{get:()=>"explicit",set:e=>{if(e!=="explicit")throw Tt()}}),Object.defineProperty(o,"channelInterpretation",{get:()=>"discrete",set:e=>{if(e!=="discrete")throw Tt()}})},Pn=(o,t)=>{const e=o.createChannelSplitter(t.numberOfOutputs);return xt(e,t),Bh(e),e},Oh=(o,t,e,n,s)=>(i,r)=>{if(i.createConstantSource===void 0)return e(i,r);const a=i.createConstantSource();return xt(a,r),pt(a,r,"offset"),t(n,()=>n(i))||ci(a),t(s,()=>s(i))||li(a),o(i,a),a},pn=(o,t)=>(o.connect=t.connect.bind(t),o.disconnect=t.disconnect.bind(t),o),Lh=(o,t,e,n)=>(s,{offset:i,...r})=>{const a=s.createBuffer(1,2,44100),c=t(s,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),l=e(s,{...r,gain:i}),h=a.getChannelData(0);h[0]=1,h[1]=1,c.buffer=a,c.loop=!0;const u={get bufferSize(){},get channelCount(){return l.channelCount},set channelCount(f){l.channelCount=f},get channelCountMode(){return l.channelCountMode},set channelCountMode(f){l.channelCountMode=f},get channelInterpretation(){return l.channelInterpretation},set channelInterpretation(f){l.channelInterpretation=f},get context(){return l.context},get inputs(){return[]},get numberOfInputs(){return c.numberOfInputs},get numberOfOutputs(){return l.numberOfOutputs},get offset(){return l.gain},get onended(){return c.onended},set onended(f){c.onended=f},addEventListener(...f){return c.addEventListener(f[0],f[1],f[2])},dispatchEvent(...f){return c.dispatchEvent(f[0])},removeEventListener(...f){return c.removeEventListener(f[0],f[1],f[2])},start(f=0){c.start.call(c,f)},stop(f=0){c.stop.call(c,f)}},d=()=>c.connect(l),p=()=>c.disconnect(l);return o(s,c),n(pn(u,l),d,p)},Vh=(o,t)=>(e,n)=>{const s=e.createConvolver();if(xt(s,n),n.disableNormalization===s.normalize&&(s.normalize=!n.disableNormalization),lt(s,n,"buffer"),n.channelCount>2||(t(s,"channelCount",i=>()=>i.call(s),i=>r=>{if(r>2)throw o();return i.call(s,r)}),n.channelCountMode==="max"))throw o();return t(s,"channelCountMode",i=>()=>i.call(s),i=>r=>{if(r==="max")throw o();return i.call(s,r)}),s},tr=(o,t)=>{const e=o.createDelay(t.maxDelayTime);return xt(e,t),pt(e,t,"delayTime"),e},qh=o=>(t,e)=>{const n=t.createDynamicsCompressor();if(xt(n,e),e.channelCount>2||e.channelCountMode==="max")throw o();return pt(n,e,"attack"),pt(n,e,"knee"),pt(n,e,"ratio"),pt(n,e,"release"),pt(n,e,"threshold"),n},zt=(o,t)=>{const e=o.createGain();return xt(e,t),pt(e,t,"gain"),e},zh=o=>(t,e,n)=>{if(t.createIIRFilter===void 0)return o(t,e,n);const s=t.createIIRFilter(n.feedforward,n.feedback);return xt(s,n),s};function Uh(o,t){const e=t[0]*t[0]+t[1]*t[1];return[(o[0]*t[0]+o[1]*t[1])/e,(o[1]*t[0]-o[0]*t[1])/e]}function Wh(o,t){return[o[0]*t[0]-o[1]*t[1],o[0]*t[1]+o[1]*t[0]]}function po(o,t){let e=[0,0];for(let n=o.length-1;n>=0;n-=1)e=Wh(e,t),e[0]+=o[n];return e}const jh=(o,t,e,n)=>(s,i,{channelCount:r,channelCountMode:a,channelInterpretation:c,feedback:l,feedforward:h})=>{const u=Ko(i,s.sampleRate),d=l instanceof Float64Array?l:new Float64Array(l),p=h instanceof Float64Array?h:new Float64Array(h),f=d.length,g=p.length,m=Math.min(f,g);if(f===0||f>20)throw n();if(d[0]===0)throw t();if(g===0||g>20)throw n();if(p[0]===0)throw t();if(d[0]!==1){for(let v=0;v<g;v+=1)p[v]/=d[0];for(let v=1;v<f;v+=1)d[v]/=d[0]}const _=e(s,u,r,r);_.channelCount=r,_.channelCountMode=a,_.channelInterpretation=c;const C=32,S=[],k=[],b=[];for(let v=0;v<r;v+=1){S.push(0);const M=new Float32Array(C),A=new Float32Array(C);M.fill(0),A.fill(0),k.push(M),b.push(A)}_.onaudioprocess=v=>{const M=v.inputBuffer,A=v.outputBuffer,I=M.numberOfChannels;for(let E=0;E<I;E+=1){const F=M.getChannelData(E),P=A.getChannelData(E);S[E]=Zo(d,f,p,g,m,k[E],b[E],S[E],C,F,P)}};const x=s.sampleRate/2;return pn({get bufferSize(){return u},get channelCount(){return _.channelCount},set channelCount(v){_.channelCount=v},get channelCountMode(){return _.channelCountMode},set channelCountMode(v){_.channelCountMode=v},get channelInterpretation(){return _.channelInterpretation},set channelInterpretation(v){_.channelInterpretation=v},get context(){return _.context},get inputs(){return[_]},get numberOfInputs(){return _.numberOfInputs},get numberOfOutputs(){return _.numberOfOutputs},addEventListener(...v){return _.addEventListener(v[0],v[1],v[2])},dispatchEvent(...v){return _.dispatchEvent(v[0])},getFrequencyResponse(v,M,A){if(v.length!==M.length||M.length!==A.length)throw o();const I=v.length;for(let E=0;E<I;E+=1){const F=-Math.PI*(v[E]/x),P=[Math.cos(F),Math.sin(F)],V=po(p,P),N=po(d,P),w=Uh(V,N);M[E]=Math.sqrt(w[0]*w[0]+w[1]*w[1]),A[E]=Math.atan2(w[1],w[0])}},removeEventListener(...v){return _.removeEventListener(v[0],v[1],v[2])}},_)},$h=(o,t)=>o.createMediaElementSource(t.mediaElement),Gh=(o,t)=>{const e=o.createMediaStreamDestination();return xt(e,t),e.numberOfOutputs===1&&Object.defineProperty(e,"numberOfOutputs",{get:()=>0}),e},Xh=(o,{mediaStream:t})=>{const e=t.getAudioTracks();e.sort((i,r)=>i.id<r.id?-1:i.id>r.id?1:0);const n=e.slice(0,1),s=o.createMediaStreamSource(new MediaStream(n));return Object.defineProperty(s,"mediaStream",{value:t}),s},Hh=(o,t)=>(e,{mediaStreamTrack:n})=>{if(typeof e.createMediaStreamTrackSource=="function")return e.createMediaStreamTrackSource(n);const s=new MediaStream([n]),i=e.createMediaStreamSource(s);if(n.kind!=="audio")throw o();if(t(e))throw new TypeError;return i},Yh=o=>o===null?null:o.hasOwnProperty("OfflineAudioContext")?o.OfflineAudioContext:o.hasOwnProperty("webkitOfflineAudioContext")?o.webkitOfflineAudioContext:null,Qh=(o,t,e,n,s,i)=>(r,a)=>{const c=r.createOscillator();return xt(c,a),pt(c,a,"detune"),pt(c,a,"frequency"),a.periodicWave!==void 0?c.setPeriodicWave(a.periodicWave):lt(c,a,"type"),t(e,()=>e(r))||ci(c),t(n,()=>n(r))||i(c,r),t(s,()=>s(r))||li(c),o(r,c),c},Zh=o=>(t,e)=>{const n=t.createPanner();return n.orientationX===void 0?o(t,e):(xt(n,e),pt(n,e,"orientationX"),pt(n,e,"orientationY"),pt(n,e,"orientationZ"),pt(n,e,"positionX"),pt(n,e,"positionY"),pt(n,e,"positionZ"),lt(n,e,"coneInnerAngle"),lt(n,e,"coneOuterAngle"),lt(n,e,"coneOuterGain"),lt(n,e,"distanceModel"),lt(n,e,"maxDistance"),lt(n,e,"panningModel"),lt(n,e,"refDistance"),lt(n,e,"rolloffFactor"),n)},Kh=(o,t,e,n,s,i,r,a,c,l)=>(h,{coneInnerAngle:u,coneOuterAngle:d,coneOuterGain:p,distanceModel:f,maxDistance:g,orientationX:m,orientationY:_,orientationZ:C,panningModel:S,positionX:k,positionY:b,positionZ:x,refDistance:T,rolloffFactor:v,...M})=>{const A=h.createPanner();if(M.channelCount>2||M.channelCountMode==="max")throw r();xt(A,M);const I={channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete"},E=e(h,{...I,channelInterpretation:"speakers",numberOfInputs:6}),F=n(h,{...M,gain:1}),P=n(h,{...I,gain:1}),V=n(h,{...I,gain:0}),N=n(h,{...I,gain:0}),w=n(h,{...I,gain:0}),q=n(h,{...I,gain:0}),O=n(h,{...I,gain:0}),z=s(h,256,6,1),j=i(h,{...I,curve:new Float32Array([1,1]),oversample:"none"});let R=[m,_,C],G=[k,b,x];const ut=new Float32Array(1);z.onaudioprocess=({inputBuffer:U})=>{const De=[c(U,ut,0),c(U,ut,1),c(U,ut,2)];De.some((Qe,Ze)=>Qe!==R[Ze])&&(A.setOrientation(...De),R=De);const Fe=[c(U,ut,3),c(U,ut,4),c(U,ut,5)];Fe.some((Qe,Ze)=>Qe!==G[Ze])&&(A.setPosition(...Fe),G=Fe)},Object.defineProperty(V.gain,"defaultValue",{get:()=>0}),Object.defineProperty(N.gain,"defaultValue",{get:()=>0}),Object.defineProperty(w.gain,"defaultValue",{get:()=>0}),Object.defineProperty(q.gain,"defaultValue",{get:()=>0}),Object.defineProperty(O.gain,"defaultValue",{get:()=>0});const Q={get bufferSize(){},get channelCount(){return A.channelCount},set channelCount(U){if(U>2)throw r();F.channelCount=U,A.channelCount=U},get channelCountMode(){return A.channelCountMode},set channelCountMode(U){if(U==="max")throw r();F.channelCountMode=U,A.channelCountMode=U},get channelInterpretation(){return A.channelInterpretation},set channelInterpretation(U){F.channelInterpretation=U,A.channelInterpretation=U},get coneInnerAngle(){return A.coneInnerAngle},set coneInnerAngle(U){A.coneInnerAngle=U},get coneOuterAngle(){return A.coneOuterAngle},set coneOuterAngle(U){A.coneOuterAngle=U},get coneOuterGain(){return A.coneOuterGain},set coneOuterGain(U){if(U<0||U>1)throw t();A.coneOuterGain=U},get context(){return A.context},get distanceModel(){return A.distanceModel},set distanceModel(U){A.distanceModel=U},get inputs(){return[F]},get maxDistance(){return A.maxDistance},set maxDistance(U){if(U<0)throw new RangeError;A.maxDistance=U},get numberOfInputs(){return A.numberOfInputs},get numberOfOutputs(){return A.numberOfOutputs},get orientationX(){return P.gain},get orientationY(){return V.gain},get orientationZ(){return N.gain},get panningModel(){return A.panningModel},set panningModel(U){A.panningModel=U},get positionX(){return w.gain},get positionY(){return q.gain},get positionZ(){return O.gain},get refDistance(){return A.refDistance},set refDistance(U){if(U<0)throw new RangeError;A.refDistance=U},get rolloffFactor(){return A.rolloffFactor},set rolloffFactor(U){if(U<0)throw new RangeError;A.rolloffFactor=U},addEventListener(...U){return F.addEventListener(U[0],U[1],U[2])},dispatchEvent(...U){return F.dispatchEvent(U[0])},removeEventListener(...U){return F.removeEventListener(U[0],U[1],U[2])}};u!==Q.coneInnerAngle&&(Q.coneInnerAngle=u),d!==Q.coneOuterAngle&&(Q.coneOuterAngle=d),p!==Q.coneOuterGain&&(Q.coneOuterGain=p),f!==Q.distanceModel&&(Q.distanceModel=f),g!==Q.maxDistance&&(Q.maxDistance=g),m!==Q.orientationX.value&&(Q.orientationX.value=m),_!==Q.orientationY.value&&(Q.orientationY.value=_),C!==Q.orientationZ.value&&(Q.orientationZ.value=C),S!==Q.panningModel&&(Q.panningModel=S),k!==Q.positionX.value&&(Q.positionX.value=k),b!==Q.positionY.value&&(Q.positionY.value=b),x!==Q.positionZ.value&&(Q.positionZ.value=x),T!==Q.refDistance&&(Q.refDistance=T),v!==Q.rolloffFactor&&(Q.rolloffFactor=v),(R[0]!==1||R[1]!==0||R[2]!==0)&&A.setOrientation(...R),(G[0]!==0||G[1]!==0||G[2]!==0)&&A.setPosition(...G);const et=()=>{F.connect(A),o(F,j,0,0),j.connect(P).connect(E,0,0),j.connect(V).connect(E,0,1),j.connect(N).connect(E,0,2),j.connect(w).connect(E,0,3),j.connect(q).connect(E,0,4),j.connect(O).connect(E,0,5),E.connect(z).connect(h.destination)},yt=()=>{F.disconnect(A),a(F,j,0,0),j.disconnect(P),P.disconnect(E),j.disconnect(V),V.disconnect(E),j.disconnect(N),N.disconnect(E),j.disconnect(w),w.disconnect(E),j.disconnect(q),q.disconnect(E),j.disconnect(O),O.disconnect(E),E.disconnect(z),z.disconnect(h.destination)};return l(pn(Q,A),et,yt)},Jh=o=>(t,{disableNormalization:e,imag:n,real:s})=>{const i=n instanceof Float32Array?n:new Float32Array(n),r=s instanceof Float32Array?s:new Float32Array(s),a=t.createPeriodicWave(r,i,{disableNormalization:e});if(Array.from(n).length<2)throw o();return a},Dn=(o,t,e,n)=>o.createScriptProcessor(t,e,n),tu=(o,t)=>(e,n)=>{const s=n.channelCountMode;if(s==="clamped-max")throw t();if(e.createStereoPanner===void 0)return o(e,n);const i=e.createStereoPanner();return xt(i,n),pt(i,n,"pan"),Object.defineProperty(i,"channelCountMode",{get:()=>s,set:r=>{if(r!==s)throw t()}}),i},eu=(o,t,e,n,s,i)=>{const a=new Float32Array([1,1]),c=Math.PI/2,l={channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete"},h={...l,oversample:"none"},u=(f,g,m,_)=>{const C=new Float32Array(16385),S=new Float32Array(16385);for(let M=0;M<16385;M+=1){const A=M/16384*c;C[M]=Math.cos(A),S[M]=Math.sin(A)}const k=e(f,{...l,gain:0}),b=n(f,{...h,curve:C}),x=n(f,{...h,curve:a}),T=e(f,{...l,gain:0}),v=n(f,{...h,curve:S});return{connectGraph(){g.connect(k),g.connect(x.inputs===void 0?x:x.inputs[0]),g.connect(T),x.connect(m),m.connect(b.inputs===void 0?b:b.inputs[0]),m.connect(v.inputs===void 0?v:v.inputs[0]),b.connect(k.gain),v.connect(T.gain),k.connect(_,0,0),T.connect(_,0,1)},disconnectGraph(){g.disconnect(k),g.disconnect(x.inputs===void 0?x:x.inputs[0]),g.disconnect(T),x.disconnect(m),m.disconnect(b.inputs===void 0?b:b.inputs[0]),m.disconnect(v.inputs===void 0?v:v.inputs[0]),b.disconnect(k.gain),v.disconnect(T.gain),k.disconnect(_,0,0),T.disconnect(_,0,1)}}},d=(f,g,m,_)=>{const C=new Float32Array(16385),S=new Float32Array(16385),k=new Float32Array(16385),b=new Float32Array(16385),x=Math.floor(16385/2);for(let w=0;w<16385;w+=1)if(w>x){const q=(w-x)/(16384-x)*c;C[w]=Math.cos(q),S[w]=Math.sin(q),k[w]=0,b[w]=1}else{const q=w/(16384-x)*c;C[w]=1,S[w]=0,k[w]=Math.cos(q),b[w]=Math.sin(q)}const T=t(f,{channelCount:2,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:2}),v=e(f,{...l,gain:0}),M=n(f,{...h,curve:C}),A=e(f,{...l,gain:0}),I=n(f,{...h,curve:S}),E=n(f,{...h,curve:a}),F=e(f,{...l,gain:0}),P=n(f,{...h,curve:k}),V=e(f,{...l,gain:0}),N=n(f,{...h,curve:b});return{connectGraph(){g.connect(T),g.connect(E.inputs===void 0?E:E.inputs[0]),T.connect(v,0),T.connect(A,0),T.connect(F,1),T.connect(V,1),E.connect(m),m.connect(M.inputs===void 0?M:M.inputs[0]),m.connect(I.inputs===void 0?I:I.inputs[0]),m.connect(P.inputs===void 0?P:P.inputs[0]),m.connect(N.inputs===void 0?N:N.inputs[0]),M.connect(v.gain),I.connect(A.gain),P.connect(F.gain),N.connect(V.gain),v.connect(_,0,0),F.connect(_,0,0),A.connect(_,0,1),V.connect(_,0,1)},disconnectGraph(){g.disconnect(T),g.disconnect(E.inputs===void 0?E:E.inputs[0]),T.disconnect(v,0),T.disconnect(A,0),T.disconnect(F,1),T.disconnect(V,1),E.disconnect(m),m.disconnect(M.inputs===void 0?M:M.inputs[0]),m.disconnect(I.inputs===void 0?I:I.inputs[0]),m.disconnect(P.inputs===void 0?P:P.inputs[0]),m.disconnect(N.inputs===void 0?N:N.inputs[0]),M.disconnect(v.gain),I.disconnect(A.gain),P.disconnect(F.gain),N.disconnect(V.gain),v.disconnect(_,0,0),F.disconnect(_,0,0),A.disconnect(_,0,1),V.disconnect(_,0,1)}}},p=(f,g,m,_,C)=>{if(g===1)return u(f,m,_,C);if(g===2)return d(f,m,_,C);throw s()};return(f,{channelCount:g,channelCountMode:m,pan:_,...C})=>{if(m==="max")throw s();const S=o(f,{...C,channelCount:1,channelCountMode:m,numberOfInputs:2}),k=e(f,{...C,channelCount:g,channelCountMode:m,gain:1}),b=e(f,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:_});let{connectGraph:x,disconnectGraph:T}=p(f,g,k,b,S);Object.defineProperty(b.gain,"defaultValue",{get:()=>0}),Object.defineProperty(b.gain,"maxValue",{get:()=>1}),Object.defineProperty(b.gain,"minValue",{get:()=>-1});const v={get bufferSize(){},get channelCount(){return k.channelCount},set channelCount(E){k.channelCount!==E&&(M&&T(),{connectGraph:x,disconnectGraph:T}=p(f,E,k,b,S),M&&x()),k.channelCount=E},get channelCountMode(){return k.channelCountMode},set channelCountMode(E){if(E==="clamped-max"||E==="max")throw s();k.channelCountMode=E},get channelInterpretation(){return k.channelInterpretation},set channelInterpretation(E){k.channelInterpretation=E},get context(){return k.context},get inputs(){return[k]},get numberOfInputs(){return k.numberOfInputs},get numberOfOutputs(){return k.numberOfOutputs},get pan(){return b.gain},addEventListener(...E){return k.addEventListener(E[0],E[1],E[2])},dispatchEvent(...E){return k.dispatchEvent(E[0])},removeEventListener(...E){return k.removeEventListener(E[0],E[1],E[2])}};let M=!1;const A=()=>{x(),M=!0},I=()=>{T(),M=!1};return i(pn(v,S),A,I)}},nu=(o,t,e,n,s,i,r)=>(a,c)=>{const l=a.createWaveShaper();if(i!==null&&i.name==="webkitAudioContext"&&a.createGain().gain.automationRate===void 0)return e(a,c);xt(l,c);const h=c.curve===null||c.curve instanceof Float32Array?c.curve:new Float32Array(c.curve);if(h!==null&&h.length<2)throw t();lt(l,{curve:h},"curve"),lt(l,c,"oversample");let u=null,d=!1;return r(l,"curve",g=>()=>g.call(l),g=>m=>(g.call(l,m),d&&(n(m)&&u===null?u=o(a,l):!n(m)&&u!==null&&(u(),u=null)),m)),s(l,()=>{d=!0,n(l.curve)&&(u=o(a,l))},()=>{d=!1,u!==null&&(u(),u=null)})},su=(o,t,e,n,s)=>(i,{curve:r,oversample:a,...c})=>{const l=i.createWaveShaper(),h=i.createWaveShaper();xt(l,c),xt(h,c);const u=e(i,{...c,gain:1}),d=e(i,{...c,gain:-1}),p=e(i,{...c,gain:1}),f=e(i,{...c,gain:-1});let g=null,m=!1,_=null;const C={get bufferSize(){},get channelCount(){return l.channelCount},set channelCount(b){u.channelCount=b,d.channelCount=b,l.channelCount=b,p.channelCount=b,h.channelCount=b,f.channelCount=b},get channelCountMode(){return l.channelCountMode},set channelCountMode(b){u.channelCountMode=b,d.channelCountMode=b,l.channelCountMode=b,p.channelCountMode=b,h.channelCountMode=b,f.channelCountMode=b},get channelInterpretation(){return l.channelInterpretation},set channelInterpretation(b){u.channelInterpretation=b,d.channelInterpretation=b,l.channelInterpretation=b,p.channelInterpretation=b,h.channelInterpretation=b,f.channelInterpretation=b},get context(){return l.context},get curve(){return _},set curve(b){if(b!==null&&b.length<2)throw t();if(b===null)l.curve=b,h.curve=b;else{const x=b.length,T=new Float32Array(x+2-x%2),v=new Float32Array(x+2-x%2);T[0]=b[0],v[0]=-b[x-1];const M=Math.ceil((x+1)/2),A=(x+1)/2-1;for(let I=1;I<M;I+=1){const E=I/M*A,F=Math.floor(E),P=Math.ceil(E);T[I]=F===P?b[F]:(1-(E-F))*b[F]+(1-(P-E))*b[P],v[I]=F===P?-b[x-1-F]:-((1-(E-F))*b[x-1-F])-(1-(P-E))*b[x-1-P]}T[M]=x%2===1?b[M-1]:(b[M-2]+b[M-1])/2,l.curve=T,h.curve=v}_=b,m&&(n(_)&&g===null?g=o(i,u):g!==null&&(g(),g=null))},get inputs(){return[u]},get numberOfInputs(){return l.numberOfInputs},get numberOfOutputs(){return l.numberOfOutputs},get oversample(){return l.oversample},set oversample(b){l.oversample=b,h.oversample=b},addEventListener(...b){return u.addEventListener(b[0],b[1],b[2])},dispatchEvent(...b){return u.dispatchEvent(b[0])},removeEventListener(...b){return u.removeEventListener(b[0],b[1],b[2])}};r!==null&&(C.curve=r instanceof Float32Array?r:new Float32Array(r)),a!==C.oversample&&(C.oversample=a);const S=()=>{u.connect(l).connect(p),u.connect(d).connect(h).connect(f).connect(p),m=!0,n(_)&&(g=o(i,u))},k=()=>{u.disconnect(l),l.disconnect(p),u.disconnect(d),d.disconnect(h),h.disconnect(f),f.disconnect(p),m=!1,g!==null&&(g(),g=null)};return s(pn(C,p),S,k)},Bt=()=>new DOMException("","NotSupportedError"),iu={numberOfChannels:1},ou=(o,t,e,n,s)=>class extends o{constructor(r,a,c){let l;if(typeof r=="number"&&a!==void 0&&c!==void 0)l={length:a,numberOfChannels:r,sampleRate:c};else if(typeof r=="object")l=r;else throw new Error("The given parameters are not valid.");const{length:h,numberOfChannels:u,sampleRate:d}={...iu,...l},p=n(u,h,d);t(kn,()=>kn(p))||p.addEventListener("statechange",(()=>{let f=0;const g=m=>{this._state==="running"&&(f>0?(p.removeEventListener("statechange",g),m.stopImmediatePropagation(),this._waitForThePromiseToSettle(m)):f+=1)};return g})()),super(p,u),this._length=h,this._nativeOfflineAudioContext=p,this._state=null}get length(){return this._nativeOfflineAudioContext.length===void 0?this._length:this._nativeOfflineAudioContext.length}get state(){return this._state===null?this._nativeOfflineAudioContext.state:this._state}startRendering(){return this._state==="running"?Promise.reject(e()):(this._state="running",s(this.destination,this._nativeOfflineAudioContext).finally(()=>{this._state=null,$o(this)}))}_waitForThePromiseToSettle(r){this._state===null?this._nativeOfflineAudioContext.dispatchEvent(r):setTimeout(()=>this._waitForThePromiseToSettle(r))}},ru={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",detune:0,frequency:440,periodicWave:void 0,type:"sine"},au=(o,t,e,n,s,i,r)=>class extends o{constructor(c,l){const h=s(c),u={...ru,...l},d=e(h,u),p=i(h),f=p?n():null,g=c.sampleRate/2;super(c,!1,d,f),this._detune=t(this,p,d.detune,153600,-153600),this._frequency=t(this,p,d.frequency,g,-g),this._nativeOscillatorNode=d,this._onended=null,this._oscillatorNodeRenderer=f,this._oscillatorNodeRenderer!==null&&u.periodicWave!==void 0&&(this._oscillatorNodeRenderer.periodicWave=u.periodicWave)}get detune(){return this._detune}get frequency(){return this._frequency}get onended(){return this._onended}set onended(c){const l=typeof c=="function"?r(this,c):null;this._nativeOscillatorNode.onended=l;const h=this._nativeOscillatorNode.onended;this._onended=h!==null&&h===l?c:h}get type(){return this._nativeOscillatorNode.type}set type(c){this._nativeOscillatorNode.type=c,this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.periodicWave=null)}setPeriodicWave(c){this._nativeOscillatorNode.setPeriodicWave(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.periodicWave=c)}start(c=0){if(this._nativeOscillatorNode.start(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.start=c),this.context.state!=="closed"){an(this);const l=()=>{this._nativeOscillatorNode.removeEventListener("ended",l),_e(this)&&In(this)};this._nativeOscillatorNode.addEventListener("ended",l)}}stop(c=0){this._nativeOscillatorNode.stop(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.stop=c)}},cu=(o,t,e,n,s)=>()=>{const i=new WeakMap;let r=null,a=null,c=null;const l=async(h,u)=>{let d=e(h);const p=Nt(d,u);if(!p){const f={channelCount:d.channelCount,channelCountMode:d.channelCountMode,channelInterpretation:d.channelInterpretation,detune:d.detune.value,frequency:d.frequency.value,periodicWave:r===null?void 0:r,type:d.type};d=t(u,f),a!==null&&d.start(a),c!==null&&d.stop(c)}return i.set(u,d),p?(await o(u,h.detune,d.detune),await o(u,h.frequency,d.frequency)):(await n(u,h.detune,d.detune),await n(u,h.frequency,d.frequency)),await s(h,u,d),d};return{set periodicWave(h){r=h},set start(h){a=h},set stop(h){c=h},render(h,u){const d=i.get(u);return d!==void 0?Promise.resolve(d):l(h,u)}}},lu={channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",coneInnerAngle:360,coneOuterAngle:360,coneOuterGain:0,distanceModel:"inverse",maxDistance:1e4,orientationX:1,orientationY:0,orientationZ:0,panningModel:"equalpower",positionX:0,positionY:0,positionZ:0,refDistance:1,rolloffFactor:1},hu=(o,t,e,n,s,i,r)=>class extends o{constructor(c,l){const h=s(c),u={...lu,...l},d=e(h,u),p=i(h),f=p?n():null;super(c,!1,d,f),this._nativePannerNode=d,this._orientationX=t(this,p,d.orientationX,Dt,Ot),this._orientationY=t(this,p,d.orientationY,Dt,Ot),this._orientationZ=t(this,p,d.orientationZ,Dt,Ot),this._positionX=t(this,p,d.positionX,Dt,Ot),this._positionY=t(this,p,d.positionY,Dt,Ot),this._positionZ=t(this,p,d.positionZ,Dt,Ot),r(this,1)}get coneInnerAngle(){return this._nativePannerNode.coneInnerAngle}set coneInnerAngle(c){this._nativePannerNode.coneInnerAngle=c}get coneOuterAngle(){return this._nativePannerNode.coneOuterAngle}set coneOuterAngle(c){this._nativePannerNode.coneOuterAngle=c}get coneOuterGain(){return this._nativePannerNode.coneOuterGain}set coneOuterGain(c){this._nativePannerNode.coneOuterGain=c}get distanceModel(){return this._nativePannerNode.distanceModel}set distanceModel(c){this._nativePannerNode.distanceModel=c}get maxDistance(){return this._nativePannerNode.maxDistance}set maxDistance(c){this._nativePannerNode.maxDistance=c}get orientationX(){return this._orientationX}get orientationY(){return this._orientationY}get orientationZ(){return this._orientationZ}get panningModel(){return this._nativePannerNode.panningModel}set panningModel(c){this._nativePannerNode.panningModel=c}get positionX(){return this._positionX}get positionY(){return this._positionY}get positionZ(){return this._positionZ}get refDistance(){return this._nativePannerNode.refDistance}set refDistance(c){this._nativePannerNode.refDistance=c}get rolloffFactor(){return this._nativePannerNode.rolloffFactor}set rolloffFactor(c){this._nativePannerNode.rolloffFactor=c}},uu=(o,t,e,n,s,i,r,a,c,l)=>()=>{const h=new WeakMap;let u=null;const d=async(p,f)=>{let g=null,m=i(p);const _={channelCount:m.channelCount,channelCountMode:m.channelCountMode,channelInterpretation:m.channelInterpretation},C={..._,coneInnerAngle:m.coneInnerAngle,coneOuterAngle:m.coneOuterAngle,coneOuterGain:m.coneOuterGain,distanceModel:m.distanceModel,maxDistance:m.maxDistance,panningModel:m.panningModel,refDistance:m.refDistance,rolloffFactor:m.rolloffFactor},S=Nt(m,f);if("bufferSize"in m)g=n(f,{..._,gain:1});else if(!S){const k={...C,orientationX:m.orientationX.value,orientationY:m.orientationY.value,orientationZ:m.orientationZ.value,positionX:m.positionX.value,positionY:m.positionY.value,positionZ:m.positionZ.value};m=s(f,k)}if(h.set(f,g===null?m:g),g!==null){if(u===null){if(r===null)throw new Error("Missing the native OfflineAudioContext constructor.");const I=new r(6,p.context.length,f.sampleRate),E=t(I,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:6});E.connect(I.destination),u=(async()=>{const F=await Promise.all([p.orientationX,p.orientationY,p.orientationZ,p.positionX,p.positionY,p.positionZ].map(async(P,V)=>{const N=e(I,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:V===0?1:0});return await a(I,P,N.offset),N}));for(let P=0;P<6;P+=1)F[P].connect(E,0,P),F[P].start(0);return l(I)})()}const k=await u,b=n(f,{..._,gain:1});await c(p,f,b);const x=[];for(let I=0;I<k.numberOfChannels;I+=1)x.push(k.getChannelData(I));let T=[x[0][0],x[1][0],x[2][0]],v=[x[3][0],x[4][0],x[5][0]],M=n(f,{..._,gain:1}),A=s(f,{...C,orientationX:T[0],orientationY:T[1],orientationZ:T[2],positionX:v[0],positionY:v[1],positionZ:v[2]});b.connect(M).connect(A.inputs[0]),A.connect(g);for(let I=128;I<k.length;I+=128){const E=[x[0][I],x[1][I],x[2][I]],F=[x[3][I],x[4][I],x[5][I]];if(E.some((P,V)=>P!==T[V])||F.some((P,V)=>P!==v[V])){T=E,v=F;const P=I/f.sampleRate;M.gain.setValueAtTime(0,P),M=n(f,{..._,gain:0}),A=s(f,{...C,orientationX:T[0],orientationY:T[1],orientationZ:T[2],positionX:v[0],positionY:v[1],positionZ:v[2]}),M.gain.setValueAtTime(1,P),b.connect(M).connect(A.inputs[0]),A.connect(g)}}return g}return S?(await o(f,p.orientationX,m.orientationX),await o(f,p.orientationY,m.orientationY),await o(f,p.orientationZ,m.orientationZ),await o(f,p.positionX,m.positionX),await o(f,p.positionY,m.positionY),await o(f,p.positionZ,m.positionZ)):(await a(f,p.orientationX,m.orientationX),await a(f,p.orientationY,m.orientationY),await a(f,p.orientationZ,m.orientationZ),await a(f,p.positionX,m.positionX),await a(f,p.positionY,m.positionY),await a(f,p.positionZ,m.positionZ)),dn(m)?await c(p,f,m.inputs[0]):await c(p,f,m),m};return{render(p,f){const g=h.get(f);return g!==void 0?Promise.resolve(g):d(p,f)}}},du={disableNormalization:!1},pu=(o,t,e,n)=>class er{constructor(i,r){const a=t(i),c=n({...du,...r}),l=o(a,c);return e.add(l),l}static[Symbol.hasInstance](i){return i!==null&&typeof i=="object"&&Object.getPrototypeOf(i)===er.prototype||e.has(i)}},fu=(o,t)=>(e,n,s)=>(o(n).replay(s),t(n,e,s)),mu=(o,t,e)=>async(n,s,i)=>{const r=o(n);await Promise.all(r.activeInputs.map((a,c)=>Array.from(a).map(async([l,h])=>{const d=await t(l).render(l,s),p=n.context.destination;!e(l)&&(n!==p||!e(n))&&d.connect(i,h,c)})).reduce((a,c)=>[...a,...c],[]))},gu=(o,t,e)=>async(n,s,i)=>{const r=t(n);await Promise.all(Array.from(r.activeInputs).map(async([a,c])=>{const h=await o(a).render(a,s);e(a)||h.connect(i,c)}))},yu=(o,t,e,n)=>s=>o(kn,()=>kn(s))?Promise.resolve(o(n,n)).then(i=>{if(!i){const r=e(s,512,0,1);s.oncomplete=()=>{r.onaudioprocess=null,r.disconnect()},r.onaudioprocess=()=>s.currentTime,r.connect(s.destination)}return s.startRendering()}):new Promise(i=>{const r=t(s,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});s.oncomplete=a=>{r.disconnect(),i(a.renderedBuffer)},r.connect(s.destination),s.startRendering()}),_u=o=>(t,e)=>{o.set(t,e)},vu=o=>(t,e)=>o.set(t,e),bu=(o,t,e,n,s,i,r,a)=>(c,l)=>e(c).render(c,l).then(()=>Promise.all(Array.from(n(l)).map(h=>e(h).render(h,l)))).then(()=>s(l)).then(h=>(typeof h.copyFromChannel!="function"?(r(h),oi(h)):t(i,()=>i(h))||a(h),o.add(h),h)),xu={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",pan:0},wu=(o,t,e,n,s,i)=>class extends o{constructor(a,c){const l=s(a),h={...xu,...c},u=e(l,h),d=i(l),p=d?n():null;super(a,!1,u,p),this._pan=t(this,d,u.pan)}get pan(){return this._pan}},Tu=(o,t,e,n,s)=>()=>{const i=new WeakMap,r=async(a,c)=>{let l=e(a);const h=Nt(l,c);if(!h){const u={channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,pan:l.pan.value};l=t(c,u)}return i.set(c,l),h?await o(c,a.pan,l.pan):await n(c,a.pan,l.pan),dn(l)?await s(a,c,l.inputs[0]):await s(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},Cu=o=>()=>{if(o===null)return!1;try{new o({length:1,sampleRate:44100})}catch{return!1}return!0},ku=(o,t)=>async()=>{if(o===null)return!0;if(t===null)return!1;const e=new Blob(['class A extends AudioWorkletProcessor{process(i){this.port.postMessage(i,[i[0][0].buffer])}}registerProcessor("a",A)'],{type:"application/javascript; charset=utf-8"}),n=new t(1,128,44100),s=URL.createObjectURL(e);let i=!1,r=!1;try{await n.audioWorklet.addModule(s);const a=new o(n,"a",{numberOfOutputs:0}),c=n.createOscillator();a.port.onmessage=()=>i=!0,a.onprocessorerror=()=>r=!0,c.connect(a),c.start(0),await n.startRendering(),await new Promise(l=>setTimeout(l))}catch{}finally{URL.revokeObjectURL(s)}return i&&!r},Eu=(o,t)=>()=>{if(t===null)return Promise.resolve(!1);const e=new t(1,1,44100),n=o(e,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});return new Promise(s=>{e.oncomplete=()=>{n.disconnect(),s(e.currentTime!==0)},e.startRendering()})},Su=()=>new DOMException("","UnknownError"),Au={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",curve:null,oversample:"none"},Mu=(o,t,e,n,s,i,r)=>class extends o{constructor(c,l){const h=s(c),u={...Au,...l},d=e(h,u),f=i(h)?n():null;super(c,!0,d,f),this._isCurveNullified=!1,this._nativeWaveShaperNode=d,r(this,1)}get curve(){return this._isCurveNullified?null:this._nativeWaveShaperNode.curve}set curve(c){if(c===null)this._isCurveNullified=!0,this._nativeWaveShaperNode.curve=new Float32Array([0,0]);else{if(c.length<2)throw t();this._isCurveNullified=!1,this._nativeWaveShaperNode.curve=c}}get oversample(){return this._nativeWaveShaperNode.oversample}set oversample(c){this._nativeWaveShaperNode.oversample=c}},Iu=(o,t,e)=>()=>{const n=new WeakMap,s=async(i,r)=>{let a=t(i);if(!Nt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,curve:a.curve,oversample:a.oversample};a=o(r,l)}return n.set(r,a),dn(a)?await e(i,r,a.inputs[0]):await e(i,r,a),a};return{render(i,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):s(i,r)}}},Ru=()=>typeof window>"u"?null:window,Nu=(o,t)=>e=>{e.copyFromChannel=(n,s,i=0)=>{const r=o(i),a=o(s);if(a>=e.numberOfChannels)throw t();const c=e.length,l=e.getChannelData(a),h=n.length;for(let u=r<0?-r:0;u+r<c&&u<h;u+=1)n[u]=l[u+r]},e.copyToChannel=(n,s,i=0)=>{const r=o(i),a=o(s);if(a>=e.numberOfChannels)throw t();const c=e.length,l=e.getChannelData(a),h=n.length;for(let u=r<0?-r:0;u+r<c&&u<h;u+=1)l[u+r]=n[u]}},Pu=o=>t=>{t.copyFromChannel=(e=>(n,s,i=0)=>{const r=o(i),a=o(s);if(r<t.length)return e.call(t,n,a,r)})(t.copyFromChannel),t.copyToChannel=(e=>(n,s,i=0)=>{const r=o(i),a=o(s);if(r<t.length)return e.call(t,n,a,r)})(t.copyToChannel)},Du=o=>(t,e)=>{const n=e.createBuffer(1,1,44100);t.buffer===null&&(t.buffer=n),o(t,"buffer",s=>()=>{const i=s.call(t);return i===n?null:i},s=>i=>s.call(t,i===null?n:i))},Fu=(o,t)=>(e,n)=>{n.channelCount=1,n.channelCountMode="explicit",Object.defineProperty(n,"channelCount",{get:()=>1,set:()=>{throw o()}}),Object.defineProperty(n,"channelCountMode",{get:()=>"explicit",set:()=>{throw o()}});const s=e.createBufferSource();t(n,()=>{const a=n.numberOfInputs;for(let c=0;c<a;c+=1)s.connect(n,0,c)},()=>s.disconnect(n))},nr=(o,t,e)=>o.copyFromChannel===void 0?o.getChannelData(e)[0]:(o.copyFromChannel(t,e),t[0]),sr=o=>{if(o===null)return!1;const t=o.length;return t%2!==0?o[Math.floor(t/2)]!==0:o[t/2-1]+o[t/2]!==0},Fn=(o,t,e,n)=>{let s=o;for(;!s.hasOwnProperty(t);)s=Object.getPrototypeOf(s);const{get:i,set:r}=Object.getOwnPropertyDescriptor(s,t);Object.defineProperty(o,t,{get:e(i),set:n(r)})},Bu=o=>({...o,outputChannelCount:o.outputChannelCount!==void 0?o.outputChannelCount:o.numberOfInputs===1&&o.numberOfOutputs===1?[o.channelCount]:Array.from({length:o.numberOfOutputs},()=>1)}),Ou=o=>({...o,channelCount:o.numberOfOutputs}),Lu=o=>{const{imag:t,real:e}=o;return t===void 0?e===void 0?{...o,imag:[0,0],real:[0,0]}:{...o,imag:Array.from(e,()=>0),real:e}:e===void 0?{...o,imag:t,real:Array.from(t,()=>0)}:{...o,imag:t,real:e}},ir=(o,t,e)=>{try{o.setValueAtTime(t,e)}catch(n){if(n.code!==9)throw n;ir(o,t,e+1e-7)}},Vu=o=>{const t=o.createBufferSource();t.start();try{t.start()}catch{return!0}return!1},qu=o=>{const t=o.createBufferSource(),e=o.createBuffer(1,1,44100);t.buffer=e;try{t.start(0,1)}catch{return!1}return!0},zu=o=>{const t=o.createBufferSource();t.start();try{t.stop()}catch{return!1}return!0},hi=o=>{const t=o.createOscillator();try{t.start(-1)}catch(e){return e instanceof RangeError}return!1},or=o=>{const t=o.createBuffer(1,1,44100),e=o.createBufferSource();e.buffer=t,e.start(),e.stop();try{return e.stop(),!0}catch{return!1}},ui=o=>{const t=o.createOscillator();try{t.stop(-1)}catch(e){return e instanceof RangeError}return!1},Uu=o=>{const{port1:t,port2:e}=new MessageChannel;try{t.postMessage(o)}finally{t.close(),e.close()}},Wu=o=>{o.start=(t=>(e=0,n=0,s)=>{const i=o.buffer,r=i===null?n:Math.min(i.duration,n);i!==null&&r>i.duration-.5/o.context.sampleRate?t.call(o,e,0,0):t.call(o,e,r,s)})(o.start)},rr=(o,t)=>{const e=t.createGain();o.connect(e);const n=(s=>()=>{s.call(o,e),o.removeEventListener("ended",n)})(o.disconnect);o.addEventListener("ended",n),pn(o,e),o.stop=(s=>{let i=!1;return(r=0)=>{if(i)try{s.call(o,r)}catch{e.gain.setValueAtTime(0,r)}else s.call(o,r),i=!0}})(o.stop)},fn=(o,t)=>e=>{const n={value:o};return Object.defineProperties(e,{currentTarget:n,target:n}),typeof t=="function"?t.call(o,e):t.handleEvent.call(o,e)},ju=hc(Ge),$u=gc(Ge),Gu=Al(_s),ar=new WeakMap,Xu=Gl(ar),re=il(new Map,new WeakMap),he=Ru(),cr=wh(re,pe),di=$l(Ft),Et=mu(Ft,di,Ue),Hu=xc(cr,ct,Et),at=Yl(ys),xe=Yh(he),it=dh(xe),lr=new WeakMap,hr=Ll(fn),Bn=Eh(he),pi=ch(Bn),fi=lh(he),ur=hh(he),En=Ah(he),gt=Gc(uc(Lo),mc(ju,$u,os,Gu,rs,Ft,Xu,Mn,ct,Ge,_e,Ue,Jn),re,sh(Qs,rs,Ft,ct,Cn,_e),pe,vs,Bt,Cl(os,Qs,Ft,ct,Cn,at,_e,it),Rl(lr,Ft,ne),hr,at,pi,fi,ur,it,En),Yu=bc(gt,Hu,pe,cr,at,it),mi=new WeakSet,fo=Th(he),dr=yl(new Uint32Array(1)),gi=Nu(dr,pe),yi=Pu(dr),pr=Tc(mi,re,Bt,fo,xe,Cu(fo),gi,yi),bs=yc(zt),fr=gu(di,Rn,Ue),fe=ul(fr),mn=kh(bs,re,Vu,qu,zu,hi,or,ui,Wu,Du(Fn),rr),me=fu(Xl(Rn),fr),Qu=Ec(fe,mn,ct,me,Et),ae=Xc(dc(Vo),lr,ii,Hc,ic,oc,rc,ac,cc,Xs,Bo,Bn,ir),Zu=kc(gt,Qu,ae,Tt,mn,at,it,fn),Ku=Fc(gt,Bc,pe,Tt,Sh(zt,Fn),at,it,Et),Ju=sl(fe,Jo,ct,me,Et),Xe=vu(ar),td=nl(gt,ae,Ju,vs,Jo,at,it,Xe),Ne=bh(Ge,fi),ed=Fu(Tt,Ne),Pe=Fh(Bn,ed),nd=al(Pe,ct,Et),sd=rl(gt,nd,Pe,at,it),id=hl(Pn,ct,Et),od=ll(gt,id,Pn,at,it,Ou),rd=Lh(bs,mn,zt,Ne),gn=Oh(bs,re,rd,hi,ui),ad=gl(fe,gn,ct,me,Et),cd=ml(gt,ae,ad,gn,at,it,fn),mr=Vh(Bt,Fn),ld=bl(mr,ct,Et),hd=vl(gt,ld,mr,at,it,Xe),ud=Sl(fe,tr,ct,me,Et),dd=El(gt,ae,ud,tr,at,it,Xe),gr=qh(Bt),pd=Fl(fe,gr,ct,me,Et),fd=Dl(gt,ae,pd,gr,Bt,at,it,Xe),md=Wl(fe,zt,ct,me,Et),gd=Ul(gt,ae,md,zt,at,it),yd=jh(vs,Tt,Dn,Bt),xs=yu(re,zt,Dn,Eu(zt,xe)),_d=nh(mn,ct,xe,Et,xs),vd=zh(yd),bd=th(gt,vd,_d,at,it,Xe),xd=Oc(ae,Pe,gn,Dn,Bt,nr,it,Fn),yr=new WeakMap,wd=vh(Ku,xd,hr,it,yr,fn),_r=Qh(bs,re,hi,or,ui,rr),Td=cu(fe,_r,ct,me,Et),Cd=au(gt,ae,_r,Td,at,it,fn),vr=pl(mn),kd=su(vr,Tt,zt,sr,Ne),ws=nu(vr,Tt,kd,sr,Ne,Bn,Fn),Ed=Kh(os,Tt,Pe,zt,Dn,ws,Bt,rs,nr,Ne),br=Zh(Ed),Sd=uu(fe,Pe,gn,zt,br,ct,xe,me,Et,xs),Ad=hu(gt,ae,br,Sd,at,it,Xe),Md=Jh(pe),Id=pu(Md,at,new WeakSet,Lu),Rd=eu(Pe,Pn,zt,ws,Bt,Ne),xr=tu(Rd,Bt),Nd=Tu(fe,xr,ct,me,Et),Pd=wu(gt,ae,xr,Nd,at,it),Dd=Iu(ws,ct,Et),Fd=Mu(gt,Tt,ws,Dd,at,it,Xe),wr=ph(he),_i=Vl(he),Tr=new WeakMap,Bd=Ql(Tr,xe),Od=wr?fc(re,Bt,Ol(he),_i,ql(lc),at,Bd,it,En,new WeakMap,new WeakMap,ku(En,xe),he):void 0,Ld=uh(pi,it),Vd=Tl(mi,re,wl,Bl,new WeakSet,at,Ld,ss,kn,gi,yi),Cr=tl(Od,Yu,pr,Zu,td,sd,od,cd,hd,Vd,dd,fd,gd,bd,wd,Cd,Ad,Id,Pd,Fd),qd=fh(gt,$h,at,it),zd=gh(gt,Gh,at,it),Ud=yh(gt,Xh,at,it),Wd=Hh(Tt,it),jd=_h(gt,Wd,at),$d=Dc(Cr,Tt,Bt,Su,qd,zd,Ud,jd,Bn),vi=Zl(yr),Gd=_c(vi),kr=dl(pe),Xd=Ml(vi),Er=Nl(pe),Sr=new WeakMap,Hd=jl(Sr,ne),Yd=Dh(kr,pe,Tt,Pe,Pn,gn,zt,Dn,Bt,Er,_i,Hd,Ne),Qd=Ih(Tt,Yd,zt,Bt,Ne),Zd=Jc(fe,kr,mn,Pe,Pn,gn,zt,Xd,Er,_i,ct,En,xe,me,Et,xs),Kd=Hl(Tr),Jd=_u(Sr),mo=wr?Qc(Gd,gt,ae,Zd,Qd,Ft,Kd,at,it,En,Bu,Jd,Uu,fn):void 0,tp=xl(Bt,xe),ep=bu(mi,re,di,vi,xs,ss,gi,yi),np=ou(Cr,re,Tt,tp,ep),sp=ih(ys,pi),ip=oh(si,fi),op=rh(ii,ur),rp=ah(ys,it);function Gt(o){return o===void 0}function tt(o){return o!==void 0}function ap(o){return typeof o=="function"}function ve(o){return typeof o=="number"}function ze(o){return Object.prototype.toString.call(o)==="[object Object]"&&o.constructor===Object}function cp(o){return typeof o=="boolean"}function Wt(o){return Array.isArray(o)}function be(o){return typeof o=="string"}function Yn(o){return be(o)&&/^([a-g]{1}(?:b|#|x|bb)?)(-?[0-9]+)/i.test(o)}function W(o,t){if(!o)throw new Error(t)}function Lt(o,t,e=1/0){if(!(t<=o&&o<=e))throw new RangeError(`Value must be within [${t}, ${e}], got: ${o}`)}function Ar(o){!o.isOffline&&o.state!=="running"&&Ts('The AudioContext is "suspended". Invoke Tone.start() from a user action to start the audio.')}let Mr=!1,go=!1;function yo(o){Mr=o}function lp(o){Gt(o)&&Mr&&!go&&(go=!0,Ts("Events scheduled inside of scheduled callbacks should use the passed in scheduling time. See https://github.com/Tonejs/Tone.js/wiki/Accurate-Timing"))}let Ir=console;function hp(...o){Ir.log(...o)}function Ts(...o){Ir.warn(...o)}function up(o){return new $d(o)}function dp(o,t,e){return new np(o,t,e)}const Ut=typeof self=="object"?self:null,pp=Ut&&(Ut.hasOwnProperty("AudioContext")||Ut.hasOwnProperty("webkitAudioContext"));function fp(o,t,e){return W(tt(mo),"AudioWorkletNode only works in a secure context (https or localhost)"),new(o instanceof(Ut==null?void 0:Ut.BaseAudioContext)?Ut==null?void 0:Ut.AudioWorkletNode:mo)(o,t,e)}function ce(o,t,e,n){var s=arguments.length,i=s<3?t:n===null?n=Object.getOwnPropertyDescriptor(t,e):n,r;if(typeof Reflect=="object"&&typeof Reflect.decorate=="function")i=Reflect.decorate(o,t,e,n);else for(var a=o.length-1;a>=0;a--)(r=o[a])&&(i=(s<3?r(i):s>3?r(t,e,i):r(t,e))||i);return s>3&&i&&Object.defineProperty(t,e,i),i}function mt(o,t,e,n){function s(i){return i instanceof e?i:new e(function(r){r(i)})}return new(e||(e=Promise))(function(i,r){function a(h){try{l(n.next(h))}catch(u){r(u)}}function c(h){try{l(n.throw(h))}catch(u){r(u)}}function l(h){h.done?i(h.value):s(h.value).then(a,c)}l((n=n.apply(o,t||[])).next())})}class mp{constructor(t,e,n,s){this._callback=t,this._type=e,this._minimumUpdateInterval=Math.max(128/(s||44100),.001),this.updateInterval=n,this._createClock()}_createWorker(){const t=new Blob([`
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
			`],{type:"text/javascript"}),e=URL.createObjectURL(t),n=new Worker(e);n.onmessage=this._callback.bind(this),this._worker=n}_createTimeout(){this._timeout=setTimeout(()=>{this._createTimeout(),this._callback()},this._updateInterval*1e3)}_createClock(){if(this._type==="worker")try{this._createWorker()}catch{this._type="timeout",this._createClock()}else this._type==="timeout"&&this._createTimeout()}_disposeClock(){this._timeout&&clearTimeout(this._timeout),this._worker&&(this._worker.terminate(),this._worker.onmessage=null)}get updateInterval(){return this._updateInterval}set updateInterval(t){var e;this._updateInterval=Math.max(t,this._minimumUpdateInterval),this._type==="worker"&&((e=this._worker)===null||e===void 0||e.postMessage(this._updateInterval*1e3))}get type(){return this._type}set type(t){this._disposeClock(),this._type=t,this._createClock()}dispose(){this._disposeClock()}}function We(o){return op(o)}function Ae(o){return ip(o)}function ts(o){return rp(o)}function tn(o){return sp(o)}function gp(o){return o instanceof pr}function yp(o,t){return o==="value"||We(t)||Ae(t)||gp(t)}function Xt(o,...t){if(!t.length)return o;const e=t.shift();if(ze(o)&&ze(e))for(const n in e)yp(n,e[n])?o[n]=e[n]:ze(e[n])?(o[n]||Object.assign(o,{[n]:{}}),Xt(o[n],e[n])):Object.assign(o,{[n]:e[n]});return Xt(o,...t)}function _p(o,t){return o.length===t.length&&o.every((e,n)=>t[n]===e)}function D(o,t,e=[],n){const s={},i=Array.from(t);if(ze(i[0])&&n&&!Reflect.has(i[0],n)&&(Object.keys(i[0]).some(a=>Reflect.has(o,a))||(Xt(s,{[n]:i[0]}),e.splice(e.indexOf(n),1),i.shift())),i.length===1&&ze(i[0]))Xt(s,i[0]);else for(let r=0;r<e.length;r++)tt(i[r])&&(s[e[r]]=i[r]);return Xt(o,s)}function vp(o){return o.constructor.getDefaults()}function sn(o,t){return Gt(o)?t:o}function Mt(o,t){return t.forEach(e=>{Reflect.has(o,e)&&delete o[e]}),o}/**
 * Tone.js
 * @author Yotam Mann
 * @license http://opensource.org/licenses/MIT MIT License
 * @copyright 2014-2024 Yotam Mann
 */class we{constructor(){this.debug=!1,this._wasDisposed=!1}static getDefaults(){return{}}log(...t){(this.debug||Ut&&this.toString()===Ut.TONE_DEBUG_CLASS)&&hp(this,...t)}dispose(){return this._wasDisposed=!0,this}get disposed(){return this._wasDisposed}toString(){return this.name}}we.version=Fo;const bi=1e-6;function cn(o,t){return o>t+bi}function ei(o,t){return cn(o,t)||Jt(o,t)}function hs(o,t){return o+bi<t}function Jt(o,t){return Math.abs(o-t)<bi}function bp(o,t,e){return Math.max(Math.min(o,e),t)}class Ht extends we{constructor(){super(),this.name="Timeline",this._timeline=[];const t=D(Ht.getDefaults(),arguments,["memory"]);this.memory=t.memory,this.increasing=t.increasing}static getDefaults(){return{memory:1/0,increasing:!1}}get length(){return this._timeline.length}add(t){if(W(Reflect.has(t,"time"),"Timeline: events must have a time attribute"),t.time=t.time.valueOf(),this.increasing&&this.length){const e=this._timeline[this.length-1];W(ei(t.time,e.time),"The time must be greater than or equal to the last scheduled time"),this._timeline.push(t)}else{const e=this._search(t.time);this._timeline.splice(e+1,0,t)}if(this.length>this.memory){const e=this.length-this.memory;this._timeline.splice(0,e)}return this}remove(t){const e=this._timeline.indexOf(t);return e!==-1&&this._timeline.splice(e,1),this}get(t,e="time"){const n=this._search(t,e);return n!==-1?this._timeline[n]:null}peek(){return this._timeline[0]}shift(){return this._timeline.shift()}getAfter(t,e="time"){const n=this._search(t,e);return n+1<this._timeline.length?this._timeline[n+1]:null}getBefore(t){const e=this._timeline.length;if(e>0&&this._timeline[e-1].time<t)return this._timeline[e-1];const n=this._search(t);return n-1>=0?this._timeline[n-1]:null}cancel(t){if(this._timeline.length>1){let e=this._search(t);if(e>=0)if(Jt(this._timeline[e].time,t)){for(let n=e;n>=0&&Jt(this._timeline[n].time,t);n--)e=n;this._timeline=this._timeline.slice(0,e)}else this._timeline=this._timeline.slice(0,e+1);else this._timeline=[]}else this._timeline.length===1&&ei(this._timeline[0].time,t)&&(this._timeline=[]);return this}cancelBefore(t){const e=this._search(t);return e>=0&&(this._timeline=this._timeline.slice(e+1)),this}previousEvent(t){const e=this._timeline.indexOf(t);return e>0?this._timeline[e-1]:null}_search(t,e="time"){if(this._timeline.length===0)return-1;let n=0;const s=this._timeline.length;let i=s;if(s>0&&this._timeline[s-1][e]<=t)return s-1;for(;n<i;){let r=Math.floor(n+(i-n)/2);const a=this._timeline[r],c=this._timeline[r+1];if(Jt(a[e],t)){for(let l=r;l<this._timeline.length;l++){const h=this._timeline[l];if(Jt(h[e],t))r=l;else break}return r}else{if(hs(a[e],t)&&cn(c[e],t))return r;cn(a[e],t)?i=r:n=r+1}}return-1}_iterate(t,e=0,n=this._timeline.length-1){this._timeline.slice(e,n+1).forEach(t)}forEach(t){return this._iterate(t),this}forEachBefore(t,e){const n=this._search(t);return n!==-1&&this._iterate(e,0,n),this}forEachAfter(t,e){const n=this._search(t);return this._iterate(e,n+1),this}forEachBetween(t,e,n){let s=this._search(t),i=this._search(e);return s!==-1&&i!==-1?(this._timeline[s].time!==t&&(s+=1),this._timeline[i].time===e&&(i-=1),this._iterate(n,s,i)):s===-1&&this._iterate(n,0,i),this}forEachFrom(t,e){let n=this._search(t);for(;n>=0&&this._timeline[n].time>=t;)n--;return this._iterate(e,n+1),this}forEachAtTime(t,e){const n=this._search(t);if(n!==-1&&Jt(this._timeline[n].time,t)){let s=n;for(let i=n;i>=0&&Jt(this._timeline[i].time,t);i--)s=i;this._iterate(i=>{e(i)},s,n)}return this}dispose(){return super.dispose(),this._timeline=[],this}}const Rr=[];function Cs(o){Rr.push(o)}function xp(o){Rr.forEach(t=>t(o))}const Nr=[];function ks(o){Nr.push(o)}function wp(o){Nr.forEach(t=>t(o))}class On extends we{constructor(){super(...arguments),this.name="Emitter"}on(t,e){return t.split(/\W+/).forEach(s=>{Gt(this._events)&&(this._events={}),this._events.hasOwnProperty(s)||(this._events[s]=[]),this._events[s].push(e)}),this}once(t,e){const n=(...s)=>{e(...s),this.off(t,n)};return this.on(t,n),this}off(t,e){return t.split(/\W+/).forEach(s=>{if(Gt(this._events)&&(this._events={}),this._events.hasOwnProperty(s))if(Gt(e))this._events[s]=[];else{const i=this._events[s];for(let r=i.length-1;r>=0;r--)i[r]===e&&i.splice(r,1)}}),this}emit(t,...e){if(this._events&&this._events.hasOwnProperty(t)){const n=this._events[t].slice(0);for(let s=0,i=n.length;s<i;s++)n[s].apply(this,e)}return this}static mixin(t){["on","once","off","emit"].forEach(e=>{const n=Object.getOwnPropertyDescriptor(On.prototype,e);Object.defineProperty(t.prototype,e,n)})}dispose(){return super.dispose(),this._events=void 0,this}}class Pr extends On{constructor(){super(...arguments),this.isOffline=!1}toJSON(){return{}}}class Ln extends Pr{constructor(){var t,e;super(),this.name="Context",this._constants=new Map,this._timeouts=new Ht,this._timeoutIds=0,this._initialized=!1,this._closeStarted=!1,this.isOffline=!1,this._workletPromise=null;const n=D(Ln.getDefaults(),arguments,["context"]);n.context?(this._context=n.context,this._latencyHint=((t=arguments[0])===null||t===void 0?void 0:t.latencyHint)||""):(this._context=up({latencyHint:n.latencyHint}),this._latencyHint=n.latencyHint),this._ticker=new mp(this.emit.bind(this,"tick"),n.clockSource,n.updateInterval,this._context.sampleRate),this.on("tick",this._timeoutLoop.bind(this)),this._context.onstatechange=()=>{this.emit("statechange",this.state)},this[!((e=arguments[0])===null||e===void 0)&&e.hasOwnProperty("updateInterval")?"_lookAhead":"lookAhead"]=n.lookAhead}static getDefaults(){return{clockSource:"worker",latencyHint:"interactive",lookAhead:.1,updateInterval:.05}}initialize(){return this._initialized||(xp(this),this._initialized=!0),this}createAnalyser(){return this._context.createAnalyser()}createOscillator(){return this._context.createOscillator()}createBufferSource(){return this._context.createBufferSource()}createBiquadFilter(){return this._context.createBiquadFilter()}createBuffer(t,e,n){return this._context.createBuffer(t,e,n)}createChannelMerger(t){return this._context.createChannelMerger(t)}createChannelSplitter(t){return this._context.createChannelSplitter(t)}createConstantSource(){return this._context.createConstantSource()}createConvolver(){return this._context.createConvolver()}createDelay(t){return this._context.createDelay(t)}createDynamicsCompressor(){return this._context.createDynamicsCompressor()}createGain(){return this._context.createGain()}createIIRFilter(t,e){return this._context.createIIRFilter(t,e)}createPanner(){return this._context.createPanner()}createPeriodicWave(t,e,n){return this._context.createPeriodicWave(t,e,n)}createStereoPanner(){return this._context.createStereoPanner()}createWaveShaper(){return this._context.createWaveShaper()}createMediaStreamSource(t){return W(tn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaStreamSource(t)}createMediaElementSource(t){return W(tn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaElementSource(t)}createMediaStreamDestination(){return W(tn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaStreamDestination()}decodeAudioData(t){return this._context.decodeAudioData(t)}get currentTime(){return this._context.currentTime}get state(){return this._context.state}get sampleRate(){return this._context.sampleRate}get listener(){return this.initialize(),this._listener}set listener(t){W(!this._initialized,"The listener cannot be set after initialization."),this._listener=t}get transport(){return this.initialize(),this._transport}set transport(t){W(!this._initialized,"The transport cannot be set after initialization."),this._transport=t}get draw(){return this.initialize(),this._draw}set draw(t){W(!this._initialized,"Draw cannot be set after initialization."),this._draw=t}get destination(){return this.initialize(),this._destination}set destination(t){W(!this._initialized,"The destination cannot be set after initialization."),this._destination=t}createAudioWorkletNode(t,e){return fp(this.rawContext,t,e)}addAudioWorkletModule(t){return mt(this,void 0,void 0,function*(){W(tt(this.rawContext.audioWorklet),"AudioWorkletNode is only available in a secure context (https or localhost)"),this._workletPromise||(this._workletPromise=this.rawContext.audioWorklet.addModule(t)),yield this._workletPromise})}workletsAreReady(){return mt(this,void 0,void 0,function*(){(yield this._workletPromise)?this._workletPromise:Promise.resolve()})}get updateInterval(){return this._ticker.updateInterval}set updateInterval(t){this._ticker.updateInterval=t}get clockSource(){return this._ticker.type}set clockSource(t){this._ticker.type=t}get lookAhead(){return this._lookAhead}set lookAhead(t){this._lookAhead=t,this.updateInterval=t?t/2:.01}get latencyHint(){return this._latencyHint}get rawContext(){return this._context}now(){return this._context.currentTime+this._lookAhead}immediate(){return this._context.currentTime}resume(){return tn(this._context)?this._context.resume():Promise.resolve()}close(){return mt(this,void 0,void 0,function*(){tn(this._context)&&this.state!=="closed"&&!this._closeStarted&&(this._closeStarted=!0,yield this._context.close()),this._initialized&&wp(this)})}getConstant(t){if(this._constants.has(t))return this._constants.get(t);{const e=this._context.createBuffer(1,128,this._context.sampleRate),n=e.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=t;const s=this._context.createBufferSource();return s.channelCount=1,s.channelCountMode="explicit",s.buffer=e,s.loop=!0,s.start(0),this._constants.set(t,s),s}}dispose(){return super.dispose(),this._ticker.dispose(),this._timeouts.dispose(),Object.keys(this._constants).map(t=>this._constants[t].disconnect()),this.close(),this}_timeoutLoop(){const t=this.now();this._timeouts.forEachBefore(t,e=>{e.callback(),this._timeouts.remove(e)})}setTimeout(t,e){this._timeoutIds++;const n=this.now();return this._timeouts.add({callback:t,id:this._timeoutIds,time:n+e}),this._timeoutIds}clearTimeout(t){return this._timeouts.forEach(e=>{e.id===t&&this._timeouts.remove(e)}),this}clearInterval(t){return this.clearTimeout(t)}setInterval(t,e){const n=++this._timeoutIds,s=()=>{const i=this.now();this._timeouts.add({callback:()=>{t(),s()},id:n,time:i+e})};return s(),n}}class Tp extends Pr{constructor(){super(...arguments),this.lookAhead=0,this.latencyHint=0,this.isOffline=!1}createAnalyser(){return{}}createOscillator(){return{}}createBufferSource(){return{}}createBiquadFilter(){return{}}createBuffer(t,e,n){return{}}createChannelMerger(t){return{}}createChannelSplitter(t){return{}}createConstantSource(){return{}}createConvolver(){return{}}createDelay(t){return{}}createDynamicsCompressor(){return{}}createGain(){return{}}createIIRFilter(t,e){return{}}createPanner(){return{}}createPeriodicWave(t,e,n){return{}}createStereoPanner(){return{}}createWaveShaper(){return{}}createMediaStreamSource(t){return{}}createMediaElementSource(t){return{}}createMediaStreamDestination(){return{}}decodeAudioData(t){return Promise.resolve({})}createAudioWorkletNode(t,e){return{}}get rawContext(){return{}}addAudioWorkletModule(t){return mt(this,void 0,void 0,function*(){return Promise.resolve()})}resume(){return Promise.resolve()}setTimeout(t,e){return 0}clearTimeout(t){return this}setInterval(t,e){return 0}clearInterval(t){return this}getConstant(t){return{}}get currentTime(){return 0}get state(){return{}}get sampleRate(){return 0}get listener(){return{}}get transport(){return{}}get draw(){return{}}set draw(t){}get destination(){return{}}set destination(t){}now(){return 0}immediate(){return 0}}function Y(o,t){Wt(t)?t.forEach(e=>Y(o,e)):Object.defineProperty(o,t,{enumerable:!0,writable:!1})}function xi(o,t){Wt(t)?t.forEach(e=>xi(o,e)):Object.defineProperty(o,t,{writable:!0})}const st=()=>{};class rt extends we{constructor(){super(),this.name="ToneAudioBuffer",this.onload=st;const t=D(rt.getDefaults(),arguments,["url","onload","onerror"]);this.reverse=t.reverse,this.onload=t.onload,be(t.url)?this.load(t.url).catch(t.onerror):t.url&&this.set(t.url)}static getDefaults(){return{onerror:st,onload:st,reverse:!1}}get sampleRate(){return this._buffer?this._buffer.sampleRate:It().sampleRate}set(t){return t instanceof rt?t.loaded?this._buffer=t.get():t.onload=()=>{this.set(t),this.onload(this)}:this._buffer=t,this._reversed&&this._reverse(),this}get(){return this._buffer}load(t){return mt(this,void 0,void 0,function*(){const e=rt.load(t).then(n=>{this.set(n),this.onload(this)});rt.downloads.push(e);try{yield e}finally{const n=rt.downloads.indexOf(e);rt.downloads.splice(n,1)}return this})}dispose(){return super.dispose(),this._buffer=void 0,this}fromArray(t){const e=Wt(t)&&t[0].length>0,n=e?t.length:1,s=e?t[0].length:t.length,i=It(),r=i.createBuffer(n,s,i.sampleRate),a=!e&&n===1?[t]:t;for(let c=0;c<n;c++)r.copyToChannel(a[c],c);return this._buffer=r,this}toMono(t){if(ve(t))this.fromArray(this.toArray(t));else{let e=new Float32Array(this.length);const n=this.numberOfChannels;for(let s=0;s<n;s++){const i=this.toArray(s);for(let r=0;r<i.length;r++)e[r]+=i[r]}e=e.map(s=>s/n),this.fromArray(e)}return this}toArray(t){if(ve(t))return this.getChannelData(t);if(this.numberOfChannels===1)return this.toArray(0);{const e=[];for(let n=0;n<this.numberOfChannels;n++)e[n]=this.getChannelData(n);return e}}getChannelData(t){return this._buffer?this._buffer.getChannelData(t):new Float32Array(0)}slice(t,e=this.duration){W(this.loaded,"Buffer is not loaded");const n=Math.floor(t*this.sampleRate),s=Math.floor(e*this.sampleRate);W(n<s,"The start time must be less than the end time");const i=s-n,r=It().createBuffer(this.numberOfChannels,i,this.sampleRate);for(let a=0;a<this.numberOfChannels;a++)r.copyToChannel(this.getChannelData(a).subarray(n,s),a);return new rt(r)}_reverse(){if(this.loaded)for(let t=0;t<this.numberOfChannels;t++)this.getChannelData(t).reverse();return this}get loaded(){return this.length>0}get duration(){return this._buffer?this._buffer.duration:0}get length(){return this._buffer?this._buffer.length:0}get numberOfChannels(){return this._buffer?this._buffer.numberOfChannels:0}get reverse(){return this._reversed}set reverse(t){this._reversed!==t&&(this._reversed=t,this._reverse())}static fromArray(t){return new rt().fromArray(t)}static fromUrl(t){return mt(this,void 0,void 0,function*(){return yield new rt().load(t)})}static load(t){return mt(this,void 0,void 0,function*(){const e=rt.baseUrl===""||rt.baseUrl.endsWith("/")?rt.baseUrl:rt.baseUrl+"/",n=yield fetch(e+t);if(!n.ok)throw new Error(`could not load url: ${t}`);const s=yield n.arrayBuffer();return yield It().decodeAudioData(s)})}static supportsType(t){const e=t.split("."),n=e[e.length-1];return document.createElement("audio").canPlayType("audio/"+n)!==""}static loaded(){return mt(this,void 0,void 0,function*(){for(yield Promise.resolve();rt.downloads.length;)yield rt.downloads[0]})}}rt.baseUrl="";rt.downloads=[];class Es extends Ln{constructor(){super({clockSource:"offline",context:ts(arguments[0])?arguments[0]:dp(arguments[0],arguments[1]*arguments[2],arguments[2]),lookAhead:0,updateInterval:ts(arguments[0])?128/arguments[0].sampleRate:128/arguments[2]}),this.name="OfflineContext",this._currentTime=0,this.isOffline=!0,this._duration=ts(arguments[0])?arguments[0].length/arguments[0].sampleRate:arguments[1]}now(){return this._currentTime}get currentTime(){return this._currentTime}_renderClock(t){return mt(this,void 0,void 0,function*(){let e=0;for(;this._duration-this._currentTime>=0;){this.emit("tick"),this._currentTime+=128/this.sampleRate,e++;const n=Math.floor(this.sampleRate/128);t&&e%n===0&&(yield new Promise(s=>setTimeout(s,1)))}})}render(){return mt(this,arguments,void 0,function*(t=!0){yield this.workletsAreReady(),yield this._renderClock(t);const e=yield this._context.startRendering();return new rt(e)})}close(){return Promise.resolve()}}const Dr=new Tp;let Ve=Dr;function It(){return Ve===Dr&&pp&&Cp(new Ln),Ve}function Cp(o,t=!1){t&&Ve.dispose(),tn(o)?Ve=new Ln(o):ts(o)?Ve=new Es(o):Ve=o}function kp(){return Ve.resume()}if(Ut&&!Ut.TONE_SILENCE_LOGGING){const t=` * Tone.js v${Fo} * `;console.log(`%c${t}`,"background: #000; color: #fff")}function Fr(o){return Math.pow(10,o/20)}function Ep(o){return 20*(Math.log(o)/Math.LN10)}function Br(o){return Math.pow(2,o/12)}let Ss=440;function Sp(){return Ss}function Ap(o){Ss=o}function qe(o){return Math.round(Or(o))}function Or(o){return 69+12*Math.log2(o/Ss)}function Lr(o){return Ss*Math.pow(2,(o-69)/12)}class wi extends we{constructor(t,e,n){super(),this.defaultUnits="s",this._val=e,this._units=n,this.context=t,this._expressions=this._getExpressions()}_getExpressions(){return{hz:{method:t=>this._frequencyToUnits(parseFloat(t)),regexp:/^(\d+(?:\.\d+)?)hz$/i},i:{method:t=>this._ticksToUnits(parseInt(t,10)),regexp:/^(\d+)i$/i},m:{method:t=>this._beatsToUnits(parseInt(t,10)*this._getTimeSignature()),regexp:/^(\d+)m$/i},n:{method:(t,e)=>{const n=parseInt(t,10),s=e==="."?1.5:1;return n===1?this._beatsToUnits(this._getTimeSignature())*s:this._beatsToUnits(4/n)*s},regexp:/^(\d+)n(\.?)$/i},number:{method:t=>this._expressions[this.defaultUnits].method.call(this,t),regexp:/^(\d+(?:\.\d+)?)$/},s:{method:t=>this._secondsToUnits(parseFloat(t)),regexp:/^(\d+(?:\.\d+)?)s$/},samples:{method:t=>parseInt(t,10)/this.context.sampleRate,regexp:/^(\d+)samples$/},t:{method:t=>{const e=parseInt(t,10);return this._beatsToUnits(8/(Math.floor(e)*3))},regexp:/^(\d+)t$/i},tr:{method:(t,e,n)=>{let s=0;return t&&t!=="0"&&(s+=this._beatsToUnits(this._getTimeSignature()*parseFloat(t))),e&&e!=="0"&&(s+=this._beatsToUnits(parseFloat(e))),n&&n!=="0"&&(s+=this._beatsToUnits(parseFloat(n)/4)),s},regexp:/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):?(\d+(?:\.\d+)?)?$/}}}valueOf(){if(this._val instanceof wi&&this.fromType(this._val),Gt(this._val))return this._noArg();if(be(this._val)&&Gt(this._units)){for(const t in this._expressions)if(this._expressions[t].regexp.test(this._val.trim())){this._units=t;break}}else if(ze(this._val)){let t=0;for(const e in this._val)if(tt(this._val[e])){const n=this._val[e],s=new this.constructor(this.context,e).valueOf()*n;t+=s}return t}if(tt(this._units)){const t=this._expressions[this._units],e=this._val.toString().trim().match(t.regexp);return e?t.method.apply(this,e.slice(1)):t.method.call(this,this._val)}else return be(this._val)?parseFloat(this._val):this._val}_frequencyToUnits(t){return 1/t}_beatsToUnits(t){return 60/this._getBpm()*t}_secondsToUnits(t){return t}_ticksToUnits(t){return t*this._beatsToUnits(1)/this._getPPQ()}_noArg(){return this._now()}_getBpm(){return this.context.transport.bpm.value}_getTimeSignature(){return this.context.transport.timeSignature}_getPPQ(){return this.context.transport.PPQ}fromType(t){switch(this._units=void 0,this.defaultUnits){case"s":this._val=t.toSeconds();break;case"i":this._val=t.toTicks();break;case"hz":this._val=t.toFrequency();break;case"midi":this._val=t.toMidi();break}return this}toFrequency(){return 1/this.toSeconds()}toSamples(){return this.toSeconds()*this.context.sampleRate}toMilliseconds(){return this.toSeconds()*1e3}}class ee extends wi{constructor(){super(...arguments),this.name="TimeClass"}_getExpressions(){return Object.assign(super._getExpressions(),{now:{method:t=>this._now()+new this.constructor(this.context,t).valueOf(),regexp:/^\+(.+)/},quantize:{method:t=>{const e=new ee(this.context,t).valueOf();return this._secondsToUnits(this.context.transport.nextSubdivision(e))},regexp:/^@(.+)/}})}quantize(t,e=1){const n=new this.constructor(this.context,t).valueOf(),s=this.valueOf(),a=Math.round(s/n)*n-s;return s+a*e}toNotation(){const t=this.toSeconds(),e=["1m"];for(let i=1;i<9;i++){const r=Math.pow(2,i);e.push(r+"n."),e.push(r+"n"),e.push(r+"t")}e.push("0");let n=e[0],s=new ee(this.context,e[0]).toSeconds();return e.forEach(i=>{const r=new ee(this.context,i).toSeconds();Math.abs(r-t)<Math.abs(s-t)&&(n=i,s=r)}),n}toBarsBeatsSixteenths(){const t=this._beatsToUnits(1);let e=this.valueOf()/t;e=parseFloat(e.toFixed(4));const n=Math.floor(e/this._getTimeSignature());let s=e%1*4;e=Math.floor(e)%this._getTimeSignature();const i=s.toString();return i.length>3&&(s=parseFloat(parseFloat(i).toFixed(3))),[n,e,s].join(":")}toTicks(){const t=this._beatsToUnits(1);return this.valueOf()/t*this._getPPQ()}toSeconds(){return this.valueOf()}toMidi(){return qe(this.toFrequency())}_now(){return this.context.now()}}class Vt extends ee{constructor(){super(...arguments),this.name="Frequency",this.defaultUnits="hz"}static get A4(){return Sp()}static set A4(t){Ap(t)}_getExpressions(){return Object.assign({},super._getExpressions(),{midi:{regexp:/^(\d+(?:\.\d+)?midi)/,method(t){return this.defaultUnits==="midi"?t:Vt.mtof(t)}},note:{regexp:/^([a-g]{1}(?:b|#|##|x|bb|###|#x|x#|bbb)?)(-?[0-9]+)/i,method(t,e){const s=Mp[t.toLowerCase()]+(parseInt(e,10)+1)*12;return this.defaultUnits==="midi"?s:Vt.mtof(s)}},tr:{regexp:/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):?(\d+(?:\.\d+)?)?/,method(t,e,n){let s=1;return t&&t!=="0"&&(s*=this._beatsToUnits(this._getTimeSignature()*parseFloat(t))),e&&e!=="0"&&(s*=this._beatsToUnits(parseFloat(e))),n&&n!=="0"&&(s*=this._beatsToUnits(parseFloat(n)/4)),s}}})}transpose(t){return new Vt(this.context,this.valueOf()*Br(t))}harmonize(t){return t.map(e=>this.transpose(e))}toMidi(){return qe(this.valueOf())}toNote(){const t=this.toFrequency(),e=Math.log2(t/Vt.A4);let n=Math.round(12*e)+57;const s=Math.floor(n/12);return s<0&&(n+=-12*s),Ip[n%12]+s.toString()}toSeconds(){return 1/super.toSeconds()}toTicks(){const t=this._beatsToUnits(1),e=this.valueOf()/t;return Math.floor(e*this._getPPQ())}_noArg(){return 0}_frequencyToUnits(t){return t}_ticksToUnits(t){return 1/(t*60/(this._getBpm()*this._getPPQ()))}_beatsToUnits(t){return 1/super._beatsToUnits(t)}_secondsToUnits(t){return 1/t}static mtof(t){return Lr(t)}static ftom(t){return qe(t)}}const Mp={cbbb:-3,cbb:-2,cb:-1,c:0,"c#":1,cx:2,"c##":2,"c###":3,"cx#":3,"c#x":3,dbbb:-1,dbb:0,db:1,d:2,"d#":3,dx:4,"d##":4,"d###":5,"dx#":5,"d#x":5,ebbb:1,ebb:2,eb:3,e:4,"e#":5,ex:6,"e##":6,"e###":7,"ex#":7,"e#x":7,fbbb:2,fbb:3,fb:4,f:5,"f#":6,fx:7,"f##":7,"f###":8,"fx#":8,"f#x":8,gbbb:4,gbb:5,gb:6,g:7,"g#":8,gx:9,"g##":9,"g###":10,"gx#":10,"g#x":10,abbb:6,abb:7,ab:8,a:9,"a#":10,ax:11,"a##":11,"a###":12,"ax#":12,"a#x":12,bbbb:8,bbb:9,bb:10,b:11,"b#":12,bx:13,"b##":13,"b###":14,"bx#":14,"b#x":14},Ip=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function Rp(o,t){return new Vt(It(),o,t)}class xn extends ee{constructor(){super(...arguments),this.name="TransportTime"}_now(){return this.context.transport.seconds}}class qt extends we{constructor(){super();const t=D(qt.getDefaults(),arguments,["context"]);this.defaultContext?this.context=this.defaultContext:this.context=t.context}static getDefaults(){return{context:It()}}now(){return this.context.currentTime+this.context.lookAhead}immediate(){return this.context.currentTime}get sampleTime(){return 1/this.context.sampleRate}get blockTime(){return 128/this.context.sampleRate}toSeconds(t){return lp(t),new ee(this.context,t).toSeconds()}toFrequency(t){return new Vt(this.context,t).toFrequency()}toTicks(t){return new xn(this.context,t).toTicks()}_getPartialProperties(t){const e=this.get();return Object.keys(e).forEach(n=>{Gt(t[n])&&delete e[n]}),e}get(){const t=vp(this);return Object.keys(t).forEach(e=>{if(Reflect.has(this,e)){const n=this[e];tt(n)&&tt(n.value)&&tt(n.setValueAtTime)?t[e]=n.value:n instanceof qt?t[e]=n._getPartialProperties(t[e]):Wt(n)||ve(n)||be(n)||cp(n)?t[e]=n:delete t[e]}}),t}set(t){return Object.keys(t).forEach(e=>{Reflect.has(this,e)&&tt(this[e])&&(this[e]&&tt(this[e].value)&&tt(this[e].setValueAtTime)?this[e].value!==t[e]&&(this[e].value=t[e]):this[e]instanceof qt?this[e].set(t[e]):this[e]=t[e])}),this}}class Ti extends Ht{constructor(t="stopped"){super(),this.name="StateTimeline",this._initial=t,this.setStateAtTime(this._initial,0)}getValueAtTime(t){const e=this.get(t);return e!==null?e.state:this._initial}setStateAtTime(t,e,n){return Lt(e,0),this.add(Object.assign({},n,{state:t,time:e})),this}getLastState(t,e){const n=this._search(e);for(let s=n;s>=0;s--){const i=this._timeline[s];if(i.state===t)return i}}getNextState(t,e){const n=this._search(e);if(n!==-1)for(let s=n;s<this._timeline.length;s++){const i=this._timeline[s];if(i.state===t)return i}}}class K extends qt{constructor(){const t=D(K.getDefaults(),arguments,["param","units","convert"]);for(super(t),this.name="Param",this.overridden=!1,this._minOutput=1e-7,W(tt(t.param)&&(We(t.param)||t.param instanceof K),"param must be an AudioParam");!We(t.param);)t.param=t.param._param;this._swappable=tt(t.swappable)?t.swappable:!1,this._swappable?(this.input=this.context.createGain(),this._param=t.param,this.input.connect(this._param)):this._param=this.input=t.param,this._events=new Ht(1e3),this._initialValue=this._param.defaultValue,this.units=t.units,this.convert=t.convert,this._minValue=t.minValue,this._maxValue=t.maxValue,tt(t.value)&&t.value!==this._toType(this._initialValue)&&this.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(qt.getDefaults(),{convert:!0,units:"number"})}get value(){const t=this.now();return this.getValueAtTime(t)}set value(t){this.cancelScheduledValues(this.now()),this.setValueAtTime(t,this.now())}get minValue(){return tt(this._minValue)?this._minValue:this.units==="time"||this.units==="frequency"||this.units==="normalRange"||this.units==="positive"||this.units==="transportTime"||this.units==="ticks"||this.units==="bpm"||this.units==="hertz"||this.units==="samples"?0:this.units==="audioRange"?-1:this.units==="decibels"?-1/0:this._param.minValue}get maxValue(){return tt(this._maxValue)?this._maxValue:this.units==="normalRange"||this.units==="audioRange"?1:this._param.maxValue}_is(t,e){return this.units===e}_assertRange(t){return tt(this.maxValue)&&tt(this.minValue)&&Lt(t,this._fromType(this.minValue),this._fromType(this.maxValue)),t}_fromType(t){return this.convert&&!this.overridden?this._is(t,"time")?this.toSeconds(t):this._is(t,"decibels")?Fr(t):this._is(t,"frequency")?this.toFrequency(t):t:this.overridden?0:t}_toType(t){return this.convert&&this.units==="decibels"?Ep(t):t}setValueAtTime(t,e){const n=this.toSeconds(e),s=this._fromType(t);return W(isFinite(s)&&isFinite(n),`Invalid argument(s) to setValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._assertRange(s),this.log(this.units,"setValueAtTime",t,n),this._events.add({time:n,type:"setValueAtTime",value:s}),this._param.setValueAtTime(s,n),this}getValueAtTime(t){const e=Math.max(this.toSeconds(t),0),n=this._events.getAfter(e),s=this._events.get(e);let i=this._initialValue;if(s===null)i=this._initialValue;else if(s.type==="setTargetAtTime"&&(n===null||n.type==="setValueAtTime")){const r=this._events.getBefore(s.time);let a;r===null?a=this._initialValue:a=r.value,s.type==="setTargetAtTime"&&(i=this._exponentialApproach(s.time,a,s.value,s.constant,e))}else if(n===null)i=s.value;else if(n.type==="linearRampToValueAtTime"||n.type==="exponentialRampToValueAtTime"){let r=s.value;if(s.type==="setTargetAtTime"){const a=this._events.getBefore(s.time);a===null?r=this._initialValue:r=a.value}n.type==="linearRampToValueAtTime"?i=this._linearInterpolate(s.time,r,n.time,n.value,e):i=this._exponentialInterpolate(s.time,r,n.time,n.value,e)}else i=s.value;return this._toType(i)}setRampPoint(t){t=this.toSeconds(t);let e=this.getValueAtTime(t);return this.cancelAndHoldAtTime(t),this._fromType(e)===0&&(e=this._toType(this._minOutput)),this.setValueAtTime(e,t),this}linearRampToValueAtTime(t,e){const n=this._fromType(t),s=this.toSeconds(e);return W(isFinite(n)&&isFinite(s),`Invalid argument(s) to linearRampToValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._assertRange(n),this._events.add({time:s,type:"linearRampToValueAtTime",value:n}),this.log(this.units,"linearRampToValueAtTime",t,s),this._param.linearRampToValueAtTime(n,s),this}exponentialRampToValueAtTime(t,e){let n=this._fromType(t);n=Jt(n,0)?this._minOutput:n,this._assertRange(n);const s=this.toSeconds(e);return W(isFinite(n)&&isFinite(s),`Invalid argument(s) to exponentialRampToValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._events.add({time:s,type:"exponentialRampToValueAtTime",value:n}),this.log(this.units,"exponentialRampToValueAtTime",t,s),this._param.exponentialRampToValueAtTime(n,s),this}exponentialRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.exponentialRampToValueAtTime(t,n+this.toSeconds(e)),this}linearRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.linearRampToValueAtTime(t,n+this.toSeconds(e)),this}targetRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.exponentialApproachValueAtTime(t,n,e),this}exponentialApproachValueAtTime(t,e,n){e=this.toSeconds(e),n=this.toSeconds(n);const s=Math.log(n+1)/Math.log(200);return this.setTargetAtTime(t,e,s),this.cancelAndHoldAtTime(e+n*.9),this.linearRampToValueAtTime(t,e+n),this}setTargetAtTime(t,e,n){const s=this._fromType(t);W(isFinite(n)&&n>0,"timeConstant must be a number greater than 0");const i=this.toSeconds(e);return this._assertRange(s),W(isFinite(s)&&isFinite(i),`Invalid argument(s) to setTargetAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._events.add({constant:n,time:i,type:"setTargetAtTime",value:s}),this.log(this.units,"setTargetAtTime",t,i,n),this._param.setTargetAtTime(s,i,n),this}setValueCurveAtTime(t,e,n,s=1){n=this.toSeconds(n),e=this.toSeconds(e);const i=this._fromType(t[0])*s;this.setValueAtTime(this._toType(i),e);const r=n/(t.length-1);for(let a=1;a<t.length;a++){const c=this._fromType(t[a])*s;this.linearRampToValueAtTime(this._toType(c),e+a*r)}return this}cancelScheduledValues(t){const e=this.toSeconds(t);return W(isFinite(e),`Invalid argument to cancelScheduledValues: ${JSON.stringify(t)}`),this._events.cancel(e),this._param.cancelScheduledValues(e),this.log(this.units,"cancelScheduledValues",e),this}cancelAndHoldAtTime(t){const e=this.toSeconds(t),n=this._fromType(this.getValueAtTime(e));W(isFinite(e),`Invalid argument to cancelAndHoldAtTime: ${JSON.stringify(t)}`),this.log(this.units,"cancelAndHoldAtTime",e,"value="+n);const s=this._events.get(e),i=this._events.getAfter(e);return s&&Jt(s.time,e)?i?(this._param.cancelScheduledValues(i.time),this._events.cancel(i.time)):(this._param.cancelAndHoldAtTime(e),this._events.cancel(e+this.sampleTime)):i&&(this._param.cancelScheduledValues(i.time),this._events.cancel(i.time),i.type==="linearRampToValueAtTime"?this.linearRampToValueAtTime(this._toType(n),e):i.type==="exponentialRampToValueAtTime"&&this.exponentialRampToValueAtTime(this._toType(n),e)),this._events.add({time:e,type:"setValueAtTime",value:n}),this._param.setValueAtTime(n,e),this}rampTo(t,e=.1,n){return this.units==="frequency"||this.units==="bpm"||this.units==="decibels"?this.exponentialRampTo(t,e,n):this.linearRampTo(t,e,n),this}apply(t){const e=this.context.currentTime;t.setValueAtTime(this.getValueAtTime(e),e);const n=this._events.get(e);if(n&&n.type==="setTargetAtTime"){const s=this._events.getAfter(n.time),i=s?s.time:e+2,r=(i-e)/10;for(let a=e;a<i;a+=r)t.linearRampToValueAtTime(this.getValueAtTime(a),a)}return this._events.forEachAfter(this.context.currentTime,s=>{s.type==="cancelScheduledValues"?t.cancelScheduledValues(s.time):s.type==="setTargetAtTime"?t.setTargetAtTime(s.value,s.time,s.constant):t[s.type](s.value,s.time)}),this}setParam(t){W(this._swappable,"The Param must be assigned as 'swappable' in the constructor");const e=this.input;return e.disconnect(this._param),this.apply(t),this._param=t,e.connect(this._param),this}dispose(){return super.dispose(),this._events.dispose(),this}get defaultValue(){return this._toType(this._param.defaultValue)}_exponentialApproach(t,e,n,s,i){return n+(e-n)*Math.exp(-(i-t)/s)}_linearInterpolate(t,e,n,s,i){return e+(s-e)*((i-t)/(n-t))}_exponentialInterpolate(t,e,n,s,i){return e*Math.pow(s/e,(i-t)/(n-t))}}class B extends qt{constructor(){super(...arguments),this._internalChannels=[]}get numberOfInputs(){return tt(this.input)?We(this.input)||this.input instanceof K?1:this.input.numberOfInputs:0}get numberOfOutputs(){return tt(this.output)?this.output.numberOfOutputs:0}_isAudioNode(t){return tt(t)&&(t instanceof B||Ae(t))}_getInternalNodes(){const t=this._internalChannels.slice(0);return this._isAudioNode(this.input)&&t.push(this.input),this._isAudioNode(this.output)&&this.input!==this.output&&t.push(this.output),t}_setChannelProperties(t){this._getInternalNodes().forEach(n=>{n.channelCount=t.channelCount,n.channelCountMode=t.channelCountMode,n.channelInterpretation=t.channelInterpretation})}_getChannelProperties(){const t=this._getInternalNodes();W(t.length>0,"ToneAudioNode does not have any internal nodes");const e=t[0];return{channelCount:e.channelCount,channelCountMode:e.channelCountMode,channelInterpretation:e.channelInterpretation}}get channelCount(){return this._getChannelProperties().channelCount}set channelCount(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelCount:t}))}get channelCountMode(){return this._getChannelProperties().channelCountMode}set channelCountMode(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelCountMode:t}))}get channelInterpretation(){return this._getChannelProperties().channelInterpretation}set channelInterpretation(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelInterpretation:t}))}connect(t,e=0,n=0){return se(this,t,e,n),this}toDestination(){return this.connect(this.context.destination),this}toMaster(){return Ts("toMaster() has been renamed toDestination()"),this.toDestination()}disconnect(t,e=0,n=0){return Vr(this,t,e,n),this}chain(...t){return Me(this,...t),this}fan(...t){return t.forEach(e=>this.connect(e)),this}dispose(){return super.dispose(),tt(this.input)&&(this.input instanceof B?this.input.dispose():Ae(this.input)&&this.input.disconnect()),tt(this.output)&&(this.output instanceof B?this.output.dispose():Ae(this.output)&&this.output.disconnect()),this._internalChannels=[],this}}function Me(...o){const t=o.shift();o.reduce((e,n)=>(e instanceof B?e.connect(n):Ae(e)&&se(e,n),n),t)}function se(o,t,e=0,n=0){for(W(tt(o),"Cannot connect from undefined node"),W(tt(t),"Cannot connect to undefined node"),(t instanceof B||Ae(t))&&W(t.numberOfInputs>0,"Cannot connect to node with no inputs"),W(o.numberOfOutputs>0,"Cannot connect from node with no outputs");t instanceof B||t instanceof K;)tt(t.input)&&(t=t.input);for(;o instanceof B;)tt(o.output)&&(o=o.output);We(t)?o.connect(t,e):o.connect(t,e,n)}function Vr(o,t,e=0,n=0){if(tt(t))for(;t instanceof B;)t=t.input;for(;!Ae(o);)tt(o.output)&&(o=o.output);We(t)?o.disconnect(t,e):Ae(t)?o.disconnect(t,e,n):o.disconnect()}class H extends B{constructor(){const t=D(H.getDefaults(),arguments,["gain","units"]);super(t),this.name="Gain",this._gainNode=this.context.createGain(),this.input=this._gainNode,this.output=this._gainNode,this.gain=new K({context:this.context,convert:t.convert,param:this._gainNode.gain,units:t.units,value:t.gain,minValue:t.minValue,maxValue:t.maxValue}),Y(this,"gain")}static getDefaults(){return Object.assign(B.getDefaults(),{convert:!0,gain:1,units:"gain"})}dispose(){return super.dispose(),this._gainNode.disconnect(),this.gain.dispose(),this}}class ln extends B{constructor(t){super(t),this.onended=st,this._startTime=-1,this._stopTime=-1,this._timeout=-1,this.output=new H({context:this.context,gain:0}),this._gainNode=this.output,this.getStateAtTime=function(e){const n=this.toSeconds(e);return this._startTime!==-1&&n>=this._startTime&&(this._stopTime===-1||n<=this._stopTime)?"started":"stopped"},this._fadeIn=t.fadeIn,this._fadeOut=t.fadeOut,this._curve=t.curve,this.onended=t.onended}static getDefaults(){return Object.assign(B.getDefaults(),{curve:"linear",fadeIn:0,fadeOut:0,onended:st})}_startGain(t,e=1){W(this._startTime===-1,"Source cannot be started more than once");const n=this.toSeconds(this._fadeIn);return this._startTime=t+n,this._startTime=Math.max(this._startTime,this.context.currentTime),n>0?(this._gainNode.gain.setValueAtTime(0,t),this._curve==="linear"?this._gainNode.gain.linearRampToValueAtTime(e,t+n):this._gainNode.gain.exponentialApproachValueAtTime(e,t,n)):this._gainNode.gain.setValueAtTime(e,t),this}stop(t){return this.log("stop",t),this._stopGain(this.toSeconds(t)),this}_stopGain(t){W(this._startTime!==-1,"'start' must be called before 'stop'"),this.cancelStop();const e=this.toSeconds(this._fadeOut);return this._stopTime=this.toSeconds(t)+e,this._stopTime=Math.max(this._stopTime,this.now()),e>0?this._curve==="linear"?this._gainNode.gain.linearRampTo(0,e,t):this._gainNode.gain.targetRampTo(0,e,t):(this._gainNode.gain.cancelAndHoldAtTime(t),this._gainNode.gain.setValueAtTime(0,t)),this.context.clearTimeout(this._timeout),this._timeout=this.context.setTimeout(()=>{const n=this._curve==="exponential"?e*2:0;this._stopSource(this.now()+n),this._onended()},this._stopTime-this.context.currentTime),this}_onended(){if(this.onended!==st&&(this.onended(this),this.onended=st,!this.context.isOffline)){const t=()=>this.dispose();typeof requestIdleCallback<"u"?requestIdleCallback(t):setTimeout(t,10)}}get state(){return this.getStateAtTime(this.now())}cancelStop(){return this.log("cancelStop"),W(this._startTime!==-1,"Source is not started"),this._gainNode.gain.cancelScheduledValues(this._startTime+this.sampleTime),this.context.clearTimeout(this._timeout),this._stopTime=-1,this}dispose(){return super.dispose(),this._gainNode.dispose(),this.onended=st,this}}class Ci extends ln{constructor(){const t=D(Ci.getDefaults(),arguments,["offset"]);super(t),this.name="ToneConstantSource",this._source=this.context.createConstantSource(),se(this._source,this._gainNode),this.offset=new K({context:this.context,convert:t.convert,param:this._source.offset,units:t.units,value:t.offset,minValue:t.minValue,maxValue:t.maxValue})}static getDefaults(){return Object.assign(ln.getDefaults(),{convert:!0,offset:1,units:"number"})}start(t){const e=this.toSeconds(t);return this.log("start",e),this._startGain(e),this._source.start(e),this}_stopSource(t){this._source.stop(t)}dispose(){return super.dispose(),this.state==="started"&&this.stop(),this._source.disconnect(),this.offset.dispose(),this}}class J extends B{constructor(){const t=D(J.getDefaults(),arguments,["value","units"]);super(t),this.name="Signal",this.override=!0,this.output=this._constantSource=new Ci({context:this.context,convert:t.convert,offset:t.value,units:t.units,minValue:t.minValue,maxValue:t.maxValue}),this._constantSource.start(0),this.input=this._param=this._constantSource.offset}static getDefaults(){return Object.assign(B.getDefaults(),{convert:!0,units:"number",value:0})}connect(t,e=0,n=0){return As(this,t,e,n),this}dispose(){return super.dispose(),this._param.dispose(),this._constantSource.dispose(),this}setValueAtTime(t,e){return this._param.setValueAtTime(t,e),this}getValueAtTime(t){return this._param.getValueAtTime(t)}setRampPoint(t){return this._param.setRampPoint(t),this}linearRampToValueAtTime(t,e){return this._param.linearRampToValueAtTime(t,e),this}exponentialRampToValueAtTime(t,e){return this._param.exponentialRampToValueAtTime(t,e),this}exponentialRampTo(t,e,n){return this._param.exponentialRampTo(t,e,n),this}linearRampTo(t,e,n){return this._param.linearRampTo(t,e,n),this}targetRampTo(t,e,n){return this._param.targetRampTo(t,e,n),this}exponentialApproachValueAtTime(t,e,n){return this._param.exponentialApproachValueAtTime(t,e,n),this}setTargetAtTime(t,e,n){return this._param.setTargetAtTime(t,e,n),this}setValueCurveAtTime(t,e,n,s){return this._param.setValueCurveAtTime(t,e,n,s),this}cancelScheduledValues(t){return this._param.cancelScheduledValues(t),this}cancelAndHoldAtTime(t){return this._param.cancelAndHoldAtTime(t),this}rampTo(t,e,n){return this._param.rampTo(t,e,n),this}get value(){return this._param.value}set value(t){this._param.value=t}get convert(){return this._param.convert}set convert(t){this._param.convert=t}get units(){return this._param.units}get overridden(){return this._param.overridden}set overridden(t){this._param.overridden=t}get maxValue(){return this._param.maxValue}get minValue(){return this._param.minValue}apply(t){return this._param.apply(t),this}}function As(o,t,e,n){(t instanceof K||We(t)||t instanceof J&&t.override)&&(t.cancelScheduledValues(0),t.setValueAtTime(0,0),t instanceof J&&(t.overridden=!0)),se(o,t,e,n)}class ki extends K{constructor(){const t=D(ki.getDefaults(),arguments,["value"]);super(t),this.name="TickParam",this._events=new Ht(1/0),this._multiplier=1,this._multiplier=t.multiplier,this._events.cancel(0),this._events.add({ticks:0,time:0,type:"setValueAtTime",value:this._fromType(t.value)}),this.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(K.getDefaults(),{multiplier:1,units:"hertz",value:1})}setTargetAtTime(t,e,n){e=this.toSeconds(e),this.setRampPoint(e);const s=this._fromType(t),i=this._events.get(e),r=Math.round(Math.max(1/n,1));for(let a=0;a<=r;a++){const c=n*a+e,l=this._exponentialApproach(i.time,i.value,s,n,c);this.linearRampToValueAtTime(this._toType(l),c)}return this}setValueAtTime(t,e){const n=this.toSeconds(e);super.setValueAtTime(t,e);const s=this._events.get(n),i=this._events.previousEvent(s),r=this._getTicksUntilEvent(i,n);return s.ticks=Math.max(r,0),this}linearRampToValueAtTime(t,e){const n=this.toSeconds(e);super.linearRampToValueAtTime(t,e);const s=this._events.get(n),i=this._events.previousEvent(s),r=this._getTicksUntilEvent(i,n);return s.ticks=Math.max(r,0),this}exponentialRampToValueAtTime(t,e){e=this.toSeconds(e);const n=this._fromType(t),s=this._events.get(e),i=Math.round(Math.max((e-s.time)*10,1)),r=(e-s.time)/i;for(let a=0;a<=i;a++){const c=r*a+s.time,l=this._exponentialInterpolate(s.time,s.value,e,n,c);this.linearRampToValueAtTime(this._toType(l),c)}return this}_getTicksUntilEvent(t,e){if(t===null)t={ticks:0,time:0,type:"setValueAtTime",value:0};else if(Gt(t.ticks)){const r=this._events.previousEvent(t);t.ticks=this._getTicksUntilEvent(r,t.time)}const n=this._fromType(this.getValueAtTime(t.time));let s=this._fromType(this.getValueAtTime(e));const i=this._events.get(e);return i&&i.time===e&&i.type==="setValueAtTime"&&(s=this._fromType(this.getValueAtTime(e-this.sampleTime))),.5*(e-t.time)*(n+s)+t.ticks}getTicksAtTime(t){const e=this.toSeconds(t),n=this._events.get(e);return Math.max(this._getTicksUntilEvent(n,e),0)}getDurationOfTicks(t,e){const n=this.toSeconds(e),s=this.getTicksAtTime(e);return this.getTimeOfTick(s+t)-n}getTimeOfTick(t){const e=this._events.get(t,"ticks"),n=this._events.getAfter(t,"ticks");if(e&&e.ticks===t)return e.time;if(e&&n&&n.type==="linearRampToValueAtTime"&&e.value!==n.value){const s=this._fromType(this.getValueAtTime(e.time)),r=(this._fromType(this.getValueAtTime(n.time))-s)/(n.time-e.time),a=Math.sqrt(Math.pow(s,2)-2*r*(e.ticks-t)),c=(-s+a)/r,l=(-s-a)/r;return(c>0?c:l)+e.time}else return e?e.value===0?1/0:e.time+(t-e.ticks)/e.value:t/this._initialValue}ticksToTime(t,e){return this.getDurationOfTicks(t,e)}timeToTicks(t,e){const n=this.toSeconds(e),s=this.toSeconds(t),i=this.getTicksAtTime(n);return this.getTicksAtTime(n+s)-i}_fromType(t){return this.units==="bpm"&&this.multiplier?1/(60/t/this.multiplier):super._fromType(t)}_toType(t){return this.units==="bpm"&&this.multiplier?t/this.multiplier*60:super._toType(t)}get multiplier(){return this._multiplier}set multiplier(t){const e=this.value;this._multiplier=t,this.cancelScheduledValues(0),this.setValueAtTime(e,0)}}class Ei extends J{constructor(){const t=D(Ei.getDefaults(),arguments,["value"]);super(t),this.name="TickSignal",this.input=this._param=new ki({context:this.context,convert:t.convert,multiplier:t.multiplier,param:this._constantSource.offset,units:t.units,value:t.value})}static getDefaults(){return Object.assign(J.getDefaults(),{multiplier:1,units:"hertz",value:1})}ticksToTime(t,e){return this._param.ticksToTime(t,e)}timeToTicks(t,e){return this._param.timeToTicks(t,e)}getTimeOfTick(t){return this._param.getTimeOfTick(t)}getDurationOfTicks(t,e){return this._param.getDurationOfTicks(t,e)}getTicksAtTime(t){return this._param.getTicksAtTime(t)}get multiplier(){return this._param.multiplier}set multiplier(t){this._param.multiplier=t}dispose(){return super.dispose(),this._param.dispose(),this}}class Si extends qt{constructor(){const t=D(Si.getDefaults(),arguments,["frequency"]);super(t),this.name="TickSource",this._state=new Ti,this._tickOffset=new Ht,this._ticksAtTime=new Ht,this._secondsAtTime=new Ht,this.frequency=new Ei({context:this.context,units:t.units,value:t.frequency}),Y(this,"frequency"),this._state.setStateAtTime("stopped",0),this.setTicksAtTime(0,0)}static getDefaults(){return Object.assign({frequency:1,units:"hertz"},qt.getDefaults())}get state(){return this.getStateAtTime(this.now())}start(t,e){const n=this.toSeconds(t);return this._state.getValueAtTime(n)!=="started"&&(this._state.setStateAtTime("started",n),tt(e)&&this.setTicksAtTime(e,n),this._ticksAtTime.cancel(n),this._secondsAtTime.cancel(n)),this}stop(t){const e=this.toSeconds(t);if(this._state.getValueAtTime(e)==="stopped"){const n=this._state.get(e);n&&n.time>0&&(this._tickOffset.cancel(n.time),this._state.cancel(n.time))}return this._state.cancel(e),this._state.setStateAtTime("stopped",e),this.setTicksAtTime(0,e),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e),this}pause(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)==="started"&&(this._state.setStateAtTime("paused",e),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e)),this}cancel(t){return t=this.toSeconds(t),this._state.cancel(t),this._tickOffset.cancel(t),this._ticksAtTime.cancel(t),this._secondsAtTime.cancel(t),this}getTicksAtTime(t){const e=this.toSeconds(t),n=this._state.getLastState("stopped",e),s=this._ticksAtTime.get(e),i={state:"paused",time:e};this._state.add(i);let r=s||n,a=s?s.ticks:0,c=null;return this._state.forEachBetween(r.time,e+this.sampleTime,l=>{let h=r.time;const u=this._tickOffset.get(l.time);u&&u.time>=r.time&&(a=u.ticks,h=u.time),r.state==="started"&&l.state!=="started"&&(a+=this.frequency.getTicksAtTime(l.time)-this.frequency.getTicksAtTime(h),l.time!==i.time&&(c={state:l.state,time:l.time,ticks:a})),r=l}),this._state.remove(i),c&&this._ticksAtTime.add(c),a}get ticks(){return this.getTicksAtTime(this.now())}set ticks(t){this.setTicksAtTime(t,this.now())}get seconds(){return this.getSecondsAtTime(this.now())}set seconds(t){const e=this.now(),n=this.frequency.timeToTicks(t,e);this.setTicksAtTime(n,e)}getSecondsAtTime(t){t=this.toSeconds(t);const e=this._state.getLastState("stopped",t),n={state:"paused",time:t};this._state.add(n);const s=this._secondsAtTime.get(t);let i=s||e,r=s?s.seconds:0,a=null;return this._state.forEachBetween(i.time,t+this.sampleTime,c=>{let l=i.time;const h=this._tickOffset.get(c.time);h&&h.time>=i.time&&(r=h.seconds,l=h.time),i.state==="started"&&c.state!=="started"&&(r+=c.time-l,c.time!==n.time&&(a={state:c.state,time:c.time,seconds:r})),i=c}),this._state.remove(n),a&&this._secondsAtTime.add(a),r}setTicksAtTime(t,e){return e=this.toSeconds(e),this._tickOffset.cancel(e),this._tickOffset.add({seconds:this.frequency.getDurationOfTicks(t,e),ticks:t,time:e}),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e),this}getStateAtTime(t){return t=this.toSeconds(t),this._state.getValueAtTime(t)}getTimeOfTick(t,e=this.now()){const n=this._tickOffset.get(e),s=this._state.get(e),i=Math.max(n.time,s.time),r=this.frequency.getTicksAtTime(i)+t-n.ticks;return this.frequency.getTimeOfTick(r)}forEachTickBetween(t,e,n){let s=this._state.get(t);this._state.forEachBetween(t,e,r=>{s&&s.state==="started"&&r.state!=="started"&&this.forEachTickBetween(Math.max(s.time,t),r.time-this.sampleTime,n),s=r});let i=null;if(s&&s.state==="started"){const r=Math.max(s.time,t),a=this.frequency.getTicksAtTime(r),c=this.frequency.getTicksAtTime(s.time),l=a-c;let h=Math.ceil(l)-l;h=Jt(h,1)?0:h;let u=this.frequency.getTimeOfTick(a+h);for(;u<e;){try{n(u,Math.round(this.getTicksAtTime(u)))}catch(d){i=d;break}u+=this.frequency.getDurationOfTicks(1,u)}}if(i)throw i;return this}dispose(){return super.dispose(),this._state.dispose(),this._tickOffset.dispose(),this._ticksAtTime.dispose(),this._secondsAtTime.dispose(),this.frequency.dispose(),this}}class Ms extends qt{constructor(){const t=D(Ms.getDefaults(),arguments,["callback","frequency"]);super(t),this.name="Clock",this.callback=st,this._lastUpdate=0,this._state=new Ti("stopped"),this._boundLoop=this._loop.bind(this),this.callback=t.callback,this._tickSource=new Si({context:this.context,frequency:t.frequency,units:t.units}),this._lastUpdate=0,this.frequency=this._tickSource.frequency,Y(this,"frequency"),this._state.setStateAtTime("stopped",0),this.context.on("tick",this._boundLoop)}static getDefaults(){return Object.assign(qt.getDefaults(),{callback:st,frequency:1,units:"hertz"})}get state(){return this._state.getValueAtTime(this.now())}start(t,e){Ar(this.context);const n=this.toSeconds(t);return this.log("start",n),this._state.getValueAtTime(n)!=="started"&&(this._state.setStateAtTime("started",n),this._tickSource.start(n,e),n<this._lastUpdate&&this.emit("start",n,e)),this}stop(t){const e=this.toSeconds(t);return this.log("stop",e),this._state.cancel(e),this._state.setStateAtTime("stopped",e),this._tickSource.stop(e),e<this._lastUpdate&&this.emit("stop",e),this}pause(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)==="started"&&(this._state.setStateAtTime("paused",e),this._tickSource.pause(e),e<this._lastUpdate&&this.emit("pause",e)),this}get ticks(){return Math.ceil(this.getTicksAtTime(this.now()))}set ticks(t){this._tickSource.ticks=t}get seconds(){return this._tickSource.seconds}set seconds(t){this._tickSource.seconds=t}getSecondsAtTime(t){return this._tickSource.getSecondsAtTime(t)}setTicksAtTime(t,e){return this._tickSource.setTicksAtTime(t,e),this}getTimeOfTick(t,e=this.now()){return this._tickSource.getTimeOfTick(t,e)}getTicksAtTime(t){return this._tickSource.getTicksAtTime(t)}nextTickTime(t,e){const n=this.toSeconds(e),s=this.getTicksAtTime(n);return this._tickSource.getTimeOfTick(s+t,n)}_loop(){const t=this._lastUpdate,e=this.now();this._lastUpdate=e,this.log("loop",t,e),t!==e&&(this._state.forEachBetween(t,e,n=>{switch(n.state){case"started":const s=this._tickSource.getTicksAtTime(n.time);this.emit("start",n.time,s);break;case"stopped":n.time!==0&&this.emit("stop",n.time);break;case"paused":this.emit("pause",n.time);break}}),this._tickSource.forEachTickBetween(t,e,(n,s)=>{this.callback(n,s)}))}getStateAtTime(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)}dispose(){return super.dispose(),this.context.off("tick",this._boundLoop),this._tickSource.dispose(),this._state.dispose(),this}}On.mixin(Ms);class hn extends B{constructor(){const t=D(hn.getDefaults(),arguments,["delayTime","maxDelay"]);super(t),this.name="Delay";const e=this.toSeconds(t.maxDelay);this._maxDelay=Math.max(e,this.toSeconds(t.delayTime)),this._delayNode=this.input=this.output=this.context.createDelay(e),this.delayTime=new K({context:this.context,param:this._delayNode.delayTime,units:"time",value:t.delayTime,minValue:0,maxValue:this.maxDelay}),Y(this,"delayTime")}static getDefaults(){return Object.assign(B.getDefaults(),{delayTime:0,maxDelay:1})}get maxDelay(){return this._maxDelay}dispose(){return super.dispose(),this._delayNode.disconnect(),this.delayTime.dispose(),this}}class yn extends B{constructor(){const t=D(yn.getDefaults(),arguments,["volume"]);super(t),this.name="Volume",this.input=this.output=new H({context:this.context,gain:t.volume,units:"decibels"}),this.volume=this.output.gain,Y(this,"volume"),this._unmutedVolume=t.volume,this.mute=t.mute}static getDefaults(){return Object.assign(B.getDefaults(),{mute:!1,volume:0})}get mute(){return this.volume.value===-1/0}set mute(t){!this.mute&&t?(this._unmutedVolume=this.volume.value,this.volume.value=-1/0):this.mute&&!t&&(this.volume.value=this._unmutedVolume)}dispose(){return super.dispose(),this.input.dispose(),this.volume.dispose(),this}}class Ai extends B{constructor(){const t=D(Ai.getDefaults(),arguments);super(t),this.name="Destination",this.input=new yn({context:this.context}),this.output=new H({context:this.context}),this.volume=this.input.volume,Me(this.input,this.output,this.context.rawContext.destination),this.mute=t.mute,this._internalChannels=[this.input,this.context.rawContext.destination,this.output]}static getDefaults(){return Object.assign(B.getDefaults(),{mute:!1,volume:0})}get mute(){return this.input.mute}set mute(t){this.input.mute=t}chain(...t){return this.input.disconnect(),t.unshift(this.input),t.push(this.output),Me(...t),this}get maxChannelCount(){return this.context.rawContext.destination.maxChannelCount}dispose(){return super.dispose(),this.volume.dispose(),this}}Cs(o=>{o.destination=new Ai({context:o})});ks(o=>{o.destination.dispose()});class Np extends B{constructor(){super(...arguments),this.name="Listener",this.positionX=new K({context:this.context,param:this.context.rawContext.listener.positionX}),this.positionY=new K({context:this.context,param:this.context.rawContext.listener.positionY}),this.positionZ=new K({context:this.context,param:this.context.rawContext.listener.positionZ}),this.forwardX=new K({context:this.context,param:this.context.rawContext.listener.forwardX}),this.forwardY=new K({context:this.context,param:this.context.rawContext.listener.forwardY}),this.forwardZ=new K({context:this.context,param:this.context.rawContext.listener.forwardZ}),this.upX=new K({context:this.context,param:this.context.rawContext.listener.upX}),this.upY=new K({context:this.context,param:this.context.rawContext.listener.upY}),this.upZ=new K({context:this.context,param:this.context.rawContext.listener.upZ})}static getDefaults(){return Object.assign(B.getDefaults(),{positionX:0,positionY:0,positionZ:0,forwardX:0,forwardY:0,forwardZ:-1,upX:0,upY:1,upZ:0})}dispose(){return super.dispose(),this.positionX.dispose(),this.positionY.dispose(),this.positionZ.dispose(),this.forwardX.dispose(),this.forwardY.dispose(),this.forwardZ.dispose(),this.upX.dispose(),this.upY.dispose(),this.upZ.dispose(),this}}Cs(o=>{o.listener=new Np({context:o})});ks(o=>{o.listener.dispose()});class Mi extends we{constructor(){super(),this.name="ToneAudioBuffers",this._buffers=new Map,this._loadingCount=0;const t=D(Mi.getDefaults(),arguments,["urls","onload","baseUrl"],"urls");this.baseUrl=t.baseUrl,Object.keys(t.urls).forEach(e=>{this._loadingCount++;const n=t.urls[e];this.add(e,n,this._bufferLoaded.bind(this,t.onload),t.onerror)})}static getDefaults(){return{baseUrl:"",onerror:st,onload:st,urls:{}}}has(t){return this._buffers.has(t.toString())}get(t){return W(this.has(t),`ToneAudioBuffers has no buffer named: ${t}`),this._buffers.get(t.toString())}_bufferLoaded(t){this._loadingCount--,this._loadingCount===0&&t&&t()}get loaded(){return Array.from(this._buffers).every(([t,e])=>e.loaded)}add(t,e,n=st,s=st){return be(e)?(this.baseUrl&&e.trim().substring(0,11).toLowerCase()==="data:audio/"&&(this.baseUrl=""),this._buffers.set(t.toString(),new rt(this.baseUrl+e,n,s))):this._buffers.set(t.toString(),new rt(e,n,s)),this}dispose(){return super.dispose(),this._buffers.forEach(t=>t.dispose()),this._buffers.clear(),this}}class us extends Vt{constructor(){super(...arguments),this.name="MidiClass",this.defaultUnits="midi"}_frequencyToUnits(t){return qe(super._frequencyToUnits(t))}_ticksToUnits(t){return qe(super._ticksToUnits(t))}_beatsToUnits(t){return qe(super._beatsToUnits(t))}_secondsToUnits(t){return qe(super._secondsToUnits(t))}toMidi(){return this.valueOf()}toFrequency(){return Lr(this.toMidi())}transpose(t){return new us(this.context,this.toMidi()+t)}}class nn extends xn{constructor(){super(...arguments),this.name="Ticks",this.defaultUnits="i"}_now(){return this.context.transport.ticks}_beatsToUnits(t){return this._getPPQ()*t}_secondsToUnits(t){return Math.floor(t/(60/this._getBpm())*this._getPPQ())}_ticksToUnits(t){return t}toTicks(){return this.valueOf()}toSeconds(){return this.valueOf()/this._getPPQ()*(60/this._getBpm())}}class Pp extends qt{constructor(){super(...arguments),this.name="Draw",this.expiration=.25,this.anticipation=.008,this._events=new Ht,this._boundDrawLoop=this._drawLoop.bind(this),this._animationFrame=-1}schedule(t,e){return this._events.add({callback:t,time:this.toSeconds(e)}),this._events.length===1&&(this._animationFrame=requestAnimationFrame(this._boundDrawLoop)),this}cancel(t){return this._events.cancel(this.toSeconds(t)),this}_drawLoop(){const t=this.context.currentTime;this._events.forEachBefore(t+this.anticipation,e=>{t-e.time<=this.expiration&&e.callback(),this._events.remove(e)}),this._events.length>0&&(this._animationFrame=requestAnimationFrame(this._boundDrawLoop))}dispose(){return super.dispose(),this._events.dispose(),cancelAnimationFrame(this._animationFrame),this}}Cs(o=>{o.draw=new Pp({context:o})});ks(o=>{o.draw.dispose()});class Dp extends we{constructor(){super(...arguments),this.name="IntervalTimeline",this._root=null,this._length=0}add(t){W(tt(t.time),"Events must have a time property"),W(tt(t.duration),"Events must have a duration parameter"),t.time=t.time.valueOf();let e=new Fp(t.time,t.time+t.duration,t);for(this._root===null?this._root=e:this._root.insert(e),this._length++;e!==null;)e.updateHeight(),e.updateMax(),this._rebalance(e),e=e.parent;return this}remove(t){if(this._root!==null){const e=[];this._root.search(t.time,e);for(const n of e)if(n.event===t){this._removeNode(n),this._length--;break}}return this}get length(){return this._length}cancel(t){return this.forEachFrom(t,e=>this.remove(e)),this}_setRoot(t){this._root=t,this._root!==null&&(this._root.parent=null)}_replaceNodeInParent(t,e){t.parent!==null?(t.isLeftChild()?t.parent.left=e:t.parent.right=e,this._rebalance(t.parent)):this._setRoot(e)}_removeNode(t){if(t.left===null&&t.right===null)this._replaceNodeInParent(t,null);else if(t.right===null)this._replaceNodeInParent(t,t.left);else if(t.left===null)this._replaceNodeInParent(t,t.right);else{const e=t.getBalance();let n,s=null;if(e>0)if(t.left.right===null)n=t.left,n.right=t.right,s=n;else{for(n=t.left.right;n.right!==null;)n=n.right;n.parent&&(n.parent.right=n.left,s=n.parent,n.left=t.left,n.right=t.right)}else if(t.right.left===null)n=t.right,n.left=t.left,s=n;else{for(n=t.right.left;n.left!==null;)n=n.left;n.parent&&(n.parent.left=n.right,s=n.parent,n.left=t.left,n.right=t.right)}t.parent!==null?t.isLeftChild()?t.parent.left=n:t.parent.right=n:this._setRoot(n),s&&this._rebalance(s)}t.dispose()}_rotateLeft(t){const e=t.parent,n=t.isLeftChild(),s=t.right;s&&(t.right=s.left,s.left=t),e!==null?n?e.left=s:e.right=s:this._setRoot(s)}_rotateRight(t){const e=t.parent,n=t.isLeftChild(),s=t.left;s&&(t.left=s.right,s.right=t),e!==null?n?e.left=s:e.right=s:this._setRoot(s)}_rebalance(t){const e=t.getBalance();e>1&&t.left?t.left.getBalance()<0?this._rotateLeft(t.left):this._rotateRight(t):e<-1&&t.right&&(t.right.getBalance()>0?this._rotateRight(t.right):this._rotateLeft(t))}get(t){if(this._root!==null){const e=[];if(this._root.search(t,e),e.length>0){let n=e[0];for(let s=1;s<e.length;s++)e[s].low>n.low&&(n=e[s]);return n.event}}return null}forEach(t){if(this._root!==null){const e=[];this._root.traverse(n=>e.push(n)),e.forEach(n=>{n.event&&t(n.event)})}return this}forEachAtTime(t,e){if(this._root!==null){const n=[];this._root.search(t,n),n.forEach(s=>{s.event&&e(s.event)})}return this}forEachFrom(t,e){if(this._root!==null){const n=[];this._root.searchAfter(t,n),n.forEach(s=>{s.event&&e(s.event)})}return this}dispose(){return super.dispose(),this._root!==null&&this._root.traverse(t=>t.dispose()),this._root=null,this}}class Fp{constructor(t,e,n){this._left=null,this._right=null,this.parent=null,this.height=0,this.event=n,this.low=t,this.high=e,this.max=this.high}insert(t){t.low<=this.low?this.left===null?this.left=t:this.left.insert(t):this.right===null?this.right=t:this.right.insert(t)}search(t,e){t>this.max||(this.left!==null&&this.left.search(t,e),this.low<=t&&this.high>t&&e.push(this),!(this.low>t)&&this.right!==null&&this.right.search(t,e))}searchAfter(t,e){this.low>=t&&(e.push(this),this.left!==null&&this.left.searchAfter(t,e)),this.right!==null&&this.right.searchAfter(t,e)}traverse(t){t(this),this.left!==null&&this.left.traverse(t),this.right!==null&&this.right.traverse(t)}updateHeight(){this.left!==null&&this.right!==null?this.height=Math.max(this.left.height,this.right.height)+1:this.right!==null?this.height=this.right.height+1:this.left!==null?this.height=this.left.height+1:this.height=0}updateMax(){this.max=this.high,this.left!==null&&(this.max=Math.max(this.max,this.left.max)),this.right!==null&&(this.max=Math.max(this.max,this.right.max))}getBalance(){let t=0;return this.left!==null&&this.right!==null?t=this.left.height-this.right.height:this.left!==null?t=this.left.height+1:this.right!==null&&(t=-(this.right.height+1)),t}isLeftChild(){return this.parent!==null&&this.parent.left===this}get left(){return this._left}set left(t){this._left=t,t!==null&&(t.parent=this),this.updateHeight(),this.updateMax()}get right(){return this._right}set right(t){this._right=t,t!==null&&(t.parent=this),this.updateHeight(),this.updateMax()}dispose(){this.parent=null,this._left=null,this._right=null,this.event=null}}class Bp extends we{constructor(t){super(),this.name="TimelineValue",this._timeline=new Ht({memory:10}),this._initialValue=t}set(t,e){return this._timeline.add({value:t,time:e}),this}get(t){const e=this._timeline.get(t);return e?e.value:this._initialValue}}class ue extends B{constructor(){super(D(ue.getDefaults(),arguments,["context"]))}connect(t,e=0,n=0){return As(this,t,e,n),this}}class He extends ue{constructor(){const t=D(He.getDefaults(),arguments,["mapping","length"]);super(t),this.name="WaveShaper",this._shaper=this.context.createWaveShaper(),this.input=this._shaper,this.output=this._shaper,Wt(t.mapping)||t.mapping instanceof Float32Array?this.curve=Float32Array.from(t.mapping):ap(t.mapping)&&this.setMap(t.mapping,t.length)}static getDefaults(){return Object.assign(J.getDefaults(),{length:1024})}setMap(t,e=1024){const n=new Float32Array(e);for(let s=0,i=e;s<i;s++){const r=s/(i-1)*2-1;n[s]=t(r,s)}return this.curve=n,this}get curve(){return this._shaper.curve}set curve(t){this._shaper.curve=t}get oversample(){return this._shaper.oversample}set oversample(t){const e=["none","2x","4x"].some(n=>n.includes(t));W(e,"oversampling must be either 'none', '2x', or '4x'"),this._shaper.oversample=t}dispose(){return super.dispose(),this._shaper.disconnect(),this}}class Is extends ue{constructor(){const t=D(Is.getDefaults(),arguments,["value"]);super(t),this.name="Pow",this._exponentScaler=this.input=this.output=new He({context:this.context,mapping:this._expFunc(t.value),length:8192}),this._exponent=t.value}static getDefaults(){return Object.assign(ue.getDefaults(),{value:1})}_expFunc(t){return e=>Math.pow(Math.abs(e),t)}get value(){return this._exponent}set value(t){this._exponent=t,this._exponentScaler.setMap(this._expFunc(this._exponent))}dispose(){return super.dispose(),this._exponentScaler.dispose(),this}}class Ie{constructor(t,e){this.id=Ie._eventId++,this._remainderTime=0;const n=Object.assign(Ie.getDefaults(),e);this.transport=t,this.callback=n.callback,this._once=n.once,this.time=Math.floor(n.time),this._remainderTime=n.time-this.time}static getDefaults(){return{callback:st,once:!1,time:0}}get floatTime(){return this.time+this._remainderTime}invoke(t){if(this.callback){const e=this.transport.bpm.getDurationOfTicks(1,t);this.callback(t+this._remainderTime*e),this._once&&this.transport.clear(this.id)}}dispose(){return this.callback=void 0,this}}Ie._eventId=0;class Ii extends Ie{constructor(t,e){super(t,e),this._currentId=-1,this._nextId=-1,this._nextTick=this.time,this._boundRestart=this._restart.bind(this);const n=Object.assign(Ii.getDefaults(),e);this.duration=n.duration,this._interval=n.interval,this._nextTick=n.time,this.transport.on("start",this._boundRestart),this.transport.on("loopStart",this._boundRestart),this.transport.on("ticks",this._boundRestart),this.context=this.transport.context,this._restart()}static getDefaults(){return Object.assign({},Ie.getDefaults(),{duration:1/0,interval:1,once:!1})}invoke(t){this._createEvents(t),super.invoke(t)}_createEvent(){return hs(this._nextTick,this.floatTime+this.duration)?this.transport.scheduleOnce(this.invoke.bind(this),new nn(this.context,this._nextTick).toSeconds()):-1}_createEvents(t){hs(this._nextTick+this._interval,this.floatTime+this.duration)&&(this._nextTick+=this._interval,this._currentId=this._nextId,this._nextId=this.transport.scheduleOnce(this.invoke.bind(this),new nn(this.context,this._nextTick).toSeconds()))}_restart(t){this.transport.clear(this._currentId),this.transport.clear(this._nextId),this._nextTick=this.floatTime;const e=this.transport.getTicksAtTime(t);cn(e,this.time)&&(this._nextTick=this.floatTime+Math.ceil((e-this.floatTime)/this._interval)*this._interval),this._currentId=this._createEvent(),this._nextTick+=this._interval,this._nextId=this._createEvent()}dispose(){return super.dispose(),this.transport.clear(this._currentId),this.transport.clear(this._nextId),this.transport.off("start",this._boundRestart),this.transport.off("loopStart",this._boundRestart),this.transport.off("ticks",this._boundRestart),this}}class Rs extends qt{constructor(){const t=D(Rs.getDefaults(),arguments);super(t),this.name="Transport",this._loop=new Bp(!1),this._loopStart=0,this._loopEnd=0,this._scheduledEvents={},this._timeline=new Ht,this._repeatedEvents=new Dp,this._syncedSignals=[],this._swingAmount=0,this._ppq=t.ppq,this._clock=new Ms({callback:this._processTick.bind(this),context:this.context,frequency:0,units:"bpm"}),this._bindClockEvents(),this.bpm=this._clock.frequency,this._clock.frequency.multiplier=t.ppq,this.bpm.setValueAtTime(t.bpm,0),Y(this,"bpm"),this._timeSignature=t.timeSignature,this._swingTicks=t.ppq/2}static getDefaults(){return Object.assign(qt.getDefaults(),{bpm:120,loopEnd:"4m",loopStart:0,ppq:192,swing:0,swingSubdivision:"8n",timeSignature:4})}_processTick(t,e){if(this._loop.get(t)&&e>=this._loopEnd&&(this.emit("loopEnd",t),this._clock.setTicksAtTime(this._loopStart,t),e=this._loopStart,this.emit("loopStart",t,this._clock.getSecondsAtTime(t)),this.emit("loop",t)),this._swingAmount>0&&e%this._ppq!==0&&e%(this._swingTicks*2)!==0){const n=e%(this._swingTicks*2)/(this._swingTicks*2),s=Math.sin(n*Math.PI)*this._swingAmount;t+=new nn(this.context,this._swingTicks*2/3).toSeconds()*s}yo(!0),this._timeline.forEachAtTime(e,n=>n.invoke(t)),yo(!1)}schedule(t,e){const n=new Ie(this,{callback:t,time:new xn(this.context,e).toTicks()});return this._addEvent(n,this._timeline)}scheduleRepeat(t,e,n,s=1/0){const i=new Ii(this,{callback:t,duration:new ee(this.context,s).toTicks(),interval:new ee(this.context,e).toTicks(),time:new xn(this.context,n).toTicks()});return this._addEvent(i,this._repeatedEvents)}scheduleOnce(t,e){const n=new Ie(this,{callback:t,once:!0,time:new xn(this.context,e).toTicks()});return this._addEvent(n,this._timeline)}clear(t){if(this._scheduledEvents.hasOwnProperty(t)){const e=this._scheduledEvents[t.toString()];e.timeline.remove(e.event),e.event.dispose(),delete this._scheduledEvents[t.toString()]}return this}_addEvent(t,e){return this._scheduledEvents[t.id.toString()]={event:t,timeline:e},e.add(t),t.id}cancel(t=0){const e=this.toTicks(t);return this._timeline.forEachFrom(e,n=>this.clear(n.id)),this._repeatedEvents.forEachFrom(e,n=>this.clear(n.id)),this}_bindClockEvents(){this._clock.on("start",(t,e)=>{e=new nn(this.context,e).toSeconds(),this.emit("start",t,e)}),this._clock.on("stop",t=>{this.emit("stop",t)}),this._clock.on("pause",t=>{this.emit("pause",t)})}get state(){return this._clock.getStateAtTime(this.now())}start(t,e){this.context.resume();let n;return tt(e)&&(n=this.toTicks(e)),this._clock.start(t,n),this}stop(t){return this._clock.stop(t),this}pause(t){return this._clock.pause(t),this}toggle(t){return t=this.toSeconds(t),this._clock.getStateAtTime(t)!=="started"?this.start(t):this.stop(t),this}get timeSignature(){return this._timeSignature}set timeSignature(t){Wt(t)&&(t=t[0]/t[1]*4),this._timeSignature=t}get loopStart(){return new ee(this.context,this._loopStart,"i").toSeconds()}set loopStart(t){this._loopStart=this.toTicks(t)}get loopEnd(){return new ee(this.context,this._loopEnd,"i").toSeconds()}set loopEnd(t){this._loopEnd=this.toTicks(t)}get loop(){return this._loop.get(this.now())}set loop(t){this._loop.set(t,this.now())}setLoopPoints(t,e){return this.loopStart=t,this.loopEnd=e,this}get swing(){return this._swingAmount}set swing(t){this._swingAmount=t}get swingSubdivision(){return new nn(this.context,this._swingTicks).toNotation()}set swingSubdivision(t){this._swingTicks=this.toTicks(t)}get position(){const t=this.now(),e=this._clock.getTicksAtTime(t);return new nn(this.context,e).toBarsBeatsSixteenths()}set position(t){const e=this.toTicks(t);this.ticks=e}get seconds(){return this._clock.seconds}set seconds(t){const e=this.now(),n=this._clock.frequency.timeToTicks(t,e);this.ticks=n}get progress(){if(this.loop){const t=this.now();return(this._clock.getTicksAtTime(t)-this._loopStart)/(this._loopEnd-this._loopStart)}else return 0}get ticks(){return this._clock.ticks}set ticks(t){if(this._clock.ticks!==t){const e=this.now();if(this.state==="started"){const n=this._clock.getTicksAtTime(e),s=this._clock.frequency.getDurationOfTicks(Math.ceil(n)-n,e),i=e+s;this.emit("stop",i),this._clock.setTicksAtTime(t,i),this.emit("start",i,this._clock.getSecondsAtTime(i))}else this.emit("ticks",e),this._clock.setTicksAtTime(t,e)}}getTicksAtTime(t){return this._clock.getTicksAtTime(t)}getSecondsAtTime(t){return this._clock.getSecondsAtTime(t)}get PPQ(){return this._clock.frequency.multiplier}set PPQ(t){this._clock.frequency.multiplier=t}nextSubdivision(t){if(t=this.toTicks(t),this.state!=="started")return 0;{const e=this.now(),n=this.getTicksAtTime(e),s=t-n%t;return this._clock.nextTickTime(s,e)}}syncSignal(t,e){const n=this.now();let s=this.bpm,i=1/(60/s.getValueAtTime(n)/this.PPQ),r=[];if(t.units==="time"){const c=.015625/i,l=new H(c),h=new Is(-1),u=new H(c);s.chain(l,h,u),s=u,i=1/i,r=[l,h,u]}e||(t.getValueAtTime(n)!==0?e=t.getValueAtTime(n)/i:e=0);const a=new H(e);return s.connect(a),a.connect(t._param),r.push(a),this._syncedSignals.push({initial:t.value,nodes:r,signal:t}),t.value=0,this}unsyncSignal(t){for(let e=this._syncedSignals.length-1;e>=0;e--){const n=this._syncedSignals[e];n.signal===t&&(n.nodes.forEach(s=>s.dispose()),n.signal.value=n.initial,this._syncedSignals.splice(e,1))}return this}dispose(){return super.dispose(),this._clock.dispose(),xi(this,"bpm"),this._timeline.dispose(),this._repeatedEvents.dispose(),this}}On.mixin(Rs);Cs(o=>{o.transport=new Rs({context:o})});ks(o=>{o.transport.dispose()});class wt extends B{constructor(t){super(t),this.input=void 0,this._state=new Ti("stopped"),this._synced=!1,this._scheduled=[],this._syncedStart=st,this._syncedStop=st,this._state.memory=100,this._state.increasing=!0,this._volume=this.output=new yn({context:this.context,mute:t.mute,volume:t.volume}),this.volume=this._volume.volume,Y(this,"volume"),this.onstop=t.onstop}static getDefaults(){return Object.assign(B.getDefaults(),{mute:!1,onstop:st,volume:0})}get state(){return this._synced?this.context.transport.state==="started"?this._state.getValueAtTime(this.context.transport.seconds):"stopped":this._state.getValueAtTime(this.now())}get mute(){return this._volume.mute}set mute(t){this._volume.mute=t}_clampToCurrentTime(t){return this._synced?t:Math.max(t,this.context.currentTime)}start(t,e,n){let s=Gt(t)&&this._synced?this.context.transport.seconds:this.toSeconds(t);if(s=this._clampToCurrentTime(s),!this._synced&&this._state.getValueAtTime(s)==="started")W(cn(s,this._state.get(s).time),"Start time must be strictly greater than previous start time"),this._state.cancel(s),this._state.setStateAtTime("started",s),this.log("restart",s),this.restart(s,e,n);else if(this.log("start",s),this._state.setStateAtTime("started",s),this._synced){const i=this._state.get(s);i&&(i.offset=this.toSeconds(sn(e,0)),i.duration=n?this.toSeconds(n):void 0);const r=this.context.transport.schedule(a=>{this._start(a,e,n)},s);this._scheduled.push(r),this.context.transport.state==="started"&&this.context.transport.getSecondsAtTime(this.immediate())>s&&this._syncedStart(this.now(),this.context.transport.seconds)}else Ar(this.context),this._start(s,e,n);return this}stop(t){let e=Gt(t)&&this._synced?this.context.transport.seconds:this.toSeconds(t);if(e=this._clampToCurrentTime(e),this._state.getValueAtTime(e)==="started"||tt(this._state.getNextState("started",e))){if(this.log("stop",e),!this._synced)this._stop(e);else{const n=this.context.transport.schedule(this._stop.bind(this),e);this._scheduled.push(n)}this._state.cancel(e),this._state.setStateAtTime("stopped",e)}return this}restart(t,e,n){return t=this.toSeconds(t),this._state.getValueAtTime(t)==="started"&&(this._state.cancel(t),this._restart(t,e,n)),this}sync(){return this._synced||(this._synced=!0,this._syncedStart=(t,e)=>{if(cn(e,0)){const n=this._state.get(e);if(n&&n.state==="started"&&n.time!==e){const s=e-this.toSeconds(n.time);let i;n.duration&&(i=this.toSeconds(n.duration)-s),this._start(t,this.toSeconds(n.offset)+s,i)}}},this._syncedStop=t=>{const e=this.context.transport.getSecondsAtTime(Math.max(t-this.sampleTime,0));this._state.getValueAtTime(e)==="started"&&this._stop(t)},this.context.transport.on("start",this._syncedStart),this.context.transport.on("loopStart",this._syncedStart),this.context.transport.on("stop",this._syncedStop),this.context.transport.on("pause",this._syncedStop),this.context.transport.on("loopEnd",this._syncedStop)),this}unsync(){return this._synced&&(this.context.transport.off("stop",this._syncedStop),this.context.transport.off("pause",this._syncedStop),this.context.transport.off("loopEnd",this._syncedStop),this.context.transport.off("start",this._syncedStart),this.context.transport.off("loopStart",this._syncedStart)),this._synced=!1,this._scheduled.forEach(t=>this.context.transport.clear(t)),this._scheduled=[],this._state.cancel(0),this._stop(0),this}dispose(){return super.dispose(),this.onstop=st,this.unsync(),this._volume.dispose(),this._state.dispose(),this}}class Vn extends ln{constructor(){const t=D(Vn.getDefaults(),arguments,["url","onload"]);super(t),this.name="ToneBufferSource",this._source=this.context.createBufferSource(),this._internalChannels=[this._source],this._sourceStarted=!1,this._sourceStopped=!1,se(this._source,this._gainNode),this._source.onended=()=>this._stopSource(),this.playbackRate=new K({context:this.context,param:this._source.playbackRate,units:"positive",value:t.playbackRate}),this.loop=t.loop,this.loopStart=t.loopStart,this.loopEnd=t.loopEnd,this._buffer=new rt(t.url,t.onload,t.onerror),this._internalChannels.push(this._source)}static getDefaults(){return Object.assign(ln.getDefaults(),{url:new rt,loop:!1,loopEnd:0,loopStart:0,onload:st,onerror:st,playbackRate:1})}get fadeIn(){return this._fadeIn}set fadeIn(t){this._fadeIn=t}get fadeOut(){return this._fadeOut}set fadeOut(t){this._fadeOut=t}get curve(){return this._curve}set curve(t){this._curve=t}start(t,e,n,s=1){W(this.buffer.loaded,"buffer is either not set or not loaded");const i=this.toSeconds(t);this._startGain(i,s),this.loop?e=sn(e,this.loopStart):e=sn(e,0);let r=Math.max(this.toSeconds(e),0);if(this.loop){const a=this.toSeconds(this.loopEnd)||this.buffer.duration,c=this.toSeconds(this.loopStart),l=a-c;ei(r,a)&&(r=(r-c)%l+c),Jt(r,this.buffer.duration)&&(r=0)}if(this._source.buffer=this.buffer.get(),this._source.loopEnd=this.toSeconds(this.loopEnd)||this.buffer.duration,hs(r,this.buffer.duration)&&(this._sourceStarted=!0,this._source.start(i,r)),tt(n)){let a=this.toSeconds(n);a=Math.max(a,0),this.stop(i+a)}return this}_stopSource(t){!this._sourceStopped&&this._sourceStarted&&(this._sourceStopped=!0,this._source.stop(this.toSeconds(t)),this._onended())}get loopStart(){return this._source.loopStart}set loopStart(t){this._source.loopStart=this.toSeconds(t)}get loopEnd(){return this._source.loopEnd}set loopEnd(t){this._source.loopEnd=this.toSeconds(t)}get buffer(){return this._buffer}set buffer(t){this._buffer.set(t)}get loop(){return this._source.loop}set loop(t){this._source.loop=t,this._sourceStarted&&this.cancelStop()}dispose(){return super.dispose(),this._source.onended=null,this._source.disconnect(),this._buffer.dispose(),this.playbackRate.dispose(),this}}class je extends wt{constructor(){const t=D(je.getDefaults(),arguments,["type"]);super(t),this.name="Noise",this._source=null,this._playbackRate=t.playbackRate,this.type=t.type,this._fadeIn=t.fadeIn,this._fadeOut=t.fadeOut}static getDefaults(){return Object.assign(wt.getDefaults(),{fadeIn:0,fadeOut:0,playbackRate:1,type:"white"})}get type(){return this._type}set type(t){if(W(t in _o,"Noise: invalid type: "+t),this._type!==t&&(this._type=t,this.state==="started")){const e=this.now();this._stop(e),this._start(e)}}get playbackRate(){return this._playbackRate}set playbackRate(t){this._playbackRate=t,this._source&&(this._source.playbackRate.value=t)}_start(t){const e=_o[this._type];this._source=new Vn({url:e,context:this.context,fadeIn:this._fadeIn,fadeOut:this._fadeOut,loop:!0,onended:()=>this.onstop(this),playbackRate:this._playbackRate}).connect(this.output),this._source.start(this.toSeconds(t),Math.random()*(e.duration-.001))}_stop(t){this._source&&(this._source.stop(this.toSeconds(t)),this._source=null)}get fadeIn(){return this._fadeIn}set fadeIn(t){this._fadeIn=t,this._source&&(this._source.fadeIn=this._fadeIn)}get fadeOut(){return this._fadeOut}set fadeOut(t){this._fadeOut=t,this._source&&(this._source.fadeOut=this._fadeOut)}_restart(t){this._stop(t),this._start(t)}dispose(){return super.dispose(),this._source&&this._source.disconnect(),this}}const Ke=44100*5,zs=2,ge={brown:null,pink:null,white:null},_o={get brown(){if(!ge.brown){const o=[];for(let t=0;t<zs;t++){const e=new Float32Array(Ke);o[t]=e;let n=0;for(let s=0;s<Ke;s++){const i=Math.random()*2-1;e[s]=(n+.02*i)/1.02,n=e[s],e[s]*=3.5}}ge.brown=new rt().fromArray(o)}return ge.brown},get pink(){if(!ge.pink){const o=[];for(let t=0;t<zs;t++){const e=new Float32Array(Ke);o[t]=e;let n,s,i,r,a,c,l;n=s=i=r=a=c=l=0;for(let h=0;h<Ke;h++){const u=Math.random()*2-1;n=.99886*n+u*.0555179,s=.99332*s+u*.0750759,i=.969*i+u*.153852,r=.8665*r+u*.3104856,a=.55*a+u*.5329522,c=-.7616*c-u*.016898,e[h]=n+s+i+r+a+c+l+u*.5362,e[h]*=.11,l=u*.115926}}ge.pink=new rt().fromArray(o)}return ge.pink},get white(){if(!ge.white){const o=[];for(let t=0;t<zs;t++){const e=new Float32Array(Ke);o[t]=e;for(let n=0;n<Ke;n++)e[n]=Math.random()*2-1}ge.white=new rt().fromArray(o)}return ge.white}};function Ye(o,t){return mt(this,void 0,void 0,function*(){const e=t/o.context.sampleRate,n=new Es(1,e,o.context.sampleRate);return new o.constructor(Object.assign(o.get(),{frequency:2/e,detune:0,context:n})).toDestination().start(0),(yield n.render()).getChannelData(0)})}class Ri extends ln{constructor(){const t=D(Ri.getDefaults(),arguments,["frequency","type"]);super(t),this.name="ToneOscillatorNode",this._oscillator=this.context.createOscillator(),this._internalChannels=[this._oscillator],se(this._oscillator,this._gainNode),this.type=t.type,this.frequency=new K({context:this.context,param:this._oscillator.frequency,units:"frequency",value:t.frequency}),this.detune=new K({context:this.context,param:this._oscillator.detune,units:"cents",value:t.detune}),Y(this,["frequency","detune"])}static getDefaults(){return Object.assign(ln.getDefaults(),{detune:0,frequency:440,type:"sine"})}start(t){const e=this.toSeconds(t);return this.log("start",e),this._startGain(e),this._oscillator.start(e),this}_stopSource(t){this._oscillator.stop(t)}setPeriodicWave(t){return this._oscillator.setPeriodicWave(t),this}get type(){return this._oscillator.type}set type(t){this._oscillator.type=t}dispose(){return super.dispose(),this.state==="started"&&this.stop(),this._oscillator.disconnect(),this.frequency.dispose(),this.detune.dispose(),this}}class ft extends wt{constructor(){const t=D(ft.getDefaults(),arguments,["frequency","type"]);super(t),this.name="Oscillator",this._oscillator=null,this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),Y(this,"frequency"),this.detune=new J({context:this.context,units:"cents",value:t.detune}),Y(this,"detune"),this._partials=t.partials,this._partialCount=t.partialCount,this._type=t.type,t.partialCount&&t.type!=="custom"&&(this._type=this.baseType+t.partialCount.toString()),this.phase=t.phase}static getDefaults(){return Object.assign(wt.getDefaults(),{detune:0,frequency:440,partialCount:0,partials:[],phase:0,type:"sine"})}_start(t){const e=this.toSeconds(t),n=new Ri({context:this.context,onended:()=>this.onstop(this)});this._oscillator=n,this._wave?this._oscillator.setPeriodicWave(this._wave):this._oscillator.type=this._type,this._oscillator.connect(this.output),this.frequency.connect(this._oscillator.frequency),this.detune.connect(this._oscillator.detune),this._oscillator.start(e)}_stop(t){const e=this.toSeconds(t);this._oscillator&&this._oscillator.stop(e)}_restart(t){const e=this.toSeconds(t);return this.log("restart",e),this._oscillator&&this._oscillator.cancelStop(),this._state.cancel(e),this}syncFrequency(){return this.context.transport.syncSignal(this.frequency),this}unsyncFrequency(){return this.context.transport.unsyncSignal(this.frequency),this}_getCachedPeriodicWave(){if(this._type==="custom")return ft._periodicWaveCache.find(e=>e.phase===this._phase&&_p(e.partials,this._partials));{const t=ft._periodicWaveCache.find(e=>e.type===this._type&&e.phase===this._phase);return this._partialCount=t?t.partialCount:this._partialCount,t}}get type(){return this._type}set type(t){this._type=t;const e=["sine","square","sawtooth","triangle"].indexOf(t)!==-1;if(this._phase===0&&e)this._wave=void 0,this._partialCount=0,this._oscillator!==null&&(this._oscillator.type=t);else{const n=this._getCachedPeriodicWave();if(tt(n)){const{partials:s,wave:i}=n;this._wave=i,this._partials=s,this._oscillator!==null&&this._oscillator.setPeriodicWave(this._wave)}else{const[s,i]=this._getRealImaginary(t,this._phase),r=this.context.createPeriodicWave(s,i);this._wave=r,this._oscillator!==null&&this._oscillator.setPeriodicWave(this._wave),ft._periodicWaveCache.push({imag:i,partialCount:this._partialCount,partials:this._partials,phase:this._phase,real:s,type:this._type,wave:this._wave}),ft._periodicWaveCache.length>100&&ft._periodicWaveCache.shift()}}}get baseType(){return this._type.replace(this.partialCount.toString(),"")}set baseType(t){this.partialCount&&this._type!=="custom"&&t!=="custom"?this.type=t+this.partialCount:this.type=t}get partialCount(){return this._partialCount}set partialCount(t){Lt(t,0);let e=this._type;const n=/^(sine|triangle|square|sawtooth)(\d+)$/.exec(this._type);if(n&&(e=n[1]),this._type!=="custom")t===0?this.type=e:this.type=e+t.toString();else{const s=new Float32Array(t);this._partials.forEach((i,r)=>s[r]=i),this._partials=Array.from(s),this.type=this._type}}_getRealImaginary(t,e){let s=2048;const i=new Float32Array(s),r=new Float32Array(s);let a=1;if(t==="custom"){if(a=this._partials.length+1,this._partialCount=this._partials.length,s=a,this._partials.length===0)return[i,r]}else{const c=/^(sine|triangle|square|sawtooth)(\d+)$/.exec(t);c?(a=parseInt(c[2],10)+1,this._partialCount=parseInt(c[2],10),t=c[1],a=Math.max(a,2),s=a):this._partialCount=0,this._partials=[]}for(let c=1;c<s;++c){const l=2/(c*Math.PI);let h;switch(t){case"sine":h=c<=a?1:0,this._partials[c-1]=h;break;case"square":h=c&1?2*l:0,this._partials[c-1]=h;break;case"sawtooth":h=l*(c&1?1:-1),this._partials[c-1]=h;break;case"triangle":c&1?h=2*(l*l)*(c-1>>1&1?-1:1):h=0,this._partials[c-1]=h;break;case"custom":h=this._partials[c-1];break;default:throw new TypeError("Oscillator: invalid type: "+t)}h!==0?(i[c]=-h*Math.sin(e*c),r[c]=h*Math.cos(e*c)):(i[c]=0,r[c]=0)}return[i,r]}_inverseFFT(t,e,n){let s=0;const i=t.length;for(let r=0;r<i;r++)s+=t[r]*Math.cos(r*n)+e[r]*Math.sin(r*n);return s}getInitialValue(){const[t,e]=this._getRealImaginary(this._type,0);let n=0;const s=Math.PI*2,i=32;for(let r=0;r<i;r++)n=Math.max(this._inverseFFT(t,e,r/i*s),n);return bp(-this._inverseFFT(t,e,this._phase)/n,-1,1)}get partials(){return this._partials.slice(0,this.partialCount)}set partials(t){this._partials=t,this._partialCount=this._partials.length,t.length&&(this.type="custom")}get phase(){return this._phase*(180/Math.PI)}set phase(t){this._phase=t*Math.PI/180,this.type=this._type}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this._oscillator!==null&&this._oscillator.dispose(),this._wave=void 0,this.frequency.dispose(),this.detune.dispose(),this}}ft._periodicWaveCache=[];class Ni extends ue{constructor(){super(...arguments),this.name="AudioToGain",this._norm=new He({context:this.context,mapping:t=>(t+1)/2}),this.input=this._norm,this.output=this._norm}dispose(){return super.dispose(),this._norm.dispose(),this}}class ie extends J{constructor(){const t=D(ie.getDefaults(),arguments,["value"]);super(t),this.name="Multiply",this.override=!1,this._mult=this.input=this.output=new H({context:this.context,minValue:t.minValue,maxValue:t.maxValue}),this.factor=this._param=this._mult.gain,this.factor.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(J.getDefaults(),{value:0})}dispose(){return super.dispose(),this._mult.dispose(),this}}class Ns extends wt{constructor(){const t=D(Ns.getDefaults(),arguments,["frequency","type","modulationType"]);super(t),this.name="AMOscillator",this._modulationScale=new Ni({context:this.context}),this._modulationNode=new H({context:this.context}),this._carrier=new ft({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase,type:t.type}),this.frequency=this._carrier.frequency,this.detune=this._carrier.detune,this._modulator=new ft({context:this.context,phase:t.phase,type:t.modulationType}),this.harmonicity=new ie({context:this.context,units:"positive",value:t.harmonicity}),this.frequency.chain(this.harmonicity,this._modulator.frequency),this._modulator.chain(this._modulationScale,this._modulationNode.gain),this._carrier.chain(this._modulationNode,this.output),Y(this,["frequency","detune","harmonicity"])}static getDefaults(){return Object.assign(ft.getDefaults(),{harmonicity:1,modulationType:"square"})}_start(t){this._modulator.start(t),this._carrier.start(t)}_stop(t){this._modulator.stop(t),this._carrier.stop(t)}_restart(t){this._modulator.restart(t),this._carrier.restart(t)}get type(){return this._carrier.type}set type(t){this._carrier.type=t}get baseType(){return this._carrier.baseType}set baseType(t){this._carrier.baseType=t}get partialCount(){return this._carrier.partialCount}set partialCount(t){this._carrier.partialCount=t}get modulationType(){return this._modulator.type}set modulationType(t){this._modulator.type=t}get phase(){return this._carrier.phase}set phase(t){this._carrier.phase=t,this._modulator.phase=t}get partials(){return this._carrier.partials}set partials(t){this._carrier.partials=t}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.detune.dispose(),this.harmonicity.dispose(),this._carrier.dispose(),this._modulator.dispose(),this._modulationNode.dispose(),this._modulationScale.dispose(),this}}class qn extends wt{constructor(){const t=D(qn.getDefaults(),arguments,["frequency","type","modulationType"]);super(t),this.name="FMOscillator",this._modulationNode=new H({context:this.context,gain:0}),this._carrier=new ft({context:this.context,detune:t.detune,frequency:0,onstop:()=>this.onstop(this),phase:t.phase,type:t.type}),this.detune=this._carrier.detune,this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this._modulator=new ft({context:this.context,phase:t.phase,type:t.modulationType}),this.harmonicity=new ie({context:this.context,units:"positive",value:t.harmonicity}),this.modulationIndex=new ie({context:this.context,units:"positive",value:t.modulationIndex}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.frequency.chain(this.modulationIndex,this._modulationNode),this._modulator.connect(this._modulationNode.gain),this._modulationNode.connect(this._carrier.frequency),this._carrier.connect(this.output),this.detune.connect(this._modulator.detune),Y(this,["modulationIndex","frequency","detune","harmonicity"])}static getDefaults(){return Object.assign(ft.getDefaults(),{harmonicity:1,modulationIndex:2,modulationType:"square"})}_start(t){this._modulator.start(t),this._carrier.start(t)}_stop(t){this._modulator.stop(t),this._carrier.stop(t)}_restart(t){return this._modulator.restart(t),this._carrier.restart(t),this}get type(){return this._carrier.type}set type(t){this._carrier.type=t}get baseType(){return this._carrier.baseType}set baseType(t){this._carrier.baseType=t}get partialCount(){return this._carrier.partialCount}set partialCount(t){this._carrier.partialCount=t}get modulationType(){return this._modulator.type}set modulationType(t){this._modulator.type=t}get phase(){return this._carrier.phase}set phase(t){this._carrier.phase=t,this._modulator.phase=t}get partials(){return this._carrier.partials}set partials(t){this._carrier.partials=t}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.harmonicity.dispose(),this._carrier.dispose(),this._modulator.dispose(),this._modulationNode.dispose(),this.modulationIndex.dispose(),this}}class zn extends wt{constructor(){const t=D(zn.getDefaults(),arguments,["frequency","width"]);super(t),this.name="PulseOscillator",this._widthGate=new H({context:this.context,gain:0}),this._thresh=new He({context:this.context,mapping:e=>e<=0?-1:1}),this.width=new J({context:this.context,units:"audioRange",value:t.width}),this._triangle=new ft({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase,type:"triangle"}),this.frequency=this._triangle.frequency,this.detune=this._triangle.detune,this._triangle.chain(this._thresh,this.output),this.width.chain(this._widthGate,this._thresh),Y(this,["width","frequency","detune"])}static getDefaults(){return Object.assign(wt.getDefaults(),{detune:0,frequency:440,phase:0,type:"pulse",width:.2})}_start(t){t=this.toSeconds(t),this._triangle.start(t),this._widthGate.gain.setValueAtTime(1,t)}_stop(t){t=this.toSeconds(t),this._triangle.stop(t),this._widthGate.gain.cancelScheduledValues(t),this._widthGate.gain.setValueAtTime(0,t)}_restart(t){this._triangle.restart(t),this._widthGate.gain.cancelScheduledValues(t),this._widthGate.gain.setValueAtTime(1,t)}get phase(){return this._triangle.phase}set phase(t){this._triangle.phase=t}get type(){return"pulse"}get baseType(){return"pulse"}get partials(){return[]}get partialCount(){return 0}set carrierType(t){this._triangle.type=t}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this._triangle.dispose(),this.width.dispose(),this._widthGate.dispose(),this._thresh.dispose(),this}}class Ps extends wt{constructor(){const t=D(Ps.getDefaults(),arguments,["frequency","type","spread"]);super(t),this.name="FatOscillator",this._oscillators=[],this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this._spread=t.spread,this._type=t.type,this._phase=t.phase,this._partials=t.partials,this._partialCount=t.partialCount,this.count=t.count,Y(this,["frequency","detune"])}static getDefaults(){return Object.assign(ft.getDefaults(),{count:3,spread:20,type:"sawtooth"})}_start(t){t=this.toSeconds(t),this._forEach(e=>e.start(t))}_stop(t){t=this.toSeconds(t),this._forEach(e=>e.stop(t))}_restart(t){this._forEach(e=>e.restart(t))}_forEach(t){for(let e=0;e<this._oscillators.length;e++)t(this._oscillators[e],e)}get type(){return this._type}set type(t){this._type=t,this._forEach(e=>e.type=t)}get spread(){return this._spread}set spread(t){if(this._spread=t,this._oscillators.length>1){const e=-t/2,n=t/(this._oscillators.length-1);this._forEach((s,i)=>s.detune.value=e+n*i)}}get count(){return this._oscillators.length}set count(t){if(Lt(t,1),this._oscillators.length!==t){this._forEach(e=>e.dispose()),this._oscillators=[];for(let e=0;e<t;e++){const n=new ft({context:this.context,volume:-6-t*1.1,type:this._type,phase:this._phase+e/t*360,partialCount:this._partialCount,onstop:e===0?()=>this.onstop(this):st});this.type==="custom"&&(n.partials=this._partials),this.frequency.connect(n.frequency),this.detune.connect(n.detune),n.detune.overridden=!1,n.connect(this.output),this._oscillators[e]=n}this.spread=this._spread,this.state==="started"&&this._forEach(e=>e.start())}}get phase(){return this._phase}set phase(t){this._phase=t,this._forEach((e,n)=>e.phase=this._phase+n/this.count*360)}get baseType(){return this._oscillators[0].baseType}set baseType(t){this._forEach(e=>e.baseType=t),this._type=this._oscillators[0].type}get partials(){return this._oscillators[0].partials}set partials(t){this._partials=t,this._partialCount=this._partials.length,t.length&&(this._type="custom",this._forEach(e=>e.partials=t))}get partialCount(){return this._oscillators[0].partialCount}set partialCount(t){this._partialCount=t,this._forEach(e=>e.partialCount=t),this._type=this._oscillators[0].type}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.detune.dispose(),this._forEach(t=>t.dispose()),this}}class Ds extends wt{constructor(){const t=D(Ds.getDefaults(),arguments,["frequency","modulationFrequency"]);super(t),this.name="PWMOscillator",this.sourceType="pwm",this._scale=new ie({context:this.context,value:2}),this._pulse=new zn({context:this.context,frequency:t.modulationFrequency}),this._pulse.carrierType="sine",this.modulationFrequency=this._pulse.frequency,this._modulator=new ft({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase}),this.frequency=this._modulator.frequency,this.detune=this._modulator.detune,this._modulator.chain(this._scale,this._pulse.width),this._pulse.connect(this.output),Y(this,["modulationFrequency","frequency","detune"])}static getDefaults(){return Object.assign(wt.getDefaults(),{detune:0,frequency:440,modulationFrequency:.4,phase:0,type:"pwm"})}_start(t){t=this.toSeconds(t),this._modulator.start(t),this._pulse.start(t)}_stop(t){t=this.toSeconds(t),this._modulator.stop(t),this._pulse.stop(t)}_restart(t){this._modulator.restart(t),this._pulse.restart(t)}get type(){return"pwm"}get baseType(){return"pwm"}get partials(){return[]}get partialCount(){return 0}get phase(){return this._modulator.phase}set phase(t){this._modulator.phase=t}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this._pulse.dispose(),this._scale.dispose(),this._modulator.dispose(),this}}const vo={am:Ns,fat:Ps,fm:qn,oscillator:ft,pulse:zn,pwm:Ds};class Re extends wt{constructor(){const t=D(Re.getDefaults(),arguments,["frequency","type"]);super(t),this.name="OmniOscillator",this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),Y(this,["frequency","detune"]),this.set(t)}static getDefaults(){return Object.assign(ft.getDefaults(),qn.getDefaults(),Ns.getDefaults(),Ps.getDefaults(),zn.getDefaults(),Ds.getDefaults())}_start(t){this._oscillator.start(t)}_stop(t){this._oscillator.stop(t)}_restart(t){return this._oscillator.restart(t),this}get type(){let t="";return["am","fm","fat"].some(e=>this._sourceType===e)&&(t=this._sourceType),t+this._oscillator.type}set type(t){t.substr(0,2)==="fm"?(this._createNewOscillator("fm"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(2)):t.substr(0,2)==="am"?(this._createNewOscillator("am"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(2)):t.substr(0,3)==="fat"?(this._createNewOscillator("fat"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(3)):t==="pwm"?(this._createNewOscillator("pwm"),this._oscillator=this._oscillator):t==="pulse"?this._createNewOscillator("pulse"):(this._createNewOscillator("oscillator"),this._oscillator=this._oscillator,this._oscillator.type=t)}get partials(){return this._oscillator.partials}set partials(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&(this._oscillator.partials=t)}get partialCount(){return this._oscillator.partialCount}set partialCount(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&(this._oscillator.partialCount=t)}set(t){return Reflect.has(t,"type")&&t.type&&(this.type=t.type),super.set(t),this}_createNewOscillator(t){if(t!==this._sourceType){this._sourceType=t;const e=vo[t],n=this.now();if(this._oscillator){const s=this._oscillator;s.stop(n),this.context.setTimeout(()=>s.dispose(),this.blockTime)}this._oscillator=new e({context:this.context}),this.frequency.connect(this._oscillator.frequency),this.detune.connect(this._oscillator.detune),this._oscillator.connect(this.output),this._oscillator.onstop=()=>this.onstop(this),this.state==="started"&&this._oscillator.start(n)}}get phase(){return this._oscillator.phase}set phase(t){this._oscillator.phase=t}get sourceType(){return this._sourceType}set sourceType(t){let e="sine";this._oscillator.type!=="pwm"&&this._oscillator.type!=="pulse"&&(e=this._oscillator.type),t==="fm"?this.type="fm"+e:t==="am"?this.type="am"+e:t==="fat"?this.type="fat"+e:t==="oscillator"?this.type=e:t==="pulse"?this.type="pulse":t==="pwm"&&(this.type="pwm")}_getOscType(t,e){return t instanceof vo[e]}get baseType(){return this._oscillator.baseType}set baseType(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&t!=="pulse"&&t!=="pwm"&&(this._oscillator.baseType=t)}get width(){if(this._getOscType(this._oscillator,"pulse"))return this._oscillator.width}get count(){if(this._getOscType(this._oscillator,"fat"))return this._oscillator.count}set count(t){this._getOscType(this._oscillator,"fat")&&ve(t)&&(this._oscillator.count=t)}get spread(){if(this._getOscType(this._oscillator,"fat"))return this._oscillator.spread}set spread(t){this._getOscType(this._oscillator,"fat")&&ve(t)&&(this._oscillator.spread=t)}get modulationType(){if(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))return this._oscillator.modulationType}set modulationType(t){(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))&&be(t)&&(this._oscillator.modulationType=t)}get modulationIndex(){if(this._getOscType(this._oscillator,"fm"))return this._oscillator.modulationIndex}get harmonicity(){if(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))return this._oscillator.harmonicity}get modulationFrequency(){if(this._getOscType(this._oscillator,"pwm"))return this._oscillator.modulationFrequency}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this.detune.dispose(),this.frequency.dispose(),this._oscillator.dispose(),this}}class Pi extends J{constructor(){super(D(Pi.getDefaults(),arguments,["value"])),this.override=!1,this.name="Add",this._sum=new H({context:this.context}),this.input=this._sum,this.output=this._sum,this.addend=this._param,Me(this._constantSource,this._sum)}static getDefaults(){return Object.assign(J.getDefaults(),{value:0})}dispose(){return super.dispose(),this._sum.dispose(),this}}class Un extends ue{constructor(){const t=D(Un.getDefaults(),arguments,["min","max"]);super(t),this.name="Scale",this._mult=this.input=new ie({context:this.context,value:t.max-t.min}),this._add=this.output=new Pi({context:this.context,value:t.min}),this._min=t.min,this._max=t.max,this.input.connect(this.output)}static getDefaults(){return Object.assign(ue.getDefaults(),{max:1,min:0})}get min(){return this._min}set min(t){this._min=t,this._setRange()}get max(){return this._max}set max(t){this._max=t,this._setRange()}_setRange(){this._add.value=this._min,this._mult.value=this._max-this._min}dispose(){return super.dispose(),this._add.dispose(),this._mult.dispose(),this}}class Di extends ue{constructor(){super(D(Di.getDefaults(),arguments)),this.name="Zero",this._gain=new H({context:this.context}),this.output=this._gain,this.input=void 0,se(this.context.getConstant(0),this._gain)}dispose(){return super.dispose(),Vr(this.context.getConstant(0),this._gain),this}}class oe extends B{constructor(){const t=D(oe.getDefaults(),arguments,["frequency","min","max"]);super(t),this.name="LFO",this._stoppedValue=0,this._units="number",this.convert=!0,this._fromType=K.prototype._fromType,this._toType=K.prototype._toType,this._is=K.prototype._is,this._clampValue=K.prototype._clampValue,this._oscillator=new ft(t),this.frequency=this._oscillator.frequency,this._amplitudeGain=new H({context:this.context,gain:t.amplitude,units:"normalRange"}),this.amplitude=this._amplitudeGain.gain,this._stoppedSignal=new J({context:this.context,units:"audioRange",value:0}),this._zeros=new Di({context:this.context}),this._a2g=new Ni({context:this.context}),this._scaler=this.output=new Un({context:this.context,max:t.max,min:t.min}),this.units=t.units,this.min=t.min,this.max=t.max,this._oscillator.chain(this._amplitudeGain,this._a2g,this._scaler),this._zeros.connect(this._a2g),this._stoppedSignal.connect(this._a2g),Y(this,["amplitude","frequency"]),this.phase=t.phase}static getDefaults(){return Object.assign(ft.getDefaults(),{amplitude:1,frequency:"4n",max:1,min:0,type:"sine",units:"number"})}start(t){return t=this.toSeconds(t),this._stoppedSignal.setValueAtTime(0,t),this._oscillator.start(t),this}stop(t){return t=this.toSeconds(t),this._stoppedSignal.setValueAtTime(this._stoppedValue,t),this._oscillator.stop(t),this}sync(){return this._oscillator.sync(),this._oscillator.syncFrequency(),this}unsync(){return this._oscillator.unsync(),this._oscillator.unsyncFrequency(),this}_setStoppedValue(){this._stoppedValue=this._oscillator.getInitialValue(),this._stoppedSignal.value=this._stoppedValue}get min(){return this._toType(this._scaler.min)}set min(t){t=this._fromType(t),this._scaler.min=t}get max(){return this._toType(this._scaler.max)}set max(t){t=this._fromType(t),this._scaler.max=t}get type(){return this._oscillator.type}set type(t){this._oscillator.type=t,this._setStoppedValue()}get partials(){return this._oscillator.partials}set partials(t){this._oscillator.partials=t,this._setStoppedValue()}get phase(){return this._oscillator.phase}set phase(t){this._oscillator.phase=t,this._setStoppedValue()}get units(){return this._units}set units(t){const e=this.min,n=this.max;this._units=t,this.min=e,this.max=n}get state(){return this._oscillator.state}connect(t,e,n){return(t instanceof K||t instanceof J)&&(this.convert=t.convert,this.units=t.units),As(this,t,e,n),this}dispose(){return super.dispose(),this._oscillator.dispose(),this._stoppedSignal.dispose(),this._zeros.dispose(),this._scaler.dispose(),this._a2g.dispose(),this._amplitudeGain.dispose(),this.amplitude.dispose(),this}}function qr(o,t=1/0){const e=new WeakMap;return function(n,s){Reflect.defineProperty(n,s,{configurable:!0,enumerable:!0,get:function(){return e.get(this)},set:function(i){Lt(i,o,t),e.set(this,i)}})}}function Te(o,t=1/0){const e=new WeakMap;return function(n,s){Reflect.defineProperty(n,s,{configurable:!0,enumerable:!0,get:function(){return e.get(this)},set:function(i){Lt(this.toSeconds(i),o,t),e.set(this,i)}})}}class Fs extends wt{constructor(){const t=D(Fs.getDefaults(),arguments,["url","onload"]);super(t),this.name="Player",this._activeSources=new Set,this._buffer=new rt({onload:this._onload.bind(this,t.onload),onerror:t.onerror,reverse:t.reverse,url:t.url}),this.autostart=t.autostart,this._loop=t.loop,this._loopStart=t.loopStart,this._loopEnd=t.loopEnd,this._playbackRate=t.playbackRate,this.fadeIn=t.fadeIn,this.fadeOut=t.fadeOut}static getDefaults(){return Object.assign(wt.getDefaults(),{autostart:!1,fadeIn:0,fadeOut:0,loop:!1,loopEnd:0,loopStart:0,onload:st,onerror:st,playbackRate:1,reverse:!1})}load(t){return mt(this,void 0,void 0,function*(){return yield this._buffer.load(t),this._onload(),this})}_onload(t=st){t(),this.autostart&&this.start()}_onSourceEnd(t){this.onstop(this),this._activeSources.delete(t),this._activeSources.size===0&&!this._synced&&this._state.getValueAtTime(this.now())==="started"&&(this._state.cancel(this.now()),this._state.setStateAtTime("stopped",this.now()))}start(t,e,n){return super.start(t,e,n),this}_start(t,e,n){this._loop?e=sn(e,this._loopStart):e=sn(e,0);const s=this.toSeconds(e),i=n;n=sn(n,Math.max(this._buffer.duration-s,0));let r=this.toSeconds(n);r=r/this._playbackRate,t=this.toSeconds(t);const a=new Vn({url:this._buffer,context:this.context,fadeIn:this.fadeIn,fadeOut:this.fadeOut,loop:this._loop,loopEnd:this._loopEnd,loopStart:this._loopStart,onended:this._onSourceEnd.bind(this),playbackRate:this._playbackRate}).connect(this.output);!this._loop&&!this._synced&&(this._state.cancel(t+r),this._state.setStateAtTime("stopped",t+r,{implicitEnd:!0})),this._activeSources.add(a),this._loop&&Gt(i)?a.start(t,s):a.start(t,s,r-this.toSeconds(this.fadeOut))}_stop(t){const e=this.toSeconds(t);this._activeSources.forEach(n=>n.stop(e))}restart(t,e,n){return super.restart(t,e,n),this}_restart(t,e,n){var s;(s=[...this._activeSources].pop())===null||s===void 0||s.stop(t),this._start(t,e,n)}seek(t,e){const n=this.toSeconds(e);if(this._state.getValueAtTime(n)==="started"){const s=this.toSeconds(t);this._stop(n),this._start(n,s)}return this}setLoopPoints(t,e){return this.loopStart=t,this.loopEnd=e,this}get loopStart(){return this._loopStart}set loopStart(t){this._loopStart=t,this.buffer.loaded&&Lt(this.toSeconds(t),0,this.buffer.duration),this._activeSources.forEach(e=>{e.loopStart=t})}get loopEnd(){return this._loopEnd}set loopEnd(t){this._loopEnd=t,this.buffer.loaded&&Lt(this.toSeconds(t),0,this.buffer.duration),this._activeSources.forEach(e=>{e.loopEnd=t})}get buffer(){return this._buffer}set buffer(t){this._buffer.set(t)}get loop(){return this._loop}set loop(t){if(this._loop!==t&&(this._loop=t,this._activeSources.forEach(e=>{e.loop=t}),t)){const e=this._state.getNextState("stopped",this.now());e&&this._state.cancel(e.time)}}get playbackRate(){return this._playbackRate}set playbackRate(t){this._playbackRate=t;const e=this.now(),n=this._state.getNextState("stopped",e);n&&n.implicitEnd&&(this._state.cancel(n.time),this._activeSources.forEach(s=>s.cancelStop())),this._activeSources.forEach(s=>{s.playbackRate.setValueAtTime(t,e)})}get reverse(){return this._buffer.reverse}set reverse(t){this._buffer.reverse=t}get loaded(){return this._buffer.loaded}dispose(){return super.dispose(),this._activeSources.forEach(t=>t.dispose()),this._activeSources.clear(),this._buffer.dispose(),this}}ce([Te(0)],Fs.prototype,"fadeIn",void 0);ce([Te(0)],Fs.prototype,"fadeOut",void 0);class Op extends ue{constructor(){super(...arguments),this.name="GainToAudio",this._norm=new He({context:this.context,mapping:t=>Math.abs(t)*2-1}),this.input=this._norm,this.output=this._norm}dispose(){return super.dispose(),this._norm.dispose(),this}}class Rt extends B{constructor(){const t=D(Rt.getDefaults(),arguments,["attack","decay","sustain","release"]);super(t),this.name="Envelope",this._sig=new J({context:this.context,value:0}),this.output=this._sig,this.input=void 0,this.attack=t.attack,this.decay=t.decay,this.sustain=t.sustain,this.release=t.release,this.attackCurve=t.attackCurve,this.releaseCurve=t.releaseCurve,this.decayCurve=t.decayCurve}static getDefaults(){return Object.assign(B.getDefaults(),{attack:.01,attackCurve:"linear",decay:.1,decayCurve:"exponential",release:1,releaseCurve:"exponential",sustain:.5})}get value(){return this.getValueAtTime(this.now())}_getCurve(t,e){if(be(t))return t;{let n;for(n in Qn)if(Qn[n][e]===t)return n;return t}}_setCurve(t,e,n){if(be(n)&&Reflect.has(Qn,n)){const s=Qn[n];ze(s)?t!=="_decayCurve"&&(this[t]=s[e]):this[t]=s}else if(Wt(n)&&t!=="_decayCurve")this[t]=n;else throw new Error("Envelope: invalid curve: "+n)}get attackCurve(){return this._getCurve(this._attackCurve,"In")}set attackCurve(t){this._setCurve("_attackCurve","In",t)}get releaseCurve(){return this._getCurve(this._releaseCurve,"Out")}set releaseCurve(t){this._setCurve("_releaseCurve","Out",t)}get decayCurve(){return this._getCurve(this._decayCurve,"Out")}set decayCurve(t){this._setCurve("_decayCurve","Out",t)}triggerAttack(t,e=1){this.log("triggerAttack",t,e),t=this.toSeconds(t);let s=this.toSeconds(this.attack);const i=this.toSeconds(this.decay),r=this.getValueAtTime(t);if(r>0){const a=1/s;s=(1-r)/a}if(s<this.sampleTime)this._sig.cancelScheduledValues(t),this._sig.setValueAtTime(e,t);else if(this._attackCurve==="linear")this._sig.linearRampTo(e,s,t);else if(this._attackCurve==="exponential")this._sig.targetRampTo(e,s,t);else{this._sig.cancelAndHoldAtTime(t);let a=this._attackCurve;for(let c=1;c<a.length;c++)if(a[c-1]<=r&&r<=a[c]){a=this._attackCurve.slice(c),a[0]=r;break}this._sig.setValueCurveAtTime(a,t,s,e)}if(i&&this.sustain<1){const a=e*this.sustain,c=t+s;this.log("decay",c),this._decayCurve==="linear"?this._sig.linearRampToValueAtTime(a,i+c):this._sig.exponentialApproachValueAtTime(a,c,i)}return this}triggerRelease(t){this.log("triggerRelease",t),t=this.toSeconds(t);const e=this.getValueAtTime(t);if(e>0){const n=this.toSeconds(this.release);n<this.sampleTime?this._sig.setValueAtTime(0,t):this._releaseCurve==="linear"?this._sig.linearRampTo(0,n,t):this._releaseCurve==="exponential"?this._sig.targetRampTo(0,n,t):(W(Wt(this._releaseCurve),"releaseCurve must be either 'linear', 'exponential' or an array"),this._sig.cancelAndHoldAtTime(t),this._sig.setValueCurveAtTime(this._releaseCurve,t,n,e))}return this}getValueAtTime(t){return this._sig.getValueAtTime(t)}triggerAttackRelease(t,e,n=1){return e=this.toSeconds(e),this.triggerAttack(e,n),this.triggerRelease(e+this.toSeconds(t)),this}cancel(t){return this._sig.cancelScheduledValues(this.toSeconds(t)),this}connect(t,e=0,n=0){return As(this,t,e,n),this}asArray(){return mt(this,arguments,void 0,function*(t=1024){const e=t/this.context.sampleRate,n=new Es(1,e,this.context.sampleRate),s=this.toSeconds(this.attack)+this.toSeconds(this.decay),i=s+this.toSeconds(this.release),r=i*.1,a=i+r,c=new this.constructor(Object.assign(this.get(),{attack:e*this.toSeconds(this.attack)/a,decay:e*this.toSeconds(this.decay)/a,release:e*this.toSeconds(this.release)/a,context:n}));return c._sig.toDestination(),c.triggerAttackRelease(e*(s+r)/a,0),(yield n.render()).getChannelData(0)})}dispose(){return super.dispose(),this._sig.dispose(),this}}ce([Te(0)],Rt.prototype,"attack",void 0);ce([Te(0)],Rt.prototype,"decay",void 0);ce([qr(0,1)],Rt.prototype,"sustain",void 0);ce([Te(0)],Rt.prototype,"release",void 0);const Qn=(()=>{let t,e;const n=[];for(t=0;t<128;t++)n[t]=Math.sin(t/127*(Math.PI/2));const s=[],i=6.4;for(t=0;t<127;t++){e=t/127;const d=Math.sin(e*(Math.PI*2)*i-Math.PI/2)+1;s[t]=d/10+e*.83}s[127]=1;const r=[],a=5;for(t=0;t<128;t++)r[t]=Math.ceil(t/127*a)/a;const c=[];for(t=0;t<128;t++)e=t/127,c[t]=.5*(1-Math.cos(Math.PI*e));const l=[];for(t=0;t<128;t++){e=t/127;const d=Math.pow(e,3)*4+.2,p=Math.cos(d*Math.PI*2*e);l[t]=Math.abs(p*(1-e))}function h(d){const p=new Array(d.length);for(let f=0;f<d.length;f++)p[f]=1-d[f];return p}function u(d){return d.slice(0).reverse()}return{bounce:{In:h(l),Out:l},cosine:{In:n,Out:u(n)},exponential:"exponential",linear:"linear",ripple:{In:s,Out:h(s)},sine:{In:c,Out:h(c)},step:{In:r,Out:h(r)}}})();class Yt extends B{constructor(){const t=D(Yt.getDefaults(),arguments);super(t),this._scheduledEvents=[],this._synced=!1,this._original_triggerAttack=this.triggerAttack,this._original_triggerRelease=this.triggerRelease,this._syncedRelease=e=>this._original_triggerRelease(e),this._volume=this.output=new yn({context:this.context,volume:t.volume}),this.volume=this._volume.volume,Y(this,"volume")}static getDefaults(){return Object.assign(B.getDefaults(),{volume:0})}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",0),this.context.transport.on("stop",this._syncedRelease),this.context.transport.on("pause",this._syncedRelease),this.context.transport.on("loopEnd",this._syncedRelease)),this}_syncState(){let t=!1;return this._synced||(this._synced=!0,t=!0),t}_syncMethod(t,e){const n=this["_original_"+t]=this[t];this[t]=(...s)=>{const i=s[e],r=this.context.transport.schedule(a=>{s[e]=a,n.apply(this,s)},i);this._scheduledEvents.push(r)}}unsync(){return this._scheduledEvents.forEach(t=>this.context.transport.clear(t)),this._scheduledEvents=[],this._synced&&(this._synced=!1,this.triggerAttack=this._original_triggerAttack,this.triggerRelease=this._original_triggerRelease,this.context.transport.off("stop",this._syncedRelease),this.context.transport.off("pause",this._syncedRelease),this.context.transport.off("loopEnd",this._syncedRelease)),this}triggerAttackRelease(t,e,n,s){const i=this.toSeconds(n),r=this.toSeconds(e);return this.triggerAttack(t,i,s),this.triggerRelease(i+r),this}dispose(){return super.dispose(),this._volume.dispose(),this.unsync(),this._scheduledEvents=[],this}}class kt extends Yt{constructor(){const t=D(kt.getDefaults(),arguments);super(t),this.portamento=t.portamento,this.onsilence=t.onsilence}static getDefaults(){return Object.assign(Yt.getDefaults(),{detune:0,onsilence:st,portamento:0})}triggerAttack(t,e,n=1){this.log("triggerAttack",t,e,n);const s=this.toSeconds(e);return this._triggerEnvelopeAttack(s,n),this.setNote(t,s),this}triggerRelease(t){this.log("triggerRelease",t);const e=this.toSeconds(t);return this._triggerEnvelopeRelease(e),this}setNote(t,e){const n=this.toSeconds(e),s=t instanceof Vt?t.toFrequency():t;if(this.portamento>0&&this.getLevelAtTime(n)>.05){const i=this.toSeconds(this.portamento);this.frequency.exponentialRampTo(s,i,n)}else this.frequency.setValueAtTime(s,n);return this}}ce([Te(0)],kt.prototype,"portamento",void 0);class Wn extends Rt{constructor(){super(D(Wn.getDefaults(),arguments,["attack","decay","sustain","release"])),this.name="AmplitudeEnvelope",this._gainNode=new H({context:this.context,gain:0}),this.output=this._gainNode,this.input=this._gainNode,this._sig.connect(this._gainNode.gain),this.output=this._gainNode,this.input=this._gainNode}dispose(){return super.dispose(),this._gainNode.dispose(),this}}class $e extends kt{constructor(){const t=D($e.getDefaults(),arguments);super(t),this.name="Synth",this.oscillator=new Re(Object.assign({context:this.context,detune:t.detune,onstop:()=>this.onsilence(this)},t.oscillator)),this.frequency=this.oscillator.frequency,this.detune=this.oscillator.detune,this.envelope=new Wn(Object.assign({context:this.context},t.envelope)),this.oscillator.chain(this.envelope,this.output),Y(this,["oscillator","frequency","detune","envelope"])}static getDefaults(){return Object.assign(kt.getDefaults(),{envelope:Object.assign(Mt(Rt.getDefaults(),Object.keys(B.getDefaults())),{attack:.005,decay:.1,release:1,sustain:.3}),oscillator:Object.assign(Mt(Re.getDefaults(),[...Object.keys(wt.getDefaults()),"frequency","detune"]),{type:"triangle"})})}_triggerEnvelopeAttack(t,e){if(this.envelope.triggerAttack(t,e),this.oscillator.start(t),this.envelope.sustain===0){const n=this.toSeconds(this.envelope.attack),s=this.toSeconds(this.envelope.decay);this.oscillator.stop(t+n+s)}}_triggerEnvelopeRelease(t){this.envelope.triggerRelease(t),this.oscillator.stop(t+this.toSeconds(this.envelope.release))}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this.oscillator.dispose(),this.envelope.dispose(),this}}class Sn extends kt{constructor(){const t=D(Sn.getDefaults(),arguments);super(t),this.name="ModulationSynth",this._carrier=new $e({context:this.context,oscillator:t.oscillator,envelope:t.envelope,onsilence:()=>this.onsilence(this),volume:-10}),this._modulator=new $e({context:this.context,oscillator:t.modulation,envelope:t.modulationEnvelope,volume:-10}),this.oscillator=this._carrier.oscillator,this.envelope=this._carrier.envelope,this.modulation=this._modulator.oscillator,this.modulationEnvelope=this._modulator.envelope,this.frequency=new J({context:this.context,units:"frequency"}),this.detune=new J({context:this.context,value:t.detune,units:"cents"}),this.harmonicity=new ie({context:this.context,value:t.harmonicity,minValue:0}),this._modulationNode=new H({context:this.context,gain:0}),Y(this,["frequency","harmonicity","oscillator","envelope","modulation","modulationEnvelope","detune"])}static getDefaults(){return Object.assign(kt.getDefaults(),{harmonicity:3,oscillator:Object.assign(Mt(Re.getDefaults(),[...Object.keys(wt.getDefaults()),"frequency","detune"]),{type:"sine"}),envelope:Object.assign(Mt(Rt.getDefaults(),Object.keys(B.getDefaults())),{attack:.01,decay:.01,sustain:1,release:.5}),modulation:Object.assign(Mt(Re.getDefaults(),[...Object.keys(wt.getDefaults()),"frequency","detune"]),{type:"square"}),modulationEnvelope:Object.assign(Mt(Rt.getDefaults(),Object.keys(B.getDefaults())),{attack:.5,decay:0,sustain:1,release:.5})})}_triggerEnvelopeAttack(t,e){this._carrier._triggerEnvelopeAttack(t,e),this._modulator._triggerEnvelopeAttack(t,e)}_triggerEnvelopeRelease(t){return this._carrier._triggerEnvelopeRelease(t),this._modulator._triggerEnvelopeRelease(t),this}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this._carrier.dispose(),this._modulator.dispose(),this.frequency.dispose(),this.detune.dispose(),this.harmonicity.dispose(),this._modulationNode.dispose(),this}}class Fi extends Sn{constructor(){super(D(Fi.getDefaults(),arguments)),this.name="AMSynth",this._modulationScale=new Ni({context:this.context}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.detune.fan(this._carrier.detune,this._modulator.detune),this._modulator.chain(this._modulationScale,this._modulationNode.gain),this._carrier.chain(this._modulationNode,this.output)}dispose(){return super.dispose(),this._modulationScale.dispose(),this}}class ds extends B{constructor(){const t=D(ds.getDefaults(),arguments,["frequency","type"]);super(t),this.name="BiquadFilter",this._filter=this.context.createBiquadFilter(),this.input=this.output=this._filter,this.Q=new K({context:this.context,units:"number",value:t.Q,param:this._filter.Q}),this.frequency=new K({context:this.context,units:"frequency",value:t.frequency,param:this._filter.frequency}),this.detune=new K({context:this.context,units:"cents",value:t.detune,param:this._filter.detune}),this.gain=new K({context:this.context,units:"decibels",convert:!1,value:t.gain,param:this._filter.gain}),this.type=t.type}static getDefaults(){return Object.assign(B.getDefaults(),{Q:1,type:"lowpass",frequency:350,detune:0,gain:0})}get type(){return this._filter.type}set type(t){W(["lowpass","highpass","bandpass","lowshelf","highshelf","notch","allpass","peaking"].indexOf(t)!==-1,`Invalid filter type: ${t}`),this._filter.type=t}getFrequencyResponse(t=128){const e=new Float32Array(t);for(let r=0;r<t;r++){const c=Math.pow(r/t,2)*19980+20;e[r]=c}const n=new Float32Array(t),s=new Float32Array(t),i=this.context.createBiquadFilter();return i.type=this.type,i.Q.value=this.Q.value,i.frequency.value=this.frequency.value,i.gain.value=this.gain.value,i.getFrequencyResponse(e,n,s),n}dispose(){return super.dispose(),this._filter.disconnect(),this.Q.dispose(),this.frequency.dispose(),this.gain.dispose(),this.detune.dispose(),this}}class $t extends B{constructor(){const t=D($t.getDefaults(),arguments,["frequency","type","rolloff"]);super(t),this.name="Filter",this.input=new H({context:this.context}),this.output=new H({context:this.context}),this._filters=[],this._filters=[],this.Q=new J({context:this.context,units:"positive",value:t.Q}),this.frequency=new J({context:this.context,units:"frequency",value:t.frequency}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.gain=new J({context:this.context,units:"decibels",convert:!1,value:t.gain}),this._type=t.type,this.rolloff=t.rolloff,Y(this,["detune","frequency","gain","Q"])}static getDefaults(){return Object.assign(B.getDefaults(),{Q:1,detune:0,frequency:350,gain:0,rolloff:-12,type:"lowpass"})}get type(){return this._type}set type(t){W(["lowpass","highpass","bandpass","lowshelf","highshelf","notch","allpass","peaking"].indexOf(t)!==-1,`Invalid filter type: ${t}`),this._type=t,this._filters.forEach(n=>n.type=t)}get rolloff(){return this._rolloff}set rolloff(t){const e=ve(t)?t:parseInt(t,10),n=[-12,-24,-48,-96];let s=n.indexOf(e);W(s!==-1,`rolloff can only be ${n.join(", ")}`),s+=1,this._rolloff=e,this.input.disconnect(),this._filters.forEach(i=>i.disconnect()),this._filters=new Array(s);for(let i=0;i<s;i++){const r=new ds({context:this.context});r.type=this._type,this.frequency.connect(r.frequency),this.detune.connect(r.detune),this.Q.connect(r.Q),this.gain.connect(r.gain),this._filters[i]=r}this._internalChannels=this._filters,Me(this.input,...this._internalChannels,this.output)}getFrequencyResponse(t=128){const e=new ds({context:this.context,frequency:this.frequency.value,gain:this.gain.value,Q:this.Q.value,type:this._type,detune:this.detune.value}),n=new Float32Array(t).map(()=>1);return this._filters.forEach(()=>{e.getFrequencyResponse(t).forEach((i,r)=>n[r]*=i)}),e.dispose(),n}dispose(){return super.dispose(),this._filters.forEach(t=>{t.dispose()}),xi(this,["detune","frequency","gain","Q"]),this.frequency.dispose(),this.Q.dispose(),this.detune.dispose(),this.gain.dispose(),this}}class ps extends Rt{constructor(){const t=D(ps.getDefaults(),arguments,["attack","decay","sustain","release"]);super(t),this.name="FrequencyEnvelope",this._octaves=t.octaves,this._baseFrequency=this.toFrequency(t.baseFrequency),this._exponent=this.input=new Is({context:this.context,value:t.exponent}),this._scale=this.output=new Un({context:this.context,min:this._baseFrequency,max:this._baseFrequency*Math.pow(2,this._octaves)}),this._sig.chain(this._exponent,this._scale)}static getDefaults(){return Object.assign(Rt.getDefaults(),{baseFrequency:200,exponent:1,octaves:4})}get baseFrequency(){return this._baseFrequency}set baseFrequency(t){const e=this.toFrequency(t);Lt(e,0),this._baseFrequency=e,this._scale.min=this._baseFrequency,this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._scale.max=this._baseFrequency*Math.pow(2,t)}get exponent(){return this._exponent.value}set exponent(t){this._exponent.value=t}dispose(){return super.dispose(),this._exponent.dispose(),this._scale.dispose(),this}}class te extends kt{constructor(){const t=D(te.getDefaults(),arguments);super(t),this.name="MonoSynth",this.oscillator=new Re(Object.assign(t.oscillator,{context:this.context,detune:t.detune,onstop:()=>this.onsilence(this)})),this.frequency=this.oscillator.frequency,this.detune=this.oscillator.detune,this.filter=new $t(Object.assign(t.filter,{context:this.context})),this.filterEnvelope=new ps(Object.assign(t.filterEnvelope,{context:this.context})),this.envelope=new Wn(Object.assign(t.envelope,{context:this.context})),this.oscillator.chain(this.filter,this.envelope,this.output),this.filterEnvelope.connect(this.filter.frequency),Y(this,["oscillator","frequency","detune","filter","filterEnvelope","envelope"])}static getDefaults(){return Object.assign(kt.getDefaults(),{envelope:Object.assign(Mt(Rt.getDefaults(),Object.keys(B.getDefaults())),{attack:.005,decay:.1,release:1,sustain:.9}),filter:Object.assign(Mt($t.getDefaults(),Object.keys(B.getDefaults())),{Q:1,rolloff:-12,type:"lowpass"}),filterEnvelope:Object.assign(Mt(ps.getDefaults(),Object.keys(B.getDefaults())),{attack:.6,baseFrequency:200,decay:.2,exponent:2,octaves:3,release:2,sustain:.5}),oscillator:Object.assign(Mt(Re.getDefaults(),Object.keys(wt.getDefaults())),{type:"sawtooth"})})}_triggerEnvelopeAttack(t,e=1){if(this.envelope.triggerAttack(t,e),this.filterEnvelope.triggerAttack(t),this.oscillator.start(t),this.envelope.sustain===0){const n=this.toSeconds(this.envelope.attack),s=this.toSeconds(this.envelope.decay);this.oscillator.stop(t+n+s)}}_triggerEnvelopeRelease(t){this.envelope.triggerRelease(t),this.filterEnvelope.triggerRelease(t),this.oscillator.stop(t+this.toSeconds(this.envelope.release))}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this.oscillator.dispose(),this.envelope.dispose(),this.filterEnvelope.dispose(),this.filter.dispose(),this}}class wn extends kt{constructor(){const t=D(wn.getDefaults(),arguments);super(t),this.name="DuoSynth",this.voice0=new te(Object.assign(t.voice0,{context:this.context,onsilence:()=>this.onsilence(this)})),this.voice1=new te(Object.assign(t.voice1,{context:this.context})),this.harmonicity=new ie({context:this.context,units:"positive",value:t.harmonicity}),this._vibrato=new oe({frequency:t.vibratoRate,context:this.context,min:-50,max:50}),this._vibrato.start(),this.vibratoRate=this._vibrato.frequency,this._vibratoGain=new H({context:this.context,units:"normalRange",gain:t.vibratoAmount}),this.vibratoAmount=this._vibratoGain.gain,this.frequency=new J({context:this.context,units:"frequency",value:440}),this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.frequency.connect(this.voice0.frequency),this.frequency.chain(this.harmonicity,this.voice1.frequency),this._vibrato.connect(this._vibratoGain),this._vibratoGain.fan(this.voice0.detune,this.voice1.detune),this.detune.fan(this.voice0.detune,this.voice1.detune),this.voice0.connect(this.output),this.voice1.connect(this.output),Y(this,["voice0","voice1","frequency","vibratoAmount","vibratoRate"])}getLevelAtTime(t){return t=this.toSeconds(t),this.voice0.envelope.getValueAtTime(t)+this.voice1.envelope.getValueAtTime(t)}static getDefaults(){return Xt(kt.getDefaults(),{vibratoAmount:.5,vibratoRate:5,harmonicity:1.5,voice0:Xt(Mt(te.getDefaults(),Object.keys(kt.getDefaults())),{filterEnvelope:{attack:.01,decay:0,sustain:1,release:.5},envelope:{attack:.01,decay:0,sustain:1,release:.5}}),voice1:Xt(Mt(te.getDefaults(),Object.keys(kt.getDefaults())),{filterEnvelope:{attack:.01,decay:0,sustain:1,release:.5},envelope:{attack:.01,decay:0,sustain:1,release:.5}})})}_triggerEnvelopeAttack(t,e){this.voice0._triggerEnvelopeAttack(t,e),this.voice1._triggerEnvelopeAttack(t,e)}_triggerEnvelopeRelease(t){return this.voice0._triggerEnvelopeRelease(t),this.voice1._triggerEnvelopeRelease(t),this}dispose(){return super.dispose(),this.voice0.dispose(),this.voice1.dispose(),this.frequency.dispose(),this.detune.dispose(),this._vibrato.dispose(),this.vibratoRate.dispose(),this._vibratoGain.dispose(),this.harmonicity.dispose(),this}}class Zt extends Sn{constructor(){const t=D(Zt.getDefaults(),arguments);super(t),this.name="FMSynth",this.modulationIndex=new ie({context:this.context,value:t.modulationIndex}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.frequency.chain(this.modulationIndex,this._modulationNode),this.detune.fan(this._carrier.detune,this._modulator.detune),this._modulator.connect(this._modulationNode.gain),this._modulationNode.connect(this._carrier.frequency),this._carrier.connect(this.output)}static getDefaults(){return Object.assign(Sn.getDefaults(),{modulationIndex:10})}dispose(){return super.dispose(),this.modulationIndex.dispose(),this}}const bo=[1,1.483,1.932,2.546,2.63,3.897];class Bi extends kt{constructor(){const t=D(Bi.getDefaults(),arguments);super(t),this.name="MetalSynth",this._oscillators=[],this._freqMultipliers=[],this.detune=new J({context:this.context,units:"cents",value:t.detune}),this.frequency=new J({context:this.context,units:"frequency"}),this._amplitude=new H({context:this.context,gain:0}).connect(this.output),this._highpass=new $t({Q:0,context:this.context,type:"highpass"}).connect(this._amplitude);for(let e=0;e<bo.length;e++){const n=new qn({context:this.context,harmonicity:t.harmonicity,modulationIndex:t.modulationIndex,modulationType:"square",onstop:e===0?()=>this.onsilence(this):st,type:"square"});n.connect(this._highpass),this._oscillators[e]=n;const s=new ie({context:this.context,value:bo[e]});this._freqMultipliers[e]=s,this.frequency.chain(s,n.frequency),this.detune.connect(n.detune)}this._filterFreqScaler=new Un({context:this.context,max:7e3,min:this.toFrequency(t.resonance)}),this.envelope=new Rt({attack:t.envelope.attack,attackCurve:"linear",context:this.context,decay:t.envelope.decay,release:t.envelope.release,sustain:0}),this.envelope.chain(this._filterFreqScaler,this._highpass.frequency),this.envelope.connect(this._amplitude.gain),this._octaves=t.octaves,this.octaves=t.octaves}static getDefaults(){return Xt(kt.getDefaults(),{envelope:Object.assign(Mt(Rt.getDefaults(),Object.keys(B.getDefaults())),{attack:.001,decay:1.4,release:.2}),harmonicity:5.1,modulationIndex:32,octaves:1.5,resonance:4e3})}_triggerEnvelopeAttack(t,e=1){return this.envelope.triggerAttack(t,e),this._oscillators.forEach(n=>n.start(t)),this.envelope.sustain===0&&this._oscillators.forEach(n=>{n.stop(t+this.toSeconds(this.envelope.attack)+this.toSeconds(this.envelope.decay))}),this}_triggerEnvelopeRelease(t){return this.envelope.triggerRelease(t),this._oscillators.forEach(e=>e.stop(t+this.toSeconds(this.envelope.release))),this}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}get modulationIndex(){return this._oscillators[0].modulationIndex.value}set modulationIndex(t){this._oscillators.forEach(e=>e.modulationIndex.value=t)}get harmonicity(){return this._oscillators[0].harmonicity.value}set harmonicity(t){this._oscillators.forEach(e=>e.harmonicity.value=t)}get resonance(){return this._filterFreqScaler.min}set resonance(t){this._filterFreqScaler.min=this.toFrequency(t),this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._filterFreqScaler.max=this._filterFreqScaler.min*Math.pow(2,t)}dispose(){return super.dispose(),this._oscillators.forEach(t=>t.dispose()),this._freqMultipliers.forEach(t=>t.dispose()),this.frequency.dispose(),this.detune.dispose(),this._filterFreqScaler.dispose(),this._amplitude.dispose(),this.envelope.dispose(),this._highpass.dispose(),this}}class jn extends $e{constructor(){const t=D(jn.getDefaults(),arguments);super(t),this.name="MembraneSynth",this.portamento=0,this.pitchDecay=t.pitchDecay,this.octaves=t.octaves,Y(this,["oscillator","envelope"])}static getDefaults(){return Xt(kt.getDefaults(),$e.getDefaults(),{envelope:{attack:.001,attackCurve:"exponential",decay:.4,release:1.4,sustain:.01},octaves:10,oscillator:{type:"sine"},pitchDecay:.05})}setNote(t,e){const n=this.toSeconds(e),s=this.toFrequency(t instanceof Vt?t.toFrequency():t),i=s*this.octaves;return this.oscillator.frequency.setValueAtTime(i,n),this.oscillator.frequency.exponentialRampToValueAtTime(s,n+this.toSeconds(this.pitchDecay)),this}dispose(){return super.dispose(),this}}ce([qr(0)],jn.prototype,"octaves",void 0);ce([Te(0)],jn.prototype,"pitchDecay",void 0);class Oi extends Yt{constructor(){const t=D(Oi.getDefaults(),arguments);super(t),this.name="NoiseSynth",this.noise=new je(Object.assign({context:this.context},t.noise)),this.envelope=new Wn(Object.assign({context:this.context},t.envelope)),this.noise.chain(this.envelope,this.output)}static getDefaults(){return Object.assign(Yt.getDefaults(),{envelope:Object.assign(Mt(Rt.getDefaults(),Object.keys(B.getDefaults())),{decay:.1,sustain:0}),noise:Object.assign(Mt(je.getDefaults(),Object.keys(wt.getDefaults())),{type:"white"})})}triggerAttack(t,e=1){return t=this.toSeconds(t),this.envelope.triggerAttack(t,e),this.noise.start(t),this.envelope.sustain===0&&this.noise.stop(t+this.toSeconds(this.envelope.attack)+this.toSeconds(this.envelope.decay)),this}triggerRelease(t){return t=this.toSeconds(t),this.envelope.triggerRelease(t),this.noise.stop(t+this.toSeconds(this.envelope.release)),this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",0),this._syncMethod("triggerRelease",0)),this}triggerAttackRelease(t,e,n=1){return e=this.toSeconds(e),t=this.toSeconds(t),this.triggerAttack(e,n),this.triggerRelease(e+t),this}dispose(){return super.dispose(),this.noise.dispose(),this.envelope.dispose(),this}}const Li=new Set;function Vi(o){Li.add(o)}function zr(o,t){const e=`registerProcessor("${o}", ${t})`;Li.add(e)}function Lp(){return Array.from(Li).join(`
`)}class Vp extends B{constructor(t){super(t),this.name="ToneAudioWorklet",this.workletOptions={},this.onprocessorerror=st;const e=URL.createObjectURL(new Blob([Lp()],{type:"text/javascript"})),n=this._audioWorkletName();this._dummyGain=this.context.createGain(),this._dummyParam=this._dummyGain.gain,this.context.addAudioWorkletModule(e).then(()=>{this.disposed||(this._worklet=this.context.createAudioWorkletNode(n,this.workletOptions),this._worklet.onprocessorerror=this.onprocessorerror.bind(this),this.onReady(this._worklet))})}dispose(){return super.dispose(),this._dummyGain.disconnect(),this._worklet&&(this._worklet.port.postMessage("dispose"),this._worklet.disconnect()),this}}const qp=`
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
`;Vi(qp);const zp=`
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
`;Vi(zp);const Up=`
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
`;Vi(Up);const Ur="feedback-comb-filter",Wp=`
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
`;zr(Ur,Wp);class qi extends Vp{constructor(){const t=D(qi.getDefaults(),arguments,["delayTime","resonance"]);super(t),this.name="FeedbackCombFilter",this.input=new H({context:this.context}),this.output=new H({context:this.context}),this.delayTime=new K({context:this.context,value:t.delayTime,units:"time",minValue:0,maxValue:1,param:this._dummyParam,swappable:!0}),this.resonance=new K({context:this.context,value:t.resonance,units:"normalRange",param:this._dummyParam,swappable:!0}),Y(this,["resonance","delayTime"])}_audioWorkletName(){return Ur}static getDefaults(){return Object.assign(B.getDefaults(),{delayTime:.1,resonance:.5})}onReady(t){Me(this.input,t,this.output);const e=t.parameters.get("delayTime");this.delayTime.setParam(e);const n=t.parameters.get("feedback");this.resonance.setParam(n)}dispose(){return super.dispose(),this.input.dispose(),this.output.dispose(),this.delayTime.dispose(),this.resonance.dispose(),this}}class zi extends B{constructor(){const t=D(zi.getDefaults(),arguments,["frequency","type"]);super(t),this.name="OnePoleFilter",this._frequency=t.frequency,this._type=t.type,this.input=new H({context:this.context}),this.output=new H({context:this.context}),this._createFilter()}static getDefaults(){return Object.assign(B.getDefaults(),{frequency:880,type:"lowpass"})}_createFilter(){const t=this._filter,e=this.toFrequency(this._frequency),n=1/(2*Math.PI*e);if(this._type==="lowpass"){const s=1/(n*this.context.sampleRate),i=s-1;this._filter=this.context.createIIRFilter([s,0],[1,i])}else{const s=1/(n*this.context.sampleRate)-1;this._filter=this.context.createIIRFilter([1,-1],[1,s])}this.input.chain(this._filter,this.output),t&&this.context.setTimeout(()=>{this.disposed||(this.input.disconnect(t),t.disconnect())},this.blockTime)}get frequency(){return this._frequency}set frequency(t){this._frequency=t,this._createFilter()}get type(){return this._type}set type(t){this._type=t,this._createFilter()}getFrequencyResponse(t=128){const e=new Float32Array(t);for(let i=0;i<t;i++){const a=Math.pow(i/t,2)*19980+20;e[i]=a}const n=new Float32Array(t),s=new Float32Array(t);return this._filter.getFrequencyResponse(e,n,s),n}dispose(){return super.dispose(),this.input.dispose(),this.output.dispose(),this._filter.disconnect(),this}}class Ui extends B{constructor(){const t=D(Ui.getDefaults(),arguments,["delayTime","resonance","dampening"]);super(t),this.name="LowpassCombFilter",this._combFilter=this.output=new qi({context:this.context,delayTime:t.delayTime,resonance:t.resonance}),this.delayTime=this._combFilter.delayTime,this.resonance=this._combFilter.resonance,this._lowpass=this.input=new zi({context:this.context,frequency:t.dampening,type:"lowpass"}),this._lowpass.connect(this._combFilter)}static getDefaults(){return Object.assign(B.getDefaults(),{dampening:3e3,delayTime:.1,resonance:.5})}get dampening(){return this._lowpass.frequency}set dampening(t){this._lowpass.frequency=t}dispose(){return super.dispose(),this._combFilter.dispose(),this._lowpass.dispose(),this}}class on extends Yt{constructor(){const t=D(on.getDefaults(),arguments);super(t),this.name="PluckSynth",this._noise=new je({context:this.context,type:"pink"}),this.attackNoise=t.attackNoise,this._lfcf=new Ui({context:this.context,dampening:t.dampening,resonance:t.resonance}),this.resonance=t.resonance,this.release=t.release,this._noise.connect(this._lfcf),this._lfcf.connect(this.output)}static getDefaults(){return Xt(Yt.getDefaults(),{attackNoise:1,dampening:4e3,resonance:.7,release:1})}get dampening(){return this._lfcf.dampening}set dampening(t){this._lfcf.dampening=t}triggerAttack(t,e){const n=this.toFrequency(t);e=this.toSeconds(e);const s=1/n;return this._lfcf.delayTime.setValueAtTime(s,e),this._noise.start(e),this._noise.stop(e+s*this.attackNoise),this._lfcf.resonance.cancelScheduledValues(e),this._lfcf.resonance.setValueAtTime(this.resonance,e),this}triggerRelease(t){return this._lfcf.resonance.linearRampTo(0,this.release,t),this}dispose(){return super.dispose(),this._noise.dispose(),this._lfcf.dispose(),this}}class Pt extends Yt{constructor(){const t=D(Pt.getDefaults(),arguments,["voice","options"]);super(t),this.name="PolySynth",this._availableVoices=[],this._activeVoices=[],this._voices=[],this._gcTimeout=-1,this._averageActiveVoices=0,this._syncedRelease=s=>this.releaseAll(s),W(!ve(t.voice),"DEPRECATED: The polyphony count is no longer the first argument.");const e=t.voice.getDefaults();this.options=Object.assign(e,t.options),this.voice=t.voice,this.maxPolyphony=t.maxPolyphony,this._dummyVoice=this._getNextAvailableVoice();const n=this._voices.indexOf(this._dummyVoice);this._voices.splice(n,1),this._gcTimeout=this.context.setInterval(this._collectGarbage.bind(this),1)}static getDefaults(){return Object.assign(Yt.getDefaults(),{maxPolyphony:32,options:{},voice:$e})}get activeVoices(){return this._activeVoices.length}_makeVoiceAvailable(t){this._availableVoices.push(t);const e=this._activeVoices.findIndex(n=>n.voice===t);this._activeVoices.splice(e,1)}_getNextAvailableVoice(){if(this._availableVoices.length)return this._availableVoices.shift();if(this._voices.length<this.maxPolyphony){const t=new this.voice(Object.assign(this.options,{context:this.context,onsilence:this._makeVoiceAvailable.bind(this)}));return W(t instanceof kt,"Voice must extend Monophonic class"),t.connect(this.output),this._voices.push(t),t}else Ts("Max polyphony exceeded. Note dropped.")}_collectGarbage(){if(this._averageActiveVoices=Math.max(this._averageActiveVoices*.95,this.activeVoices),this._availableVoices.length&&this._voices.length>Math.ceil(this._averageActiveVoices+1)){const t=this._availableVoices.shift(),e=this._voices.indexOf(t);this._voices.splice(e,1),this.context.isOffline||t.dispose()}}_triggerAttack(t,e,n){t.forEach(s=>{const i=new us(this.context,s).toMidi(),r=this._getNextAvailableVoice();r&&(r.triggerAttack(s,e,n),this._activeVoices.push({midi:i,voice:r,released:!1}),this.log("triggerAttack",s,e))})}_triggerRelease(t,e){t.forEach(n=>{const s=new us(this.context,n).toMidi(),i=this._activeVoices.find(({midi:r,released:a})=>r===s&&!a);i&&(i.voice.triggerRelease(e),i.released=!0,this.log("triggerRelease",n,e))})}_scheduleEvent(t,e,n,s){W(!this.disposed,"Synth was already disposed"),n<=this.now()?t==="attack"?this._triggerAttack(e,n,s):this._triggerRelease(e,n):this.context.setTimeout(()=>{this.disposed||this._scheduleEvent(t,e,n,s)},n-this.now())}triggerAttack(t,e,n){Array.isArray(t)||(t=[t]);const s=this.toSeconds(e);return this._scheduleEvent("attack",t,s,n),this}triggerRelease(t,e){Array.isArray(t)||(t=[t]);const n=this.toSeconds(e);return this._scheduleEvent("release",t,n),this}triggerAttackRelease(t,e,n,s){const i=this.toSeconds(n);if(this.triggerAttack(t,i,s),Wt(e)){W(Wt(t),"If the duration is an array, the notes must also be an array"),t=t;for(let r=0;r<t.length;r++){const a=e[Math.min(r,e.length-1)],c=this.toSeconds(a);W(c>0,"The duration must be greater than 0"),this.triggerRelease(t[r],i+c)}}else{const r=this.toSeconds(e);W(r>0,"The duration must be greater than 0"),this.triggerRelease(t,i+r)}return this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",1),this.context.transport.on("stop",this._syncedRelease),this.context.transport.on("pause",this._syncedRelease),this.context.transport.on("loopEnd",this._syncedRelease)),this}set(t){const e=Mt(t,["onsilence","context"]);return this.options=Xt(this.options,e),this._voices.forEach(n=>n.set(e)),this._dummyVoice.set(e),this}get(){return this._dummyVoice.get()}releaseAll(t){const e=this.toSeconds(t);return this._activeVoices.forEach(({voice:n})=>{n.triggerRelease(e)}),this}dispose(){return super.dispose(),this._dummyVoice.dispose(),this._voices.forEach(t=>t.dispose()),this._activeVoices=[],this._availableVoices=[],this.context.clearInterval(this._gcTimeout),this}}class Bs extends Yt{constructor(){const t=D(Bs.getDefaults(),arguments,["urls","onload","baseUrl"],"urls");super(t),this.name="Sampler",this._activeSources=new Map;const e={};Object.keys(t.urls).forEach(n=>{const s=parseInt(n,10);if(W(Yn(n)||ve(s)&&isFinite(s),`url key is neither a note or midi pitch: ${n}`),Yn(n)){const i=new Vt(this.context,n).toMidi();e[i]=t.urls[n]}else ve(s)&&isFinite(s)&&(e[s]=t.urls[s])}),this._buffers=new Mi({urls:e,onload:t.onload,baseUrl:t.baseUrl,onerror:t.onerror}),this.attack=t.attack,this.release=t.release,this.curve=t.curve,this._buffers.loaded&&Promise.resolve().then(t.onload)}static getDefaults(){return Object.assign(Yt.getDefaults(),{attack:0,baseUrl:"",curve:"exponential",onload:st,onerror:st,release:.1,urls:{}})}_findClosest(t){let n=0;for(;n<96;){if(this._buffers.has(t+n))return-n;if(this._buffers.has(t-n))return n;n++}throw new Error(`No available buffers for note: ${t}`)}triggerAttack(t,e,n=1){return this.log("triggerAttack",t,e,n),Array.isArray(t)||(t=[t]),t.forEach(s=>{const i=Or(new Vt(this.context,s).toFrequency()),r=Math.round(i),a=i-r,c=this._findClosest(r),l=r-c,h=this._buffers.get(l),u=Br(c+a),d=new Vn({url:h,context:this.context,curve:this.curve,fadeIn:this.attack,fadeOut:this.release,playbackRate:u}).connect(this.output);d.start(e,0,h.duration/u,n),Wt(this._activeSources.get(r))||this._activeSources.set(r,[]),this._activeSources.get(r).push(d),d.onended=()=>{if(this._activeSources&&this._activeSources.has(r)){const p=this._activeSources.get(r),f=p.indexOf(d);f!==-1&&p.splice(f,1)}}}),this}triggerRelease(t,e){return this.log("triggerRelease",t,e),Array.isArray(t)||(t=[t]),t.forEach(n=>{const s=new Vt(this.context,n).toMidi();if(this._activeSources.has(s)&&this._activeSources.get(s).length){const i=this._activeSources.get(s);e=this.toSeconds(e),i.forEach(r=>{r.stop(e)}),this._activeSources.set(s,[])}}),this}releaseAll(t){const e=this.toSeconds(t);return this._activeSources.forEach(n=>{for(;n.length;)n.shift().stop(e)}),this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",1)),this}triggerAttackRelease(t,e,n,s=1){const i=this.toSeconds(n);return this.triggerAttack(t,i,s),Wt(e)?(W(Wt(t),"notes must be an array when duration is array"),t.forEach((r,a)=>{const c=e[Math.min(a,e.length-1)];this.triggerRelease(r,i+this.toSeconds(c))})):this.triggerRelease(t,i+this.toSeconds(e)),this}add(t,e,n){if(W(Yn(t)||isFinite(t),`note must be a pitch or midi: ${t}`),Yn(t)){const s=new Vt(this.context,t).toMidi();this._buffers.add(s,e,n)}else this._buffers.add(t,e,n);return this}get loaded(){return this._buffers.loaded}dispose(){return super.dispose(),this._buffers.dispose(),this._activeSources.forEach(t=>{t.forEach(e=>e.dispose())}),this._activeSources.clear(),this}}ce([Te(0)],Bs.prototype,"attack",void 0);ce([Te(0)],Bs.prototype,"release",void 0);class Os extends B{constructor(){const t=D(Os.getDefaults(),arguments,["fade"]);super(t),this.name="CrossFade",this._panner=this.context.createStereoPanner(),this._split=this.context.createChannelSplitter(2),this._g2a=new Op({context:this.context}),this.a=new H({context:this.context,gain:0}),this.b=new H({context:this.context,gain:0}),this.output=new H({context:this.context}),this._internalChannels=[this.a,this.b],this.fade=new J({context:this.context,units:"normalRange",value:t.fade}),Y(this,"fade"),this.context.getConstant(1).connect(this._panner),this._panner.connect(this._split),this._panner.channelCount=1,this._panner.channelCountMode="explicit",se(this._split,this.a.gain,0),se(this._split,this.b.gain,1),this.fade.chain(this._g2a,this._panner.pan),this.a.connect(this.output),this.b.connect(this.output)}static getDefaults(){return Object.assign(B.getDefaults(),{fade:.5})}dispose(){return super.dispose(),this.a.dispose(),this.b.dispose(),this.output.dispose(),this.fade.dispose(),this._g2a.dispose(),this._panner.disconnect(),this._split.disconnect(),this}}class de extends B{constructor(t){super(t),this.name="Effect",this._dryWet=new Os({context:this.context}),this.wet=this._dryWet.fade,this.effectSend=new H({context:this.context}),this.effectReturn=new H({context:this.context}),this.input=new H({context:this.context}),this.output=this._dryWet,this.input.fan(this._dryWet.a,this.effectSend),this.effectReturn.connect(this._dryWet.b),this.wet.setValueAtTime(t.wet,0),this._internalChannels=[this.effectReturn,this.effectSend],Y(this,"wet")}static getDefaults(){return Object.assign(B.getDefaults(),{wet:1})}connectEffect(t){return this._internalChannels.push(t),this.effectSend.chain(t,this.effectReturn),this}dispose(){return super.dispose(),this._dryWet.dispose(),this.effectSend.dispose(),this.effectReturn.dispose(),this.wet.dispose(),this}}class xo extends de{constructor(t){super(t),this.name="LFOEffect",this._lfo=new oe({context:this.context,frequency:t.frequency,amplitude:t.depth}),this.depth=this._lfo.amplitude,this.frequency=this._lfo.frequency,this.type=t.type,Y(this,["frequency","depth"])}static getDefaults(){return Object.assign(de.getDefaults(),{frequency:1,type:"sine",depth:1})}start(t){return this._lfo.start(t),this}stop(t){return this._lfo.stop(t),this}sync(){return this._lfo.sync(),this}unsync(){return this._lfo.unsync(),this}get type(){return this._lfo.type}set type(t){this._lfo.type=t}dispose(){return super.dispose(),this._lfo.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class Wi extends xo{constructor(){const t=D(Wi.getDefaults(),arguments,["frequency","baseFrequency","octaves"]);super(t),this.name="AutoFilter",this.filter=new $t(Object.assign(t.filter,{context:this.context})),this.connectEffect(this.filter),this._lfo.connect(this.filter.frequency),this.octaves=t.octaves,this.baseFrequency=t.baseFrequency}static getDefaults(){return Object.assign(xo.getDefaults(),{baseFrequency:200,octaves:2.6,filter:{type:"lowpass",rolloff:-12,Q:1}})}get baseFrequency(){return this._lfo.min}set baseFrequency(t){this._lfo.min=this.toFrequency(t),this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._lfo.max=this._lfo.min*Math.pow(2,t)}dispose(){return super.dispose(),this.filter.dispose(),this}}class ji extends B{constructor(){const t=D(ji.getDefaults(),arguments,["pan"]);super(t),this.name="Panner",this._panner=this.context.createStereoPanner(),this.input=this._panner,this.output=this._panner,this.pan=new K({context:this.context,param:this._panner.pan,value:t.pan,minValue:-1,maxValue:1}),this._panner.channelCount=t.channelCount,this._panner.channelCountMode="explicit",Y(this,"pan")}static getDefaults(){return Object.assign(B.getDefaults(),{pan:0,channelCount:1})}dispose(){return super.dispose(),this._panner.disconnect(),this.pan.dispose(),this}}const jp="bit-crusher",$p=`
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
`;zr(jp,$p);class $n extends B{constructor(){const t=D($n.getDefaults(),arguments,["channels"]);super(t),this.name="Split",this._splitter=this.input=this.output=this.context.createChannelSplitter(t.channels),this._internalChannels=[this._splitter]}static getDefaults(){return Object.assign(B.getDefaults(),{channels:2})}dispose(){return super.dispose(),this._splitter.disconnect(),this}}class Gn extends B{constructor(){const t=D(Gn.getDefaults(),arguments,["channels"]);super(t),this.name="Merge",this._merger=this.output=this.input=this.context.createChannelMerger(t.channels)}static getDefaults(){return Object.assign(B.getDefaults(),{channels:2})}dispose(){return super.dispose(),this._merger.disconnect(),this}}class un extends B{constructor(t){super(t),this.name="StereoEffect",this.input=new H({context:this.context}),this.input.channelCount=2,this.input.channelCountMode="explicit",this._dryWet=this.output=new Os({context:this.context,fade:t.wet}),this.wet=this._dryWet.fade,this._split=new $n({context:this.context,channels:2}),this._merge=new Gn({context:this.context,channels:2}),this.input.connect(this._split),this.input.connect(this._dryWet.a),this._merge.connect(this._dryWet.b),Y(this,["wet"])}connectEffectLeft(...t){this._split.connect(t[0],0,0),Me(...t),se(t[t.length-1],this._merge,0,0)}connectEffectRight(...t){this._split.connect(t[0],1,0),Me(...t),se(t[t.length-1],this._merge,0,1)}static getDefaults(){return Object.assign(B.getDefaults(),{wet:1})}dispose(){return super.dispose(),this._dryWet.dispose(),this._split.dispose(),this._merge.dispose(),this}}class wo extends un{constructor(t){super(t),this.feedback=new J({context:this.context,value:t.feedback,units:"normalRange"}),this._feedbackL=new H({context:this.context}),this._feedbackR=new H({context:this.context}),this._feedbackSplit=new $n({context:this.context,channels:2}),this._feedbackMerge=new Gn({context:this.context,channels:2}),this._merge.connect(this._feedbackSplit),this._feedbackMerge.connect(this._split),this._feedbackSplit.connect(this._feedbackL,0,0),this._feedbackL.connect(this._feedbackMerge,0,0),this._feedbackSplit.connect(this._feedbackR,1,0),this._feedbackR.connect(this._feedbackMerge,0,1),this.feedback.fan(this._feedbackL.gain,this._feedbackR.gain),Y(this,["feedback"])}static getDefaults(){return Object.assign(un.getDefaults(),{feedback:.5})}dispose(){return super.dispose(),this.feedback.dispose(),this._feedbackL.dispose(),this._feedbackR.dispose(),this._feedbackSplit.dispose(),this._feedbackMerge.dispose(),this}}class Kt extends wo{constructor(){const t=D(Kt.getDefaults(),arguments,["frequency","delayTime","depth"]);super(t),this.name="Chorus",this._depth=t.depth,this._delayTime=t.delayTime/1e3,this._lfoL=new oe({context:this.context,frequency:t.frequency,min:0,max:1}),this._lfoR=new oe({context:this.context,frequency:t.frequency,min:0,max:1,phase:180}),this._delayNodeL=new hn({context:this.context}),this._delayNodeR=new hn({context:this.context}),this.frequency=this._lfoL.frequency,Y(this,["frequency"]),this._lfoL.frequency.connect(this._lfoR.frequency),this.connectEffectLeft(this._delayNodeL),this.connectEffectRight(this._delayNodeR),this._lfoL.connect(this._delayNodeL.delayTime),this._lfoR.connect(this._delayNodeR.delayTime),this.depth=this._depth,this.type=t.type,this.spread=t.spread}static getDefaults(){return Object.assign(wo.getDefaults(),{frequency:1.5,delayTime:3.5,depth:.7,type:"sine",spread:180,feedback:0,wet:.5})}get depth(){return this._depth}set depth(t){this._depth=t;const e=this._delayTime*t;this._lfoL.min=Math.max(this._delayTime-e,0),this._lfoL.max=this._delayTime+e,this._lfoR.min=Math.max(this._delayTime-e,0),this._lfoR.max=this._delayTime+e}get delayTime(){return this._delayTime*1e3}set delayTime(t){this._delayTime=t/1e3,this.depth=this._depth}get type(){return this._lfoL.type}set type(t){this._lfoL.type=t,this._lfoR.type=t}get spread(){return this._lfoR.phase-this._lfoL.phase}set spread(t){this._lfoL.phase=90-t/2,this._lfoR.phase=t/2+90}start(t){return this._lfoL.start(t),this._lfoR.start(t),this}stop(t){return this._lfoL.stop(t),this._lfoR.stop(t),this}sync(){return this._lfoL.sync(),this._lfoR.sync(),this}unsync(){return this._lfoL.unsync(),this._lfoR.unsync(),this}dispose(){return super.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._delayNodeL.dispose(),this._delayNodeR.dispose(),this.frequency.dispose(),this}}class fs extends de{constructor(){const t=D(fs.getDefaults(),arguments,["distortion"]);super(t),this.name="Distortion",this._shaper=new He({context:this.context,length:4096}),this._distortion=t.distortion,this.connectEffect(this._shaper),this.distortion=t.distortion,this.oversample=t.oversample}static getDefaults(){return Object.assign(de.getDefaults(),{distortion:.4,oversample:"none"})}get distortion(){return this._distortion}set distortion(t){this._distortion=t;const e=t*100,n=Math.PI/180;this._shaper.setMap(s=>Math.abs(s)<.001?0:(3+e)*s*20*n/(Math.PI+e*Math.abs(s)))}get oversample(){return this._shaper.oversample}set oversample(t){this._shaper.oversample=t}dispose(){return super.dispose(),this._shaper.dispose(),this}}class To extends de{constructor(t){super(t),this.name="FeedbackEffect",this._feedbackGain=new H({context:this.context,gain:t.feedback,units:"normalRange"}),this.feedback=this._feedbackGain.gain,Y(this,"feedback"),this.effectReturn.chain(this._feedbackGain,this.effectSend)}static getDefaults(){return Object.assign(de.getDefaults(),{feedback:.125})}dispose(){return super.dispose(),this._feedbackGain.dispose(),this.feedback.dispose(),this}}class ms extends To{constructor(){const t=D(ms.getDefaults(),arguments,["delayTime","feedback"]);super(t),this.name="FeedbackDelay",this._delayNode=new hn({context:this.context,delayTime:t.delayTime,maxDelay:t.maxDelay}),this.delayTime=this._delayNode.delayTime,this.connectEffect(this._delayNode),Y(this,"delayTime")}static getDefaults(){return Object.assign(To.getDefaults(),{delayTime:.25,maxDelay:1})}dispose(){return super.dispose(),this._delayNode.dispose(),this.delayTime.dispose(),this}}class gs extends un{constructor(){const t=D(gs.getDefaults(),arguments,["frequency","octaves","baseFrequency"]);super(t),this.name="Phaser",this._lfoL=new oe({context:this.context,frequency:t.frequency,min:0,max:1}),this._lfoR=new oe({context:this.context,frequency:t.frequency,min:0,max:1,phase:180}),this._baseFrequency=this.toFrequency(t.baseFrequency),this._octaves=t.octaves,this.Q=new J({context:this.context,value:t.Q,units:"positive"}),this._filtersL=this._makeFilters(t.stages,this._lfoL),this._filtersR=this._makeFilters(t.stages,this._lfoR),this.frequency=this._lfoL.frequency,this.frequency.value=t.frequency,this.connectEffectLeft(...this._filtersL),this.connectEffectRight(...this._filtersR),this._lfoL.frequency.connect(this._lfoR.frequency),this.baseFrequency=t.baseFrequency,this.octaves=t.octaves,this._lfoL.start(),this._lfoR.start(),Y(this,["frequency","Q"])}static getDefaults(){return Object.assign(un.getDefaults(),{frequency:.5,octaves:3,stages:10,Q:10,baseFrequency:350})}_makeFilters(t,e){const n=[];for(let s=0;s<t;s++){const i=this.context.createBiquadFilter();i.type="allpass",this.Q.connect(i.Q),e.connect(i.frequency),n.push(i)}return n}get octaves(){return this._octaves}set octaves(t){this._octaves=t;const e=this._baseFrequency*Math.pow(2,t);this._lfoL.max=e,this._lfoR.max=e}get baseFrequency(){return this._baseFrequency}set baseFrequency(t){this._baseFrequency=this.toFrequency(t),this._lfoL.min=this._baseFrequency,this._lfoR.min=this._baseFrequency,this.octaves=this._octaves}dispose(){return super.dispose(),this.Q.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._filtersL.forEach(t=>t.disconnect()),this._filtersR.forEach(t=>t.disconnect()),this.frequency.dispose(),this}}class At extends de{constructor(){const t=D(At.getDefaults(),arguments,["decay"]);super(t),this.name="Reverb",this._convolver=this.context.createConvolver(),this.ready=Promise.resolve();const e=this.toSeconds(t.decay);Lt(e,.001),this._decay=e;const n=this.toSeconds(t.preDelay);Lt(n,0),this._preDelay=n,this.generate(),this.connectEffect(this._convolver)}static getDefaults(){return Object.assign(de.getDefaults(),{decay:1.5,preDelay:.01})}get decay(){return this._decay}set decay(t){t=this.toSeconds(t),Lt(t,.001),this._decay=t,this.generate()}get preDelay(){return this._preDelay}set preDelay(t){t=this.toSeconds(t),Lt(t,0),this._preDelay=t,this.generate()}generate(){return mt(this,void 0,void 0,function*(){const t=this.ready,e=new Es(2,this._decay+this._preDelay,this.context.sampleRate),n=new je({context:e}),s=new je({context:e}),i=new Gn({context:e});n.connect(i,0,0),s.connect(i,0,1);const r=new H({context:e}).toDestination();i.connect(r),n.start(0),s.start(0),r.gain.setValueAtTime(0,0),r.gain.setValueAtTime(1,this._preDelay),r.gain.exponentialApproachValueAtTime(0,this._preDelay,this.decay);const a=e.render();return this.ready=a.then(st),yield t,this._convolver.buffer=(yield a).get(),this})}dispose(){return super.dispose(),this._convolver.disconnect(),this}}class $i extends un{constructor(){const t=D($i.getDefaults(),arguments,["frequency","depth"]);super(t),this.name="Tremolo",this._lfoL=new oe({context:this.context,type:t.type,min:1,max:0}),this._lfoR=new oe({context:this.context,type:t.type,min:1,max:0}),this._amplitudeL=new H({context:this.context}),this._amplitudeR=new H({context:this.context}),this.frequency=new J({context:this.context,value:t.frequency,units:"frequency"}),this.depth=new J({context:this.context,value:t.depth,units:"normalRange"}),Y(this,["frequency","depth"]),this.connectEffectLeft(this._amplitudeL),this.connectEffectRight(this._amplitudeR),this._lfoL.connect(this._amplitudeL.gain),this._lfoR.connect(this._amplitudeR.gain),this.frequency.fan(this._lfoL.frequency,this._lfoR.frequency),this.depth.fan(this._lfoR.amplitude,this._lfoL.amplitude),this.spread=t.spread}static getDefaults(){return Object.assign(un.getDefaults(),{frequency:10,type:"sine",depth:.5,spread:180})}start(t){return this._lfoL.start(t),this._lfoR.start(t),this}stop(t){return this._lfoL.stop(t),this._lfoR.stop(t),this}sync(){return this._lfoL.sync(),this._lfoR.sync(),this.context.transport.syncSignal(this.frequency),this}unsync(){return this._lfoL.unsync(),this._lfoR.unsync(),this.context.transport.unsyncSignal(this.frequency),this}get type(){return this._lfoL.type}set type(t){this._lfoL.type=t,this._lfoR.type=t}get spread(){return this._lfoR.phase-this._lfoL.phase}set spread(t){this._lfoL.phase=90-t/2,this._lfoR.phase=t/2+90}dispose(){return super.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._amplitudeL.dispose(),this._amplitudeR.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class Tn extends de{constructor(){const t=D(Tn.getDefaults(),arguments,["frequency","depth"]);super(t),this.name="Vibrato",this._delayNode=new hn({context:this.context,delayTime:0,maxDelay:t.maxDelay}),this._lfo=new oe({context:this.context,type:t.type,min:0,max:t.maxDelay,frequency:t.frequency,phase:-90}).start().connect(this._delayNode.delayTime),this.frequency=this._lfo.frequency,this.depth=this._lfo.amplitude,this.depth.value=t.depth,Y(this,["frequency","depth"]),this.effectSend.chain(this._delayNode,this.effectReturn)}static getDefaults(){return Object.assign(de.getDefaults(),{maxDelay:.005,frequency:5,depth:.1,type:"sine"})}get type(){return this._lfo.type}set type(t){this._lfo.type=t}dispose(){return super.dispose(),this._delayNode.dispose(),this._lfo.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class Gi extends B{constructor(){const t=D(Gi.getDefaults(),arguments,["type","size"]);super(t),this.name="Analyser",this._analysers=[],this._buffers=[],this.input=this.output=this._gain=new H({context:this.context}),this._split=new $n({context:this.context,channels:t.channels}),this.input.connect(this._split),Lt(t.channels,1);for(let e=0;e<t.channels;e++)this._analysers[e]=this.context.createAnalyser(),this._split.connect(this._analysers[e],e,0);this.size=t.size,this.type=t.type,this.smoothing=t.smoothing}static getDefaults(){return Object.assign(B.getDefaults(),{size:1024,smoothing:.8,type:"fft",channels:1})}getValue(){return this._analysers.forEach((t,e)=>{const n=this._buffers[e];this._type==="fft"?t.getFloatFrequencyData(n):this._type==="waveform"&&t.getFloatTimeDomainData(n)}),this.channels===1?this._buffers[0]:this._buffers}get size(){return this._analysers[0].frequencyBinCount}set size(t){this._analysers.forEach((e,n)=>{e.fftSize=t*2,this._buffers[n]=new Float32Array(t)})}get channels(){return this._analysers.length}get type(){return this._type}set type(t){W(t==="waveform"||t==="fft",`Analyser: invalid type: ${t}`),this._type=t}get smoothing(){return this._analysers[0].smoothingTimeConstant}set smoothing(t){this._analysers.forEach(e=>e.smoothingTimeConstant=t)}dispose(){return super.dispose(),this._analysers.forEach(t=>t.disconnect()),this._split.dispose(),this._gain.dispose(),this}}class An extends B{constructor(){super(D(An.getDefaults(),arguments)),this.name="MeterBase",this.input=this.output=this._analyser=new Gi({context:this.context,size:256,type:"waveform"})}dispose(){return super.dispose(),this._analyser.dispose(),this}}class Xi extends An{constructor(){const t=D(Xi.getDefaults(),arguments,["size"]);super(t),this.name="FFT",this.normalRange=t.normalRange,this._analyser.type="fft",this.size=t.size}static getDefaults(){return Object.assign(B.getDefaults(),{normalRange:!1,size:1024,smoothing:.8})}getValue(){return this._analyser.getValue().map(e=>this.normalRange?Fr(e):e)}get size(){return this._analyser.size}set size(t){this._analyser.size=t}get smoothing(){return this._analyser.smoothing}set smoothing(t){this._analyser.smoothing=t}getFrequencyOfIndex(t){return W(0<=t&&t<this.size,`index must be greater than or equal to 0 and less than ${this.size}`),t*this.context.sampleRate/(this.size*2)}}class Hi extends An{constructor(){const t=D(Hi.getDefaults(),arguments,["size"]);super(t),this.name="Waveform",this._analyser.type="waveform",this.size=t.size}static getDefaults(){return Object.assign(An.getDefaults(),{size:1024})}getValue(){return this._analyser.getValue()}get size(){return this._analyser.size}set size(t){this._analyser.size=t}}class _t extends B{constructor(){const t=D(_t.getDefaults(),arguments,["solo"]);super(t),this.name="Solo",this.input=this.output=new H({context:this.context}),_t._allSolos.has(this.context)||_t._allSolos.set(this.context,new Set),_t._allSolos.get(this.context).add(this),this.solo=t.solo}static getDefaults(){return Object.assign(B.getDefaults(),{solo:!1})}get solo(){return this._isSoloed()}set solo(t){t?this._addSolo():this._removeSolo(),_t._allSolos.get(this.context).forEach(e=>e._updateSolo())}get muted(){return this.input.gain.value===0}_addSolo(){_t._soloed.has(this.context)||_t._soloed.set(this.context,new Set),_t._soloed.get(this.context).add(this)}_removeSolo(){_t._soloed.has(this.context)&&_t._soloed.get(this.context).delete(this)}_isSoloed(){return _t._soloed.has(this.context)&&_t._soloed.get(this.context).has(this)}_noSolos(){return!_t._soloed.has(this.context)||_t._soloed.has(this.context)&&_t._soloed.get(this.context).size===0}_updateSolo(){this._isSoloed()?this.input.gain.value=1:this._noSolos()?this.input.gain.value=1:this.input.gain.value=0}dispose(){return super.dispose(),_t._allSolos.get(this.context).delete(this),this._removeSolo(),this}}_t._allSolos=new Map;_t._soloed=new Map;class Yi extends B{constructor(){const t=D(Yi.getDefaults(),arguments,["pan","volume"]);super(t),this.name="PanVol",this._panner=this.input=new ji({context:this.context,pan:t.pan,channelCount:t.channelCount}),this.pan=this._panner.pan,this._volume=this.output=new yn({context:this.context,volume:t.volume}),this.volume=this._volume.volume,this._panner.connect(this._volume),this.mute=t.mute,Y(this,["pan","volume"])}static getDefaults(){return Object.assign(B.getDefaults(),{mute:!1,pan:0,volume:0,channelCount:1})}get mute(){return this._volume.mute}set mute(t){this._volume.mute=t}dispose(){return super.dispose(),this._panner.dispose(),this.pan.dispose(),this._volume.dispose(),this.volume.dispose(),this}}class Se extends B{constructor(){const t=D(Se.getDefaults(),arguments,["volume","pan"]);super(t),this.name="Channel",this._solo=this.input=new _t({solo:t.solo,context:this.context}),this._panVol=this.output=new Yi({context:this.context,pan:t.pan,volume:t.volume,mute:t.mute,channelCount:t.channelCount}),this.pan=this._panVol.pan,this.volume=this._panVol.volume,this._solo.connect(this._panVol),Y(this,["pan","volume"])}static getDefaults(){return Object.assign(B.getDefaults(),{pan:0,volume:0,mute:!1,solo:!1,channelCount:1})}get solo(){return this._solo.solo}set solo(t){this._solo.solo=t}get muted(){return this._solo.muted||this.mute}get mute(){return this._panVol.mute}set mute(t){this._panVol.mute=t}_getBus(t){return Se.buses.has(t)||Se.buses.set(t,new H({context:this.context})),Se.buses.get(t)}send(t,e=0){const n=this._getBus(t),s=new H({context:this.context,units:"decibels",gain:e});return this.connect(s),s.connect(n),s}receive(t){return this._getBus(t).connect(this),this}dispose(){return super.dispose(),this._panVol.dispose(),this.pan.dispose(),this.volume.dispose(),this._solo.dispose(),this}}Se.buses=new Map;class le extends B{constructor(){const t=D(le.getDefaults(),arguments,["threshold","ratio"]);super(t),this.name="Compressor",this._compressor=this.context.createDynamicsCompressor(),this.input=this._compressor,this.output=this._compressor,this.threshold=new K({minValue:this._compressor.threshold.minValue,maxValue:this._compressor.threshold.maxValue,context:this.context,convert:!1,param:this._compressor.threshold,units:"decibels",value:t.threshold}),this.attack=new K({minValue:this._compressor.attack.minValue,maxValue:this._compressor.attack.maxValue,context:this.context,param:this._compressor.attack,units:"time",value:t.attack}),this.release=new K({minValue:this._compressor.release.minValue,maxValue:this._compressor.release.maxValue,context:this.context,param:this._compressor.release,units:"time",value:t.release}),this.knee=new K({minValue:this._compressor.knee.minValue,maxValue:this._compressor.knee.maxValue,context:this.context,convert:!1,param:this._compressor.knee,units:"decibels",value:t.knee}),this.ratio=new K({minValue:this._compressor.ratio.minValue,maxValue:this._compressor.ratio.maxValue,context:this.context,convert:!1,param:this._compressor.ratio,units:"positive",value:t.ratio}),Y(this,["knee","release","attack","ratio","threshold"])}static getDefaults(){return Object.assign(B.getDefaults(),{attack:.003,knee:30,ratio:12,release:.25,threshold:-24})}get reduction(){return this._compressor.reduction}dispose(){return super.dispose(),this._compressor.disconnect(),this.attack.dispose(),this.release.dispose(),this.threshold.dispose(),this.ratio.dispose(),this.knee.dispose(),this}}class Qi extends B{constructor(){const t=D(Qi.getDefaults(),arguments,["threshold"]);super(t),this.name="Limiter",this._compressor=this.input=this.output=new le({context:this.context,ratio:20,attack:.003,release:.01,threshold:t.threshold}),this.threshold=this._compressor.threshold,Y(this,"threshold")}static getDefaults(){return Object.assign(B.getDefaults(),{threshold:-12})}get reduction(){return this._compressor.reduction}dispose(){return super.dispose(),this._compressor.dispose(),this.threshold.dispose(),this}}It().transport;function Ct(){return It().transport}It().destination;It().destination;function Co(){return It().destination}It().listener;It().draw;function ko(){return It().draw}It();function Eo(o,t){const e=new Map,n=new Pt(Zt,{harmonicity:2.5,modulationIndex:8,oscillator:{type:"sine"},envelope:{attack:.01,decay:.5,sustain:.2,release:1},modulation:{type:"triangle"},modulationEnvelope:{attack:.01,decay:.3,sustain:0,release:.5}});e.set("piano",n);const s=new Pt(wn,{maxPolyphony:16,vibratoAmount:.15,vibratoRate:5,voice0:{oscillator:{type:"fatsawtooth",spread:20},envelope:{attack:.5,decay:.2,sustain:.6,release:1.2}},voice1:{oscillator:{type:"fatsawtooth",spread:20},envelope:{attack:.6,decay:.2,sustain:.6,release:1.4}}});e.set("strings",s);const i=new te({oscillator:{type:"square"},envelope:{attack:.02,decay:.2,sustain:.5,release:.4},filterEnvelope:{attack:.01,decay:.1,sustain:.5,release:.3,baseFrequency:200,octaves:2.5}});e.set("bass",i);const r=new Pt(Zt,{harmonicity:2,modulationIndex:5,oscillator:{type:"sine"},envelope:{attack:.05,decay:.2,sustain:.4,release:.6},modulation:{type:"square"},modulationEnvelope:{attack:.02,decay:.1,sustain:.3,release:.4}});e.set("synth",r);const a={noise:new Oi({noise:{type:"pink"},envelope:{attack:.005,decay:.1,sustain:0}}),membrane:new jn({pitchDecay:.08,octaves:6,envelope:{attack:.001,decay:.2,sustain:0,release:.2}}),metal:new Bi({frequency:200,envelope:{attack:.001,decay:.08,sustain:0,release:.08},harmonicity:5.1,modulationIndex:32,resonance:5e3,octaves:1.5})};e.set("drums",a);const c=new Pt(Fi,{harmonicity:3,oscillator:{type:"square"},envelope:{attack:.01,decay:.1,sustain:.9,release:.3},modulation:{type:"square"},modulationEnvelope:{attack:.5,decay:.1,sustain:.9,release:.3}});e.set("organ",c);const l=new Pt(Zt,{harmonicity:10,modulationIndex:14,oscillator:{type:"sine"},envelope:{attack:.001,decay:2,sustain:0,release:2},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:1.5,sustain:0,release:1.5}});e.set("bells",l);const h=new on({attackNoise:1,dampening:4e3,resonance:.9});e.set("pluck",h);const u=new Pt(wn,{maxPolyphony:16,vibratoAmount:.2,vibratoRate:3,voice0:{oscillator:{type:"sine"},envelope:{attack:1.2,decay:.5,sustain:.8,release:3}},voice1:{oscillator:{type:"triangle"},envelope:{attack:1.5,decay:.5,sustain:.8,release:3.5}}});e.set("pad",u);const d=new te({oscillator:{type:"sawtooth"},envelope:{attack:.005,decay:.2,sustain:.6,release:.3},filterEnvelope:{attack:.01,decay:.15,sustain:.5,release:.2,baseFrequency:800,octaves:3},filter:{Q:6,type:"lowpass",rolloff:-24}});d.set({portamento:.05}),e.set("lead",d);const p=new Pt(Zt,{harmonicity:1,modulationIndex:4,oscillator:{type:"sawtooth"},envelope:{attack:.1,decay:.2,sustain:.7,release:.4},modulation:{type:"sine"},modulationEnvelope:{attack:.08,decay:.2,sustain:.6,release:.3}});e.set("brass",p);const f=new Pt(Zt,{harmonicity:2,modulationIndex:3.5,oscillator:{type:"sine"},envelope:{attack:.08,decay:.3,sustain:.6,release:.8},modulation:{type:"triangle"},modulationEnvelope:{attack:.06,decay:.2,sustain:.4,release:.5}});e.set("woodwind",f);const g=new Pt(Zt,{harmonicity:1.5,modulationIndex:4,oscillator:{type:"sine"},envelope:{attack:.001,decay:.5,sustain:0,release:.5},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:.3,sustain:0,release:.3}});e.set("marimba",g);const m=new on({attackNoise:.8,dampening:5e3,resonance:.97});e.set("harp",m);const _=new on({attackNoise:1.5,dampening:3500,resonance:.92});e.set("guitar",_);const C=new Pt(Zt,{harmonicity:7,modulationIndex:15,oscillator:{type:"sine"},envelope:{attack:.01,decay:.8,sustain:.2,release:1.5},modulation:{type:"sine"},modulationEnvelope:{attack:.01,decay:.5,sustain:.1,release:1}});e.set("sitar",C);const S=new Pt(Zt,{harmonicity:4,modulationIndex:2,oscillator:{type:"sine"},envelope:{attack:.001,decay:.6,sustain:0,release:.6},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:.4,sustain:0,release:.4}});e.set("kalimba",S);const k=new te({oscillator:{type:"sawtooth"},envelope:{attack:.15,decay:.3,sustain:.8,release:1.5},filterEnvelope:{attack:.1,decay:.2,sustain:.7,release:1,baseFrequency:300,octaves:2},filter:{Q:1,type:"lowpass",rolloff:-12}});e.set("cello",k);const b=new Pt(Zt,{harmonicity:1,modulationIndex:1.5,oscillator:{type:"sine"},envelope:{attack:.08,decay:.2,sustain:.6,release:.8},modulation:{type:"triangle"},modulationEnvelope:{attack:.05,decay:.15,sustain:.3,release:.5}});e.set("flute",b);const x=new Pt(wn,{maxPolyphony:16,vibratoAmount:.25,vibratoRate:4,voice0:{oscillator:{type:"sine"},envelope:{attack:1,decay:.5,sustain:.8,release:4}},voice1:{oscillator:{type:"triangle"},envelope:{attack:1.2,decay:.5,sustain:.8,release:4.5}}});e.set("choir",x);const T=new te({oscillator:{type:"sine"},envelope:{attack:.01,decay:.15,sustain:.7,release:.3},filterEnvelope:{attack:.01,decay:.1,sustain:.8,release:.2,baseFrequency:100,octaves:1},filter:{Q:1,type:"lowpass",rolloff:-24}});e.set("subbass",T);const v=new te({oscillator:{type:"sawtooth"},envelope:{attack:.01,decay:.2,sustain:.5,release:.3},filterEnvelope:{attack:.01,decay:.3,sustain:.2,release:.3,baseFrequency:100,octaves:4},filter:{Q:8,type:"lowpass",rolloff:-24}});if(e.set("wobble",v),o&&t)for(const[M,A]of e){const I=t.get(M);I&&o.connectInstrument(A,M,I)}else for(const[,M]of e)ot(M)?(M.noise.toDestination(),M.membrane.toDestination(),M.metal.toDestination()):M.toDestination();return e}function ot(o){return typeof o=="object"&&"noise"in o&&"membrane"in o&&"metal"in o}function Gp(o){return o instanceof on}const Xp={piano:0,bass:0,drums:0,pad:0,organ:0,strings:-.2,pluck:-.25,brass:-.3,marimba:-.15,synth:.15,bells:.3,woodwind:.25,harp:.35,lead:.1,guitar:-.1,sitar:.2,kalimba:-.2,cello:-.25,flute:.3,choir:0,subbass:0,wobble:.05};class So{constructor(){y(this,"masterChannel");y(this,"masterCompressor");y(this,"masterReverb");y(this,"masterLimiter");y(this,"trackChannels",new Map);y(this,"perTrackEffects",new Map);y(this,"trackEffectNodes",new Map);this.masterLimiter=new Qi(-1),this.masterReverb=new At({decay:3,wet:.3}),this.masterCompressor=new le({threshold:-18,ratio:3}),this.masterChannel=new Se({volume:-3}),this.masterChannel.connect(this.masterCompressor),this.masterCompressor.connect(this.masterReverb),this.masterReverb.connect(this.masterLimiter),this.masterLimiter.toDestination()}connectInstrument(t,e,n){const s=new Se({volume:0});s.pan.value=Xp[e]??0,this.trackChannels.set(n,s);const i=[],r=new $t({frequency:2e4,type:"lowpass",rolloff:-12});i.push(r);const a={automationFilter:r};switch(e){case"piano":{const c=new Kt({frequency:1.5,delayTime:3.5,depth:.7,wet:.15}).start();if(i.push(c),a.chorus=c,ot(t))break;t.connect(c),c.connect(r);break}case"strings":{if(ot(t))break;const c=new Kt({frequency:.8,delayTime:3.5,depth:.5,wet:.1}).start(),l=new At({decay:4,wet:.5});i.push(c,l),a.chorus=c,a.reverb=l,t.connect(c),c.connect(l),l.connect(r);break}case"bass":{const c=new le({threshold:-12,ratio:4,attack:.003,release:.1}),l=new $t({frequency:300,type:"lowpass",rolloff:-12});if(i.push(c,l),ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"synth":{const c=new ms({delayTime:"8n",feedback:.3,wet:.2});if(i.push(c),a.delay=c,ot(t))break;t.connect(c),c.connect(r);break}case"drums":{const c=new $t({frequency:60,type:"highpass"}),l=new le({threshold:-15,ratio:3,attack:.001,release:.05});i.push(c,l),ot(t)&&(t.noise.connect(c),t.membrane.connect(c),t.metal.connect(c),c.connect(l),l.connect(r));break}case"organ":{const c=new Kt({frequency:4,delayTime:2.5,depth:.8,wet:.5}).start(),l=new $i({frequency:5,depth:.6}).start();if(i.push(c,l),a.chorus=c,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"bells":{const c=new At({decay:5,wet:.6});if(i.push(c),a.reverb=c,ot(t))break;t.connect(c),c.connect(r);break}case"pluck":{const c=new Kt({frequency:1.5,delayTime:3.5,depth:.4,wet:.15}).start(),l=new le({threshold:-15,ratio:3});if(i.push(c,l),a.chorus=c,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"pad":{const c=new gs({frequency:.5,octaves:3,baseFrequency:350}),l=new At({decay:6,wet:.7});if(i.push(c,l),a.reverb=l,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"lead":{const c=new fs({distortion:.2,wet:.3}),l=new Tn({frequency:5,depth:.1}),h=new ms({delayTime:"8n",feedback:.25,wet:.2});if(i.push(c,l,h),a.distortion=c,a.delay=h,ot(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(r);break}case"brass":{const c=new le({threshold:-15,ratio:3}),l=new At({decay:1.5,wet:.3});if(i.push(c,l),a.reverb=l,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"woodwind":{const c=new $t({frequency:1800,type:"bandpass",Q:1.5}),l=new At({decay:2.5,wet:.4}),h=new Kt({frequency:1,delayTime:3,depth:.3,wet:.15}).start();if(i.push(c,l,h),a.reverb=l,a.chorus=h,ot(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(r);break}case"marimba":{const c=new At({decay:2,wet:.4});if(i.push(c),a.reverb=c,ot(t))break;t.connect(c),c.connect(r);break}case"harp":{const c=new At({decay:4,wet:.5}),l=new Kt({frequency:1,delayTime:3,depth:.3,wet:.2}).start();if(i.push(c,l),a.reverb=c,a.chorus=l,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"guitar":{const c=new Kt({frequency:1.2,delayTime:3,depth:.4,wet:.12}).start(),l=new At({decay:1.5,wet:.25});if(i.push(c,l),a.chorus=c,a.reverb=l,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"sitar":{const c=new Tn({frequency:5.5,depth:.15}),l=new At({decay:4,wet:.5});if(i.push(c,l),a.reverb=l,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"kalimba":{const c=new At({decay:3,wet:.45});if(i.push(c),a.reverb=c,ot(t))break;t.connect(c),c.connect(r);break}case"cello":{const c=new Tn({frequency:4,depth:.1}),l=new Kt({frequency:.6,delayTime:3.5,depth:.4,wet:.15}).start(),h=new At({decay:3,wet:.4});if(i.push(c,l,h),a.chorus=l,a.reverb=h,ot(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(r);break}case"flute":{const c=new $t({frequency:2500,type:"bandpass",Q:1.2}),l=new At({decay:3,wet:.45}),h=new Kt({frequency:1.2,delayTime:3,depth:.2,wet:.1}).start();if(i.push(c,l,h),a.reverb=l,a.chorus=h,ot(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(r);break}case"choir":{const c=new gs({frequency:.3,octaves:2,baseFrequency:400}),l=new At({decay:5,wet:.65});if(i.push(c,l),a.reverb=l,ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"subbass":{const c=new le({threshold:-10,ratio:5,attack:.003,release:.1}),l=new $t({frequency:200,type:"lowpass",rolloff:-24});if(i.push(c,l),ot(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"wobble":{const c=new Wi({frequency:4,baseFrequency:100,octaves:4,depth:.8}).start(),l=new fs({distortion:.3,wet:.4}),h=new le({threshold:-12,ratio:4,attack:.003,release:.1});if(i.push(c,l,h),a.distortion=l,ot(t))break;t.connect(c),c.connect(l),l.connect(h),h.connect(r);break}default:{ot(t)?(t.noise.connect(r),t.membrane.connect(r),t.metal.connect(r)):t.connect(r);break}}return r.connect(s),this.perTrackEffects.set(n,i),this.trackEffectNodes.set(n,a),s.connect(this.masterChannel),s}setTrackVolume(t,e){const n=this.trackChannels.get(t);n&&(n.volume.value=e<=0?-1/0:20*Math.log10(e))}muteTrack(t,e){const n=this.trackChannels.get(t);n&&(n.mute=e)}getTrackChannel(t){return this.trackChannels.get(t)}setTrackParam(t,e,n){const s=this.trackChannels.get(t),i=this.trackEffectNodes.get(t);switch(e){case"volume":s&&s.volume.rampTo(n<=0?-60:20*Math.log10(n),.05);break;case"pan":s&&s.pan.rampTo(Math.max(-1,Math.min(1,n)),.05);break;case"filterCutoff":i!=null&&i.automationFilter&&i.automationFilter.frequency.rampTo(Math.max(20,Math.min(2e4,n)),.05);break;case"filterResonance":i!=null&&i.automationFilter&&i.automationFilter.Q.rampTo(Math.max(0,Math.min(20,n)),.05);break;case"reverbWet":i!=null&&i.reverb&&i.reverb.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"delayWet":i!=null&&i.delay&&i.delay.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"delayFeedback":i!=null&&i.delay&&i.delay.feedback.rampTo(Math.max(0,Math.min(.95,n)),.05);break;case"distortion":i!=null&&i.distortion&&(i.distortion.distortion=Math.max(0,Math.min(1,n)));break;case"chorusWet":i!=null&&i.chorus&&i.chorus.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"tempo":Ct().bpm.value=Math.max(20,Math.min(300,n));break}}dispose(){for(const[,t]of this.perTrackEffects)t.forEach(e=>e.dispose());for(const[,t]of this.trackChannels)t.dispose();this.perTrackEffects.clear(),this.trackChannels.clear(),this.trackEffectNodes.clear(),this.masterChannel.dispose(),this.masterCompressor.dispose(),this.masterReverb.dispose(),this.masterLimiter.dispose()}}class Ao{constructor(t){y(this,"lanes",[]);y(this,"effects");this.effects=t}setLanes(t){this.lanes=t}applyAtBeat(t){for(const e of this.lanes){const n=this.evaluateLane(e,t);n!==void 0&&this.effects.setTrackParam(e.trackId,e.param,n)}}evaluateLane(t,e){const{points:n}=t;if(n.length===0||e<n[0].beat)return;if(e>=n[n.length-1].beat)return n[n.length-1].value;let s=0,i=n.length-1;for(;s<i-1;){const h=s+i>>1;n[h].beat<=e?s=h:i=h}const r=n[s],a=n[i],c=a.beat-r.beat;if(c<=0)return r.value;const l=(e-r.beat)/c;return this.interpolate(r.value,a.value,l,a.curve)}interpolate(t,e,n,s){switch(s){case"step":return t;case"linear":return t+(e-t)*n;case"exponential":{const i=Math.max(.001,t),r=Math.max(.001,e);return i*Math.pow(r/i,n)}case"smooth":{const i=n*n*(3-2*n);return t+(e-t)*i}default:return t+(e-t)*n}}}class Hp{constructor(){y(this,"trackNotes",new Map);y(this,"trackPhrases",new Map)}setTrackNotes(t,e){const n=[...e].sort((s,i)=>s.startBeat-i.startBeat);this.trackNotes.set(t,n),this.trackPhrases.set(t,this.detectPhrases(n))}processNote(t,e,n){const s=t.startBeat-1;let i=t.velocity,r=t.duration,a=s;((n==null?void 0:n.phraseShaping)??!0)&&(i=this.applyPhraseShaping(t,i));const l=t.articulation??"normal",h=this.applyArticulation(l,i,r);i=h.velocity,r=h.duration;const u=(n==null?void 0:n.grooveTemplate)??"straight";a=this.applyGrooveTemplate(u,a,t,e),i=Math.max(1,Math.min(127,Math.round(i))),r=Math.max(.01,r),a=Math.max(0,a);let d;return((n==null?void 0:n.dynamicSynthesis)??!0)&&(d=this.computeSynthParams(i,e)),{time:a,velocity:i,duration:r,synthParams:d}}detectPhrases(t){if(t.length===0)return[];const e=[];let n=0;for(let s=1;s<t.length;s++){const i=t[s-1].startBeat+t[s-1].duration;t[s].startBeat-i>1&&(e.push({startIdx:n,endIdx:s,noteCount:s-n}),n=s)}return e.push({startIdx:n,endIdx:t.length,noteCount:t.length-n}),e}applyPhraseShaping(t,e){const n=this.trackPhrases.get(t.trackId),s=this.trackNotes.get(t.trackId);if(!n||!s||n.length===0)return e;const i=s.findIndex(u=>u.startBeat===t.startBeat&&u.pitch===t.pitch);if(i===-1)return e;const r=n.find(u=>i>=u.startIdx&&i<u.endIdx);if(!r||r.noteCount<=1)return e;const a=(i-r.startIdx)/(r.noteCount-1),c=.6;let l;if(a<=c){const u=a/c;l=u*u}else{const u=(a-c)/(1-c);l=1-u*u*.6}const h=(l-.5)*.3;return e*(1+h)}applyArticulation(t,e,n){switch(t){case"staccato":return{velocity:e*1.1,duration:n*.3};case"legato":return{velocity:e*.95,duration:n*1.05};case"accent":return{velocity:e*1.2,duration:n};case"tenuto":return{velocity:e,duration:n*1.1};case"ghost":return{velocity:e*.3,duration:n};case"normal":default:return{velocity:e,duration:n}}}applyGrooveTemplate(t,e,n,s){switch(t){case"straight":return this.applyStraight(e,s);case"jazz-swing":return this.applyJazzSwing(e);case"funk":return this.applyFunk(e);case"rubato":return this.applyRubato(e,n);case"push":return this.applyPush(e,s);case"drag":return this.applyDrag(e,s);default:return this.applyStraight(e,s)}}applyStraight(t,e){const s={drums:.004,bass:.006,piano:.008,lead:.008,strings:.012,pad:.015,harp:.01,bells:.008,synth:.008,organ:.006,pluck:.008,brass:.01,woodwind:.01,marimba:.006,guitar:.008,sitar:.008,kalimba:.006,cello:.012,flute:.008,choir:.015,subbass:.004,wobble:.004}[e]??.008,i=(Math.random()*2-1)*s;return t+i}applyJazzSwing(t){const e=t%1;if(Math.abs(e-.5)<.05)return t+.055;const s=(Math.random()*2-1)*.006;return t+s}applyFunk(t){const e=t%4,n=t%1;if(Math.abs(e-1)<.05||Math.abs(e-3)<.05)return t-.015;const s=n*4%1;if(s>.1&&s<.9){const r=Math.random()*.02-.005;return t+r}const i=(Math.random()*2-1)*.005;return t+i}applyRubato(t,e){const n=this.trackPhrases.get(e.trackId),s=this.trackNotes.get(e.trackId);if(!n||!s)return t+(Math.random()*2-1)*.01;const i=s.findIndex(l=>l.startBeat===e.startBeat&&l.pitch===e.pitch);if(i===-1)return t;const r=n.find(l=>i>=l.startIdx&&i<l.endIdx);if(!r||r.noteCount<=1)return t;const a=(i-r.startIdx)/(r.noteCount-1),c=Math.sin(a*Math.PI*2)*.025;return t+c}applyPush(t,e){const s=(Math.random()*2-1)*.004;return t+-.016+s}applyDrag(t,e){const s=(Math.random()*2-1)*.004;return t+.016+s}computeSynthParams(t,e){if(!["piano","synth","bells","brass","woodwind","marimba","sitar","kalimba","flute"].includes(e))return;let s;return t<40?s=3:t<=80?s=5+(t-40)/40*3:t<=100?s=8+(t-80)/20*2:s=10+(t-100)/27*4,{modulationIndex:s}}}const Yp=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function Us(o){const t=Math.floor(o/12)-1;return`${Yp[o%12]}${t}`}class Qp{constructor(){y(this,"instruments");y(this,"effects");y(this,"automationEngine");y(this,"expressionEngine");y(this,"beatCallbacks",[]);y(this,"noteCallbacks",[]);y(this,"scheduledEvents",[]);y(this,"beatEvent",null);y(this,"automationEvent",null);y(this,"loopStartBeat",null);y(this,"loopEndBeat",null);y(this,"lastScheduledTime",-1);y(this,"scheduleOffset",0);this.effects=new So,this.automationEngine=new Ao(this.effects),this.expressionEngine=new Hp,this.instruments=Eo()}scheduleComposition(t){this.clearScheduled();const{tempo:e}=t.metadata;Ct().bpm.value=e,this.disposeInstruments(),this.effects.dispose(),this.effects=new So,this.automationEngine=new Ao(this.effects);const n=new Map;for(const s of t.tracks)n.has(s.instrument)||n.set(s.instrument,s.id);this.instruments=Eo(this.effects,n);for(const s of t.tracks)this.effects.setTrackVolume(s.id,s.volume??.8),this.effects.muteTrack(s.id,s.muted??!1);for(const s of t.tracks){if(s.muted)continue;const i=this.instruments.get(s.instrument);if(!i)continue;this.expressionEngine.setTrackNotes(s.id,s.notes);const r=[...s.notes].sort((a,c)=>a.startBeat-c.startBeat);this.lastScheduledTime=-1,this.scheduleOffset=0;for(const a of r)this.scheduleNote(a,i,s.instrument,s.volume??.8,s.expression)}this.beatEvent=Ct().scheduleRepeat(s=>{const r=Ct().position.split(":"),a=parseFloat(r[0])*4+parseFloat(r[1])+parseFloat(r[2])/4;ko().schedule(()=>{this.beatCallbacks.forEach(c=>c(a+1))},s)},"4n"),this.automationEngine.setLanes(t.automation??[]),this.automationEvent=Ct().scheduleRepeat(()=>{const i=Ct().position.split(":"),r=parseFloat(i[0])*4+parseFloat(i[1])+parseFloat(i[2])/4;this.automationEngine.applyAtBeat(r+1)},"16n")}scheduleNote(t,e,n,s,i){const r=this.expressionEngine.processNote(t,n,i),a=r.time,c=r.velocity,l=`0:${r.duration}:0`;n==="drums"&&(a<=this.lastScheduledTime?this.scheduleOffset+=.001:this.scheduleOffset=0,this.lastScheduledTime=a);const u=`0:${a+(n==="drums"?this.scheduleOffset:0)}:0`,d=Ct().schedule(p=>{var f;ko().schedule(()=>{this.noteCallbacks.forEach(g=>g(t))},p);try{if(n==="drums"&&ot(e)){const g=c/127*s;if(t.pitch<=40)e.membrane.triggerAttackRelease(Us(t.pitch),l,p,g);else if(t.pitch<=53){const m=t.pitch<=45?l:"0:0.08:0";e.noise.triggerAttackRelease(m,p,g)}else{const m=Rp(t.pitch,"midi").toFrequency(),C=t.pitch===46||t.pitch>=49?l:"0:0.05:0";e.metal.triggerAttackRelease(m,C,p,g)}}else if(Gp(e))e.triggerAttack(Us(t.pitch),p);else if(!ot(e)){if(((f=r.synthParams)==null?void 0:f.modulationIndex)!==void 0)try{e.set({modulationIndex:r.synthParams.modulationIndex})}catch{}e.triggerAttackRelease(Us(t.pitch),l,p,c/127*s)}}catch{}},u);this.scheduledEvents.push(d)}clearScheduled(){for(const t of this.scheduledEvents)Ct().clear(t);this.scheduledEvents=[],this.beatEvent!==null&&(Ct().clear(this.beatEvent),this.beatEvent=null),this.automationEvent!==null&&(Ct().clear(this.automationEvent),this.automationEvent=null)}disposeInstruments(){this.instruments.forEach(t=>{ot(t)?(t.noise.dispose(),t.membrane.dispose(),t.metal.dispose()):t.dispose()})}seekToBeat(t){const e=Math.max(0,t-1),n=Math.floor(e/4),s=e-n*4;Ct().position=`${n}:${s}:0`}getCurrentBeat(){const e=Ct().position.split(":");return parseFloat(e[0])*4+parseFloat(e[1])+parseFloat(e[2])/4+1}play(){if(this.loopStartBeat!==null&&this.loopEndBeat!==null){const t=this.getCurrentBeat();(t<this.loopStartBeat||t>=this.loopEndBeat)&&this.seekToBeat(this.loopStartBeat)}Ct().start()}pause(){Ct().pause()}stop(){Ct().stop(),Ct().position=0}onBeat(t){this.beatCallbacks.push(t)}onNote(t){this.noteCallbacks.push(t)}setLoop(t,e){const n=Ct();if(t===null||e===null){n.loop=!1,this.loopStartBeat=null,this.loopEndBeat=null;return}this.loopStartBeat=t,this.loopEndBeat=e;const s=Math.max(0,t-1),i=Math.max(0,e-1),r=Math.floor(s/4),a=s-r*4,c=Math.floor(i/4),l=i-c*4;n.loopStart=`${r}:${a}:0`,n.loopEnd=`${c}:${l}:0`,n.loop=!0}setSoloTracks(t,e,n){for(const s of e){const i=n.has(s)||t.size>0&&!t.has(s);this.effects.muteTrack(s,i)}}destroy(){this.stop(),this.clearScheduled(),this.disposeInstruments(),this.effects.dispose(),this.beatCallbacks=[],this.noteCallbacks=[]}}const Zp=[[0,100],[100,200],[200,400],[400,800],[800,1600],[1600,3200],[3200,6400],[6400,2e4]],Ws=1024,Je=8,Kp=15;class Jp{constructor(){y(this,"fft");y(this,"waveform");y(this,"prevSpectrum");y(this,"fluxHistory",[]);y(this,"fluxThreshold",0);y(this,"prevBandEnergy",new Array(Je).fill(0));y(this,"bandFluxHistory",Array.from({length:Je},()=>[]));y(this,"smoothedRms",0);this.fft=new Xi(Ws),this.waveform=new Hi(256),Co().connect(this.fft),Co().connect(this.waveform),this.prevSpectrum=new Float32Array(Ws)}analyze(){const t=this.fft.getValue(),e=this.waveform.getValue(),s=It().sampleRate/Ws,i=new Float32Array(t.length);for(let R=0;R<t.length;R++){const G=Math.pow(10,t[R]/20);i[R]=G*G}let r=0,a=0,c=0,l=0,h=0;for(let R=0;R<t.length;R++){const G=R*s,ut=i[R];G<250?r+=ut:G<2e3?a+=ut:c+=ut,l+=ut,h+=G*ut}const u=Math.min(1,Math.sqrt(r)*4),d=Math.min(1,Math.sqrt(a)*3),p=Math.min(1,Math.sqrt(c)*5),f=new Array(Je).fill(0),g=[6,5,4,3.5,3,4,5,6];for(let R=0;R<Je;R++){const[G,ut]=Zp[R];let Q=0;for(let et=0;et<t.length;et++){const yt=et*s;yt>=G&&yt<ut&&(Q+=i[et])}f[R]=Math.min(1,Math.sqrt(Q)*g[R])}const m=new Array(Je).fill(!1);for(let R=0;R<Je;R++){const G=Math.max(0,f[R]-this.prevBandEnergy[R]);this.bandFluxHistory[R].push(G),this.bandFluxHistory[R].length>Kp&&this.bandFluxHistory[R].shift();const Q=this.bandFluxHistory[R].reduce((et,yt)=>et+yt,0)/this.bandFluxHistory[R].length*1.5+.02;m[R]=G>Q,this.prevBandEnergy[R]=f[R]}let _=0,C=0;for(let R=0;R<e.length;R++){const G=e[R];_+=G*G,C=Math.max(C,Math.abs(G))}const S=Math.min(1,Math.sqrt(_/e.length)*3),k=Math.min(1,C);S>this.smoothedRms?this.smoothedRms=this.smoothedRms+(S-this.smoothedRms)*.5:this.smoothedRms=this.smoothedRms+(S-this.smoothedRms)*.02;const b=this.smoothedRms,x=l>1e-4?h/l:1e3,T=Math.min(1,Math.max(0,(x-100)/8e3));let v=0,M=0,A=0;for(let R=1;R<t.length;R++){const G=Math.max(i[R],1e-12);v+=Math.log(G),M+=G,A++}let I=0;if(A>0&&M>1e-12){const R=Math.exp(v/A),G=M/A;I=Math.min(1,R/G)}let E=0;const F=l*.85;let P=t.length-1;for(let R=0;R<t.length;R++)if(E+=i[R],E>=F){P=R;break}const V=Math.min(1,P/(t.length-1));let N=0;for(let R=0;R<t.length;R++){const G=t[R]-this.prevSpectrum[R];G>0&&(N+=G)}this.prevSpectrum.set(t),this.fluxHistory.push(N),this.fluxHistory.length>30&&this.fluxHistory.shift();const w=this.fluxHistory.reduce((R,G)=>R+G,0)/this.fluxHistory.length;this.fluxThreshold=w*1.5+10;const q=N>this.fluxThreshold&&N>20,O=q?Math.min(1,(N-this.fluxThreshold)/(this.fluxThreshold+1)):0,j=Math.min(1,N/500);return{bass:u,mid:d,high:p,rms:b,peak:k,isBeat:q,beatStrength:O,spectralCentroid:T,bands:f,bandOnsets:m,spectralFlatness:I,spectralRolloff:V,spectralFlux:j}}dispose(){this.fft.dispose(),this.waveform.dispose()}}const Mo={julia:"Julia",mandelbrot:"Mandelbrot","domain-warp":"Warp",voronoi:"Voronoi","flow-field":"Flow",kaleidoscope:"Kaleid","reaction-diffusion":"R-D"};function tf(o,t){o.innerHTML="";const e=document.createElement("style");e.textContent=`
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
  `,document.head.appendChild(e);const n=document.createElement("button");n.textContent="Start Audio",n.addEventListener("click",async()=>{await kp(),n.textContent="Audio Ready",n.disabled=!0}),o.appendChild(n);const s=document.createElement("button");s.textContent="Play",s.addEventListener("click",()=>{t.onPlayPause(),s.textContent=t.isPlaying()?"Pause":"Play"}),o.appendChild(s);const i=document.createElement("button");i.textContent="Stop",i.addEventListener("click",()=>{t.onStop(),s.textContent="Play"}),o.appendChild(i);const r=document.createElement("span");r.className="controls-separator",o.appendChild(r);const a=document.createElement("button");a.textContent="Julia";const c=()=>{const v=t.getCurrentMode();a.textContent=Mo[v]??v,a.style.boxShadow="inset 0 0 10px rgba(65, 105, 225, 0.1)"};c(),a.addEventListener("click",()=>{t.onCycleMode(),c()}),o.appendChild(a);const l=document.createElement("span");l.className="controls-separator",o.appendChild(l);const h=document.createElement("span");h.className="library-wrapper";const u=document.createElement("button");u.textContent="Library";const d=document.createElement("div");d.className="library-dropdown",d.style.display="none";const p=document.createElement("div");p.className="library-save-section";const f=document.createElement("input");f.type="text",f.placeholder="Composition name...";const g=document.createElement("button");g.textContent="Save",g.addEventListener("click",()=>{const v=f.value.trim();v&&(t.onSave(v),f.value="")}),f.addEventListener("keydown",v=>{v.key==="Enter"&&g.click()}),p.appendChild(f),p.appendChild(g),d.appendChild(p);const m=document.createElement("div");m.className="library-list",d.appendChild(m);let _=[];function C(){if(m.innerHTML="",_.length===0){const v=document.createElement("div");v.className="library-empty",v.textContent="No saved compositions",m.appendChild(v);return}for(const v of _){const M=document.createElement("div");M.className="library-item";const A=document.createElement("div");A.className="library-item-info";const I=document.createElement("div");I.className="library-item-name",I.textContent=v.name;const E=document.createElement("div");E.className="library-item-meta",E.textContent=`${v.key.root} ${v.key.mode} · ${v.tempo} bpm · ${v.trackCount} tracks`,A.appendChild(I),A.appendChild(E);const F=document.createElement("div");F.className="library-item-actions";const P=document.createElement("button");P.textContent="Load",P.addEventListener("click",()=>{t.onLoad(v.name),d.style.display="none"});const V=document.createElement("button");V.textContent="Delete";let N=null;V.addEventListener("click",()=>{V.classList.contains("confirm-delete")?(t.onDelete(v.name),N&&clearTimeout(N)):(V.textContent="Sure?",V.classList.add("confirm-delete"),N=setTimeout(()=>{V.textContent="Delete",V.classList.remove("confirm-delete"),N=null},3e3))}),F.appendChild(P),F.appendChild(V),M.appendChild(A),M.appendChild(F),m.appendChild(M)}}C(),u.addEventListener("click",()=>{d.style.display!=="none"?d.style.display="none":(t.onListCompositions(),d.style.display="flex")}),document.addEventListener("mousedown",v=>{d.style.display!=="none"&&!h.contains(v.target)&&(d.style.display="none")}),h.appendChild(u),h.appendChild(d),o.appendChild(h);const S=document.createElement("span");S.className="controls-separator",o.appendChild(S);const k=document.createElement("button");k.textContent="Editor",k.addEventListener("click",()=>{var v;(v=t.onEditorOpen)==null||v.call(t)}),o.appendChild(k);const b=document.createElement("span");b.className="status-label";const x=document.createElement("span");x.className="status-dot",x.id="ws-status-dot",b.appendChild(x);const T=document.createElement("span");return T.textContent="Disconnected",T.id="ws-status-label",b.appendChild(T),o.appendChild(b),{setConnected(v){x.className=v?"status-dot connected":"status-dot",T.textContent=v?"Connected":"Disconnected"},updatePlayButton(v){s.textContent=v?"Pause":"Play"},updateCompositionList(v){_=v,C()},updateMode(v){a.textContent=Mo[v]??v,a.style.boxShadow="inset 0 0 10px rgba(65, 105, 225, 0.1)"}}}class ef{constructor(){y(this,"container");y(this,"avatarElements",new Map);y(this,"visuals",{avatars:[],fractalInfluences:[]});y(this,"composition",null);y(this,"currentBeat",0);y(this,"lastBeatInt",-1);y(this,"trackIntensities",new Map);y(this,"audioRms",0);y(this,"audioBeatFlash",0);this.container=document.createElement("div"),this.container.id="agent-layer",this.container.style.cssText="position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:4;overflow:hidden;",document.body.appendChild(this.container),this.injectStyles()}injectStyles(){const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t)}updateVisuals(t){this.visuals=t,this.reconcileDOM()}updateComposition(t){this.composition=t}updateBeat(t){this.currentBeat=t}applyAudioAnalysis(t){this.audioRms=t.rms,t.isBeat&&(this.audioBeatFlash=Math.max(this.audioBeatFlash,t.beatStrength))}reconcileDOM(){const t=new Set(this.visuals.avatars.map(e=>e.trackId));for(const[e,n]of this.avatarElements)t.has(e)||(n.remove(),this.avatarElements.delete(e),this.trackIntensities.delete(e));for(const e of this.visuals.avatars){let n=this.avatarElements.get(e.trackId);n||(n=document.createElement("div"),n.className="agent-avatar",n.innerHTML='<div class="avatar-glow"></div><div class="avatar-svg"></div>',this.container.appendChild(n),this.avatarElements.set(e.trackId,n),this.trackIntensities.set(e.trackId,0)),this.updateAvatarElement(n,e)}}updateAvatarElement(t,e){var c;const n=e.position.x*100,s=e.position.y*100;t.style.left=`${n}%`,t.style.top=`${s}%`,t.style.transform=`translate(-50%, -50%) scale(${e.scale})`;const i=`hsl(${e.hueShift}, 80%, 70%)`;t.style.color=i;const r=t.querySelector(".avatar-svg");r&&(r.innerHTML=this.sanitizeSVG(e.svgContent));const a=t.querySelector(".avatar-glow");if(a&&(a.style.width="250px",a.style.height="250px",a.style.background=`radial-gradient(circle, ${i.replace("70%","50%")} 0%, transparent 70%)`),e.animation!=="none"&&e.animation!=="ripple"){let l;e.animation==="spin"?l="8s":e.animation==="orbit"?l="12s":e.animation==="pulse"?l=`${60/(((c=this.composition)==null?void 0:c.metadata.tempo)??120)}s`:l="4s",t.style.animation=`${e.animation} ${l} ease-in-out infinite`}else e.animation,t.style.animation="none"}sanitizeSVG(t){if(!t)return"";let e=t.replace(/<script[\s\S]*?<\/script>/gi,"");return e=e.replace(/\bon\w+\s*=\s*["'][^"']*["']/gi,""),e=e.replace(/javascript\s*:/gi,""),e}getTrackActivity(t){if(!this.composition)return{active:!1,avgVelocity:0,noteCount:0};const e=this.composition.tracks.find(r=>r.id===t);if(!e||e.muted)return{active:!1,avgVelocity:0,noteCount:0};const n=this.currentBeat;let s=0,i=0;for(const r of e.notes)n>=r.startBeat&&n<r.startBeat+r.duration&&(s+=r.velocity,i++);return i===0?{active:!1,avgVelocity:0,noteCount:0}:{active:!0,avgVelocity:s/i,noteCount:i}}deactivateAll(){for(const[t,e]of this.avatarElements){e.classList.remove("active"),e.style.filter="none";const n=e.querySelector(".avatar-glow");n&&(n.style.opacity="0")}this.trackIntensities.clear();for(const t of this.visuals.avatars)this.trackIntensities.set(t.trackId,0);this.audioBeatFlash=0,this.audioRms=0,this.currentBeat=0,this.lastBeatInt=-1}tick(){const t={juliaCDelta:[0,0],colorShiftDelta:0,zoomMultiplier:1},e=Math.floor(this.currentBeat),n=e>this.lastBeatInt;this.lastBeatInt=e;for(const s of this.visuals.avatars){const i=this.getTrackActivity(s.trackId),r=this.trackIntensities.get(s.trackId)??0;let a=0;i.active&&(a=i.avgVelocity/127*Math.min(1,.5+i.noteCount*.15));const c=r+(a-r)*.08;this.trackIntensities.set(s.trackId,c);const l=this.avatarElements.get(s.trackId);if(l){const u=c*(1+this.audioRms*.5),d=u>.05;l.classList.toggle("active",d);const p=l.querySelector(".avatar-glow");p&&(p.style.opacity=String(Math.min(1,u*.6+this.audioBeatFlash*.3)));const f=`hsl(${s.hueShift}, 80%, 60%)`,g=Math.round((u+this.audioBeatFlash*.5)*20);if(l.style.filter=u>.05?`drop-shadow(0 0 ${g}px ${f})`:"none",n&&s.animation==="ripple"&&c>.05){const m=document.createElement("div");m.className="ripple-effect",l.appendChild(m),m.addEventListener("animationend",()=>m.remove())}}const h=this.visuals.fractalInfluences.find(u=>u.trackId===s.trackId);if(h&&c>.01){const u=c*h.intensity;t.juliaCDelta[0]+=h.juliaCOffset[0]*u,t.juliaCDelta[1]+=h.juliaCOffset[1]*u,t.colorShiftDelta+=h.colorShiftOffset*u,t.zoomMultiplier*=1+(h.zoomFactor-1)*u}}return this.audioBeatFlash*=.85,t}}const bn={cosmic:{texts:["ॐ","अद्वैत","माया","शक्ति","अहं ब्रह्मास्मि","तत् त्वम् असि","सत्-चित्-आनन्द"]},jazz:{texts:["GROOVE","Blue Note","SWING","Improv","Soul","Bebop","Vibe"],fontFamily:'"Georgia", serif'},electronic:{texts:["∞ LOOP","SYNTH","PULSE",">>> SIGNAL","DECODE","WAVEFORM","01001"],fontFamily:'"Courier New", monospace'},world:{texts:["RĀGA","Ritmo","Taal","ನಾದ","Mbira","音","Duende"]},"hip-hop":{texts:["FLOW","BARS","CYPHER","BEAT","REAL","GOLD","CROWN"],fontFamily:'"Impact", "Arial Black", sans-serif'},punk:{texts:["RAW","NOISE","DIY","REBEL","THRASH","BURN","LOUD"],fontFamily:'"Courier New", monospace'},gospel:{texts:["GLORY","Amen","GRACE","Hallelujah","LIGHT","Spirit","Praise"],fontFamily:'"Georgia", serif'},vaporwave:{texts:["ドリーム","美","リアル","感覚","永遠","カセット","夢"]},metal:{texts:["FORGE","STEEL","THUNDER","ABYSS","INFERNO","WRATH","VOID"],fontFamily:'"Impact", "Arial Black", sans-serif'},"dark-ambient":{texts:["Θ","Void","Silence","∞","Depth","Resonance","Eclipse"],fontFamily:'"Courier New", monospace'}},nf={synthwave:"electronic",techno:"electronic","drum-and-bass":"electronic",rap:"hip-hop",trap:"hip-hop",blues:"jazz",soul:"jazz",garage:"punk","noise-rock":"punk",industrial:"metal",choir:"gospel",spiritual:"gospel","lo-fi":"vaporwave",chillwave:"vaporwave",folk:"world",raga:"world",latin:"world",drone:"dark-ambient",meditation:"dark-ambient",minimal:"dark-ambient",ambient:"cosmic",classical:"cosmic","new-age":"cosmic",downtempo:"cosmic",experimental:"cosmic",pop:"cosmic"};function sf(o){for(const t of o)if(bn[t])return bn[t];for(const t of o){const e=nf[t];if(e&&bn[e])return bn[e]}return bn.cosmic}class of{constructor(){y(this,"elements",[]);y(this,"composition",null);y(this,"currentBeat",0);y(this,"globalIntensity",0);y(this,"omIntensity",0);y(this,"brahmasmiGlow",0);y(this,"themeGlowColor",null);y(this,"themePrimaryColor",null);const t=document.getElementById("sanskrit-overlay");t&&(this.elements=Array.from(t.querySelectorAll(".sanskrit-text")))}updateComposition(t){this.composition=t}updateBeat(t){this.currentBeat=t}setTheme(t){const e=Do.get(t);if(!e)return;const n=sf(e.suggestedGenres);for(let r=0;r<this.elements.length&&r<n.texts.length;r++)this.elements[r].textContent=n.texts[r],this.elements[r].style.fontFamily=n.fontFamily||"";let s=[1,1,1],i=0;for(const r of e.palette){const a=r.color[0]*.299+r.color[1]*.587+r.color[2]*.114;a>i&&(i=a,s=r.color)}this.themePrimaryColor=s,this.themeGlowColor=[...e.glowColor];for(const r of this.elements){const a=Math.round(s[0]*255),c=Math.round(s[1]*255),l=Math.round(s[2]*255);r.style.color=`rgb(${a}, ${c}, ${l})`}}tick(t){if(!this.composition||this.elements.length===0)return;const e=this.composition.tracks,n=this.currentBeat,s=this.composition.metadata.timeSignature.numerator;let i=0,r=0,a=0,c=!0;for(const g of e){if(g.muted)continue;a++;let m=0,_=0;for(const C of g.notes)n>=C.startBeat&&n<C.startBeat+C.duration&&(m+=C.velocity,_++);_>0?(r++,i+=m/_):c=!1}const l=r>0?i/r:0,h=r>0?l/127:0;this.globalIntensity+=(h-this.globalIntensity)*.08;const u=l/127;this.omIntensity+=(u-this.omIntensity)*.08;const d=this.elements[0];if(d){const g=.15+this.omIntensity*.85,m=n%s,C=(m<.2||s>=4&&Math.abs(m-2)<.2)&&this.omIntensity>.1?1.05:1;d.style.filter=`brightness(${g.toFixed(2)})`,d.style.setProperty("--beat-scale",String(C)),this.applyColorShadow(d,t,this.omIntensity*.8)}const p=a>1&&c?1:0;this.brahmasmiGlow+=(p-this.brahmasmiGlow)*.08;const f=this.elements[4];if(f){const g=this.brahmasmiGlow;if(g>.05){let m=255,_=215,C=0;this.themePrimaryColor&&(m=Math.round(this.themePrimaryColor[0]*255),_=Math.round(this.themePrimaryColor[1]*255),C=Math.round(this.themePrimaryColor[2]*255));const S=`0 0 30px rgba(${m}, ${_}, ${C}, ${(g*.6).toFixed(2)}), 0 0 60px rgba(${m}, ${_}, ${C}, ${(g*.3).toFixed(2)})`;f.style.textShadow=S}this.applyColorShadow(f,t,g*.5)}for(let g=1;g<this.elements.length;g++){if(g===4)continue;const m=this.elements[g];if(!m)continue;const _=.6+this.globalIntensity*.4;m.style.filter=`brightness(${_.toFixed(2)})`,this.applyColorShadow(m,t,this.globalIntensity*.3)}}applyColorShadow(t,e,n){if(n<.01)return;const i=`hsla(${((e*360%360+360)%360).toFixed(0)}, 70%, 55%, ${(n*.5).toFixed(2)})`;let r,a;if(this.themeGlowColor){const c=Math.round(this.themeGlowColor[0]*255),l=Math.round(this.themeGlowColor[1]*255),h=Math.round(this.themeGlowColor[2]*255);r=`rgba(${c}, ${l}, ${h}, 0.7)`,a=`rgba(${c}, ${l}, ${h}, ${(n*.25).toFixed(2)})`}else r="rgba(196, 164, 65, 0.7)",a=`rgba(65, 105, 225, ${(n*.25).toFixed(2)})`;t.style.textShadow=`0 0 20px ${i}, 0 0 50px ${r}, 0 0 80px ${a}`}}const rf={piano:"🎹",strings:"🎻",bass:"🎸",synth:"🎶",drums:"🥁",cello:"🎻",flute:"🎵",choir:"🎤",subbass:"🔊",wobble:"🌊"};class af{constructor(){y(this,"panel");y(this,"toggleBtn");y(this,"trackList");y(this,"isOpen",!1);y(this,"muteCallbacks",[]);y(this,"volumeCallbacks",[]);y(this,"composition",null);this.injectStyles(),this.toggleBtn=document.createElement("button"),this.toggleBtn.id="mixer-toggle",this.toggleBtn.innerHTML="♫",this.toggleBtn.title="Toggle Mixer",this.toggleBtn.addEventListener("click",()=>this.toggle()),document.body.appendChild(this.toggleBtn),this.panel=document.createElement("div"),this.panel.id="mixer-panel";const t=document.createElement("div");t.className="mixer-header",t.textContent="Mixer",this.panel.appendChild(t),this.trackList=document.createElement("div"),this.trackList.className="mixer-tracks",this.panel.appendChild(this.trackList),document.body.appendChild(this.panel)}injectStyles(){const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t)}toggle(){this.isOpen=!this.isOpen,this.panel.classList.toggle("open",this.isOpen)}updateComposition(t){this.composition=t,this.rebuildTrackList(t.tracks)}rebuildTrackList(t){if(this.trackList.innerHTML="",t.length===0){const e=document.createElement("div");e.style.cssText="padding: 20px 16px; color: rgba(255,255,255,0.3); font-size: 0.8rem; text-align: center;",e.textContent="No tracks",this.trackList.appendChild(e);return}for(const e of t){const n=document.createElement("div");n.className="mixer-track",n.dataset.trackId=e.id;const s=document.createElement("div");s.className="mixer-track-icon",s.textContent=rf[e.instrument]??"🎵",n.appendChild(s);const i=document.createElement("div");i.className="mixer-track-info";const r=document.createElement("div");r.className="mixer-track-name",r.textContent=e.name,i.appendChild(r);const a=document.createElement("div");a.className="mixer-track-instrument",a.textContent=e.instrument,i.appendChild(a),n.appendChild(i);const c=document.createElement("div");c.className="mixer-track-controls";const l=document.createElement("button");l.className="mixer-mute-btn"+(e.muted?" muted":""),l.textContent="M",l.title=e.muted?"Unmute":"Mute",l.addEventListener("click",()=>{const u=!e.muted;this.muteCallbacks.forEach(d=>d(e.id,u))}),c.appendChild(l);const h=document.createElement("input");h.type="range",h.className="mixer-volume",h.min="0",h.max="1",h.step="0.01",h.value=String(e.volume),h.title=`Volume: ${Math.round(e.volume*100)}%`,h.addEventListener("input",()=>{const u=parseFloat(h.value);h.title=`Volume: ${Math.round(u*100)}%`,this.volumeCallbacks.forEach(d=>d(e.id,u))}),c.appendChild(h),n.appendChild(c),this.trackList.appendChild(n)}}onMuteChange(t){this.muteCallbacks.push(t)}onVolumeChange(t){this.volumeCallbacks.push(t)}}var cf=`precision highp float;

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
}`,lf=`attribute float a_index;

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
}`,hf=`precision highp float;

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
}`;const uf=`
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`,Be=128,Oe=128,Zn=Be*Oe;class df{constructor(t){y(this,"gl");y(this,"initialized",!1);y(this,"fbos",[]);y(this,"textures",[]);y(this,"pingPong",0);y(this,"simProg",null);y(this,"renderProg",null);y(this,"quadBuffer",null);y(this,"indexBuffer",null);y(this,"spawnQueue",[]);y(this,"nextFreeSlot",0);y(this,"hasFloatTexture",!1);this.gl=t}init(){if(this.initialized)return;const t=this.gl,e=t.getExtension("OES_texture_float");this.hasFloatTexture=e!==null,this.hasFloatTexture&&t.getExtension("OES_texture_float_linear");const n=Be,s=Oe*2;for(let r=0;r<2;r++){const a=t.createTexture();if(t.bindTexture(t.TEXTURE_2D,a),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),this.hasFloatTexture){const h=new Float32Array(n*s*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,s,0,t.RGBA,t.FLOAT,h)}else{const h=new Uint8Array(n*s*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,s,0,t.RGBA,t.UNSIGNED_BYTE,h)}const c=t.createFramebuffer();if(t.bindFramebuffer(t.FRAMEBUFFER,c),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,a,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE&&(console.warn("[ParticleSystem] FBO incomplete with float textures, falling back to UNSIGNED_BYTE"),this.hasFloatTexture)){this.hasFloatTexture=!1;const h=new Uint8Array(n*s*4);t.bindTexture(t.TEXTURE_2D,a),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,s,0,t.RGBA,t.UNSIGNED_BYTE,h),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,a,0)}this.textures.push(a),this.fbos.push(c)}if(!this.hasFloatTexture&&this.textures.length===2){const r=this.textures[1];if(t.bindTexture(t.TEXTURE_2D,r),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE){const c=new Uint8Array(n*s*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,s,0,t.RGBA,t.UNSIGNED_BYTE,c)}}t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.simProg=this.compileProgram(uf,cf,["u_particles","u_resolution","u_dt","u_time","u_audioBass","u_audioEnergy","u_gravity","u_damping","u_turbulence","u_bands","u_bandsHigh"]),this.renderProg=this.compileProgram(lf,hf,["u_particles","u_texSize","u_pointScale","u_baseColor","u_time"]),this.quadBuffer=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.quadBuffer),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW),this.indexBuffer=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.indexBuffer);const i=new Float32Array(Zn);for(let r=0;r<Zn;r++)i[r]=r;t.bufferData(t.ARRAY_BUFFER,i,t.STATIC_DRAW),t.bindBuffer(t.ARRAY_BUFFER,null),this.pingPong=0,this.nextFreeSlot=0,this.initialized=!0}createShader(t,e){const n=this.gl,s=n.createShader(t);if(n.shaderSource(s,e),n.compileShader(s),!n.getShaderParameter(s,n.COMPILE_STATUS)){const i=n.getShaderInfoLog(s);throw n.deleteShader(s),new Error(`[ParticleSystem] Shader compile error: ${i}`)}return s}compileProgram(t,e,n){const s=this.gl,i=this.createShader(s.VERTEX_SHADER,t),r=this.createShader(s.FRAGMENT_SHADER,e),a=s.createProgram();if(s.attachShader(a,i),s.attachShader(a,r),s.linkProgram(a),s.deleteShader(i),s.deleteShader(r),!s.getProgramParameter(a,s.LINK_STATUS)){const l=s.getProgramInfoLog(a);throw s.deleteProgram(a),new Error(`[ParticleSystem] Program link error: ${l}`)}const c={};for(const l of n)c[l]=s.getUniformLocation(a,l);return{program:a,uniforms:c}}spawn(t){this.spawnQueue.push(...t)}processSpawns(){if(this.spawnQueue.length===0||!this.initialized)return;const t=this.gl,e=this.pingPong,n=this.textures[e];t.bindTexture(t.TEXTURE_2D,n);for(const s of this.spawnQueue){const i=this.nextFreeSlot;this.nextFreeSlot=(this.nextFreeSlot+1)%Zn;const r=i%Be,a=Math.floor(i/Be);if(this.hasFloatTexture){const c=new Float32Array([s.x,s.y,s.vx,s.vy]);t.texSubImage2D(t.TEXTURE_2D,0,r,a,1,1,t.RGBA,t.FLOAT,c);const l=new Float32Array([s.life,s.life,s.instrumentIndex/17,s.size/20]);t.texSubImage2D(t.TEXTURE_2D,0,r,a+Oe,1,1,t.RGBA,t.FLOAT,l)}else{const c=new Uint8Array([Math.round(s.x*255),Math.round(s.y*255),Math.round((s.vx+1)*.5*255),Math.round((s.vy+1)*.5*255)]);t.texSubImage2D(t.TEXTURE_2D,0,r,a,1,1,t.RGBA,t.UNSIGNED_BYTE,c);const l=new Uint8Array([Math.round(Math.min(1,s.life/5)*255),Math.round(Math.min(1,s.life/5)*255),Math.round(s.instrumentIndex/17*255),Math.round(Math.min(1,s.size/20)*255)]);t.texSubImage2D(t.TEXTURE_2D,0,r,a+Oe,1,1,t.RGBA,t.UNSIGNED_BYTE,l)}}t.bindTexture(t.TEXTURE_2D,null),this.spawnQueue=[]}simulate(t,e,n,s,i,r){if(!this.initialized||!this.simProg)return;this.processSpawns();const a=this.gl,c=this.pingPong,l=1-this.pingPong,h=a.getParameter(a.FRAMEBUFFER_BINDING);a.bindFramebuffer(a.FRAMEBUFFER,this.fbos[l]),a.viewport(0,0,Be,Oe*2),a.useProgram(this.simProg.program),a.bindBuffer(a.ARRAY_BUFFER,this.quadBuffer);const u=a.getAttribLocation(this.simProg.program,"a_position");a.enableVertexAttribArray(u),a.vertexAttribPointer(u,2,a.FLOAT,!1,0,0),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,this.textures[c]);const d=this.simProg.uniforms;a.uniform1i(d.u_particles,0),a.uniform2f(d.u_resolution,Be,Oe*2),a.uniform1f(d.u_dt,Math.min(t,.05)),a.uniform1f(d.u_time,e),a.uniform1f(d.u_audioBass,n),a.uniform1f(d.u_audioEnergy,s),a.uniform2f(d.u_gravity,0,-.5),a.uniform1f(d.u_damping,.98),a.uniform1f(d.u_turbulence,i*.3),r&&r.length>=8?(a.uniform4f(d.u_bands,r[0],r[1],r[2],r[3]),a.uniform4f(d.u_bandsHigh,r[4],r[5],r[6],r[7])):(a.uniform4f(d.u_bands,n,n*.8,i*.5,i),a.uniform4f(d.u_bandsHigh,0,0,0,0)),a.disable(a.BLEND),a.drawArrays(a.TRIANGLES,0,6),this.pingPong=l,a.bindFramebuffer(a.FRAMEBUFFER,h)}render(t,e,n,s,i){if(!this.initialized||!this.renderProg)return;const r=this.gl,a=r.getParameter(r.BLEND),c=r.getParameter(r.BLEND_SRC_RGB),l=r.getParameter(r.BLEND_DST_RGB);r.bindFramebuffer(r.FRAMEBUFFER,t),r.viewport(0,0,e,n),r.useProgram(this.renderProg.program),r.bindBuffer(r.ARRAY_BUFFER,this.indexBuffer);const h=r.getAttribLocation(this.renderProg.program,"a_index");r.enableVertexAttribArray(h),r.vertexAttribPointer(h,1,r.FLOAT,!1,0,0),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,this.textures[this.pingPong]);const u=this.renderProg.uniforms;r.uniform1i(u.u_particles,0),r.uniform2f(u.u_texSize,Be,Oe),r.uniform1f(u.u_pointScale,Math.min(e,n)/400),r.uniform3f(u.u_baseColor,i[0],i[1],i[2]),r.uniform1f(u.u_time,s),r.enable(r.BLEND),r.blendFunc(r.SRC_ALPHA,r.ONE),r.drawArrays(r.POINTS,0,Zn),a?(r.enable(r.BLEND),r.blendFunc(c,l)):r.disable(r.BLEND),r.disableVertexAttribArray(h)}destroy(){if(!this.initialized)return;const t=this.gl;for(const e of this.fbos)t.deleteFramebuffer(e);for(const e of this.textures)t.deleteTexture(e);this.quadBuffer&&t.deleteBuffer(this.quadBuffer),this.indexBuffer&&t.deleteBuffer(this.indexBuffer),this.simProg&&t.deleteProgram(this.simProg.program),this.renderProg&&t.deleteProgram(this.renderProg.program),this.fbos=[],this.textures=[],this.quadBuffer=null,this.indexBuffer=null,this.simProg=null,this.renderProg=null,this.spawnQueue=[],this.initialized=!1}}const pf={piano:{spawnCount:15,life:2,size:[3,8],speed:.15,gravity:.02,damping:.985,color:[1,.95,.8],colorVariance:.1,shape:"diamond",trail:.3},strings:{spawnCount:8,life:4,size:[2,5],speed:.06,gravity:0,damping:.995,color:[.7,.4,.9],colorVariance:.15,shape:"circle",trail:.8},bass:{spawnCount:8,life:1,size:[6,14],speed:.2,gravity:.08,damping:.96,color:[.2,.3,.9],colorVariance:.1,shape:"circle",trail:.1},synth:{spawnCount:25,life:2,size:[2,6],speed:.2,gravity:.01,damping:.98,color:[.3,.9,.8],colorVariance:.3,shape:"spark",trail:.4},drums:{spawnCount:40,life:.5,size:[2,8],speed:.4,gravity:.05,damping:.95,color:[1,.5,.2],colorVariance:.2,shape:"spark",trail:0},organ:{spawnCount:6,life:5,size:[4,10],speed:.03,gravity:0,damping:.998,color:[.9,.7,.4],colorVariance:.1,shape:"circle",trail:.5},bells:{spawnCount:10,life:3.5,size:[2,5],speed:.08,gravity:-.005,damping:.993,color:[.9,.95,1],colorVariance:.1,shape:"star",trail:.6},pluck:{spawnCount:15,life:1,size:[2,5],speed:.25,gravity:.03,damping:.97,color:[.4,.9,.3],colorVariance:.15,shape:"spark",trail:.2},pad:{spawnCount:6,life:5,size:[5,12],speed:.02,gravity:0,damping:.999,color:[.8,.5,.9],colorVariance:.2,shape:"circle",trail:.7},lead:{spawnCount:20,life:1.8,size:[2,6],speed:.22,gravity:.01,damping:.98,color:[1,.9,.3],colorVariance:.2,shape:"spark",trail:.7},brass:{spawnCount:12,life:2,size:[4,9],speed:.18,gravity:.02,damping:.985,color:[1,.8,.3],colorVariance:.1,shape:"circle",trail:.3},woodwind:{spawnCount:8,life:2.5,size:[2,5],speed:.08,gravity:-.003,damping:.99,color:[.3,.8,.6],colorVariance:.15,shape:"circle",trail:.4},marimba:{spawnCount:12,life:1.2,size:[3,7],speed:.2,gravity:.04,damping:.975,color:[.9,.65,.3],colorVariance:.1,shape:"diamond",trail:.2},harp:{spawnCount:8,life:3.5,size:[2,5],speed:.06,gravity:-.005,damping:.995,color:[.7,.8,1],colorVariance:.15,shape:"star",trail:.8},guitar:{spawnCount:14,life:1.8,size:[3,7],speed:.18,gravity:.025,damping:.98,color:[1,.6,.2],colorVariance:.15,shape:"spark",trail:.3},sitar:{spawnCount:12,life:2.5,size:[2,6],speed:.12,gravity:.01,damping:.99,color:[1,.75,.3],colorVariance:.2,shape:"spark",trail:.7},kalimba:{spawnCount:8,life:2,size:[2,4],speed:.1,gravity:-.002,damping:.99,color:[.4,.9,.95],colorVariance:.15,shape:"star",trail:.4},cello:{spawnCount:10,life:3.5,size:[3,7],speed:.08,gravity:.01,damping:.993,color:[.6,.35,.2],colorVariance:.12,shape:"circle",trail:.5},flute:{spawnCount:10,life:2.5,size:[2,5],speed:.1,gravity:-.008,damping:.99,color:[.7,.85,1],colorVariance:.12,shape:"star",trail:.4},choir:{spawnCount:6,life:5,size:[4,10],speed:.03,gravity:0,damping:.998,color:[.95,.7,.6],colorVariance:.15,shape:"circle",trail:.8},subbass:{spawnCount:6,life:1,size:[6,12],speed:.15,gravity:.12,damping:.955,color:[.15,.1,.6],colorVariance:.1,shape:"circle",trail:.1},wobble:{spawnCount:20,life:1.5,size:[2,7],speed:.25,gravity:.03,damping:.97,color:[.3,1,.4],colorVariance:.25,shape:"spark",trail:.3}},ff=["piano","strings","bass","synth","drums","organ","bells","pluck","pad","lead","brass","woodwind","marimba","harp","guitar","sitar","kalimba","cello","flute","choir","subbass","wobble"];class mf{constructor(){y(this,"pendingSpawns",[]);y(this,"trackInstruments",new Map)}updateTracks(t){this.trackInstruments.clear();for(const e of t)this.trackInstruments.set(e.id,e.instrument)}emitNote(t){const e=this.trackInstruments.get(t.trackId);if(!e)return;const n=pf[e],s=ff.indexOf(e),i=t.pitch/127*.8+.1,r=.3+Math.random()*.4,a=t.velocity/127;for(let c=0;c<n.spawnCount;c++){const l=Math.random()*Math.PI*2,h=n.speed*a*(.5+Math.random()*.5);this.pendingSpawns.push({x:i+(Math.random()-.5)*.05,y:r+(Math.random()-.5)*.05,vx:Math.cos(l)*h,vy:Math.sin(l)*h,life:n.life*(.7+Math.random()*.6),size:n.size[0]+Math.random()*(n.size[1]-n.size[0]),instrumentIndex:s,color:[Math.max(0,Math.min(1,n.color[0]+(Math.random()-.5)*n.colorVariance)),Math.max(0,Math.min(1,n.color[1]+(Math.random()-.5)*n.colorVariance)),Math.max(0,Math.min(1,n.color[2]+(Math.random()-.5)*n.colorVariance))]})}}drainSpawns(){const t=this.pendingSpawns;return this.pendingSpawns=[],t}}class gf{constructor(t){y(this,"container");y(this,"titleEl");y(this,"fillEl");y(this,"glowEl");y(this,"currentTimeEl");y(this,"totalTimeEl");y(this,"progressWrapper");y(this,"trackEl");y(this,"totalBeats",0);y(this,"totalSeconds",0);y(this,"tempo",120);y(this,"seekCallbacks",[]);y(this,"dragging",!1);y(this,"activePointerId",null);y(this,"onPointerDown",t=>{t.button===0&&(this.dragging=!0,this.activePointerId=t.pointerId,this.progressWrapper.setPointerCapture(t.pointerId),this.seekFromClientX(t.clientX))});y(this,"onPointerMove",t=>{!this.dragging||this.activePointerId!==t.pointerId||this.seekFromClientX(t.clientX)});y(this,"onPointerEnd",t=>{this.activePointerId===t.pointerId&&(this.dragging=!1,this.activePointerId=null,this.progressWrapper.hasPointerCapture(t.pointerId)&&this.progressWrapper.releasePointerCapture(t.pointerId))});this.container=t,this.injectStyles(),this.titleEl=document.createElement("div"),this.titleEl.className="np-title",t.appendChild(this.titleEl),this.progressWrapper=document.createElement("div"),this.progressWrapper.className="np-progress-wrapper";const e=document.createElement("div");e.className="np-times",this.currentTimeEl=document.createElement("span"),this.currentTimeEl.textContent="0:00",this.totalTimeEl=document.createElement("span"),this.totalTimeEl.textContent="0:00",e.appendChild(this.currentTimeEl),e.appendChild(this.totalTimeEl),this.trackEl=document.createElement("div"),this.trackEl.className="np-track",this.fillEl=document.createElement("div"),this.fillEl.className="np-fill",this.glowEl=document.createElement("div"),this.glowEl.className="np-glow",this.trackEl.appendChild(this.fillEl),this.trackEl.appendChild(this.glowEl),this.progressWrapper.appendChild(this.trackEl),this.progressWrapper.appendChild(e),t.appendChild(this.progressWrapper),this.setupSeekInteraction()}injectStyles(){const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t)}setupSeekInteraction(){this.progressWrapper.addEventListener("pointerdown",this.onPointerDown),this.progressWrapper.addEventListener("pointermove",this.onPointerMove),this.progressWrapper.addEventListener("pointerup",this.onPointerEnd),this.progressWrapper.addEventListener("pointercancel",this.onPointerEnd)}seekFromClientX(t){if(this.totalBeats<=0)return;const e=this.trackEl.getBoundingClientRect(),s=Math.max(0,Math.min(1,(t-e.left)/e.width))*this.totalBeats+1;this.seekCallbacks.forEach(i=>i(s)),this.updateProgress(s)}formatTime(t){const e=Math.max(0,Math.floor(t)),n=Math.floor(e/60),s=e%60;return`${n}:${s.toString().padStart(2,"0")}`}setComposition(t){var s;const e=((s=t.metadata)==null?void 0:s.title)||`${t.metadata.key.root} ${t.metadata.key.mode}`;this.titleEl.textContent=e;let n=0;for(const i of t.tracks)for(const r of i.notes){const a=r.startBeat+r.duration;a>n&&(n=a)}if(t.sections)for(const i of t.sections)i.endBeat>n&&(n=i.endBeat);this.totalBeats=n,this.tempo=t.metadata.tempo,this.totalSeconds=this.totalBeats>0?this.totalBeats/this.tempo*60:0,this.totalTimeEl.textContent=this.formatTime(this.totalSeconds),this.container.classList.add("visible")}updateProgress(t){if(this.totalBeats<=0)return;const n=Math.max(0,Math.min(1,(t-1)/this.totalBeats))*100;this.fillEl.style.width=`${n}%`,this.glowEl.style.left=`${n}%`;const s=(t-1)/this.tempo*60;this.currentTimeEl.textContent=this.formatTime(s)}setPlaying(t){t?this.container.classList.add("playing"):this.container.classList.remove("playing")}onSeek(t){this.seekCallbacks.push(t)}destroy(){this.progressWrapper.removeEventListener("pointerdown",this.onPointerDown),this.progressWrapper.removeEventListener("pointermove",this.onPointerMove),this.progressWrapper.removeEventListener("pointerup",this.onPointerEnd),this.progressWrapper.removeEventListener("pointercancel",this.onPointerEnd),this.seekCallbacks=[],this.dragging=!1,this.activePointerId=null}}class yf{constructor(){y(this,"current","viewer");y(this,"listeners",[]);this.current=this.parseHash(),window.addEventListener("hashchange",()=>{const t=this.parseHash();t!==this.current&&(this.current=t,this.listeners.forEach(e=>e(t)))})}parseHash(){return window.location.hash==="#/editor"?"editor":"viewer"}getRoute(){return this.current}navigate(t){window.location.hash=t==="editor"?"#/editor":"#/"}onChange(t){this.listeners.push(t)}}let Io=!1;function _f(){if(Io)return;Io=!0;const o=document.createElement("style");o.textContent=`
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
  `,document.head.appendChild(o)}class vf{constructor(t,e){y(this,"container");y(this,"callbacks");y(this,"list",[]);y(this,"searchTerm","");y(this,"gridEl");y(this,"searchInput");y(this,"panelEl");this.container=t,this.callbacks=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const s=document.createElement("div");s.className="editor-panel-title",s.innerHTML='<span class="editor-panel-chevron">▼</span> Compositions',n.addEventListener("click",()=>this.toggle()),n.appendChild(s),this.panelEl.appendChild(n);const i=document.createElement("div");i.className="editor-panel-body",this.searchInput=document.createElement("input"),this.searchInput.className="editor-input browser-search",this.searchInput.type="text",this.searchInput.placeholder="Search compositions...",this.searchInput.addEventListener("input",()=>{this.searchTerm=this.searchInput.value.toLowerCase(),this.render()}),i.appendChild(this.searchInput),this.gridEl=document.createElement("div"),this.gridEl.className="browser-grid",i.appendChild(this.gridEl),this.panelEl.appendChild(i),this.container.appendChild(this.panelEl),this.render()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}isCollapsed(){return this.panelEl.classList.contains("collapsed")}updateList(t){this.list=t,this.render()}render(){this.gridEl.innerHTML="";const t=document.createElement("div");t.className="browser-card new-card",t.textContent="+ New Composition",t.addEventListener("click",()=>this.callbacks.onNew()),this.gridEl.appendChild(t);const e=this.list.filter(n=>n.name.toLowerCase().includes(this.searchTerm)||n.title.toLowerCase().includes(this.searchTerm));for(const n of e){const s=document.createElement("div");s.className="browser-card";const i=document.createElement("div");i.className="browser-card-title",i.textContent=n.title||n.name,s.appendChild(i);const r=document.createElement("div");r.className="browser-card-meta",r.textContent=`${n.key.root} ${n.key.mode} · ${n.tempo} bpm · ${n.trackCount} tracks`,s.appendChild(r);const a=document.createElement("div");a.className="browser-card-actions";const c=document.createElement("button");c.className="editor-btn small primary",c.textContent="Load",c.addEventListener("click",u=>{u.stopPropagation(),this.callbacks.onLoad(n.name)}),a.appendChild(c);const l=document.createElement("button");l.className="editor-btn small danger",l.textContent="Delete";let h=null;l.addEventListener("click",u=>{u.stopPropagation(),l.textContent==="Sure?"?(this.callbacks.onDelete(n.name),h&&clearTimeout(h)):(l.textContent="Sure?",h=setTimeout(()=>{l.textContent="Delete",h=null},3e3))}),a.appendChild(l),s.appendChild(a),this.gridEl.appendChild(s)}}}const bf=["C","C#","D","D#","E","F","F#","G","G#","A","Bb","B"];class xf{constructor(t,e){y(this,"container");y(this,"send");y(this,"titleInput");y(this,"tempoInput");y(this,"rootSelect");y(this,"modeSelect");y(this,"tsNumInput");y(this,"tsDenInput");y(this,"panelEl");this.container=t,this.send=e,this.build()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}build(){this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const t=document.createElement("div");t.className="editor-panel-header";const e=document.createElement("div");e.className="editor-panel-title",e.innerHTML='<span class="editor-panel-chevron">▼</span> Metadata',t.addEventListener("click",()=>this.toggle()),t.appendChild(e),this.panelEl.appendChild(t);const n=document.createElement("div");n.className="editor-panel-body",this.titleInput=document.createElement("input"),this.titleInput.className="metadata-title-input",this.titleInput.style.width="100%",this.titleInput.style.marginBottom="10px",this.titleInput.placeholder="Composition Title",this.titleInput.addEventListener("change",()=>{this.send({type:"set_title",title:this.titleInput.value})}),n.appendChild(this.titleInput);const s=document.createElement("div");s.className="metadata-grid";const i=this.createField("Tempo (BPM)");this.tempoInput=document.createElement("input"),this.tempoInput.className="editor-input",this.tempoInput.type="number",this.tempoInput.min="20",this.tempoInput.max="300",this.tempoInput.addEventListener("change",()=>{const d=Math.max(20,Math.min(300,parseInt(this.tempoInput.value)||120));this.tempoInput.value=String(d),this.send({type:"set_tempo",bpm:d})}),i.appendChild(this.tempoInput),s.appendChild(i);const r=this.createField("Key"),a=document.createElement("div");a.style.display="flex",a.style.gap="6px",this.rootSelect=document.createElement("select"),this.rootSelect.className="editor-select";for(const d of bf){const p=document.createElement("option");p.value=d,p.textContent=d,this.rootSelect.appendChild(p)}this.rootSelect.addEventListener("change",()=>{this.send({type:"set_key",root:this.rootSelect.value,mode:this.modeSelect.value})}),this.modeSelect=document.createElement("select"),this.modeSelect.className="editor-select";for(const d of["major","minor"]){const p=document.createElement("option");p.value=d,p.textContent=d,this.modeSelect.appendChild(p)}this.modeSelect.addEventListener("change",()=>{this.send({type:"set_key",root:this.rootSelect.value,mode:this.modeSelect.value})}),a.appendChild(this.rootSelect),a.appendChild(this.modeSelect),r.appendChild(a),s.appendChild(r);const c=this.createField("Time Signature"),l=document.createElement("div");l.style.display="flex",l.style.alignItems="center",l.style.gap="4px",this.tsNumInput=document.createElement("input"),this.tsNumInput.className="editor-input",this.tsNumInput.type="number",this.tsNumInput.min="1",this.tsNumInput.max="16",this.tsNumInput.style.width="50px";const h=document.createElement("span");h.textContent="/",h.style.color="rgba(196, 164, 65, 0.4)",this.tsDenInput=document.createElement("input"),this.tsDenInput.className="editor-input",this.tsDenInput.type="number",this.tsDenInput.min="1",this.tsDenInput.max="16",this.tsDenInput.style.width="50px";const u=()=>{const d=parseInt(this.tsNumInput.value)||4,p=parseInt(this.tsDenInput.value)||4;this.send({type:"set_time_signature",numerator:d,denominator:p})};this.tsNumInput.addEventListener("change",u),this.tsDenInput.addEventListener("change",u),l.appendChild(this.tsNumInput),l.appendChild(h),l.appendChild(this.tsDenInput),c.appendChild(l),s.appendChild(c),n.appendChild(s),this.panelEl.appendChild(n),this.container.appendChild(this.panelEl)}createField(t){const e=document.createElement("div");e.className="metadata-field";const n=document.createElement("div");return n.className="metadata-label",n.textContent=t,e.appendChild(n),e}updateFromComposition(t){document.activeElement!==this.titleInput&&(this.titleInput.value=t.metadata.title),document.activeElement!==this.tempoInput&&(this.tempoInput.value=String(t.metadata.tempo)),document.activeElement!==this.rootSelect&&(this.rootSelect.value=t.metadata.key.root),document.activeElement!==this.modeSelect&&(this.modeSelect.value=t.metadata.key.mode),document.activeElement!==this.tsNumInput&&(this.tsNumInput.value=String(t.metadata.timeSignature.numerator)),document.activeElement!==this.tsDenInput&&(this.tsDenInput.value=String(t.metadata.timeSignature.denominator))}}const Ro=["piano","strings","bass","synth","drums","organ","bells","pluck","pad","lead","brass","woodwind","marimba","harp","guitar","sitar","kalimba","cello","flute","choir","subbass","wobble"],Wr={piano:"#c4a441",strings:"#8b5cf6",bass:"#3b82f6",synth:"#06b6d4",drums:"#ef4444",organ:"#f59e0b",bells:"#a3e635",pluck:"#22d3ee",pad:"#a855f7",lead:"#facc15",brass:"#f97316",woodwind:"#34d399",marimba:"#fb923c",harp:"#e879f9",guitar:"#84cc16",sitar:"#d97706",kalimba:"#2dd4bf",cello:"#7c3aed",flute:"#67e8f9",choir:"#f9a8d4",subbass:"#4338ca",wobble:"#4ade80"};class wf{constructor(t,e){y(this,"container");y(this,"send");y(this,"listEl");y(this,"panelEl");y(this,"selectedTrackId",null);y(this,"trackSelectListeners",[]);y(this,"soloChangeListeners",[]);y(this,"soloedTracks",new Set);y(this,"tracks",[]);this.container=t,this.send=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const s=document.createElement("div");s.className="editor-panel-title",s.innerHTML='<span class="editor-panel-chevron">▼</span> Tracks',n.addEventListener("click",()=>this.toggle());const i=document.createElement("div");i.className="editor-panel-header-actions";const r=document.createElement("button");r.className="editor-btn small primary",r.textContent="+ Add Track",r.addEventListener("click",c=>{c.stopPropagation(),this.showAddForm()}),i.appendChild(r),n.appendChild(s),n.appendChild(i),this.panelEl.appendChild(n);const a=document.createElement("div");a.className="editor-panel-body",this.listEl=document.createElement("div"),this.listEl.className="track-list",a.appendChild(this.listEl),this.panelEl.appendChild(a),this.container.appendChild(this.panelEl)}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}onTrackSelect(t){this.trackSelectListeners.push(t)}onSoloChange(t){this.soloChangeListeners.push(t)}getSoloedTracks(){return this.soloedTracks}getSelectedTrackId(){return this.selectedTrackId}updateFromComposition(t){this.tracks=t.tracks;const e=new Set(t.tracks.map(s=>s.id));let n=!1;for(const s of this.soloedTracks)e.has(s)||(this.soloedTracks.delete(s),n=!0);n&&this.soloChangeListeners.forEach(s=>s(this.soloedTracks)),this.render()}render(){if(this.listEl.innerHTML="",this.tracks.length===0){const t=document.createElement("div");t.style.cssText="text-align: center; padding: 16px; color: rgba(196,164,65,0.3); font-size: 12px;",t.textContent="No tracks yet",this.listEl.appendChild(t);return}for(const t of this.tracks){const e=document.createElement("div");e.className="track-item"+(t.id===this.selectedTrackId?" selected":""),e.addEventListener("click",()=>{this.selectedTrackId=t.id===this.selectedTrackId?null:t.id,this.render(),this.trackSelectListeners.forEach(m=>m(this.selectedTrackId))});const n=document.createElement("div");n.className="track-color",n.style.background=Wr[t.instrument]||"#666",e.appendChild(n);const s=document.createElement("div");s.className="track-info";const i=document.createElement("div");i.className="track-name",i.textContent=t.name;const r=document.createElement("div");r.className="track-meta",r.textContent=t.instrument,s.appendChild(i),s.appendChild(r),e.appendChild(s);const a=document.createElement("span");a.className="note-badge",a.textContent=`${t.notes.length} notes`,e.appendChild(a);const c=document.createElement("div");c.className="track-actions";const l=document.createElement("select");l.className="editor-select",l.style.fontSize="10px",l.style.padding="2px 4px";for(const m of Ro){const _=document.createElement("option");_.value=m,_.textContent=m,m===t.instrument&&(_.selected=!0),l.appendChild(_)}l.addEventListener("click",m=>m.stopPropagation()),l.addEventListener("change",m=>{m.stopPropagation(),this.send({type:"change_instrument",trackId:t.id,instrument:l.value})}),c.appendChild(l);const h=this.soloedTracks.has(t.id),u=document.createElement("button");u.className="editor-btn small",u.textContent="S",u.style.opacity=h?"1":"0.4",u.style.color=h?"rgba(218,165,32,0.95)":"",u.style.fontWeight=h?"700":"",u.title=h?"Unsolo":"Solo",u.addEventListener("click",m=>{m.stopPropagation(),this.soloedTracks.has(t.id)?this.soloedTracks.delete(t.id):this.soloedTracks.add(t.id),this.soloChangeListeners.forEach(_=>_(this.soloedTracks)),this.render()}),c.appendChild(u);const d=document.createElement("button");d.className="editor-btn small",d.textContent=(t.muted,"M"),d.style.opacity=t.muted?"1":"0.4",d.style.color=t.muted?"rgba(200,60,60,0.9)":"",d.title=t.muted?"Unmute":"Mute",d.addEventListener("click",m=>{m.stopPropagation(),this.send({type:"mute_track",trackId:t.id,muted:!t.muted})}),c.appendChild(d);const p=document.createElement("button");p.className="editor-btn small",p.textContent="Clear",p.addEventListener("click",m=>{m.stopPropagation(),this.send({type:"clear_track",trackId:t.id})}),c.appendChild(p);const f=document.createElement("button");f.className="editor-btn small danger",f.textContent="Del";let g=null;f.addEventListener("click",m=>{m.stopPropagation(),f.textContent==="Sure?"?(this.send({type:"delete_track",trackId:t.id}),t.id===this.selectedTrackId&&(this.selectedTrackId=null,this.trackSelectListeners.forEach(_=>_(null))),g&&clearTimeout(g)):(f.textContent="Sure?",g=setTimeout(()=>{f.textContent="Del",g=null},3e3))}),c.appendChild(f),e.appendChild(c),this.listEl.appendChild(e)}}showAddForm(){if(this.listEl.querySelector(".add-track-form"))return;const t=document.createElement("div");t.className="track-item add-track-form",t.style.flexDirection="column",t.style.alignItems="stretch",t.style.gap="8px",t.style.padding="10px",t.style.borderColor="rgba(196,164,65,0.2)";const e=document.createElement("div");e.style.display="flex",e.style.gap="6px";const n=document.createElement("input");n.className="editor-input",n.placeholder="Track name",n.style.flex="1",e.appendChild(n);const s=document.createElement("select");s.className="editor-select";for(const c of Ro){const l=document.createElement("option");l.value=c,l.textContent=c,s.appendChild(l)}e.appendChild(s),t.appendChild(e);const i=document.createElement("div");i.style.display="flex",i.style.gap="6px",i.style.justifyContent="flex-end";const r=document.createElement("button");r.className="editor-btn small",r.textContent="Cancel",r.addEventListener("click",()=>t.remove()),i.appendChild(r);const a=document.createElement("button");a.className="editor-btn small primary",a.textContent="Create",a.addEventListener("click",()=>{const c=n.value.trim()||`Track ${this.tracks.length+1}`;this.send({type:"create_track",name:c,instrument:s.value}),t.remove()}),i.appendChild(a),n.addEventListener("keydown",c=>{c.key==="Enter"&&a.click(),c.key==="Escape"&&t.remove()}),t.appendChild(i),this.listEl.insertBefore(t,this.listEl.firstChild),n.focus()}}const Le=24,Qt=96,Tf=Qt-Le,bt=10,Cf=40,Z=36,X=20,js=60,kf=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],Ef=100,No=new Set([1,3,6,8,10]),Kn={intro:[100,160,255],verse:[100,200,120],chorus:[255,175,50],bridge:[175,100,255],outro:[100,140,200],drop:[255,70,70],breakdown:[70,90,220],buildup:[255,200,70],solo:[255,100,180]};function Sf(o){const t=kf[o%12],e=Math.floor(o/12)-1;return`${t}${e}`}function Af(o){const t=o.replace("#","");return[parseInt(t.substring(0,2),16),parseInt(t.substring(2,4),16),parseInt(t.substring(4,6),16)]}class Mf{constructor(t,e){y(this,"container");y(this,"send");y(this,"canvas");y(this,"ctx");y(this,"track",null);y(this,"trackId",null);y(this,"scrollX",0);y(this,"scrollY",0);y(this,"zoomX",1);y(this,"selectedNotes",new Set);y(this,"playheadBeat",1);y(this,"totalBeats",64);y(this,"isPlaying",!1);y(this,"autoFollow",!0);y(this,"lastPlayheadX",0);y(this,"loopStartBeat",null);y(this,"loopEndBeat",null);y(this,"isSettingLoop",!1);y(this,"loopDragStartBeat",0);y(this,"loopChangeCallbacks",[]);y(this,"drag",null);y(this,"hoverNoteIndex",-1);y(this,"mode","draw");y(this,"marqueeRect",null);y(this,"undoStack",[]);y(this,"redoStack",[]);y(this,"preDragSnapshots",[]);y(this,"clipboard",null);y(this,"showVelocityLane",!0);y(this,"velocityDrag",null);y(this,"showGhostNotes",!0);y(this,"composition",null);y(this,"sections",[]);y(this,"showSections",!0);y(this,"defaultVelocity",80);y(this,"defaultDuration",1);y(this,"infoEl");y(this,"hintEl");y(this,"toolbarEl");y(this,"modeDrawBtn");y(this,"modeSelectBtn");y(this,"modeSectionsBtn");y(this,"modeGhostBtn");y(this,"modeVelBtn");y(this,"emptyStateEl");this.container=t,this.send=e,this.container.style.display="flex",this.container.style.flexDirection="column",this.container.style.flex="1",this.container.style.minHeight="0",this.toolbarEl=document.createElement("div"),this.toolbarEl.className="piano-roll-toolbar";const n=document.createElement("div");n.style.cssText="display: flex; gap: 2px; margin-right: 8px;",this.modeDrawBtn=document.createElement("button"),this.modeDrawBtn.className="editor-btn small",this.modeDrawBtn.textContent="✎",this.modeDrawBtn.title="Draw mode: click to add notes",this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeDrawBtn.addEventListener("click",()=>this.setMode("draw")),n.appendChild(this.modeDrawBtn),this.modeSelectBtn=document.createElement("button"),this.modeSelectBtn.className="editor-btn small",this.modeSelectBtn.textContent="◣",this.modeSelectBtn.title="Select mode: click to select notes",this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.modeSelectBtn.addEventListener("click",()=>this.setMode("select")),n.appendChild(this.modeSelectBtn),this.toolbarEl.appendChild(n),this.modeSectionsBtn=document.createElement("button"),this.modeSectionsBtn.className="editor-btn small",this.modeSectionsBtn.textContent="§",this.modeSectionsBtn.title="Toggle section overlay",this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; display: none; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeSectionsBtn.addEventListener("click",()=>this.toggleSections()),this.toolbarEl.appendChild(this.modeSectionsBtn),this.modeGhostBtn=document.createElement("button"),this.modeGhostBtn.className="editor-btn small",this.modeGhostBtn.textContent="G",this.modeGhostBtn.title="Show/hide ghost notes from other tracks",this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeGhostBtn.addEventListener("click",()=>this.toggleGhostNotes()),this.toolbarEl.appendChild(this.modeGhostBtn),this.modeVelBtn=document.createElement("button"),this.modeVelBtn.className="editor-btn small",this.modeVelBtn.textContent="V",this.modeVelBtn.title="Toggle velocity lane",this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeVelBtn.addEventListener("click",()=>this.toggleVelocityLane()),this.toolbarEl.appendChild(this.modeVelBtn);const s=document.createElement("span");s.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em;",s.textContent="Velocity:",this.toolbarEl.appendChild(s);const i=document.createElement("input");i.className="editor-input",i.type="number",i.min="1",i.max="127",i.value=String(this.defaultVelocity),i.style.width="50px",i.addEventListener("change",()=>{this.defaultVelocity=Math.max(1,Math.min(127,parseInt(i.value)||80))}),this.toolbarEl.appendChild(i);const r=document.createElement("span");r.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em; margin-left: 8px;",r.textContent="Duration:",this.toolbarEl.appendChild(r);const a=document.createElement("select");a.className="editor-select",a.style.fontSize="10px";const c=[["1/16",.0625],["1/8T",1/12],["1/8",.125],["1/4T",1/6],["1/4",.25],["1/2",.5],["1",1],["2",2],["4",4]];for(const[u,d]of c){const p=document.createElement("option");p.value=String(d),p.textContent=u+" beat",d===1&&(p.selected=!0),a.appendChild(p)}a.addEventListener("change",()=>{this.defaultDuration=parseFloat(a.value),this.draw()}),this.toolbarEl.appendChild(a),this.infoEl=document.createElement("div"),this.infoEl.className="piano-roll-info",this.infoEl.textContent="Select a track to edit",this.toolbarEl.appendChild(this.infoEl),this.hintEl=document.createElement("div"),this.hintEl.style.cssText="font-size: 9px; color: rgba(196,164,65,0.25); margin-left: auto; white-space: nowrap;",this.hintEl.textContent="click: add · dbl-click: delete · drag: move · ⌘Z: undo · ⌘C/V/D: copy/paste/dup",this.toolbarEl.appendChild(this.hintEl),this.container.appendChild(this.toolbarEl),this.emptyStateEl=document.createElement("div"),this.emptyStateEl.style.cssText="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 2;",this.emptyStateEl.innerHTML=`<div style="text-align: center; color: rgba(196,164,65,0.2); font-size: 14px; font-family: 'Cormorant Garamond', serif;">Select a track in the left panel to begin editing</div>`;const l=document.createElement("div");l.className="piano-roll-container",l.style.position="relative",this.canvas=document.createElement("canvas"),this.canvas.className="piano-roll-canvas",l.appendChild(this.canvas),l.appendChild(this.emptyStateEl),this.container.appendChild(l),this.ctx=this.canvas.getContext("2d"),this.canvas.addEventListener("mousedown",u=>this.onMouseDown(u)),this.canvas.addEventListener("mousemove",u=>this.onMouseMove(u)),this.canvas.addEventListener("mouseup",u=>this.onMouseUp(u)),this.canvas.addEventListener("wheel",u=>this.onWheel(u),{passive:!1}),this.canvas.addEventListener("dblclick",u=>this.onDoubleClick(u)),document.addEventListener("mouseup",u=>{this.isSettingLoop&&this.onMouseUp(u)}),document.addEventListener("keydown",u=>{if(this.container.offsetParent===null||document.activeElement!==this.canvas&&document.activeElement!==document.body)return;const d=u.metaKey||u.ctrlKey;if((u.key==="Delete"||u.key==="Backspace")&&this.selectedNotes.size>0&&this.track){u.preventDefault(),this.deleteSelectedNotes();return}if(u.key==="Escape"&&(this.loopStartBeat!==null||this.loopEndBeat!==null)){this.clearLoop();return}if(d&&u.key==="z"&&!u.shiftKey){u.preventDefault(),this.undo();return}if(d&&u.key==="z"&&u.shiftKey||d&&u.key==="y"){u.preventDefault(),this.redo();return}if(d&&u.key==="a"){u.preventDefault(),this.selectAll();return}if(d&&u.key==="c"){u.preventDefault(),this.copySelectedNotes();return}if(d&&u.key==="v"){u.preventDefault(),this.pasteNotes();return}if(d&&u.key==="d"){u.preventDefault(),this.duplicateSelectedNotes();return}}),new ResizeObserver(()=>this.resizeCanvas()).observe(l),requestAnimationFrame(()=>{this.resizeCanvas(),this.draw()})}setMode(t){this.mode=t,t==="draw"?(this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.hintEl.textContent="click: add · dbl-click: delete · drag: move · ⌘Z: undo · ⌘C/V/D: copy/paste/dup",this.canvas.style.cursor="crosshair"):(this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.hintEl.textContent="dbl-click: add · dbl-click note: delete · marquee: drag-select · ⌘Z: undo",this.canvas.style.cursor="default")}setSections(t){this.sections=t,this.modeSectionsBtn.style.display=t.length>0?"":"none",this.draw()}setComposition(t){this.composition=t,this.draw()}toggleSections(){this.showSections=!this.showSections,this.showSections?this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeSectionsBtn.style.cssText="font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.draw()}toggleGhostNotes(){this.showGhostNotes=!this.showGhostNotes,this.showGhostNotes?this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeGhostBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;",this.draw()}toggleVelocityLane(){this.showVelocityLane=!this.showVelocityLane,this.showVelocityLane?this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);":this.modeVelBtn.style.cssText="font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 0.4;",this.draw()}setTrack(t){if(this.track=t,this.trackId=(t==null?void 0:t.id)??null,this.selectedNotes.clear(),this.undoStack=[],this.redoStack=[],t)if(this.emptyStateEl.style.display="none",this.infoEl.textContent=`${t.name} - ${t.notes.length} notes`,t.notes.length>0){const e=Math.max(...t.notes.map(n=>n.startBeat+n.duration));this.totalBeats=Math.max(64,Math.ceil(e/16)*16+16),this.fitViewToNotes(t.notes)}else this.scrollY=Qt-72-Math.floor(this.visiblePitchRows/2),this.scrollX=0;else this.emptyStateEl.style.display="flex",this.infoEl.textContent="Select a track to edit";this.draw()}setPlayheadBeat(t){if(this.playheadBeat=t,this.container.offsetParent===null)return;const e=this.beatToX(t);Math.abs(e-this.lastPlayheadX)<.5||(this.lastPlayheadX=e,this.isPlaying&&this.autoFollow&&this.autoScrollToPlayhead(),this.draw())}setPlaying(t){this.isPlaying=t,t&&(this.autoFollow=!0)}onLoopChange(t){this.loopChangeCallbacks.push(t)}emitLoopChange(){for(const t of this.loopChangeCallbacks)t(this.loopStartBeat,this.loopEndBeat)}clearLoop(){this.loopStartBeat=null,this.loopEndBeat=null,this.emitLoopChange(),this.draw()}autoScrollToPlayhead(){const t=this.beatToX(this.playheadBeat),e=Z+this.gridW*.75,n=Z+this.gridW*.1;if(t>e||t<n){const s=Z+this.gridW*.25;this.scrollX=this.playheadBeat-1-(s-Z)/this.beatWidth,this.clampScroll()}}updateTrack(t){t.id===this.trackId&&(this.track=t,this.infoEl.textContent=`${t.name} - ${t.notes.length} notes`,this.draw())}resizeCanvas(){const t=this.canvas.parentElement;if(!t)return;const e=t.getBoundingClientRect(),n=window.devicePixelRatio||1;this.canvas.width=e.width*n,this.canvas.height=e.height*n,this.canvas.style.width=e.width+"px",this.canvas.style.height=e.height+"px",this.ctx.setTransform(n,0,0,n,0,0),this.draw()}get canvasW(){return this.canvas.width/(window.devicePixelRatio||1)}get canvasH(){return this.canvas.height/(window.devicePixelRatio||1)}get beatWidth(){return Cf*this.zoomX}get gridW(){return this.canvasW-Z}get velocityLaneHeight(){return this.showVelocityLane?js:0}get gridBottom(){return this.canvasH-this.velocityLaneHeight}get gridH(){return this.canvasH-X-this.velocityLaneHeight}get visiblePitchRows(){return Math.floor(this.gridH/bt)}pitchToY(t){return X+(Qt-t-this.scrollY)*bt}yToPitch(t){return Math.floor(Qt-(t-X)/bt-this.scrollY)}beatToX(t){return Z+(t-1-this.scrollX)*this.beatWidth}xToBeat(t){return(t-Z)/this.beatWidth+1+this.scrollX}snapBeat(t){const e=this.defaultDuration,n=Math.round((t-1)/e)*e+1;return Math.round(n*1e4)/1e4}fitViewToNotes(t){if(t.length===0)return;let e=127,n=0;for(const h of t)h.pitch<e&&(e=h.pitch),h.pitch>n&&(n=h.pitch);e=Math.max(Le,e-4),n=Math.min(Qt,n+4);const s=(e+n)/2,i=this.visiblePitchRows||30;this.scrollY=Qt-s-i/2;const r=Math.min(...t.map(h=>h.startBeat)),a=Math.max(...t.map(h=>h.startBeat+h.duration)),c=(r+a)/2,l=this.gridW/this.beatWidth;this.scrollX=c-1-l/2,this.clampScroll()}clampScroll(){const t=this.visiblePitchRows||30,e=0,n=Math.max(0,Tf-t+1);this.scrollY=Math.max(e,Math.min(n,this.scrollY));const s=this.gridW/this.beatWidth;this.scrollX=Math.max(0,Math.min(this.totalBeats-s,this.scrollX))}snapshotNote(t){return{pitch:t.pitch,startBeat:t.startBeat,duration:t.duration,velocity:t.velocity,articulation:t.articulation}}pushUndo(t){this.undoStack.push(t),this.undoStack.length>Ef&&this.undoStack.shift(),this.redoStack=[]}findNoteIndex(t){if(!this.track)return-1;const e=.001;return this.track.notes.findIndex(n=>n.pitch===t.pitch&&Math.abs(n.startBeat-t.startBeat)<e&&Math.abs(n.duration-t.duration)<e&&Math.abs(n.velocity-t.velocity)<e)}applyUndoAction(t,e){if(!this.track)return;const n=r=>{for(const a of r)this.track.notes.push({...a,trackId:this.trackId})},s=r=>{const a=r.map(c=>this.findNoteIndex(c)).filter(c=>c>=0).sort((c,l)=>l-c);for(const c of a)this.track.notes.splice(c,1)},i=(r,a)=>{for(let c=0;c<r.length;c++){const l=this.findNoteIndex(r[c]);if(l>=0){const h=this.track.notes[l];h.pitch=a[c].pitch,h.startBeat=a[c].startBeat,h.duration=a[c].duration,h.velocity=a[c].velocity,h.articulation=a[c].articulation}}};switch(t.type){case"add":case"paste":e?s(t.added):n(t.added);break;case"delete":e?n(t.deleted):s(t.deleted);break;case"move":case"resize":case"velocity":e?i(t.after,t.before):i(t.before,t.after);break}}undo(){if(this.undoStack.length===0||!this.track)return;const t=this.undoStack.pop();this.applyUndoAction(t,!0),this.redoStack.push(t),this.selectedNotes.clear(),this.commitNotes(),this.draw()}redo(){if(this.redoStack.length===0||!this.track)return;const t=this.redoStack.pop();this.applyUndoAction(t,!1),this.undoStack.push(t),this.selectedNotes.clear(),this.commitNotes(),this.draw()}selectAll(){if(this.track){this.selectedNotes.clear();for(let t=0;t<this.track.notes.length;t++)this.selectedNotes.add(t);this.draw()}}copySelectedNotes(){if(!this.track||this.selectedNotes.size===0)return;const t=[];let e=1/0;for(const n of this.selectedNotes){const s=this.track.notes[n];s&&(t.push(this.snapshotNote(s)),s.startBeat<e&&(e=s.startBeat))}this.clipboard={notes:t,baseStartBeat:e}}pasteNotes(){if(!this.clipboard||!this.track||!this.trackId)return;const t=this.playheadBeat-this.clipboard.baseStartBeat,e=[];for(const s of this.clipboard.notes){const i={...s,startBeat:Math.round((s.startBeat+t)*1e4)/1e4};e.push(i),this.track.notes.push({...i,trackId:this.trackId})}this.pushUndo({type:"paste",added:e}),this.selectedNotes.clear();const n=this.track.notes.length;for(let s=n-e.length;s<n;s++)this.selectedNotes.add(s);this.commitNotes(),this.draw()}duplicateSelectedNotes(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;let t=1/0,e=-1/0;const n=[];for(const a of this.selectedNotes){const c=this.track.notes[a];if(c){n.push(this.snapshotNote(c)),c.startBeat<t&&(t=c.startBeat);const l=c.startBeat+c.duration;l>e&&(e=l)}}const s=e-t,i=[];for(const a of n){const c={...a,startBeat:Math.round((a.startBeat+s)*1e4)/1e4};i.push(c),this.track.notes.push({...c,trackId:this.trackId})}this.pushUndo({type:"paste",added:i}),this.selectedNotes.clear();const r=this.track.notes.length;for(let a=r-i.length;a<r;a++)this.selectedNotes.add(a);this.commitNotes(),this.draw()}draw(){const t=this.ctx,e=this.canvasW,n=this.canvasH;t.clearRect(0,0,e,n),t.fillStyle="rgba(5, 8, 16, 0.9)",t.fillRect(0,0,e,n),this.drawSectionBands(),this.drawRuler(),this.drawRulerSectionStrips(),this.drawGrid(),this.drawSectionBoundaries(),this.drawLoopOverlay(),this.track&&(this.drawGhostNotes(),this.drawNotes()),this.drawMarquee(),this.drawVelocityLane(),this.drawSectionLabels(),this.drawPlayhead(),this.drawPianoKeys()}drawRuler(){const t=this.ctx,e=this.canvasW;t.fillStyle="rgba(10, 14, 28, 0.6)",t.fillRect(Z,0,e-Z,X);const n=Math.max(1,Math.floor(this.scrollX)),s=Math.ceil(this.scrollX+this.gridW/this.beatWidth)+1;for(let i=n;i<=Math.min(s,this.totalBeats);i++){const r=this.beatToX(i);if(r<Z||r>e)continue;const a=(i-1)%4===0;t.strokeStyle=a?"rgba(196, 164, 65, 0.4)":"rgba(196, 164, 65, 0.12)",t.lineWidth=.5,t.beginPath(),t.moveTo(r,a?X*.3:X*.6),t.lineTo(r,X),t.stroke(),a&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.font='9px "Cormorant Garamond", serif',t.fillText(String(i),r+3,11))}if(this.defaultDuration<1){const i=Math.round(1/this.defaultDuration);if(this.beatWidth/i>=6){const a=i===3||i===6||i===12;for(let c=n;c<=Math.min(s,this.totalBeats);c++)for(let l=1;l<i;l++){const h=this.beatToX(c+l/i);h<Z||h>e||(t.strokeStyle=a?"rgba(160, 120, 200, 0.15)":"rgba(196, 164, 65, 0.08)",t.lineWidth=.5,t.beginPath(),t.moveTo(h,X*.75),t.lineTo(h,X),t.stroke())}}}t.strokeStyle="rgba(196, 164, 65, 0.12)",t.lineWidth=1,t.beginPath(),t.moveTo(Z,X),t.lineTo(e,X),t.stroke()}drawLoopOverlay(){if(this.loopStartBeat===null||this.loopEndBeat===null)return;const t=this.ctx,e=Math.max(Z,this.beatToX(this.loopStartBeat)),n=Math.min(this.canvasW,this.beatToX(this.loopEndBeat));if(!(n<=e)){t.fillStyle="rgba(196, 164, 65, 0.06)",t.fillRect(e,X,n-e,this.gridBottom-X),t.fillStyle="rgba(196, 164, 65, 0.15)",t.fillRect(e,0,n-e,X),t.strokeStyle="rgba(196, 164, 65, 0.5)",t.lineWidth=1;for(const s of[e,n])s>Z&&s<this.canvasW&&(t.beginPath(),t.moveTo(s,0),t.lineTo(s,this.canvasH),t.stroke());t.fillStyle="rgba(196, 164, 65, 0.6)";for(const s of[e,n])s>Z&&s<this.canvasW&&(t.beginPath(),t.moveTo(s-3,X),t.lineTo(s+3,X),t.lineTo(s,X-5),t.closePath(),t.fill())}}drawGrid(){const t=this.ctx,e=this.canvasW,n=this.gridBottom;for(let r=Le;r<=Qt;r++){const a=this.pitchToY(r);if(a<X||a>n)continue;const c=No.has(r%12);t.fillStyle=c?"rgba(5, 8, 16, 0.6)":"rgba(10, 14, 28, 0.4)",t.fillRect(Z,a,e-Z,bt),t.strokeStyle="rgba(196, 164, 65, 0.04)",t.lineWidth=.5,t.beginPath(),t.moveTo(Z,a),t.lineTo(e,a),t.stroke(),r%12===0&&(t.strokeStyle="rgba(196, 164, 65, 0.12)",t.lineWidth=1,t.beginPath(),t.moveTo(Z,a+bt),t.lineTo(e,a+bt),t.stroke())}const s=Math.max(1,Math.floor(this.scrollX)),i=Math.ceil(this.scrollX+this.gridW/this.beatWidth)+1;for(let r=s;r<=Math.min(i,this.totalBeats);r++){const a=this.beatToX(r);if(a<Z||a>e)continue;const c=(r-1)%4===0;t.strokeStyle=c?"rgba(196, 164, 65, 0.15)":"rgba(196, 164, 65, 0.05)",t.lineWidth=c?1:.5,t.beginPath(),t.moveTo(a,X),t.lineTo(a,n),t.stroke()}if(this.defaultDuration<1){const r=Math.round(1/this.defaultDuration);if(this.beatWidth/r>=6){const c=r===3||r===6||r===12;for(let l=s;l<=Math.min(i,this.totalBeats);l++)for(let h=1;h<r;h++){const u=this.beatToX(l+h/r);u<Z||u>e||(t.strokeStyle=c?"rgba(160, 120, 200, 0.08)":"rgba(196, 164, 65, 0.03)",t.lineWidth=.5,t.beginPath(),t.moveTo(u,X),t.lineTo(u,n),t.stroke())}}}}drawPianoKeys(){const t=this.ctx,e=this.gridBottom;t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,X,Z,e-X),t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,0,Z,X),t.strokeStyle="rgba(196, 164, 65, 0.1)",t.lineWidth=1,t.beginPath(),t.moveTo(Z,X),t.lineTo(Z,e),t.stroke();for(let n=Le;n<=Qt;n++){const s=this.pitchToY(n);if(s<-bt||s>e)continue;No.has(n%12)&&(t.fillStyle="rgba(20, 24, 40, 0.8)",t.fillRect(0,s,Z*.65,bt)),n%12===0&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.font='9px "Cormorant Garamond", serif',t.fillText(Sf(n),2,s+bt-1))}}drawGhostNotes(){if(!this.showGhostNotes||!this.composition||!this.trackId)return;const t=this.ctx,e=this.gridBottom;for(const n of this.composition.tracks){if(n.id===this.trackId||n.muted)continue;const s=Wr[n.instrument]||"#666666",[i,r,a]=Af(s);for(const c of n.notes){const l=this.beatToX(c.startBeat),h=this.pitchToY(c.pitch),u=c.duration*this.beatWidth;if(l+u<Z||l>this.canvasW||h+bt<X||h>e)continue;t.fillStyle=`rgba(${i},${r},${a},0.15)`,this.roundRect(t,l,h+1,u-1,bt-2,2),t.fill()}}}drawNotes(){if(!this.track)return;const t=this.ctx,e=this.gridBottom;for(let n=0;n<this.track.notes.length;n++){const s=this.track.notes[n],i=this.beatToX(s.startBeat),r=this.pitchToY(s.pitch),a=s.duration*this.beatWidth;if(i+a<Z||i>this.canvasW||r+bt<0||r>e)continue;const c=this.selectedNotes.has(n),l=n===this.hoverNoteIndex,h=.3+s.velocity/127*.5;t.fillStyle=c?`rgba(196, 164, 65, ${h+.2})`:`rgba(65, 130, 225, ${h})`;const u=2;this.roundRect(t,i,r+1,a-1,bt-2,u),t.fill(),t.strokeStyle=c?"rgba(196, 164, 65, 0.8)":l?"rgba(100, 160, 255, 0.6)":"rgba(65, 130, 225, 0.3)",t.lineWidth=c?1.5:.5,this.roundRect(t,i,r+1,a-1,bt-2,u),t.stroke(),(l||c)&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.fillRect(i+a-4,r+2,3,bt-4))}}drawMarquee(){if(!this.marqueeRect)return;const t=this.ctx,{x1:e,y1:n,x2:s,y2:i}=this.marqueeRect,r=Math.min(e,s),a=Math.min(n,i),c=Math.abs(s-e),l=Math.abs(i-n);t.fillStyle="rgba(196, 164, 65, 0.08)",t.fillRect(r,a,c,l),t.strokeStyle="rgba(196, 164, 65, 0.5)",t.lineWidth=1,t.setLineDash([4,3]),t.strokeRect(r,a,c,l),t.setLineDash([])}drawVelocityLane(){if(!this.showVelocityLane||!this.track)return;const t=this.ctx,e=this.canvasW,n=this.gridBottom,s=js,i=n;t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,i,e,s),t.strokeStyle="rgba(196, 164, 65, 0.2)",t.lineWidth=1,t.beginPath(),t.moveTo(0,i),t.lineTo(e,i),t.stroke(),t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,i,Z,s),t.fillStyle="rgba(196, 164, 65, 0.3)",t.font='8px "Cormorant Garamond", serif',t.fillText("VEL",4,i+s/2+3),t.strokeStyle="rgba(196, 164, 65, 0.1)",t.lineWidth=1,t.beginPath(),t.moveTo(Z,i),t.lineTo(Z,i+s),t.stroke();for(const a of[.25,.5,.75]){const c=i+s*(1-a);t.strokeStyle=a===.5?"rgba(196, 164, 65, 0.12)":"rgba(196, 164, 65, 0.05)",t.lineWidth=.5,t.beginPath(),t.moveTo(Z,c),t.lineTo(e,c),t.stroke()}const r=s-4;for(let a=0;a<this.track.notes.length;a++){const c=this.track.notes[a],l=this.beatToX(c.startBeat);if(l<Z-2||l>e+2)continue;const h=c.velocity/127*r,u=Math.max(3,Math.min(8,c.duration*this.beatWidth*.6)),d=l+1,p=i+s-2-h,f=this.selectedNotes.has(a);t.fillStyle=f?"rgba(196, 164, 65, 0.8)":"rgba(65, 130, 225, 0.6)",t.fillRect(d,p,u,h),t.fillStyle=f?"rgba(196, 164, 65, 1)":"rgba(100, 160, 255, 0.8)",t.fillRect(d-1,p-1,u+2,2)}}drawSectionBands(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx,e=this.gridBottom;for(const n of this.sections){const[s,i,r]=Kn[n.type]??[150,150,150],a=Math.max(Z,this.beatToX(n.startBeat)),c=Math.min(this.canvasW,this.beatToX(n.endBeat));if(c<=a)continue;t.fillStyle=`rgba(${s},${i},${r},0.045)`,t.fillRect(a,X,c-a,e-X);const l=t.createLinearGradient(0,X,0,X+20);l.addColorStop(0,`rgba(${s},${i},${r},0.06)`),l.addColorStop(1,`rgba(${s},${i},${r},0)`),t.fillStyle=l,t.fillRect(a,X,c-a,20)}}drawRulerSectionStrips(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx;for(const e of this.sections){const[n,s,i]=Kn[e.type]??[150,150,150],r=Math.max(Z,this.beatToX(e.startBeat)),a=Math.min(this.canvasW,this.beatToX(e.endBeat));a<=r||(t.fillStyle=`rgba(${n},${s},${i},0.35)`,t.fillRect(r,X-2,a-r,2))}}drawSectionBoundaries(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx,e=this.gridBottom,n=new Map;for(const s of this.sections){const[i,r,a]=Kn[s.type]??[150,150,150];n.has(s.startBeat)||n.set(s.startBeat,[i,r,a]),n.has(s.endBeat)||n.set(s.endBeat,[i,r,a])}for(const[s,[i,r,a]]of n){const c=this.beatToX(s);c<=Z||c>=this.canvasW||(t.strokeStyle=`rgba(${i},${r},${a},0.3)`,t.lineWidth=1,t.beginPath(),t.moveTo(c,X),t.lineTo(c,e),t.stroke(),t.fillStyle=`rgba(${i},${r},${a},0.4)`,t.beginPath(),t.moveTo(c-3,X),t.lineTo(c+3,X),t.lineTo(c,X-5),t.closePath(),t.fill())}}drawSectionLabels(){if(!this.showSections||this.sections.length===0)return;const t=this.ctx;t.font='8px "Cormorant Garamond", serif';for(const e of this.sections){const[n,s,i]=Kn[e.type]??[150,150,150],r=Math.max(Z,this.beatToX(e.startBeat)),c=Math.min(this.canvasW,this.beatToX(e.endBeat))-r;if(c<24)continue;const l=(e.name||e.type).toUpperCase(),h=t.measureText(l).width,u=Math.min(h+10,c-4),d=14,p=r+3,f=X+3;t.fillStyle="rgba(5,8,16,0.7)",this.roundRect(t,p,f,u,d,3),t.fill(),t.strokeStyle=`rgba(${n},${s},${i},0.4)`,t.lineWidth=.5,this.roundRect(t,p,f,u,d,3),t.stroke(),t.save(),t.beginPath(),t.rect(p+1,f,u-2,d),t.clip(),t.fillStyle=`rgba(${n},${s},${i},0.8)`,t.fillText(l,p+5,f+10),t.restore()}}drawPlayhead(){const t=this.beatToX(this.playheadBeat);if(t<Z||t>this.canvasW)return;const e=this.ctx;if(this.isPlaying){const n=e.createLinearGradient(t-12,0,t,0);n.addColorStop(0,"rgba(196, 164, 65, 0)"),n.addColorStop(1,"rgba(196, 164, 65, 0.06)"),e.fillStyle=n,e.fillRect(t-12,X,12,this.gridBottom-X)}e.strokeStyle="rgba(196, 164, 65, 0.7)",e.lineWidth=1.5,e.beginPath(),e.moveTo(t,X),e.lineTo(t,this.canvasH),e.stroke(),e.fillStyle="rgba(196, 164, 65, 0.8)",e.beginPath(),e.moveTo(t-4,0),e.lineTo(t+4,0),e.lineTo(t,7),e.closePath(),e.fill(),e.strokeStyle="rgba(196, 164, 65, 0.5)",e.lineWidth=1,e.beginPath(),e.moveTo(t,7),e.lineTo(t,X),e.stroke()}roundRect(t,e,n,s,i,r){t.beginPath(),t.moveTo(e+r,n),t.lineTo(e+s-r,n),t.quadraticCurveTo(e+s,n,e+s,n+r),t.lineTo(e+s,n+i-r),t.quadraticCurveTo(e+s,n+i,e+s-r,n+i),t.lineTo(e+r,n+i),t.quadraticCurveTo(e,n+i,e,n+i-r),t.lineTo(e,n+r),t.quadraticCurveTo(e,n,e+r,n),t.closePath()}hitTestNote(t,e){if(!this.track)return null;for(let n=this.track.notes.length-1;n>=0;n--){const s=this.track.notes[n],i=this.beatToX(s.startBeat),r=this.pitchToY(s.pitch),a=s.duration*this.beatWidth;if(t>=i&&t<=i+a&&e>=r&&e<=r+bt)return t>=i+a-6?{index:n,edge:"end"}:{index:n,edge:"body"}}return null}hitTestVelocityBar(t,e){if(!this.track||!this.showVelocityLane)return-1;const n=this.gridBottom,s=js;if(e<n||e>n+s)return-1;const i=s-4;for(let r=this.track.notes.length-1;r>=0;r--){const a=this.track.notes[r],c=this.beatToX(a.startBeat),l=Math.max(3,Math.min(8,a.duration*this.beatWidth*.6)),h=c+1,u=a.velocity/127*i,d=n+s-2-u;if(t>=h-2&&t<=h+l+2&&e>=d-4&&e<=d+6)return r}return-1}onMouseDown(t){if(!this.track)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,s=t.clientY-e.top;if(n<Z)return;if(s<X){this.isSettingLoop=!0,this.loopDragStartBeat=this.xToBeat(n),this.loopStartBeat=this.loopDragStartBeat,this.loopEndBeat=this.loopDragStartBeat,this.draw();return}if(s>=this.gridBottom&&this.showVelocityLane){const r=this.hitTestVelocityBar(n,s);if(r>=0){const a=new Map;if(a.set(r,this.track.notes[r].velocity),this.selectedNotes.has(r))for(const c of this.selectedNotes)c<this.track.notes.length&&a.set(c,this.track.notes[c].velocity);else this.selectedNotes.clear(),this.selectedNotes.add(r);this.preDragSnapshots=[];for(const c of a.keys())this.preDragSnapshots.push(this.snapshotNote(this.track.notes[c]));this.velocityDrag={noteIndex:r,startY:s,origVelocity:this.track.notes[r].velocity,origVelocities:a},this.draw()}return}const i=this.hitTestNote(n,s);if(i){const r=this.track.notes[i.index];t.shiftKey?this.selectedNotes.has(i.index)?this.selectedNotes.delete(i.index):this.selectedNotes.add(i.index):this.selectedNotes.has(i.index)||(this.selectedNotes.clear(),this.selectedNotes.add(i.index)),this.preDragSnapshots=[];for(const a of this.selectedNotes)a<this.track.notes.length&&this.preDragSnapshots.push(this.snapshotNote(this.track.notes[a]));i.edge==="end"?this.drag={type:"resize-end",noteIndex:i.index,startX:n,startY:s,origBeat:r.startBeat,origPitch:r.pitch,origDuration:r.duration}:this.drag={type:"move",noteIndex:i.index,startX:n,startY:s,origBeat:r.startBeat,origPitch:r.pitch,origDuration:r.duration},this.draw()}else if(this.mode==="select")t.shiftKey||this.selectedNotes.clear(),this.marqueeRect={x1:n,y1:s,x2:n,y2:s},this.drag={type:"select-box",noteIndex:-1,startX:n,startY:s,origBeat:0,origPitch:0,origDuration:0},this.draw();else{if(t.shiftKey||this.selectedNotes.clear(),this.trackId){const r=this.snapBeat(this.xToBeat(n)),a=this.yToPitch(s);if(a>=Le&&a<=Qt&&r>=1){const c={pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity,trackId:this.trackId};this.track.notes.push(c),this.pushUndo({type:"add",added:[this.snapshotNote(c)]}),this.send({type:"add_notes",trackId:this.trackId,notes:[{pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity}]})}}this.draw()}}onMouseMove(t){if(!this.track)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,s=t.clientY-e.top;if(this.isSettingLoop){const i=this.xToBeat(n);i<this.loopDragStartBeat?(this.loopStartBeat=i,this.loopEndBeat=this.loopDragStartBeat):(this.loopStartBeat=this.loopDragStartBeat,this.loopEndBeat=i),this.draw();return}if(this.velocityDrag&&this.track){const i=this.velocityDrag.startY-s,r=Math.round(i*1.5);for(const[a,c]of this.velocityDrag.origVelocities)a<this.track.notes.length&&(this.track.notes[a].velocity=Math.max(1,Math.min(127,c+r)));this.draw();return}if(this.drag){if(this.drag.type==="select-box"){this.marqueeRect&&(this.marqueeRect.x2=n,this.marqueeRect.y2=s),this.draw();return}const i=n-this.drag.startX,r=s-this.drag.startY;if(this.drag.type==="move"){const a=i/this.beatWidth,c=-Math.round(r/bt),l=this.snapBeat(this.drag.origBeat+a),h=Math.max(1,l)-this.drag.origBeat;let u=0;for(const d of this.selectedNotes){const p=this.track.notes[d];p&&u<this.preDragSnapshots.length&&(p.startBeat=Math.max(1,this.preDragSnapshots[u].startBeat+h),p.pitch=Math.max(Le,Math.min(Qt,this.preDragSnapshots[u].pitch+c))),u++}}else if(this.drag.type==="resize-end"){const a=i/this.beatWidth,l=Math.max(.25,this.snapBeat(this.drag.origDuration+a+1)-1)-this.drag.origDuration;let h=0;for(const u of this.selectedNotes){const d=this.track.notes[u];d&&h<this.preDragSnapshots.length&&(d.duration=Math.max(.25,this.preDragSnapshots[h].duration+l)),h++}}this.draw()}else{if(s<X&&n>=Z){this.canvas.style.cursor="col-resize",this.hoverNoteIndex!==-1&&(this.hoverNoteIndex=-1,this.draw());return}if(s>=this.gridBottom&&this.showVelocityLane){const a=this.hitTestVelocityBar(n,s);this.canvas.style.cursor=a>=0?"ns-resize":"default",this.hoverNoteIndex!==-1&&(this.hoverNoteIndex=-1,this.draw());return}const i=this.hitTestNote(n,s),r=i?i.index:-1;r!==this.hoverNoteIndex&&(this.hoverNoteIndex=r,(i==null?void 0:i.edge)==="end"?this.canvas.style.cursor="ew-resize":i?this.canvas.style.cursor="grab":this.canvas.style.cursor=this.mode==="draw"?"crosshair":"default",this.draw())}}onMouseUp(t){var e;if(this.isSettingLoop){this.isSettingLoop=!1,this.loopStartBeat!==null&&this.loopEndBeat!==null&&(this.loopStartBeat=Math.max(1,Math.round(this.loopStartBeat)),this.loopEndBeat=Math.round(this.loopEndBeat),this.loopEndBeat-this.loopStartBeat<1&&(this.loopStartBeat=null,this.loopEndBeat=null)),this.emitLoopChange(),this.draw();return}if(this.velocityDrag&&this.track&&this.trackId){const n=[];for(const s of this.velocityDrag.origVelocities.keys())s<this.track.notes.length&&n.push(this.snapshotNote(this.track.notes[s]));this.preDragSnapshots.length>0&&n.length>0&&this.preDragSnapshots.some((i,r)=>r<n.length&&i.velocity!==n[r].velocity)&&this.pushUndo({type:"velocity",before:this.preDragSnapshots,after:n}),this.velocityDrag=null,this.preDragSnapshots=[],this.commitNotes(),this.draw();return}if(((e=this.drag)==null?void 0:e.type)==="select-box"&&this.marqueeRect&&this.track){const{x1:n,y1:s,x2:i,y2:r}=this.marqueeRect,a=Math.min(n,i),c=Math.min(s,r),l=Math.abs(i-n),h=Math.abs(r-s);if(l>3||h>3)for(let u=0;u<this.track.notes.length;u++){const d=this.track.notes[u],p=this.beatToX(d.startBeat),f=this.pitchToY(d.pitch),g=d.duration*this.beatWidth,m=bt;p+g>a&&p<a+l&&f+m>c&&f<c+h&&this.selectedNotes.add(u)}this.marqueeRect=null,this.drag=null,this.draw();return}if(this.drag&&this.track&&this.trackId){if(this.preDragSnapshots.length>0&&(this.drag.type==="move"||this.drag.type==="resize-end")){const n=[];for(const r of this.selectedNotes)r<this.track.notes.length&&n.push(this.snapshotNote(this.track.notes[r]));const s=this.drag.type==="move"?"move":"resize";this.preDragSnapshots.some((r,a)=>{if(a>=n.length)return!1;const c=n[a];return r.pitch!==c.pitch||Math.abs(r.startBeat-c.startBeat)>.001||Math.abs(r.duration-c.duration)>.001})&&this.pushUndo({type:s,before:this.preDragSnapshots,after:n})}this.preDragSnapshots=[],this.commitNotes(),this.drag=null}}onDoubleClick(t){if(!this.track||!this.trackId)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,s=t.clientY-e.top;if(n<Z)return;if(s<X){this.clearLoop();return}if(s>=this.gridBottom&&this.showVelocityLane)return;const i=this.hitTestNote(n,s);if(i)this.selectedNotes.clear(),this.selectedNotes.add(i.index),this.deleteSelectedNotes();else if(this.mode==="select"){const r=this.snapBeat(this.xToBeat(n)),a=this.yToPitch(s);if(a<Le||a>Qt||r<1)return;const c={pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity,trackId:this.trackId};this.track.notes.push(c),this.pushUndo({type:"add",added:[this.snapshotNote(c)]}),this.send({type:"add_notes",trackId:this.trackId,notes:[{pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity}]})}}onWheel(t){if(t.preventDefault(),this.isPlaying&&(this.autoFollow=!1),t.ctrlKey||t.metaKey){const e=t.deltaY>0?.9:1.1;this.zoomX=Math.max(.3,Math.min(4,this.zoomX*e))}else t.shiftKey?this.scrollX+=(t.deltaX||t.deltaY)/this.beatWidth:(this.scrollY+=t.deltaY/bt,t.deltaX!==0&&(this.scrollX+=t.deltaX/this.beatWidth));this.clampScroll(),this.draw()}deleteSelectedNotes(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const t=Array.from(this.selectedNotes).sort((n,s)=>s-n),e=[];for(const n of t)n>=0&&n<this.track.notes.length&&e.push(this.snapshotNote(this.track.notes[n]));for(const n of t)n>=0&&n<this.track.notes.length&&this.track.notes.splice(n,1);this.pushUndo({type:"delete",deleted:e}),this.selectedNotes.clear(),this.commitNotes(),this.draw()}commitNotes(){!this.track||!this.trackId||(this.send({type:"clear_track",trackId:this.trackId}),this.track.notes.length>0&&this.send({type:"add_notes",trackId:this.trackId,notes:this.track.notes.map(t=>({pitch:t.pitch,startBeat:t.startBeat,duration:t.duration,velocity:t.velocity,articulation:t.articulation}))}))}}const Po={intro:"rgba(100, 160, 255, 0.5)",verse:"rgba(100, 200, 100, 0.5)",chorus:"rgba(255, 180, 50, 0.5)",bridge:"rgba(180, 100, 255, 0.5)",outro:"rgba(100, 160, 255, 0.3)",drop:"rgba(255, 80, 80, 0.6)",breakdown:"rgba(80, 80, 255, 0.4)",buildup:"rgba(255, 200, 80, 0.5)",solo:"rgba(255, 100, 200, 0.5)"};class If{constructor(t,e){y(this,"container");y(this,"send");y(this,"sections",[]);y(this,"totalBeats",64);y(this,"timelineEl");y(this,"listEl");y(this,"panelEl");this.container=t,this.send=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const s=document.createElement("div");s.className="editor-panel-title",s.innerHTML='<span class="editor-panel-chevron">▼</span> Sections',n.addEventListener("click",()=>this.toggle());const i=document.createElement("div");i.className="editor-panel-header-actions";const r=document.createElement("button");r.className="editor-btn small primary",r.textContent="+ Add",r.addEventListener("click",c=>{c.stopPropagation(),this.showAddForm()}),i.appendChild(r),n.appendChild(s),n.appendChild(i),this.panelEl.appendChild(n);const a=document.createElement("div");a.className="editor-panel-body",this.timelineEl=document.createElement("div"),this.timelineEl.className="section-timeline",a.appendChild(this.timelineEl),this.listEl=document.createElement("div"),this.listEl.className="section-list",a.appendChild(this.listEl),this.panelEl.appendChild(a),this.container.appendChild(this.panelEl),this.render()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}updateSections(t){this.sections=t,t.length>0&&(this.totalBeats=Math.max(...t.map(e=>e.endBeat))),this.render()}render(){if(this.timelineEl.innerHTML="",this.sections.length===0)this.timelineEl.style.display="none";else{this.timelineEl.style.display="flex";for(const t of this.sections){const e=document.createElement("div");e.className="section-block";const n=(t.endBeat-t.startBeat)/this.totalBeats*100;e.style.flex=`0 0 ${n}%`,e.style.background=Po[t.type]||"rgba(128,128,128,0.3)",e.textContent=t.name,e.title=`${t.type} (beats ${t.startBeat}-${t.endBeat})`,this.timelineEl.appendChild(e)}}if(this.listEl.innerHTML="",this.sections.length===0){const t=document.createElement("div");t.style.cssText="text-align: center; padding: 12px; color: rgba(196,164,65,0.3); font-size: 11px;",t.textContent="No sections defined",this.listEl.appendChild(t);return}for(const t of this.sections){const e=document.createElement("div");e.className="section-item";const n=document.createElement("div");n.className="section-color-dot",n.style.background=Po[t.type]||"rgba(128,128,128,0.5)",e.appendChild(n);const s=document.createElement("div");s.className="section-item-info",s.textContent=`${t.name} (${t.type})`,e.appendChild(s);const i=document.createElement("div");i.className="section-item-beats",i.textContent=`${t.startBeat}-${t.endBeat}`,e.appendChild(i);const r=document.createElement("button");r.className="editor-btn small danger",r.textContent="Del",r.addEventListener("click",()=>{this.send({type:"remove_section",sectionId:t.id})}),e.appendChild(r),this.listEl.appendChild(e)}}showAddForm(){if(this.listEl.querySelector(".add-section-form"))return;const t=document.createElement("div");t.className="section-item add-section-form",t.style.flexDirection="column",t.style.gap="6px",t.style.padding="8px";const e=document.createElement("div");e.style.display="flex",e.style.gap="6px";const n=document.createElement("input");n.className="editor-input",n.placeholder="Name",n.style.flex="1",e.appendChild(n);const s=document.createElement("select");s.className="editor-select";for(const d of["intro","verse","chorus","bridge","outro","drop","breakdown","buildup","solo"]){const p=document.createElement("option");p.value=d,p.textContent=d,s.appendChild(p)}e.appendChild(s),t.appendChild(e);const i=document.createElement("div");i.style.display="flex",i.style.gap="6px",i.style.alignItems="center";const r=document.createElement("span");r.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",r.textContent="Start:",i.appendChild(r);const a=document.createElement("input");a.className="editor-input",a.type="number",a.min="1",a.value="1",a.style.width="50px",i.appendChild(a);const c=document.createElement("span");c.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",c.textContent="End:",i.appendChild(c);const l=document.createElement("input");l.className="editor-input",l.type="number",l.min="2",l.value="17",l.style.width="50px",i.appendChild(l);const h=document.createElement("button");h.className="editor-btn small",h.textContent="Cancel",h.addEventListener("click",()=>t.remove()),i.appendChild(h);const u=document.createElement("button");u.className="editor-btn small primary",u.textContent="Add",u.addEventListener("click",()=>{const d=s.value,p=n.value.trim()||d.charAt(0).toUpperCase()+d.slice(1),f=parseInt(a.value)||1,g=parseInt(l.value)||f+16;this.send({type:"add_section",section:{name:p,type:d,startBeat:f,endBeat:g,energyLevel:.5}}),t.remove()}),i.appendChild(u),t.appendChild(i),this.listEl.insertBefore(t,this.listEl.firstChild),n.focus()}}class Rf{constructor(t){y(this,"container");y(this,"tabBar");y(this,"contentArea");y(this,"tabs",new Map);y(this,"activeTabId","");y(this,"changeCallbacks",[]);this.container=t,this.tabBar=document.createElement("div"),this.tabBar.className="editor-right-tabs",this.container.appendChild(this.tabBar),this.contentArea=document.createElement("div"),this.contentArea.className="editor-right-content",this.container.appendChild(this.contentArea)}addTab(t,e,n,s){const i=document.createElement("button");i.className="editor-right-tab",i.innerHTML=`<span class="editor-right-tab-icon">${n}</span>${e}`,i.addEventListener("click",()=>this.switchTab(t)),this.tabBar.appendChild(i);const r=document.createElement("div");r.className="editor-right-tab-pane",r.style.display="none",r.appendChild(s),this.contentArea.appendChild(r),this.tabs.set(t,{button:i,pane:r}),this.tabs.size===1&&this.switchTab(t)}switchTab(t){if(t===this.activeTabId)return;const e=this.tabs.get(t);if(e){for(const[,n]of this.tabs)n.button.classList.remove("active"),n.pane.style.display="none";e.button.classList.add("active"),e.pane.style.display="flex",this.activeTabId=t;for(const n of this.changeCallbacks)n(t)}}getActiveTabId(){return this.activeTabId}getTabContent(t){const e=this.tabs.get(t);return e?e.pane:null}onTabChange(t){this.changeCallbacks.push(t)}}class Nf{constructor(t,e,n){y(this,"container");y(this,"state");y(this,"router");y(this,"headerEl");y(this,"leftPanel");y(this,"rightPanelEl");y(this,"rightPanelTabs");y(this,"previewContent");y(this,"songBrowser");y(this,"metadataEditor");y(this,"trackEditor");y(this,"pianoRoll");y(this,"sectionEditor");y(this,"statusDot");y(this,"statusLabel");y(this,"tabChangeCallbacks",[]);y(this,"playBtn");y(this,"callbacks",null);y(this,"built",!1);this.container=t,this.state=e,this.router=n}build(){if(this.built)return;this.built=!0,_f();const t=f=>this.state.send(f);this.headerEl=document.createElement("div"),this.headerEl.className="editor-header";const e=document.createElement("button");e.className="editor-btn",e.textContent="← Viewer",e.addEventListener("click",()=>this.router.navigate("viewer")),this.headerEl.appendChild(e);const n=document.createElement("div");n.className="editor-header-title",n.textContent="Song Editor",this.headerEl.appendChild(n);const s=document.createElement("div");s.className="editor-header-controls",this.playBtn=document.createElement("button"),this.playBtn.className="editor-transport-btn",this.playBtn.title="Play / Pause",this.playBtn.textContent="▶",this.playBtn.addEventListener("click",()=>{this.callbacks&&(this.callbacks.onPlayPause(),this.updatePlayState(this.callbacks.isPlaying()))}),s.appendChild(this.playBtn);const i=document.createElement("button");i.className="editor-transport-btn",i.title="Stop",i.textContent="■",i.addEventListener("click",()=>{this.callbacks&&(this.callbacks.onStop(),this.updatePlayState(!1))}),s.appendChild(i);const r=document.createElement("button");r.className="editor-btn small",r.title="Save composition",r.textContent="Save",r.addEventListener("click",()=>{if(!this.callbacks)return;this.state.getComposition();const g=prompt("Save composition as:","");g&&this.callbacks.onSave(g)}),s.appendChild(r),this.headerEl.appendChild(s);const a=document.createElement("div");a.className="editor-status",this.statusDot=document.createElement("div"),this.statusDot.className="editor-status-dot",a.appendChild(this.statusDot),this.statusLabel=document.createElement("span"),this.statusLabel.textContent="Disconnected",a.appendChild(this.statusLabel),this.headerEl.appendChild(a),this.container.appendChild(this.headerEl);const c=document.createElement("div");c.className="editor-body",this.leftPanel=document.createElement("div"),this.leftPanel.className="editor-left";const l=document.createElement("div");this.songBrowser=new vf(l,{onLoad:f=>{this.state.send({type:"load_composition",name:f}),this.songBrowser.collapse()},onDelete:f=>{this.state.send({type:"delete_composition",name:f}),this.state.send({type:"list_compositions"})},onNew:()=>{this.state.send({type:"new_composition"}),this.songBrowser.collapse()}}),this.leftPanel.appendChild(l);const h=document.createElement("div");this.metadataEditor=new xf(h,t),this.leftPanel.appendChild(h);const u=document.createElement("div");this.trackEditor=new wf(u,t),this.leftPanel.appendChild(u);const d=document.createElement("div");this.sectionEditor=new If(d,t),this.leftPanel.appendChild(d),c.appendChild(this.leftPanel),this.rightPanelEl=document.createElement("div"),this.rightPanelEl.className="editor-right",this.rightPanelEl.id="editor-fractal-preview",this.rightPanelTabs=new Rf(this.rightPanelEl),this.previewContent=document.createElement("div"),this.previewContent.style.cssText="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;",this.rightPanelTabs.addTab("preview","Preview","◉",this.previewContent);const p=document.createElement("div");this.pianoRoll=new Mf(p,t),this.rightPanelTabs.addTab("piano-roll","Piano Roll","♫",p),this.rightPanelTabs.onTabChange(f=>{for(const g of this.tabChangeCallbacks)g(f)}),c.appendChild(this.rightPanelEl),this.container.appendChild(c),this.trackEditor.onTrackSelect(f=>{if(!f){this.pianoRoll.setTrack(null);return}const g=this.state.getComposition();if(g){const m=g.tracks.find(_=>_.id===f);m&&(this.pianoRoll.setTrack(m),this.rightPanelTabs.switchTab("piano-roll"))}}),this.trackEditor.onSoloChange(f=>{this.callbacks&&this.callbacks.onSoloChange(f)}),this.pianoRoll.onLoopChange((f,g)=>{this.callbacks&&this.callbacks.onLoopChange(f,g)}),this.state.onStateUpdate(f=>this.onCompositionUpdate(f)),this.state.onCompositionList(f=>this.songBrowser.updateList(f)),this.state.onConnectionChange(f=>this.setConnected(f)),this.state.send({type:"list_compositions"})}onCompositionUpdate(t){this.metadataEditor.updateFromComposition(t),this.trackEditor.updateFromComposition(t),this.sectionEditor.updateSections(t.sections??[]),this.pianoRoll.setSections(t.sections??[]),this.pianoRoll.setComposition(t);const e=this.trackEditor.getSelectedTrackId();if(e){const n=t.tracks.find(s=>s.id===e);n?this.pianoRoll.updateTrack(n):this.pianoRoll.setTrack(null)}}setConnected(t){this.statusDot&&(this.statusDot.className=t?"editor-status-dot connected":"editor-status-dot"),this.statusLabel&&(this.statusLabel.textContent=t?"Connected":"Disconnected")}setCallbacks(t){this.callbacks=t}updatePlayState(t){var e;this.playBtn&&(this.playBtn.textContent=t?"⏸":"▶",this.playBtn.classList.toggle("playing",t),(e=this.pianoRoll)==null||e.setPlaying(t))}updatePlayhead(t){var e;(e=this.pianoRoll)==null||e.setPlayheadBeat(t)}getRightPanel(){return this.previewContent}onTabChange(t){this.tabChangeCallbacks.push(t)}}const $s=["julia","mandelbrot","domain-warp","voronoi","flow-field","kaleidoscope","reaction-diffusion"];function Pf(){const o=document.getElementById("fractal-canvas"),t=new ca(o),e=new tc,n=new Qp,s=new Jp,i=new Ja,r=new ef,a=new of,c=new af,l=document.getElementById("now-playing"),h=new gf(l),u=new df(t.getGL()),d=new mf;try{u.init()}catch(w){console.warn("[main] Particle system init failed (will continue without particles):",w)}const p=new yf,f=document.getElementById("viewer-page"),g=document.getElementById("editor-page");let m=null;function _(w){w==="editor"?(m||(m=new Nf(g,e,p),m.build(),m.setCallbacks({onPlayPause(){k?(n.pause(),k=!1,P()):(n.play(),k=!0,F()),N.updatePlayButton(k),h.setPlaying(k)},onStop(){n.stop(),k=!1,P(),N.updatePlayButton(!1),h.setPlaying(!1),h.updateProgress(1),C(),E()},onSave(O){e.send({type:"save_composition",name:O})},isPlaying(){return k},onSoloChange(O){b=O;const z=e.getComposition();if(z){const j=z.tracks.map(G=>G.id),R=new Set(z.tracks.filter(G=>G.muted).map(G=>G.id));n.setSoloTracks(O,j,R)}},onLoopChange(O,z){n.setLoop(O,z)}})),f.style.display="none",g.style.display="flex",m.getRightPanel().appendChild(o),m.onTabChange(O=>{O==="preview"&&requestAnimationFrame(()=>t.resize())}),t.resize()):(g.style.display="none",f.style.display="",f.insertBefore(o,f.firstChild),t.resize())}p.onChange(w=>_(w)),p.getRoute()==="editor"&&_("editor");function C(){i.resetPlaybackState(),i.updateBeat(1),r.deactivateAll(),a.updateBeat(1),m==null||m.updatePlayhead(1)}const S={bass:0,mid:0,high:0,rms:0,peak:0,isBeat:!1,beatStrength:0,spectralCentroid:0,bands:[0,0,0,0,0,0,0,0],bandOnsets:[!1,!1,!1,!1,!1,!1,!1,!1],spectralFlatness:0,spectralRolloff:0,spectralFlux:0};let k=!1,b=new Set;e.onStateUpdate(w=>{i.updateFromComposition(w),w.sections&&i.updateSections(w.sections),w.cameraPath&&i.setCameraPath(w.cameraPath),w.layerSetup&&t.updateLayerSetup({layer0Mode:w.layerSetup.layers[0].mode,layer1Mode:w.layerSetup.layers[1].mode,layer1Opacity:w.layerSetup.layers[1].opacity,blendMode:w.layerSetup.layers[1].blendMode});try{if(n.scheduleComposition(w),b.size>0){const q=w.tracks.map(z=>z.id),O=new Set(w.tracks.filter(z=>z.muted).map(z=>z.id));n.setSoloTracks(b,q,O)}}catch(q){console.warn("[main] scheduleComposition error (will retry on play):",q)}r.updateComposition(w),a.updateComposition(w),c.updateComposition(w),d.updateTracks(w.tracks),h.setComposition(w),a.setTheme(i.getCurrentThemeId()),k||E()}),e.onAgentVisualsUpdate(w=>{r.updateVisuals(w)}),e.onThemeUpdate(w=>{i.setTheme(w),a.setTheme(w),k||E()}),e.onVisualizationModeUpdate(w=>{t.setMode(w),i.setVisualizationMode(w),N.updateMode(w),k||E()}),e.onBlueprintUpdate(w=>{i.updateEnergyCurve(w.energyCurve),w.visualNarrative.length>0}),e.onCameraPathUpdate(w=>{i.setCameraPath(w),k||E()}),e.onLayerSetupUpdate(w=>{w?t.updateLayerSetup({layer0Mode:w.layers[0].mode,layer1Mode:w.layers[1].mode,layer1Opacity:w.layers[1].opacity,blendMode:w.layers[1].blendMode}):t.updateLayerSetup(null),k||E()}),e.onTransitionTrigger((w,q)=>{i.triggerTransition(w,q),k||E()}),i.onSectionModeChange(w=>{t.setMode(w),N.updateMode(w),k||E()}),e.onPlaybackCommand(w=>{switch(w){case"play":n.play(),k=!0,F(),N.updatePlayButton(!0),h.setPlaying(!0),m==null||m.updatePlayState(!0);break;case"pause":n.pause(),k=!1,P(),N.updatePlayButton(!1),h.setPlaying(!1),m==null||m.updatePlayState(!1);break;case"stop":n.stop(),k=!1,P(),N.updatePlayButton(!1),h.setPlaying(!1),h.updateProgress(1),m==null||m.updatePlayState(!1),C(),E();break}}),n.onBeat(w=>{i.updateBeat(w),r.updateBeat(w),a.updateBeat(w)}),n.onNote(w=>{d.emitNote(w)});let x=0,T={bass:0,mid:0,rms:0,bands:[0,0,0,0,0,0,0,0]},v=.016,M=0,A=null;t.setBeforePostProcess(()=>{const w=d.drainSpawns();w.length>0&&u.spawn(w),u.simulate(v,M,T.bass,T.rms,T.mid,T.bands),u.render(t.getPostFBO(),o.width,o.height,M,[1,1,1])});function I(w,q){v=w,M+=v;const O=q?s.analyze():S;T=O,i.applyAudioAnalysis(O),r.applyAudioAnalysis(O);const z=r.tick();i.applyAgentInfluence(z);const j=i.tick(v);if(a.tick(j.colorShift),t.updateUniforms(j),t.updatePostParams(i.getPostParams()),t.render(),k){const R=n.getCurrentBeat();h.updateProgress(R),m==null||m.updatePlayhead(R)}}function E(){I(.016,!1)}function F(){if(A!==null)return;x=0;const w=q=>{if(!k){A=null,x=0;return}const O=x===0?.016:Math.min((q-x)/1e3,.1);x=q,I(O,!0),A=requestAnimationFrame(w)};A=requestAnimationFrame(w)}function P(){A!==null&&(cancelAnimationFrame(A),A=null),x=0}E(),h.onSeek(w=>{n.seekToBeat(w),i.updateBeat(w),r.updateBeat(w),a.updateBeat(w),m==null||m.updatePlayhead(w),k||E()});const V=document.getElementById("controls"),N=tf(V,{onPlayPause(){k?(n.pause(),k=!1,P(),h.setPlaying(!1)):(n.play(),k=!0,F(),h.setPlaying(!0)),m==null||m.updatePlayState(k)},onStop(){n.stop(),k=!1,P(),h.setPlaying(!1),h.updateProgress(1),m==null||m.updatePlayState(!1),C(),E()},onCycleMode(){const w=t.getMode(),q=$s.indexOf(w),O=$s[(q+1)%$s.length];t.setMode(O),i.setVisualizationMode(O),k||E()},getCurrentMode(){return t.getMode()},isPlaying(){return k},onSave(w){e.send({type:"save_composition",name:w})},onLoad(w){e.send({type:"load_composition",name:w})},onDelete(w){e.send({type:"delete_composition",name:w})},onListCompositions(){e.send({type:"list_compositions"})},onEditorOpen(){p.navigate("editor")}});e.onCompositionList(w=>N.updateCompositionList(w)),e.onConnectionChange(w=>{N.setConnected(w)}),c.onMuteChange((w,q)=>{e.send({type:"mute_track",trackId:w,muted:q})}),c.onVolumeChange((w,q)=>{e.send({type:"set_track_volume",trackId:w,volume:q})})}Pf();
