# Midi-Fractal Interactive Features Guide

This guide covers the interactive visual and performance features that turn Midi-Fractal from a passive visualizer into a hands-on instrument. These features require zero musical knowledge and are designed for maximum "first touch" impact.

---

## Fractal Sculpting (Gravity Well)

Move your mouse or finger across the fractal canvas to bend and warp it in real-time. The fractal deforms toward your pointer like a gravity well, then springs back to its audio-driven state when you release.

### How to Use

| Action | Effect |
|--------|--------|
| **Click + drag on canvas** | Bends the fractal toward your pointer |
| **Release** | Fractal springs back over ~2 seconds |
| **Move while held** | Gravity well follows your pointer in real-time |

### Details

- Works on **all 9 visualization modes** (Julia, Mandel, Warp, Voronoi, Flow, Kaleid, RD, Stars, EQ Land)
- The gravity well uses a spring animation (lerp factor 0.05) for a smooth organic feel
- Coordinates are normalized to [0, 1] -- bottom-left is (0, 0), top-right is (1, 1)
- Does not activate when the Theremin or Beat Stomp is active, or when the Conductor Wand is engaged
- Works during playback and while paused

---

## Conductor Wand

Toggle a mode where your pointer position directly controls the fractal's shape parameter (juliaC), letting you sculpt the fractal like conducting an orchestra of light. Every position produces something beautiful -- there's no failure state.

### Activation

| Method | How |
|--------|-----|
| **Keyboard** | Press **W** to toggle on/off |
| **Visual indicator** | Cursor hides when active |

### How It Works

- Pointer coordinates [0, 1] are mapped to Julia parameter space [-1.5, 1.5]
- Center of screen (0.5, 0.5) maps to the Julia origin (0, 0)
- Moving to corners explores exotic fractal shapes
- The mapping covers the standard Julia parameter range where interesting shapes occur
- Release **W** to return to audio-driven fractal morphing

### Tips

- Combine with the **Dreamy** mood preset for flowing, trail-heavy visual feedback
- Try slow, circular motions for hypnotic spiral transitions
- Works best with **Julia** and **Kaleidoscope** modes

---

## Beat Stomp

A live drum pad that turns the spacebar (or a large tap zone on mobile) into a kick drum with synchronized visual explosions.

### Activation

A toggle button appears in the controls bar (between the Theremin and Moment Capture buttons). Click it to enable/disable Beat Stomp mode.

### Controls

| Input | Effect |
|-------|--------|
| **Spacebar** (when active) | Fires a kick drum note |
| **Visual feedback** | Each hit triggers a `zoom-punch` transition (0.3s) |
| **Particle burst** | Drum-style particles explode from the hit |

### Details

- When Beat Stomp is active, spacebar is captured for drum hits instead of play/pause
- Each hit emits a note through the same audio pipeline as regular playback
- Particles spawn through the `NoteEmitter` with the drums instrument style (explosive orange-red bursts)
- The zoom-punch transition creates a quick zoom-in/snap-back effect
- Disable Beat Stomp to restore normal spacebar play/pause behavior

---

## Freeze Frame

Hold a key to freeze the fractal into a crystalline still while audio continues playing. Release to trigger a dramatic bloom-burst explosion.

### Controls

| Action | Effect |
|--------|--------|
| **Hold F** | Freeze the fractal -- all visual parameters stop updating |
| **Release F** | Unfreeze + trigger `bloom-burst` transition (0.8s) |

### What Happens During Freeze

- The fractal captures a snapshot of all visual parameters (center, zoom, juliaC, palette, colors)
- Audio continues playing normally -- you hear the music but the visual is frozen
- Time still advances for subtle shimmer effects
- Gravity well and beat shatter effects continue to decay naturally
- Visual transitions still animate

### Performance Use

Freeze Frame is a dramatic "DJ drop" gesture:
1. Hold **F** during a buildup section
2. The visual freezes while the music intensifies
3. Release at the drop -- the bloom-burst explosion syncs with the musical climax
4. Zero skill required, always produces a satisfying result

---

## Beat Shatter

A screen-wide fragmentation effect that triggers on every detected beat. The fractal surface cracks into shards that briefly fly apart and snap back together.

### How It Works

- **Automatic** -- no activation needed, always responds to beats when music is playing
- Strong beats produce **large Voronoi shards** (shatter amount up to 0.8)
- Weak beats produce **fine edge crackling** (shatter amount ~0.16)
- Each shatter decays exponentially (12% per frame, ~30 frames to near-zero)
- Scales with the **Audio Reactivity** slider in the Visual Panel

### Intensity Control

| Audio Reactivity | Shatter Effect |
|-----------------|----------------|
| 100% (default) | Full shatter on beats |
| 50% | Half-strength shatter |
| 0% | No shatter |

Adjust in the Visual Panel (left slide-out) using the Audio Reactivity slider.

---

## Constellation Mode

A night-sky visualization where stars appear as notes play and luminous lines connect nearby stars into constellations. The camera slowly orbits through the stellar field.

### Visual Character

| Element | Description |
|---------|-------------|
| **Stars** | Multi-layer star field at 4 density scales, using hash-based positioning |
| **Constellations** | Grid-based bright stars connected by soft glow lines |
| **Nebula** | Flowing nebula clouds from FBM noise in the background |
| **Camera** | Slow orbit via juliaC parameters (0.2/0.15 tempo factors) |

### Audio Reactivity

| Audio Feature | Visual Effect |
|---------------|--------------|
| **Bass** | Constellation lines glow brighter |
| **Energy** | Star halos grow larger |
| **Overall** | Brightness scales with audioEnergy |

### Activation

| Method | How |
|--------|-----|
| **Visual Panel** | Click "Stars" in the Mode section |
| **Keyboard** | Press **M** to cycle modes (Stars is mode 8 of 9) |
| **Controls bar** | Click the Mode button to cycle |

### Default Parameters

| Parameter | Value |
|-----------|-------|
| Zoom | 0.3 |
| Color cycles | 1.5 |
| Max iterations | 100 |

---

## Spectral EQ Landscape

A synthwave-inspired mountain range where terrain height is driven by frequency band amplitude. Bass on the left forms massive slow ridges, highs on the right create jagged peaks.

### Visual Character

| Element | Description |
|---------|-------------|
| **Mountains** | 4 parallax layers using noise profiles, each modulated by different frequency bands |
| **EQ Bars** | 8 foreground equalizer bars (bass-heavy left, treble-heavy right) |
| **Sky** | Gradient with horizon glow and stars in the upper region |
| **Eruptions** | Beat peaks cause glow lines along ridge highlights |

### Audio Reactivity

| Audio Feature | Visual Effect |
|---------------|--------------|
| **Bass** | Drives close mountain layers |
| **Treble** | Drives distant mountain layers |
| **Energy** | Ridge highlights and eruption glow lines |
| **Beats** | Terrain eruption bursts |

### Activation

| Method | How |
|--------|-----|
| **Visual Panel** | Click "EQ Land" in the Mode section |
| **Keyboard** | Press **M** to cycle modes (EQ Land is mode 9 of 9) |

### Default Parameters

| Parameter | Value |
|-----------|-------|
| Zoom | 0.5 |
| Color cycles | 2.0 |
| Max iterations | 80 |

---

## Instrument Explorer

The Instrument Explorer is the full-featured instrument browser that appears when adding or changing a track's instrument. It replaces the simple dropdown with a rich, searchable interface.

### Layout

The explorer shows instruments organized into 9 categories with rich metadata for each:

| Category | Instruments |
|----------|------------|
| **Keys** | Piano, Organ, Clavinet, Harpsichord, Music Box, Rhodes |
| **Strings** | Strings, Pluck, Harp, Guitar, Cello |
| **Bass** | Bass, Sub Bass |
| **Synth** | Synth, Pad, Lead, Wobble, Noise, Supersaw |
| **Percussion** | Drums, Bells, Marimba, Timpani, Vibraphone, Glockenspiel |
| **Wind** | Brass, Woodwind, Flute |
| **Vocal** | Choir |
| **World** | Sitar, Kalimba, Tabla, Steel Pan, Accordion, Didgeridoo |
| **Nature** | Rain, Wind, Ocean |

### Features

| Feature | Description |
|---------|-------------|
| **Search** | Filter instruments by name, description, genre, or mood tags |
| **Category tabs** | Browse by instrument family |
| **Sound preview** | Click an instrument to hear a short preview phrase |
| **Descriptions** | Each instrument shows a short description of its sonic character |
| **Genre/mood tags** | Tags showing which genres and moods suit each instrument |
| **Recent instruments** | Quick access to your 8 most recently used instruments |

### Groove & Role Selection

After selecting an instrument, choose how notes are auto-generated:

**Groove templates:** Straight, Jazz Swing, Funk, Rubato, Push, Drag

**Roles:**

| Role | Label | What It Generates |
|------|-------|-------------------|
| **Melody** | Lead voice | Melodic lines with random contour shape |
| **Beat** | Rhythmic foundation | Drum patterns (random genre) or bass lines |
| **Fill** | Atmosphere & texture | Ambient textures |

### Density Slider

A sparse-to-dense slider controls the intensity of generated content:

| Position | Effect |
|----------|--------|
| **Very Sparse** | Minimal notes, lots of space |
| **Sparse** | Light coverage |
| **Moderate** | Balanced density |
| **Dense** | Thick, busy patterns |
| **Very Dense** | Maximum note coverage |

### How to Use

1. Click **+ Add Track** in the editor's Track Editor
2. The Instrument Explorer modal appears
3. Browse or search for an instrument
4. Click to preview its sound
5. Choose a groove style and role
6. Adjust the density slider
7. Click **Generate & Create** to create the track with notes, or **Create Blank** for an empty track

### Generation Details

- Uses the composition's key and, if available, its blueprint harmonic rhythm
- If no blueprint exists, a default I-IV-V-I (major) or i-iv-v-i (minor) chord progression is used
- Beat count is rounded up to the nearest multiple of 8
- Melody contour is randomly selected (arch, ascending, wave, plateau, descending, valley, random)
- Drum genre is randomly selected (rock, jazz, funk, electronic, hip-hop, latin)

---

## Instrument Personality Cards

A visual card-based browser showing all 38 instruments organized by category with rich metadata. Accessible from the viewer's controls or the editor.

### Card Content

Each instrument card displays:

| Element | Description |
|---------|-------------|
| **Name** | Instrument display name |
| **Category** | Color-coded category badge (Keys, Strings, Bass, etc.) |
| **Description** | Short description of the instrument's sonic character |
| **Particle shape** | The particle visual style spawned when this instrument plays |
| **Genre tags** | Genres where this instrument excels |
| **Mood tags** | Moods this instrument evokes |
| **Preview** | Click to hear a short demonstration phrase |

### Categories (9)

Keys, Strings, Bass, Synth, Percussion, Wind, Vocal, World, Nature — matching the Instrument Explorer organization.

---

## Sound Sticker Pack

20+ drag-and-drop "sound stickers" -- tiny pre-made musical phrases that can be placed onto any beat position. Each sticker is automatically transposed to the composition's current key.

### Accessing Stickers

The Sticker Panel is a collapsible panel in the editor's left sidebar (below the Track Editor).

### Categories

| Category | Stickers | Examples |
|----------|----------|---------|
| **Melody** | 6 | Jazz Lick, Rising Phrase, Falling Melody, Call & Response, Kalimba Pattern, Arpeggio Up |
| **Rhythm** | 3 | Four on Floor, Snare Fill, Syncopated Beat |
| **Bass** | 4 | Bass Groove, Walking Bass, Octave Bounce, Wobble Drop |
| **Texture** | 3 | Pad Swell, Choir Aah, String Tremolo |
| **Fill** | 4 | Harp Glissando, Bell Chime, Power Chord, Flute Trill |

### Interactions

| Action | Effect |
|--------|--------|
| **Single click** | Preview the sticker at 5x speed using a built-in synth |
| **Double click** | Place the sticker at beat 1 of the currently selected track |
| **Drag to piano roll** | Drop the sticker at any beat position |

### Transposition

Stickers use relative pitch offsets (semitones from root), so they automatically adapt to the composition's key:
- A "Jazz Lick" in C major plays C-Eb-F-G-F-Eb-C
- The same sticker in G major plays G-Bb-C-D-C-Bb-G
- Pitches are clamped to MIDI range 0-127

---

## Fractal Thumbnail Gallery

Published compositions now display fractal thumbnail images in the gallery, transforming the text-only card list into a visual mosaic.

### How Thumbnails Work

1. When you click **Publish**, the current fractal state is rendered at 320x180 pixels (16:9)
2. The thumbnail is encoded as a base64 JPEG (75% quality) to minimize payload size
3. The thumbnail is stored alongside the composition in the API server
4. Gallery cards display the thumbnail as the card header image

### Gallery Card Layout

Cards now have a visual header:

```
+-----------------------------+
|     [Fractal Thumbnail]     |
|     320x180 image           |
+-----------------------------+
| Title                       |
| Author                      |
| [genre] 120 BPM  4 tracks   |
| 2 days ago                  |
+-----------------------------+
| [Play]  [Fork]              |
| [reactions]                 |
+-----------------------------+
```

When no thumbnail is available (older compositions), a gradient placeholder with a music note icon is shown.

### Emotional Reactions

Gallery cards include reaction pills below the action buttons. Click a reaction to toggle it:

| Reaction | Emotion |
|----------|---------|
| Heart | Yearning |
| Sparkles | Triumphant |
| Wave | Melancholy |
| Fire | Building |
| Leaf | Serene |

Reactions are local (toggle on/off per session). Active reactions glow with a gold highlight.

---

## Keyboard Shortcuts Summary

| Key | Feature | Action |
|-----|---------|--------|
| **W** | Conductor Wand | Toggle juliaC pointer control |
| **F** (hold) | Freeze Frame | Freeze fractal, release for bloom-burst |
| **Space** | Beat Stomp (when active) | Fire kick drum |
| **M** | Mode cycle | Cycle through all 9 visualization modes |

---

## Tips

- **Gravity well for first impressions** -- show someone the app by having them click and drag on the fractal. Zero explanation needed
- **Conductor wand + Julia mode** -- the best combination for wand sculpting, since Julia mode responds most dramatically to juliaC changes
- **Beat stomp for parties** -- activate Beat Stomp, turn up the volume, and let anyone tap the spacebar in rhythm
- **Freeze at the drop** -- during a buildup section, hold F to freeze, then release right at the beat drop for a dramatic bloom-burst
- **Constellation for ambient** -- pair Constellation mode with the Dreamy mood preset and ambient music for a meditative star-gazing experience
- **EQ Landscape for electronic** -- the synthwave mountain range looks spectacular with bass-heavy electronic music
- **Stickers for quick ideas** -- drag a Jazz Lick or Bass Groove onto your track to get started, then modify individual notes in the piano roll
- **Instrument Explorer removes blank-canvas paralysis** -- when adding a track, browse instruments by category, preview sounds, then choose a groove and role to auto-generate starter notes
- **Instrument cards for discovery** -- browse instrument personality cards to understand each instrument's character, genres, and moods before choosing
- **Thumbnail gallery** -- publish your best compositions to build a visual portfolio in the gallery

---

## See Also

- **[Viewer Guide](viewer-guide.md)** -- visual controls, vibe presets, mixer, audio-reactive effects, and all 9 visualization modes
- **[Editor Guide](editor-guide.md)** -- DAW-like editor with piano roll, generation tools, and sections
- **[Social Features Guide](social-guide.md)** -- gallery, publishing, forking, jam sessions
- **[Playground Guide](playground-guide.md)** -- step-sequencer loop creation
- **[Settings & Accessibility Guide](settings-guide.md)** -- keyboard shortcuts, touch gestures, FPS monitor, help system, guided tour, responsive layout
