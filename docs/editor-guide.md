# Midi-Fractal Editor Guide

The editor is a built-in DAW-like interface for composing music directly in the browser. It features a split-view layout with track management on the left and a tabbed right panel containing a fractal preview and a full piano roll editor.

---

## Getting Started

Navigate to the editor by clicking the **Edit** button in the viewer. The editor opens a split-view:

- **Left panel** — Composition browser, metadata, tracks, and sections
- **Right panel** — Two tabs: **Preview** (live fractal visualization) and **Piano Roll** (note editor)

Select a track in the left panel to begin editing its notes in the piano roll.

---

## Left Panel

### Song Browser

Browse, load, and manage saved compositions.

| Action | Description |
|--------|-------------|
| Search | Filter compositions by name |
| Load | Restore a saved composition |
| Delete | Remove a composition (with confirmation) |
| New Composition | Start with a blank slate |

The browser collapses automatically after loading a composition to focus on editing.

### Metadata Editor

Edit composition-level properties. Changes are sent to the server immediately.

| Field | Range | Description |
|-------|-------|-------------|
| Title | Text | Composition display name |
| Tempo | 20–300 BPM | Playback speed |
| Key | Root + Mode | Tonal center (e.g. C major, A minor). Also used by snap-to-scale in the piano roll |
| Time Signature | Num / Denom | Meter (e.g. 4/4, 3/4) |

### Track Editor

Manage the composition's instrumental tracks.

**Track list** — Each track shows:
- Color bar matching the instrument
- Track name and instrument type
- Note count badge

**Per-track controls:**

| Control | Description |
|---------|-------------|
| Instrument dropdown | Change the instrument (22 types available) |
| **S** (Solo) | Toggle solo — only soloed tracks play. Multiple tracks can be soloed simultaneously |
| **M** (Mute) | Toggle mute — silences this track |
| Clear | Remove all notes from the track (keeps the track) |
| Del | Delete the entire track (two-click confirmation: first click shows "Sure?", confirm within 3 seconds) |

**Adding a track** — Click **+ Add Track** in the header. Enter a name (optional, auto-generated if blank) and select an instrument. Press Enter or click Create.

**Selecting a track** — Click a track row to select it. The piano roll tab activates automatically and loads that track's notes. Click again to deselect.

**Available instruments (22):**
`piano`, `strings`, `bass`, `synth`, `drums`, `organ`, `bells`, `pluck`, `pad`, `lead`, `brass`, `woodwind`, `marimba`, `harp`, `guitar`, `sitar`, `kalimba`, `cello`, `flute`, `choir`, `subbass`, `wobble`

### Section Editor

Define the song's structural sections. Sections drive visual transitions and energy curves during playback.

| Field | Description |
|-------|-------------|
| Name | Display name (e.g. "Verse 1", "Big Drop") |
| Type | `intro`, `verse`, `chorus`, `bridge`, `outro`, `drop`, `breakdown`, `buildup`, `solo` |
| Start Beat / End Beat | Beat range for the section |
| Visual Mode | Optional override — switches visualization mode at section boundary |
| Visual Theme | Optional override — switches color theme at section boundary |
| Energy Level | 0.0–1.0, drives post-processing intensity |

A colored timeline shows all sections at a glance. Each section type has a distinct color.

---

## Right Panel

### Preview Tab

Displays the live WebGL fractal visualization. The same renderer canvas used in the viewer is moved into this tab, so you see the fractal respond to your composition in real-time.

### Piano Roll Tab

The main note editing canvas. Pitch rows run vertically (higher pitches at top), beats run horizontally.

**Layout:**
```
┌────────────────────────────────────────┐
│  Toolbar                               │
├──────┬─────────────────────────────────┤
│      │  Ruler (beat numbers, measures) │
│Piano │                                 │
│Keys  │  Grid (notes)                   │
│      │                                 │
│      ├─────────────────────────────────┤
│      │  Velocity Lane (optional)       │
└──────┴─────────────────────────────────┘
```

---

## Piano Roll Toolbar

The toolbar runs across the top of the piano roll.

| Control | Description |
|---------|-------------|
| **Draw** (✎) | Draw mode — click to add notes |
| **Select** (⟣) | Select mode — marquee drag to select notes |
| **§** | Toggle section overlay (colored bands showing song structure). Only visible when sections exist |
| **G** | Toggle ghost notes — show notes from other (non-muted) tracks in dim colors for context |
| **S** | Toggle snap-to-scale — constrain note pitches to the composition's key/scale |
| **V** | Toggle velocity lane — show/hide the velocity editing strip at the bottom |
| Velocity | Numeric input (1–127) — default velocity for new notes |
| Duration | Dropdown — default duration for new notes and grid snap resolution |
| Hint text | Context-sensitive shortcut reminders (updates per mode) |

**Duration options:** 1/16, 1/8T (triplet), 1/8, 1/4T (triplet), 1/4, 1/2, 1, 2, 4 beats

---

## Editing Modes

### Draw Mode (✎)

The default mode, optimized for adding notes quickly.

| Interaction | Action |
|-------------|--------|
| Click on empty grid | Add a note at that pitch/beat with default velocity and duration |
| Click on a note | Select it |
| Shift+click on a note | Toggle selection (add/remove from multi-selection) |
| Drag a note body | Move the note (changes pitch and/or beat position) |
| Drag a note's right edge | Resize the note's duration (minimum 0.25 beats) |
| Double-click a note | Delete it |

### Select Mode (⟣)

Optimized for selecting and manipulating groups of notes.

| Interaction | Action |
|-------------|--------|
| Drag on empty space | Marquee selection box — selects all notes that intersect the rectangle |
| Shift+drag on empty space | Add to existing selection with marquee |
| Click on a note | Select it (clears previous selection) |
| Shift+click on a note | Toggle selection |
| Drag a note body | Move the note (and all selected notes together) |
| Drag a note's right edge | Resize (all selected notes resize by the same delta) |
| Double-click on empty space | Add a note |
| Double-click on a note | Delete it |

---

## Keyboard Shortcuts

All shortcuts work when the piano roll is the active tab.

### Editing

| Shortcut | Action |
|----------|--------|
| **Cmd+Z** | Undo |
| **Cmd+Shift+Z** or **Cmd+Y** | Redo |
| **Cmd+A** | Select all notes |
| **Cmd+C** | Copy selected notes |
| **Cmd+V** | Paste at playhead position |
| **Cmd+D** | Duplicate selection (placed immediately after the original) |
| **Delete** or **Backspace** | Delete selected notes |

### Quantize & Transpose

| Shortcut | Action |
|----------|--------|
| **Cmd+Q** | Quantize — snap selected notes' start beats to the current grid |
| **Arrow Up** | Transpose selected notes up 1 semitone |
| **Arrow Down** | Transpose selected notes down 1 semitone |
| **Shift+Arrow Up** | Transpose up 1 octave (12 semitones) |
| **Shift+Arrow Down** | Transpose down 1 octave |

When **snap-to-scale** (S) is enabled, single-semitone arrow keys step through scale degrees instead of chromatic semitones.

### Navigation

| Shortcut | Action |
|----------|--------|
| **Escape** | Clear loop region |

---

## Mouse Interactions (Grid)

### Scrolling & Zooming

| Interaction | Action |
|-------------|--------|
| Mouse wheel | Scroll vertically (pitch) |
| Shift+wheel | Scroll horizontally (beats) |
| Trackpad two-finger scroll | Scroll both axes (deltaX = horizontal, deltaY = vertical) |
| Cmd/Ctrl+wheel | Zoom horizontally (0.3x to 4.0x) |

### Ruler (Top Timeline Bar)

| Interaction | Action |
|-------------|--------|
| Click and drag on ruler | Set loop region (drag left or right to define range) |
| Double-click on ruler | Clear loop region |

Loop bounds snap to the nearest beat when released. The loop is cleared if the region spans less than 1 beat.

### Velocity Lane (Bottom Strip)

| Interaction | Action |
|-------------|--------|
| Drag a velocity bar up/down | Adjust that note's velocity |

If the dragged note is part of a selection, all selected notes' velocities adjust together by the same amount. Velocity is clamped to 1–127.

### Hover Tooltip

Hovering over the grid displays a small tooltip showing the pitch name and beat position:

- **Over a note:** Shows the note's pitch and start beat (e.g. `C#4  beat 5.25`)
- **Over empty grid:** Shows the cursor's snapped position (e.g. `A3  beat 9`)

The tooltip is hidden during drag operations, when hovering over the ruler, velocity lane, or piano keys, and when the cursor leaves the canvas.

---

## Visual Features

### Grid Display

- **White key rows** — lighter background
- **Black key rows** — darker background
- **C note rows** — brighter divider line marking octave boundaries
- **Measure lines** — every 4 beats, bright gold with beat numbers
- **Beat lines** — between measures, subtle
- **Subdivision lines** — appear when duration is less than 1 beat (triplet subdivisions shown in purple)

### Piano Keys (Left Column)

- White and black keys drawn to match standard piano layout
- C notes labeled with octave (C1, C2, ... C7)
- When snap-to-scale is on, gold dots mark scale-tone keys

### Notes

- **Unselected notes** — blue with velocity-based opacity (louder = more opaque)
- **Selected notes** — gold with bright border
- **Hovered notes** — blue glow border
- **Resize handle** — small gold bar on the right edge (visible on hover/selection)

### Ghost Notes

When enabled (G button), notes from other non-muted tracks appear as dim, semi-transparent rectangles in their instrument's color. This provides harmonic context while editing.

### Section Overlay

When enabled (§ button) and sections exist:

- **Colored bands** — subtle tinted wash across the grid for each section
- **Top gradient** — colored glow at the top of each section
- **Boundary lines** — vertical lines with triangle notches at section edges
- **Ruler strips** — thin colored bars below the ruler
- **Labels** — frosted dark pills with section name/type in the top-left corner of each section

Each section type has a distinct color:
| Type | Color |
|------|-------|
| intro | Blue |
| verse | Green |
| chorus | Orange |
| bridge | Purple |
| outro | Light blue |
| drop | Red |
| breakdown | Navy |
| buildup | Gold |
| solo | Pink |

### Snap-to-Scale Highlighting

When enabled (S button):
- **Non-scale pitch rows** are dimmed with a darker overlay
- **Scale-tone piano keys** show a small gold dot indicator
- Note placement, dragging, and arrow-key transposition all constrain to scale tones

### Velocity Lane

When enabled (V button), a strip appears below the grid:
- Each note has a vertical bar whose height represents its velocity (1–127)
- Reference lines at 25%, 50%, and 75%
- Selected notes' bars are gold; unselected are blue
- Drag the top cap of a bar to adjust velocity

### Playhead

- Gold vertical line tracking the current playback position
- Triangle marker at the top of the ruler
- Subtle trailing gradient glow during playback

### Loop Region

- Semi-transparent gold highlight over the looped beat range
- Brighter highlight in the ruler
- Vertical edge lines with triangle markers

---

## Auto-Follow

During playback, the view automatically scrolls to keep the playhead visible (at approximately 25% from the left edge). Auto-follow disables when you manually scroll, and re-enables when playback starts again.

---

## Undo/Redo

The piano roll maintains an undo stack of up to 100 actions. Supported undo-able operations:

- Adding notes
- Deleting notes
- Moving notes (drag or transpose)
- Resizing notes
- Pasting / duplicating notes
- Velocity changes

The redo stack is cleared whenever a new action is performed. Undo/redo clears the current selection.

---

## Copy, Paste & Duplicate

- **Copy** (Cmd+C) — stores selected notes and their relative positions in an internal clipboard
- **Paste** (Cmd+V) — inserts clipboard notes at the playhead position, preserving relative intervals and timing. Pasted notes are auto-selected
- **Duplicate** (Cmd+D) — copies selected notes and places them immediately after the selection's time span. Duplicated notes are auto-selected

Paste and duplicate do **not** apply snap-to-scale, preserving the original relative intervals.

---

## Transport Controls

The editor header includes transport buttons:

| Button | Action |
|--------|--------|
| Play / Pause | Toggle playback |
| Stop | Stop playback and reset position |
| Save | Save the current composition |

A connection status indicator shows whether the WebSocket link to the MCP server is active.

---

## Pitch Range

The piano roll covers MIDI pitches 24 (C1) to 96 (C7) — a range of 6 octaves.

When a track is loaded, the view auto-centers on the note range with 4 semitones of padding. If the track has no notes, the view defaults to the C4 area.

---

## Tips

- **Start by setting the key** in the metadata editor, then enable snap-to-scale (S) in the piano roll for scale-aware editing
- **Use ghost notes** (G) to see other tracks' notes while editing for harmonic context
- **Adjust the grid** with the Duration dropdown to match your desired note resolution before drawing or quantizing
- **Loop a section** by dragging on the ruler, then edit notes while they loop for immediate feedback
- **Solo a track** in the track editor to hear just that instrument while editing
- **Use Cmd+D** to quickly build repetitive patterns — duplicate a phrase and transpose it
- **Quantize after recording** — if notes are slightly off-grid, select them and press Cmd+Q
