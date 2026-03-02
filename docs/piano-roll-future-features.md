# Piano Roll — Future Features

All originally planned features have been implemented.

## Implemented Features

### 5. Articulation Editing ✓
Right-click context menu on notes with 6 articulation options (Normal, Staccato, Legato, Accent, Tenuto, Ghost). Toolbar dropdown sets default + applies to selection. Visual: 2px color-coded left edge stripe + letter indicator. Full undo/redo support.

### 6. Velocity Curve Drawing ✓
Velocity draw mode cycles off → linear → arc. Click+drag in velocity lane draws a curve; all notes in range get interpolated velocity. Linear ramp and parabolic arc modes. Gold preview line while dragging.

### 7. Step Input Mode ✓
Toggle with ⌨ button. Piano-style keyboard mapping (A-K white keys, W/E/T/Y/U black keys). Z/X shift octave. Space = rest. Backspace = undo. Chord entry via ~80ms accumulation window. Teal step cursor shows position + octave.

### 8. Vertical Zoom ✓
Alt+scroll zooms vertically (0.5x–3.0x). All coordinate math, drawing, and hit-testing uses dynamic `keyHeight`. Note labels and piano key labels hide when zoomed too small.

### 9. Note Split / Join ✓
Cmd+B splits selected notes at playhead. Cmd+J joins adjacent same-pitch notes. Both use compound undo (deleted + added snapshots). Minimum split duration: 1/16 beat. Adjacency tolerance: 0.01 beats.

### 10. Advanced Selection Tools ✓
Toolbar "Select..." dropdown with: Same Pitch, Same Octave, Loop Region, High Velocity (>80), Low Velocity (<50), Similar Notes (same pitch, ±25% duration). Generic `selectByPredicate` helper.

### 11. MIDI Import/Export ✓
Uses `@tonejs/midi`. Export: downloads .mid file with GM program numbers, proper tempo/time signature, drum channel 10. Import: parses MIDI, creates tracks via WebSocket, maps GM programs to InstrumentType, converts seconds↔beats. Buttons in editor header.

### 12. Mini-map / Overview ✓
Toggleable 50px canvas above main canvas. Shows section color bands, ghost notes, current track notes, viewport rectangle, and playhead. Click/drag to jump/pan. Shares ResizeObserver with main canvas.
