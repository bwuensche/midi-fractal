# Midi-Fractal Editor Guide

The editor is a built-in DAW-like interface for composing music directly in the browser. It features a split-view layout with track management on the left and a tabbed right panel containing a fractal preview and a full piano roll editor.

---

## Getting Started

Navigate to the editor by clicking the **Edit** button in the viewer. The editor opens a split-view:

- **Left panel** — Composition browser, metadata, tracks, and sections, organized into workflow groups
- **Right panel** — Two tabs: **Preview** (live fractal visualization) and **Piano Roll** (note editor)

### Panel Layout

The left panel organizes its sections into three labeled workflow groups:

| Group | Panels | Description |
|-------|--------|-------------|
| **Create** | Song Browser | Find and load compositions |
| **Compose** | Metadata, Tracks, Chord Palette, Sound Stickers | Build your music |
| **Structure & Visuals** | Sections, Story Arc, Visual Editor | Shape the journey |

On first load, only the essential panels (Song Browser, Metadata, Tracks) are expanded. Secondary panels (Chord Palette, Sound Stickers, Sections, Story Arc) start collapsed to reduce overwhelm. Click any panel header to expand it.

### Welcome Card

When the composition has zero tracks, a welcome card appears with three pathways:

| Option | Action |
|--------|--------|
| **Surprise Me** | Generate a full composition with one click |
| **Add a Track** | Pick an instrument and start building |
| **Start Empty** | Begin with a blank canvas |

The welcome card hides automatically once tracks are added.

### Contextual Help

Each panel header includes a **?** help icon that shows a tooltip on hover explaining the panel's purpose. For example, the Tracks panel tooltip reads "Each track is one instrument voice. Click a track to edit its notes."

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
| **Surprise Me** | Generate a full composition with one click (see below) |

The browser collapses automatically after loading a composition to focus on editing.

#### Quick Start ("Surprise Me")

Click the **Surprise Me** card in the Song Browser to open a modal that generates a complete playable composition. No musical knowledge required.

**Options:**

| Setting | Choices |
|---------|---------|
| Genre | Jazz, Electronic, Ambient, Rock, Classical, Hip-Hop, World |
| Mood | Calm, Neutral, Energetic |
| Duration | Short (32 beats), Medium (64), Long (128), Epic (192) |

**What it generates:**
- A new composition with title, tempo, key, visual theme, and visualization mode matched to the genre
- Song sections (intro, verse, chorus, etc.) with appropriate energy levels
- Multiple tracks with instrument-appropriate notes:
  - **Drums** — genre-matched drum pattern with fills
  - **Bass** — root+fifth bass line following the harmonic rhythm
  - **Pads/Strings** — sustained chords as textural backdrop
  - **Melodic instruments** — arch-contour melody with chord-tone emphasis

Click **Create** and the composition builds progressively — you'll see tracks and notes populate in real-time. The modal closes automatically when complete.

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
| Instrument dropdown | Change the instrument (38 types available) |
| **Solo** | Toggle solo — only soloed tracks play. Multiple tracks can be soloed simultaneously. Glows gold when active |
| **Mute** | Toggle mute — silences this track. Glows red when active |
| **Clear Notes** | Remove all notes from the track (keeps the track) |
| **Remove** | Delete the entire track (two-click confirmation: first click shows "Sure?", confirm within 3 seconds). A toast notification confirms deletion |

**Adding a track** — Click **+ Add Track** in the header. The **Instrument Explorer** modal appears, letting you browse all 38 instruments organized by category with sound previews, descriptions, and genre/mood tags. Choose a groove style (Straight, Jazz Swing, Funk, Rubato, Push, Drag) and a role (Melody, Beat, or Fill) with a density slider to auto-generate starter notes. Or click "Create Blank" for an empty track. See also [Interactive Guide](interactive-guide.md#guided-layer-builder) for role-based generation details.

**Selecting a track** — Click a track row to select it. The piano roll tab activates automatically and loads that track's notes. Click again to deselect.

**Available instruments (38):**

Instruments are organized into 9 categories in the Instrument Explorer for easy browsing:

| Category | Instruments |
|----------|------------|
| **Keys** | piano, organ, clavinet, harpsichord, musicbox, rhodes |
| **Strings** | strings, pluck, harp, guitar, cello |
| **Bass** | bass, subbass |
| **Synth** | synth, pad, lead, wobble, noise, supersaw |
| **Percussion** | drums, bells, marimba, timpani, vibraphone, glockenspiel |
| **Wind** | brass, woodwind, flute |
| **Vocal** | choir |
| **World** | sitar, kalimba, tabla, steelpan, accordion, didgeridoo |
| **Nature** | rain, wind, ocean |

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

A colored timeline shows all sections at a glance. Each section type has a distinct color. Toast notifications confirm when sections are added or removed.

### Story Arc Builder

A narrative-driven composition planner that turns song structure into a visual story. Located in the editor left panel in the **Structure & Visuals** group, it lets you design the energy arc and visual journey of your composition before writing any notes.

> **Confirmation dialog**: When applying a story arc to a composition that already has sections, a confirmation dialog shows the old and new section names and asks "Replace N existing sections with M new sections?" to prevent accidental overwrites. The dialog is skipped if the composition has no existing sections.

**Template selector** -- A dropdown with 7 pre-built narrative arcs:

| Template | Description | Cards |
|----------|-------------|-------|
| Hero's Journey | Mythic arc from humble beginnings through trials to triumph | Opening, Call to Adventure, Rising Action, Climax, Resolution, Epilogue |
| Sunrise to Sunset | The passage of a day, from first light through noon to starlit dusk | Dawn, Morning, Noon, Afternoon, Twilight, Night |
| Emotional Arc | Inner stillness through upheaval to cathartic release | Calm, Tension, Conflict, Catharsis, Peace |
| Electronic Build | Classic EDM arc with tension, release, and a massive final drop | Intro, Buildup, Drop, Breakdown, Final Build, Final Drop, Outro |
| Three-Act | Classical dramatic structure: setup, confrontation, resolution | Setup, Development, Confrontation, Resolution, Denouement |
| Nocturne | A night reverie: stillness, moonlit wandering, starlit dreams | Stillness, Moonrise, Wandering, Starlight, Fading |
| Storm Cycle | Gathering clouds, unleashed fury, eye of the storm, and aftermath | Gathering, Unleashed, Eye of the Storm, Second Wave, Aftermath |

Templates come pre-configured with section types, energy levels, beat lengths, and visual overrides (mode, theme, transition) suited to each narrative moment.

**Energy arc bar** -- A horizontal bar chart showing the energy progression across all cards. Each segment is proportionally sized by beat length and color-coded by section type. This gives you an at-a-glance view of the composition's dynamic shape.

**Card list** -- Draggable cards that represent each section in the arc. Each card header shows:

| Element | Description |
|---------|-------------|
| Drag handle | Grab to reorder cards via drag-and-drop |
| Section type pill | Color-coded badge with icon and type name (e.g. "drop", "verse") |
| Narrative name | The descriptive name (e.g. "Climax", "Eye of the Storm") |
| Energy bar | Small horizontal bar showing the energy level as a percentage |
| Beats badge | Beat count for this card (e.g. "32b") |
| Expand/collapse | Arrow button to show or hide card details |
| Delete | Remove the card from the arc |

Click the expand button or the card header to reveal the detail fields:

| Field | Description |
|-------|-------------|
| Name | Editable narrative name |
| Type | Section type dropdown (intro, verse, chorus, bridge, outro, drop, breakdown, buildup, solo) |
| Energy | Slider from 0% to 100% controlling post-processing intensity and fractal modulation |
| Beats | Beat count for this section (minimum 4, step of 4) |
| Mode | Optional visualization mode override (Auto, or one of 9 modes including Constellation and EQ Landscape) |
| Theme | Optional color theme override (Auto, or one of 16 themes) |
| Transition | Optional visual transition at section boundary (None, or one of 8 transition types) |

**Actions:**

| Action | Description |
|--------|-------------|
| **+ Card** | Add a blank card (defaults to verse, 50% energy, 16 beats). The new card auto-scrolls into view and opens expanded |
| **Apply to Composition** | Convert all cards into composition sections. Beats are assigned sequentially (card 1 starts at beat 1, card 2 follows immediately, etc.) |

**Drag-and-drop reordering** -- Drag a card by its handle to reposition it in the arc. A gold indicator shows where the card will be placed. The energy arc bar updates immediately after reordering.

**Section sync** -- When a composition already has sections, the Story Arc Builder populates its cards from the existing section data and attempts to match the current template.

### Chord Palette

A collapsible panel showing the 7 diatonic chords for the current key. Click any chord button to insert it into the selected track at the specified beat position.

**Chord grid** — 7 buttons in a row, each displaying:
- **Chord name** (e.g. "C", "Dm", "Bdim")
- **Roman numeral** (e.g. "I", "ii", "vii°")

The chords update automatically when you change the composition's key or mode in the metadata editor.

**Controls:**

| Control | Description |
|---------|-------------|
| At Beat | Beat position for chord insertion (auto-updates to playhead during playback) |
| Duration | Chord length: 1, 2, or 4 beats (default: 4) |
| Octave | Voicing register: 3, 4, or 5 (default: 4) |

**How it works:**
1. Select a track in the track editor
2. Set the beat position, duration, and octave
3. Click a chord button — a close-voiced chord (3 notes) is inserted as notes
4. The beat input auto-advances by the duration, so you can click chords sequentially to build a progression

The panel is grayed out with "Select a track to insert chords" when no track is selected.

### Sound Sticker Pack

A collapsible panel below the Track Editor containing 20+ drag-and-drop musical phrases. Stickers are pre-made note patterns (jazz lick, drum fill, bass groove, harp glissando, etc.) that auto-transpose to the composition's current key.

**Categories:** Melody, Rhythm, Bass, Texture, Fill

**Interactions:** Single-click to preview, double-click to place at beat 1, or drag to the piano roll for precise placement.

See the **[Interactive Guide](interactive-guide.md#sound-sticker-pack)** for the full sticker list and details.

---

## Right Panel

### Preview Tab

Displays the live WebGL fractal visualization. The same renderer canvas used in the viewer is moved into this tab, so you see the fractal respond to your composition in real-time.

### Piano Roll Tab

The main note editing canvas. Pitch rows run vertically (higher pitches at top), beats run horizontally.

**Empty state onboarding**: When no track is selected, the piano roll shows step-by-step instructions: "Select a track from the left panel, then click to draw notes." When a track is selected but has no notes, it shows "Click anywhere to place your first note."

**Layout:**
```
┌────────────────────────────────────────┐
│  Generation Toolbar (when track sel.)  │
├────────────────────────────────────────┤
│  Toolbar                               │
├────────────────────────────────────────┤
│  Mini-map (optional, toggle with M)    │
├──────┬─────────────────────────────────┤
│      │  Ruler (beat numbers, measures) │
│Piano │                                 │
│Keys  │  Grid (notes)                   │
│      │                                 │
│      ├─────────────────────────────────┤
│      │  Velocity Lane (optional)       │
└──────┴─────────────────────────────────┘
```

#### Generation Toolbar

When a track is selected, a contextual toolbar appears above the piano roll with instrument-appropriate controls for generating notes. The toolbar adapts based on the selected track's instrument type:

| Instrument Category | Instruments | Controls |
|---|---|---|
| **Drums** | drums | Genre dropdown (9 presets), Energy slider, Swing slider |
| **Bass** | bass, subbass | Style pills: Walking, Root+Fifth, Arpeggio, Pedal, Octave |
| **Melodic** | piano, synth, lead, flute, bells, pluck, brass, woodwind, marimba, harp, guitar, sitar, kalimba, cello, wobble | Contour pills (Arch, Ascending, Descending, Wave, Plateau, Valley, Random) + Density pills (Sparse, Moderate, Dense, Very Dense) |
| **Texture** | pad, strings, organ, choir | Type pills: Pad Sustain, Drone, Shimmer, Evolving Chord, Granular |

**Shared controls (all categories):**

| Control | Description |
|---------|-------------|
| Beat range | Start and end beat inputs (default: 1 to full composition length) |
| **Generate** | Generate notes with the current settings and add them to the track |
| **Re-roll** (dice) | Generate with a different random seed for variety |

**How it works:**
1. Select a track — the toolbar appears with controls matching the instrument type
2. Adjust the generation parameters (e.g., select "funk" genre for drums, or "wave" contour for melody)
3. Set the beat range for where notes should be generated
4. Click **Generate** — notes are added to the track and appear in the piano roll. A toast notification confirms the number of notes generated
5. Click the dice button to re-roll for a different variation

Generation uses the composition's current key and, if a blueprint exists, its harmonic rhythm. If no blueprint is set, a default I-IV-V-I chord progression is used.

**Drum genres:** Rock, Jazz, Funk, Latin, Electronic, Hip-Hop, Reggae, Bossa-Nova, Halftime

**Melody contour shapes:**
- **Arch** — rises to a peak then falls (good for phrases)
- **Ascending** — gradually rises in pitch
- **Descending** — gradually falls in pitch
- **Wave** — oscillates up and down
- **Plateau** — rises, sustains a range, then falls
- **Valley** — descends to a low point then rises
- **Random** — unpredictable motion

---

## Piano Roll Toolbar

The toolbar runs across the top of the piano roll.

| Control | Description |
|---------|-------------|
| **Draw** (✎) | Draw mode — click to add notes |
| **Select** (⟣) | Select mode — marquee drag to select notes |
| **Step** (⌨) | Step input mode — enter notes via keyboard like a piano |
| **M** | Toggle mini-map overview above the grid |
| **§** | Toggle section overlay (colored bands showing song structure). Only visible when sections exist |
| **G** | Toggle ghost notes — show notes from other (non-muted) tracks in dim colors for context |
| **S** | Toggle snap-to-scale — constrain note pitches to the composition's key/scale |
| **V** | Toggle velocity lane — show/hide the velocity editing strip at the bottom |
| **~** / **⌒** | Cycle velocity curve draw mode: off → linear → arc → off |
| Select... | Dropdown with advanced selection tools (Same Pitch, Same Octave, Loop Region, etc.) |
| Art: | Articulation dropdown — default for new notes + applies to selection |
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

### Step Input Mode (⌨)

Fast note entry without the mouse. Toggle with the ⌨ button or press Escape to exit. A teal cursor shows the current beat position and base octave.

**Piano-style keyboard mapping:**

| Key | Note |
|-----|------|
| A | C |
| W | C# |
| S | D |
| E | D# |
| D | E |
| F | F |
| T | F# |
| G | G |
| Y | G# |
| H | A |
| U | A# |
| J | B |
| K | C (next octave) |

**Step input controls:**

| Key | Action |
|-----|--------|
| **Z** | Shift base octave down |
| **X** | Shift base octave up |
| **Space** | Rest — advance cursor without adding a note |
| **Backspace** | Undo last note and move cursor back |
| **Left Arrow** | Move cursor back by one duration step |
| **Right Arrow** | Move cursor forward by one duration step |
| **Escape** | Exit step input mode |

**Chord entry:** Press multiple note keys within ~80ms to enter a chord (all notes at the same beat position). The cursor advances after the chord is committed.

Notes use the current default velocity, duration, and articulation settings from the toolbar.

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
| **Cmd+B** | Split selected notes at the playhead position |
| **Cmd+J** | Join adjacent same-pitch selected notes into one |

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
| Alt+wheel | Zoom vertically (0.5x to 3.0x) — changes pitch row height |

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

#### Velocity Curve Drawing

When velocity curve mode is active (~ button, cycles off → linear → arc):

| Interaction | Action |
|-------------|--------|
| Click+drag in velocity lane | Draw a velocity curve across a beat range |

All notes whose start beat falls within the drawn range get their velocity interpolated from the curve:

- **Linear mode (~)** — straight ramp between start and end velocity
- **Arc mode (⌒)** — parabolic curve peaking above the endpoints (good for swells)

A gold preview line is drawn in the velocity lane while dragging. The entire operation is a single undo action.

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

### Articulation Indicators

Notes with non-normal articulation display visual indicators:

- **Left edge stripe** — 2px color-coded bar on the note's left side
- **Letter** — small character in the top-left corner (visible when the note is wide enough)

| Articulation | Color | Letter |
|-------------|-------|--------|
| Staccato | Orange | S |
| Legato | Green | L |
| Accent | Red | A |
| Tenuto | Blue | T |
| Ghost | Gray | G |

Set articulation via **right-click** context menu on a note, or use the **Art:** toolbar dropdown (applies to selection + sets default for new notes).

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

### Mini-map Overview

When enabled (M button), a 50px overview canvas appears above the main grid:

- **Section bands** — colored backgrounds matching section types
- **Ghost notes** — dim instrument-colored rectangles from other tracks
- **Current track notes** — bright blue (or gold if selected)
- **Viewport rectangle** — shows the currently visible region of the main grid
- **Playhead** — gold vertical line

Click anywhere on the mini-map to jump the viewport to that position. Click+drag to pan continuously.

---

## Auto-Follow

During playback, the view automatically scrolls to keep the playhead visible (at approximately 25% from the left edge). Auto-follow disables when you manually scroll, and re-enables when playback starts again.

---

## Undo/Redo

The piano roll maintains an undo stack of up to 100 actions. Supported undo-able operations:

- Adding notes (draw, double-click, step input)
- Deleting notes
- Moving notes (drag or transpose)
- Resizing notes
- Pasting / duplicating notes
- Velocity changes (bar drag or curve drawing)
- Articulation changes
- Note split (Cmd+B) and join (Cmd+J)

The redo stack is cleared whenever a new action is performed. Undo/redo clears the current selection.

---

## Copy, Paste & Duplicate

- **Copy** (Cmd+C) — stores selected notes and their relative positions in an internal clipboard
- **Paste** (Cmd+V) — inserts clipboard notes at the playhead position, preserving relative intervals and timing. Pasted notes are auto-selected
- **Duplicate** (Cmd+D) — copies selected notes and places them immediately after the selection's time span. Duplicated notes are auto-selected

Paste and duplicate do **not** apply snap-to-scale, preserving the original relative intervals.

---

## Note Split & Join

### Split (Cmd+B)

Splits selected notes at the playhead position. Each selected note that spans the playhead becomes two notes:
- The first half runs from the original start to the playhead
- The second half runs from the playhead to the original end

Both halves preserve the original note's velocity and articulation. Notes where the playhead is at the very start or end (or would create a fragment shorter than 1/16 beat) are skipped.

### Join (Cmd+J)

Joins adjacent same-pitch notes in the selection into single longer notes. Two notes are considered adjacent if the gap between the end of one and the start of the next is less than 0.01 beats.

The merged note spans the full range and keeps the first note's velocity and articulation.

---

## Advanced Selection

The **Select...** toolbar dropdown provides filter-based selection:

| Option | Description |
|--------|-------------|
| Same Pitch | Select all notes matching the pitch of the first selected note |
| Same Octave | Select all notes in the same octave as the first selected note |
| Loop Region | Select all notes overlapping the current loop region |
| High Velocity (>80) | Select all notes with velocity 80–127 |
| Low Velocity (<50) | Select all notes with velocity 1–50 |
| Similar Notes | From the current selection, find all notes with matching pitch and similar duration (±25%) |

Selection changes are view-state only — no undo needed. The dropdown resets to the placeholder after each action.

---

## MIDI Import/Export

The editor header includes **Import MIDI** and **Export MIDI** buttons.

### Export

Exports the current composition as a Standard MIDI File (.mid):
- Creates one MIDI track per composition track
- Maps each instrument to its closest General MIDI program number
- Drum tracks use MIDI channel 10
- Includes tempo and time signature
- Triggers a browser download

### Import

Opens a file picker for .mid/.midi files. The import process:
1. Sets the composition's tempo and time signature from the MIDI file
2. Creates a new track for each MIDI track that contains notes
3. Maps General MIDI program numbers to the closest InstrumentType
4. Converts note timing from seconds to beats
5. Pitches are clamped to the piano roll range (C1–C7)
6. Large note sets are batched for performance

Drum channel (10) is automatically mapped to the `drums` instrument. A toast notification confirms successful import or reports failure.

---

## Transport Controls

The editor header includes transport buttons:

| Button | Action |
|--------|--------|
| Play / Pause | Toggle playback |
| Stop | Stop playback and reset position |
| **Preview** | Open the full-screen fractal viewer to preview your composition. Starts playback automatically if not already playing |
| Save | Save the current composition. Opens a styled glass-morphism modal with a text input for the composition name, Save and Cancel buttons. Press Enter to save, Escape or click outside to cancel |
| Export MIDI | Download the composition as a .mid file |
| Import MIDI | Load a Standard MIDI File into the composition |

A connection status indicator shows whether the WebSocket link to the MCP server is active.

---

## Pitch Range

The piano roll covers MIDI pitches 24 (C1) to 96 (C7) — a range of 6 octaves.

When a track is loaded, the view auto-centers on the note range with 4 semitones of padding. If the track has no notes, the view defaults to the C4 area.

---

## Video Export

Export your composition as a video file with synchronized fractal visuals and audio.

**Accessing the exporter** -- Click the film icon in the controls bar to open the Export Video modal.

**Configuration options:**

| Setting | Choices | Default |
|---------|---------|---------|
| Resolution | 720p (1280x720), 1080p (1920x1080), 4K (3840x2160) | 1080p |
| Orientation | Landscape, Portrait | Landscape |
| Frame Rate | 30 fps, 60 fps | 30 fps |
| Format | MP4, WebM | MP4 |
| Quality | 10%--100% slider | 80% |

Portrait orientation swaps the width and height (e.g. 1080x1920 instead of 1920x1080).

**Export pipeline** -- The export proceeds in four phases, each shown with a progress bar and ETA:

| Phase | Description |
|-------|-------------|
| Rendering audio | Offline Tone.js audio rendering of the full composition |
| Analyzing audio | Pre-analysis of per-frame energy, beat, and spectral data |
| Rendering frames | Frame-by-frame WebGL rendering with fractal, particles, bloom, and post-processing |
| Finalizing video | Encoding and muxing into the chosen video format |

The UI remains responsive during export (frames are rendered in batches of 30 with UI thread yielding). You can cancel at any time with the Cancel button.

**Encoding strategy** -- MP4 export uses the WebCodecs API when available (hardware-accelerated). Otherwise, a MediaRecorder fallback produces WebM output.

---

## Visual Polish

The editor includes several subtle visual enhancements for a polished feel:

- **Button ripple effects** — Gold radial ripple animations on button clicks across all panels
- **Slider fill tracks** — Sliders show a gold gradient fill from left to the thumb position, with the thumb growing on hover
- **Track slide-in animation** — Tracks animate in with a staggered slide when added or when the list refreshes
- **Mute/Solo glow states** — Mute buttons glow red when active; Solo buttons glow gold. Both bounce briefly on toggle
- **Generation loading dots** — Generate buttons show a pulsing dot animation during note generation, followed by a brief checkmark or X feedback
- **Contextual toast actions** — Some toasts include action buttons (e.g., "Track created! [Open Piano Roll]") for guided workflow

---

## Tips

- **New to the app?** — The welcome card appears when your composition is empty, offering three quick-start pathways including "Surprise Me" for instant generation
- **Start by setting the key** in the metadata editor, then enable snap-to-scale (S) in the piano roll for scale-aware editing
- **Use the Chord Palette** to quickly lay down a chord progression — click chords sequentially and the beat advances automatically
- **Generate, then refine** — use the Generation Toolbar to create a baseline for a track (e.g., a drum pattern or bass line), then hand-edit individual notes in the piano roll
- **Re-roll for variety** — click the dice button in the Generation Toolbar to get a different variation with the same settings
- **Use ghost notes** (G) to see other tracks' notes while editing for harmonic context
- **Adjust the grid** with the Duration dropdown to match your desired note resolution before drawing or quantizing
- **Loop a section** by dragging on the ruler, then edit notes while they loop for immediate feedback
- **Solo a track** in the track editor to hear just that instrument while editing
- **Use Cmd+D** to quickly build repetitive patterns — duplicate a phrase and transpose it
- **Quantize after recording** — if notes are slightly off-grid, select them and press Cmd+Q
- **Step input** for fast melodic entry — toggle with ⌨, play piano keys on your QWERTY keyboard
- **Velocity curves** for dynamics — enable ~ mode, then draw a crescendo/decrescendo across a phrase
- **Split and rejoin notes** — Cmd+B to split at playhead, Cmd+J to merge adjacent same-pitch notes
- **Mini-map for navigation** — toggle with M for an overview of long compositions; click to jump anywhere
- **Right-click for articulation** — set staccato, legato, accent, etc. directly on notes
- **Alt+scroll to zoom vertically** — zoom in on a pitch range or zoom out for a full overview
- **Import a MIDI file** to bring in existing work from other DAWs
- **Story Arc Builder** for narrative structure -- choose a template like "Hero's Journey" or "Storm Cycle" to get pre-configured sections with energy levels and visual overrides, then customize each card
- **Use Sound Stickers for instant phrases** -- drag a Jazz Lick or Bass Groove from the Sticker Panel onto the piano roll for instant musical content, auto-transposed to your key
- **Instrument Explorer** -- when adding a new track, browse 38 instruments by category with sound previews, choose a groove and role, and adjust the density slider instead of starting from scratch
- **Export video** by clicking the film icon -- renders your composition with synchronized fractal visuals and audio to MP4 or WebM
- **Watch for toast notifications** -- save, import, generate, delete, and section operations all show brief confirmation toasts so you know the action succeeded

---

## See Also

- **[Interactive Features Guide](interactive-guide.md)** -- gravity well, conductor wand, beat stomp, freeze frame, constellation and EQ landscape modes, instrument explorer, instrument cards, sound stickers, gallery thumbnails
- **[Viewer Guide](viewer-guide.md)** -- visual controls, vibe presets, screenshot export, mixer, audio-reactive effects, and post-processing
- **[Playground Guide](playground-guide.md)** -- step-sequencer loop creation with fractal background
- **[Social Features Guide](social-guide.md)** -- gallery, publishing, forking, jam sessions, shareable links, and moment capture
- **[Settings & Accessibility Guide](settings-guide.md)** -- keyboard shortcuts, touch gestures, FPS monitor, help system, guided tour, sidechain compression, convolution reverb, responsive layout
