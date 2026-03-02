# Piano Roll — Future Features

Features to implement in later sessions, roughly ordered by value.

## 5. Articulation Editing

Notes already store `articulation: 'normal' | 'staccato' | 'legato' | 'accent' | 'tenuto' | 'ghost'` and the `ExpressionEngine` processes them. But there's no UI to set articulation.

**Approach**: Right-click context menu on selected note(s) with articulation options. Or a toolbar dropdown that sets the default articulation for new notes + applies to selection. Visual: small icon/letter overlay on note body (S, L, A, T, G) or color-coded left edge.

**Files**: `piano-roll.ts` (context menu, drawing, state), types already exist.

---

## 6. Velocity Curve Drawing

Instead of per-note velocity bar dragging, draw a velocity curve across a beat range (ramp up, ramp down, arc). Common DAW feature for crescendo/decrescendo.

**Approach**: Add a "velocity draw" mode in the velocity lane. Click+drag draws a line; all notes whose startBeat falls within the line range get velocity interpolated from the line. Could support linear ramp (click start → drag to end) and arc (parabolic). Undo should capture all affected notes.

**Files**: `piano-roll.ts` (new interaction mode in velocity lane).

---

## 7. Step Input Mode

Advance the cursor by the selected duration and enter notes via keyboard (pitch keys like a piano keyboard). Fast note entry without mouse.

**Approach**: Toggle step-input mode (button or key). Show a cursor at the current beat position. Map keyboard keys to pitches (e.g., A-L for white keys, W-P for black keys, or use MIDI note letters). On key press: insert note at cursor position with current duration/velocity, advance cursor by duration. Support chord entry (hold multiple keys).

**Files**: `piano-roll.ts` (new mode, key mapping, cursor management).

---

## 8. Vertical Zoom

Currently only horizontal zoom exists (Ctrl/Cmd+scroll). Vertical zoom would change KEY_HEIGHT dynamically.

**Approach**: Add `zoomY` state (0.5x to 3x). Alt+scroll or pinch gesture changes it. Multiply KEY_HEIGHT by zoomY in all coordinate conversions (pitchToY, yToPitch) and drawing. Recalculate scroll bounds on change.

**Files**: `piano-roll.ts` (all pitch-related coordinate math, drawing).

---

## 9. Note Split / Join

Split a note at the playhead position into two notes. Join adjacent same-pitch notes into one.

**Approach**:
- **Split** (`Cmd+B`): For each selected note that spans the playhead, create two notes at the split point preserving velocity and articulation.
- **Join**: Select adjacent same-pitch notes, `Cmd+J` merges them into one note spanning the full range, keeping the first note's velocity.

**Files**: `piano-roll.ts` (new methods, keyboard bindings).

---

## 10. Advanced Selection Tools

Select by pitch range, beat range, or velocity threshold. Power-user editing.

**Approach**: Toolbar dropdown or keyboard shortcuts. "Select all in octave", "Select all above/below velocity N", "Select all in beat range N-M". Could also add "Select similar" (same pitch, same duration).

**Files**: `piano-roll.ts` (selection filter methods).

---

## 11. MIDI Import/Export

Load/save standard MIDI files (.mid). Natural bridge to external DAWs and tools.

**Approach**: Use a lightweight MIDI parser library (e.g., `midi-file` or `@tonejs/midi`). Import: parse MIDI tracks → create Track objects with notes. Export: serialize current track(s) to MIDI format. Add import/export buttons to the editor toolbar or song browser.

**Files**: New `midi-io.ts` utility, `editor-page.ts` or `song-browser.ts` (UI), `package.json` (dependency).

---

## 12. Mini-map / Overview

A small zoomed-out view showing the full track for quick navigation (useful for long compositions).

**Approach**: Small canvas (e.g., 100px tall) above or below the main piano roll. Renders all notes as tiny colored dots/lines. Shows a viewport rectangle indicating the current scroll position. Click/drag on mini-map to navigate. Could overlay section colors.

**Files**: `piano-roll.ts` or new `mini-map.ts` component, `editor-page.ts` (layout).
