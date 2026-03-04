import type { FractalRenderer } from '../fractal/renderer';
import type { Composition } from '../types';

export interface SoundprintOptions {
  size?: number; // square size in pixels (default 2048)
}

/**
 * Generate a "soundprint" / album art image from the current fractal state.
 * Temporarily resizes the canvas to a high-res square, renders, captures, then restores.
 */
export async function generateSoundprint(
  renderer: FractalRenderer,
  composition: Composition,
  options: SoundprintOptions = {},
): Promise<Blob> {
  const size = options.size ?? 2048;
  const canvas = renderer.getCanvas();

  // Save original dimensions
  const origWidth = canvas.width;
  const origHeight = canvas.height;
  const origStyleWidth = canvas.style.width;
  const origStyleHeight = canvas.style.height;

  // Temporarily resize to square at target resolution
  canvas.width = size;
  canvas.height = size;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;

  // Re-render at high res
  renderer.resize();
  renderer.render();

  // Capture the fractal frame
  const fractalBlob = await renderer.captureFrame();

  // Restore original dimensions
  canvas.width = origWidth;
  canvas.height = origHeight;
  canvas.style.width = origStyleWidth;
  canvas.style.height = origStyleHeight;
  renderer.resize();

  // Composite: draw fractal + overlay text using a 2D canvas
  const img = await createImageBitmap(fractalBlob);
  const offscreen = document.createElement('canvas');
  offscreen.width = size;
  offscreen.height = size;
  const ctx = offscreen.getContext('2d');
  if (!ctx) throw new Error('Failed to get 2D canvas context for soundprint');

  // Draw fractal background
  ctx.drawImage(img, 0, 0, size, size);
  img.close(); // Free GPU memory

  // Vignette border overlay
  const vignette = ctx.createRadialGradient(
    size / 2, size / 2, size * 0.25,
    size / 2, size / 2, size * 0.72,
  );
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, size, size);

  // Title text
  const title = composition.metadata?.title || 'Untitled';
  const keyLabel = `${composition.metadata?.key?.root ?? 'C'} ${composition.metadata?.key?.mode ?? 'major'}`;
  const tempoLabel = `${composition.metadata?.tempo ?? 120} BPM`;

  const fontSize = Math.round(size * 0.04);
  const smallFont = Math.round(size * 0.022);

  // Title at bottom center
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';

  // Title shadow
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 2;

  ctx.font = `500 ${fontSize}px 'Cinzel Decorative', 'Cormorant Garamond', serif`;
  ctx.fillStyle = 'rgba(196, 164, 65, 0.85)';
  ctx.fillText(title.toUpperCase(), size / 2, size - size * 0.08);

  // Key + tempo subtitle
  ctx.font = `400 ${smallFont}px 'Cormorant Garamond', serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.fillText(`${keyLabel}  ·  ${tempoLabel}`, size / 2, size - size * 0.04);

  ctx.restore();

  // Export as PNG
  return new Promise<Blob>((resolve, reject) => {
    offscreen.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Soundprint capture failed'));
    }, 'image/png');
  });
}

/**
 * Generate a small fractal thumbnail as a base64 data URL.
 * Used for gallery cards. Renders at 320x180 (16:9 aspect).
 */
export async function generateThumbnail(
  renderer: FractalRenderer,
): Promise<string> {
  const width = 320;
  const height = 180;
  const canvas = renderer.getCanvas();

  // Save original dimensions
  const origWidth = canvas.width;
  const origHeight = canvas.height;
  const origStyleWidth = canvas.style.width;
  const origStyleHeight = canvas.style.height;

  // Temporarily resize
  canvas.width = width;
  canvas.height = height;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  renderer.resize();
  renderer.render();

  const blob = await renderer.captureFrame();

  // Restore
  canvas.width = origWidth;
  canvas.height = origHeight;
  canvas.style.width = origStyleWidth;
  canvas.style.height = origStyleHeight;
  renderer.resize();

  // Convert to base64 data URL (JPEG for smaller size)
  const img = await createImageBitmap(blob);
  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext('2d');
  if (!ctx) throw new Error('Failed to get 2D canvas context for thumbnail');
  ctx.drawImage(img, 0, 0, width, height);
  img.close(); // Free GPU memory

  return offscreen.toDataURL('image/jpeg', 0.75);
}
