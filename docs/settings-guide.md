# Midi-Fractal Settings & Accessibility Guide

This guide covers the polish, resilience, and accessibility features that make Midi-Fractal reliable across devices, network conditions, and input methods. These features work across all views (viewer, editor, playground, gallery).

---

## Help System

A comprehensive onboarding and help system that guides new users and provides quick reference for experienced ones.

### Welcome Overlay

On first visit, a welcome overlay appears with three pathways:

| Option | Action |
|--------|--------|
| **Start Exploring** | Dismiss the overlay and explore freely |
| **Take the Tour** | Launch the guided tour |
| **Just Listen** | Start playback immediately |

The welcome overlay only appears once (tracked via localStorage). It can be re-shown from the Help menu.

### Guided Tour

A spotlight-driven walkthrough that highlights key interface elements one at a time with explanatory tooltips.

**Viewer Tour (7 steps):**

| Step | Element | Description |
|------|---------|-------------|
| 1 | Fractal Canvas | Explains gravity well interaction (click and drag) |
| 2 | Transport Controls | Play/pause and spacebar shortcut |
| 3 | Visual Modes | 9 visual styles and M key cycling |
| 4 | Quick Vibes | Instant atmosphere presets |
| 5 | Visual Panel | Theme, mood, and reactivity controls |
| 6 | Mixer Panel | Instrument volumes and particle styles |
| 7 | Navigation | Editor, Playground, and Gallery links |

**Editor Tour (6 steps):**

| Step | Element | Description |
|------|---------|-------------|
| 1 | Track List | Browse and select instrument tracks |
| 2 | Instrument Browser | Category-based instrument selection with previews |
| 3 | Sound Designer | Presets, macro sliders, and groove feel |
| 4 | Piano Roll | Click/drag note drawing and editing |
| 5 | Song Sections | Structure with energy and visual overrides |
| 6 | Preview | Playback with fractal visualization |

**Tour features:**
- Spotlight glow border around the target element
- Tooltip positioning adapts to element location (top/bottom/left/right/center)
- Keyboard navigation: arrow keys to step, Escape to exit
- Progress dots showing visited, current, and remaining steps
- Resume capability: saves progress and offers "Resume Tour" in the Help menu
- Mobile-responsive: bottom sheet positioning on small screens
- Accessible: ARIA live region announcements for screen readers

### Smart Hints

Context-sensitive tooltip messages that appear after specific user actions:

| Trigger | Hint |
|---------|------|
| First playback | "Tap the diamond on the left to change colors and visual style" (with Open Panel action) |
| First editor visit | "Click + Add Track to browse instruments with sound previews" |
| First gallery visit | "Click any composition to play it, or tap Remix to make your own version" |
| Idle on viewer | "Press ? for help, M to cycle visual modes, or Space to play" |
| Composition loaded | "Press Space or tap Play to hear the composition come alive" |
| Canvas hover | "Click and drag on the canvas to create glowing gravity wells" |

Smart hints can be toggled on/off in the Help menu settings. They auto-dismiss after 6-8 seconds.

### Help Menu

Press **?** or click the **Help** button (question mark icon) in the controls bar to open the Help menu modal. Sections:

| Section | Content |
|---------|---------|
| **Guided Tour** | Start, resume, or retake the tour |
| **Keyboard Shortcuts** | Opens the keyboard shortcut overlay |
| **Quick Tips** | Essential tips for all features |
| **Pages** | Links to Viewer, Editor, Playground, and Gallery |
| **Settings** | Toggle smart hints on/off |

Press Escape, click Close, or click the backdrop to dismiss.

---

## Toast Notifications

Non-blocking notification messages appear in the top-right corner of the screen, providing feedback for important actions without interrupting your workflow.

```
                              ┌────────────────────────────┐
                              │ [icon] Message text    [x] │
                              └────────────────────────────┘
                              ┌────────────────────────────┐
                              │ [icon] Another toast   [x] │
                              └────────────────────────────┘
```

### Toast Types

| Type | Border Color | Icon | Behavior |
|------|-------------|------|----------|
| **Success** | Gold | Checkmark | Auto-dismisses after 4 seconds |
| **Error** | Red | Cross | Persists until manually dismissed |
| **Info** | Blue | Info circle | Auto-dismisses after 4 seconds |
| **Warning** | Amber | Warning triangle | Auto-dismisses after 4 seconds |

### Behavior

- Maximum **3 toasts** visible at once; older toasts are evicted when the limit is exceeded
- Each toast has a **dismiss button** (x) to close it manually
- Toasts slide in from the right with a smooth animation and slide out when dismissed
- Maximum width of 360px to avoid blocking the visualization

### When Toasts Appear

| Event | Toast Type | Example Message |
|-------|-----------|-----------------|
| Publish success | Success | "Published! ID: abc123" |
| Publish failure | Error | "Failed to publish. Is the API server running?" |
| Screenshot saved | Success | "Screenshot saved" |
| Screenshot failure | Error | "Screenshot failed" |
| WebSocket disconnected | Warning | "Disconnected -- changes will sync when reconnected" |
| WebSocket reconnected | Success | "Reconnected -- synced 3 queued changes" |
| Draft found on load | Info | "Unsaved draft found. Click here to restore." |
| Jam session failure | Error | "Failed to start jam session. Is the API server running?" |
| Composition saved | Success | "Saved {name}" |
| MIDI imported | Success | "MIDI file imported" |
| MIDI import failed | Error | "Failed to import MIDI file" |
| Section added | Success | "Section added" |
| Section removed | Info | "Section removed" |
| Track deleted | Info | "Track deleted" |
| Notes generated | Success | "Generated N notes" |
| Clipboard copy | Success | "Copied to clipboard" |

---

## Local Draft Auto-Save

Compositions are automatically saved to the browser's IndexedDB storage, protecting against data loss from browser crashes, accidental tab closures, or server disconnections.

### How It Works

1. Every time the composition state changes, a debounced save is scheduled
2. The save fires after **2 seconds** of inactivity (debounce period)
3. If changes continue flowing, a maximum interval of **30 seconds** ensures periodic saves regardless of activity
4. The draft is stored under a single key (`current-draft`) with a timestamp

### Draft Recovery

When the application loads:
- If a draft exists in IndexedDB and is less than **24 hours** old, an info toast appears: "Unsaved draft found. Click here to restore."
- Drafts older than 24 hours are silently ignored

### Technical Details

| Property | Value |
|----------|-------|
| Storage | IndexedDB (`midi-fractal` database, `drafts` store) |
| Debounce interval | 2 seconds |
| Maximum save interval | 30 seconds |
| Draft expiry | 24 hours |
| Key | `current-draft` |

Auto-save operates silently in the background with no performance impact. If IndexedDB is unavailable (e.g., private browsing in some browsers), a console warning is logged and auto-save is disabled gracefully.

---

## Disconnect Resilience

When the WebSocket connection to the MCP server is lost, the application continues to function and queues outgoing messages for delivery when the connection is restored.

### Message Queue

| Property | Value |
|----------|-------|
| Queue capacity | 50 messages |
| Flush behavior | All queued messages sent immediately on reconnect |
| Overflow | Messages dropped when queue is full (logged to console) |

### User-Facing Behavior

1. **On disconnect**: A warning toast appears -- "Disconnected -- changes will sync when reconnected"
2. **While disconnected**: All commands (mute, volume, save, etc.) are queued silently
3. **On reconnect**: Queued messages are flushed to the server, and a success toast appears -- "Reconnected -- synced N queued changes"
4. **Auto-reconnect**: The `StateManager` automatically attempts to reconnect after disconnection

The connection status indicator in the controls bar also updates to reflect the current state (green dot when connected, red when disconnected).

---

## Responsive Layout

The interface adapts to different screen sizes using two breakpoints.

### Tablet Breakpoint (768px and below)

| Element | Change |
|---------|--------|
| **Controls bar** | Smaller padding (8px 14px), reduced gap (6px), tighter border-radius (28px) |
| **Buttons** | Smaller font (10px), reduced padding |
| **Icon buttons** | Screenshot and share buttons use compact padding |
| **Visual panel** | Full-width overlay |
| **Mixer panel** | Full-width overlay |
| **Panel toggles** | Repositioned to bottom edge (90px from bottom) |
| **Library dropdown** | Constrained to 280px width |
| **Title watermark** | Reduced font size (0.55rem) |

### Phone Breakpoint (480px and below)

| Element | Change |
|---------|--------|
| **Controls bar** | Wraps to two rows (`flex-wrap: wrap`), centered, reduced padding, tighter radius (20px) |
| **Buttons** | Smallest font (9px), minimal padding |
| **Low-priority buttons** | Hidden entirely (`.controls-hide-mobile` class) |
| **Sanskrit overlay** | Hidden |
| **Title watermark** | Hidden |
| **Visual/Mixer panels** | Full-width overlays |
| **Library dropdown** | Constrained to 240px, max height 320px |
| **Share modal** | 95% width, reduced padding |

---

## Touch Gesture Support

On touch-enabled devices, the fractal canvas responds to gestures for core interactions.

### Gestures

| Gesture | Action | Details |
|---------|--------|---------|
| **Pinch** (two fingers) | Zoom the fractal | Relative pinch distance maps to zoom delta |
| **Swipe left** (one finger) | Next visualization mode | Cycles forward through the 9 modes |
| **Swipe right** (one finger) | Previous visualization mode | Cycles backward through the 9 modes |
| **Tap** (one finger) | Toggle play/pause | Quick touch toggles playback |

### Detection Thresholds

| Threshold | Value | Purpose |
|-----------|-------|---------|
| Swipe detection | 30px horizontal, 1.5x more than vertical | Prevents accidental swipes on diagonal movement |
| Swipe commit | 60px horizontal | Minimum distance to trigger a mode change |
| Tap maximum duration | 300ms | Longer touches are not treated as taps |
| Tap maximum movement | 15px | Larger movements are treated as swipes, not taps |

Pinch gestures use `preventDefault()` to avoid native browser zoom. Swipe and tap share the single-finger touch path: the system decides between them based on movement distance and duration at touch end.

---

## ARIA Accessibility

The application includes ARIA attributes and semantic markup for screen reader support and keyboard navigation.

### Page Structure

| Element | ARIA Attribute | Value |
|---------|---------------|-------|
| `<body>` | `role` | `application` |
| Viewer page | `role` | `main` |
| Editor page | `role`, `aria-label` | `region`, "Composition editor" |
| Playground page | `role`, `aria-label` | `region`, "Loop playground" |
| Gallery page | `role`, `aria-label` | `region`, "Composition gallery" |
| Canvas | `aria-label` | "Fractal visualization canvas" |

### Interactive Controls

| Element | ARIA Attribute | Value |
|---------|---------------|-------|
| Controls bar | `role`, `aria-label` | `toolbar`, "Playback and composition controls" |
| Start Audio button | `aria-label` | "Start audio engine" |
| Play/Pause button | `aria-label` | "Play or pause composition" |
| Stop button | `aria-label` | "Stop playback" |
| Mode button | `aria-label` | "Cycle visualization mode" |

### Panels

| Element | ARIA Attributes |
|---------|----------------|
| Visual panel toggle | `aria-label`, `aria-expanded` (updates on open/close) |
| Visual panel | `aria-label`, `aria-hidden` (updates on open/close) |
| Mixer panel toggle | `aria-label`, `aria-expanded` (updates on open/close) |
| Mixer panel | `aria-label`, `aria-hidden` (updates on open/close) |
| Keyboard help overlay | `role="dialog"`, `aria-label` |

### Mixer Track Controls

Each track in the mixer has contextual ARIA labels:
- Mute button: `aria-label="Mute TrackName"` or `"Unmute TrackName"`
- Volume slider: `aria-label="Volume for TrackName"`

### Skip Navigation

A skip-navigation link is the first focusable element in the document. It is visually hidden off-screen but becomes visible when focused via keyboard (Tab key), allowing keyboard users to jump directly to the controls bar.

---

## Keyboard Navigation

### Viewer Shortcuts

| Key | Action |
|-----|--------|
| **Space** | Play / Pause (fires kick drum when Beat Stomp is active) |
| **M** | Cycle visualization mode (forward through all 9 modes) |
| **W** | Toggle Conductor Wand (pointer controls fractal shape) |
| **F** (hold) | Freeze Frame (release for bloom-burst) |
| **Shift+O** | Toggle OBS / streaming mode |
| **Shift+P** | Toggle FPS performance monitor |
| **?** | Open Help menu (guided tour, keyboard shortcuts, quick tips) |
| **Esc** | Close Help menu, keyboard help overlay, or any open panel/modal |

All viewer shortcuts are suppressed when focus is inside an `<input>`, `<textarea>`, or `<select>` element, so they do not interfere with text entry in the editor or other forms.

### Keyboard Help Overlay

Press **?** to open the Help menu. From there, click "Show Keyboard Shortcuts" to open the keyboard shortcut overlay, which lists shortcuts organized by context (currently "Viewer" shortcuts).

| Feature | Detail |
|---------|--------|
| **Open** | Press `?` |
| **Close** | Press `Esc`, click the **Close** button, or click the backdrop |
| **Focus** | The Close button receives focus automatically when the overlay opens |
| **Style** | Dark glass panel with gold key badges, matching the application's visual theme |

For editor keyboard shortcuts (Cmd+Z, Cmd+C, arrow keys, etc.), see the [Editor Guide](editor-guide.md#keyboard-shortcuts).

---

## FPS Performance Monitor

A lightweight heads-up display for monitoring rendering performance. Useful for diagnosing frame drops or verifying smooth 60fps playback.

```
 ┌──────────────────────────────┐
 │ 60 FPS    16.7 ms    16384 P │
 └──────────────────────────────┘
```

### Toggle

Press **Shift+P** to show or hide the monitor.

### Displayed Metrics

| Metric | Label | Description |
|--------|-------|-------------|
| Frames per second | `FPS` | Rolling average over 60 frames |
| Frame time | `ms` | Average milliseconds per frame (lower is better) |
| Particle count | `P` | Current active particle count |

### Details

| Property | Value |
|----------|-------|
| Position | Top-left corner (8px from edges) |
| Averaging window | 60 frames |
| Pointer events | None (non-interactive, does not block clicks) |
| Overhead when hidden | Zero -- frame timing is only computed when visible |

The monitor uses monospace font for stable column alignment and gold-tinted text on a dark background to match the application's visual theme.

---

## Sidechain Compression

Classic EDM-style sidechain ducking, where one track's note onsets reduce the volume of another track. Typically used to make drums duck the bass, pad, or synth tracks for a pumping rhythmic effect.

### Setup

1. Open the **Editor** and locate the **Track Editor** in the left panel
2. On the track you want to duck (e.g., bass), find the **SC:** dropdown
3. Select the sidechain source track (e.g., drums)
4. When the source track plays notes, the target track's volume will be temporarily reduced

### Sidechain Dropdown

| Option | Effect |
|--------|--------|
| **SC:Off** | No sidechain -- normal volume at all times |
| **SC:TrackName** | Duck this track whenever the selected source track plays a note |

The dropdown appears in the per-track action row alongside the instrument selector, Solo, Mute, Clear, and Delete controls.

### Ducking Parameters

| Parameter | Value |
|-----------|-------|
| Duck amount | -12 dB (0.25 linear gain) |
| Attack | 10ms (fast duck) |
| Release | 200ms (smooth recovery) |

### How It Works

When the source track triggers a note during playback, the sidechain gain node on the target track rapidly ramps down to 0.25 (10ms attack), then smoothly recovers back to 1.0 (200ms release). This creates the characteristic "pumping" effect heard in electronic dance music.

The sidechain routing is set up when the composition is scheduled for playback. Multiple tracks can be ducked by the same source, and each track can have at most one sidechain source.

---

## Convolution Reverb

The master audio chain includes a reverb unit that can be switched between the default algorithmic reverb and four convolution reverb presets. Convolution reverb uses synthetically generated impulse responses to simulate realistic acoustic spaces -- no external audio files are needed.

### Accessing the Reverb Selector

1. Open the **Editor** view
2. In the left panel, expand the **Visual Editor** section
3. Scroll to the **Master Reverb** subsection
4. Select a preset from the **Preset** dropdown

### Reverb Presets

| Preset | Duration | Decay | Rolloff | Character |
|--------|----------|-------|---------|-----------|
| **Algorithmic (Default)** | -- | -- | -- | Standard Tone.js algorithmic reverb, 3s decay. Fast and lightweight |
| **Concert Hall** | 3.0s | Warm | 8 kHz | Spacious hall with natural warmth |
| **Cathedral** | 5.0s | Slow | 4 kHz | Dark, expansive space with long tail |
| **Plate** | 1.5s | Fast | 16 kHz | Bright, tight reverb for percussive clarity |
| **Small Room** | 0.8s | Very fast | 10 kHz | Intimate, close-miked feel |

### How It Works

Each convolution preset generates a synthetic impulse response (IR) at runtime:
1. White noise is filtered through a one-pole lowpass filter at the preset's rolloff frequency
2. An exponential decay envelope is applied based on the preset's duration and decay rate
3. The IR is generated in stereo and loaded into a `Tone.Convolver` node
4. The convolver replaces the algorithmic reverb in the master audio chain

Switching presets is seamless -- the old reverb is disconnected and disposed, and the new convolver is inserted into the chain. Switching back to "Algorithmic" restores the original lightweight reverb.

The convolution reverb wet mix is set to 0.3 (30% wet signal).

---

## Architecture: Modular Wiring

The application's `main.ts` creates all subsystem instances and delegates wiring to four focused modules. This separation keeps each module small and testable.

### AppContext

The `AppContext` interface is a shared container holding references to every subsystem instance: renderer, mapper, player, analyzer, particle system, panels, controls, and more. It also holds mutable state like the current playback status.

### PlaybackState

The `PlaybackState` interface tracks mutable playback data that multiple wiring modules need to read and write:

| Field | Type | Purpose |
|-------|------|---------|
| `playing` | boolean | Whether audio is currently playing |
| `currentSoloIds` | Set<string> | Track IDs that are currently soloed |
| `currentAnalysis` | AudioAnalysis | Latest audio analysis snapshot |
| `currentDt` | number | Delta time from the render loop |
| `currentTime` | number | Current playback time |

### Wiring Modules

| Module | File | Responsibility |
|--------|------|----------------|
| **control-wiring** | `src/wiring/control-wiring.ts` | Keyboard shortcuts, OBS mode, controls bar callbacks, touch gestures, theremin/moment-capture button insertion |
| **visual-wiring** | `src/wiring/visual-wiring.ts` | State update dispatch to mapper/renderer/particles/agents/mixer, theme/mode/camera/layer/transition handlers, visual panel callbacks, auto-save draft storage, connection status toasts |
| **audio-wiring** | `src/wiring/audio-wiring.ts` | Playback commands from MCP server, beat/note event dispatch to mapper/agents/word-rain/particles, theremin note routing, seek from now-playing bar |
| **route-wiring** | `src/wiring/route-wiring.ts` | Router page switching (viewer/editor/playground/gallery), lazy page initialization, canvas relocation between views, URL composition loading, sidechain/reverb forwarding to player |

### Initialization Flow

```
main.ts
  1. Instantiate all subsystems
  2. Build AppContext
  3. wireControls(ctx)     -- keyboard, gestures, OBS, controls bar
  4. wireVisuals(ctx)      -- state -> all visual subsystems, auto-save
  5. wireAudio(ctx)        -- playback commands, beat/note events
  6. wireRoutes(ctx)       -- router, page switching, URL loading
  7. Create render loop
  8. Render initial idle frame
```

---

## Tips

- **Check FPS during playback** -- press Shift+P to see if you are hitting 60fps. If frame time exceeds 20ms, try switching to a simpler visualization mode (Julia or Flow) or reducing particle intensity
- **Use keyboard shortcuts** -- Space for play/pause and M for cycling modes are the fastest way to explore
- **Press ? for a cheat sheet** -- the keyboard help overlay is always one keypress away
- **Touch users: pinch to zoom** -- two-finger pinch on the fractal canvas zooms in and out of the fractal
- **Swipe to explore modes** -- on mobile, swipe left or right across the canvas to cycle through visualization modes
- **Sidechain for punch** -- set the bass track's sidechain source to the drums for a classic EDM pumping effect
- **Try different reverb spaces** -- Cathedral reverb adds dramatic atmosphere to pad and choir tracks; Plate reverb keeps drums punchy
- **Trust the auto-save** -- your work is continuously saved to the browser. If the tab crashes or the server disconnects, your changes are preserved
- **OBS mode for streaming** -- append `?obs=1` to the URL or press Shift+O to hide all UI for a clean fractal overlay
- **Disable HD samples** -- append `?samples=0` to the URL to use only synthesized instruments (useful for low bandwidth or OBS mode). You can also set `midi-fractal-use-samples` to `false` in localStorage
- **Narrow screens** -- on phones, the controls wrap to two rows and low-priority buttons are hidden to keep essential transport controls accessible

---

## See Also

- **[Interactive Features Guide](interactive-guide.md)** -- gravity well, conductor wand, beat stomp, freeze frame, constellation and EQ landscape modes, instrument explorer, instrument cards, sound stickers, gallery thumbnails
- **[Viewer Guide](viewer-guide.md)** -- visual controls, vibe presets, screenshot export, mixer, audio-reactive effects, and post-processing
- **[Editor Guide](editor-guide.md)** -- DAW-like editor with piano roll, track management, generation tools, and sections
- **[Playground Guide](playground-guide.md)** -- step-sequencer loop creation with fractal background
- **[Social Features Guide](social-guide.md)** -- gallery, publishing, forking, jam sessions, shareable links, and moment capture
