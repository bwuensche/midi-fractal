# Midi-Fractal Viewer Guide

The viewer is the main playback and visualization experience. It renders real-time fractal visuals that react to your music, with GPU particles, cinematic post-processing, and audio-reactive effects.

---

## Layout

```
 ┌──────────────────────────────────────────────────────────────┐
 │  [Visual Panel toggle]                    [Mood Conductor]   │
 │           ◊                               [Mixer toggle] ♫  │
 │                                                              │
 │              WebGL Fractal Canvas                            │
 │        (+ particles, bloom, effects)                         │
 │              Word Rain Overlay                               │
 │               Agent Avatars Layer                            │
 │               Sanskrit Text Layer                            │
 │                                                              │
 ├──────────────────────────────────────────────────────────────┤
 │                      Now Playing Bar                         │
 ├──────────────────────────────────────────────────────────────┤
 │  Start │ Play │ Stop │ Mode │ Capture │ Album Art │ Video │  │
 │  Share │ Remix │ Theremin │ REC │ Save │ Library │          │
 │  Playground │ Editor │ Gallery │ Publish │ Jam │ Status     │
 └──────────────────────────────────────────────────────────────┘
```

---

## Controls Bar

The bottom control bar provides transport, creation, sharing, and navigation controls. Buttons are arranged in logical groups separated by vertical dividers.

### Transport Controls

| Button | Action |
|--------|--------|
| **Start Audio** | Initialize the Web Audio context (required by browser autoplay policy). Shows "Audio Ready" once active |
| **Play / Pause** | Toggle music playback |
| **Stop** | Stop playback and reset to the beginning |

### Visualization and Vibe

| Button | Action |
|--------|--------|
| **Mode** | Cycle through 9 visualization modes with friendly names (Fractal, Deep Zoom, Aurora, Glass, Wind, Mandala, Organic, Stars, Mountains). The current mode name animates with a crossfade on change |
| **Vibe presets** | 5 quick-access emoji buttons between the mode button and capture tools: Club Night, Deep Space, Campfire, Rainy Day, Sunrise. Click "More..." to open the full visual panel |

### Capture and Share

| Button | Action |
|--------|--------|
| **Screenshot** (aperture icon) | Save the current fractal frame as a PNG image. Tooltip label appears on hover |
| **Album Art** (framed image icon) | Generate a high-resolution 2048px square album art image with title and metadata overlay |
| **Video** (film icon) | Open the video export modal to render the full composition as MP4 or WebM |
| **Share** (link icon) | Generate a compressed shareable URL for the current composition |
| **Remix** (dice icon) | Generate a randomized variation of the current composition with accept/retry/cancel |

All icon-only buttons expand to show text labels on hover (e.g., hovering the aperture icon reveals "Screenshot").

### Performance Controls

| Button | Action |
|--------|--------|
| **Theremin** (radial icon) | Toggle the touch theremin instrument overlay on the fractal canvas |
| **Beat Stomp** | Toggle the spacebar drum pad for live beat performance |
| **REC** (recording dot + label) | Toggle the 15-second rolling video buffer for moment capture |
| **Save** (download arrow + duration) | Save the moment capture buffer as a downloadable WebM video clip |

### Navigation and Social

| Button | Action |
|--------|--------|
| **Library** | Open the composition library dropdown to save, load, or delete compositions |
| **Playground** | Switch to the loop playground view |
| **Editor** | Switch to the editor view |
| **Gallery** | Browse the public composition gallery |
| **Publish** (upload icon) | Publish the current composition to the gallery API server |
| **Jam** | Start or join a real-time collaborative jam session |

A connection status indicator on the right shows whether the WebSocket link to the MCP server is active.

---

## Fractal Screenshot Export

Click the **aperture icon** button (between the mode button and the library) to save the current fractal visualization as a high-resolution PNG image.

- The image captures exactly what you see on screen: fractal, particles, bloom, and all post-processing effects
- The file is named `<composition-title>-<timestamp>.png`
- A brief gold flash on the button confirms the capture
- Works while paused or during playback

Use this to create wallpapers, album art, or shareable stills of beautiful fractal moments.

---

## Visual Panel (Left Slide-Out)

Click the **diamond** tab on the left edge to open the visual controls panel. This is where you customize the entire visual experience.

### Vibes

The top section offers **10 preset "vibes"** — single-tap tiles that transform the entire visual experience at once. Each vibe bundles a theme, visualization mode, mood preset, audio reactivity level, and particle intensity into one cohesive atmosphere.

| Vibe | Character |
|------|-----------|
| **Club Night** | High-energy neon flow fields with intense particles |
| **Deep Space** | Cinematic Julia set fractals in cosmic colors |
| **Campfire** | Dreamy warm domain-warp aurora with moderate particles |
| **Rainy Day** | Soft organic reaction-diffusion patterns, subdued and atmospheric |
| **Sunrise** | Clean kaleidoscope mandalas in warm sunrise tones |
| **Fever Dream** | Intense voronoi stained glass in vapor-wave colors with maximum particles |
| **Sacred** | Cinematic kaleidoscope in aurora palette, meditative feel |
| **Neon City** | Bold urban flow fields in gold with high reactivity |
| **Enchanted** | Dreamy organic patterns in forest-night colors |
| **Zen** | Minimal domain-warp with earth tones, low particles, calm |

Selecting a vibe updates all the individual controls below to match. Changing any individual control (theme, mode, mood) deactivates the active vibe, letting you fine-tune from a vibe as a starting point.

### Theme

A grid of circular color swatches. Each swatch shows the theme's palette as a conic gradient. Click to change the fractal's color palette, glow colors, and text overlay style.

| Option | Description |
|--------|-------------|
| **Auto** (A) | Automatically detect the best theme from the composition's instruments, mode, and tempo |
| 16 named themes | Cosmic, Warm Jazz, Neon Electric, Earth Ambient, Ocean Deep, Fire Forge, Aurora, Midnight, Sunrise, Crystal, Hip-Hop Gold, World Spice, Punk Raw, Gospel Light, Vapor Wave, Forest Night |

### Mode

9 pill buttons to switch the visualization algorithm. Each mode has a friendly name and a tooltip describing its visual character.

| Button Label | Friendly Name | Tooltip | Visual Character |
|-------------|---------------|---------|-----------------|
| **Julia** | Fractal | "Swirling mathematical shapes" | Classic Julia set fractal with smooth orbits |
| **Mandel** | Deep Zoom | "Infinite fractal detail" | Classic Mandelbrot fractal exploration |
| **Warp** | Aurora | "Flowing watercolor waves" | Flowing aurora / watercolor via layered noise warping |
| **Voronoi** | Glass | "Stained glass cells" | Stained glass cellular pattern with animated cells |
| **Flow** | Wind | "Streaming light trails" | Wind-map streamlines (Starry Night aesthetic) |
| **Kaleid** | Mandala | "Radial symmetry mirror" | Radial mandala symmetry with angular folding |
| **RD** | Organic | "Living cell patterns" | Living organic patterns via Gray-Scott reaction-diffusion simulation |
| **Stars** | Stars | "Starfield with nebulas" | Night sky with constellations forming from music (see [Interactive Guide](interactive-guide.md#constellation-mode)) |
| **EQ Land** | Mountains | "Audio-driven terrain" | Synthwave mountain range driven by frequency bands (see [Interactive Guide](interactive-guide.md#spectral-eq-landscape)) |

### Mood

5 presets that control the post-processing intensity. Each mood has a tooltip description (e.g., "Minimal effects, crisp visuals").

| Mood | Effect |
|------|--------|
| **Clean** | Minimal effects — pure fractal with almost no bloom or trails |
| **Cinematic** | Moderate bloom, vignette, chromatic aberration, and motion trails |
| **Dreamy** | Heavy motion trails and bloom for a soft, ethereal look |
| **Intense** | High bloom, strong chromatic aberration, anamorphic light streaks |
| **Reactive** | Energy-driven automatic computation — effects scale with musical intensity |

The editor's Visual Editor panel uses friendly slider labels for post-processing controls: **Glow** (bloom), **Motion Trails**, **Edge Darkening** (vignette), **Color Split** (chromatic aberration), and **Light Streaks** (anamorphic). Each slider has a tooltip explaining what it does.

### Symmetry (Mirror World)

6 symmetry modes that mirror and repeat the fractal for kaleidoscopic effects. Select a mode with the pill buttons, then adjust the blend amount with the slider.

| Mode | Effect |
|------|--------|
| **Off** | No symmetry (default) |
| **H-Mirror** | Horizontal mirror -- left-right reflection |
| **V-Mirror** | Vertical mirror -- top-bottom reflection |
| **Radial 4** | 4-fold radial symmetry |
| **Radial 6** | 6-fold radial symmetry |
| **Radial 8** | 8-fold radial symmetry |

The **Amount** slider (0%--100%) controls how strongly the symmetry effect is applied. At 0% the symmetry has no effect; at 100% it is fully applied.

### Custom Palette

Below the theme swatches, a gradient editor lets you define a completely custom color palette for the fractal. Add color stops by clicking, drag them to reposition, and click to change their colors. The custom palette overrides the selected theme's colors until you switch themes again.

### Audio Reactivity

A slider (0%--100%) that scales how strongly the visuals respond to the audio.

At **100%** (default), the full audio analysis drives the visuals:
- Bass energy affects zoom breathing and edge glow
- Mid frequencies control fractal morphing speed
- High frequencies create color shimmer
- Beat detection triggers sharp zoom kicks
- Spectral features modulate particles

At **0%**, the visuals are static and unresponsive to audio. Useful for a calm background.

---

## Mixer Panel (Right Slide-Out)

Click the **music note** tab on the right edge to open the mixer. Each track shows:

| Control | Description |
|---------|-------------|
| Instrument icon | Color-coded instrument identifier |
| Track name | The track's display name (with **HD** badge when using real samples) |
| **M** (Mute) | Silence this track |
| **S** (Solo) | Solo this track — only soloed tracks play |
| Volume slider | Adjust track volume (0.0–1.0) |

### HD Sample Indicators

When HD samples are available for an instrument (piano, strings, guitar, rhodes, flute, cello, drums), the mixer shows loading status:

| State | Indicator |
|-------|-----------|
| **Loading** | Shimmer animation next to the instrument name |
| **Loaded** | Gold **HD** badge next to the instrument name |
| **All loaded** | Brief toast notification "HD samples loaded" |

Samples load automatically in the background on first use. Subsequent plays use the higher-quality sampled instruments. To disable samples (e.g., for low bandwidth), add `?samples=0` to the URL.

Mute and volume changes are sent to the server and persist.

---

## Now Playing Bar

An enhanced progress bar between the canvas and the controls showing playback position. The bar is 4px tall (expanding to 6px on hover) with a glowing gold fill and a 10px glow dot at the playback position. The touch target extends to 12px of padding for easy seeking on mobile.

| Interaction | Action |
|-------------|--------|
| Click anywhere on the bar | Seek to that position in the composition |
| Visual display | Current beat number, total duration, progress fill with glow effect |

---

## Audio-Reactive Visuals

The fractal renderer responds to actual audio output in real-time. Here's what drives each visual effect:

| Audio Feature | Visual Effect |
|---------------|--------------|
| **Bass energy** | Fractal edge glow + zoom breathing |
| **Mid energy** | Julia C oscillation speed (faster morphing) |
| **High energy** | Color cycle shimmer |
| **RMS (loudness)** | Iteration count boost (louder = more fractal detail) |
| **Beat detection** | Satisfying zoom punch with exponential decay |
| **Spectral centroid** | Color shift modulation |
| **8 bark-scale bands** | Per-frequency particle forces |
| **Harmonic tension** | Julia orbit widening, vignette tightening, chromatic aberration |

---

## GPU Particles

When notes play, instrument-specific particles spawn and react to the audio. Each of the 38 instruments has its own color, shape, and physics behavior. There are 6 particle shapes: **circle**, **diamond**, **star**, **burst**, **trail**, and **cloud**.

| Instrument | Particle Style | Physics |
|-----------|---------------|---------|
| Piano | Gold diamonds | Moderate gravity |
| Strings | Purple trails | Zero gravity (floating) |
| Bass | Deep blue bursts | Heavy gravity (falls fast) |
| Synth | Cyan-green bursts | Low gravity |
| Drums | Orange-red bursts | Moderate gravity |
| Bells | Silver stars | Slight upward drift |
| Pad | Purple-pink clouds | Zero gravity (cloud-like) |
| Lead | Bright yellow trails | Long trails |
| Choir | Rose-gold clouds | Zero gravity, long trails |
| Flute | Silver-blue stars | Slight upward drift |
| Rhodes | Warm gold diamonds | Gentle float |
| Supersaw | Electric cyan bursts | High spawn, energetic |
| Rain | Silver-blue trails | Gentle downward drift |
| Ocean | Deep teal clouds | Zero gravity, very long life |

All 38 instruments have distinct particle styles. Bass and drums particles fall with weight, while pad, choir, and strings float weightlessly. Bells and flute drift gently upward.

16,384 GPU-simulated particles with audio-reactive forces: bass creates gravity toward the center, mid-frequencies add curl noise turbulence, and beats trigger radial burst impulses.

---

## Post-Processing Pipeline

The viewer applies cinematic post-processing to the fractal:

1. **4-level weighted Kawase bloom** — tight glow to ultra-wide atmospheric halo, intensifies with energy
2. **Motion trails** — dreamy persistence at low energy, crisp at high energy
3. **ACES tone mapping** — filmic response curve for natural HDR
4. **Anamorphic streak** — horizontal light flares at high energy
5. **Chromatic aberration** — radial RGB split scaling with bass + tension
6. **Vignette** — edge darkening that loosens at high energy
7. **Film grain** — subtle noise for cinematic texture
8. **Flash / Ripple** — transition effects at section boundaries

---

## Section-Driven Visual Storytelling

When a composition has song sections (intro, verse, chorus, etc.), the visuals evolve with the structure:

- **Visual mode overrides** — sections can switch the visualization algorithm at boundaries
- **Theme overrides** — sections can crossfade to a different color palette
- **Energy levels** — each section's energy (0.0–1.0) drives bloom intensity, vignette, chromatic aberration, zoom amplitude, and iteration count
- **Transitions** — automatic visual transitions at section boundaries: crossfade, hard-cut, zoom-punch, pull-back, flash-white, flash-black, bloom-burst, ripple

---

## Camera Journeys

Compositions can include programmatic camera paths that zoom and pan through fractal space:

- **Keyframe-based** — camera position and zoom interpolated between keyframes
- **Audio modulation** — bass creates lateral sway, spectral centroid adds drift, beats pulse the zoom
- **5 auto-generation styles** — deep-dive, panoramic, orbit, zoom-breathe, static

---

## Multi-Layer Compositing

When enabled, two visualization modes render simultaneously and blend together:

- **Layer 0 + Layer 1** — each renders independently
- **5 blend modes** — additive, multiply, screen, overlay, soft-light
- **Opacity control** — blend ratio between layers

---

## OBS / Streaming Mode

A clean-canvas mode designed for streamers who want to use the fractal visualization as a live overlay or background in OBS Studio or other broadcast software.

### Activation

| Method | How |
|--------|-----|
| **URL parameter** | Append `?obs=1` to the viewer URL. Also accepts `?stream=1` or `?clean=1` |
| **Keyboard toggle** | Press **Shift+O** at any time to toggle OBS mode on or off |

### Background Options

| URL Parameter | Effect |
|---------------|--------|
| `?obs=1` | Hides all UI, shows only the fractal canvas |
| `?obs=1&bg=green` | Green chroma key background for transparent overlays |
| `?obs=1&bg=black` | Solid black background |

### What Gets Hidden

In OBS mode, the following elements are hidden via the `.obs-mode` CSS class:

- Controls bar (transport, buttons)
- Visual panel and toggle button
- Mixer panel and toggle button
- Mood conductor slider
- Now playing bar
- Agent avatars and text layers
- Theremin toggle and label
- Word rain overlay
- Moment capture buttons

Only the WebGL fractal canvas remains visible, making it ideal for overlaying in a streaming scene.

---

## Shareable Links

Click the **Share** button (link/chain icon) in the controls bar to generate a URL that encodes the entire composition.

### How It Works

1. The composition is stripped of non-essential data (history), then compressed with deflate and base64url-encoded
2. The compressed data is appended as a `?c=` query parameter
3. Anyone who opens the URL will automatically load the composition in the viewer (`#/viewer`)

### Fallback for Large Compositions

If the compressed URL exceeds 8000 characters (browser safe limit), the share modal will display a JSON text area instead. Copy the JSON to share it manually.

### Share Modal

| Element | Description |
|---------|-------------|
| **URL input** | Read-only field containing the shareable URL |
| **Copy button** | Copies the URL to the clipboard (shows "Copied!" confirmation) |
| **Close button** | Dismisses the modal |

Click the modal backdrop to dismiss. For large compositions, use the "Copy JSON" button to copy the full composition data.

---

## Mood Conductor

A vertical slider on the right edge of the screen that provides real-time control over the overall energy and intensity of the experience. Drag it between "Calm" (bottom) and "Energy" (top) to smoothly interpolate multiple parameters at once.

### Parameters Controlled

| Parameter | Calm (0%) | Energetic (100%) |
|-----------|-----------|-------------------|
| **Tempo** | 60 BPM | 160 BPM |
| **Particle intensity** | 0.3x | 1.8x |
| **Audio reactivity** | 20% | 100% |
| **Bloom intensity** | 0.05 | 0.5 |
| **Vignette strength** | 0.5 (tight) | 0.2 (open) |
| **Chromatic aberration** | 0.0 | 0.005 |
| **Motion trails** | 0.5 (below 30%) | 0.0 |
| **Anamorphic streak** | 0.0 | 0.3 (above 60%) |

The slider defaults to 50% (centered). Changes take effect immediately, smoothly ramping tempo over 0.5 seconds. The mood conductor is hidden in OBS mode.

---

## Touch Theremin

An interactive instrument that turns the fractal canvas into a playable surface. When activated, touch or click anywhere on the canvas to play notes that are locked to the composition's current scale.

### Activation

Click the **Theremin** toggle button (radial/crosshair icon) in the controls bar. The button glows and pulses when active. The cursor changes to a crosshair over the canvas.

### Controls

| Axis | Mapping |
|------|---------|
| **Horizontal (X)** | Pitch -- left is low, right is high. Spans octaves 2-7, snapped to the composition's scale pitches |
| **Vertical (Y)** | Velocity -- top is loud (127), bottom is soft (30) |

### Interaction

| Action | Effect |
|--------|--------|
| **Click / touch down** | Start playing -- triggers a note at the pointer position |
| **Drag** | Continuously play notes as the pointer moves (throttled to 60ms between same-pitch re-triggers) |
| **Release** | Stop playing -- releases any sustained notes |

A floating label follows the cursor showing the current note name (e.g., "C4", "F#5").

### Visuals

Theremin notes emit particles through the same particle system as regular playback, using the theremin's assigned instrument type for accurate color, shape, and physics. Notes are routed to the note emitter for instrument-specific particle styles.

---

## Word Rain

Beat-synced floating words that appear over the fractal canvas, creating an atmospheric text overlay. Words are genre-matched and colored to the current theme palette.

### Configuration

Word rain is enabled and configured through the visual panel or programmatically. When enabled, words spawn on each detected beat, with 1-3 words per beat depending on beat strength.

### Animation Modes

| Mode | Effect |
|------|--------|
| **Rain** | Words fall from the top of the screen, fading as they descend |
| **Float** | Words rise from the bottom, drifting upward |
| **Burst** | Words explode outward from the center in random directions |
| **Wave** | Words travel left-to-right in a sine-wave pattern |

### Genre Word Sets

The word content automatically adapts to the composition's genre:

| Genre | Example Words |
|-------|--------------|
| **Ambient** | drift, glow, haze, vapor, echo, shimmer |
| **Jazz** | groove, swing, blue, soul, smooth, cool |
| **Electronic** | pulse, grid, wave, sync, beam, flux |
| **Classical** | grace, bloom, rise, fall, arch, throne |
| **Hip-Hop** | flow, beat, fire, gold, crown, rise |
| **Rock** | roar, thunder, flame, steel, storm, fury |
| **World** | earth, sky, river, root, seed, wind |
| **Default** | sound, light, wave, flow, dream, echo |

Words are styled in the current theme's palette colors with randomized size, weight, opacity, and animation duration. Up to 30 words can be active simultaneously. Word rain is hidden in OBS mode.

---

## Remix

Click the **Remix** button (dice icon) to generate a randomized variation of the current composition. The remix engine applies random mutations to tempo, key, instrument assignments, note velocities, pitches, durations, and articulations.

### Remix Modal

After generating a remix, a modal appears showing:

| Element | Description |
|---------|-------------|
| **Title bar** | Shows the original and remixed composition titles |
| **Change list** | Itemized summary of all mutations (tempo change, key change, instrument swaps, etc.) with category icons |
| **Metadata bar** | BPM, key, track count, and note count of the remixed version |

### Actions

| Button | Effect |
|--------|--------|
| **Accept** | Apply the remix -- replaces the current composition with the remixed version |
| **Try Again** | Discard this remix and generate a new one |
| **Cancel** | Keep the original composition unchanged |

Press **Escape** or click the modal backdrop to cancel. Each "Try Again" generates a completely new random variation.

---

## Soundprint / Album Art

Click the **Album Art** button (framed image icon) to generate a high-resolution square image suitable for album covers, social media posts, or print.

### How It Works

1. The fractal canvas is temporarily resized to 2048 x 2048 pixels
2. A high-resolution frame is rendered at the current fractal state
3. A radial vignette overlay is composited for depth
4. The composition title is rendered in gold text at the bottom center
5. Key and tempo metadata appear as a subtitle below the title
6. The canvas is restored to its original size
7. The PNG image downloads automatically

### Output

| Property | Value |
|----------|-------|
| **Resolution** | 2048 x 2048 pixels |
| **Format** | PNG |
| **Filename** | `<title>-album-art-<timestamp>.png` |
| **Overlay** | Title in gold, key and tempo subtitle in white |

The image captures the exact fractal state including all post-processing effects (bloom, vignette, chromatic aberration, etc.).

---

## Video Export

Click the **Video** button (film icon) to open the export configuration modal. This performs a full offline render of the composition as a video file.

### Export Options

| Setting | Choices |
|---------|---------|
| **Resolution** | 720p (1280x720), 1080p (1920x1080), 4K (3840x2160) |
| **Orientation** | Landscape or Portrait (swaps width and height) |
| **Frame Rate** | 30 fps or 60 fps |
| **Format** | MP4 or WebM |
| **Quality** | 10%--100% slider |

### Export Phases

The export process has four phases, each shown with a progress bar, percentage, and ETA:

| Phase | Description |
|-------|-------------|
| **Rendering audio** | Offline audio rendering via Tone.js |
| **Analyzing audio** | Pre-computing per-frame energy, beat, and spectral data |
| **Rendering frames** | Frame-by-frame fractal rendering at the target resolution |
| **Encoding video** | Muxing frames and audio into the final video file |

Click **Cancel** during any phase to abort the export. The fractal canvas is restored after export completes or is cancelled.

---

## Moment Capture

A rolling 15-second video buffer that lets you save beautiful moments as they happen, without needing to plan ahead.

### Usage

1. Click the **REC** button to start recording. The button turns red and the dot pulses to indicate active capture
2. The **Save** button next to it shows the current buffer duration (e.g., "Save 12s"), updating every second
3. When you see something beautiful, click **Save** to download the last 15 seconds as a video file. You can save while recording is active, or stop recording first and then save -- the Save button remains available as long as there are recorded chunks in the buffer
4. Click **REC** again to stop recording

### Technical Details

| Property | Value |
|----------|-------|
| **Buffer duration** | Rolling 15 seconds (older data is discarded) |
| **Frame rate** | 30 fps capture stream |
| **Bitrate** | 5 Mbps |
| **Format** | WebM (VP9 preferred, VP8 fallback) or MP4 |
| **Filename** | `fractal-moment-<timestamp>.webm` |

The recorder uses `canvas.captureStream(30)` with `MediaRecorder`, chunking data every second for granular buffer trimming. The Save button is enabled whenever recorded chunks exist in the buffer, regardless of whether capture is still active. Both buttons are hidden in OBS mode.

---

## Gallery

Click the **Gallery** button to navigate to the composition gallery page (`#/gallery`). The gallery displays compositions published by all users.

### Gallery Features

| Feature | Description |
|---------|-------------|
| **Fractal thumbnails** | Each card shows a fractal thumbnail image captured at publish time (see [Interactive Guide](interactive-guide.md#fractal-thumbnail-gallery)) |
| **Skeleton loading** | Shimmer placeholder cards are displayed while compositions are being fetched from the server |
| **Search** | Search compositions by title with debounced text input |
| **Grid view** | Compositions displayed as visual cards with thumbnail, title, author, key, tempo, and track count |
| **Emotional reactions** | React to compositions with emotion pills (heart, sparkles, wave, fire, leaf) |
| **Pagination** | "Load More" button fetches additional results (20 per page) |
| **Load** | Click a composition card to load it into the viewer for playback |
| **Fork** | Create your own copy of a published composition to modify |

When the gallery has few or no compositions, an empty state card appears with step-by-step instructions: "Create a new composition in the editor and publish it here" with a link to the editor.

Click the back arrow to return to the viewer.

---

## Publish

Click the **Publish** button (upload icon) to publish the current composition to the gallery API server.

### How It Works

1. A fractal thumbnail (320x180 JPEG) is automatically generated from the current visual state
2. A prompt asks for your name (optional)
3. The composition and thumbnail are uploaded to the API server
4. On success, a toast notification shows the published composition's ID
5. The composition becomes visible in the Gallery with its fractal thumbnail for all users to browse and fork

Publishing requires the gallery API server to be running.

---

## Jam Session

Click the **Jam** button to start or join a real-time collaborative session with other musicians. Jam sessions allow multiple people to work on the same composition simultaneously.

### Getting Started

The Jam modal offers two tabs:

| Tab | Action |
|-----|--------|
| **Start a Jam** | Create a new session with a display name. The current composition becomes the session's starting point |
| **Join a Jam** | Enter a session ID and display name to join an existing session |

### Collaboration Features

| Feature | Description |
|---------|-------------|
| **Track locking** | Lock a track to edit it exclusively -- prevents conflicts |
| **Live cursors** | See other participants' cursor positions in real-time |
| **Synchronized transport** | Play, pause, and stop commands sync across all participants |
| **Chat** | Built-in text chat in the session sidebar panel |
| **Participant list** | Shows all connected musicians with color-coded identifiers |

### Session Panel

Once connected, a sidebar panel appears showing:
- Session ID (for sharing with others)
- **Copy Invite Link** button -- generates a full URL with `?jam=SESSION_CODE` and copies it to the clipboard for easy sharing with collaborators
- Participant list with color indicators
- Chat messages area with text input
- Leave button to disconnect

Up to 4 musicians can collaborate in a single session. Jam sessions require the API server to be running.

---

## Visual Polish

The viewer includes several interaction feedback enhancements:

- **Button ripple effects** — Gold radial ripple animation on all button clicks
- **Mode crossfade animation** — When cycling modes, the label slides out vertically and the new label slides in, with a brief border pulse
- **Slider fill tracks** — Audio reactivity and symmetry sliders show a gold gradient fill from left to thumb
- **Theme swatch hover preview** — Hovering a theme swatch shows the theme name and a horizontal palette gradient strip as a tooltip. The swatch scales up with elastic easing
- **Vibe preset buttons** — 5 quick-access emoji buttons in the controls bar for instant atmosphere changes

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| **Space** | Play / Pause (after audio is started). When Beat Stomp is active, fires a kick drum instead |
| **W** | Toggle Conductor Wand -- pointer controls fractal shape (see [Interactive Guide](interactive-guide.md#conductor-wand)) |
| **F** (hold) | Freeze Frame -- freeze the fractal, release for bloom-burst explosion (see [Interactive Guide](interactive-guide.md#freeze-frame)) |
| **M** | Cycle visualization mode (forward through all 9 modes) |
| **Shift+O** | Toggle OBS / streaming mode (hide all UI) |
| **Shift+P** | Toggle FPS performance monitor |
| **?** | Open Help menu (guided tour, keyboard shortcuts, quick tips) |
| **Escape** | Close active modal (remix, share, export, jam) |

---

## Tips

- **Quick vibes from the controls bar** -- 5 vibe presets (Club Night, Deep Space, Campfire, Rainy Day, Sunrise) are accessible directly in the controls bar without opening the visual panel
- **Hover buttons for labels** -- all icon-only buttons in the controls bar expand to show text labels on hover, so you never have to guess what a button does
- **Start with a vibe** -- tap a vibe preset to instantly transform the visual experience, then fine-tune individual controls if desired
- **Capture beautiful moments** -- click the aperture icon to save stunning fractal frames as PNG wallpapers, or use Album Art for a polished square image with title overlay
- **Match the mood** -- try "Dreamy" mood for ambient music, "Intense" for electronic, "Clean" for classical
- **Lower reactivity for calm backgrounds** -- drag the Audio Reactivity slider down for a more stable, meditative visual
- **Solo instruments** -- open the mixer and solo a single track to see its particles in isolation
- **Seek by clicking** -- click anywhere on the Now Playing bar to jump to that point in the composition
- **Try all 9 modes** -- each visualization algorithm creates a completely different aesthetic; cycle through them with the Mode button. Stars and EQ Land are the newest additions
- **Click and drag the fractal** -- the gravity well bends the fractal toward your pointer for an instant "wow" moment
- **Hold F for dramatic drops** -- freeze the fractal during a buildup, then release at the beat drop for a bloom-burst explosion
- **Press W to conduct** -- the Conductor Wand lets you sculpt the fractal shape with your pointer
- **Auto theme detection** -- leave the theme set to "Auto" and it will choose the best palette based on your instruments and genre
- **Use Moment Capture for surprises** -- leave REC running during playback so you can save any unexpected beautiful moment from the last 15 seconds
- **Mood Conductor for live performance** -- drag the vertical slider to sweep from calm ambient to high-energy in real-time during a presentation or stream
- **Symmetry for mandalas** -- combine Radial 8 symmetry with the Kaleidoscope mode for intricate mandala patterns
- **Custom palettes** -- use the palette editor in the visual panel to create a unique color scheme that matches your brand or aesthetic
- **OBS streaming** -- append `?obs=1&bg=green` to the URL for a chroma-key-ready fractal overlay in your stream
- **Share your work** -- use the Share button to generate a link, or Publish to the gallery for others to discover and fork
- **Theremin for live expression** -- activate the theremin and play along with the composition by touching the fractal canvas
- **Remix for inspiration** -- click the dice icon to generate random variations; use "Try Again" to keep rolling until you find one you like
- **Export for social media** -- use Video Export at 1080p/30fps for high-quality social posts, or 4K for maximum fidelity
- **Collaborate in real-time** -- start a Jam session and share the session ID with friends to compose together live

---

## See Also

- **[Interactive Features Guide](interactive-guide.md)** -- gravity well, conductor wand, beat stomp, freeze frame, beat shatter, constellation and EQ landscape modes, instrument explorer, instrument cards, sound stickers, gallery thumbnails and reactions
- **[Editor Guide](editor-guide.md)** -- DAW-like editor with piano roll, track management, and sections
- **[Playground Guide](playground-guide.md)** -- step-sequencer loop creation
- **[Social Features Guide](social-guide.md)** -- gallery, publishing, forking, jam sessions
- **[Settings & Accessibility Guide](settings-guide.md)** -- keyboard shortcuts, touch gestures, FPS monitor, help system, guided tour, sidechain, reverb presets, responsive layout, accessibility
