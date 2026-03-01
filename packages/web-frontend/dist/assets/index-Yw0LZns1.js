var jr=Object.defineProperty;var Wr=(o,t,e)=>t in o?jr(o,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):o[t]=e;var _=(o,t,e)=>Wr(o,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const i of s)if(i.type==="childList")for(const r of i.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function e(s){const i={};return s.integrity&&(i.integrity=s.integrity),s.referrerPolicy&&(i.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?i.credentials="include":s.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function n(s){if(s.ep)return;s.ep=!0;const i=e(s);fetch(s.href,i)}})();var vn=`attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`,$r=`precision highp float;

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
}`,Gr=`precision highp float;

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
}`,Xr=`precision highp float;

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
}`,Hr=`precision highp float;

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
}`,Yr=`precision highp float;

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
}`,Qr=`precision highp float;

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
}`,Kr=`precision highp float;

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
}`,Jr=`precision mediump float;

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
}`,ta=`precision mediump float;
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
}`,ea=`precision highp float;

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
}`;const na=[[.035,.045,.16],[.08,.2,.6],[.35,.15,.55],[.85,.7,.22],[1,1,1],[.035,.045,.16]];class sa{constructor(t){_(this,"gl");_(this,"canvas");_(this,"programs",new Map);_(this,"activeMode","julia");_(this,"animationId",null);_(this,"params",{center:[0,0],zoom:.35,maxIterations:200,colorShift:0,colorCycles:1.5,juliaC:[-.4,.6],time:0,palette:na.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});_(this,"rdFBOs",[]);_(this,"rdTextures",[]);_(this,"rdPingPong",0);_(this,"rdSimProgram",null);_(this,"rdInitialized",!1);_(this,"postFBO",null);_(this,"postTexture",null);_(this,"postProgram",null);_(this,"postInitialized",!1);_(this,"bloomFBOs",[]);_(this,"bloomTextures",[]);_(this,"bloomProgram",null);_(this,"bloomInitialized",!1);_(this,"feedbackFBO",null);_(this,"feedbackTexture",null);_(this,"feedbackInitialized",!1);_(this,"layerFBOs",[]);_(this,"layerTextures",[]);_(this,"compositeProgram",null);_(this,"layerInitialized",!1);_(this,"vertexBuffer",null);_(this,"beforePostProcessCb",null);_(this,"resizeListener",()=>this.resize());this.canvas=t;const e=t.getContext("webgl");if(!e)throw new Error("WebGL not supported");this.gl=e,this.setupGeometry(),this.resize(),window.addEventListener("resize",this.resizeListener)}getFragmentSource(t){switch(t){case"mandelbrot":return $r;case"julia":return Gr;case"domain-warp":return Xr;case"voronoi":return Hr;case"flow-field":return Yr;case"kaleidoscope":return Qr;case"reaction-diffusion":return Zr}}getProgram(t){const e=this.programs.get(t);if(e)return e;const n=this.getFragmentSource(t),s=this.createProgram(vn,n);return this.programs.set(t,s),s}createShader(t,e){const n=this.gl,s=n.createShader(t);if(n.shaderSource(s,e),n.compileShader(s),!n.getShaderParameter(s,n.COMPILE_STATUS)){const i=n.getShaderInfoLog(s);throw n.deleteShader(s),new Error(`Shader compile error: ${i}`)}return s}createProgram(t,e){const n=this.gl,s=this.createShader(n.VERTEX_SHADER,t),i=this.createShader(n.FRAGMENT_SHADER,e),r=n.createProgram();if(n.attachShader(r,s),n.attachShader(r,i),n.linkProgram(r),n.deleteShader(s),n.deleteShader(i),!n.getProgramParameter(r,n.LINK_STATUS)){const l=n.getProgramInfoLog(r);throw n.deleteProgram(r),new Error(`Program link error: ${l}`)}const a={},c=["u_resolution","u_center","u_zoom","u_maxIterations","u_colorShift","u_colorCycles","u_time","u_juliaC","u_palette[0]","u_palette[1]","u_palette[2]","u_palette[3]","u_palette[4]","u_palette[5]","u_interiorColor","u_glowColor","u_audioBass","u_audioEnergy","u_state"];for(const l of c)a[l]=n.getUniformLocation(r,l);return{program:r,uniforms:a}}setupGeometry(){const t=this.gl,e=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,e),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW),this.vertexBuffer=e}resize(){const t=Math.min(window.devicePixelRatio||1,1.5),e=this.canvas.clientWidth*t,n=this.canvas.clientHeight*t;e===0||n===0||(this.canvas.width=e,this.canvas.height=n,this.gl.viewport(0,0,e,n),this.rdInitialized&&(this.cleanupReactionDiffusion(),this.initReactionDiffusion()),this.postInitialized&&(this.cleanupPostProcessing(),this.initPostProcessing()),this.bloomInitialized&&(this.cleanupBloom(),this.initBloom()),this.feedbackInitialized&&(this.cleanupFeedback(),this.initFeedback()),this.layerInitialized&&(this.cleanupLayerCompositing(),this.initLayerCompositing()))}updateUniforms(t){Object.assign(this.params,t)}setMode(t){this.activeMode!==t&&(this.activeMode==="reaction-diffusion"&&t!=="reaction-diffusion"&&this.cleanupReactionDiffusion(),this.activeMode=t)}getMode(){return this.activeMode}getGL(){return this.gl}getPostFBO(){return this.postFBO}setBeforePostProcess(t){this.beforePostProcessCb=t}initReactionDiffusion(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let s=0;s<2;s++){const i=t.createTexture();t.bindTexture(t.TEXTURE_2D,i),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);const r=new Uint8Array(e*n*4);for(let c=0;c<e*n;c++)r[c*4+0]=255,r[c*4+1]=0,r[c*4+2]=0,r[c*4+3]=255;t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,r);const a=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,a),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,i,0),this.rdTextures.push(i),this.rdFBOs.push(a)}this.rdSimProgram=this.createProgram(vn,Kr),t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.rdPingPong=0,this.rdInitialized=!0}cleanupReactionDiffusion(){const t=this.gl;for(const e of this.rdFBOs)t.deleteFramebuffer(e);for(const e of this.rdTextures)t.deleteTexture(e);this.rdFBOs=[],this.rdTextures=[],this.rdSimProgram=null,this.rdPingPong=0,this.rdInitialized=!1}initPostProcessing(){const t=this.gl,e=this.canvas.width,n=this.canvas.height,s=t.createTexture();t.bindTexture(t.TEXTURE_2D,s),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,null);const i=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,i),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,s,0),this.postTexture=s,this.postFBO=i;const r=this.createShader(t.VERTEX_SHADER,vn),a=this.createShader(t.FRAGMENT_SHADER,Jr),c=t.createProgram();if(t.attachShader(c,r),t.attachShader(c,a),t.linkProgram(c),t.deleteShader(r),t.deleteShader(a),!t.getProgramParameter(c,t.LINK_STATUS)){const h=t.getProgramInfoLog(c);throw t.deleteProgram(c),new Error(`Post-process program link error: ${h}`)}const l={},u=["u_scene","u_bloom","u_feedback","u_resolution","u_time","u_bloomIntensity","u_vignetteStrength","u_chromaticAmount","u_audioBass","u_audioEnergy","u_trailAmount","u_anamorphicStreak","u_flashColor","u_flashIntensity","u_rippleCenter","u_rippleAmount"];for(const h of u)l[h]=t.getUniformLocation(c,h);this.postProgram={program:c,uniforms:l},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.postInitialized=!0}cleanupPostProcessing(){const t=this.gl;this.postFBO&&(t.deleteFramebuffer(this.postFBO),this.postFBO=null),this.postTexture&&(t.deleteTexture(this.postTexture),this.postTexture=null),this.postProgram=null,this.postInitialized=!1}renderPostProcess(){var s,i,r,a,c;const t=this.gl;if(!this.postProgram||!this.postTexture)return;this.renderBloom(),this.feedbackInitialized||this.initFeedback(),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.useProgram(this.postProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.postProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.postTexture),t.activeTexture(t.TEXTURE1),this.bloomTextures.length>1?t.bindTexture(t.TEXTURE_2D,this.bloomTextures[1]):t.bindTexture(t.TEXTURE_2D,this.postTexture),t.activeTexture(t.TEXTURE2),this.feedbackTexture?t.bindTexture(t.TEXTURE_2D,this.feedbackTexture):t.bindTexture(t.TEXTURE_2D,this.postTexture);const n=this.postProgram.uniforms;t.uniform1i(n.u_scene,0),t.uniform1i(n.u_bloom,1),t.uniform1i(n.u_feedback,2),t.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),t.uniform1f(n.u_time,this.params.time),t.uniform1f(n.u_bloomIntensity,this.params.bloomIntensity??.15),t.uniform1f(n.u_vignetteStrength,this.params.vignetteStrength??.5),t.uniform1f(n.u_chromaticAmount,this.params.chromaticAmount??0),t.uniform1f(n.u_audioBass,this.params.audioBass??0),t.uniform1f(n.u_audioEnergy,this.params.audioEnergy??0),t.uniform1f(n.u_trailAmount,this.params.trailAmount??0),t.uniform1f(n.u_anamorphicStreak,this.params.anamorphicStreak??0),t.uniform3f(n.u_flashColor,((s=this.params.flashColor)==null?void 0:s[0])??1,((i=this.params.flashColor)==null?void 0:i[1])??1,((r=this.params.flashColor)==null?void 0:r[2])??1),t.uniform1f(n.u_flashIntensity,this.params.flashIntensity??0),t.uniform2f(n.u_rippleCenter,((a=this.params.rippleCenter)==null?void 0:a[0])??.5,((c=this.params.rippleCenter)==null?void 0:c[1])??.5),t.uniform1f(n.u_rippleAmount,this.params.rippleAmount??0),t.drawArrays(t.TRIANGLES,0,6),t.activeTexture(t.TEXTURE0),this.copyToFeedback()}updatePostParams(t){t.bloomIntensity!==void 0&&(this.params.bloomIntensity=t.bloomIntensity),t.vignetteStrength!==void 0&&(this.params.vignetteStrength=t.vignetteStrength),t.chromaticAmount!==void 0&&(this.params.chromaticAmount=t.chromaticAmount),t.trailAmount!==void 0&&(this.params.trailAmount=t.trailAmount),t.anamorphicStreak!==void 0&&(this.params.anamorphicStreak=t.anamorphicStreak),t.flashColor!==void 0&&(this.params.flashColor=t.flashColor),t.flashIntensity!==void 0&&(this.params.flashIntensity=t.flashIntensity),t.rippleCenter!==void 0&&(this.params.rippleCenter=t.rippleCenter),t.rippleAmount!==void 0&&(this.params.rippleAmount=t.rippleAmount)}initBloom(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let c=0;c<4;c++){const l=Math.pow(2,c+1),u=Math.max(1,Math.floor(e/l)),h=Math.max(1,Math.floor(n/l)),d=t.createTexture();t.bindTexture(t.TEXTURE_2D,d),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,u,h,0,t.RGBA,t.UNSIGNED_BYTE,null);const p=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,p),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,d,0),this.bloomTextures.push(d),this.bloomFBOs.push(p)}const s=this.createShader(t.VERTEX_SHADER,vn),i=this.createShader(t.FRAGMENT_SHADER,ta),r=t.createProgram();if(t.attachShader(r,s),t.attachShader(r,i),t.linkProgram(r),t.deleteShader(s),t.deleteShader(i),!t.getProgramParameter(r,t.LINK_STATUS)){const c=t.getProgramInfoLog(r);throw t.deleteProgram(r),new Error(`Bloom blur program link error: ${c}`)}const a={};for(const c of["u_texture","u_texelSize","u_offset"])a[c]=t.getUniformLocation(r,c);this.bloomProgram={program:r,uniforms:a},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.bloomInitialized=!0}cleanupBloom(){const t=this.gl;for(const e of this.bloomFBOs)t.deleteFramebuffer(e);for(const e of this.bloomTextures)t.deleteTexture(e);this.bloomFBOs=[],this.bloomTextures=[],this.bloomProgram&&(t.deleteProgram(this.bloomProgram.program),this.bloomProgram=null),this.bloomInitialized=!1}renderBloom(){const t=this.gl;if(!this.postTexture||(this.bloomInitialized||this.initBloom(),!this.bloomProgram||this.bloomFBOs.length<4))return;t.useProgram(this.bloomProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.bloomProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0);const n=this.bloomProgram.uniforms;t.uniform1i(n.u_texture,0);const s=this.canvas.width,i=this.canvas.height,r=[.5,1.5,2.5,3.5];let a=this.postTexture;for(let c=0;c<4;c++){const l=Math.pow(2,c+1),u=Math.max(1,Math.floor(s/l)),h=Math.max(1,Math.floor(i/l));t.bindFramebuffer(t.FRAMEBUFFER,this.bloomFBOs[c]),t.viewport(0,0,u,h),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,a),t.uniform2f(n.u_texelSize,1/u,1/h),t.uniform1f(n.u_offset,r[c]),t.drawArrays(t.TRIANGLES,0,6),a=this.bloomTextures[c]}t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0)}initFeedback(){const t=this.gl,e=this.canvas.width,n=this.canvas.height,s=t.createTexture();t.bindTexture(t.TEXTURE_2D,s),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);const i=new Uint8Array(e*n*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,i);const r=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,r),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,s,0),this.feedbackTexture=s,this.feedbackFBO=r,t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.feedbackInitialized=!0}cleanupFeedback(){const t=this.gl;this.feedbackFBO&&(t.deleteFramebuffer(this.feedbackFBO),this.feedbackFBO=null),this.feedbackTexture&&(t.deleteTexture(this.feedbackTexture),this.feedbackTexture=null),this.feedbackInitialized=!1}copyToFeedback(){const t=this.gl;if(!this.feedbackFBO||!this.feedbackTexture||!this.postTexture||!this.bloomProgram)return;t.useProgram(this.bloomProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.bloomProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.bindFramebuffer(t.FRAMEBUFFER,this.feedbackFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.postTexture);const n=this.bloomProgram.uniforms;t.uniform1i(n.u_texture,0),t.uniform2f(n.u_texelSize,1/this.canvas.width,1/this.canvas.height),t.uniform1f(n.u_offset,0),t.drawArrays(t.TRIANGLES,0,6),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0)}updateLayerSetup(t){if(!t){this.params.layerSetup=void 0,this.layerInitialized&&this.cleanupLayerCompositing();return}const e={additive:0,multiply:1,screen:2,overlay:3,"soft-light":4};this.params.layerSetup={layer0Mode:t.layer0Mode,layer1Mode:t.layer1Mode,layer1Opacity:t.layer1Opacity,blendMode:e[t.blendMode]??0}}initLayerCompositing(){const t=this.gl,e=this.canvas.width,n=this.canvas.height;for(let l=0;l<2;l++){const u=t.createTexture();t.bindTexture(t.TEXTURE_2D,u),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,e,n,0,t.RGBA,t.UNSIGNED_BYTE,null);const h=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,h),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,u,0),this.layerTextures.push(u),this.layerFBOs.push(h)}const s=this.createShader(t.VERTEX_SHADER,vn),i=this.createShader(t.FRAGMENT_SHADER,ea),r=t.createProgram();if(t.attachShader(r,s),t.attachShader(r,i),t.linkProgram(r),t.deleteShader(s),t.deleteShader(i),!t.getProgramParameter(r,t.LINK_STATUS)){const l=t.getProgramInfoLog(r);throw t.deleteProgram(r),new Error(`Composite program link error: ${l}`)}const a={},c=["u_layer0","u_layer1","u_resolution","u_opacity1","u_blendMode"];for(const l of c)a[l]=t.getUniformLocation(r,l);this.compositeProgram={program:r,uniforms:a},t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.layerInitialized=!0}cleanupLayerCompositing(){const t=this.gl;for(const e of this.layerFBOs)t.deleteFramebuffer(e);for(const e of this.layerTextures)t.deleteTexture(e);this.layerFBOs=[],this.layerTextures=[],this.compositeProgram&&(t.deleteProgram(this.compositeProgram.program),this.compositeProgram=null),this.layerInitialized=!1}renderModeToFBO(t,e){const n=this.gl;if(n.bindFramebuffer(n.FRAMEBUFFER,e),n.viewport(0,0,this.canvas.width,this.canvas.height),t==="reaction-diffusion")this.renderReactionDiffusionToFBO(e);else{const s=this.getProgram(t);n.useProgram(s.program),n.bindBuffer(n.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(s);const i=s.uniforms.u_state;i&&n.uniform1i(i,0),n.drawArrays(n.TRIANGLES,0,6)}}renderReactionDiffusionToFBO(t){const e=this.gl;this.rdInitialized||this.initReactionDiffusion();const n=this.rdSimProgram;e.useProgram(n.program),e.bindBuffer(e.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(n);for(let r=0;r<4;r++){const a=this.rdPingPong,c=1-this.rdPingPong;e.bindFramebuffer(e.FRAMEBUFFER,this.rdFBOs[c]),e.viewport(0,0,this.canvas.width,this.canvas.height),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.rdTextures[a]);const l=n.uniforms.u_state;l&&e.uniform1i(l,0),e.drawArrays(e.TRIANGLES,0,6),this.rdPingPong=c}e.bindFramebuffer(e.FRAMEBUFFER,t),e.viewport(0,0,this.canvas.width,this.canvas.height);const s=this.getProgram("reaction-diffusion");e.useProgram(s.program),e.bindBuffer(e.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(s),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.rdTextures[this.rdPingPong]);const i=s.uniforms.u_state;i&&e.uniform1i(i,0),e.drawArrays(e.TRIANGLES,0,6)}renderComposite(){var s,i;const t=this.gl;if(!this.compositeProgram||this.layerTextures.length<2)return;t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),t.useProgram(this.compositeProgram.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer);const e=t.getAttribLocation(this.compositeProgram.program,"a_position");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.layerTextures[0]),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.layerTextures[1]);const n=this.compositeProgram.uniforms;t.uniform1i(n.u_layer0,0),t.uniform1i(n.u_layer1,1),t.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),t.uniform1f(n.u_opacity1,((s=this.params.layerSetup)==null?void 0:s.layer1Opacity)??.5),t.uniform1i(n.u_blendMode,((i=this.params.layerSetup)==null?void 0:i.blendMode)??0),t.drawArrays(t.TRIANGLES,0,6),t.activeTexture(t.TEXTURE0)}setCommonUniforms(t){const e=this.gl,n=t.uniforms,s=e.getAttribLocation(t.program,"a_position");e.enableVertexAttribArray(s),e.vertexAttribPointer(s,2,e.FLOAT,!1,0,0),e.uniform2f(n.u_resolution,this.canvas.width,this.canvas.height),e.uniform2f(n.u_center,this.params.center[0],this.params.center[1]),e.uniform1f(n.u_zoom,this.params.zoom),e.uniform1i(n.u_maxIterations,this.params.maxIterations),e.uniform1f(n.u_colorShift,this.params.colorShift),e.uniform1f(n.u_colorCycles,this.params.colorCycles),e.uniform1f(n.u_time,this.params.time),n.u_juliaC!==null&&e.uniform2f(n.u_juliaC,this.params.juliaC[0],this.params.juliaC[1]);const i=this.params.palette;if(i)for(let c=0;c<6;c++){const l=n[`u_palette[${c}]`];l&&e.uniform3f(l,i[c][0],i[c][1],i[c][2])}if(this.params.interiorColor){const c=n.u_interiorColor;c&&e.uniform3f(c,this.params.interiorColor[0],this.params.interiorColor[1],this.params.interiorColor[2])}if(this.params.glowColor){const c=n.u_glowColor;c&&e.uniform3f(c,this.params.glowColor[0],this.params.glowColor[1],this.params.glowColor[2])}const r=n.u_audioBass;r&&e.uniform1f(r,this.params.audioBass??0);const a=n.u_audioEnergy;a&&e.uniform1f(a,this.params.audioEnergy??0)}render(){const t=this.gl;if(!(this.canvas.width===0||this.canvas.height===0)){if(this.postInitialized||this.initPostProcessing(),this.params.layerSetup){this.layerInitialized||this.initLayerCompositing();const{layer0Mode:e,layer1Mode:n}=this.params.layerSetup;this.renderModeToFBO(e,this.layerFBOs[0]),this.renderModeToFBO(n,this.layerFBOs[1]),this.renderComposite()}else if(t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height),this.activeMode==="reaction-diffusion")this.renderReactionDiffusion();else{const e=this.getProgram(this.activeMode);t.useProgram(e.program),t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer),this.setCommonUniforms(e);const n=e.uniforms.u_state;n&&t.uniform1i(n,0),t.drawArrays(t.TRIANGLES,0,6)}this.beforePostProcessCb&&this.beforePostProcessCb(),this.renderPostProcess()}}renderReactionDiffusion(){const t=this.gl;this.rdInitialized||this.initReactionDiffusion();const e=this.rdSimProgram;t.useProgram(e.program),this.setCommonUniforms(e);for(let i=0;i<4;i++){const r=this.rdPingPong,a=1-this.rdPingPong;t.bindFramebuffer(t.FRAMEBUFFER,this.rdFBOs[a]),t.viewport(0,0,this.canvas.width,this.canvas.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.rdTextures[r]);const c=e.uniforms.u_state;c&&t.uniform1i(c,0),t.drawArrays(t.TRIANGLES,0,6),this.rdPingPong=a}t.bindFramebuffer(t.FRAMEBUFFER,this.postFBO),t.viewport(0,0,this.canvas.width,this.canvas.height);const n=this.getProgram("reaction-diffusion");t.useProgram(n.program),this.setCommonUniforms(n),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.rdTextures[this.rdPingPong]);const s=n.uniforms.u_state;s&&t.uniform1i(s,0),t.drawArrays(t.TRIANGLES,0,6)}startLoop(){const t=()=>{this.render(),this.animationId=requestAnimationFrame(t)};t()}stopLoop(){this.animationId!==null&&(cancelAnimationFrame(this.animationId),this.animationId=null)}destroy(){this.stopLoop(),this.cleanupReactionDiffusion(),this.cleanupBloom(),this.cleanupFeedback(),this.cleanupLayerCompositing(),this.cleanupPostProcessing(),window.removeEventListener("resize",this.resizeListener)}}const ia={id:"yantra",name:"Yantra",category:"sacred-geometry",description:"Nested squares rotated 45 degrees inside concentric circles — a classical Hindu meditation diagram.",suggestedAnimation:"breathe",suggestedInstruments:["piano"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <circle cx="100" cy="100" r="90"/>
  <circle cx="100" cy="100" r="70"/>
  <circle cx="100" cy="100" r="50"/>
  <rect x="35" y="35" width="130" height="130" stroke="currentColor"/>
  <rect x="100" y="8.58" width="129.3" height="129.3" transform="rotate(45 100 100)" stroke="currentColor"/>
  <rect x="55" y="55" width="90" height="90" stroke="currentColor"/>
  <rect x="100" y="36.18" width="90.3" height="90.3" transform="rotate(45 100 100)" stroke="currentColor"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},oa={id:"lotus-mandala",name:"Lotus Mandala",category:"sacred-geometry",description:"Concentric rings of lotus petals — 8 outer and 8 inner petals radiating from center.",suggestedAnimation:"breathe",suggestedInstruments:["strings"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90"/>
  <circle cx="100" cy="100" r="55"/>
  <circle cx="100" cy="100" r="20"/>
  ${(()=>{const o=[],t=[];for(let e=0;e<8;e++){const n=e*45*Math.PI/180,s=(e*45-20)*Math.PI/180,i=(e*45+20)*Math.PI/180,r=100+88*Math.cos(n),a=100+88*Math.sin(n),c=100+55*Math.cos(s),l=100+55*Math.sin(s),u=100+55*Math.cos(i),h=100+55*Math.sin(i);o.push(`<path d="M${c.toFixed(1)},${l.toFixed(1)} Q${r.toFixed(1)},${a.toFixed(1)} ${u.toFixed(1)},${h.toFixed(1)}"/>`)}for(let e=0;e<8;e++){const n=(e*45+22.5)*Math.PI/180,s=(e*45+22.5-15)*Math.PI/180,i=(e*45+22.5+15)*Math.PI/180,r=100+53*Math.cos(n),a=100+53*Math.sin(n),c=100+20*Math.cos(s),l=100+20*Math.sin(s),u=100+20*Math.cos(i),h=100+20*Math.sin(i);t.push(`<path d="M${c.toFixed(1)},${l.toFixed(1)} Q${r.toFixed(1)},${a.toFixed(1)} ${u.toFixed(1)},${h.toFixed(1)}"/>`)}return[...o,...t].join(`
  `)})()}
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},ra={id:"sri-yantra",name:"Sri Yantra",category:"sacred-geometry",description:"Nine interlocking triangles — 5 pointing down, 4 pointing up — within concentric circles.",suggestedAnimation:"breathe",suggestedInstruments:["synth"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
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
</svg>`},aa={id:"metatrons-cube",name:"Metatron's Cube",category:"sacred-geometry",description:"13 circles with interconnecting lines forming the sacred geometry of Metatron's Cube.",suggestedAnimation:"spin",suggestedInstruments:["synth","organ"],svgContent:(()=>{const i=[[100,100]];for(let c=0;c<6;c++){const l=(c*60-90)*Math.PI/180;i.push([100+35*Math.cos(l),100+35*Math.sin(l)])}for(let c=0;c<6;c++){const l=(c*60-90)*Math.PI/180;i.push([100+70*Math.cos(l),100+70*Math.sin(l)])}const r=i.map(([c,l])=>`<circle cx="${c.toFixed(1)}" cy="${l.toFixed(1)}" r="12"/>`).join(`
  `),a=[];for(let c=0;c<i.length;c++)for(let l=c+1;l<i.length;l++)a.push(`<line x1="${i[c][0].toFixed(1)}" y1="${i[c][1].toFixed(1)}" x2="${i[l][0].toFixed(1)}" y2="${i[l][1].toFixed(1)}" opacity="0.3"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  ${a.join(`
  `)}
  ${r}
</svg>`})()},ca={id:"flower-of-life",name:"Flower of Life",category:"sacred-geometry",description:"Seven overlapping circles in hexagonal arrangement forming the Flower of Life pattern.",suggestedAnimation:"breathe",suggestedInstruments:["piano","bells"],svgContent:(()=>{const n=['<circle cx="100" cy="100" r="30"/>'];for(let s=0;s<6;s++){const i=s*60*Math.PI/180;n.push(`<circle cx="${(100+30*Math.cos(i)).toFixed(1)}" cy="${(100+30*Math.sin(i)).toFixed(1)}" r="30"/>`)}for(let s=0;s<6;s++){const i=s*60*Math.PI/180;n.push(`<circle cx="${(100+60*Math.cos(i)).toFixed(1)}" cy="${(100+60*Math.sin(i)).toFixed(1)}" r="30"/>`);const r=(s*60+30)*Math.PI/180,a=30*Math.sqrt(3);n.push(`<circle cx="${(100+a*Math.cos(r)).toFixed(1)}" cy="${(100+a*Math.sin(r)).toFixed(1)}" r="30"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  ${n.join(`
  `)}
</svg>`})()},la={id:"seed-of-life",name:"Seed of Life",category:"sacred-geometry",description:"Seven circles: one center and six surrounding — the genesis pattern of sacred geometry.",suggestedAnimation:"breathe",suggestedInstruments:["organ"],svgContent:(()=>{const n=['<circle cx="100" cy="100" r="35"/>'];for(let s=0;s<6;s++){const i=s*60*Math.PI/180;n.push(`<circle cx="${(100+35*Math.cos(i)).toFixed(1)}" cy="${(100+35*Math.sin(i)).toFixed(1)}" r="35"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90"/>
  ${n.join(`
  `)}
</svg>`})()},ua={id:"vesica-piscis",name:"Vesica Piscis",category:"sacred-geometry",description:"Two overlapping circles creating the almond-shaped vesica piscis — symbol of duality and creation.",suggestedAnimation:"breathe",suggestedInstruments:["strings","pad"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <circle cx="75" cy="100" r="60"/>
  <circle cx="125" cy="100" r="60"/>
  <line x1="100" y1="48" x2="100" y2="152" stroke-width="0.5" stroke-dasharray="3,3"/>
  <line x1="15" y1="100" x2="185" y2="100" stroke-width="0.5" stroke-dasharray="3,3"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},ha={id:"torus-knot",name:"Torus Knot",category:"sacred-geometry",description:"A toroidal knot wireframe — a continuous curve looping through a torus shape.",suggestedAnimation:"spin",suggestedInstruments:["synth","lead"],svgContent:(()=>{const o=[];for(let c=0;c<=200;c++){const l=c/200*2*Math.PI,u=60+25*Math.cos(3*l),h=100+u*Math.cos(2*l),d=100+u*Math.sin(2*l);o.push(`${h.toFixed(1)},${d.toFixed(1)}`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <polyline points="${o.join(" ")}" stroke-linejoin="round"/>
</svg>`})()},da={id:"tree-of-life",name:"Tree of Life",category:"nature",description:"A branching tree with roots mirrored below — symbolizing growth above and below.",suggestedAnimation:"float",suggestedInstruments:["woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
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
</svg>`},pa={id:"nautilus-spiral",name:"Nautilus Spiral",category:"nature",description:"A golden ratio spiral — the mathematical beauty found in nautilus shells.",suggestedAnimation:"spin",suggestedInstruments:["harp"],svgContent:(()=>{const e=[],n=(1+Math.sqrt(5))/2,s=300;for(let i=0;i<=s;i++){const r=i/s*4*Math.PI,a=3*Math.pow(n,r/(2*Math.PI));if(a>90)break;const c=105+a*Math.cos(r),l=105+a*Math.sin(r);e.push(`${c.toFixed(1)},${l.toFixed(1)}`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  <polyline points="${e.join(" ")}" stroke-linejoin="round"/>
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
</svg>`})()},fa={id:"snowflake",name:"Snowflake",category:"nature",description:"A six-fold symmetry crystal pattern — the fractal beauty of ice.",suggestedAnimation:"float",suggestedInstruments:["bells"],svgContent:(()=>{const e=[];for(let n=0;n<6;n++){const s=(n*60-90)*Math.PI/180,i=100+80*Math.cos(s),r=100+80*Math.sin(s);e.push(`<line x1="100" y1="100" x2="${i.toFixed(1)}" y2="${r.toFixed(1)}"/>`);for(const a of[.35,.6,.8]){const c=100+80*a*Math.cos(s),l=100+80*a*Math.sin(s),u=22*(1-a+.2);for(const h of[-1,1]){const d=s+h*(Math.PI/3),p=c+u*Math.cos(d),f=l+u*Math.sin(d);e.push(`<line x1="${c.toFixed(1)}" y1="${l.toFixed(1)}" x2="${p.toFixed(1)}" y2="${f.toFixed(1)}"/>`)}}}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${e.join(`
  `)}
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`})()},ma={id:"wave-form",name:"Wave Form",category:"nature",description:"Undulating wave pattern enclosed within a circle — the rhythm of water and sound.",suggestedAnimation:"float",suggestedInstruments:["pad","strings"],svgContent:(()=>{const o=[];for(let t=-3;t<=3;t++){const e=[],n=100+t*18;for(let s=10;s<=190;s+=2){const i=n+8*Math.sin((s-10)*Math.PI/30);e.push(`${s},${i.toFixed(1)}`)}o.push(`<polyline points="${e.join(" ")}" opacity="${1-Math.abs(t)*.15}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <clipPath id="wc"><circle cx="100" cy="100" r="88"/></clipPath>
  <g clip-path="url(#wc)">
    ${o.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="88" stroke-width="1.5"/>
</svg>`})()},ga={id:"mountain-echo",name:"Mountain Echo",category:"nature",description:"Layered mountain ridges — receding peaks creating depth and perspective.",suggestedAnimation:"float",suggestedInstruments:["pad","woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
  <polyline points="15,160 50,90 75,120 100,60 125,110 155,75 185,160" opacity="1"/>
  <polyline points="15,165 45,110 70,135 100,85 130,125 160,100 185,165" opacity="0.7"/>
  <polyline points="15,170 55,125 80,145 100,110 125,140 150,120 185,170" opacity="0.5"/>
  <polyline points="15,175 60,140 85,155 100,135 120,150 145,140 185,175" opacity="0.35"/>
  <polyline points="15,180 65,155 90,165 100,155 115,162 140,155 185,180" opacity="0.2"/>
</svg>`},_a={id:"concentric-rings",name:"Concentric Rings",category:"abstract",description:"Evenly spaced ripple rings emanating from center — pure vibration.",suggestedAnimation:"breathe",suggestedInstruments:["bass"],svgContent:(()=>{const o=[];for(let t=1;t<=10;t++){const e=t*9;o.push(`<circle cx="100" cy="100" r="${e}" opacity="${1-(t-1)*.08}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${o.join(`
  `)}
</svg>`})()},ya={id:"spiral-galaxy",name:"Spiral Galaxy",category:"abstract",description:"Logarithmic spiral arms — the mathematical curves found in galaxies.",suggestedAnimation:"spin",suggestedInstruments:["synth","pad"],svgContent:(()=>{const o=[];for(let t=0;t<4;t++){const e=[],n=t*Math.PI/2;for(let s=0;s<=100;s++){const i=s/100*3*Math.PI,r=5+25*(i/Math.PI);if(r>88)break;const a=100+r*Math.cos(i+n),c=100+r*Math.sin(i+n);e.push(`${a.toFixed(1)},${c.toFixed(1)}`)}o.push(`<polyline points="${e.join(" ")}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},va={id:"tessellation",name:"Tessellation",category:"abstract",description:"Interlocking hexagonal shapes — the perfect tiling of a plane.",suggestedAnimation:"none",suggestedInstruments:["pluck","marimba"],svgContent:(()=>{const o=[],n=20*Math.sqrt(3);for(let s=-3;s<=3;s++)for(let i=-3;i<=3;i++){const r=100+i*30,a=100+s*n+(i%2!==0?n/2:0);if(Math.hypot(r-100,a-100)>95)continue;const c=[];for(let l=0;l<6;l++){const u=(l*60+30)*Math.PI/180;c.push(`${(r+20*Math.cos(u)).toFixed(1)},${(a+20*Math.sin(u)).toFixed(1)}`)}o.push(`<polygon points="${c.join(" ")}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <clipPath id="tc"><circle cx="100" cy="100" r="90"/></clipPath>
  <g clip-path="url(#tc)">
    ${o.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="90" stroke-width="1.2"/>
</svg>`})()},ba={id:"moire-pattern",name:"Moire Pattern",category:"abstract",description:"Overlapping rotated line grids creating an optical interference pattern.",suggestedAnimation:"spin",suggestedInstruments:["synth","lead"],svgContent:(()=>{const o=[];for(let n=10;n<=190;n+=8)o.push(`<line x1="${n}" y1="10" x2="${n}" y2="190" opacity="0.5"/>`);const t=Math.cos(30*Math.PI/180),e=Math.sin(30*Math.PI/180);for(let n=-15;n<=15;n++){const s=n*8,i=100+s*t- -90*e,r=100+s*e+-90*t,a=100+s*t-90*e,c=100+s*e+90*t;o.push(`<line x1="${i.toFixed(1)}" y1="${r.toFixed(1)}" x2="${a.toFixed(1)}" y2="${c.toFixed(1)}" opacity="0.5"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.6">
  <clipPath id="mc"><circle cx="100" cy="100" r="88"/></clipPath>
  <g clip-path="url(#mc)">
    ${o.join(`
    `)}
  </g>
  <circle cx="100" cy="100" r="88" stroke-width="1.2"/>
</svg>`})()},xa={id:"voronoi-cells",name:"Voronoi Cells",category:"abstract",description:"Organic cell-like boundaries — the natural partitioning pattern of space.",suggestedAnimation:"breathe",suggestedInstruments:["pad","pluck"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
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
</svg>`},wa={id:"supernova",name:"Supernova",category:"cosmic",description:"Radiating lines with central burst — the explosive death and rebirth of a star.",suggestedAnimation:"breathe",suggestedInstruments:["lead"],svgContent:(()=>{const o=[];for(let t=0;t<24;t++){const e=t*15*Math.PI/180,n=t%3===0?85:t%3===1?65:50,s=100+n*Math.cos(e),i=100+n*Math.sin(e);o.push(`<line x1="100" y1="100" x2="${s.toFixed(1)}" y2="${i.toFixed(1)}" opacity="${t%3===0?1:.6}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="15" stroke-width="1.5"/>
  <circle cx="100" cy="100" r="8" fill="currentColor" opacity="0.7"/>
  <circle cx="100" cy="100" r="25" stroke-width="0.6" stroke-dasharray="2,3"/>
</svg>`})()},Ta={id:"nebula-cloud",name:"Nebula Cloud",category:"cosmic",description:"Wispy curved forms — the ethereal clouds of gas and dust between stars.",suggestedAnimation:"float",suggestedInstruments:["pad","strings"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  <path d="M30,100 Q50,60 80,75 Q100,30 130,65 Q160,40 170,80 Q190,100 170,125 Q180,160 140,150 Q120,180 90,155 Q60,175 45,140 Q15,140 30,100 Z" stroke-width="1.2"/>
  <path d="M50,100 Q65,80 85,88 Q95,60 115,78 Q135,55 148,85 Q165,95 150,115 Q160,140 130,132 Q115,155 95,138 Q75,152 60,128 Q38,125 50,100 Z" opacity="0.6"/>
  <path d="M70,100 Q80,88 95,92 Q100,78 112,88 Q125,75 132,95 Q145,100 135,112 Q140,128 122,122 Q112,138 98,125 Q85,135 78,118 Q65,115 70,100 Z" opacity="0.35"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},Ca={id:"orbital-paths",name:"Orbital Paths",category:"cosmic",description:"Nested elliptical orbits — planetary paths dancing around a central star.",suggestedAnimation:"orbit",suggestedInstruments:["pad"],svgContent:(()=>{const o=[],t=[0,30,60,90,120,150],e=[[85,40],[72,35],[60,30],[48,24],[36,18],[24,12]];for(let n=0;n<6;n++)o.push(`<ellipse cx="100" cy="100" rx="${e[n][0]}" ry="${e[n][1]}" transform="rotate(${t[n]} 100 100)" opacity="${1-n*.1}"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},ka={id:"constellation",name:"Constellation",category:"cosmic",description:"Dots connected by lines — stars linked into mythical patterns across the sky.",suggestedAnimation:"float",suggestedInstruments:["bells","harp"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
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
</svg>`},Ea={id:"sound-wave",name:"Sound Wave",category:"musical",description:"Audio waveform arranged in a circle — sound made visible.",suggestedAnimation:"breathe",suggestedInstruments:["synth","lead","brass"],svgContent:(()=>{const o=[];for(let e=0;e<64;e++){const n=e/64*2*Math.PI-Math.PI/2,s=12+18*Math.abs(Math.sin(e*.4))*Math.abs(Math.cos(e*.15)),i=45-s/2,r=45+s/2,a=100+i*Math.cos(n),c=100+i*Math.sin(n),l=100+r*Math.cos(n),u=100+r*Math.sin(n);o.push(`<line x1="${a.toFixed(1)}" y1="${c.toFixed(1)}" x2="${l.toFixed(1)}" y2="${u.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
</svg>`})()},Sa={id:"vinyl-grooves",name:"Vinyl Grooves",category:"musical",description:"Concentric record grooves with a tonearm line — music etched in vinyl.",suggestedAnimation:"spin",suggestedInstruments:["bass","pluck"],svgContent:(()=>{const o=[];for(let t=1;t<=12;t++){const e=15+t*6;o.push(`<circle cx="100" cy="100" r="${e}" opacity="${.3+t/12*.5}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="100" cy="100" r="90" stroke-width="1.5"/>
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="10" stroke-width="1.2"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
  <line x1="100" y1="100" x2="170" y2="30" stroke-width="1.5" opacity="0.7"/>
  <circle cx="170" cy="30" r="4" fill="currentColor" opacity="0.7"/>
</svg>`})()},Aa={id:"geometric-flames",name:"Geometric Flames",category:"musical",description:"A ring of stylized flame shapes — rhythm and fire intertwined.",suggestedAnimation:"breathe",suggestedInstruments:["drums"],svgContent:(()=>{const o=[];for(let e=0;e<12;e++){const n=e/12*2*Math.PI-Math.PI/2,s=1/12*Math.PI*.6,i=40,r=82,a=100+i*Math.cos(n-s),c=100+i*Math.sin(n-s),l=100+i*Math.cos(n+s),u=100+i*Math.sin(n+s),h=100+r*Math.cos(n),d=100+r*Math.sin(n),p=(i+r)/2,f=100+p*Math.cos(n-s*.5),g=100+p*Math.sin(n-s*.5),m=100+p*Math.cos(n+s*.5),y=100+p*Math.sin(n+s*.5);o.push(`<path d="M${a.toFixed(1)},${c.toFixed(1)} Q${f.toFixed(1)},${g.toFixed(1)} ${h.toFixed(1)},${d.toFixed(1)} Q${m.toFixed(1)},${y.toFixed(1)} ${l.toFixed(1)},${u.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="40" stroke-width="0.8"/>
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},Ma={id:"frequency-spectrum",name:"Frequency Spectrum",category:"musical",description:"Radial frequency analysis bars — the visual fingerprint of sound.",suggestedAnimation:"breathe",suggestedInstruments:["marimba"],svgContent:(()=>{const o=[];for(let n=0;n<48;n++){const s=n/48*2*Math.PI-Math.PI/2,i=15+40*Math.abs(Math.sin(n*.7)*Math.cos(n*.3)+.3*Math.sin(n*1.5)),r=30+Math.min(i,55),a=100+30*Math.cos(s),c=100+30*Math.sin(s),l=100+r*Math.cos(s),u=100+r*Math.sin(s);o.push(`<line x1="${a.toFixed(1)}" y1="${c.toFixed(1)}" x2="${l.toFixed(1)}" y2="${u.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2">
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="30" stroke-width="1" fill="none"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`})()},Ia={id:"circuit-board",name:"Circuit Board",category:"electronic",description:"Grid lines with right-angle connections and junction dots — digital circuitry.",suggestedAnimation:"none",suggestedInstruments:["synth","bass"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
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
</svg>`},Ra={id:"waveform-oscilloscope",name:"Waveform Oscilloscope",category:"electronic",description:"Overlapping sine, square, and sawtooth waves in a rounded display — oscilloscope readout.",suggestedAnimation:"breathe",suggestedInstruments:["lead","synth"],svgContent:(()=>{const o=[],t=[];for(let s=20;s<=180;s+=2){const i=80+25*Math.sin((s-20)*Math.PI/40);t.push(`${s},${i.toFixed(1)}`)}o.push(`<polyline points="${t.join(" ")}" opacity="0.9"/>`);const e=[];for(let s=20;s<=180;s++){const i=(s-20)/40*Math.PI,r=100+20*(Math.sin(i)>=0?1:-1);e.push(`${s},${r}`)}o.push(`<polyline points="${e.join(" ")}" opacity="0.6"/>`);const n=[];for(let s=20;s<=180;s++){const r=120+20*(2*((s-20)%40/40)-1);n.push(`${s},${r.toFixed(1)}`)}return o.push(`<polyline points="${n.join(" ")}" opacity="0.45"/>`),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <rect x="15" y="25" width="170" height="150" rx="12" stroke-width="1.5"/>
  ${o.join(`
  `)}
</svg>`})()},Pa={id:"dj-turntable",name:"DJ Turntable",category:"electronic",description:"Concentric circles with a tonearm line — vinyl DJ platter.",suggestedAnimation:"spin",suggestedInstruments:["drums","bass"],svgContent:(()=>{const o=[];for(let t=1;t<=8;t++)o.push(`<circle cx="95" cy="100" r="${t*10}" opacity="${.2+t*.07}"/>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="0.8">
  <circle cx="95" cy="100" r="88" stroke-width="1.5"/>
  ${o.join(`
  `)}
  <circle cx="95" cy="100" r="8" stroke-width="1.2"/>
  <circle cx="95" cy="100" r="2.5" fill="currentColor"/>
  <line x1="95" y1="100" x2="172" y2="35" stroke-width="2"/>
  <line x1="172" y1="35" x2="180" y2="25" stroke-width="2.5"/>
  <circle cx="180" cy="25" r="4" fill="currentColor" opacity="0.7"/>
</svg>`})()},Na={id:"equalizer-bars",name:"Equalizer Bars",category:"electronic",description:"Vertical bars of varying heights in an arc — graphic equalizer display.",suggestedAnimation:"breathe",suggestedInstruments:["drums","synth"],svgContent:(()=>{const o=[],e=[30,50,70,85,95,80,65,90,75,60,85,70,55,45,35,25];for(let n=0;n<16;n++){const s=25+n*10,i=e[n],r=160-i;o.push(`<rect x="${s}" y="${r}" width="6" height="${i}" rx="1" opacity="${.5+i/95*.5}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="currentColor" stroke="none">
  <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" stroke-width="0.6" opacity="0.3"/>
  ${o.join(`
  `)}
</svg>`})()},Da={id:"celtic-knot",name:"Celtic Knot",category:"world",description:"Interlocking braided loop with no beginning or end — eternal Celtic knotwork.",suggestedAnimation:"breathe",suggestedInstruments:["harp","woodwind"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2.5">
  <path d="M100,30 C140,30 170,55 170,85 C170,115 145,130 120,115 C95,100 85,80 100,60 C115,40 140,50 140,70 C140,90 120,100 100,90 C80,80 75,55 100,40" stroke-width="2"/>
  <path d="M100,170 C60,170 30,145 30,115 C30,85 55,70 80,85 C105,100 115,120 100,140 C85,160 60,150 60,130 C60,110 80,100 100,110 C120,120 125,145 100,160" stroke-width="2"/>
  <path d="M100,30 C60,30 30,55 30,85 C30,100 40,112 55,115"/>
  <path d="M100,170 C140,170 170,145 170,115 C170,100 160,88 145,85"/>
  <circle cx="100" cy="100" r="3" fill="currentColor"/>
</svg>`},Fa={id:"zen-enso",name:"Zen Enso",category:"world",description:"Single incomplete brushstroke circle — the Zen symbol of enlightenment and the void.",suggestedAnimation:"breathe",suggestedInstruments:["bells","pad"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor">
  <path d="M155,60 C185,90 185,140 150,165 C115,190 65,185 40,155 C15,125 15,75 45,45 C75,15 125,15 150,40" stroke-width="8" stroke-linecap="round" opacity="0.85"/>
  <path d="M150,40 C152,42 154,45 155,48" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
  <circle cx="100" cy="100" r="2" fill="currentColor" opacity="0.4"/>
</svg>`},Oa={id:"african-mask",name:"African Mask",category:"world",description:"Geometric symmetric face pattern — stylized traditional African mask.",suggestedAnimation:"float",suggestedInstruments:["drums","marimba"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.5">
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
</svg>`},Ba={id:"mandala-lotus-eight",name:"Eight-Fold Lotus",category:"world",description:"Eight-fold symmetric mandala — distinct from lotus-mandala with sharper pointed petals.",suggestedAnimation:"spin",suggestedInstruments:["strings","bells"],svgContent:(()=>{const o=[];for(let t=0;t<8;t++){const e=t*45*Math.PI/180,n=80,s=18,i=e-s*Math.PI/180/2,r=e+s*Math.PI/180/2,a=100+25*Math.cos(i),c=100+25*Math.sin(i),l=100+25*Math.cos(r),u=100+25*Math.sin(r),h=100+n*Math.cos(e),d=100+n*Math.sin(e),p=100+55*Math.cos(e-.15),f=100+55*Math.sin(e-.15),g=100+55*Math.cos(e+.15),m=100+55*Math.sin(e+.15);o.push(`<path d="M${a.toFixed(1)},${c.toFixed(1)} Q${p.toFixed(1)},${f.toFixed(1)} ${h.toFixed(1)},${d.toFixed(1)} Q${g.toFixed(1)},${m.toFixed(1)} ${l.toFixed(1)},${u.toFixed(1)}"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">
  <circle cx="100" cy="100" r="90" stroke-width="0.6" opacity="0.3"/>
  <circle cx="100" cy="100" r="25"/>
  ${o.join(`
  `)}
  <circle cx="100" cy="100" r="5" fill="currentColor"/>
</svg>`})()},La={id:"single-circle",name:"Single Circle",category:"minimalist",description:"One circle and a center dot — pure minimal form.",suggestedAnimation:"breathe",suggestedInstruments:["piano"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2">
  <circle cx="100" cy="100" r="70"/>
  <circle cx="100" cy="100" r="4" fill="currentColor"/>
</svg>`},Va={id:"three-lines",name:"Three Lines",category:"minimalist",description:"Three parallel horizontal lines — minimal and grounded.",suggestedAnimation:"float",suggestedInstruments:["bass"],svgContent:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2.5">
  <line x1="40" y1="80" x2="160" y2="80"/>
  <line x1="40" y1="100" x2="160" y2="100"/>
  <line x1="40" y1="120" x2="160" y2="120"/>
</svg>`},qa={id:"dot-matrix",name:"Dot Matrix",category:"minimalist",description:"5x5 grid of dots — digital minimalism.",suggestedAnimation:"none",suggestedInstruments:["pluck","marimba"],svgContent:(()=>{const o=[];for(let t=0;t<5;t++)for(let e=0;e<5;e++){const n=55+e*22.5,s=55+t*22.5,i=t===2&&e===2?5:3.5;o.push(`<circle cx="${n}" cy="${s}" r="${i}" fill="currentColor"/>`)}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1">
  ${o.join(`
  `)}
</svg>`})()},za=[ia,oa,ra,aa,ca,la,ua,ha,da,pa,fa,ma,ga,_a,ya,va,ba,xa,wa,Ta,Ca,ka,Ea,Sa,Aa,Ma,Ia,Ra,Pa,Na,Da,Fa,Oa,Ba,La,Va,qa];new Map(za.map(o=>[o.id,o]));const Us=[{id:"cosmic",name:"Cosmic",description:"Deep blues, purples, and golds. The default cosmic palette.",palette:[{position:0,color:[.035,.045,.16]},{position:.2,color:[.08,.2,.6]},{position:.35,color:[.35,.15,.55]},{position:.55,color:[.85,.7,.22]},{position:.75,color:[1,1,1]},{position:1,color:[.035,.045,.16]}],interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2],suggestedGenres:["classical","ambient","electronic"],suggestedInstruments:["piano","strings","synth","pad"],suggestedModes:["major","minor"],tempoRange:[60,180]},{id:"warm-jazz",name:"Warm Jazz",description:"Ambers, deep reds, and warm golds. Rich warm tones for intimate performances.",palette:[{position:0,color:[.12,.04,.02]},{position:.2,color:[.45,.12,.05]},{position:.35,color:[.7,.25,.08]},{position:.55,color:[.9,.6,.15]},{position:.75,color:[1,.85,.4]},{position:1,color:[.12,.04,.02]}],interiorColor:[.06,.02,.01],glowColor:[.25,.1,.04],suggestedGenres:["jazz","blues","soul"],suggestedInstruments:["piano","bass","brass","woodwind"],suggestedModes:["major","minor"],tempoRange:[60,100]},{id:"neon-electric",name:"Neon Electric",description:"Hot pinks, electric blues, and cyber greens. Bright saturated energy.",palette:[{position:0,color:[.02,.01,.08]},{position:.2,color:[.9,.05,.5]},{position:.35,color:[.1,.4,.95]},{position:.55,color:[0,.9,.5]},{position:.75,color:[1,1,.2]},{position:1,color:[.02,.01,.08]}],interiorColor:[.01,.005,.04],glowColor:[.3,.05,.2],suggestedGenres:["electronic","synthwave","techno"],suggestedInstruments:["synth","lead","drums","bass"],suggestedModes:["minor"],tempoRange:[120,180]},{id:"earth-ambient",name:"Earth Ambient",description:"Forest greens, clay browns, and misty grays. Natural and grounding.",palette:[{position:0,color:[.05,.06,.04]},{position:.2,color:[.15,.25,.1]},{position:.35,color:[.35,.3,.15]},{position:.55,color:[.2,.45,.18]},{position:.75,color:[.6,.55,.45]},{position:1,color:[.05,.06,.04]}],interiorColor:[.03,.03,.02],glowColor:[.08,.12,.05],suggestedGenres:["ambient","new-age","folk"],suggestedInstruments:["pad","strings","harp","woodwind"],suggestedModes:["major"],tempoRange:[50,90]},{id:"ocean-deep",name:"Ocean Deep",description:"Teals, deep navy, and bioluminescent greens. Mysterious underwater depths.",palette:[{position:0,color:[.01,.03,.08]},{position:.2,color:[.02,.1,.25]},{position:.35,color:[0,.3,.35]},{position:.55,color:[.05,.55,.45]},{position:.75,color:[.2,.8,.6]},{position:1,color:[.01,.03,.08]}],interiorColor:[.005,.015,.04],glowColor:[.02,.15,.12],suggestedGenres:["ambient","downtempo","experimental"],suggestedInstruments:["bass","pad","synth","strings"],suggestedModes:["minor"],tempoRange:[50,100]},{id:"fire-forge",name:"Fire Forge",description:"Reds, oranges, black, and white-hot. Intense volcanic energy.",palette:[{position:0,color:[.05,.01,0]},{position:.2,color:[.6,.05,0]},{position:.35,color:[.9,.3,0]},{position:.55,color:[1,.6,.1]},{position:.75,color:[1,.95,.8]},{position:1,color:[.05,.01,0]}],interiorColor:[.03,.005,0],glowColor:[.25,.05,0],suggestedGenres:["metal","industrial","drum-and-bass"],suggestedInstruments:["drums","brass","lead","synth"],suggestedModes:["minor"],tempoRange:[110,200]},{id:"aurora",name:"Aurora",description:"Greens, purples, soft pinks, and icy blues. Ethereal northern lights.",palette:[{position:0,color:[.02,.03,.06]},{position:.2,color:[.1,.5,.3]},{position:.35,color:[.3,.2,.6]},{position:.55,color:[.7,.4,.6]},{position:.75,color:[.5,.8,.9]},{position:1,color:[.02,.03,.06]}],interiorColor:[.01,.015,.03],glowColor:[.06,.15,.1],suggestedGenres:["ambient","classical","new-age"],suggestedInstruments:["bells","harp","strings","pad"],suggestedModes:["major"],tempoRange:[60,120]},{id:"midnight",name:"Midnight",description:"Near-blacks, deep indigos, and silver. Minimal dark palette.",palette:[{position:0,color:[.01,.01,.02]},{position:.2,color:[.03,.03,.08]},{position:.35,color:[.06,.05,.15]},{position:.55,color:[.12,.1,.25]},{position:.75,color:[.6,.6,.7]},{position:1,color:[.01,.01,.02]}],interiorColor:[.005,.005,.01],glowColor:[.04,.03,.08],suggestedGenres:["ambient","dark-ambient","minimal"],suggestedInstruments:["woodwind","pad","strings","piano"],suggestedModes:["minor"],tempoRange:[50,80]},{id:"sunrise",name:"Sunrise",description:"Soft pinks, peach, gold, and sky blue. Warm and optimistic dawn.",palette:[{position:0,color:[.08,.04,.06]},{position:.2,color:[.6,.25,.3]},{position:.35,color:[.9,.5,.3]},{position:.55,color:[1,.8,.35]},{position:.75,color:[.5,.7,.9]},{position:1,color:[.08,.04,.06]}],interiorColor:[.04,.02,.03],glowColor:[.2,.1,.08],suggestedGenres:["classical","folk","pop"],suggestedInstruments:["piano","harp","strings","bells"],suggestedModes:["major"],tempoRange:[80,120]},{id:"crystal",name:"Crystal",description:"Ice whites, light blues, and prismatic rainbows. Bright and clean.",palette:[{position:0,color:[.7,.75,.85]},{position:.2,color:[.4,.6,.9]},{position:.35,color:[.6,.3,.8]},{position:.55,color:[.3,.8,.7]},{position:.75,color:[.95,.95,1]},{position:1,color:[.7,.75,.85]}],interiorColor:[.15,.16,.2],glowColor:[.1,.12,.2],suggestedGenres:["classical","electronic","new-age"],suggestedInstruments:["bells","pluck","harp","piano"],suggestedModes:["major"],tempoRange:[80,140]},{id:"hip-hop-gold",name:"Hip-Hop Gold",description:"Blacks, gold, and royal purple. Bold and luxurious street energy.",palette:[{position:0,color:[.03,.02,.05]},{position:.2,color:[.15,.08,.25]},{position:.35,color:[.4,.3,.1]},{position:.55,color:[.85,.7,.15]},{position:.75,color:[1,.85,.3]},{position:1,color:[.03,.02,.05]}],interiorColor:[.015,.01,.025],glowColor:[.2,.15,.05],suggestedGenres:["hip-hop","rap","trap"],suggestedInstruments:["bass","drums","synth","lead"],suggestedModes:["minor"],tempoRange:[80,140]},{id:"world-spice",name:"World Spice",description:"Saffron, terracotta, and turquoise. Warm earthy tones of world music.",palette:[{position:0,color:[.1,.04,.02]},{position:.2,color:[.6,.25,.08]},{position:.35,color:[.85,.55,.1]},{position:.55,color:[.9,.75,.2]},{position:.75,color:[.15,.55,.55]},{position:1,color:[.1,.04,.02]}],interiorColor:[.05,.02,.01],glowColor:[.2,.1,.03],suggestedGenres:["world","folk","raga","latin"],suggestedInstruments:["marimba","harp","woodwind","drums"],suggestedModes:["major","minor"],tempoRange:[70,130]},{id:"punk-raw",name:"Punk Raw",description:"Stark red, black, and white flash. Raw aggressive energy.",palette:[{position:0,color:[.04,.02,.02]},{position:.2,color:[.5,.02,.02]},{position:.35,color:[.85,.05,.05]},{position:.55,color:[1,.15,.1]},{position:.75,color:[.95,.95,.95]},{position:1,color:[.04,.02,.02]}],interiorColor:[.02,.01,.01],glowColor:[.3,.02,.02],suggestedGenres:["punk","garage","noise-rock"],suggestedInstruments:["drums","bass","lead","brass"],suggestedModes:["minor"],tempoRange:[140,220]},{id:"gospel-light",name:"Gospel Light",description:"Warm whites, gold, and lavender. Uplifting spiritual radiance.",palette:[{position:0,color:[.15,.1,.12]},{position:.2,color:[.5,.35,.5]},{position:.35,color:[.8,.65,.3]},{position:.55,color:[1,.9,.5]},{position:.75,color:[.95,.92,.88]},{position:1,color:[.15,.1,.12]}],interiorColor:[.08,.05,.06],glowColor:[.2,.15,.1],suggestedGenres:["gospel","choir","spiritual"],suggestedInstruments:["organ","piano","strings","brass"],suggestedModes:["major"],tempoRange:[70,130]},{id:"vapor-wave",name:"Vaporwave",description:"Pastel pink, cyan, and soft purple. Dreamy retro-digital nostalgia.",palette:[{position:0,color:[.1,.05,.15]},{position:.2,color:[.6,.3,.65]},{position:.35,color:[.9,.5,.7]},{position:.55,color:[.4,.8,.85]},{position:.75,color:[.7,.6,.9]},{position:1,color:[.1,.05,.15]}],interiorColor:[.05,.025,.075],glowColor:[.2,.1,.2],suggestedGenres:["vaporwave","lo-fi","chillwave"],suggestedInstruments:["synth","pad","pluck","piano"],suggestedModes:["major","minor"],tempoRange:[70,110]},{id:"forest-night",name:"Forest Night",description:"Dark greens and bioluminescent accents. Mysterious nocturnal nature.",palette:[{position:0,color:[.01,.04,.02]},{position:.2,color:[.02,.1,.05]},{position:.35,color:[.05,.2,.1]},{position:.55,color:[.1,.35,.15]},{position:.75,color:[.2,.7,.4]},{position:1,color:[.01,.04,.02]}],interiorColor:[.005,.02,.01],glowColor:[.03,.1,.05],suggestedGenres:["dark-ambient","drone","meditation"],suggestedInstruments:["pad","woodwind","bells","strings"],suggestedModes:["minor"],tempoRange:[40,80]}],Io=new Map(Us.map(o=>[o.id,o]));function Ua(o,t,e){let n=Us[0],s=-1;for(const i of Us){let r=0;const a=o.filter(h=>i.suggestedInstruments.includes(h)),c=[4,3,2,1];for(let h=0;h<Math.min(a.length,c.length);h++)r+=c[h];o.includes(i.suggestedInstruments[0])&&(r+=2),i.suggestedModes.includes(t)&&(r+=3);const[l,u]=i.tempoRange;if(e>=l&&e<=u){const h=(l+u)/2,d=(u-l)/2,p=Math.abs(e-h);r+=2+(1-p/d)}else{const h=e<l?l-e:e-u;h<30&&(r+=Math.max(0,1-h/30))}r>s&&(s=r,n=i)}return n}function Os(o,t,e,n){switch(n){case"step":return o;case"linear":return o+(t-o)*e;case"exponential":{const s=Math.max(.001,o),i=Math.max(.001,t);return s*Math.pow(i/s,e)}case"smooth":{const s=e*e*(3-2*e);return o+(t-o)*s}default:return o+(t-o)*e}}function ja(o,t){const{keyframes:e}=o;if(e.length===0)return null;let n=t;if(e.length>=2&&o.loopMode&&o.loopMode!=="none"){const u=e[0].beat,h=e[e.length-1].beat,d=h-u;if(d>0&&t>h){const p=t-u;if(o.loopMode==="loop")n=u+p%d;else if(o.loopMode==="pingpong"){const f=p/d,g=Math.floor(f)%2===1,m=p%d;n=g?h-m:u+m}}}if(n<=e[0].beat)return{center:[...e[0].center],zoom:e[0].zoom};if(n>=e[e.length-1].beat){const u=e[e.length-1];return{center:[...u.center],zoom:u.zoom}}let s=0,i=e.length-1;for(;s<i-1;){const u=s+i>>1;e[u].beat<=n?s=u:i=u}const r=e[s],a=e[i],c=a.beat-r.beat;if(c<=0)return{center:[...r.center],zoom:r.zoom};const l=(n-r.beat)/c;return{center:[Os(r.center[0],a.center[0],l,a.curve),Os(r.center[1],a.center[1],l,a.curve)],zoom:Os(r.zoom,a.zoom,l,a.curve)}}const Wa={flashColor:[0,0,0],flashIntensity:0,rippleCenter:[.5,.5],rippleAmount:0,zoomMultiplier:1,lerpOverride:null},$a={crossfade:2,"hard-cut":.05,"zoom-punch":.5,"pull-back":1.5,"flash-white":.8,"flash-black":.8,"bloom-burst":1,ripple:1.5};class Ga{constructor(){_(this,"activeTransitions",[])}trigger(t,e){const n=e??$a[t];let s=0,i=[0,0,0],r=1,a=0,c=null;switch(t){case"crossfade":c=.08;break;case"hard-cut":c=1;break;case"zoom-punch":r=1.5;break;case"pull-back":r=.3;break;case"flash-white":i=[1,1,1],s=1;break;case"flash-black":i=[0,0,0],s=1;break;case"bloom-burst":i=[1,1,1],s=.5;break;case"ripple":a=1;break}this.activeTransitions.push({type:t,elapsed:0,duration:n,initialFlash:s,flashColor:i,initialZoom:r,initialRipple:a,initialLerp:c})}tick(t){if(this.activeTransitions.length===0)return{...Wa};let e=[0,0,0],n=0,s=[.5,.5],i=0,r=1,a=null;const c=[];for(let l=0;l<this.activeTransitions.length;l++){const u=this.activeTransitions[l];u.elapsed+=t;const h=Math.min(u.elapsed/u.duration,1);if(h>=1){c.push(l);continue}switch(u.type){case"crossfade":a=u.initialLerp*(1-h),a>.02||(a=null);break;case"hard-cut":a=u.initialLerp;break;case"zoom-punch":{const d=Math.exp(-h*6);r*=1+(u.initialZoom-1)*d;break}case"pull-back":{const d=h*h*(3-2*h);r*=u.initialZoom+(1-u.initialZoom)*d;break}case"flash-white":case"flash-black":{const d=Math.exp(-h*4),p=u.initialFlash*d;p>n&&(n=p,e=[...u.flashColor]);break}case"bloom-burst":{const d=Math.exp(-h*3.5),p=u.initialFlash*d;p>n&&(n=p,e=[...u.flashColor]);break}case"ripple":{const d=Math.exp(-h*3);i=Math.max(i,u.initialRipple*d),s=[.5,.5];break}}}for(let l=c.length-1;l>=0;l--)this.activeTransitions.splice(c[l],1);return{flashColor:e,flashIntensity:n,rippleCenter:s,rippleAmount:i,zoomMultiplier:r,lerpOverride:a}}}const Xa={C:0,G:1/12,D:2/12,A:3/12,E:4/12,B:5/12,"F#":6/12,Gb:6/12,Db:7/12,"C#":7/12,Ab:8/12,"G#":8/12,Eb:9/12,"D#":9/12,Bb:10/12,"A#":10/12,F:11/12},Hi=[[.035,.045,.16],[.08,.2,.6],[.35,.15,.55],[.85,.7,.22],[1,1,1],[.035,.045,.16]];function Et(o,t,e){return o+(t-o)*e}class Ha{constructor(){_(this,"currentParams",{center:[0,0],zoom:.35,maxIterations:200,colorShift:0,colorCycles:1.5,juliaC:[-.4,.6],time:0,palette:Hi.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});_(this,"targetParams",{...this.currentParams,center:[...this.currentParams.center],juliaC:[...this.currentParams.juliaC],palette:Hi.map(t=>[...t]),interiorColor:[.02,.03,.08],glowColor:[.12,.08,.2]});_(this,"beatPosition",0);_(this,"lerpFactor",.02);_(this,"agentInfluence",null);_(this,"manualTheme",null);_(this,"currentThemeId","cosmic");_(this,"visualizationMode","julia");_(this,"sections",[]);_(this,"currentSection",null);_(this,"sectionModeCallback",null);_(this,"postParams",{bloomIntensity:.15,vignetteStrength:.5,chromaticAmount:0,trailAmount:0,anamorphicStreak:0,flashColor:[0,0,0],flashIntensity:0,rippleCenter:[.5,.5],rippleAmount:0});_(this,"transitionEngine",new Ga);_(this,"energyCurve",[]);_(this,"cameraPath",null);_(this,"currentTension",0);_(this,"audioAnalysis",null);_(this,"beatKick",0);_(this,"audioZoomPulse",1);_(this,"audioColorSpeed",0);_(this,"audioJuliaSpeed",1)}setTheme(t){t==="auto"?this.manualTheme=null:this.manualTheme=t,this.applyTheme(t==="auto"?this.currentThemeId:t)}applyTheme(t){const e=Io.get(t);e&&(this.currentThemeId=t,this.targetParams.palette=e.palette.map(n=>[...n.color]),this.targetParams.interiorColor=[...e.interiorColor],this.targetParams.glowColor=[...e.glowColor])}setVisualizationMode(t){this.visualizationMode=t,this.applyModeDefaults(t)}getVisualizationMode(){return this.visualizationMode}updateSections(t){this.sections=t}onSectionModeChange(t){this.sectionModeCallback=t}getPostParams(){return this.postParams}triggerTransition(t,e){this.transitionEngine.trigger(t,e)}updateEnergyCurve(t){this.energyCurve=t}setCameraPath(t){this.cameraPath=t}getEnergyFromCurve(t){const e=this.energyCurve;if(e.length===0||t<e[0].beat)return-1;if(t>=e[e.length-1].beat)return e[e.length-1].energy;let n=0,s=e.length-1;for(;n<s-1;){const l=n+s>>1;e[l].beat<=t?n=l:s=l}const i=e[n],r=e[s],a=r.beat-i.beat;if(a<=0)return i.energy;const c=(t-i.beat)/a;switch(r.curve){case"step":return i.energy;case"linear":return i.energy+(r.energy-i.energy)*c;case"exponential":{const l=Math.max(.001,i.energy),u=Math.max(.001,r.energy);return l*Math.pow(u/l,c)}case"smooth":{const l=c*c*(3-2*c);return i.energy+(r.energy-i.energy)*l}default:return i.energy+(r.energy-i.energy)*c}}applyModeDefaults(t){switch(t){case"julia":case"mandelbrot":break;case"domain-warp":this.targetParams.zoom=.5,this.targetParams.colorCycles=2,this.targetParams.maxIterations=150;break;case"voronoi":this.targetParams.zoom=.4,this.targetParams.colorCycles=1,this.targetParams.maxIterations=100;break;case"flow-field":this.targetParams.zoom=.45,this.targetParams.colorCycles=1.5,this.targetParams.maxIterations=200;break;case"kaleidoscope":this.targetParams.zoom=.5,this.targetParams.colorCycles=2.5,this.targetParams.maxIterations=150;break;case"reaction-diffusion":this.targetParams.zoom=.5,this.targetParams.colorCycles=1.5,this.targetParams.maxIterations=100;break}}updateFromComposition(t){const e=this.getActiveNotes(t);if(e.length===0)this.targetParams.center=[0,0],this.targetParams.zoom=.35,this.targetParams.maxIterations=200,this.targetParams.colorCycles=1.5;else{const a=(e.reduce((y,T)=>y+T.pitch,0)/e.length-64)/64*1.5,c=e.map(y=>y.pitch),u=-.5+(Math.max(...c)-Math.min(...c))/127*.5,d=.5+new Set(e.map(y=>y.pitch%12)).size*.15,p=e.reduce((y,T)=>y+T.velocity,0)/e.length,f=Math.round(80+p/127*220),m=.45/(1+e.length*.01);this.targetParams.center=[u,a],this.targetParams.zoom=m,this.targetParams.maxIterations=f,this.targetParams.colorCycles=d}const n=t.metadata.key.root,s=Xa[n]??0,i=t.metadata.key.mode;if(this.targetParams.colorShift=s+(i==="minor"?.1:0),!this.manualTheme){const r=t.tracks.map(l=>l.instrument),a=t.metadata.tempo,c=Ua(r,i,a);c.id!==this.currentThemeId&&this.applyTheme(c.id)}}updateBeat(t){this.beatPosition=t;const e=this.sections.find(n=>t>=n.startBeat&&t<=n.endBeat)??null;e!==this.currentSection&&(this.currentSection=e,e?(this.lerpFactor=.05,e.transitionIn&&this.transitionEngine.trigger(e.transitionIn),e.visualMode&&(this.visualizationMode=e.visualMode,this.applyModeDefaults(e.visualMode),this.sectionModeCallback&&this.sectionModeCallback(e.visualMode)),e.visualTheme&&this.applyTheme(e.visualTheme)):this.lerpFactor=.02)}applyAgentInfluence(t){this.agentInfluence=t}applyAudioAnalysis(t){this.audioAnalysis=t,this.audioZoomPulse=1+t.bass*.15,this.audioJuliaSpeed=1+t.mid*2,this.audioColorSpeed=t.high*.02,t.isBeat&&(this.beatKick=Math.max(this.beatKick,.08*t.beatStrength))}resetPlaybackState(){this.beatPosition=0,this.currentSection=null,this.lerpFactor=.02,this.beatKick=0,this.audioZoomPulse=1,this.audioColorSpeed=0,this.audioJuliaSpeed=1,this.audioAnalysis=null,this.currentTension=0}getCurrentThemeId(){return this.currentThemeId}tick(t=.016){var l,u,h,d;const e=this.transitionEngine.tick(t),n=e.lerpOverride!==null?e.lerpOverride:this.lerpFactor;if(this.currentParams.center=[Et(this.currentParams.center[0],this.targetParams.center[0],n),Et(this.currentParams.center[1],this.targetParams.center[1],n)],this.currentParams.zoom=Et(this.currentParams.zoom,this.targetParams.zoom,n),this.cameraPath){const p=ja(this.cameraPath,this.beatPosition);if(p&&(this.currentParams.center=p.center,this.currentParams.zoom=p.zoom,this.cameraPath.audioModulation&&this.audioAnalysis)){const f=this.cameraPath.audioModulation;if(f.bassSway>0){const g=this.audioAnalysis.bass*f.bassSway*.1;this.currentParams.center[0]+=g*Math.sin(this.beatPosition*.1),this.currentParams.center[1]+=g*Math.cos(this.beatPosition*.1)}if(f.centroidDrift>0){const g=(this.audioAnalysis.spectralCentroid-.5)*f.centroidDrift*.05;this.currentParams.center[0]+=g,this.currentParams.center[1]+=g*.7}f.beatPulseZoom>0&&this.audioAnalysis.isBeat&&(this.beatKick=Math.max(this.beatKick,f.beatPulseZoom*.1*this.audioAnalysis.beatStrength))}}this.agentInfluence&&(this.currentParams.zoom*=this.agentInfluence.zoomMultiplier),this.currentParams.zoom*=this.audioZoomPulse*(1+this.beatKick),this.beatKick*=.85;const s=(((l=this.audioAnalysis)==null?void 0:l.rms)??0)*30;if(this.currentParams.maxIterations=Math.min(500,Math.round(Et(this.currentParams.maxIterations,this.targetParams.maxIterations,n)+s)),this.currentParams.colorShift=Et(this.currentParams.colorShift,this.targetParams.colorShift,n),this.agentInfluence&&(this.currentParams.colorShift+=this.agentInfluence.colorShiftDelta),this.currentParams.colorShift+=this.audioColorSpeed,this.audioAnalysis&&(this.currentParams.colorShift+=(this.audioAnalysis.spectralCentroid-.5)*.01),this.currentParams.colorShift=(this.currentParams.colorShift%1+1)%1,this.currentParams.colorCycles=Et(this.currentParams.colorCycles,this.targetParams.colorCycles,n),this.currentParams.palette&&this.targetParams.palette)for(let p=0;p<6;p++)for(let f=0;f<3;f++)this.currentParams.palette[p][f]=Et(this.currentParams.palette[p][f],this.targetParams.palette[p][f],n);if(this.currentParams.interiorColor&&this.targetParams.interiorColor)for(let p=0;p<3;p++)this.currentParams.interiorColor[p]=Et(this.currentParams.interiorColor[p],this.targetParams.interiorColor[p],n);if(this.currentParams.glowColor&&this.targetParams.glowColor)for(let p=0;p<3;p++)this.currentParams.glowColor[p]=Et(this.currentParams.glowColor[p],this.targetParams.glowColor[p],n);const i=.03*this.audioJuliaSpeed;switch(this.visualizationMode){case"julia":case"mandelbrot":this.currentParams.juliaC=[.7885*Math.sin(this.beatPosition*i),.7885*Math.cos(this.beatPosition*i*.7)];break;case"domain-warp":case"kaleidoscope":this.currentParams.juliaC=[.3+.2*Math.sin(this.beatPosition*i),.3+.2*Math.cos(this.beatPosition*i)];break;case"flow-field":this.currentParams.juliaC=[.5*Math.sin(this.beatPosition*i*.3),.5*Math.cos(this.beatPosition*i*.3)];break;case"voronoi":this.currentParams.juliaC=[Math.sin(this.beatPosition*i*.5),Math.cos(this.beatPosition*i*.5)];break;case"reaction-diffusion":this.currentParams.juliaC=[.04+.02*Math.sin(this.beatPosition*i*.2),.06+.005*Math.cos(this.beatPosition*i*.15)];break}if(this.agentInfluence&&(this.currentParams.juliaC[0]+=this.agentInfluence.juliaCDelta[0],this.currentParams.juliaC[1]+=this.agentInfluence.juliaCDelta[1]),this.energyCurve.length>=2){const p=this.getEnergyFromCurve(this.beatPosition),f=this.getEnergyFromCurve(this.beatPosition-2);if(p>=0&&f>=0){const g=p-f;this.currentTension=p*.5+Math.max(0,g)*2,this.currentTension=Math.min(1,Math.max(0,this.currentTension))}}const r=1+this.currentTension*.3;this.currentParams.juliaC[0]*=r,this.currentParams.juliaC[1]*=r,this.currentParams.audioBass=((u=this.audioAnalysis)==null?void 0:u.bass)??0,this.currentParams.audioEnergy=((h=this.audioAnalysis)==null?void 0:h.rms)??0;const a=this.getEnergyFromCurve(this.beatPosition),c=a>=0?a:((d=this.currentSection)==null?void 0:d.energyLevel)??.15;if(this.postParams.bloomIntensity=Et(.15,.6,c),this.postParams.vignetteStrength=Et(.5,.3,c),this.postParams.chromaticAmount=Et(0,.006,c),this.postParams.vignetteStrength+=this.currentTension*.1,this.postParams.chromaticAmount+=this.currentTension*.002,this.postParams.flashColor=e.flashColor,this.postParams.flashIntensity=e.flashIntensity,this.postParams.rippleCenter=e.rippleCenter,this.postParams.rippleAmount=e.rippleAmount,this.currentParams.zoom*=e.zoomMultiplier,this.postParams.trailAmount=c<.3?Et(0,.6,1-c/.3):0,this.postParams.anamorphicStreak=c>.5?Et(0,.4,(c-.5)*2):0,this.currentSection){const p=this.currentSection.energyLevel;this.currentParams.zoom+=this.targetParams.zoom*(p*.15),this.currentParams.colorCycles=Math.min(4,this.currentParams.colorCycles*Et(1,1.3,p)),this.currentParams.maxIterations=Math.min(500,Math.round(this.currentParams.maxIterations*Et(1,1.2,p)))}return this.currentParams.time+=t,this.currentParams}getActiveNotes(t){const e=[];for(const n of t.tracks)n.muted||e.push(...n.notes);return e}}class Ya{constructor(t="ws://localhost:9900"){_(this,"ws",null);_(this,"composition",null);_(this,"reconnectTimer",null);_(this,"stateListeners",[]);_(this,"playbackListeners",[]);_(this,"connectionListeners",[]);_(this,"compositionListListeners",[]);_(this,"agentVisualsListeners",[]);_(this,"themeListeners",[]);_(this,"visualizationModeListeners",[]);_(this,"blueprintListeners",[]);_(this,"cameraPathListeners",[]);_(this,"layerSetupListeners",[]);_(this,"transitionTriggerListeners",[]);_(this,"url");this.url=t,this.connect()}connect(){try{this.ws=new WebSocket(this.url),this.ws.onopen=()=>{this.notifyConnection(!0),this.send({type:"list_compositions"}),this.reconnectTimer&&(clearTimeout(this.reconnectTimer),this.reconnectTimer=null)},this.ws.onmessage=t=>{try{const e=JSON.parse(t.data);this.handleMessage(e)}catch(e){console.error("[state] Error handling message:",e)}},this.ws.onclose=()=>{this.notifyConnection(!1),this.scheduleReconnect()},this.ws.onerror=()=>{var t;(t=this.ws)==null||t.close()}}catch{this.scheduleReconnect()}}scheduleReconnect(){this.reconnectTimer||(this.reconnectTimer=setTimeout(()=>{this.reconnectTimer=null,this.connect()},2e3))}handleMessage(t){switch(t.type){case"state_update":this.composition=t.composition,this.stateListeners.forEach(e=>e(t.composition));break;case"playback_command":this.playbackListeners.forEach(e=>e(t.command));break;case"beat_position":break;case"composition_list":this.compositionListListeners.forEach(e=>e(t.compositions));break;case"agent_visuals_update":this.agentVisualsListeners.forEach(e=>e(t.visuals));break;case"theme_update":this.themeListeners.forEach(e=>e(t.themeId));break;case"visualization_mode":this.visualizationModeListeners.forEach(e=>e(t.mode));break;case"blueprint_update":this.blueprintListeners.forEach(e=>e(t.blueprint));break;case"camera_path_update":this.cameraPathListeners.forEach(e=>e(t.cameraPath));break;case"layer_setup_update":this.layerSetupListeners.forEach(e=>e(t.layerSetup));break;case"transition_trigger":this.transitionTriggerListeners.forEach(e=>e(t.transitionType,t.duration));break}}notifyConnection(t){this.connectionListeners.forEach(e=>e(t))}getComposition(){return this.composition}isConnected(){var t;return((t=this.ws)==null?void 0:t.readyState)===WebSocket.OPEN}onStateUpdate(t){this.stateListeners.push(t)}onPlaybackCommand(t){this.playbackListeners.push(t)}onConnectionChange(t){this.connectionListeners.push(t)}onCompositionList(t){this.compositionListListeners.push(t)}onAgentVisualsUpdate(t){this.agentVisualsListeners.push(t)}onThemeUpdate(t){this.themeListeners.push(t)}onVisualizationModeUpdate(t){this.visualizationModeListeners.push(t)}onBlueprintUpdate(t){this.blueprintListeners.push(t)}onCameraPathUpdate(t){this.cameraPathListeners.push(t)}onLayerSetupUpdate(t){this.layerSetupListeners.push(t)}onTransitionTrigger(t){this.transitionTriggerListeners.push(t)}send(t){var e;((e=this.ws)==null?void 0:e.readyState)===WebSocket.OPEN&&this.ws.send(JSON.stringify(t))}destroy(){var t;this.reconnectTimer&&clearTimeout(this.reconnectTimer),(t=this.ws)==null||t.close(),this.stateListeners=[],this.playbackListeners=[],this.connectionListeners=[],this.compositionListListeners=[],this.agentVisualsListeners=[],this.themeListeners=[],this.visualizationModeListeners=[],this.blueprintListeners=[],this.cameraPathListeners=[],this.layerSetupListeners=[],this.transitionTriggerListeners=[]}}const Ro="15.1.22",Yi=(o,t,e)=>({endTime:t,insertTime:e,type:"exponentialRampToValue",value:o}),Qi=(o,t,e)=>({endTime:t,insertTime:e,type:"linearRampToValue",value:o}),js=(o,t)=>({startTime:t,type:"setValue",value:o}),Po=(o,t,e)=>({duration:e,startTime:t,type:"setValueCurve",values:o}),No=(o,t,{startTime:e,target:n,timeConstant:s})=>n+(t-n)*Math.exp((e-o)/s),en=o=>o.type==="exponentialRampToValue",Kn=o=>o.type==="linearRampToValue",Te=o=>en(o)||Kn(o),Ks=o=>o.type==="setValue",de=o=>o.type==="setValueCurve",Jn=(o,t,e,n)=>{const s=o[t];return s===void 0?n:Te(s)||Ks(s)?s.value:de(s)?s.values[s.values.length-1]:No(e,Jn(o,t-1,s.startTime,n),s)},Zi=(o,t,e,n,s)=>e===void 0?[n.insertTime,s]:Te(e)?[e.endTime,e.value]:Ks(e)?[e.startTime,e.value]:de(e)?[e.startTime+e.duration,e.values[e.values.length-1]]:[e.startTime,Jn(o,t-1,e.startTime,s)],Ws=o=>o.type==="cancelAndHold",$s=o=>o.type==="cancelScheduledValues",we=o=>Ws(o)||$s(o)?o.cancelTime:en(o)||Kn(o)?o.endTime:o.startTime,Ki=(o,t,e,{endTime:n,value:s})=>e===s?s:0<e&&0<s||e<0&&s<0?e*(s/e)**((o-t)/(n-t)):0,Ji=(o,t,e,{endTime:n,value:s})=>e+(o-t)/(n-t)*(s-e),Qa=(o,t)=>{const e=Math.floor(t),n=Math.ceil(t);return e===n?o[e]:(1-(t-e))*o[e]+(1-(n-t))*o[n]},Za=(o,{duration:t,startTime:e,values:n})=>{const s=(o-e)/t*(n.length-1);return Qa(n,s)},$n=o=>o.type==="setTarget";class Ka{constructor(t){this._automationEvents=[],this._currenTime=0,this._defaultValue=t}[Symbol.iterator](){return this._automationEvents[Symbol.iterator]()}add(t){const e=we(t);if(Ws(t)||$s(t)){const n=this._automationEvents.findIndex(i=>$s(t)&&de(i)?i.startTime+i.duration>=e:we(i)>=e),s=this._automationEvents[n];if(n!==-1&&(this._automationEvents=this._automationEvents.slice(0,n)),Ws(t)){const i=this._automationEvents[this._automationEvents.length-1];if(s!==void 0&&Te(s)){if(i!==void 0&&$n(i))throw new Error("The internal list is malformed.");const r=i===void 0?s.insertTime:de(i)?i.startTime+i.duration:we(i),a=i===void 0?this._defaultValue:de(i)?i.values[i.values.length-1]:i.value,c=en(s)?Ki(e,r,a,s):Ji(e,r,a,s),l=en(s)?Yi(c,e,this._currenTime):Qi(c,e,this._currenTime);this._automationEvents.push(l)}if(i!==void 0&&$n(i)&&this._automationEvents.push(js(this.getValue(e),e)),i!==void 0&&de(i)&&i.startTime+i.duration>e){const r=e-i.startTime,a=(i.values.length-1)/i.duration,c=Math.max(2,1+Math.ceil(r*a)),l=r/(c-1)*a,u=i.values.slice(0,c);if(l<1)for(let h=1;h<c;h+=1){const d=l*h%1;u[h]=i.values[h-1]*(1-d)+i.values[h]*d}this._automationEvents[this._automationEvents.length-1]=Po(u,i.startTime,r)}}}else{const n=this._automationEvents.findIndex(r=>we(r)>e),s=n===-1?this._automationEvents[this._automationEvents.length-1]:this._automationEvents[n-1];if(s!==void 0&&de(s)&&we(s)+s.duration>e)return!1;const i=en(t)?Yi(t.value,t.endTime,this._currenTime):Kn(t)?Qi(t.value,e,this._currenTime):t;if(n===-1)this._automationEvents.push(i);else{if(de(t)&&e+t.duration>we(this._automationEvents[n]))return!1;this._automationEvents.splice(n,0,i)}}return!0}flush(t){const e=this._automationEvents.findIndex(n=>we(n)>t);if(e>1){const n=this._automationEvents.slice(e-1),s=n[0];$n(s)&&n.unshift(js(Jn(this._automationEvents,e-2,s.startTime,this._defaultValue),s.startTime)),this._automationEvents=n}}getValue(t){if(this._automationEvents.length===0)return this._defaultValue;const e=this._automationEvents.findIndex(r=>we(r)>t),n=this._automationEvents[e],s=(e===-1?this._automationEvents.length:e)-1,i=this._automationEvents[s];if(i!==void 0&&$n(i)&&(n===void 0||!Te(n)||n.insertTime>t))return No(t,Jn(this._automationEvents,s-1,i.startTime,this._defaultValue),i);if(i!==void 0&&Ks(i)&&(n===void 0||!Te(n)))return i.value;if(i!==void 0&&de(i)&&(n===void 0||!Te(n)||i.startTime+i.duration>t))return t<i.startTime+i.duration?Za(t,i):i.values[i.values.length-1];if(i!==void 0&&Te(i)&&(n===void 0||!Te(n)))return i.value;if(n!==void 0&&en(n)){const[r,a]=Zi(this._automationEvents,s,i,n,this._defaultValue);return Ki(t,r,a,n)}if(n!==void 0&&Kn(n)){const[r,a]=Zi(this._automationEvents,s,i,n,this._defaultValue);return Ji(t,r,a,n)}return this._defaultValue}}const Ja=o=>({cancelTime:o,type:"cancelAndHold"}),tc=o=>({cancelTime:o,type:"cancelScheduledValues"}),ec=(o,t)=>({endTime:t,type:"exponentialRampToValue",value:o}),nc=(o,t)=>({endTime:t,type:"linearRampToValue",value:o}),sc=(o,t,e)=>({startTime:t,target:o,timeConstant:e,type:"setTarget"}),ic=()=>new DOMException("","AbortError"),oc=o=>(t,e,[n,s,i],r)=>{o(t[s],[e,n,i],a=>a[0]===e&&a[1]===n,r)},rc=o=>(t,e,n)=>{const s=[];for(let i=0;i<n.numberOfInputs;i+=1)s.push(new Set);o.set(t,{activeInputs:s,outputs:new Set,passiveInputs:new WeakMap,renderer:e})},ac=o=>(t,e)=>{o.set(t,{activeInputs:new Set,passiveInputs:new WeakMap,renderer:e})},rn=new WeakSet,Do=new WeakMap,Js=new WeakMap,Fo=new WeakMap,ti=new WeakMap,fs=new WeakMap,Oo=new WeakMap,Gs=new WeakMap,Xs=new WeakMap,Hs=new WeakMap,Bo={construct(){return Bo}},cc=o=>{try{const t=new Proxy(o,Bo);new t}catch{return!1}return!0},to=/^import(?:(?:[\s]+[\w]+|(?:[\s]+[\w]+[\s]*,)?[\s]*\{[\s]*[\w]+(?:[\s]+as[\s]+[\w]+)?(?:[\s]*,[\s]*[\w]+(?:[\s]+as[\s]+[\w]+)?)*[\s]*}|(?:[\s]+[\w]+[\s]*,)?[\s]*\*[\s]+as[\s]+[\w]+)[\s]+from)?(?:[\s]*)("([^"\\]|\\.)+"|'([^'\\]|\\.)+')(?:[\s]*);?/,eo=(o,t)=>{const e=[];let n=o.replace(/^[\s]+/,""),s=n.match(to);for(;s!==null;){const i=s[1].slice(1,-1),r=s[0].replace(/([\s]+)?;?$/,"").replace(i,new URL(i,t).toString());e.push(r),n=n.slice(s[0].length).replace(/^[\s]+/,""),s=n.match(to)}return[e.join(";"),n]},no=o=>{if(o!==void 0&&!Array.isArray(o))throw new TypeError("The parameterDescriptors property of given value for processorCtor is not an array.")},so=o=>{if(!cc(o))throw new TypeError("The given value for processorCtor should be a constructor.");if(o.prototype===null||typeof o.prototype!="object")throw new TypeError("The given value for processorCtor should have a prototype.")},lc=(o,t,e,n,s,i,r,a,c,l,u,h,d)=>{let p=0;return(f,g,m={credentials:"omit"})=>{const y=u.get(f);if(y!==void 0&&y.has(g))return Promise.resolve();const T=l.get(f);if(T!==void 0){const x=T.get(g);if(x!==void 0)return x}const k=i(f),E=k.audioWorklet===void 0?s(g).then(([x,w])=>{const[C,v]=eo(x,w),M=`${C};((a,b)=>{(a[b]=a[b]||[]).push((AudioWorkletProcessor,global,registerProcessor,sampleRate,self,window)=>{${v}
})})(window,'_AWGS')`;return e(M)}).then(()=>{const x=d._AWGS.pop();if(x===void 0)throw new SyntaxError;n(k.currentTime,k.sampleRate,()=>x(class{},void 0,(w,C)=>{if(w.trim()==="")throw t();const v=Xs.get(k);if(v!==void 0){if(v.has(w))throw t();so(C),no(C.parameterDescriptors),v.set(w,C)}else so(C),no(C.parameterDescriptors),Xs.set(k,new Map([[w,C]]))},k.sampleRate,void 0,void 0))}):Promise.all([s(g),Promise.resolve(o(h,h))]).then(([[x,w],C])=>{const v=p+1;p=v;const[M,A]=eo(x,w),R=`${M};((AudioWorkletProcessor,registerProcessor)=>{${A}
})(${C?"AudioWorkletProcessor":"class extends AudioWorkletProcessor {__b=new WeakSet();constructor(){super();(p=>p.postMessage=(q=>(m,t)=>q.call(p,m,t?t.filter(u=>!this.__b.has(u)):t))(p.postMessage))(this.port)}}"},(n,p)=>registerProcessor(n,class extends p{${C?"":"__c = (a) => a.forEach(e=>this.__b.add(e.buffer));"}process(i,o,p){${C?"":"i.forEach(this.__c);o.forEach(this.__c);this.__c(Object.values(p));"}return super.process(i.map(j=>j.some(k=>k.length===0)?[]:j),o,p)}}));registerProcessor('__sac${v}',class extends AudioWorkletProcessor{process(){return !1}})`,F=new Blob([R],{type:"application/javascript; charset=utf-8"}),D=URL.createObjectURL(F);return k.audioWorklet.addModule(D,m).then(()=>{if(a(k))return k;const L=r(k);return L.audioWorklet.addModule(D,m).then(()=>L)}).then(L=>{if(c===null)throw new SyntaxError;try{new c(L,`__sac${v}`)}catch{throw new SyntaxError}}).finally(()=>URL.revokeObjectURL(D))});return T===void 0?l.set(f,new Map([[g,E]])):T.set(g,E),E.then(()=>{const x=u.get(f);x===void 0?u.set(f,new Set([g])):x.add(g)}).finally(()=>{const x=l.get(f);x!==void 0&&x.delete(g)}),E}},Kt=(o,t)=>{const e=o.get(t);if(e===void 0)throw new Error("A value with the given key could not be found.");return e},ms=(o,t)=>{const e=Array.from(o).filter(t);if(e.length>1)throw Error("More than one element was found.");if(e.length===0)throw Error("No element was found.");const[n]=e;return o.delete(n),n},Lo=(o,t,e,n)=>{const s=Kt(o,t),i=ms(s,r=>r[0]===e&&r[1]===n);return s.size===0&&o.delete(t),i},Sn=o=>Kt(Oo,o),an=o=>{if(rn.has(o))throw new Error("The AudioNode is already stored.");rn.add(o),Sn(o).forEach(t=>t(!0))},Vo=o=>"port"in o,An=o=>{if(!rn.has(o))throw new Error("The AudioNode is not stored.");rn.delete(o),Sn(o).forEach(t=>t(!1))},Ys=(o,t)=>{!Vo(o)&&t.every(e=>e.size===0)&&An(o)},uc=(o,t,e,n,s,i,r,a,c,l,u,h,d)=>{const p=new WeakMap;return(f,g,m,y,T)=>{const{activeInputs:k,passiveInputs:E}=i(g),{outputs:x}=i(f),w=a(f),C=v=>{const M=c(g),A=c(f);if(v){const S=Lo(E,f,m,y);o(k,f,S,!1),!T&&!h(f)&&e(A,M,m,y),d(g)&&an(g)}else{const S=n(k,f,m,y);t(E,y,S,!1),!T&&!h(f)&&s(A,M,m,y);const b=r(g);if(b===0)u(g)&&Ys(g,k);else{const I=p.get(g);I!==void 0&&clearTimeout(I),p.set(g,setTimeout(()=>{u(g)&&Ys(g,k)},b*1e3))}}};return l(x,[g,m,y],v=>v[0]===g&&v[1]===m&&v[2]===y,!0)?(w.add(C),u(f)?o(k,f,[m,y,C],!0):t(E,y,[f,m,C],!0),!0):!1}},hc=o=>(t,e,[n,s,i],r)=>{const a=t.get(n);a===void 0?t.set(n,new Set([[s,e,i]])):o(a,[s,e,i],c=>c[0]===s&&c[1]===e,r)},dc=o=>(t,e)=>{const n=o(t,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});e.connect(n).connect(t.destination);const s=()=>{e.removeEventListener("ended",s),e.disconnect(n),n.disconnect()};e.addEventListener("ended",s)},pc=o=>(t,e)=>{o(t).add(e)},fc={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",fftSize:2048,maxDecibels:-30,minDecibels:-100,smoothingTimeConstant:.8},mc=(o,t,e,n,s,i)=>class extends o{constructor(a,c){const l=s(a),u={...fc,...c},h=n(l,u),d=i(l)?t():null;super(a,!1,h,d),this._nativeAnalyserNode=h}get fftSize(){return this._nativeAnalyserNode.fftSize}set fftSize(a){this._nativeAnalyserNode.fftSize=a}get frequencyBinCount(){return this._nativeAnalyserNode.frequencyBinCount}get maxDecibels(){return this._nativeAnalyserNode.maxDecibels}set maxDecibels(a){const c=this._nativeAnalyserNode.maxDecibels;if(this._nativeAnalyserNode.maxDecibels=a,!(a>this._nativeAnalyserNode.minDecibels))throw this._nativeAnalyserNode.maxDecibels=c,e()}get minDecibels(){return this._nativeAnalyserNode.minDecibels}set minDecibels(a){const c=this._nativeAnalyserNode.minDecibels;if(this._nativeAnalyserNode.minDecibels=a,!(this._nativeAnalyserNode.maxDecibels>a))throw this._nativeAnalyserNode.minDecibels=c,e()}get smoothingTimeConstant(){return this._nativeAnalyserNode.smoothingTimeConstant}set smoothingTimeConstant(a){this._nativeAnalyserNode.smoothingTimeConstant=a}getByteFrequencyData(a){this._nativeAnalyserNode.getByteFrequencyData(a)}getByteTimeDomainData(a){this._nativeAnalyserNode.getByteTimeDomainData(a)}getFloatFrequencyData(a){this._nativeAnalyserNode.getFloatFrequencyData(a)}getFloatTimeDomainData(a){this._nativeAnalyserNode.getFloatTimeDomainData(a)}},Rt=(o,t)=>o.context===t,gc=(o,t,e)=>()=>{const n=new WeakMap,s=async(i,r)=>{let a=t(i);if(!Rt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,fftSize:a.fftSize,maxDecibels:a.maxDecibels,minDecibels:a.minDecibels,smoothingTimeConstant:a.smoothingTimeConstant};a=o(r,l)}return n.set(r,a),await e(i,r,a),a};return{render(i,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):s(i,r)}}},ts=o=>{try{o.copyToChannel(new Float32Array(1),0,-1)}catch{return!1}return!0},ce=()=>new DOMException("","IndexSizeError"),ei=o=>{o.getChannelData=(t=>e=>{try{return t.call(o,e)}catch(n){throw n.code===12?ce():n}})(o.getChannelData)},_c={numberOfChannels:1},yc=(o,t,e,n,s,i,r,a)=>{let c=null;return class qo{constructor(u){if(s===null)throw new Error("Missing the native OfflineAudioContext constructor.");const{length:h,numberOfChannels:d,sampleRate:p}={..._c,...u};c===null&&(c=new s(1,1,44100));const f=n!==null&&t(i,i)?new n({length:h,numberOfChannels:d,sampleRate:p}):c.createBuffer(d,h,p);if(f.numberOfChannels===0)throw e();return typeof f.copyFromChannel!="function"?(r(f),ei(f)):t(ts,()=>ts(f))||a(f),o.add(f),f}static[Symbol.hasInstance](u){return u!==null&&typeof u=="object"&&Object.getPrototypeOf(u)===qo.prototype||o.has(u)}}},Ft=-34028234663852886e22,Pt=-Ft,me=o=>rn.has(o),vc={buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1},bc=(o,t,e,n,s,i,r,a)=>class extends o{constructor(l,u){const h=i(l),d={...vc,...u},p=s(h,d),f=r(h),g=f?t():null;super(l,!1,p,g),this._audioBufferSourceNodeRenderer=g,this._isBufferNullified=!1,this._isBufferSet=d.buffer!==null,this._nativeAudioBufferSourceNode=p,this._onended=null,this._playbackRate=e(this,f,p.playbackRate,Pt,Ft)}get buffer(){return this._isBufferNullified?null:this._nativeAudioBufferSourceNode.buffer}set buffer(l){if(this._nativeAudioBufferSourceNode.buffer=l,l!==null){if(this._isBufferSet)throw n();this._isBufferSet=!0}}get loop(){return this._nativeAudioBufferSourceNode.loop}set loop(l){this._nativeAudioBufferSourceNode.loop=l}get loopEnd(){return this._nativeAudioBufferSourceNode.loopEnd}set loopEnd(l){this._nativeAudioBufferSourceNode.loopEnd=l}get loopStart(){return this._nativeAudioBufferSourceNode.loopStart}set loopStart(l){this._nativeAudioBufferSourceNode.loopStart=l}get onended(){return this._onended}set onended(l){const u=typeof l=="function"?a(this,l):null;this._nativeAudioBufferSourceNode.onended=u;const h=this._nativeAudioBufferSourceNode.onended;this._onended=h!==null&&h===u?l:h}get playbackRate(){return this._playbackRate}start(l=0,u=0,h){if(this._nativeAudioBufferSourceNode.start(l,u,h),this._audioBufferSourceNodeRenderer!==null&&(this._audioBufferSourceNodeRenderer.start=h===void 0?[l,u]:[l,u,h]),this.context.state!=="closed"){an(this);const d=()=>{this._nativeAudioBufferSourceNode.removeEventListener("ended",d),me(this)&&An(this)};this._nativeAudioBufferSourceNode.addEventListener("ended",d)}}stop(l=0){this._nativeAudioBufferSourceNode.stop(l),this._audioBufferSourceNodeRenderer!==null&&(this._audioBufferSourceNodeRenderer.stop=l)}},xc=(o,t,e,n,s)=>()=>{const i=new WeakMap;let r=null,a=null;const c=async(l,u)=>{let h=e(l);const d=Rt(h,u);if(!d){const p={buffer:h.buffer,channelCount:h.channelCount,channelCountMode:h.channelCountMode,channelInterpretation:h.channelInterpretation,loop:h.loop,loopEnd:h.loopEnd,loopStart:h.loopStart,playbackRate:h.playbackRate.value};h=t(u,p),r!==null&&h.start(...r),a!==null&&h.stop(a)}return i.set(u,h),d?await o(u,l.playbackRate,h.playbackRate):await n(u,l.playbackRate,h.playbackRate),await s(l,u,h),h};return{set start(l){r=l},set stop(l){a=l},render(l,u){const h=i.get(u);return h!==void 0?Promise.resolve(h):c(l,u)}}},wc=o=>"playbackRate"in o,Tc=o=>"frequency"in o&&"gain"in o,Cc=o=>"offset"in o,kc=o=>!("frequency"in o)&&"gain"in o,Ec=o=>"detune"in o&&"frequency"in o&&!("gain"in o),Sc=o=>"pan"in o,Nt=o=>Kt(Do,o),Mn=o=>Kt(Fo,o),Qs=(o,t)=>{const{activeInputs:e}=Nt(o);e.forEach(s=>s.forEach(([i])=>{t.includes(o)||Qs(i,[...t,o])}));const n=wc(o)?[o.playbackRate]:Vo(o)?Array.from(o.parameters.values()):Tc(o)?[o.Q,o.detune,o.frequency,o.gain]:Cc(o)?[o.offset]:kc(o)?[o.gain]:Ec(o)?[o.detune,o.frequency]:Sc(o)?[o.pan]:[];for(const s of n){const i=Mn(s);i!==void 0&&i.activeInputs.forEach(([r])=>Qs(r,t))}me(o)&&An(o)},zo=o=>{Qs(o.destination,[])},Ac=o=>o===void 0||typeof o=="number"||typeof o=="string"&&(o==="balanced"||o==="interactive"||o==="playback"),Mc=(o,t,e,n,s,i,r,a,c)=>class extends o{constructor(u={}){if(c===null)throw new Error("Missing the native AudioContext constructor.");let h;try{h=new c(u)}catch(f){throw f.code===12&&f.message==="sampleRate is not in range"?e():f}if(h===null)throw n();if(!Ac(u.latencyHint))throw new TypeError(`The provided value '${u.latencyHint}' is not a valid enum value of type AudioContextLatencyCategory.`);if(u.sampleRate!==void 0&&h.sampleRate!==u.sampleRate)throw e();super(h,2);const{latencyHint:d}=u,{sampleRate:p}=h;if(this._baseLatency=typeof h.baseLatency=="number"?h.baseLatency:d==="balanced"?512/p:d==="interactive"||d===void 0?256/p:d==="playback"?1024/p:Math.max(2,Math.min(128,Math.round(d*p/128)))*128/p,this._nativeAudioContext=h,c.name==="webkitAudioContext"?(this._nativeGainNode=h.createGain(),this._nativeOscillatorNode=h.createOscillator(),this._nativeGainNode.gain.value=1e-37,this._nativeOscillatorNode.connect(this._nativeGainNode).connect(h.destination),this._nativeOscillatorNode.start()):(this._nativeGainNode=null,this._nativeOscillatorNode=null),this._state=null,h.state==="running"){this._state="suspended";const f=()=>{this._state==="suspended"&&(this._state=null),h.removeEventListener("statechange",f)};h.addEventListener("statechange",f)}}get baseLatency(){return this._baseLatency}get state(){return this._state!==null?this._state:this._nativeAudioContext.state}close(){return this.state==="closed"?this._nativeAudioContext.close().then(()=>{throw t()}):(this._state==="suspended"&&(this._state=null),this._nativeAudioContext.close().then(()=>{this._nativeGainNode!==null&&this._nativeOscillatorNode!==null&&(this._nativeOscillatorNode.stop(),this._nativeGainNode.disconnect(),this._nativeOscillatorNode.disconnect()),zo(this)}))}createMediaElementSource(u){return new s(this,{mediaElement:u})}createMediaStreamDestination(){return new i(this)}createMediaStreamSource(u){return new r(this,{mediaStream:u})}createMediaStreamTrackSource(u){return new a(this,{mediaStreamTrack:u})}resume(){return this._state==="suspended"?new Promise((u,h)=>{const d=()=>{this._nativeAudioContext.removeEventListener("statechange",d),this._nativeAudioContext.state==="running"?u():this.resume().then(u,h)};this._nativeAudioContext.addEventListener("statechange",d)}):this._nativeAudioContext.resume().catch(u=>{throw u===void 0||u.code===15?t():u})}suspend(){return this._nativeAudioContext.suspend().catch(u=>{throw u===void 0?t():u})}},Ic=(o,t,e,n,s,i,r,a)=>class extends o{constructor(l,u){const h=i(l),d=r(h),p=s(h,u,d),f=d?t(a):null;super(l,!1,p,f),this._isNodeOfNativeOfflineAudioContext=d,this._nativeAudioDestinationNode=p}get channelCount(){return this._nativeAudioDestinationNode.channelCount}set channelCount(l){if(this._isNodeOfNativeOfflineAudioContext)throw n();if(l>this._nativeAudioDestinationNode.maxChannelCount)throw e();this._nativeAudioDestinationNode.channelCount=l}get channelCountMode(){return this._nativeAudioDestinationNode.channelCountMode}set channelCountMode(l){if(this._isNodeOfNativeOfflineAudioContext)throw n();this._nativeAudioDestinationNode.channelCountMode=l}get maxChannelCount(){return this._nativeAudioDestinationNode.maxChannelCount}},Rc=o=>{const t=new WeakMap,e=async(n,s)=>{const i=s.destination;return t.set(s,i),await o(n,s,i),i};return{render(n,s){const i=t.get(s);return i!==void 0?Promise.resolve(i):e(n,s)}}},Pc=(o,t,e,n,s,i,r,a)=>(c,l)=>{const u=l.listener,h=()=>{const x=new Float32Array(1),w=t(l,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:9}),C=r(l);let v=!1,M=[0,0,-1,0,1,0],A=[0,0,0];const S=()=>{if(v)return;v=!0;const F=n(l,256,9,0);F.onaudioprocess=({inputBuffer:D})=>{const L=[i(D,x,0),i(D,x,1),i(D,x,2),i(D,x,3),i(D,x,4),i(D,x,5)];L.some((q,$)=>q!==M[$])&&(u.setOrientation(...L),M=L);const U=[i(D,x,6),i(D,x,7),i(D,x,8)];U.some((q,$)=>q!==A[$])&&(u.setPosition(...U),A=U)},w.connect(F)},b=F=>D=>{D!==M[F]&&(M[F]=D,u.setOrientation(...M))},I=F=>D=>{D!==A[F]&&(A[F]=D,u.setPosition(...A))},R=(F,D,L)=>{const U=e(l,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:D});U.connect(w,0,F),U.start(),Object.defineProperty(U.offset,"defaultValue",{get(){return D}});const q=o({context:c},C,U.offset,Pt,Ft);return a(q,"value",$=>()=>$.call(q),$=>W=>{try{$.call(q,W)}catch(P){if(P.code!==9)throw P}S(),C&&L(W)}),q.cancelAndHoldAtTime=($=>C?()=>{throw s()}:(...W)=>{const P=$.apply(q,W);return S(),P})(q.cancelAndHoldAtTime),q.cancelScheduledValues=($=>C?()=>{throw s()}:(...W)=>{const P=$.apply(q,W);return S(),P})(q.cancelScheduledValues),q.exponentialRampToValueAtTime=($=>C?()=>{throw s()}:(...W)=>{const P=$.apply(q,W);return S(),P})(q.exponentialRampToValueAtTime),q.linearRampToValueAtTime=($=>C?()=>{throw s()}:(...W)=>{const P=$.apply(q,W);return S(),P})(q.linearRampToValueAtTime),q.setTargetAtTime=($=>C?()=>{throw s()}:(...W)=>{const P=$.apply(q,W);return S(),P})(q.setTargetAtTime),q.setValueAtTime=($=>C?()=>{throw s()}:(...W)=>{const P=$.apply(q,W);return S(),P})(q.setValueAtTime),q.setValueCurveAtTime=($=>C?()=>{throw s()}:(...W)=>{const P=$.apply(q,W);return S(),P})(q.setValueCurveAtTime),q};return{forwardX:R(0,0,b(0)),forwardY:R(1,0,b(1)),forwardZ:R(2,-1,b(2)),positionX:R(6,0,I(0)),positionY:R(7,0,I(1)),positionZ:R(8,0,I(2)),upX:R(3,0,b(3)),upY:R(4,1,b(4)),upZ:R(5,0,b(5))}},{forwardX:d,forwardY:p,forwardZ:f,positionX:g,positionY:m,positionZ:y,upX:T,upY:k,upZ:E}=u.forwardX===void 0?h():u;return{get forwardX(){return d},get forwardY(){return p},get forwardZ(){return f},get positionX(){return g},get positionY(){return m},get positionZ(){return y},get upX(){return T},get upY(){return k},get upZ(){return E}}},es=o=>"context"in o,In=o=>es(o[0]),Ge=(o,t,e,n)=>{for(const s of o)if(e(s)){if(n)return!1;throw Error("The set contains at least one similar element.")}return o.add(t),!0},io=(o,t,[e,n],s)=>{Ge(o,[t,e,n],i=>i[0]===t&&i[1]===e,s)},oo=(o,[t,e,n],s)=>{const i=o.get(t);i===void 0?o.set(t,new Set([[e,n]])):Ge(i,[e,n],r=>r[0]===e,s)},dn=o=>"inputs"in o,ns=(o,t,e,n)=>{if(dn(t)){const s=t.inputs[n];return o.connect(s,e,0),[s,e,0]}return o.connect(t,e,n),[t,e,n]},Uo=(o,t,e)=>{for(const n of o)if(n[0]===t&&n[1]===e)return o.delete(n),n;return null},Nc=(o,t,e)=>ms(o,n=>n[0]===t&&n[1]===e),jo=(o,t)=>{if(!Sn(o).delete(t))throw new Error("Missing the expected event listener.")},Wo=(o,t,e)=>{const n=Kt(o,t),s=ms(n,i=>i[0]===e);return n.size===0&&o.delete(t),s},ss=(o,t,e,n)=>{dn(t)?o.disconnect(t.inputs[n],e,0):o.disconnect(t,e,n)},at=o=>Kt(Js,o),wn=o=>Kt(ti,o),Ue=o=>Gs.has(o),Qn=o=>!rn.has(o),ro=(o,t)=>new Promise(e=>{if(t!==null)e(!0);else{const n=o.createScriptProcessor(256,1,1),s=o.createGain(),i=o.createBuffer(1,2,44100),r=i.getChannelData(0);r[0]=1,r[1]=1;const a=o.createBufferSource();a.buffer=i,a.loop=!0,a.connect(n).connect(o.destination),a.connect(s),a.disconnect(s),n.onaudioprocess=c=>{const l=c.inputBuffer.getChannelData(0);Array.prototype.some.call(l,u=>u===1)?e(!0):e(!1),a.stop(),n.onaudioprocess=null,a.disconnect(n),n.disconnect(o.destination)},a.start()}}),Bs=(o,t)=>{const e=new Map;for(const n of o)for(const s of n){const i=e.get(s);e.set(s,i===void 0?1:i+1)}e.forEach((n,s)=>t(s,n))},is=o=>"context"in o,Dc=o=>{const t=new Map;o.connect=(e=>(n,s=0,i=0)=>{const r=is(n)?e(n,s,i):e(n,s),a=t.get(n);return a===void 0?t.set(n,[{input:i,output:s}]):a.every(c=>c.input!==i||c.output!==s)&&a.push({input:i,output:s}),r})(o.connect.bind(o)),o.disconnect=(e=>(n,s,i)=>{if(e.apply(o),n===void 0)t.clear();else if(typeof n=="number")for(const[r,a]of t){const c=a.filter(l=>l.output!==n);c.length===0?t.delete(r):t.set(r,c)}else if(t.has(n))if(s===void 0)t.delete(n);else{const r=t.get(n);if(r!==void 0){const a=r.filter(c=>c.output!==s&&(c.input!==i||i===void 0));a.length===0?t.delete(n):t.set(n,a)}}for(const[r,a]of t)a.forEach(c=>{is(r)?o.connect(r,c.output,c.input):o.connect(r,c.output)})})(o.disconnect)},Fc=(o,t,e,n)=>{const{activeInputs:s,passiveInputs:i}=Mn(t),{outputs:r}=Nt(o),a=Sn(o),c=l=>{const u=at(o),h=wn(t);if(l){const d=Wo(i,o,e);io(s,o,d,!1),!n&&!Ue(o)&&u.connect(h,e)}else{const d=Nc(s,o,e);oo(i,d,!1),!n&&!Ue(o)&&u.disconnect(h,e)}};return Ge(r,[t,e],l=>l[0]===t&&l[1]===e,!0)?(a.add(c),me(o)?io(s,o,[e,c],!0):oo(i,[o,e,c],!0),!0):!1},Oc=(o,t,e,n)=>{const{activeInputs:s,passiveInputs:i}=Nt(t),r=Uo(s[n],o,e);return r===null?[Lo(i,o,e,n)[2],!1]:[r[2],!0]},Bc=(o,t,e)=>{const{activeInputs:n,passiveInputs:s}=Mn(t),i=Uo(n,o,e);return i===null?[Wo(s,o,e)[1],!1]:[i[2],!0]},ni=(o,t,e,n,s)=>{const[i,r]=Oc(o,e,n,s);if(i!==null&&(jo(o,i),r&&!t&&!Ue(o)&&ss(at(o),at(e),n,s)),me(e)){const{activeInputs:a}=Nt(e);Ys(e,a)}},si=(o,t,e,n)=>{const[s,i]=Bc(o,e,n);s!==null&&(jo(o,s),i&&!t&&!Ue(o)&&at(o).disconnect(wn(e),n))},Lc=(o,t)=>{const e=Nt(o),n=[];for(const s of e.outputs)In(s)?ni(o,t,...s):si(o,t,...s),n.push(s[0]);return e.outputs.clear(),n},Vc=(o,t,e)=>{const n=Nt(o),s=[];for(const i of n.outputs)i[1]===e&&(In(i)?ni(o,t,...i):si(o,t,...i),s.push(i[0]),n.outputs.delete(i));return s},qc=(o,t,e,n,s)=>{const i=Nt(o);return Array.from(i.outputs).filter(r=>r[0]===e&&(n===void 0||r[1]===n)&&(s===void 0||r[2]===s)).map(r=>(In(r)?ni(o,t,...r):si(o,t,...r),i.outputs.delete(r),r[0]))},zc=(o,t,e,n,s,i,r,a,c,l,u,h,d,p,f,g)=>class extends l{constructor(y,T,k,E){super(k),this._context=y,this._nativeAudioNode=k;const x=u(y);h(x)&&e(ro,()=>ro(x,g))!==!0&&Dc(k),Js.set(this,k),Oo.set(this,new Set),y.state!=="closed"&&T&&an(this),o(this,E,k)}get channelCount(){return this._nativeAudioNode.channelCount}set channelCount(y){this._nativeAudioNode.channelCount=y}get channelCountMode(){return this._nativeAudioNode.channelCountMode}set channelCountMode(y){this._nativeAudioNode.channelCountMode=y}get channelInterpretation(){return this._nativeAudioNode.channelInterpretation}set channelInterpretation(y){this._nativeAudioNode.channelInterpretation=y}get context(){return this._context}get numberOfInputs(){return this._nativeAudioNode.numberOfInputs}get numberOfOutputs(){return this._nativeAudioNode.numberOfOutputs}connect(y,T=0,k=0){if(T<0||T>=this._nativeAudioNode.numberOfOutputs)throw s();const E=u(this._context),x=f(E);if(d(y)||p(y))throw i();if(es(y)){const v=at(y);try{const A=ns(this._nativeAudioNode,v,T,k),S=Qn(this);(x||S)&&this._nativeAudioNode.disconnect(...A),this.context.state!=="closed"&&!S&&Qn(y)&&an(y)}catch(A){throw A.code===12?i():A}if(t(this,y,T,k,x)){const A=c([this],y);Bs(A,n(x))}return y}const w=wn(y);if(w.name==="playbackRate"&&w.maxValue===1024)throw r();try{this._nativeAudioNode.connect(w,T),(x||Qn(this))&&this._nativeAudioNode.disconnect(w,T)}catch(v){throw v.code===12?i():v}if(Fc(this,y,T,x)){const v=c([this],y);Bs(v,n(x))}}disconnect(y,T,k){let E;const x=u(this._context),w=f(x);if(y===void 0)E=Lc(this,w);else if(typeof y=="number"){if(y<0||y>=this.numberOfOutputs)throw s();E=Vc(this,w,y)}else{if(T!==void 0&&(T<0||T>=this.numberOfOutputs)||es(y)&&k!==void 0&&(k<0||k>=y.numberOfInputs))throw s();if(E=qc(this,w,y,T,k),E.length===0)throw i()}for(const C of E){const v=c([this],C);Bs(v,a)}}},Uc=(o,t,e,n,s,i,r,a,c,l,u,h,d)=>(p,f,g,m=null,y=null)=>{const T=g.value,k=new Ka(T),E=f?n(k):null,x={get defaultValue(){return T},get maxValue(){return m===null?g.maxValue:m},get minValue(){return y===null?g.minValue:y},get value(){return g.value},set value(w){g.value=w,x.setValueAtTime(w,p.context.currentTime)},cancelAndHoldAtTime(w){if(typeof g.cancelAndHoldAtTime=="function")E===null&&k.flush(p.context.currentTime),k.add(s(w)),g.cancelAndHoldAtTime(w);else{const C=Array.from(k).pop();E===null&&k.flush(p.context.currentTime),k.add(s(w));const v=Array.from(k).pop();g.cancelScheduledValues(w),C!==v&&v!==void 0&&(v.type==="exponentialRampToValue"?g.exponentialRampToValueAtTime(v.value,v.endTime):v.type==="linearRampToValue"?g.linearRampToValueAtTime(v.value,v.endTime):v.type==="setValue"?g.setValueAtTime(v.value,v.startTime):v.type==="setValueCurve"&&g.setValueCurveAtTime(v.values,v.startTime,v.duration))}return x},cancelScheduledValues(w){return E===null&&k.flush(p.context.currentTime),k.add(i(w)),g.cancelScheduledValues(w),x},exponentialRampToValueAtTime(w,C){if(w===0)throw new RangeError;if(!Number.isFinite(C)||C<0)throw new RangeError;const v=p.context.currentTime;return E===null&&k.flush(v),Array.from(k).length===0&&(k.add(l(T,v)),g.setValueAtTime(T,v)),k.add(r(w,C)),g.exponentialRampToValueAtTime(w,C),x},linearRampToValueAtTime(w,C){const v=p.context.currentTime;return E===null&&k.flush(v),Array.from(k).length===0&&(k.add(l(T,v)),g.setValueAtTime(T,v)),k.add(a(w,C)),g.linearRampToValueAtTime(w,C),x},setTargetAtTime(w,C,v){return E===null&&k.flush(p.context.currentTime),k.add(c(w,C,v)),g.setTargetAtTime(w,C,v),x},setValueAtTime(w,C){return E===null&&k.flush(p.context.currentTime),k.add(l(w,C)),g.setValueAtTime(w,C),x},setValueCurveAtTime(w,C,v){const M=w instanceof Float32Array?w:new Float32Array(w);if(h!==null&&h.name==="webkitAudioContext"){const A=C+v,S=p.context.sampleRate,b=Math.ceil(C*S),I=Math.floor(A*S),R=I-b,F=new Float32Array(R);for(let L=0;L<R;L+=1){const U=(M.length-1)/v*((b+L)/S-C),q=Math.floor(U),$=Math.ceil(U);F[L]=q===$?M[q]:(1-(U-q))*M[q]+(1-($-U))*M[$]}E===null&&k.flush(p.context.currentTime),k.add(u(F,C,v)),g.setValueCurveAtTime(F,C,v);const D=I/S;D<A&&d(x,F[F.length-1],D),d(x,M[M.length-1],A)}else E===null&&k.flush(p.context.currentTime),k.add(u(M,C,v)),g.setValueCurveAtTime(M,C,v);return x}};return e.set(x,g),t.set(x,p),o(x,E),x},jc=o=>({replay(t){for(const e of o)if(e.type==="exponentialRampToValue"){const{endTime:n,value:s}=e;t.exponentialRampToValueAtTime(s,n)}else if(e.type==="linearRampToValue"){const{endTime:n,value:s}=e;t.linearRampToValueAtTime(s,n)}else if(e.type==="setTarget"){const{startTime:n,target:s,timeConstant:i}=e;t.setTargetAtTime(s,n,i)}else if(e.type==="setValue"){const{startTime:n,value:s}=e;t.setValueAtTime(s,n)}else if(e.type==="setValueCurve"){const{duration:n,startTime:s,values:i}=e;t.setValueCurveAtTime(i,s,n)}else throw new Error("Can't apply an unknown automation.")}});class $o{constructor(t){this._map=new Map(t)}get size(){return this._map.size}entries(){return this._map.entries()}forEach(t,e=null){return this._map.forEach((n,s)=>t.call(e,n,s,this))}get(t){return this._map.get(t)}has(t){return this._map.has(t)}keys(){return this._map.keys()}values(){return this._map.values()}}const Wc={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:1,numberOfOutputs:1,parameterData:{},processorOptions:{}},$c=(o,t,e,n,s,i,r,a,c,l,u,h,d,p)=>class extends t{constructor(g,m,y){var T;const k=a(g),E=c(k),x=u({...Wc,...y});d(x);const w=Xs.get(k),C=w==null?void 0:w.get(m),v=E||k.state!=="closed"?k:(T=r(k))!==null&&T!==void 0?T:k,M=s(v,E?null:g.baseLatency,l,m,C,x),A=E?n(m,x,C):null;super(g,!0,M,A);const S=[];M.parameters.forEach((I,R)=>{const F=e(this,E,I);S.push([R,F])}),this._nativeAudioWorkletNode=M,this._onprocessorerror=null,this._parameters=new $o(S),E&&o(k,this);const{activeInputs:b}=i(this);h(M,b)}get onprocessorerror(){return this._onprocessorerror}set onprocessorerror(g){const m=typeof g=="function"?p(this,g):null;this._nativeAudioWorkletNode.onprocessorerror=m;const y=this._nativeAudioWorkletNode.onprocessorerror;this._onprocessorerror=y!==null&&y===m?g:y}get parameters(){return this._parameters===null?this._nativeAudioWorkletNode.parameters:this._parameters}get port(){return this._nativeAudioWorkletNode.port}};function os(o,t,e,n,s){if(typeof o.copyFromChannel=="function")t[e].byteLength===0&&(t[e]=new Float32Array(128)),o.copyFromChannel(t[e],n,s);else{const i=o.getChannelData(n);if(t[e].byteLength===0)t[e]=i.slice(s,s+128);else{const r=new Float32Array(i.buffer,s*Float32Array.BYTES_PER_ELEMENT,128);t[e].set(r)}}}const Go=(o,t,e,n,s)=>{typeof o.copyToChannel=="function"?t[e].byteLength!==0&&o.copyToChannel(t[e],n,s):t[e].byteLength!==0&&o.getChannelData(n).set(t[e],s)},rs=(o,t)=>{const e=[];for(let n=0;n<o;n+=1){const s=[],i=typeof t=="number"?t:t[n];for(let r=0;r<i;r+=1)s.push(new Float32Array(128));e.push(s)}return e},Gc=(o,t)=>{const e=Kt(Hs,o),n=at(t);return Kt(e,n)},Xc=async(o,t,e,n,s,i,r)=>{const a=t===null?Math.ceil(o.context.length/128)*128:t.length,c=n.channelCount*n.numberOfInputs,l=s.reduce((m,y)=>m+y,0),u=l===0?null:e.createBuffer(l,a,e.sampleRate);if(i===void 0)throw new Error("Missing the processor constructor.");const h=Nt(o),d=await Gc(e,o),p=rs(n.numberOfInputs,n.channelCount),f=rs(n.numberOfOutputs,s),g=Array.from(o.parameters.keys()).reduce((m,y)=>({...m,[y]:new Float32Array(128)}),{});for(let m=0;m<a;m+=128){if(n.numberOfInputs>0&&t!==null)for(let y=0;y<n.numberOfInputs;y+=1)for(let T=0;T<n.channelCount;T+=1)os(t,p[y],T,T,m);i.parameterDescriptors!==void 0&&t!==null&&i.parameterDescriptors.forEach(({name:y},T)=>{os(t,g,y,c+T,m)});for(let y=0;y<n.numberOfInputs;y+=1)for(let T=0;T<s[y];T+=1)f[y][T].byteLength===0&&(f[y][T]=new Float32Array(128));try{const y=p.map((k,E)=>h.activeInputs[E].size===0?[]:k),T=r(m/e.sampleRate,e.sampleRate,()=>d.process(y,f,g));if(u!==null)for(let k=0,E=0;k<n.numberOfOutputs;k+=1){for(let x=0;x<s[k];x+=1)Go(u,f[k],x,E+x,m);E+=s[k]}if(!T)break}catch(y){o.dispatchEvent(new ErrorEvent("processorerror",{colno:y.colno,filename:y.filename,lineno:y.lineno,message:y.message}));break}}return u},Hc=(o,t,e,n,s,i,r,a,c,l,u,h,d,p,f,g)=>(m,y,T)=>{const k=new WeakMap;let E=null;const x=async(w,C)=>{let v=u(w),M=null;const A=Rt(v,C),S=Array.isArray(y.outputChannelCount)?y.outputChannelCount:Array.from(y.outputChannelCount);if(h===null){const b=S.reduce((D,L)=>D+L,0),I=s(C,{channelCount:Math.max(1,b),channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:Math.max(1,b)}),R=[];for(let D=0;D<w.numberOfOutputs;D+=1)R.push(n(C,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:S[D]}));const F=r(C,{channelCount:y.channelCount,channelCountMode:y.channelCountMode,channelInterpretation:y.channelInterpretation,gain:1});F.connect=t.bind(null,R),F.disconnect=c.bind(null,R),M=[I,R,F]}else A||(v=new h(C,m));if(k.set(C,M===null?v:M[2]),M!==null){if(E===null){if(T===void 0)throw new Error("Missing the processor constructor.");if(d===null)throw new Error("Missing the native OfflineAudioContext constructor.");const L=w.channelCount*w.numberOfInputs,U=T.parameterDescriptors===void 0?0:T.parameterDescriptors.length,q=L+U;E=Xc(w,q===0?null:await(async()=>{const W=new d(q,Math.ceil(w.context.length/128)*128,C.sampleRate),P=[],Q=[];for(let J=0;J<y.numberOfInputs;J+=1)P.push(r(W,{channelCount:y.channelCount,channelCountMode:y.channelCountMode,channelInterpretation:y.channelInterpretation,gain:1})),Q.push(s(W,{channelCount:y.channelCount,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:y.channelCount}));const ut=await Promise.all(Array.from(w.parameters.values()).map(async J=>{const _t=i(W,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:J.value});return await p(W,J,_t.offset),_t})),X=n(W,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:Math.max(1,L+U)});for(let J=0;J<y.numberOfInputs;J+=1){P[J].connect(Q[J]);for(let _t=0;_t<y.channelCount;_t+=1)Q[J].connect(X,_t,J*y.channelCount+_t)}for(const[J,_t]of ut.entries())_t.connect(X,0,L+J),_t.start(0);return X.connect(W.destination),await Promise.all(P.map(J=>f(w,W,J))),g(W)})(),C,y,S,T,l)}const b=await E,I=e(C,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),[R,F,D]=M;b!==null&&(I.buffer=b,I.start(0)),I.connect(R);for(let L=0,U=0;L<w.numberOfOutputs;L+=1){const q=F[L];for(let $=0;$<S[L];$+=1)R.connect(q,U+$,$);U+=S[L]}return D}if(A)for(const[b,I]of w.parameters.entries())await o(C,I,v.parameters.get(b));else for(const[b,I]of w.parameters.entries())await p(C,I,v.parameters.get(b));return await f(w,C,v),v};return{render(w,C){a(C,w);const v=k.get(C);return v!==void 0?Promise.resolve(v):x(w,C)}}},Yc=(o,t,e,n,s,i,r,a,c,l,u,h,d,p,f,g,m,y,T,k)=>class extends f{constructor(x,w){super(x,w),this._nativeContext=x,this._audioWorklet=o===void 0?void 0:{addModule:(C,v)=>o(this,C,v)}}get audioWorklet(){return this._audioWorklet}createAnalyser(){return new t(this)}createBiquadFilter(){return new s(this)}createBuffer(x,w,C){return new e({length:w,numberOfChannels:x,sampleRate:C})}createBufferSource(){return new n(this)}createChannelMerger(x=6){return new i(this,{numberOfInputs:x})}createChannelSplitter(x=6){return new r(this,{numberOfOutputs:x})}createConstantSource(){return new a(this)}createConvolver(){return new c(this)}createDelay(x=1){return new u(this,{maxDelayTime:x})}createDynamicsCompressor(){return new h(this)}createGain(){return new d(this)}createIIRFilter(x,w){return new p(this,{feedback:w,feedforward:x})}createOscillator(){return new g(this)}createPanner(){return new m(this)}createPeriodicWave(x,w,C={disableNormalization:!1}){return new y(this,{...C,imag:w,real:x})}createStereoPanner(){return new T(this)}createWaveShaper(){return new k(this)}decodeAudioData(x,w,C){return l(this._nativeContext,x).then(v=>(typeof w=="function"&&w(v),v),v=>{throw typeof C=="function"&&C(v),v})}},Qc={Q:1,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",detune:0,frequency:350,gain:0,type:"lowpass"},Zc=(o,t,e,n,s,i,r,a)=>class extends o{constructor(l,u){const h=i(l),d={...Qc,...u},p=s(h,d),f=r(h),g=f?e():null;super(l,!1,p,g),this._Q=t(this,f,p.Q,Pt,Ft),this._detune=t(this,f,p.detune,1200*Math.log2(Pt),-1200*Math.log2(Pt)),this._frequency=t(this,f,p.frequency,l.sampleRate/2,0),this._gain=t(this,f,p.gain,40*Math.log10(Pt),Ft),this._nativeBiquadFilterNode=p,a(this,1)}get detune(){return this._detune}get frequency(){return this._frequency}get gain(){return this._gain}get Q(){return this._Q}get type(){return this._nativeBiquadFilterNode.type}set type(l){this._nativeBiquadFilterNode.type=l}getFrequencyResponse(l,u,h){try{this._nativeBiquadFilterNode.getFrequencyResponse(l,u,h)}catch(d){throw d.code===11?n():d}if(l.length!==u.length||u.length!==h.length)throw n()}},Kc=(o,t,e,n,s)=>()=>{const i=new WeakMap,r=async(a,c)=>{let l=e(a);const u=Rt(l,c);if(!u){const h={Q:l.Q.value,channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,detune:l.detune.value,frequency:l.frequency.value,gain:l.gain.value,type:l.type};l=t(c,h)}return i.set(c,l),u?(await o(c,a.Q,l.Q),await o(c,a.detune,l.detune),await o(c,a.frequency,l.frequency),await o(c,a.gain,l.gain)):(await n(c,a.Q,l.Q),await n(c,a.detune,l.detune),await n(c,a.frequency,l.frequency),await n(c,a.gain,l.gain)),await s(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},Jc=(o,t)=>(e,n)=>{const s=t.get(e);if(s!==void 0)return s;const i=o.get(e);if(i!==void 0)return i;try{const r=n();return r instanceof Promise?(o.set(e,r),r.catch(()=>!1).then(a=>(o.delete(e),t.set(e,a),a))):(t.set(e,r),r)}catch{return t.set(e,!1),!1}},tl={channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:6},el=(o,t,e,n,s)=>class extends o{constructor(r,a){const c=n(r),l={...tl,...a},u=e(c,l),h=s(c)?t():null;super(r,!1,u,h)}},nl=(o,t,e)=>()=>{const n=new WeakMap,s=async(i,r)=>{let a=t(i);if(!Rt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,numberOfInputs:a.numberOfInputs};a=o(r,l)}return n.set(r,a),await e(i,r,a),a};return{render(i,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):s(i,r)}}},sl={channelCount:6,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:6},il=(o,t,e,n,s,i)=>class extends o{constructor(a,c){const l=n(a),u=i({...sl,...c}),h=e(l,u),d=s(l)?t():null;super(a,!1,h,d)}},ol=(o,t,e)=>()=>{const n=new WeakMap,s=async(i,r)=>{let a=t(i);if(!Rt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,numberOfOutputs:a.numberOfOutputs};a=o(r,l)}return n.set(r,a),await e(i,r,a),a};return{render(i,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):s(i,r)}}},rl=o=>(t,e,n)=>o(e,t,n),al=o=>(t,e,n=0,s=0)=>{const i=t[n];if(i===void 0)throw o();return is(e)?i.connect(e,0,s):i.connect(e,0)},cl=o=>(t,e)=>{const n=o(t,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),s=t.createBuffer(1,2,44100);return n.buffer=s,n.loop=!0,n.connect(e),n.start(),()=>{n.stop(),n.disconnect(e)}},ll={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",offset:1},ul=(o,t,e,n,s,i,r)=>class extends o{constructor(c,l){const u=s(c),h={...ll,...l},d=n(u,h),p=i(u),f=p?e():null;super(c,!1,d,f),this._constantSourceNodeRenderer=f,this._nativeConstantSourceNode=d,this._offset=t(this,p,d.offset,Pt,Ft),this._onended=null}get offset(){return this._offset}get onended(){return this._onended}set onended(c){const l=typeof c=="function"?r(this,c):null;this._nativeConstantSourceNode.onended=l;const u=this._nativeConstantSourceNode.onended;this._onended=u!==null&&u===l?c:u}start(c=0){if(this._nativeConstantSourceNode.start(c),this._constantSourceNodeRenderer!==null&&(this._constantSourceNodeRenderer.start=c),this.context.state!=="closed"){an(this);const l=()=>{this._nativeConstantSourceNode.removeEventListener("ended",l),me(this)&&An(this)};this._nativeConstantSourceNode.addEventListener("ended",l)}}stop(c=0){this._nativeConstantSourceNode.stop(c),this._constantSourceNodeRenderer!==null&&(this._constantSourceNodeRenderer.stop=c)}},hl=(o,t,e,n,s)=>()=>{const i=new WeakMap;let r=null,a=null;const c=async(l,u)=>{let h=e(l);const d=Rt(h,u);if(!d){const p={channelCount:h.channelCount,channelCountMode:h.channelCountMode,channelInterpretation:h.channelInterpretation,offset:h.offset.value};h=t(u,p),r!==null&&h.start(r),a!==null&&h.stop(a)}return i.set(u,h),d?await o(u,l.offset,h.offset):await n(u,l.offset,h.offset),await s(l,u,h),h};return{set start(l){r=l},set stop(l){a=l},render(l,u){const h=i.get(u);return h!==void 0?Promise.resolve(h):c(l,u)}}},dl=o=>t=>(o[0]=t,o[0]),pl={buffer:null,channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",disableNormalization:!1},fl=(o,t,e,n,s,i)=>class extends o{constructor(a,c){const l=n(a),u={...pl,...c},h=e(l,u),p=s(l)?t():null;super(a,!1,h,p),this._isBufferNullified=!1,this._nativeConvolverNode=h,u.buffer!==null&&i(this,u.buffer.duration)}get buffer(){return this._isBufferNullified?null:this._nativeConvolverNode.buffer}set buffer(a){if(this._nativeConvolverNode.buffer=a,a===null&&this._nativeConvolverNode.buffer!==null){const c=this._nativeConvolverNode.context;this._nativeConvolverNode.buffer=c.createBuffer(1,1,c.sampleRate),this._isBufferNullified=!0,i(this,0)}else this._isBufferNullified=!1,i(this,this._nativeConvolverNode.buffer===null?0:this._nativeConvolverNode.buffer.duration)}get normalize(){return this._nativeConvolverNode.normalize}set normalize(a){this._nativeConvolverNode.normalize=a}},ml=(o,t,e)=>()=>{const n=new WeakMap,s=async(i,r)=>{let a=t(i);if(!Rt(a,r)){const l={buffer:a.buffer,channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,disableNormalization:!a.normalize};a=o(r,l)}return n.set(r,a),dn(a)?await e(i,r,a.inputs[0]):await e(i,r,a),a};return{render(i,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):s(i,r)}}},gl=(o,t)=>(e,n,s)=>{if(t===null)throw new Error("Missing the native OfflineAudioContext constructor.");try{return new t(e,n,s)}catch(i){throw i.name==="SyntaxError"?o():i}},_l=()=>new DOMException("","DataCloneError"),ao=o=>{const{port1:t,port2:e}=new MessageChannel;return new Promise(n=>{const s=()=>{e.onmessage=null,t.close(),e.close(),n()};e.onmessage=()=>s();try{t.postMessage(o,[o])}catch{}finally{s()}})},yl=(o,t,e,n,s,i,r,a,c,l,u)=>(h,d)=>{const p=r(h)?h:i(h);if(s.has(d)){const f=e();return Promise.reject(f)}try{s.add(d)}catch{}return t(c,()=>c(p))?p.decodeAudioData(d).then(f=>(ao(d).catch(()=>{}),t(a,()=>a(f))||u(f),o.add(f),f)):new Promise((f,g)=>{const m=async()=>{try{await ao(d)}catch{}},y=T=>{g(T),m()};try{p.decodeAudioData(d,T=>{typeof T.copyFromChannel!="function"&&(l(T),ei(T)),o.add(T),m().then(()=>f(T))},T=>{y(T===null?n():T)})}catch(T){y(T)}})},vl=(o,t,e,n,s,i,r,a)=>(c,l)=>{const u=t.get(c);if(u===void 0)throw new Error("Missing the expected cycle count.");const h=i(c.context),d=a(h);if(u===l){if(t.delete(c),!d&&r(c)){const p=n(c),{outputs:f}=e(c);for(const g of f)if(In(g)){const m=n(g[0]);o(p,m,g[1],g[2])}else{const m=s(g[0]);p.connect(m,g[1])}}}else t.set(c,u-l)},bl={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",delayTime:0,maxDelayTime:1},xl=(o,t,e,n,s,i,r)=>class extends o{constructor(c,l){const u=s(c),h={...bl,...l},d=n(u,h),p=i(u),f=p?e(h.maxDelayTime):null;super(c,!1,d,f),this._delayTime=t(this,p,d.delayTime),r(this,h.maxDelayTime)}get delayTime(){return this._delayTime}},wl=(o,t,e,n,s)=>i=>{const r=new WeakMap,a=async(c,l)=>{let u=e(c);const h=Rt(u,l);if(!h){const d={channelCount:u.channelCount,channelCountMode:u.channelCountMode,channelInterpretation:u.channelInterpretation,delayTime:u.delayTime.value,maxDelayTime:i};u=t(l,d)}return r.set(l,u),h?await o(l,c.delayTime,u.delayTime):await n(l,c.delayTime,u.delayTime),await s(c,l,u),u};return{render(c,l){const u=r.get(l);return u!==void 0?Promise.resolve(u):a(c,l)}}},Tl=o=>(t,e,n,s)=>o(t[s],i=>i[0]===e&&i[1]===n),Cl=o=>(t,e)=>{o(t).delete(e)},kl=o=>"delayTime"in o,El=(o,t,e)=>function n(s,i){const r=es(i)?i:e(o,i);if(kl(r))return[];if(s[0]===r)return[s];if(s.includes(r))return[];const{outputs:a}=t(r);return Array.from(a).map(c=>n([...s,r],c[0])).reduce((c,l)=>c.concat(l),[])},Gn=(o,t,e)=>{const n=t[e];if(n===void 0)throw o();return n},Sl=o=>(t,e=void 0,n=void 0,s=0)=>e===void 0?t.forEach(i=>i.disconnect()):typeof e=="number"?Gn(o,t,e).disconnect():is(e)?n===void 0?t.forEach(i=>i.disconnect(e)):s===void 0?Gn(o,t,n).disconnect(e,0):Gn(o,t,n).disconnect(e,0,s):n===void 0?t.forEach(i=>i.disconnect(e)):Gn(o,t,n).disconnect(e,0),Al={attack:.003,channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",knee:30,ratio:12,release:.25,threshold:-24},Ml=(o,t,e,n,s,i,r,a)=>class extends o{constructor(l,u){const h=i(l),d={...Al,...u},p=n(h,d),f=r(h),g=f?e():null;super(l,!1,p,g),this._attack=t(this,f,p.attack),this._knee=t(this,f,p.knee),this._nativeDynamicsCompressorNode=p,this._ratio=t(this,f,p.ratio),this._release=t(this,f,p.release),this._threshold=t(this,f,p.threshold),a(this,.006)}get attack(){return this._attack}get channelCount(){return this._nativeDynamicsCompressorNode.channelCount}set channelCount(l){const u=this._nativeDynamicsCompressorNode.channelCount;if(this._nativeDynamicsCompressorNode.channelCount=l,l>2)throw this._nativeDynamicsCompressorNode.channelCount=u,s()}get channelCountMode(){return this._nativeDynamicsCompressorNode.channelCountMode}set channelCountMode(l){const u=this._nativeDynamicsCompressorNode.channelCountMode;if(this._nativeDynamicsCompressorNode.channelCountMode=l,l==="max")throw this._nativeDynamicsCompressorNode.channelCountMode=u,s()}get knee(){return this._knee}get ratio(){return this._ratio}get reduction(){return typeof this._nativeDynamicsCompressorNode.reduction.value=="number"?this._nativeDynamicsCompressorNode.reduction.value:this._nativeDynamicsCompressorNode.reduction}get release(){return this._release}get threshold(){return this._threshold}},Il=(o,t,e,n,s)=>()=>{const i=new WeakMap,r=async(a,c)=>{let l=e(a);const u=Rt(l,c);if(!u){const h={attack:l.attack.value,channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,knee:l.knee.value,ratio:l.ratio.value,release:l.release.value,threshold:l.threshold.value};l=t(c,h)}return i.set(c,l),u?(await o(c,a.attack,l.attack),await o(c,a.knee,l.knee),await o(c,a.ratio,l.ratio),await o(c,a.release,l.release),await o(c,a.threshold,l.threshold)):(await n(c,a.attack,l.attack),await n(c,a.knee,l.knee),await n(c,a.ratio,l.ratio),await n(c,a.release,l.release),await n(c,a.threshold,l.threshold)),await s(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},Rl=()=>new DOMException("","EncodingError"),Pl=o=>t=>new Promise((e,n)=>{if(o===null){n(new SyntaxError);return}const s=o.document.head;if(s===null)n(new SyntaxError);else{const i=o.document.createElement("script"),r=new Blob([t],{type:"application/javascript"}),a=URL.createObjectURL(r),c=o.onerror,l=()=>{o.onerror=c,URL.revokeObjectURL(a)};o.onerror=(u,h,d,p,f)=>{if(h===a||h===o.location.href&&d===1&&p===1)return l(),n(f),!1;if(c!==null)return c(u,h,d,p,f)},i.onerror=()=>{l(),n(new SyntaxError)},i.onload=()=>{l(),e()},i.src=a,i.type="module",s.appendChild(i)}}),Nl=o=>class{constructor(e){this._nativeEventTarget=e,this._listeners=new WeakMap}addEventListener(e,n,s){if(n!==null){let i=this._listeners.get(n);i===void 0&&(i=o(this,n),typeof n=="function"&&this._listeners.set(n,i)),this._nativeEventTarget.addEventListener(e,i,s)}}dispatchEvent(e){return this._nativeEventTarget.dispatchEvent(e)}removeEventListener(e,n,s){const i=n===null?void 0:this._listeners.get(n);this._nativeEventTarget.removeEventListener(e,i===void 0?null:i,s)}},Dl=o=>(t,e,n)=>{Object.defineProperties(o,{currentFrame:{configurable:!0,get(){return Math.round(t*e)}},currentTime:{configurable:!0,get(){return t}}});try{return n()}finally{o!==null&&(delete o.currentFrame,delete o.currentTime)}},Fl=o=>async t=>{try{const e=await fetch(t);if(e.ok)return[await e.text(),e.url]}catch{}throw o()},Ol={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",gain:1},Bl=(o,t,e,n,s,i)=>class extends o{constructor(a,c){const l=s(a),u={...Ol,...c},h=n(l,u),d=i(l),p=d?e():null;super(a,!1,h,p),this._gain=t(this,d,h.gain,Pt,Ft)}get gain(){return this._gain}},Ll=(o,t,e,n,s)=>()=>{const i=new WeakMap,r=async(a,c)=>{let l=e(a);const u=Rt(l,c);if(!u){const h={channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,gain:l.gain.value};l=t(c,h)}return i.set(c,l),u?await o(c,a.gain,l.gain):await n(c,a.gain,l.gain),await s(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},Vl=(o,t)=>e=>t(o,e),ql=o=>t=>{const e=o(t);if(e.renderer===null)throw new Error("Missing the renderer of the given AudioNode in the audio graph.");return e.renderer},zl=o=>t=>{var e;return(e=o.get(t))!==null&&e!==void 0?e:0},Ul=o=>t=>{const e=o(t);if(e.renderer===null)throw new Error("Missing the renderer of the given AudioParam in the audio graph.");return e.renderer},jl=o=>t=>o.get(t),wt=()=>new DOMException("","InvalidStateError"),Wl=o=>t=>{const e=o.get(t);if(e===void 0)throw wt();return e},$l=(o,t)=>e=>{let n=o.get(e);if(n!==void 0)return n;if(t===null)throw new Error("Missing the native OfflineAudioContext constructor.");return n=new t(1,1,44100),o.set(e,n),n},Gl=o=>t=>{const e=o.get(t);if(e===void 0)throw new Error("The context has no set of AudioWorkletNodes.");return e},gs=()=>new DOMException("","InvalidAccessError"),Xl=o=>{o.getFrequencyResponse=(t=>(e,n,s)=>{if(e.length!==n.length||n.length!==s.length)throw gs();return t.call(o,e,n,s)})(o.getFrequencyResponse)},Hl={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers"},Yl=(o,t,e,n,s,i)=>class extends o{constructor(a,c){const l=n(a),u=s(l),h={...Hl,...c},d=t(l,u?null:a.baseLatency,h),p=u?e(h.feedback,h.feedforward):null;super(a,!1,d,p),Xl(d),this._nativeIIRFilterNode=d,i(this,1)}getFrequencyResponse(a,c,l){return this._nativeIIRFilterNode.getFrequencyResponse(a,c,l)}},Xo=(o,t,e,n,s,i,r,a,c,l,u)=>{const h=l.length;let d=a;for(let p=0;p<h;p+=1){let f=e[0]*l[p];for(let g=1;g<s;g+=1){const m=d-g&c-1;f+=e[g]*i[m],f-=o[g]*r[m]}for(let g=s;g<n;g+=1)f+=e[g]*i[d-g&c-1];for(let g=s;g<t;g+=1)f-=o[g]*r[d-g&c-1];i[d]=l[p],r[d]=f,d=d+1&c-1,u[p]=f}return d},Ql=(o,t,e,n)=>{const s=e instanceof Float64Array?e:new Float64Array(e),i=n instanceof Float64Array?n:new Float64Array(n),r=s.length,a=i.length,c=Math.min(r,a);if(s[0]!==1){for(let f=0;f<r;f+=1)i[f]/=s[0];for(let f=1;f<a;f+=1)s[f]/=s[0]}const l=32,u=new Float32Array(l),h=new Float32Array(l),d=t.createBuffer(o.numberOfChannels,o.length,o.sampleRate),p=o.numberOfChannels;for(let f=0;f<p;f+=1){const g=o.getChannelData(f),m=d.getChannelData(f);u.fill(0),h.fill(0),Xo(s,r,i,a,c,u,h,0,l,g,m)}return d},Zl=(o,t,e,n,s)=>(i,r)=>{const a=new WeakMap;let c=null;const l=async(u,h)=>{let d=null,p=t(u);const f=Rt(p,h);if(h.createIIRFilter===void 0?d=o(h,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}):f||(p=h.createIIRFilter(r,i)),a.set(h,d===null?p:d),d!==null){if(c===null){if(e===null)throw new Error("Missing the native OfflineAudioContext constructor.");const m=new e(u.context.destination.channelCount,u.context.length,h.sampleRate);c=(async()=>{await n(u,m,m.destination);const y=await s(m);return Ql(y,h,i,r)})()}const g=await c;return d.buffer=g,d.start(0),d}return await n(u,h,p),p};return{render(u,h){const d=a.get(h);return d!==void 0?Promise.resolve(d):l(u,h)}}},Kl=(o,t,e,n,s,i)=>r=>(a,c)=>{const l=o.get(a);if(l===void 0){if(!r&&i(a)){const u=n(a),{outputs:h}=e(a);for(const d of h)if(In(d)){const p=n(d[0]);t(u,p,d[1],d[2])}else{const p=s(d[0]);u.disconnect(p,d[1])}}o.set(a,c)}else o.set(a,l+c)},Jl=(o,t)=>e=>{const n=o.get(e);return t(n)||t(e)},tu=(o,t)=>e=>o.has(e)||t(e),eu=(o,t)=>e=>o.has(e)||t(e),nu=(o,t)=>e=>{const n=o.get(e);return t(n)||t(e)},su=o=>t=>o!==null&&t instanceof o,iu=o=>t=>o!==null&&typeof o.AudioNode=="function"&&t instanceof o.AudioNode,ou=o=>t=>o!==null&&typeof o.AudioParam=="function"&&t instanceof o.AudioParam,ru=(o,t)=>e=>o(e)||t(e),au=o=>t=>o!==null&&t instanceof o,cu=o=>o!==null&&o.isSecureContext,lu=(o,t,e,n)=>class extends o{constructor(i,r){const a=e(i),c=t(a,r);if(n(a))throw TypeError();super(i,!0,c,null),this._nativeMediaElementAudioSourceNode=c}get mediaElement(){return this._nativeMediaElementAudioSourceNode.mediaElement}},uu={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers"},hu=(o,t,e,n)=>class extends o{constructor(i,r){const a=e(i);if(n(a))throw new TypeError;const c={...uu,...r},l=t(a,c);super(i,!1,l,null),this._nativeMediaStreamAudioDestinationNode=l}get stream(){return this._nativeMediaStreamAudioDestinationNode.stream}},du=(o,t,e,n)=>class extends o{constructor(i,r){const a=e(i),c=t(a,r);if(n(a))throw new TypeError;super(i,!0,c,null),this._nativeMediaStreamAudioSourceNode=c}get mediaStream(){return this._nativeMediaStreamAudioSourceNode.mediaStream}},pu=(o,t,e)=>class extends o{constructor(s,i){const r=e(s),a=t(r,i);super(s,!0,a,null)}},fu=(o,t,e,n,s,i)=>class extends e{constructor(a,c){super(a),this._nativeContext=a,fs.set(this,a),n(a)&&s.set(a,new Set),this._destination=new o(this,c),this._listener=t(this,a),this._onstatechange=null}get currentTime(){return this._nativeContext.currentTime}get destination(){return this._destination}get listener(){return this._listener}get onstatechange(){return this._onstatechange}set onstatechange(a){const c=typeof a=="function"?i(this,a):null;this._nativeContext.onstatechange=c;const l=this._nativeContext.onstatechange;this._onstatechange=l!==null&&l===c?a:l}get sampleRate(){return this._nativeContext.sampleRate}get state(){return this._nativeContext.state}},Tn=o=>{const t=new Uint32Array([1179011410,40,1163280727,544501094,16,131073,44100,176400,1048580,1635017060,4,0]);try{const e=o.decodeAudioData(t.buffer,()=>{});return e===void 0?!1:(e.catch(()=>{}),!0)}catch{}return!1},mu=(o,t)=>(e,n,s)=>{const i=new Set;return e.connect=(r=>(a,c=0,l=0)=>{const u=i.size===0;if(t(a))return r.call(e,a,c,l),o(i,[a,c,l],h=>h[0]===a&&h[1]===c&&h[2]===l,!0),u&&n(),a;r.call(e,a,c),o(i,[a,c],h=>h[0]===a&&h[1]===c,!0),u&&n()})(e.connect),e.disconnect=(r=>(a,c,l)=>{const u=i.size>0;if(a===void 0)r.apply(e),i.clear();else if(typeof a=="number"){r.call(e,a);for(const d of i)d[1]===a&&i.delete(d)}else{t(a)?r.call(e,a,c,l):r.call(e,a,c);for(const d of i)d[0]===a&&(c===void 0||d[1]===c)&&(l===void 0||d[2]===l)&&i.delete(d)}const h=i.size===0;u&&h&&s()})(e.disconnect),e},ct=(o,t,e)=>{const n=t[e];n!==void 0&&n!==o[e]&&(o[e]=n)},bt=(o,t)=>{ct(o,t,"channelCount"),ct(o,t,"channelCountMode"),ct(o,t,"channelInterpretation")},co=o=>typeof o.getFloatTimeDomainData=="function",gu=o=>{o.getFloatTimeDomainData=t=>{const e=new Uint8Array(t.length);o.getByteTimeDomainData(e);const n=Math.max(e.length,o.fftSize);for(let s=0;s<n;s+=1)t[s]=(e[s]-128)*.0078125;return t}},_u=(o,t)=>(e,n)=>{const s=e.createAnalyser();if(bt(s,n),!(n.maxDecibels>n.minDecibels))throw t();return ct(s,n,"fftSize"),ct(s,n,"maxDecibels"),ct(s,n,"minDecibels"),ct(s,n,"smoothingTimeConstant"),o(co,()=>co(s))||gu(s),s},yu=o=>o===null?null:o.hasOwnProperty("AudioBuffer")?o.AudioBuffer:null,pt=(o,t,e)=>{const n=t[e];n!==void 0&&n!==o[e].value&&(o[e].value=n)},vu=o=>{o.start=(t=>{let e=!1;return(n=0,s=0,i)=>{if(e)throw wt();t.call(o,n,s,i),e=!0}})(o.start)},ii=o=>{o.start=(t=>(e=0,n=0,s)=>{if(typeof s=="number"&&s<0||n<0||e<0)throw new RangeError("The parameters can't be negative.");t.call(o,e,n,s)})(o.start)},oi=o=>{o.stop=(t=>(e=0)=>{if(e<0)throw new RangeError("The parameter can't be negative.");t.call(o,e)})(o.stop)},bu=(o,t,e,n,s,i,r,a,c,l,u)=>(h,d)=>{const p=h.createBufferSource();return bt(p,d),pt(p,d,"playbackRate"),ct(p,d,"buffer"),ct(p,d,"loop"),ct(p,d,"loopEnd"),ct(p,d,"loopStart"),t(e,()=>e(h))||vu(p),t(n,()=>n(h))||c(p),t(s,()=>s(h))||l(p,h),t(i,()=>i(h))||ii(p),t(r,()=>r(h))||u(p,h),t(a,()=>a(h))||oi(p),o(h,p),p},xu=o=>o===null?null:o.hasOwnProperty("AudioContext")?o.AudioContext:o.hasOwnProperty("webkitAudioContext")?o.webkitAudioContext:null,wu=(o,t)=>(e,n,s)=>{const i=e.destination;if(i.channelCount!==n)try{i.channelCount=n}catch{}s&&i.channelCountMode!=="explicit"&&(i.channelCountMode="explicit"),i.maxChannelCount===0&&Object.defineProperty(i,"maxChannelCount",{value:n});const r=o(e,{channelCount:n,channelCountMode:i.channelCountMode,channelInterpretation:i.channelInterpretation,gain:1});return t(r,"channelCount",a=>()=>a.call(r),a=>c=>{a.call(r,c);try{i.channelCount=c}catch(l){if(c>i.maxChannelCount)throw l}}),t(r,"channelCountMode",a=>()=>a.call(r),a=>c=>{a.call(r,c),i.channelCountMode=c}),t(r,"channelInterpretation",a=>()=>a.call(r),a=>c=>{a.call(r,c),i.channelInterpretation=c}),Object.defineProperty(r,"maxChannelCount",{get:()=>i.maxChannelCount}),r.connect(i),r},Tu=o=>o===null?null:o.hasOwnProperty("AudioWorkletNode")?o.AudioWorkletNode:null,Cu=o=>{const{port1:t}=new MessageChannel;try{t.postMessage(o)}finally{t.close()}},ku=(o,t,e,n,s)=>(i,r,a,c,l,u)=>{if(a!==null)try{const h=new a(i,c,u),d=new Map;let p=null;if(Object.defineProperties(h,{channelCount:{get:()=>u.channelCount,set:()=>{throw o()}},channelCountMode:{get:()=>"explicit",set:()=>{throw o()}},onprocessorerror:{get:()=>p,set:f=>{typeof p=="function"&&h.removeEventListener("processorerror",p),p=typeof f=="function"?f:null,typeof p=="function"&&h.addEventListener("processorerror",p)}}}),h.addEventListener=(f=>(...g)=>{if(g[0]==="processorerror"){const m=typeof g[1]=="function"?g[1]:typeof g[1]=="object"&&g[1]!==null&&typeof g[1].handleEvent=="function"?g[1].handleEvent:null;if(m!==null){const y=d.get(g[1]);y!==void 0?g[1]=y:(g[1]=T=>{T.type==="error"?(Object.defineProperties(T,{type:{value:"processorerror"}}),m(T)):m(new ErrorEvent(g[0],{...T}))},d.set(m,g[1]))}}return f.call(h,"error",g[1],g[2]),f.call(h,...g)})(h.addEventListener),h.removeEventListener=(f=>(...g)=>{if(g[0]==="processorerror"){const m=d.get(g[1]);m!==void 0&&(d.delete(g[1]),g[1]=m)}return f.call(h,"error",g[1],g[2]),f.call(h,g[0],g[1],g[2])})(h.removeEventListener),u.numberOfOutputs!==0){const f=e(i,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});return h.connect(f).connect(i.destination),s(h,()=>f.disconnect(),()=>f.connect(i.destination))}return h}catch(h){throw h.code===11?n():h}if(l===void 0)throw n();return Cu(u),t(i,r,l,u)},Ho=(o,t)=>o===null?512:Math.max(512,Math.min(16384,Math.pow(2,Math.round(Math.log2(o*t))))),Eu=o=>new Promise((t,e)=>{const{port1:n,port2:s}=new MessageChannel;n.onmessage=({data:i})=>{n.close(),s.close(),t(i)},n.onmessageerror=({data:i})=>{n.close(),s.close(),e(i)},s.postMessage(o)}),Su=async(o,t)=>{const e=await Eu(t);return new o(e)},Au=(o,t,e,n)=>{let s=Hs.get(o);s===void 0&&(s=new WeakMap,Hs.set(o,s));const i=Su(e,n);return s.set(t,i),i},Mu=(o,t,e,n,s,i,r,a,c,l,u,h,d)=>(p,f,g,m)=>{if(m.numberOfInputs===0&&m.numberOfOutputs===0)throw c();const y=Array.isArray(m.outputChannelCount)?m.outputChannelCount:Array.from(m.outputChannelCount);if(y.some(B=>B<1))throw c();if(y.length!==m.numberOfOutputs)throw t();if(m.channelCountMode!=="explicit")throw c();const T=m.channelCount*m.numberOfInputs,k=y.reduce((B,j)=>B+j,0),E=g.parameterDescriptors===void 0?0:g.parameterDescriptors.length;if(T+E>6||k>6)throw c();const x=new MessageChannel,w=[],C=[];for(let B=0;B<m.numberOfInputs;B+=1)w.push(r(p,{channelCount:m.channelCount,channelCountMode:m.channelCountMode,channelInterpretation:m.channelInterpretation,gain:1})),C.push(s(p,{channelCount:m.channelCount,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:m.channelCount}));const v=[];if(g.parameterDescriptors!==void 0)for(const{defaultValue:B,maxValue:j,minValue:vt,name:lt}of g.parameterDescriptors){const tt=i(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:m.parameterData[lt]!==void 0?m.parameterData[lt]:B===void 0?0:B});Object.defineProperties(tt.offset,{defaultValue:{get:()=>B===void 0?0:B},maxValue:{get:()=>j===void 0?Pt:j},minValue:{get:()=>vt===void 0?Ft:vt}}),v.push(tt)}const M=n(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:Math.max(1,T+E)}),A=Ho(f,p.sampleRate),S=a(p,A,T+E,Math.max(1,k)),b=s(p,{channelCount:Math.max(1,k),channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:Math.max(1,k)}),I=[];for(let B=0;B<m.numberOfOutputs;B+=1)I.push(n(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:y[B]}));for(let B=0;B<m.numberOfInputs;B+=1){w[B].connect(C[B]);for(let j=0;j<m.channelCount;j+=1)C[B].connect(M,j,B*m.channelCount+j)}const R=new $o(g.parameterDescriptors===void 0?[]:g.parameterDescriptors.map(({name:B},j)=>{const vt=v[j];return vt.connect(M,0,T+j),vt.start(0),[B,vt.offset]}));M.connect(S);let F=m.channelInterpretation,D=null;const L=m.numberOfOutputs===0?[S]:I,U={get bufferSize(){return A},get channelCount(){return m.channelCount},set channelCount(B){throw e()},get channelCountMode(){return m.channelCountMode},set channelCountMode(B){throw e()},get channelInterpretation(){return F},set channelInterpretation(B){for(const j of w)j.channelInterpretation=B;F=B},get context(){return S.context},get inputs(){return w},get numberOfInputs(){return m.numberOfInputs},get numberOfOutputs(){return m.numberOfOutputs},get onprocessorerror(){return D},set onprocessorerror(B){typeof D=="function"&&U.removeEventListener("processorerror",D),D=typeof B=="function"?B:null,typeof D=="function"&&U.addEventListener("processorerror",D)},get parameters(){return R},get port(){return x.port2},addEventListener(...B){return S.addEventListener(B[0],B[1],B[2])},connect:o.bind(null,L),disconnect:l.bind(null,L),dispatchEvent(...B){return S.dispatchEvent(B[0])},removeEventListener(...B){return S.removeEventListener(B[0],B[1],B[2])}},q=new Map;x.port1.addEventListener=(B=>(...j)=>{if(j[0]==="message"){const vt=typeof j[1]=="function"?j[1]:typeof j[1]=="object"&&j[1]!==null&&typeof j[1].handleEvent=="function"?j[1].handleEvent:null;if(vt!==null){const lt=q.get(j[1]);lt!==void 0?j[1]=lt:(j[1]=tt=>{u(p.currentTime,p.sampleRate,()=>vt(tt))},q.set(vt,j[1]))}}return B.call(x.port1,j[0],j[1],j[2])})(x.port1.addEventListener),x.port1.removeEventListener=(B=>(...j)=>{if(j[0]==="message"){const vt=q.get(j[1]);vt!==void 0&&(q.delete(j[1]),j[1]=vt)}return B.call(x.port1,j[0],j[1],j[2])})(x.port1.removeEventListener);let $=null;Object.defineProperty(x.port1,"onmessage",{get:()=>$,set:B=>{typeof $=="function"&&x.port1.removeEventListener("message",$),$=typeof B=="function"?B:null,typeof $=="function"&&(x.port1.addEventListener("message",$),x.port1.start())}}),g.prototype.port=x.port1;let W=null;Au(p,U,g,m).then(B=>W=B);const Q=rs(m.numberOfInputs,m.channelCount),ut=rs(m.numberOfOutputs,y),X=g.parameterDescriptors===void 0?[]:g.parameterDescriptors.reduce((B,{name:j})=>({...B,[j]:new Float32Array(128)}),{});let J=!0;const _t=()=>{m.numberOfOutputs>0&&S.disconnect(b);for(let B=0,j=0;B<m.numberOfOutputs;B+=1){const vt=I[B];for(let lt=0;lt<y[B];lt+=1)b.disconnect(vt,j+lt,lt);j+=y[B]}},V=new Map;S.onaudioprocess=({inputBuffer:B,outputBuffer:j})=>{if(W!==null){const vt=h(U);for(let lt=0;lt<A;lt+=128){for(let tt=0;tt<m.numberOfInputs;tt+=1)for(let ht=0;ht<m.channelCount;ht+=1)os(B,Q[tt],ht,ht,lt);g.parameterDescriptors!==void 0&&g.parameterDescriptors.forEach(({name:tt},ht)=>{os(B,X,tt,T+ht,lt)});for(let tt=0;tt<m.numberOfInputs;tt+=1)for(let ht=0;ht<y[tt];ht+=1)ut[tt][ht].byteLength===0&&(ut[tt][ht]=new Float32Array(128));try{const tt=Q.map((Wt,xe)=>{if(vt[xe].size>0)return V.set(xe,A/128),Wt;const Fs=V.get(xe);return Fs===void 0?[]:(Wt.every(zr=>zr.every(Ur=>Ur===0))&&(Fs===1?V.delete(xe):V.set(xe,Fs-1)),Wt)});J=u(p.currentTime+lt/p.sampleRate,p.sampleRate,()=>W.process(tt,ut,X));for(let Wt=0,xe=0;Wt<m.numberOfOutputs;Wt+=1){for(let yn=0;yn<y[Wt];yn+=1)Go(j,ut[Wt],yn,xe+yn,lt);xe+=y[Wt]}}catch(tt){J=!1,U.dispatchEvent(new ErrorEvent("processorerror",{colno:tt.colno,filename:tt.filename,lineno:tt.lineno,message:tt.message}))}if(!J){for(let tt=0;tt<m.numberOfInputs;tt+=1){w[tt].disconnect(C[tt]);for(let ht=0;ht<m.channelCount;ht+=1)C[lt].disconnect(M,ht,tt*m.channelCount+ht)}if(g.parameterDescriptors!==void 0){const tt=g.parameterDescriptors.length;for(let ht=0;ht<tt;ht+=1){const Wt=v[ht];Wt.disconnect(M,0,T+ht),Wt.stop()}}M.disconnect(S),S.onaudioprocess=null,De?_t():Ze();break}}}};let De=!1;const Fe=r(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0}),Qe=()=>S.connect(Fe).connect(p.destination),Ze=()=>{S.disconnect(Fe),Fe.disconnect()},Vr=()=>{if(J){Ze(),m.numberOfOutputs>0&&S.connect(b);for(let B=0,j=0;B<m.numberOfOutputs;B+=1){const vt=I[B];for(let lt=0;lt<y[B];lt+=1)b.connect(vt,j+lt,lt);j+=y[B]}}De=!0},qr=()=>{J&&(Qe(),_t()),De=!1};return Qe(),d(U,Vr,qr)},Yo=(o,t)=>{const e=o.createBiquadFilter();return bt(e,t),pt(e,t,"Q"),pt(e,t,"detune"),pt(e,t,"frequency"),pt(e,t,"gain"),ct(e,t,"type"),e},Iu=(o,t)=>(e,n)=>{const s=e.createChannelMerger(n.numberOfInputs);return o!==null&&o.name==="webkitAudioContext"&&t(e,s),bt(s,n),s},Ru=o=>{const t=o.numberOfOutputs;Object.defineProperty(o,"channelCount",{get:()=>t,set:e=>{if(e!==t)throw wt()}}),Object.defineProperty(o,"channelCountMode",{get:()=>"explicit",set:e=>{if(e!=="explicit")throw wt()}}),Object.defineProperty(o,"channelInterpretation",{get:()=>"discrete",set:e=>{if(e!=="discrete")throw wt()}})},Rn=(o,t)=>{const e=o.createChannelSplitter(t.numberOfOutputs);return bt(e,t),Ru(e),e},Pu=(o,t,e,n,s)=>(i,r)=>{if(i.createConstantSource===void 0)return e(i,r);const a=i.createConstantSource();return bt(a,r),pt(a,r,"offset"),t(n,()=>n(i))||ii(a),t(s,()=>s(i))||oi(a),o(i,a),a},pn=(o,t)=>(o.connect=t.connect.bind(t),o.disconnect=t.disconnect.bind(t),o),Nu=(o,t,e,n)=>(s,{offset:i,...r})=>{const a=s.createBuffer(1,2,44100),c=t(s,{buffer:null,channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",loop:!1,loopEnd:0,loopStart:0,playbackRate:1}),l=e(s,{...r,gain:i}),u=a.getChannelData(0);u[0]=1,u[1]=1,c.buffer=a,c.loop=!0;const h={get bufferSize(){},get channelCount(){return l.channelCount},set channelCount(f){l.channelCount=f},get channelCountMode(){return l.channelCountMode},set channelCountMode(f){l.channelCountMode=f},get channelInterpretation(){return l.channelInterpretation},set channelInterpretation(f){l.channelInterpretation=f},get context(){return l.context},get inputs(){return[]},get numberOfInputs(){return c.numberOfInputs},get numberOfOutputs(){return l.numberOfOutputs},get offset(){return l.gain},get onended(){return c.onended},set onended(f){c.onended=f},addEventListener(...f){return c.addEventListener(f[0],f[1],f[2])},dispatchEvent(...f){return c.dispatchEvent(f[0])},removeEventListener(...f){return c.removeEventListener(f[0],f[1],f[2])},start(f=0){c.start.call(c,f)},stop(f=0){c.stop.call(c,f)}},d=()=>c.connect(l),p=()=>c.disconnect(l);return o(s,c),n(pn(h,l),d,p)},Du=(o,t)=>(e,n)=>{const s=e.createConvolver();if(bt(s,n),n.disableNormalization===s.normalize&&(s.normalize=!n.disableNormalization),ct(s,n,"buffer"),n.channelCount>2||(t(s,"channelCount",i=>()=>i.call(s),i=>r=>{if(r>2)throw o();return i.call(s,r)}),n.channelCountMode==="max"))throw o();return t(s,"channelCountMode",i=>()=>i.call(s),i=>r=>{if(r==="max")throw o();return i.call(s,r)}),s},Qo=(o,t)=>{const e=o.createDelay(t.maxDelayTime);return bt(e,t),pt(e,t,"delayTime"),e},Fu=o=>(t,e)=>{const n=t.createDynamicsCompressor();if(bt(n,e),e.channelCount>2||e.channelCountMode==="max")throw o();return pt(n,e,"attack"),pt(n,e,"knee"),pt(n,e,"ratio"),pt(n,e,"release"),pt(n,e,"threshold"),n},Vt=(o,t)=>{const e=o.createGain();return bt(e,t),pt(e,t,"gain"),e},Ou=o=>(t,e,n)=>{if(t.createIIRFilter===void 0)return o(t,e,n);const s=t.createIIRFilter(n.feedforward,n.feedback);return bt(s,n),s};function Bu(o,t){const e=t[0]*t[0]+t[1]*t[1];return[(o[0]*t[0]+o[1]*t[1])/e,(o[1]*t[0]-o[0]*t[1])/e]}function Lu(o,t){return[o[0]*t[0]-o[1]*t[1],o[0]*t[1]+o[1]*t[0]]}function lo(o,t){let e=[0,0];for(let n=o.length-1;n>=0;n-=1)e=Lu(e,t),e[0]+=o[n];return e}const Vu=(o,t,e,n)=>(s,i,{channelCount:r,channelCountMode:a,channelInterpretation:c,feedback:l,feedforward:u})=>{const h=Ho(i,s.sampleRate),d=l instanceof Float64Array?l:new Float64Array(l),p=u instanceof Float64Array?u:new Float64Array(u),f=d.length,g=p.length,m=Math.min(f,g);if(f===0||f>20)throw n();if(d[0]===0)throw t();if(g===0||g>20)throw n();if(p[0]===0)throw t();if(d[0]!==1){for(let v=0;v<g;v+=1)p[v]/=d[0];for(let v=1;v<f;v+=1)d[v]/=d[0]}const y=e(s,h,r,r);y.channelCount=r,y.channelCountMode=a,y.channelInterpretation=c;const T=32,k=[],E=[],x=[];for(let v=0;v<r;v+=1){k.push(0);const M=new Float32Array(T),A=new Float32Array(T);M.fill(0),A.fill(0),E.push(M),x.push(A)}y.onaudioprocess=v=>{const M=v.inputBuffer,A=v.outputBuffer,S=M.numberOfChannels;for(let b=0;b<S;b+=1){const I=M.getChannelData(b),R=A.getChannelData(b);k[b]=Xo(d,f,p,g,m,E[b],x[b],k[b],T,I,R)}};const w=s.sampleRate/2;return pn({get bufferSize(){return h},get channelCount(){return y.channelCount},set channelCount(v){y.channelCount=v},get channelCountMode(){return y.channelCountMode},set channelCountMode(v){y.channelCountMode=v},get channelInterpretation(){return y.channelInterpretation},set channelInterpretation(v){y.channelInterpretation=v},get context(){return y.context},get inputs(){return[y]},get numberOfInputs(){return y.numberOfInputs},get numberOfOutputs(){return y.numberOfOutputs},addEventListener(...v){return y.addEventListener(v[0],v[1],v[2])},dispatchEvent(...v){return y.dispatchEvent(v[0])},getFrequencyResponse(v,M,A){if(v.length!==M.length||M.length!==A.length)throw o();const S=v.length;for(let b=0;b<S;b+=1){const I=-Math.PI*(v[b]/w),R=[Math.cos(I),Math.sin(I)],F=lo(p,R),D=lo(d,R),L=Bu(F,D);M[b]=Math.sqrt(L[0]*L[0]+L[1]*L[1]),A[b]=Math.atan2(L[1],L[0])}},removeEventListener(...v){return y.removeEventListener(v[0],v[1],v[2])}},y)},qu=(o,t)=>o.createMediaElementSource(t.mediaElement),zu=(o,t)=>{const e=o.createMediaStreamDestination();return bt(e,t),e.numberOfOutputs===1&&Object.defineProperty(e,"numberOfOutputs",{get:()=>0}),e},Uu=(o,{mediaStream:t})=>{const e=t.getAudioTracks();e.sort((i,r)=>i.id<r.id?-1:i.id>r.id?1:0);const n=e.slice(0,1),s=o.createMediaStreamSource(new MediaStream(n));return Object.defineProperty(s,"mediaStream",{value:t}),s},ju=(o,t)=>(e,{mediaStreamTrack:n})=>{if(typeof e.createMediaStreamTrackSource=="function")return e.createMediaStreamTrackSource(n);const s=new MediaStream([n]),i=e.createMediaStreamSource(s);if(n.kind!=="audio")throw o();if(t(e))throw new TypeError;return i},Wu=o=>o===null?null:o.hasOwnProperty("OfflineAudioContext")?o.OfflineAudioContext:o.hasOwnProperty("webkitOfflineAudioContext")?o.webkitOfflineAudioContext:null,$u=(o,t,e,n,s,i)=>(r,a)=>{const c=r.createOscillator();return bt(c,a),pt(c,a,"detune"),pt(c,a,"frequency"),a.periodicWave!==void 0?c.setPeriodicWave(a.periodicWave):ct(c,a,"type"),t(e,()=>e(r))||ii(c),t(n,()=>n(r))||i(c,r),t(s,()=>s(r))||oi(c),o(r,c),c},Gu=o=>(t,e)=>{const n=t.createPanner();return n.orientationX===void 0?o(t,e):(bt(n,e),pt(n,e,"orientationX"),pt(n,e,"orientationY"),pt(n,e,"orientationZ"),pt(n,e,"positionX"),pt(n,e,"positionY"),pt(n,e,"positionZ"),ct(n,e,"coneInnerAngle"),ct(n,e,"coneOuterAngle"),ct(n,e,"coneOuterGain"),ct(n,e,"distanceModel"),ct(n,e,"maxDistance"),ct(n,e,"panningModel"),ct(n,e,"refDistance"),ct(n,e,"rolloffFactor"),n)},Xu=(o,t,e,n,s,i,r,a,c,l)=>(u,{coneInnerAngle:h,coneOuterAngle:d,coneOuterGain:p,distanceModel:f,maxDistance:g,orientationX:m,orientationY:y,orientationZ:T,panningModel:k,positionX:E,positionY:x,positionZ:w,refDistance:C,rolloffFactor:v,...M})=>{const A=u.createPanner();if(M.channelCount>2||M.channelCountMode==="max")throw r();bt(A,M);const S={channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete"},b=e(u,{...S,channelInterpretation:"speakers",numberOfInputs:6}),I=n(u,{...M,gain:1}),R=n(u,{...S,gain:1}),F=n(u,{...S,gain:0}),D=n(u,{...S,gain:0}),L=n(u,{...S,gain:0}),U=n(u,{...S,gain:0}),q=n(u,{...S,gain:0}),$=s(u,256,6,1),W=i(u,{...S,curve:new Float32Array([1,1]),oversample:"none"});let P=[m,y,T],Q=[E,x,w];const ut=new Float32Array(1);$.onaudioprocess=({inputBuffer:V})=>{const De=[c(V,ut,0),c(V,ut,1),c(V,ut,2)];De.some((Qe,Ze)=>Qe!==P[Ze])&&(A.setOrientation(...De),P=De);const Fe=[c(V,ut,3),c(V,ut,4),c(V,ut,5)];Fe.some((Qe,Ze)=>Qe!==Q[Ze])&&(A.setPosition(...Fe),Q=Fe)},Object.defineProperty(F.gain,"defaultValue",{get:()=>0}),Object.defineProperty(D.gain,"defaultValue",{get:()=>0}),Object.defineProperty(L.gain,"defaultValue",{get:()=>0}),Object.defineProperty(U.gain,"defaultValue",{get:()=>0}),Object.defineProperty(q.gain,"defaultValue",{get:()=>0});const X={get bufferSize(){},get channelCount(){return A.channelCount},set channelCount(V){if(V>2)throw r();I.channelCount=V,A.channelCount=V},get channelCountMode(){return A.channelCountMode},set channelCountMode(V){if(V==="max")throw r();I.channelCountMode=V,A.channelCountMode=V},get channelInterpretation(){return A.channelInterpretation},set channelInterpretation(V){I.channelInterpretation=V,A.channelInterpretation=V},get coneInnerAngle(){return A.coneInnerAngle},set coneInnerAngle(V){A.coneInnerAngle=V},get coneOuterAngle(){return A.coneOuterAngle},set coneOuterAngle(V){A.coneOuterAngle=V},get coneOuterGain(){return A.coneOuterGain},set coneOuterGain(V){if(V<0||V>1)throw t();A.coneOuterGain=V},get context(){return A.context},get distanceModel(){return A.distanceModel},set distanceModel(V){A.distanceModel=V},get inputs(){return[I]},get maxDistance(){return A.maxDistance},set maxDistance(V){if(V<0)throw new RangeError;A.maxDistance=V},get numberOfInputs(){return A.numberOfInputs},get numberOfOutputs(){return A.numberOfOutputs},get orientationX(){return R.gain},get orientationY(){return F.gain},get orientationZ(){return D.gain},get panningModel(){return A.panningModel},set panningModel(V){A.panningModel=V},get positionX(){return L.gain},get positionY(){return U.gain},get positionZ(){return q.gain},get refDistance(){return A.refDistance},set refDistance(V){if(V<0)throw new RangeError;A.refDistance=V},get rolloffFactor(){return A.rolloffFactor},set rolloffFactor(V){if(V<0)throw new RangeError;A.rolloffFactor=V},addEventListener(...V){return I.addEventListener(V[0],V[1],V[2])},dispatchEvent(...V){return I.dispatchEvent(V[0])},removeEventListener(...V){return I.removeEventListener(V[0],V[1],V[2])}};h!==X.coneInnerAngle&&(X.coneInnerAngle=h),d!==X.coneOuterAngle&&(X.coneOuterAngle=d),p!==X.coneOuterGain&&(X.coneOuterGain=p),f!==X.distanceModel&&(X.distanceModel=f),g!==X.maxDistance&&(X.maxDistance=g),m!==X.orientationX.value&&(X.orientationX.value=m),y!==X.orientationY.value&&(X.orientationY.value=y),T!==X.orientationZ.value&&(X.orientationZ.value=T),k!==X.panningModel&&(X.panningModel=k),E!==X.positionX.value&&(X.positionX.value=E),x!==X.positionY.value&&(X.positionY.value=x),w!==X.positionZ.value&&(X.positionZ.value=w),C!==X.refDistance&&(X.refDistance=C),v!==X.rolloffFactor&&(X.rolloffFactor=v),(P[0]!==1||P[1]!==0||P[2]!==0)&&A.setOrientation(...P),(Q[0]!==0||Q[1]!==0||Q[2]!==0)&&A.setPosition(...Q);const J=()=>{I.connect(A),o(I,W,0,0),W.connect(R).connect(b,0,0),W.connect(F).connect(b,0,1),W.connect(D).connect(b,0,2),W.connect(L).connect(b,0,3),W.connect(U).connect(b,0,4),W.connect(q).connect(b,0,5),b.connect($).connect(u.destination)},_t=()=>{I.disconnect(A),a(I,W,0,0),W.disconnect(R),R.disconnect(b),W.disconnect(F),F.disconnect(b),W.disconnect(D),D.disconnect(b),W.disconnect(L),L.disconnect(b),W.disconnect(U),U.disconnect(b),W.disconnect(q),q.disconnect(b),b.disconnect($),$.disconnect(u.destination)};return l(pn(X,A),J,_t)},Hu=o=>(t,{disableNormalization:e,imag:n,real:s})=>{const i=n instanceof Float32Array?n:new Float32Array(n),r=s instanceof Float32Array?s:new Float32Array(s),a=t.createPeriodicWave(r,i,{disableNormalization:e});if(Array.from(n).length<2)throw o();return a},Pn=(o,t,e,n)=>o.createScriptProcessor(t,e,n),Yu=(o,t)=>(e,n)=>{const s=n.channelCountMode;if(s==="clamped-max")throw t();if(e.createStereoPanner===void 0)return o(e,n);const i=e.createStereoPanner();return bt(i,n),pt(i,n,"pan"),Object.defineProperty(i,"channelCountMode",{get:()=>s,set:r=>{if(r!==s)throw t()}}),i},Qu=(o,t,e,n,s,i)=>{const a=new Float32Array([1,1]),c=Math.PI/2,l={channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete"},u={...l,oversample:"none"},h=(f,g,m,y)=>{const T=new Float32Array(16385),k=new Float32Array(16385);for(let M=0;M<16385;M+=1){const A=M/16384*c;T[M]=Math.cos(A),k[M]=Math.sin(A)}const E=e(f,{...l,gain:0}),x=n(f,{...u,curve:T}),w=n(f,{...u,curve:a}),C=e(f,{...l,gain:0}),v=n(f,{...u,curve:k});return{connectGraph(){g.connect(E),g.connect(w.inputs===void 0?w:w.inputs[0]),g.connect(C),w.connect(m),m.connect(x.inputs===void 0?x:x.inputs[0]),m.connect(v.inputs===void 0?v:v.inputs[0]),x.connect(E.gain),v.connect(C.gain),E.connect(y,0,0),C.connect(y,0,1)},disconnectGraph(){g.disconnect(E),g.disconnect(w.inputs===void 0?w:w.inputs[0]),g.disconnect(C),w.disconnect(m),m.disconnect(x.inputs===void 0?x:x.inputs[0]),m.disconnect(v.inputs===void 0?v:v.inputs[0]),x.disconnect(E.gain),v.disconnect(C.gain),E.disconnect(y,0,0),C.disconnect(y,0,1)}}},d=(f,g,m,y)=>{const T=new Float32Array(16385),k=new Float32Array(16385),E=new Float32Array(16385),x=new Float32Array(16385),w=Math.floor(16385/2);for(let L=0;L<16385;L+=1)if(L>w){const U=(L-w)/(16384-w)*c;T[L]=Math.cos(U),k[L]=Math.sin(U),E[L]=0,x[L]=1}else{const U=L/(16384-w)*c;T[L]=1,k[L]=0,E[L]=Math.cos(U),x[L]=Math.sin(U)}const C=t(f,{channelCount:2,channelCountMode:"explicit",channelInterpretation:"discrete",numberOfOutputs:2}),v=e(f,{...l,gain:0}),M=n(f,{...u,curve:T}),A=e(f,{...l,gain:0}),S=n(f,{...u,curve:k}),b=n(f,{...u,curve:a}),I=e(f,{...l,gain:0}),R=n(f,{...u,curve:E}),F=e(f,{...l,gain:0}),D=n(f,{...u,curve:x});return{connectGraph(){g.connect(C),g.connect(b.inputs===void 0?b:b.inputs[0]),C.connect(v,0),C.connect(A,0),C.connect(I,1),C.connect(F,1),b.connect(m),m.connect(M.inputs===void 0?M:M.inputs[0]),m.connect(S.inputs===void 0?S:S.inputs[0]),m.connect(R.inputs===void 0?R:R.inputs[0]),m.connect(D.inputs===void 0?D:D.inputs[0]),M.connect(v.gain),S.connect(A.gain),R.connect(I.gain),D.connect(F.gain),v.connect(y,0,0),I.connect(y,0,0),A.connect(y,0,1),F.connect(y,0,1)},disconnectGraph(){g.disconnect(C),g.disconnect(b.inputs===void 0?b:b.inputs[0]),C.disconnect(v,0),C.disconnect(A,0),C.disconnect(I,1),C.disconnect(F,1),b.disconnect(m),m.disconnect(M.inputs===void 0?M:M.inputs[0]),m.disconnect(S.inputs===void 0?S:S.inputs[0]),m.disconnect(R.inputs===void 0?R:R.inputs[0]),m.disconnect(D.inputs===void 0?D:D.inputs[0]),M.disconnect(v.gain),S.disconnect(A.gain),R.disconnect(I.gain),D.disconnect(F.gain),v.disconnect(y,0,0),I.disconnect(y,0,0),A.disconnect(y,0,1),F.disconnect(y,0,1)}}},p=(f,g,m,y,T)=>{if(g===1)return h(f,m,y,T);if(g===2)return d(f,m,y,T);throw s()};return(f,{channelCount:g,channelCountMode:m,pan:y,...T})=>{if(m==="max")throw s();const k=o(f,{...T,channelCount:1,channelCountMode:m,numberOfInputs:2}),E=e(f,{...T,channelCount:g,channelCountMode:m,gain:1}),x=e(f,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:y});let{connectGraph:w,disconnectGraph:C}=p(f,g,E,x,k);Object.defineProperty(x.gain,"defaultValue",{get:()=>0}),Object.defineProperty(x.gain,"maxValue",{get:()=>1}),Object.defineProperty(x.gain,"minValue",{get:()=>-1});const v={get bufferSize(){},get channelCount(){return E.channelCount},set channelCount(b){E.channelCount!==b&&(M&&C(),{connectGraph:w,disconnectGraph:C}=p(f,b,E,x,k),M&&w()),E.channelCount=b},get channelCountMode(){return E.channelCountMode},set channelCountMode(b){if(b==="clamped-max"||b==="max")throw s();E.channelCountMode=b},get channelInterpretation(){return E.channelInterpretation},set channelInterpretation(b){E.channelInterpretation=b},get context(){return E.context},get inputs(){return[E]},get numberOfInputs(){return E.numberOfInputs},get numberOfOutputs(){return E.numberOfOutputs},get pan(){return x.gain},addEventListener(...b){return E.addEventListener(b[0],b[1],b[2])},dispatchEvent(...b){return E.dispatchEvent(b[0])},removeEventListener(...b){return E.removeEventListener(b[0],b[1],b[2])}};let M=!1;const A=()=>{w(),M=!0},S=()=>{C(),M=!1};return i(pn(v,k),A,S)}},Zu=(o,t,e,n,s,i,r)=>(a,c)=>{const l=a.createWaveShaper();if(i!==null&&i.name==="webkitAudioContext"&&a.createGain().gain.automationRate===void 0)return e(a,c);bt(l,c);const u=c.curve===null||c.curve instanceof Float32Array?c.curve:new Float32Array(c.curve);if(u!==null&&u.length<2)throw t();ct(l,{curve:u},"curve"),ct(l,c,"oversample");let h=null,d=!1;return r(l,"curve",g=>()=>g.call(l),g=>m=>(g.call(l,m),d&&(n(m)&&h===null?h=o(a,l):!n(m)&&h!==null&&(h(),h=null)),m)),s(l,()=>{d=!0,n(l.curve)&&(h=o(a,l))},()=>{d=!1,h!==null&&(h(),h=null)})},Ku=(o,t,e,n,s)=>(i,{curve:r,oversample:a,...c})=>{const l=i.createWaveShaper(),u=i.createWaveShaper();bt(l,c),bt(u,c);const h=e(i,{...c,gain:1}),d=e(i,{...c,gain:-1}),p=e(i,{...c,gain:1}),f=e(i,{...c,gain:-1});let g=null,m=!1,y=null;const T={get bufferSize(){},get channelCount(){return l.channelCount},set channelCount(x){h.channelCount=x,d.channelCount=x,l.channelCount=x,p.channelCount=x,u.channelCount=x,f.channelCount=x},get channelCountMode(){return l.channelCountMode},set channelCountMode(x){h.channelCountMode=x,d.channelCountMode=x,l.channelCountMode=x,p.channelCountMode=x,u.channelCountMode=x,f.channelCountMode=x},get channelInterpretation(){return l.channelInterpretation},set channelInterpretation(x){h.channelInterpretation=x,d.channelInterpretation=x,l.channelInterpretation=x,p.channelInterpretation=x,u.channelInterpretation=x,f.channelInterpretation=x},get context(){return l.context},get curve(){return y},set curve(x){if(x!==null&&x.length<2)throw t();if(x===null)l.curve=x,u.curve=x;else{const w=x.length,C=new Float32Array(w+2-w%2),v=new Float32Array(w+2-w%2);C[0]=x[0],v[0]=-x[w-1];const M=Math.ceil((w+1)/2),A=(w+1)/2-1;for(let S=1;S<M;S+=1){const b=S/M*A,I=Math.floor(b),R=Math.ceil(b);C[S]=I===R?x[I]:(1-(b-I))*x[I]+(1-(R-b))*x[R],v[S]=I===R?-x[w-1-I]:-((1-(b-I))*x[w-1-I])-(1-(R-b))*x[w-1-R]}C[M]=w%2===1?x[M-1]:(x[M-2]+x[M-1])/2,l.curve=C,u.curve=v}y=x,m&&(n(y)&&g===null?g=o(i,h):g!==null&&(g(),g=null))},get inputs(){return[h]},get numberOfInputs(){return l.numberOfInputs},get numberOfOutputs(){return l.numberOfOutputs},get oversample(){return l.oversample},set oversample(x){l.oversample=x,u.oversample=x},addEventListener(...x){return h.addEventListener(x[0],x[1],x[2])},dispatchEvent(...x){return h.dispatchEvent(x[0])},removeEventListener(...x){return h.removeEventListener(x[0],x[1],x[2])}};r!==null&&(T.curve=r instanceof Float32Array?r:new Float32Array(r)),a!==T.oversample&&(T.oversample=a);const k=()=>{h.connect(l).connect(p),h.connect(d).connect(u).connect(f).connect(p),m=!0,n(y)&&(g=o(i,h))},E=()=>{h.disconnect(l),l.disconnect(p),h.disconnect(d),d.disconnect(u),u.disconnect(f),f.disconnect(p),m=!1,g!==null&&(g(),g=null)};return s(pn(T,p),k,E)},Dt=()=>new DOMException("","NotSupportedError"),Ju={numberOfChannels:1},th=(o,t,e,n,s)=>class extends o{constructor(r,a,c){let l;if(typeof r=="number"&&a!==void 0&&c!==void 0)l={length:a,numberOfChannels:r,sampleRate:c};else if(typeof r=="object")l=r;else throw new Error("The given parameters are not valid.");const{length:u,numberOfChannels:h,sampleRate:d}={...Ju,...l},p=n(h,u,d);t(Tn,()=>Tn(p))||p.addEventListener("statechange",(()=>{let f=0;const g=m=>{this._state==="running"&&(f>0?(p.removeEventListener("statechange",g),m.stopImmediatePropagation(),this._waitForThePromiseToSettle(m)):f+=1)};return g})()),super(p,h),this._length=u,this._nativeOfflineAudioContext=p,this._state=null}get length(){return this._nativeOfflineAudioContext.length===void 0?this._length:this._nativeOfflineAudioContext.length}get state(){return this._state===null?this._nativeOfflineAudioContext.state:this._state}startRendering(){return this._state==="running"?Promise.reject(e()):(this._state="running",s(this.destination,this._nativeOfflineAudioContext).finally(()=>{this._state=null,zo(this)}))}_waitForThePromiseToSettle(r){this._state===null?this._nativeOfflineAudioContext.dispatchEvent(r):setTimeout(()=>this._waitForThePromiseToSettle(r))}},eh={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",detune:0,frequency:440,periodicWave:void 0,type:"sine"},nh=(o,t,e,n,s,i,r)=>class extends o{constructor(c,l){const u=s(c),h={...eh,...l},d=e(u,h),p=i(u),f=p?n():null,g=c.sampleRate/2;super(c,!1,d,f),this._detune=t(this,p,d.detune,153600,-153600),this._frequency=t(this,p,d.frequency,g,-g),this._nativeOscillatorNode=d,this._onended=null,this._oscillatorNodeRenderer=f,this._oscillatorNodeRenderer!==null&&h.periodicWave!==void 0&&(this._oscillatorNodeRenderer.periodicWave=h.periodicWave)}get detune(){return this._detune}get frequency(){return this._frequency}get onended(){return this._onended}set onended(c){const l=typeof c=="function"?r(this,c):null;this._nativeOscillatorNode.onended=l;const u=this._nativeOscillatorNode.onended;this._onended=u!==null&&u===l?c:u}get type(){return this._nativeOscillatorNode.type}set type(c){this._nativeOscillatorNode.type=c,this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.periodicWave=null)}setPeriodicWave(c){this._nativeOscillatorNode.setPeriodicWave(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.periodicWave=c)}start(c=0){if(this._nativeOscillatorNode.start(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.start=c),this.context.state!=="closed"){an(this);const l=()=>{this._nativeOscillatorNode.removeEventListener("ended",l),me(this)&&An(this)};this._nativeOscillatorNode.addEventListener("ended",l)}}stop(c=0){this._nativeOscillatorNode.stop(c),this._oscillatorNodeRenderer!==null&&(this._oscillatorNodeRenderer.stop=c)}},sh=(o,t,e,n,s)=>()=>{const i=new WeakMap;let r=null,a=null,c=null;const l=async(u,h)=>{let d=e(u);const p=Rt(d,h);if(!p){const f={channelCount:d.channelCount,channelCountMode:d.channelCountMode,channelInterpretation:d.channelInterpretation,detune:d.detune.value,frequency:d.frequency.value,periodicWave:r===null?void 0:r,type:d.type};d=t(h,f),a!==null&&d.start(a),c!==null&&d.stop(c)}return i.set(h,d),p?(await o(h,u.detune,d.detune),await o(h,u.frequency,d.frequency)):(await n(h,u.detune,d.detune),await n(h,u.frequency,d.frequency)),await s(u,h,d),d};return{set periodicWave(u){r=u},set start(u){a=u},set stop(u){c=u},render(u,h){const d=i.get(h);return d!==void 0?Promise.resolve(d):l(u,h)}}},ih={channelCount:2,channelCountMode:"clamped-max",channelInterpretation:"speakers",coneInnerAngle:360,coneOuterAngle:360,coneOuterGain:0,distanceModel:"inverse",maxDistance:1e4,orientationX:1,orientationY:0,orientationZ:0,panningModel:"equalpower",positionX:0,positionY:0,positionZ:0,refDistance:1,rolloffFactor:1},oh=(o,t,e,n,s,i,r)=>class extends o{constructor(c,l){const u=s(c),h={...ih,...l},d=e(u,h),p=i(u),f=p?n():null;super(c,!1,d,f),this._nativePannerNode=d,this._orientationX=t(this,p,d.orientationX,Pt,Ft),this._orientationY=t(this,p,d.orientationY,Pt,Ft),this._orientationZ=t(this,p,d.orientationZ,Pt,Ft),this._positionX=t(this,p,d.positionX,Pt,Ft),this._positionY=t(this,p,d.positionY,Pt,Ft),this._positionZ=t(this,p,d.positionZ,Pt,Ft),r(this,1)}get coneInnerAngle(){return this._nativePannerNode.coneInnerAngle}set coneInnerAngle(c){this._nativePannerNode.coneInnerAngle=c}get coneOuterAngle(){return this._nativePannerNode.coneOuterAngle}set coneOuterAngle(c){this._nativePannerNode.coneOuterAngle=c}get coneOuterGain(){return this._nativePannerNode.coneOuterGain}set coneOuterGain(c){this._nativePannerNode.coneOuterGain=c}get distanceModel(){return this._nativePannerNode.distanceModel}set distanceModel(c){this._nativePannerNode.distanceModel=c}get maxDistance(){return this._nativePannerNode.maxDistance}set maxDistance(c){this._nativePannerNode.maxDistance=c}get orientationX(){return this._orientationX}get orientationY(){return this._orientationY}get orientationZ(){return this._orientationZ}get panningModel(){return this._nativePannerNode.panningModel}set panningModel(c){this._nativePannerNode.panningModel=c}get positionX(){return this._positionX}get positionY(){return this._positionY}get positionZ(){return this._positionZ}get refDistance(){return this._nativePannerNode.refDistance}set refDistance(c){this._nativePannerNode.refDistance=c}get rolloffFactor(){return this._nativePannerNode.rolloffFactor}set rolloffFactor(c){this._nativePannerNode.rolloffFactor=c}},rh=(o,t,e,n,s,i,r,a,c,l)=>()=>{const u=new WeakMap;let h=null;const d=async(p,f)=>{let g=null,m=i(p);const y={channelCount:m.channelCount,channelCountMode:m.channelCountMode,channelInterpretation:m.channelInterpretation},T={...y,coneInnerAngle:m.coneInnerAngle,coneOuterAngle:m.coneOuterAngle,coneOuterGain:m.coneOuterGain,distanceModel:m.distanceModel,maxDistance:m.maxDistance,panningModel:m.panningModel,refDistance:m.refDistance,rolloffFactor:m.rolloffFactor},k=Rt(m,f);if("bufferSize"in m)g=n(f,{...y,gain:1});else if(!k){const E={...T,orientationX:m.orientationX.value,orientationY:m.orientationY.value,orientationZ:m.orientationZ.value,positionX:m.positionX.value,positionY:m.positionY.value,positionZ:m.positionZ.value};m=s(f,E)}if(u.set(f,g===null?m:g),g!==null){if(h===null){if(r===null)throw new Error("Missing the native OfflineAudioContext constructor.");const S=new r(6,p.context.length,f.sampleRate),b=t(S,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers",numberOfInputs:6});b.connect(S.destination),h=(async()=>{const I=await Promise.all([p.orientationX,p.orientationY,p.orientationZ,p.positionX,p.positionY,p.positionZ].map(async(R,F)=>{const D=e(S,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",offset:F===0?1:0});return await a(S,R,D.offset),D}));for(let R=0;R<6;R+=1)I[R].connect(b,0,R),I[R].start(0);return l(S)})()}const E=await h,x=n(f,{...y,gain:1});await c(p,f,x);const w=[];for(let S=0;S<E.numberOfChannels;S+=1)w.push(E.getChannelData(S));let C=[w[0][0],w[1][0],w[2][0]],v=[w[3][0],w[4][0],w[5][0]],M=n(f,{...y,gain:1}),A=s(f,{...T,orientationX:C[0],orientationY:C[1],orientationZ:C[2],positionX:v[0],positionY:v[1],positionZ:v[2]});x.connect(M).connect(A.inputs[0]),A.connect(g);for(let S=128;S<E.length;S+=128){const b=[w[0][S],w[1][S],w[2][S]],I=[w[3][S],w[4][S],w[5][S]];if(b.some((R,F)=>R!==C[F])||I.some((R,F)=>R!==v[F])){C=b,v=I;const R=S/f.sampleRate;M.gain.setValueAtTime(0,R),M=n(f,{...y,gain:0}),A=s(f,{...T,orientationX:C[0],orientationY:C[1],orientationZ:C[2],positionX:v[0],positionY:v[1],positionZ:v[2]}),M.gain.setValueAtTime(1,R),x.connect(M).connect(A.inputs[0]),A.connect(g)}}return g}return k?(await o(f,p.orientationX,m.orientationX),await o(f,p.orientationY,m.orientationY),await o(f,p.orientationZ,m.orientationZ),await o(f,p.positionX,m.positionX),await o(f,p.positionY,m.positionY),await o(f,p.positionZ,m.positionZ)):(await a(f,p.orientationX,m.orientationX),await a(f,p.orientationY,m.orientationY),await a(f,p.orientationZ,m.orientationZ),await a(f,p.positionX,m.positionX),await a(f,p.positionY,m.positionY),await a(f,p.positionZ,m.positionZ)),dn(m)?await c(p,f,m.inputs[0]):await c(p,f,m),m};return{render(p,f){const g=u.get(f);return g!==void 0?Promise.resolve(g):d(p,f)}}},ah={disableNormalization:!1},ch=(o,t,e,n)=>class Zo{constructor(i,r){const a=t(i),c=n({...ah,...r}),l=o(a,c);return e.add(l),l}static[Symbol.hasInstance](i){return i!==null&&typeof i=="object"&&Object.getPrototypeOf(i)===Zo.prototype||e.has(i)}},lh=(o,t)=>(e,n,s)=>(o(n).replay(s),t(n,e,s)),uh=(o,t,e)=>async(n,s,i)=>{const r=o(n);await Promise.all(r.activeInputs.map((a,c)=>Array.from(a).map(async([l,u])=>{const d=await t(l).render(l,s),p=n.context.destination;!e(l)&&(n!==p||!e(n))&&d.connect(i,u,c)})).reduce((a,c)=>[...a,...c],[]))},hh=(o,t,e)=>async(n,s,i)=>{const r=t(n);await Promise.all(Array.from(r.activeInputs).map(async([a,c])=>{const u=await o(a).render(a,s);e(a)||u.connect(i,c)}))},dh=(o,t,e,n)=>s=>o(Tn,()=>Tn(s))?Promise.resolve(o(n,n)).then(i=>{if(!i){const r=e(s,512,0,1);s.oncomplete=()=>{r.onaudioprocess=null,r.disconnect()},r.onaudioprocess=()=>s.currentTime,r.connect(s.destination)}return s.startRendering()}):new Promise(i=>{const r=t(s,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});s.oncomplete=a=>{r.disconnect(),i(a.renderedBuffer)},r.connect(s.destination),s.startRendering()}),ph=o=>(t,e)=>{o.set(t,e)},fh=o=>(t,e)=>o.set(t,e),mh=(o,t,e,n,s,i,r,a)=>(c,l)=>e(c).render(c,l).then(()=>Promise.all(Array.from(n(l)).map(u=>e(u).render(u,l)))).then(()=>s(l)).then(u=>(typeof u.copyFromChannel!="function"?(r(u),ei(u)):t(i,()=>i(u))||a(u),o.add(u),u)),gh={channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",pan:0},_h=(o,t,e,n,s,i)=>class extends o{constructor(a,c){const l=s(a),u={...gh,...c},h=e(l,u),d=i(l),p=d?n():null;super(a,!1,h,p),this._pan=t(this,d,h.pan)}get pan(){return this._pan}},yh=(o,t,e,n,s)=>()=>{const i=new WeakMap,r=async(a,c)=>{let l=e(a);const u=Rt(l,c);if(!u){const h={channelCount:l.channelCount,channelCountMode:l.channelCountMode,channelInterpretation:l.channelInterpretation,pan:l.pan.value};l=t(c,h)}return i.set(c,l),u?await o(c,a.pan,l.pan):await n(c,a.pan,l.pan),dn(l)?await s(a,c,l.inputs[0]):await s(a,c,l),l};return{render(a,c){const l=i.get(c);return l!==void 0?Promise.resolve(l):r(a,c)}}},vh=o=>()=>{if(o===null)return!1;try{new o({length:1,sampleRate:44100})}catch{return!1}return!0},bh=(o,t)=>async()=>{if(o===null)return!0;if(t===null)return!1;const e=new Blob(['class A extends AudioWorkletProcessor{process(i){this.port.postMessage(i,[i[0][0].buffer])}}registerProcessor("a",A)'],{type:"application/javascript; charset=utf-8"}),n=new t(1,128,44100),s=URL.createObjectURL(e);let i=!1,r=!1;try{await n.audioWorklet.addModule(s);const a=new o(n,"a",{numberOfOutputs:0}),c=n.createOscillator();a.port.onmessage=()=>i=!0,a.onprocessorerror=()=>r=!0,c.connect(a),c.start(0),await n.startRendering(),await new Promise(l=>setTimeout(l))}catch{}finally{URL.revokeObjectURL(s)}return i&&!r},xh=(o,t)=>()=>{if(t===null)return Promise.resolve(!1);const e=new t(1,1,44100),n=o(e,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"discrete",gain:0});return new Promise(s=>{e.oncomplete=()=>{n.disconnect(),s(e.currentTime!==0)},e.startRendering()})},wh=()=>new DOMException("","UnknownError"),Th={channelCount:2,channelCountMode:"max",channelInterpretation:"speakers",curve:null,oversample:"none"},Ch=(o,t,e,n,s,i,r)=>class extends o{constructor(c,l){const u=s(c),h={...Th,...l},d=e(u,h),f=i(u)?n():null;super(c,!0,d,f),this._isCurveNullified=!1,this._nativeWaveShaperNode=d,r(this,1)}get curve(){return this._isCurveNullified?null:this._nativeWaveShaperNode.curve}set curve(c){if(c===null)this._isCurveNullified=!0,this._nativeWaveShaperNode.curve=new Float32Array([0,0]);else{if(c.length<2)throw t();this._isCurveNullified=!1,this._nativeWaveShaperNode.curve=c}}get oversample(){return this._nativeWaveShaperNode.oversample}set oversample(c){this._nativeWaveShaperNode.oversample=c}},kh=(o,t,e)=>()=>{const n=new WeakMap,s=async(i,r)=>{let a=t(i);if(!Rt(a,r)){const l={channelCount:a.channelCount,channelCountMode:a.channelCountMode,channelInterpretation:a.channelInterpretation,curve:a.curve,oversample:a.oversample};a=o(r,l)}return n.set(r,a),dn(a)?await e(i,r,a.inputs[0]):await e(i,r,a),a};return{render(i,r){const a=n.get(r);return a!==void 0?Promise.resolve(a):s(i,r)}}},Eh=()=>typeof window>"u"?null:window,Sh=(o,t)=>e=>{e.copyFromChannel=(n,s,i=0)=>{const r=o(i),a=o(s);if(a>=e.numberOfChannels)throw t();const c=e.length,l=e.getChannelData(a),u=n.length;for(let h=r<0?-r:0;h+r<c&&h<u;h+=1)n[h]=l[h+r]},e.copyToChannel=(n,s,i=0)=>{const r=o(i),a=o(s);if(a>=e.numberOfChannels)throw t();const c=e.length,l=e.getChannelData(a),u=n.length;for(let h=r<0?-r:0;h+r<c&&h<u;h+=1)l[h+r]=n[h]}},Ah=o=>t=>{t.copyFromChannel=(e=>(n,s,i=0)=>{const r=o(i),a=o(s);if(r<t.length)return e.call(t,n,a,r)})(t.copyFromChannel),t.copyToChannel=(e=>(n,s,i=0)=>{const r=o(i),a=o(s);if(r<t.length)return e.call(t,n,a,r)})(t.copyToChannel)},Mh=o=>(t,e)=>{const n=e.createBuffer(1,1,44100);t.buffer===null&&(t.buffer=n),o(t,"buffer",s=>()=>{const i=s.call(t);return i===n?null:i},s=>i=>s.call(t,i===null?n:i))},Ih=(o,t)=>(e,n)=>{n.channelCount=1,n.channelCountMode="explicit",Object.defineProperty(n,"channelCount",{get:()=>1,set:()=>{throw o()}}),Object.defineProperty(n,"channelCountMode",{get:()=>"explicit",set:()=>{throw o()}});const s=e.createBufferSource();t(n,()=>{const a=n.numberOfInputs;for(let c=0;c<a;c+=1)s.connect(n,0,c)},()=>s.disconnect(n))},Ko=(o,t,e)=>o.copyFromChannel===void 0?o.getChannelData(e)[0]:(o.copyFromChannel(t,e),t[0]),Jo=o=>{if(o===null)return!1;const t=o.length;return t%2!==0?o[Math.floor(t/2)]!==0:o[t/2-1]+o[t/2]!==0},Nn=(o,t,e,n)=>{let s=o;for(;!s.hasOwnProperty(t);)s=Object.getPrototypeOf(s);const{get:i,set:r}=Object.getOwnPropertyDescriptor(s,t);Object.defineProperty(o,t,{get:e(i),set:n(r)})},Rh=o=>({...o,outputChannelCount:o.outputChannelCount!==void 0?o.outputChannelCount:o.numberOfInputs===1&&o.numberOfOutputs===1?[o.channelCount]:Array.from({length:o.numberOfOutputs},()=>1)}),Ph=o=>({...o,channelCount:o.numberOfOutputs}),Nh=o=>{const{imag:t,real:e}=o;return t===void 0?e===void 0?{...o,imag:[0,0],real:[0,0]}:{...o,imag:Array.from(e,()=>0),real:e}:e===void 0?{...o,imag:t,real:Array.from(t,()=>0)}:{...o,imag:t,real:e}},tr=(o,t,e)=>{try{o.setValueAtTime(t,e)}catch(n){if(n.code!==9)throw n;tr(o,t,e+1e-7)}},Dh=o=>{const t=o.createBufferSource();t.start();try{t.start()}catch{return!0}return!1},Fh=o=>{const t=o.createBufferSource(),e=o.createBuffer(1,1,44100);t.buffer=e;try{t.start(0,1)}catch{return!1}return!0},Oh=o=>{const t=o.createBufferSource();t.start();try{t.stop()}catch{return!1}return!0},ri=o=>{const t=o.createOscillator();try{t.start(-1)}catch(e){return e instanceof RangeError}return!1},er=o=>{const t=o.createBuffer(1,1,44100),e=o.createBufferSource();e.buffer=t,e.start(),e.stop();try{return e.stop(),!0}catch{return!1}},ai=o=>{const t=o.createOscillator();try{t.stop(-1)}catch(e){return e instanceof RangeError}return!1},Bh=o=>{const{port1:t,port2:e}=new MessageChannel;try{t.postMessage(o)}finally{t.close(),e.close()}},Lh=o=>{o.start=(t=>(e=0,n=0,s)=>{const i=o.buffer,r=i===null?n:Math.min(i.duration,n);i!==null&&r>i.duration-.5/o.context.sampleRate?t.call(o,e,0,0):t.call(o,e,r,s)})(o.start)},nr=(o,t)=>{const e=t.createGain();o.connect(e);const n=(s=>()=>{s.call(o,e),o.removeEventListener("ended",n)})(o.disconnect);o.addEventListener("ended",n),pn(o,e),o.stop=(s=>{let i=!1;return(r=0)=>{if(i)try{s.call(o,r)}catch{e.gain.setValueAtTime(0,r)}else s.call(o,r),i=!0}})(o.stop)},fn=(o,t)=>e=>{const n={value:o};return Object.defineProperties(e,{currentTarget:n,target:n}),typeof t=="function"?t.call(o,e):t.handleEvent.call(o,e)},Vh=oc(Ge),qh=hc(Ge),zh=Tl(ms),sr=new WeakMap,Uh=zl(sr),ee=Jc(new Map,new WeakMap),oe=Eh(),ir=_u(ee,ce),ci=ql(Nt),kt=uh(Nt,ci,Ue),jh=gc(ir,at,kt),rt=Wl(fs),ye=Wu(oe),it=au(ye),or=new WeakMap,rr=Nl(fn),Dn=xu(oe),li=su(Dn),ui=iu(oe),ar=ou(oe),Cn=Tu(oe),gt=zc(rc(Do),uc(Vh,qh,ns,zh,ss,Nt,Uh,Sn,at,Ge,me,Ue,Qn),ee,Kl(Gs,ss,Nt,at,wn,me),ce,gs,Dt,vl(ns,Gs,Nt,at,wn,rt,me,it),El(or,Nt,Kt),rr,rt,li,ui,ar,it,Cn),Wh=mc(gt,jh,ce,ir,rt,it),hi=new WeakSet,uo=yu(oe),cr=dl(new Uint32Array(1)),di=Sh(cr,ce),pi=Ah(cr),lr=yc(hi,ee,Dt,uo,ye,vh(uo),di,pi),_s=dc(Vt),ur=hh(ci,Mn,Ue),le=rl(ur),mn=bu(_s,ee,Dh,Fh,Oh,ri,er,ai,Lh,Mh(Nn),nr),ue=lh(Ul(Mn),ur),$h=xc(le,mn,at,ue,kt),ne=Uc(ac(Fo),or,ti,jc,Ja,tc,ec,nc,sc,js,Po,Dn,tr),Gh=bc(gt,$h,ne,wt,mn,rt,it,fn),Xh=Ic(gt,Rc,ce,wt,wu(Vt,Nn),rt,it,kt),Hh=Kc(le,Yo,at,ue,kt),Xe=fh(sr),Yh=Zc(gt,ne,Hh,gs,Yo,rt,it,Xe),Pe=mu(Ge,ui),Qh=Ih(wt,Pe),Ne=Iu(Dn,Qh),Zh=nl(Ne,at,kt),Kh=el(gt,Zh,Ne,rt,it),Jh=ol(Rn,at,kt),td=il(gt,Jh,Rn,rt,it,Ph),ed=Nu(_s,mn,Vt,Pe),gn=Pu(_s,ee,ed,ri,ai),nd=hl(le,gn,at,ue,kt),sd=ul(gt,ne,nd,gn,rt,it,fn),hr=Du(Dt,Nn),id=ml(hr,at,kt),od=fl(gt,id,hr,rt,it,Xe),rd=wl(le,Qo,at,ue,kt),ad=xl(gt,ne,rd,Qo,rt,it,Xe),dr=Fu(Dt),cd=Il(le,dr,at,ue,kt),ld=Ml(gt,ne,cd,dr,Dt,rt,it,Xe),ud=Ll(le,Vt,at,ue,kt),hd=Bl(gt,ne,ud,Vt,rt,it),dd=Vu(gs,wt,Pn,Dt),ys=dh(ee,Vt,Pn,xh(Vt,ye)),pd=Zl(mn,at,ye,kt,ys),fd=Ou(dd),md=Yl(gt,fd,pd,rt,it,Xe),gd=Pc(ne,Ne,gn,Pn,Dt,Ko,it,Nn),pr=new WeakMap,_d=fu(Xh,gd,rr,it,pr,fn),fr=$u(_s,ee,ri,er,ai,nr),yd=sh(le,fr,at,ue,kt),vd=nh(gt,ne,fr,yd,rt,it,fn),mr=cl(mn),bd=Ku(mr,wt,Vt,Jo,Pe),vs=Zu(mr,wt,bd,Jo,Pe,Dn,Nn),xd=Xu(ns,wt,Ne,Vt,Pn,vs,Dt,ss,Ko,Pe),gr=Gu(xd),wd=rh(le,Ne,gn,Vt,gr,at,ye,ue,kt,ys),Td=oh(gt,ne,gr,wd,rt,it,Xe),Cd=Hu(ce),kd=ch(Cd,rt,new WeakSet,Nh),Ed=Qu(Ne,Rn,Vt,vs,Dt,Pe),_r=Yu(Ed,Dt),Sd=yh(le,_r,at,ue,kt),Ad=_h(gt,ne,_r,Sd,rt,it),Md=kh(vs,at,kt),Id=Ch(gt,wt,vs,Md,rt,it,Xe),yr=cu(oe),fi=Dl(oe),vr=new WeakMap,Rd=$l(vr,ye),Pd=yr?lc(ee,Dt,Pl(oe),fi,Fl(ic),rt,Rd,it,Cn,new WeakMap,new WeakMap,bh(Cn,ye),oe):void 0,Nd=ru(li,it),Dd=yl(hi,ee,_l,Rl,new WeakSet,rt,Nd,ts,Tn,di,pi),br=Yc(Pd,Wh,lr,Gh,Yh,Kh,td,sd,od,Dd,ad,ld,hd,md,_d,vd,Td,kd,Ad,Id),Fd=lu(gt,qu,rt,it),Od=hu(gt,zu,rt,it),Bd=du(gt,Uu,rt,it),Ld=ju(wt,it),Vd=pu(gt,Ld,rt),qd=Mc(br,wt,Dt,wh,Fd,Od,Bd,Vd,Dn),mi=Gl(pr),zd=pc(mi),xr=al(ce),Ud=Cl(mi),wr=Sl(ce),Tr=new WeakMap,jd=Vl(Tr,Kt),Wd=Mu(xr,ce,wt,Ne,Rn,gn,Vt,Pn,Dt,wr,fi,jd,Pe),$d=ku(wt,Wd,Vt,Dt,Pe),Gd=Hc(le,xr,mn,Ne,Rn,gn,Vt,Ud,wr,fi,at,Cn,ye,ue,kt,ys),Xd=jl(vr),Hd=ph(Tr),ho=yr?$c(zd,gt,ne,Gd,$d,Nt,Xd,rt,it,Cn,Rh,Hd,Bh,fn):void 0,Yd=gl(Dt,ye),Qd=mh(hi,ee,ci,mi,ys,ts,di,pi),Zd=th(br,ee,wt,Yd,Qd),Kd=Jl(fs,li),Jd=tu(Js,ui),tp=eu(ti,ar),ep=nu(fs,it);function $t(o){return o===void 0}function K(o){return o!==void 0}function np(o){return typeof o=="function"}function ge(o){return typeof o=="number"}function ze(o){return Object.prototype.toString.call(o)==="[object Object]"&&o.constructor===Object}function sp(o){return typeof o=="boolean"}function jt(o){return Array.isArray(o)}function _e(o){return typeof o=="string"}function Xn(o){return _e(o)&&/^([a-g]{1}(?:b|#|x|bb)?)(-?[0-9]+)/i.test(o)}function z(o,t){if(!o)throw new Error(t)}function Ot(o,t,e=1/0){if(!(t<=o&&o<=e))throw new RangeError(`Value must be within [${t}, ${e}], got: ${o}`)}function Cr(o){!o.isOffline&&o.state!=="running"&&bs('The AudioContext is "suspended". Invoke Tone.start() from a user action to start the audio.')}let kr=!1,po=!1;function fo(o){kr=o}function ip(o){$t(o)&&kr&&!po&&(po=!0,bs("Events scheduled inside of scheduled callbacks should use the passed in scheduling time. See https://github.com/Tonejs/Tone.js/wiki/Accurate-Timing"))}let Er=console;function op(...o){Er.log(...o)}function bs(...o){Er.warn(...o)}function rp(o){return new qd(o)}function ap(o,t,e){return new Zd(o,t,e)}const Ut=typeof self=="object"?self:null,cp=Ut&&(Ut.hasOwnProperty("AudioContext")||Ut.hasOwnProperty("webkitAudioContext"));function lp(o,t,e){return z(K(ho),"AudioWorkletNode only works in a secure context (https or localhost)"),new(o instanceof(Ut==null?void 0:Ut.BaseAudioContext)?Ut==null?void 0:Ut.AudioWorkletNode:ho)(o,t,e)}function se(o,t,e,n){var s=arguments.length,i=s<3?t:n===null?n=Object.getOwnPropertyDescriptor(t,e):n,r;if(typeof Reflect=="object"&&typeof Reflect.decorate=="function")i=Reflect.decorate(o,t,e,n);else for(var a=o.length-1;a>=0;a--)(r=o[a])&&(i=(s<3?r(i):s>3?r(t,e,i):r(t,e))||i);return s>3&&i&&Object.defineProperty(t,e,i),i}function mt(o,t,e,n){function s(i){return i instanceof e?i:new e(function(r){r(i)})}return new(e||(e=Promise))(function(i,r){function a(u){try{l(n.next(u))}catch(h){r(h)}}function c(u){try{l(n.throw(u))}catch(h){r(h)}}function l(u){u.done?i(u.value):s(u.value).then(a,c)}l((n=n.apply(o,t||[])).next())})}class up{constructor(t,e,n,s){this._callback=t,this._type=e,this._minimumUpdateInterval=Math.max(128/(s||44100),.001),this.updateInterval=n,this._createClock()}_createWorker(){const t=new Blob([`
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
			`],{type:"text/javascript"}),e=URL.createObjectURL(t),n=new Worker(e);n.onmessage=this._callback.bind(this),this._worker=n}_createTimeout(){this._timeout=setTimeout(()=>{this._createTimeout(),this._callback()},this._updateInterval*1e3)}_createClock(){if(this._type==="worker")try{this._createWorker()}catch{this._type="timeout",this._createClock()}else this._type==="timeout"&&this._createTimeout()}_disposeClock(){this._timeout&&clearTimeout(this._timeout),this._worker&&(this._worker.terminate(),this._worker.onmessage=null)}get updateInterval(){return this._updateInterval}set updateInterval(t){var e;this._updateInterval=Math.max(t,this._minimumUpdateInterval),this._type==="worker"&&((e=this._worker)===null||e===void 0||e.postMessage(this._updateInterval*1e3))}get type(){return this._type}set type(t){this._disposeClock(),this._type=t,this._createClock()}dispose(){this._disposeClock()}}function je(o){return tp(o)}function Se(o){return Jd(o)}function Zn(o){return ep(o)}function tn(o){return Kd(o)}function hp(o){return o instanceof lr}function dp(o,t){return o==="value"||je(t)||Se(t)||hp(t)}function Gt(o,...t){if(!t.length)return o;const e=t.shift();if(ze(o)&&ze(e))for(const n in e)dp(n,e[n])?o[n]=e[n]:ze(e[n])?(o[n]||Object.assign(o,{[n]:{}}),Gt(o[n],e[n])):Object.assign(o,{[n]:e[n]});return Gt(o,...t)}function pp(o,t){return o.length===t.length&&o.every((e,n)=>t[n]===e)}function N(o,t,e=[],n){const s={},i=Array.from(t);if(ze(i[0])&&n&&!Reflect.has(i[0],n)&&(Object.keys(i[0]).some(a=>Reflect.has(o,a))||(Gt(s,{[n]:i[0]}),e.splice(e.indexOf(n),1),i.shift())),i.length===1&&ze(i[0]))Gt(s,i[0]);else for(let r=0;r<e.length;r++)K(i[r])&&(s[e[r]]=i[r]);return Gt(o,s)}function fp(o){return o.constructor.getDefaults()}function sn(o,t){return $t(o)?t:o}function At(o,t){return t.forEach(e=>{Reflect.has(o,e)&&delete o[e]}),o}/**
 * Tone.js
 * @author Yotam Mann
 * @license http://opensource.org/licenses/MIT MIT License
 * @copyright 2014-2024 Yotam Mann
 */class ve{constructor(){this.debug=!1,this._wasDisposed=!1}static getDefaults(){return{}}log(...t){(this.debug||Ut&&this.toString()===Ut.TONE_DEBUG_CLASS)&&op(this,...t)}dispose(){return this._wasDisposed=!0,this}get disposed(){return this._wasDisposed}toString(){return this.name}}ve.version=Ro;const gi=1e-6;function cn(o,t){return o>t+gi}function Zs(o,t){return cn(o,t)||Qt(o,t)}function as(o,t){return o+gi<t}function Qt(o,t){return Math.abs(o-t)<gi}function mp(o,t,e){return Math.max(Math.min(o,e),t)}class Xt extends ve{constructor(){super(),this.name="Timeline",this._timeline=[];const t=N(Xt.getDefaults(),arguments,["memory"]);this.memory=t.memory,this.increasing=t.increasing}static getDefaults(){return{memory:1/0,increasing:!1}}get length(){return this._timeline.length}add(t){if(z(Reflect.has(t,"time"),"Timeline: events must have a time attribute"),t.time=t.time.valueOf(),this.increasing&&this.length){const e=this._timeline[this.length-1];z(Zs(t.time,e.time),"The time must be greater than or equal to the last scheduled time"),this._timeline.push(t)}else{const e=this._search(t.time);this._timeline.splice(e+1,0,t)}if(this.length>this.memory){const e=this.length-this.memory;this._timeline.splice(0,e)}return this}remove(t){const e=this._timeline.indexOf(t);return e!==-1&&this._timeline.splice(e,1),this}get(t,e="time"){const n=this._search(t,e);return n!==-1?this._timeline[n]:null}peek(){return this._timeline[0]}shift(){return this._timeline.shift()}getAfter(t,e="time"){const n=this._search(t,e);return n+1<this._timeline.length?this._timeline[n+1]:null}getBefore(t){const e=this._timeline.length;if(e>0&&this._timeline[e-1].time<t)return this._timeline[e-1];const n=this._search(t);return n-1>=0?this._timeline[n-1]:null}cancel(t){if(this._timeline.length>1){let e=this._search(t);if(e>=0)if(Qt(this._timeline[e].time,t)){for(let n=e;n>=0&&Qt(this._timeline[n].time,t);n--)e=n;this._timeline=this._timeline.slice(0,e)}else this._timeline=this._timeline.slice(0,e+1);else this._timeline=[]}else this._timeline.length===1&&Zs(this._timeline[0].time,t)&&(this._timeline=[]);return this}cancelBefore(t){const e=this._search(t);return e>=0&&(this._timeline=this._timeline.slice(e+1)),this}previousEvent(t){const e=this._timeline.indexOf(t);return e>0?this._timeline[e-1]:null}_search(t,e="time"){if(this._timeline.length===0)return-1;let n=0;const s=this._timeline.length;let i=s;if(s>0&&this._timeline[s-1][e]<=t)return s-1;for(;n<i;){let r=Math.floor(n+(i-n)/2);const a=this._timeline[r],c=this._timeline[r+1];if(Qt(a[e],t)){for(let l=r;l<this._timeline.length;l++){const u=this._timeline[l];if(Qt(u[e],t))r=l;else break}return r}else{if(as(a[e],t)&&cn(c[e],t))return r;cn(a[e],t)?i=r:n=r+1}}return-1}_iterate(t,e=0,n=this._timeline.length-1){this._timeline.slice(e,n+1).forEach(t)}forEach(t){return this._iterate(t),this}forEachBefore(t,e){const n=this._search(t);return n!==-1&&this._iterate(e,0,n),this}forEachAfter(t,e){const n=this._search(t);return this._iterate(e,n+1),this}forEachBetween(t,e,n){let s=this._search(t),i=this._search(e);return s!==-1&&i!==-1?(this._timeline[s].time!==t&&(s+=1),this._timeline[i].time===e&&(i-=1),this._iterate(n,s,i)):s===-1&&this._iterate(n,0,i),this}forEachFrom(t,e){let n=this._search(t);for(;n>=0&&this._timeline[n].time>=t;)n--;return this._iterate(e,n+1),this}forEachAtTime(t,e){const n=this._search(t);if(n!==-1&&Qt(this._timeline[n].time,t)){let s=n;for(let i=n;i>=0&&Qt(this._timeline[i].time,t);i--)s=i;this._iterate(i=>{e(i)},s,n)}return this}dispose(){return super.dispose(),this._timeline=[],this}}const Sr=[];function xs(o){Sr.push(o)}function gp(o){Sr.forEach(t=>t(o))}const Ar=[];function ws(o){Ar.push(o)}function _p(o){Ar.forEach(t=>t(o))}class Fn extends ve{constructor(){super(...arguments),this.name="Emitter"}on(t,e){return t.split(/\W+/).forEach(s=>{$t(this._events)&&(this._events={}),this._events.hasOwnProperty(s)||(this._events[s]=[]),this._events[s].push(e)}),this}once(t,e){const n=(...s)=>{e(...s),this.off(t,n)};return this.on(t,n),this}off(t,e){return t.split(/\W+/).forEach(s=>{if($t(this._events)&&(this._events={}),this._events.hasOwnProperty(s))if($t(e))this._events[s]=[];else{const i=this._events[s];for(let r=i.length-1;r>=0;r--)i[r]===e&&i.splice(r,1)}}),this}emit(t,...e){if(this._events&&this._events.hasOwnProperty(t)){const n=this._events[t].slice(0);for(let s=0,i=n.length;s<i;s++)n[s].apply(this,e)}return this}static mixin(t){["on","once","off","emit"].forEach(e=>{const n=Object.getOwnPropertyDescriptor(Fn.prototype,e);Object.defineProperty(t.prototype,e,n)})}dispose(){return super.dispose(),this._events=void 0,this}}class Mr extends Fn{constructor(){super(...arguments),this.isOffline=!1}toJSON(){return{}}}class On extends Mr{constructor(){var t,e;super(),this.name="Context",this._constants=new Map,this._timeouts=new Xt,this._timeoutIds=0,this._initialized=!1,this._closeStarted=!1,this.isOffline=!1,this._workletPromise=null;const n=N(On.getDefaults(),arguments,["context"]);n.context?(this._context=n.context,this._latencyHint=((t=arguments[0])===null||t===void 0?void 0:t.latencyHint)||""):(this._context=rp({latencyHint:n.latencyHint}),this._latencyHint=n.latencyHint),this._ticker=new up(this.emit.bind(this,"tick"),n.clockSource,n.updateInterval,this._context.sampleRate),this.on("tick",this._timeoutLoop.bind(this)),this._context.onstatechange=()=>{this.emit("statechange",this.state)},this[!((e=arguments[0])===null||e===void 0)&&e.hasOwnProperty("updateInterval")?"_lookAhead":"lookAhead"]=n.lookAhead}static getDefaults(){return{clockSource:"worker",latencyHint:"interactive",lookAhead:.1,updateInterval:.05}}initialize(){return this._initialized||(gp(this),this._initialized=!0),this}createAnalyser(){return this._context.createAnalyser()}createOscillator(){return this._context.createOscillator()}createBufferSource(){return this._context.createBufferSource()}createBiquadFilter(){return this._context.createBiquadFilter()}createBuffer(t,e,n){return this._context.createBuffer(t,e,n)}createChannelMerger(t){return this._context.createChannelMerger(t)}createChannelSplitter(t){return this._context.createChannelSplitter(t)}createConstantSource(){return this._context.createConstantSource()}createConvolver(){return this._context.createConvolver()}createDelay(t){return this._context.createDelay(t)}createDynamicsCompressor(){return this._context.createDynamicsCompressor()}createGain(){return this._context.createGain()}createIIRFilter(t,e){return this._context.createIIRFilter(t,e)}createPanner(){return this._context.createPanner()}createPeriodicWave(t,e,n){return this._context.createPeriodicWave(t,e,n)}createStereoPanner(){return this._context.createStereoPanner()}createWaveShaper(){return this._context.createWaveShaper()}createMediaStreamSource(t){return z(tn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaStreamSource(t)}createMediaElementSource(t){return z(tn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaElementSource(t)}createMediaStreamDestination(){return z(tn(this._context),"Not available if OfflineAudioContext"),this._context.createMediaStreamDestination()}decodeAudioData(t){return this._context.decodeAudioData(t)}get currentTime(){return this._context.currentTime}get state(){return this._context.state}get sampleRate(){return this._context.sampleRate}get listener(){return this.initialize(),this._listener}set listener(t){z(!this._initialized,"The listener cannot be set after initialization."),this._listener=t}get transport(){return this.initialize(),this._transport}set transport(t){z(!this._initialized,"The transport cannot be set after initialization."),this._transport=t}get draw(){return this.initialize(),this._draw}set draw(t){z(!this._initialized,"Draw cannot be set after initialization."),this._draw=t}get destination(){return this.initialize(),this._destination}set destination(t){z(!this._initialized,"The destination cannot be set after initialization."),this._destination=t}createAudioWorkletNode(t,e){return lp(this.rawContext,t,e)}addAudioWorkletModule(t){return mt(this,void 0,void 0,function*(){z(K(this.rawContext.audioWorklet),"AudioWorkletNode is only available in a secure context (https or localhost)"),this._workletPromise||(this._workletPromise=this.rawContext.audioWorklet.addModule(t)),yield this._workletPromise})}workletsAreReady(){return mt(this,void 0,void 0,function*(){(yield this._workletPromise)?this._workletPromise:Promise.resolve()})}get updateInterval(){return this._ticker.updateInterval}set updateInterval(t){this._ticker.updateInterval=t}get clockSource(){return this._ticker.type}set clockSource(t){this._ticker.type=t}get lookAhead(){return this._lookAhead}set lookAhead(t){this._lookAhead=t,this.updateInterval=t?t/2:.01}get latencyHint(){return this._latencyHint}get rawContext(){return this._context}now(){return this._context.currentTime+this._lookAhead}immediate(){return this._context.currentTime}resume(){return tn(this._context)?this._context.resume():Promise.resolve()}close(){return mt(this,void 0,void 0,function*(){tn(this._context)&&this.state!=="closed"&&!this._closeStarted&&(this._closeStarted=!0,yield this._context.close()),this._initialized&&_p(this)})}getConstant(t){if(this._constants.has(t))return this._constants.get(t);{const e=this._context.createBuffer(1,128,this._context.sampleRate),n=e.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=t;const s=this._context.createBufferSource();return s.channelCount=1,s.channelCountMode="explicit",s.buffer=e,s.loop=!0,s.start(0),this._constants.set(t,s),s}}dispose(){return super.dispose(),this._ticker.dispose(),this._timeouts.dispose(),Object.keys(this._constants).map(t=>this._constants[t].disconnect()),this.close(),this}_timeoutLoop(){const t=this.now();this._timeouts.forEachBefore(t,e=>{e.callback(),this._timeouts.remove(e)})}setTimeout(t,e){this._timeoutIds++;const n=this.now();return this._timeouts.add({callback:t,id:this._timeoutIds,time:n+e}),this._timeoutIds}clearTimeout(t){return this._timeouts.forEach(e=>{e.id===t&&this._timeouts.remove(e)}),this}clearInterval(t){return this.clearTimeout(t)}setInterval(t,e){const n=++this._timeoutIds,s=()=>{const i=this.now();this._timeouts.add({callback:()=>{t(),s()},id:n,time:i+e})};return s(),n}}class yp extends Mr{constructor(){super(...arguments),this.lookAhead=0,this.latencyHint=0,this.isOffline=!1}createAnalyser(){return{}}createOscillator(){return{}}createBufferSource(){return{}}createBiquadFilter(){return{}}createBuffer(t,e,n){return{}}createChannelMerger(t){return{}}createChannelSplitter(t){return{}}createConstantSource(){return{}}createConvolver(){return{}}createDelay(t){return{}}createDynamicsCompressor(){return{}}createGain(){return{}}createIIRFilter(t,e){return{}}createPanner(){return{}}createPeriodicWave(t,e,n){return{}}createStereoPanner(){return{}}createWaveShaper(){return{}}createMediaStreamSource(t){return{}}createMediaElementSource(t){return{}}createMediaStreamDestination(){return{}}decodeAudioData(t){return Promise.resolve({})}createAudioWorkletNode(t,e){return{}}get rawContext(){return{}}addAudioWorkletModule(t){return mt(this,void 0,void 0,function*(){return Promise.resolve()})}resume(){return Promise.resolve()}setTimeout(t,e){return 0}clearTimeout(t){return this}setInterval(t,e){return 0}clearInterval(t){return this}getConstant(t){return{}}get currentTime(){return 0}get state(){return{}}get sampleRate(){return 0}get listener(){return{}}get transport(){return{}}get draw(){return{}}set draw(t){}get destination(){return{}}set destination(t){}now(){return 0}immediate(){return 0}}function H(o,t){jt(t)?t.forEach(e=>H(o,e)):Object.defineProperty(o,t,{enumerable:!0,writable:!1})}function _i(o,t){jt(t)?t.forEach(e=>_i(o,e)):Object.defineProperty(o,t,{writable:!0})}const et=()=>{};class ot extends ve{constructor(){super(),this.name="ToneAudioBuffer",this.onload=et;const t=N(ot.getDefaults(),arguments,["url","onload","onerror"]);this.reverse=t.reverse,this.onload=t.onload,_e(t.url)?this.load(t.url).catch(t.onerror):t.url&&this.set(t.url)}static getDefaults(){return{onerror:et,onload:et,reverse:!1}}get sampleRate(){return this._buffer?this._buffer.sampleRate:Mt().sampleRate}set(t){return t instanceof ot?t.loaded?this._buffer=t.get():t.onload=()=>{this.set(t),this.onload(this)}:this._buffer=t,this._reversed&&this._reverse(),this}get(){return this._buffer}load(t){return mt(this,void 0,void 0,function*(){const e=ot.load(t).then(n=>{this.set(n),this.onload(this)});ot.downloads.push(e);try{yield e}finally{const n=ot.downloads.indexOf(e);ot.downloads.splice(n,1)}return this})}dispose(){return super.dispose(),this._buffer=void 0,this}fromArray(t){const e=jt(t)&&t[0].length>0,n=e?t.length:1,s=e?t[0].length:t.length,i=Mt(),r=i.createBuffer(n,s,i.sampleRate),a=!e&&n===1?[t]:t;for(let c=0;c<n;c++)r.copyToChannel(a[c],c);return this._buffer=r,this}toMono(t){if(ge(t))this.fromArray(this.toArray(t));else{let e=new Float32Array(this.length);const n=this.numberOfChannels;for(let s=0;s<n;s++){const i=this.toArray(s);for(let r=0;r<i.length;r++)e[r]+=i[r]}e=e.map(s=>s/n),this.fromArray(e)}return this}toArray(t){if(ge(t))return this.getChannelData(t);if(this.numberOfChannels===1)return this.toArray(0);{const e=[];for(let n=0;n<this.numberOfChannels;n++)e[n]=this.getChannelData(n);return e}}getChannelData(t){return this._buffer?this._buffer.getChannelData(t):new Float32Array(0)}slice(t,e=this.duration){z(this.loaded,"Buffer is not loaded");const n=Math.floor(t*this.sampleRate),s=Math.floor(e*this.sampleRate);z(n<s,"The start time must be less than the end time");const i=s-n,r=Mt().createBuffer(this.numberOfChannels,i,this.sampleRate);for(let a=0;a<this.numberOfChannels;a++)r.copyToChannel(this.getChannelData(a).subarray(n,s),a);return new ot(r)}_reverse(){if(this.loaded)for(let t=0;t<this.numberOfChannels;t++)this.getChannelData(t).reverse();return this}get loaded(){return this.length>0}get duration(){return this._buffer?this._buffer.duration:0}get length(){return this._buffer?this._buffer.length:0}get numberOfChannels(){return this._buffer?this._buffer.numberOfChannels:0}get reverse(){return this._reversed}set reverse(t){this._reversed!==t&&(this._reversed=t,this._reverse())}static fromArray(t){return new ot().fromArray(t)}static fromUrl(t){return mt(this,void 0,void 0,function*(){return yield new ot().load(t)})}static load(t){return mt(this,void 0,void 0,function*(){const e=ot.baseUrl===""||ot.baseUrl.endsWith("/")?ot.baseUrl:ot.baseUrl+"/",n=yield fetch(e+t);if(!n.ok)throw new Error(`could not load url: ${t}`);const s=yield n.arrayBuffer();return yield Mt().decodeAudioData(s)})}static supportsType(t){const e=t.split("."),n=e[e.length-1];return document.createElement("audio").canPlayType("audio/"+n)!==""}static loaded(){return mt(this,void 0,void 0,function*(){for(yield Promise.resolve();ot.downloads.length;)yield ot.downloads[0]})}}ot.baseUrl="";ot.downloads=[];class Ts extends On{constructor(){super({clockSource:"offline",context:Zn(arguments[0])?arguments[0]:ap(arguments[0],arguments[1]*arguments[2],arguments[2]),lookAhead:0,updateInterval:Zn(arguments[0])?128/arguments[0].sampleRate:128/arguments[2]}),this.name="OfflineContext",this._currentTime=0,this.isOffline=!0,this._duration=Zn(arguments[0])?arguments[0].length/arguments[0].sampleRate:arguments[1]}now(){return this._currentTime}get currentTime(){return this._currentTime}_renderClock(t){return mt(this,void 0,void 0,function*(){let e=0;for(;this._duration-this._currentTime>=0;){this.emit("tick"),this._currentTime+=128/this.sampleRate,e++;const n=Math.floor(this.sampleRate/128);t&&e%n===0&&(yield new Promise(s=>setTimeout(s,1)))}})}render(){return mt(this,arguments,void 0,function*(t=!0){yield this.workletsAreReady(),yield this._renderClock(t);const e=yield this._context.startRendering();return new ot(e)})}close(){return Promise.resolve()}}const Ir=new yp;let Ve=Ir;function Mt(){return Ve===Ir&&cp&&vp(new On),Ve}function vp(o,t=!1){t&&Ve.dispose(),tn(o)?Ve=new On(o):Zn(o)?Ve=new Ts(o):Ve=o}function bp(){return Ve.resume()}if(Ut&&!Ut.TONE_SILENCE_LOGGING){const t=` * Tone.js v${Ro} * `;console.log(`%c${t}`,"background: #000; color: #fff")}function Rr(o){return Math.pow(10,o/20)}function xp(o){return 20*(Math.log(o)/Math.LN10)}function Pr(o){return Math.pow(2,o/12)}let Cs=440;function wp(){return Cs}function Tp(o){Cs=o}function qe(o){return Math.round(Nr(o))}function Nr(o){return 69+12*Math.log2(o/Cs)}function Dr(o){return Cs*Math.pow(2,(o-69)/12)}class yi extends ve{constructor(t,e,n){super(),this.defaultUnits="s",this._val=e,this._units=n,this.context=t,this._expressions=this._getExpressions()}_getExpressions(){return{hz:{method:t=>this._frequencyToUnits(parseFloat(t)),regexp:/^(\d+(?:\.\d+)?)hz$/i},i:{method:t=>this._ticksToUnits(parseInt(t,10)),regexp:/^(\d+)i$/i},m:{method:t=>this._beatsToUnits(parseInt(t,10)*this._getTimeSignature()),regexp:/^(\d+)m$/i},n:{method:(t,e)=>{const n=parseInt(t,10),s=e==="."?1.5:1;return n===1?this._beatsToUnits(this._getTimeSignature())*s:this._beatsToUnits(4/n)*s},regexp:/^(\d+)n(\.?)$/i},number:{method:t=>this._expressions[this.defaultUnits].method.call(this,t),regexp:/^(\d+(?:\.\d+)?)$/},s:{method:t=>this._secondsToUnits(parseFloat(t)),regexp:/^(\d+(?:\.\d+)?)s$/},samples:{method:t=>parseInt(t,10)/this.context.sampleRate,regexp:/^(\d+)samples$/},t:{method:t=>{const e=parseInt(t,10);return this._beatsToUnits(8/(Math.floor(e)*3))},regexp:/^(\d+)t$/i},tr:{method:(t,e,n)=>{let s=0;return t&&t!=="0"&&(s+=this._beatsToUnits(this._getTimeSignature()*parseFloat(t))),e&&e!=="0"&&(s+=this._beatsToUnits(parseFloat(e))),n&&n!=="0"&&(s+=this._beatsToUnits(parseFloat(n)/4)),s},regexp:/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):?(\d+(?:\.\d+)?)?$/}}}valueOf(){if(this._val instanceof yi&&this.fromType(this._val),$t(this._val))return this._noArg();if(_e(this._val)&&$t(this._units)){for(const t in this._expressions)if(this._expressions[t].regexp.test(this._val.trim())){this._units=t;break}}else if(ze(this._val)){let t=0;for(const e in this._val)if(K(this._val[e])){const n=this._val[e],s=new this.constructor(this.context,e).valueOf()*n;t+=s}return t}if(K(this._units)){const t=this._expressions[this._units],e=this._val.toString().trim().match(t.regexp);return e?t.method.apply(this,e.slice(1)):t.method.call(this,this._val)}else return _e(this._val)?parseFloat(this._val):this._val}_frequencyToUnits(t){return 1/t}_beatsToUnits(t){return 60/this._getBpm()*t}_secondsToUnits(t){return t}_ticksToUnits(t){return t*this._beatsToUnits(1)/this._getPPQ()}_noArg(){return this._now()}_getBpm(){return this.context.transport.bpm.value}_getTimeSignature(){return this.context.transport.timeSignature}_getPPQ(){return this.context.transport.PPQ}fromType(t){switch(this._units=void 0,this.defaultUnits){case"s":this._val=t.toSeconds();break;case"i":this._val=t.toTicks();break;case"hz":this._val=t.toFrequency();break;case"midi":this._val=t.toMidi();break}return this}toFrequency(){return 1/this.toSeconds()}toSamples(){return this.toSeconds()*this.context.sampleRate}toMilliseconds(){return this.toSeconds()*1e3}}class Zt extends yi{constructor(){super(...arguments),this.name="TimeClass"}_getExpressions(){return Object.assign(super._getExpressions(),{now:{method:t=>this._now()+new this.constructor(this.context,t).valueOf(),regexp:/^\+(.+)/},quantize:{method:t=>{const e=new Zt(this.context,t).valueOf();return this._secondsToUnits(this.context.transport.nextSubdivision(e))},regexp:/^@(.+)/}})}quantize(t,e=1){const n=new this.constructor(this.context,t).valueOf(),s=this.valueOf(),a=Math.round(s/n)*n-s;return s+a*e}toNotation(){const t=this.toSeconds(),e=["1m"];for(let i=1;i<9;i++){const r=Math.pow(2,i);e.push(r+"n."),e.push(r+"n"),e.push(r+"t")}e.push("0");let n=e[0],s=new Zt(this.context,e[0]).toSeconds();return e.forEach(i=>{const r=new Zt(this.context,i).toSeconds();Math.abs(r-t)<Math.abs(s-t)&&(n=i,s=r)}),n}toBarsBeatsSixteenths(){const t=this._beatsToUnits(1);let e=this.valueOf()/t;e=parseFloat(e.toFixed(4));const n=Math.floor(e/this._getTimeSignature());let s=e%1*4;e=Math.floor(e)%this._getTimeSignature();const i=s.toString();return i.length>3&&(s=parseFloat(parseFloat(i).toFixed(3))),[n,e,s].join(":")}toTicks(){const t=this._beatsToUnits(1);return this.valueOf()/t*this._getPPQ()}toSeconds(){return this.valueOf()}toMidi(){return qe(this.toFrequency())}_now(){return this.context.now()}}class Bt extends Zt{constructor(){super(...arguments),this.name="Frequency",this.defaultUnits="hz"}static get A4(){return wp()}static set A4(t){Tp(t)}_getExpressions(){return Object.assign({},super._getExpressions(),{midi:{regexp:/^(\d+(?:\.\d+)?midi)/,method(t){return this.defaultUnits==="midi"?t:Bt.mtof(t)}},note:{regexp:/^([a-g]{1}(?:b|#|##|x|bb|###|#x|x#|bbb)?)(-?[0-9]+)/i,method(t,e){const s=Cp[t.toLowerCase()]+(parseInt(e,10)+1)*12;return this.defaultUnits==="midi"?s:Bt.mtof(s)}},tr:{regexp:/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):?(\d+(?:\.\d+)?)?/,method(t,e,n){let s=1;return t&&t!=="0"&&(s*=this._beatsToUnits(this._getTimeSignature()*parseFloat(t))),e&&e!=="0"&&(s*=this._beatsToUnits(parseFloat(e))),n&&n!=="0"&&(s*=this._beatsToUnits(parseFloat(n)/4)),s}}})}transpose(t){return new Bt(this.context,this.valueOf()*Pr(t))}harmonize(t){return t.map(e=>this.transpose(e))}toMidi(){return qe(this.valueOf())}toNote(){const t=this.toFrequency(),e=Math.log2(t/Bt.A4);let n=Math.round(12*e)+57;const s=Math.floor(n/12);return s<0&&(n+=-12*s),kp[n%12]+s.toString()}toSeconds(){return 1/super.toSeconds()}toTicks(){const t=this._beatsToUnits(1),e=this.valueOf()/t;return Math.floor(e*this._getPPQ())}_noArg(){return 0}_frequencyToUnits(t){return t}_ticksToUnits(t){return 1/(t*60/(this._getBpm()*this._getPPQ()))}_beatsToUnits(t){return 1/super._beatsToUnits(t)}_secondsToUnits(t){return 1/t}static mtof(t){return Dr(t)}static ftom(t){return qe(t)}}const Cp={cbbb:-3,cbb:-2,cb:-1,c:0,"c#":1,cx:2,"c##":2,"c###":3,"cx#":3,"c#x":3,dbbb:-1,dbb:0,db:1,d:2,"d#":3,dx:4,"d##":4,"d###":5,"dx#":5,"d#x":5,ebbb:1,ebb:2,eb:3,e:4,"e#":5,ex:6,"e##":6,"e###":7,"ex#":7,"e#x":7,fbbb:2,fbb:3,fb:4,f:5,"f#":6,fx:7,"f##":7,"f###":8,"fx#":8,"f#x":8,gbbb:4,gbb:5,gb:6,g:7,"g#":8,gx:9,"g##":9,"g###":10,"gx#":10,"g#x":10,abbb:6,abb:7,ab:8,a:9,"a#":10,ax:11,"a##":11,"a###":12,"ax#":12,"a#x":12,bbbb:8,bbb:9,bb:10,b:11,"b#":12,bx:13,"b##":13,"b###":14,"bx#":14,"b#x":14},kp=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function Ep(o,t){return new Bt(Mt(),o,t)}class xn extends Zt{constructor(){super(...arguments),this.name="TransportTime"}_now(){return this.context.transport.seconds}}class Lt extends ve{constructor(){super();const t=N(Lt.getDefaults(),arguments,["context"]);this.defaultContext?this.context=this.defaultContext:this.context=t.context}static getDefaults(){return{context:Mt()}}now(){return this.context.currentTime+this.context.lookAhead}immediate(){return this.context.currentTime}get sampleTime(){return 1/this.context.sampleRate}get blockTime(){return 128/this.context.sampleRate}toSeconds(t){return ip(t),new Zt(this.context,t).toSeconds()}toFrequency(t){return new Bt(this.context,t).toFrequency()}toTicks(t){return new xn(this.context,t).toTicks()}_getPartialProperties(t){const e=this.get();return Object.keys(e).forEach(n=>{$t(t[n])&&delete e[n]}),e}get(){const t=fp(this);return Object.keys(t).forEach(e=>{if(Reflect.has(this,e)){const n=this[e];K(n)&&K(n.value)&&K(n.setValueAtTime)?t[e]=n.value:n instanceof Lt?t[e]=n._getPartialProperties(t[e]):jt(n)||ge(n)||_e(n)||sp(n)?t[e]=n:delete t[e]}}),t}set(t){return Object.keys(t).forEach(e=>{Reflect.has(this,e)&&K(this[e])&&(this[e]&&K(this[e].value)&&K(this[e].setValueAtTime)?this[e].value!==t[e]&&(this[e].value=t[e]):this[e]instanceof Lt?this[e].set(t[e]):this[e]=t[e])}),this}}class vi extends Xt{constructor(t="stopped"){super(),this.name="StateTimeline",this._initial=t,this.setStateAtTime(this._initial,0)}getValueAtTime(t){const e=this.get(t);return e!==null?e.state:this._initial}setStateAtTime(t,e,n){return Ot(e,0),this.add(Object.assign({},n,{state:t,time:e})),this}getLastState(t,e){const n=this._search(e);for(let s=n;s>=0;s--){const i=this._timeline[s];if(i.state===t)return i}}getNextState(t,e){const n=this._search(e);if(n!==-1)for(let s=n;s<this._timeline.length;s++){const i=this._timeline[s];if(i.state===t)return i}}}class Y extends Lt{constructor(){const t=N(Y.getDefaults(),arguments,["param","units","convert"]);for(super(t),this.name="Param",this.overridden=!1,this._minOutput=1e-7,z(K(t.param)&&(je(t.param)||t.param instanceof Y),"param must be an AudioParam");!je(t.param);)t.param=t.param._param;this._swappable=K(t.swappable)?t.swappable:!1,this._swappable?(this.input=this.context.createGain(),this._param=t.param,this.input.connect(this._param)):this._param=this.input=t.param,this._events=new Xt(1e3),this._initialValue=this._param.defaultValue,this.units=t.units,this.convert=t.convert,this._minValue=t.minValue,this._maxValue=t.maxValue,K(t.value)&&t.value!==this._toType(this._initialValue)&&this.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(Lt.getDefaults(),{convert:!0,units:"number"})}get value(){const t=this.now();return this.getValueAtTime(t)}set value(t){this.cancelScheduledValues(this.now()),this.setValueAtTime(t,this.now())}get minValue(){return K(this._minValue)?this._minValue:this.units==="time"||this.units==="frequency"||this.units==="normalRange"||this.units==="positive"||this.units==="transportTime"||this.units==="ticks"||this.units==="bpm"||this.units==="hertz"||this.units==="samples"?0:this.units==="audioRange"?-1:this.units==="decibels"?-1/0:this._param.minValue}get maxValue(){return K(this._maxValue)?this._maxValue:this.units==="normalRange"||this.units==="audioRange"?1:this._param.maxValue}_is(t,e){return this.units===e}_assertRange(t){return K(this.maxValue)&&K(this.minValue)&&Ot(t,this._fromType(this.minValue),this._fromType(this.maxValue)),t}_fromType(t){return this.convert&&!this.overridden?this._is(t,"time")?this.toSeconds(t):this._is(t,"decibels")?Rr(t):this._is(t,"frequency")?this.toFrequency(t):t:this.overridden?0:t}_toType(t){return this.convert&&this.units==="decibels"?xp(t):t}setValueAtTime(t,e){const n=this.toSeconds(e),s=this._fromType(t);return z(isFinite(s)&&isFinite(n),`Invalid argument(s) to setValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._assertRange(s),this.log(this.units,"setValueAtTime",t,n),this._events.add({time:n,type:"setValueAtTime",value:s}),this._param.setValueAtTime(s,n),this}getValueAtTime(t){const e=Math.max(this.toSeconds(t),0),n=this._events.getAfter(e),s=this._events.get(e);let i=this._initialValue;if(s===null)i=this._initialValue;else if(s.type==="setTargetAtTime"&&(n===null||n.type==="setValueAtTime")){const r=this._events.getBefore(s.time);let a;r===null?a=this._initialValue:a=r.value,s.type==="setTargetAtTime"&&(i=this._exponentialApproach(s.time,a,s.value,s.constant,e))}else if(n===null)i=s.value;else if(n.type==="linearRampToValueAtTime"||n.type==="exponentialRampToValueAtTime"){let r=s.value;if(s.type==="setTargetAtTime"){const a=this._events.getBefore(s.time);a===null?r=this._initialValue:r=a.value}n.type==="linearRampToValueAtTime"?i=this._linearInterpolate(s.time,r,n.time,n.value,e):i=this._exponentialInterpolate(s.time,r,n.time,n.value,e)}else i=s.value;return this._toType(i)}setRampPoint(t){t=this.toSeconds(t);let e=this.getValueAtTime(t);return this.cancelAndHoldAtTime(t),this._fromType(e)===0&&(e=this._toType(this._minOutput)),this.setValueAtTime(e,t),this}linearRampToValueAtTime(t,e){const n=this._fromType(t),s=this.toSeconds(e);return z(isFinite(n)&&isFinite(s),`Invalid argument(s) to linearRampToValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._assertRange(n),this._events.add({time:s,type:"linearRampToValueAtTime",value:n}),this.log(this.units,"linearRampToValueAtTime",t,s),this._param.linearRampToValueAtTime(n,s),this}exponentialRampToValueAtTime(t,e){let n=this._fromType(t);n=Qt(n,0)?this._minOutput:n,this._assertRange(n);const s=this.toSeconds(e);return z(isFinite(n)&&isFinite(s),`Invalid argument(s) to exponentialRampToValueAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._events.add({time:s,type:"exponentialRampToValueAtTime",value:n}),this.log(this.units,"exponentialRampToValueAtTime",t,s),this._param.exponentialRampToValueAtTime(n,s),this}exponentialRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.exponentialRampToValueAtTime(t,n+this.toSeconds(e)),this}linearRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.linearRampToValueAtTime(t,n+this.toSeconds(e)),this}targetRampTo(t,e,n){return n=this.toSeconds(n),this.setRampPoint(n),this.exponentialApproachValueAtTime(t,n,e),this}exponentialApproachValueAtTime(t,e,n){e=this.toSeconds(e),n=this.toSeconds(n);const s=Math.log(n+1)/Math.log(200);return this.setTargetAtTime(t,e,s),this.cancelAndHoldAtTime(e+n*.9),this.linearRampToValueAtTime(t,e+n),this}setTargetAtTime(t,e,n){const s=this._fromType(t);z(isFinite(n)&&n>0,"timeConstant must be a number greater than 0");const i=this.toSeconds(e);return this._assertRange(s),z(isFinite(s)&&isFinite(i),`Invalid argument(s) to setTargetAtTime: ${JSON.stringify(t)}, ${JSON.stringify(e)}`),this._events.add({constant:n,time:i,type:"setTargetAtTime",value:s}),this.log(this.units,"setTargetAtTime",t,i,n),this._param.setTargetAtTime(s,i,n),this}setValueCurveAtTime(t,e,n,s=1){n=this.toSeconds(n),e=this.toSeconds(e);const i=this._fromType(t[0])*s;this.setValueAtTime(this._toType(i),e);const r=n/(t.length-1);for(let a=1;a<t.length;a++){const c=this._fromType(t[a])*s;this.linearRampToValueAtTime(this._toType(c),e+a*r)}return this}cancelScheduledValues(t){const e=this.toSeconds(t);return z(isFinite(e),`Invalid argument to cancelScheduledValues: ${JSON.stringify(t)}`),this._events.cancel(e),this._param.cancelScheduledValues(e),this.log(this.units,"cancelScheduledValues",e),this}cancelAndHoldAtTime(t){const e=this.toSeconds(t),n=this._fromType(this.getValueAtTime(e));z(isFinite(e),`Invalid argument to cancelAndHoldAtTime: ${JSON.stringify(t)}`),this.log(this.units,"cancelAndHoldAtTime",e,"value="+n);const s=this._events.get(e),i=this._events.getAfter(e);return s&&Qt(s.time,e)?i?(this._param.cancelScheduledValues(i.time),this._events.cancel(i.time)):(this._param.cancelAndHoldAtTime(e),this._events.cancel(e+this.sampleTime)):i&&(this._param.cancelScheduledValues(i.time),this._events.cancel(i.time),i.type==="linearRampToValueAtTime"?this.linearRampToValueAtTime(this._toType(n),e):i.type==="exponentialRampToValueAtTime"&&this.exponentialRampToValueAtTime(this._toType(n),e)),this._events.add({time:e,type:"setValueAtTime",value:n}),this._param.setValueAtTime(n,e),this}rampTo(t,e=.1,n){return this.units==="frequency"||this.units==="bpm"||this.units==="decibels"?this.exponentialRampTo(t,e,n):this.linearRampTo(t,e,n),this}apply(t){const e=this.context.currentTime;t.setValueAtTime(this.getValueAtTime(e),e);const n=this._events.get(e);if(n&&n.type==="setTargetAtTime"){const s=this._events.getAfter(n.time),i=s?s.time:e+2,r=(i-e)/10;for(let a=e;a<i;a+=r)t.linearRampToValueAtTime(this.getValueAtTime(a),a)}return this._events.forEachAfter(this.context.currentTime,s=>{s.type==="cancelScheduledValues"?t.cancelScheduledValues(s.time):s.type==="setTargetAtTime"?t.setTargetAtTime(s.value,s.time,s.constant):t[s.type](s.value,s.time)}),this}setParam(t){z(this._swappable,"The Param must be assigned as 'swappable' in the constructor");const e=this.input;return e.disconnect(this._param),this.apply(t),this._param=t,e.connect(this._param),this}dispose(){return super.dispose(),this._events.dispose(),this}get defaultValue(){return this._toType(this._param.defaultValue)}_exponentialApproach(t,e,n,s,i){return n+(e-n)*Math.exp(-(i-t)/s)}_linearInterpolate(t,e,n,s,i){return e+(s-e)*((i-t)/(n-t))}_exponentialInterpolate(t,e,n,s,i){return e*Math.pow(s/e,(i-t)/(n-t))}}class O extends Lt{constructor(){super(...arguments),this._internalChannels=[]}get numberOfInputs(){return K(this.input)?je(this.input)||this.input instanceof Y?1:this.input.numberOfInputs:0}get numberOfOutputs(){return K(this.output)?this.output.numberOfOutputs:0}_isAudioNode(t){return K(t)&&(t instanceof O||Se(t))}_getInternalNodes(){const t=this._internalChannels.slice(0);return this._isAudioNode(this.input)&&t.push(this.input),this._isAudioNode(this.output)&&this.input!==this.output&&t.push(this.output),t}_setChannelProperties(t){this._getInternalNodes().forEach(n=>{n.channelCount=t.channelCount,n.channelCountMode=t.channelCountMode,n.channelInterpretation=t.channelInterpretation})}_getChannelProperties(){const t=this._getInternalNodes();z(t.length>0,"ToneAudioNode does not have any internal nodes");const e=t[0];return{channelCount:e.channelCount,channelCountMode:e.channelCountMode,channelInterpretation:e.channelInterpretation}}get channelCount(){return this._getChannelProperties().channelCount}set channelCount(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelCount:t}))}get channelCountMode(){return this._getChannelProperties().channelCountMode}set channelCountMode(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelCountMode:t}))}get channelInterpretation(){return this._getChannelProperties().channelInterpretation}set channelInterpretation(t){const e=this._getChannelProperties();this._setChannelProperties(Object.assign(e,{channelInterpretation:t}))}connect(t,e=0,n=0){return Jt(this,t,e,n),this}toDestination(){return this.connect(this.context.destination),this}toMaster(){return bs("toMaster() has been renamed toDestination()"),this.toDestination()}disconnect(t,e=0,n=0){return Fr(this,t,e,n),this}chain(...t){return Ae(this,...t),this}fan(...t){return t.forEach(e=>this.connect(e)),this}dispose(){return super.dispose(),K(this.input)&&(this.input instanceof O?this.input.dispose():Se(this.input)&&this.input.disconnect()),K(this.output)&&(this.output instanceof O?this.output.dispose():Se(this.output)&&this.output.disconnect()),this._internalChannels=[],this}}function Ae(...o){const t=o.shift();o.reduce((e,n)=>(e instanceof O?e.connect(n):Se(e)&&Jt(e,n),n),t)}function Jt(o,t,e=0,n=0){for(z(K(o),"Cannot connect from undefined node"),z(K(t),"Cannot connect to undefined node"),(t instanceof O||Se(t))&&z(t.numberOfInputs>0,"Cannot connect to node with no inputs"),z(o.numberOfOutputs>0,"Cannot connect from node with no outputs");t instanceof O||t instanceof Y;)K(t.input)&&(t=t.input);for(;o instanceof O;)K(o.output)&&(o=o.output);je(t)?o.connect(t,e):o.connect(t,e,n)}function Fr(o,t,e=0,n=0){if(K(t))for(;t instanceof O;)t=t.input;for(;!Se(o);)K(o.output)&&(o=o.output);je(t)?o.disconnect(t,e):Se(t)?o.disconnect(t,e,n):o.disconnect()}class G extends O{constructor(){const t=N(G.getDefaults(),arguments,["gain","units"]);super(t),this.name="Gain",this._gainNode=this.context.createGain(),this.input=this._gainNode,this.output=this._gainNode,this.gain=new Y({context:this.context,convert:t.convert,param:this._gainNode.gain,units:t.units,value:t.gain,minValue:t.minValue,maxValue:t.maxValue}),H(this,"gain")}static getDefaults(){return Object.assign(O.getDefaults(),{convert:!0,gain:1,units:"gain"})}dispose(){return super.dispose(),this._gainNode.disconnect(),this.gain.dispose(),this}}class ln extends O{constructor(t){super(t),this.onended=et,this._startTime=-1,this._stopTime=-1,this._timeout=-1,this.output=new G({context:this.context,gain:0}),this._gainNode=this.output,this.getStateAtTime=function(e){const n=this.toSeconds(e);return this._startTime!==-1&&n>=this._startTime&&(this._stopTime===-1||n<=this._stopTime)?"started":"stopped"},this._fadeIn=t.fadeIn,this._fadeOut=t.fadeOut,this._curve=t.curve,this.onended=t.onended}static getDefaults(){return Object.assign(O.getDefaults(),{curve:"linear",fadeIn:0,fadeOut:0,onended:et})}_startGain(t,e=1){z(this._startTime===-1,"Source cannot be started more than once");const n=this.toSeconds(this._fadeIn);return this._startTime=t+n,this._startTime=Math.max(this._startTime,this.context.currentTime),n>0?(this._gainNode.gain.setValueAtTime(0,t),this._curve==="linear"?this._gainNode.gain.linearRampToValueAtTime(e,t+n):this._gainNode.gain.exponentialApproachValueAtTime(e,t,n)):this._gainNode.gain.setValueAtTime(e,t),this}stop(t){return this.log("stop",t),this._stopGain(this.toSeconds(t)),this}_stopGain(t){z(this._startTime!==-1,"'start' must be called before 'stop'"),this.cancelStop();const e=this.toSeconds(this._fadeOut);return this._stopTime=this.toSeconds(t)+e,this._stopTime=Math.max(this._stopTime,this.now()),e>0?this._curve==="linear"?this._gainNode.gain.linearRampTo(0,e,t):this._gainNode.gain.targetRampTo(0,e,t):(this._gainNode.gain.cancelAndHoldAtTime(t),this._gainNode.gain.setValueAtTime(0,t)),this.context.clearTimeout(this._timeout),this._timeout=this.context.setTimeout(()=>{const n=this._curve==="exponential"?e*2:0;this._stopSource(this.now()+n),this._onended()},this._stopTime-this.context.currentTime),this}_onended(){if(this.onended!==et&&(this.onended(this),this.onended=et,!this.context.isOffline)){const t=()=>this.dispose();typeof requestIdleCallback<"u"?requestIdleCallback(t):setTimeout(t,10)}}get state(){return this.getStateAtTime(this.now())}cancelStop(){return this.log("cancelStop"),z(this._startTime!==-1,"Source is not started"),this._gainNode.gain.cancelScheduledValues(this._startTime+this.sampleTime),this.context.clearTimeout(this._timeout),this._stopTime=-1,this}dispose(){return super.dispose(),this._gainNode.dispose(),this.onended=et,this}}class bi extends ln{constructor(){const t=N(bi.getDefaults(),arguments,["offset"]);super(t),this.name="ToneConstantSource",this._source=this.context.createConstantSource(),Jt(this._source,this._gainNode),this.offset=new Y({context:this.context,convert:t.convert,param:this._source.offset,units:t.units,value:t.offset,minValue:t.minValue,maxValue:t.maxValue})}static getDefaults(){return Object.assign(ln.getDefaults(),{convert:!0,offset:1,units:"number"})}start(t){const e=this.toSeconds(t);return this.log("start",e),this._startGain(e),this._source.start(e),this}_stopSource(t){this._source.stop(t)}dispose(){return super.dispose(),this.state==="started"&&this.stop(),this._source.disconnect(),this.offset.dispose(),this}}class Z extends O{constructor(){const t=N(Z.getDefaults(),arguments,["value","units"]);super(t),this.name="Signal",this.override=!0,this.output=this._constantSource=new bi({context:this.context,convert:t.convert,offset:t.value,units:t.units,minValue:t.minValue,maxValue:t.maxValue}),this._constantSource.start(0),this.input=this._param=this._constantSource.offset}static getDefaults(){return Object.assign(O.getDefaults(),{convert:!0,units:"number",value:0})}connect(t,e=0,n=0){return ks(this,t,e,n),this}dispose(){return super.dispose(),this._param.dispose(),this._constantSource.dispose(),this}setValueAtTime(t,e){return this._param.setValueAtTime(t,e),this}getValueAtTime(t){return this._param.getValueAtTime(t)}setRampPoint(t){return this._param.setRampPoint(t),this}linearRampToValueAtTime(t,e){return this._param.linearRampToValueAtTime(t,e),this}exponentialRampToValueAtTime(t,e){return this._param.exponentialRampToValueAtTime(t,e),this}exponentialRampTo(t,e,n){return this._param.exponentialRampTo(t,e,n),this}linearRampTo(t,e,n){return this._param.linearRampTo(t,e,n),this}targetRampTo(t,e,n){return this._param.targetRampTo(t,e,n),this}exponentialApproachValueAtTime(t,e,n){return this._param.exponentialApproachValueAtTime(t,e,n),this}setTargetAtTime(t,e,n){return this._param.setTargetAtTime(t,e,n),this}setValueCurveAtTime(t,e,n,s){return this._param.setValueCurveAtTime(t,e,n,s),this}cancelScheduledValues(t){return this._param.cancelScheduledValues(t),this}cancelAndHoldAtTime(t){return this._param.cancelAndHoldAtTime(t),this}rampTo(t,e,n){return this._param.rampTo(t,e,n),this}get value(){return this._param.value}set value(t){this._param.value=t}get convert(){return this._param.convert}set convert(t){this._param.convert=t}get units(){return this._param.units}get overridden(){return this._param.overridden}set overridden(t){this._param.overridden=t}get maxValue(){return this._param.maxValue}get minValue(){return this._param.minValue}apply(t){return this._param.apply(t),this}}function ks(o,t,e,n){(t instanceof Y||je(t)||t instanceof Z&&t.override)&&(t.cancelScheduledValues(0),t.setValueAtTime(0,0),t instanceof Z&&(t.overridden=!0)),Jt(o,t,e,n)}class xi extends Y{constructor(){const t=N(xi.getDefaults(),arguments,["value"]);super(t),this.name="TickParam",this._events=new Xt(1/0),this._multiplier=1,this._multiplier=t.multiplier,this._events.cancel(0),this._events.add({ticks:0,time:0,type:"setValueAtTime",value:this._fromType(t.value)}),this.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(Y.getDefaults(),{multiplier:1,units:"hertz",value:1})}setTargetAtTime(t,e,n){e=this.toSeconds(e),this.setRampPoint(e);const s=this._fromType(t),i=this._events.get(e),r=Math.round(Math.max(1/n,1));for(let a=0;a<=r;a++){const c=n*a+e,l=this._exponentialApproach(i.time,i.value,s,n,c);this.linearRampToValueAtTime(this._toType(l),c)}return this}setValueAtTime(t,e){const n=this.toSeconds(e);super.setValueAtTime(t,e);const s=this._events.get(n),i=this._events.previousEvent(s),r=this._getTicksUntilEvent(i,n);return s.ticks=Math.max(r,0),this}linearRampToValueAtTime(t,e){const n=this.toSeconds(e);super.linearRampToValueAtTime(t,e);const s=this._events.get(n),i=this._events.previousEvent(s),r=this._getTicksUntilEvent(i,n);return s.ticks=Math.max(r,0),this}exponentialRampToValueAtTime(t,e){e=this.toSeconds(e);const n=this._fromType(t),s=this._events.get(e),i=Math.round(Math.max((e-s.time)*10,1)),r=(e-s.time)/i;for(let a=0;a<=i;a++){const c=r*a+s.time,l=this._exponentialInterpolate(s.time,s.value,e,n,c);this.linearRampToValueAtTime(this._toType(l),c)}return this}_getTicksUntilEvent(t,e){if(t===null)t={ticks:0,time:0,type:"setValueAtTime",value:0};else if($t(t.ticks)){const r=this._events.previousEvent(t);t.ticks=this._getTicksUntilEvent(r,t.time)}const n=this._fromType(this.getValueAtTime(t.time));let s=this._fromType(this.getValueAtTime(e));const i=this._events.get(e);return i&&i.time===e&&i.type==="setValueAtTime"&&(s=this._fromType(this.getValueAtTime(e-this.sampleTime))),.5*(e-t.time)*(n+s)+t.ticks}getTicksAtTime(t){const e=this.toSeconds(t),n=this._events.get(e);return Math.max(this._getTicksUntilEvent(n,e),0)}getDurationOfTicks(t,e){const n=this.toSeconds(e),s=this.getTicksAtTime(e);return this.getTimeOfTick(s+t)-n}getTimeOfTick(t){const e=this._events.get(t,"ticks"),n=this._events.getAfter(t,"ticks");if(e&&e.ticks===t)return e.time;if(e&&n&&n.type==="linearRampToValueAtTime"&&e.value!==n.value){const s=this._fromType(this.getValueAtTime(e.time)),r=(this._fromType(this.getValueAtTime(n.time))-s)/(n.time-e.time),a=Math.sqrt(Math.pow(s,2)-2*r*(e.ticks-t)),c=(-s+a)/r,l=(-s-a)/r;return(c>0?c:l)+e.time}else return e?e.value===0?1/0:e.time+(t-e.ticks)/e.value:t/this._initialValue}ticksToTime(t,e){return this.getDurationOfTicks(t,e)}timeToTicks(t,e){const n=this.toSeconds(e),s=this.toSeconds(t),i=this.getTicksAtTime(n);return this.getTicksAtTime(n+s)-i}_fromType(t){return this.units==="bpm"&&this.multiplier?1/(60/t/this.multiplier):super._fromType(t)}_toType(t){return this.units==="bpm"&&this.multiplier?t/this.multiplier*60:super._toType(t)}get multiplier(){return this._multiplier}set multiplier(t){const e=this.value;this._multiplier=t,this.cancelScheduledValues(0),this.setValueAtTime(e,0)}}class wi extends Z{constructor(){const t=N(wi.getDefaults(),arguments,["value"]);super(t),this.name="TickSignal",this.input=this._param=new xi({context:this.context,convert:t.convert,multiplier:t.multiplier,param:this._constantSource.offset,units:t.units,value:t.value})}static getDefaults(){return Object.assign(Z.getDefaults(),{multiplier:1,units:"hertz",value:1})}ticksToTime(t,e){return this._param.ticksToTime(t,e)}timeToTicks(t,e){return this._param.timeToTicks(t,e)}getTimeOfTick(t){return this._param.getTimeOfTick(t)}getDurationOfTicks(t,e){return this._param.getDurationOfTicks(t,e)}getTicksAtTime(t){return this._param.getTicksAtTime(t)}get multiplier(){return this._param.multiplier}set multiplier(t){this._param.multiplier=t}dispose(){return super.dispose(),this._param.dispose(),this}}class Ti extends Lt{constructor(){const t=N(Ti.getDefaults(),arguments,["frequency"]);super(t),this.name="TickSource",this._state=new vi,this._tickOffset=new Xt,this._ticksAtTime=new Xt,this._secondsAtTime=new Xt,this.frequency=new wi({context:this.context,units:t.units,value:t.frequency}),H(this,"frequency"),this._state.setStateAtTime("stopped",0),this.setTicksAtTime(0,0)}static getDefaults(){return Object.assign({frequency:1,units:"hertz"},Lt.getDefaults())}get state(){return this.getStateAtTime(this.now())}start(t,e){const n=this.toSeconds(t);return this._state.getValueAtTime(n)!=="started"&&(this._state.setStateAtTime("started",n),K(e)&&this.setTicksAtTime(e,n),this._ticksAtTime.cancel(n),this._secondsAtTime.cancel(n)),this}stop(t){const e=this.toSeconds(t);if(this._state.getValueAtTime(e)==="stopped"){const n=this._state.get(e);n&&n.time>0&&(this._tickOffset.cancel(n.time),this._state.cancel(n.time))}return this._state.cancel(e),this._state.setStateAtTime("stopped",e),this.setTicksAtTime(0,e),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e),this}pause(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)==="started"&&(this._state.setStateAtTime("paused",e),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e)),this}cancel(t){return t=this.toSeconds(t),this._state.cancel(t),this._tickOffset.cancel(t),this._ticksAtTime.cancel(t),this._secondsAtTime.cancel(t),this}getTicksAtTime(t){const e=this.toSeconds(t),n=this._state.getLastState("stopped",e),s=this._ticksAtTime.get(e),i={state:"paused",time:e};this._state.add(i);let r=s||n,a=s?s.ticks:0,c=null;return this._state.forEachBetween(r.time,e+this.sampleTime,l=>{let u=r.time;const h=this._tickOffset.get(l.time);h&&h.time>=r.time&&(a=h.ticks,u=h.time),r.state==="started"&&l.state!=="started"&&(a+=this.frequency.getTicksAtTime(l.time)-this.frequency.getTicksAtTime(u),l.time!==i.time&&(c={state:l.state,time:l.time,ticks:a})),r=l}),this._state.remove(i),c&&this._ticksAtTime.add(c),a}get ticks(){return this.getTicksAtTime(this.now())}set ticks(t){this.setTicksAtTime(t,this.now())}get seconds(){return this.getSecondsAtTime(this.now())}set seconds(t){const e=this.now(),n=this.frequency.timeToTicks(t,e);this.setTicksAtTime(n,e)}getSecondsAtTime(t){t=this.toSeconds(t);const e=this._state.getLastState("stopped",t),n={state:"paused",time:t};this._state.add(n);const s=this._secondsAtTime.get(t);let i=s||e,r=s?s.seconds:0,a=null;return this._state.forEachBetween(i.time,t+this.sampleTime,c=>{let l=i.time;const u=this._tickOffset.get(c.time);u&&u.time>=i.time&&(r=u.seconds,l=u.time),i.state==="started"&&c.state!=="started"&&(r+=c.time-l,c.time!==n.time&&(a={state:c.state,time:c.time,seconds:r})),i=c}),this._state.remove(n),a&&this._secondsAtTime.add(a),r}setTicksAtTime(t,e){return e=this.toSeconds(e),this._tickOffset.cancel(e),this._tickOffset.add({seconds:this.frequency.getDurationOfTicks(t,e),ticks:t,time:e}),this._ticksAtTime.cancel(e),this._secondsAtTime.cancel(e),this}getStateAtTime(t){return t=this.toSeconds(t),this._state.getValueAtTime(t)}getTimeOfTick(t,e=this.now()){const n=this._tickOffset.get(e),s=this._state.get(e),i=Math.max(n.time,s.time),r=this.frequency.getTicksAtTime(i)+t-n.ticks;return this.frequency.getTimeOfTick(r)}forEachTickBetween(t,e,n){let s=this._state.get(t);this._state.forEachBetween(t,e,r=>{s&&s.state==="started"&&r.state!=="started"&&this.forEachTickBetween(Math.max(s.time,t),r.time-this.sampleTime,n),s=r});let i=null;if(s&&s.state==="started"){const r=Math.max(s.time,t),a=this.frequency.getTicksAtTime(r),c=this.frequency.getTicksAtTime(s.time),l=a-c;let u=Math.ceil(l)-l;u=Qt(u,1)?0:u;let h=this.frequency.getTimeOfTick(a+u);for(;h<e;){try{n(h,Math.round(this.getTicksAtTime(h)))}catch(d){i=d;break}h+=this.frequency.getDurationOfTicks(1,h)}}if(i)throw i;return this}dispose(){return super.dispose(),this._state.dispose(),this._tickOffset.dispose(),this._ticksAtTime.dispose(),this._secondsAtTime.dispose(),this.frequency.dispose(),this}}class Es extends Lt{constructor(){const t=N(Es.getDefaults(),arguments,["callback","frequency"]);super(t),this.name="Clock",this.callback=et,this._lastUpdate=0,this._state=new vi("stopped"),this._boundLoop=this._loop.bind(this),this.callback=t.callback,this._tickSource=new Ti({context:this.context,frequency:t.frequency,units:t.units}),this._lastUpdate=0,this.frequency=this._tickSource.frequency,H(this,"frequency"),this._state.setStateAtTime("stopped",0),this.context.on("tick",this._boundLoop)}static getDefaults(){return Object.assign(Lt.getDefaults(),{callback:et,frequency:1,units:"hertz"})}get state(){return this._state.getValueAtTime(this.now())}start(t,e){Cr(this.context);const n=this.toSeconds(t);return this.log("start",n),this._state.getValueAtTime(n)!=="started"&&(this._state.setStateAtTime("started",n),this._tickSource.start(n,e),n<this._lastUpdate&&this.emit("start",n,e)),this}stop(t){const e=this.toSeconds(t);return this.log("stop",e),this._state.cancel(e),this._state.setStateAtTime("stopped",e),this._tickSource.stop(e),e<this._lastUpdate&&this.emit("stop",e),this}pause(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)==="started"&&(this._state.setStateAtTime("paused",e),this._tickSource.pause(e),e<this._lastUpdate&&this.emit("pause",e)),this}get ticks(){return Math.ceil(this.getTicksAtTime(this.now()))}set ticks(t){this._tickSource.ticks=t}get seconds(){return this._tickSource.seconds}set seconds(t){this._tickSource.seconds=t}getSecondsAtTime(t){return this._tickSource.getSecondsAtTime(t)}setTicksAtTime(t,e){return this._tickSource.setTicksAtTime(t,e),this}getTimeOfTick(t,e=this.now()){return this._tickSource.getTimeOfTick(t,e)}getTicksAtTime(t){return this._tickSource.getTicksAtTime(t)}nextTickTime(t,e){const n=this.toSeconds(e),s=this.getTicksAtTime(n);return this._tickSource.getTimeOfTick(s+t,n)}_loop(){const t=this._lastUpdate,e=this.now();this._lastUpdate=e,this.log("loop",t,e),t!==e&&(this._state.forEachBetween(t,e,n=>{switch(n.state){case"started":const s=this._tickSource.getTicksAtTime(n.time);this.emit("start",n.time,s);break;case"stopped":n.time!==0&&this.emit("stop",n.time);break;case"paused":this.emit("pause",n.time);break}}),this._tickSource.forEachTickBetween(t,e,(n,s)=>{this.callback(n,s)}))}getStateAtTime(t){const e=this.toSeconds(t);return this._state.getValueAtTime(e)}dispose(){return super.dispose(),this.context.off("tick",this._boundLoop),this._tickSource.dispose(),this._state.dispose(),this}}Fn.mixin(Es);class un extends O{constructor(){const t=N(un.getDefaults(),arguments,["delayTime","maxDelay"]);super(t),this.name="Delay";const e=this.toSeconds(t.maxDelay);this._maxDelay=Math.max(e,this.toSeconds(t.delayTime)),this._delayNode=this.input=this.output=this.context.createDelay(e),this.delayTime=new Y({context:this.context,param:this._delayNode.delayTime,units:"time",value:t.delayTime,minValue:0,maxValue:this.maxDelay}),H(this,"delayTime")}static getDefaults(){return Object.assign(O.getDefaults(),{delayTime:0,maxDelay:1})}get maxDelay(){return this._maxDelay}dispose(){return super.dispose(),this._delayNode.disconnect(),this.delayTime.dispose(),this}}class _n extends O{constructor(){const t=N(_n.getDefaults(),arguments,["volume"]);super(t),this.name="Volume",this.input=this.output=new G({context:this.context,gain:t.volume,units:"decibels"}),this.volume=this.output.gain,H(this,"volume"),this._unmutedVolume=t.volume,this.mute=t.mute}static getDefaults(){return Object.assign(O.getDefaults(),{mute:!1,volume:0})}get mute(){return this.volume.value===-1/0}set mute(t){!this.mute&&t?(this._unmutedVolume=this.volume.value,this.volume.value=-1/0):this.mute&&!t&&(this.volume.value=this._unmutedVolume)}dispose(){return super.dispose(),this.input.dispose(),this.volume.dispose(),this}}class Ci extends O{constructor(){const t=N(Ci.getDefaults(),arguments);super(t),this.name="Destination",this.input=new _n({context:this.context}),this.output=new G({context:this.context}),this.volume=this.input.volume,Ae(this.input,this.output,this.context.rawContext.destination),this.mute=t.mute,this._internalChannels=[this.input,this.context.rawContext.destination,this.output]}static getDefaults(){return Object.assign(O.getDefaults(),{mute:!1,volume:0})}get mute(){return this.input.mute}set mute(t){this.input.mute=t}chain(...t){return this.input.disconnect(),t.unshift(this.input),t.push(this.output),Ae(...t),this}get maxChannelCount(){return this.context.rawContext.destination.maxChannelCount}dispose(){return super.dispose(),this.volume.dispose(),this}}xs(o=>{o.destination=new Ci({context:o})});ws(o=>{o.destination.dispose()});class Sp extends O{constructor(){super(...arguments),this.name="Listener",this.positionX=new Y({context:this.context,param:this.context.rawContext.listener.positionX}),this.positionY=new Y({context:this.context,param:this.context.rawContext.listener.positionY}),this.positionZ=new Y({context:this.context,param:this.context.rawContext.listener.positionZ}),this.forwardX=new Y({context:this.context,param:this.context.rawContext.listener.forwardX}),this.forwardY=new Y({context:this.context,param:this.context.rawContext.listener.forwardY}),this.forwardZ=new Y({context:this.context,param:this.context.rawContext.listener.forwardZ}),this.upX=new Y({context:this.context,param:this.context.rawContext.listener.upX}),this.upY=new Y({context:this.context,param:this.context.rawContext.listener.upY}),this.upZ=new Y({context:this.context,param:this.context.rawContext.listener.upZ})}static getDefaults(){return Object.assign(O.getDefaults(),{positionX:0,positionY:0,positionZ:0,forwardX:0,forwardY:0,forwardZ:-1,upX:0,upY:1,upZ:0})}dispose(){return super.dispose(),this.positionX.dispose(),this.positionY.dispose(),this.positionZ.dispose(),this.forwardX.dispose(),this.forwardY.dispose(),this.forwardZ.dispose(),this.upX.dispose(),this.upY.dispose(),this.upZ.dispose(),this}}xs(o=>{o.listener=new Sp({context:o})});ws(o=>{o.listener.dispose()});class ki extends ve{constructor(){super(),this.name="ToneAudioBuffers",this._buffers=new Map,this._loadingCount=0;const t=N(ki.getDefaults(),arguments,["urls","onload","baseUrl"],"urls");this.baseUrl=t.baseUrl,Object.keys(t.urls).forEach(e=>{this._loadingCount++;const n=t.urls[e];this.add(e,n,this._bufferLoaded.bind(this,t.onload),t.onerror)})}static getDefaults(){return{baseUrl:"",onerror:et,onload:et,urls:{}}}has(t){return this._buffers.has(t.toString())}get(t){return z(this.has(t),`ToneAudioBuffers has no buffer named: ${t}`),this._buffers.get(t.toString())}_bufferLoaded(t){this._loadingCount--,this._loadingCount===0&&t&&t()}get loaded(){return Array.from(this._buffers).every(([t,e])=>e.loaded)}add(t,e,n=et,s=et){return _e(e)?(this.baseUrl&&e.trim().substring(0,11).toLowerCase()==="data:audio/"&&(this.baseUrl=""),this._buffers.set(t.toString(),new ot(this.baseUrl+e,n,s))):this._buffers.set(t.toString(),new ot(e,n,s)),this}dispose(){return super.dispose(),this._buffers.forEach(t=>t.dispose()),this._buffers.clear(),this}}class cs extends Bt{constructor(){super(...arguments),this.name="MidiClass",this.defaultUnits="midi"}_frequencyToUnits(t){return qe(super._frequencyToUnits(t))}_ticksToUnits(t){return qe(super._ticksToUnits(t))}_beatsToUnits(t){return qe(super._beatsToUnits(t))}_secondsToUnits(t){return qe(super._secondsToUnits(t))}toMidi(){return this.valueOf()}toFrequency(){return Dr(this.toMidi())}transpose(t){return new cs(this.context,this.toMidi()+t)}}class nn extends xn{constructor(){super(...arguments),this.name="Ticks",this.defaultUnits="i"}_now(){return this.context.transport.ticks}_beatsToUnits(t){return this._getPPQ()*t}_secondsToUnits(t){return Math.floor(t/(60/this._getBpm())*this._getPPQ())}_ticksToUnits(t){return t}toTicks(){return this.valueOf()}toSeconds(){return this.valueOf()/this._getPPQ()*(60/this._getBpm())}}class Ap extends Lt{constructor(){super(...arguments),this.name="Draw",this.expiration=.25,this.anticipation=.008,this._events=new Xt,this._boundDrawLoop=this._drawLoop.bind(this),this._animationFrame=-1}schedule(t,e){return this._events.add({callback:t,time:this.toSeconds(e)}),this._events.length===1&&(this._animationFrame=requestAnimationFrame(this._boundDrawLoop)),this}cancel(t){return this._events.cancel(this.toSeconds(t)),this}_drawLoop(){const t=this.context.currentTime;this._events.forEachBefore(t+this.anticipation,e=>{t-e.time<=this.expiration&&e.callback(),this._events.remove(e)}),this._events.length>0&&(this._animationFrame=requestAnimationFrame(this._boundDrawLoop))}dispose(){return super.dispose(),this._events.dispose(),cancelAnimationFrame(this._animationFrame),this}}xs(o=>{o.draw=new Ap({context:o})});ws(o=>{o.draw.dispose()});class Mp extends ve{constructor(){super(...arguments),this.name="IntervalTimeline",this._root=null,this._length=0}add(t){z(K(t.time),"Events must have a time property"),z(K(t.duration),"Events must have a duration parameter"),t.time=t.time.valueOf();let e=new Ip(t.time,t.time+t.duration,t);for(this._root===null?this._root=e:this._root.insert(e),this._length++;e!==null;)e.updateHeight(),e.updateMax(),this._rebalance(e),e=e.parent;return this}remove(t){if(this._root!==null){const e=[];this._root.search(t.time,e);for(const n of e)if(n.event===t){this._removeNode(n),this._length--;break}}return this}get length(){return this._length}cancel(t){return this.forEachFrom(t,e=>this.remove(e)),this}_setRoot(t){this._root=t,this._root!==null&&(this._root.parent=null)}_replaceNodeInParent(t,e){t.parent!==null?(t.isLeftChild()?t.parent.left=e:t.parent.right=e,this._rebalance(t.parent)):this._setRoot(e)}_removeNode(t){if(t.left===null&&t.right===null)this._replaceNodeInParent(t,null);else if(t.right===null)this._replaceNodeInParent(t,t.left);else if(t.left===null)this._replaceNodeInParent(t,t.right);else{const e=t.getBalance();let n,s=null;if(e>0)if(t.left.right===null)n=t.left,n.right=t.right,s=n;else{for(n=t.left.right;n.right!==null;)n=n.right;n.parent&&(n.parent.right=n.left,s=n.parent,n.left=t.left,n.right=t.right)}else if(t.right.left===null)n=t.right,n.left=t.left,s=n;else{for(n=t.right.left;n.left!==null;)n=n.left;n.parent&&(n.parent.left=n.right,s=n.parent,n.left=t.left,n.right=t.right)}t.parent!==null?t.isLeftChild()?t.parent.left=n:t.parent.right=n:this._setRoot(n),s&&this._rebalance(s)}t.dispose()}_rotateLeft(t){const e=t.parent,n=t.isLeftChild(),s=t.right;s&&(t.right=s.left,s.left=t),e!==null?n?e.left=s:e.right=s:this._setRoot(s)}_rotateRight(t){const e=t.parent,n=t.isLeftChild(),s=t.left;s&&(t.left=s.right,s.right=t),e!==null?n?e.left=s:e.right=s:this._setRoot(s)}_rebalance(t){const e=t.getBalance();e>1&&t.left?t.left.getBalance()<0?this._rotateLeft(t.left):this._rotateRight(t):e<-1&&t.right&&(t.right.getBalance()>0?this._rotateRight(t.right):this._rotateLeft(t))}get(t){if(this._root!==null){const e=[];if(this._root.search(t,e),e.length>0){let n=e[0];for(let s=1;s<e.length;s++)e[s].low>n.low&&(n=e[s]);return n.event}}return null}forEach(t){if(this._root!==null){const e=[];this._root.traverse(n=>e.push(n)),e.forEach(n=>{n.event&&t(n.event)})}return this}forEachAtTime(t,e){if(this._root!==null){const n=[];this._root.search(t,n),n.forEach(s=>{s.event&&e(s.event)})}return this}forEachFrom(t,e){if(this._root!==null){const n=[];this._root.searchAfter(t,n),n.forEach(s=>{s.event&&e(s.event)})}return this}dispose(){return super.dispose(),this._root!==null&&this._root.traverse(t=>t.dispose()),this._root=null,this}}class Ip{constructor(t,e,n){this._left=null,this._right=null,this.parent=null,this.height=0,this.event=n,this.low=t,this.high=e,this.max=this.high}insert(t){t.low<=this.low?this.left===null?this.left=t:this.left.insert(t):this.right===null?this.right=t:this.right.insert(t)}search(t,e){t>this.max||(this.left!==null&&this.left.search(t,e),this.low<=t&&this.high>t&&e.push(this),!(this.low>t)&&this.right!==null&&this.right.search(t,e))}searchAfter(t,e){this.low>=t&&(e.push(this),this.left!==null&&this.left.searchAfter(t,e)),this.right!==null&&this.right.searchAfter(t,e)}traverse(t){t(this),this.left!==null&&this.left.traverse(t),this.right!==null&&this.right.traverse(t)}updateHeight(){this.left!==null&&this.right!==null?this.height=Math.max(this.left.height,this.right.height)+1:this.right!==null?this.height=this.right.height+1:this.left!==null?this.height=this.left.height+1:this.height=0}updateMax(){this.max=this.high,this.left!==null&&(this.max=Math.max(this.max,this.left.max)),this.right!==null&&(this.max=Math.max(this.max,this.right.max))}getBalance(){let t=0;return this.left!==null&&this.right!==null?t=this.left.height-this.right.height:this.left!==null?t=this.left.height+1:this.right!==null&&(t=-(this.right.height+1)),t}isLeftChild(){return this.parent!==null&&this.parent.left===this}get left(){return this._left}set left(t){this._left=t,t!==null&&(t.parent=this),this.updateHeight(),this.updateMax()}get right(){return this._right}set right(t){this._right=t,t!==null&&(t.parent=this),this.updateHeight(),this.updateMax()}dispose(){this.parent=null,this._left=null,this._right=null,this.event=null}}class Rp extends ve{constructor(t){super(),this.name="TimelineValue",this._timeline=new Xt({memory:10}),this._initialValue=t}set(t,e){return this._timeline.add({value:t,time:e}),this}get(t){const e=this._timeline.get(t);return e?e.value:this._initialValue}}class re extends O{constructor(){super(N(re.getDefaults(),arguments,["context"]))}connect(t,e=0,n=0){return ks(this,t,e,n),this}}class He extends re{constructor(){const t=N(He.getDefaults(),arguments,["mapping","length"]);super(t),this.name="WaveShaper",this._shaper=this.context.createWaveShaper(),this.input=this._shaper,this.output=this._shaper,jt(t.mapping)||t.mapping instanceof Float32Array?this.curve=Float32Array.from(t.mapping):np(t.mapping)&&this.setMap(t.mapping,t.length)}static getDefaults(){return Object.assign(Z.getDefaults(),{length:1024})}setMap(t,e=1024){const n=new Float32Array(e);for(let s=0,i=e;s<i;s++){const r=s/(i-1)*2-1;n[s]=t(r,s)}return this.curve=n,this}get curve(){return this._shaper.curve}set curve(t){this._shaper.curve=t}get oversample(){return this._shaper.oversample}set oversample(t){const e=["none","2x","4x"].some(n=>n.includes(t));z(e,"oversampling must be either 'none', '2x', or '4x'"),this._shaper.oversample=t}dispose(){return super.dispose(),this._shaper.disconnect(),this}}class Ss extends re{constructor(){const t=N(Ss.getDefaults(),arguments,["value"]);super(t),this.name="Pow",this._exponentScaler=this.input=this.output=new He({context:this.context,mapping:this._expFunc(t.value),length:8192}),this._exponent=t.value}static getDefaults(){return Object.assign(re.getDefaults(),{value:1})}_expFunc(t){return e=>Math.pow(Math.abs(e),t)}get value(){return this._exponent}set value(t){this._exponent=t,this._exponentScaler.setMap(this._expFunc(this._exponent))}dispose(){return super.dispose(),this._exponentScaler.dispose(),this}}class Me{constructor(t,e){this.id=Me._eventId++,this._remainderTime=0;const n=Object.assign(Me.getDefaults(),e);this.transport=t,this.callback=n.callback,this._once=n.once,this.time=Math.floor(n.time),this._remainderTime=n.time-this.time}static getDefaults(){return{callback:et,once:!1,time:0}}get floatTime(){return this.time+this._remainderTime}invoke(t){if(this.callback){const e=this.transport.bpm.getDurationOfTicks(1,t);this.callback(t+this._remainderTime*e),this._once&&this.transport.clear(this.id)}}dispose(){return this.callback=void 0,this}}Me._eventId=0;class Ei extends Me{constructor(t,e){super(t,e),this._currentId=-1,this._nextId=-1,this._nextTick=this.time,this._boundRestart=this._restart.bind(this);const n=Object.assign(Ei.getDefaults(),e);this.duration=n.duration,this._interval=n.interval,this._nextTick=n.time,this.transport.on("start",this._boundRestart),this.transport.on("loopStart",this._boundRestart),this.transport.on("ticks",this._boundRestart),this.context=this.transport.context,this._restart()}static getDefaults(){return Object.assign({},Me.getDefaults(),{duration:1/0,interval:1,once:!1})}invoke(t){this._createEvents(t),super.invoke(t)}_createEvent(){return as(this._nextTick,this.floatTime+this.duration)?this.transport.scheduleOnce(this.invoke.bind(this),new nn(this.context,this._nextTick).toSeconds()):-1}_createEvents(t){as(this._nextTick+this._interval,this.floatTime+this.duration)&&(this._nextTick+=this._interval,this._currentId=this._nextId,this._nextId=this.transport.scheduleOnce(this.invoke.bind(this),new nn(this.context,this._nextTick).toSeconds()))}_restart(t){this.transport.clear(this._currentId),this.transport.clear(this._nextId),this._nextTick=this.floatTime;const e=this.transport.getTicksAtTime(t);cn(e,this.time)&&(this._nextTick=this.floatTime+Math.ceil((e-this.floatTime)/this._interval)*this._interval),this._currentId=this._createEvent(),this._nextTick+=this._interval,this._nextId=this._createEvent()}dispose(){return super.dispose(),this.transport.clear(this._currentId),this.transport.clear(this._nextId),this.transport.off("start",this._boundRestart),this.transport.off("loopStart",this._boundRestart),this.transport.off("ticks",this._boundRestart),this}}class As extends Lt{constructor(){const t=N(As.getDefaults(),arguments);super(t),this.name="Transport",this._loop=new Rp(!1),this._loopStart=0,this._loopEnd=0,this._scheduledEvents={},this._timeline=new Xt,this._repeatedEvents=new Mp,this._syncedSignals=[],this._swingAmount=0,this._ppq=t.ppq,this._clock=new Es({callback:this._processTick.bind(this),context:this.context,frequency:0,units:"bpm"}),this._bindClockEvents(),this.bpm=this._clock.frequency,this._clock.frequency.multiplier=t.ppq,this.bpm.setValueAtTime(t.bpm,0),H(this,"bpm"),this._timeSignature=t.timeSignature,this._swingTicks=t.ppq/2}static getDefaults(){return Object.assign(Lt.getDefaults(),{bpm:120,loopEnd:"4m",loopStart:0,ppq:192,swing:0,swingSubdivision:"8n",timeSignature:4})}_processTick(t,e){if(this._loop.get(t)&&e>=this._loopEnd&&(this.emit("loopEnd",t),this._clock.setTicksAtTime(this._loopStart,t),e=this._loopStart,this.emit("loopStart",t,this._clock.getSecondsAtTime(t)),this.emit("loop",t)),this._swingAmount>0&&e%this._ppq!==0&&e%(this._swingTicks*2)!==0){const n=e%(this._swingTicks*2)/(this._swingTicks*2),s=Math.sin(n*Math.PI)*this._swingAmount;t+=new nn(this.context,this._swingTicks*2/3).toSeconds()*s}fo(!0),this._timeline.forEachAtTime(e,n=>n.invoke(t)),fo(!1)}schedule(t,e){const n=new Me(this,{callback:t,time:new xn(this.context,e).toTicks()});return this._addEvent(n,this._timeline)}scheduleRepeat(t,e,n,s=1/0){const i=new Ei(this,{callback:t,duration:new Zt(this.context,s).toTicks(),interval:new Zt(this.context,e).toTicks(),time:new xn(this.context,n).toTicks()});return this._addEvent(i,this._repeatedEvents)}scheduleOnce(t,e){const n=new Me(this,{callback:t,once:!0,time:new xn(this.context,e).toTicks()});return this._addEvent(n,this._timeline)}clear(t){if(this._scheduledEvents.hasOwnProperty(t)){const e=this._scheduledEvents[t.toString()];e.timeline.remove(e.event),e.event.dispose(),delete this._scheduledEvents[t.toString()]}return this}_addEvent(t,e){return this._scheduledEvents[t.id.toString()]={event:t,timeline:e},e.add(t),t.id}cancel(t=0){const e=this.toTicks(t);return this._timeline.forEachFrom(e,n=>this.clear(n.id)),this._repeatedEvents.forEachFrom(e,n=>this.clear(n.id)),this}_bindClockEvents(){this._clock.on("start",(t,e)=>{e=new nn(this.context,e).toSeconds(),this.emit("start",t,e)}),this._clock.on("stop",t=>{this.emit("stop",t)}),this._clock.on("pause",t=>{this.emit("pause",t)})}get state(){return this._clock.getStateAtTime(this.now())}start(t,e){this.context.resume();let n;return K(e)&&(n=this.toTicks(e)),this._clock.start(t,n),this}stop(t){return this._clock.stop(t),this}pause(t){return this._clock.pause(t),this}toggle(t){return t=this.toSeconds(t),this._clock.getStateAtTime(t)!=="started"?this.start(t):this.stop(t),this}get timeSignature(){return this._timeSignature}set timeSignature(t){jt(t)&&(t=t[0]/t[1]*4),this._timeSignature=t}get loopStart(){return new Zt(this.context,this._loopStart,"i").toSeconds()}set loopStart(t){this._loopStart=this.toTicks(t)}get loopEnd(){return new Zt(this.context,this._loopEnd,"i").toSeconds()}set loopEnd(t){this._loopEnd=this.toTicks(t)}get loop(){return this._loop.get(this.now())}set loop(t){this._loop.set(t,this.now())}setLoopPoints(t,e){return this.loopStart=t,this.loopEnd=e,this}get swing(){return this._swingAmount}set swing(t){this._swingAmount=t}get swingSubdivision(){return new nn(this.context,this._swingTicks).toNotation()}set swingSubdivision(t){this._swingTicks=this.toTicks(t)}get position(){const t=this.now(),e=this._clock.getTicksAtTime(t);return new nn(this.context,e).toBarsBeatsSixteenths()}set position(t){const e=this.toTicks(t);this.ticks=e}get seconds(){return this._clock.seconds}set seconds(t){const e=this.now(),n=this._clock.frequency.timeToTicks(t,e);this.ticks=n}get progress(){if(this.loop){const t=this.now();return(this._clock.getTicksAtTime(t)-this._loopStart)/(this._loopEnd-this._loopStart)}else return 0}get ticks(){return this._clock.ticks}set ticks(t){if(this._clock.ticks!==t){const e=this.now();if(this.state==="started"){const n=this._clock.getTicksAtTime(e),s=this._clock.frequency.getDurationOfTicks(Math.ceil(n)-n,e),i=e+s;this.emit("stop",i),this._clock.setTicksAtTime(t,i),this.emit("start",i,this._clock.getSecondsAtTime(i))}else this.emit("ticks",e),this._clock.setTicksAtTime(t,e)}}getTicksAtTime(t){return this._clock.getTicksAtTime(t)}getSecondsAtTime(t){return this._clock.getSecondsAtTime(t)}get PPQ(){return this._clock.frequency.multiplier}set PPQ(t){this._clock.frequency.multiplier=t}nextSubdivision(t){if(t=this.toTicks(t),this.state!=="started")return 0;{const e=this.now(),n=this.getTicksAtTime(e),s=t-n%t;return this._clock.nextTickTime(s,e)}}syncSignal(t,e){const n=this.now();let s=this.bpm,i=1/(60/s.getValueAtTime(n)/this.PPQ),r=[];if(t.units==="time"){const c=.015625/i,l=new G(c),u=new Ss(-1),h=new G(c);s.chain(l,u,h),s=h,i=1/i,r=[l,u,h]}e||(t.getValueAtTime(n)!==0?e=t.getValueAtTime(n)/i:e=0);const a=new G(e);return s.connect(a),a.connect(t._param),r.push(a),this._syncedSignals.push({initial:t.value,nodes:r,signal:t}),t.value=0,this}unsyncSignal(t){for(let e=this._syncedSignals.length-1;e>=0;e--){const n=this._syncedSignals[e];n.signal===t&&(n.nodes.forEach(s=>s.dispose()),n.signal.value=n.initial,this._syncedSignals.splice(e,1))}return this}dispose(){return super.dispose(),this._clock.dispose(),_i(this,"bpm"),this._timeline.dispose(),this._repeatedEvents.dispose(),this}}Fn.mixin(As);xs(o=>{o.transport=new As({context:o})});ws(o=>{o.transport.dispose()});class xt extends O{constructor(t){super(t),this.input=void 0,this._state=new vi("stopped"),this._synced=!1,this._scheduled=[],this._syncedStart=et,this._syncedStop=et,this._state.memory=100,this._state.increasing=!0,this._volume=this.output=new _n({context:this.context,mute:t.mute,volume:t.volume}),this.volume=this._volume.volume,H(this,"volume"),this.onstop=t.onstop}static getDefaults(){return Object.assign(O.getDefaults(),{mute:!1,onstop:et,volume:0})}get state(){return this._synced?this.context.transport.state==="started"?this._state.getValueAtTime(this.context.transport.seconds):"stopped":this._state.getValueAtTime(this.now())}get mute(){return this._volume.mute}set mute(t){this._volume.mute=t}_clampToCurrentTime(t){return this._synced?t:Math.max(t,this.context.currentTime)}start(t,e,n){let s=$t(t)&&this._synced?this.context.transport.seconds:this.toSeconds(t);if(s=this._clampToCurrentTime(s),!this._synced&&this._state.getValueAtTime(s)==="started")z(cn(s,this._state.get(s).time),"Start time must be strictly greater than previous start time"),this._state.cancel(s),this._state.setStateAtTime("started",s),this.log("restart",s),this.restart(s,e,n);else if(this.log("start",s),this._state.setStateAtTime("started",s),this._synced){const i=this._state.get(s);i&&(i.offset=this.toSeconds(sn(e,0)),i.duration=n?this.toSeconds(n):void 0);const r=this.context.transport.schedule(a=>{this._start(a,e,n)},s);this._scheduled.push(r),this.context.transport.state==="started"&&this.context.transport.getSecondsAtTime(this.immediate())>s&&this._syncedStart(this.now(),this.context.transport.seconds)}else Cr(this.context),this._start(s,e,n);return this}stop(t){let e=$t(t)&&this._synced?this.context.transport.seconds:this.toSeconds(t);if(e=this._clampToCurrentTime(e),this._state.getValueAtTime(e)==="started"||K(this._state.getNextState("started",e))){if(this.log("stop",e),!this._synced)this._stop(e);else{const n=this.context.transport.schedule(this._stop.bind(this),e);this._scheduled.push(n)}this._state.cancel(e),this._state.setStateAtTime("stopped",e)}return this}restart(t,e,n){return t=this.toSeconds(t),this._state.getValueAtTime(t)==="started"&&(this._state.cancel(t),this._restart(t,e,n)),this}sync(){return this._synced||(this._synced=!0,this._syncedStart=(t,e)=>{if(cn(e,0)){const n=this._state.get(e);if(n&&n.state==="started"&&n.time!==e){const s=e-this.toSeconds(n.time);let i;n.duration&&(i=this.toSeconds(n.duration)-s),this._start(t,this.toSeconds(n.offset)+s,i)}}},this._syncedStop=t=>{const e=this.context.transport.getSecondsAtTime(Math.max(t-this.sampleTime,0));this._state.getValueAtTime(e)==="started"&&this._stop(t)},this.context.transport.on("start",this._syncedStart),this.context.transport.on("loopStart",this._syncedStart),this.context.transport.on("stop",this._syncedStop),this.context.transport.on("pause",this._syncedStop),this.context.transport.on("loopEnd",this._syncedStop)),this}unsync(){return this._synced&&(this.context.transport.off("stop",this._syncedStop),this.context.transport.off("pause",this._syncedStop),this.context.transport.off("loopEnd",this._syncedStop),this.context.transport.off("start",this._syncedStart),this.context.transport.off("loopStart",this._syncedStart)),this._synced=!1,this._scheduled.forEach(t=>this.context.transport.clear(t)),this._scheduled=[],this._state.cancel(0),this._stop(0),this}dispose(){return super.dispose(),this.onstop=et,this.unsync(),this._volume.dispose(),this._state.dispose(),this}}class Bn extends ln{constructor(){const t=N(Bn.getDefaults(),arguments,["url","onload"]);super(t),this.name="ToneBufferSource",this._source=this.context.createBufferSource(),this._internalChannels=[this._source],this._sourceStarted=!1,this._sourceStopped=!1,Jt(this._source,this._gainNode),this._source.onended=()=>this._stopSource(),this.playbackRate=new Y({context:this.context,param:this._source.playbackRate,units:"positive",value:t.playbackRate}),this.loop=t.loop,this.loopStart=t.loopStart,this.loopEnd=t.loopEnd,this._buffer=new ot(t.url,t.onload,t.onerror),this._internalChannels.push(this._source)}static getDefaults(){return Object.assign(ln.getDefaults(),{url:new ot,loop:!1,loopEnd:0,loopStart:0,onload:et,onerror:et,playbackRate:1})}get fadeIn(){return this._fadeIn}set fadeIn(t){this._fadeIn=t}get fadeOut(){return this._fadeOut}set fadeOut(t){this._fadeOut=t}get curve(){return this._curve}set curve(t){this._curve=t}start(t,e,n,s=1){z(this.buffer.loaded,"buffer is either not set or not loaded");const i=this.toSeconds(t);this._startGain(i,s),this.loop?e=sn(e,this.loopStart):e=sn(e,0);let r=Math.max(this.toSeconds(e),0);if(this.loop){const a=this.toSeconds(this.loopEnd)||this.buffer.duration,c=this.toSeconds(this.loopStart),l=a-c;Zs(r,a)&&(r=(r-c)%l+c),Qt(r,this.buffer.duration)&&(r=0)}if(this._source.buffer=this.buffer.get(),this._source.loopEnd=this.toSeconds(this.loopEnd)||this.buffer.duration,as(r,this.buffer.duration)&&(this._sourceStarted=!0,this._source.start(i,r)),K(n)){let a=this.toSeconds(n);a=Math.max(a,0),this.stop(i+a)}return this}_stopSource(t){!this._sourceStopped&&this._sourceStarted&&(this._sourceStopped=!0,this._source.stop(this.toSeconds(t)),this._onended())}get loopStart(){return this._source.loopStart}set loopStart(t){this._source.loopStart=this.toSeconds(t)}get loopEnd(){return this._source.loopEnd}set loopEnd(t){this._source.loopEnd=this.toSeconds(t)}get buffer(){return this._buffer}set buffer(t){this._buffer.set(t)}get loop(){return this._source.loop}set loop(t){this._source.loop=t,this._sourceStarted&&this.cancelStop()}dispose(){return super.dispose(),this._source.onended=null,this._source.disconnect(),this._buffer.dispose(),this.playbackRate.dispose(),this}}class We extends xt{constructor(){const t=N(We.getDefaults(),arguments,["type"]);super(t),this.name="Noise",this._source=null,this._playbackRate=t.playbackRate,this.type=t.type,this._fadeIn=t.fadeIn,this._fadeOut=t.fadeOut}static getDefaults(){return Object.assign(xt.getDefaults(),{fadeIn:0,fadeOut:0,playbackRate:1,type:"white"})}get type(){return this._type}set type(t){if(z(t in mo,"Noise: invalid type: "+t),this._type!==t&&(this._type=t,this.state==="started")){const e=this.now();this._stop(e),this._start(e)}}get playbackRate(){return this._playbackRate}set playbackRate(t){this._playbackRate=t,this._source&&(this._source.playbackRate.value=t)}_start(t){const e=mo[this._type];this._source=new Bn({url:e,context:this.context,fadeIn:this._fadeIn,fadeOut:this._fadeOut,loop:!0,onended:()=>this.onstop(this),playbackRate:this._playbackRate}).connect(this.output),this._source.start(this.toSeconds(t),Math.random()*(e.duration-.001))}_stop(t){this._source&&(this._source.stop(this.toSeconds(t)),this._source=null)}get fadeIn(){return this._fadeIn}set fadeIn(t){this._fadeIn=t,this._source&&(this._source.fadeIn=this._fadeIn)}get fadeOut(){return this._fadeOut}set fadeOut(t){this._fadeOut=t,this._source&&(this._source.fadeOut=this._fadeOut)}_restart(t){this._stop(t),this._start(t)}dispose(){return super.dispose(),this._source&&this._source.disconnect(),this}}const Ke=44100*5,Ls=2,he={brown:null,pink:null,white:null},mo={get brown(){if(!he.brown){const o=[];for(let t=0;t<Ls;t++){const e=new Float32Array(Ke);o[t]=e;let n=0;for(let s=0;s<Ke;s++){const i=Math.random()*2-1;e[s]=(n+.02*i)/1.02,n=e[s],e[s]*=3.5}}he.brown=new ot().fromArray(o)}return he.brown},get pink(){if(!he.pink){const o=[];for(let t=0;t<Ls;t++){const e=new Float32Array(Ke);o[t]=e;let n,s,i,r,a,c,l;n=s=i=r=a=c=l=0;for(let u=0;u<Ke;u++){const h=Math.random()*2-1;n=.99886*n+h*.0555179,s=.99332*s+h*.0750759,i=.969*i+h*.153852,r=.8665*r+h*.3104856,a=.55*a+h*.5329522,c=-.7616*c-h*.016898,e[u]=n+s+i+r+a+c+l+h*.5362,e[u]*=.11,l=h*.115926}}he.pink=new ot().fromArray(o)}return he.pink},get white(){if(!he.white){const o=[];for(let t=0;t<Ls;t++){const e=new Float32Array(Ke);o[t]=e;for(let n=0;n<Ke;n++)e[n]=Math.random()*2-1}he.white=new ot().fromArray(o)}return he.white}};function Ye(o,t){return mt(this,void 0,void 0,function*(){const e=t/o.context.sampleRate,n=new Ts(1,e,o.context.sampleRate);return new o.constructor(Object.assign(o.get(),{frequency:2/e,detune:0,context:n})).toDestination().start(0),(yield n.render()).getChannelData(0)})}class Si extends ln{constructor(){const t=N(Si.getDefaults(),arguments,["frequency","type"]);super(t),this.name="ToneOscillatorNode",this._oscillator=this.context.createOscillator(),this._internalChannels=[this._oscillator],Jt(this._oscillator,this._gainNode),this.type=t.type,this.frequency=new Y({context:this.context,param:this._oscillator.frequency,units:"frequency",value:t.frequency}),this.detune=new Y({context:this.context,param:this._oscillator.detune,units:"cents",value:t.detune}),H(this,["frequency","detune"])}static getDefaults(){return Object.assign(ln.getDefaults(),{detune:0,frequency:440,type:"sine"})}start(t){const e=this.toSeconds(t);return this.log("start",e),this._startGain(e),this._oscillator.start(e),this}_stopSource(t){this._oscillator.stop(t)}setPeriodicWave(t){return this._oscillator.setPeriodicWave(t),this}get type(){return this._oscillator.type}set type(t){this._oscillator.type=t}dispose(){return super.dispose(),this.state==="started"&&this.stop(),this._oscillator.disconnect(),this.frequency.dispose(),this.detune.dispose(),this}}class ft extends xt{constructor(){const t=N(ft.getDefaults(),arguments,["frequency","type"]);super(t),this.name="Oscillator",this._oscillator=null,this.frequency=new Z({context:this.context,units:"frequency",value:t.frequency}),H(this,"frequency"),this.detune=new Z({context:this.context,units:"cents",value:t.detune}),H(this,"detune"),this._partials=t.partials,this._partialCount=t.partialCount,this._type=t.type,t.partialCount&&t.type!=="custom"&&(this._type=this.baseType+t.partialCount.toString()),this.phase=t.phase}static getDefaults(){return Object.assign(xt.getDefaults(),{detune:0,frequency:440,partialCount:0,partials:[],phase:0,type:"sine"})}_start(t){const e=this.toSeconds(t),n=new Si({context:this.context,onended:()=>this.onstop(this)});this._oscillator=n,this._wave?this._oscillator.setPeriodicWave(this._wave):this._oscillator.type=this._type,this._oscillator.connect(this.output),this.frequency.connect(this._oscillator.frequency),this.detune.connect(this._oscillator.detune),this._oscillator.start(e)}_stop(t){const e=this.toSeconds(t);this._oscillator&&this._oscillator.stop(e)}_restart(t){const e=this.toSeconds(t);return this.log("restart",e),this._oscillator&&this._oscillator.cancelStop(),this._state.cancel(e),this}syncFrequency(){return this.context.transport.syncSignal(this.frequency),this}unsyncFrequency(){return this.context.transport.unsyncSignal(this.frequency),this}_getCachedPeriodicWave(){if(this._type==="custom")return ft._periodicWaveCache.find(e=>e.phase===this._phase&&pp(e.partials,this._partials));{const t=ft._periodicWaveCache.find(e=>e.type===this._type&&e.phase===this._phase);return this._partialCount=t?t.partialCount:this._partialCount,t}}get type(){return this._type}set type(t){this._type=t;const e=["sine","square","sawtooth","triangle"].indexOf(t)!==-1;if(this._phase===0&&e)this._wave=void 0,this._partialCount=0,this._oscillator!==null&&(this._oscillator.type=t);else{const n=this._getCachedPeriodicWave();if(K(n)){const{partials:s,wave:i}=n;this._wave=i,this._partials=s,this._oscillator!==null&&this._oscillator.setPeriodicWave(this._wave)}else{const[s,i]=this._getRealImaginary(t,this._phase),r=this.context.createPeriodicWave(s,i);this._wave=r,this._oscillator!==null&&this._oscillator.setPeriodicWave(this._wave),ft._periodicWaveCache.push({imag:i,partialCount:this._partialCount,partials:this._partials,phase:this._phase,real:s,type:this._type,wave:this._wave}),ft._periodicWaveCache.length>100&&ft._periodicWaveCache.shift()}}}get baseType(){return this._type.replace(this.partialCount.toString(),"")}set baseType(t){this.partialCount&&this._type!=="custom"&&t!=="custom"?this.type=t+this.partialCount:this.type=t}get partialCount(){return this._partialCount}set partialCount(t){Ot(t,0);let e=this._type;const n=/^(sine|triangle|square|sawtooth)(\d+)$/.exec(this._type);if(n&&(e=n[1]),this._type!=="custom")t===0?this.type=e:this.type=e+t.toString();else{const s=new Float32Array(t);this._partials.forEach((i,r)=>s[r]=i),this._partials=Array.from(s),this.type=this._type}}_getRealImaginary(t,e){let s=2048;const i=new Float32Array(s),r=new Float32Array(s);let a=1;if(t==="custom"){if(a=this._partials.length+1,this._partialCount=this._partials.length,s=a,this._partials.length===0)return[i,r]}else{const c=/^(sine|triangle|square|sawtooth)(\d+)$/.exec(t);c?(a=parseInt(c[2],10)+1,this._partialCount=parseInt(c[2],10),t=c[1],a=Math.max(a,2),s=a):this._partialCount=0,this._partials=[]}for(let c=1;c<s;++c){const l=2/(c*Math.PI);let u;switch(t){case"sine":u=c<=a?1:0,this._partials[c-1]=u;break;case"square":u=c&1?2*l:0,this._partials[c-1]=u;break;case"sawtooth":u=l*(c&1?1:-1),this._partials[c-1]=u;break;case"triangle":c&1?u=2*(l*l)*(c-1>>1&1?-1:1):u=0,this._partials[c-1]=u;break;case"custom":u=this._partials[c-1];break;default:throw new TypeError("Oscillator: invalid type: "+t)}u!==0?(i[c]=-u*Math.sin(e*c),r[c]=u*Math.cos(e*c)):(i[c]=0,r[c]=0)}return[i,r]}_inverseFFT(t,e,n){let s=0;const i=t.length;for(let r=0;r<i;r++)s+=t[r]*Math.cos(r*n)+e[r]*Math.sin(r*n);return s}getInitialValue(){const[t,e]=this._getRealImaginary(this._type,0);let n=0;const s=Math.PI*2,i=32;for(let r=0;r<i;r++)n=Math.max(this._inverseFFT(t,e,r/i*s),n);return mp(-this._inverseFFT(t,e,this._phase)/n,-1,1)}get partials(){return this._partials.slice(0,this.partialCount)}set partials(t){this._partials=t,this._partialCount=this._partials.length,t.length&&(this.type="custom")}get phase(){return this._phase*(180/Math.PI)}set phase(t){this._phase=t*Math.PI/180,this.type=this._type}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this._oscillator!==null&&this._oscillator.dispose(),this._wave=void 0,this.frequency.dispose(),this.detune.dispose(),this}}ft._periodicWaveCache=[];class Ai extends re{constructor(){super(...arguments),this.name="AudioToGain",this._norm=new He({context:this.context,mapping:t=>(t+1)/2}),this.input=this._norm,this.output=this._norm}dispose(){return super.dispose(),this._norm.dispose(),this}}class te extends Z{constructor(){const t=N(te.getDefaults(),arguments,["value"]);super(t),this.name="Multiply",this.override=!1,this._mult=this.input=this.output=new G({context:this.context,minValue:t.minValue,maxValue:t.maxValue}),this.factor=this._param=this._mult.gain,this.factor.setValueAtTime(t.value,0)}static getDefaults(){return Object.assign(Z.getDefaults(),{value:0})}dispose(){return super.dispose(),this._mult.dispose(),this}}class Ms extends xt{constructor(){const t=N(Ms.getDefaults(),arguments,["frequency","type","modulationType"]);super(t),this.name="AMOscillator",this._modulationScale=new Ai({context:this.context}),this._modulationNode=new G({context:this.context}),this._carrier=new ft({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase,type:t.type}),this.frequency=this._carrier.frequency,this.detune=this._carrier.detune,this._modulator=new ft({context:this.context,phase:t.phase,type:t.modulationType}),this.harmonicity=new te({context:this.context,units:"positive",value:t.harmonicity}),this.frequency.chain(this.harmonicity,this._modulator.frequency),this._modulator.chain(this._modulationScale,this._modulationNode.gain),this._carrier.chain(this._modulationNode,this.output),H(this,["frequency","detune","harmonicity"])}static getDefaults(){return Object.assign(ft.getDefaults(),{harmonicity:1,modulationType:"square"})}_start(t){this._modulator.start(t),this._carrier.start(t)}_stop(t){this._modulator.stop(t),this._carrier.stop(t)}_restart(t){this._modulator.restart(t),this._carrier.restart(t)}get type(){return this._carrier.type}set type(t){this._carrier.type=t}get baseType(){return this._carrier.baseType}set baseType(t){this._carrier.baseType=t}get partialCount(){return this._carrier.partialCount}set partialCount(t){this._carrier.partialCount=t}get modulationType(){return this._modulator.type}set modulationType(t){this._modulator.type=t}get phase(){return this._carrier.phase}set phase(t){this._carrier.phase=t,this._modulator.phase=t}get partials(){return this._carrier.partials}set partials(t){this._carrier.partials=t}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.detune.dispose(),this.harmonicity.dispose(),this._carrier.dispose(),this._modulator.dispose(),this._modulationNode.dispose(),this._modulationScale.dispose(),this}}class Ln extends xt{constructor(){const t=N(Ln.getDefaults(),arguments,["frequency","type","modulationType"]);super(t),this.name="FMOscillator",this._modulationNode=new G({context:this.context,gain:0}),this._carrier=new ft({context:this.context,detune:t.detune,frequency:0,onstop:()=>this.onstop(this),phase:t.phase,type:t.type}),this.detune=this._carrier.detune,this.frequency=new Z({context:this.context,units:"frequency",value:t.frequency}),this._modulator=new ft({context:this.context,phase:t.phase,type:t.modulationType}),this.harmonicity=new te({context:this.context,units:"positive",value:t.harmonicity}),this.modulationIndex=new te({context:this.context,units:"positive",value:t.modulationIndex}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.frequency.chain(this.modulationIndex,this._modulationNode),this._modulator.connect(this._modulationNode.gain),this._modulationNode.connect(this._carrier.frequency),this._carrier.connect(this.output),this.detune.connect(this._modulator.detune),H(this,["modulationIndex","frequency","detune","harmonicity"])}static getDefaults(){return Object.assign(ft.getDefaults(),{harmonicity:1,modulationIndex:2,modulationType:"square"})}_start(t){this._modulator.start(t),this._carrier.start(t)}_stop(t){this._modulator.stop(t),this._carrier.stop(t)}_restart(t){return this._modulator.restart(t),this._carrier.restart(t),this}get type(){return this._carrier.type}set type(t){this._carrier.type=t}get baseType(){return this._carrier.baseType}set baseType(t){this._carrier.baseType=t}get partialCount(){return this._carrier.partialCount}set partialCount(t){this._carrier.partialCount=t}get modulationType(){return this._modulator.type}set modulationType(t){this._modulator.type=t}get phase(){return this._carrier.phase}set phase(t){this._carrier.phase=t,this._modulator.phase=t}get partials(){return this._carrier.partials}set partials(t){this._carrier.partials=t}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.harmonicity.dispose(),this._carrier.dispose(),this._modulator.dispose(),this._modulationNode.dispose(),this.modulationIndex.dispose(),this}}class Vn extends xt{constructor(){const t=N(Vn.getDefaults(),arguments,["frequency","width"]);super(t),this.name="PulseOscillator",this._widthGate=new G({context:this.context,gain:0}),this._thresh=new He({context:this.context,mapping:e=>e<=0?-1:1}),this.width=new Z({context:this.context,units:"audioRange",value:t.width}),this._triangle=new ft({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase,type:"triangle"}),this.frequency=this._triangle.frequency,this.detune=this._triangle.detune,this._triangle.chain(this._thresh,this.output),this.width.chain(this._widthGate,this._thresh),H(this,["width","frequency","detune"])}static getDefaults(){return Object.assign(xt.getDefaults(),{detune:0,frequency:440,phase:0,type:"pulse",width:.2})}_start(t){t=this.toSeconds(t),this._triangle.start(t),this._widthGate.gain.setValueAtTime(1,t)}_stop(t){t=this.toSeconds(t),this._triangle.stop(t),this._widthGate.gain.cancelScheduledValues(t),this._widthGate.gain.setValueAtTime(0,t)}_restart(t){this._triangle.restart(t),this._widthGate.gain.cancelScheduledValues(t),this._widthGate.gain.setValueAtTime(1,t)}get phase(){return this._triangle.phase}set phase(t){this._triangle.phase=t}get type(){return"pulse"}get baseType(){return"pulse"}get partials(){return[]}get partialCount(){return 0}set carrierType(t){this._triangle.type=t}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this._triangle.dispose(),this.width.dispose(),this._widthGate.dispose(),this._thresh.dispose(),this}}class Is extends xt{constructor(){const t=N(Is.getDefaults(),arguments,["frequency","type","spread"]);super(t),this.name="FatOscillator",this._oscillators=[],this.frequency=new Z({context:this.context,units:"frequency",value:t.frequency}),this.detune=new Z({context:this.context,units:"cents",value:t.detune}),this._spread=t.spread,this._type=t.type,this._phase=t.phase,this._partials=t.partials,this._partialCount=t.partialCount,this.count=t.count,H(this,["frequency","detune"])}static getDefaults(){return Object.assign(ft.getDefaults(),{count:3,spread:20,type:"sawtooth"})}_start(t){t=this.toSeconds(t),this._forEach(e=>e.start(t))}_stop(t){t=this.toSeconds(t),this._forEach(e=>e.stop(t))}_restart(t){this._forEach(e=>e.restart(t))}_forEach(t){for(let e=0;e<this._oscillators.length;e++)t(this._oscillators[e],e)}get type(){return this._type}set type(t){this._type=t,this._forEach(e=>e.type=t)}get spread(){return this._spread}set spread(t){if(this._spread=t,this._oscillators.length>1){const e=-t/2,n=t/(this._oscillators.length-1);this._forEach((s,i)=>s.detune.value=e+n*i)}}get count(){return this._oscillators.length}set count(t){if(Ot(t,1),this._oscillators.length!==t){this._forEach(e=>e.dispose()),this._oscillators=[];for(let e=0;e<t;e++){const n=new ft({context:this.context,volume:-6-t*1.1,type:this._type,phase:this._phase+e/t*360,partialCount:this._partialCount,onstop:e===0?()=>this.onstop(this):et});this.type==="custom"&&(n.partials=this._partials),this.frequency.connect(n.frequency),this.detune.connect(n.detune),n.detune.overridden=!1,n.connect(this.output),this._oscillators[e]=n}this.spread=this._spread,this.state==="started"&&this._forEach(e=>e.start())}}get phase(){return this._phase}set phase(t){this._phase=t,this._forEach((e,n)=>e.phase=this._phase+n/this.count*360)}get baseType(){return this._oscillators[0].baseType}set baseType(t){this._forEach(e=>e.baseType=t),this._type=this._oscillators[0].type}get partials(){return this._oscillators[0].partials}set partials(t){this._partials=t,this._partialCount=this._partials.length,t.length&&(this._type="custom",this._forEach(e=>e.partials=t))}get partialCount(){return this._oscillators[0].partialCount}set partialCount(t){this._partialCount=t,this._forEach(e=>e.partialCount=t),this._type=this._oscillators[0].type}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this.frequency.dispose(),this.detune.dispose(),this._forEach(t=>t.dispose()),this}}class Rs extends xt{constructor(){const t=N(Rs.getDefaults(),arguments,["frequency","modulationFrequency"]);super(t),this.name="PWMOscillator",this.sourceType="pwm",this._scale=new te({context:this.context,value:2}),this._pulse=new Vn({context:this.context,frequency:t.modulationFrequency}),this._pulse.carrierType="sine",this.modulationFrequency=this._pulse.frequency,this._modulator=new ft({context:this.context,detune:t.detune,frequency:t.frequency,onstop:()=>this.onstop(this),phase:t.phase}),this.frequency=this._modulator.frequency,this.detune=this._modulator.detune,this._modulator.chain(this._scale,this._pulse.width),this._pulse.connect(this.output),H(this,["modulationFrequency","frequency","detune"])}static getDefaults(){return Object.assign(xt.getDefaults(),{detune:0,frequency:440,modulationFrequency:.4,phase:0,type:"pwm"})}_start(t){t=this.toSeconds(t),this._modulator.start(t),this._pulse.start(t)}_stop(t){t=this.toSeconds(t),this._modulator.stop(t),this._pulse.stop(t)}_restart(t){this._modulator.restart(t),this._pulse.restart(t)}get type(){return"pwm"}get baseType(){return"pwm"}get partials(){return[]}get partialCount(){return 0}get phase(){return this._modulator.phase}set phase(t){this._modulator.phase=t}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this._pulse.dispose(),this._scale.dispose(),this._modulator.dispose(),this}}const go={am:Ms,fat:Is,fm:Ln,oscillator:ft,pulse:Vn,pwm:Rs};class Ie extends xt{constructor(){const t=N(Ie.getDefaults(),arguments,["frequency","type"]);super(t),this.name="OmniOscillator",this.frequency=new Z({context:this.context,units:"frequency",value:t.frequency}),this.detune=new Z({context:this.context,units:"cents",value:t.detune}),H(this,["frequency","detune"]),this.set(t)}static getDefaults(){return Object.assign(ft.getDefaults(),Ln.getDefaults(),Ms.getDefaults(),Is.getDefaults(),Vn.getDefaults(),Rs.getDefaults())}_start(t){this._oscillator.start(t)}_stop(t){this._oscillator.stop(t)}_restart(t){return this._oscillator.restart(t),this}get type(){let t="";return["am","fm","fat"].some(e=>this._sourceType===e)&&(t=this._sourceType),t+this._oscillator.type}set type(t){t.substr(0,2)==="fm"?(this._createNewOscillator("fm"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(2)):t.substr(0,2)==="am"?(this._createNewOscillator("am"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(2)):t.substr(0,3)==="fat"?(this._createNewOscillator("fat"),this._oscillator=this._oscillator,this._oscillator.type=t.substr(3)):t==="pwm"?(this._createNewOscillator("pwm"),this._oscillator=this._oscillator):t==="pulse"?this._createNewOscillator("pulse"):(this._createNewOscillator("oscillator"),this._oscillator=this._oscillator,this._oscillator.type=t)}get partials(){return this._oscillator.partials}set partials(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&(this._oscillator.partials=t)}get partialCount(){return this._oscillator.partialCount}set partialCount(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&(this._oscillator.partialCount=t)}set(t){return Reflect.has(t,"type")&&t.type&&(this.type=t.type),super.set(t),this}_createNewOscillator(t){if(t!==this._sourceType){this._sourceType=t;const e=go[t],n=this.now();if(this._oscillator){const s=this._oscillator;s.stop(n),this.context.setTimeout(()=>s.dispose(),this.blockTime)}this._oscillator=new e({context:this.context}),this.frequency.connect(this._oscillator.frequency),this.detune.connect(this._oscillator.detune),this._oscillator.connect(this.output),this._oscillator.onstop=()=>this.onstop(this),this.state==="started"&&this._oscillator.start(n)}}get phase(){return this._oscillator.phase}set phase(t){this._oscillator.phase=t}get sourceType(){return this._sourceType}set sourceType(t){let e="sine";this._oscillator.type!=="pwm"&&this._oscillator.type!=="pulse"&&(e=this._oscillator.type),t==="fm"?this.type="fm"+e:t==="am"?this.type="am"+e:t==="fat"?this.type="fat"+e:t==="oscillator"?this.type=e:t==="pulse"?this.type="pulse":t==="pwm"&&(this.type="pwm")}_getOscType(t,e){return t instanceof go[e]}get baseType(){return this._oscillator.baseType}set baseType(t){!this._getOscType(this._oscillator,"pulse")&&!this._getOscType(this._oscillator,"pwm")&&t!=="pulse"&&t!=="pwm"&&(this._oscillator.baseType=t)}get width(){if(this._getOscType(this._oscillator,"pulse"))return this._oscillator.width}get count(){if(this._getOscType(this._oscillator,"fat"))return this._oscillator.count}set count(t){this._getOscType(this._oscillator,"fat")&&ge(t)&&(this._oscillator.count=t)}get spread(){if(this._getOscType(this._oscillator,"fat"))return this._oscillator.spread}set spread(t){this._getOscType(this._oscillator,"fat")&&ge(t)&&(this._oscillator.spread=t)}get modulationType(){if(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))return this._oscillator.modulationType}set modulationType(t){(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))&&_e(t)&&(this._oscillator.modulationType=t)}get modulationIndex(){if(this._getOscType(this._oscillator,"fm"))return this._oscillator.modulationIndex}get harmonicity(){if(this._getOscType(this._oscillator,"fm")||this._getOscType(this._oscillator,"am"))return this._oscillator.harmonicity}get modulationFrequency(){if(this._getOscType(this._oscillator,"pwm"))return this._oscillator.modulationFrequency}asArray(){return mt(this,arguments,void 0,function*(t=1024){return Ye(this,t)})}dispose(){return super.dispose(),this.detune.dispose(),this.frequency.dispose(),this._oscillator.dispose(),this}}class Mi extends Z{constructor(){super(N(Mi.getDefaults(),arguments,["value"])),this.override=!1,this.name="Add",this._sum=new G({context:this.context}),this.input=this._sum,this.output=this._sum,this.addend=this._param,Ae(this._constantSource,this._sum)}static getDefaults(){return Object.assign(Z.getDefaults(),{value:0})}dispose(){return super.dispose(),this._sum.dispose(),this}}class qn extends re{constructor(){const t=N(qn.getDefaults(),arguments,["min","max"]);super(t),this.name="Scale",this._mult=this.input=new te({context:this.context,value:t.max-t.min}),this._add=this.output=new Mi({context:this.context,value:t.min}),this._min=t.min,this._max=t.max,this.input.connect(this.output)}static getDefaults(){return Object.assign(re.getDefaults(),{max:1,min:0})}get min(){return this._min}set min(t){this._min=t,this._setRange()}get max(){return this._max}set max(t){this._max=t,this._setRange()}_setRange(){this._add.value=this._min,this._mult.value=this._max-this._min}dispose(){return super.dispose(),this._add.dispose(),this._mult.dispose(),this}}class Ii extends re{constructor(){super(N(Ii.getDefaults(),arguments)),this.name="Zero",this._gain=new G({context:this.context}),this.output=this._gain,this.input=void 0,Jt(this.context.getConstant(0),this._gain)}dispose(){return super.dispose(),Fr(this.context.getConstant(0),this._gain),this}}class ae extends O{constructor(){const t=N(ae.getDefaults(),arguments,["frequency","min","max"]);super(t),this.name="LFO",this._stoppedValue=0,this._units="number",this.convert=!0,this._fromType=Y.prototype._fromType,this._toType=Y.prototype._toType,this._is=Y.prototype._is,this._clampValue=Y.prototype._clampValue,this._oscillator=new ft(t),this.frequency=this._oscillator.frequency,this._amplitudeGain=new G({context:this.context,gain:t.amplitude,units:"normalRange"}),this.amplitude=this._amplitudeGain.gain,this._stoppedSignal=new Z({context:this.context,units:"audioRange",value:0}),this._zeros=new Ii({context:this.context}),this._a2g=new Ai({context:this.context}),this._scaler=this.output=new qn({context:this.context,max:t.max,min:t.min}),this.units=t.units,this.min=t.min,this.max=t.max,this._oscillator.chain(this._amplitudeGain,this._a2g,this._scaler),this._zeros.connect(this._a2g),this._stoppedSignal.connect(this._a2g),H(this,["amplitude","frequency"]),this.phase=t.phase}static getDefaults(){return Object.assign(ft.getDefaults(),{amplitude:1,frequency:"4n",max:1,min:0,type:"sine",units:"number"})}start(t){return t=this.toSeconds(t),this._stoppedSignal.setValueAtTime(0,t),this._oscillator.start(t),this}stop(t){return t=this.toSeconds(t),this._stoppedSignal.setValueAtTime(this._stoppedValue,t),this._oscillator.stop(t),this}sync(){return this._oscillator.sync(),this._oscillator.syncFrequency(),this}unsync(){return this._oscillator.unsync(),this._oscillator.unsyncFrequency(),this}_setStoppedValue(){this._stoppedValue=this._oscillator.getInitialValue(),this._stoppedSignal.value=this._stoppedValue}get min(){return this._toType(this._scaler.min)}set min(t){t=this._fromType(t),this._scaler.min=t}get max(){return this._toType(this._scaler.max)}set max(t){t=this._fromType(t),this._scaler.max=t}get type(){return this._oscillator.type}set type(t){this._oscillator.type=t,this._setStoppedValue()}get partials(){return this._oscillator.partials}set partials(t){this._oscillator.partials=t,this._setStoppedValue()}get phase(){return this._oscillator.phase}set phase(t){this._oscillator.phase=t,this._setStoppedValue()}get units(){return this._units}set units(t){const e=this.min,n=this.max;this._units=t,this.min=e,this.max=n}get state(){return this._oscillator.state}connect(t,e,n){return(t instanceof Y||t instanceof Z)&&(this.convert=t.convert,this.units=t.units),ks(this,t,e,n),this}dispose(){return super.dispose(),this._oscillator.dispose(),this._stoppedSignal.dispose(),this._zeros.dispose(),this._scaler.dispose(),this._a2g.dispose(),this._amplitudeGain.dispose(),this.amplitude.dispose(),this}}function Or(o,t=1/0){const e=new WeakMap;return function(n,s){Reflect.defineProperty(n,s,{configurable:!0,enumerable:!0,get:function(){return e.get(this)},set:function(i){Ot(i,o,t),e.set(this,i)}})}}function be(o,t=1/0){const e=new WeakMap;return function(n,s){Reflect.defineProperty(n,s,{configurable:!0,enumerable:!0,get:function(){return e.get(this)},set:function(i){Ot(this.toSeconds(i),o,t),e.set(this,i)}})}}class Ps extends xt{constructor(){const t=N(Ps.getDefaults(),arguments,["url","onload"]);super(t),this.name="Player",this._activeSources=new Set,this._buffer=new ot({onload:this._onload.bind(this,t.onload),onerror:t.onerror,reverse:t.reverse,url:t.url}),this.autostart=t.autostart,this._loop=t.loop,this._loopStart=t.loopStart,this._loopEnd=t.loopEnd,this._playbackRate=t.playbackRate,this.fadeIn=t.fadeIn,this.fadeOut=t.fadeOut}static getDefaults(){return Object.assign(xt.getDefaults(),{autostart:!1,fadeIn:0,fadeOut:0,loop:!1,loopEnd:0,loopStart:0,onload:et,onerror:et,playbackRate:1,reverse:!1})}load(t){return mt(this,void 0,void 0,function*(){return yield this._buffer.load(t),this._onload(),this})}_onload(t=et){t(),this.autostart&&this.start()}_onSourceEnd(t){this.onstop(this),this._activeSources.delete(t),this._activeSources.size===0&&!this._synced&&this._state.getValueAtTime(this.now())==="started"&&(this._state.cancel(this.now()),this._state.setStateAtTime("stopped",this.now()))}start(t,e,n){return super.start(t,e,n),this}_start(t,e,n){this._loop?e=sn(e,this._loopStart):e=sn(e,0);const s=this.toSeconds(e),i=n;n=sn(n,Math.max(this._buffer.duration-s,0));let r=this.toSeconds(n);r=r/this._playbackRate,t=this.toSeconds(t);const a=new Bn({url:this._buffer,context:this.context,fadeIn:this.fadeIn,fadeOut:this.fadeOut,loop:this._loop,loopEnd:this._loopEnd,loopStart:this._loopStart,onended:this._onSourceEnd.bind(this),playbackRate:this._playbackRate}).connect(this.output);!this._loop&&!this._synced&&(this._state.cancel(t+r),this._state.setStateAtTime("stopped",t+r,{implicitEnd:!0})),this._activeSources.add(a),this._loop&&$t(i)?a.start(t,s):a.start(t,s,r-this.toSeconds(this.fadeOut))}_stop(t){const e=this.toSeconds(t);this._activeSources.forEach(n=>n.stop(e))}restart(t,e,n){return super.restart(t,e,n),this}_restart(t,e,n){var s;(s=[...this._activeSources].pop())===null||s===void 0||s.stop(t),this._start(t,e,n)}seek(t,e){const n=this.toSeconds(e);if(this._state.getValueAtTime(n)==="started"){const s=this.toSeconds(t);this._stop(n),this._start(n,s)}return this}setLoopPoints(t,e){return this.loopStart=t,this.loopEnd=e,this}get loopStart(){return this._loopStart}set loopStart(t){this._loopStart=t,this.buffer.loaded&&Ot(this.toSeconds(t),0,this.buffer.duration),this._activeSources.forEach(e=>{e.loopStart=t})}get loopEnd(){return this._loopEnd}set loopEnd(t){this._loopEnd=t,this.buffer.loaded&&Ot(this.toSeconds(t),0,this.buffer.duration),this._activeSources.forEach(e=>{e.loopEnd=t})}get buffer(){return this._buffer}set buffer(t){this._buffer.set(t)}get loop(){return this._loop}set loop(t){if(this._loop!==t&&(this._loop=t,this._activeSources.forEach(e=>{e.loop=t}),t)){const e=this._state.getNextState("stopped",this.now());e&&this._state.cancel(e.time)}}get playbackRate(){return this._playbackRate}set playbackRate(t){this._playbackRate=t;const e=this.now(),n=this._state.getNextState("stopped",e);n&&n.implicitEnd&&(this._state.cancel(n.time),this._activeSources.forEach(s=>s.cancelStop())),this._activeSources.forEach(s=>{s.playbackRate.setValueAtTime(t,e)})}get reverse(){return this._buffer.reverse}set reverse(t){this._buffer.reverse=t}get loaded(){return this._buffer.loaded}dispose(){return super.dispose(),this._activeSources.forEach(t=>t.dispose()),this._activeSources.clear(),this._buffer.dispose(),this}}se([be(0)],Ps.prototype,"fadeIn",void 0);se([be(0)],Ps.prototype,"fadeOut",void 0);class Pp extends re{constructor(){super(...arguments),this.name="GainToAudio",this._norm=new He({context:this.context,mapping:t=>Math.abs(t)*2-1}),this.input=this._norm,this.output=this._norm}dispose(){return super.dispose(),this._norm.dispose(),this}}class It extends O{constructor(){const t=N(It.getDefaults(),arguments,["attack","decay","sustain","release"]);super(t),this.name="Envelope",this._sig=new Z({context:this.context,value:0}),this.output=this._sig,this.input=void 0,this.attack=t.attack,this.decay=t.decay,this.sustain=t.sustain,this.release=t.release,this.attackCurve=t.attackCurve,this.releaseCurve=t.releaseCurve,this.decayCurve=t.decayCurve}static getDefaults(){return Object.assign(O.getDefaults(),{attack:.01,attackCurve:"linear",decay:.1,decayCurve:"exponential",release:1,releaseCurve:"exponential",sustain:.5})}get value(){return this.getValueAtTime(this.now())}_getCurve(t,e){if(_e(t))return t;{let n;for(n in Hn)if(Hn[n][e]===t)return n;return t}}_setCurve(t,e,n){if(_e(n)&&Reflect.has(Hn,n)){const s=Hn[n];ze(s)?t!=="_decayCurve"&&(this[t]=s[e]):this[t]=s}else if(jt(n)&&t!=="_decayCurve")this[t]=n;else throw new Error("Envelope: invalid curve: "+n)}get attackCurve(){return this._getCurve(this._attackCurve,"In")}set attackCurve(t){this._setCurve("_attackCurve","In",t)}get releaseCurve(){return this._getCurve(this._releaseCurve,"Out")}set releaseCurve(t){this._setCurve("_releaseCurve","Out",t)}get decayCurve(){return this._getCurve(this._decayCurve,"Out")}set decayCurve(t){this._setCurve("_decayCurve","Out",t)}triggerAttack(t,e=1){this.log("triggerAttack",t,e),t=this.toSeconds(t);let s=this.toSeconds(this.attack);const i=this.toSeconds(this.decay),r=this.getValueAtTime(t);if(r>0){const a=1/s;s=(1-r)/a}if(s<this.sampleTime)this._sig.cancelScheduledValues(t),this._sig.setValueAtTime(e,t);else if(this._attackCurve==="linear")this._sig.linearRampTo(e,s,t);else if(this._attackCurve==="exponential")this._sig.targetRampTo(e,s,t);else{this._sig.cancelAndHoldAtTime(t);let a=this._attackCurve;for(let c=1;c<a.length;c++)if(a[c-1]<=r&&r<=a[c]){a=this._attackCurve.slice(c),a[0]=r;break}this._sig.setValueCurveAtTime(a,t,s,e)}if(i&&this.sustain<1){const a=e*this.sustain,c=t+s;this.log("decay",c),this._decayCurve==="linear"?this._sig.linearRampToValueAtTime(a,i+c):this._sig.exponentialApproachValueAtTime(a,c,i)}return this}triggerRelease(t){this.log("triggerRelease",t),t=this.toSeconds(t);const e=this.getValueAtTime(t);if(e>0){const n=this.toSeconds(this.release);n<this.sampleTime?this._sig.setValueAtTime(0,t):this._releaseCurve==="linear"?this._sig.linearRampTo(0,n,t):this._releaseCurve==="exponential"?this._sig.targetRampTo(0,n,t):(z(jt(this._releaseCurve),"releaseCurve must be either 'linear', 'exponential' or an array"),this._sig.cancelAndHoldAtTime(t),this._sig.setValueCurveAtTime(this._releaseCurve,t,n,e))}return this}getValueAtTime(t){return this._sig.getValueAtTime(t)}triggerAttackRelease(t,e,n=1){return e=this.toSeconds(e),this.triggerAttack(e,n),this.triggerRelease(e+this.toSeconds(t)),this}cancel(t){return this._sig.cancelScheduledValues(this.toSeconds(t)),this}connect(t,e=0,n=0){return ks(this,t,e,n),this}asArray(){return mt(this,arguments,void 0,function*(t=1024){const e=t/this.context.sampleRate,n=new Ts(1,e,this.context.sampleRate),s=this.toSeconds(this.attack)+this.toSeconds(this.decay),i=s+this.toSeconds(this.release),r=i*.1,a=i+r,c=new this.constructor(Object.assign(this.get(),{attack:e*this.toSeconds(this.attack)/a,decay:e*this.toSeconds(this.decay)/a,release:e*this.toSeconds(this.release)/a,context:n}));return c._sig.toDestination(),c.triggerAttackRelease(e*(s+r)/a,0),(yield n.render()).getChannelData(0)})}dispose(){return super.dispose(),this._sig.dispose(),this}}se([be(0)],It.prototype,"attack",void 0);se([be(0)],It.prototype,"decay",void 0);se([Or(0,1)],It.prototype,"sustain",void 0);se([be(0)],It.prototype,"release",void 0);const Hn=(()=>{let t,e;const n=[];for(t=0;t<128;t++)n[t]=Math.sin(t/127*(Math.PI/2));const s=[],i=6.4;for(t=0;t<127;t++){e=t/127;const d=Math.sin(e*(Math.PI*2)*i-Math.PI/2)+1;s[t]=d/10+e*.83}s[127]=1;const r=[],a=5;for(t=0;t<128;t++)r[t]=Math.ceil(t/127*a)/a;const c=[];for(t=0;t<128;t++)e=t/127,c[t]=.5*(1-Math.cos(Math.PI*e));const l=[];for(t=0;t<128;t++){e=t/127;const d=Math.pow(e,3)*4+.2,p=Math.cos(d*Math.PI*2*e);l[t]=Math.abs(p*(1-e))}function u(d){const p=new Array(d.length);for(let f=0;f<d.length;f++)p[f]=1-d[f];return p}function h(d){return d.slice(0).reverse()}return{bounce:{In:u(l),Out:l},cosine:{In:n,Out:h(n)},exponential:"exponential",linear:"linear",ripple:{In:s,Out:u(s)},sine:{In:c,Out:u(c)},step:{In:r,Out:u(r)}}})();class Ht extends O{constructor(){const t=N(Ht.getDefaults(),arguments);super(t),this._scheduledEvents=[],this._synced=!1,this._original_triggerAttack=this.triggerAttack,this._original_triggerRelease=this.triggerRelease,this._syncedRelease=e=>this._original_triggerRelease(e),this._volume=this.output=new _n({context:this.context,volume:t.volume}),this.volume=this._volume.volume,H(this,"volume")}static getDefaults(){return Object.assign(O.getDefaults(),{volume:0})}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",0),this.context.transport.on("stop",this._syncedRelease),this.context.transport.on("pause",this._syncedRelease),this.context.transport.on("loopEnd",this._syncedRelease)),this}_syncState(){let t=!1;return this._synced||(this._synced=!0,t=!0),t}_syncMethod(t,e){const n=this["_original_"+t]=this[t];this[t]=(...s)=>{const i=s[e],r=this.context.transport.schedule(a=>{s[e]=a,n.apply(this,s)},i);this._scheduledEvents.push(r)}}unsync(){return this._scheduledEvents.forEach(t=>this.context.transport.clear(t)),this._scheduledEvents=[],this._synced&&(this._synced=!1,this.triggerAttack=this._original_triggerAttack,this.triggerRelease=this._original_triggerRelease,this.context.transport.off("stop",this._syncedRelease),this.context.transport.off("pause",this._syncedRelease),this.context.transport.off("loopEnd",this._syncedRelease)),this}triggerAttackRelease(t,e,n,s){const i=this.toSeconds(n),r=this.toSeconds(e);return this.triggerAttack(t,i,s),this.triggerRelease(i+r),this}dispose(){return super.dispose(),this._volume.dispose(),this.unsync(),this._scheduledEvents=[],this}}class Ct extends Ht{constructor(){const t=N(Ct.getDefaults(),arguments);super(t),this.portamento=t.portamento,this.onsilence=t.onsilence}static getDefaults(){return Object.assign(Ht.getDefaults(),{detune:0,onsilence:et,portamento:0})}triggerAttack(t,e,n=1){this.log("triggerAttack",t,e,n);const s=this.toSeconds(e);return this._triggerEnvelopeAttack(s,n),this.setNote(t,s),this}triggerRelease(t){this.log("triggerRelease",t);const e=this.toSeconds(t);return this._triggerEnvelopeRelease(e),this}setNote(t,e){const n=this.toSeconds(e),s=t instanceof Bt?t.toFrequency():t;if(this.portamento>0&&this.getLevelAtTime(n)>.05){const i=this.toSeconds(this.portamento);this.frequency.exponentialRampTo(s,i,n)}else this.frequency.setValueAtTime(s,n);return this}}se([be(0)],Ct.prototype,"portamento",void 0);class zn extends It{constructor(){super(N(zn.getDefaults(),arguments,["attack","decay","sustain","release"])),this.name="AmplitudeEnvelope",this._gainNode=new G({context:this.context,gain:0}),this.output=this._gainNode,this.input=this._gainNode,this._sig.connect(this._gainNode.gain),this.output=this._gainNode,this.input=this._gainNode}dispose(){return super.dispose(),this._gainNode.dispose(),this}}class $e extends Ct{constructor(){const t=N($e.getDefaults(),arguments);super(t),this.name="Synth",this.oscillator=new Ie(Object.assign({context:this.context,detune:t.detune,onstop:()=>this.onsilence(this)},t.oscillator)),this.frequency=this.oscillator.frequency,this.detune=this.oscillator.detune,this.envelope=new zn(Object.assign({context:this.context},t.envelope)),this.oscillator.chain(this.envelope,this.output),H(this,["oscillator","frequency","detune","envelope"])}static getDefaults(){return Object.assign(Ct.getDefaults(),{envelope:Object.assign(At(It.getDefaults(),Object.keys(O.getDefaults())),{attack:.005,decay:.1,release:1,sustain:.3}),oscillator:Object.assign(At(Ie.getDefaults(),[...Object.keys(xt.getDefaults()),"frequency","detune"]),{type:"triangle"})})}_triggerEnvelopeAttack(t,e){if(this.envelope.triggerAttack(t,e),this.oscillator.start(t),this.envelope.sustain===0){const n=this.toSeconds(this.envelope.attack),s=this.toSeconds(this.envelope.decay);this.oscillator.stop(t+n+s)}}_triggerEnvelopeRelease(t){this.envelope.triggerRelease(t),this.oscillator.stop(t+this.toSeconds(this.envelope.release))}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this.oscillator.dispose(),this.envelope.dispose(),this}}class kn extends Ct{constructor(){const t=N(kn.getDefaults(),arguments);super(t),this.name="ModulationSynth",this._carrier=new $e({context:this.context,oscillator:t.oscillator,envelope:t.envelope,onsilence:()=>this.onsilence(this),volume:-10}),this._modulator=new $e({context:this.context,oscillator:t.modulation,envelope:t.modulationEnvelope,volume:-10}),this.oscillator=this._carrier.oscillator,this.envelope=this._carrier.envelope,this.modulation=this._modulator.oscillator,this.modulationEnvelope=this._modulator.envelope,this.frequency=new Z({context:this.context,units:"frequency"}),this.detune=new Z({context:this.context,value:t.detune,units:"cents"}),this.harmonicity=new te({context:this.context,value:t.harmonicity,minValue:0}),this._modulationNode=new G({context:this.context,gain:0}),H(this,["frequency","harmonicity","oscillator","envelope","modulation","modulationEnvelope","detune"])}static getDefaults(){return Object.assign(Ct.getDefaults(),{harmonicity:3,oscillator:Object.assign(At(Ie.getDefaults(),[...Object.keys(xt.getDefaults()),"frequency","detune"]),{type:"sine"}),envelope:Object.assign(At(It.getDefaults(),Object.keys(O.getDefaults())),{attack:.01,decay:.01,sustain:1,release:.5}),modulation:Object.assign(At(Ie.getDefaults(),[...Object.keys(xt.getDefaults()),"frequency","detune"]),{type:"square"}),modulationEnvelope:Object.assign(At(It.getDefaults(),Object.keys(O.getDefaults())),{attack:.5,decay:0,sustain:1,release:.5})})}_triggerEnvelopeAttack(t,e){this._carrier._triggerEnvelopeAttack(t,e),this._modulator._triggerEnvelopeAttack(t,e)}_triggerEnvelopeRelease(t){return this._carrier._triggerEnvelopeRelease(t),this._modulator._triggerEnvelopeRelease(t),this}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this._carrier.dispose(),this._modulator.dispose(),this.frequency.dispose(),this.detune.dispose(),this.harmonicity.dispose(),this._modulationNode.dispose(),this}}class Ri extends kn{constructor(){super(N(Ri.getDefaults(),arguments)),this.name="AMSynth",this._modulationScale=new Ai({context:this.context}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.detune.fan(this._carrier.detune,this._modulator.detune),this._modulator.chain(this._modulationScale,this._modulationNode.gain),this._carrier.chain(this._modulationNode,this.output)}dispose(){return super.dispose(),this._modulationScale.dispose(),this}}class ls extends O{constructor(){const t=N(ls.getDefaults(),arguments,["frequency","type"]);super(t),this.name="BiquadFilter",this._filter=this.context.createBiquadFilter(),this.input=this.output=this._filter,this.Q=new Y({context:this.context,units:"number",value:t.Q,param:this._filter.Q}),this.frequency=new Y({context:this.context,units:"frequency",value:t.frequency,param:this._filter.frequency}),this.detune=new Y({context:this.context,units:"cents",value:t.detune,param:this._filter.detune}),this.gain=new Y({context:this.context,units:"decibels",convert:!1,value:t.gain,param:this._filter.gain}),this.type=t.type}static getDefaults(){return Object.assign(O.getDefaults(),{Q:1,type:"lowpass",frequency:350,detune:0,gain:0})}get type(){return this._filter.type}set type(t){z(["lowpass","highpass","bandpass","lowshelf","highshelf","notch","allpass","peaking"].indexOf(t)!==-1,`Invalid filter type: ${t}`),this._filter.type=t}getFrequencyResponse(t=128){const e=new Float32Array(t);for(let r=0;r<t;r++){const c=Math.pow(r/t,2)*19980+20;e[r]=c}const n=new Float32Array(t),s=new Float32Array(t),i=this.context.createBiquadFilter();return i.type=this.type,i.Q.value=this.Q.value,i.frequency.value=this.frequency.value,i.gain.value=this.gain.value,i.getFrequencyResponse(e,n,s),n}dispose(){return super.dispose(),this._filter.disconnect(),this.Q.dispose(),this.frequency.dispose(),this.gain.dispose(),this.detune.dispose(),this}}class fe extends O{constructor(){const t=N(fe.getDefaults(),arguments,["frequency","type","rolloff"]);super(t),this.name="Filter",this.input=new G({context:this.context}),this.output=new G({context:this.context}),this._filters=[],this._filters=[],this.Q=new Z({context:this.context,units:"positive",value:t.Q}),this.frequency=new Z({context:this.context,units:"frequency",value:t.frequency}),this.detune=new Z({context:this.context,units:"cents",value:t.detune}),this.gain=new Z({context:this.context,units:"decibels",convert:!1,value:t.gain}),this._type=t.type,this.rolloff=t.rolloff,H(this,["detune","frequency","gain","Q"])}static getDefaults(){return Object.assign(O.getDefaults(),{Q:1,detune:0,frequency:350,gain:0,rolloff:-12,type:"lowpass"})}get type(){return this._type}set type(t){z(["lowpass","highpass","bandpass","lowshelf","highshelf","notch","allpass","peaking"].indexOf(t)!==-1,`Invalid filter type: ${t}`),this._type=t,this._filters.forEach(n=>n.type=t)}get rolloff(){return this._rolloff}set rolloff(t){const e=ge(t)?t:parseInt(t,10),n=[-12,-24,-48,-96];let s=n.indexOf(e);z(s!==-1,`rolloff can only be ${n.join(", ")}`),s+=1,this._rolloff=e,this.input.disconnect(),this._filters.forEach(i=>i.disconnect()),this._filters=new Array(s);for(let i=0;i<s;i++){const r=new ls({context:this.context});r.type=this._type,this.frequency.connect(r.frequency),this.detune.connect(r.detune),this.Q.connect(r.Q),this.gain.connect(r.gain),this._filters[i]=r}this._internalChannels=this._filters,Ae(this.input,...this._internalChannels,this.output)}getFrequencyResponse(t=128){const e=new ls({context:this.context,frequency:this.frequency.value,gain:this.gain.value,Q:this.Q.value,type:this._type,detune:this.detune.value}),n=new Float32Array(t).map(()=>1);return this._filters.forEach(()=>{e.getFrequencyResponse(t).forEach((i,r)=>n[r]*=i)}),e.dispose(),n}dispose(){return super.dispose(),this._filters.forEach(t=>{t.dispose()}),_i(this,["detune","frequency","gain","Q"]),this.frequency.dispose(),this.Q.dispose(),this.detune.dispose(),this.gain.dispose(),this}}class us extends It{constructor(){const t=N(us.getDefaults(),arguments,["attack","decay","sustain","release"]);super(t),this.name="FrequencyEnvelope",this._octaves=t.octaves,this._baseFrequency=this.toFrequency(t.baseFrequency),this._exponent=this.input=new Ss({context:this.context,value:t.exponent}),this._scale=this.output=new qn({context:this.context,min:this._baseFrequency,max:this._baseFrequency*Math.pow(2,this._octaves)}),this._sig.chain(this._exponent,this._scale)}static getDefaults(){return Object.assign(It.getDefaults(),{baseFrequency:200,exponent:1,octaves:4})}get baseFrequency(){return this._baseFrequency}set baseFrequency(t){const e=this.toFrequency(t);Ot(e,0),this._baseFrequency=e,this._scale.min=this._baseFrequency,this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._scale.max=this._baseFrequency*Math.pow(2,t)}get exponent(){return this._exponent.value}set exponent(t){this._exponent.value=t}dispose(){return super.dispose(),this._exponent.dispose(),this._scale.dispose(),this}}class ke extends Ct{constructor(){const t=N(ke.getDefaults(),arguments);super(t),this.name="MonoSynth",this.oscillator=new Ie(Object.assign(t.oscillator,{context:this.context,detune:t.detune,onstop:()=>this.onsilence(this)})),this.frequency=this.oscillator.frequency,this.detune=this.oscillator.detune,this.filter=new fe(Object.assign(t.filter,{context:this.context})),this.filterEnvelope=new us(Object.assign(t.filterEnvelope,{context:this.context})),this.envelope=new zn(Object.assign(t.envelope,{context:this.context})),this.oscillator.chain(this.filter,this.envelope,this.output),this.filterEnvelope.connect(this.filter.frequency),H(this,["oscillator","frequency","detune","filter","filterEnvelope","envelope"])}static getDefaults(){return Object.assign(Ct.getDefaults(),{envelope:Object.assign(At(It.getDefaults(),Object.keys(O.getDefaults())),{attack:.005,decay:.1,release:1,sustain:.9}),filter:Object.assign(At(fe.getDefaults(),Object.keys(O.getDefaults())),{Q:1,rolloff:-12,type:"lowpass"}),filterEnvelope:Object.assign(At(us.getDefaults(),Object.keys(O.getDefaults())),{attack:.6,baseFrequency:200,decay:.2,exponent:2,octaves:3,release:2,sustain:.5}),oscillator:Object.assign(At(Ie.getDefaults(),Object.keys(xt.getDefaults())),{type:"sawtooth"})})}_triggerEnvelopeAttack(t,e=1){if(this.envelope.triggerAttack(t,e),this.filterEnvelope.triggerAttack(t),this.oscillator.start(t),this.envelope.sustain===0){const n=this.toSeconds(this.envelope.attack),s=this.toSeconds(this.envelope.decay);this.oscillator.stop(t+n+s)}}_triggerEnvelopeRelease(t){this.envelope.triggerRelease(t),this.filterEnvelope.triggerRelease(t),this.oscillator.stop(t+this.toSeconds(this.envelope.release))}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}dispose(){return super.dispose(),this.oscillator.dispose(),this.envelope.dispose(),this.filterEnvelope.dispose(),this.filter.dispose(),this}}class hs extends Ct{constructor(){const t=N(hs.getDefaults(),arguments);super(t),this.name="DuoSynth",this.voice0=new ke(Object.assign(t.voice0,{context:this.context,onsilence:()=>this.onsilence(this)})),this.voice1=new ke(Object.assign(t.voice1,{context:this.context})),this.harmonicity=new te({context:this.context,units:"positive",value:t.harmonicity}),this._vibrato=new ae({frequency:t.vibratoRate,context:this.context,min:-50,max:50}),this._vibrato.start(),this.vibratoRate=this._vibrato.frequency,this._vibratoGain=new G({context:this.context,units:"normalRange",gain:t.vibratoAmount}),this.vibratoAmount=this._vibratoGain.gain,this.frequency=new Z({context:this.context,units:"frequency",value:440}),this.detune=new Z({context:this.context,units:"cents",value:t.detune}),this.frequency.connect(this.voice0.frequency),this.frequency.chain(this.harmonicity,this.voice1.frequency),this._vibrato.connect(this._vibratoGain),this._vibratoGain.fan(this.voice0.detune,this.voice1.detune),this.detune.fan(this.voice0.detune,this.voice1.detune),this.voice0.connect(this.output),this.voice1.connect(this.output),H(this,["voice0","voice1","frequency","vibratoAmount","vibratoRate"])}getLevelAtTime(t){return t=this.toSeconds(t),this.voice0.envelope.getValueAtTime(t)+this.voice1.envelope.getValueAtTime(t)}static getDefaults(){return Gt(Ct.getDefaults(),{vibratoAmount:.5,vibratoRate:5,harmonicity:1.5,voice0:Gt(At(ke.getDefaults(),Object.keys(Ct.getDefaults())),{filterEnvelope:{attack:.01,decay:0,sustain:1,release:.5},envelope:{attack:.01,decay:0,sustain:1,release:.5}}),voice1:Gt(At(ke.getDefaults(),Object.keys(Ct.getDefaults())),{filterEnvelope:{attack:.01,decay:0,sustain:1,release:.5},envelope:{attack:.01,decay:0,sustain:1,release:.5}})})}_triggerEnvelopeAttack(t,e){this.voice0._triggerEnvelopeAttack(t,e),this.voice1._triggerEnvelopeAttack(t,e)}_triggerEnvelopeRelease(t){return this.voice0._triggerEnvelopeRelease(t),this.voice1._triggerEnvelopeRelease(t),this}dispose(){return super.dispose(),this.voice0.dispose(),this.voice1.dispose(),this.frequency.dispose(),this.detune.dispose(),this._vibrato.dispose(),this.vibratoRate.dispose(),this._vibratoGain.dispose(),this.harmonicity.dispose(),this}}class ie extends kn{constructor(){const t=N(ie.getDefaults(),arguments);super(t),this.name="FMSynth",this.modulationIndex=new te({context:this.context,value:t.modulationIndex}),this.frequency.connect(this._carrier.frequency),this.frequency.chain(this.harmonicity,this._modulator.frequency),this.frequency.chain(this.modulationIndex,this._modulationNode),this.detune.fan(this._carrier.detune,this._modulator.detune),this._modulator.connect(this._modulationNode.gain),this._modulationNode.connect(this._carrier.frequency),this._carrier.connect(this.output)}static getDefaults(){return Object.assign(kn.getDefaults(),{modulationIndex:10})}dispose(){return super.dispose(),this.modulationIndex.dispose(),this}}const _o=[1,1.483,1.932,2.546,2.63,3.897];class Pi extends Ct{constructor(){const t=N(Pi.getDefaults(),arguments);super(t),this.name="MetalSynth",this._oscillators=[],this._freqMultipliers=[],this.detune=new Z({context:this.context,units:"cents",value:t.detune}),this.frequency=new Z({context:this.context,units:"frequency"}),this._amplitude=new G({context:this.context,gain:0}).connect(this.output),this._highpass=new fe({Q:0,context:this.context,type:"highpass"}).connect(this._amplitude);for(let e=0;e<_o.length;e++){const n=new Ln({context:this.context,harmonicity:t.harmonicity,modulationIndex:t.modulationIndex,modulationType:"square",onstop:e===0?()=>this.onsilence(this):et,type:"square"});n.connect(this._highpass),this._oscillators[e]=n;const s=new te({context:this.context,value:_o[e]});this._freqMultipliers[e]=s,this.frequency.chain(s,n.frequency),this.detune.connect(n.detune)}this._filterFreqScaler=new qn({context:this.context,max:7e3,min:this.toFrequency(t.resonance)}),this.envelope=new It({attack:t.envelope.attack,attackCurve:"linear",context:this.context,decay:t.envelope.decay,release:t.envelope.release,sustain:0}),this.envelope.chain(this._filterFreqScaler,this._highpass.frequency),this.envelope.connect(this._amplitude.gain),this._octaves=t.octaves,this.octaves=t.octaves}static getDefaults(){return Gt(Ct.getDefaults(),{envelope:Object.assign(At(It.getDefaults(),Object.keys(O.getDefaults())),{attack:.001,decay:1.4,release:.2}),harmonicity:5.1,modulationIndex:32,octaves:1.5,resonance:4e3})}_triggerEnvelopeAttack(t,e=1){return this.envelope.triggerAttack(t,e),this._oscillators.forEach(n=>n.start(t)),this.envelope.sustain===0&&this._oscillators.forEach(n=>{n.stop(t+this.toSeconds(this.envelope.attack)+this.toSeconds(this.envelope.decay))}),this}_triggerEnvelopeRelease(t){return this.envelope.triggerRelease(t),this._oscillators.forEach(e=>e.stop(t+this.toSeconds(this.envelope.release))),this}getLevelAtTime(t){return t=this.toSeconds(t),this.envelope.getValueAtTime(t)}get modulationIndex(){return this._oscillators[0].modulationIndex.value}set modulationIndex(t){this._oscillators.forEach(e=>e.modulationIndex.value=t)}get harmonicity(){return this._oscillators[0].harmonicity.value}set harmonicity(t){this._oscillators.forEach(e=>e.harmonicity.value=t)}get resonance(){return this._filterFreqScaler.min}set resonance(t){this._filterFreqScaler.min=this.toFrequency(t),this.octaves=this._octaves}get octaves(){return this._octaves}set octaves(t){this._octaves=t,this._filterFreqScaler.max=this._filterFreqScaler.min*Math.pow(2,t)}dispose(){return super.dispose(),this._oscillators.forEach(t=>t.dispose()),this._freqMultipliers.forEach(t=>t.dispose()),this.frequency.dispose(),this.detune.dispose(),this._filterFreqScaler.dispose(),this._amplitude.dispose(),this.envelope.dispose(),this._highpass.dispose(),this}}class Un extends $e{constructor(){const t=N(Un.getDefaults(),arguments);super(t),this.name="MembraneSynth",this.portamento=0,this.pitchDecay=t.pitchDecay,this.octaves=t.octaves,H(this,["oscillator","envelope"])}static getDefaults(){return Gt(Ct.getDefaults(),$e.getDefaults(),{envelope:{attack:.001,attackCurve:"exponential",decay:.4,release:1.4,sustain:.01},octaves:10,oscillator:{type:"sine"},pitchDecay:.05})}setNote(t,e){const n=this.toSeconds(e),s=this.toFrequency(t instanceof Bt?t.toFrequency():t),i=s*this.octaves;return this.oscillator.frequency.setValueAtTime(i,n),this.oscillator.frequency.exponentialRampToValueAtTime(s,n+this.toSeconds(this.pitchDecay)),this}dispose(){return super.dispose(),this}}se([Or(0)],Un.prototype,"octaves",void 0);se([be(0)],Un.prototype,"pitchDecay",void 0);class Ni extends Ht{constructor(){const t=N(Ni.getDefaults(),arguments);super(t),this.name="NoiseSynth",this.noise=new We(Object.assign({context:this.context},t.noise)),this.envelope=new zn(Object.assign({context:this.context},t.envelope)),this.noise.chain(this.envelope,this.output)}static getDefaults(){return Object.assign(Ht.getDefaults(),{envelope:Object.assign(At(It.getDefaults(),Object.keys(O.getDefaults())),{decay:.1,sustain:0}),noise:Object.assign(At(We.getDefaults(),Object.keys(xt.getDefaults())),{type:"white"})})}triggerAttack(t,e=1){return t=this.toSeconds(t),this.envelope.triggerAttack(t,e),this.noise.start(t),this.envelope.sustain===0&&this.noise.stop(t+this.toSeconds(this.envelope.attack)+this.toSeconds(this.envelope.decay)),this}triggerRelease(t){return t=this.toSeconds(t),this.envelope.triggerRelease(t),this.noise.stop(t+this.toSeconds(this.envelope.release)),this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",0),this._syncMethod("triggerRelease",0)),this}triggerAttackRelease(t,e,n=1){return e=this.toSeconds(e),t=this.toSeconds(t),this.triggerAttack(e,n),this.triggerRelease(e+t),this}dispose(){return super.dispose(),this.noise.dispose(),this.envelope.dispose(),this}}const Di=new Set;function Fi(o){Di.add(o)}function Br(o,t){const e=`registerProcessor("${o}", ${t})`;Di.add(e)}function Np(){return Array.from(Di).join(`
`)}class Dp extends O{constructor(t){super(t),this.name="ToneAudioWorklet",this.workletOptions={},this.onprocessorerror=et;const e=URL.createObjectURL(new Blob([Np()],{type:"text/javascript"})),n=this._audioWorkletName();this._dummyGain=this.context.createGain(),this._dummyParam=this._dummyGain.gain,this.context.addAudioWorkletModule(e).then(()=>{this.disposed||(this._worklet=this.context.createAudioWorkletNode(n,this.workletOptions),this._worklet.onprocessorerror=this.onprocessorerror.bind(this),this.onReady(this._worklet))})}dispose(){return super.dispose(),this._dummyGain.disconnect(),this._worklet&&(this._worklet.port.postMessage("dispose"),this._worklet.disconnect()),this}}const Fp=`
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
`;Fi(Fp);const Op=`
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
`;Fi(Op);const Bp=`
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
`;Fi(Bp);const Lr="feedback-comb-filter",Lp=`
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
`;Br(Lr,Lp);class Oi extends Dp{constructor(){const t=N(Oi.getDefaults(),arguments,["delayTime","resonance"]);super(t),this.name="FeedbackCombFilter",this.input=new G({context:this.context}),this.output=new G({context:this.context}),this.delayTime=new Y({context:this.context,value:t.delayTime,units:"time",minValue:0,maxValue:1,param:this._dummyParam,swappable:!0}),this.resonance=new Y({context:this.context,value:t.resonance,units:"normalRange",param:this._dummyParam,swappable:!0}),H(this,["resonance","delayTime"])}_audioWorkletName(){return Lr}static getDefaults(){return Object.assign(O.getDefaults(),{delayTime:.1,resonance:.5})}onReady(t){Ae(this.input,t,this.output);const e=t.parameters.get("delayTime");this.delayTime.setParam(e);const n=t.parameters.get("feedback");this.resonance.setParam(n)}dispose(){return super.dispose(),this.input.dispose(),this.output.dispose(),this.delayTime.dispose(),this.resonance.dispose(),this}}class Bi extends O{constructor(){const t=N(Bi.getDefaults(),arguments,["frequency","type"]);super(t),this.name="OnePoleFilter",this._frequency=t.frequency,this._type=t.type,this.input=new G({context:this.context}),this.output=new G({context:this.context}),this._createFilter()}static getDefaults(){return Object.assign(O.getDefaults(),{frequency:880,type:"lowpass"})}_createFilter(){const t=this._filter,e=this.toFrequency(this._frequency),n=1/(2*Math.PI*e);if(this._type==="lowpass"){const s=1/(n*this.context.sampleRate),i=s-1;this._filter=this.context.createIIRFilter([s,0],[1,i])}else{const s=1/(n*this.context.sampleRate)-1;this._filter=this.context.createIIRFilter([1,-1],[1,s])}this.input.chain(this._filter,this.output),t&&this.context.setTimeout(()=>{this.disposed||(this.input.disconnect(t),t.disconnect())},this.blockTime)}get frequency(){return this._frequency}set frequency(t){this._frequency=t,this._createFilter()}get type(){return this._type}set type(t){this._type=t,this._createFilter()}getFrequencyResponse(t=128){const e=new Float32Array(t);for(let i=0;i<t;i++){const a=Math.pow(i/t,2)*19980+20;e[i]=a}const n=new Float32Array(t),s=new Float32Array(t);return this._filter.getFrequencyResponse(e,n,s),n}dispose(){return super.dispose(),this.input.dispose(),this.output.dispose(),this._filter.disconnect(),this}}class Li extends O{constructor(){const t=N(Li.getDefaults(),arguments,["delayTime","resonance","dampening"]);super(t),this.name="LowpassCombFilter",this._combFilter=this.output=new Oi({context:this.context,delayTime:t.delayTime,resonance:t.resonance}),this.delayTime=this._combFilter.delayTime,this.resonance=this._combFilter.resonance,this._lowpass=this.input=new Bi({context:this.context,frequency:t.dampening,type:"lowpass"}),this._lowpass.connect(this._combFilter)}static getDefaults(){return Object.assign(O.getDefaults(),{dampening:3e3,delayTime:.1,resonance:.5})}get dampening(){return this._lowpass.frequency}set dampening(t){this._lowpass.frequency=t}dispose(){return super.dispose(),this._combFilter.dispose(),this._lowpass.dispose(),this}}class on extends Ht{constructor(){const t=N(on.getDefaults(),arguments);super(t),this.name="PluckSynth",this._noise=new We({context:this.context,type:"pink"}),this.attackNoise=t.attackNoise,this._lfcf=new Li({context:this.context,dampening:t.dampening,resonance:t.resonance}),this.resonance=t.resonance,this.release=t.release,this._noise.connect(this._lfcf),this._lfcf.connect(this.output)}static getDefaults(){return Gt(Ht.getDefaults(),{attackNoise:1,dampening:4e3,resonance:.7,release:1})}get dampening(){return this._lfcf.dampening}set dampening(t){this._lfcf.dampening=t}triggerAttack(t,e){const n=this.toFrequency(t);e=this.toSeconds(e);const s=1/n;return this._lfcf.delayTime.setValueAtTime(s,e),this._noise.start(e),this._noise.stop(e+s*this.attackNoise),this._lfcf.resonance.cancelScheduledValues(e),this._lfcf.resonance.setValueAtTime(this.resonance,e),this}triggerRelease(t){return this._lfcf.resonance.linearRampTo(0,this.release,t),this}dispose(){return super.dispose(),this._noise.dispose(),this._lfcf.dispose(),this}}class qt extends Ht{constructor(){const t=N(qt.getDefaults(),arguments,["voice","options"]);super(t),this.name="PolySynth",this._availableVoices=[],this._activeVoices=[],this._voices=[],this._gcTimeout=-1,this._averageActiveVoices=0,this._syncedRelease=s=>this.releaseAll(s),z(!ge(t.voice),"DEPRECATED: The polyphony count is no longer the first argument.");const e=t.voice.getDefaults();this.options=Object.assign(e,t.options),this.voice=t.voice,this.maxPolyphony=t.maxPolyphony,this._dummyVoice=this._getNextAvailableVoice();const n=this._voices.indexOf(this._dummyVoice);this._voices.splice(n,1),this._gcTimeout=this.context.setInterval(this._collectGarbage.bind(this),1)}static getDefaults(){return Object.assign(Ht.getDefaults(),{maxPolyphony:32,options:{},voice:$e})}get activeVoices(){return this._activeVoices.length}_makeVoiceAvailable(t){this._availableVoices.push(t);const e=this._activeVoices.findIndex(n=>n.voice===t);this._activeVoices.splice(e,1)}_getNextAvailableVoice(){if(this._availableVoices.length)return this._availableVoices.shift();if(this._voices.length<this.maxPolyphony){const t=new this.voice(Object.assign(this.options,{context:this.context,onsilence:this._makeVoiceAvailable.bind(this)}));return z(t instanceof Ct,"Voice must extend Monophonic class"),t.connect(this.output),this._voices.push(t),t}else bs("Max polyphony exceeded. Note dropped.")}_collectGarbage(){if(this._averageActiveVoices=Math.max(this._averageActiveVoices*.95,this.activeVoices),this._availableVoices.length&&this._voices.length>Math.ceil(this._averageActiveVoices+1)){const t=this._availableVoices.shift(),e=this._voices.indexOf(t);this._voices.splice(e,1),this.context.isOffline||t.dispose()}}_triggerAttack(t,e,n){t.forEach(s=>{const i=new cs(this.context,s).toMidi(),r=this._getNextAvailableVoice();r&&(r.triggerAttack(s,e,n),this._activeVoices.push({midi:i,voice:r,released:!1}),this.log("triggerAttack",s,e))})}_triggerRelease(t,e){t.forEach(n=>{const s=new cs(this.context,n).toMidi(),i=this._activeVoices.find(({midi:r,released:a})=>r===s&&!a);i&&(i.voice.triggerRelease(e),i.released=!0,this.log("triggerRelease",n,e))})}_scheduleEvent(t,e,n,s){z(!this.disposed,"Synth was already disposed"),n<=this.now()?t==="attack"?this._triggerAttack(e,n,s):this._triggerRelease(e,n):this.context.setTimeout(()=>{this.disposed||this._scheduleEvent(t,e,n,s)},n-this.now())}triggerAttack(t,e,n){Array.isArray(t)||(t=[t]);const s=this.toSeconds(e);return this._scheduleEvent("attack",t,s,n),this}triggerRelease(t,e){Array.isArray(t)||(t=[t]);const n=this.toSeconds(e);return this._scheduleEvent("release",t,n),this}triggerAttackRelease(t,e,n,s){const i=this.toSeconds(n);if(this.triggerAttack(t,i,s),jt(e)){z(jt(t),"If the duration is an array, the notes must also be an array"),t=t;for(let r=0;r<t.length;r++){const a=e[Math.min(r,e.length-1)],c=this.toSeconds(a);z(c>0,"The duration must be greater than 0"),this.triggerRelease(t[r],i+c)}}else{const r=this.toSeconds(e);z(r>0,"The duration must be greater than 0"),this.triggerRelease(t,i+r)}return this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",1),this.context.transport.on("stop",this._syncedRelease),this.context.transport.on("pause",this._syncedRelease),this.context.transport.on("loopEnd",this._syncedRelease)),this}set(t){const e=At(t,["onsilence","context"]);return this.options=Gt(this.options,e),this._voices.forEach(n=>n.set(e)),this._dummyVoice.set(e),this}get(){return this._dummyVoice.get()}releaseAll(t){const e=this.toSeconds(t);return this._activeVoices.forEach(({voice:n})=>{n.triggerRelease(e)}),this}dispose(){return super.dispose(),this._dummyVoice.dispose(),this._voices.forEach(t=>t.dispose()),this._activeVoices=[],this._availableVoices=[],this.context.clearInterval(this._gcTimeout),this}}class Ns extends Ht{constructor(){const t=N(Ns.getDefaults(),arguments,["urls","onload","baseUrl"],"urls");super(t),this.name="Sampler",this._activeSources=new Map;const e={};Object.keys(t.urls).forEach(n=>{const s=parseInt(n,10);if(z(Xn(n)||ge(s)&&isFinite(s),`url key is neither a note or midi pitch: ${n}`),Xn(n)){const i=new Bt(this.context,n).toMidi();e[i]=t.urls[n]}else ge(s)&&isFinite(s)&&(e[s]=t.urls[s])}),this._buffers=new ki({urls:e,onload:t.onload,baseUrl:t.baseUrl,onerror:t.onerror}),this.attack=t.attack,this.release=t.release,this.curve=t.curve,this._buffers.loaded&&Promise.resolve().then(t.onload)}static getDefaults(){return Object.assign(Ht.getDefaults(),{attack:0,baseUrl:"",curve:"exponential",onload:et,onerror:et,release:.1,urls:{}})}_findClosest(t){let n=0;for(;n<96;){if(this._buffers.has(t+n))return-n;if(this._buffers.has(t-n))return n;n++}throw new Error(`No available buffers for note: ${t}`)}triggerAttack(t,e,n=1){return this.log("triggerAttack",t,e,n),Array.isArray(t)||(t=[t]),t.forEach(s=>{const i=Nr(new Bt(this.context,s).toFrequency()),r=Math.round(i),a=i-r,c=this._findClosest(r),l=r-c,u=this._buffers.get(l),h=Pr(c+a),d=new Bn({url:u,context:this.context,curve:this.curve,fadeIn:this.attack,fadeOut:this.release,playbackRate:h}).connect(this.output);d.start(e,0,u.duration/h,n),jt(this._activeSources.get(r))||this._activeSources.set(r,[]),this._activeSources.get(r).push(d),d.onended=()=>{if(this._activeSources&&this._activeSources.has(r)){const p=this._activeSources.get(r),f=p.indexOf(d);f!==-1&&p.splice(f,1)}}}),this}triggerRelease(t,e){return this.log("triggerRelease",t,e),Array.isArray(t)||(t=[t]),t.forEach(n=>{const s=new Bt(this.context,n).toMidi();if(this._activeSources.has(s)&&this._activeSources.get(s).length){const i=this._activeSources.get(s);e=this.toSeconds(e),i.forEach(r=>{r.stop(e)}),this._activeSources.set(s,[])}}),this}releaseAll(t){const e=this.toSeconds(t);return this._activeSources.forEach(n=>{for(;n.length;)n.shift().stop(e)}),this}sync(){return this._syncState()&&(this._syncMethod("triggerAttack",1),this._syncMethod("triggerRelease",1)),this}triggerAttackRelease(t,e,n,s=1){const i=this.toSeconds(n);return this.triggerAttack(t,i,s),jt(e)?(z(jt(t),"notes must be an array when duration is array"),t.forEach((r,a)=>{const c=e[Math.min(a,e.length-1)];this.triggerRelease(r,i+this.toSeconds(c))})):this.triggerRelease(t,i+this.toSeconds(e)),this}add(t,e,n){if(z(Xn(t)||isFinite(t),`note must be a pitch or midi: ${t}`),Xn(t)){const s=new Bt(this.context,t).toMidi();this._buffers.add(s,e,n)}else this._buffers.add(t,e,n);return this}get loaded(){return this._buffers.loaded}dispose(){return super.dispose(),this._buffers.dispose(),this._activeSources.forEach(t=>{t.forEach(e=>e.dispose())}),this._activeSources.clear(),this}}se([be(0)],Ns.prototype,"attack",void 0);se([be(0)],Ns.prototype,"release",void 0);class Ds extends O{constructor(){const t=N(Ds.getDefaults(),arguments,["fade"]);super(t),this.name="CrossFade",this._panner=this.context.createStereoPanner(),this._split=this.context.createChannelSplitter(2),this._g2a=new Pp({context:this.context}),this.a=new G({context:this.context,gain:0}),this.b=new G({context:this.context,gain:0}),this.output=new G({context:this.context}),this._internalChannels=[this.a,this.b],this.fade=new Z({context:this.context,units:"normalRange",value:t.fade}),H(this,"fade"),this.context.getConstant(1).connect(this._panner),this._panner.connect(this._split),this._panner.channelCount=1,this._panner.channelCountMode="explicit",Jt(this._split,this.a.gain,0),Jt(this._split,this.b.gain,1),this.fade.chain(this._g2a,this._panner.pan),this.a.connect(this.output),this.b.connect(this.output)}static getDefaults(){return Object.assign(O.getDefaults(),{fade:.5})}dispose(){return super.dispose(),this.a.dispose(),this.b.dispose(),this.output.dispose(),this.fade.dispose(),this._g2a.dispose(),this._panner.disconnect(),this._split.disconnect(),this}}class Re extends O{constructor(t){super(t),this.name="Effect",this._dryWet=new Ds({context:this.context}),this.wet=this._dryWet.fade,this.effectSend=new G({context:this.context}),this.effectReturn=new G({context:this.context}),this.input=new G({context:this.context}),this.output=this._dryWet,this.input.fan(this._dryWet.a,this.effectSend),this.effectReturn.connect(this._dryWet.b),this.wet.setValueAtTime(t.wet,0),this._internalChannels=[this.effectReturn,this.effectSend],H(this,"wet")}static getDefaults(){return Object.assign(O.getDefaults(),{wet:1})}connectEffect(t){return this._internalChannels.push(t),this.effectSend.chain(t,this.effectReturn),this}dispose(){return super.dispose(),this._dryWet.dispose(),this.effectSend.dispose(),this.effectReturn.dispose(),this.wet.dispose(),this}}class Vi extends O{constructor(){const t=N(Vi.getDefaults(),arguments,["pan"]);super(t),this.name="Panner",this._panner=this.context.createStereoPanner(),this.input=this._panner,this.output=this._panner,this.pan=new Y({context:this.context,param:this._panner.pan,value:t.pan,minValue:-1,maxValue:1}),this._panner.channelCount=t.channelCount,this._panner.channelCountMode="explicit",H(this,"pan")}static getDefaults(){return Object.assign(O.getDefaults(),{pan:0,channelCount:1})}dispose(){return super.dispose(),this._panner.disconnect(),this.pan.dispose(),this}}const Vp="bit-crusher",qp=`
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
`;Br(Vp,qp);class jn extends O{constructor(){const t=N(jn.getDefaults(),arguments,["channels"]);super(t),this.name="Split",this._splitter=this.input=this.output=this.context.createChannelSplitter(t.channels),this._internalChannels=[this._splitter]}static getDefaults(){return Object.assign(O.getDefaults(),{channels:2})}dispose(){return super.dispose(),this._splitter.disconnect(),this}}class Wn extends O{constructor(){const t=N(Wn.getDefaults(),arguments,["channels"]);super(t),this.name="Merge",this._merger=this.output=this.input=this.context.createChannelMerger(t.channels)}static getDefaults(){return Object.assign(O.getDefaults(),{channels:2})}dispose(){return super.dispose(),this._merger.disconnect(),this}}class hn extends O{constructor(t){super(t),this.name="StereoEffect",this.input=new G({context:this.context}),this.input.channelCount=2,this.input.channelCountMode="explicit",this._dryWet=this.output=new Ds({context:this.context,fade:t.wet}),this.wet=this._dryWet.fade,this._split=new jn({context:this.context,channels:2}),this._merge=new Wn({context:this.context,channels:2}),this.input.connect(this._split),this.input.connect(this._dryWet.a),this._merge.connect(this._dryWet.b),H(this,["wet"])}connectEffectLeft(...t){this._split.connect(t[0],0,0),Ae(...t),Jt(t[t.length-1],this._merge,0,0)}connectEffectRight(...t){this._split.connect(t[0],1,0),Ae(...t),Jt(t[t.length-1],this._merge,0,1)}static getDefaults(){return Object.assign(O.getDefaults(),{wet:1})}dispose(){return super.dispose(),this._dryWet.dispose(),this._split.dispose(),this._merge.dispose(),this}}class yo extends hn{constructor(t){super(t),this.feedback=new Z({context:this.context,value:t.feedback,units:"normalRange"}),this._feedbackL=new G({context:this.context}),this._feedbackR=new G({context:this.context}),this._feedbackSplit=new jn({context:this.context,channels:2}),this._feedbackMerge=new Wn({context:this.context,channels:2}),this._merge.connect(this._feedbackSplit),this._feedbackMerge.connect(this._split),this._feedbackSplit.connect(this._feedbackL,0,0),this._feedbackL.connect(this._feedbackMerge,0,0),this._feedbackSplit.connect(this._feedbackR,1,0),this._feedbackR.connect(this._feedbackMerge,0,1),this.feedback.fan(this._feedbackL.gain,this._feedbackR.gain),H(this,["feedback"])}static getDefaults(){return Object.assign(hn.getDefaults(),{feedback:.5})}dispose(){return super.dispose(),this.feedback.dispose(),this._feedbackL.dispose(),this._feedbackR.dispose(),this._feedbackSplit.dispose(),this._feedbackMerge.dispose(),this}}class pe extends yo{constructor(){const t=N(pe.getDefaults(),arguments,["frequency","delayTime","depth"]);super(t),this.name="Chorus",this._depth=t.depth,this._delayTime=t.delayTime/1e3,this._lfoL=new ae({context:this.context,frequency:t.frequency,min:0,max:1}),this._lfoR=new ae({context:this.context,frequency:t.frequency,min:0,max:1,phase:180}),this._delayNodeL=new un({context:this.context}),this._delayNodeR=new un({context:this.context}),this.frequency=this._lfoL.frequency,H(this,["frequency"]),this._lfoL.frequency.connect(this._lfoR.frequency),this.connectEffectLeft(this._delayNodeL),this.connectEffectRight(this._delayNodeR),this._lfoL.connect(this._delayNodeL.delayTime),this._lfoR.connect(this._delayNodeR.delayTime),this.depth=this._depth,this.type=t.type,this.spread=t.spread}static getDefaults(){return Object.assign(yo.getDefaults(),{frequency:1.5,delayTime:3.5,depth:.7,type:"sine",spread:180,feedback:0,wet:.5})}get depth(){return this._depth}set depth(t){this._depth=t;const e=this._delayTime*t;this._lfoL.min=Math.max(this._delayTime-e,0),this._lfoL.max=this._delayTime+e,this._lfoR.min=Math.max(this._delayTime-e,0),this._lfoR.max=this._delayTime+e}get delayTime(){return this._delayTime*1e3}set delayTime(t){this._delayTime=t/1e3,this.depth=this._depth}get type(){return this._lfoL.type}set type(t){this._lfoL.type=t,this._lfoR.type=t}get spread(){return this._lfoR.phase-this._lfoL.phase}set spread(t){this._lfoL.phase=90-t/2,this._lfoR.phase=t/2+90}start(t){return this._lfoL.start(t),this._lfoR.start(t),this}stop(t){return this._lfoL.stop(t),this._lfoR.stop(t),this}sync(){return this._lfoL.sync(),this._lfoR.sync(),this}unsync(){return this._lfoL.unsync(),this._lfoR.unsync(),this}dispose(){return super.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._delayNodeL.dispose(),this._delayNodeR.dispose(),this.frequency.dispose(),this}}class qi extends Re{constructor(){const t=N(qi.getDefaults(),arguments,["distortion"]);super(t),this.name="Distortion",this._shaper=new He({context:this.context,length:4096}),this._distortion=t.distortion,this.connectEffect(this._shaper),this.distortion=t.distortion,this.oversample=t.oversample}static getDefaults(){return Object.assign(Re.getDefaults(),{distortion:.4,oversample:"none"})}get distortion(){return this._distortion}set distortion(t){this._distortion=t;const e=t*100,n=Math.PI/180;this._shaper.setMap(s=>Math.abs(s)<.001?0:(3+e)*s*20*n/(Math.PI+e*Math.abs(s)))}get oversample(){return this._shaper.oversample}set oversample(t){this._shaper.oversample=t}dispose(){return super.dispose(),this._shaper.dispose(),this}}class vo extends Re{constructor(t){super(t),this.name="FeedbackEffect",this._feedbackGain=new G({context:this.context,gain:t.feedback,units:"normalRange"}),this.feedback=this._feedbackGain.gain,H(this,"feedback"),this.effectReturn.chain(this._feedbackGain,this.effectSend)}static getDefaults(){return Object.assign(Re.getDefaults(),{feedback:.125})}dispose(){return super.dispose(),this._feedbackGain.dispose(),this.feedback.dispose(),this}}class ds extends vo{constructor(){const t=N(ds.getDefaults(),arguments,["delayTime","feedback"]);super(t),this.name="FeedbackDelay",this._delayNode=new un({context:this.context,delayTime:t.delayTime,maxDelay:t.maxDelay}),this.delayTime=this._delayNode.delayTime,this.connectEffect(this._delayNode),H(this,"delayTime")}static getDefaults(){return Object.assign(vo.getDefaults(),{delayTime:.25,maxDelay:1})}dispose(){return super.dispose(),this._delayNode.dispose(),this.delayTime.dispose(),this}}class zi extends hn{constructor(){const t=N(zi.getDefaults(),arguments,["frequency","octaves","baseFrequency"]);super(t),this.name="Phaser",this._lfoL=new ae({context:this.context,frequency:t.frequency,min:0,max:1}),this._lfoR=new ae({context:this.context,frequency:t.frequency,min:0,max:1,phase:180}),this._baseFrequency=this.toFrequency(t.baseFrequency),this._octaves=t.octaves,this.Q=new Z({context:this.context,value:t.Q,units:"positive"}),this._filtersL=this._makeFilters(t.stages,this._lfoL),this._filtersR=this._makeFilters(t.stages,this._lfoR),this.frequency=this._lfoL.frequency,this.frequency.value=t.frequency,this.connectEffectLeft(...this._filtersL),this.connectEffectRight(...this._filtersR),this._lfoL.frequency.connect(this._lfoR.frequency),this.baseFrequency=t.baseFrequency,this.octaves=t.octaves,this._lfoL.start(),this._lfoR.start(),H(this,["frequency","Q"])}static getDefaults(){return Object.assign(hn.getDefaults(),{frequency:.5,octaves:3,stages:10,Q:10,baseFrequency:350})}_makeFilters(t,e){const n=[];for(let s=0;s<t;s++){const i=this.context.createBiquadFilter();i.type="allpass",this.Q.connect(i.Q),e.connect(i.frequency),n.push(i)}return n}get octaves(){return this._octaves}set octaves(t){this._octaves=t;const e=this._baseFrequency*Math.pow(2,t);this._lfoL.max=e,this._lfoR.max=e}get baseFrequency(){return this._baseFrequency}set baseFrequency(t){this._baseFrequency=this.toFrequency(t),this._lfoL.min=this._baseFrequency,this._lfoR.min=this._baseFrequency,this.octaves=this._octaves}dispose(){return super.dispose(),this.Q.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._filtersL.forEach(t=>t.disconnect()),this._filtersR.forEach(t=>t.disconnect()),this.frequency.dispose(),this}}class zt extends Re{constructor(){const t=N(zt.getDefaults(),arguments,["decay"]);super(t),this.name="Reverb",this._convolver=this.context.createConvolver(),this.ready=Promise.resolve();const e=this.toSeconds(t.decay);Ot(e,.001),this._decay=e;const n=this.toSeconds(t.preDelay);Ot(n,0),this._preDelay=n,this.generate(),this.connectEffect(this._convolver)}static getDefaults(){return Object.assign(Re.getDefaults(),{decay:1.5,preDelay:.01})}get decay(){return this._decay}set decay(t){t=this.toSeconds(t),Ot(t,.001),this._decay=t,this.generate()}get preDelay(){return this._preDelay}set preDelay(t){t=this.toSeconds(t),Ot(t,0),this._preDelay=t,this.generate()}generate(){return mt(this,void 0,void 0,function*(){const t=this.ready,e=new Ts(2,this._decay+this._preDelay,this.context.sampleRate),n=new We({context:e}),s=new We({context:e}),i=new Wn({context:e});n.connect(i,0,0),s.connect(i,0,1);const r=new G({context:e}).toDestination();i.connect(r),n.start(0),s.start(0),r.gain.setValueAtTime(0,0),r.gain.setValueAtTime(1,this._preDelay),r.gain.exponentialApproachValueAtTime(0,this._preDelay,this.decay);const a=e.render();return this.ready=a.then(et),yield t,this._convolver.buffer=(yield a).get(),this})}dispose(){return super.dispose(),this._convolver.disconnect(),this}}class Ui extends hn{constructor(){const t=N(Ui.getDefaults(),arguments,["frequency","depth"]);super(t),this.name="Tremolo",this._lfoL=new ae({context:this.context,type:t.type,min:1,max:0}),this._lfoR=new ae({context:this.context,type:t.type,min:1,max:0}),this._amplitudeL=new G({context:this.context}),this._amplitudeR=new G({context:this.context}),this.frequency=new Z({context:this.context,value:t.frequency,units:"frequency"}),this.depth=new Z({context:this.context,value:t.depth,units:"normalRange"}),H(this,["frequency","depth"]),this.connectEffectLeft(this._amplitudeL),this.connectEffectRight(this._amplitudeR),this._lfoL.connect(this._amplitudeL.gain),this._lfoR.connect(this._amplitudeR.gain),this.frequency.fan(this._lfoL.frequency,this._lfoR.frequency),this.depth.fan(this._lfoR.amplitude,this._lfoL.amplitude),this.spread=t.spread}static getDefaults(){return Object.assign(hn.getDefaults(),{frequency:10,type:"sine",depth:.5,spread:180})}start(t){return this._lfoL.start(t),this._lfoR.start(t),this}stop(t){return this._lfoL.stop(t),this._lfoR.stop(t),this}sync(){return this._lfoL.sync(),this._lfoR.sync(),this.context.transport.syncSignal(this.frequency),this}unsync(){return this._lfoL.unsync(),this._lfoR.unsync(),this.context.transport.unsyncSignal(this.frequency),this}get type(){return this._lfoL.type}set type(t){this._lfoL.type=t,this._lfoR.type=t}get spread(){return this._lfoR.phase-this._lfoL.phase}set spread(t){this._lfoL.phase=90-t/2,this._lfoR.phase=t/2+90}dispose(){return super.dispose(),this._lfoL.dispose(),this._lfoR.dispose(),this._amplitudeL.dispose(),this._amplitudeR.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class ps extends Re{constructor(){const t=N(ps.getDefaults(),arguments,["frequency","depth"]);super(t),this.name="Vibrato",this._delayNode=new un({context:this.context,delayTime:0,maxDelay:t.maxDelay}),this._lfo=new ae({context:this.context,type:t.type,min:0,max:t.maxDelay,frequency:t.frequency,phase:-90}).start().connect(this._delayNode.delayTime),this.frequency=this._lfo.frequency,this.depth=this._lfo.amplitude,this.depth.value=t.depth,H(this,["frequency","depth"]),this.effectSend.chain(this._delayNode,this.effectReturn)}static getDefaults(){return Object.assign(Re.getDefaults(),{maxDelay:.005,frequency:5,depth:.1,type:"sine"})}get type(){return this._lfo.type}set type(t){this._lfo.type=t}dispose(){return super.dispose(),this._delayNode.dispose(),this._lfo.dispose(),this.frequency.dispose(),this.depth.dispose(),this}}class ji extends O{constructor(){const t=N(ji.getDefaults(),arguments,["type","size"]);super(t),this.name="Analyser",this._analysers=[],this._buffers=[],this.input=this.output=this._gain=new G({context:this.context}),this._split=new jn({context:this.context,channels:t.channels}),this.input.connect(this._split),Ot(t.channels,1);for(let e=0;e<t.channels;e++)this._analysers[e]=this.context.createAnalyser(),this._split.connect(this._analysers[e],e,0);this.size=t.size,this.type=t.type,this.smoothing=t.smoothing}static getDefaults(){return Object.assign(O.getDefaults(),{size:1024,smoothing:.8,type:"fft",channels:1})}getValue(){return this._analysers.forEach((t,e)=>{const n=this._buffers[e];this._type==="fft"?t.getFloatFrequencyData(n):this._type==="waveform"&&t.getFloatTimeDomainData(n)}),this.channels===1?this._buffers[0]:this._buffers}get size(){return this._analysers[0].frequencyBinCount}set size(t){this._analysers.forEach((e,n)=>{e.fftSize=t*2,this._buffers[n]=new Float32Array(t)})}get channels(){return this._analysers.length}get type(){return this._type}set type(t){z(t==="waveform"||t==="fft",`Analyser: invalid type: ${t}`),this._type=t}get smoothing(){return this._analysers[0].smoothingTimeConstant}set smoothing(t){this._analysers.forEach(e=>e.smoothingTimeConstant=t)}dispose(){return super.dispose(),this._analysers.forEach(t=>t.disconnect()),this._split.dispose(),this._gain.dispose(),this}}class En extends O{constructor(){super(N(En.getDefaults(),arguments)),this.name="MeterBase",this.input=this.output=this._analyser=new ji({context:this.context,size:256,type:"waveform"})}dispose(){return super.dispose(),this._analyser.dispose(),this}}class Wi extends En{constructor(){const t=N(Wi.getDefaults(),arguments,["size"]);super(t),this.name="FFT",this.normalRange=t.normalRange,this._analyser.type="fft",this.size=t.size}static getDefaults(){return Object.assign(O.getDefaults(),{normalRange:!1,size:1024,smoothing:.8})}getValue(){return this._analyser.getValue().map(e=>this.normalRange?Rr(e):e)}get size(){return this._analyser.size}set size(t){this._analyser.size=t}get smoothing(){return this._analyser.smoothing}set smoothing(t){this._analyser.smoothing=t}getFrequencyOfIndex(t){return z(0<=t&&t<this.size,`index must be greater than or equal to 0 and less than ${this.size}`),t*this.context.sampleRate/(this.size*2)}}class $i extends En{constructor(){const t=N($i.getDefaults(),arguments,["size"]);super(t),this.name="Waveform",this._analyser.type="waveform",this.size=t.size}static getDefaults(){return Object.assign(En.getDefaults(),{size:1024})}getValue(){return this._analyser.getValue()}get size(){return this._analyser.size}set size(t){this._analyser.size=t}}class yt extends O{constructor(){const t=N(yt.getDefaults(),arguments,["solo"]);super(t),this.name="Solo",this.input=this.output=new G({context:this.context}),yt._allSolos.has(this.context)||yt._allSolos.set(this.context,new Set),yt._allSolos.get(this.context).add(this),this.solo=t.solo}static getDefaults(){return Object.assign(O.getDefaults(),{solo:!1})}get solo(){return this._isSoloed()}set solo(t){t?this._addSolo():this._removeSolo(),yt._allSolos.get(this.context).forEach(e=>e._updateSolo())}get muted(){return this.input.gain.value===0}_addSolo(){yt._soloed.has(this.context)||yt._soloed.set(this.context,new Set),yt._soloed.get(this.context).add(this)}_removeSolo(){yt._soloed.has(this.context)&&yt._soloed.get(this.context).delete(this)}_isSoloed(){return yt._soloed.has(this.context)&&yt._soloed.get(this.context).has(this)}_noSolos(){return!yt._soloed.has(this.context)||yt._soloed.has(this.context)&&yt._soloed.get(this.context).size===0}_updateSolo(){this._isSoloed()?this.input.gain.value=1:this._noSolos()?this.input.gain.value=1:this.input.gain.value=0}dispose(){return super.dispose(),yt._allSolos.get(this.context).delete(this),this._removeSolo(),this}}yt._allSolos=new Map;yt._soloed=new Map;class Gi extends O{constructor(){const t=N(Gi.getDefaults(),arguments,["pan","volume"]);super(t),this.name="PanVol",this._panner=this.input=new Vi({context:this.context,pan:t.pan,channelCount:t.channelCount}),this.pan=this._panner.pan,this._volume=this.output=new _n({context:this.context,volume:t.volume}),this.volume=this._volume.volume,this._panner.connect(this._volume),this.mute=t.mute,H(this,["pan","volume"])}static getDefaults(){return Object.assign(O.getDefaults(),{mute:!1,pan:0,volume:0,channelCount:1})}get mute(){return this._volume.mute}set mute(t){this._volume.mute=t}dispose(){return super.dispose(),this._panner.dispose(),this.pan.dispose(),this._volume.dispose(),this.volume.dispose(),this}}class Ee extends O{constructor(){const t=N(Ee.getDefaults(),arguments,["volume","pan"]);super(t),this.name="Channel",this._solo=this.input=new yt({solo:t.solo,context:this.context}),this._panVol=this.output=new Gi({context:this.context,pan:t.pan,volume:t.volume,mute:t.mute,channelCount:t.channelCount}),this.pan=this._panVol.pan,this.volume=this._panVol.volume,this._solo.connect(this._panVol),H(this,["pan","volume"])}static getDefaults(){return Object.assign(O.getDefaults(),{pan:0,volume:0,mute:!1,solo:!1,channelCount:1})}get solo(){return this._solo.solo}set solo(t){this._solo.solo=t}get muted(){return this._solo.muted||this.mute}get mute(){return this._panVol.mute}set mute(t){this._panVol.mute=t}_getBus(t){return Ee.buses.has(t)||Ee.buses.set(t,new G({context:this.context})),Ee.buses.get(t)}send(t,e=0){const n=this._getBus(t),s=new G({context:this.context,units:"decibels",gain:e});return this.connect(s),s.connect(n),s}receive(t){return this._getBus(t).connect(this),this}dispose(){return super.dispose(),this._panVol.dispose(),this.pan.dispose(),this.volume.dispose(),this._solo.dispose(),this}}Ee.buses=new Map;class Ce extends O{constructor(){const t=N(Ce.getDefaults(),arguments,["threshold","ratio"]);super(t),this.name="Compressor",this._compressor=this.context.createDynamicsCompressor(),this.input=this._compressor,this.output=this._compressor,this.threshold=new Y({minValue:this._compressor.threshold.minValue,maxValue:this._compressor.threshold.maxValue,context:this.context,convert:!1,param:this._compressor.threshold,units:"decibels",value:t.threshold}),this.attack=new Y({minValue:this._compressor.attack.minValue,maxValue:this._compressor.attack.maxValue,context:this.context,param:this._compressor.attack,units:"time",value:t.attack}),this.release=new Y({minValue:this._compressor.release.minValue,maxValue:this._compressor.release.maxValue,context:this.context,param:this._compressor.release,units:"time",value:t.release}),this.knee=new Y({minValue:this._compressor.knee.minValue,maxValue:this._compressor.knee.maxValue,context:this.context,convert:!1,param:this._compressor.knee,units:"decibels",value:t.knee}),this.ratio=new Y({minValue:this._compressor.ratio.minValue,maxValue:this._compressor.ratio.maxValue,context:this.context,convert:!1,param:this._compressor.ratio,units:"positive",value:t.ratio}),H(this,["knee","release","attack","ratio","threshold"])}static getDefaults(){return Object.assign(O.getDefaults(),{attack:.003,knee:30,ratio:12,release:.25,threshold:-24})}get reduction(){return this._compressor.reduction}dispose(){return super.dispose(),this._compressor.disconnect(),this.attack.dispose(),this.release.dispose(),this.threshold.dispose(),this.ratio.dispose(),this.knee.dispose(),this}}class Xi extends O{constructor(){const t=N(Xi.getDefaults(),arguments,["threshold"]);super(t),this.name="Limiter",this._compressor=this.input=this.output=new Ce({context:this.context,ratio:20,attack:.003,release:.01,threshold:t.threshold}),this.threshold=this._compressor.threshold,H(this,"threshold")}static getDefaults(){return Object.assign(O.getDefaults(),{threshold:-12})}get reduction(){return this._compressor.reduction}dispose(){return super.dispose(),this._compressor.dispose(),this.threshold.dispose(),this}}Mt().transport;function Tt(){return Mt().transport}Mt().destination;Mt().destination;function bo(){return Mt().destination}Mt().listener;Mt().draw;function xo(){return Mt().draw}Mt();function wo(o,t){const e=new Map,n=new qt(ie,{harmonicity:2.5,modulationIndex:8,oscillator:{type:"sine"},envelope:{attack:.01,decay:.5,sustain:.2,release:1},modulation:{type:"triangle"},modulationEnvelope:{attack:.01,decay:.3,sustain:0,release:.5}});e.set("piano",n);const s=new qt(hs,{maxPolyphony:16,vibratoAmount:.15,vibratoRate:5,voice0:{oscillator:{type:"fatsawtooth",spread:20},envelope:{attack:.5,decay:.2,sustain:.6,release:1.2}},voice1:{oscillator:{type:"fatsawtooth",spread:20},envelope:{attack:.6,decay:.2,sustain:.6,release:1.4}}});e.set("strings",s);const i=new ke({oscillator:{type:"square"},envelope:{attack:.02,decay:.2,sustain:.5,release:.4},filterEnvelope:{attack:.01,decay:.1,sustain:.5,release:.3,baseFrequency:200,octaves:2.5}});e.set("bass",i);const r=new qt(ie,{harmonicity:2,modulationIndex:5,oscillator:{type:"sine"},envelope:{attack:.05,decay:.2,sustain:.4,release:.6},modulation:{type:"square"},modulationEnvelope:{attack:.02,decay:.1,sustain:.3,release:.4}});e.set("synth",r);const a={noise:new Ni({noise:{type:"pink"},envelope:{attack:.005,decay:.1,sustain:0}}),membrane:new Un({pitchDecay:.08,octaves:6,envelope:{attack:.001,decay:.2,sustain:0,release:.2}}),metal:new Pi({frequency:200,envelope:{attack:.001,decay:.08,sustain:0,release:.08},harmonicity:5.1,modulationIndex:32,resonance:5e3,octaves:1.5})};e.set("drums",a);const c=new qt(Ri,{harmonicity:3,oscillator:{type:"square"},envelope:{attack:.01,decay:.1,sustain:.9,release:.3},modulation:{type:"square"},modulationEnvelope:{attack:.5,decay:.1,sustain:.9,release:.3}});e.set("organ",c);const l=new qt(ie,{harmonicity:10,modulationIndex:14,oscillator:{type:"sine"},envelope:{attack:.001,decay:2,sustain:0,release:2},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:1.5,sustain:0,release:1.5}});e.set("bells",l);const u=new on({attackNoise:1,dampening:4e3,resonance:.9});e.set("pluck",u);const h=new qt(hs,{maxPolyphony:16,vibratoAmount:.2,vibratoRate:3,voice0:{oscillator:{type:"sine"},envelope:{attack:1.2,decay:.5,sustain:.8,release:3}},voice1:{oscillator:{type:"triangle"},envelope:{attack:1.5,decay:.5,sustain:.8,release:3.5}}});e.set("pad",h);const d=new ke({oscillator:{type:"sawtooth"},envelope:{attack:.005,decay:.2,sustain:.6,release:.3},filterEnvelope:{attack:.01,decay:.15,sustain:.5,release:.2,baseFrequency:800,octaves:3},filter:{Q:6,type:"lowpass",rolloff:-24}});d.set({portamento:.05}),e.set("lead",d);const p=new qt(ie,{harmonicity:1,modulationIndex:4,oscillator:{type:"sawtooth"},envelope:{attack:.1,decay:.2,sustain:.7,release:.4},modulation:{type:"sine"},modulationEnvelope:{attack:.08,decay:.2,sustain:.6,release:.3}});e.set("brass",p);const f=new qt(ie,{harmonicity:2,modulationIndex:3.5,oscillator:{type:"sine"},envelope:{attack:.08,decay:.3,sustain:.6,release:.8},modulation:{type:"triangle"},modulationEnvelope:{attack:.06,decay:.2,sustain:.4,release:.5}});e.set("woodwind",f);const g=new qt(ie,{harmonicity:1.5,modulationIndex:4,oscillator:{type:"sine"},envelope:{attack:.001,decay:.5,sustain:0,release:.5},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:.3,sustain:0,release:.3}});e.set("marimba",g);const m=new on({attackNoise:.8,dampening:5e3,resonance:.97});e.set("harp",m);const y=new on({attackNoise:1.5,dampening:3500,resonance:.92});e.set("guitar",y);const T=new qt(ie,{harmonicity:7,modulationIndex:15,oscillator:{type:"sine"},envelope:{attack:.01,decay:.8,sustain:.2,release:1.5},modulation:{type:"sine"},modulationEnvelope:{attack:.01,decay:.5,sustain:.1,release:1}});e.set("sitar",T);const k=new qt(ie,{harmonicity:4,modulationIndex:2,oscillator:{type:"sine"},envelope:{attack:.001,decay:.6,sustain:0,release:.6},modulation:{type:"sine"},modulationEnvelope:{attack:.001,decay:.4,sustain:0,release:.4}});if(e.set("kalimba",k),o&&t)for(const[E,x]of e){const w=t.get(E);w&&o.connectInstrument(x,E,w)}else for(const[,E]of e)dt(E)?(E.noise.toDestination(),E.membrane.toDestination(),E.metal.toDestination()):E.toDestination();return e}function dt(o){return typeof o=="object"&&"noise"in o&&"membrane"in o&&"metal"in o}function zp(o){return o instanceof on}const Up={piano:0,bass:0,drums:0,pad:0,organ:0,strings:-.2,pluck:-.25,brass:-.3,marimba:-.15,synth:.15,bells:.3,woodwind:.25,harp:.35,lead:.1,guitar:-.1,sitar:.2,kalimba:-.2};class To{constructor(){_(this,"masterChannel");_(this,"masterCompressor");_(this,"masterReverb");_(this,"masterLimiter");_(this,"trackChannels",new Map);_(this,"perTrackEffects",new Map);_(this,"trackEffectNodes",new Map);this.masterLimiter=new Xi(-1),this.masterReverb=new zt({decay:3,wet:.3}),this.masterCompressor=new Ce({threshold:-18,ratio:3}),this.masterChannel=new Ee({volume:-3}),this.masterChannel.connect(this.masterCompressor),this.masterCompressor.connect(this.masterReverb),this.masterReverb.connect(this.masterLimiter),this.masterLimiter.toDestination()}connectInstrument(t,e,n){const s=new Ee({volume:0});s.pan.value=Up[e]??0,this.trackChannels.set(n,s);const i=[],r=new fe({frequency:2e4,type:"lowpass",rolloff:-12});i.push(r);const a={automationFilter:r};switch(e){case"piano":{const c=new pe({frequency:1.5,delayTime:3.5,depth:.7,wet:.15}).start();if(i.push(c),a.chorus=c,dt(t))break;t.connect(c),c.connect(r);break}case"strings":{if(dt(t))break;const c=new pe({frequency:.8,delayTime:3.5,depth:.5,wet:.1}).start(),l=new zt({decay:4,wet:.5});i.push(c,l),a.chorus=c,a.reverb=l,t.connect(c),c.connect(l),l.connect(r);break}case"bass":{const c=new Ce({threshold:-12,ratio:4,attack:.003,release:.1}),l=new fe({frequency:300,type:"lowpass",rolloff:-12});if(i.push(c,l),dt(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"synth":{const c=new ds({delayTime:"8n",feedback:.3,wet:.2});if(i.push(c),a.delay=c,dt(t))break;t.connect(c),c.connect(r);break}case"drums":{const c=new fe({frequency:60,type:"highpass"}),l=new Ce({threshold:-15,ratio:3,attack:.001,release:.05});i.push(c,l),dt(t)&&(t.noise.connect(c),t.membrane.connect(c),t.metal.connect(c),c.connect(l),l.connect(r));break}case"organ":{const c=new pe({frequency:4,delayTime:2.5,depth:.8,wet:.5}).start(),l=new Ui({frequency:5,depth:.6}).start();if(i.push(c,l),a.chorus=c,dt(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"bells":{const c=new zt({decay:5,wet:.6});if(i.push(c),a.reverb=c,dt(t))break;t.connect(c),c.connect(r);break}case"pluck":{const c=new pe({frequency:1.5,delayTime:3.5,depth:.4,wet:.15}).start(),l=new Ce({threshold:-15,ratio:3});if(i.push(c,l),a.chorus=c,dt(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"pad":{const c=new zi({frequency:.5,octaves:3,baseFrequency:350}),l=new zt({decay:6,wet:.7});if(i.push(c,l),a.reverb=l,dt(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"lead":{const c=new qi({distortion:.2,wet:.3}),l=new ps({frequency:5,depth:.1}),u=new ds({delayTime:"8n",feedback:.25,wet:.2});if(i.push(c,l,u),a.distortion=c,a.delay=u,dt(t))break;t.connect(c),c.connect(l),l.connect(u),u.connect(r);break}case"brass":{const c=new Ce({threshold:-15,ratio:3}),l=new zt({decay:1.5,wet:.3});if(i.push(c,l),a.reverb=l,dt(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"woodwind":{const c=new fe({frequency:1800,type:"bandpass",Q:1.5}),l=new zt({decay:2.5,wet:.4}),u=new pe({frequency:1,delayTime:3,depth:.3,wet:.15}).start();if(i.push(c,l,u),a.reverb=l,a.chorus=u,dt(t))break;t.connect(c),c.connect(l),l.connect(u),u.connect(r);break}case"marimba":{const c=new zt({decay:2,wet:.4});if(i.push(c),a.reverb=c,dt(t))break;t.connect(c),c.connect(r);break}case"harp":{const c=new zt({decay:4,wet:.5}),l=new pe({frequency:1,delayTime:3,depth:.3,wet:.2}).start();if(i.push(c,l),a.reverb=c,a.chorus=l,dt(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"guitar":{const c=new pe({frequency:1.2,delayTime:3,depth:.4,wet:.12}).start(),l=new zt({decay:1.5,wet:.25});if(i.push(c,l),a.chorus=c,a.reverb=l,dt(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"sitar":{const c=new ps({frequency:5.5,depth:.15}),l=new zt({decay:4,wet:.5});if(i.push(c,l),a.reverb=l,dt(t))break;t.connect(c),c.connect(l),l.connect(r);break}case"kalimba":{const c=new zt({decay:3,wet:.45});if(i.push(c),a.reverb=c,dt(t))break;t.connect(c),c.connect(r);break}default:{dt(t)?(t.noise.connect(r),t.membrane.connect(r),t.metal.connect(r)):t.connect(r);break}}return r.connect(s),this.perTrackEffects.set(n,i),this.trackEffectNodes.set(n,a),s.connect(this.masterChannel),s}setTrackVolume(t,e){const n=this.trackChannels.get(t);n&&(n.volume.value=e<=0?-1/0:20*Math.log10(e))}muteTrack(t,e){const n=this.trackChannels.get(t);n&&(n.mute=e)}getTrackChannel(t){return this.trackChannels.get(t)}setTrackParam(t,e,n){const s=this.trackChannels.get(t),i=this.trackEffectNodes.get(t);switch(e){case"volume":s&&s.volume.rampTo(n<=0?-60:20*Math.log10(n),.05);break;case"pan":s&&s.pan.rampTo(Math.max(-1,Math.min(1,n)),.05);break;case"filterCutoff":i!=null&&i.automationFilter&&i.automationFilter.frequency.rampTo(Math.max(20,Math.min(2e4,n)),.05);break;case"filterResonance":i!=null&&i.automationFilter&&i.automationFilter.Q.rampTo(Math.max(0,Math.min(20,n)),.05);break;case"reverbWet":i!=null&&i.reverb&&i.reverb.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"delayWet":i!=null&&i.delay&&i.delay.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"delayFeedback":i!=null&&i.delay&&i.delay.feedback.rampTo(Math.max(0,Math.min(.95,n)),.05);break;case"distortion":i!=null&&i.distortion&&(i.distortion.distortion=Math.max(0,Math.min(1,n)));break;case"chorusWet":i!=null&&i.chorus&&i.chorus.wet.rampTo(Math.max(0,Math.min(1,n)),.05);break;case"tempo":Tt().bpm.value=Math.max(20,Math.min(300,n));break}}dispose(){for(const[,t]of this.perTrackEffects)t.forEach(e=>e.dispose());for(const[,t]of this.trackChannels)t.dispose();this.perTrackEffects.clear(),this.trackChannels.clear(),this.trackEffectNodes.clear(),this.masterChannel.dispose(),this.masterCompressor.dispose(),this.masterReverb.dispose(),this.masterLimiter.dispose()}}class Co{constructor(t){_(this,"lanes",[]);_(this,"effects");this.effects=t}setLanes(t){this.lanes=t}applyAtBeat(t){for(const e of this.lanes){const n=this.evaluateLane(e,t);n!==void 0&&this.effects.setTrackParam(e.trackId,e.param,n)}}evaluateLane(t,e){const{points:n}=t;if(n.length===0||e<n[0].beat)return;if(e>=n[n.length-1].beat)return n[n.length-1].value;let s=0,i=n.length-1;for(;s<i-1;){const u=s+i>>1;n[u].beat<=e?s=u:i=u}const r=n[s],a=n[i],c=a.beat-r.beat;if(c<=0)return r.value;const l=(e-r.beat)/c;return this.interpolate(r.value,a.value,l,a.curve)}interpolate(t,e,n,s){switch(s){case"step":return t;case"linear":return t+(e-t)*n;case"exponential":{const i=Math.max(.001,t),r=Math.max(.001,e);return i*Math.pow(r/i,n)}case"smooth":{const i=n*n*(3-2*n);return t+(e-t)*i}default:return t+(e-t)*n}}}class jp{constructor(){_(this,"trackNotes",new Map);_(this,"trackPhrases",new Map)}setTrackNotes(t,e){const n=[...e].sort((s,i)=>s.startBeat-i.startBeat);this.trackNotes.set(t,n),this.trackPhrases.set(t,this.detectPhrases(n))}processNote(t,e,n){const s=t.startBeat-1;let i=t.velocity,r=t.duration,a=s;((n==null?void 0:n.phraseShaping)??!0)&&(i=this.applyPhraseShaping(t,i));const l=t.articulation??"normal",u=this.applyArticulation(l,i,r);i=u.velocity,r=u.duration;const h=(n==null?void 0:n.grooveTemplate)??"straight";a=this.applyGrooveTemplate(h,a,t,e),i=Math.max(1,Math.min(127,Math.round(i))),r=Math.max(.01,r),a=Math.max(0,a);let d;return((n==null?void 0:n.dynamicSynthesis)??!0)&&(d=this.computeSynthParams(i,e)),{time:a,velocity:i,duration:r,synthParams:d}}detectPhrases(t){if(t.length===0)return[];const e=[];let n=0;for(let s=1;s<t.length;s++){const i=t[s-1].startBeat+t[s-1].duration;t[s].startBeat-i>1&&(e.push({startIdx:n,endIdx:s,noteCount:s-n}),n=s)}return e.push({startIdx:n,endIdx:t.length,noteCount:t.length-n}),e}applyPhraseShaping(t,e){const n=this.trackPhrases.get(t.trackId),s=this.trackNotes.get(t.trackId);if(!n||!s||n.length===0)return e;const i=s.findIndex(h=>h.startBeat===t.startBeat&&h.pitch===t.pitch);if(i===-1)return e;const r=n.find(h=>i>=h.startIdx&&i<h.endIdx);if(!r||r.noteCount<=1)return e;const a=(i-r.startIdx)/(r.noteCount-1),c=.6;let l;if(a<=c){const h=a/c;l=h*h}else{const h=(a-c)/(1-c);l=1-h*h*.6}const u=(l-.5)*.3;return e*(1+u)}applyArticulation(t,e,n){switch(t){case"staccato":return{velocity:e*1.1,duration:n*.3};case"legato":return{velocity:e*.95,duration:n*1.05};case"accent":return{velocity:e*1.2,duration:n};case"tenuto":return{velocity:e,duration:n*1.1};case"ghost":return{velocity:e*.3,duration:n};case"normal":default:return{velocity:e,duration:n}}}applyGrooveTemplate(t,e,n,s){switch(t){case"straight":return this.applyStraight(e,s);case"jazz-swing":return this.applyJazzSwing(e);case"funk":return this.applyFunk(e);case"rubato":return this.applyRubato(e,n);case"push":return this.applyPush(e,s);case"drag":return this.applyDrag(e,s);default:return this.applyStraight(e,s)}}applyStraight(t,e){const s={drums:.004,bass:.006,piano:.008,lead:.008,strings:.012,pad:.015,harp:.01,bells:.008,synth:.008,organ:.006,pluck:.008,brass:.01,woodwind:.01,marimba:.006,guitar:.008,sitar:.008,kalimba:.006}[e]??.008,i=(Math.random()*2-1)*s;return t+i}applyJazzSwing(t){const e=t%1;if(Math.abs(e-.5)<.05)return t+.055;const s=(Math.random()*2-1)*.006;return t+s}applyFunk(t){const e=t%4,n=t%1;if(Math.abs(e-1)<.05||Math.abs(e-3)<.05)return t-.015;const s=n*4%1;if(s>.1&&s<.9){const r=Math.random()*.02-.005;return t+r}const i=(Math.random()*2-1)*.005;return t+i}applyRubato(t,e){const n=this.trackPhrases.get(e.trackId),s=this.trackNotes.get(e.trackId);if(!n||!s)return t+(Math.random()*2-1)*.01;const i=s.findIndex(l=>l.startBeat===e.startBeat&&l.pitch===e.pitch);if(i===-1)return t;const r=n.find(l=>i>=l.startIdx&&i<l.endIdx);if(!r||r.noteCount<=1)return t;const a=(i-r.startIdx)/(r.noteCount-1),c=Math.sin(a*Math.PI*2)*.025;return t+c}applyPush(t,e){const s=(Math.random()*2-1)*.004;return t+-.016+s}applyDrag(t,e){const s=(Math.random()*2-1)*.004;return t+.016+s}computeSynthParams(t,e){if(!["piano","synth","bells","brass","woodwind","marimba","sitar","kalimba"].includes(e))return;let s;return t<40?s=3:t<=80?s=5+(t-40)/40*3:t<=100?s=8+(t-80)/20*2:s=10+(t-100)/27*4,{modulationIndex:s}}}const Wp=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function Vs(o){const t=Math.floor(o/12)-1;return`${Wp[o%12]}${t}`}class $p{constructor(){_(this,"instruments");_(this,"effects");_(this,"automationEngine");_(this,"expressionEngine");_(this,"beatCallbacks",[]);_(this,"noteCallbacks",[]);_(this,"scheduledEvents",[]);_(this,"beatEvent",null);_(this,"automationEvent",null);_(this,"loopStartBeat",null);_(this,"loopEndBeat",null);_(this,"lastScheduledTime",-1);_(this,"scheduleOffset",0);this.effects=new To,this.automationEngine=new Co(this.effects),this.expressionEngine=new jp,this.instruments=wo()}scheduleComposition(t){this.clearScheduled();const{tempo:e}=t.metadata;Tt().bpm.value=e,this.disposeInstruments(),this.effects.dispose(),this.effects=new To,this.automationEngine=new Co(this.effects);const n=new Map;for(const s of t.tracks)n.has(s.instrument)||n.set(s.instrument,s.id);this.instruments=wo(this.effects,n);for(const s of t.tracks)this.effects.setTrackVolume(s.id,s.volume??.8),this.effects.muteTrack(s.id,s.muted??!1);for(const s of t.tracks){if(s.muted)continue;const i=this.instruments.get(s.instrument);if(!i)continue;this.expressionEngine.setTrackNotes(s.id,s.notes);const r=[...s.notes].sort((a,c)=>a.startBeat-c.startBeat);this.lastScheduledTime=-1,this.scheduleOffset=0;for(const a of r)this.scheduleNote(a,i,s.instrument,s.volume??.8,s.expression)}this.beatEvent=Tt().scheduleRepeat(s=>{const r=Tt().position.split(":"),a=parseFloat(r[0])*4+parseFloat(r[1])+parseFloat(r[2])/4;xo().schedule(()=>{this.beatCallbacks.forEach(c=>c(a+1))},s)},"4n"),this.automationEngine.setLanes(t.automation??[]),this.automationEvent=Tt().scheduleRepeat(()=>{const i=Tt().position.split(":"),r=parseFloat(i[0])*4+parseFloat(i[1])+parseFloat(i[2])/4;this.automationEngine.applyAtBeat(r+1)},"16n")}scheduleNote(t,e,n,s,i){const r=this.expressionEngine.processNote(t,n,i),a=r.time,c=r.velocity,l=`0:${r.duration}:0`;n==="drums"&&(a<=this.lastScheduledTime?this.scheduleOffset+=.001:this.scheduleOffset=0,this.lastScheduledTime=a);const h=`0:${a+(n==="drums"?this.scheduleOffset:0)}:0`,d=Tt().schedule(p=>{var f;xo().schedule(()=>{this.noteCallbacks.forEach(g=>g(t))},p);try{if(n==="drums"&&dt(e)){const g=c/127*s;if(t.pitch<=40)e.membrane.triggerAttackRelease(Vs(t.pitch),l,p,g);else if(t.pitch<=53){const m=t.pitch<=45?l:"0:0.08:0";e.noise.triggerAttackRelease(m,p,g)}else{const m=Ep(t.pitch,"midi").toFrequency(),T=t.pitch===46||t.pitch>=49?l:"0:0.05:0";e.metal.triggerAttackRelease(m,T,p,g)}}else if(zp(e))e.triggerAttack(Vs(t.pitch),p);else if(!dt(e)){if(((f=r.synthParams)==null?void 0:f.modulationIndex)!==void 0)try{e.set({modulationIndex:r.synthParams.modulationIndex})}catch{}e.triggerAttackRelease(Vs(t.pitch),l,p,c/127*s)}}catch{}},h);this.scheduledEvents.push(d)}clearScheduled(){for(const t of this.scheduledEvents)Tt().clear(t);this.scheduledEvents=[],this.beatEvent!==null&&(Tt().clear(this.beatEvent),this.beatEvent=null),this.automationEvent!==null&&(Tt().clear(this.automationEvent),this.automationEvent=null)}disposeInstruments(){this.instruments.forEach(t=>{dt(t)?(t.noise.dispose(),t.membrane.dispose(),t.metal.dispose()):t.dispose()})}seekToBeat(t){const e=Math.max(0,t-1),n=Math.floor(e/4),s=e-n*4;Tt().position=`${n}:${s}:0`}getCurrentBeat(){const e=Tt().position.split(":");return parseFloat(e[0])*4+parseFloat(e[1])+parseFloat(e[2])/4+1}play(){if(this.loopStartBeat!==null&&this.loopEndBeat!==null){const t=this.getCurrentBeat();(t<this.loopStartBeat||t>=this.loopEndBeat)&&this.seekToBeat(this.loopStartBeat)}Tt().start()}pause(){Tt().pause()}stop(){Tt().stop(),Tt().position=0}onBeat(t){this.beatCallbacks.push(t)}onNote(t){this.noteCallbacks.push(t)}setLoop(t,e){const n=Tt();if(t===null||e===null){n.loop=!1,this.loopStartBeat=null,this.loopEndBeat=null;return}this.loopStartBeat=t,this.loopEndBeat=e;const s=Math.max(0,t-1),i=Math.max(0,e-1),r=Math.floor(s/4),a=s-r*4,c=Math.floor(i/4),l=i-c*4;n.loopStart=`${r}:${a}:0`,n.loopEnd=`${c}:${l}:0`,n.loop=!0}setSoloTracks(t,e,n){for(const s of e){const i=n.has(s)||t.size>0&&!t.has(s);this.effects.muteTrack(s,i)}}destroy(){this.stop(),this.clearScheduled(),this.disposeInstruments(),this.effects.dispose(),this.beatCallbacks=[],this.noteCallbacks=[]}}const Gp=[[0,100],[100,200],[200,400],[400,800],[800,1600],[1600,3200],[3200,6400],[6400,2e4]],qs=1024,Je=8,Xp=15;class Hp{constructor(){_(this,"fft");_(this,"waveform");_(this,"prevSpectrum");_(this,"fluxHistory",[]);_(this,"fluxThreshold",0);_(this,"prevBandEnergy",new Array(Je).fill(0));_(this,"bandFluxHistory",Array.from({length:Je},()=>[]));_(this,"smoothedRms",0);this.fft=new Wi(qs),this.waveform=new $i(256),bo().connect(this.fft),bo().connect(this.waveform),this.prevSpectrum=new Float32Array(qs)}analyze(){const t=this.fft.getValue(),e=this.waveform.getValue(),s=Mt().sampleRate/qs,i=new Float32Array(t.length);for(let P=0;P<t.length;P++){const Q=Math.pow(10,t[P]/20);i[P]=Q*Q}let r=0,a=0,c=0,l=0,u=0;for(let P=0;P<t.length;P++){const Q=P*s,ut=i[P];Q<250?r+=ut:Q<2e3?a+=ut:c+=ut,l+=ut,u+=Q*ut}const h=Math.min(1,Math.sqrt(r)*4),d=Math.min(1,Math.sqrt(a)*3),p=Math.min(1,Math.sqrt(c)*5),f=new Array(Je).fill(0),g=[6,5,4,3.5,3,4,5,6];for(let P=0;P<Je;P++){const[Q,ut]=Gp[P];let X=0;for(let J=0;J<t.length;J++){const _t=J*s;_t>=Q&&_t<ut&&(X+=i[J])}f[P]=Math.min(1,Math.sqrt(X)*g[P])}const m=new Array(Je).fill(!1);for(let P=0;P<Je;P++){const Q=Math.max(0,f[P]-this.prevBandEnergy[P]);this.bandFluxHistory[P].push(Q),this.bandFluxHistory[P].length>Xp&&this.bandFluxHistory[P].shift();const X=this.bandFluxHistory[P].reduce((J,_t)=>J+_t,0)/this.bandFluxHistory[P].length*1.5+.02;m[P]=Q>X,this.prevBandEnergy[P]=f[P]}let y=0,T=0;for(let P=0;P<e.length;P++){const Q=e[P];y+=Q*Q,T=Math.max(T,Math.abs(Q))}const k=Math.min(1,Math.sqrt(y/e.length)*3),E=Math.min(1,T);k>this.smoothedRms?this.smoothedRms=this.smoothedRms+(k-this.smoothedRms)*.5:this.smoothedRms=this.smoothedRms+(k-this.smoothedRms)*.02;const x=this.smoothedRms,w=l>1e-4?u/l:1e3,C=Math.min(1,Math.max(0,(w-100)/8e3));let v=0,M=0,A=0;for(let P=1;P<t.length;P++){const Q=Math.max(i[P],1e-12);v+=Math.log(Q),M+=Q,A++}let S=0;if(A>0&&M>1e-12){const P=Math.exp(v/A),Q=M/A;S=Math.min(1,P/Q)}let b=0;const I=l*.85;let R=t.length-1;for(let P=0;P<t.length;P++)if(b+=i[P],b>=I){R=P;break}const F=Math.min(1,R/(t.length-1));let D=0;for(let P=0;P<t.length;P++){const Q=t[P]-this.prevSpectrum[P];Q>0&&(D+=Q)}this.prevSpectrum.set(t),this.fluxHistory.push(D),this.fluxHistory.length>30&&this.fluxHistory.shift();const L=this.fluxHistory.reduce((P,Q)=>P+Q,0)/this.fluxHistory.length;this.fluxThreshold=L*1.5+10;const U=D>this.fluxThreshold&&D>20,q=U?Math.min(1,(D-this.fluxThreshold)/(this.fluxThreshold+1)):0,W=Math.min(1,D/500);return{bass:h,mid:d,high:p,rms:x,peak:E,isBeat:U,beatStrength:q,spectralCentroid:C,bands:f,bandOnsets:m,spectralFlatness:S,spectralRolloff:F,spectralFlux:W}}dispose(){this.fft.dispose(),this.waveform.dispose()}}const ko={julia:"Julia",mandelbrot:"Mandelbrot","domain-warp":"Warp",voronoi:"Voronoi","flow-field":"Flow",kaleidoscope:"Kaleid","reaction-diffusion":"R-D"};function Yp(o,t){o.innerHTML="";const e=document.createElement("style");e.textContent=`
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
  `,document.head.appendChild(e);const n=document.createElement("button");n.textContent="Start Audio",n.addEventListener("click",async()=>{await bp(),n.textContent="Audio Ready",n.disabled=!0}),o.appendChild(n);const s=document.createElement("button");s.textContent="Play",s.addEventListener("click",()=>{t.onPlayPause(),s.textContent=t.isPlaying()?"Pause":"Play"}),o.appendChild(s);const i=document.createElement("button");i.textContent="Stop",i.addEventListener("click",()=>{t.onStop(),s.textContent="Play"}),o.appendChild(i);const r=document.createElement("span");r.className="controls-separator",o.appendChild(r);const a=document.createElement("button");a.textContent="Julia";const c=()=>{const v=t.getCurrentMode();a.textContent=ko[v]??v,a.style.boxShadow="inset 0 0 10px rgba(65, 105, 225, 0.1)"};c(),a.addEventListener("click",()=>{t.onCycleMode(),c()}),o.appendChild(a);const l=document.createElement("span");l.className="controls-separator",o.appendChild(l);const u=document.createElement("span");u.className="library-wrapper";const h=document.createElement("button");h.textContent="Library";const d=document.createElement("div");d.className="library-dropdown",d.style.display="none";const p=document.createElement("div");p.className="library-save-section";const f=document.createElement("input");f.type="text",f.placeholder="Composition name...";const g=document.createElement("button");g.textContent="Save",g.addEventListener("click",()=>{const v=f.value.trim();v&&(t.onSave(v),f.value="")}),f.addEventListener("keydown",v=>{v.key==="Enter"&&g.click()}),p.appendChild(f),p.appendChild(g),d.appendChild(p);const m=document.createElement("div");m.className="library-list",d.appendChild(m);let y=[];function T(){if(m.innerHTML="",y.length===0){const v=document.createElement("div");v.className="library-empty",v.textContent="No saved compositions",m.appendChild(v);return}for(const v of y){const M=document.createElement("div");M.className="library-item";const A=document.createElement("div");A.className="library-item-info";const S=document.createElement("div");S.className="library-item-name",S.textContent=v.name;const b=document.createElement("div");b.className="library-item-meta",b.textContent=`${v.key.root} ${v.key.mode} · ${v.tempo} bpm · ${v.trackCount} tracks`,A.appendChild(S),A.appendChild(b);const I=document.createElement("div");I.className="library-item-actions";const R=document.createElement("button");R.textContent="Load",R.addEventListener("click",()=>{t.onLoad(v.name),d.style.display="none"});const F=document.createElement("button");F.textContent="Delete";let D=null;F.addEventListener("click",()=>{F.classList.contains("confirm-delete")?(t.onDelete(v.name),D&&clearTimeout(D)):(F.textContent="Sure?",F.classList.add("confirm-delete"),D=setTimeout(()=>{F.textContent="Delete",F.classList.remove("confirm-delete"),D=null},3e3))}),I.appendChild(R),I.appendChild(F),M.appendChild(A),M.appendChild(I),m.appendChild(M)}}T(),h.addEventListener("click",()=>{d.style.display!=="none"?d.style.display="none":(t.onListCompositions(),d.style.display="flex")}),document.addEventListener("mousedown",v=>{d.style.display!=="none"&&!u.contains(v.target)&&(d.style.display="none")}),u.appendChild(h),u.appendChild(d),o.appendChild(u);const k=document.createElement("span");k.className="controls-separator",o.appendChild(k);const E=document.createElement("button");E.textContent="Editor",E.addEventListener("click",()=>{var v;(v=t.onEditorOpen)==null||v.call(t)}),o.appendChild(E);const x=document.createElement("span");x.className="status-label";const w=document.createElement("span");w.className="status-dot",w.id="ws-status-dot",x.appendChild(w);const C=document.createElement("span");return C.textContent="Disconnected",C.id="ws-status-label",x.appendChild(C),o.appendChild(x),{setConnected(v){w.className=v?"status-dot connected":"status-dot",C.textContent=v?"Connected":"Disconnected"},updatePlayButton(v){s.textContent=v?"Pause":"Play"},updateCompositionList(v){y=v,T()},updateMode(v){a.textContent=ko[v]??v,a.style.boxShadow="inset 0 0 10px rgba(65, 105, 225, 0.1)"}}}class Qp{constructor(){_(this,"container");_(this,"avatarElements",new Map);_(this,"visuals",{avatars:[],fractalInfluences:[]});_(this,"composition",null);_(this,"currentBeat",0);_(this,"lastBeatInt",-1);_(this,"trackIntensities",new Map);_(this,"audioRms",0);_(this,"audioBeatFlash",0);this.container=document.createElement("div"),this.container.id="agent-layer",this.container.style.cssText="position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:4;overflow:hidden;",document.body.appendChild(this.container),this.injectStyles()}injectStyles(){const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t)}updateVisuals(t){this.visuals=t,this.reconcileDOM()}updateComposition(t){this.composition=t}updateBeat(t){this.currentBeat=t}applyAudioAnalysis(t){this.audioRms=t.rms,t.isBeat&&(this.audioBeatFlash=Math.max(this.audioBeatFlash,t.beatStrength))}reconcileDOM(){const t=new Set(this.visuals.avatars.map(e=>e.trackId));for(const[e,n]of this.avatarElements)t.has(e)||(n.remove(),this.avatarElements.delete(e),this.trackIntensities.delete(e));for(const e of this.visuals.avatars){let n=this.avatarElements.get(e.trackId);n||(n=document.createElement("div"),n.className="agent-avatar",n.innerHTML='<div class="avatar-glow"></div><div class="avatar-svg"></div>',this.container.appendChild(n),this.avatarElements.set(e.trackId,n),this.trackIntensities.set(e.trackId,0)),this.updateAvatarElement(n,e)}}updateAvatarElement(t,e){var c;const n=e.position.x*100,s=e.position.y*100;t.style.left=`${n}%`,t.style.top=`${s}%`,t.style.transform=`translate(-50%, -50%) scale(${e.scale})`;const i=`hsl(${e.hueShift}, 80%, 70%)`;t.style.color=i;const r=t.querySelector(".avatar-svg");r&&(r.innerHTML=this.sanitizeSVG(e.svgContent));const a=t.querySelector(".avatar-glow");if(a&&(a.style.width="250px",a.style.height="250px",a.style.background=`radial-gradient(circle, ${i.replace("70%","50%")} 0%, transparent 70%)`),e.animation!=="none"&&e.animation!=="ripple"){let l;e.animation==="spin"?l="8s":e.animation==="orbit"?l="12s":e.animation==="pulse"?l=`${60/(((c=this.composition)==null?void 0:c.metadata.tempo)??120)}s`:l="4s",t.style.animation=`${e.animation} ${l} ease-in-out infinite`}else e.animation,t.style.animation="none"}sanitizeSVG(t){if(!t)return"";let e=t.replace(/<script[\s\S]*?<\/script>/gi,"");return e=e.replace(/\bon\w+\s*=\s*["'][^"']*["']/gi,""),e=e.replace(/javascript\s*:/gi,""),e}getTrackActivity(t){if(!this.composition)return{active:!1,avgVelocity:0,noteCount:0};const e=this.composition.tracks.find(r=>r.id===t);if(!e||e.muted)return{active:!1,avgVelocity:0,noteCount:0};const n=this.currentBeat;let s=0,i=0;for(const r of e.notes)n>=r.startBeat&&n<r.startBeat+r.duration&&(s+=r.velocity,i++);return i===0?{active:!1,avgVelocity:0,noteCount:0}:{active:!0,avgVelocity:s/i,noteCount:i}}deactivateAll(){for(const[t,e]of this.avatarElements){e.classList.remove("active"),e.style.filter="none";const n=e.querySelector(".avatar-glow");n&&(n.style.opacity="0")}this.trackIntensities.clear();for(const t of this.visuals.avatars)this.trackIntensities.set(t.trackId,0);this.audioBeatFlash=0,this.audioRms=0,this.currentBeat=0,this.lastBeatInt=-1}tick(){const t={juliaCDelta:[0,0],colorShiftDelta:0,zoomMultiplier:1},e=Math.floor(this.currentBeat),n=e>this.lastBeatInt;this.lastBeatInt=e;for(const s of this.visuals.avatars){const i=this.getTrackActivity(s.trackId),r=this.trackIntensities.get(s.trackId)??0;let a=0;i.active&&(a=i.avgVelocity/127*Math.min(1,.5+i.noteCount*.15));const c=r+(a-r)*.08;this.trackIntensities.set(s.trackId,c);const l=this.avatarElements.get(s.trackId);if(l){const h=c*(1+this.audioRms*.5),d=h>.05;l.classList.toggle("active",d);const p=l.querySelector(".avatar-glow");p&&(p.style.opacity=String(Math.min(1,h*.6+this.audioBeatFlash*.3)));const f=`hsl(${s.hueShift}, 80%, 60%)`,g=Math.round((h+this.audioBeatFlash*.5)*20);if(l.style.filter=h>.05?`drop-shadow(0 0 ${g}px ${f})`:"none",n&&s.animation==="ripple"&&c>.05){const m=document.createElement("div");m.className="ripple-effect",l.appendChild(m),m.addEventListener("animationend",()=>m.remove())}}const u=this.visuals.fractalInfluences.find(h=>h.trackId===s.trackId);if(u&&c>.01){const h=c*u.intensity;t.juliaCDelta[0]+=u.juliaCOffset[0]*h,t.juliaCDelta[1]+=u.juliaCOffset[1]*h,t.colorShiftDelta+=u.colorShiftOffset*h,t.zoomMultiplier*=1+(u.zoomFactor-1)*h}}return this.audioBeatFlash*=.85,t}}const bn={cosmic:{texts:["ॐ","अद्वैत","माया","शक्ति","अहं ब्रह्मास्मि","तत् त्वम् असि","सत्-चित्-आनन्द"]},jazz:{texts:["GROOVE","Blue Note","SWING","Improv","Soul","Bebop","Vibe"],fontFamily:'"Georgia", serif'},electronic:{texts:["∞ LOOP","SYNTH","PULSE",">>> SIGNAL","DECODE","WAVEFORM","01001"],fontFamily:'"Courier New", monospace'},world:{texts:["RĀGA","Ritmo","Taal","ನಾದ","Mbira","音","Duende"]},"hip-hop":{texts:["FLOW","BARS","CYPHER","BEAT","REAL","GOLD","CROWN"],fontFamily:'"Impact", "Arial Black", sans-serif'},punk:{texts:["RAW","NOISE","DIY","REBEL","THRASH","BURN","LOUD"],fontFamily:'"Courier New", monospace'},gospel:{texts:["GLORY","Amen","GRACE","Hallelujah","LIGHT","Spirit","Praise"],fontFamily:'"Georgia", serif'},vaporwave:{texts:["ドリーム","美","リアル","感覚","永遠","カセット","夢"]},metal:{texts:["FORGE","STEEL","THUNDER","ABYSS","INFERNO","WRATH","VOID"],fontFamily:'"Impact", "Arial Black", sans-serif'},"dark-ambient":{texts:["Θ","Void","Silence","∞","Depth","Resonance","Eclipse"],fontFamily:'"Courier New", monospace'}},Zp={synthwave:"electronic",techno:"electronic","drum-and-bass":"electronic",rap:"hip-hop",trap:"hip-hop",blues:"jazz",soul:"jazz",garage:"punk","noise-rock":"punk",industrial:"metal",choir:"gospel",spiritual:"gospel","lo-fi":"vaporwave",chillwave:"vaporwave",folk:"world",raga:"world",latin:"world",drone:"dark-ambient",meditation:"dark-ambient",minimal:"dark-ambient",ambient:"cosmic",classical:"cosmic","new-age":"cosmic",downtempo:"cosmic",experimental:"cosmic",pop:"cosmic"};function Kp(o){for(const t of o)if(bn[t])return bn[t];for(const t of o){const e=Zp[t];if(e&&bn[e])return bn[e]}return bn.cosmic}class Jp{constructor(){_(this,"elements",[]);_(this,"composition",null);_(this,"currentBeat",0);_(this,"globalIntensity",0);_(this,"omIntensity",0);_(this,"brahmasmiGlow",0);_(this,"themeGlowColor",null);_(this,"themePrimaryColor",null);const t=document.getElementById("sanskrit-overlay");t&&(this.elements=Array.from(t.querySelectorAll(".sanskrit-text")))}updateComposition(t){this.composition=t}updateBeat(t){this.currentBeat=t}setTheme(t){const e=Io.get(t);if(!e)return;const n=Kp(e.suggestedGenres);for(let r=0;r<this.elements.length&&r<n.texts.length;r++)this.elements[r].textContent=n.texts[r],this.elements[r].style.fontFamily=n.fontFamily||"";let s=[1,1,1],i=0;for(const r of e.palette){const a=r.color[0]*.299+r.color[1]*.587+r.color[2]*.114;a>i&&(i=a,s=r.color)}this.themePrimaryColor=s,this.themeGlowColor=[...e.glowColor];for(const r of this.elements){const a=Math.round(s[0]*255),c=Math.round(s[1]*255),l=Math.round(s[2]*255);r.style.color=`rgb(${a}, ${c}, ${l})`}}tick(t){if(!this.composition||this.elements.length===0)return;const e=this.composition.tracks,n=this.currentBeat,s=this.composition.metadata.timeSignature.numerator;let i=0,r=0,a=0,c=!0;for(const g of e){if(g.muted)continue;a++;let m=0,y=0;for(const T of g.notes)n>=T.startBeat&&n<T.startBeat+T.duration&&(m+=T.velocity,y++);y>0?(r++,i+=m/y):c=!1}const l=r>0?i/r:0,u=r>0?l/127:0;this.globalIntensity+=(u-this.globalIntensity)*.08;const h=l/127;this.omIntensity+=(h-this.omIntensity)*.08;const d=this.elements[0];if(d){const g=.15+this.omIntensity*.85,m=n%s,T=(m<.2||s>=4&&Math.abs(m-2)<.2)&&this.omIntensity>.1?1.05:1;d.style.filter=`brightness(${g.toFixed(2)})`,d.style.setProperty("--beat-scale",String(T)),this.applyColorShadow(d,t,this.omIntensity*.8)}const p=a>1&&c?1:0;this.brahmasmiGlow+=(p-this.brahmasmiGlow)*.08;const f=this.elements[4];if(f){const g=this.brahmasmiGlow;if(g>.05){let m=255,y=215,T=0;this.themePrimaryColor&&(m=Math.round(this.themePrimaryColor[0]*255),y=Math.round(this.themePrimaryColor[1]*255),T=Math.round(this.themePrimaryColor[2]*255));const k=`0 0 30px rgba(${m}, ${y}, ${T}, ${(g*.6).toFixed(2)}), 0 0 60px rgba(${m}, ${y}, ${T}, ${(g*.3).toFixed(2)})`;f.style.textShadow=k}this.applyColorShadow(f,t,g*.5)}for(let g=1;g<this.elements.length;g++){if(g===4)continue;const m=this.elements[g];if(!m)continue;const y=.6+this.globalIntensity*.4;m.style.filter=`brightness(${y.toFixed(2)})`,this.applyColorShadow(m,t,this.globalIntensity*.3)}}applyColorShadow(t,e,n){if(n<.01)return;const i=`hsla(${((e*360%360+360)%360).toFixed(0)}, 70%, 55%, ${(n*.5).toFixed(2)})`;let r,a;if(this.themeGlowColor){const c=Math.round(this.themeGlowColor[0]*255),l=Math.round(this.themeGlowColor[1]*255),u=Math.round(this.themeGlowColor[2]*255);r=`rgba(${c}, ${l}, ${u}, 0.7)`,a=`rgba(${c}, ${l}, ${u}, ${(n*.25).toFixed(2)})`}else r="rgba(196, 164, 65, 0.7)",a=`rgba(65, 105, 225, ${(n*.25).toFixed(2)})`;t.style.textShadow=`0 0 20px ${i}, 0 0 50px ${r}, 0 0 80px ${a}`}}const tf={piano:"🎹",strings:"🎻",bass:"🎸",synth:"🎶",drums:"🥁"};class ef{constructor(){_(this,"panel");_(this,"toggleBtn");_(this,"trackList");_(this,"isOpen",!1);_(this,"muteCallbacks",[]);_(this,"volumeCallbacks",[]);_(this,"composition",null);this.injectStyles(),this.toggleBtn=document.createElement("button"),this.toggleBtn.id="mixer-toggle",this.toggleBtn.innerHTML="♫",this.toggleBtn.title="Toggle Mixer",this.toggleBtn.addEventListener("click",()=>this.toggle()),document.body.appendChild(this.toggleBtn),this.panel=document.createElement("div"),this.panel.id="mixer-panel";const t=document.createElement("div");t.className="mixer-header",t.textContent="Mixer",this.panel.appendChild(t),this.trackList=document.createElement("div"),this.trackList.className="mixer-tracks",this.panel.appendChild(this.trackList),document.body.appendChild(this.panel)}injectStyles(){const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t)}toggle(){this.isOpen=!this.isOpen,this.panel.classList.toggle("open",this.isOpen)}updateComposition(t){this.composition=t,this.rebuildTrackList(t.tracks)}rebuildTrackList(t){if(this.trackList.innerHTML="",t.length===0){const e=document.createElement("div");e.style.cssText="padding: 20px 16px; color: rgba(255,255,255,0.3); font-size: 0.8rem; text-align: center;",e.textContent="No tracks",this.trackList.appendChild(e);return}for(const e of t){const n=document.createElement("div");n.className="mixer-track",n.dataset.trackId=e.id;const s=document.createElement("div");s.className="mixer-track-icon",s.textContent=tf[e.instrument]??"🎵",n.appendChild(s);const i=document.createElement("div");i.className="mixer-track-info";const r=document.createElement("div");r.className="mixer-track-name",r.textContent=e.name,i.appendChild(r);const a=document.createElement("div");a.className="mixer-track-instrument",a.textContent=e.instrument,i.appendChild(a),n.appendChild(i);const c=document.createElement("div");c.className="mixer-track-controls";const l=document.createElement("button");l.className="mixer-mute-btn"+(e.muted?" muted":""),l.textContent="M",l.title=e.muted?"Unmute":"Mute",l.addEventListener("click",()=>{const h=!e.muted;this.muteCallbacks.forEach(d=>d(e.id,h))}),c.appendChild(l);const u=document.createElement("input");u.type="range",u.className="mixer-volume",u.min="0",u.max="1",u.step="0.01",u.value=String(e.volume),u.title=`Volume: ${Math.round(e.volume*100)}%`,u.addEventListener("input",()=>{const h=parseFloat(u.value);u.title=`Volume: ${Math.round(h*100)}%`,this.volumeCallbacks.forEach(d=>d(e.id,h))}),c.appendChild(u),n.appendChild(c),this.trackList.appendChild(n)}}onMuteChange(t){this.muteCallbacks.push(t)}onVolumeChange(t){this.volumeCallbacks.push(t)}}var nf=`precision highp float;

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
}`,sf=`attribute float a_index;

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
}`,of=`precision highp float;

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
}`;const rf=`
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`,Oe=128,Be=128,Yn=Oe*Be;class af{constructor(t){_(this,"gl");_(this,"initialized",!1);_(this,"fbos",[]);_(this,"textures",[]);_(this,"pingPong",0);_(this,"simProg",null);_(this,"renderProg",null);_(this,"quadBuffer",null);_(this,"indexBuffer",null);_(this,"spawnQueue",[]);_(this,"nextFreeSlot",0);_(this,"hasFloatTexture",!1);this.gl=t}init(){if(this.initialized)return;const t=this.gl,e=t.getExtension("OES_texture_float");this.hasFloatTexture=e!==null,this.hasFloatTexture&&t.getExtension("OES_texture_float_linear");const n=Oe,s=Be*2;for(let r=0;r<2;r++){const a=t.createTexture();if(t.bindTexture(t.TEXTURE_2D,a),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),this.hasFloatTexture){const u=new Float32Array(n*s*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,s,0,t.RGBA,t.FLOAT,u)}else{const u=new Uint8Array(n*s*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,s,0,t.RGBA,t.UNSIGNED_BYTE,u)}const c=t.createFramebuffer();if(t.bindFramebuffer(t.FRAMEBUFFER,c),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,a,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE&&(console.warn("[ParticleSystem] FBO incomplete with float textures, falling back to UNSIGNED_BYTE"),this.hasFloatTexture)){this.hasFloatTexture=!1;const u=new Uint8Array(n*s*4);t.bindTexture(t.TEXTURE_2D,a),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,s,0,t.RGBA,t.UNSIGNED_BYTE,u),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,a,0)}this.textures.push(a),this.fbos.push(c)}if(!this.hasFloatTexture&&this.textures.length===2){const r=this.textures[1];if(t.bindTexture(t.TEXTURE_2D,r),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE){const c=new Uint8Array(n*s*4);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,n,s,0,t.RGBA,t.UNSIGNED_BYTE,c)}}t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,null),this.simProg=this.compileProgram(rf,nf,["u_particles","u_resolution","u_dt","u_time","u_audioBass","u_audioEnergy","u_gravity","u_damping","u_turbulence","u_bands","u_bandsHigh"]),this.renderProg=this.compileProgram(sf,of,["u_particles","u_texSize","u_pointScale","u_baseColor","u_time"]),this.quadBuffer=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.quadBuffer),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW),this.indexBuffer=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.indexBuffer);const i=new Float32Array(Yn);for(let r=0;r<Yn;r++)i[r]=r;t.bufferData(t.ARRAY_BUFFER,i,t.STATIC_DRAW),t.bindBuffer(t.ARRAY_BUFFER,null),this.pingPong=0,this.nextFreeSlot=0,this.initialized=!0}createShader(t,e){const n=this.gl,s=n.createShader(t);if(n.shaderSource(s,e),n.compileShader(s),!n.getShaderParameter(s,n.COMPILE_STATUS)){const i=n.getShaderInfoLog(s);throw n.deleteShader(s),new Error(`[ParticleSystem] Shader compile error: ${i}`)}return s}compileProgram(t,e,n){const s=this.gl,i=this.createShader(s.VERTEX_SHADER,t),r=this.createShader(s.FRAGMENT_SHADER,e),a=s.createProgram();if(s.attachShader(a,i),s.attachShader(a,r),s.linkProgram(a),s.deleteShader(i),s.deleteShader(r),!s.getProgramParameter(a,s.LINK_STATUS)){const l=s.getProgramInfoLog(a);throw s.deleteProgram(a),new Error(`[ParticleSystem] Program link error: ${l}`)}const c={};for(const l of n)c[l]=s.getUniformLocation(a,l);return{program:a,uniforms:c}}spawn(t){this.spawnQueue.push(...t)}processSpawns(){if(this.spawnQueue.length===0||!this.initialized)return;const t=this.gl,e=this.pingPong,n=this.textures[e];t.bindTexture(t.TEXTURE_2D,n);for(const s of this.spawnQueue){const i=this.nextFreeSlot;this.nextFreeSlot=(this.nextFreeSlot+1)%Yn;const r=i%Oe,a=Math.floor(i/Oe);if(this.hasFloatTexture){const c=new Float32Array([s.x,s.y,s.vx,s.vy]);t.texSubImage2D(t.TEXTURE_2D,0,r,a,1,1,t.RGBA,t.FLOAT,c);const l=new Float32Array([s.life,s.life,s.instrumentIndex/17,s.size/20]);t.texSubImage2D(t.TEXTURE_2D,0,r,a+Be,1,1,t.RGBA,t.FLOAT,l)}else{const c=new Uint8Array([Math.round(s.x*255),Math.round(s.y*255),Math.round((s.vx+1)*.5*255),Math.round((s.vy+1)*.5*255)]);t.texSubImage2D(t.TEXTURE_2D,0,r,a,1,1,t.RGBA,t.UNSIGNED_BYTE,c);const l=new Uint8Array([Math.round(Math.min(1,s.life/5)*255),Math.round(Math.min(1,s.life/5)*255),Math.round(s.instrumentIndex/17*255),Math.round(Math.min(1,s.size/20)*255)]);t.texSubImage2D(t.TEXTURE_2D,0,r,a+Be,1,1,t.RGBA,t.UNSIGNED_BYTE,l)}}t.bindTexture(t.TEXTURE_2D,null),this.spawnQueue=[]}simulate(t,e,n,s,i,r){if(!this.initialized||!this.simProg)return;this.processSpawns();const a=this.gl,c=this.pingPong,l=1-this.pingPong,u=a.getParameter(a.FRAMEBUFFER_BINDING);a.bindFramebuffer(a.FRAMEBUFFER,this.fbos[l]),a.viewport(0,0,Oe,Be*2),a.useProgram(this.simProg.program),a.bindBuffer(a.ARRAY_BUFFER,this.quadBuffer);const h=a.getAttribLocation(this.simProg.program,"a_position");a.enableVertexAttribArray(h),a.vertexAttribPointer(h,2,a.FLOAT,!1,0,0),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,this.textures[c]);const d=this.simProg.uniforms;a.uniform1i(d.u_particles,0),a.uniform2f(d.u_resolution,Oe,Be*2),a.uniform1f(d.u_dt,Math.min(t,.05)),a.uniform1f(d.u_time,e),a.uniform1f(d.u_audioBass,n),a.uniform1f(d.u_audioEnergy,s),a.uniform2f(d.u_gravity,0,-.5),a.uniform1f(d.u_damping,.98),a.uniform1f(d.u_turbulence,i*.3),r&&r.length>=8?(a.uniform4f(d.u_bands,r[0],r[1],r[2],r[3]),a.uniform4f(d.u_bandsHigh,r[4],r[5],r[6],r[7])):(a.uniform4f(d.u_bands,n,n*.8,i*.5,i),a.uniform4f(d.u_bandsHigh,0,0,0,0)),a.disable(a.BLEND),a.drawArrays(a.TRIANGLES,0,6),this.pingPong=l,a.bindFramebuffer(a.FRAMEBUFFER,u)}render(t,e,n,s,i){if(!this.initialized||!this.renderProg)return;const r=this.gl,a=r.getParameter(r.BLEND),c=r.getParameter(r.BLEND_SRC_RGB),l=r.getParameter(r.BLEND_DST_RGB);r.bindFramebuffer(r.FRAMEBUFFER,t),r.viewport(0,0,e,n),r.useProgram(this.renderProg.program),r.bindBuffer(r.ARRAY_BUFFER,this.indexBuffer);const u=r.getAttribLocation(this.renderProg.program,"a_index");r.enableVertexAttribArray(u),r.vertexAttribPointer(u,1,r.FLOAT,!1,0,0),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,this.textures[this.pingPong]);const h=this.renderProg.uniforms;r.uniform1i(h.u_particles,0),r.uniform2f(h.u_texSize,Oe,Be),r.uniform1f(h.u_pointScale,Math.min(e,n)/400),r.uniform3f(h.u_baseColor,i[0],i[1],i[2]),r.uniform1f(h.u_time,s),r.enable(r.BLEND),r.blendFunc(r.SRC_ALPHA,r.ONE),r.drawArrays(r.POINTS,0,Yn),a?(r.enable(r.BLEND),r.blendFunc(c,l)):r.disable(r.BLEND),r.disableVertexAttribArray(u)}destroy(){if(!this.initialized)return;const t=this.gl;for(const e of this.fbos)t.deleteFramebuffer(e);for(const e of this.textures)t.deleteTexture(e);this.quadBuffer&&t.deleteBuffer(this.quadBuffer),this.indexBuffer&&t.deleteBuffer(this.indexBuffer),this.simProg&&t.deleteProgram(this.simProg.program),this.renderProg&&t.deleteProgram(this.renderProg.program),this.fbos=[],this.textures=[],this.quadBuffer=null,this.indexBuffer=null,this.simProg=null,this.renderProg=null,this.spawnQueue=[],this.initialized=!1}}const cf={piano:{spawnCount:15,life:2,size:[3,8],speed:.15,gravity:.02,damping:.985,color:[1,.95,.8],colorVariance:.1,shape:"diamond",trail:.3},strings:{spawnCount:8,life:4,size:[2,5],speed:.06,gravity:0,damping:.995,color:[.7,.4,.9],colorVariance:.15,shape:"circle",trail:.8},bass:{spawnCount:8,life:1,size:[6,14],speed:.2,gravity:.08,damping:.96,color:[.2,.3,.9],colorVariance:.1,shape:"circle",trail:.1},synth:{spawnCount:25,life:2,size:[2,6],speed:.2,gravity:.01,damping:.98,color:[.3,.9,.8],colorVariance:.3,shape:"spark",trail:.4},drums:{spawnCount:40,life:.5,size:[2,8],speed:.4,gravity:.05,damping:.95,color:[1,.5,.2],colorVariance:.2,shape:"spark",trail:0},organ:{spawnCount:6,life:5,size:[4,10],speed:.03,gravity:0,damping:.998,color:[.9,.7,.4],colorVariance:.1,shape:"circle",trail:.5},bells:{spawnCount:10,life:3.5,size:[2,5],speed:.08,gravity:-.005,damping:.993,color:[.9,.95,1],colorVariance:.1,shape:"star",trail:.6},pluck:{spawnCount:15,life:1,size:[2,5],speed:.25,gravity:.03,damping:.97,color:[.4,.9,.3],colorVariance:.15,shape:"spark",trail:.2},pad:{spawnCount:6,life:5,size:[5,12],speed:.02,gravity:0,damping:.999,color:[.8,.5,.9],colorVariance:.2,shape:"circle",trail:.7},lead:{spawnCount:20,life:1.8,size:[2,6],speed:.22,gravity:.01,damping:.98,color:[1,.9,.3],colorVariance:.2,shape:"spark",trail:.7},brass:{spawnCount:12,life:2,size:[4,9],speed:.18,gravity:.02,damping:.985,color:[1,.8,.3],colorVariance:.1,shape:"circle",trail:.3},woodwind:{spawnCount:8,life:2.5,size:[2,5],speed:.08,gravity:-.003,damping:.99,color:[.3,.8,.6],colorVariance:.15,shape:"circle",trail:.4},marimba:{spawnCount:12,life:1.2,size:[3,7],speed:.2,gravity:.04,damping:.975,color:[.9,.65,.3],colorVariance:.1,shape:"diamond",trail:.2},harp:{spawnCount:8,life:3.5,size:[2,5],speed:.06,gravity:-.005,damping:.995,color:[.7,.8,1],colorVariance:.15,shape:"star",trail:.8},guitar:{spawnCount:14,life:1.8,size:[3,7],speed:.18,gravity:.025,damping:.98,color:[1,.6,.2],colorVariance:.15,shape:"spark",trail:.3},sitar:{spawnCount:12,life:2.5,size:[2,6],speed:.12,gravity:.01,damping:.99,color:[1,.75,.3],colorVariance:.2,shape:"spark",trail:.7},kalimba:{spawnCount:8,life:2,size:[2,4],speed:.1,gravity:-.002,damping:.99,color:[.4,.9,.95],colorVariance:.15,shape:"star",trail:.4}},lf=["piano","strings","bass","synth","drums","organ","bells","pluck","pad","lead","brass","woodwind","marimba","harp","guitar","sitar","kalimba"];class uf{constructor(){_(this,"pendingSpawns",[]);_(this,"trackInstruments",new Map)}updateTracks(t){this.trackInstruments.clear();for(const e of t)this.trackInstruments.set(e.id,e.instrument)}emitNote(t){const e=this.trackInstruments.get(t.trackId);if(!e)return;const n=cf[e],s=lf.indexOf(e),i=t.pitch/127*.8+.1,r=.3+Math.random()*.4,a=t.velocity/127;for(let c=0;c<n.spawnCount;c++){const l=Math.random()*Math.PI*2,u=n.speed*a*(.5+Math.random()*.5);this.pendingSpawns.push({x:i+(Math.random()-.5)*.05,y:r+(Math.random()-.5)*.05,vx:Math.cos(l)*u,vy:Math.sin(l)*u,life:n.life*(.7+Math.random()*.6),size:n.size[0]+Math.random()*(n.size[1]-n.size[0]),instrumentIndex:s,color:[Math.max(0,Math.min(1,n.color[0]+(Math.random()-.5)*n.colorVariance)),Math.max(0,Math.min(1,n.color[1]+(Math.random()-.5)*n.colorVariance)),Math.max(0,Math.min(1,n.color[2]+(Math.random()-.5)*n.colorVariance))]})}}drainSpawns(){const t=this.pendingSpawns;return this.pendingSpawns=[],t}}class hf{constructor(t){_(this,"container");_(this,"titleEl");_(this,"fillEl");_(this,"glowEl");_(this,"currentTimeEl");_(this,"totalTimeEl");_(this,"progressWrapper");_(this,"trackEl");_(this,"totalBeats",0);_(this,"totalSeconds",0);_(this,"tempo",120);_(this,"seekCallbacks",[]);_(this,"dragging",!1);this.container=t,this.injectStyles(),this.titleEl=document.createElement("div"),this.titleEl.className="np-title",t.appendChild(this.titleEl),this.progressWrapper=document.createElement("div"),this.progressWrapper.className="np-progress-wrapper";const e=document.createElement("div");e.className="np-times",this.currentTimeEl=document.createElement("span"),this.currentTimeEl.textContent="0:00",this.totalTimeEl=document.createElement("span"),this.totalTimeEl.textContent="0:00",e.appendChild(this.currentTimeEl),e.appendChild(this.totalTimeEl),this.trackEl=document.createElement("div"),this.trackEl.className="np-track",this.fillEl=document.createElement("div"),this.fillEl.className="np-fill",this.glowEl=document.createElement("div"),this.glowEl.className="np-glow",this.trackEl.appendChild(this.fillEl),this.trackEl.appendChild(this.glowEl),this.progressWrapper.appendChild(this.trackEl),this.progressWrapper.appendChild(e),t.appendChild(this.progressWrapper),this.setupSeekInteraction()}injectStyles(){const t=document.createElement("style");t.textContent=`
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
    `,document.head.appendChild(t)}setupSeekInteraction(){const t=e=>{if(this.totalBeats<=0)return;const n=this.trackEl.getBoundingClientRect(),i=Math.max(0,Math.min(1,(e.clientX-n.left)/n.width))*this.totalBeats+1;this.seekCallbacks.forEach(r=>r(i)),this.updateProgress(i)};this.progressWrapper.addEventListener("mousedown",e=>{this.dragging=!0,t(e)}),document.addEventListener("mousemove",e=>{this.dragging&&t(e)}),document.addEventListener("mouseup",()=>{this.dragging=!1})}formatTime(t){const e=Math.max(0,Math.floor(t)),n=Math.floor(e/60),s=e%60;return`${n}:${s.toString().padStart(2,"0")}`}setComposition(t){var s;const e=((s=t.metadata)==null?void 0:s.title)||`${t.metadata.key.root} ${t.metadata.key.mode}`;this.titleEl.textContent=e;let n=0;for(const i of t.tracks)for(const r of i.notes){const a=r.startBeat+r.duration;a>n&&(n=a)}if(t.sections)for(const i of t.sections)i.endBeat>n&&(n=i.endBeat);this.totalBeats=n,this.tempo=t.metadata.tempo,this.totalSeconds=this.totalBeats>0?this.totalBeats/this.tempo*60:0,this.totalTimeEl.textContent=this.formatTime(this.totalSeconds),this.container.classList.add("visible")}updateProgress(t){if(this.totalBeats<=0)return;const n=Math.max(0,Math.min(1,(t-1)/this.totalBeats))*100;this.fillEl.style.width=`${n}%`,this.glowEl.style.left=`${n}%`;const s=(t-1)/this.tempo*60;this.currentTimeEl.textContent=this.formatTime(s)}setPlaying(t){t?this.container.classList.add("playing"):this.container.classList.remove("playing")}onSeek(t){this.seekCallbacks.push(t)}}class df{constructor(){_(this,"current","viewer");_(this,"listeners",[]);this.current=this.parseHash(),window.addEventListener("hashchange",()=>{const t=this.parseHash();t!==this.current&&(this.current=t,this.listeners.forEach(e=>e(t)))})}parseHash(){return window.location.hash==="#/editor"?"editor":"viewer"}getRoute(){return this.current}navigate(t){window.location.hash=t==="editor"?"#/editor":"#/"}onChange(t){this.listeners.push(t)}}let Eo=!1;function pf(){if(Eo)return;Eo=!0;const o=document.createElement("style");o.textContent=`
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
  `,document.head.appendChild(o)}class ff{constructor(t,e){_(this,"container");_(this,"callbacks");_(this,"list",[]);_(this,"searchTerm","");_(this,"gridEl");_(this,"searchInput");_(this,"panelEl");this.container=t,this.callbacks=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const s=document.createElement("div");s.className="editor-panel-title",s.innerHTML='<span class="editor-panel-chevron">▼</span> Compositions',n.addEventListener("click",()=>this.toggle()),n.appendChild(s),this.panelEl.appendChild(n);const i=document.createElement("div");i.className="editor-panel-body",this.searchInput=document.createElement("input"),this.searchInput.className="editor-input browser-search",this.searchInput.type="text",this.searchInput.placeholder="Search compositions...",this.searchInput.addEventListener("input",()=>{this.searchTerm=this.searchInput.value.toLowerCase(),this.render()}),i.appendChild(this.searchInput),this.gridEl=document.createElement("div"),this.gridEl.className="browser-grid",i.appendChild(this.gridEl),this.panelEl.appendChild(i),this.container.appendChild(this.panelEl),this.render()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}isCollapsed(){return this.panelEl.classList.contains("collapsed")}updateList(t){this.list=t,this.render()}render(){this.gridEl.innerHTML="";const t=document.createElement("div");t.className="browser-card new-card",t.textContent="+ New Composition",t.addEventListener("click",()=>this.callbacks.onNew()),this.gridEl.appendChild(t);const e=this.list.filter(n=>n.name.toLowerCase().includes(this.searchTerm)||n.title.toLowerCase().includes(this.searchTerm));for(const n of e){const s=document.createElement("div");s.className="browser-card";const i=document.createElement("div");i.className="browser-card-title",i.textContent=n.title||n.name,s.appendChild(i);const r=document.createElement("div");r.className="browser-card-meta",r.textContent=`${n.key.root} ${n.key.mode} · ${n.tempo} bpm · ${n.trackCount} tracks`,s.appendChild(r);const a=document.createElement("div");a.className="browser-card-actions";const c=document.createElement("button");c.className="editor-btn small primary",c.textContent="Load",c.addEventListener("click",h=>{h.stopPropagation(),this.callbacks.onLoad(n.name)}),a.appendChild(c);const l=document.createElement("button");l.className="editor-btn small danger",l.textContent="Delete";let u=null;l.addEventListener("click",h=>{h.stopPropagation(),l.textContent==="Sure?"?(this.callbacks.onDelete(n.name),u&&clearTimeout(u)):(l.textContent="Sure?",u=setTimeout(()=>{l.textContent="Delete",u=null},3e3))}),a.appendChild(l),s.appendChild(a),this.gridEl.appendChild(s)}}}const mf=["C","C#","D","D#","E","F","F#","G","G#","A","Bb","B"];class gf{constructor(t,e){_(this,"container");_(this,"send");_(this,"titleInput");_(this,"tempoInput");_(this,"rootSelect");_(this,"modeSelect");_(this,"tsNumInput");_(this,"tsDenInput");_(this,"panelEl");this.container=t,this.send=e,this.build()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}build(){this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const t=document.createElement("div");t.className="editor-panel-header";const e=document.createElement("div");e.className="editor-panel-title",e.innerHTML='<span class="editor-panel-chevron">▼</span> Metadata',t.addEventListener("click",()=>this.toggle()),t.appendChild(e),this.panelEl.appendChild(t);const n=document.createElement("div");n.className="editor-panel-body",this.titleInput=document.createElement("input"),this.titleInput.className="metadata-title-input",this.titleInput.style.width="100%",this.titleInput.style.marginBottom="10px",this.titleInput.placeholder="Composition Title",this.titleInput.addEventListener("change",()=>{this.send({type:"set_title",title:this.titleInput.value})}),n.appendChild(this.titleInput);const s=document.createElement("div");s.className="metadata-grid";const i=this.createField("Tempo (BPM)");this.tempoInput=document.createElement("input"),this.tempoInput.className="editor-input",this.tempoInput.type="number",this.tempoInput.min="20",this.tempoInput.max="300",this.tempoInput.addEventListener("change",()=>{const d=Math.max(20,Math.min(300,parseInt(this.tempoInput.value)||120));this.tempoInput.value=String(d),this.send({type:"set_tempo",bpm:d})}),i.appendChild(this.tempoInput),s.appendChild(i);const r=this.createField("Key"),a=document.createElement("div");a.style.display="flex",a.style.gap="6px",this.rootSelect=document.createElement("select"),this.rootSelect.className="editor-select";for(const d of mf){const p=document.createElement("option");p.value=d,p.textContent=d,this.rootSelect.appendChild(p)}this.rootSelect.addEventListener("change",()=>{this.send({type:"set_key",root:this.rootSelect.value,mode:this.modeSelect.value})}),this.modeSelect=document.createElement("select"),this.modeSelect.className="editor-select";for(const d of["major","minor"]){const p=document.createElement("option");p.value=d,p.textContent=d,this.modeSelect.appendChild(p)}this.modeSelect.addEventListener("change",()=>{this.send({type:"set_key",root:this.rootSelect.value,mode:this.modeSelect.value})}),a.appendChild(this.rootSelect),a.appendChild(this.modeSelect),r.appendChild(a),s.appendChild(r);const c=this.createField("Time Signature"),l=document.createElement("div");l.style.display="flex",l.style.alignItems="center",l.style.gap="4px",this.tsNumInput=document.createElement("input"),this.tsNumInput.className="editor-input",this.tsNumInput.type="number",this.tsNumInput.min="1",this.tsNumInput.max="16",this.tsNumInput.style.width="50px";const u=document.createElement("span");u.textContent="/",u.style.color="rgba(196, 164, 65, 0.4)",this.tsDenInput=document.createElement("input"),this.tsDenInput.className="editor-input",this.tsDenInput.type="number",this.tsDenInput.min="1",this.tsDenInput.max="16",this.tsDenInput.style.width="50px";const h=()=>{const d=parseInt(this.tsNumInput.value)||4,p=parseInt(this.tsDenInput.value)||4;this.send({type:"set_time_signature",numerator:d,denominator:p})};this.tsNumInput.addEventListener("change",h),this.tsDenInput.addEventListener("change",h),l.appendChild(this.tsNumInput),l.appendChild(u),l.appendChild(this.tsDenInput),c.appendChild(l),s.appendChild(c),n.appendChild(s),this.panelEl.appendChild(n),this.container.appendChild(this.panelEl)}createField(t){const e=document.createElement("div");e.className="metadata-field";const n=document.createElement("div");return n.className="metadata-label",n.textContent=t,e.appendChild(n),e}updateFromComposition(t){document.activeElement!==this.titleInput&&(this.titleInput.value=t.metadata.title),document.activeElement!==this.tempoInput&&(this.tempoInput.value=String(t.metadata.tempo)),document.activeElement!==this.rootSelect&&(this.rootSelect.value=t.metadata.key.root),document.activeElement!==this.modeSelect&&(this.modeSelect.value=t.metadata.key.mode),document.activeElement!==this.tsNumInput&&(this.tsNumInput.value=String(t.metadata.timeSignature.numerator)),document.activeElement!==this.tsDenInput&&(this.tsDenInput.value=String(t.metadata.timeSignature.denominator))}}const So=["piano","strings","bass","synth","drums","organ","bells","pluck","pad","lead","brass","woodwind","marimba","harp","guitar","sitar","kalimba"],_f={piano:"#c4a441",strings:"#8b5cf6",bass:"#3b82f6",synth:"#06b6d4",drums:"#ef4444",organ:"#f59e0b",bells:"#a3e635",pluck:"#22d3ee",pad:"#a855f7",lead:"#facc15",brass:"#f97316",woodwind:"#34d399",marimba:"#fb923c",harp:"#e879f9",guitar:"#84cc16",sitar:"#d97706",kalimba:"#2dd4bf"};class yf{constructor(t,e){_(this,"container");_(this,"send");_(this,"listEl");_(this,"panelEl");_(this,"selectedTrackId",null);_(this,"trackSelectListeners",[]);_(this,"soloChangeListeners",[]);_(this,"soloedTracks",new Set);_(this,"tracks",[]);this.container=t,this.send=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const s=document.createElement("div");s.className="editor-panel-title",s.innerHTML='<span class="editor-panel-chevron">▼</span> Tracks',n.addEventListener("click",()=>this.toggle());const i=document.createElement("div");i.className="editor-panel-header-actions";const r=document.createElement("button");r.className="editor-btn small primary",r.textContent="+ Add Track",r.addEventListener("click",c=>{c.stopPropagation(),this.showAddForm()}),i.appendChild(r),n.appendChild(s),n.appendChild(i),this.panelEl.appendChild(n);const a=document.createElement("div");a.className="editor-panel-body",this.listEl=document.createElement("div"),this.listEl.className="track-list",a.appendChild(this.listEl),this.panelEl.appendChild(a),this.container.appendChild(this.panelEl)}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}onTrackSelect(t){this.trackSelectListeners.push(t)}onSoloChange(t){this.soloChangeListeners.push(t)}getSoloedTracks(){return this.soloedTracks}getSelectedTrackId(){return this.selectedTrackId}updateFromComposition(t){this.tracks=t.tracks;const e=new Set(t.tracks.map(s=>s.id));let n=!1;for(const s of this.soloedTracks)e.has(s)||(this.soloedTracks.delete(s),n=!0);n&&this.soloChangeListeners.forEach(s=>s(this.soloedTracks)),this.render()}render(){if(this.listEl.innerHTML="",this.tracks.length===0){const t=document.createElement("div");t.style.cssText="text-align: center; padding: 16px; color: rgba(196,164,65,0.3); font-size: 12px;",t.textContent="No tracks yet",this.listEl.appendChild(t);return}for(const t of this.tracks){const e=document.createElement("div");e.className="track-item"+(t.id===this.selectedTrackId?" selected":""),e.addEventListener("click",()=>{this.selectedTrackId=t.id===this.selectedTrackId?null:t.id,this.render(),this.trackSelectListeners.forEach(m=>m(this.selectedTrackId))});const n=document.createElement("div");n.className="track-color",n.style.background=_f[t.instrument]||"#666",e.appendChild(n);const s=document.createElement("div");s.className="track-info";const i=document.createElement("div");i.className="track-name",i.textContent=t.name;const r=document.createElement("div");r.className="track-meta",r.textContent=t.instrument,s.appendChild(i),s.appendChild(r),e.appendChild(s);const a=document.createElement("span");a.className="note-badge",a.textContent=`${t.notes.length} notes`,e.appendChild(a);const c=document.createElement("div");c.className="track-actions";const l=document.createElement("select");l.className="editor-select",l.style.fontSize="10px",l.style.padding="2px 4px";for(const m of So){const y=document.createElement("option");y.value=m,y.textContent=m,m===t.instrument&&(y.selected=!0),l.appendChild(y)}l.addEventListener("click",m=>m.stopPropagation()),l.addEventListener("change",m=>{m.stopPropagation(),this.send({type:"change_instrument",trackId:t.id,instrument:l.value})}),c.appendChild(l);const u=this.soloedTracks.has(t.id),h=document.createElement("button");h.className="editor-btn small",h.textContent="S",h.style.opacity=u?"1":"0.4",h.style.color=u?"rgba(218,165,32,0.95)":"",h.style.fontWeight=u?"700":"",h.title=u?"Unsolo":"Solo",h.addEventListener("click",m=>{m.stopPropagation(),this.soloedTracks.has(t.id)?this.soloedTracks.delete(t.id):this.soloedTracks.add(t.id),this.soloChangeListeners.forEach(y=>y(this.soloedTracks)),this.render()}),c.appendChild(h);const d=document.createElement("button");d.className="editor-btn small",d.textContent=(t.muted,"M"),d.style.opacity=t.muted?"1":"0.4",d.style.color=t.muted?"rgba(200,60,60,0.9)":"",d.title=t.muted?"Unmute":"Mute",d.addEventListener("click",m=>{m.stopPropagation(),this.send({type:"mute_track",trackId:t.id,muted:!t.muted})}),c.appendChild(d);const p=document.createElement("button");p.className="editor-btn small",p.textContent="Clear",p.addEventListener("click",m=>{m.stopPropagation(),this.send({type:"clear_track",trackId:t.id})}),c.appendChild(p);const f=document.createElement("button");f.className="editor-btn small danger",f.textContent="Del";let g=null;f.addEventListener("click",m=>{m.stopPropagation(),f.textContent==="Sure?"?(this.send({type:"delete_track",trackId:t.id}),t.id===this.selectedTrackId&&(this.selectedTrackId=null,this.trackSelectListeners.forEach(y=>y(null))),g&&clearTimeout(g)):(f.textContent="Sure?",g=setTimeout(()=>{f.textContent="Del",g=null},3e3))}),c.appendChild(f),e.appendChild(c),this.listEl.appendChild(e)}}showAddForm(){if(this.listEl.querySelector(".add-track-form"))return;const t=document.createElement("div");t.className="track-item add-track-form",t.style.flexDirection="column",t.style.alignItems="stretch",t.style.gap="8px",t.style.padding="10px",t.style.borderColor="rgba(196,164,65,0.2)";const e=document.createElement("div");e.style.display="flex",e.style.gap="6px";const n=document.createElement("input");n.className="editor-input",n.placeholder="Track name",n.style.flex="1",e.appendChild(n);const s=document.createElement("select");s.className="editor-select";for(const c of So){const l=document.createElement("option");l.value=c,l.textContent=c,s.appendChild(l)}e.appendChild(s),t.appendChild(e);const i=document.createElement("div");i.style.display="flex",i.style.gap="6px",i.style.justifyContent="flex-end";const r=document.createElement("button");r.className="editor-btn small",r.textContent="Cancel",r.addEventListener("click",()=>t.remove()),i.appendChild(r);const a=document.createElement("button");a.className="editor-btn small primary",a.textContent="Create",a.addEventListener("click",()=>{const c=n.value.trim()||`Track ${this.tracks.length+1}`;this.send({type:"create_track",name:c,instrument:s.value}),t.remove()}),i.appendChild(a),n.addEventListener("keydown",c=>{c.key==="Enter"&&a.click(),c.key==="Escape"&&t.remove()}),t.appendChild(i),this.listEl.insertBefore(t,this.listEl.firstChild),n.focus()}}const Le=24,Yt=96,vf=Yt-Le,St=10,bf=40,nt=36,st=20,xf=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],Ao=new Set([1,3,6,8,10]);function wf(o){const t=xf[o%12],e=Math.floor(o/12)-1;return`${t}${e}`}class Tf{constructor(t,e){_(this,"container");_(this,"send");_(this,"canvas");_(this,"ctx");_(this,"track",null);_(this,"trackId",null);_(this,"scrollX",0);_(this,"scrollY",0);_(this,"zoomX",1);_(this,"selectedNotes",new Set);_(this,"playheadBeat",1);_(this,"totalBeats",64);_(this,"isPlaying",!1);_(this,"autoFollow",!0);_(this,"lastPlayheadX",0);_(this,"loopStartBeat",null);_(this,"loopEndBeat",null);_(this,"isSettingLoop",!1);_(this,"loopDragStartBeat",0);_(this,"loopChangeCallbacks",[]);_(this,"drag",null);_(this,"hoverNoteIndex",-1);_(this,"mode","draw");_(this,"defaultVelocity",80);_(this,"defaultDuration",1);_(this,"infoEl");_(this,"hintEl");_(this,"toolbarEl");_(this,"modeDrawBtn");_(this,"modeSelectBtn");_(this,"emptyStateEl");this.container=t,this.send=e,this.container.style.display="flex",this.container.style.flexDirection="column",this.container.style.flex="1",this.container.style.minHeight="0",this.toolbarEl=document.createElement("div"),this.toolbarEl.className="piano-roll-toolbar";const n=document.createElement("div");n.style.cssText="display: flex; gap: 2px; margin-right: 8px;",this.modeDrawBtn=document.createElement("button"),this.modeDrawBtn.className="editor-btn small",this.modeDrawBtn.textContent="✎",this.modeDrawBtn.title="Draw mode: click to add notes",this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeDrawBtn.addEventListener("click",()=>this.setMode("draw")),n.appendChild(this.modeDrawBtn),this.modeSelectBtn=document.createElement("button"),this.modeSelectBtn.className="editor-btn small",this.modeSelectBtn.textContent="◣",this.modeSelectBtn.title="Select mode: click to select notes",this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.modeSelectBtn.addEventListener("click",()=>this.setMode("select")),n.appendChild(this.modeSelectBtn),this.toolbarEl.appendChild(n);const s=document.createElement("span");s.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em;",s.textContent="Velocity:",this.toolbarEl.appendChild(s);const i=document.createElement("input");i.className="editor-input",i.type="number",i.min="1",i.max="127",i.value=String(this.defaultVelocity),i.style.width="50px",i.addEventListener("change",()=>{this.defaultVelocity=Math.max(1,Math.min(127,parseInt(i.value)||80))}),this.toolbarEl.appendChild(i);const r=document.createElement("span");r.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em; margin-left: 8px;",r.textContent="Duration:",this.toolbarEl.appendChild(r);const a=document.createElement("select");a.className="editor-select",a.style.fontSize="10px";for(const[u,h]of[["1/4",.25],["1/2",.5],["1",1],["2",2],["4",4]]){const d=document.createElement("option");d.value=String(h),d.textContent=u+" beat",h===1&&(d.selected=!0),a.appendChild(d)}a.addEventListener("change",()=>{this.defaultDuration=parseFloat(a.value)}),this.toolbarEl.appendChild(a),this.infoEl=document.createElement("div"),this.infoEl.className="piano-roll-info",this.infoEl.textContent="Select a track to edit",this.toolbarEl.appendChild(this.infoEl),this.hintEl=document.createElement("div"),this.hintEl.style.cssText="font-size: 9px; color: rgba(196,164,65,0.25); margin-left: auto; white-space: nowrap;",this.hintEl.textContent="click: add · dbl-click: delete · drag: move",this.toolbarEl.appendChild(this.hintEl),this.container.appendChild(this.toolbarEl),this.emptyStateEl=document.createElement("div"),this.emptyStateEl.style.cssText="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 2;",this.emptyStateEl.innerHTML=`<div style="text-align: center; color: rgba(196,164,65,0.2); font-size: 14px; font-family: 'Cormorant Garamond', serif;">Select a track in the left panel to begin editing</div>`;const c=document.createElement("div");c.className="piano-roll-container",c.style.position="relative",this.canvas=document.createElement("canvas"),this.canvas.className="piano-roll-canvas",c.appendChild(this.canvas),c.appendChild(this.emptyStateEl),this.container.appendChild(c),this.ctx=this.canvas.getContext("2d"),this.canvas.addEventListener("mousedown",u=>this.onMouseDown(u)),this.canvas.addEventListener("mousemove",u=>this.onMouseMove(u)),this.canvas.addEventListener("mouseup",u=>this.onMouseUp(u)),this.canvas.addEventListener("wheel",u=>this.onWheel(u),{passive:!1}),this.canvas.addEventListener("dblclick",u=>this.onDoubleClick(u)),document.addEventListener("mouseup",u=>{this.isSettingLoop&&this.onMouseUp(u)}),document.addEventListener("keydown",u=>{this.container.offsetParent!==null&&(document.activeElement!==this.canvas&&document.activeElement!==document.body||((u.key==="Delete"||u.key==="Backspace")&&this.selectedNotes.size>0&&this.track&&(u.preventDefault(),this.deleteSelectedNotes()),u.key==="Escape"&&(this.loopStartBeat!==null||this.loopEndBeat!==null)&&this.clearLoop()))}),new ResizeObserver(()=>this.resizeCanvas()).observe(c),requestAnimationFrame(()=>{this.resizeCanvas(),this.draw()})}setMode(t){this.mode=t,t==="draw"?(this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.hintEl.textContent="click: add · dbl-click: delete · drag: move",this.canvas.style.cursor="crosshair"):(this.modeSelectBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);",this.modeDrawBtn.style.cssText="font-size: 13px; padding: 2px 6px; opacity: 0.4;",this.hintEl.textContent="dbl-click: add · dbl-click note: delete",this.canvas.style.cursor="default")}setTrack(t){if(this.track=t,this.trackId=(t==null?void 0:t.id)??null,this.selectedNotes.clear(),t)if(this.emptyStateEl.style.display="none",this.infoEl.textContent=`${t.name} - ${t.notes.length} notes`,t.notes.length>0){const e=Math.max(...t.notes.map(n=>n.startBeat+n.duration));this.totalBeats=Math.max(64,Math.ceil(e/16)*16+16),this.fitViewToNotes(t.notes)}else this.scrollY=Yt-72-Math.floor(this.visiblePitchRows/2),this.scrollX=0;else this.emptyStateEl.style.display="flex",this.infoEl.textContent="Select a track to edit";this.draw()}setPlayheadBeat(t){if(this.playheadBeat=t,this.container.offsetParent===null)return;const e=this.beatToX(t);Math.abs(e-this.lastPlayheadX)<.5||(this.lastPlayheadX=e,this.isPlaying&&this.autoFollow&&this.autoScrollToPlayhead(),this.draw())}setPlaying(t){this.isPlaying=t,t&&(this.autoFollow=!0)}onLoopChange(t){this.loopChangeCallbacks.push(t)}emitLoopChange(){for(const t of this.loopChangeCallbacks)t(this.loopStartBeat,this.loopEndBeat)}clearLoop(){this.loopStartBeat=null,this.loopEndBeat=null,this.emitLoopChange(),this.draw()}autoScrollToPlayhead(){const t=this.beatToX(this.playheadBeat),e=nt+this.gridW*.75,n=nt+this.gridW*.1;if(t>e||t<n){const s=nt+this.gridW*.25;this.scrollX=this.playheadBeat-1-(s-nt)/this.beatWidth,this.clampScroll()}}updateTrack(t){t.id===this.trackId&&(this.track=t,this.infoEl.textContent=`${t.name} - ${t.notes.length} notes`,this.draw())}resizeCanvas(){const t=this.canvas.parentElement;if(!t)return;const e=t.getBoundingClientRect(),n=window.devicePixelRatio||1;this.canvas.width=e.width*n,this.canvas.height=e.height*n,this.canvas.style.width=e.width+"px",this.canvas.style.height=e.height+"px",this.ctx.setTransform(n,0,0,n,0,0),this.draw()}get canvasW(){return this.canvas.width/(window.devicePixelRatio||1)}get canvasH(){return this.canvas.height/(window.devicePixelRatio||1)}get beatWidth(){return bf*this.zoomX}get gridW(){return this.canvasW-nt}get gridH(){return this.canvasH-st}get visiblePitchRows(){return Math.floor((this.canvasH-st)/St)}pitchToY(t){return st+(Yt-t-this.scrollY)*St}yToPitch(t){return Math.floor(Yt-(t-st)/St-this.scrollY)}beatToX(t){return nt+(t-1-this.scrollX)*this.beatWidth}xToBeat(t){return(t-nt)/this.beatWidth+1+this.scrollX}snapBeat(t){const e=this.defaultDuration;return Math.round((t-1)/e)*e+1}fitViewToNotes(t){if(t.length===0)return;let e=127,n=0;for(const u of t)u.pitch<e&&(e=u.pitch),u.pitch>n&&(n=u.pitch);e=Math.max(Le,e-4),n=Math.min(Yt,n+4);const s=(e+n)/2,i=this.visiblePitchRows||30;this.scrollY=Yt-s-i/2;const r=Math.min(...t.map(u=>u.startBeat)),a=Math.max(...t.map(u=>u.startBeat+u.duration)),c=(r+a)/2,l=this.gridW/this.beatWidth;this.scrollX=c-1-l/2,this.clampScroll()}clampScroll(){const t=this.visiblePitchRows||30,e=0,n=Math.max(0,vf-t+1);this.scrollY=Math.max(e,Math.min(n,this.scrollY));const s=this.gridW/this.beatWidth;this.scrollX=Math.max(0,Math.min(this.totalBeats-s,this.scrollX))}draw(){const t=this.ctx,e=this.canvasW,n=this.canvasH;t.clearRect(0,0,e,n),t.fillStyle="rgba(5, 8, 16, 0.9)",t.fillRect(0,0,e,n),this.drawRuler(),this.drawGrid(),this.drawLoopOverlay(),this.track&&this.drawNotes(),this.drawPlayhead(),this.drawPianoKeys()}drawRuler(){const t=this.ctx,e=this.canvasW;t.fillStyle="rgba(10, 14, 28, 0.6)",t.fillRect(nt,0,e-nt,st);const n=Math.max(1,Math.floor(this.scrollX)),s=Math.ceil(this.scrollX+this.gridW/this.beatWidth)+1;for(let i=n;i<=Math.min(s,this.totalBeats);i++){const r=this.beatToX(i);if(r<nt||r>e)continue;const a=(i-1)%4===0;t.strokeStyle=a?"rgba(196, 164, 65, 0.4)":"rgba(196, 164, 65, 0.12)",t.lineWidth=.5,t.beginPath(),t.moveTo(r,a?st*.3:st*.6),t.lineTo(r,st),t.stroke(),a&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.font='9px "Cormorant Garamond", serif',t.fillText(String(i),r+3,11))}t.strokeStyle="rgba(196, 164, 65, 0.12)",t.lineWidth=1,t.beginPath(),t.moveTo(nt,st),t.lineTo(e,st),t.stroke()}drawLoopOverlay(){if(this.loopStartBeat===null||this.loopEndBeat===null)return;const t=this.ctx,e=Math.max(nt,this.beatToX(this.loopStartBeat)),n=Math.min(this.canvasW,this.beatToX(this.loopEndBeat));if(!(n<=e)){t.fillStyle="rgba(196, 164, 65, 0.06)",t.fillRect(e,st,n-e,this.canvasH-st),t.fillStyle="rgba(196, 164, 65, 0.15)",t.fillRect(e,0,n-e,st),t.strokeStyle="rgba(196, 164, 65, 0.5)",t.lineWidth=1;for(const s of[e,n])s>nt&&s<this.canvasW&&(t.beginPath(),t.moveTo(s,0),t.lineTo(s,this.canvasH),t.stroke());t.fillStyle="rgba(196, 164, 65, 0.6)";for(const s of[e,n])s>nt&&s<this.canvasW&&(t.beginPath(),t.moveTo(s-3,st),t.lineTo(s+3,st),t.lineTo(s,st-5),t.closePath(),t.fill())}}drawGrid(){const t=this.ctx,e=this.canvasW,n=this.canvasH;for(let r=Le;r<=Yt;r++){const a=this.pitchToY(r);if(a<st||a>n)continue;const c=Ao.has(r%12);t.fillStyle=c?"rgba(5, 8, 16, 0.6)":"rgba(10, 14, 28, 0.4)",t.fillRect(nt,a,e-nt,St),t.strokeStyle="rgba(196, 164, 65, 0.04)",t.lineWidth=.5,t.beginPath(),t.moveTo(nt,a),t.lineTo(e,a),t.stroke(),r%12===0&&(t.strokeStyle="rgba(196, 164, 65, 0.12)",t.lineWidth=1,t.beginPath(),t.moveTo(nt,a+St),t.lineTo(e,a+St),t.stroke())}const s=Math.max(1,Math.floor(this.scrollX)),i=Math.ceil(this.scrollX+this.gridW/this.beatWidth)+1;for(let r=s;r<=Math.min(i,this.totalBeats);r++){const a=this.beatToX(r);if(a<nt||a>e)continue;const c=(r-1)%4===0;t.strokeStyle=c?"rgba(196, 164, 65, 0.15)":"rgba(196, 164, 65, 0.05)",t.lineWidth=c?1:.5,t.beginPath(),t.moveTo(a,st),t.lineTo(a,n),t.stroke()}}drawPianoKeys(){const t=this.ctx,e=this.canvasH;t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,st,nt,e-st),t.fillStyle="rgba(5, 8, 16, 0.95)",t.fillRect(0,0,nt,st),t.strokeStyle="rgba(196, 164, 65, 0.1)",t.lineWidth=1,t.beginPath(),t.moveTo(nt,st),t.lineTo(nt,e),t.stroke();for(let n=Le;n<=Yt;n++){const s=this.pitchToY(n);if(s<-St||s>e)continue;Ao.has(n%12)&&(t.fillStyle="rgba(20, 24, 40, 0.8)",t.fillRect(0,s,nt*.65,St)),n%12===0&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.font='9px "Cormorant Garamond", serif',t.fillText(wf(n),2,s+St-1))}}drawNotes(){if(!this.track)return;const t=this.ctx;for(let e=0;e<this.track.notes.length;e++){const n=this.track.notes[e],s=this.beatToX(n.startBeat),i=this.pitchToY(n.pitch),r=n.duration*this.beatWidth;if(s+r<nt||s>this.canvasW||i+St<0||i>this.canvasH)continue;const a=this.selectedNotes.has(e),c=e===this.hoverNoteIndex,l=.3+n.velocity/127*.5;t.fillStyle=a?`rgba(196, 164, 65, ${l+.2})`:`rgba(65, 130, 225, ${l})`;const u=2;this.roundRect(t,s,i+1,r-1,St-2,u),t.fill(),t.strokeStyle=a?"rgba(196, 164, 65, 0.8)":c?"rgba(100, 160, 255, 0.6)":"rgba(65, 130, 225, 0.3)",t.lineWidth=a?1.5:.5,this.roundRect(t,s,i+1,r-1,St-2,u),t.stroke(),(c||a)&&(t.fillStyle="rgba(196, 164, 65, 0.5)",t.fillRect(s+r-4,i+2,3,St-4))}}drawPlayhead(){const t=this.beatToX(this.playheadBeat);if(t<nt||t>this.canvasW)return;const e=this.ctx;if(this.isPlaying){const n=e.createLinearGradient(t-12,0,t,0);n.addColorStop(0,"rgba(196, 164, 65, 0)"),n.addColorStop(1,"rgba(196, 164, 65, 0.06)"),e.fillStyle=n,e.fillRect(t-12,st,12,this.canvasH-st)}e.strokeStyle="rgba(196, 164, 65, 0.7)",e.lineWidth=1.5,e.beginPath(),e.moveTo(t,st),e.lineTo(t,this.canvasH),e.stroke(),e.fillStyle="rgba(196, 164, 65, 0.8)",e.beginPath(),e.moveTo(t-4,0),e.lineTo(t+4,0),e.lineTo(t,7),e.closePath(),e.fill(),e.strokeStyle="rgba(196, 164, 65, 0.5)",e.lineWidth=1,e.beginPath(),e.moveTo(t,7),e.lineTo(t,st),e.stroke()}roundRect(t,e,n,s,i,r){t.beginPath(),t.moveTo(e+r,n),t.lineTo(e+s-r,n),t.quadraticCurveTo(e+s,n,e+s,n+r),t.lineTo(e+s,n+i-r),t.quadraticCurveTo(e+s,n+i,e+s-r,n+i),t.lineTo(e+r,n+i),t.quadraticCurveTo(e,n+i,e,n+i-r),t.lineTo(e,n+r),t.quadraticCurveTo(e,n,e+r,n),t.closePath()}hitTestNote(t,e){if(!this.track)return null;for(let n=this.track.notes.length-1;n>=0;n--){const s=this.track.notes[n],i=this.beatToX(s.startBeat),r=this.pitchToY(s.pitch),a=s.duration*this.beatWidth;if(t>=i&&t<=i+a&&e>=r&&e<=r+St)return t>=i+a-6?{index:n,edge:"end"}:{index:n,edge:"body"}}return null}onMouseDown(t){if(!this.track)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,s=t.clientY-e.top;if(n<nt)return;if(s<st){this.isSettingLoop=!0,this.loopDragStartBeat=this.xToBeat(n),this.loopStartBeat=this.loopDragStartBeat,this.loopEndBeat=this.loopDragStartBeat,this.draw();return}const i=this.hitTestNote(n,s);if(i){const r=this.track.notes[i.index];t.shiftKey?this.selectedNotes.has(i.index)?this.selectedNotes.delete(i.index):this.selectedNotes.add(i.index):this.selectedNotes.has(i.index)||(this.selectedNotes.clear(),this.selectedNotes.add(i.index)),i.edge==="end"?this.drag={type:"resize-end",noteIndex:i.index,startX:n,startY:s,origBeat:r.startBeat,origPitch:r.pitch,origDuration:r.duration}:this.drag={type:"move",noteIndex:i.index,startX:n,startY:s,origBeat:r.startBeat,origPitch:r.pitch,origDuration:r.duration},this.draw()}else{if(t.shiftKey||this.selectedNotes.clear(),this.mode==="draw"&&this.trackId){const r=this.snapBeat(this.xToBeat(n)),a=this.yToPitch(s);if(a>=Le&&a<=Yt&&r>=1){const c={pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity,trackId:this.trackId};this.track.notes.push(c),this.send({type:"add_notes",trackId:this.trackId,notes:[{pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity}]})}}this.draw()}}onMouseMove(t){if(!this.track)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,s=t.clientY-e.top;if(this.isSettingLoop){const i=this.xToBeat(n);i<this.loopDragStartBeat?(this.loopStartBeat=i,this.loopEndBeat=this.loopDragStartBeat):(this.loopStartBeat=this.loopDragStartBeat,this.loopEndBeat=i),this.draw();return}if(this.drag){const i=n-this.drag.startX,r=s-this.drag.startY;if(this.drag.type==="move"){const a=i/this.beatWidth,c=-Math.round(r/St),l=this.snapBeat(this.drag.origBeat+a),u=Math.max(Le,Math.min(Yt,this.drag.origPitch+c)),h=this.track.notes[this.drag.noteIndex];h&&(h.startBeat=Math.max(1,l),h.pitch=u)}else if(this.drag.type==="resize-end"){const a=i/this.beatWidth,c=Math.max(.25,this.snapBeat(this.drag.origDuration+a+1)-1),l=this.track.notes[this.drag.noteIndex];l&&(l.duration=c)}this.draw()}else{if(s<st&&n>=nt){this.canvas.style.cursor="col-resize",this.hoverNoteIndex!==-1&&(this.hoverNoteIndex=-1,this.draw());return}const i=this.hitTestNote(n,s),r=i?i.index:-1;r!==this.hoverNoteIndex&&(this.hoverNoteIndex=r,(i==null?void 0:i.edge)==="end"?this.canvas.style.cursor="ew-resize":i?this.canvas.style.cursor="grab":this.canvas.style.cursor=this.mode==="draw"?"crosshair":"default",this.draw())}}onMouseUp(t){if(this.isSettingLoop){this.isSettingLoop=!1,this.loopStartBeat!==null&&this.loopEndBeat!==null&&(this.loopStartBeat=Math.max(1,Math.round(this.loopStartBeat)),this.loopEndBeat=Math.round(this.loopEndBeat),this.loopEndBeat-this.loopStartBeat<1&&(this.loopStartBeat=null,this.loopEndBeat=null)),this.emitLoopChange(),this.draw();return}this.drag&&this.track&&this.trackId&&(this.commitNotes(),this.drag=null)}onDoubleClick(t){if(!this.track||!this.trackId)return;const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,s=t.clientY-e.top;if(n<nt)return;if(s<st){this.clearLoop();return}const i=this.hitTestNote(n,s);if(i)this.selectedNotes.clear(),this.selectedNotes.add(i.index),this.deleteSelectedNotes();else if(this.mode==="select"){const r=this.snapBeat(this.xToBeat(n)),a=this.yToPitch(s);if(a<Le||a>Yt||r<1)return;this.send({type:"add_notes",trackId:this.trackId,notes:[{pitch:a,startBeat:r,duration:this.defaultDuration,velocity:this.defaultVelocity}]})}}onWheel(t){if(t.preventDefault(),this.isPlaying&&(this.autoFollow=!1),t.ctrlKey||t.metaKey){const e=t.deltaY>0?.9:1.1;this.zoomX=Math.max(.3,Math.min(4,this.zoomX*e))}else t.shiftKey?this.scrollX+=(t.deltaX||t.deltaY)/this.beatWidth:(this.scrollY+=t.deltaY/St,t.deltaX!==0&&(this.scrollX+=t.deltaX/this.beatWidth));this.clampScroll(),this.draw()}deleteSelectedNotes(){if(!this.track||!this.trackId||this.selectedNotes.size===0)return;const t=Array.from(this.selectedNotes).sort((n,s)=>s-n),e=this.track.notes;for(const n of t)n>=0&&n<e.length&&e.splice(n,1);this.selectedNotes.clear(),this.commitNotes(),this.draw()}commitNotes(){!this.track||!this.trackId||(this.send({type:"clear_track",trackId:this.trackId}),this.track.notes.length>0&&this.send({type:"add_notes",trackId:this.trackId,notes:this.track.notes.map(t=>({pitch:t.pitch,startBeat:t.startBeat,duration:t.duration,velocity:t.velocity,articulation:t.articulation}))}))}}const Mo={intro:"rgba(100, 160, 255, 0.5)",verse:"rgba(100, 200, 100, 0.5)",chorus:"rgba(255, 180, 50, 0.5)",bridge:"rgba(180, 100, 255, 0.5)",outro:"rgba(100, 160, 255, 0.3)",drop:"rgba(255, 80, 80, 0.6)",breakdown:"rgba(80, 80, 255, 0.4)",buildup:"rgba(255, 200, 80, 0.5)",solo:"rgba(255, 100, 200, 0.5)"};class Cf{constructor(t,e){_(this,"container");_(this,"send");_(this,"sections",[]);_(this,"totalBeats",64);_(this,"timelineEl");_(this,"listEl");_(this,"panelEl");this.container=t,this.send=e,this.panelEl=document.createElement("div"),this.panelEl.className="editor-panel";const n=document.createElement("div");n.className="editor-panel-header";const s=document.createElement("div");s.className="editor-panel-title",s.innerHTML='<span class="editor-panel-chevron">▼</span> Sections',n.addEventListener("click",()=>this.toggle());const i=document.createElement("div");i.className="editor-panel-header-actions";const r=document.createElement("button");r.className="editor-btn small primary",r.textContent="+ Add",r.addEventListener("click",c=>{c.stopPropagation(),this.showAddForm()}),i.appendChild(r),n.appendChild(s),n.appendChild(i),this.panelEl.appendChild(n);const a=document.createElement("div");a.className="editor-panel-body",this.timelineEl=document.createElement("div"),this.timelineEl.className="section-timeline",a.appendChild(this.timelineEl),this.listEl=document.createElement("div"),this.listEl.className="section-list",a.appendChild(this.listEl),this.panelEl.appendChild(a),this.container.appendChild(this.panelEl),this.render()}collapse(){this.panelEl.classList.add("collapsed")}expand(){this.panelEl.classList.remove("collapsed")}toggle(){this.panelEl.classList.toggle("collapsed")}updateSections(t){this.sections=t,t.length>0&&(this.totalBeats=Math.max(...t.map(e=>e.endBeat))),this.render()}render(){if(this.timelineEl.innerHTML="",this.sections.length===0)this.timelineEl.style.display="none";else{this.timelineEl.style.display="flex";for(const t of this.sections){const e=document.createElement("div");e.className="section-block";const n=(t.endBeat-t.startBeat)/this.totalBeats*100;e.style.flex=`0 0 ${n}%`,e.style.background=Mo[t.type]||"rgba(128,128,128,0.3)",e.textContent=t.name,e.title=`${t.type} (beats ${t.startBeat}-${t.endBeat})`,this.timelineEl.appendChild(e)}}if(this.listEl.innerHTML="",this.sections.length===0){const t=document.createElement("div");t.style.cssText="text-align: center; padding: 12px; color: rgba(196,164,65,0.3); font-size: 11px;",t.textContent="No sections defined",this.listEl.appendChild(t);return}for(const t of this.sections){const e=document.createElement("div");e.className="section-item";const n=document.createElement("div");n.className="section-color-dot",n.style.background=Mo[t.type]||"rgba(128,128,128,0.5)",e.appendChild(n);const s=document.createElement("div");s.className="section-item-info",s.textContent=`${t.name} (${t.type})`,e.appendChild(s);const i=document.createElement("div");i.className="section-item-beats",i.textContent=`${t.startBeat}-${t.endBeat}`,e.appendChild(i);const r=document.createElement("button");r.className="editor-btn small danger",r.textContent="Del",r.addEventListener("click",()=>{this.send({type:"remove_section",sectionId:t.id})}),e.appendChild(r),this.listEl.appendChild(e)}}showAddForm(){if(this.listEl.querySelector(".add-section-form"))return;const t=document.createElement("div");t.className="section-item add-section-form",t.style.flexDirection="column",t.style.gap="6px",t.style.padding="8px";const e=document.createElement("div");e.style.display="flex",e.style.gap="6px";const n=document.createElement("input");n.className="editor-input",n.placeholder="Name",n.style.flex="1",e.appendChild(n);const s=document.createElement("select");s.className="editor-select";for(const d of["intro","verse","chorus","bridge","outro","drop","breakdown","buildup","solo"]){const p=document.createElement("option");p.value=d,p.textContent=d,s.appendChild(p)}e.appendChild(s),t.appendChild(e);const i=document.createElement("div");i.style.display="flex",i.style.gap="6px",i.style.alignItems="center";const r=document.createElement("span");r.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",r.textContent="Start:",i.appendChild(r);const a=document.createElement("input");a.className="editor-input",a.type="number",a.min="1",a.value="1",a.style.width="50px",i.appendChild(a);const c=document.createElement("span");c.style.cssText="font-size: 10px; color: rgba(196,164,65,0.4);",c.textContent="End:",i.appendChild(c);const l=document.createElement("input");l.className="editor-input",l.type="number",l.min="2",l.value="17",l.style.width="50px",i.appendChild(l);const u=document.createElement("button");u.className="editor-btn small",u.textContent="Cancel",u.addEventListener("click",()=>t.remove()),i.appendChild(u);const h=document.createElement("button");h.className="editor-btn small primary",h.textContent="Add",h.addEventListener("click",()=>{const d=s.value,p=n.value.trim()||d.charAt(0).toUpperCase()+d.slice(1),f=parseInt(a.value)||1,g=parseInt(l.value)||f+16;this.send({type:"add_section",section:{name:p,type:d,startBeat:f,endBeat:g,energyLevel:.5}}),t.remove()}),i.appendChild(h),t.appendChild(i),this.listEl.insertBefore(t,this.listEl.firstChild),n.focus()}}class kf{constructor(t){_(this,"container");_(this,"tabBar");_(this,"contentArea");_(this,"tabs",new Map);_(this,"activeTabId","");_(this,"changeCallbacks",[]);this.container=t,this.tabBar=document.createElement("div"),this.tabBar.className="editor-right-tabs",this.container.appendChild(this.tabBar),this.contentArea=document.createElement("div"),this.contentArea.className="editor-right-content",this.container.appendChild(this.contentArea)}addTab(t,e,n,s){const i=document.createElement("button");i.className="editor-right-tab",i.innerHTML=`<span class="editor-right-tab-icon">${n}</span>${e}`,i.addEventListener("click",()=>this.switchTab(t)),this.tabBar.appendChild(i);const r=document.createElement("div");r.className="editor-right-tab-pane",r.style.display="none",r.appendChild(s),this.contentArea.appendChild(r),this.tabs.set(t,{button:i,pane:r}),this.tabs.size===1&&this.switchTab(t)}switchTab(t){if(t===this.activeTabId)return;const e=this.tabs.get(t);if(e){for(const[,n]of this.tabs)n.button.classList.remove("active"),n.pane.style.display="none";e.button.classList.add("active"),e.pane.style.display="flex",this.activeTabId=t;for(const n of this.changeCallbacks)n(t)}}getActiveTabId(){return this.activeTabId}getTabContent(t){const e=this.tabs.get(t);return e?e.pane:null}onTabChange(t){this.changeCallbacks.push(t)}}class Ef{constructor(t,e,n){_(this,"container");_(this,"state");_(this,"router");_(this,"headerEl");_(this,"leftPanel");_(this,"rightPanelEl");_(this,"rightPanelTabs");_(this,"previewContent");_(this,"songBrowser");_(this,"metadataEditor");_(this,"trackEditor");_(this,"pianoRoll");_(this,"sectionEditor");_(this,"statusDot");_(this,"statusLabel");_(this,"tabChangeCallbacks",[]);_(this,"playBtn");_(this,"callbacks",null);_(this,"built",!1);this.container=t,this.state=e,this.router=n}build(){if(this.built)return;this.built=!0,pf();const t=f=>this.state.send(f);this.headerEl=document.createElement("div"),this.headerEl.className="editor-header";const e=document.createElement("button");e.className="editor-btn",e.textContent="← Viewer",e.addEventListener("click",()=>this.router.navigate("viewer")),this.headerEl.appendChild(e);const n=document.createElement("div");n.className="editor-header-title",n.textContent="Song Editor",this.headerEl.appendChild(n);const s=document.createElement("div");s.className="editor-header-controls",this.playBtn=document.createElement("button"),this.playBtn.className="editor-transport-btn",this.playBtn.title="Play / Pause",this.playBtn.textContent="▶",this.playBtn.addEventListener("click",()=>{this.callbacks&&(this.callbacks.onPlayPause(),this.updatePlayState(this.callbacks.isPlaying()))}),s.appendChild(this.playBtn);const i=document.createElement("button");i.className="editor-transport-btn",i.title="Stop",i.textContent="■",i.addEventListener("click",()=>{this.callbacks&&(this.callbacks.onStop(),this.updatePlayState(!1))}),s.appendChild(i);const r=document.createElement("button");r.className="editor-btn small",r.title="Save composition",r.textContent="Save",r.addEventListener("click",()=>{if(!this.callbacks)return;this.state.getComposition();const g=prompt("Save composition as:","");g&&this.callbacks.onSave(g)}),s.appendChild(r),this.headerEl.appendChild(s);const a=document.createElement("div");a.className="editor-status",this.statusDot=document.createElement("div"),this.statusDot.className="editor-status-dot",a.appendChild(this.statusDot),this.statusLabel=document.createElement("span"),this.statusLabel.textContent="Disconnected",a.appendChild(this.statusLabel),this.headerEl.appendChild(a),this.container.appendChild(this.headerEl);const c=document.createElement("div");c.className="editor-body",this.leftPanel=document.createElement("div"),this.leftPanel.className="editor-left";const l=document.createElement("div");this.songBrowser=new ff(l,{onLoad:f=>{this.state.send({type:"load_composition",name:f}),this.songBrowser.collapse()},onDelete:f=>{this.state.send({type:"delete_composition",name:f}),this.state.send({type:"list_compositions"})},onNew:()=>{this.state.send({type:"new_composition"}),this.songBrowser.collapse()}}),this.leftPanel.appendChild(l);const u=document.createElement("div");this.metadataEditor=new gf(u,t),this.leftPanel.appendChild(u);const h=document.createElement("div");this.trackEditor=new yf(h,t),this.leftPanel.appendChild(h);const d=document.createElement("div");this.sectionEditor=new Cf(d,t),this.leftPanel.appendChild(d),c.appendChild(this.leftPanel),this.rightPanelEl=document.createElement("div"),this.rightPanelEl.className="editor-right",this.rightPanelEl.id="editor-fractal-preview",this.rightPanelTabs=new kf(this.rightPanelEl),this.previewContent=document.createElement("div"),this.previewContent.style.cssText="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;",this.rightPanelTabs.addTab("preview","Preview","◉",this.previewContent);const p=document.createElement("div");this.pianoRoll=new Tf(p,t),this.rightPanelTabs.addTab("piano-roll","Piano Roll","♫",p),this.rightPanelTabs.onTabChange(f=>{for(const g of this.tabChangeCallbacks)g(f)}),c.appendChild(this.rightPanelEl),this.container.appendChild(c),this.trackEditor.onTrackSelect(f=>{if(!f){this.pianoRoll.setTrack(null);return}const g=this.state.getComposition();if(g){const m=g.tracks.find(y=>y.id===f);m&&(this.pianoRoll.setTrack(m),this.rightPanelTabs.switchTab("piano-roll"))}}),this.trackEditor.onSoloChange(f=>{this.callbacks&&this.callbacks.onSoloChange(f)}),this.pianoRoll.onLoopChange((f,g)=>{this.callbacks&&this.callbacks.onLoopChange(f,g)}),this.state.onStateUpdate(f=>this.onCompositionUpdate(f)),this.state.onCompositionList(f=>this.songBrowser.updateList(f)),this.state.onConnectionChange(f=>this.setConnected(f)),this.state.send({type:"list_compositions"})}onCompositionUpdate(t){this.metadataEditor.updateFromComposition(t),this.trackEditor.updateFromComposition(t),this.sectionEditor.updateSections(t.sections??[]);const e=this.trackEditor.getSelectedTrackId();if(e){const n=t.tracks.find(s=>s.id===e);n?this.pianoRoll.updateTrack(n):this.pianoRoll.setTrack(null)}}setConnected(t){this.statusDot&&(this.statusDot.className=t?"editor-status-dot connected":"editor-status-dot"),this.statusLabel&&(this.statusLabel.textContent=t?"Connected":"Disconnected")}setCallbacks(t){this.callbacks=t}updatePlayState(t){var e;this.playBtn&&(this.playBtn.textContent=t?"⏸":"▶",this.playBtn.classList.toggle("playing",t),(e=this.pianoRoll)==null||e.setPlaying(t))}updatePlayhead(t){var e;(e=this.pianoRoll)==null||e.setPlayheadBeat(t)}getRightPanel(){return this.previewContent}onTabChange(t){this.tabChangeCallbacks.push(t)}}const zs=["julia","mandelbrot","domain-warp","voronoi","flow-field","kaleidoscope","reaction-diffusion"];function Sf(){const o=document.getElementById("fractal-canvas"),t=new sa(o),e=new Ya,n=new $p,s=new Hp,i=new Ha,r=new Qp,a=new Jp,c=new ef,l=document.getElementById("now-playing"),u=new hf(l),h=new af(t.getGL()),d=new uf;try{h.init()}catch(b){console.warn("[main] Particle system init failed (will continue without particles):",b)}const p=new df,f=document.getElementById("viewer-page"),g=document.getElementById("editor-page");let m=null;function y(b){b==="editor"?(m||(m=new Ef(g,e,p),m.build(),m.setCallbacks({onPlayPause(){k?(n.pause(),k=!1):(n.play(),k=!0),S.updatePlayButton(k),u.setPlaying(k)},onStop(){n.stop(),k=!1,S.updatePlayButton(!1),u.setPlaying(!1),u.updateProgress(1),T()},onSave(R){e.send({type:"save_composition",name:R})},isPlaying(){return k},onSoloChange(R){E=R;const F=e.getComposition();if(F){const D=F.tracks.map(U=>U.id),L=new Set(F.tracks.filter(U=>U.muted).map(U=>U.id));n.setSoloTracks(R,D,L)}},onLoopChange(R,F){n.setLoop(R,F)}})),f.style.display="none",g.style.display="flex",m.getRightPanel().appendChild(o),m.onTabChange(R=>{R==="preview"&&requestAnimationFrame(()=>t.resize())}),t.resize()):(g.style.display="none",f.style.display="",f.insertBefore(o,f.firstChild),t.resize())}p.onChange(b=>y(b)),p.getRoute()==="editor"&&y("editor");function T(){i.resetPlaybackState(),i.updateBeat(1),r.deactivateAll(),a.updateBeat(1),m==null||m.updatePlayhead(1)}let k=!1,E=new Set;e.onStateUpdate(b=>{i.updateFromComposition(b),b.sections&&i.updateSections(b.sections),b.cameraPath&&i.setCameraPath(b.cameraPath),b.layerSetup&&t.updateLayerSetup({layer0Mode:b.layerSetup.layers[0].mode,layer1Mode:b.layerSetup.layers[1].mode,layer1Opacity:b.layerSetup.layers[1].opacity,blendMode:b.layerSetup.layers[1].blendMode});try{if(n.scheduleComposition(b),E.size>0){const I=b.tracks.map(F=>F.id),R=new Set(b.tracks.filter(F=>F.muted).map(F=>F.id));n.setSoloTracks(E,I,R)}}catch(I){console.warn("[main] scheduleComposition error (will retry on play):",I)}r.updateComposition(b),a.updateComposition(b),c.updateComposition(b),d.updateTracks(b.tracks),u.setComposition(b),a.setTheme(i.getCurrentThemeId())}),e.onAgentVisualsUpdate(b=>{r.updateVisuals(b)}),e.onThemeUpdate(b=>{i.setTheme(b),a.setTheme(b)}),e.onVisualizationModeUpdate(b=>{t.setMode(b),i.setVisualizationMode(b),S.updateMode(b)}),e.onBlueprintUpdate(b=>{i.updateEnergyCurve(b.energyCurve),b.visualNarrative.length>0}),e.onCameraPathUpdate(b=>{i.setCameraPath(b)}),e.onLayerSetupUpdate(b=>{b?t.updateLayerSetup({layer0Mode:b.layers[0].mode,layer1Mode:b.layers[1].mode,layer1Opacity:b.layers[1].opacity,blendMode:b.layers[1].blendMode}):t.updateLayerSetup(null)}),e.onTransitionTrigger((b,I)=>{i.triggerTransition(b,I)}),i.onSectionModeChange(b=>{t.setMode(b),S.updateMode(b)}),e.onPlaybackCommand(b=>{switch(b){case"play":n.play(),k=!0,S.updatePlayButton(!0),u.setPlaying(!0),m==null||m.updatePlayState(!0);break;case"pause":n.pause(),k=!1,S.updatePlayButton(!1),u.setPlaying(!1),m==null||m.updatePlayState(!1);break;case"stop":n.stop(),k=!1,S.updatePlayButton(!1),u.setPlaying(!1),u.updateProgress(1),m==null||m.updatePlayState(!1),T();break}}),n.onBeat(b=>{i.updateBeat(b),r.updateBeat(b),a.updateBeat(b)}),n.onNote(b=>{d.emitNote(b)});let x=0,w={bass:0,mid:0,rms:0,bands:[0,0,0,0,0,0,0,0]},C=.016,v=0;t.setBeforePostProcess(()=>{const b=d.drainSpawns();b.length>0&&h.spawn(b),h.simulate(C,v,w.bass,w.rms,w.mid,w.bands),h.render(t.getPostFBO(),o.width,o.height,v,[1,1,1])});function M(b){C=x===0?.016:Math.min((b-x)/1e3,.1),x=b,v+=C;const I=s.analyze();w=I,i.applyAudioAnalysis(I),r.applyAudioAnalysis(I);const R=r.tick();i.applyAgentInfluence(R);const F=i.tick(C);if(a.tick(F.colorShift),t.updateUniforms(F),t.updatePostParams(i.getPostParams()),t.render(),k){const D=n.getCurrentBeat();u.updateProgress(D),m==null||m.updatePlayhead(D)}requestAnimationFrame(M)}requestAnimationFrame(M),u.onSeek(b=>{n.seekToBeat(b),i.updateBeat(b),r.updateBeat(b),a.updateBeat(b),m==null||m.updatePlayhead(b)});const A=document.getElementById("controls"),S=Yp(A,{onPlayPause(){k?(n.pause(),k=!1,u.setPlaying(!1)):(n.play(),k=!0,u.setPlaying(!0)),m==null||m.updatePlayState(k)},onStop(){n.stop(),k=!1,u.setPlaying(!1),u.updateProgress(1),m==null||m.updatePlayState(!1),T()},onCycleMode(){const b=t.getMode(),I=zs.indexOf(b),R=zs[(I+1)%zs.length];t.setMode(R),i.setVisualizationMode(R)},getCurrentMode(){return t.getMode()},isPlaying(){return k},onSave(b){e.send({type:"save_composition",name:b})},onLoad(b){e.send({type:"load_composition",name:b})},onDelete(b){e.send({type:"delete_composition",name:b})},onListCompositions(){e.send({type:"list_compositions"})},onEditorOpen(){p.navigate("editor")}});e.onCompositionList(b=>S.updateCompositionList(b)),e.onConnectionChange(b=>{S.setConnected(b)}),c.onMuteChange((b,I)=>{e.send({type:"mute_track",trackId:b,muted:I})}),c.onVolumeChange((b,I)=>{e.send({type:"set_track_volume",trackId:b,volume:I})})}Sf();
