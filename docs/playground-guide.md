# Midi-Fractal Playground Guide

The Loop Playground is a simplified step-sequencer interface for quick loop creation. It renders the live fractal visualization as a full-screen background behind a semi-transparent overlay of sequencer pads and transport controls.

Navigate to the playground at `#/playground` or click the **Playground** button in the viewer controls bar.

---

## Layout

```
 +--------------------------------------------------------------+
 |  [<- Viewer]   Loop Playground   Bars: [2] [4] [8]  [Editor ->]  |
 +--------------------------------------------------------------+
 |                                                                |
 |              Full-Screen Fractal Canvas                        |
 |              (live WebGL visualization)                        |
 |                                                                |
 |  +----------------------------------------------------------+ |
 |  |  Step Sequencer Grid                                     | |
 |  |  Row labels (instrument + color) | Step pads             | |
 |  |  ...                              | ...                  | |
 |  +----------------------------------------------------------+ |
 |                                                                |
 |              [Clear]   [Play/Pause]   [Stop]                   |
 +--------------------------------------------------------------+
```

The fractal canvas fills the entire page (z-index 0) and the overlay sits on top with a semi-transparent background. This lets you create music while watching the visualization react in real-time.

---

## Header

The header bar runs across the top of the page with three groups:

| Element | Position | Description |
|---------|----------|-------------|
| Back to Viewer | Left | Navigate back to the viewer |
| Title | Left | "Loop Playground" display text |
| Bar length selector | Center | Three buttons: 2, 4, or 8 bars. The active bar count is highlighted |
| Editor button | Right | Navigate to the full editor for advanced editing |

---

## Step Sequencer Grid

The grid is the core of the playground. It displays up to 8 rows (one per track) and a variable number of columns based on the bar length and time signature.

### Grid Structure

- **Rows** -- Each row represents a track from the composition (maximum 8 tracks displayed)
- **Columns** -- Steps within the loop. For 4/4 time, each bar has 16 columns (16th note resolution). For 3/4 time, each bar has 12 columns
- **Total steps** -- Bar count multiplied by steps per bar (e.g. 4 bars in 4/4 = 64 steps)

### Row Labels

Each row has a label on the left showing:
- A colored dot matching the instrument's color
- The track name
- Hovering shows the full track name and instrument type

### Step Numbers

A header row above the grid shows step numbers (1, 2, 3, ...). Beat boundaries (every 4 steps in 4/4) have a visual separator.

### Pads

Each cell in the grid is a clickable pad.

| State | Appearance |
|-------|------------|
| Inactive | Dark, transparent background |
| Active | Glows with the track's instrument-specific color |
| Playhead | Highlighted column showing the current playback position |

### Interactions

| Interaction | Action |
|-------------|--------|
| Click a pad | Toggle the step on or off |
| Click active pad | Toggle off |

When a pad is toggled, the change is sent to the composition via the step toggle callback, updating the actual note data.

### Playhead

During playback, the current step is highlighted across all rows. A vertical playhead line tracks the position. The playhead wraps around when it reaches the end of the loop range.

---

## Bar Length

The bar selector in the header controls how many bars the loop spans.

| Bars | Steps (4/4) | Loop Duration (at 120 BPM) |
|------|-------------|---------------------------|
| 2 | 32 | 4 seconds |
| 4 | 64 | 8 seconds |
| 8 | 128 | 16 seconds |

Changing the bar count:
- Expanding (e.g. 2 to 4) preserves existing step data and adds inactive steps for the new bars
- Shrinking (e.g. 8 to 4) truncates steps beyond the new range
- The loop region is automatically updated to match the new bar count

---

## Transport Controls

The bottom bar provides playback controls.

| Button | Description |
|--------|-------------|
| **Clear** | Reset all pads to inactive (clears the grid) |
| **Play / Pause** | Toggle playback. Shows a play triangle when stopped, pause bars when playing |
| **Stop** | Stop playback and reset the playhead to the beginning |

---

## Composition Integration

The playground grid populates from the existing composition:
- Tracks are loaded from the composition (up to 8)
- Existing notes within the loop range are mapped to the nearest step and shown as active pads
- Step toggles create or remove notes in the underlying composition data
- Changes sync back to the composition state, so switching to the editor or viewer reflects playground edits

### Empty State

If no tracks exist in the composition, the grid shows an empty state message directing you to add tracks in the editor.

---

## Tips

- **Quick beat sketching** -- Use the playground to tap out a rhythm or bassline, then switch to the editor for detailed note editing
- **Start with 2 bars** for tight loops, expand to 4 or 8 when you want longer patterns
- **Watch the fractal react** -- the full-screen visualization responds to your loop in real-time, giving immediate visual feedback
- **Combine with the editor** -- lay down a basic pattern in the playground, click "Editor" to add velocity variation, articulation, and additional instruments
- **Use Surprise Me first** -- generate a composition in the editor's Song Browser, then switch to the playground to experiment with the step grid

---

## See Also

- **[Interactive Features Guide](interactive-guide.md)** -- gravity well, conductor wand, beat stomp, freeze frame, constellation and EQ landscape modes, instrument explorer, instrument cards, sound stickers, gallery thumbnails
- **[Editor Guide](editor-guide.md)** -- full DAW-like composition editor with piano roll, generation tools, and story arc builder
- **[Viewer Guide](viewer-guide.md)** -- visual controls, vibe presets, mixer, and audio-reactive effects
- **[Social Features Guide](social-guide.md)** -- gallery, publishing, forking, jam sessions, shareable links, and moment capture
- **[Settings & Accessibility Guide](settings-guide.md)** -- keyboard shortcuts, touch gestures, FPS monitor, help system, guided tour, responsive layout, accessibility
